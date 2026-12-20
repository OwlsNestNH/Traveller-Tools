/** Source-driven controls and finite installation families. */
import {WORKBOOK_MODEL as MODEL} from './workbook-model.mjs';
import {WORKBOOK_CONTROLS as MANIFEST} from './workbook-controls.mjs';
import {parseFormula,isFormulaError,createWorkbook} from './formula-runtime.mjs';
import {potentialSpills} from './workbook-spills.mjs';

const VERSION='2.0.0';
const rawByField=new Map(MANIFEST.controls.map(c=>[`Main!${c.cell}`,c]));
const publicControls=new Map(MANIFEST.controls.map(c=>[`Main!${c.cell}`,{...c,field:`Main!${c.cell}`} ]));
const names=new Map(Object.entries(MODEL.names).map(([n,d])=>[n.toLowerCase(),d]));
const own=(o,k)=>Object.hasOwn(o??{},k);
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const empty=v=>v==null||v===false||v===0||(typeof v==='string'&&['','none','-','—'].includes(v.trim().toLowerCase()));
const primitive=v=>v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v);
const comparable=v=>typeof v==='string'?v.toLowerCase():v;
const arithmeticNumber=v=>v===null||v===''?0:typeof v==='boolean'?Number(v):typeof v==='number'?v:typeof v==='string'&&Number.isFinite(Number(v))?Number(v):NaN;
const same=(a,b)=>comparable(a)===comparable(b);
const unique=values=>{const result=[];for(const value of values)if(primitive(value)&&value!==null&&!result.some(x=>same(x,value)))result.push(value);return result;};
const flatten=value=>Array.isArray(value)?value.flat(Infinity):[value];
const cleanValue=value=>primitive(value)?value:null;
const optionValue=value=>typeof value==='string'&&/^[-+]?\d+(?:\.\d+)?%$/.test(value.trim())?Number(value.trim().slice(0,-1))/100:value;
const coordinates=ref=>{const m=/^\$?([A-Z]+)\$?(\d+)$/.exec(ref.toUpperCase());if(!m)return null;return{col:[...m[1]].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0),row:Number(m[2])};};
const labelColumn=n=>{let s='';for(;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s;};
const source=c=>`Technetium, MGT2 High Guard Worksheet v1.30.05, Main!${c}`;
const externalLoadFields=new Set(['Main!E18','Main!E23','Main!E38']);
const liveFuelCapacityFields=new Set(['Main!G39','Main!G40','Main!G41']);
function externalLoadChoices(raw) {
  const base=(raw.options??[]).map(o=>o.value).filter(v=>!empty(v)),values=['None'];
  for(let mask=1;mask<2**base.length;mask++)values.push(base.filter((_,i)=>mask&(2**i)).join(', '));
  return values;
}

/** Only documented Main inputs are accepted; callers never receive formulas as values. */
export function getWorkbookControl(field) {
  if(typeof field!=='string')return undefined;
  return publicControls.get(field);
}

// Trace the output side of validation helpers back through FILTER and LET to
// unfiltered source cells. Eligibility conditions do not prune this potential
// domain. Number/cost/condition columns are not treated as option labels.
const domainCache=new Map(),astCache=new Map();
// Reuse the allow-listed runtime's TEXT formatting for literal label fragments.
// This small model has no workbook inputs, references, or cached source answers.
const labelFormatter=createWorkbook({names:{},sheets:{Labels:{rows:1,columns:1,values:{},formulas:{},arrays:{}}}});
let spillBounds;
const ast=f=>{if(!astCache.has(f))astCache.set(f,parseFormula(f));return astCache.get(f);};
function potentialDomain(formula,sheet='Main') {
  const cacheKey=`${sheet}:${formula}`;
  if(domainCache.has(cacheKey))return domainCache.get(cacheKey);
  const active=new Set(),cellResults=new Map(),issues=new Set(),budget={steps:0};
  const union=(...parts)=>unique(parts.flat());
  function cell(sheet,ref) {
    if(++budget.steps>50000){issues.add('Potential-option trace reached its calculation bound.');return[];}
    const key=`${sheet}!${ref}`,data=MODEL.sheets[sheet];
    if(!data||active.has(key))return[];
    if(cellResults.has(key))return cellResults.get(key);
    active.add(key);let result=[];
    try {
      // The separately documented source correction makes this identity stable;
      // parameter values belong in the component details, never its lookup key.
      if(key==='Options!A509')result=['Standard Craft Docking System'];
      else if(own(data.formulas,ref))result=trace(ast(data.formulas[ref]),sheet,{});
      else if(own(data.values,ref))result=[data.values[ref]];
      else {
        spillBounds??=potentialSpills(MODEL);
        const pos=coordinates(ref);
        const candidates=(spillBounds[sheet]??[]).filter(s=>s.anchor!==ref&&pos.col>=s.start.col&&pos.col<=s.end.col&&pos.row>=s.start.row&&pos.row<=s.end.row)
          .sort((a,b)=>(a.start.col===pos.col?0:1)-(b.start.col===pos.col?0:1)||b.start.row-a.start.row);
        // A validation range often contains empty future spill cells. Tracing
        // every plausible output owner preserves its possible source choices.
        result=union(...candidates.map(s=>cell(sheet,s.anchor)));
      }
      // A label may derive its identity from another editable selector (such
      // as a fuel tank's J/H/S prefix). Its possible values come from that
      // selector's source domain, not just the export's default selection.
      const input=sheet==='Main'?rawByField.get(key):undefined;
      if(input?.type==='select') {
        if(input.options)result=union(result,input.options.map(o=>optionValue(o.value)));
        else if(input.optionsFormula)result=union(result,trace(ast(input.optionsFormula),sheet,{}));
      }
    } finally {active.delete(key);}
    cellResults.set(key,result);return result;
  }
  function range(node,sheet) {
    const tab=node.sheet??sheet,a=coordinates(node.start),b=coordinates(node.end??node.start);
    if(!a||!b||b.row<a.row||b.col<a.col||(b.row-a.row+1)*(b.col-a.col+1)>3000){issues.add('Potential-option range needs a bounded source range.');return[];}
    const values=[];
    for(let row=a.row;row<=b.row;row++)for(let col=a.col;col<=b.col;col++)values.push(...cell(tab,`${labelColumn(col)}${row}`));
    return unique(values);
  }
  function invoke(def,args,sheet,env) {
    if(def.type!=='call'||def.name!=='LAMBDA')return trace(def,sheet,env);
    const local={...env};
    def.args.slice(0,-1).forEach((p,i)=>{if(p.type==='name')local[p.name.toLowerCase()]=args[i]??[];});
    return trace(def.args.at(-1),sheet,local);
  }
  function trace(node,sheet,env) {
    if(++budget.steps>50000){issues.add('Potential-option trace reached its calculation bound.');return[];}
    switch(node?.type) {
      case 'literal':return[node.value];
      case 'error':return[];
      case 'ref':return range(node,sheet);
      case 'name':{
        const n=node.name.toLowerCase();
        if(own(env,n)){
          const value=env[n];
          if(Array.isArray(value))return value;
          if(!own(value,'values'))value.values=trace(value.node,value.sheet,value.env);
          return value.values;
        }
        if(!names.has(n))return[];
        const key=`name:${n}`;if(active.has(key))return[];
        active.add(key);try{return trace(ast(names.get(n)),sheet,env);}finally{active.delete(key);}
      }
      case 'array':return union(...node.rows.flat().map(n=>trace(n,sheet,env)));
      case 'unary':return trace(node.value,sheet,env).map(v=>typeof v==='number'?(node.op==='-'?-v:node.op==='%'?v/100:v):v);
      case 'binary':{
        const a=trace(node.left,sheet,env),b=trace(node.right,sheet,env);
        if(a.length*b.length>3000){issues.add('Potential-option expression has a large cross product.');return union(a,b);}
        const values=[];
        for(const x of a)for(const y of b){
          if(node.op==='&')values.push(String(x??'')+String(y??''));
          else if(Number.isFinite(arithmeticNumber(x))&&Number.isFinite(arithmeticNumber(y))){
            const left=arithmeticNumber(x),right=arithmeticNumber(y);
            const n={'+':()=>left+right,'-':()=>left-right,'*':()=>left*right,'/':()=>left/right,'^':()=>left**right}[node.op]?.();
            if(Number.isFinite(n))values.push(n);
          }
        }
        return unique(values);
      }
      case 'call':{
        const a=node.args,n=node.name,get=i=>trace(a[i],sheet,env);
        if(n==='LET'){
          const local={...env};
          for(let i=0;i<a.length-1;i+=2)if(a[i].type==='name')local[a[i].name.toLowerCase()]={node:a[i+1],sheet,env:{...local}};
          return trace(a.at(-1),sheet,local);
        }
        if(n==='IF')return union(get(1),get(2));
        if(n==='IFNA'||n==='IFERROR')return union(get(0),get(1));
        if(['FILTER','ARRAYFORMULA','SORT','UNIQUE','TRANSPOSE','QUERY','INDEX'].includes(n))return get(0);
        if(n==='FLATTEN')return union(...a.map((_,i)=>get(i)));
        if(n==='INDIRECT'){
          const refs=get(0).filter(x=>typeof x==='string');
          return union(...refs.map(ref=>{try{return trace(ast(ref),sheet,env);}catch{return[];}}));
        }
        if(n==='REGEXEXTRACT'){
          const result=[];for(const value of get(0))for(const pattern of get(1))try{const match=new RegExp(String(pattern)).exec(String(value));if(match)result.push(match[1]??match[0]);}catch{}
          return unique(result);
        }
        if(n==='REGEXREPLACE'){
          const result=[];for(const value of get(0))for(const pattern of get(1))for(const replacement of get(2).length?get(2):[''])try{result.push(String(value).replace(new RegExp(String(pattern),'g'),String(replacement??'')));}catch{}
          return unique(result);
        }
        if(n==='VLOOKUP'){
          // Read the explicitly requested result column of the original table.
          const columns=get(2).filter(Number.isInteger),keys=get(0),tables=tableRefs(a[1],sheet,env);
          const result=[];
          for(const table of tables)for(let row=table.first.row;row<=table.last.row;row++) {
            const keyValues=cell(table.sheet,`${labelColumn(table.first.col)}${row}`);
            if(keys.length&&!keyValues.some(k=>keys.some(v=>same(k,v))))continue;
            for(const col of columns)if(col>=1&&table.first.col+col-1<=table.last.col)result.push(...cell(table.sheet,`${labelColumn(table.first.col+col-1)}${row}`));
          }
          return unique(result);
        }
        if(n==='TEXT'){
          const result=[];
          for(const value of get(0))for(const format of get(1)) {
            const numeric=arithmeticNumber(value);
            if(!Number.isFinite(numeric)||typeof format!=='string')continue;
            const literal='"'+format.replaceAll('"','""')+'"';
            const formatted=labelFormatter.formula(`=TEXT(${numeric},${literal})`,'Labels');
            if(typeof formatted==='string')result.push(formatted);
          }
          return unique(result);
        }
        if(n==='CHAR')return get(0).filter(x=>Number.isInteger(x)&&x>=1&&x<=0x10ffff).map(x=>String.fromCodePoint(x));
        if(n==='LEFT'||n==='RIGHT')return union(...get(0).map(v=>(a.length>1?get(1):[1]).map(c=>{
          const count=c==null?1:arithmeticNumber(c),value=String(v??'');
          if(!Number.isFinite(count)||count<0)return null;
          return n==='LEFT'?value.slice(0,count):count?value.slice(-count):'';
        })));
        if(n==='LAMBDA')return[];
        if(names.has(n.toLowerCase()))return invoke(ast(names.get(n.toLowerCase())),a.map(node=>({node,sheet,env})),sheet,env);
        // Comparisons/aggregations feed predicates and dimensions, not catalogue
        // identity strings. Their literal outputs are intentionally not guesses.
        return[];
      }
      default:return[];
    }
  }
  function tableRefs(node,sheet,env) {
    if(node?.type==='ref'){
      const first=coordinates(node.start),last=coordinates(node.end??node.start);
      return first&&last?[{sheet:node.sheet??sheet,first,last}]:[];
    }
    if(node?.type==='name'&&names.has(node.name.toLowerCase()))return tableRefs(ast(names.get(node.name.toLowerCase())),sheet,env);
    if(node?.type==='call'&&node.name==='BAYTABLE')return [...names].filter(([name])=>/^weaponsbaysmall$|^weaponsbaymedium$|^weaponsbaylarge$/.test(name)).flatMap(([,value])=>tableRefs(ast(value),sheet,env));
    return[];
  }
  let values=[];
  try{values=unique(trace(ast(formula),sheet,{}));}catch(error){issues.add(`Potential-option trace: ${error.message}`);}
  const strings=values.filter(v=>typeof v==='string'&&v.trim()!=='');
  // Select controls in this source use text identities, except the explicit TL
  // list. Removing mixed capacity numbers avoids treating flattened capacities
  // as accommodation names. True numeric-only domains remain numeric.
  if(strings.length)values=strings;
  const result={values,issues:[...issues]};domainCache.set(cacheKey,result);return result;
}

const fixed=new Set([
  'D4','G4','D5','G5','G6','G7','G13','I13','E18','E23',
  'E38','E39','G39','E40','G40','E41','G41','F42','F43','F44',
  'F57','F67','G68','I68','E112','I112','D129','G345','G346','H396','I408','G422',
  'G427','D430','D431','D432','D433','D434','D435','D436'
]);
const blockDefinitions=new Map(),familyDefinitions=new Map(),fixedFields=new Map();
const advancedFields=[];
function familyDefinition(id,stage,name,repeatable=false) {
  if(!familyDefinitions.has(id))familyDefinitions.set(id,{id,stage,name,repeatable,blocks:[]});
  return familyDefinitions.get(id);
}
function blockLocation(c) {
  let row=c.row,family=`${c.stage}-${slug(c.group)}`,name=c.group,repeatable=false;
  if(c.stage==='weapons'&&row>=143&&row<=172){row=143+5*Math.floor((row-143)/5);family='weapons-turrets';name='Turrets and fixed mounts';repeatable=true;}
  else if(c.stage==='subcraft'){row=228+5*Math.floor((row-228)/5);family='subcraft-carried';name='Carried craft and docking';repeatable=true;}
  else if(c.stage==='control'&&row>=53&&row<=56){row=row<=54?53:55;family='control-bridges';name='Bridges';}
  else if(c.stage==='power'&&row<=31){row=30;family='power-reactor';name='Power plant';}
  else if(c.stage==='computer'&&row>=69&&row<=70){row=69;family='computer-secondary';name='Secondary computer';}
  else if(c.stage==='weapons'&&row>=130&&row<=138){family='weapons-bays';name='Weapon bays';repeatable=true;}
  else if(c.stage==='weapons'&&row>=139&&row<=142){family='weapons-barbettes';name='Barbettes';repeatable=true;}
  else if(c.stage==='weapons'&&row>=173&&row<=176){family='weapons-ground';name='Ground weapons';repeatable=true;}
  else if(c.stage==='common-areas'&&row>=397){family='common-areas-fittings';name='Common-area fittings';repeatable=true;}
  return{row,family,name,repeatable};
}
for(const raw of MANIFEST.controls) {
  const field=`Main!${raw.cell}`;
  if(raw.uncertain||raw.column>=10&&raw.column<=13){advancedFields.push(field);continue;}
  if(fixed.has(raw.cell)) {if(!fixedFields.has(raw.stage))fixedFields.set(raw.stage,[]);fixedFields.get(raw.stage).push(field);continue;}
  const location=blockLocation(raw),id=`${location.family}-r${location.row}`;
  if(!blockDefinitions.has(id)) {
    const block={id,family:location.family,stage:raw.stage,row:location.row,fields:[]};
    blockDefinitions.set(id,block);familyDefinition(location.family,raw.stage,location.name,location.repeatable).blocks.push(id);
  }
  blockDefinitions.get(id).fields.push(field);
}
function primaryFor(block) {
  const r=block.row,has=c=>block.fields.includes(`Main!${c}`);
  if(block.stage==='crew')return`Main!B${r}`;
  if(block.stage==='accommodation'&&r>=374)return`Main!H${r}`;
  if(block.stage==='drives'&&[19,20,21,22,24,25].includes(r))return`Main!G${r}`;
  if(block.stage==='weapons'&&r>=130&&r<=176)return`Main!F${r}`;
  if(block.stage==='subcraft')return`Main!D${r}`;
  const candidates=block.fields.map(f=>[f,rawByField.get(f)]);
  return candidates.find(([,c])=>c.type==='select')?.[0]??block.fields[0];
}
for(const block of blockDefinitions.values())block.primary=primaryFor(block);

function assertValue(raw,value) {
  if(!primitive(value))throw new TypeError('Workbook inputs must be finite numbers, text, booleans, or null.');
  if(raw.type==='checkbox'&&typeof value!=='boolean')throw new TypeError('Expected a checkbox value.');
  if(raw.type==='number'&&typeof value!=='number')throw new TypeError('Expected a finite number.');
  if(typeof value==='string'&&(value.length>200||value.startsWith('=')))throw new TypeError('Invalid workbook input text.');
}
const encode=value=>encodeURIComponent(JSON.stringify(value));
function decode(value) {try{return JSON.parse(decodeURIComponent(value));}catch{throw new TypeError('Invalid workbook action payload.');}}
function clearBlock(next,block,neutral) {
  for(const field of block.fields)delete next.inputs[field];
  const raw=rawByField.get(block.primary);
  if(neutral!==undefined)next.inputs[block.primary]=neutral;
  else if(raw.type==='number')next.inputs[block.primary]=0;
  else if(raw.type==='checkbox')next.inputs[block.primary]=false;
  else next.inputs[block.primary]='None';
}

/** Apply an atomic action only to recognized source fields; never rewrite a formula. */
export function applyWorkbookAction(design,{id,choice}={}) {
  if(!design||design.schemaVersion!==2||!design.inputs||typeof id!=='string')throw new TypeError('A version 2 design and workbook action are required.');
  const next=structuredClone(design);
  if(id.startsWith('wb-reset:')) {
    const field=id.slice(9);if(!rawByField.has(field))throw new TypeError('Unknown workbook input.');
    delete next.inputs[field];return next;
  }
  if(id.startsWith('wb-override:')) {
    const payload=decode(id.slice(12));
    if(!Array.isArray(payload)||payload.length!==2||!rawByField.has(payload[0]))throw new TypeError('Unknown workbook override.');
    assertValue(rawByField.get(payload[0]),payload[1]);next.inputs[payload[0]]=payload[1];return next;
  }
  if(id.startsWith('wb-remove:')) {
    const payload=decode(id.slice(10));
    if(!Array.isArray(payload)||payload.length!==2)throw new TypeError('Invalid remove action.');
    const block=blockDefinitions.get(payload[0]);if(!block||!empty(payload[1]))throw new TypeError('Unknown installation block or invalid neutral value.');
    assertValue(rawByField.get(block.primary),payload[1]);
    clearBlock(next,block,payload[1]);return next;
  }
  if(id.startsWith('wb-add:')) {
    const family=familyDefinitions.get(id.slice(7)),payload=typeof choice==='string'?decode(choice):null;
    if(!family||!Array.isArray(payload)||payload.length!==3)throw new TypeError('Invalid installation choice.');
    const [blockId,field,value]=payload,block=blockDefinitions.get(blockId);
    if(!block||block.family!==family.id||block.primary!==field)throw new TypeError('Choice does not belong to this installation family.');
    const raw=rawByField.get(field);assertValue(raw,value);
    if(empty(value))throw new TypeError('Choose an installed option.');
    if(own(design.inputs,field)&&!empty(design.inputs[field]))throw new TypeError('The selected source slot is already occupied.');
    if(raw.type==='select') {
      const domain=raw.options?.map(o=>o.value)??potentialDomain(raw.optionsFormula??'=""').values;
      if(!domain.some(candidate=>same(optionValue(candidate),value)))throw new TypeError('The option is not in this source selector.');
    }
    for(const item of block.fields)delete next.inputs[item];
    next.inputs[field]=value;return next;
  }
  throw new TypeError('Unknown workbook action.');
}

export function buildWorkbookCatalogue(design,w) {
  if(!design||design.schemaVersion!==2||!w?.cell||!w?.formula)throw new TypeError('A version 2 design and calculated workbook are required.');
  const inputs=design.inputs??{},resolved=new Map(),liveOptionCache=new Map(),catalogueIssues=[];
  function descriptor(field) {
    if(resolved.has(field))return resolved.get(field);
    const raw=rawByField.get(field);if(!raw)throw new TypeError(`Unknown source input ${field}`);
    const actual=w.cell('Main',raw.cell),value=cleanValue(actual),manual=own(inputs,field),formulaDefault=raw.defaultMode==='auto';
    const d={field,label:raw.label,type:raw.type,value,mode:manual?'manual':'automatic',source:source(raw.cell),help:'',readOnly:formulaDefault&&!manual};
    for(const key of ['min','max','step','unit','displayScale','displayUnit','nullable'])if(raw[key]!==undefined)d[key]=raw[key];
    if(raw.labelCell) {
      const caption=w.cell('Main',raw.labelCell);
      if(typeof caption==='string'&&!empty(caption)) {
        const suffix=raw.stage==='crew'?(raw.cell.startsWith('B')?' count':' accommodation'):raw.stage==='accommodation'?' count':'';
        d.label=caption.trim().replace(/:$/,'')+suffix;
      }
    }
    if(formulaDefault&&!manual)d.overrideAction={id:`wb-override:${encode([field,value])}`,label:'Override',disabled:isFormulaError(actual)||!primitive(actual),reason:isFormulaError(actual)?'Resolve the calculation error before overriding this default.':undefined};
    if(manual)d.resetAction={id:`wb-reset:${field}`,label:'Use automatic default'};
    if(raw.uncertain)d.help='Reserved source input with no defined default. Its effect is not established by the source worksheet.';
    if(raw.cell==='D435')d.help='Ownership is stored as a fraction: 0.25 means 25%.';
    if(isFormulaError(actual)){d.status='invalid';d.reason=`Source calculation ${actual.code}: ${actual.detail??''}`;}
    if(raw.type==='select') {
      const formula=raw.optionsFormula;
      let live,potential;
      if(externalLoadFields.has(field)){live=externalLoadChoices(raw);potential={values:live,issues:[]};}
      else if(raw.options){live=raw.options.map(o=>o.value);potential={values:live,issues:[]};}
      else if(formula) {
        if(!liveOptionCache.has(formula))liveOptionCache.set(formula,w.formula(formula,'Main'));
        const calculated=liveOptionCache.get(formula);
        live=unique(flatten(calculated).filter(v=>!isFormulaError(v)&&primitive(v)&&v!==null&&v!==''));
        potential=potentialDomain(formula);
        if(isFormulaError(calculated)){d.reason=`Source eligibility ${calculated.code}: ${calculated.detail??''}`;d.status='review';}
      } else {live=[];potential={values:[],issues:['The source has no option validation.']};}
      const labels=new Map();
      for(const candidate of [...potential.values,...live])if(optionValue(candidate)!==candidate)labels.set(optionValue(candidate),String(candidate));
      live=live.map(optionValue);
      const values=unique([...potential.values.map(optionValue),...live,...(value===null?[]:[value])]);
      const permitted=option=>live.some(v=>same(v,option))||empty(option)&&!liveFuelCapacityFields.has(field);
      d.options=values.map(option=>{
        const allowed=permitted(option);
        return{value:option,label:labels.get(option)??String(option),disabled:!allowed,...(!allowed?{reason:'Unavailable for the current tech level, hull, ship users, or preceding selection.'}:{}),...(same(option,value)?{selected:true}:{} )};
      });
      d.eligibility={valid:permitted(value),source:raw.validation?.formula1??null};
      if(value!==null&&!d.eligibility.valid){d.status='incompatible';d.reason='The current selection is retained but does not satisfy its live source eligibility.';}
      if(potential.issues.length)catalogueIssues.push({field,messages:potential.issues});
    }
    if(raw.validation?.type==='custom') {
      const result=w.formula(raw.validation.formula1,'Main');
      d.validation={valid:result===true||result===1};
      if(!d.validation.valid){d.status='invalid';d.reason=isFormulaError(result)?`Source input check ${result.code}: ${result.detail??''}`:'This value does not satisfy its current source constraints.';}
    }
    if(raw.cell==='D4'||raw.cell==='G4') {
      d.type='number';delete d.options;d.min=5;d.max=raw.cell==='D4'?30:2000;d.step=1;
      if(typeof value!=='number'||value<d.min||value>d.max||!Number.isInteger(value)){d.status='invalid';d.reason=`Enter a whole number from ${d.min} to ${d.max}.`;}
    }
    resolved.set(field,d);return d;
  }
  function blockView(definition) {
    const controls=definition.fields.map(descriptor),primary=descriptor(definition.primary),raw=rawByField.get(definition.primary);
    const otherOverrides=definition.fields.some(f=>{
      if(f===definition.primary||!own(inputs,f)||empty(inputs[f]))return false;
      const input=rawByField.get(f);
      if(input.defaultMode==='literal')return !same(inputs[f],input.defaultValue);
      if(input.defaultMode==='auto') {
        const automatic=w.formula(input.autoFormula,'Main');
        return isFormulaError(automatic)||!same(inputs[f],automatic);
      }
      return true;
    });
    const present=!empty(primary.value)||otherOverrides||primary.status==='invalid';
    const rowCaption=raw.labelCell?w.cell('Main',raw.labelCell):w.cell('Main',`B${definition.row}`);
    let label=typeof rowCaption==='string'&&!empty(rowCaption)?rowCaption.trim().replace(/:$/,''):raw.label;
    if(typeof primary.value==='string'&&!empty(primary.value)&&!same(label,primary.value))label=`${label}: ${primary.value}`;
    if(definition.family==='weapons-turrets')label=empty(primary.value)?`Mount group ${1+(definition.row-143)/5}`:String(primary.value);
    if(definition.family==='subcraft-carried')label=empty(primary.value)?`Carried craft ${1+(definition.row-228)/5}`:String(primary.value);
    const invalid=controls.find(c=>['invalid','incompatible','review'].includes(c.status));
    const summary=[];
    if(present) {
      const rows=[...new Set(definition.fields.map(f=>rawByField.get(f).row))];
      for(const [column,title,unit]of[['K','Volume','dTons'],['M','Cost','Cr'],['L','Power','power']]){
        const values=rows.map(row=>w.cell('Main',column+row));
        if(values.every(v=>typeof v==='number'&&Number.isFinite(v))){const sum=values.reduce((a,b)=>a+b,0);if(sum)summary.push({label:column==='L'&&sum<0?'Power supplied':title,value:column==='L'&&sum<0?-sum:sum,unit});}
      }
    }
    const neutral=primary.type==='number'?0:primary.type==='checkbox'?false:primary.options?.find(o=>!o.disabled&&empty(o.value))?.value??'None';
    return{id:definition.id,label,present,status:invalid?.status??'checked',reason:invalid?.reason,summary,controls,removeAction:{id:`wb-remove:${encode([definition.id,neutral])}`,label:'Remove option'},source:source(definition.row)};
  }
  const views=new Map([...blockDefinitions].map(([id,d])=>[id,blockView(d)]));
  function familyView(definition) {
    const blocks=definition.blocks.map(id=>views.get(id)),free=definition.blocks.filter(id=>!views.get(id).present),options=[];
    const duplicate=new Set();
    for(const id of free) {
      const b=blockDefinitions.get(id),primary=descriptor(b.primary),raw=rawByField.get(b.primary),view=views.get(id);
      const choices=primary.type==='select'?primary.options.filter(o=>!empty(o.value)):[{value:primary.type==='checkbox'?true:1,label:view.label,disabled:primary.status==='invalid'}];
      for(const option of choices) {
        const context=definition.id==='weapons-bays'||definition.id==='weapons-barbettes'||definition.id==='weapons-ground'?w.cell('Main',`D${b.row}`):'';
        const key=JSON.stringify([option.value,context]);
        if(definition.repeatable&&duplicate.has(key))continue;
        duplicate.add(key);
        const dynamicLabel=raw.labelCell?w.cell('Main',raw.labelCell):null;
        const label=definition.repeatable?`${option.label}${context?` (${context})`:''}`:primary.type==='select'?`${view.label.replace(/:.*$/,'')}: ${option.label}`:view.label;
        const unavailable=option.disabled||typeof dynamicLabel==='string'&&empty(dynamicLabel);
        options.push({value:encode([id,b.primary,option.value]),label,disabled:Boolean(unavailable),...(unavailable?{reason:option.reason??'This source slot is not used by the current ship users.'}:{} )});
      }
    }
    return{id:definition.id,name:definition.name,blocks,emptyLabel:'No options installed.',addAction:{id:`wb-add:${definition.id}`,label:'Add option',options,disabled:free.length===0,reason:free.length===0?'All source slots in this family are occupied.':undefined}};
  }
  const stages=MANIFEST.stages.map(stage=>({id:stage.id,name:stage.name,description:'',controls:(fixedFields.get(stage.id)??[]).map(descriptor),families:[...familyDefinitions.values()].filter(f=>f.stage===stage.id).map(familyView)}));
  if(advancedFields.length)stages.push({id:'advanced-source-inputs',name:'Advanced source inputs',description:'Reserved source cells; no automatic defaults are defined.',controls:[],families:[{id:'advanced-source-inputs',name:'Reserved source overrides',blocks:[{id:'reserved-inputs',label:'Reserved source inputs',present:true,status:'review',reason:'These cells are preserved for source coverage; their behavior is not established.',summary:[],controls:advancedFields.map(descriptor)}]}]});
  return{version:VERSION,source:MODEL.source,coverage:{implemented:['All 927 source input anchors, with automatic defaults and manual overrides.','All original source option tables, with live eligibility and retained incompatible selections.','Ships from 5 to 2,000 displacement tons and TL5–30, subject to component constraints.','Finite source installation slots with atomic add/remove actions.'],notImplemented:['Source TODO items have not been invented or filled with cached results.','The option catalogue alone does not certify every source formula against every referenced rulebook.'],inputCount:MANIFEST.controls.length,describedInputCount:resolved.size,potentialChoiceTraceIssues:catalogueIssues},stages};
}
