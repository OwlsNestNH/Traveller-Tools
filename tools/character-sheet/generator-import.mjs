import {project,MAX_SAVE_BYTES} from '../character-generator/engine/session.mjs';
import {CAREERS,SPECIES} from '../character-generator/engine/catalog.mjs';
const coreStats=['STR','DEX','END','INT','EDU'];
function guard(value,depth=0){
 if(depth>35)throw Error('Generator JSON is nested too deeply.');
 if(value&&typeof value==='object')for(const key of Object.keys(value)){
  if(['__proto__','constructor','prototype'].includes(key))throw Error('Unsafe JSON property.');
  guard(value[key],depth+1);
 }
}
export function convertGenerator(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_SAVE_BYTES)throw Error('Choose a generator JSON file smaller than 2 MB.');
 const input=JSON.parse(raw);guard(input);
 if(input?.format!=='traveller-character-session'||input.version!==1)throw Error('Use Save character & log from the current Generator or Crow Edition (.json). Full-log-only and XML files are not supported.');
 // Only replay the native session envelope. Never trust a supplied character snapshot.
 const session={format:input.format,version:input.version,rulesRevision:input.rulesRevision,seed:input.seed,events:input.events};
 const result=project(session),c=result.state.character;
 const social=c.species==='vargr'&&c.culture!=='imperial'?'CHA':'SOC';
 const stats=[...coreStats,social];if(social==='CHA'&&Object.hasOwn(c.stats,'SOC'))stats.splice(5,0,'SOC');else if(social==='SOC'&&Object.hasOwn(c.stats,'CHA'))stats.push('CHA');
 for(const stat of stats)if(!Number.isInteger(c.stats[stat])||c.stats[stat]<0||c.stats[stat]>30)throw Error('This sheet needs the recorded species characteristics from 0–30. '+stat+' is missing or unsupported; no profile was imported. Preserve the generator save.');
 const careerHistory=c.careers.map(r=>{const def=CAREERS.find(x=>x.id===r.id);return {name:def?.name||r.id,assignment:def?.assignments.find(x=>x.id===r.assignment)?.name||r.assignment||'',terms:String(r.terms),rank:String(r.rank),notes:r.officer?'Officer':''};});
 const skills=Object.entries(c.skills).map(([name,level],i)=>{if(!Number.isInteger(level)||level<0||level>10)throw Error('Unsupported skill level for '+name+'. No profile was imported.');return {id:'generator-skill-'+i,name,speciality:'',level,stat:''};});
 const mapped=['name','species','age','homeworld','stats','skills','careers','cash','debt','notes'];
 const supplemental=['gender','identityGender','culture','variant','terms','traits','relationships','benefits','educations','equipment','inventory','assets','injuries','medicalBills','pensions','benefitAwards','equipmentCredits','psionics','aslanOrigin','careerTransitions','deceased'];
 const review={generatorRevision:session.rulesRevision,stage:result.state.stage,notice:'Generator scores become base and current scores; wound amounts are not exported by the generator. No equipment, benefits, extra characteristics or special rules are automatically applied. Choose a characteristic when preparing an imported skill check.',extraCharacteristics:Object.fromEntries(Object.entries(c.stats).filter(([key])=>!stats.includes(key)))};
 for(const key of supplemental)if(c[key]!==undefined)review[key]=c[key];
 const omitted=Object.keys(c).filter(k=>!mapped.includes(k)&&!supplemental.includes(k));
 if(omitted.length)review.notMapped=omitted;
 const importReview=JSON.stringify(review,null,2);
 if(importReview.length>100000)throw Error('Generator review data exceeds 100 KB. No profile was imported.');
 const character={id:'generator-import',...(stats.join(',')!=='STR,DEX,END,INT,EDU,SOC'?{characteristicKeys:stats}:{}),name:c.name,portrait:'',species:SPECIES.find(s=>s.id===c.species)?.name||c.species,role:'',age:c.age,homeworld:c.homeworld||'',career:'',careerHistory,importReview,base:Object.fromEntries(stats.map(k=>[k,c.stats[k]])),current:Object.fromEntries(stats.map(k=>[k,c.stats[k]])),skills,weapons:[],inventory:[],armour:{name:'',detail:'',protection:0,gearId:null},quickNote:'',notes:c.notes||'',background:'',connections:'',finances:{cash:c.cash,savings:0,debt:c.debt}};
 return {format:'traveller-character',schemaVersion:1,profileVersion:3,character};
}
