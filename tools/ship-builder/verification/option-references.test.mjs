import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createShipApi} from '../js/api.mjs';
import {getControlReference,getOptionReference} from '../js/option-references.mjs';
import {buildReferenceIndex,renderReferenceModule} from '../scripts/generate-option-references.mjs';
import {WORKBOOK_MODEL} from '../engine/workbook-model.mjs';
import {WORKBOOK_CONTROLS} from '../engine/workbook-controls.mjs';

const view=createShipApi({storage:null}).getView();
const controls=view.catalogue.stages.flatMap(stage=>[...(stage.controls||[]),...(stage.families||[]).flatMap(family=>(family.blocks||[]).flatMap(block=>block.controls||[]))]);
const control=field=>controls.find(item=>item.field===field);

test('book/page references use each selector’s own identity domain',()=>{
  const armour=getOptionReference(control('Main!F8'),'Crystaliron');
  assert.deepEqual(armour.references.map(({book,page,worksheet})=>({book,page,worksheet})),[{book:'High Guard 2022',page:'13',worksheet:'Hull!N39'}]);
  // Both options are named Standard; a global name search would conflate them.
  assert.equal(getOptionReference(control('Main!E19'),'Standard').references[0].page,'16');
  assert.equal(getOptionReference(control('Main!E24'),'Standard').references[0].page,'15');
  assert.equal(getOptionReference(control('Main!E30'),'Fusion (TL 8)').references[0].worksheet,'Power!L6');
  assert.equal(getOptionReference(control('Main!D261'),'Base Module').references[0].book,'The Great Rift');
});

test('missing, dynamic, retained and changed-domain values do not acquire guessed references',()=>{
  assert.deepEqual(getOptionReference(control('Main!F8'),'None').references,[]);
  assert.deepEqual(getOptionReference(control('Main!G19'),'Thrust 1').references,[]);
  assert.deepEqual(getOptionReference(control('Main!F8'),'Crystal Iron').references,[]);
  const houseRule=getOptionReference(control('Main!E40'),'Semi-Reduced');
  assert.deepEqual(houseRule.references,[]);
  assert.match(houseRule.note,/house rule/);
  const changed={...control('Main!F8'),eligibility:{source:'=Different!A1:A10'}};
  assert.deepEqual(getOptionReference(changed,'Crystaliron').references,[]);
  assert.match(getOptionReference(changed,'Crystaliron').note,/does not match/);
});

test('explicit policy and quirk references retain editions and page ranges',()=>{
  assert.deepEqual(getControlReference(control('allowAdditionalAdvantages')).references.map(({book,page})=>({book,page})),[{book:'High Guard Update 2022',page:'70–71'}]);
  assert.deepEqual(getControlReference(control('consumablesMode')).references.map(({book,page})=>({book,page})),[{book:'Core Update 2022',page:'154'},{book:'Cluster Truck',page:'14'}]);
  const quirks=control('quirks');
  assert.equal(getOptionReference(quirks,quirks.options[0].value).references[0].page,'188');
  assert.deepEqual(getControlReference(control('Main!F8')).references,[]);
});

test('side-by-side ship brain and interface tables do not exchange citations',()=>{
  for (const [field,value,page,worksheet] of [
    ['Main!F58','Alpha','254','Control!E71'],
    ['Main!F58','Brian','255','Control!E72'],
    ['Main!F58','Omega','255','Control!E73'],
    ['Main!F59',"Ship's Brain Interface",'102','Control!K71'],
    ['Main!F59',"Ship's Brain Interface w/ Haptics",'102','Control!K72'],
  ]) {
    assert.deepEqual(getOptionReference(control(field),value).references.map(({book,page,worksheet})=>({book,page,worksheet})),
      [{book:'Robot Handbook',page,worksheet}],value);
  }
});

test('reference lookups leave the current design, catalogue and evaluation unchanged',()=>{
  const before=JSON.stringify(view);
  const result=getOptionReference(control('Main!F8'),'Crystaliron');
  result.references[0].book='local display change';
  assert.equal(getOptionReference(control('Main!F8'),'Crystaliron').references[0].book,'High Guard 2022');
  assert.equal(JSON.stringify(view),before);
});

test('duplicate source identities are marked ambiguous, including a missing-source collision',()=>{
  const model={sheets:{Parts:{values:{A3:'Standard',A4:'Standard',J2:'Source',J3:'Book A (p4)',J4:'Book B (p8)'},formulas:{}}},tables:[{sheet:'Parts',range:'$A$3:$J$4'}]};
  const manifest={source:{title:'Fixture'},controls:[{sheet:'Main',cell:'F8',type:'select',optionsFormula:'=Parts!$H$3:$H$4'}]};
  assert.deepEqual(buildReferenceIndex(model,manifest).scopes['Parts!H3:H4'].options['"Standard"'],{ambiguous:true});
  delete model.sheets.Parts.values.J4;
  assert.deepEqual(buildReferenceIndex(model,manifest).scopes['Parts!H3:H4'].options['"Standard"'],{ambiguous:true});
});

test('a trailing Source column remains valid without crossing an adjacent table',()=>{
  const model={sheets:{Parts:{values:{A3:'Standard',G2:'Source',G3:'Book A (p4)'},formulas:{}}},tables:[{sheet:'Parts',range:'$A$3:$F$4'}]};
  const manifest={source:{title:'Fixture'},controls:[{sheet:'Main',cell:'F8',type:'select',optionsFormula:'=Parts!$E$3:$E$4'}]};
  assert.equal(buildReferenceIndex(model,manifest).scopes['Parts!E3:E4'].options['"Standard"'].references[0].worksheet,'Parts!G3');
  model.tables.push({sheet:'Parts',range:'$G$3:$K$4'});
  assert.deepEqual(buildReferenceIndex(model,manifest).fields,{});
});

test('the shipped provenance index matches the pinned worksheet without runtime engine imports',async()=>{
  const content=await readFile(new URL('../js/option-references.mjs',import.meta.url),'utf8');
  assert.equal(content,renderReferenceModule(buildReferenceIndex(WORKBOOK_MODEL,WORKBOOK_CONTROLS)));
  assert.doesNotMatch(content,/\bimport\s/);
});
