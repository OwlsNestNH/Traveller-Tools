import {getCatalogue as legacyCatalogue, EXAMPLES} from './catalogue.mjs';
import {QUIRKS} from './quirks.mjs';

// Frozen v1 input contract. Keep its catalogue separate from workbook controls:
// old saves must be decoded strictly before any v2 defaults are introduced.
export const LEGACY_API_VERSION = 1;
const clone = value => structuredClone(value);
const plain = value => value !== null && typeof value === 'object' && !Array.isArray(value) && [Object.prototype,null].includes(Object.getPrototypeOf(value));
const controls = () => legacyCatalogue().stages.flatMap(stage => stage.controls);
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

function keys(value, allowed, path) {
  if (!plain(value)) throw new TypeError(`${path} must be an object.`);
  for (const key of Object.keys(value)) if (!allowed.includes(key)) throw new TypeError(`${path}: unknown field ${key}.`);
}
function shape(control, value, path) {
  if (value === undefined) throw new TypeError(`${path} is required.`);
  if (control.type === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > 1e15) throw new TypeError(`${path} must be a finite number within the supported storage range.`);
  } else if (control.type === 'checkbox') {
    if (typeof value !== 'boolean') throw new TypeError(`${path} must be true or false.`);
  } else if (control.type === 'text') {
    if (typeof value !== 'string' || value.length > (control.maxLength ?? 5000)) throw new TypeError(`${path} must be text of at most ${control.maxLength ?? 5000} characters.`);
  } else if (control.type === 'select') {
    if (!control.options.some(option => option.value === value)) throw new TypeError(`${path}: unknown selection.`);
  } else if (control.type === 'records') {
    if (!Array.isArray(value) || value.length > (control.maxItems ?? 100)) throw new TypeError(`${path} must contain at most ${control.maxItems ?? 100} rows.`);
    value.forEach((record,index) => {
      const location = `${path}[${index}]`;
      keys(record,control.columns.map(column => column.field),location);
      for (const column of control.columns) shape(column,record[column.field],`${location}.${column.field}`);
    });
  }
}

export function validateLegacy(value) {
  const fields = controls();
  keys(value,['schemaVersion','quirks',...fields.map(control => control.field)],'design');
  if (value.schemaVersion !== LEGACY_API_VERSION) throw new TypeError('Unsupported legacy ship design schema version.');
  for (const control of fields) shape(control,value[control.field],control.field);
  if (!Array.isArray(value.quirks) || value.quirks.length > 100 || value.quirks.some(id => typeof id !== 'string' || id.length > 100) || new Set(value.quirks).size !== value.quirks.length) throw new TypeError('quirks must be a list of unique quirk identifiers.');
  if (value.quirks.some(id => !QUIRKS.some(quirk => quirk.id === id))) throw new TypeError('Unknown spacecraft quirk.');
  return clone(value);
}
export function legacyCreateDesign(options = {}) {
  keys(options,Object.keys(initial()),'options');
  return validateLegacy({...initial(),...clone(options)});
}
export function legacyApplySelection(design, command) {
  keys(command,['field','value'],'selection');
  if (typeof command.field !== 'string' || !Object.hasOwn(initial(),command.field) || command.field === 'schemaVersion') throw new TypeError('Unknown or read-only design field.');
  return validateLegacy({...validateLegacy(design),[command.field]:clone(command.value)});
}
export function legacyImportDesign(json) {
  if (typeof json !== 'string' || json.length > 1000000) throw new TypeError('Import must be a JSON string of at most 1 MB.');
  let value;
  try { value = JSON.parse(json); } catch { throw new TypeError('The file is not valid JSON.'); }
  return validateLegacy(value);
}
export function legacyCreateExample(id) {
  if (id === 'merchant-200') return legacyCreateDesign();
  if (id === 'blank-100') return legacyCreateDesign({name:'Empty source hull',notes:'Matches the source workbook empty-hull baseline; operating systems are intentionally absent.',techLevel:15,hullTons:100,manoeuvre:0,jump:0,powerPlant:'none',autoPower:false,powerOutput:0,jumpFuel:0,bridge:'none',computer:'none',crew:[],standardStaterooms:0,commonAreaTons:0,jumpsPerMonth:0});
  if (id === 'courier-200') return legacyCreateDesign({name:'Jump-2 courier',notes:'Synthetic example with no weapons; use the worksheet to complete the intended mission fit.',configuration:'streamlined',manoeuvre:2,jump:2,powerPlant:'fusion-12',powerOutput:82,jumpFuel:2,fuelScoops:true,processingTonsPerDay:40,computer:'computer-10',fuelling:'wilderness'});
  throw new TypeError('Unknown ship example.');
}
export const legacyExamples = () => clone(EXAMPLES);
