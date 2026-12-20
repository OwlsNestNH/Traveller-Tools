import test from 'node:test';
import assert from 'node:assert/strict';
import {WORKBOOK_MODEL} from '../engine/workbook-model.mjs';
import {createWorkbook,FormulaError} from '../engine/formula-runtime.mjs';
import {evaluateWorkbookOperations} from '../engine/workbook-operations.mjs';

const zeroPeople=Object.fromEntries(Array.from({length:22},(_,i)=>[`Main!B${347+i}`,0]));
const build=(inputs={},settings={})=>{
  const workbook=createWorkbook(WORKBOOK_MODEL,{inputs:{...zeroPeople,'Main!G4':200,...inputs}});
  return {workbook,result:evaluateWorkbookOperations(workbook,settings)};
};
const merchant={
  'Main!B348':1,'Main!F348':'Staterooms','Main!B349':1,'Main!F349':'Staterooms',
  'Main!B351':1,'Main!F351':'Staterooms','Main!H376':4
};
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-7,`${actual} != ${expected}`);

test('evaluated source counts, installed rooms and salary produce the corrected merchant budget',()=>{
  const {result:r}=build(merchant);
  assert.equal(r.facts.complementSummary.totalPeople,3);assert.equal(r.supportBudget.totalCr,7000);
  assert.equal(r.salaryCr,15000);assert.equal(r.lifeSupport.dailyUse,3);assert.equal(r.lifeSupport.carried,800);
  assert.equal(r.facts.verifiedAccommodation.standardStaterooms,4);
  assert.deepEqual(r.diagnostics,[]);assert.equal(r.supportBudget.accounting.directBookAccommodationVerified,true);
});

test('recommendations never populate empty actual crew or payroll',()=>{
  const {result:r}=build();
  assert.equal(r.recommendations.recommendations.pilot,1);assert.equal(r.recommendations.recommendations.maintenance,1);
  assert.equal(r.facts.complementSummary.totalCrew,0);assert.equal(r.salaryCr,0);assert.equal(r.lifeSupport.dailyUse,0);
  assert.equal(r.supportBudget.totalCr,0);
});

test('frozen watch and low passengers become one complement entry each, not duplicate occupants',()=>{
  const {result:r}=build({'Main!B363':10,'Main!F363':'Low Berths','Main!B368':20,'Main!F368':'Low Berths'});
  assert.equal(r.complement.length,2);assert.equal(r.facts.complementSummary.frozenPeople,30);
  assert.equal(r.lifeSupport.dailyUse,3);assert.equal(r.supportBudget.totalCr,3000);assert.equal(r.salaryCr,10000);
  assert.equal(r.recommendations.assignedRoleCoverage['frozen-watch'],undefined);
});

test('dynamic role labels are read from the selected profile rather than fixed row assumptions',()=>{
  const {result:r}=build({'Main!G6':'Aslan','Main!B350':1,'Main!F350':'Staterooms'});
  assert.equal(r.complement[0].sourceRoleLabel,'Astrogator');assert.deepEqual(r.complement[0].roles,['astrogator']);
  assert.equal(r.salaryCr,5000);assert.equal(r.facts.complementSummary.totalPeople,1);
  assert.equal(r.recommendations.metadata.profile,'Aslan');
});

test('LSS accounting replaces personal charges and does not charge initial inventory again',()=>{
  const {result:r}=build(merchant,{consumablesMode:'lss',accountingDays:20,lssUnitPriceCr:200,loadMode:'manual',units:1000});
  assert.equal(r.supportBudget.lssUnitsUsed,60);assert.equal(r.supportBudget.lssConsumablesCr,12000);
  assert.equal(r.supportBudget.coreConsumablesCr,0);near(r.supportBudget.totalCr,12000+4000*20/28);
  assert.equal(r.lifeSupport.stockValueCr,200000);assert.equal(r.lifeSupport.cargoTons,2);
  assert.equal(r.supportBudget.accounting.initialFillIncluded,false);
});

test('support is calculated independently of the source H435 budget cell',()=>{
  const {workbook}=build({...merchant,'Main!H435':-999999999});
  const tracking={cell(sheet,cell){assert.notEqual(`${sheet}!${cell}`,'Main!H435');return workbook.cell(sheet,cell);}};
  assert.equal(evaluateWorkbookOperations(tracking).supportBudget.totalCr,7000);
});

test('double occupancy reduces installed room overhead without reducing supplies per person',()=>{
  const {result:r}=build({'Main!B348':6,'Main!F348':'Staterooms, Double Occupancy'});
  assert.equal(r.facts.verifiedAccommodation.standardStaterooms,3);
  assert.equal(r.supportBudget.cabinOverheadCr,3000);assert.equal(r.supportBudget.coreConsumablesCr,6000);
  assert.equal(r.supportBudget.totalCr,9000);
});

test('Droyne source rates preserve capacity conversion and explicitly mark it unverified',()=>{
  const {result:r}=build({'Main!G6':'Droyne','Main!B348':6,'Main!F348':'Pod-Clusters','Main!H374':2});
  assert.equal(r.facts.complementSummary.totalPeople,6);assert.equal(r.supportBudget.sourceCabinOverheadCr,12000);
  assert.equal(r.supportBudget.totalCr,18000);assert.equal(r.supportBudget.accounting.directBookAccommodationVerified,false);
  const room=r.accommodation[0];assert.equal(room.defaultUnitRateCr,6000);assert.equal(room.unassignedUnitEquivalent,1);
  assert.match(room.assumption,/not an independently verified book rule/);
  assert.ok(r.diagnostics.some(row=>row.code==='SOURCE_ROOM_SUPPORT_CONVERSION'));
});

test('Vegan accommodation uses the selected minimal variant, with a named default for spare units',()=>{
  const {result:r}=build({'Main!G6':'Vegan','Main!B348':8,'Main!F348':'Vegan Accomodation Unit, Minimal','Main!H374':2});
  assert.equal(r.accommodation[0].assignedSourceChargeCr,8000);
  assert.equal(r.accommodation[0].unassignedUnitEquivalent,1);assert.equal(r.accommodation[0].defaultUnitRateCr,6000);
  assert.equal(r.supportBudget.sourceCabinOverheadCr,14000);assert.equal(r.supportBudget.totalCr,22000);
  assert.match(r.accommodation[0].defaultVariant,/Secure/);
});

test('residential support rates come from the source literal vector, not its sorted output rows',()=>{
  const {workbook,result:r}=build({'Main!B348':1,'Main!F348':'Luxury Staterooms',
    'Main!B351':1,'Main!F351':'Luxury Staterooms','Main!H390':2});
  workbook.cell('Finalisation','A58');assert.equal(workbook.cell('Finalisation','B59'),5000);
  assert.equal(r.supportBudget.sourceCabinOverheadCr,6000);assert.equal(r.supportBudget.totalCr,18000);
  assert.equal(r.lifeSupport.awakePeople,2);assert.equal(r.lifeSupport.dailyUse,2);
  assert.ok(r.diagnostics.some(row=>row.code==='SOURCE_RESIDENTIAL_SUPPORT'));
});

test('installed brigs use the directly verified High Guard per-brig overhead',()=>{
  const {result:r}=build({'Main!D317':'Brig','Main!I317':2});
  assert.equal(r.facts.verifiedAccommodation.brigUnits,2);assert.equal(r.supportBudget.totalCr,2000);
});

test('a missing selected source rate blocks a fabricated free accommodation budget',()=>{
  const {result:r}=build({'Main!G6':'Droyne','Main!B348':6,'Main!F348':'Pod-Clusters','Accommodation!V19':null});
  assert.equal(r.supportBudget,null);assert.equal(r.lifeSupport.dailyUse,6);
  assert.ok(r.diagnostics.some(row=>row.code==='SOURCE_ROOM_SUPPORT_RATE'&&row.severity==='error'));
});

test('nonfinite or fractional actual crew counts invalidate affected calculations explicitly',()=>{
  const {result:r}=build({'Main!B348':0.5,'Main!F348':'Staterooms'});
  assert.equal(r.supportBudget,null);assert.equal(r.lifeSupport,null);assert.equal(r.recommendations,null);
  assert.ok(r.diagnostics.some(row=>row.code==='WORKBOOK_OPERATION_VALUE'));
  const failed=build({'Main!B348':new FormulaError('#VALUE!','test input')}).result;
  assert.equal(failed.lifeSupport,null);assert.equal(failed.supportBudget,null);
});

test('migration extras and additional duties do not duplicate people, salary or installed cabins',()=>{
  const {result:r}=build({'Main!B348':1,'Main!F348':'Staterooms','Main!H376':4},{
    extraComplement:[{kind:'crew',count:1,state:'awake',roles:['engineer']}],extraSalaryCr:4000,
    additionalDuties:[{crewRow:348,role:'astrogator'},{crewRow:348,role:'astrogator'}]
  });
  assert.equal(r.facts.complementSummary.totalPeople,2);assert.equal(r.salaryCr,10000);
  assert.equal(r.supportBudget.cabinOverheadCr,4000);assert.equal(r.supportBudget.totalCr,6000);
  assert.equal(r.recommendations.assignedRoleCoverage.astrogator,1);
  assert.deepEqual(r.complement.find(row=>row.sourceRow===348).roles,['pilot','astrogator']);
});

test('unused legacy passenger settings do not enter the canonical workbook complement',()=>{
  const {result:r}=build(merchant,{lssAwakePassengers:100,lssLowPassengers:100});
  assert.equal(r.facts.complementSummary.totalPeople,3);assert.equal(r.lifeSupport.dailyUse,3);
});

test('military staffing uses its own table and crew-only medical denominator',()=>{
  const {result:r}=build({'Main!G346':'Military','Main!B362':20,'Main!F362':'Barracks',
    'Main!B366':121,'Main!F366':'Staterooms'});
  assert.equal(r.recommendations.metadata.operations,'military');
  assert.equal(r.recommendations.recommendations.captain,1);assert.equal(r.recommendations.recommendations.pilot,3);
  assert.equal(r.recommendations.recommendations.officer,2);assert.equal(r.recommendations.recommendations.medic,1);
  assert.equal(r.recommendations.recommendations.sensop,3);assert.equal(r.salaryCr,20000);
});

test('migrated weapon overflow adds factual mounts once without creating crew or salaries',()=>{
  const {result:r}=build({'Main!F143':'Fixed Mount','Main!I143':1},{extraWeaponMounts:[{kind:'fixed',count:2}]});
  assert.equal(r.recommendations.recommendations.gunner,3);
  assert.equal(r.facts.staffingInputs.weaponMounts.length,2);
  assert.equal(r.facts.complementSummary.totalPeople,0);assert.equal(r.salaryCr,0);
});

test('biosphere support uses two awake sophonts per installed ton and preserves Core room overhead',()=>{
  const {result:r}=build({'Main!B366':4,'Main!F366':'Staterooms','Main!D311':'Biosphere','Main!I311':4});
  assert.equal(r.facts.supportModifiers.biosphereTons,2);assert.equal(r.facts.supportModifiers.biosphereCapacity,4);
  assert.equal(r.supportBudget.grossSupportCr,8000);assert.equal(r.supportBudget.totalCr,4000);
  assert.equal(r.supportBudget.accounting.biosphere.coveredAwakePeople,4);
  assert.equal(r.supportBudget.accounting.biosphere.creditCr,4000);
  assert.equal(r.lifeSupport.grossDailyUse,4);assert.equal(r.lifeSupport.dailyUse,0);
  assert.ok(r.diagnostics.some(row=>row.code==='BIOSPHERE_SUPPORT_INTEGRATION'));
});

test('the explicitly agreed biosphere integration also supports awake crew',()=>{
  const {result:r}=build({...merchant,'Main!D311':'Biosphere','Main!I311':4});
  assert.equal(r.supportBudget.accounting.biosphere.coveredAwakePeople,3);
  assert.equal(r.supportBudget.totalCr,4000);assert.equal(r.lifeSupport.dailyUse,0);
  assert.match(r.supportBudget.accounting.biosphere.integration,/including crew and passengers/);
});

test('each biosphere ton supplies 56 LSS per 28-day month without a second financial credit',()=>{
  const {result:r}=build({'Main!B366':4,'Main!F366':'Staterooms','Main!D311':'Biosphere','Main!I311':4},
    {consumablesMode:'lss'});
  assert.equal(r.supportBudget.grossSupportCr,20800);assert.equal(r.supportBudget.totalCr,4000);
  assert.equal(r.supportBudget.grossLSSUnitsUsed,112);assert.equal(r.lifeSupport.grossDailyUse,4);
  const allowance=r.supportBudget.accounting.biosphere;
  assert.equal(allowance.monthlyLSSCapacity,112);assert.equal(allowance.monthDays,28);
  assert.equal(allowance.creditCr,16800);assert.equal(allowance.lssUnitsOffset,112);
  assert.equal(r.supportBudget.lssUnitsUsed,0);assert.equal(r.lifeSupport.dailyUse,0);
  assert.equal(r.lifeSupport.enduranceDays,null);
  assert.equal(r.lifeSupport.carried,800);assert.equal(r.lifeSupport.stockValueCr,120000);
  assert.equal(allowance.physicalLSSDrawUnchanged,false);
  assert.equal(r.supportBudget.cabinOverheadCr,4000);
});

test('biosphere output and net endurance are independent of price, period duration and accounting mode',()=>{
  const input={'Main!B366':3,'Main!F366':'Staterooms','Main!D311':'Biosphere','Main!I311':2};
  const full=build(input,{consumablesMode:'lss',lssUnitPriceCr:100}).result;
  const half=build(input,{consumablesMode:'lss',lssUnitPriceCr:100,accountingDays:14}).result;
  assert.equal(full.supportBudget.accounting.biosphere.lssUnitsOffset,56);
  assert.equal(half.supportBudget.accounting.biosphere.lssUnitsOffset,28);
  assert.equal(full.supportBudget.accounting.biosphere.creditCr,5600);
  assert.equal(half.supportBudget.accounting.biosphere.creditCr,2800);
  assert.equal(half.supportBudget.totalCr,full.supportBudget.totalCr/2);
  assert.equal(half.lifeSupport.dailyUse,full.lifeSupport.dailyUse);
  assert.equal(half.lifeSupport.enduranceDays,full.lifeSupport.enduranceDays);
  assert.equal(full.lifeSupport.dailyUse,1);assert.equal(full.lifeSupport.enduranceDays,800);
  for(const settings of [{consumablesMode:'core'},
    {consumablesMode:'lss',lssUnitPriceCr:0},
    {consumablesMode:'lss',lssUnitPriceCr:150,accountingDays:30,ratePeriodDays:30}]) {
    const other=build(input,settings).result;
    assert.equal(other.lifeSupport.dailyUse,1);assert.equal(other.lifeSupport.biosphereDailyOffset,2);
    assert.equal(other.lifeSupport.enduranceDays,800);
  }
});

test('biosphere capacity includes awake crew but cannot offset frozen-person supplies',()=>{
  const {result:r}=build({...merchant,'Main!B366':1,'Main!F366':'Staterooms',
    'Main!B368':10,'Main!F368':'Low Berths','Main!D311':'Biosphere','Main!I311':20},
    {consumablesMode:'lss',lssUnitPriceCr:10});
  assert.equal(r.facts.supportModifiers.biosphereCapacity,20);
  assert.equal(r.supportBudget.accounting.biosphere.coveredAwakePeople,4);
  assert.equal(r.supportBudget.accounting.biosphere.monthlyLSSCapacity,560);
  assert.equal(r.supportBudget.accounting.biosphere.lssUnitsOffset,112);
  assert.equal(r.supportBudget.accounting.biosphere.creditCr,1120);
  assert.equal(r.lifeSupport.grossDailyUse,5);assert.equal(r.lifeSupport.dailyUse,1);
  assert.equal(r.supportBudget.lssUnitsUsed,28);assert.equal(r.supportBudget.lssConsumablesCr,280);
});

test('biosphere savings stop at consumption and never add stores or negative costs',()=>{
  const {result:r}=build({'Main!B366':1,'Main!F366':'Staterooms','Main!D311':'Biosphere','Main!I311':2},
    {consumablesMode:'lss',lssUnitPriceCr:10,loadMode:'manual',units:7});
  assert.equal(r.supportBudget.accounting.biosphere.monthlyLSSCapacity,56);
  assert.equal(r.supportBudget.accounting.biosphere.lssUnitsOffset,28);
  assert.equal(r.supportBudget.accounting.biosphere.creditCr,280);
  assert.equal(r.supportBudget.lssConsumablesCr,0);assert.equal(r.supportBudget.lssUnitsUsed,0);
  assert.equal(r.supportBudget.totalCr,1000);
  assert.equal(r.lifeSupport.awakePeople,1);assert.equal(r.lifeSupport.dailyUse,0);
  assert.equal(r.lifeSupport.enduranceDays,null);assert.equal(r.lifeSupport.carried,7);
  assert.equal(r.lifeSupport.stockValueCr,70);
});

test('zero-priced LSS retains the same finite biosphere output',()=>{
  const {result:r}=build({'Main!B366':2,'Main!F366':'Staterooms','Main!D311':'Biosphere','Main!I311':2},
    {consumablesMode:'lss',lssUnitPriceCr:0});
  assert.equal(r.supportBudget.accounting.biosphere.creditCr,0);
  assert.equal(r.supportBudget.accounting.biosphere.lssUnitsOffset,56);
  assert.equal(r.supportBudget.lssConsumablesCr,0);
  assert.equal(r.lifeSupport.dailyUse,0);assert.equal(r.lifeSupport.enduranceDays,null);
  assert.equal(r.diagnostics.some(row=>row.code==='BIOSPHERE_LSS_PRICE_REQUIRED'),false);
});

test('control-centre stations apply the source-selected fifty percent Core support reduction',()=>{
  const {result:r}=build({...merchant,'Main!F53':'Control Centre'});
  assert.equal(r.supportBudget.totalCr,3500);assert.equal(r.supportBudget.cabinOverheadCr,2000);
  assert.equal(r.supportBudget.coreConsumablesCr,1500);assert.equal(r.lifeSupport.dailyUse,3);
  assert.equal(r.recommendations.recommendations.pilot,0);assert.equal(r.recommendations.recommendations.astrogator,0);
  assert.equal(r.supportBudget.accounting.station.discountFraction,0.5);
});

test('station LSS budgets reduce overhead rather than halving explicitly counted consumption',()=>{
  const {result:r}=build({...merchant,'Main!F53':'Control Centre'},{consumablesMode:'lss'});
  assert.equal(r.supportBudget.cabinOverheadCr,2000);assert.equal(r.supportBudget.lssConsumablesCr,12600);
  assert.equal(r.supportBudget.totalCr,14600);assert.equal(r.lifeSupport.dailyUse,3);
  assert.equal(r.supportBudget.lssUnitsUsed,84);
  assert.ok(r.diagnostics.some(row=>row.code==='STATION_LSS_INTEGRATION'));
});

test('station discounts accept the published range and inactive station settings do not affect ships',()=>{
  assert.equal(build({...merchant,'Main!F53':'Control Centre'},{stationDiscountFraction:0.25}).result.supportBudget.totalCr,5250);
  assert.equal(build(merchant,{stationDiscountFraction:0.4}).result.supportBudget.totalCr,7000);
  const invalid=build({...merchant,'Main!F53':'Control Centre'},{stationDiscountFraction:0.2}).result;
  assert.equal(invalid.supportBudget,null);assert.ok(invalid.diagnostics.some(row=>row.code==='STATION_SUPPORT_DISCOUNT'));
});

test('source automation is applied to corrected whole crew requirements with ceiling after the factor',()=>{
  // A deliberately supplied physical fact isolates the staffing calculation
  // from power sizing: 37.5 tons requires two engineers before automation.
  const {result:r}=build({'Main!K30':37.5,'Main!F57':'High Automation'});
  assert.equal(r.recommendations.bookBaselineRecommendations.engineer,2);
  assert.equal(r.recommendations.metadata.automation.factor,0.6);
  assert.equal(r.recommendations.recommendations.engineer,2);
  assert.equal(r.recommendations.sourceRecommendations.find(row=>row.role==='engineer').count,1);
  assert.equal(r.salaryCr,0);assert.equal(r.facts.complementSummary.totalPeople,0);
  assert.ok(r.diagnostics.some(row=>row.code==='SOURCE_AUTOMATION_RULE'));
});

test('Virtual Crew replaces eligible recommended duties while entered people and wages remain unchanged',()=>{
  const {result:r}=build({...merchant,'Main!F86':'Virtual Crew/0','Main!I86':2});
  assert.equal(r.recommendations.recommendations.sensop,0);assert.equal(r.recommendations.recommendations.pilot,0);
  assert.equal(r.recommendations.metadata.automation.virtualAllocation.sensop,1);
  assert.equal(r.recommendations.metadata.automation.virtualAllocation.pilot,1);
  assert.equal(r.facts.complementSummary.totalPeople,3);assert.equal(r.salaryCr,15000);
  assert.equal(r.supportBudget.totalCr,7000);
});

test('Virtual Crew capacity substitutes people, not whole military sensor and pilot groups',()=>{
  const {result:r}=build({'Main!G346':'Military','Main!F86':'Virtual Crew/0','Main!I86':2});
  assert.equal(r.recommendations.bookBaselineRecommendations.sensop,3);
  assert.equal(r.recommendations.recommendations.sensop,1);
  assert.equal(r.recommendations.recommendations.pilot,3);
});

test('Virtual Gunner uses the source-supported operator capacity and retains military provenance',()=>{
  const {result:r}=build({'Main!G346':'Military','Main!F143':'Triple Turret','Main!I143':2,
    'Main!F87':'Virtual Gunner/0','Main!I87':1});
  assert.equal(r.recommendations.bookBaselineRecommendations.gunner,4);
  assert.equal(r.recommendations.recommendations.gunner,2);
  assert.equal(r.recommendations.metadata.automation.virtualAllocation.gunnerOperators,1);
  assert.match(r.recommendations.metadata.automation.militaryInterpretation,/source implementation/);
});

test('military station weapon crews use the station multiplier before virtual staffing is applied',()=>{
  const {result:r}=build({'Main!F53':'Control Centre','Main!G346':'Military','Main!F143':'Triple Turret','Main!I143':2,
    'Main!F87':'Virtual Gunner/0','Main!I87':1});
  assert.equal(r.recommendations.bookBaselineRecommendations.gunner,6);
  assert.equal(r.recommendations.recommendations.gunner,3);
  assert.equal(r.recommendations.recommendations.pilot,0);
});

test('source-profile accommodation variants retain their own flattened rates without name-based inventions',()=>{
  const examples=[
    ['Dolphin','Dolphin Luxury Staterooms',1,6000],
    ['Orca','Orca Luxury Staterooms',1,6000],
    ['Haix','Living Area, Luxurious',1,2000],
    ["K'Kree",'High Noble-Caste, Secure',1,2000],
    ['Glorious Empire','Slave Quarters',1,1250],
    ['Grand Republic','Bulk Accomodation',1,2000],
    ['Solomani','Accommodation Blocks',6,12000],
    ['Zhodani','Psion Staterooms, Double Occupancy',2,3000],
    ['2300AD','Rack Capsules',2,4000]
  ];
  for(const [profile,accommodation,count,expected] of examples) {
    const {result:r}=build({'Main!G6':profile,'Main!B348':count,'Main!F348':accommodation});
    assert.equal(r.supportBudget?.totalCr,expected,`${profile}: ${accommodation}`);
    assert.equal(r.lifeSupport.awakePeople,count);assert.equal(r.facts.complementSummary.totalPeople,count);
    assert.ok(r.diagnostics.some(row=>row.code==='SOURCE_ROOM_SUPPORT_CONVERSION'),profile);
    assert.equal(r.diagnostics.some(row=>row.severity==='error'),false,profile);
  }
});

test('manual room reductions retain calculated expenses while exposing the actual accommodation shortfall',()=>{
  const {result:r}=build({'Main!B348':3,'Main!F348':'Staterooms','Main!H376':2});
  assert.equal(r.supportBudget.totalCr,5000);
  assert.ok(r.diagnostics.some(row=>row.code==='WORKBOOK_ACCOMMODATION_SHORTFALL'&&row.severity==='error'));
});
