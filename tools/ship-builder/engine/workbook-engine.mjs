import MODEL from './workbook-model.mjs';
import CONTROLS from './workbook-controls.mjs';
import {createWorkbook,isFormulaError} from './formula-runtime.mjs';
import {buildWorkbookCatalogue,applyWorkbookAction} from './workbook-catalogue.mjs';
import {evaluateWorkbookOperations} from './workbook-operations.mjs';
import {getHighTechCorrections,getHighTechDiagnostics} from './high-tech-overrides.mjs';
import {getPublishedExampleEntries,getPublishedExample} from './published-examples.mjs';
import {legacyCreateDesign,legacyCreateExample,legacyApplySelection} from './legacy-schema.mjs';
import {migrateLegacy} from './legacy-migration.mjs';
import {getQuirkControl,QUIRKS,evaluateQuirks} from './quirks.mjs';
import {MOUNTS,WEAPONS,FITTINGS,ROLES} from './catalogue.mjs';

export const API_VERSION=2;
export const VERSION='2.0.0-alpha.1';
export const SOURCE=Object.freeze({title:'Technetium’s MGT2 High Guard Worksheet',version:'1.30.05',modifiedDate:'2026-11-28',attribution:'Based on Technetium’s MGT2 High Guard Worksheet v1.30.05.'});
const clone=structuredClone;
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
const manifest=new Map(CONTROLS.controls.map(c=>[`Main!${c.cell}`,c]));
const topKeys=['schemaVersion','name','notes','inputs','quirks','lssLoadMode','lssUnits','consumablesMode','accountingDays','ratePeriodDays','lssUnitPriceCr','jumpPowerMode','autoPower','allowAdditionalAdvantages','customComponents','legacyExtras','additionalDuties','additionalFTLSoftware'];
const defaults={schemaVersion:2,name:'Untitled ship',notes:'',inputs:{},quirks:[],lssLoadMode:'full',lssUnits:0,consumablesMode:'core',accountingDays:28,ratePeriodDays:28,lssUnitPriceCr:150,jumpPowerMode:'full',autoPower:true,allowAdditionalAdvantages:false,customComponents:[],legacyExtras:[],additionalDuties:[],additionalFTLSoftware:[]};
const exampleDuties=[{crewRow:348,role:'sensop'},{crewRow:349,role:'administrator'},{crewRow:349,role:'medic'},{crewRow:351,role:'maintenance'}];
const legacyRooms={luxury:'Luxury Staterooms',high:'High Staterooms',standard:'Staterooms',double:'Staterooms, Double Occupancy',barracks:'Barracks',low:'Low Berths'};
const ftlPrograms=new Map(Object.entries(MODEL.sheets.Computer.values).filter(([cell,value])=>/^A\d+$/.test(cell)&&typeof value==='string'&&/^(Jump|Hop|Skip) Control\/\d+$/.test(value)).map(([cell,value])=>[value,Number(cell.slice(1))]));
const finite=(v,path)=>{if(typeof v!=='number'||!Number.isFinite(v)||Math.abs(v)>1e15)throw new TypeError(`${path} must be a finite number within the supported range.`);};
function keys(v,allowed,path){if(!plain(v))throw new TypeError(`${path} must be an object.`);for(const key of Object.keys(v))if(!allowed.includes(key))throw new TypeError(`${path}: unknown field ${key}.`);}
function numericRecord(record,fields,path){keys(record,fields,path);for(const key of fields){if(key==='label'){if(typeof record[key]!=='string'||!record[key].trim()||record[key].length>120)throw new TypeError(`${path}.label needs a name of at most 120 characters.`);}else finite(record[key],`${path}.${key}`);}}
function checked(input){
  if(input?.schemaVersion===1)return checked(migrateLegacy(input));
  if(plain(input)&&input.schemaVersion===2&&!Object.hasOwn(input,'additionalFTLSoftware'))input={...input,additionalFTLSoftware:[]};
  if(plain(input)&&input.schemaVersion===2&&!Object.hasOwn(input,'allowAdditionalAdvantages'))input={...input,allowAdditionalAdvantages:false};
  keys(input,topKeys,'design');if(input.schemaVersion!==2)throw new TypeError('Unsupported ship design schema version.');
  for(const key of topKeys)if(!Object.hasOwn(input,key))throw new TypeError(`${key} is required.`);
  for(const [key,max]of [['name',120],['notes',5000]])if(typeof input[key]!=='string'||input[key].length>max)throw new TypeError(`${key} must be text of at most ${max} characters.`);
  keys(input.inputs,[...manifest.keys()],'inputs');
  for(const [field,value]of Object.entries(input.inputs)){
    const control=manifest.get(field);
    if(control.type==='number'||control.valueType==='number')finite(value,field);
    else if(control.type==='checkbox'){if(typeof value!=='boolean')throw new TypeError(`${field} must be true or false.`);}
    else if(value!==null&&typeof value!=='string'&&typeof value!=='number')throw new TypeError(`${field} must be a literal input value.`);
    if(typeof value==='number')finite(value,field);
    if(typeof value==='string'&&(value.length>500||value.startsWith('=')))throw new TypeError(`${field} must be a short literal selection, not a formula.`);
  }
  if(!Array.isArray(input.quirks)||new Set(input.quirks).size!==input.quirks.length||input.quirks.some(id=>!QUIRKS.some(q=>q.id===id)))throw new TypeError('Choose unique, known spacecraft quirks.');
  for(const [key,values]of Object.entries({lssLoadMode:['full','manual'],consumablesMode:['core','lss'],jumpPowerMode:['full','emergency']}))if(!values.includes(input[key]))throw new TypeError(`${key}: unknown selection.`);
  for(const key of ['lssUnits','accountingDays','ratePeriodDays','lssUnitPriceCr'])finite(input[key],key);
  if(typeof input.autoPower!=='boolean')throw new TypeError('autoPower must be true or false.');
  if(typeof input.allowAdditionalAdvantages!=='boolean')throw new TypeError('allowAdditionalAdvantages must be true or false.');
  if(!Array.isArray(input.customComponents)||input.customComponents.length>100)throw new TypeError('customComponents must contain at most 100 rows.');
  input.customComponents.forEach((r,i)=>numericRecord(r,['label','quantity','tons','costCr','power'],`customComponents[${i}]`));
  if(!Array.isArray(input.legacyExtras)||input.legacyExtras.length>300)throw new TypeError('legacyExtras must contain at most 300 migration records.');
  for(const extra of input.legacyExtras){
    keys(extra,['kind','record'],'legacyExtra');
    if(!['turret','fitting','crew','inactive-settings'].includes(extra.kind))throw new TypeError('Unknown migrated installation kind.');
    if(extra.kind==='inactive-settings'){keys(extra.record,['commonAreaTons','autoCommons'],'inactive settings');finite(extra.record.commonAreaTons,'commonAreaTons');if(extra.record.autoCommons!==true)throw new TypeError('Invalid inactive settings.');}
    else legacyCreateDesign({[extra.kind==='turret'?'turrets':extra.kind==='fitting'?'fittings':'crew']:[extra.record]});
  }
  if(!Array.isArray(input.additionalDuties)||input.additionalDuties.length>100)throw new TypeError('additionalDuties must contain at most 100 assignments.');
  for(const duty of input.additionalDuties){keys(duty,['crewRow','role'],'additional duty');if(!Number.isInteger(duty.crewRow)||duty.crewRow<347||duty.crewRow>364||!ROLES.some(r=>r.id===duty.role))throw new TypeError('Choose a crew position and a recognised additional duty.');}
  if(!Array.isArray(input.additionalFTLSoftware)||input.additionalFTLSoftware.length>30)throw new TypeError('additionalFTLSoftware must contain at most 30 programs.');
  const programs=new Set();for(const program of input.additionalFTLSoftware){keys(program,['program','computer'],'additional FTL software');if(!ftlPrograms.has(program.program)||!['primary','secondary'].includes(program.computer))throw new TypeError('Choose a known FTL control program and computer.');const key=`${program.computer}|${program.program}`;if(programs.has(key))throw new TypeError('Choose unique FTL software installations.');programs.add(key);}
  return clone(input);
}
export function createDesign(options={}){
  if(!plain(options))throw new TypeError('options must be an object.');
  if(options.schemaVersion===2||Object.hasOwn(options,'inputs'))return checked({...clone(defaults),...clone(options),schemaVersion:2});
  const modern=Object.fromEntries(Object.entries(options).filter(([key])=>topKeys.includes(key)&&!['name','notes','quirks','lssLoadMode','lssUnits','autoPower','customComponents'].includes(key)));
  const legacy=Object.fromEntries(Object.entries(options).filter(([key])=>!Object.hasOwn(modern,key)));
  return checked({...migrateLegacy(legacyCreateDesign(legacy)),accountingDays:defaults.accountingDays,ratePeriodDays:defaults.ratePeriodDays,...(!Object.hasOwn(legacy,'crew')?{additionalDuties:clone(exampleDuties)}:{}),...modern});
}
export function importDesign(json){if(typeof json!=='string'||json.length>1000000)throw new TypeError('Import must be a JSON string of at most 1 MB.');let value;try{value=JSON.parse(json);}catch{throw new TypeError('The file is not valid JSON.');}return checked(value);}
export function exportDesign(design){return JSON.stringify(checked(design),null,2);}
export function getExamples(){return [
  {id:'merchant-200',name:'200-ton reference merchant',description:'Synthetic M1/J1 design: three crew with explicit combined duties and four standard rooms.'},
  {id:'blank-100',name:'100-ton empty source hull',description:'The source baseline; deliberately lacks its operating systems.'},
  {id:'courier-200',name:'200-ton jump-2 courier',description:'Streamlined synthetic M2/J2 courier with fuel processing.'},
  {id:'small-craft-25',name:'25-ton small craft',description:'A small-craft starting point; choose the mission fittings.'},
  {id:'advanced-400',name:'400-ton TL16 starting point',description:'Higher technology, including molecular bonded armour.'},
  ...getPublishedExampleEntries()
];}
export function createExample(id){
  const published=getPublishedExample(id);if(published)return createDesign(published);
  if(id==='merchant-200')return createDesign();
  if(['blank-100','courier-200'].includes(id)){const d=migrateLegacy(legacyCreateExample(id));d.accountingDays=defaults.accountingDays;d.ratePeriodDays=defaults.ratePeriodDays;if(id==='courier-200')d.additionalDuties=clone(exampleDuties);return checked(d);}
  if(id==='small-craft-25')return createDesign({schemaVersion:2,name:'Small craft',inputs:{'Main!D4':8,'Main!G4':25,'Main!G19':'Thrust 1','Main!E30':'Fusion (TL 8)','Main!F53':'Cockpit','Main!B348':1,'Main!F348':'Acceleration Seats','Main!H385':1},notes:'Synthetic 25-ton small-craft starting point.'});
  if(id==='advanced-400'){const d=createDesign();d.name='Advanced starting point';Object.assign(d.inputs,{'Main!D4':16,'Main!G4':400,'Main!F8':'Molecular Bonded','Main!I8':1,'Main!E30':'Fusion (TL 15)'});return checked(d);}
  throw new TypeError('Unknown ship example.');
}
const aliases={techLevel:'D4',hullTons:'G4',armourPoints:'I8',powerOutput:'H30',additionalFuel:'F44',computerFib:'G68',computerBis:'I68',crewSkill:'G345',luxuryStaterooms:'H374',highStaterooms:'H375',standardStaterooms:'H376',barracks:'H377',lowBerths:'H387',commonAreaTons:'H396',shipShares:'D436',jumpsPerMonth:'D431',lssAwakePassengers:'B366',lssLowPassengers:'B368'};
const labelMaps={configuration:{standard:'Standard',streamlined:'Streamlined',sphere:'Sphere',close:'Close Structure',dispersed:'Dispersed Structure',planetoid:'Planetoid','buffered-planetoid':'Buffered Planetoid'},reinforcement:{none:'None',reinforced:'Reinforced',light:'Light'},armour:{none:'None','titanium-steel':'Titanium Steel',crystaliron:'Crystaliron','bonded-superdense':'Bonded Superdense'},powerPlant:{none:'None','fusion-8':'Fusion (TL 8)','fusion-12':'Fusion (TL 12)','fusion-15':'Fusion (TL 15)'},bridge:{none:'None',bridge:'Bridge',small:'Small Bridge'},sensors:{none:'None',basic:'Basic',civilian:'Civilian Grade',military:'Military Grade',improved:'Improved',advanced:'Advanced'},designType:{default:'Default',standardised:'Standardised',bespoke:'Bespoke'},payment:{mortgage:'Mortgage',upfront:'Upfront'},fuelling:{wilderness:'Wilderness',unrefined:'Unrefined',refined:'Refined'}};
const labelCells={configuration:'G5',reinforcement:'F10',armour:'F8',powerPlant:'E30',bridge:'F53',sensors:'E112',designType:'G427',payment:'D434',fuelling:'D433'};
export function applySelection(input,command){
  keys(command,['field','value'],'selection');let d=checked(input);const {field,value}=command;
  if(typeof field!=='string'||field==='schemaVersion'||field==='inputs'||field==='legacyExtras')throw new TypeError('Unknown or read-only design field.');
  if(manifest.has(field)){d.inputs[field]=clone(value);if(field==='Main!H30')d.autoPower=false;return checked(d);}
  if(topKeys.includes(field)){d[field]=clone(value);return checked(d);}
  if(aliases[field]){let v=value;if(field==='crewSkill')v=`Skill Level ${value}`;d.inputs[`Main!${aliases[field]}`]=v;if(field==='powerOutput')d.autoPower=false;return checked(d);}
  if(labelCells[field]){if(!Object.hasOwn(labelMaps[field],value))throw new TypeError(`${field}: unknown selection.`);d.inputs[`Main!${labelCells[field]}`]=labelMaps[field][value];return checked(d);}
  if(field==='manoeuvre'||field==='jump'){finite(value,field);d.inputs[`Main!${field==='jump'?'G24':'G19'}`]=value===0?'None':`${field==='jump'?'Jump':'Thrust'} ${value}`;return checked(d);}
  if(field==='jumpFuel'){finite(value,field);d.inputs['Main!G39']=value?`J-${value}`:'None';return checked(d);}
  if(field==='fuelWeeks'){finite(value,field);d.inputs['Main!G40']=`${value} Weeks`;return checked(d);}
  if(field==='computer'){d.inputs['Main!F67']=value==='none'?'None':`Computer/${String(value).replace('computer-','')}`;return checked(d);}
  if(field==='ownershipPercent'){finite(value,field);d.inputs['Main!D435']=value/100;return checked(d);}
  if(field==='fuelScoops'){if(typeof value!=='boolean')throw new TypeError('fuelScoops must be true or false.');d.inputs['Main!F45']=value?'Fuel Scoops':'None';return checked(d);}
  if(field==='processingTonsPerDay'){finite(value,field);d.inputs['Main!F46']=value?'Fuel Processors':'None';d.inputs['Main!H46']=value;return checked(d);}
  if(field==='autoCommons'){if(typeof value!=='boolean')throw new TypeError('autoCommons must be true or false.');if(value)delete d.inputs['Main!H396'];else d.inputs['Main!H396']=context(d).w.cell('Main','H396');return checked(d);}
  throw new TypeError('Unknown or read-only design field.');
}
export function applyAction(input,command){
  keys(command,['id','choice'],'action');let d=checked(input);
  if(command.id==='reactor:auto'){d.autoPower=true;return checked(d);}
  if(command.id==='reactor:manual'){d.inputs['Main!H30']=context(d).w.cell('Main','H30');d.autoPower=false;return checked(d);}
  const actions=[];for(const stage of getCatalogue(d).stages){
    const controls=[...(stage.controls??[])];for(const family of stage.families??[]){if(family.addAction)actions.push(family.addAction);for(const block of family.blocks){if(block.removeAction)actions.push(block.removeAction);controls.push(...block.controls);}}
    for(const control of controls){if(control.overrideAction)actions.push(control.overrideAction);if(control.resetAction)actions.push(control.resetAction);}
  }
  const action=actions.find(a=>a.id===command.id);if(!action||action.disabled)throw new TypeError('This action is no longer available for the current design.');
  if(action.options&&!action.options.some(o=>o.value===command.choice&&!o.disabled))throw new TypeError('Choose a currently available installation.');
  return checked(applyWorkbookAction(d,command,{validatedAction:action}));
}

function migratedExtras(d){
  const ledger=[],extraComplement=[],extraWeaponMounts=[];let extraSalaryCr=0,extraHardpoints=0,extraGunners=0,requiredTechLevel=0,smallTurrets=0,ammunitionRequired=false;
  const smallCraft=(d.inputs['Main!G4']??100)<100;
  const skill=Number(String(d.inputs['Main!G345']??'Skill Level 1').match(/\d+/)?.[0]??1);
  for(const [i,extra]of d.legacyExtras.entries()){
    const r=extra.record,id=`legacy-${i}`;
    if(extra.kind==='crew'){
      const role=ROLES.find(x=>x.id===r.role);extraSalaryCr+=r.quantity*role.salaryCr*0.5*(skill+1);
      extraComplement.push({kind:'crew',count:r.quantity,state:r.accommodation==='low'||r.role==='frozen-watch'?'frozen':'awake',roles:[r.role],sourceRoleLabel:role.label,accommodationChoice:legacyRooms[r.accommodation]});
    }else if(extra.kind==='turret'){
      const mount=MOUNTS.find(x=>x.id===r.mount),weapons=['weapon1','weapon2','weapon3','weapon4'].map(k=>WEAPONS.find(x=>x.id===r[k])).filter(x=>x.id!=='none');
      extraHardpoints+=r.quantity;extraGunners+=r.quantity;
      requiredTechLevel=Math.max(requiredTechLevel,mount.tl,...weapons.map(x=>x.tl));
      if(r.mount==='single')smallTurrets+=r.quantity;
      ammunitionRequired ||= weapons.some(x=>x.ammunition);
      extraWeaponMounts.push({kind:r.mount==='fixed'?'fixed':'turret',count:r.quantity});
      ledger.push({id,section:'weapons',label:`${mount.label} (migrated)`,detail:weapons.map(x=>x.label).join(', '),tons:mount.tons*r.quantity,costCr:(mount.costCr+weapons.reduce((s,x)=>s+x.costCr,0))*r.quantity,power:(mount.power+weapons.reduce((s,x)=>s+(smallCraft?Math.ceil(x.power*0.75):x.power),0))*r.quantity,source:'Version 1 migration; source turret mechanics'});
    }else if(extra.kind==='fitting'){
      const f=FITTINGS.find(x=>x.id===r.fitting),n=r.size*r.quantity;ledger.push({id,section:'common-areas',label:f.label+' (migrated)',detail:`${r.quantity} × size ${r.size}`,tons:f.tonsPerUnit*n,costCr:f.costPerUnit*n,power:0,source:'Version 1 migration; source common-area fittings'});
    }
  }
  return {ledger,extraComplement,extraSalaryCr,extraHardpoints,extraGunners,extraWeaponMounts,requiredTechLevel,smallTurrets,ammunitionRequired};
}
function parentMaintenanceBase(w){
  const price=w.cell('Main','M427'),carried=w.formula('=SUM(M228,M233,M238,M243,M248,M253)*(1+VLOOKUP(G427,finalCost,2,))'),factor=w.cell('Data','B78');
  for(const value of [price,carried,factor])if(isFormulaError(value))return value;
  return Math.max(0,price-carried)/12000*(1+(factor??0));
}
const cache=new Map();
function context(input){
  const d=checked(input),key=JSON.stringify(d);if(cache.has(key))return cache.get(key);
  const extras=migratedExtras(d),manual=d.customComponents.map((c,i)=>({id:`custom-${i}`,section:'custom',label:c.label,detail:`${c.quantity} custom components`,tons:c.tons*c.quantity,costCr:c.costCr*c.quantity,power:c.power*c.quantity,source:'Referee-supplied values'}));
  const additions=[...manual,...extras.ledger],addTons=additions.reduce((s,x)=>s+x.tons,0),addCost=additions.reduce((s,x)=>s+x.costCr,0),addPower=additions.reduce((s,x)=>s+x.power,0);
  const inputs={...Object.fromEntries(Array.from({length:18},(_,i)=>[`Main!B${347+i}`,0])),...d.inputs};
  const hull=inputs['Main!G4']??100,overflow=d.lssLoadMode==='manual'?Math.max(0,d.lssUnits-hull*4)/100:0;
  let ops;
  const getOperations=w=>ops??=evaluateWorkbookOperations(w,{consumablesMode:d.consumablesMode,accountingDays:d.accountingDays,ratePeriodDays:d.ratePeriodDays,lssUnitPriceCr:d.lssUnitPriceCr,loadMode:d.lssLoadMode,units:d.lssUnits,extraComplement:extras.extraComplement,extraSalaryCr:extras.extraSalaryCr,extraWeaponMounts:extras.extraWeaponMounts,additionalDuties:d.additionalDuties});
  const jumpBasic=d.jumpPowerMode==='emergency'?'SUM(L4:L14)/2':'SUM(L4:L14)';
  const correctedPower=`=LET(jump, SUM(${jumpBasic}, MAX(MAX(L24:L25)-H34, 0)), normal, SUM(L4:L18,MAX(L19:L20),L21:L23,L26:L63,L112:L341,L373:L422,${addPower}), MAX(jump, normal))`;
  const hullFormula='=ROUNDDOWN(dataTonnageExternal/IF(dataType="Luriani",2,VLOOKUP(dataTonnageExternal,$A$101:$B$104,2)),0)*(1+IF(dataType="K\'Kree",-0.25,0)+VLOOKUP(Main!G5,hullConfiguration,6,)+VLOOKUP(Main!F10,hullReinforcement,6,))';
  const corrections={
    ...getHighTechCorrections(d.allowAdditionalAdvantages),
    'Options!A509':'Standard Craft Docking System',
    'Main!L341':MODEL.sheets.Main.formulas.L341.replaceAll('optionsAlien1','optionsAlien2'),
    'Main!M341':MODEL.sheets.Main.formulas.M341.replaceAll('optionsAlien1','optionsAlien2'),
    'Data!B7':hullFormula,
    'Main!L426':correctedPower,
    'Main!M426':w=>{const base=w.formula(`=SUM(M4:M422)+${addCost}`);if(isFormulaError(base))return base;let software=0;for(const item of d.additionalFTLSoftware){const price=w.cell('Computer',`D${ftlPrograms.get(item.program)}`);if(isFormulaError(price))return price;software+=price;}const factor=w.cell('Data','B71');return isFormulaError(factor)?factor:base+software*(1+(factor??0));},
    'Main!J426':w=>{const base=w.formula(MODEL.sheets.Main.formulas.J426);if(isFormulaError(base))return base;return Math.max(base,extras.requiredTechLevel,...d.additionalFTLSoftware.map(item=>w.cell('Computer',`B${ftlPrograms.get(item.program)}`)));},
    'Data!B13':`=ROUND(Main!G4-SUM(Main!K5:K421)-${addTons+overflow},4)`,
    'Main!H435':w=>{const result=getOperations(w).supportBudget;return result&&Number.isFinite(result.totalCr)?-result.totalCr:null;},
    'Main!M428':w=>{
      const base=parentMaintenanceBase(w);if(isFormulaError(base))return base;
      return evaluateQuirks(d.quirks,{maintenanceCr:base,hullPoints:0}).totals.maintenanceCr;
    }
  };
  if(d.allowAdditionalAdvantages){
    // Broaden selectable advantages without choosing extra ones automatically.
    // The ordinary defaults use the identical inputs with the waiver disabled;
    // explicit O/P/Q choices continue to win, including an over-budget choice.
    const standard=context({...d,allowAdditionalAdvantages:false}).w;
    for(const control of CONTROLS.controls){
      const field=`Main!${control.cell}`;
      if(control.autoFormula&&/^Advantage or disadvantage/.test(control.label)&&!Object.hasOwn(inputs,field))corrections[field]=standard.cell('Main',control.cell);
    }
  }
  if(inputs['Main!G5']==='Streamlined')corrections['Main!F45']='Fuel Scoops';
  // Fuel-storage loads can themselves depend on reactor size. Solve the actual
  // numerical design to a stable whole-power output instead of introducing a
  // spreadsheet self-reference or accepting an arbitrary cached answer.
  let w,autoPowerFailure=null;
  if(d.autoPower){
    let output=0,settled=false;
    for(let iteration=0;iteration<32;iteration++){
      corrections['Main!H30']=output;
      w=createWorkbook(MODEL,{inputs,corrections});
      if(w.cell('Main','E30')==='None'){settled=true;break;}
      const minimum=w.formula('=VLOOKUP(E30,powerPlant,8,)'),required=w.cell('Main','L426');
      if(!validNumber(minimum)||!validNumber(required)){autoPowerFailure='Automatic reactor sizing encountered an unresolved component load.';break;}
      const next=Math.max(minimum,Math.ceil(required-1e-10));
      if(next===output){settled=true;break;}
      if(next<0||next>1e12){autoPowerFailure='The selected loads do not permit a finite supported reactor size.';break;}
      output=next;
    }
    if(!settled&&!autoPowerFailure)autoPowerFailure='Automatic reactor sizing did not converge. Review the selected loads or enter an explicit output.';
  }else w=createWorkbook(MODEL,{inputs,corrections});
  const result={d,w,getOperations:()=>getOperations(w),additions,extras,overflow,addPower,autoPowerFailure};
  cache.set(key,result);if(cache.size>4)cache.delete(cache.keys().next().value);return result;
}
const operationControls=d=>[
  {field:'consumablesMode',label:'Use LSS',type:'checkbox',value:d.consumablesMode,checkedValue:'lss',uncheckedValue:'core',options:[{value:'core',label:'No — Core person charges'},{value:'lss',label:'Yes — LSS consumption × unit price'}],help:(d.consumablesMode==='lss'?'LSS mode selected. Uncheck for Core person charges.':'Core mode selected. Check for LSS consumption × unit price.')+' Cabin overhead applies once; carried stores and endurance remain visible.',source:'Core Update 2022 p154; Cluster Truck p14; documented accounting option'},
  {field:'accountingDays',label:'Budget duration',type:'number',value:d.accountingDays,min:1,max:3650,step:1,unit:'days',help:'New designs use a 28-day month. Saved designs retain their chosen period.'},
  {field:'ratePeriodDays',label:'Core rate period',type:'number',value:d.ratePeriodDays,min:1,max:3650,step:1,unit:'days',help:'Periodic cabin, crew and Core consumables rates are prorated to the budget duration. Default: 28 days.'},
  {field:'lssUnitPriceCr',label:'LSS unit price',type:'number',value:d.lssUnitPriceCr,min:0,max:1000000,step:1,unit:'Cr/LSS',help:'Cr150 is the single-unit retail reference. No fixed bulk rate is listed; negotiation can reduce it by 5% per positive Effect. Enter the agreed price.',source:'Cluster Truck p14'}
];
export function getCatalogue(input=createDesign()){
  const {d,w}=context(input);const catalogue=buildWorkbookCatalogue(d,w);
  catalogue.version=VERSION;catalogue.source=SOURCE;catalogue.examples=getExamples();
  catalogue.stages.find(s=>s.id==='hull')?.controls.push({field:'allowAdditionalAdvantages',label:'Allow additional advantages',type:'checkbox',value:d.allowAdditionalAdvantages,help:'Referee override: allow extra positive advantage points within the existing component selectors. Automatic choices stay within normal limits. Tier eligibility, component exclusions and disadvantage limits remain; the selected tier’s cost and TL rules stay in use. Excess points are identified on the final sheet.',source:'High Guard Update 2022 pp70–71; explicit referee override'});
  const power=catalogue.stages.find(s=>s.id==='power');
  power?.controls.unshift({field:'autoPower',label:'Size reactor automatically',type:'checkbox',value:d.autoPower,help:'Sizes the primary reactor for the selected operating policy. Solar power remains separately identified.'},{field:'jumpPowerMode',label:'Basic systems during jump',type:'select',value:d.jumpPowerMode,options:[{value:'full',label:'Full basic systems'},{value:'emergency',label:'Reduced basic systems (emergency)'}],help:'Reduced basic systems is an explicit operating compromise, not the default.',source:'High Guard Update 2022 pp17–18'});
  for(const stage of catalogue.stages)for(const c of [...stage.controls,...(stage.families??[]).flatMap(f=>f.blocks.flatMap(b=>b.controls))])if(c.field==='Main!H30')Object.assign(c,{mode:d.autoPower?'automatic':'manual',readOnly:d.autoPower,value:w.cell('Main','H30'),overrideAction:d.autoPower?{id:'reactor:manual',label:'Set manually'}:undefined,resetAction:d.autoPower?undefined:{id:'reactor:auto',label:'Size automatically'}});
  catalogue.stages.find(s=>s.id==='crew')?.controls.push({field:'additionalDuties',label:'Additional duties',type:'records',value:d.additionalDuties,maxItems:100,help:'Give an existing crew group another duty without adding people, cabins or pay.',defaultItem:{crewRow:348,role:'sensop'},columns:[{field:'crewRow',label:'Crew position',type:'select',options:Array.from({length:18},(_,i)=>({value:347+i,label:String(w.cell('Main',`D${347+i}`)||`Crew ${i+1}`)}))},{field:'role',label:'Additional duty',type:'select',options:ROLES.map(r=>({value:r.id,label:r.label}))}]});
  catalogue.stages.find(s=>s.id==='computer')?.controls.push({field:'additionalFTLSoftware',label:'Additional FTL control programs',type:'records',value:d.additionalFTLSoftware,maxItems:30,help:'Use separate programs for different FTL drive families. Each program must fit its selected computer; bandwidth is never pooled.',defaultItem:{program:'Jump Control/1',computer:'primary'},columns:[{field:'program',label:'Control software',type:'select',options:[...ftlPrograms.keys()].map(value=>({value,label:value}))},{field:'computer',label:'Runs on',type:'select',options:[{value:'primary',label:'Primary computer'},{value:'secondary',label:'Secondary computer'}]}]});
  catalogue.stages.push({id:'life-support',name:'Life support & budget',description:'One crew and passenger complement drives both physical stores and recurring support costs.',controls:[
    {field:'lssLoadMode',label:'Stores carried',type:'select',value:d.lssLoadMode,options:[{value:'full',label:'Full internal capacity'},{value:'manual',label:'Manual total quantity'}],source:'Cluster Truck p14'},
    {field:'lssUnits',label:'Manual stores carried',type:'number',value:d.lssUnits,min:0,max:10000000,step:0.1,unit:'LSS',readOnly:d.lssLoadMode==='full',help:'Internal capacity is four LSS per hull ton. Excess stores consume 0.01 cargo tons per LSS.'},...operationControls(d)
  ]},{id:'quirks',name:'Ship quirks',description:'Add or remove each Core spacecraft quirk; explicit refits remain separate choices.',controls:[{...getQuirkControl(),value:d.quirks}]},{id:'custom',name:'Custom components',description:'Explicit referee entries supplement the full worksheet catalogue.',controls:[{field:'customComponents',label:'Custom components',type:'records',value:d.customComponents,maxItems:100,defaultItem:{label:'Custom component',quantity:1,tons:1,costCr:0,power:0},columns:[{field:'label',label:'Component',type:'text',maxLength:120},...['quantity','tons','costCr','power'].map(field=>({field,label:{quantity:'Quantity',tons:'Tons each',costCr:'Cost each',power:'Power each'}[field],type:'number',min:field==='quantity'?1:0,max:field==='costCr'?1e12:field==='tons'?2000:100000,step:field==='tons'||field==='power'?0.01:1}))]}]},{id:'notes',name:'Notes',controls:[{field:'notes',label:'Design notes',type:'text',value:d.notes,maxLength:5000}]});
  return clone(catalogue);
}

function issueFactory(diagnostics){return (severity,code,field,section,message,source)=>diagnostics.push({severity,code,field,section,message,...(source?{source}:{})});}
const flat=v=>Array.isArray(v)?v.flat(Infinity):[v];
const validNumber=v=>typeof v==='number'&&Number.isFinite(v);
const rowStage=row=>CONTROLS.stages.find(s=>row>=s.firstRow&&row<=s.lastRow)?.id??'hull';
function sourceValidation(d,w,issue){
  for(const control of CONTROLS.controls){
    const field=`Main!${control.cell}`,value=w.cell('Main',control.cell),v=control.validation;
    if(isFormulaError(value)){issue('error','CALCULATION',field,control.stage,`${control.label}: ${value.detail||value.code}`,control.source);continue;}
    if(!v||((value===null||value==='')&&v.allowBlank))continue;
    let good=true;
    if(v.type==='list'){
      let options=control.options?.map(o=>o.value);
      if(!options){const list=w.formula(control.optionsFormula??v.formula1);options=flat(list).filter(x=>!isFormulaError(x)&&x!==null&&x!=='');}
      const decode=option=>typeof option==='string'&&/^[-+]?\d+(?:\.\d+)?%$/.test(option)?Number(option.slice(0,-1))/100:option;
      good=options.some(option=>decode(option)===value||String(option)===String(value));
      if(['E18','E23','E38'].includes(control.cell)&&typeof value==='string')good=value.split(',').map(x=>x.trim()).every(part=>options.some(option=>String(option)===part));
      if(!['G39','G40','G41'].includes(control.cell)&&['None','-','—'].includes(String(value).trim()))good=true;
    }else if(v.type==='custom'){
      const result=w.formula(v.formula1);good=flat(result).every(x=>x===true||x===1);
    }else if(['decimal','whole'].includes(v.type)){
      const a=w.formula(v.formula1),b=v.formula2?w.formula(v.formula2):null;
      good=validNumber(value)&&(v.type!=='whole'||Number.isInteger(value));
      if(good){const op=v.operator??'between';good=op==='between'?value>=a&&value<=b:op==='notBetween'?value<a||value>b:op==='equal'?value===a:op==='notEqual'?value!==a:op==='greaterThan'?value>a:op==='greaterThanOrEqual'?value>=a:op==='lessThan'?value<a:op==='lessThanOrEqual'?value<=a:true;}
    }
    if(!good)issue('error','SOURCE_CONSTRAINT',field,control.stage,`${control.label}: ${value??'blank'} is outside the worksheet’s permitted choices or limits for this design.`,control.source);
    if(Object.hasOwn(d.inputs,field)&&control.autoFormula&&control.column>=10&&control.column<=13)issue('warning','RULE_OVERRIDE',field,control.stage,`${control.label} has a manual calculation override. Its construction effect requires referee review.`,control.source);
  }
}
function rowLabel(w,row){
  if(row===4)return 'Hull';if(row===5)return String(w.cell('Main','G5'))+' configuration';
  const values=['D','E','F','G'].map(c=>w.cell('Main',c+row)).filter(v=>typeof v==='string'&&!['None','-','— ','','Standard'].includes(v)&&!/^\s*$/.test(v));
  const primary=values.filter(v=>!v.endsWith(':'));
  const caption=w.cell('Main','B'+row);return primary.join(' · ')||String(typeof caption==='string'&&caption.trim()&&!/^[—-]/.test(caption)?caption.replace(/:$/,''):CONTROLS.controls.find(c=>c.row===row)?.label??`Component ${row}`);
}
const ledgerIds={4:'hull',5:'configuration',8:'armour',19:'manoeuvre',24:'jump',30:'reactor',39:'jump-fuel',40:'reactor-fuel',45:'scoops',46:'processors',53:'bridge',67:'computer',74:'jump-software',112:'sensors',374:'luxuryStaterooms',375:'highStaterooms',376:'standardStaterooms',377:'barracks',387:'lowBerths',396:'commons'};
export function evaluateDesign(input){
  let ctx;try{ctx=context(input);}catch(error){return clone({status:'invalid',diagnostics:[{severity:'error',code:'SCHEMA',field:'design',section:'hull',message:error.message}],totals:{},ledger:[],coverage:{},source:SOURCE,version:VERSION});}
  const {d,w,additions,extras}=ctx,diagnostics=[],issue=issueFactory(diagnostics);
  if(ctx.autoPowerFailure)issue('error','AUTO_POWER_UNRESOLVED','Main!H30','power',ctx.autoPowerFailure);
  sourceValidation(d,w,issue);
  diagnostics.push(...getHighTechDiagnostics(w,d.allowAdditionalAdvantages));
  const hull=w.cell('Main','G4'),tl=w.cell('Main','D4');
  if(!validNumber(hull)||hull<5||hull>2000||!Number.isInteger(hull))issue('error','HULL_RANGE','Main!G4','hull','Hull displacement must be a whole number from 5 to 2,000 tons.');
  if(!validNumber(tl)||tl<5||tl>30||!Number.isInteger(tl))issue('error','TECH_LEVEL_RANGE','Main!D4','hull','The worksheet supports whole tech levels from 5 through 30.');
  if(!d.name.trim())issue('error','NAME_REQUIRED','name','hull','Give the ship a name.');
  const ownership=w.cell('Main','D435');if(!validNumber(ownership)||ownership<0||ownership>1)issue('error','OWNERSHIP_RANGE','Main!D435','finalisation','Ownership already held must be between 0% and 100%.','Core Update 2022 p149');
  for(const [field,min,max]of [['lssUnits',0,1e7],['accountingDays',1,3650],['ratePeriodDays',1,3650],['lssUnitPriceCr',0,1e6]])if(d[field]<min||d[field]>max)issue('error','RANGE',field,'life-support',`${field} must be between ${min} and ${max}.`);
  for(const [index,c]of d.customComponents.entries()){
    if(c.quantity<1||!Number.isInteger(c.quantity)||c.tons<0||c.costCr<0||c.power<0)issue('error','CUSTOM_RANGE','customComponents','custom','Custom quantities must be positive whole numbers; other amounts must be nonnegative.');
    issue('warning','CUSTOM_COMPONENT',`customComponents[${index}]`,'custom',`${c.label} uses explicitly supplied construction values; its other rules require review.`);
  }
  for(const [index,extra]of d.legacyExtras.entries()){
    const r=extra.record,field=`legacyExtras[${index}]`;
    if(extra.kind!=='inactive-settings'&&(r.quantity<1||!Number.isInteger(r.quantity)||(extra.kind==='fitting'&&r.size<1)))issue('error','LEGACY_RANGE',field,extra.kind==='crew'?'crew':extra.kind==='fitting'?'common-areas':'weapons','A preserved version 1 row has an invalid quantity or size. Its entered value remains preserved; correct or remove the row before using the design.');
    if(extra.kind==='turret'){
      const mount=MOUNTS.find(x=>x.id===r.mount),weapons=['weapon1','weapon2','weapon3','weapon4'].map(k=>WEAPONS.find(x=>x.id===r[k])).filter(x=>x.id!=='none');
      const slots=hull<100&&r.mount==='fixed'?1:mount.slots;
      if(weapons.length>slots)issue('error','MOUNT_CAPACITY',field,'weapons',`${mount.label} holds ${slots} weapons per mount; ${weapons.length} are selected.`,'High Guard Update 2022 pp26,28');
      if(hull<100&&!['fixed','single'].includes(r.mount))issue('error','MOUNT_COMPATIBILITY',field,'weapons',`${mount.label} cannot use a small craft firmpoint. Choose a fixed mount or the permitted single turret.`,'High Guard Update 2022 p26');
      const required=Math.max(mount.tl,...weapons.map(x=>x.tl));
      if(required>tl)issue('error','TECH_LEVEL',field,'weapons',`${mount.label} and its selected weapons require TL${required}; the selected ceiling is TL${tl}.`,'Technetium v1.30.05, Weapons!201:224');
    }else if(extra.kind==='fitting'){
      const fitting=FITTINGS.find(x=>x.id===r.fitting);
      if(fitting.minimum&&r.size<fitting.minimum)issue('error','FITTING_SIZE',field,'common-areas',`${fitting.label} requires a size of at least ${fitting.minimum}.`,'Technetium v1.30.05, Commons!14:24');
      if(!fitting.minimum&&r.size!==1)issue('error','FIXED_FITTING_SIZE',field,'common-areas',`${fitting.label} has a fixed size; use size 1 and the quantity for multiple installations.`,'Technetium v1.30.05, Commons!14:24');
    }
  }
  let operations;try{operations=ctx.getOperations();}catch(error){operations={};issue('error','OPERATIONS','Main!B347','crew',error.message);}
  diagnostics.push(...(operations.diagnostics??[]).map(x=>x.code==='WORKBOOK_ACCOMMODATION_SHORTFALL'?{...x,code:'ACCOMMODATION_SHORTFALL'}:x));
  const dutyShortfalls=Object.entries(operations.recommendations?.shortfalls??{}).filter(([,count])=>count>0);
  if(dutyShortfalls.length)issue('warning','CREW_DUTY_COVERAGE','additionalDuties','crew',`Recommended duties without coverage: ${dutyShortfalls.map(([role,count])=>`${ROLES.find(r=>r.id===role)?.label??role} ${count}`).join(', ')}. Assign people or explicit additional duties; no payroll or bunks are added automatically.`,'High Guard Update 2022 pp22–23');
  const ledger=[];
  for(let row=4;row<=421;row++){
    if(row>=345&&row<=369)continue;
    const values=['K','M','L'].map(c=>w.cell('Main',c+row));
    if(values.some(isFormulaError))continue;
    const [tons,costCr,rawPower]=values.map(v=>validNumber(v)?v:0),power=row>=67&&row<=108?0:rawPower;
    const zeroFeature=(row===45&&w.cell('Main','F45')==='Fuel Scoops')||row===112&&w.cell('Main','E112')!=='None';
    if(!tons&&!costCr&&!power&&!rawPower&&!zeroFeature)continue;
    const details=CONTROLS.controls.filter(c=>c.row===row&&['H','I'].includes(c.cell.replace(/\d+/,''))).map(c=>{const v=w.cell('Main',c.cell);return validNumber(v)&&v?`${c.label}: ${v}${c.unit?' '+c.unit:''}`:'';}).filter(Boolean);
    for(const control of CONTROLS.controls.filter(c=>c.row===row&&c.column>=14&&c.column<=17)){
      const value=w.cell('Main',control.cell);
      if(value!==null&&value!==0&&!isFormulaError(value)&&!['','None','-','—'].includes(String(value).trim()))details.push(`${control.label}: ${value}`);
    }
    if(row>=67&&row<=108&&rawPower)details.push(`${rawPower} processing`);
    ledger.push({id:ledgerIds[row]??`main-${row}`,sourceRow:row,section:rowStage(row),label:rowLabel(w,row),detail:details.join('; '),tons,costCr,power,source:`Technetium v1.30.05, Main!${row}`});
  }
  ledger.push(...additions);
  for(const [index,item]of d.additionalFTLSoftware.entries()){const row=ftlPrograms.get(item.program),price=w.cell('Computer',`D${row}`),processing=w.cell('Computer',`C${row}`),factor=w.cell('Data','B71');ledger.push({id:`ftl-program-${index}`,section:'computer',label:item.program,detail:`${item.computer} computer; ${processing} processing`,tons:0,power:0,costCr:price*(1+(factor??0)),source:`Technetium v1.30.05, Computer!${row}`});}
  const lifeSupport=operations.lifeSupport??{},support=operations.supportBudget??{};
  if(lifeSupport.cargoTons)ledger.push({id:'lss-overflow',section:'life-support',label:'Extra life-support stores',detail:`${lifeSupport.cargoUnits} LSS beyond internal capacity`,tons:lifeSupport.cargoTons,costCr:0,power:0,source:'Cluster Truck p14'});
  const num=(sheet,cell)=>{const v=w.cell(sheet,cell);return validNumber(v)?v:v===null?0:null;};
  const constructionCostCr=num('Main','M426'),costCr=num('Main','M427'),remainingTons=num('Data','B13'),requiredTechLevel=num('Main','J426');
  if(validNumber(costCr)&&validNumber(constructionCostCr)&&costCr!==constructionCostCr)ledger.push({id:'design-price',section:'finalisation',label:'Design price adjustment',detail:String(w.cell('Main','G427')),tons:0,costCr:costCr-constructionCostCr,power:0,source:'Technetium v1.30.05, Finalisation!4:6'});
  const hullPointsAsBuilt=num('Data','B7'),maintenanceCr=num('Main','M428'),baseMaintenanceCr=parentMaintenanceBase(w);
  const quirks=evaluateQuirks(d.quirks,{hullPoints:hullPointsAsBuilt??0,maintenanceCr:0});diagnostics.push(...quirks.diagnostics);
  const powerRequired=num('Main','L426'),reactorPower=num('Main','H30'),solarPower=(num('Main','H32')??0)+(num('Main','H33')??0),powerGenerated=reactorPower===null?null:reactorPower+solarPower;
  const basicPower=w.formula('=SUM(L4:L14)'),jumpPower=w.formula(`=SUM(${d.jumpPowerMode==='emergency'?'SUM(L4:L14)/2':'SUM(L4:L14)'},MAX(MAX(L24:L25)-H34,0))`),normalPower=w.formula(`=SUM(L4:L18,MAX(L19:L20),L21:L23,L26:L63,L112:L341,L373:L422,${ctx.addPower})`);
  const operatingFactor=d.accountingDays/d.ratePeriodDays,salary=operations.salaryCr??null,mortgageValue=num('Main','H437'),fuelValue=num('Main','H434'),monthlyMortgageCr=mortgageValue===null?null:-mortgageValue,monthlyJumpFuelCr=fuelValue===null?null:-fuelValue;
  const monthlySalaryCr=salary===null?null:salary*operatingFactor,monthlyLifeSupportCr=support.totalCr??null;
  const monthlyOperatingCr=[monthlyLifeSupportCr,monthlySalaryCr,maintenanceCr,monthlyMortgageCr,monthlyJumpFuelCr].some(v=>v===null)?null:monthlyLifeSupportCr+monthlySalaryCr+(monthlyMortgageCr+maintenanceCr+monthlyJumpFuelCr)*operatingFactor;
  const computerBandwidth=w.formula('=VLOOKUP(F67,computerMain,3,)'),jumpBandwidth=validNumber(computerBandwidth)?computerBandwidth+(w.cell('Main','I68')?5:0):null;
  const baseSensorDM=num('Data','B40'),hardpoints=num('Data','B45'),firmpoints=num('Data','B46'),usedHardpoints=(w.formula('=SUM(Data!B48:B53)')??0)+extras.extraHardpoints;
  const totals={tonnage:hull,usedTons:remainingTons===null?null:hull-remainingTons,remainingTons,cargoTons:num('Main','G422')===null?null:Math.max(0,num('Main','G422')),freightTons:num('Data','B58')===null?null:Math.max(0,num('Data','B58')),costCr,constructionCostCr,financedPrincipalCr:num('Finalisation','E52'),maintenanceCr,baseMaintenanceCr:validNumber(baseMaintenanceCr)?baseMaintenanceCr:null,monthlyMortgageCr,monthlySalaryCr,monthlyLifeSupportCr,monthlyJumpFuelCr,monthlyOperatingCr,crewCount:operations.lifeSupport?.complement?.totalCrew??operations.supportBudget?.complement?.totalCrew??0,powerRequired,powerGenerated,powerRemaining:validNumber(powerGenerated)&&validNumber(powerRequired)?powerGenerated-powerRequired:null,normalPower:validNumber(normalPower)?normalPower:null,jumpPower:validNumber(jumpPower)?jumpPower:null,hullPoints:hullPointsAsBuilt===null?null:quirks.totals.hullPoints,hullPointsAsBuilt,requiredTechLevel,jumpFuelTons:num('Main','K39'),reactorFuelTons:num('Main','K40'),fuelTons:w.formula('=SUM(K39:K44)'),reactorTons:num('Main','K30'),commonAreaTons:num('Main','K396'),hardpoints,firmpoints,usedHardpoints,remainingHardpoints:(firmpoints||hardpoints)-usedHardpoints,computerBandwidth:validNumber(computerBandwidth)?computerBandwidth:null,jumpBandwidth,sensorDM:baseSensorDM===null?null:baseSensorDM+quirks.modifiers.sensorDM,baseSensorDM,
    lssCarried:lifeSupport.carried??null,lssInternalCapacity:lifeSupport.internalCapacity??null,lssInternalUnits:lifeSupport.internalUnits??null,lssCargoUnits:lifeSupport.cargoUnits??null,lssCargoTons:lifeSupport.cargoTons??null,lssDailyUse:lifeSupport.dailyUse??null,lssEnduranceDays:lifeSupport.enduranceDays??null,lssStockValueCr:lifeSupport.stockValueCr??null};
  if(remainingTons<0)issue('error','TONNAGE_EXCEEDED','Main!G4','hull',`The installed design exceeds capacity by ${-remainingTons} tons.`,'High Guard construction allocation');
  if(requiredTechLevel>tl)issue('error','TECH_LEVEL','Main!D4','hull',`Installed systems require TL${requiredTechLevel}; the selected ceiling is TL${tl}.`);
  if(totals.remainingHardpoints<0)issue('error','HARDPOINT_LIMIT','Main!G4','weapons',`Weapons exceed the hull’s ${firmpoints?'firmpoint':'hardpoint'} allowance.`);
  for(const row of [143,148,153,158,163,168]){
    const mount=w.cell('Main',`F${row}`),capacity=w.formula(`=VLOOKUP(F${row},weaponsTurretMount,6,)`),selected=w.formula(`=SUM(I${row+1}:I${row+4})`);
    if(validNumber(capacity)&&selected>capacity)issue('error','MOUNT_CAPACITY',`Main!F${row}`,'weapons',`${mount} holds ${capacity} weapons per mount; ${selected} are selected.`,'High Guard turret installation rules');
  }
  const smallTurrets=[143,148,153,158,163,168].reduce((count,row)=>count+(w.cell('Main',`F${row}`)==='Single Turret'?(num('Main',`I${row}`)??0):0),extras.smallTurrets);
  if(hull<100&&smallTurrets>1)issue('error','SMALL_CRAFT_TURRET_LIMIT','Main!F143','weapons','A small craft may upgrade only one firmpoint to a single turret.','High Guard Update 2022 p26');
  const ammoWeapon=extras.ammunitionRequired||Array.from({length:52},(_,i)=>139+i).some(r=>['D','E','F'].some(c=>/Missile|Torpedo|Sandcaster|Railgun/i.test(String(w.cell('Main',c+r)))));
  const ammoLoaded=Array.from({length:8},(_,i)=>194+i).some(r=>num('Main',`H${r}`)>0&&w.cell('Main',`D${r}`)!=='None');
  if(ammoWeapon&&!ammoLoaded)issue('warning','AMMUNITION_REQUIRED','Main!D194','ammunition','A weapon uses ammunition, but no ammunition is selected. Add the intended stock and storage allocation.');
  if(Object.hasOwn(d.inputs,'Main!H396')&&d.inputs['Main!H396']<num('Commons','C3'))issue('warning','COMMONS_REDUCTION','Main!H396','common-areas','The manual common area is below the worksheet’s suggested allocation.');
  if(validNumber(powerGenerated)&&validNumber(powerRequired)&&powerGenerated<powerRequired){
    const allocation=!d.autoPower&&validNumber(basicPower)&&powerGenerated>=basicPower&&powerGenerated>0;
    issue(allocation?'warning':'error','POWER_SHORTFALL','Main!H30','power',allocation?`The full selected load requires ${powerRequired} power; the manual plant provides ${powerGenerated}. Basic systems can run, but allocate power between drives, weapons and other systems before operation. The plant has not been enlarged automatically.`:`The selected load requires ${powerRequired} power; installed generation provides ${powerGenerated}.`,'High Guard Update 2022 pp17–18');
  }
  if(solarPower>0)issue('warning','SOLAR_CONDITIONS','Main!E32','power',`${solarPower} power depends on the installed solar systems and operating conditions; confirm availability for the mission.`);
  if(d.jumpPowerMode==='emergency')issue('warning','REDUCED_BASIC_SYSTEMS','jumpPowerMode','power','Jump power assumes reduced basic systems. Apply the emergency operating consequences; full basic systems are the default.','High Guard Update 2022 p18');
  if(!Number.isInteger(hullPointsAsBuilt))issue('warning','FRACTIONAL_HULL','Main!F10','hull','Hull modifiers produce a fractional result. The builder retains that fraction; confirm rounding with the referee.');
  if(w.cell('Main','G5')==='Dispersed Structure'&&w.cell('Main','F10')!=='None')issue('warning','HULL_STACKING','Main!F10','hull','Configuration and reinforcement Hull modifiers use the worksheet’s additive convention; confirm this interpretation.');
  if(w.cell('Main','D5')!==true&&w.cell('Main','F53')==='None')issue('error','NO_BRIDGE','Main!F53','control','Select an appropriate bridge, cockpit or other permitted control system.');
  if(w.cell('Main','F67')==='None'&&w.cell('Main','D5')!==true)issue('warning','NO_COMPUTER','Main!F67','computer','No primary ship computer is installed; confirm the intended operation.');
  // Source software selectors install on the primary computer. Validate each
  // program separately: stored programs need not all run at the same time.
  for(let row=71;row<=108;row++){
    if(row===74)continue;
    const program=w.cell('Main',`F${row}`),processing=w.cell('Main',`L${row}`);
    if(validNumber(processing)&&processing>0&&(!validNumber(computerBandwidth)||processing>computerBandwidth))issue('error','SOFTWARE_CAPACITY',`Main!F${row}`,'computer',`${program} requires ${processing} processing; the primary computer supplies ${computerBandwidth??0}. The /bis allowance applies only to Jump Control.`,'High Guard Update 2022 pp20–21; Core Update 2022 p181');
  }
  const installedPrograms=[{program:w.cell('Main','F74'),computer:'primary'},...d.additionalFTLSoftware];
  for(const [index,p]of installedPrograms.entries()){
    const row=ftlPrograms.get(p.program);if(!row)continue;
    const required=w.cell('Computer',`C${row}`),computerCell=p.computer==='secondary'?'F69':'F67',bisCell=p.computer==='secondary'?'I70':'I68';
    const capacity=w.formula(`=VLOOKUP(${computerCell},computerMain,3,)`),effective=validNumber(capacity)?capacity+(p.program.startsWith('Jump ')&&w.cell('Main',bisCell)?5:0):0;
    if(!validNumber(required)||effective<required)issue('error','JUMP_SOFTWARE_CAPACITY',index===0?'Main!F74':`additionalFTLSoftware[${index-1}]`,'computer',`${p.program} requires ${required} processing; its ${p.computer} computer supplies ${effective}.`,'High Guard Update 2022 pp20,78; Core Update 2022 p181');
  }
  const needs=new Map();for(const cell of ['G24','G25']){const m=/^(Jump|Hop|Skip) (\d+)$/.exec(String(w.cell('Main',cell)));if(m)needs.set(m[1],Math.max(needs.get(m[1])??0,Number(m[2])));}
  for(const [family,rating]of needs){
    const matching=installedPrograms.some(p=>{const m=/^(Jump|Hop|Skip) Control\/(\d+)$/.exec(String(p.program));return m&&m[1]===family&&Number(m[2])>=rating;});
    if(!matching)issue('error','FTL_SOFTWARE_MISSING','Main!F74','computer',`${family} ${rating} needs matching ${family} Control software. Install the program and choose a computer with sufficient processing.`,'High Guard Update 2022 pp20,78');
  }
  if(lifeSupport.dailyUse>0&&!lifeSupport.carried)issue('warning','NO_LSS_STORES','lssUnits','life-support','People are aboard but no life-support stores are carried.','Cluster Truck p14');
  if(w.cell('Main','D433')==='Wilderness'&&w.cell('Main','F45')!=='Fuel Scoops')issue('warning','WILDERNESS_SCOOPS','Main!F45','fuel','Wilderness refuelling is budgeted without fuel scoops.');
  for(const e of w.errors())if(['#CYCLE!','#PARSE!','#UNSUPPORTED!','#LIMIT!'].includes(e.code))issue('error','RUNTIME_ERROR',`${e.sheet}!${e.cell}`,e.sheet==='Main'?rowStage(Number(e.cell.match(/\d+/)[0])):'hull',`${e.code}: ${e.detail}`,`${e.sheet}!${e.cell}`);
  const coreMetricNames=['costCr','constructionCostCr','remainingTons','powerRequired','hullPoints','requiredTechLevel','monthlyLifeSupportCr'];if(coreMetricNames.some(k=>!validNumber(totals[k])))issue('error','UNRESOLVED_TOTAL','design','hull','One or more totals could not be calculated. Resolve the component or occupancy errors before using this design.');
  for(const [key,value]of Object.entries(totals))if(value!==null&&!validNumber(value))totals[key]=null;
  const unique=[...new Map(diagnostics.map(x=>[`${x.code}|${x.field}|${x.message}`,x])).values()];
  const recommendations=operations.recommendations?.recommendations??{};
  const projection={ratings:[{label:'Thrust',value:num('Data','B34'),unit:'G'},{label:'FTL',value:[w.cell('Main','G24'),w.cell('Main','G25'),w.cell('Main','G26')].filter(x=>x&&x!=='None'&&x!=='-').join(' / ')||'None'},{label:'Armour',value:num('Main','I8')}],groups:[
    {id:'systems',title:'Systems',rows:[{label:'Primary computer',value:w.cell('Main','F67')},{label:'Secondary computer',value:w.cell('Main','F69')},{label:'Sensor suite',value:w.cell('Main','E112')},{label:'Sensor DM',value:totals.sensorDM}]},
    {id:'fuel',title:'Fuel & power',rows:[{label:'FTL fuel',value:w.cell('Main','G39')},{label:'Reactor endurance',value:w.cell('Main','G40')},{label:'Reaction fuel',value:w.cell('Main','G41')},{label:'Basic systems at jump',value:d.jumpPowerMode==='full'?'Full':'Emergency reduction'},{label:'Primary reactor',value:reactorPower,unit:'power'},{label:'Solar generation',value:solarPower,unit:'power'},{label:'Battery reserve',value:num('Main','H34'),unit:'power'}]},
    {id:'operating',title:`Budget · ${d.accountingDays} days`,rows:[{label:'Crew pay',value:monthlySalaryCr,unit:'Cr'},{label:'Cabin overhead',value:support.cabinOverheadCr??null,unit:'Cr'},{label:d.consumablesMode==='core'?'Core consumables':'Consumed LSS',value:support.consumablesCr??null,unit:'Cr'},{label:'Support total',value:monthlyLifeSupportCr,unit:'Cr'},{label:'Budget total',value:monthlyOperatingCr,unit:'Cr'}],note:'Stored LSS value is separate. Port fees and reactor-fuel purchases are not included in the worksheet budget.'},
    {id:'crew',title:'Crew & passengers',rows:[{label:'Crew',value:totals.crewCount},{label:'Passengers',value:lifeSupport.complement?.totalPassengers??0},{label:'Awake',value:lifeSupport.awakePeople??null},{label:'Frozen',value:lifeSupport.frozenPeople??null},{label:'Recommended roles',value:Object.entries(recommendations).filter(([,n])=>n>0).map(([role,n])=>`${ROLES.find(x=>x.id===role)?.label??role} ${n}`).join(', ')||'None'}],note:'Recommended role coverage does not add people or salaries; small ships may combine duties.'}
  ]};
  return clone({status:unique.some(x=>x.severity==='error')?'invalid':unique.some(x=>x.severity==='warning')?'review':'checked',diagnostics:unique,totals,ledger,coverage:{covered:['The selected workbook’s complete option tables and eligibility formulas','Small craft and ships from 5 to 2,000 tons; TL5–30','Documented direct-book corrections, physical LSS and every Core spacecraft quirk'],notImplemented:[],notes:['Full worksheet coverage does not imply that every supplement-specific rule has received an independent book audit.','Source workbook limitations and interpretation choices are documented in README-source.md.']},source:SOURCE,version:VERSION,recommendations,staffing:operations.recommendations,lifeSupport,supportBudget:support,quirks,complement:operations.complement,summaryProjection:projection});
}
