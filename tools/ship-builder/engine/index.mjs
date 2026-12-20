import {VERSION,SOURCE,COVERAGE,source,CONFIGURATIONS,REINFORCEMENTS,ARMOURS,MANOEUVRE_TLS,JUMP_TLS,PLANTS,BRIDGES,COMPUTERS,SENSORS,MOUNTS,WEAPONS,ROLES,ACCOMMODATION,FITTINGS,EXAMPLES,getCatalogue as baseCatalogue} from './catalogue.mjs';
import {evaluateLifeSupport} from './life-support.mjs';
import {QUIRKS,evaluateQuirks} from './quirks.mjs';

export const API_VERSION = 1;
const clone = value => structuredClone(value);
const plain = value => value!==null && typeof value==='object' && !Array.isArray(value) && [Object.prototype,null].includes(Object.getPrototypeOf(value));
const rounded = (number,places=4) => Math.round((number+Number.EPSILON)*10**places)/10**places;
const ceil = value => Math.ceil(value-1e-10);
const lookup = (rows,id) => rows.find(row=>row.id===id);
const allControls = () => baseCatalogue().stages.flatMap(stage=>stage.controls.map(control=>({...control,section:stage.id})));
const initial = () => ({
  schemaVersion:1,name:'Reference merchant',notes:'Synthetic 200-ton reference design; not a published ship class.',
  techLevel:12,hullTons:200,configuration:'standard',reinforcement:'none',armour:'none',armourPoints:0,
  manoeuvre:1,jump:1,powerPlant:'fusion-8',autoPower:true,powerOutput:60,
  jumpFuel:1,fuelWeeks:4,additionalFuel:0,fuelScoops:false,processingTonsPerDay:0,
  bridge:'bridge',computer:'computer-5',computerFib:false,computerBis:false,sensors:'basic',turrets:[],
  crew:[{role:'pilot',quantity:1,accommodation:'standard'},{role:'astrogator',quantity:1,accommodation:'standard'},{role:'engineer',quantity:1,accommodation:'standard'}],crewSkill:1,
  luxuryStaterooms:0,highStaterooms:0,standardStaterooms:4,barracks:0,lowBerths:0,autoCommons:true,commonAreaTons:4,
  lssLoadMode:'full',lssUnits:800,lssAwakePassengers:0,lssLowPassengers:0,
  fittings:[],customComponents:[],designType:'default',payment:'mortgage',ownershipPercent:0,shipShares:0,fuelling:'refined',jumpsPerMonth:2,
  quirks:[]
});
function keys(value,allowed,path){
  if(!plain(value))throw new TypeError(`${path} must be an object.`);
  for(const key of Object.keys(value))if(!allowed.includes(key))throw new TypeError(`${path}: unknown field ${key}.`);
}
function shape(control,value,path){
  if(value===undefined)throw new TypeError(`${path} is required.`);
  if(control.type==='number'){
    if(typeof value!=='number'||!Number.isFinite(value)||Math.abs(value)>1e15)throw new TypeError(`${path} must be a finite number within the supported storage range.`);
  }else if(control.type==='checkbox'){
    if(typeof value!=='boolean')throw new TypeError(`${path} must be true or false.`);
  }else if(control.type==='text'){
    if(typeof value!=='string'||value.length>(control.maxLength??5000))throw new TypeError(`${path} must be text of at most ${control.maxLength??5000} characters.`);
  }else if(control.type==='select'){
    if(!control.options.some(option=>option.value===value))throw new TypeError(`${path}: unknown selection.`);
  }else if(control.type==='records'){
    if(!Array.isArray(value)||value.length>(control.maxItems??100))throw new TypeError(`${path} must contain at most ${control.maxItems??100} rows.`);
    value.forEach((record,index)=>{
      const location=`${path}[${index}]`;keys(record,control.columns.map(column=>column.field),location);
      for(const column of control.columns)shape(column,record[column.field],`${location}.${column.field}`);
    });
  }
}
function checked(value){
  const controls=allControls();keys(value,['schemaVersion','quirks',...controls.map(control=>control.field)],'design');
  if(value.schemaVersion!==API_VERSION)throw new TypeError('Unsupported ship design schema version.');
  for(const control of controls)shape(control,value[control.field],control.field);
  if(!Array.isArray(value.quirks)||value.quirks.length>100||value.quirks.some(id=>typeof id!=='string'||id.length>100)||new Set(value.quirks).size!==value.quirks.length)throw new TypeError('quirks must be a list of unique quirk identifiers.');
  if(value.quirks.some(id=>!QUIRKS.some(quirk=>quirk.id===id)))throw new TypeError('Unknown spacecraft quirk.');
  return clone(value);
}
export function createDesign(options={}){
  keys(options,Object.keys(initial()),'options');
  return checked({...initial(),...clone(options)});
}
export function applySelection(design,command){
  keys(command,['field','value'],'selection');
  if(typeof command.field!=='string'||!Object.hasOwn(initial(),command.field)||command.field==='schemaVersion')throw new TypeError('Unknown or read-only design field.');
  return checked({...checked(design),[command.field]:clone(command.value)});
}
export function importDesign(json){
  if(typeof json!=='string'||json.length>1000000)throw new TypeError('Import must be a JSON string of at most 1 MB.');
  let value;try{value=JSON.parse(json);}catch{throw new TypeError('The file is not valid JSON.');}
  return checked(value);
}
export function exportDesign(design){return JSON.stringify(checked(design),null,2);}
export function getCatalogue(design){return baseCatalogue(design);}
export function getExamples(){return clone(EXAMPLES);}
export function createExample(id){
  if(id==='merchant-200')return createDesign();
  if(id==='blank-100')return createDesign({name:'Empty source hull',notes:'Matches the source workbook empty-hull baseline; operating systems are intentionally absent.',techLevel:15,hullTons:100,manoeuvre:0,jump:0,powerPlant:'none',autoPower:false,powerOutput:0,jumpFuel:0,bridge:'none',computer:'none',crew:[],standardStaterooms:0,commonAreaTons:0,jumpsPerMonth:0});
  if(id==='courier-200')return createDesign({name:'Jump-2 courier',notes:'Synthetic example with no weapons; use the worksheet to complete the intended mission fit.',configuration:'streamlined',manoeuvre:2,jump:2,powerPlant:'fusion-12',powerOutput:82,jumpFuel:2,fuelScoops:true,processingTonsPerDay:40,computer:'computer-10',fuelling:'wilderness'});
  throw new TypeError('Unknown ship example.');
}
function emptyTotals(){return {...Object.fromEntries(['tonnage','usedTons','remainingTons','costCr','powerRequired','powerGenerated','powerRemaining','hullPoints','requiredTechLevel','cargoTons','maintenanceCr','monthlyMortgageCr','constructionCostCr','financedPrincipalCr','crewCount','monthlySalaryCr','monthlyLifeSupportCr','monthlyJumpFuelCr','monthlyOperatingCr','jumpFuelTons','reactorFuelTons','fuelTons','reactorTons','commonAreaTons','hardpoints','usedHardpoints','remainingHardpoints','normalPower','jumpPower','computerBandwidth','jumpBandwidth','sensorDM','lssCarried','lssInternalCapacity','lssInternalUnits','lssCargoUnits','lssCargoTons','lssDailyUse','lssStockValueCr'].map(key=>[key,0])),lssEnduranceDays:null};}

export function evaluateDesign(input){
  let design;
  try{design=checked(input);}catch(error){return {status:'invalid',diagnostics:[{severity:'error',code:'SCHEMA',field:'design',section:'hull',message:error.message}],totals:emptyTotals(),ledger:[],coverage:clone(COVERAGE),source:clone(SOURCE)};}
  const d=design,diagnostics=[],ledger=[],requiredTls=[8];
  const citation=location=>/^(Workbook |Cluster Truck|Core Rulebook|Traveller Core|Referee-)/.test(location)?location:source(location);
  const issue=(severity,code,field,section,message,location)=>diagnostics.push({severity,code,field,section,message,...(location?{source:citation(location)}:{})});
  const error=(...args)=>issue('error',...args),warn=(...args)=>issue('warning',...args);
  const entry=(id,section,label,detail,tons,costCr,power,location)=>ledger.push({id,section,label,detail,tons,costCr,power,source:citation(location)});
  const numeric=(control,value,field,section)=>{
    if(value<control.min||value>control.max)error('RANGE',field,section,`${control.label} must be between ${control.min} and ${control.max}${control.unit?' '+control.unit:''}.`,control.source);
    if((control.step??1)>=1&&(!Number.isInteger(value)||value%(control.step??1)!==0))error('INCREMENT',field,section,`${control.label} must use whole ${control.step??1}-unit increments.`,control.source);
  };
  for(const control of allControls()){
    const value=d[control.field];
    if(control.type==='number')numeric(control,value,control.field,control.section);
    if(control.type==='records')value.forEach((record,index)=>control.columns.forEach(column=>{
      const field=`${control.field}[${index}].${column.field}`;
      if(column.type==='number')numeric(column,record[column.field],field,control.section);
      if(column.type==='text'&&!record[column.field].trim())error('NAME_REQUIRED',field,control.section,`${column.label} needs a name.`);
    }));
  }
  if(!d.name.trim())error('NAME_REQUIRED','name','hull','Give the ship a name.');
  const minimum=(tl,field,section,label,location)=>{
    requiredTls.push(tl);
    if(tl>d.techLevel)error('TECH_LEVEL',field,section,`${label} requires TL${tl}; the design ceiling is TL${d.techLevel}.`,location);
  };
  const config=lookup(CONFIGURATIONS,d.configuration),reinforce=lookup(REINFORCEMENTS,d.reinforcement),armour=lookup(ARMOURS,d.armour);
  const reservedTons=d.hullTons*config.spaceFraction,internalTons=d.hullTons-reservedTons;
  const hullBaseCost=d.hullTons*50000,hullConfiguredCost=hullBaseCost*config.costFactor;
  const rawBasicPower=ceil(d.hullTons*0.2),hullPowerAdjustment=Math.trunc(-reservedTons*0.2);
  entry('hull','hull','Hull',`${d.hullTons} tons; artificial gravity`,0,hullBaseCost,rawBasicPower,'Main!G4:M4; Hull!A80');
  entry('configuration','hull',config.label,'Configuration price adjustment and reserved hull volume',reservedTons,hullConfiguredCost-hullBaseCost,hullPowerAdjustment,'Hull!3:9');
  if(d.reinforcement!=='none'){
    if(config.spaceFraction)error('PLANETOID_REINFORCEMENT','reinforcement','hull','Planetoid hulls cannot use the reinforced or light hull options.','Hull!G55:G56');
    entry('reinforcement','hull',reinforce.label,'Hull strength and price adjustment',0,hullConfiguredCost*reinforce.costModifier,0,'Hull!54:56');
  }
  if(d.armourPoints<config.baseArmour)error('NATURAL_ARMOUR','armourPoints','hull',`${config.label} already provides ${config.baseArmour} armour; the total cannot be lower.`, 'Data!B24:B26');
  const addedArmour=d.armourPoints-config.baseArmour;
  if(d.armour==='none'&&addedArmour!==0)error('ARMOUR_MATERIAL','armour','hull','Select an armour material for points above the natural hull armour.','Data!B24:B26');
  if(d.armour!=='none'){
    const maximum=Math.min(armour.maximum,d.techLevel);
    if(d.armourPoints>maximum)error('ARMOUR_LIMIT','armourPoints','hull',`${armour.label} permits at most ${maximum} total armour at this TL.`, 'Data!B26; Hull!37:40');
    if(addedArmour>0)minimum(Math.max(armour.tl,d.armourPoints),'armour','hull',armour.label,'Hull!I37:I40');
    const tons=addedArmour*internalTons*config.armourFactor*armour.fraction;
    entry('armour','hull',armour.label,`${addedArmour} added points; ${d.armourPoints} total`,tons,tons*armour.costPerTon,0,'Main!8; Hull!37:40');
    if(!addedArmour)warn('UNUSED_ARMOUR_MATERIAL','armour','hull','An armour material is selected, but no points are added.','Main!8');
  }
  const mTons=d.manoeuvre>0?d.hullTons*d.manoeuvre*0.01:0,mPower=d.manoeuvre>0?ceil(d.hullTons*d.manoeuvre*0.1):0;
  const jTons=d.jump>0?Math.max(10,d.hullTons*d.jump*0.025+5):0,jPower=d.jump>0?ceil(d.hullTons*d.jump*0.1):0;
  if(d.manoeuvre>0){minimum(MANOEUVRE_TLS[d.manoeuvre]??99,'manoeuvre','drives','Manoeuvre drive','Drives!29:39');entry('manoeuvre','drives','Manoeuvre drive',`Thrust ${d.manoeuvre}`,mTons,mTons*2000000,mPower,'Drives!C30:E39');}
  if(d.jump>0){minimum(JUMP_TLS[d.jump]??99,'jump','drives','Jump drive','Drives!162:168');entry('jump','drives','Jump drive',`Jump ${d.jump}`,jTons,jTons*1500000,jPower,'Drives!C163:E168');}
  if(d.manoeuvre===0)warn('NO_MANOEUVRE','manoeuvre','drives','No manoeuvre drive is installed; the intended mission needs review.','Main!G19');
  const bridge=lookup(BRIDGES,d.bridge),bridgeNormalTons=d.hullTons<201?10:d.hullTons<1001?20:40;
  const bridgeSmallTons=d.hullTons<201?6:d.hullTons<1001?10:20;
  if(d.bridge==='none')error('NO_BRIDGE','bridge','control','Install a bridge for this ordinary ship.','Control!3:7');
  else entry('bridge','control',bridge.label,'Size band and Cr500,000 per 100 tons',d.bridge==='small'?bridgeSmallTons:bridgeNormalTons,ceil(d.hullTons/100)*500000*(d.bridge==='small'?0.5:1),0,'Control!C6:E7; Control!29:34');
  if(d.bridge==='small')warn('SMALL_BRIDGE','bridge','control','The small bridge carries its operational disadvantage; account for it during play.','Control!6');
  const computer=lookup(COMPUTERS,d.computer),sensor=lookup(SENSORS,d.sensors);
  const computerCost=computer.costCr*(1+0.5*Number(d.computerFib)+0.5*Number(d.computerBis));
  const jumpBandwidth=computer.bandwidth+(d.computerBis&&d.computer!=='none'?5:0),requiredJumpBandwidth=Math.max(0,d.jump)*5;
  if(d.computer==='none'){
    error('NO_COMPUTER','computer','control','Install a computer for the ship.','Computer!3:10');
    if(d.computerFib||d.computerBis)error('COMPUTER_OPTION','computer','control','Computer options require an installed computer.','Main!M67');
  }else{minimum(computer.tl,'computer','control',computer.label,'Computer!3:10');entry('computer','control',computer.label,`${computer.bandwidth} processing${d.computerFib?' /fib':''}${d.computerBis?' /bis':''}`,0,computerCost,0,'Main!M67; Computer!3:10');}
  if(d.jump>0){
    entry('jump-software','control','Jump Control software',`Jump Control/${d.jump}; ${requiredJumpBandwidth} processing`,0,d.jump*100000,0,'Computer!52:57');
    if(jumpBandwidth<requiredJumpBandwidth)error('JUMP_SOFTWARE_CAPACITY','computer','control',`Jump Control/${d.jump} needs ${requiredJumpBandwidth} processing; this computer supplies ${jumpBandwidth} for Jump Control.`,'Computer!52:57; Core Rulebook Update 2022 p181');
  }
  minimum(sensor.tl,'sensors','control',sensor.label,'Sensors!3:8');
  entry('sensors','control',sensor.label+' sensors',`Sensor DM ${sensor.dm>=0?'+':''}${sensor.dm}`,sensor.tons,sensor.costCr,sensor.power,'Sensors!3:8');
  if(d.sensors==='none')warn('NO_SENSORS','sensors','control','No sensor suite is installed.','Sensors!3');
  let usedHardpoints=0,gunners=0;
  d.turrets.forEach((group,index)=>{
    const mount=lookup(MOUNTS,group.mount),weapons=['weapon1','weapon2','weapon3','weapon4'].map(field=>lookup(WEAPONS,group[field])).filter(weapon=>weapon.id!=='none');
    minimum(mount.tl,`turrets[${index}].mount`,'weapons',mount.label,'Weapons!201:205');
    if(weapons.length>mount.slots)error('MOUNT_CAPACITY',`turrets[${index}]`,'weapons',`${mount.label} holds ${mount.slots} weapons; ${weapons.length} are selected.`,'Weapons!F201:F205');
    if(!weapons.length)warn('EMPTY_TURRET',`turrets[${index}]`,'weapons','This mount has no weapon installed.','Weapons!201:205');
    usedHardpoints+=group.quantity;gunners+=group.quantity*mount.gunners;
    entry(`mount-${index}`,'weapons',mount.label,`${group.quantity} identical mounts`,mount.tons*group.quantity,mount.costCr*group.quantity,mount.power*group.quantity,'Weapons!201:205');
    weapons.forEach((weapon,slot)=>{
      minimum(weapon.tl,`turrets[${index}].weapon${slot+1}`,'weapons',weapon.label,'Weapons!214:224');
      entry(`weapon-${index}-${slot}`,'weapons',weapon.label,`${group.quantity} weapons`,0,weapon.costCr*group.quantity,weapon.power*group.quantity,'Weapons!214:224');
      if(weapon.ammunition)warn('AMMUNITION_REQUIRED',`turrets[${index}]`,'weapons',`${weapon.label} ammunition and magazine allocations require a referee-supplied custom component; they are not automatically included.`,'Weapons!214:224; Ammunition!3:44');
    });
  });
  const hardpoints=Math.floor(d.hullTons/100);
  if(usedHardpoints>hardpoints)error('HARDPOINT_LIMIT','turrets','weapons',`${usedHardpoints} hardpoints are occupied; the hull provides ${hardpoints}.`,'Data!B45:B51');
  const roomKinds=ACCOMMODATION.filter(room=>room.id!=='double');
  let longAccommodationTons=0;
  for(const room of roomKinds){
    const count=d[room.field],tons=room.tons*count;
    if(room.id!=='low')longAccommodationTons+=tons;
    if(count)entry(room.field,'accommodation',room.label,`${count} installed`,tons,room.costCr*count,ceil((room.power??0)*count),'Accommodation!3:7; Main!374:388');
  }
  const commonAreaTons=d.autoCommons?ceil(longAccommodationTons*0.25):d.commonAreaTons;
  if(commonAreaTons)entry('commons','accommodation','Common area',d.autoCommons?'25% of long-duration accommodation, rounded up':'Manual allocation',commonAreaTons,commonAreaTons*100000,0,'Commons!C3; Main!396');
  if(!d.autoCommons&&commonAreaTons<ceil(longAccommodationTons*0.25))warn('COMMONS_REDUCTION','commonAreaTons','accommodation','The manual common area is below the workbook’s suggested 25% allocation.','Commons!C3');
  d.fittings.forEach((installed,index)=>{
    const fitting=lookup(FITTINGS,installed.fitting);
    if(fitting.minimum&&installed.size<fitting.minimum)error('FITTING_SIZE',`fittings[${index}].size`,'fittings',`${fitting.label} requires a size of at least ${fitting.minimum}.`,'Commons!14:24');
    if(!fitting.minimum&&installed.size!==1)error('FIXED_FITTING_SIZE',`fittings[${index}].size`,'fittings',`${fitting.label} is a fixed fitting; use size 1 and change quantity for multiple installations.`,'Commons!14:24; Main!H397:I404');
    const units=installed.size*installed.quantity;
    entry(`fitting-${index}`,'fittings',fitting.label,`${installed.quantity} × size ${installed.size}`,fitting.tonsPerUnit*units,fitting.costPerUnit*units,0,'Commons!14:24; Main!397:404');
  });
  d.customComponents.forEach((component,index)=>{
    entry(`custom-${index}`,'fittings',component.label,`${component.quantity} custom components`,component.tons*component.quantity,component.costCr*component.quantity,component.power*component.quantity,'Referee-supplied values');
    warn('CUSTOM_COMPONENT',`customComponents[${index}]`,'fittings',`${component.label}: volume, price and power are included as entered; its rules and other effects need referee review.`);
  });
  const processorTons=d.processingTonsPerDay*0.05,processorPower=ceil(d.processingTonsPerDay*0.05);
  if(d.fuelScoops)entry('scoops','fuel','Fuel scoops',d.configuration==='streamlined'?'Included in streamlined hull price':'Added scoop installation',0,d.configuration==='streamlined'?0:1000000,0,'Fuel!55');
  if(d.processingTonsPerDay)entry('processors','fuel','Fuel processors',`${d.processingTonsPerDay} tons per day`,processorTons,d.processingTonsPerDay*2500,processorPower,'Fuel!60; Main!46');
  const normalPower=ledger.reduce((sum,item)=>sum+(item.id==='jump'?0:item.power),0);
  // The source jump branch deliberately uses raw Main!L4/2, before planetoid adjustment.
  const jumpPower=d.jump>0?rawBasicPower/2+jPower:0,powerRequired=Math.max(normalPower,jumpPower);
  const plant=lookup(PLANTS,d.powerPlant),powerGenerated=d.powerPlant==='none'?0:(d.autoPower?ceil(Math.max(0,powerRequired)):d.powerOutput);
  const reactorTons=plant.powerPerTon?powerGenerated/plant.powerPerTon:0;
  if(d.powerPlant==='none')error('NO_POWER_PLANT','powerPlant','power','Install a reactor for the ship.','Power!3:8');
  else{
    minimum(plant.tl,'powerPlant','power',plant.label,'Power!6:8');
    if(powerGenerated<1)error('REACTOR_OUTPUT','powerOutput','power','An installed fusion reactor must provide at least one power point.','Main!H30');
    entry('reactor','power',plant.label,`${powerGenerated} power generated`,reactorTons,reactorTons*plant.costPerTon,0,'Power!6:8; Main!30');
  }
  if(powerGenerated+1e-8<powerRequired)error('POWER_SHORTFALL','powerOutput','power',`The ship needs ${rounded(powerRequired)} power; the reactor supplies ${rounded(powerGenerated)}.`,'Main!L426');
  const reactorFuelTons=ceil(reactorTons*0.1)*(d.fuelWeeks/4),jumpFuelTons=d.hullTons*d.jumpFuel*0.1;
  entry('jump-fuel','fuel','Jump fuel',`Fuel for ${d.jumpFuel} parsecs`,jumpFuelTons,0,0,'Fuel!B28:B50');
  entry('reactor-fuel','fuel','Reactor fuel',`${d.fuelWeeks} weeks at standard consumption`,reactorFuelTons,0,0,'Fuel!C12; Fuel!E30:E50');
  if(d.additionalFuel)entry('extra-fuel','fuel','Additional fuel','Extra tank volume',d.additionalFuel,0,0,'Main!44');
  if(d.jumpFuel<d.jump)warn('JUMP_FUEL_SHORTFALL','jumpFuel','fuel',`The tanks hold fuel for ${d.jumpFuel} parsecs, below the Jump-${d.jump} drive’s full range.`,'Main!G39');
  if(d.jump===0&&d.jumpFuel>0)warn('FUEL_WITHOUT_JUMP','jumpFuel','fuel','Jump fuel is allocated but no jump drive is installed.','Main!39');
  if(d.fuelling==='wilderness'&&!d.fuelScoops)warn('WILDERNESS_SCOOPS','fuelling','fuel','Wilderness refuelling is budgeted, but no fuel scoops are installed.','Finalisation!E49');
  if(d.fuelling!=='refined'&&d.jump>0&&!d.processingTonsPerDay)warn('UNREFINED_JUMP_FUEL','fuelling','fuel','Unrefined or wilderness jump fuel is budgeted without an installed fuel processor.','Finalisation!E49');
  const occupied={},roleCounts={};let crewCount=0,monthlySalaryCr=0,monthlyLifeSupportCr=0;
  for(const member of d.crew){
    const role=lookup(ROLES,member.role),room=lookup(ACCOMMODATION,member.accommodation);
    crewCount+=member.quantity;roleCounts[member.role]=(roleCounts[member.role]??0)+member.quantity;
    monthlySalaryCr+=member.quantity*role.salaryCr*0.5*(d.crewSkill+1);
    monthlyLifeSupportCr+=member.quantity*room.lifeSupportCr;
    occupied[room.field]=(occupied[room.field]??0)+member.quantity/room.capacity;
    if(room.id==='low'&&member.role!=='frozen-watch')warn('CREW_IN_LOW_BERTH','crew','crew',`${role.label} assigned to a low berth cannot be assumed available while in suspended animation.`,'Accommodation!7; Main!347:363');
  }
  for(const room of roomKinds)if(ceil(occupied[room.field]??0)>d[room.field])error('ACCOMMODATION_SHORTFALL',room.field,'accommodation',`${ceil(occupied[room.field]??0)} ${room.label.toLowerCase()} spaces are required by crew assignments; ${d[room.field]} are installed.`,'Accommodation!M3:M7');
  const recommendations={pilot:d.manoeuvre>0?1:0,astrogator:d.jump>0?1:0,engineer:Math.max(d.jump>0?1:0,Math.floor((mTons+jTons+reactorTons)/35)),maintenance:Math.floor(internalTons/1000),gunner:gunners,administrator:Math.floor(internalTons/2000)};
  const supportBase=['captain','pilot','astrogator','engineer','maintenance','general','gunner','sensop','subcraft','steward','administrator'].reduce((sum,role)=>sum+(roleCounts[role]??0),0);
  recommendations.medic=Math.floor(supportBase/120);
  recommendations.officer=Math.floor(supportBase/20);
  for(const [role,count] of Object.entries(recommendations))if((roleCounts[role]??0)<count)warn('CREW_RECOMMENDATION','crew','crew',`The workbook recommends ${count} ${lookup(ROLES,role).label.toLowerCase()}${count===1?'':'s'} for this commercial design; ${roleCounts[role]??0} assigned.`,'Crew!3:17');
  let lifeSupport={carried:0,internalCapacity:0,internalUnits:0,cargoUnits:0,cargoTons:0,dailyUse:0,enduranceDays:null,stockValueCr:0};
  try{
    lifeSupport=evaluateLifeSupport({hullTons:d.hullTons,loadMode:d.lssLoadMode,units:d.lssUnits,
      awakePeople:d.lssAwakePassengers+d.crew.filter(member=>member.accommodation!=='low').reduce((sum,member)=>sum+member.quantity,0),
      frozenPeople:d.lssLowPassengers+d.crew.filter(member=>member.accommodation==='low').reduce((sum,member)=>sum+member.quantity,0)});
    if(lifeSupport.cargoTons)ledger.push({id:'lss-overflow',section:'accommodation',label:'Extra life-support stores',detail:`${lifeSupport.cargoUnits} LSS units beyond internal capacity`,tons:lifeSupport.cargoTons,costCr:0,power:0,source:lifeSupport.source});
    if(lifeSupport.dailyUse>0&&lifeSupport.carried===0)warn('NO_LSS_STORES','lssUnits','accommodation','People are aboard, but no life-support stores are carried.','Cluster Truck p14');
    if(d.lssAwakePassengers||d.lssLowPassengers)warn('PASSENGER_SUPPORT_SCOPE','lssAwakePassengers','accommodation','Additional passengers are counted for LSS consumption only. Allocate their accommodation, monthly support costs and any passenger effects separately.','Cluster Truck p14');
  }catch(failure){error('LSS_INPUTS','lssUnits','accommodation',failure.message,'Cluster Truck p14');}
  const rawUsed=ledger.reduce((sum,item)=>sum+item.tons,0),remainingTons=rounded(d.hullTons-rawUsed),usedTons=rounded(rawUsed);
  if(remainingTons<0)error('TONNAGE_EXCEEDED','hullTons','hull',`The design exceeds hull capacity by ${Math.abs(remainingTons)} tons.`,'Data!B13');
  const constructionCostCr=ledger.reduce((sum,item)=>sum+item.costCr,0);
  const priceFactor={default:1,standardised:0.9,bespoke:1.01}[d.designType],costCr=constructionCostCr*priceFactor;
  if(priceFactor!==1)entry('design-price','finance',d.designType==='standardised'?'Standardised design discount':'Bespoke design surcharge',`${d.designType==='standardised'?'−10%':'+1%'} construction price`,0,costCr-constructionCostCr,0,'Finalisation!4:6');
  const financedPrincipalCr=Math.max(costCr*(1-d.ownershipPercent/100)-d.shipShares*1000000,0);
  const monthlyMortgageCr=d.payment==='mortgage'?financedPrincipalCr/240:0,baseMaintenanceCr=costCr/12000;
  const hullPointsAsBuilt=ceil(d.hullTons/2.5*(1+config.hullModifier+reinforce.hullModifier));
  const quirks=evaluateQuirks(d.quirks,{hullPoints:hullPointsAsBuilt,maintenanceCr:baseMaintenanceCr});
  diagnostics.push(...quirks.diagnostics);
  const {hullPoints,maintenanceCr}=quirks.totals;
  const fuelRate={wilderness:0,unrefined:100,refined:500}[d.fuelling];
  const monthlyJumpFuelCr=d.jump>0?d.hullTons*d.jump*0.1*fuelRate*d.jumpsPerMonth:0;
  const monthlyOperatingCr=monthlyMortgageCr+maintenanceCr+monthlySalaryCr+monthlyLifeSupportCr+monthlyJumpFuelCr;
  const totals={tonnage:d.hullTons,usedTons,remainingTons,cargoTons:Math.max(0,remainingTons),costCr,constructionCostCr,financedPrincipalCr,maintenanceCr,baseMaintenanceCr,monthlyMortgageCr,monthlySalaryCr,monthlyLifeSupportCr,monthlyJumpFuelCr,monthlyOperatingCr,crewCount,powerRequired,powerGenerated,powerRemaining:powerGenerated-powerRequired,normalPower,jumpPower,hullPoints,hullPointsAsBuilt,requiredTechLevel:Math.max(...requiredTls),jumpFuelTons,reactorFuelTons,fuelTons:jumpFuelTons+reactorFuelTons+d.additionalFuel,reactorTons,commonAreaTons,hardpoints,usedHardpoints,remainingHardpoints:hardpoints-usedHardpoints,computerBandwidth:computer.bandwidth,jumpBandwidth,sensorDM:sensor.dm+quirks.modifiers.sensorDM,baseSensorDM:sensor.dm,
    lssCarried:lifeSupport.carried,lssInternalCapacity:lifeSupport.internalCapacity,lssInternalUnits:lifeSupport.internalUnits,lssCargoUnits:lifeSupport.cargoUnits,lssCargoTons:lifeSupport.cargoTons,lssDailyUse:lifeSupport.dailyUse,lssEnduranceDays:lifeSupport.enduranceDays,lssStockValueCr:lifeSupport.stockValueCr};
  // Structural bounds make this defensive gate unreachable for valid numeric inputs.
  if(Object.values(totals).some(value=>value!==null&&!Number.isFinite(value))||ledger.some(item=>['tons','costCr','power'].some(key=>!Number.isFinite(item[key]))))return {status:'invalid',diagnostics:[...diagnostics,{severity:'error',code:'CALCULATION_RANGE',field:'design',section:'hull',message:'Values exceed the finite calculation range.'}],totals:emptyTotals(),ledger:[],coverage:clone(COVERAGE),source:clone(SOURCE)};
  return {status:diagnostics.some(item=>item.severity==='error')?'invalid':diagnostics.some(item=>item.severity==='warning')?'review':'checked',diagnostics,totals,ledger,coverage:clone(COVERAGE),source:clone(SOURCE),version:VERSION,recommendations,lifeSupport,quirks};
}
