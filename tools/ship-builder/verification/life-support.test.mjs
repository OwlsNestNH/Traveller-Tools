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
