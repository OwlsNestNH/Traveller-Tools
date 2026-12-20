import test from 'node:test';
import assert from 'node:assert/strict';
import {createDesign,createExample,evaluateDesign,applySelection,importDesign,exportDesign} from '../engine/index.mjs';
const has=(result,code)=>result.diagnostics.some(d=>d.code===code);
const change=(d,field,value)=>applySelection(d,{field,value});
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);

test('full 2.5-ton Hull units round down for the unmodified hull',()=>{
  const e=evaluateDesign(createDesign({hullTons:101}));assert.equal(e.totals.hullPointsAsBuilt,40);
});
test('jump sizing uses full basic systems unless the explicit emergency policy is selected',()=>{
  const d=createDesign({techLevel:13,jump:4,jumpFuel:4,computer:'computer-20'});
  const full=evaluateDesign(d),emergency=evaluateDesign(change(d,'jumpPowerMode','emergency'));
  assert.equal(full.totals.powerGenerated,120);assert.equal(full.totals.jumpPower,120);
  assert.equal(emergency.totals.powerGenerated,100);assert.ok(has(emergency,'REDUCED_BASIC_SYSTEMS'));
});
test('streamlined inherent scoops remain present without a separate purchase',()=>{
  const d=createDesign({configuration:'streamlined',fuelScoops:false,fuelling:'wilderness',processingTonsPerDay:40});
  const e=evaluateDesign(d);assert.equal(e.ledger.find(r=>r.id==='scoops').costCr,0);assert.equal(has(e,'WILDERNESS_SCOOPS'),false);
});
test('Core support charges empty installed rooms as well as actual occupants',()=>{
  assert.equal(evaluateDesign(createDesign()).totals.monthlyLifeSupportCr,7000);
  assert.equal(evaluateDesign(createDesign({crew:[]})).totals.monthlyLifeSupportCr,4000);
  assert.equal(evaluateDesign(createDesign({crew:[{role:'pilot',quantity:6,accommodation:'double'}],standardStaterooms:3})).totals.monthlyLifeSupportCr,9000);
});
test('LSS-priced consumables replace Core person charges and never charge the inventory again',()=>{
  const d=createDesign({lssLoadMode:'manual',lssUnits:1000}),core=evaluateDesign(d),lss=evaluateDesign(change(d,'consumablesMode','lss'));
  assert.equal(lss.totals.monthlyLifeSupportCr,17500);assert.equal(lss.supportBudget.cabinOverheadCr,4000);
  assert.equal(lss.supportBudget.consumablesCr,3*30*150);assert.equal(lss.totals.costCr,core.totals.costCr);
  assert.equal(lss.totals.lssStockValueCr,150000);assert.equal(lss.totals.cargoTons,129);
});
test('missing or wrong-family FTL control software cannot be checked',()=>{
  const missing=evaluateDesign(change(createDesign(),'Main!F74','None'));assert.ok(has(missing,'FTL_SOFTWARE_MISSING'));
  const wrong=evaluateDesign(change(createDesign(),'Main!F74','Hop Control/1'));assert.ok(has(wrong,'FTL_SOFTWARE_MISSING'));
});
test('Hop and Skip control need source processing, and /bis does not increase their capacity',()=>{
  for(const [family,tl,prefix]of [['Hop',17,'H'],['Skip',20,'S']]){
    let d=createDesign();for(const [f,v]of [['Main!D4',tl],['Main!G24',`${family} 1`],['Main!G39',`${prefix}-1`],['Main!I68',true]])d=change(d,f,v);
    assert.ok(has(evaluateDesign(d),'JUMP_SOFTWARE_CAPACITY'));
    d=change(d,'Main!F67','Computer/35');assert.ok(has(evaluateDesign(d),'JUMP_SOFTWARE_CAPACITY'));
    d=change(d,'Main!F67','Computer/40');assert.equal(has(evaluateDesign(d),'JUMP_SOFTWARE_CAPACITY'),false);
  }
});
test('additional control programs are paid for and retain their individual computer target',()=>{
  let d=createDesign();d=change(d,'Main!D4',17);d=change(d,'Main!G25','Hop 1');d=change(d,'Main!F69','Computer/40');
  const before=evaluateDesign(d);assert.ok(has(before,'FTL_SOFTWARE_MISSING'));
  d=change(d,'additionalFTLSoftware',[{program:'Hop Control/1',computer:'secondary'}]);const after=evaluateDesign(d);
  assert.equal(has(after,'FTL_SOFTWARE_MISSING'),false);assert.equal(has(after,'JUMP_SOFTWARE_CAPACITY'),false);
  near(after.totals.costCr-before.totals.costCr,1000000);assert.deepEqual(importDesign(exportDesign(d)),d);
  assert.equal(after.ledger.find(r=>r.id==='ftl-program-0').power,0);
});
test('negative preserved migration rows remain invalid and unknown finance remains unresolved',()=>{
  const d=createDesign();d.legacyExtras.push({kind:'turret',record:{mount:'single',quantity:-1,weapon1:'beam-laser',weapon2:'none',weapon3:'none',weapon4:'none'}});
  assert.ok(has(evaluateDesign(d),'LEGACY_RANGE'));
  const invalid=change(createDesign(),'Main!D434','Unknown');const e=evaluateDesign(invalid);assert.equal(e.status,'invalid');assert.equal(e.totals.monthlyMortgageCr,null);assert.equal(e.totals.monthlyOperatingCr,null);
});
test('crew recommendations produce readiness review rather than invented people or wages',()=>{
  const d=createDesign({crew:[]}),e=evaluateDesign(d);assert.ok(has(e,'CREW_DUTY_COVERAGE'));assert.equal(e.totals.crewCount,0);assert.equal(e.totals.monthlySalaryCr,0);
  const manned=evaluateDesign(createDesign());assert.equal(has(manned,'CREW_DUTY_COVERAGE'),false);assert.equal(manned.totals.crewCount,3);assert.equal(manned.totals.monthlySalaryCr,15000);
});
test('software processing is never mislabeled as electrical load in the ledger',()=>{
  const e=evaluateDesign(createDesign());assert.equal(e.ledger.find(r=>r.id==='computer').power,0);assert.equal(e.ledger.find(r=>r.id==='jump-software').power,0);
  assert.match(e.ledger.find(r=>r.id==='jump-software').detail,/5 processing/);
});
test('ownership is bounded independently of missing workbook validation',()=>{
  assert.ok(has(evaluateDesign(change(createDesign(),'Main!D435',1.1)),'OWNERSHIP_RANGE'));
  assert.ok(has(evaluateDesign(change(createDesign(),'Main!D435',-0.1)),'OWNERSHIP_RANGE'));
});
test('normal construction supports small craft and higher technology without the prototype cutoff',()=>{
  const small=evaluateDesign(createExample('small-craft-25'));assert.equal(has(small,'HULL_RANGE'),false);assert.equal(small.totals.tonnage,25);
  const high=evaluateDesign(createExample('advanced-400'));assert.equal(has(high,'TECH_LEVEL_RANGE'),false);assert.ok(high.ledger.some(r=>r.label.includes('Molecular Bonded')));
  const over=evaluateDesign(change(createDesign(),'Main!G4',2001));assert.ok(has(over,'HULL_RANGE'));
});
test('ordinary software must fit the primary computer without borrowing /bis or secondary capacity',()=>{
  let d=change(createDesign(),'Main!F72','Evade/2');
  assert.ok(has(evaluateDesign(d),'SOFTWARE_CAPACITY'));
  d=change(d,'Main!I68',true);d=change(d,'Main!F69','Computer/15');
  assert.ok(has(evaluateDesign(d),'SOFTWARE_CAPACITY'));
  d=change(d,'Main!F67','Computer/15');
  assert.equal(has(evaluateDesign(d),'SOFTWARE_CAPACITY'),false);
  // These programs may run at different times; do not sum all stored programs.
  d=change(d,'Main!F73','Fire Control/2');
  assert.equal(has(evaluateDesign(d),'SOFTWARE_CAPACITY'),false);
});
test('preserved turret rows retain mount capacity, technology and small-craft limits',()=>{
  const record={mount:'single',quantity:1,weapon1:'beam-laser',weapon2:'pulse-laser',weapon3:'none',weapon4:'none'};
  const d=createDesign();d.legacyExtras=[{kind:'turret',record}];
  assert.ok(has(evaluateDesign(d),'MOUNT_CAPACITY'));
  d.legacyExtras[0].record={...record,mount:'quad',weapon2:'none'};
  const legal=evaluateDesign(d);assert.equal(has(legal,'MOUNT_CAPACITY'),false);assert.equal(has(legal,'MOUNT_COMPATIBILITY'),false);
  const low=change(d,'Main!D4',11),e=evaluateDesign(low);assert.ok(has(e,'TECH_LEVEL'));assert.equal(e.totals.requiredTechLevel,12);
  assert.ok(has(evaluateDesign(change(d,'Main!G4',75)),'MOUNT_COMPATIBILITY'));
  d.legacyExtras[0].record={...record,mount:'fixed'};
  assert.ok(has(evaluateDesign(change(d,'Main!G4',75)),'MOUNT_CAPACITY'));
  d.legacyExtras[0].record={...record,quantity:2,weapon2:'none'};
  assert.ok(has(evaluateDesign(change(d,'Main!G4',75)),'SMALL_CRAFT_TURRET_LIMIT'));
});
test('preserved fitting sizes and crew accommodation remain checked against their source meaning',()=>{
  const d=createDesign();d.legacyExtras.push({kind:'fitting',record:{fitting:'advanced-theatre',quantity:1,size:1}});
  assert.ok(has(evaluateDesign(d),'FITTING_SIZE'));
  d.legacyExtras=[{kind:'crew',record:{role:'pilot',quantity:1,accommodation:'standard'}}];
  d.inputs['Main!H376']=3;const e=evaluateDesign(d);
  assert.equal(e.totals.crewCount,4);assert.equal(e.totals.lssDailyUse,4);
  assert.equal(e.diagnostics.filter(x=>x.code==='ACCOMMODATION_SHORTFALL').length,1);
});
test('evaluation results are detached from cached operations, additions and source identity',()=>{
  const d=createDesign({customComponents:[{label:'Test fitting',quantity:1,tons:1,costCr:100,power:0}]});
  const before=evaluateDesign(d),expected=structuredClone(before);
  before.lifeSupport.dailyUse=999;before.supportBudget.totalCr=1;before.complement[0].count=777;
  before.ledger.find(x=>x.id==='custom-0').tons=999;before.source.attribution='Changed';
  before.staffing.recommendations.pilot=999;
  assert.deepEqual(evaluateDesign(d),expected);
  const invalid=evaluateDesign({schemaVersion:999});invalid.source.attribution='Changed again';
  assert.equal(evaluateDesign(d).source.attribution,expected.source.attribution);
});
test('manual generation that supports basic systems can require an explicit operating allocation',()=>{
  const manual=evaluateDesign(createDesign({autoPower:false,powerOutput:40}));
  const issue=manual.diagnostics.find(x=>x.code==='POWER_SHORTFALL');
  assert.equal(issue.severity,'warning');assert.match(issue.message,/allocate power/);
  assert.equal(manual.totals.powerGenerated,40);assert.equal(manual.totals.powerRemaining,-20);
  assert.equal(evaluateDesign(createDesign({autoPower:false,powerOutput:10})).diagnostics.find(x=>x.code==='POWER_SHORTFALL').severity,'error');
});
test('extra-advantage waiver broadens choices without changing automatic selections',()=>{
  let d=createDesign();for(const [field,value]of [['Main!D4',15],['Main!G24','Jump 2'],['Main!F67','Computer/10'],['Main!N24','High Technology']])d=change(d,field,value);
  const baseline=evaluateDesign(d);d=change(d,'allowAdditionalAdvantages',true);
  assert.deepEqual(evaluateDesign(d).totals,baseline.totals);assert.deepEqual(evaluateDesign(d).ledger,baseline.ledger);
  for(const [field,value]of [['Main!O24','Early Jump'],['Main!P24','Size Reduction'],['Main!Q24','Stealth Jump']])d=change(d,field,value);
  const excess=evaluateDesign(d);assert.ok(has(excess,'ADDITIONAL_ADVANTAGES'));assert.equal(excess.status,'review');
  const off=change(d,'allowAdditionalAdvantages',false);assert.equal(evaluateDesign(off).status,'invalid');assert.equal(off.inputs['Main!Q24'],'Stealth Jump');
  assert.deepEqual(evaluateDesign(change(off,'allowAdditionalAdvantages',true)),excess);
  assert.deepEqual(importDesign(exportDesign(d)),d);
  const old=structuredClone(d);delete old.allowAdditionalAdvantages;assert.equal(importDesign(JSON.stringify(old)).allowAdditionalAdvantages,false);
});
