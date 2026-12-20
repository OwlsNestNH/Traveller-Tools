import test from 'node:test';
import assert from 'node:assert/strict';
import {WORKBOOK_MODEL} from '../engine/workbook-model.mjs';
import {inspectPotentialSpills,potentialSpills} from '../engine/workbook-spills.mjs';
import {createWorkbook} from '../engine/formula-runtime.mjs';

const fixture=(formula,names={})=>({names,sheets:{Grid:{rows:30,columns:20,values:{A1:1,A2:2,B1:3,B2:4},formulas:{H2:formula},arrays:{}}}});
const rectangle=model=>potentialSpills(model).Grid.find(x=>x.anchor==='H2');

test('the profile cost adjustment spill has an order-independent ownership bound',()=>{
  const candidate=potentialSpills(WORKBOOK_MODEL).Data.find(x=>x.anchor==='B65');
  assert.deepEqual(candidate,{anchor:'B65',start:{col:2,row:65},end:{col:2,row:78},confidence:'bounded'});
});

test('all source formulas have a supported shape without evaluating source answers',()=>{
  const report=inspectPotentialSpills(WORKBOOK_MODEL);
  assert.deepEqual(report.issues,[]);
  const declared=Object.values(report.spills).flat().filter(x=>x.declaredRange);
  assert.equal(declared.length,203);
  assert.equal(declared.filter(x=>x.confidence==='bounded').length,33);
  assert.deepEqual(report.spills.Finalisation.find(x=>x.anchor==='A58'),{
    anchor:'A58',start:{col:1,row:58},end:{col:2,row:83},confidence:'explicit',declaredRange:'A58:B83'
  });
});

test('singleton export declarations preserve their source range without hiding inferred followers',()=>{
  const fuel=potentialSpills(WORKBOOK_MODEL).Fuel;
  for(const [anchor,col] of [['A30',1],['F30',6]])assert.deepEqual(fuel.find(x=>x.anchor===anchor),{
    anchor,start:{col,row:30},end:{col,row:50},confidence:'bounded',declaredRange:anchor
  });
});

test('jump and reaction fuel followers resolve before their singleton-exported anchors are read',()=>{
  for(const [field,anchor,expected,inputs] of [
    ['A31','A30','J-1',{'Main!G24':'Jump 1'}],
    ['F31','F30','1 Hour',{'Main!D4':5,'Main!G4':5,'Main!G13':'Non-Gravity','Main!G21':'Thrust 1'}]
  ]){
    const followerFirst=createWorkbook(WORKBOOK_MODEL,{inputs}),anchorFirst=createWorkbook(WORKBOOK_MODEL,{inputs});
    assert.equal(followerFirst.cell('Fuel',field),expected);
    anchorFirst.cell('Fuel',anchor);
    assert.equal(anchorFirst.cell('Fuel',field),expected);
    assert.equal(followerFirst.cell('Fuel',field),anchorFirst.cell('Fuel',field));
  }
});

test('LET, a named range and TRANSPOSE preserve the upper bound of a filter',()=>{
  const model=fixture('=LET(base,sourceRows,TRANSPOSE(FILTER(base,C1:C4>0)))',{sourceRows:'Grid!A1:B4'});
  assert.deepEqual(rectangle(model),{anchor:'H2',start:{col:8,row:2},end:{col:11,row:3},confidence:'bounded'});
});

test('a named LAMBDA can return a shape depending on its argument',()=>{
  const model=fixture('=FLIP(A1:B4)',{FLIP:'=LAMBDA(input,TRANSPOSE(input))'});
  assert.deepEqual(rectangle(model),{anchor:'H2',start:{col:8,row:2},end:{col:11,row:3},confidence:'exact'});
});

test('an unknown IF condition retains both possible branch extents',()=>{
  const model=fixture('=IF(D1,A1:C1,A1:B4)');
  assert.deepEqual(rectangle(model),{anchor:'H2',start:{col:8,row:2},end:{col:10,row:5},confidence:'bounded'});
});

test('array blocks concatenate their dimensions instead of treating ranges as single cells',()=>{
  const model=fixture('={A1:B2,C1:C2;A3:C3}');
  assert.deepEqual(rectangle(model),{anchor:'H2',start:{col:8,row:2},end:{col:10,row:4},confidence:'exact'});
});

test('a scalar INDEX result is not mistaken for a spill merely because it contains FILTER',()=>{
  assert.equal(rectangle(fixture('=IFNA(INDEX(FILTER(A1:A4,B1:B4>0),1),"None")')),undefined);
  assert.deepEqual(rectangle(fixture('=INDEX(A1:C4,0,2)')),{
    anchor:'H2',start:{col:8,row:2},end:{col:8,row:5},confidence:'exact'
  });
});

test('FLATTEN and the inspected QUERY cannot return more items than the source matrix',()=>{
  const model=fixture('=QUERY(FLATTEN(A1:B4),"Select * WHERE Col1 Is Not Null")');
  assert.deepEqual(rectangle(model),{anchor:'H2',start:{col:8,row:2},end:{col:8,row:9},confidence:'bounded'});
});

test('vector lookup keys and columns can produce a two-dimensional result',()=>{
  const model=fixture('=ARRAYFORMULA(VLOOKUP(A1:A4,A1:F20,{2,3,4},FALSE))');
  assert.deepEqual(rectangle(model),{anchor:'H2',start:{col:8,row:2},end:{col:10,row:5},confidence:'exact'});
});

test('opaque dynamic references are reported rather than assigned fabricated dimensions',()=>{
  const model=fixture('=INDIRECT(A1)');
  const before=JSON.stringify(model),report=inspectPotentialSpills(model);
  assert.equal(report.spills.Grid.length,0);
  assert.equal(report.issues[0].code,'shape-unknown');
  assert.equal(JSON.stringify(model),before);
});

test('unique source crew headers prove that count spills never enter the label column',()=>{
  const crew=potentialSpills(WORKBOOK_MODEL).Crew;
  assert.deepEqual(crew.find(x=>x.anchor==='I3'),{
    anchor:'I3',start:{col:9,row:3},end:{col:9,row:15},confidence:'bounded'
  });
  assert.deepEqual(crew.find(x=>x.anchor==='I16'),{
    anchor:'I16',start:{col:9,row:16},end:{col:9,row:24},confidence:'bounded'
  });
});

test('duplicate text headers remain potentially selected together, ignoring case',()=>{
  const model=fixture('=FILTER(A1:C4,A10:C10=D10)');
  Object.assign(model.sheets.Grid.values,{A10:'Common',B10:'COMMON',C10:'Other'});
  assert.deepEqual(rectangle(model),{
    anchor:'H2',start:{col:8,row:2},end:{col:9,row:5},confidence:'bounded'
  });
});

test('unique literal row keys also bound the number of filtered rows',()=>{
  const model=fixture('=FILTER(A1:B4,C1:C4=D10)');
  Object.assign(model.sheets.Grid.values,{C1:10,C2:20,C3:30,C4:40});
  assert.deepEqual(rectangle(model),{
    anchor:'H2',start:{col:8,row:2},end:{col:9,row:2},confidence:'bounded'
  });
});
