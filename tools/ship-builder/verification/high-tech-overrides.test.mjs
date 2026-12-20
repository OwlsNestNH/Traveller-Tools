import test from 'node:test';
import assert from 'node:assert/strict';
import MODEL from '../engine/workbook-model.mjs';
import {createWorkbook,parseFormula} from '../engine/formula-runtime.mjs';
import {buildWorkbookCatalogue} from '../engine/workbook-catalogue.mjs';
import {getHighTechCorrections,getHighTechDiagnostics} from '../engine/high-tech-overrides.mjs';

const sourceCorrection={'Options!A509':'Standard Craft Docking System'};
const calculate=(inputs={},enabled=false)=>createWorkbook(MODEL,{inputs,corrections:{...sourceCorrection,...getHighTechCorrections(enabled)}});
const harrierPoints={
  'Main!D4':15,'Main!G4':200,'Main!G24':'Jump 2','Main!N24':'High Technology',
  'Main!O24':'Early Jump','Main!P24':'Size Reduction','Main!Q24':'Stealth Jump'
};
const descriptors=(inputs,w)=>buildWorkbookCatalogue({schemaVersion:2,name:'Synthetic high-tech test',inputs},w).stages.flatMap(stage=>[...stage.controls,...stage.families.flatMap(family=>family.blocks.flatMap(block=>block.controls))]);
const descriptor=(inputs,w,field)=>descriptors(inputs,w).find(control=>control.field===field);
const flatten=value=>Array.isArray(value)?value.flat(Infinity):[value];
const driveNumbers=w=>['J24','K24','L24','M24'].map(cell=>w.cell('Main',cell));

test('only the 165 audited positive-point predicates are conditionally replaced',()=>{
  const before=JSON.stringify(MODEL),corrections=getHighTechCorrections(true),counts={};
  const predicate='ABS(values)<=ABS(VLOOKUP(highTech, dataHighTech, 3,)-SUM(ARRAYFORMULA(IFNA(VLOOKUP(previous, {options,values}, 2,)))))';
  for(const [key,replacement] of Object.entries(corrections)) {
    const [sheet,cell]=key.split('!');counts[sheet]=(counts[sheet]||0)+1;
    assert.match(cell,/^[FGH]\d+$/);
    assert.equal(replacement,MODEL.sheets[sheet].formulas[cell].replace(predicate,`IF(VLOOKUP(highTech, dataHighTech, 3,)>0, values>0, ${predicate})`));
    assert.doesNotThrow(()=>parseFormula(replacement),key);
  }
  assert.deepEqual(counts,{Drives:18,Power:9,Weapons:114,Screens:24});
  assert.equal(Object.keys(corrections).length,165);
  assert.equal(JSON.stringify(MODEL),before);
  corrections['Drives!F286']='altered';
  assert.notEqual(getHighTechCorrections(true)['Drives!F286'],'altered');
  for(const disabled of [false,undefined,null,1,'true']) {
    assert.deepEqual(getHighTechCorrections(disabled),{});
    assert.deepEqual(getHighTechDiagnostics(null,disabled),[]);
  }
});

test('the four-point Harrier combination fits three selectors only with the explicit override',()=>{
  const normal=calculate(harrierPoints),extra=calculate(harrierPoints,true);
  const normalChoice=descriptor(harrierPoints,normal,'Main!Q24'),extraChoice=descriptor(harrierPoints,extra,'Main!Q24');
  assert.equal(normalChoice.value,'Stealth Jump');
  assert.equal(normalChoice.eligibility.valid,false);
  assert.equal(normalChoice.options.find(option=>option.value==='Stealth Jump').disabled,true);
  assert.equal(extraChoice.value,'Stealth Jump');
  assert.equal(extraChoice.eligibility.valid,true);
  assert.equal(extraChoice.options.find(option=>option.value==='Stealth Jump').disabled,false);
  assert.equal(descriptor(harrierPoints,extra,'Main!N24').eligibility.valid,true);
  assert(driveNumbers(normal).every(Number.isFinite));
  assert.deepEqual(driveNumbers(extra),driveNumbers(normal));
  assert.deepEqual(extra.array('Drives','E286'),normal.array('Drives','E286'));
  assert.equal(extra.cell('Main','N24'),'High Technology');
  const messages=getHighTechDiagnostics(extra,true);
  assert.equal(messages.length,1);
  const warning=messages[0];
  assert.deepEqual([warning.severity,warning.code,warning.field,warning.section],['warning','ADDITIONAL_ADVANTAGES','Main!N24','drives']);
  assert.deepEqual([warning.pointsUsed,warning.pointsAllowed,warning.pointsExcess],[4,3,1]);
  assert.deepEqual(warning.advantages.map(choice=>[choice.field,choice.label,choice.points]),[
    ['Main!O24','Early Jump',1],['Main!P24','Size Reduction',1],['Main!Q24','Stealth Jump',2]
  ]);
  assert.match(warning.message,/referee review/);
  assert.match(warning.message,/source tier's cost and tech-level formulas remain in use/);
  assert.match(warning.message,/no extra-tier surcharge or tech-level increase is assumed/);
  assert.deepEqual(getHighTechDiagnostics(normal,false),[]);
});

test('a compliant three-point design keeps its calculations and needs no excess warning',()=>{
  const inputs={...harrierPoints,'Main!Q24':'Energy Efficient'};
  const normal=calculate(inputs),extra=calculate(inputs,true);
  assert.equal(descriptor(inputs,normal,'Main!Q24').eligibility.valid,true);
  assert.equal(descriptor(inputs,extra,'Main!Q24').eligibility.valid,true);
  assert(driveNumbers(normal).every(Number.isFinite));
  assert.deepEqual(driveNumbers(extra),driveNumbers(normal));
  assert.deepEqual(getHighTechDiagnostics(extra,true),[]);
});

test('disadvantages retain their sign and original one-point Budget allowance',()=>{
  const inputs={...harrierPoints,'Main!N24':'Budget','Main!O24':'Energy Inefficient','Main!P24':'Increased Size','Main!Q24':'None'};
  const normal=calculate(inputs),extra=calculate(inputs,true);
  for(const cell of ['F286','G286','H286']) assert.deepEqual(extra.array('Drives',cell),normal.array('Drives',cell),cell);
  assert.equal(descriptor(inputs,extra,'Main!P24').eligibility.valid,false);
  assert(!flatten(extra.array('Drives','F286')).includes('Stealth Jump'));
  assert(!flatten(extra.array('Drives','G286')).includes('Increased Size'));
  assert.deepEqual(getHighTechDiagnostics(extra,true),[]);
  assert.deepEqual(driveNumbers(extra),driveNumbers(normal));
});

test('the positive-tier override retains negative-option exclusion and component exclusions',()=>{
  const inputs={'Main!D4':30,'Main!G4':200,'Main!F143':'Single Turret','Main!F144':'Missile Rack','Main!N144':'High Technology'};
  const w=calculate(inputs,true),choices=flatten(w.array('Weapons','F595'));
  assert(choices.includes('Accurate'));
  for(const excluded of ['Intense Focus','Very High Yield','High Yield','Energy Inefficient','Inaccurate']) assert(!choices.includes(excluded),excluded);
  const invalid={...inputs,'Main!O144':'Intense Focus'};
  assert.equal(descriptor(invalid,calculate(invalid,true),'Main!O144').eligibility.valid,false);
});

test('source tier eligibility and an absent installation are not waived',()=>{
  const unavailable={...harrierPoints,'Main!D4':9};
  assert.equal(descriptor(unavailable,calculate(unavailable,true),'Main!N24').eligibility.valid,false);
  const absent={...harrierPoints,'Main!G24':'None'};
  const off=calculate(absent),on=calculate(absent,true);
  assert.deepEqual(on.array('Drives','E286'),off.array('Drives','E286'));
  assert.equal(descriptor(absent,on,'Main!N24').eligibility.valid,false);
  assert.deepEqual(getHighTechDiagnostics(on,true),[]);
});
