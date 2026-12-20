import test from 'node:test';
import assert from 'node:assert/strict';
import {WORKBOOK_MODEL as model} from '../engine/workbook-model.mjs';
import {WORKBOOK_CONTROLS as manifest} from '../engine/workbook-controls.mjs';
import {createWorkbook} from '../engine/formula-runtime.mjs';
import {buildWorkbookCatalogue,applyWorkbookAction,getWorkbookControl} from '../engine/workbook-catalogue.mjs';

const corrections={
  'Options!A509':'Standard Craft Docking System',
  'Main!L341':'=ROUNDUP(VLOOKUP(D341, optionsAlien2, 4,)*MAX(H341, 1),0)',
  'Main!M341':'=VLOOKUP(D341, optionsAlien2, 5,)*MAX(H341, 1)*(1+dataCostOptions)'
};
const design=inputs=>({schemaVersion:2,name:'Catalogue test',notes:'Preserve notes',quirks:[],inputs:{...inputs},lssLoadMode:'full'});
const calculate=d=>createWorkbook(model,{inputs:d.inputs,corrections});
const catalogue=d=>buildWorkbookCatalogue(d,calculate(d));
const all=c=>c.stages.flatMap(s=>[...s.controls,...s.families.flatMap(f=>f.blocks.flatMap(b=>b.controls))]);
const control=(c,field)=>all(c).find(x=>x.field===field);
const family=(c,id)=>c.stages.flatMap(s=>s.families).find(f=>f.id===id);

test('every documented source input appears exactly once in controls or finite blocks',()=>{
  const c=catalogue(design({})),descriptors=all(c);
  assert.equal(descriptors.length,927);
  assert.equal(new Set(descriptors.map(x=>x.field)).size,927);
  assert.deepEqual(new Set(descriptors.map(x=>x.field)),new Set(manifest.controls.map(x=>'Main!'+x.cell)));
  assert.equal(c.coverage.describedInputCount,927);
  assert.deepEqual(c.coverage.potentialChoiceTraceIssues,[]);
  for(const d of descriptors){assert.equal(own(d,'autoFormula'),false);assert.equal(own(d,'defaultValue'),false);}
  assert.equal(family(c,'weapons-turrets').blocks.length,6);
  assert.equal(family(c,'subcraft-carried').blocks.length,6);
  assert.equal(family(c,'weapons-turrets').blocks.some(b=>b.present),false);
});
const own=(object,key)=>Object.hasOwn(object,key);

test('hull and TL controls expose the complete approved size and technology scope',()=>{
  const c=catalogue(design({'Main!D4':5,'Main!G4':5}));
  assert.deepEqual(['type','min','max','step'].map(k=>control(c,'Main!D4')[k]),['number',5,30,1]);
  assert.deepEqual(['type','min','max','step'].map(k=>control(c,'Main!G4')[k]),['number',5,2000,1]);
  assert.equal(control(c,'Main!D4').value,5);
  assert.equal(control(c,'Main!G4').value,5);
});

test('unfiltered source choices include lower and higher TL equipment while eligibility stays live',()=>{
  const low=catalogue(design({'Main!D4':6})),high=catalogue(design({'Main!D4':30}));
  const lowPlants=control(low,'Main!E30').options,highPlants=control(high,'Main!E30').options;
  assert.equal(lowPlants.find(o=>o.value==='Fission (TL 6)').disabled,false);
  assert.equal(lowPlants.find(o=>o.value==='Antimatter (TL 20)').disabled,true);
  assert.equal(highPlants.find(o=>o.value==='Antimatter (TL 20)').disabled,false);
  assert.equal(control(low,'Main!F8').options.find(o=>o.value==='Molecular Bonded').disabled,true);
  assert.equal(control(high,'Main!F8').options.find(o=>o.value==='Molecular Bonded').disabled,false);
  assert(control(low,'Main!F347').options.some(o=>o.value==='Orca Staterooms'));
});

test('an incompatible non-neutral selection stays visible and is marked incompatible',()=>{
  const c=catalogue(design({'Main!D4':5,'Main!F8':'Molecular Bonded','Main!I8':1}));
  const d=control(c,'Main!F8');
  assert.equal(d.value,'Molecular Bonded');
  assert.equal(d.status,'incompatible');
  assert.equal(d.options.find(o=>o.value===d.value).selected,true);
  assert.equal(d.options.find(o=>o.value===d.value).disabled,true);
});

test('neutral unavailable weapon child placeholders represent absence',()=>{
  const c=catalogue(design({'Main!F144':'None','Main!F145':'None'}));
  for(const field of ['Main!F144','Main!F145']){
    const d=control(c,field);
    assert.equal(d.value,'None');
    assert.notEqual(d.status,'incompatible');
    assert.equal(d.eligibility.valid,true);
    assert.equal(d.options.find(o=>o.value==='None').disabled,false);
  }
});

test('explicit neutral migrated rows do not turn empty source slots into installed blocks',()=>{
  const inputs={};
  for(const start of [143,148,153,158,163,168]){
    inputs[`Main!D${start}`]='Standard';inputs[`Main!F${start}`]='None';inputs[`Main!I${start}`]=0;
    for(let row=start+1;row<=start+4;row++){inputs[`Main!F${row}`]='None';inputs[`Main!I${row}`]=0;}
  }
  for(let row=347;row<=368;row++){inputs[`Main!B${row}`]=0;inputs[`Main!F${row}`]='None';}
  for(let row=374;row<=392;row++)inputs[`Main!H${row}`]=0;
  const c=catalogue(design(inputs));
  assert.equal(family(c,'weapons-turrets').blocks.filter(b=>b.present).length,0);
  for(const stage of c.stages.filter(s=>['crew','accommodation'].includes(s.id)))assert.equal(stage.families.flatMap(f=>f.blocks).filter(b=>b.present).length,0);
  const invalid=catalogue(design({...inputs,'Main!I144':-1}));
  assert.equal(family(invalid,'weapons-turrets').blocks[0].present,true);
});

test('external-load selections expose every meaningful combination, including no loads',()=>{
  const c=catalogue(design({}));
  for(const [field,count] of [['Main!E18',8],['Main!E23',8],['Main!E38',4]]){
    const d=control(c,field);
    assert.equal(d.options.length,count);
    assert.equal(d.value,'Subcraft, Cargo');
    assert.equal(d.eligibility.valid,true);
    assert(d.options.some(o=>o.value==='None'));
    assert(d.options.every(o=>o.value==='None'||!o.value.includes('None')));
  }
});

test('percentage choices preserve readable labels and store fractional numeric values',()=>{
  const before=design({}),ownership=control(catalogue(before),'Main!D435');
  assert.deepEqual(ownership.options.map(o=>[o.value,o.label]),[[0,'0%'],[0.25,'25%'],[0.5,'50%'],[0.75,'75%'],[1,'100%']]);
  const selected=ownership.options.find(o=>o.label==='25%');
  const changed=design({'Main!D435':selected.value}),w=calculate(changed);
  assert.equal(w.cell('Main','H437'),-15625);
  const next=control(buildWorkbookCatalogue(changed,w),'Main!D435');
  assert.equal(next.value,0.25);assert.equal(next.eligibility.valid,true);assert.notEqual(next.status,'incompatible');
});

test('override and reset snapshot only the resolved value and restore automatic defaults',()=>{
  const before=design({'Main!E30':'Fusion (TL 8)'}),c=catalogue(before),d=control(c,'Main!H30');
  assert.equal(d.mode,'automatic');assert.equal(d.readOnly,true);assert(d.overrideAction);
  const formula=model.sheets.Main.formulas.H30;
  const changed=applyWorkbookAction(before,{id:d.overrideAction.id});
  assert.equal(changed.inputs['Main!H30'],d.value);
  assert.equal(own(before.inputs,'Main!H30'),false);
  assert.equal(model.sheets.Main.formulas.H30,formula);
  const nextControl=control(catalogue(changed),'Main!H30');
  assert.equal(nextControl.mode,'manual');assert.equal(nextControl.readOnly,false);
  const reset=applyWorkbookAction(changed,{id:nextControl.resetAction.id});
  assert.equal(own(reset.inputs,'Main!H30'),false);
  assert.equal(reset.name,before.name);assert.equal(reset.notes,before.notes);assert.equal(reset.lssLoadMode,'full');
});

test('adding a turret uses one existing free slot and does not clone source rows',()=>{
  const before=design({}),c=catalogue(before),f=family(c,'weapons-turrets');
  const choice=f.addAction.options.find(o=>o.label==='Single Turret'&&!o.disabled);assert(choice);
  const formulas=JSON.stringify(model.sheets.Main.formulas);
  const changed=applyWorkbookAction(before,{id:f.addAction.id,choice:choice.value});
  assert.equal(changed.inputs['Main!F143'],'Single Turret');
  assert.equal(Object.keys(changed.inputs).length,1);
  assert.equal(calculate(changed).cell('Main','I143'),1);
  assert.equal(family(catalogue(changed),'weapons-turrets').blocks.filter(b=>b.present).length,1);
  assert.throws(()=>applyWorkbookAction(changed,{id:f.addAction.id,choice:choice.value}),/occupied/);
  assert.equal(JSON.stringify(model.sheets.Main.formulas),formulas);
  assert.deepEqual(before.inputs,{});
});

test('computed secondary-drive labels remain in the potential domain when an adjustment is blank',()=>{
  const low=catalogue(design({'Main!D4':5})),highDesign=design({'Main!D4':30,'Main!G4':2000}),high=catalogue(highDesign);
  assert.equal(control(low,'Main!G20').options.find(o=>o.value==='Thrust 0').disabled,true);
  const d=control(high,'Main!G20');
  assert.equal(d.options.find(o=>o.value==='Thrust 0').disabled,false);
  const f=family(high,'drives-nafal'),option=f.addAction.options.find(o=>o.label==='Secondary manoeuvre drive: Thrust 0'&&!o.disabled);
  assert(option);
  const changed=applyWorkbookAction(highDesign,{id:f.addAction.id,choice:option.value});
  assert.equal(changed.inputs['Main!G20'],'Thrust 0');
});

test('live cargo fuel choices derived from an FTL selector are accepted by their add actions',()=>{
  const before=design({'Main!D4':30,'Main!G4':2000,'Main!G24':'Jump 1'}),c=catalogue(before),f=family(c,'cargo-fuel');
  const formulas=JSON.stringify(model.sheets.Fuel.formulas);
  for(const [label,field,value] of [
    ['Fuel Bladder: Fuel Bladder (J-10)','Main!E409','Fuel Bladder (J-10)'],
    ['Mountable Tanks: Mountable Tank (J-10)','Main!E411','Mountable Tank (J-10)']
  ]){
    const option=f.addAction.options.find(o=>o.label===label&&!o.disabled);assert(option,label);
    const changed=applyWorkbookAction(before,{id:f.addAction.id,choice:option.value});
    assert.equal(changed.inputs[field],value);
    assert.equal(control(catalogue(changed),field).eligibility.valid,true);
  }
  assert.equal(JSON.stringify(model.sheets.Fuel.formulas),formulas);
  assert.deepEqual(c.coverage.potentialChoiceTraceIssues,[]);
});

test('formatted fuel duration labels preserve source units in the potential choices',()=>{
  const c=catalogue(design({'Main!E30':'Fusion (TL 8)'})),fuel=control(c,'Main!G40');
  assert.equal(fuel.options.find(o=>o.value==='4 Weeks').disabled,false);
  assert.equal(fuel.options.some(o=>o.value==='4'),false);
});

test('fuel-capacity placeholders are not enabled when the installed drive needs a live lookup value',()=>{
  const inputs={'Main!D4':5,'Main!G4':5,'Main!G13':'Non-Gravity','Main!G21':'Thrust 1'};
  const fuel=control(catalogue(design(inputs)),'Main!G41');
  assert.equal(fuel.value,'1 Hour');
  assert.equal(fuel.options.find(o=>o.value==='1 Hour').disabled,false);
  assert.equal(fuel.options.find(o=>o.value==='-').disabled,true);
  const retained=control(catalogue(design({...inputs,'Main!G41':'-'})),'Main!G41');
  assert.equal(retained.value,'-');assert.equal(retained.eligibility.valid,false);assert.equal(retained.status,'incompatible');
});

test('removing a turret clears its entire five-row block and preserves other installations',()=>{
  const before=design({'Main!F143':'Triple Turret','Main!I143':2,'Main!F144':'Beam Laser','Main!I144':1,'Main!F145':'Missile Rack','Main!I145':1,'Main!F146':'Sandcaster','Main!I146':1,'Main!O144':'Accurate','Main!F148':'Single Turret'});
  const b=family(catalogue(before),'weapons-turrets').blocks[0];
  const changed=applyWorkbookAction(before,{id:b.removeAction.id});
  assert.equal(changed.inputs['Main!F143'],'None');
  for(const field of ['Main!I143','Main!F144','Main!I144','Main!F145','Main!I145','Main!F146','Main!I146','Main!O144'])assert.equal(own(changed.inputs,field),false,field);
  assert.equal(changed.inputs['Main!F148'],'Single Turret');
  assert.equal(family(catalogue(changed),'weapons-turrets').blocks[0].present,false);
});

test('custom numeric source validation remains visible without clamping an invalid draft',()=>{
  const c=catalogue(design({'Main!H396':-4})),d=control(c,'Main!H396');
  assert.equal(d.value,-4);assert.equal(d.status,'invalid');assert.equal(d.validation.valid,false);
});

test('workbook actions reject foreign fields, malformed payloads, and invented choices',()=>{
  const d=design({});
  assert.equal(getWorkbookControl('Main!G19').field,'Main!G19');
  assert.equal(getWorkbookControl('G19'),undefined);
  assert.equal(getWorkbookControl('Main!g19'),undefined);
  assert.equal(getWorkbookControl('Main!J4'),undefined);
  assert.throws(()=>applyWorkbookAction(d,{id:'wb-reset:Main!J4'}),/Unknown/);
  assert.throws(()=>applyWorkbookAction(d,{id:'wb-override:not-json'}),/Invalid/);
  const c=catalogue(d),f=family(c,'weapons-turrets'),choice=encodeURIComponent(JSON.stringify([f.blocks[0].id,'Main!F143','Invented Mount']));
  assert.throws(()=>applyWorkbookAction(d,{id:f.addAction.id,choice}),/not in this source/);
});
