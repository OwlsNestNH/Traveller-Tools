import test from 'node:test';
import assert from 'node:assert/strict';
import {createDesign,createExample,evaluateDesign,applySelection,importDesign,exportDesign,getCatalogue,getExamples} from '../engine/index.mjs';

const issues=(design,code)=>evaluateDesign(design).diagnostics.filter(issue=>issue.code===code);
const near=(actual,expected,tolerance=1e-7)=>assert.ok(Math.abs(actual-expected)<tolerance,`${actual} != ${expected}`);

test('fresh designs and catalogue data are independent mutable copies',()=>{
  const first=createDesign(),second=createDesign();first.inputs['Main!B348']=9;assert.equal(second.inputs['Main!B348'],1);
  const cat=getCatalogue();cat.stages[0].controls.length=0;assert.ok(getCatalogue().stages[0].controls.length>0);
  assert.equal(evaluateDesign(second).status,'checked');
});
test('new source and synthetic designs use 28-day months while explicit periods are preserved',()=>{
  for(const design of [createDesign(),createDesign({schemaVersion:2,inputs:{}}),...getExamples().map(example=>createExample(example.id))]) assert.deepEqual([design.accountingDays,design.ratePeriodDays],[28,28],design.name);
  for(const options of [{accountingDays:30,ratePeriodDays:30},{inputs:{},accountingDays:14,ratePeriodDays:28}]){
    const design=createDesign(options);assert.equal(design.accountingDays,options.accountingDays);assert.equal(design.ratePeriodDays,options.ratePeriodDays);
    assert.deepEqual(importDesign(exportDesign(design)),design);
  }
});
test('example identities are explicit and the empty workbook is an unfinished design',()=>{
  assert.deepEqual(getExamples().map(x=>x.id),['merchant-200','blank-100','courier-200','small-craft-25','advanced-400','launch-core2022','harrier-hg2022','ruguelka-corsair-hg2022','sulieman-hg2022','seeker-hg2022','seeker-core2022','serpent-hg2022','marava-hg2022','hero-hg2022','far-trader-core2022','beowulf-hg2022','free-trader-core2022','subsidised-merchant-hg2022','express-boat-hg2022','safari-hg2022','sdb-200-hg2022','sdb-200-core2022','jump-shuttle-hg2022','yacht-hg2022','yacht-core2022','gazelle-hg2022','gazelle-core2022','fleet-courier-hg2022','laboratory-hg2022','laboratory-core2022','patrol-corvette-hg2022','patrol-corvette-core2022','donosev-hg2022','donosev-core2022','dragon-hg2022','nishemani-hg2022']);
  assert.throws(()=>createExample('unknown'),/Unknown/);
  const e=evaluateDesign(createExample('blank-100'));assert.equal(e.status,'invalid');
  assert.ok(e.diagnostics.some(issue=>issue.code==='NO_BRIDGE'));assert.equal(e.totals.costCr,5000000);
  assert.equal(e.totals.lssCarried,400);assert.equal(e.totals.lssEnduranceDays,null);
});
test('JSON round trip preserves all editable data and does not mutate the source',()=>{
  const design=createDesign({name:'A <test> ship',notes:'Line one\nLine two',turrets:[{mount:'double',weapon1:'beam-laser',weapon2:'sandcaster',weapon3:'none',weapon4:'none',quantity:1}],quirks:['trader-well-maintained']});
  assert.deepEqual(importDesign(exportDesign(design)),design);
  const edited=applySelection(design,{field:'name',value:'New name'});assert.equal(design.name,'A <test> ship');assert.equal(edited.name,'New name');
});
test('imports reject unknown versions, fields, enums and malformed JSON',()=>{
  assert.throws(()=>importDesign('{'),/valid JSON/);
  assert.throws(()=>importDesign(JSON.stringify({...createDesign(),schemaVersion:999})),/schema/);
  assert.throws(()=>importDesign(JSON.stringify({...createDesign(),unknown:true})),/unknown field/);
  assert.throws(()=>importDesign(JSON.stringify({...createDesign(),inputs:{'Main!NOTACELL':'mysterious'}})),/unknown field/);
  assert.throws(()=>importDesign(JSON.stringify({...createDesign(),crew:[{role:'pilot',quantity:1,accommodation:'standard',extra:4}]})),/unknown field/);
  const missing=createDesign();delete missing.inputs;assert.throws(()=>importDesign(JSON.stringify(missing)),/required/);
});
test('number types, nonfinite values, unsafe magnitudes and nonboolean toggles are rejected',()=>{
  for(const value of ['200',null,NaN,Infinity,1e20])assert.throws(()=>createDesign({hullTons:value}),/finite number/);
  assert.throws(()=>createDesign({autoPower:1}),/true or false/);
  assert.throws(()=>applySelection(createDesign(),{field:'schemaVersion',value:2}),/read-only/);
});
test('out-of-range drafts remain editable and are not silently clamped',()=>{
  const design=applySelection(createDesign(),{field:'hullTons',value:4});
  assert.equal(design.inputs['Main!G4'],4);assert.equal(importDesign(exportDesign(design)).inputs['Main!G4'],4);
  const result=evaluateDesign(design);assert.equal(result.status,'invalid');assert.ok(result.diagnostics.some(issue=>issue.code==='HULL_RANGE'));
  assert.ok(Object.values(result.totals).every(value=>value===null||Number.isFinite(value)));
});
test('an invalid structural input returns diagnostics instead of crashing evaluation',()=>{
  const result=evaluateDesign({name:'incomplete'});assert.equal(result.status,'invalid');assert.equal(result.diagnostics[0].code,'SCHEMA');assert.deepEqual(result.ledger,[]);
});
test('technology failures retain the selected armour and report its requirement',()=>{
  const design=createDesign({techLevel:9,armour:'crystaliron',armourPoints:3});
  assert.ok(issues(design,'TECH_LEVEL').length);assert.equal(design.inputs['Main!F8'],'Crystaliron');
  const controls=getCatalogue(design).stages.flatMap(s=>[...s.controls,...(s.families||[]).flatMap(f=>f.blocks.flatMap(b=>b.controls))]);const control=controls.find(c=>c.field==='Main!F8');assert.equal(control.options.find(o=>o.value==='Crystaliron').disabled,true);
});
test('natural planetoid armour and incompatible reinforcement are diagnosed',()=>{
  assert.ok(issues(createDesign({configuration:'planetoid',armourPoints:0}),'SOURCE_CONSTRAINT').length);
  assert.ok(issues(createDesign({configuration:'planetoid',armourPoints:2,reinforcement:'reinforced'}),'SOURCE_CONSTRAINT').length);
  assert.ok(issues(createDesign({armour:'none',armourPoints:1}),'SOURCE_CONSTRAINT').length);
});
test('manual reactor shortfalls remain visible; automatic sizing follows custom power',()=>{
  const under=createDesign({autoPower:false,powerOutput:10});assert.ok(issues(under,'POWER_SHORTFALL').length);
  const custom=createDesign({customComponents:[{label:'Referee instrument',quantity:2,tons:1,costCr:40000,power:3}]});
  const result=evaluateDesign(custom);assert.equal(result.totals.powerGenerated,66);assert.equal(result.status,'review');
  assert.ok(result.diagnostics.some(issue=>issue.code==='CUSTOM_COMPONENT'));
  near(result.totals.costCr,35910000);near(result.totals.remainingTons,128.4);
});
test('weapon slots, hardpoints and ammunition are independent checks',()=>{
  const group={mount:'single',weapon1:'beam-laser',weapon2:'pulse-laser',weapon3:'none',weapon4:'none',quantity:3};
  const overloaded=createDesign({turrets:[group]});assert.ok(issues(overloaded,'MOUNT_CAPACITY').length);assert.ok(issues(overloaded,'HARDPOINT_LIMIT').length);
  const ammo=createDesign({turrets:[{...group,weapon1:'missile-rack',weapon2:'none',quantity:1}]});assert.ok(issues(ammo,'AMMUNITION_REQUIRED').length);
});
test('commercial gunners are counted per installed turret, not per weapon',()=>{
  const e=evaluateDesign(createDesign({turrets:[{mount:'triple',weapon1:'beam-laser',weapon2:'beam-laser',weapon3:'beam-laser',weapon4:'none',quantity:2}]}));
  assert.equal(e.recommendations.gunner,2);assert.equal(e.totals.usedHardpoints,2);assert.equal(e.totals.normalPower,86);
});
test('double occupancy shares rooms while support costs remain per person',()=>{
  const e=evaluateDesign(createDesign({crew:[{role:'pilot',quantity:6,accommodation:'double'}],standardStaterooms:3}));
  assert.equal(e.totals.crewCount,6);assert.equal(e.totals.monthlySalaryCr,36000);assert.equal(e.totals.monthlyLifeSupportCr,9000);
  assert.equal(e.diagnostics.some(issue=>issue.code==='ACCOMMODATION_SHORTFALL'),false);
  assert.ok(issues(createDesign({crew:[{role:'pilot',quantity:7,accommodation:'double'}],standardStaterooms:3}),'ACCOMMODATION_SHORTFALL').length);
});
test('crew skill affects payroll, and support thresholds include officers and medics',()=>{
  const crew=[{role:'general',quantity:120,accommodation:'barracks'}];
  const e=evaluateDesign(createDesign({crew,barracks:120,crewSkill:2}));
  assert.equal(e.totals.monthlySalaryCr,180000);assert.equal(e.recommendations.medic,1);assert.equal(e.recommendations.officer,6);
});
test('manual common areas and fixed-fitting sizes require explicit review or correction',()=>{
  assert.ok(issues(createDesign({autoCommons:false,commonAreaTons:1}),'COMMONS_REDUCTION').length);
  assert.ok(issues(createDesign({fittings:[{fitting:'wet-bar',size:2,quantity:1}]}),'SOURCE_CONSTRAINT').length);
  assert.ok(issues(createDesign({fittings:[{fitting:'theatre',size:4,quantity:1}]}),'SOURCE_CONSTRAINT').length);
});
test('over-capacity is retained as negative space rather than an apparently viable zero',()=>{
  const e=evaluateDesign(createDesign({standardStaterooms:100}));assert.equal(e.status,'invalid');assert.ok(e.totals.remainingTons<0);assert.equal(e.totals.cargoTons,0);assert.ok(e.diagnostics.some(issue=>issue.code==='TONNAGE_EXCEEDED'));
});
test('LSS cargo overflow reduces available cargo without entering ship construction price',()=>{
  const e=evaluateDesign(createDesign({lssLoadMode:'manual',lssUnits:1000}));assert.equal(e.totals.lssInternalCapacity,800);assert.equal(e.totals.lssCargoTons,2);assert.equal(e.totals.cargoTons,129);assert.equal(e.totals.costCr,35530000);assert.equal(e.totals.lssStockValueCr,150000);near(e.totals.lssEnduranceDays,1000/3);
});
test('quirks apply once, return to baseline when removed and never change construction cost',()=>{
  const design=createDesign({quirks:['shared-hull-damage','trader-well-maintained','shared-damaged-sensors']});
  const first=evaluateDesign(design),second=evaluateDesign(design);assert.deepEqual(first,second);
  assert.equal(first.totals.hullPoints,72);assert.equal(first.totals.sensorDM,-5);near(first.totals.maintenanceCr,35530000/24000);assert.equal(first.totals.costCr,35530000);
  const removed=evaluateDesign(applySelection(design,{field:'quirks',value:[]}));assert.equal(removed.totals.hullPoints,80);assert.equal(removed.totals.sensorDM,-4);near(removed.totals.maintenanceCr,35530000/12000);
  assert.throws(()=>createDesign({quirks:['invented']}),/Unknown/);assert.throws(()=>createDesign({quirks:['shared-hull-damage','shared-hull-damage']}),/unique/);
});
test('purchase ownership reduces principal but does not discount maintenance',()=>{
  const e=evaluateDesign(createDesign({ownershipPercent:100,shipShares:10}));assert.equal(e.totals.financedPrincipalCr,0);assert.equal(e.totals.monthlyMortgageCr,0);near(e.totals.maintenanceCr,35530000/12000);
  const upfront=evaluateDesign(createDesign({payment:'upfront'}));assert.equal(upfront.totals.monthlyMortgageCr,0);assert.equal(upfront.totals.financedPrincipalCr,35530000);
});
