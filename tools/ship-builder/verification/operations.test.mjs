import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateSupportBudget,evaluateCrewRecommendations,summariseComplement,CORE_MAINTENANCE_PERIOD_DAYS} from '../engine/operations.mjs';
import {evaluateLifeSupport} from '../engine/life-support.mjs';

const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-7,`${actual} != ${expected}`);
const crew=(count,roles=[],state='awake')=>({kind:'crew',count,roles,state});
const passengers=(count,state='awake',passengerClass='other')=>({kind:'passenger',count,state,passengerClass});
const recommendations=options=>evaluateCrewRecommendations({hullTons:200,driveAndPlantTons:18,jumpInstalled:true,...options});

test('Core support charges four rooms plus three awake people: Cr7,000, including the spare room',()=>{
  const result=evaluateSupportBudget({complement:[crew(3)],accommodation:{standardStaterooms:4}});
  assert.equal(result.cabinOverheadCr,4000);assert.equal(result.coreConsumablesCr,3000);assert.equal(result.totalCr,7000);
  assert.equal(result.lssConsumablesCr,0);assert.equal(result.accounting.accountingDays,28);
  assert.equal(result.accounting.ratePeriodDays,28);
  assert.match(result.accounting.periodAssumption,/four-week \(28-day\) Maintenance Period/);
});

test('sharing saves room overhead without halving supplies; installed empty rooms still have overhead',()=>{
  const shared=evaluateSupportBudget({complement:[crew(6)],accommodation:{standardStaterooms:3}});
  assert.equal(shared.cabinOverheadCr,3000);assert.equal(shared.coreConsumablesCr,6000);assert.equal(shared.totalCr,9000);
  const empty=evaluateSupportBudget({accommodation:{standardStaterooms:4}});
  assert.equal(empty.totalCr,4000);assert.equal(empty.consumablesCr,0);
});

test('Core low-berth supplies are charged only to frozen occupants, without awake-person supplies',()=>{
  const result=evaluateSupportBudget({complement:[crew(2),passengers(20,'frozen')],accommodation:{standardStaterooms:2}});
  assert.equal(result.coreAwakeConsumablesCr,2000);assert.equal(result.coreFrozenConsumablesCr,2000);
  assert.equal(result.totalCr,6000);assert.equal(result.complement.lssDailyUse,4);
});

test('High Guard accommodation overhead rates are separate from Core personal supplies',()=>{
  const result=evaluateSupportBudget({complement:[crew(8)],accommodation:{
    standardStaterooms:1,highStaterooms:1,luxuryStaterooms:1,barracksTons:4,brigUnits:1,cabinSpaceTons:1.5
  }});
  assert.equal(result.cabinOverheadCr,12375);assert.equal(result.coreConsumablesCr,8000);assert.equal(result.totalCr,20375);
  assert.equal(result.accommodationBreakdown.find(row=>row.type==='barracksTons').costCr,2000);
  assert.match(result.accounting.sourceIntegration,/High Guard accommodation overhead/);
});

test('LSS-priced consumption replaces both personal charges and leaves the cabin overhead intact',()=>{
  const complement=[crew(2),passengers(4,'frozen')];
  const result=evaluateSupportBudget({complement,accommodation:{standardStaterooms:2},consumablesMode:'lss'});
  near(result.lssUnitsUsed,67.2);assert.equal(result.lssConsumablesCr,10080);
  assert.equal(result.coreAwakeConsumablesCr,0);assert.equal(result.coreFrozenConsumablesCr,0);
  assert.equal(result.coreConsumablesCr,0);assert.equal(result.cabinOverheadCr,2000);assert.equal(result.totalCr,12080);
  const physical=evaluateLifeSupport({hullTons:200,complement});
  assert.equal(physical.stockValueCr,120000);
  assert.equal(result.accounting.stockValueIncluded,false);
  assert.equal(result.accounting.initialFillIncluded,false);assert.equal(result.accounting.refillIncluded,false);
});

test('days and LSS price are explicit; a 20-day trip prorates overhead and consumes only 20 days of supplies',()=>{
  const result=evaluateSupportBudget({complement:[crew(2),passengers(4,'frozen')],
    accommodation:{standardStaterooms:2},consumablesMode:'lss',accountingDays:20,lssUnitPriceCr:200});
  assert.equal(result.lssUnitsUsed,48);assert.equal(result.lssConsumablesCr,9600);
  near(result.cabinOverheadCr,2000*20/28);near(result.totalCr,9600+2000*20/28);
});

test('periodic Core costs use a four-week default and preserve explicit custom periods',()=>{
  const result=evaluateSupportBudget({complement:[crew(3)],accommodation:{standardStaterooms:4},
    accountingDays:28,ratePeriodDays:CORE_MAINTENANCE_PERIOD_DAYS});
  assert.equal(result.totalCr,7000);assert.match(result.accounting.periodAssumption,/four-week \(28-day\)/);
  const half=evaluateSupportBudget({complement:[crew(1)],accommodation:{standardStaterooms:1},accountingDays:14});
  assert.equal(half.totalCr,1000);
  const custom=evaluateSupportBudget({complement:[crew(1)],accommodation:{standardStaterooms:1},accountingDays:15,ratePeriodDays:30});
  assert.equal(custom.totalCr,1000);assert.match(custom.accounting.periodAssumption,/custom 30-day/);
});

test('a zero-day budget incurs no consumption or prorated overhead',()=>{
  const result=evaluateSupportBudget({complement:[crew(20)],accommodation:{luxuryStaterooms:20},consumablesMode:'lss',accountingDays:0});
  assert.equal(result.totalCr,0);assert.equal(result.lssUnitsUsed,0);assert.equal(result.cabinOverheadCr,0);
});

test('support inputs reject impossible quantities, ambiguous modes and nonfinite results',()=>{
  for(const patch of [
    {consumablesMode:'both'},{accountingDays:-1},{accountingDays:NaN},{ratePeriodDays:0},
    {lssUnitPriceCr:-1},{accommodation:{standardStaterooms:0.5}},{accommodation:{standardStaterooms:null}},
    {accommodation:{inventedRooms:1}},{accountingDays:Number.MAX_VALUE,accommodation:{luxuryStaterooms:1000}}
  ]) assert.throws(()=>evaluateSupportBudget(patch));
});

test('High Guard commercial recommendations round fractions up and retain the officer full-20 exception',()=>{
  const result=recommendations({complement:[crew(3)]});
  assert.equal(result.recommendations.engineer,1);assert.equal(result.recommendations.maintenance,1);
  assert.equal(result.recommendations.administrator,1);assert.equal(result.recommendations.sensop,1);
  assert.equal(result.recommendations.medic,1);assert.equal(result.recommendations.officer,0);
  assert.equal(result.metadata.rolesAreNotDistinctPeople,true);assert.equal(result.metadata.automaticallyAddsCrew,false);
});

test('engineering boundary cases follow one role per 35 tons including partial groups',()=>{
  for(const [tons,expected] of [[0,0],[0.000000001,1],[35,1],[35.01,2],[37.5,2],[70,2],[70.1,3]]){
    assert.equal(recommendations({driveAndPlantTons:tons}).recommendations.engineer,expected,`${tons} engineering tons`);
  }
});

test('external hull displacement drives maintenance and administration even for reserved planetoid volume',()=>{
  const result=recommendations({hullTons:1200});
  assert.equal(result.basis.hullDisplacementTons,1200);assert.equal(result.recommendations.maintenance,2);
  assert.equal(result.recommendations.administrator,1);
  assert.equal(recommendations({hullTons:1000}).recommendations.maintenance,1);
  assert.equal(recommendations({hullTons:2000}).recommendations.administrator,1);
  assert.equal(recommendations({hullTons:2001}).recommendations.administrator,2);
});

test('sensor staffing uses an installed sensor suite and rounds a partial hull-size group up',()=>{
  assert.equal(recommendations({hullTons:200}).recommendations.sensop,1);
  assert.equal(recommendations({hullTons:7500}).recommendations.sensop,1);
  assert.equal(recommendations({hullTons:7501}).recommendations.sensop,2);
  assert.equal(recommendations({sensorsInstalled:false}).recommendations.sensop,0);
});

test('medical coverage includes passengers and frozen people, not only the selected support crew roles',()=>{
  assert.equal(recommendations({complement:[crew(120,['marine'])]}).recommendations.medic,1);
  assert.equal(recommendations({complement:[crew(10),passengers(111)]}).recommendations.medic,2);
  assert.equal(recommendations({complement:[passengers(121,'frozen')]}).recommendations.medic,2);
});

test('officers count full groups of crew and exclude passengers',()=>{
  for(const [count,expected] of [[19,0],[20,1],[39,1],[40,2]]) {
    assert.equal(recommendations({complement:[crew(count,['marine']),passengers(200)]}).recommendations.officer,expected);
  }
});

test('carried craft add their actual engineering, hull and pilot requirements once',()=>{
  const result=recommendations({hullTons:950,driveAndPlantTons:34,
    carriedCraft:[{count:2,hullTons:50,driveAndPlantTons:1}]});
  assert.equal(result.basis.engineeringTons,36);assert.equal(result.basis.maintenanceTons,1050);
  assert.equal(result.recommendations.engineer,2);assert.equal(result.recommendations.maintenance,2);
  assert.equal(result.recommendations.pilot,3);assert.equal(result.basis.carriedPilotPositions,2);
});

test('fixed mounts and turrets each need one gunner per operating mount, independent of barrel count',()=>{
  const result=recommendations({weaponMounts:[{kind:'fixed',count:2},{kind:'turret'}]});
  assert.equal(result.recommendations.gunner,3);assert.equal(result.metadata.fixedMountGunnersPerMount,1);
  assert.equal(result.weaponRequirements[0].gunners,2);
});

test('bay and spinal staffing use the High Guard military weapon numbers on commercial ships',()=>{
  const result=recommendations({weaponMounts:[{kind:'small-bay'},{kind:'medium-bay'},{kind:'large-bay'},{kind:'spinal',tons:250}]});
  assert.equal(result.recommendations.gunner,10);
  assert.deepEqual(result.weaponRequirements.map(row=>row.gunners),[1,2,4,3]);
});

test('one multi-skilled crew member covers several roles while being counted and supplied once',()=>{
  const complement=[crew(1,['pilot','astrogator','engineer','maintenance','administrator','sensop','medic'])];
  const result=recommendations({complement});
  assert.equal(result.complement.totalPeople,1);assert.deepEqual(result.shortfalls,{});
  const support=evaluateSupportBudget({complement,accommodation:{standardStaterooms:1}});
  assert.equal(support.totalCr,2000);assert.equal(support.lssUnitsUsed,28);
});

test('frozen crew count as people but do not provide active operational role coverage',()=>{
  const result=recommendations({complement:[crew(1,['engineer'],'frozen')]});
  assert.equal(result.complement.totalCrew,1);assert.equal(result.shortfalls.engineer,1);
  assert.equal(result.recommendations.medic,1);assert.equal(result.complement.lssDailyUse,0.1);
});

test('small craft use the pilot-only baseline, with specialised roles returned as optional',()=>{
  const result=recommendations({hullTons:100,jumpInstalled:false,weaponMounts:[{kind:'fixed'}]});
  assert.equal(result.recommendations.pilot,1);assert.equal(result.recommendations.engineer,0);
  assert.equal(result.recommendations.gunner,0);assert.equal(result.optionalRecommendations.gunner,1);
  assert.equal(result.metadata.smallCraft,true);
  assert.equal(recommendations({hullTons:100,jumpInstalled:true}).recommendations.engineer,1);
});

test('stewards use awake high and middle passenger groups; frozen passengers add no service staffing',()=>{
  const result=recommendations({complement:[passengers(11,'awake','high'),passengers(101,'awake','middle'),passengers(50,'frozen','high')]});
  assert.equal(result.recommendations.steward,4);
});

test('unsupported crew modes and invalid physical inputs are reported rather than yielding plausible guidance',()=>{
  for(const patch of [{operations:'military'},{hullTons:-1},{driveAndPlantTons:NaN},{jumpInstalled:1},
    {carriedCraft:[{hullTons:50,count:null}]},{weaponMounts:[{kind:'unknown'}]},
    {weaponMounts:[{kind:'spinal'}]},{weaponMounts:[{kind:'fixed',count:0.5}]},
    {driveAndPlantTons:Number.MAX_VALUE}]) assert.throws(()=>recommendations(patch));
});

test('complement aggregation preserves inputs and rejects duplicate roles or invalid headcounts',()=>{
  const input=[crew(2,['pilot','gunner']),passengers(5,'awake','middle'),passengers(10,'frozen')];
  const original=structuredClone(input),first=summariseComplement(input);
  assert.deepEqual(input,original);assert.equal(first.totalPeople,17);assert.equal(first.lssDailyUse,8);
  first.roleCoverage.pilot=999;assert.equal(summariseComplement(input).roleCoverage.pilot,2);
  for(const row of [crew(1,['pilot','pilot']),crew(0.5),crew(1,[],null),
    {kind:'crew',count:1,roles:null},{kind:'passenger',count:1,roles:['pilot']},{kind:'crew',count:1,passengerClass:'high'}]){
    assert.throws(()=>summariseComplement([row]));
  }
  assert.throws(()=>summariseComplement([crew(Number.MAX_SAFE_INTEGER),passengers(1)]));
});
