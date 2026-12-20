import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorkbook,parseFormula,isFormulaError} from '../engine/formula-runtime.mjs';
import model from '../engine/workbook-model.mjs';

const tiny = (formulas={}, values={}, names={}) => ({sheets:{Main:{rows:20,columns:10,values,formulas,arrays:{}}},names});
test('formulas are parsed, never evaluated as JavaScript',()=>{
  assert.equal(createWorkbook(tiny()).formula('globalThis.process.exit()').code,'#UNSUPPORTED!');
  assert.throws(()=>parseFormula('=1; globalThis.x=2'));
  const w=createWorkbook(tiny());assert.equal(w.formula('=IF(TRUE, 7, 1/0)'),7);
  assert.equal(w.formula('=1+2*3^2'),19);assert.equal(w.formula('="a""b"&"c"'),'a"bc');
});
test('errors are values and no unavailable function silently returns a cached answer',()=>{
  const w=createWorkbook(tiny({A1:'=UNIMPLEMENTED(5)',A2:'=IFERROR(A1,42)'}));
  assert.equal(w.cell('Main','A2'),42);assert.ok(w.errors().some(e=>e.code==='#UNSUPPORTED!'));
  assert.equal(w.formula('=IFNA(1/0,8)').code,'#DIV/0!');assert.equal(w.formula('=IFNA(NA(),8)'),8);
});
test('step limits bound each operation rather than the lifetime of an unchanged design',()=>{
  const w=createWorkbook(tiny(),{maxSteps:5});
  for(let i=0;i<700;i++)assert.equal(w.formula('=1+2'),3);
  assert.ok(w.stats().steps>5);
  assert.equal(w.formula('=1+2+3+4+5+6').code,'#LIMIT!');
  assert.equal(w.formula('=1+2'),3);
});
test('LET, named LAMBDA, vector lookup and one-dimensional INDEX agree',()=>{
  const w=createWorkbook(tiny({}, {A1:'a',B1:2,C1:3,D1:4}, {PICK:'=LAMBDA(key, LET(a,VLOOKUP(key,A1:D1,{2,3,4},), INDEX(a,2)))'}));
  assert.equal(w.formula('=PICK("a")'),3);assert.equal(w.formula('=LET(x,2,y,x*3,y+x)'),8);
  assert.deepEqual(w.formula('=VLOOKUP("a",A1:D1,{2;3;4},)'),[[2],[3],[4]]);
});
test('array arithmetic, FILTER axes, array literals and SCAN/MAP are evaluated',()=>{
  const w=createWorkbook(tiny());
  assert.deepEqual(w.formula('=FILTER({1,2;3,4},{TRUE,FALSE})'),[[1],[3]]);
  assert.deepEqual(w.formula('=FILTER({1,2;3,4},{TRUE;FALSE})'),[[1,2]]);
  assert.deepEqual(w.formula('=MAP(SCAN(10,{2;3},LAMBDA(a,b,a-b)),LAMBDA(x,x*2))'),[[16],[10]]);
  assert.deepEqual(w.formula('=TRANSPOSE({{1;2},{3;4}})'),[[1,2],[3,4]]);
});
test('a lookup reads only the selected result, avoiding unrelated cyclic columns',()=>{
  const w=createWorkbook(tiny({C1:'=C1'}, {A1:'x',B1:9}));
  assert.equal(w.formula('=VLOOKUP("x",A1:C1,2,)'),9);
  assert.equal(w.errors().length,0);
});
test('blank lookup results remain blank in IF comparisons',()=>{
  const w=createWorkbook(tiny({}, {A1:'None'}));
  assert.equal(w.formula('=LET(v,VLOOKUP("None",A1:B1,2,),IF(v<>"",v,"N/A"))'),'N/A');
});
test('an explicit array dependent is live rather than a cached literal',()=>{
  const m=tiny({A1:'={1;2;3}'},{A2:999});m.sheets.Main.arrays={A1:{range:'A1:A3',kind:'explicit'}};
  const w=createWorkbook(m);assert.equal(w.cell('Main','A2'),2);
});
test('profile cost spills work when a dependent is requested before its anchor',()=>{
  const w=createWorkbook(model,{inputs:{'Main!G6':'Luriani'},corrections:{'Options!A509':'Standard Craft Docking System'}});
  assert.equal(w.cell('Data','B66'),0.2);assert.equal(w.cell('Data','B78'),-0.5);
  assert.equal(w.cell('Main','M427'),6000000);assert.equal(w.errors().length,0);
});
test('every retained source formula and named definition parses',()=>{
  for(const [sheet,data]of Object.entries(model.sheets))for(const [cell,formula]of Object.entries(data.formulas))assert.doesNotThrow(()=>parseFormula(formula),`${sheet}!${cell}`);
  for(const [name,formula]of Object.entries(model.names))assert.doesNotThrow(()=>parseFormula(formula),name);
});
test('synthetic merchant exercises live drives, reactor, accommodation and commons',()=>{
  const inputs={'Main!D4':12,'Main!G4':200,'Main!G19':'Thrust 1','Main!G24':'Jump 1','Main!E30':'Fusion (TL 8)','Main!H30':60,'Main!F53':'Bridge','Main!H376':4};
  for(let r=347;r<=364;r++)inputs['Main!B'+r]=[348,349,351].includes(r)?1:0;
  const w=createWorkbook(model,{inputs,corrections:{'Options!A509':'Standard Craft Docking System'}});
  assert.equal(w.cell('Main','M427'),35530000);assert.equal(w.cell('Data','B13'),131);
  assert.equal(w.cell('Main','K30'),6);assert.equal(w.cell('Main','H396'),4);assert.equal(w.cell('Main','L426'),60);
  assert.equal(w.errors().filter(e=>['#CYCLE!','#UNSUPPORTED!','#PARSE!','#LIMIT!'].includes(e.code)).length,0);
});
