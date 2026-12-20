import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateLifeSupport,LSS_SOURCE} from '../engine/life-support.mjs';

test('Cluster Truck p14 published25-ton/2-person example carries100LSS for50days',()=>{
  const result=evaluateLifeSupport({hullTons:25,awakePeople:2});
  assert.equal(result.carried,100);assert.equal(result.internalCapacity,100);assert.equal(result.enduranceDays,50);assert.equal(result.cargoTons,0);
  assert.match(LSS_SOURCE,/p\. 14/);
});
test('manual supplies fill built-in stores before reserving cargo space',()=>{
  const result=evaluateLifeSupport({hullTons:200,loadMode:'manual',units:1050,awakePeople:10,frozenPeople:5});
  assert.equal(result.internalCapacity,800);assert.equal(result.internalUnits,800);assert.equal(result.cargoUnits,250);assert.equal(result.cargoTons,2.5);
  assert.equal(result.dailyUse,10.5);assert.equal(result.enduranceDays,100);assert.equal(result.stockValueCr,157500);
});
test('partial supplies and fractional stock remain exact without rounding endurance up',()=>{
  const result=evaluateLifeSupport({hullTons:100,loadMode:'manual',units:2.5,awakePeople:3});
  assert.equal(result.carried,2.5);assert.equal(result.internalUnits,2.5);assert.equal(result.cargoUnits,0);assert.equal(result.enduranceDays,2.5/3);
});
test('zero occupants give no consumption and undefined duration rather than infinity',()=>{
  const result=evaluateLifeSupport({hullTons:100});assert.equal(result.dailyUse,0);assert.equal(result.enduranceDays,null);assert.equal(result.carried,400);
});
test('empty stores have zero endurance when people are aboard',()=>{
  const result=evaluateLifeSupport({hullTons:200,loadMode:'manual',units:0,awakePeople:3});assert.equal(result.enduranceDays,0);assert.equal(result.stockValueCr,0);
});
test('frozen occupants use one tenth of an awake occupant without altering capacity',()=>{
  const result=evaluateLifeSupport({hullTons:100,loadMode:'manual',units:40,frozenPeople:10});assert.equal(result.dailyUse,1);assert.equal(result.enduranceDays,40);assert.equal(result.internalCapacity,400);
});
test('invalid inputs do not return plausible totals',()=>{
  for(const patch of [{hullTons:-1},{units:NaN},{units:Infinity},{awakePeople:0.5},{frozenPeople:-1},{loadMode:'guess'},{hullTons:Number.MAX_VALUE}]) assert.throws(()=>evaluateLifeSupport({hullTons:200,...patch}));
});
test('one canonical complement supplies the physical inventory without duplicating multi-role crew',()=>{
  const complement=[{kind:'crew',count:2,state:'awake',roles:['pilot','astrogator']},
    {kind:'passenger',count:4,state:'awake',passengerClass:'middle'},{kind:'passenger',count:10,state:'frozen'}];
  const result=evaluateLifeSupport({hullTons:200,complement});
  assert.equal(result.awakePeople,6);assert.equal(result.frozenPeople,10);assert.equal(result.dailyUse,7);
  assert.equal(result.enduranceDays,800/7);assert.equal(result.complement.totalPeople,16);
});
test('stock valuation accepts a configured LSS price without changing capacity or consumption',()=>{
  const result=evaluateLifeSupport({hullTons:25,awakePeople:2,unitPriceCr:200});
  assert.equal(result.carried,100);assert.equal(result.enduranceDays,50);assert.equal(result.stockValueCr,20000);
  assert.equal(result.unitPriceCr,200);
});
test('canonical and legacy occupancy inputs cannot be mixed or silently override one another',()=>{
  const complement=[{kind:'crew',count:1}];
  assert.throws(()=>evaluateLifeSupport({hullTons:100,complement,awakePeople:1}),/either complement/);
  assert.throws(()=>evaluateLifeSupport({hullTons:100,complement,frozenPeople:0}),/either complement/);
});
test('legacy malformed counts and invalid prices are rejected without turning null into zero',()=>{
  for(const patch of [{awakePeople:null},{frozenPeople:'2'},{unitPriceCr:-1},{unitPriceCr:Infinity},
    {awakePeople:Number.MAX_SAFE_INTEGER,frozenPeople:1}]) assert.throws(()=>evaluateLifeSupport({hullTons:200,...patch}));
});
