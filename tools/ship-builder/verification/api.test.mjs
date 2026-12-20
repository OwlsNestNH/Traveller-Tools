import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createShipApi,formatStatblock,STORE_KEY} from '../js/api.mjs';

function memory(initial={}) {
  const map = new Map(Object.entries(initial));
  return {map,getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,String(value))};
}
function serialLocks() {
  let tail = Promise.resolve();
  return {request:(_name,_options,callback)=>{const next=tail.then(callback);tail=next.catch(()=>{});return next;}};
}
let serial=0;
function api(storage=memory(),extra={}) { return createShipApi({storage,locks:serialLocks(),idFactory:()=>`ship-${++serial}`,clock:()=> '2026-12-19T15:00:00.000Z',...extra}); }

test('ships use an isolated explicit-save store and survive reload',async()=>{
  const storage=memory({'traveller.robot-builder.designs.v1':'untouched'}), instance=api(storage);
  instance.setIdentity({name:'Test merchant'});
  assert.equal(storage.getItem(STORE_KEY),null);
  await instance.saveDesign();
  const reloaded=api(storage); reloaded.loadDesign(reloaded.listSaved()[0].id);
  assert.equal(reloaded.getView().design.name,'Test merchant');
  assert.equal(storage.getItem('traveller.robot-builder.designs.v1'),'untouched');
  assert.equal(instance.getView().dirty,false);
});
test('save a copy preserves the original; loading never writes',async()=>{
  const storage=memory(), instance=api(storage);
  instance.setIdentity({name:'Original'}); await instance.saveDesign();
  const original=instance.listSaved()[0].id;
  instance.setIdentity({name:'Copy'}); await instance.saveDesign({asNew:true});
  const bytes=storage.getItem(STORE_KEY);
  instance.loadDesign(original);
  assert.equal(instance.getView().design.name,'Original');
  assert.equal(storage.getItem(STORE_KEY),bytes);
  instance.setIdentity({name:'Original revised'}); await instance.saveDesign();
  assert.deepEqual(instance.listSaved().map(x=>x.name),['Original revised','Copy']);
});
test('imports are detached drafts and never overwrite an existing ship',async()=>{
  const storage=memory(), instance=api(storage); await instance.saveDesign();
  const bytes=storage.getItem(STORE_KEY), value=JSON.parse(instance.exportDesign());value.name='Imported';
  instance.importDesign(JSON.stringify(value));
  assert.equal(instance.getView().currentId,null);
  assert.equal(instance.getView().dirty,true);
  assert.equal(storage.getItem(STORE_KEY),bytes);
  await instance.saveDesign();assert.equal(instance.listSaved().length,2);
});
test('malformed, forged and future imports preserve the current draft',async()=>{
  const storage=memory(), instance=api(storage); await instance.saveDesign();
  const draft=instance.exportDesign(), bytes=storage.getItem(STORE_KEY), forged={...JSON.parse(draft),totals:{costCr:0}};
  for(const text of ['{','[]','{"schemaVersion":999}',JSON.stringify(forged),'{"__proto__":{"polluted":true}}']) assert.throws(()=>instance.importDesign(text));
  assert.equal(instance.exportDesign(),draft);assert.equal(storage.getItem(STORE_KEY),bytes);assert.equal({}.polluted,undefined);
});
test('delayed imports cannot replace a more recent edit',()=>{
  const instance=api(), json=instance.exportDesign(), old=instance.getView().draftRevision;
  instance.setIdentity({name:'Newer edit'});
  assert.throws(()=>instance.importDesign(json,old),{code:'draft-changed'});
  assert.equal(instance.getView().design.name,'Newer edit');
  instance.importDesign(json,instance.getView().draftRevision);
  assert.equal(instance.exportDesign(),json);
});
test('correctable invalid construction drafts can be saved and recover intact',async()=>{
  const instance=api();instance.setField('hullTons',100);instance.setField('standardStaterooms',100);
  assert.equal(instance.getView().evaluation.status,'invalid');
  const before=instance.exportDesign();await instance.saveDesign();
  instance.newDesign();instance.loadDesign(instance.listSaved()[0].id);
  assert.equal(instance.exportDesign(),before);assert.equal(instance.getView().evaluation.status,'invalid');
});
test('stale tabs must refresh instead of overwriting another tab',async()=>{
  const storage=memory(), locks=serialLocks(), a=api(storage,{locks}), b=api(storage,{locks});
  a.setIdentity({name:'A'});await a.saveDesign();
  b.setIdentity({name:'B'});await assert.rejects(b.saveDesign(),{code:'stale-store'});
  assert.equal(b.getView().design.name,'B');
  b.refreshSaved();await b.saveDesign();assert.deepEqual(b.listSaved().map(x=>x.name),['A','B']);
});
test('simultaneous saves are serialized and only one stale snapshot can write',async()=>{
  const storage=memory(), locks=serialLocks(), a=api(storage,{locks}), b=api(storage,{locks});
  const results=await Promise.allSettled([a.saveDesign(),b.saveDesign()]);
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
  assert.equal(JSON.parse(storage.getItem(STORE_KEY)).designs.length,1);
});
test('quota failure preserves old bytes and permits an explicit retry',async()=>{
  const storage=memory(), instance=api(storage), set=storage.setItem;
  instance.setIdentity({name:'Keep this'});storage.setItem=()=>{throw new Error('quota');};
  await assert.rejects(instance.saveDesign(),{code:'save-failed'});
  assert.equal(storage.getItem(STORE_KEY),null);assert.equal(instance.getView().dirty,true);
  storage.setItem=set;await instance.saveDesign();assert.equal(instance.listSaved().length,1);
});
test('write-then-throw is reconciled without duplicating the saved ship',async()=>{
  const storage=memory(), set=storage.setItem;storage.setItem=(key,value)=>{set(key,value);throw new Error('after write');};
  const instance=api(storage);await instance.saveDesign();assert.equal(instance.listSaved().length,1);assert.equal(instance.getView().dirty,false);
});
test('an unconfirmed write blocks retries and retains the draft',async()=>{
  const storage=memory(), get=storage.getItem, set=storage.setItem;let written=false;
  storage.getItem=key=>{if(written)throw new Error('read unavailable');return get(key);};
  storage.setItem=(key,value)=>{set(key,value);written=true;throw new Error('uncertain');};
  const instance=api(storage);instance.setIdentity({name:'Keep uncertain draft'});
  await assert.rejects(instance.saveDesign(),{code:'save-uncertain'});
  await assert.rejects(instance.saveDesign(),{code:'save-uncertain'});
  assert.equal(instance.getView().design.name,'Keep uncertain draft');assert.equal(JSON.parse(storage.map.get(STORE_KEY)).designs.length,1);
});
test('corrupt and future stores block writes without resetting saved bytes',async()=>{
  for(const text of ['{','[]','{"schemaVersion":2,"revision":0,"designs":[]}']) {
    const storage=memory({[STORE_KEY]:text}), instance=api(storage);
    assert.equal(instance.getView().storageStatus.canSave,false);await assert.rejects(instance.saveDesign());
    assert.equal(storage.getItem(STORE_KEY),text);assert.ok(instance.exportDesign());
  }
});
test('unavailable storage or safe locking still permits editing and export',async()=>{
  for(const options of [{storage:null},{locks:null}]) {
    const instance=api(memory(),options);instance.setIdentity({name:'Exportable'});
    assert.equal(instance.getView().storageStatus.canSave,false);await assert.rejects(instance.saveDesign());assert.ok(instance.exportDesign().includes('Exportable'));
  }
});
test('pending saves prevent duplicate clicks and intervening edits',async()=>{
  let release;const locks={request:async(_name,_options,fn)=>{await new Promise(resolve=>release=resolve);return fn();}};
  const instance=api(memory(),{locks}), pending=instance.saveDesign();
  assert.equal(instance.getView().busy,true);assert.throws(()=>instance.setIdentity({name:'Too late'}),{code:'save-pending'});
  await assert.rejects(instance.saveDesign(),{code:'save-pending'});release();await pending;
  assert.equal(instance.listSaved().length,1);
});
test('failed refresh and invalid commands do not mutate a working draft',()=>{
  const storage=memory(), instance=api(storage);instance.setIdentity({name:'Keep my draft'});const before=instance.exportDesign();
  assert.throws(()=>instance.setIdentity({schemaVersion:42}));assert.throws(()=>instance.setField('schemaVersion',42));assert.throws(()=>instance.loadExample('missing'));assert.throws(()=>instance.loadDesign('missing'));
  storage.setItem(STORE_KEY,'broken');assert.throws(()=>instance.refreshSaved());assert.equal(instance.exportDesign(),before);
});
test('view snapshots and listeners cannot mutate the authoritative state',()=>{
  const instance=api(), original=instance.exportDesign(), view=instance.getView();view.design.name='Changed';view.catalogue.stages.length=0;
  assert.equal(instance.exportDesign(),original);assert.ok(instance.getView().catalogue.stages.length);
  let calls=0;const unsubscribe=instance.subscribe(value=>{calls++;value.design.name='Listener mutation';});
  instance.setIdentity({name:'Visible'});assert.equal(calls,1);assert.equal(instance.getView().design.name,'Visible');unsubscribe();instance.setIdentity({name:'Next'});assert.equal(calls,1);
});
test('print projection retains totals, selected inputs, notes and source boundaries',()=>{
  const instance=api();instance.setIdentity({name:'Print test',notes:'Synthetic test notes.'});
  const text=instance.getStatblock();
  assert.match(text,/Print test/);assert.match(text,/Synthetic test notes/);assert.match(text,/2026-11-28/);assert.match(text,/CONSTRUCTION SCOPE/);assert.match(text,/SOURCE QUALIFICATIONS/);assert.match(text,/independent book audit/);assert.match(text,/CONSTRUCTION/);assert.match(text,/SELECTED INPUTS/);
  assert.match(text,/Primary manoeuvre drive: Thrust 1/);assert.match(text,/Pilot accommodation: Staterooms/);
  assert.ok(!/NaN|Infinity|undefined/.test(text));
});
test('GUI maintains the application API boundary',()=>{
  const code=readFileSync(new URL('../js/app.mjs',import.meta.url),'utf8');
  assert.match(code,/from\s+['"]\.\/api\.mjs['"]/);
  assert.doesNotMatch(code,/from\s+['"][^'"]*engine\//);
});
test('final text shows effective quirk modifiers and carried LSS without negative zero',()=>{
  const instance=api();instance.setField('lssLoadMode','manual');instance.setField('lssUnits',1050);
  instance.setField('quirks',['shared-damaged-sensors','shared-damaged-thrusters','trader-well-maintained']);
  const text=instance.getStatblock();
  assert.match(text,/Sensor DM: -5(?:\n|$)/);assert.equal(instance.getView().evaluation.totals.baseSensorDM,-4);assert.match(text,/Pilot -1/);
  assert.match(text,/Carried: 1,050 LSS/);assert.match(text,/Cargo stores: 250 LSS \(2\.5 dTons\)/);
  assert.match(text,/Well maintained/);assert.doesNotMatch(text,/ -0(?:\D|$)/);
});
test('Use LSS maps the existing Core/LSS modes and persists without changing physical stores',async()=>{
  const storage=memory(),instance=api(storage);
  instance.setField('lssUnitPriceCr',150);
  const control=()=>instance.getView().catalogue.stages.find(stage=>stage.id==='life-support').controls.find(item=>item.field==='consumablesMode');
  const original=instance.getView().evaluation.totals;
  assert.deepEqual([instance.getView().design.accountingDays,instance.getView().design.ratePeriodDays],[28,28]);
  assert.deepEqual([control().type,control().label,control().value,control().checkedValue,control().uncheckedValue],['checkbox','Use LSS','core','lss','core']);
  assert.match(control().help,/Core mode selected/);
  assert.equal(original.monthlyLifeSupportCr,7000);
  instance.setField('consumablesMode',control().checkedValue);
  assert.match(control().help,/LSS mode selected/);
  assert.equal(instance.getView().evaluation.totals.monthlyLifeSupportCr,16600);
  for(const key of ['lssCarried','lssInternalCapacity','lssCargoTons','lssDailyUse','lssEnduranceDays','lssStockValueCr']) assert.equal(instance.getView().evaluation.totals[key],original[key],key);
  assert.match(instance.getStatblock(),/Use LSS: Yes — LSS consumption × unit price/);
  await instance.saveDesign();
  const id=instance.listSaved()[0].id,reloaded=api(storage);reloaded.loadDesign(id);
  assert.equal(reloaded.getView().design.consumablesMode,'lss');
  assert.equal(reloaded.getView().evaluation.totals.monthlyLifeSupportCr,16600);
  assert.equal(JSON.parse(reloaded.exportDesign()).consumablesMode,'lss');
  reloaded.setField('consumablesMode',control().uncheckedValue);await reloaded.saveDesign();
  instance.refreshSaved();instance.loadDesign(id);
  assert.equal(instance.getView().design.consumablesMode,'core');
  assert.equal(instance.getView().evaluation.totals.monthlyLifeSupportCr,7000);
  assert.equal(instance.getView().evaluation.totals.lssEnduranceDays,original.lssEnduranceDays);
  assert.match(instance.getStatblock(),/Use LSS: No — Core person charges/);
});
test('explicit 30-day saved budgets and JSON retain their historical period and amount',async()=>{
  const storage=memory(),instance=api(storage);
  instance.setField('accountingDays',30);instance.setField('ratePeriodDays',30);
  instance.setField('consumablesMode','lss');instance.setField('lssUnitPriceCr',150);
  const before=instance.exportDesign();assert.equal(instance.getView().evaluation.totals.monthlyLifeSupportCr,17500);
  await instance.saveDesign();const id=instance.listSaved()[0].id;
  const reloaded=api(storage);assert.equal(reloaded.getView().design.accountingDays,28);
  reloaded.loadDesign(id);assert.equal(reloaded.exportDesign(),before);
  assert.deepEqual([reloaded.getView().design.accountingDays,reloaded.getView().design.ratePeriodDays],[30,30]);
  assert.equal(reloaded.getView().evaluation.totals.monthlyLifeSupportCr,17500);
  reloaded.newDesign();reloaded.importDesign(before);
  assert.equal(reloaded.exportDesign(),before);assert.equal(reloaded.getView().evaluation.totals.monthlyLifeSupportCr,17500);
  assert.match(reloaded.getStatblock(),/BUDGET · 30 DAYS/);assert.match(reloaded.getStatblock(),/30-day rate-period maintenance/);
});
test('life-support text distinguishes biosphere net draw from an empty complement',()=>{
  const {design,catalogue,evaluation}=api().getView();
  evaluation.totals.lssDailyUse=0;evaluation.totals.lssEnduranceDays=null;
  Object.assign(evaluation.lifeSupport,{grossDailyUse:2,biosphereDailyOffset:2,dailyUse:0,enduranceDays:null,awakePeople:2,frozenPeople:0});
  let text=formatStatblock(design,catalogue,evaluation);
  assert.match(text,/Gross demand: 2 LSS\/day \| Biosphere offset: 2 LSS\/day/);
  assert.match(text,/Daily consumption \(net\): 0 LSS \| Endurance: No draw on stores/);
  assert.doesNotMatch(text,/Endurance: No occupants/);
  Object.assign(evaluation.lifeSupport,{grossDailyUse:0,biosphereDailyOffset:0,awakePeople:0});
  text=formatStatblock(design,catalogue,evaluation);
  assert.match(text,/Daily consumption: 0 LSS \| Endurance: No occupants counted/);
  assert.doesNotMatch(text,/Gross demand:|Biosphere offset:/);
});
test('selected-period payroll and support are not labelled monthly when prorated',()=>{
  const instance=api();instance.setField('accountingDays',14);instance.setField('ratePeriodDays',28);instance.setField('lssUnitPriceCr',100);
  const text=instance.getStatblock();
  assert.match(text,/BUDGET · 14 DAYS/);assert.match(text,/Payroll for 14 days: Cr7,500/);assert.match(text,/Support for 14 days: Cr3,500/);
  assert.match(text,/Monthly maintenance/);assert.doesNotMatch(text,/Monthly payroll|Monthly support/);
  assert.match(text,/Stock value at Cr100\/LSS/);
});
test('source-backed extra control programs and additional duties survive text projection and export',()=>{
  const instance=api();
  instance.setField('additionalFTLSoftware',[{program:'Jump Control/1',computer:'primary'}]);
  instance.setField('additionalDuties',[{crewRow:348,role:'medic'}]);
  const text=instance.getStatblock(),exported=JSON.parse(instance.exportDesign());
  assert.match(text,/Additional FTL control programs: Control software: Jump Control\/1; Runs on: Primary computer/);
  assert.match(text,/Jump Control\/1 — primary computer; 5 processing/);
  assert.match(text,/Additional duties: Crew position: Pilot; Additional duty: Medic/);
  assert.deepEqual(exported.additionalFTLSoftware,[{program:'Jump Control/1',computer:'primary'}]);
  assert.deepEqual(exported.additionalDuties,[{crewRow:348,role:'medic'}]);
});
