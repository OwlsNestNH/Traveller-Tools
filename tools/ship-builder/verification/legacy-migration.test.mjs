import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyCreateDesign, legacyCreateExample, legacyImportDesign, validateLegacy} from '../engine/legacy-schema.mjs';
import {migrateLegacy} from '../engine/legacy-migration.mjs';
import {WORKBOOK_CONTROLS} from '../engine/workbook-controls.mjs';

const mount = overrides => ({mount:'triple',weapon1:'beam-laser',weapon2:'beam-laser',weapon3:'missile-rack',weapon4:'none',quantity:3,...overrides});
const fitting = overrides => ({fitting:'wet-bar',size:1,quantity:1,...overrides});
const get = (design,cell) => design.inputs[`Main!${cell}`];

test('strict v1 decoding survives independently of the v2 engine', () => {
  const design = legacyCreateDesign();
  assert.equal(design.schemaVersion,1);
  assert.equal(design.standardStaterooms,4);
  assert.deepEqual(legacyImportDesign(JSON.stringify(design)),design);
  assert.deepEqual(validateLegacy(design),design);
});

test('legacy decoding rejects malformed, unknown and future input structures', () => {
  const design = legacyCreateDesign();
  for (const json of ['{','null','[]','{"schemaVersion":2}','{"schemaVersion":999}']) assert.throws(()=>legacyImportDesign(json));
  for (const bad of [
    {...design,schemaVersion:2}, {...design,schemaVersion:999}, {...design,unknown:true},
    {...design,hullTons:'200'}, {...design,hullTons:Infinity}, {...design,configuration:'invented'},
    {...design,quirks:['invented']}, {...design,quirks:['trader-well-maintained','trader-well-maintained']},
    {...design,turrets:[{...mount(),extra:true}]}, {...design,crew:[{role:'pilot',quantity:1,accommodation:'invented'}]},
    {...design,customComponents:[{label:'Missing fields'}]}
  ]) assert.throws(()=>migrateLegacy(bad));
  const missing = structuredClone(design); delete missing.fuelWeeks;
  assert.throws(()=>migrateLegacy(missing),/fuelWeeks is required/);
  assert.throws(()=>legacyImportDesign('{"__proto__":{"polluted":true}}'));
  assert.equal({}.polluted,undefined);
});

test('default merchant migration uses exact workbook labels and explicit actual crew', () => {
  const migrated = migrateLegacy(legacyCreateDesign());
  assert.equal(migrated.schemaVersion,2);
  assert.equal(get(migrated,'D4'),12); assert.equal(get(migrated,'G4'),200);
  assert.equal(get(migrated,'G6'),'Default'); assert.equal(get(migrated,'D5'),false);
  assert.equal(get(migrated,'G19'),'Thrust 1'); assert.equal(get(migrated,'G24'),'Jump 1');
  assert.equal(get(migrated,'G39'),'J-1'); assert.equal(get(migrated,'G40'),'4 Weeks');
  assert.equal(get(migrated,'E30'),'Fusion (TL 8)'); assert.equal(get(migrated,'H30'),60);
  assert.equal(get(migrated,'F53'),'Bridge'); assert.equal(get(migrated,'F67'),'Computer/5');
  assert.equal(get(migrated,'E112'),'Basic');
  for (let row = 347; row <= 364; row++) {
    const assigned = [348,349,351].includes(row);
    assert.equal(get(migrated,`B${row}`),assigned ? 1 : 0);
    assert.equal(get(migrated,`F${row}`),assigned ? 'Staterooms' : 'None');
  }
  assert.equal(get(migrated,'H376'),4);
  for (let row = 374; row <= 392; row++) if (row !== 376) assert.equal(get(migrated,`H${row}`),0);
  assert.equal(migrated.consumablesMode,'core'); assert.equal(migrated.jumpPowerMode,'full');
  assert.equal(migrated.accountingDays,30); assert.equal(migrated.ratePeriodDays,30); assert.equal(migrated.lssUnitPriceCr,150);
});

test('migrated input keys are editable source cells and never contain formulas', () => {
  const design = migrateLegacy(legacyCreateExample('courier-200'));
  const editable = new Set(WORKBOOK_CONTROLS.controls.map(control => `Main!${control.cell}`));
  for (const [key,value] of Object.entries(design.inputs)) {
    assert.ok(editable.has(key),key+' is an editable source cell');
    assert.notEqual(value,undefined,key+' retains a typed value');
    assert.ok(['number','string','boolean'].includes(typeof value));
    if (typeof value === 'string') assert.ok(!value.startsWith('='),key+' is data, not an imported formula');
  }
});

test('source aliases, percentage units and manual settings retain selected values', () => {
  const old = legacyCreateDesign({configuration:'close',reinforcement:'light',armour:'bonded-superdense',armourPoints:7,manoeuvre:3,jump:2,powerPlant:'fusion-12',autoPower:false,powerOutput:123,jumpFuel:4,fuelWeeks:12,additionalFuel:8,fuelScoops:true,processingTonsPerDay:50,bridge:'small',computer:'computer-20',computerFib:true,computerBis:true,sensors:'military',crewSkill:3,autoCommons:false,commonAreaTons:17.5,designType:'standardised',payment:'upfront',ownershipPercent:37.5,shipShares:4,fuelling:'unrefined',jumpsPerMonth:3});
  const design = migrateLegacy(old);
  for (const [cell,value] of Object.entries({G5:'Close Structure',F10:'Light',F8:'Bonded Superdense',I8:7,G19:'Thrust 3',G24:'Jump 2',E30:'Fusion (TL 12)',H30:123,G39:'J-4',G40:'12 Weeks',F44:8,F45:'Fuel Scoops',F46:'Fuel Processors',H46:50,F53:'Small Bridge',F67:'Computer/20',G68:true,I68:true,E112:'Military Grade',G345:'Skill Level 3',H396:17.5,G427:'Standardised',D434:'Upfront',D435:0.375,D436:4,D433:'Unrefined',D431:3})) assert.equal(get(design,cell),value,cell);
  assert.equal(design.autoPower,false);
  assert.deepEqual(design.legacyExtras,[]);
});

test('automatic settings keep live defaults and retain dormant manual settings', () => {
  const design = migrateLegacy(legacyCreateDesign({configuration:'streamlined',fuelScoops:false,autoPower:true,powerOutput:97,autoCommons:true,commonAreaTons:19}));
  assert.equal(Object.hasOwn(design.inputs,'Main!F45'),false);
  assert.equal(Object.hasOwn(design.inputs,'Main!H396'),false);
  assert.equal(get(design,'H30'),97);
  assert.deepEqual(design.legacyExtras,[{kind:'inactive-settings',record:{commonAreaTons:19,autoCommons:true}}]);
});

test('turret migration separates mount quantity from per-mount weapon counts', () => {
  const design = migrateLegacy(legacyCreateDesign({turrets:[mount()]}));
  assert.equal(get(design,'D143'),'Standard'); assert.equal(get(design,'F143'),'Triple Turret'); assert.equal(get(design,'I143'),3);
  assert.equal(get(design,'F144'),'Beam Laser'); assert.equal(get(design,'I144'),2);
  assert.equal(get(design,'F145'),'Missile Rack'); assert.equal(get(design,'I145'),1);
  assert.equal(get(design,'F146'),'None'); assert.equal(get(design,'I146'),0);
  assert.equal(get(design,'F147'),'None'); assert.equal(get(design,'I147'),0);
  assert.equal((get(design,'I144')+get(design,'I145'))*get(design,'I143'),9);
  assert.equal(get(design,'F148'),'None'); assert.equal(get(design,'I148'),0);
});

test('every excess turret and fitting remains an unchanged typed record', () => {
  const turrets = Array.from({length:100},(_,i)=>mount({quantity:i+1}));
  const fittings = Array.from({length:100},(_,i)=>fitting({quantity:i+1}));
  const design = migrateLegacy(legacyCreateDesign({turrets,fittings}));
  assert.deepEqual(design.legacyExtras.filter(entry=>entry.kind==='turret').map(entry=>entry.record),turrets.slice(6));
  assert.deepEqual(design.legacyExtras.filter(entry=>entry.kind==='fitting').map(entry=>entry.record),fittings.slice(8));
  assert.equal(get(design,'I168'),6); assert.equal(get(design,'I404'),8);
  assert.equal(get(design,'E397'),'Wet Bar'); assert.equal(get(design,'H397'),1);
});

test('different accommodation assignments for the same role are never collapsed or lost', () => {
  const crew = [
    {role:'pilot',quantity:1,accommodation:'luxury'},
    {role:'pilot',quantity:2,accommodation:'double'},
    {role:'engineer',quantity:1,accommodation:'high'},
    {role:'marine',quantity:8,accommodation:'barracks'},
    {role:'frozen-watch',quantity:3,accommodation:'low'}
  ];
  const design = migrateLegacy(legacyCreateDesign({crew}));
  assert.equal(get(design,'B348'),1); assert.equal(get(design,'F348'),'Luxury Staterooms');
  assert.equal(get(design,'F351'),'High Staterooms'); assert.equal(get(design,'F362'),'Barracks'); assert.equal(get(design,'F363'),'Low Berths');
  assert.deepEqual(design.legacyExtras.filter(entry=>entry.kind==='crew'),[{kind:'crew',record:crew[1]}]);
  const double = migrateLegacy(legacyCreateDesign({crew:[crew[1]]}));
  assert.equal(get(double,'F348'),'Staterooms, Double Occupancy');
});

test('legacy passengers become actual complement exactly once without adding rooms', () => {
  const design = migrateLegacy(legacyCreateDesign({lssLoadMode:'manual',lssUnits:1050,lssAwakePassengers:4,lssLowPassengers:2}));
  assert.equal(get(design,'B366'),4); assert.equal(get(design,'F366'),'Staterooms');
  assert.equal(get(design,'B368'),2); assert.equal(get(design,'F368'),'Low Berths');
  assert.equal(get(design,'B365'),0); assert.equal(get(design,'B367'),0);
  assert.equal(get(design,'H376'),4); assert.equal(get(design,'H387'),0);
  assert.equal(Object.hasOwn(design,'lssAwakePassengers'),false); assert.equal(Object.hasOwn(design,'lssLowPassengers'),false);
  assert.equal(design.lssUnits,1050); assert.equal(design.lssLoadMode,'manual');
});

test('identity, notes, quirks and custom components retain their data without sharing references', () => {
  const old = legacyCreateDesign({name:'Saved name',notes:'User notes stay verbatim.',quirks:['trader-well-maintained'],customComponents:[{label:'Custom science pod',quantity:2,tons:3.5,costCr:42000,power:7}]});
  const before = structuredClone(old), migrated = migrateLegacy(old);
  assert.equal(migrated.name,old.name); assert.equal(migrated.notes,old.notes);
  assert.deepEqual(migrated.quirks,old.quirks); assert.deepEqual(migrated.customComponents,old.customComponents);
  migrated.customComponents[0].label='Changed copy'; migrated.quirks.length=0;
  assert.deepEqual(old,before);
});

test('schema-valid invalid numeric drafts are retained for correction, not clamped', () => {
  const design = migrateLegacy(legacyCreateDesign({hullTons:0,manoeuvre:-1,armourPoints:99,additionalFuel:-2,autoCommons:false,commonAreaTons:-3}));
  assert.equal(get(design,'G4'),0); assert.equal(get(design,'G19'),'Thrust -1');
  assert.equal(get(design,'I8'),99); assert.equal(get(design,'F44'),-2); assert.equal(get(design,'H396'),-3);
});
