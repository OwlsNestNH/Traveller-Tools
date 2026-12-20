import {WORKBOOK_MODEL} from './workbook-model.mjs';
import {isFormulaError} from './formula-runtime.mjs';
import {CORE_MAINTENANCE_PERIOD_DAYS,DEFAULT_ACCOUNTING_DAYS,evaluateSupportBudget,evaluateCrewRecommendations,summariseComplement} from './operations.mjs';
import {evaluateLifeSupport} from './life-support.mjs';

const source=location=>`Workbook v${WORKBOOK_MODEL.source.version} (${WORKBOOK_MODEL.source.modifiedDate}), ${location}`;
const normal=value=>String(value ?? '').trim().replace(/:\s*$/,'').replace(/[’‘]/g,"'").replace(/[^a-z0-9]+/gi,'').toLowerCase();
const emptyLabel=value=>!normal(value) || ['none','empty'].includes(normal(value));
const ROLE_IDS=Object.freeze({captain:'captain',pilot:'pilot',astrogator:'astrogator',engineer:'engineer',maintenance:'maintenance',
  generalcrew:'general',gunner:'gunner',sensop:'sensop',sensoroperator:'sensop',subcraftcrew:'subcraft',steward:'steward',
  administrator:'administrator',medic:'medic',officer:'officer',marine:'marine',frozenwatch:'frozen-watch',
  executiveofficer:'executive-officer',purser:'purser',customcrew:'custom'});
const canonicalRole=label=>ROLE_IDS[normal(label)] ?? String(label ?? '').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const GENERIC_ROOMS=Object.freeze({luxury:'luxuryStaterooms',high:'highStaterooms',standard:'standardStaterooms',barracks:'barracksTons',cabinspace:'cabinSpaceTons'});
const finite=value=>typeof value === 'number' && Number.isFinite(value);

function residentialRates() {
  // This is the literal vector paired with Main!H389:H392. B58:B61 cannot be
  // used: the source sorts its output, so repeated occupied rates shift rows.
  const formula=WORKBOOK_MODEL.sheets.Finalisation.formulas.A58;
  const match=/baseCosts\s*,\s*\{Main!J347:J368;([^}]+)\}/i.exec(formula ?? '');
  const rates=match?.[1].split(';').map(value=>Number(value.trim()));
  return rates?.length === 4 && rates.every(value=>finite(value) && value >= 0) ? rates : null;
}

/**
 * Adapter over an evaluated workbook (the createWorkbook runtime API).
 * Actual Main counts are people; computed staffing is advice only. This
 * function never writes cells or reads Main!H435 to determine support costs.
 * Additional migration people/salaries are explicit settings and counted once.
 */
export function evaluateWorkbookOperations(workbook,settings={}) {
  if (!workbook || typeof workbook.cell !== 'function') throw new TypeError('workbook must expose cell(sheet, address).');
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) throw new TypeError('Operational settings must be an object.');
  const diagnostics=[],notes=[],seen=new Set(),facts={sourceSalaryCr:null,extraSalaryCr:0};
  const issue=(severity,code,message,location,section='crew')=>{
    const key=`${code}|${location}|${message}`;
    if (!seen.has(key)) {seen.add(key);diagnostics.push({severity,code,message,field:location,section,source:source(location)});}
  };
  const read=(sheet,cell)=>{
    try {return workbook.cell(sheet,cell);}
    catch(error) {return {error:'#READ!',detail:error.message};}
  };
  const bad=value=>isFormulaError(value) || value && typeof value === 'object' && typeof value.error === 'string';
  const number=(sheet,cell,{whole=false,required=false,severity='error',section='crew'}={})=>{
    const value=read(sheet,cell),location=`${sheet}!${cell}`;
    if (!required && (value === null || value === undefined || value === '')) return 0;
    if (bad(value) || !finite(value) || value < 0 || whole && !Number.isSafeInteger(value)) {
      issue(severity,'WORKBOOK_OPERATION_VALUE',`Cannot use ${location} as a finite nonnegative${whole ? ' whole' : ''} number.`,location,section);
      return null;
    }
    return value;
  };
  const text=(sheet,cell,{severity='error',section='crew'}={})=>{
    const value=read(sheet,cell);
    if (bad(value)) {issue(severity,'WORKBOOK_OPERATION_LABEL',`Cannot read the source label at ${sheet}!${cell}.`,`${sheet}!${cell}`,section);return null;}
    return value == null ? '' : String(value).trim();
  };
  const profile=text('Main','G6') || 'Default',operationsLabel=text('Main','G346') || 'Commercial';
  const bridgeLabel=text('Main','F53',{severity:'warning'}),station=normal(bridgeLabel) === 'controlcentre';
  facts.profile=profile;facts.operationsLabel=operationsLabel;facts.station=station;

  // Prime source array anchors before reading their dynamic labels. No cached
  // export label is substituted for an actual evaluated label.
  for (const [sheet,cell] of [['Accommodation','U3'],['Main','D347'],['Main','B374'],['Main','B384'],['Main','B387']]) read(sheet,cell);
  const ratesByChoice=new Map();
  for (let row=3;row<=69;row++) {
    const label=read('Accommodation',`U${row}`),rate=read('Accommodation',`V${row}`);
    if (typeof label === 'string' && !emptyLabel(label)) ratesByChoice.set(normal(label),{label,rateCr:finite(rate) && rate >= 0 ? rate : null,source:source(`Accommodation!U${row}:V${row}`)});
  }
  const roomTypes=new Map(),roomChoices=new Map();
  for (let row=3;row<=69;row++) {
    const label=read('Accommodation',`A${row}`);
    if (typeof label !== 'string' || emptyLabel(label)) continue;
    const meta={row,label,low:read('Accommodation',`L${row}`) === true,short:read('Accommodation',`K${row}`) === true,variants:[]};
    for (const [nameCol,capacityCol] of [['Q','R'],['S','T']]) {
      const choice=read('Accommodation',`${nameCol}${row}`),capacity=read('Accommodation',`${capacityCol}${row}`);
      if (typeof choice !== 'string' || emptyLabel(choice)) continue;
      const rate=ratesByChoice.get(normal(choice));
      const variant={label:choice,capacity:finite(capacity) && capacity > 0 ? capacity : null,
        rateCr:rate?.rateCr ?? null,source:rate?.source ?? source(`Accommodation!${nameCol}${row}, U3:V69`),roomType:normal(label)};
      meta.variants.push(variant);roomChoices.set(normal(choice),{...variant,low:meta.low,short:meta.short,tableRow:row});
    }
    roomTypes.set(normal(label),meta);
  }

  const complement=[];let complementValid=true;
  for (let row=347;row<=368;row++) {
    const count=number('Main',`B${row}`,{whole:true});
    if (count === null) {complementValid=false;continue;}
    if (!count) continue;
    const roleLabel=text('Main',`D${row}`),accommodationChoice=text('Main',`F${row}`);
    if (roleLabel === null || accommodationChoice === null) {complementValid=false;continue;}
    const kind=row <= 364 ? 'crew' : 'passenger',role=canonicalRole(roleLabel),room=roomChoices.get(normal(accommodationChoice));
    const passengerClass=kind === 'passenger' ? ({high:'high',middle:'middle',basic:'basic',low:'low'}[normal(roleLabel)] ?? 'other') : undefined;
    const state=room?.low || role === 'frozen-watch' || passengerClass === 'low' ? 'frozen' : 'awake';
    const record={kind,count,state,...(kind === 'crew' ? {roles:emptyLabel(roleLabel) ? [] : [role]} : {passengerClass}),
      sourceRow:row,sourceRoleLabel:roleLabel,accommodationChoice,source:source(`Main!B${row}, D${row}, F${row}`)};
    complement.push(record);
    if (emptyLabel(accommodationChoice)) issue('warning','WORKBOOK_ACCOMMODATION_UNASSIGNED',`${count} ${roleLabel || kind} have no accommodation assignment. Installed rooms and personal supplies are still counted.`,`Main!F${row}`,'accommodation');
    else if (!room) issue('warning','WORKBOOK_ACCOMMODATION_CHOICE',`The accommodation choice “${accommodationChoice}” is not in the evaluated source table. Review its occupancy and support treatment.`,`Main!F${row}`,'accommodation');
    if (kind === 'crew' && !ROLE_IDS[normal(roleLabel)]) issue('warning','WORKBOOK_CREW_ROLE',`“${roleLabel || 'Unlabelled crew'}” is counted as actual crew; its duties are not independently certified.`,`Main!D${row}`);
  }
  if (settings.extraComplement !== undefined) {
    if (!Array.isArray(settings.extraComplement)) {complementValid=false;issue('error','EXTRA_COMPLEMENT','extraComplement must be an array.','settings.extraComplement');}
    else for (const [index,record] of settings.extraComplement.entries()) {
      complement.push({...record,...(Array.isArray(record?.roles) ? {roles:[...record.roles]} : {}),migrationExtra:true,source:record?.source ?? `Saved-design migration, extraComplement[${index}]`});
    }
  }
  if (settings.additionalDuties !== undefined) {
    if (!Array.isArray(settings.additionalDuties)) issue('error','ADDITIONAL_DUTIES','additionalDuties must be an array.','settings.additionalDuties');
    else for (const duty of settings.additionalDuties) {
      const record=complement.find(row=>row.kind === 'crew' && row.sourceRow === duty?.crewRow && !row.migrationExtra),role=canonicalRole(duty?.role);
      if (!record || !role) {issue('warning','ADDITIONAL_DUTY_UNASSIGNED','An additional duty has no positive actual crew row or no role. No person or salary was added.','settings.additionalDuties');continue;}
      if (!record.roles.includes(role)) record.roles.push(role);
    }
  }
  let summary=null;
  if (complementValid) {
    try {summary=summariseComplement(complement);}
    catch(error) {complementValid=false;issue('error','WORKBOOK_COMPLEMENT',error.message,'Main!B347:B368');}
  }
  facts.complementSummary=summary;

  const verifiedAccommodation={},accommodation=[],sourceOverheads=[];
  let accommodationValid=true;
  const residential=residentialRates();
  for (let row=374;row<=392;row++) {
    const quantity=number('Main',`H${row}`,{whole:true,section:'accommodation'});
    if (quantity === null) {accommodationValid=false;continue;}
    if (!quantity) continue;
    const label=text('Main',`B${row}`,{section:'accommodation'}),tons=number('Main',`K${row}`,{section:'accommodation'});
    const record={sourceRow:row,label,quantity,tons,source:source(`Main!B${row}, H${row}, K${row}`),bookVerified:false};
    accommodation.push(record);
    if (label === null || tons === null) {accommodationValid=false;continue;}
    if (row >= 389) {
      const rate=residential?.[row-389];
      if (!finite(rate)) {accommodationValid=false;issue('error','RESIDENTIAL_SUPPORT_RATE','The source residential rate vector could not be read.','Finalisation!A58','accommodation');continue;}
      const assumption='The worksheet residential-place rate is treated as installed-place overhead. Residents are counted as people only when explicitly entered in the complement.';
      Object.assign(record,{classification:'source-residential',rateCr:rate,basePeriodCr:quantity*rate,assumption});
      sourceOverheads.push({...record,type:`residential-${normal(label)}`,unit:'residential place',rateSource:source('Finalisation!A58, baseCosts vector')});
      issue('warning','SOURCE_RESIDENTIAL_SUPPORT',`${label.replace(/:$/,'')} residential support uses the explicit worksheet rate; its combination with personal consumables needs source-book review.`,`Main!H${row}`,'accommodation');
      continue;
    }
    const room=roomTypes.get(normal(label)),generic=GENERIC_ROOMS[normal(label)];
    if (!room) {accommodationValid=false;issue('error','WORKBOOK_ROOM_TYPE',`Installed accommodation “${label}” has no evaluated source definition.`,`Main!B${row}`,'accommodation');continue;}
    record.tableSource=source(`Accommodation!A${room.row}:T${room.row}`);
    if (generic) {
      verifiedAccommodation[generic]=(verifiedAccommodation[generic] ?? 0)+(['barracksTons','cabinSpaceTons'].includes(generic) ? tons : quantity);
      Object.assign(record,{classification:generic,bookVerified:true});
    } else if (room.low || ['accelerationbench','accelerationseat'].includes(normal(label))) {
      Object.assign(record,{classification:room.low ? 'low-berth' : 'short-duration',basePeriodCr:0,
        bookVerified:['lowberth','accelerationbench','accelerationseat'].includes(normal(label)),
        note:room.low ? 'No separate installed-berth overhead; frozen people are charged once through the selected consumables method.' : 'No source cabin overhead for this bench or seat; actual people consume supplies.'});
    } else {
      const primary=room.variants[0],assigned=complement.filter(person=>roomChoices.get(normal(person.accommodationChoice ?? person.accommodation))?.roomType === normal(label));
      const selected=assigned.map(person=>({person,variant:roomChoices.get(normal(person.accommodationChoice ?? person.accommodation))}));
      if (!primary || !finite(primary.rateCr) || !finite(primary.capacity) || selected.some(({variant})=>!finite(variant.rateCr) || !finite(variant.capacity))) {
        accommodationValid=false;issue('error','SOURCE_ROOM_SUPPORT_RATE',`The source support rate or capacity for “${label}” is missing; no free or invented rate was substituted.`,`Main!H${row}`,'accommodation');continue;
      }
      const assignedUnitEquivalent=selected.reduce((sum,{person,variant})=>sum+person.count/variant.capacity,0);
      const assignedSourceChargeCr=selected.reduce((sum,{person,variant})=>sum+person.count*variant.rateCr,0);
      const unassignedUnitEquivalent=Math.max(0,quantity-assignedUnitEquivalent),defaultUnitRateCr=primary.rateCr*primary.capacity;
      const basePeriodCr=assignedSourceChargeCr+unassignedUnitEquivalent*defaultUnitRateCr;
      const assumption=`Source per-person rates are converted to installed-unit overhead using source capacity. Assigned variants retain their source rates; unassigned capacity uses “${primary.label}” at Cr${primary.rateCr} per person × ${primary.capacity} people per unit. This is a source-integration assumption, not an independently verified book rule.`;
      Object.assign(record,{classification:'source-accommodation',assignedUnitEquivalent,assignedSourceChargeCr,
        unassignedUnitEquivalent,defaultUnitRateCr,basePeriodCr,defaultVariant:primary.label,assumption,
        variants:selected.map(({person,variant})=>({label:variant.label,people:person.count,capacity:variant.capacity,rateCr:variant.rateCr,source:variant.source}))});
      sourceOverheads.push({...record,type:`source-room-${room.row}`,unit:'source accommodation unit',rateSource:primary.source});
      issue('warning','SOURCE_ROOM_SUPPORT_CONVERSION',`“${label.replace(/:$/,'')}” uses worksheet rates with an explicit rate/capacity conversion; review the source-book integration.`,`Main!H${row}`,'accommodation');
    }
  }
  const brigCount=number('Main','I317',{whole:true,section:'accommodation'});
  const brigLabel=text('Main','D317',{section:'accommodation'});
  if (brigCount === null) accommodationValid=false;
  else if (brigCount > 0 && normal(brigLabel) === 'brig') {
    verifiedAccommodation.brigUnits=brigCount;
    accommodation.push({sourceRow:317,label:'Brig',quantity:brigCount,classification:'brigUnits',bookVerified:true,source:source('Main!D317, I317')});
  } else if (brigCount > 0) issue('warning','SOURCE_BRIG_VARIANT','This brig variant needs its own support-rate check.','Main!D317','accommodation');
  facts.verifiedAccommodation=verifiedAccommodation;
  if(complementValid) {
    const assignedUnits=new Map();
    for(const person of complement) {
      const room=roomChoices.get(normal(person.accommodationChoice ?? person.accommodation));
      if(room?.capacity)assignedUnits.set(room.roomType,(assignedUnits.get(room.roomType) ?? 0)+person.count/room.capacity);
    }
    for(const [type,requiredUnits] of assignedUnits) {
      const installed=accommodation.filter(room=>room.sourceRow >= 374 && room.sourceRow < 389 && normal(room.label) === type)
        .reduce((sum,room)=>sum+room.quantity,0);
      if(requiredUnits > installed+1e-9)issue('error','WORKBOOK_ACCOMMODATION_SHORTFALL',
        `Assignments require ${Math.ceil(requiredUnits)} ${roomTypes.get(type)?.label ?? type} units; ${installed} are installed.`,
        'Main!H374:H388','accommodation');
    }
  }

  const setting=(name,fallback,alias)=>settings[name] !== undefined ? settings[name]
    : alias && settings[alias] !== undefined ? settings[alias] : fallback;
  const accountSettings={consumablesMode:setting('consumablesMode','core'),accountingDays:setting('accountingDays',DEFAULT_ACCOUNTING_DAYS),
    ratePeriodDays:setting('ratePeriodDays',DEFAULT_ACCOUNTING_DAYS),lssUnitPriceCr:setting('lssUnitPriceCr',150,'unitPriceCr')};
  let supportBudget=null,lifeSupport=null,recommendations=null;
  if (complementValid && accommodationValid) {
    try {
      supportBudget=evaluateSupportBudget({complement,accommodation:verifiedAccommodation,...accountSettings});
      const sourceBreakdown=sourceOverheads.map(row=>({...row,costCr:row.basePeriodCr*supportBudget.accounting.periodFraction}));
      const sourceCabinOverheadCr=sourceBreakdown.reduce((sum,row)=>sum+row.costCr,0);
      if (!finite(sourceCabinOverheadCr)) throw new RangeError('Source accommodation costs exceed the supported numeric range.');
      supportBudget.sourceCabinOverheadCr=sourceCabinOverheadCr;
      supportBudget.cabinOverheadCr+=sourceCabinOverheadCr;supportBudget.totalCr+=sourceCabinOverheadCr;
      if (!finite(supportBudget.totalCr)) throw new RangeError('Support costs exceed the supported numeric range.');
      supportBudget.accommodationBreakdown.push(...sourceBreakdown);
      supportBudget.accounting.sourceAccommodationAssumptions=sourceBreakdown.map(row=>({label:row.label,source:row.rateSource,assumption:row.assumption}));
      supportBudget.accounting.directBookAccommodationVerified=accommodation.every(room=>room.bookVerified);
    } catch(error) {supportBudget=null;issue('error','WORKBOOK_SUPPORT_BUDGET',error.message,'Main!H374:H392','accommodation');}
  }
  const hullTons=number('Main','G4',{required:true,section:'hull'});
  if (complementValid && hullTons !== null) {
    try {lifeSupport=evaluateLifeSupport({hullTons,complement,loadMode:setting('loadMode','full','lssLoadMode'),
      units:setting('units',0,'lssUnits'),unitPriceCr:accountSettings.lssUnitPriceCr});}
    catch(error) {issue('error','WORKBOOK_LSS',error.message,'settings.lifeSupport','accommodation');}
  }
  facts.sourceSalaryCr=number('Main','L369',{required:true,section:'finalisation'});
  const extraSalaryCr=settings.extraSalaryCr === undefined ? 0 : settings.extraSalaryCr;
  if (!finite(extraSalaryCr) || extraSalaryCr < 0) issue('error','EXTRA_SALARY','extraSalaryCr must be a finite nonnegative amount.','settings.extraSalaryCr','finalisation');
  else facts.extraSalaryCr=extraSalaryCr;
  const salaryCr=facts.sourceSalaryCr === null || !finite(extraSalaryCr) || extraSalaryCr < 0 ? null : facts.sourceSalaryCr+extraSalaryCr;
  if (salaryCr !== null && !finite(salaryCr)) issue('error','WORKBOOK_SALARY_RANGE','Payroll exceeds the supported numeric range.','Main!L369','finalisation');

  // Physical facts for corrected staffing; source crew counts never flow into
  // complement, salary, installed cabins or LSS consumption.
  const engineeringRows=[19,20,21,22,24,25,26,30,31,32,33,34];
  const driveTons=engineeringRows.map(row=>number('Main',`K${row}`,{severity:'warning'}));
  const carriedCraft=[];
  for (const row of [228,233,238,243,248,253]) {
    const count=number('Main',`I${row}`,{whole:true,severity:'warning'});
    if (!count) continue;
    const label=text('Main',`D${row}`,{severity:'warning'}),tons=number('Main',`H${row}`,{severity:'warning'});
    let tableRow=null;
    for(let r=3;r<=54;r++) if(normal(read('Subcraft',`A${r}`)) === normal(label)) {tableRow=r;break;}
    const engineering=tableRow === null ? null : number('Subcraft',`E${tableRow}`,{severity:'warning'});
    const sourceCrew=tableRow === null ? null : number('Subcraft',`G${tableRow}`,{whole:true,severity:'warning'});
    if (tons === null || engineering === null || sourceCrew === null) {issue('warning','SUBCRAFT_STAFFING_SOURCE',`Cannot fully derive staffing facts for “${label}”.`,`Main!D${row}`);continue;}
    carriedCraft.push({count,hullTons:tons,driveAndPlantTons:engineering,pilotPositions:1,sourceCrew,label,sourceRow:row});
  }
  const weaponMounts=[];
  for(const row of [143,148,153,158,163,168]) {
    const count=number('Main',`I${row}`,{whole:true,severity:'warning'});
    if(count > 0) weaponMounts.push({kind:normal(text('Main',`F${row}`,{severity:'warning'})) === 'fixedmount' ? 'fixed' : 'turret',count,sourceRow:row});
  }
  for(let row=139;row<=142;row++) {const count=number('Main',`I${row}`,{whole:true,severity:'warning'});if(count > 0)weaponMounts.push({kind:'barbette',count,sourceRow:row});}
  for(let row=130;row<=138;row++) {
    const count=number('Main',`I${row}`,{whole:true,severity:'warning'});
    if(count > 0) {
      const size=normal(text('Main',`D${row}`,{severity:'warning'}));
      if(['small','medium','large'].includes(size))weaponMounts.push({kind:`${size}-bay`,count,sourceRow:row});
      else issue('warning','BAY_STAFFING_SOURCE','Cannot identify this bay’s staffing size.',`Main!D${row}`);
    }
  }
  for(const row of [184,185,188,189]) {const count=number('Main',`I${row}`,{whole:true,severity:'warning'});if(count > 0)weaponMounts.push({kind:'screen',count,sourceRow:row});}
  const spinalTons=number('Main','K128',{severity:'warning'});if(spinalTons > 0)weaponMounts.push({kind:'spinal',count:1,tons:spinalTons,sourceRow:128});
  if(settings.extraWeaponMounts !== undefined) {
    if(!Array.isArray(settings.extraWeaponMounts)) issue('error','EXTRA_WEAPON_MOUNTS','extraWeaponMounts must be an array of factual mount records.','settings.extraWeaponMounts');
    else for(const mount of settings.extraWeaponMounts)weaponMounts.push({...mount,migrationExtra:true});
  }
  const jumpValue=read('Data','B33'),thrustValue=read('Data','B34'),sensorLabel=text('Main','E112',{severity:'warning'});
  const sourceRecommendations=[];
  const crewRows=Array.from({length:22},(_,index)=>index+3);
  const hasSpecificProfile=crewRows.some(row=>String(read('Crew',`F${row}`) ?? '').split(',').some(value=>normal(value) === normal(profile)));
  const crewProfile=hasSpecificProfile ? profile : 'Default';
  for(const row of crewRows) {
    const applies=String(read('Crew',`F${row}`) ?? '').split(',').some(value=>normal(value) === normal(crewProfile));
    const label=text('Crew',`B${row}`,{severity:'warning'});
    if (!applies || emptyLabel(label)) continue;
    const count=number('Crew',`I${row}`,{severity:'warning'});
    const baseCount=number('Crew',`${normal(operationsLabel) === 'military' ? 'D' : 'C'}${row}`,{severity:'warning'});
    sourceRecommendations.push({role:canonicalRole(label),label,count:count === null ? null : Math.ceil(count),baseCount,
      reduceWithAutomation:read('Crew',`H${row}`) === true,source:source(`Crew!B${row}, C${row}:I${row}`)});
  }
  if (complementValid && hullTons !== null && driveTons.every(value=>value !== null)) {
    try {
      recommendations=evaluateCrewRecommendations({complement,hullTons,driveAndPlantTons:driveTons.reduce((sum,value)=>sum+value,0),
        manoeuvreInstalled:finite(thrustValue) && thrustValue > 0,jumpInstalled:finite(jumpValue) && jumpValue > 0,
        sensorsInstalled:!emptyLabel(sensorLabel),carriedCraft,weaponMounts});
      const counts=recommendations.recommendations,small=recommendations.metadata.smallCraft;
      if(normal(operationsLabel) === 'military') {
        if(!small) {
          counts.captain=hullTons > 0 ? 1 : 0;counts.pilot=(hullTons > 0 ? 3 : 0)+recommendations.basis.carriedPilotPositions;
          counts.maintenance=Math.ceil(recommendations.basis.maintenanceTons/500);counts.administrator=Math.ceil(hullTons/1000);
          counts.sensop=emptyLabel(sensorLabel) ? 0 : 3*Math.ceil(hullTons/7500);
          counts.medic=Math.ceil(summary.totalCrew/120);counts.officer=Math.floor(summary.totalCrew/10);
          counts.gunner=recommendations.weaponRequirements.reduce((sum,mount)=>sum+mount.count*(
            ['turret','barbette','screen'].includes(mount.kind) ? 2 : mount.gunnersPerMount),0);
        }
        recommendations.metadata.operations='military';
        recommendations.metadata.source='High Guard Update 2022, pp. 22–23, 28';
        recommendations.metadata.medicalBasis='Military medical coverage counts crew, as specified in the High Guard military column.';
        recommendations.metadata.rounding='Fractional requirements round up. Military officers are one per full 10 crew. Sensor groups use the worksheet’s three-per-group interpretation after upward rounding.';
      } else if(normal(operationsLabel) !== 'commercial') {
        recommendations.metadata.operations=operationsLabel;recommendations.metadata.certified=false;
        issue('warning','SOURCE_OPERATIONS_PROFILE',`“${operationsLabel}” staffing uses the evaluated source recommendations with upward rounding, not an assumed commercial profile.`,'Main!G346');
        for(const key of Object.keys(counts))delete counts[key];
        for(const row of sourceRecommendations)if(row.count !== null)counts[row.role]=row.count;
      }
      if(station && ['commercial','military'].includes(normal(operationsLabel))) {
        counts.pilot=0;counts.astrogator=0;counts.steward=0;
        if(normal(operationsLabel) === 'military') counts.gunner=recommendations.weaponRequirements.reduce((sum,mount)=>sum+mount.gunners*(
          ['spinal','fixed'].includes(mount.kind) ? 1 : 3),0);
        recommendations.metadata.station=true;
        recommendations.metadata.stationSource='High Guard Update 2022, pp. 64–66';
        recommendations.metadata.stationBasis='The station table has no pilot, astrogator or steward position; commercial weapon crews use ship requirements, while military weapon crews use three times the base except spinal mounts. Fixed mounts retain the explicit single operator.';
      }
      // Source calls the carried craft's entire complement "Subcraft Crew";
      // preserve that bucket instead of pretending every member is a pilot.
      if(carriedCraft.length && ['commercial','military'].includes(normal(operationsLabel))) {
        if(!station)counts.pilot-=recommendations.basis.carriedPilotPositions;
        counts.subcraft=carriedCraft.reduce((sum,craft)=>sum+craft.count*Math.max(1,craft.sourceCrew),0);
        recommendations.metadata.subcraftBasis='Carried craft crew are listed in the worksheet Subcraft Crew bucket, using each source craft’s stated crew. They are not added to actual headcount or payroll.';
      }
      const available=new Set(sourceRecommendations.map(row=>row.role));
      if(normal(crewProfile) !== 'default') {
        for(const key of Object.keys(counts)) if(!available.has(key))delete counts[key];
        recommendations.metadata.profile=crewProfile;
        issue('warning','SOURCE_CREW_PROFILE',`${crewProfile} role availability and additional positions follow the source crew table; its species-specific requirements are not independently book-certified.`,'Main!G6');
      }
      for(const row of sourceRecommendations) if(row.count !== null && (row.role === 'general' || !Object.hasOwn(counts,row.role))) {
        counts[row.role]=row.baseCount === null ? row.count : Math.ceil(row.baseCount);
      }
      recommendations.sourceRecommendations=sourceRecommendations;
      recommendations.shortfalls=Object.fromEntries(Object.entries(counts).filter(([role,count])=>count > (summary.roleCoverage[role] ?? 0))
        .map(([role,count])=>[role,count-(summary.roleCoverage[role] ?? 0)]));
    } catch(error) {recommendations=null;issue('warning','WORKBOOK_STAFFING',error.message,'Main!G346');}
  }
  const automationLabel=text('Main','F57',{severity:'warning'}),automationFactor=number('Crew','J33',{required:true,severity:'warning'});
  const virtualCrew=number('Main','I86',{whole:true,severity:'warning'}),virtualGunners=number('Main','I87',{whole:true,severity:'warning'});
  const virtualCrewLabel=text('Main','F86',{severity:'warning'}),virtualGunnerLabel=text('Main','F87',{severity:'warning'});
  if(recommendations && ['commercial','military'].includes(normal(operationsLabel))) {
    const counts=recommendations.recommendations,bookBaseline={...counts};
    let crewAvailable=emptyLabel(virtualCrewLabel) ? 0 : virtualCrew ?? 0;
    let gunnersAvailable=emptyLabel(virtualGunnerLabel) ? 0 : virtualGunners ?? 0;
    const virtualAllocation={sensop:0,pilot:0,gunnerPeople:0,gunnerOperators:0};
    // The book limits Virtual Crew to these three jobs. The deterministic
    // sensor -> pilot -> gunner priority is the source worksheet convention.
    for(const role of ['sensop','pilot']) {
      const replaced=Math.min(counts[role] ?? 0,crewAvailable);
      counts[role]=(counts[role] ?? 0)-replaced;crewAvailable-=replaced;virtualAllocation[role]=replaced;
    }
    const military=normal(operationsLabel) === 'military';
    const priority={screen:0,turret:1,fixed:1,barbette:2,'small-bay':3,'medium-bay':3,'large-bay':3,spinal:4};
    const operators=recommendations.weaponRequirements.map(mount=>({
      ...mount,operatorCount:mount.count*mount.gunnersPerMount,
      humanMultiplier:military && !['fixed','spinal'].includes(mount.kind)
        ? station ? 3 : ['turret','barbette','screen'].includes(mount.kind) ? 2 : 1 : 1
    })).sort((a,b)=>priority[a.kind]-priority[b.kind]);
    // Virtual Gunner replaces a weapon operator, including the military
    // crewing complement for that operator. Ordinary Virtual Crew substitutes
    // individual people and cannot silently replace multiple military shifts.
    for(const mount of operators) {
      const replaced=Math.min(mount.operatorCount,gunnersAvailable);
      gunnersAvailable-=replaced;virtualAllocation.gunnerOperators+=replaced;
      virtualAllocation.gunnerPeople+=replaced*mount.humanMultiplier;
    }
    counts.gunner=Math.max(0,(counts.gunner ?? 0)-virtualAllocation.gunnerPeople);
    const crewGunners=Math.min(counts.gunner,crewAvailable);counts.gunner-=crewGunners;crewAvailable-=crewGunners;
    virtualAllocation.gunnerPeople+=crewGunners;
    const eligible=sourceRecommendations.filter(row=>row.reduceWithAutomation).map(row=>row.role);
    if(automationFactor !== null) {
      for(const role of eligible)if(Object.hasOwn(counts,role))counts[role]=Math.ceil(counts[role]*automationFactor);
    } else issue('warning','SOURCE_AUTOMATION_FACTOR','The selected source automation factor is unavailable; its staffing effect needs review.','Crew!J33');
    recommendations.metadata.automation={label:automationLabel,factor:automationFactor,eligibleRoles:eligible,
      factorSource:source('Crew!J33, Crew!H3:H24; Control!A58:K67 (Traveller Companion p178)'),
      virtualSource:'High Guard Update 2022, p. 75',virtualAllocation,unusedVirtualCrew:crewAvailable,unusedVirtualGunners:gunnersAvailable,
      allocationConvention:'Virtual Crew is assigned to sensor operators, pilots and then gunners; this ordering follows the worksheet. Virtual Gunner acts on weapon operators before remaining Virtual Crew substitutes individual gunners.'};
    recommendations.bookBaselineRecommendations=bookBaseline;
    recommendations.shortfalls=Object.fromEntries(Object.entries(counts).filter(([role,count])=>count > (summary.roleCoverage[role] ?? 0))
      .map(([role,count])=>[role,count-(summary.roleCoverage[role] ?? 0)]));
    if(automationFactor !== null && automationFactor !== 1) {
      issue('warning','SOURCE_AUTOMATION_RULE',`${automationLabel} applies the source factor ${automationFactor} to eligible corrected role requirements, rounded up. The source cites Traveller Companion p178; this factor is source-backed rather than independently book-certified.`,'Main!F57, Crew!J33');
    }
    if(military && virtualAllocation.gunnerOperators > 0) {
      recommendations.metadata.automation.militaryInterpretation='One Virtual Gunner replaces a weapon operator and its military crew allocation, following the source implementation and High Guard p75. The unadjusted book counts and source recommendations remain available for comparison.';
    }
  }
  const biosphereSourceCapacity=number('Main','I311',{severity:'warning',section:'accommodation'});
  const biosphereTons=number('Main','K311',{severity:'warning',section:'accommodation'});
  const biosphereCapacity=biosphereTons === null ? 0 : biosphereTons*2;
  facts.supportModifiers={biosphereSourceCapacity,biosphereTons,biosphereCapacity,bridgeLabel,station};
  if(!finite(biosphereCapacity)) {
    supportBudget=null;facts.supportModifiers.biosphereCapacity=null;
    issue('error','BIOSPHERE_CAPACITY_RANGE','Installed biosphere capacity exceeds the supported numeric range.','Main!K311','accommodation');
  }
  if(supportBudget) {
    supportBudget.grossSupportCr=supportBudget.totalCr;
    supportBudget.adjustments=[];
    if(biosphereCapacity > 0) {
      // Agreed integration: each installed ton supports two awake sophonts,
      // whether crew or passengers: 56 LSS per 28-day month. The biological
      // effect is independent of the accounting mode or purchase price.
      const coveredAwakePeople=Math.min(summary.awakePeople,biosphereCapacity);
      const dailyLSSOffset=coveredAwakePeople;
      const lssUnitsOffset=dailyLSSOffset*accountSettings.accountingDays;
      const netDailyUse=summary.lssDailyUse-dailyLSSOffset;
      const coreAllowanceCr=coveredAwakePeople*1000*supportBudget.accounting.periodFraction;
      const credit=accountSettings.consumablesMode === 'lss'
        ? lssUnitsOffset*accountSettings.lssUnitPriceCr : coreAllowanceCr;
      supportBudget.grossLSSUnitsUsed=supportBudget.lssUnitsUsed;
      supportBudget.lssUnitsUsed=netDailyUse*accountSettings.accountingDays;
      if(lifeSupport) {
        lifeSupport.grossDailyUse=lifeSupport.dailyUse;
        lifeSupport.biosphereDailyOffset=dailyLSSOffset;
        lifeSupport.dailyUse=netDailyUse;
        lifeSupport.enduranceDays=netDailyUse > 0 ? lifeSupport.carried/netDailyUse : null;
      }
      if(accountSettings.consumablesMode === 'lss') {
        supportBudget.lssConsumablesCr=supportBudget.lssUnitsUsed*accountSettings.lssUnitPriceCr;
      } else {
        supportBudget.coreAwakeConsumablesCr=Math.max(0,supportBudget.coreAwakeConsumablesCr-credit);
        supportBudget.coreConsumablesCr=supportBudget.coreAwakeConsumablesCr+supportBudget.coreFrozenConsumablesCr;
      }
      supportBudget.adjustments.push({type:'biosphere',creditCr:credit,lssUnitsOffset,source:'High Guard Update 2022, p. 59; agreed Core/LSS integration'});
      supportBudget.accounting.biosphere={tons:biosphereTons,capacity:biosphereCapacity,coveredAwakePeople,
        monthlyLSSCapacity:biosphereCapacity*CORE_MAINTENANCE_PERIOD_DAYS,monthDays:CORE_MAINTENANCE_PERIOD_DAYS,
        coreAllowanceCr,creditCr:credit,lssUnitsOffset,dailyLSSOffset,
        printedEffect:'Each installed biosphere ton removes the support cost for two passengers.',
        integration:'Agreed Core/LSS integration: each ton supports two awake sophonts, including crew and passengers, providing up to 56 LSS per 28-day month. Physical stock draw is reduced in either accounting mode, independently of purchase price. Core mode removes covered people’s personal charges; LSS mode prices the net stock draw once. Cabin overhead, carried inventory and stock value are unchanged. Frozen occupants and unoccupied capacity generate no benefit or stored surplus.',
        physicalLSSDrawUnchanged:dailyLSSOffset === 0,source:'High Guard Update 2022, p. 59; Core Update 2022, p. 154; Cluster Truck, p. 14; agreed integration'};
      issue('warning','BIOSPHERE_SUPPORT_INTEGRATION','Agreed biosphere integration: two awake sophonts per ton, including crew or passengers, equivalent to 56 LSS per 28 days. Savings are capped at actual awake consumption and priced once in the selected mode. Cabin overhead remains; no stores accumulate. This broadens High Guard’s passenger wording and assumes the biosphere is operating.','Main!K311, I311','accommodation');
    }
    if(station) {
      const discount=settings.stationDiscountFraction === undefined ? 0.5 : settings.stationDiscountFraction;
      if(!finite(discount) || discount < 0.25 || discount > 0.5) {
        issue('error','STATION_SUPPORT_DISCOUNT','A station support discount must be between 25% and 50%, as permitted by High Guard p66.','settings.stationDiscountFraction','accommodation');
        supportBudget=null;
      } else {
        const factor=1-discount;
        const before=supportBudget.cabinOverheadCr+supportBudget.coreConsumablesCr+supportBudget.lssConsumablesCr;
        supportBudget.cabinOverheadCr*=factor;supportBudget.sourceCabinOverheadCr*=factor;
        for(const row of supportBudget.accommodationBreakdown) {row.beforeStationDiscountCr=row.costCr;row.costCr*=factor;}
        if(accountSettings.consumablesMode === 'core') {
          supportBudget.coreAwakeConsumablesCr*=factor;supportBudget.coreFrozenConsumablesCr*=factor;
          supportBudget.coreConsumablesCr=supportBudget.coreAwakeConsumablesCr+supportBudget.coreFrozenConsumablesCr;
        }
        const after=supportBudget.cabinOverheadCr+supportBudget.coreConsumablesCr+supportBudget.lssConsumablesCr;
        supportBudget.adjustments.push({type:'station',creditCr:before-after,source:'High Guard Update 2022, p. 66'});
        supportBudget.accounting.station={discountFraction:discount,defaultSource:source('Finalisation!D59'),
          printedEffect:'Station support costs may be reduced 25–50% to reflect typical occupied usage.',
          integration:accountSettings.consumablesMode === 'core' ? 'The selected discount applies to the total Core support budget.'
            : 'The discount applies to accommodation overhead only; explicit LSS quantities, their price and physical draw are not reduced by an average-occupancy assumption.',
          source:'High Guard Update 2022, p. 66'};
        if(accountSettings.consumablesMode === 'lss')issue('warning','STATION_LSS_INTEGRATION','Station occupancy savings reduce accommodation overhead; explicit Cluster Truck LSS consumption and pricing remain unchanged. This reconciles the station average-occupancy rule with an actual-person inventory model.','Main!F53','accommodation');
      }
    }
    if(supportBudget) {
      supportBudget.consumablesCr=supportBudget.coreConsumablesCr+supportBudget.lssConsumablesCr;
      supportBudget.totalCr=supportBudget.cabinOverheadCr+supportBudget.consumablesCr;
      if(![supportBudget.consumablesCr,supportBudget.totalCr].every(finite)) {
        supportBudget=null;issue('error','WORKBOOK_SUPPORT_RANGE','Adjusted support costs exceed the supported numeric range.','Main!H374:H392','accommodation');
      }
    }
  }
  if(normal(profile) !== 'default') {
    notes.push(`${profile}: species or setting-specific consumption changes are not inferred from body size. Source accommodation rates and assumptions are identified separately.`);
    if(supportBudget)supportBudget.accounting.profileAssumption=notes.at(-1);
  }
  notes.push('Payroll is the evaluated Main!L369 total plus explicit migrated salaries. Recommendations and additional duties never create salary charges.');
  facts.salarySource=source('Main!L369 = SUM(B347:B368 × L347:L368)');
  facts.staffingInputs={carriedCraft,weaponMounts,engineeringTons:driveTons.every(value=>value !== null) ? driveTons.reduce((sum,value)=>sum+value,0) : null};
  return {complement,accommodation,supportBudget,lifeSupport,recommendations,
    salaryCr:salaryCr !== null && finite(salaryCr) ? salaryCr : null,notes,diagnostics,facts};
}
