import test from 'node:test';
import assert from 'node:assert/strict';
import {QUIRKS,getQuirkControl,evaluateQuirks} from '../engine/quirks.mjs';

test('Core p188 catalogue covers all 33 type-and-roll outcomes exactly once',()=>{
  assert.equal(QUIRKS.length,23);
  const contexts = new Map();
  for (const quirk of QUIRKS) for (const type of quirk.types) {
    const key = `${type}:${quirk.roll}`;
    assert.equal(contexts.has(key),false,key);contexts.set(key,quirk.id);
  }
  assert.equal(contexts.size,33);
  for (const type of ['Trader','Military','Other']) for (let roll=2;roll<=12;roll++) assert.ok(contexts.has(`${type}:${roll}`),`${type}:${roll}`);
  assert.equal(new Set(QUIRKS.map(x=>x.id)).size,23);
  assert.ok(QUIRKS.every(x=>x.help && x.source.includes('p188')));
});
test('maintenance quirks apply to the supplied monthly maintenance, not ship price',()=>{
  const base={hullPoints:80,maintenanceCr:1200,costCr:14400000};
  assert.equal(evaluateQuirks(['trader-well-maintained'],base).totals.maintenanceCr,600);
  assert.equal(evaluateQuirks(['shared-double-maintenance'],base).totals.maintenanceCr,2400);
  assert.equal(evaluateQuirks(['trader-well-maintained','shared-double-maintenance'],base).totals.maintenanceCr,1200);
  assert.deepEqual(base,{hullPoints:80,maintenanceCr:1200,costCr:14400000});
});
test('damage is reversible and does not silently round or clamp Hull',()=>{
  const base={hullPoints:81,maintenanceCr:100};
  assert.equal(evaluateQuirks(['military-hull-minus-one'],base).totals.hullPoints,80);
  assert.equal(evaluateQuirks(['shared-hull-damage'],base).totals.hullPoints,72.9);
  assert.equal(evaluateQuirks([],base).totals.hullPoints,81);
  const combined=evaluateQuirks(['military-hull-minus-one','shared-hull-damage'],base);
  assert.equal(combined.totals.hullPoints,71.9);
  assert.ok(combined.diagnostics.some(x=>x.code==='quirk-hull-order' && x.severity==='warning'));
  const depleted=evaluateQuirks(['military-hull-minus-one'],{hullPoints:0,maintenanceCr:0});
  assert.equal(depleted.totals.hullPoints,-1);
  assert.ok(depleted.diagnostics.some(x=>x.code==='quirk-hull-depleted' && x.severity==='error'));
});
test('check modifiers remain specific to their source checks',()=>{
  const result=evaluateQuirks(['trader-blacklisted','other-luxurious','shared-damaged-sensors','shared-repair-penalty','shared-damaged-thrusters'],{hullPoints:80,maintenanceCr:10});
  assert.deepEqual(result.modifiers,{brokerDM:-1,sensorDM:-1,pilotDM:-1,repairDM:-1,stewardDM:1});
  assert.deepEqual(result.totals,{hullPoints:80,maintenanceCr:10});
  assert.deepEqual(result.multipliers,{hullPoints:1,maintenanceCr:1});
});
test('conditional refits are explicit review items and grant no invented components',()=>{
  const ids=QUIRKS.filter(x=>x.refit).map(x=>x.id);
  assert.equal(ids.length,6);
  const result=evaluateQuirks(ids,{hullPoints:80,maintenanceCr:10});
  assert.deepEqual(result.totals,{hullPoints:80,maintenanceCr:10});
  assert.equal(result.diagnostics.filter(x=>x.code.startsWith('quirk-refit-')).length,6);
  assert.ok(result.diagnostics.every(x=>x.severity==='warning'));
  assert.equal(Object.hasOwn(result,'components'),false);
});
test('narrative and radiation quirks survive selection with their full play conditions',()=>{
  const result=evaluateQuirks(['other-leaky-reactor','other-erroneous-library','other-psionic-echoes','other-secret-library']);
  assert.equal(result.selected.length,4);
  assert.match(result.selected[0].help,/2D.*12.*2D × 20 rads/);
  assert.equal(result.diagnostics.length,0);
});
test('unknown or duplicated quirks are rejected and descriptor snapshots are detached',()=>{
  for (const value of [null,{},['unknown'],['shared-hull-damage','shared-hull-damage']]) assert.throws(()=>evaluateQuirks(value));
  assert.throws(()=>evaluateQuirks([],{hullPoints:Infinity}));
  const descriptor=getQuirkControl();descriptor.options[0].label='Changed';descriptor.options[0].types.push('Changed');
  assert.notEqual(getQuirkControl().options[0].label,'Changed');
  assert.deepEqual(QUIRKS[0].types,['Trader']);
  const result=evaluateQuirks([QUIRKS[0].id]);result.selected[0].help='Changed';
  assert.notEqual(QUIRKS[0].help,'Changed');
});
