import test from 'node:test';
import assert from 'node:assert/strict';
import {guiFixture} from './fixtures/gui-parity.mjs';
import {saveCrewMember,settleCrewBenefit,shipExpense,shipExpenses,validate} from '../js/state.mjs';
import {crewFund,fundBalance} from '../js/crew-benefits.mjs';
import {expenseQuote} from '../js/expenses.mjs';
import {recordedOperatingResult} from '../js/financial-summary.mjs';
const input={kind:'salary',months:'1',monthly:'999',benefitEnabled:true,benefitPercent:'20'};
const setup=()=>{
 const s=guiFixture(12).state;s.bank='100000';s.ledger=[];s.undo=[];
 saveCrewMember(s,{name:'Pilot',monthly:'6000'});saveCrewMember(s,{name:'Engineer',monthly:'4000'});
 return s;
};
test('legacy salary is unchanged and the default opt-in percentage is 20',()=>{
 const s=guiFixture(12).state;s.bank='50000';const old=shipExpense(s,{...input,monthly:'10000',benefitEnabled:false});
 assert.equal(old.amount,'10000');assert.equal(s.bank,'40000');assert.equal(s.ship.crewBenefit,undefined);
 assert.equal(crewFund(s.ship).percent,20);
 assert.throws(()=>shipExpense(s,input),/Add at least one crew/);
});
test('both pay paths debit salaries plus benefits, credit each named crew member, and preserve past audits',()=>{
 for(const bundle of [false,true]){
  const s=setup(),q=bundle?shipExpenses(s,[{...input,months:'2'}]).quotes[0]:shipExpense(s,{...input,months:'2'});
  assert.equal(q.benefit.salaryAmount,'20000');assert.equal(q.amount,'24000');assert.equal(s.bank,'76000');
  assert.deepEqual(q.benefit.allocations.map(row=>row.amount),['2400','1600']);
  assert.equal(fundBalance(s.ship),'4000');assert.equal(s.ship.expenses.salary,'10000');
  assert.deepEqual(validate(JSON.parse(JSON.stringify(s))).ship.crewBenefit,s.ship.crewBenefit);
  const [pilot,engineer]=crewFund(s.ship).members;
  saveCrewMember(s,{id:pilot.id,name:'Pilot',monthly:'7000'});
  assert.equal(settleCrewBenefit(s,{id:pilot.id,outcome:'left'}),'2400');assert.equal(s.bank,'76000');
  assert.equal(settleCrewBenefit(s,{id:engineer.id,outcome:'died'}),'1600');assert.equal(s.bank,'77600');
  assert.equal(fundBalance(s.ship),'0');
  assert.equal(recordedOperatingResult(s.ledger).expenses,'22400');
  assert.throws(()=>settleCrewBenefit(s,{id:engineer.id,outcome:'died'}),/no longer aboard/);
  assert.equal(q.benefit.allocations[0].salary,'12000');
  assert.equal(crewFund(s.ship).enabled,false);
 }
});
test('rate validation and insufficient funds do not change balances; contribution uses whole Credits',()=>{
 const s=setup();s.bank='11999';const old=structuredClone(s);
 for(const benefitPercent of ['', '-1','101','8.5'])assert.throws(()=>shipExpense(s,{...input,benefitPercent}),/whole benefit percentage/);
 assert.throws(()=>shipExpenses(s,[input]),/Insufficient funds/);assert.deepEqual(s,old);
 const [pilot,engineer]=crewFund(s.ship).members;
 saveCrewMember(s,{id:pilot.id,name:pilot.name,monthly:'101'});
 saveCrewMember(s,{id:engineer.id,name:engineer.name,monthly:'102'});
 s.settings.creditStep=100;
 const q=expenseQuote(s.worlds[s.actual],{...input,recurringShip:s.ship,creditStep:100});
 assert.equal(q.benefit.total,'41');assert.equal(q.amount,'341');
 assert.equal(q.benefit.allocations.reduce((sum,row)=>sum+Number(row.amount),0),41);
});
