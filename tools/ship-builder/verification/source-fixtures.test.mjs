import test from 'node:test';
import assert from 'node:assert/strict';
import {createDesign,createExample,evaluateDesign} from '../engine/index.mjs';

// Independent arithmetic from inspected v1.30.05 cell formulas and source rows.
// These are synthetic designs, not private campaign ships or claimed live-sheet recalculations.
const close=(actual,expected,message)=>assert.ok(Math.abs(actual-expected)<1e-7,`${message || 'value'}: ${actual} != ${expected}`);
const line=(result,id)=>{const value=result.ledger.find(x=>x.id===id);assert.ok(value,`Missing ledger row ${id}`);return value;};
const planetoid=options=>createDesign({
  name:'Independent planetoid fixture',techLevel:13,hullTons:300,configuration:'planetoid',armourPoints:2,
  manoeuvre:1,jump:4,jumpFuel:4,powerPlant:'fusion-12',computer:'computer-20',
  standardStaterooms:6,crew:[{role:'pilot',quantity:6,accommodation:'standard'}],...options
});

test('empty source baseline retains Cr5m, 100 spare tons and required TL8',()=>{
  const result=evaluateDesign(createExample('blank-100')),t=result.totals;
  assert.equal(t.costCr,5000000);assert.equal(t.usedTons,0);assert.equal(t.cargoTons,100);
  assert.equal(t.powerRequired,20);assert.equal(t.requiredTechLevel,8);
  assert.equal(result.status,'invalid');
});
test('independent 200-ton merchant matches tab-by-tab construction arithmetic',()=>{
  const result=evaluateDesign(createExample('merchant-200')),t=result.totals;
  // Hull!3, Drives!31/163, Power!6, Fuel!C12, Control!31, Computer!4/52,
  // Accommodation!5 and Commons!C3. Price: 10+4+15+3+1+.03+.1+2+.4 MCr.
  const expected={costCr:35530000,constructionCostCr:35530000,usedTons:69,cargoTons:131,
    powerRequired:60,powerGenerated:60,normalPower:60,jumpPower:60,hullPoints:80,
    requiredTechLevel:9,reactorTons:6,jumpFuelTons:20,reactorFuelTons:1,commonAreaTons:4};
  for(const [key,value] of Object.entries(expected))close(t[key],value,key);
  assert.equal(t.requiredTechLevel,9,'Required TL is selected hardware, not the configured TL12 ceiling.');
  close(t.maintenanceCr,35530000/12000,'Main!M428');
  close(t.monthlyMortgageCr,35530000/240,'Finalisation!B53');
});
test('independent 300-ton planetoid preserves reserved volume and supplies full basic systems at jump',()=>{
  const result=evaluateDesign(planetoid()),t=result.totals;
  // Reserve60; M3; J35; plant11.2; fuel122; bridge20; rooms24; commons6 =281.2 tons.
  // Price:1.2+6+52.5+11.2+1.5+5+.4+3+.6 =81.4 MCr.
  const expected={costCr:81400000,usedTons:281.2,cargoTons:18.8,hullPoints:150,
    normalPower:78,jumpPower:168,powerRequired:168,powerGenerated:168,
    reactorTons:11.2,jumpFuelTons:120,reactorFuelTons:2,requiredTechLevel:13};
  for(const [key,value] of Object.entries(expected))close(t[key],value,key);
  assert.equal(line(result,'configuration').tons,60);
  assert.equal(line(result,'jump').tons,35);
  assert.equal(line(result,'bridge').tons,20);
});
test('ownership and ship shares reduce principal after price adjustment, not maintenance',()=>{
  const ordinary=evaluateDesign(planetoid({ownershipPercent:25,shipShares:2})).totals;
  close(ordinary.financedPrincipalCr,59050000,'81.4m ×75% −2m');
  close(ordinary.monthlyMortgageCr,59050000/240,'Mortgage');
  close(ordinary.maintenanceCr,81400000/12000,'Maintenance is independent of financing');
  const discounted=evaluateDesign(planetoid({ownershipPercent:25,shipShares:2,designType:'standardised'})).totals;
  close(discounted.costCr,73260000,'Standardised final price');
  close(discounted.financedPrincipalCr,52945000,'Discount before ownership and shares');
  close(discounted.maintenanceCr,6105,'Discounted maintenance');
  const paid=evaluateDesign(planetoid({payment:'upfront'})).totals;
  assert.equal(paid.monthlyMortgageCr,0);
  close(paid.maintenanceCr,ordinary.maintenanceCr,'Upfront has no maintenance discount');
});
test('planetoid rounding preserves separate hull demand and reduction at 106 tons',()=>{
  const result=evaluateDesign(createDesign({hullTons:106,configuration:'planetoid',armourPoints:2}));
  // Main!L4 ceil(21.2)=22; Hull!J8 trunc(-4.24)=-4. Combined demand18, not17.
  assert.equal(line(result,'hull').power,22);
  assert.equal(line(result,'configuration').power,-4);
  assert.equal(result.totals.normalPower,29); // +ceil(10.6) manoeuvre power.
});
test('standard bridge thresholds and hundred-ton price increments remain distinct',()=>{
  for(const [hullTons,tons,costCr] of [[200,10,1000000],[201,20,1500000],[1000,20,5000000],[1001,40,5500000]]) {
    const bridge=line(evaluateDesign(createDesign({hullTons})),'bridge');
    assert.equal(bridge.tons,tons,`${hullTons}t bridge volume`);
    assert.equal(bridge.costCr,costCr,`${hullTons}t bridge price`);
  }
});
test('common area rounds upward and low berths do not enlarge long-term common area',()=>{
  const result=evaluateDesign(createDesign({standardStaterooms:0,highStaterooms:1,lowBerths:10,crew:[]}));
  assert.equal(result.totals.commonAreaTons,2,'ceil(6 ×25%)');
  assert.equal(line(result,'commons').costCr,200000);
  assert.equal(line(result,'lowBerths').power,1,'ceil(10 ×0.1)');
});
test('computer /bis adds jump-specific capacity and /fib pricing is additive',()=>{
  const design=createDesign({jump:2,jumpFuel:2,computer:'computer-5',computerBis:true,computerFib:true});
  const result=evaluateDesign(design);
  assert.equal(result.totals.computerBandwidth,5);
  assert.equal(result.totals.jumpBandwidth,10);
  assert.equal(line(result,'computer').costCr,60000,'30k ×(1+.5+.5)');
  assert.equal(line(result,'jump-software').costCr,200000);
  assert.equal(result.diagnostics.some(x=>x.code==='JUMP_SOFTWARE_CAPACITY'),false);
});
test('armour uses configuration and internal volume while natural protection is not repurchased',()=>{
  const stone=evaluateDesign(createDesign({hullTons:100,configuration:'planetoid',armour:'crystaliron',armourPoints:6}));
  assert.equal(line(stone,'armour').tons,4,'(6−2) ×80 ×.0125');
  assert.equal(line(stone,'armour').costCr,800000);
  const streamlined=evaluateDesign(createDesign({hullTons:100,configuration:'streamlined',armour:'crystaliron',armourPoints:4}));
  assert.equal(line(streamlined,'armour').tons,6,'4 ×100 ×1.2 ×.0125');
  assert.equal(line(streamlined,'armour').costCr,1200000);
});
