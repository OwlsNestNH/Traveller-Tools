import test from 'node:test';
import assert from 'node:assert/strict';
import {createShipApi, STORE_KEY} from '../js/api.mjs';

// Synthetic contract fixture, not a second implementation of ship rules.
function descriptorEngine(overrides = {}) {
  const copy = value => structuredClone(value);
  const output = design => design.inputs['Main!H30'] ?? design.inputs['Main!D4'];
  const rules = {
    createDesign: () => ({schemaVersion:2,name:'Descriptor fixture',notes:'',inputs:{'Main!D4':12},quirks:[]}),
    importDesign(json) {
      const design = JSON.parse(json);
      if (design.schemaVersion !== 2 || typeof design.name !== 'string' || !design.inputs || Array.isArray(design.inputs)) throw new Error('Invalid fixture design');
      return design;
    },
    exportDesign: design => JSON.stringify(design),
    getExamples: () => [],
    createExample: () => { throw new Error('No fixture example'); },
    applySelection(design, {field,value}) {
      if (!['Main!D4','Main!H30'].includes(field)) throw new Error('Unknown fixture input');
      return {...copy(design),inputs:{...design.inputs,[field]:value}};
    },
    applyAction(design, {id,choice}) {
      const next = copy(design);
      if (id === 'drive:add') {
        if (choice !== 'fixture-drive') throw new Error('Unknown fixture option');
        next.inputs['Main!G19'] = choice;
        next.inputs['Main!H19'] = 1;
      } else if (id === 'drive:remove') {
        delete next.inputs['Main!G19']; delete next.inputs['Main!H19'];
      } else if (id === 'power:override') next.inputs['Main!H30'] = output(design);
      else if (id === 'power:reset') delete next.inputs['Main!H30'];
      else throw new Error('Unknown fixture action');
      return next;
    },
    getCatalogue(design) {
      const manual = Object.hasOwn(design.inputs,'Main!H30');
      return {version:'fixture',source:{title:'Synthetic renderer contract',version:'fixture'},coverage:{implemented:[],notImplemented:[]},examples:[],stages:[{
        id:'power',name:'Power',controls:[{
          field:'Main!H30',label:'Resolved output',type:'number',value:output(design),mode:manual?'manual':'automatic',readOnly:!manual,
          ...(manual ? {resetAction:{id:'power:reset'}} : {overrideAction:{id:'power:override'}})
        }]
      },{
        id:'drives',name:'Drives',families:[{
          id:'manoeuvre',name:'Manoeuvre drives',addAction:{id:'drive:add',options:[{value:'fixture-drive',label:'Fixture drive'}]},blocks:[{
            id:'drive-1',label:'Installed fixture drive',present:Object.hasOwn(design.inputs,'Main!G19'),controls:[{
              field:'Main!G19',label:'Drive type',type:'select',value:design.inputs['Main!G19'],options:[{value:'fixture-drive',label:'Fixture drive'}]
            }]
          },{id:'empty-slot',label:'Unused source slot',present:false,controls:[]}]
        }]
      }]};
    },
    evaluateDesign(design) {
      return {status:'checked',totals:{tonnage:200,usedTons:69,remainingTons:131,cargoTons:131,costCr:35530000,hullPoints:80,requiredTechLevel:12,powerGenerated:output(design),powerRequired:10,maintenanceCr:2960.833,monthlyMortgageCr:148041.667},ledger:[],diagnostics:[],summaryProjection:{
        ratings:[{label:'Effective propulsion',value:'Fixture propulsion'}],groups:[
          {id:'fuel',title:'Source fuel',rows:[{label:'Endurance',value:8,unit:'weeks'}],note:'Synthetic source note.'},
          {id:'operating',title:'Operating budget',rows:[{label:'Support',value:7000,unit:'Cr'}]}
        ]
      }};
    }
  };
  return {...rules,...overrides};
}

function harness(extra = {}) {
  const map = new Map();
  const storage = {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,String(value))};
  const locks = {request:(_name,_options,callback)=>Promise.resolve().then(callback)};
  let serial = 0;
  const options = {storage,locks,engine:descriptorEngine(),idFactory:()=>`fixture-${++serial}`,clock:()=> '2026-12-19T15:00:00.000Z',...extra};
  return {instance:createShipApi(options),storage,options};
}

test('source-cell actions commit one draft revision and one complete view', () => {
  let received;
  const rules = descriptorEngine(), action = rules.applyAction;
  rules.applyAction = (design,command) => { received = command; return action(design,command); };
  const {instance,storage} = harness({engine:rules});
  const before = instance.getView(), emitted = [];
  instance.subscribe(view=>emitted.push(view));
  const result = instance.applyAction({id:'drive:add',choice:'fixture-drive',expectedDraftRevision:before.draftRevision});
  assert.deepEqual(received,{id:'drive:add',choice:'fixture-drive'});
  assert.equal(result.draftRevision,before.draftRevision+1);
  assert.equal(result.dirty,true);
  assert.equal(result.design.inputs['Main!G19'],'fixture-drive');
  assert.equal(result.design.inputs['Main!H19'],1);
  assert.equal(emitted.length,1);
  assert.deepEqual(emitted[0],result);
  assert.equal(storage.getItem(STORE_KEY),null);
});

test('a stale action cannot overwrite a later edit or call the rules', () => {
  let calls = 0;
  const {instance} = harness({engine:descriptorEngine({applyAction(){ calls++; throw new Error('Should not execute'); }})});
  const revision = instance.getView().draftRevision;
  instance.setIdentity({name:'Later edit'});
  const before = instance.exportDesign(), current = instance.getView();
  assert.throws(()=>instance.applyAction({id:'drive:add',choice:'fixture-drive',expectedDraftRevision:revision}),{code:'draft-changed'});
  assert.equal(calls,0);
  assert.equal(instance.exportDesign(),before);
  assert.equal(instance.getView().draftRevision,current.draftRevision);
});

test('an action failure cannot leak a partially mutated draft or change save identity', async () => {
  const {instance,storage} = harness({engine:descriptorEngine({applyAction(design){ design.name='Partial mutation'; design.inputs['Main!G19']='fixture-drive'; throw new Error('Rejected action'); }})});
  await instance.saveDesign();
  const before = instance.getView(), bytes = storage.getItem(STORE_KEY); let emitted = 0;
  instance.subscribe(()=>emitted++);
  assert.throws(()=>instance.applyAction({id:'drive:add',expectedDraftRevision:before.draftRevision}),/Rejected action/);
  assert.deepEqual(instance.getView(),before);
  assert.equal(storage.getItem(STORE_KEY),bytes);
  assert.equal(emitted,0);
});

test('a failed candidate evaluation leaves the committed view and revision intact', () => {
  const rules = descriptorEngine(), evaluate = rules.evaluateDesign;
  rules.evaluateDesign = design => { if (design.inputs['Main!G19']) throw new Error('Candidate cannot evaluate'); return evaluate(design); };
  const {instance} = harness({engine:rules}), before = instance.getView();
  assert.throws(()=>instance.applyAction({id:'drive:add',choice:'fixture-drive',expectedDraftRevision:before.draftRevision}),/Candidate cannot evaluate/);
  assert.deepEqual(instance.getView(),before);
});

test('restoring an automatic value removes the override instead of freezing its cached value', () => {
  const {instance} = harness();
  const act = id => instance.applyAction({id,expectedDraftRevision:instance.getView().draftRevision});
  act('power:override'); instance.setField('Main!H30',99);
  assert.equal(instance.getView().catalogue.stages[0].controls[0].value,99);
  act('power:reset');
  assert.equal(Object.hasOwn(instance.getView().design.inputs,'Main!H30'),false);
  instance.setField('Main!D4',20);
  const control = instance.getView().catalogue.stages[0].controls[0];
  assert.equal(control.value,20);
  assert.equal(control.mode,'automatic');
  assert.equal(control.readOnly,true);
});

test('source-backed action inputs survive named save, reload, copy and detached import', async () => {
  const {instance,storage,options} = harness();
  instance.applyAction({id:'drive:add',choice:'fixture-drive',expectedDraftRevision:0});
  instance.setIdentity({name:'Saved source inputs'}); await instance.saveDesign();
  const originalId = instance.getView().currentId;
  const reloaded = createShipApi(options); reloaded.loadDesign(originalId);
  assert.deepEqual(reloaded.getView().design.inputs,instance.getView().design.inputs);
  await instance.saveDesign({asNew:true});
  assert.notEqual(instance.getView().currentId,originalId);
  const bytes = storage.getItem(STORE_KEY);
  reloaded.importDesign(instance.exportDesign(),reloaded.getView().draftRevision);
  assert.equal(reloaded.getView().currentId,null);
  assert.equal(reloaded.getView().dirty,true);
  assert.equal(storage.getItem(STORE_KEY),bytes);
});

test('descriptor and summary projections format without legacy flat input fields', () => {
  const {instance} = harness();
  instance.applyAction({id:'drive:add',choice:'fixture-drive',expectedDraftRevision:0});
  const text = instance.getStatblock();
  assert.match(text,/Effective propulsion: Fixture propulsion/);
  assert.match(text,/SOURCE FUEL\nEndurance: 8 weeks/);
  assert.match(text,/Support: 7,000 Cr/);
  assert.match(text,/Resolved output: 12 \(automatic\)/);
  assert.match(text,/Installed fixture drive\n  Drive type: Fixture drive/);
  assert.doesNotMatch(text,/Unused source slot|Thrust: Unresolved|undefined|NaN/);
  assert.match(text,/Based on Technetium’s MGT2 High Guard Worksheet v1\.30\.05\./);
});

test('saving locks source actions as well as ordinary edits', async () => {
  let release;
  const {instance} = harness({locks:{request:async(_name,_options,callback)=>{await new Promise(resolve=>release=resolve);return callback();}}});
  const pending = instance.saveDesign(), before = instance.exportDesign();
  assert.throws(()=>instance.applyAction({id:'drive:add',choice:'fixture-drive',expectedDraftRevision:0}),{code:'save-pending'});
  assert.equal(instance.exportDesign(),before);
  release(); await pending;
  assert.equal(instance.getView().dirty,false);
});
