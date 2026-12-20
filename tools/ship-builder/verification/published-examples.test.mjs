import test from 'node:test';
import assert from 'node:assert/strict';
import {createExample,getExamples,evaluateDesign,applySelection,exportDesign,importDesign} from '../engine/index.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);

test('Harrier retains published capabilities and explicit current-rules reconciliation',()=>{
  const d=createExample('harrier-hg2022'),e=evaluateDesign(d);
  assert.equal(d.autoPower,false);assert.equal(d.allowAdditionalAdvantages,true);
  assert.equal(e.status,'review');assert.equal(e.diagnostics.some(x=>x.severity==='error'),false);
  assert.equal(e.totals.tonnage,200);assert.equal(e.totals.hullPoints,88);
  assert.equal(d.inputs['Main!G19'],'Thrust 6');assert.equal(d.inputs['Main!G24'],'Jump 2');
  // Independent current-edition component sums; no hidden balancing component.
  const componentMCr=[18,200,3.84,36,33.75,26,1.25,5,5.3,28,12,0.95,0.25,0.5,0.1,20,4,0.4,1,4,0.2,0.8];
  near(e.totals.costCr,componentMCr.reduce((s,n)=>s+n,0)*1e6*0.9);
  const tons=[7.68,8.4,13.5,13,40,2,10,5,15,5,1,1,1,2,2,32,4,8];
  near(e.totals.cargoTons,200-tons.reduce((s,n)=>s+n,0));
  assert.equal(e.totals.powerGenerated,260);assert.equal(e.totals.normalPower,287);
  assert.equal(e.diagnostics.find(x=>x.code==='POWER_SHORTFALL').severity,'warning');
  assert.equal(e.diagnostics.find(x=>x.code==='ADDITIONAL_ADVANTAGES').pointsUsed,4);
  assert.equal(e.totals.crewCount,11);assert.equal(e.totals.monthlySalaryCr,37000);assert.equal(e.totals.monthlyLifeSupportCr,19000);
  assert.equal(e.totals.lssCarried,800);assert.equal(e.totals.lssDailyUse,11);near(e.totals.lssEnduranceDays,800/11);
  assert.equal(d.customComponents.length,0);assert.deepEqual(importDesign(exportDesign(d)),d);
});

test('Harrier extra advantages are editable and remain present when the waiver is removed',()=>{
  const d=createExample('harrier-hg2022'),off=applySelection(d,{field:'allowAdditionalAdvantages',value:false});
  assert.equal(off.inputs['Main!Q24'],'Stealth Jump');assert.equal(evaluateDesign(off).status,'invalid');
  const on=applySelection(off,{field:'allowAdditionalAdvantages',value:true});assert.deepEqual(evaluateDesign(on),evaluateDesign(d));
  const original=createExample('harrier-hg2022');d.inputs['Main!G19']='None';assert.equal(original.inputs['Main!G19'],'Thrust 6');
});

test('approved Ruguelka keeps all principal systems and uses 63 tons of mothership cargo',()=>{
  const d=createExample('ruguelka-corsair-hg2022'),e=evaluateDesign(d);
  assert.equal(e.status,'review');assert.equal(e.diagnostics.some(x=>x.severity==='error'),false);
  assert.equal(e.totals.tonnage,400);assert.equal(e.totals.hullPoints,160);assert.equal(e.totals.cargoTons,63);assert.equal(e.totals.freightTons,67);
  assert.equal(d.inputs['Main!G19'],'Thrust 5');assert.equal(d.inputs['Main!G24'],'Jump 2');assert.equal(d.inputs['Main!I8'],6);
  assert.equal(d.inputs['Main!I143'],2);assert.equal(d.inputs['Main!I144'],3);assert.equal(d.inputs['Main!I148'],2);assert.equal(d.inputs['Main!I149'],3);
  assert.equal(d.inputs['Main!D228'],'Modular Cutter');assert.equal(d.inputs['Main!H376'],10);assert.equal(d.inputs['Main!H387'],6);
  // Original row sum, current computer repricing and current cutter component basis.
  near(e.totals.costCr,(195.437-1.840+1.643)*1e6);
  assert.equal(e.totals.fuelTons,84);assert.equal(e.totals.powerGenerated,390);assert.equal(e.totals.normalPower,313);
  assert.equal(e.totals.crewCount,19);assert.equal(e.totals.monthlySalaryCr,47000);assert.equal(e.totals.monthlyLifeSupportCr,29000);
  assert.equal(e.totals.lssCarried,1600);assert.equal(e.totals.lssDailyUse,19);near(e.totals.lssEnduranceDays,1600/19);
  assert.equal(d.allowAdditionalAdvantages,false);assert.equal(d.quirks.length,0);assert.equal(d.customComponents.length,0);
  assert.deepEqual(importDesign(exportDesign(d)),d);
});

test('named examples carry explicit source and assumption notes without private references',()=>{
  const entries=getExamples();assert.ok(entries.some(x=>x.id==='harrier-hg2022'));assert.ok(entries.some(x=>x.id==='ruguelka-corsair-hg2022'));
  for(const id of ['harrier-hg2022','ruguelka-corsair-hg2022']){
    const d=createExample(id);assert.match(d.notes,/berthing/i);assert.match(d.notes,/LSS/);
    assert.deepEqual([d.accountingDays,d.ratePeriodDays],[28,28]);
    assert.doesNotMatch(exportDesign(d),/drive\.google|docs\.google|\/workspace\/|file_id/);
  }
});

test('Core Launch preserves published construction and starts as an independent design', () => {
  const launch = createExample('launch-core2022');
  const { totals } = evaluateDesign(launch);
  assert.deepEqual([totals.tonnage,totals.cargoTons,totals.powerGenerated,totals.powerRequired,totals.fuelTons,totals.costCr,totals.crewCount], [20,14.8,10,6,1,2367000,1]);
  launch.inputs['Main!G4'] = 30;
  assert.equal(createExample('launch-core2022').inputs['Main!G4'], 20);
});


test('stock catalogue tranche loads independent current-rules reconstructions',()=>{
  const cases=[
    ['sulieman-hg2022',100,2,2,60,23,11,3,41.045],
    ['seeker-hg2022',100,2,2,60,21,30,3,38.115],
    ['seeker-core2022',100,2,2,60,21,25,3,37.595],
    ['serpent-hg2022',100,2,2,60,22,7.16,3,46.965],
    ['marava-hg2022',200,1,2,90,41,57,5,60.148],
    ['hero-hg2022',200,1,2,75,41,65,4,58.045],
    ['far-trader-core2022',200,1,2,90,41,62,5,59.245],
    ['beowulf-hg2022',200,1,1,75,21,81,4,51.38],
    ['free-trader-core2022',200,1,1,75,21,80,5,51.48],
    ['subsidised-merchant-hg2022',400,1,1,135,41,201,5,87.31]
  ];
  const entries=getExamples();
  for(const [id,tons,thrust,jump,power,fuel,cargo,crew,rawMCr] of cases){
    const entry=entries.find(x=>x.id===id);
    assert.ok(entry,id);
    assert.equal(entry.tons,tons,id);
    assert.ok(entry.book && entry.page,id);
    const d=createExample(id),e=evaluateDesign(d);
    assert.equal(d.inputs['Main!G19'],'Thrust '+thrust,id);
    assert.equal(d.inputs['Main!G24'],'Jump '+jump,id);
    assert.equal(d.autoPower,false,id);
    assert.equal(e.totals.tonnage,tons,id);
    assert.equal(e.totals.powerGenerated,power,id);
    assert.equal(e.totals.fuelTons,fuel,id);
    near(e.totals.cargoTons,cargo);
    assert.equal(e.totals.crewCount,crew,id);
    near(e.totals.constructionCostCr,rawMCr*1e6);
    near(e.totals.costCr,rawMCr*1e6*0.9);
    assert.deepEqual(e.diagnostics.filter(x=>x.severity==='error'),[],id);
    assert.equal(d.customComponents.length,0,id);
    assert.deepEqual(importDesign(exportDesign(d)),d,id);
    d.inputs['Main!G4']=tons+1;
    assert.equal(createExample(id).inputs['Main!G4'],tons,id);
  }
  assert.match(createExample('sulieman-hg2022').notes,/Core Rulebook Update 2022 p\. 190/);
  assert.match(createExample('subsidised-merchant-hg2022').notes,/Core Rulebook Update 2022 p\. 210/);
});


test('remaining approved stock designs reconcile source components and export independently',()=>{
  // Independently summed book components, with the current-rule differences
  // documented in each preset. These are not cached engine output snapshots.
  // Fields: id, hull, M, J, reactor Power, fuel, cargo, raw construction MCr.
  const cases=[
    ['express-boat-hg2022',100,0,4,20,41,2.75,37.895],
    ['safari-hg2022',200,1,2,105,41,13.2,68.030],
    ['sdb-200-hg2022',200,9,0,240,6,14.6,147.130],
    ['sdb-200-core2022',200,9,0,240,6,22.6,141.880],
    ['jump-shuttle-hg2022',200,3,3,105,115,2,74.390],
    ['yacht-hg2022',200,1,1,90,22,16,69.479],
    ['yacht-core2022',200,1,1,90,22,21,67.315],
    ['gazelle-hg2022',400,5,5,570,130,18.78,216.472],
    ['gazelle-core2022',400,6,5,540,128,33.68,275.390],
    ['fleet-courier-hg2022',400,5,5,380,230,5,274.250],
    ['laboratory-hg2022',360,2,2,180,82,22,127.395],
    ['laboratory-core2022',400,2,2,180,82,3,152.495],
    ['patrol-corvette-hg2022',400,4,3,300,122,43,198.260],
    ['patrol-corvette-core2022',400,4,3,405,125,33,205.260],
    ['donosev-hg2022',400,3,3,210,124,21,181.555],
    ['donosev-core2022',400,2,3,210,124,25,183.555],
    ['dragon-hg2022',400,7,0,450,12,20,307.850],
    ['nishemani-hg2022',400,3,2,230,82,45.5,180.860]
  ];
  for(const [id,tons,m,j,power,fuel,cargo,rawMCr] of cases){
    const entry=getExamples().find(x=>x.id===id);
    assert.ok(entry,id); assert.equal(entry.tons,tons,id);
    const d=createExample(id), e=evaluateDesign(d);
    assert.equal(d.inputs['Main!G19'],m?'Thrust '+m:'None',id);
    assert.equal(d.inputs['Main!G24'],j?'Jump '+j:'None',id);
    assert.equal(d.autoPower,false,id); assert.equal(e.totals.tonnage,tons,id);
    assert.equal(e.totals.powerGenerated,power,id);
    assert.equal(e.totals.fuelTons,fuel,id);
    near(e.totals.constructionCostCr,rawMCr*1e6);
    near(e.totals.cargoTons,cargo);
    near(e.totals.costCr,rawMCr*1e6*(id==='nishemani-hg2022'?1:0.9));
    // Both source Patrol Corvettes carry a TL15 vehicle on a TL12 ship.
    // Retain that explicit conflict; no other error is accepted as stock data.
    const errors=e.diagnostics.filter(x=>x.severity==='error').map(x=>[x.code,x.field]).sort();
    assert.deepEqual(errors,id.startsWith('patrol-corvette-')?
      [['SOURCE_CONSTRAINT','Main!D233'],['TECH_LEVEL','Main!D4']]:[],id);
    assert.equal(d.customComponents.length,0,id);
    assert.deepEqual(importDesign(exportDesign(d)),d,id);
    assert.doesNotMatch(exportDesign(d),/drive\.google|docs\.google|\/workspace\/|file_id/);
    d.inputs['Main!G4']=tons+1;
    assert.equal(createExample(id).inputs['Main!G4'],tons,id);
  }
  assert.match(createExample('safari-hg2022').notes,/Core Rulebook Update 2022 p\. 198/);
  assert.equal(createExample('sdb-200-hg2022').inputs['Main!H194'],240);
  assert.equal(createExample('sdb-200-core2022').inputs['Main!H194'],144);
  assert.equal(createExample('laboratory-hg2022').inputs['Main!D229'],'Docking Clamp, Type II');
  assert.equal(createExample('laboratory-core2022').inputs['Main!D229'],'Docking Space');
  assert.equal(createExample('donosev-hg2022').inputs['Main!G5'],'Dispersed Structure');
  assert.equal(createExample('donosev-core2022').inputs['Main!G5'],'Standard');
});
