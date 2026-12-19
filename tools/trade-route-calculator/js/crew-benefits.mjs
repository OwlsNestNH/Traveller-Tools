import * as A from './amounts.mjs';
import {up} from './rounding.mjs?v=lss-whole-days-20261108-1';

export const defaultBenefitPercent=20;
export const crewFund=ship=>ship?.crewBenefit??{enabled:false,percent:defaultBenefitPercent,members:[]};
export const activeCrew=ship=>crewFund(ship).members.filter(member=>member.status==='aboard');
export const fundBalance=ship=>String(activeCrew(ship).reduce((total,member)=>total+A.credit(member.balance),0n));
export function benefitPercent(value){
 const text=String(value??'').trim(),n=Number(text);
 if(!/^\d{1,3}$/.test(text)||n>100)throw Error('Enter a whole benefit percentage from 0 to 100.');
 return n;
}
export function crewMemberTerms(name,monthly){
 const text=String(name??'').trim(),pay=A.credit(monthly);
 if(!text||text.length>100)throw Error('Enter a crew member name of 1 to 100 characters.');
 if(pay<0n)throw Error('Crew salary cannot be negative.');
 return {name:text,monthly:String(pay)};
}
export function validateCrewFund(ship){
 if(ship?.crewBenefit===undefined)return;
 const fund=ship.crewBenefit,ids=new Set();
 if(!fund||typeof fund.enabled!=='boolean'||typeof fund.percent!=='number'||!Array.isArray(fund.members))throw Error('Invalid crew benefit fund.');
 benefitPercent(fund.percent);
 for(const member of fund.members){
  if(!member||typeof member.id!=='string'||!member.id||ids.has(member.id)||typeof member.name!=='string'||typeof member.monthly!=='string'||typeof member.balance!=='string'||!['aboard','left','died'].includes(member.status))throw Error('Invalid crew benefit record.');
  ids.add(member.id);crewMemberTerms(member.name,member.monthly);
  const balance=A.credit(member.balance);
  if(balance<0n||member.status!=='aboard'&&balance!==0n)throw Error('Invalid crew benefit balance.');
 }
}
export function crewPayroll(ship,input,months){
 const enabled=input.benefitEnabled===true;
 const percent=enabled?benefitPercent(input.benefitPercent??defaultBenefitPercent):crewFund(ship).percent;
 const members=enabled?activeCrew(ship):[];
 if(enabled&&!members.length)throw Error('Add at least one crew member with a salary before enabling the benefit fund.');
 const monthly=enabled?members.reduce((total,member)=>total+A.credit(member.monthly),0n):A.credit(input.monthly);
 if(monthly<=0n)throw Error('Enter a positive monthly cost.');
 const salary=monthly*BigInt(months);
 if(!enabled)return {monthly,salary,benefit:null};
 const total=up(A.rat(salary*BigInt(percent),100n)),shares=A.allocate(total,members.map(member=>({id:member.id,weight:member.monthly})));
 return {monthly,salary,benefit:{percent,total:String(total),allocations:members.map((member,i)=>({id:member.id,name:member.name,salary:String(A.credit(member.monthly)*BigInt(months)),amount:String(shares[i])}))}};
}
