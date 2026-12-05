import test from 'node:test';
import assert from 'node:assert/strict';
import {createRobotApi} from '../js/api.mjs';
import {projectWorksheet} from '../js/worksheet-model.mjs';
import {sheetFixtures} from './reference-sheet-fixtures.mjs';

const project = api => {const view=api.getView();return {view,model:projectWorksheet(view)};};
function reconciles({view,model}) {
  assert.equal(model.calculated,true);
  assert.deepEqual(model.rows.flatMap(row=>row.entries).sort((a,b)=>a.id.localeCompare(b.id)),[...view.evaluation.ledger].sort((a,b)=>a.id.localeCompare(b.id)));
  assert.equal(model.rows.reduce((n,row)=>n+row.cost,0),view.evaluation.totals.constructionCost);
  assert.equal(model.rows.reduce((n,row)=>n+row.slots,0),view.evaluation.totals.slots.used);
  assert.equal(model.rows.reduce((n,row)=>n+row.bandwidth,0),view.evaluation.totals.bandwidth.used);
}
test('worksheet preserves full ledger accounting for baseline and populated source examples',()=>{
  const api=createRobotApi();reconciles(project(api));
  for(const id of ['startek','steward-droid']){api.loadExample(id);reconciles(project(api));}
  const {model}=project(api);assert.equal(model.totals.cost,35000);assert.equal(model.totals.constructionCost,39800);
});
test('worksheet keeps released arm capacity and zero-bandwidth overflow',()=>{
  const api=createRobotApi();
  api.select({stage:'physical',field:'manipulators',value:[]});
  api.select({stage:'skills',field:'packages',value:['admin-0','advocate-0','broker-0']});
  const result=project(api);reconciles(result);
  assert.equal(result.model.rows.find(row=>row.id==='manipulators').slots,-4);
  assert.equal(result.model.rows.find(row=>row.id==='skills').bandwidth,1);
});
test('worksheet does not turn invalid or special construction into ordinary calculated rows',()=>{
  const api=createRobotApi();api.select({stage:'physical',field:'armourAdded',value:60});
  let result=project(api);assert.equal(result.model.calculated,false);assert.equal(result.model.provisional,true);assert.equal(result.view.evaluation.totals,null);
  assert.deepEqual(result.model.totals,result.view.evaluation.previewTotals);
  assert.ok(result.model.rows.every(row=>row.cost===null&&row.slots===null&&row.bandwidth===null));
  const fixtures=sheetFixtures();
  for(const key of ['provisional','invalid','blocked','wholeComponent','brainComponent']){
    api.importDesign(JSON.stringify(fixtures[key]));result=project(api);
    assert.equal(result.model.ordinary,false,key);assert.equal(result.model.calculated,false,key);
  }
});
test('worksheet keeps custom-price fixtures and unclassified equipment entries in the accounting',()=>{
  const api=createRobotApi();api.importDesign(JSON.stringify(sheetFixtures().populated));reconciles(project(api));
  const {view}=project(api);
  const extra={id:'future-equipment-entry',label:'Future source option',cost:123,slots:2,source:{pages:'99'}};
  view.evaluation.ledger.push(extra);view.evaluation.totals.constructionCost+=123;view.evaluation.totals.slots.used+=2;
  const model=projectWorksheet(view);reconciles({view,model});assert.ok(model.rows.find(row=>row.id==='equipment').entries.includes(extra));
});
