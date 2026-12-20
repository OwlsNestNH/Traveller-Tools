import test from 'node:test';
import assert from 'node:assert/strict';
import {createShipApi} from '../js/api.mjs';
import {buildWorksheet} from '../js/worksheet-layout.mjs';

const fixtures = new Map();
const viewFor = id => {
  if (!fixtures.has(id)) {
    const api = createShipApi({storage:null});
    fixtures.set(id, id === 'reference' ? api.getView() : api.loadExample(id));
  }
  return fixtures.get(id);
};
const originalControls = view => view.catalogue.stages.flatMap(stage => [
  ...(stage.controls || []),
  ...(stage.families || []).flatMap(family => (family.blocks || []).flatMap(block => block.controls || [])),
]).filter(control => !['name', 'notes'].includes(control.field));
const rowsOf = worksheet => worksheet.stages.flatMap(stage => stage.rows);
const controlsOf = worksheet => rowsOf(worksheet).flatMap(row => [...row.controls, ...row.advancedControls]);
const rowFor = (worksheet, field) => rowsOf(worksheet).find(row => [...row.controls, ...row.advancedControls].some(control => control.field === field));
const frozen = (value, seen = new WeakSet()) => {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const child of Object.values(value)) frozen(child, seen);
  return Object.freeze(value);
};

for (const id of ['reference', 'harrier-hg2022', 'ruguelka-corsair-hg2022', 'blank-100']) {
  test(`${id}: every API control and ledger result remains reachable exactly once`, () => {
    const view = viewFor(id), worksheet = buildWorksheet(view);
    const before = originalControls(view), after = controlsOf(worksheet);
    assert.equal(before.filter(control => control.field.startsWith('Main!')).length, 927);
    assert.equal(after.length, before.length);
    assert.equal(new Set(after.map(control => control.field)).size, before.length);
    const byField = new Map(after.map(control => [control.field, control]));
    for (const control of before) assert.strictEqual(byField.get(control.field), control, control.field);

    const entries = rowsOf(worksheet).flatMap(row => row.ledgerEntries);
    assert.equal(entries.length, view.evaluation.ledger.length);
    for (const entry of view.evaluation.ledger) assert.equal(entries.filter(candidate => candidate === entry).length, 1, entry.id);
    for (const stage of worksheet.stages) {
      const numbered = stage.rows.filter(row => row.sourceRow !== null).map(row => row.sourceRow);
      assert.deepEqual(numbered, [...numbered].sort((a, b) => a - b), stage.id);
    }
  });
}

test('Hull, drives and reactor controls stay beside their exact engine results', () => {
  const view = viewFor('reference'), worksheet = buildWorksheet(view);
  const hull = rowFor(worksheet, 'Main!G4');
  assert.strictEqual(hull, rowFor(worksheet, 'Main!D4'));
  assert.equal(hull.sourceRow, 4);
  assert.strictEqual(hull.ledgerEntries[0], view.evaluation.ledger.find(entry => entry.id === 'hull'));
  assert.equal(hull.controls.find(control => control.field === 'Main!G4').value, 200);
  assert.equal(hull.ledgerEntries[0].tons, 0, 'displacement is not substituted for allocated volume');

  for (const [field, id, sourceRow] of [['Main!G19', 'manoeuvre', 19], ['Main!G24', 'jump', 24], ['Main!E30', 'reactor', 30]]) {
    const row = rowFor(worksheet, field);
    assert.equal(row.sourceRow, sourceRow);
    assert.strictEqual(row.ledgerEntries[0], view.evaluation.ledger.find(entry => entry.id === id));
  }
  const reactor = rowFor(worksheet, 'Main!E30');
  assert.strictEqual(reactor, rowFor(worksheet, 'Main!H30'));
  assert(reactor.sourceRows.includes(31), 'the reactor option subrow stays with the reactor');
  assert.equal(reactor.controls.find(control => control.field === 'Main!H30').overrideAction.id, 'reactor:manual');
  assert.equal(reactor.ledgerEntries[0].power, 0, 'generated output is not substituted for power demand');
});

test('empty installations remain editable with original options, actions and explicit absence', () => {
  const view = viewFor('blank-100'), worksheet = buildWorksheet(view);
  const armour = rowFor(worksheet, 'Main!F8');
  const family = view.catalogue.stages.find(stage => stage.id === 'hull').families.find(family => family.id === 'hull-defenses');
  const block = family.blocks.find(block => block.id === 'hull-defenses-r8');
  assert.equal(armour.present, false);
  assert.equal(armour.sourceRow, 8);
  assert.strictEqual(armour, rowFor(worksheet, 'Main!I8'));
  assert.deepEqual(armour.ledgerEntries, []);
  assert.strictEqual(armour.removeAction, block.removeAction);
  assert.strictEqual(armour.controls[0].options, block.controls[0].options);
  assert.strictEqual(worksheet.stages.find(stage => stage.id === 'hull').families.find(candidate => candidate.id === family.id).addAction, family.addAction);
  assert(armour.controls[0].options.some(option => option.disabled), 'unavailable options remain available for explanation');
});

test('Harrier technology and advantages are preserved in the same drive row', () => {
  const view = viewFor('harrier-hg2022'), worksheet = buildWorksheet(view);
  const row = rowFor(worksheet, 'Main!G24');
  assert.deepEqual(row.advancedControls.map(control => control.field), ['Main!N24', 'Main!O24', 'Main!P24', 'Main!Q24']);
  assert(row.advancedControls.some(control => control.value === 'Stealth Jump'));
  assert(row.controls.every(control => !/^Main![NOPQ]\d+$/.test(control.field)));
  const originals = new Map(originalControls(view).map(control => [control.field, control]));
  for (const control of row.advancedControls) assert.strictEqual(control, originals.get(control.field));
  assert(rowFor(worksheet, 'allowAdditionalAdvantages'));
});

test('grouped turret subrows keep their controls and component results together', () => {
  const view = viewFor('ruguelka-corsair-hg2022'), worksheet = buildWorksheet(view);
  const family = view.catalogue.stages.find(stage => stage.id === 'weapons').families.find(family => family.id === 'weapons-turrets');
  const block = family.blocks.find(block => block.present);
  assert(block, 'Ruguelka has an installed turret fixture');
  const row = rowsOf(worksheet).find(row => row.blockId === block.id);
  const fields = [...row.controls, ...row.advancedControls];
  assert.equal(fields.length, block.controls.length);
  for (const control of block.controls) assert(fields.includes(control));
  const expected = view.evaluation.ledger.filter(entry => entry.section === 'weapons' && row.sourceRows.includes(entry.sourceRow));
  assert(expected.length > 1, 'fixture exercises mount and weapon subrows');
  assert.deepEqual(row.ledgerEntries, expected);
  for (const entry of expected) assert.strictEqual(row.ledgerEntries.find(candidate => candidate.id === entry.id), entry);
});

test('records, quirks and operating switches keep their original renderable descriptors', () => {
  const view = viewFor('reference'), worksheet = buildWorksheet(view);
  for (const field of ['additionalDuties', 'additionalFTLSoftware', 'customComponents', 'quirks', 'consumablesMode', 'accountingDays', 'autoPower']) {
    const row = rowFor(worksheet, field);
    assert(row, field);
    assert.equal(row.sourceRow, null, field);
    assert.strictEqual(row.controls[0], originalControls(view).find(control => control.field === field));
  }
  assert(!controlsOf(worksheet).some(control => ['name', 'notes'].includes(control.field)));
});

test('unresolved fitted rows and unclaimed results do not gain invented figures', () => {
  const control = {field:'Main!G19', label:'Drive', value:'Thrust 6', readOnly:false, status:'invalid'};
  const extra = {id:'correction', section:'drives', sourceRow:27, label:'Engine correction', tons:-0.25, costCr:null, power:undefined};
  const other = {id:'external', section:'additional-allocation', label:'External allocation', tons:null};
  const view = frozen({catalogue:{stages:[{id:'drives', name:'Drives', controls:[], families:[{id:'primary', name:'Primary', blocks:[{id:'drive-r19', label:'Primary drive', present:true, status:'invalid', reason:'Unresolved source result', controls:[control]}]}]}]}, evaluation:{ledger:[extra, other]}});
  const worksheet = buildWorksheet(view), fitted = rowFor(worksheet, control.field);
  assert.equal(fitted.present, true);
  assert.equal(fitted.status, 'invalid');
  assert.equal(fitted.reason, 'Unresolved source result');
  assert.deepEqual(fitted.ledgerEntries, []);
  for (const key of ['tons', 'costCr', 'power']) assert.equal(Object.hasOwn(fitted, key), false);
  const retained = rowsOf(worksheet).flatMap(row => row.ledgerEntries);
  assert.deepEqual(retained, [extra, other]);
  assert.strictEqual(retained[0], extra);
  assert.strictEqual(retained[1], other);
  assert.equal(rowsOf(worksheet).find(row => row.ledgerEntries.includes(extra)).sourceRow, 27);
});

test('results without catalogue sections are retained under one stable fallback section', () => {
  const first = {id:'first', label:'First engine allocation', tons:null};
  const second = {id:'second', label:'Second engine allocation', costCr:12};
  const worksheet = buildWorksheet({catalogue:{stages:[]}, evaluation:{ledger:[first, second]}});
  assert.equal(worksheet.stages.length, 1);
  assert.equal(worksheet.stages[0].id, 'other-results');
  assert.deepEqual(worksheet.stages[0].rows.flatMap(row => row.ledgerEntries), [first, second]);
  assert.notEqual(worksheet.stages[0].rows[0].id, worksheet.stages[0].rows[1].id);
});

test('projection accepts frozen API data and does not mutate source control or result objects', () => {
  const view = frozen(viewFor('reference'));
  const worksheet = buildWorksheet(view);
  assert.strictEqual(rowFor(worksheet, 'Main!G24').controls.find(control => control.field === 'Main!G24'), originalControls(view).find(control => control.field === 'Main!G24'));
  assert(Object.isFrozen(rowFor(worksheet, 'Main!G24').controls[0]));
  assert(Object.isFrozen(rowFor(worksheet, 'Main!G24').ledgerEntries[0]));
  assert.deepEqual(buildWorksheet(), {stages:[]});
});
