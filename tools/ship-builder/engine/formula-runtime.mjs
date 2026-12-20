import {potentialSpills} from './workbook-spills.mjs';

/**
 * Small, deterministic spreadsheet runtime for the inspected construction model.
 * Formulas are parsed into an allow-listed AST. No eval, Function, network access,
 * cached workbook answers, or execution of spreadsheet scripts is involved.
 */
export class FormulaError {
  constructor(code, detail = '') { this.code = code; this.detail = detail; }
  toString() { return this.code; }
  toJSON() { return {error: this.code, detail: this.detail}; }
}
export const isFormulaError = value => value instanceof FormulaError;
const fail = (code, detail) => new FormulaError(code, detail);
const isArray = Array.isArray;
const matrix = value => isArray(value) ? value : [[value]];
const scalar = value => isArray(value) ? value[0]?.[0] ?? null : value;
const flatten = value => isArray(value) ? value.flat(Infinity) : [value];
const text = value => value == null ? '' : isFormulaError(value) ? value.code : typeof value === 'boolean' ? (value ? 'TRUE' : 'FALSE') : String(value);
function number(value) {
  value = scalar(value);
  if (isFormulaError(value)) return value;
  if (value == null || value === '') return 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : fail('#VALUE!', `Expected a number; received ${text(value).slice(0,80)}.`);
}
function truth(value) {
  value = scalar(value);
  if (isFormulaError(value)) return value;
  if (value == null || value === '' || value === false) return false;
  if (typeof value === 'string' && /^(true|false)$/i.test(value)) return /^true$/i.test(value);
  const n = number(value); return isFormulaError(n) ? fail('#VALUE!', 'Expected a boolean.') : n !== 0;
}
function size(value) { return isArray(value) ? [value.length, Math.max(0,...value.map(row=>row.length))] : [1,1]; }
function lift(fn, ...values) {
  if (!values.some(isArray)) return fn(...values);
  const shapes=values.map(size), rows=Math.max(...shapes.map(s=>s[0])), cols=Math.max(...shapes.map(s=>s[1]));
  if (shapes.some(([r,c])=>(r!==1&&r!==rows)||(c!==1&&c!==cols))) return fail('#N/A','Array dimensions do not agree.');
  if(rows*cols>300000) return fail('#LIMIT!','Array exceeds calculation limits.');
  return Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>fn(...values.map((v,i)=>isArray(v)?v[shapes[i][0]===1?0:r]?.[shapes[i][1]===1?0:c]??null:v))));
}
function numeric(fn,...values) { return lift((...v)=>{const n=v.map(number), e=n.find(isFormulaError);if(e)return e;const result=fn(...n);return Number.isFinite(result)?result:fail('#NUM!','Non-finite numeric result.');},...values); }
const compare=(a,b)=>{
  if(a==null)a=typeof b==='string'?'':0;if(b==null)b=typeof a==='string'?'':0;
  if(typeof a==='string'&&typeof b==='string'){a=a.toLowerCase();b=b.toLowerCase();}
  if(typeof a!==typeof b) return typeof a==='number'?-1:typeof b==='number'?1:typeof a==='boolean'?1:-1;
  return a===b?0:a<b?-1:1;
};
const colNumber = label => [...label.toUpperCase()].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0);
export function columnLabel(n) { let out='';for(;n>0;n=Math.floor((n-1)/26))out=String.fromCharCode(65+(n-1)%26)+out;return out; }
function address(a) { const m=/^\$?([A-Za-z]+)\$?(\d+)?$/.exec(a);if(!m)throw new Error(`Invalid cell ${a}`);return {col:colNumber(m[1]),row:m[2]?Number(m[2]):null}; }
const cellKey=(c,r)=>columnLabel(c)+r;

function tokenize(input) {
  let i=0; const tokens=[]; const source=input.startsWith('=')?input.slice(1):input;
  while(i<source.length) {
    if(/\s/.test(source[i])){i++;continue;}
    const start=i,c=source[i];
    if(c==='"'||c==="'") {
      i++;let value='',closed=false;
      while(i<source.length){if(source[i]===c){if(source[i+1]===c){value+=c;i+=2;}else{i++;closed=true;break;}}else value+=source[i++];}
      if(!closed)throw new SyntaxError(`Unterminated string at ${start}`);
      tokens.push({type:c==='"'?'string':'quoted',value});continue;
    }
    const numericMatch=/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(source.slice(i));
    if(numericMatch){i+=numericMatch[0].length;tokens.push({type:'number',value:Number(numericMatch[0])});continue;}
    const name=/^[A-Za-z_$][A-Za-z0-9_.$]*/.exec(source.slice(i));
    if(name){i+=name[0].length;tokens.push({type:'id',value:name[0].replace(/^_xlfn\./i,'').replace(/^_xlpm\./i,'')});continue;}
    const error=/^#(?:N\/A|REF!|VALUE!|DIV\/0!|NAME\?|NUM!|NULL!)/i.exec(source.slice(i));
    if(error){i+=error[0].length;tokens.push({type:'error',value:error[0]});continue;}
    const op=/^(?:<>|<=|>=|[+\-*/^&%=<>(),;:{}!])/.exec(source.slice(i));
    if(op){i+=op[0].length;tokens.push({type:op[0],value:op[0]});continue;}
    throw new SyntaxError(`Unexpected formula character at ${i}: ${source.slice(i,i+20)}`);
  }
  tokens.push({type:'eof'});return tokens;
}
const precedence={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
export function parseFormula(source) {
  const tokens=tokenize(source);let p=0;
  const peek=()=>tokens[p],take=()=>tokens[p++];
  const require=type=>{const t=take();if(t.type!==type)throw new SyntaxError(`Expected ${type}, got ${t.type}`);return t;};
  function expr(min=0) {
    let node=atom();
    while(peek().type==='%'){take();node={type:'unary',op:'%',value:node};}
    while((precedence[peek().type]??-1)>=min){const op=take().type;node={type:'binary',op,left:node,right:expr(precedence[op]+(op==='^'?0:1))};}
    return node;
  }
  function atom() {
    const t=take();
    if(['number','string'].includes(t.type))return {type:'literal',value:t.value};
    if(t.type==='error')return {type:'error',code:t.value};
    if(t.type==='+'||t.type==='-')return {type:'unary',op:t.type,value:expr(5)};
    if(t.type==='('){const n=expr();require(')');return n;}
    if(t.type==='{'){
      const rows=[[]];
      while(peek().type!=='}'){
        rows.at(-1).push(expr());
        if(peek().type===','){take();continue;}
        if(peek().type===';'){take();rows.push([]);continue;}
        if(peek().type!=='}')throw new SyntaxError('Expected array separator.');
      }
      require('}');return {type:'array',rows};
    }
    if(t.type==='id'||t.type==='quoted'){
      if(peek().type==='('){
        take();const args=[];
        if(peek().type!==')')while(true){
          args.push([',',')'].includes(peek().type)?{type:'literal',value:null}:expr());
          if(peek().type===','){take();continue;}break;
        }
        require(')');return {type:'call',name:t.value.toUpperCase(),args};
      }
      let sheet=null,start=t.value;
      if(peek().type==='!'){take();sheet=start;start=take().value;}
      let end=null;
      if(peek().type===':'){take();end=take().value;}
      if(sheet||end||/^\$?[A-Za-z]{1,3}\$?\d+$/.test(start))return {type:'ref',sheet,start:start.replaceAll('$',''),end:end?.replaceAll('$','')};
      if(/^(TRUE|FALSE)$/i.test(start))return {type:'literal',value:/^TRUE$/i.test(start)};
      return {type:'name',name:start};
    }
    throw new SyntaxError(`Unexpected token ${t.type}`);
  }
  const ast=expr();require('eof');return ast;
}

function formatNumber(value,pattern) {
  const n=number(value);if(isFormulaError(n))return n;
  const sections=text(pattern).split(/;(?=(?:[^"]*"[^"]*")*[^"]*$)/);
  let selected=sections[0]??'';let conditional=false,matched=false;
  for(const s of sections){const m=/^\[([<>=]+)(-?\d+(?:\.\d+)?)\]/.exec(s);if(m){conditional=true;const v=Number(m[2]);const good={'=':n===v,'>':n>v,'<':n<v,'>=':n>=v,'<=':n<=v,'<>':n!==v}[m[1]];if(good){selected=s.slice(m[0].length);matched=true;break;}}else if(conditional&&!matched){selected=s;break;}}
  if(!conditional){selected=n>0?sections[0]:n<0?(sections[1]??sections[0]):(sections[2]??sections[0]);}
  if(!selected)return '';
  const literals=[];let skeleton=selected.replace(/"([^"]*)"/g,(_,s)=>{literals.push(s);return `\u0001${literals.length-1}\u0001`;});
  const m=/[#0,]+(?:\.[#0]+)?/.exec(skeleton);
  if(!m)return skeleton.replace(/\u0001(\d+)\u0001/g,(_,i)=>literals[i]);
  const decimals=(m[0].split('.')[1]??''), min=(decimals.match(/0/g)??[]).length,max=decimals.length;
  const v=skeleton.includes('%')?n*100:n;
  const formatted=new Intl.NumberFormat('en-US',{minimumFractionDigits:Math.min(min,20),maximumFractionDigits:Math.min(max,20),useGrouping:m[0].includes(',')}).format(v);
  return skeleton.replace(m[0],formatted).replace(/\u0001(\d+)\u0001/g,(_,i)=>literals[i]);
}
function criterion(value,rule) {
  if(isFormulaError(value)||isFormulaError(rule))return false;
  if(typeof rule!=='string')return compare(value,rule)===0;
  const match=/^(<>|>=|<=|>|<|=)(.*)$/.exec(rule);
  if(match){const rhs=match[2]!==''&&Number.isFinite(Number(match[2]))?Number(match[2]):match[2],c=compare(value,rhs);return {'<>':c!==0,'>=':c>=0,'<=':c<=0,'>':c>0,'<':c<0,'=':c===0}[match[1]];}
  if(/[?*~]/.test(rule)){
    let rx='';for(let i=0;i<rule.length;i++){const c=rule[i];if(c==='~'&&i+1<rule.length){rx+=rule[++i].replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}else rx+=c==='*'?'.*':c==='?'?'.':c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
    return new RegExp(`^${rx}$`,'i').test(text(value));
  }
  return compare(value,rule)==0;
}

export function createWorkbook(model,{inputs={},corrections={},maxSteps=2000000}={}) {
  const sheets=model.sheets,names=new Map(Object.entries(model.names??{}).map(([k,v])=>[k.toLowerCase(),v]));
  const cache=new Map(), asts=new Map(), pending=new Set(), failures=new Map(),spills=new Map(),owners=new Map();let steps=0,operationSteps=0,operationDepth=0;
  const tick=()=>{steps++;return ++operationSteps>maxSteps;};
  const operation=fn=>{if(operationDepth++===0)operationSteps=0;try{return fn();}finally{operationDepth--;}};
  const inputMap=new Map(Object.entries(inputs)), correctionMap=new Map(Object.entries(corrections));
  const candidates=potentialSpills(model);
  for(const [sheet,data] of Object.entries(sheets)){
    const list=[];
    for(const [anchor,meta] of Object.entries(data.arrays??{})){
      const r=typeof meta==='string'?meta:meta.range;if(!r)continue;
      const [start,end=start]=r.replaceAll('$','').split(':'),a=address(start),b=address(end);
      list.push({anchor,a,b,kind:meta.kind});
    }
    owners.set(sheet,list);
  }
  function ast(formula){if(!asts.has(formula)){try{asts.set(formula,parseFormula(formula));}catch(error){asts.set(formula,fail('#PARSE!',error.message));}}return asts.get(formula);}
  function fullCell(sheet,cell) {
    cell=cell.replaceAll('$','').toUpperCase();const key=`${sheet}!${cell}`;
    if(cache.has(key))return cache.get(key);
    if(!sheets[sheet])return fail('#REF!',`Unknown sheet ${sheet}.`);
    if(pending.has(key))return fail('#CYCLE!',`Circular dependency at ${key}.`);
    if(tick())return fail('#LIMIT!','Calculation step limit exceeded.');
    pending.add(key);
    let result;
    if(correctionMap.has(key)){const correction=correctionMap.get(key);result=typeof correction==='function'?correction(api):typeof correction==='string'&&correction.startsWith('=')?evaluate(ast(correction),sheet,{}):correction;}
    else if(inputMap.has(key))result=inputMap.get(key);
    else if(Object.hasOwn(sheets[sheet].formulas??{},cell))result=evaluate(ast(sheets[sheet].formulas[cell]),sheet,{});
    else {
      const pos=address(cell),owned=(owners.get(sheet)??[]).find(o=>o.anchor!==cell&&pos.col>=o.a.col&&pos.col<=o.b.col&&pos.row>=o.a.row&&pos.row<=o.b.row);
      if(owned){const origin=address(owned.anchor),array=fullCell(sheet,owned.anchor);result=isFormulaError(array)?array:isArray(array)?array[pos.row-origin.row]?.[pos.col-origin.col]??null:null;}
      else if(spills.has(key)){const {anchor,row,col}=spills.get(key),array=fullCell(sheet,anchor);result=isArray(array)?array[row]?.[col]??null:null;}
      else if(Object.hasOwn(sheets[sheet].values??{},cell))result=sheets[sheet].values[cell];
      else {
        result=null;
        for(const possible of candidates[sheet]??[]){
          if(possible.anchor===cell||pending.has(`${sheet}!${possible.anchor}`))continue;
          const a=possible.start,b=possible.end;
          if(pos.col<a.col||pos.col>b.col||pos.row<a.row||pos.row>b.row)continue;
          const origin=address(possible.anchor),array=fullCell(sheet,possible.anchor),r=pos.row-origin.row,c=pos.col-origin.col;
          if(isArray(array)&&r>=0&&r<array.length&&c>=0&&c<(array[r]?.length??0)){result=array[r][c];break;}
        }
      }
    }
    pending.delete(key);cache.set(key,result);
    if(isArray(result)){
      const pos=address(cell);for(let r=0;r<result.length;r++)for(let c=0;c<result[r].length;c++){if(r||c){const target=`${sheet}!${cellKey(pos.col+c,pos.row+r)}`;spills.set(target,{anchor:cell,row:r,col:c});if(cache.get(target)===null)cache.delete(target);}}
    }
    if(isFormulaError(result))failures.set(`${key}:${result.code}`,{sheet,cell,code:result.code,detail:result.detail});
    return result;
  }
  function cell(sheet,ref){return scalar(fullCell(sheet,ref));}
  function range(sheet,start,end=start){
    const data=sheets[sheet];if(!data)return fail('#REF!',`Unknown sheet ${sheet}.`);
    const a=address(start),b=address(end),r1=a.row??1,r2=b.row??data.rows;
    if(r2<r1||b.col<a.col||((r2-r1+1)*(b.col-a.col+1)>300000))return fail('#REF!','Invalid or excessive range.');
    return Array.from({length:r2-r1+1},(_,r)=>{const row=new Array(b.col-a.col+1);for(let c=0;c<row.length;c++)Object.defineProperty(row,c,{enumerable:true,configurable:true,get:()=>cell(sheet,cellKey(a.col+c,r1+r))});return row;});
  }
  function evaluate(node,sheet,env) {
    if(isFormulaError(node))return node;
    if(tick())return fail('#LIMIT!','Calculation step limit exceeded.');
    switch(node.type){
      case 'literal':return node.value;
      case 'error':return fail(node.code);
      case 'ref':return node.end?range(node.sheet??sheet,node.start,node.end):cell(node.sheet??sheet,node.start);
      case 'name':{
        const name=node.name.toLowerCase();if(Object.hasOwn(env,name))return env[name];
        if(!names.has(name))return fail('#NAME?',`Unknown name ${node.name}.`);
        return evaluate(ast(names.get(name)),sheet,env);
      }
      case 'array':{
        const result=[];
        for(const row of node.rows){const segments=row.map(n=>matrix(evaluate(n,sheet,env))),height=Math.max(...segments.map(a=>a.length));
          if(segments.some(a=>a.length!==height))return fail('#VALUE!','Array literal row heights differ.');
          for(let r=0;r<height;r++)result.push(segments.flatMap(a=>a[r]));
        }
        if(result.some(r=>r.length!==result[0].length))return fail('#VALUE!','Array literal column widths differ.');
        return result;
      }
      case 'unary':{const v=evaluate(node.value,sheet,env);return numeric(n=>node.op==='-'?-n:node.op==='%'?n/100:n,v);}
      case 'binary':{
        const l=evaluate(node.left,sheet,env),r=evaluate(node.right,sheet,env);
        if(node.op==='&')return lift((a,b)=>isFormulaError(a)?a:isFormulaError(b)?b:text(a)+text(b),l,r);
        if(['=','<>','<','>','<=','>='].includes(node.op))return lift((a,b)=>{if(isFormulaError(a))return a;if(isFormulaError(b))return b;const c=compare(a,b);return {'=':c===0,'<>':c!==0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[node.op];},l,r);
        if(node.op==='/')return lift((a,b)=>{const x=number(a),y=number(b);return isFormulaError(x)?x:isFormulaError(y)?y:y===0?fail('#DIV/0!'):x/y;},l,r);
        return numeric((a,b)=>({'+':()=>a+b,'-':()=>a-b,'*':()=>a*b,'^':()=>a**b}[node.op])(),l,r);
      }
      case 'call':return call(node.name,node.args,sheet,env);
      default:return fail('#PARSE!','Unknown AST node.');
    }
  }
  function invoke(lambda,args) {
    if(!lambda?.lambda)return fail('#VALUE!','Expected a LAMBDA.');
    if(args.length!==lambda.params.length)return fail('#N/A','LAMBDA argument count mismatch.');
    return evaluate(lambda.body,lambda.sheet,{...lambda.env,...Object.fromEntries(lambda.params.map((p,i)=>[p,args[i]]))});
  }
  function call(name,args,sheet,env) {
    const ev=n=>evaluate(n,sheet,env),arg=i=>args[i]?ev(args[i]):null;
    if(name==='IF'){
      const condition=arg(0);
      if(!isArray(condition)){const b=truth(condition);return isFormulaError(b)?b:arg(b?1:2);}
      const yes=arg(1),no=arg(2);return lift((c,a,b)=>{const t=truth(c);return isFormulaError(t)?t:t?a:b;},condition,yes,no);
    }
    if(name==='IFERROR'||name==='IFNA'){
      const value=arg(0),needs=v=>isFormulaError(v)&&(name==='IFERROR'||v.code==='#N/A');
      if(!flatten(value).some(needs))return value;
      const replacement=arg(1);return lift((v,r)=>needs(v)?r:v,value,replacement);
    }
    if(name==='LET'){
      if(args.length<3||args.length%2!==1)return fail('#N/A','Invalid LET arguments.');
      const scope={...env};for(let i=0;i<args.length-1;i+=2){if(args[i].type!=='name')return fail('#NAME?','Invalid LET variable.');scope[args[i].name.toLowerCase()]=evaluate(args[i+1],sheet,scope);}return evaluate(args.at(-1),sheet,scope);
    }
    if(name==='LAMBDA')return {lambda:true,params:args.slice(0,-1).map(n=>n.name?.toLowerCase()),body:args.at(-1),sheet,env};
    if(name==='ARRAYFORMULA')return arg(0);
    if(name==='INDIRECT'){const ref=text(scalar(arg(0)));try{return evaluate(ast(ref),sheet,env);}catch{return fail('#REF!','Invalid indirect reference.');}}
    if(name==='NA')return fail('#N/A');
    if(names.has(name.toLowerCase()))return invoke(evaluate(ast(names.get(name.toLowerCase())),sheet,env),args.map(ev));
    const values=args.map(ev),flat=()=>values.flatMap(flatten),firstError=()=>flat().find(isFormulaError);
    if(name==='ISBLANK')return lift(v=>v===null,values[0]);
    if(name==='ISNUMBER')return lift(v=>typeof v==='number'&&Number.isFinite(v),values[0]);
    if(name==='ISTEXT')return lift(v=>typeof v==='string',values[0]);
    if(name==='N')return lift(v=>isFormulaError(v)?v:typeof v==='number'?v:typeof v==='boolean'?Number(v):0,values[0]);
    if(name==='ISERROR')return lift(isFormulaError,values[0]);
    if(['SUM','MIN','MAX'].includes(name)){
      if(firstError())return firstError();const nums=flat().filter(v=>typeof v==='number'||typeof v==='boolean').map(Number);
      return name==='SUM'?nums.reduce((s,n)=>s+n,0):nums.length?(name==='MIN'?Math.min(...nums):Math.max(...nums)):0;
    }
    if(['AND','OR'].includes(name)){if(firstError())return firstError();const bools=flat().map(truth),e=bools.find(isFormulaError);return e??(name==='AND'?bools.every(Boolean):bools.some(Boolean));}
    if(name==='NOT')return lift(v=>{const b=truth(v);return isFormulaError(b)?b:!b;},values[0]);
    if(['ABS','SQRT','VALUE','INT'].includes(name))return numeric(n=>name==='ABS'?Math.abs(n):name==='SQRT'?Math.sqrt(n):name==='INT'?Math.floor(n):n,values[0]);
    if(['ROUND','ROUNDUP','ROUNDDOWN'].includes(name))return numeric((n,d=0)=>{const factor=10**d;const magnitude=Math.abs(n)*factor;return Math.sign(n)*(name==='ROUND'?Math.round(magnitude):name==='ROUNDUP'?Math.ceil(magnitude-1e-10):Math.floor(magnitude+1e-10))/factor;},values[0],values[1]??0);
    if(name==='MOD')return numeric((a,b)=>((a%b)+b)%b,...values);
    if(name==='VLOOKUP'){
      const [key,table,index,approximate=true]=values;if(isFormulaError(table))return table;
      const rows=matrix(table);
      return lift((search,col)=>{
        if(isFormulaError(search))return search;const idx=number(col);if(isFormulaError(idx))return idx;if(!Number.isInteger(idx)||idx<1||idx>size(rows)[1])return fail('#REF!','VLOOKUP column outside table.');
        let row=rows.find(r=>!isFormulaError(r[0])&&compare(r[0],search)===0);
        if(!row&&truth(approximate)===true){for(const r of rows)if(r[0]!=null&&r[0]!==''&&!isFormulaError(r[0])&&typeof r[0]===typeof search&&compare(r[0],search)<=0)row=r;}
        return row?(row[idx-1]??null):fail('#N/A',`No lookup match for ${text(search).slice(0,80)}.`);
      },key,index);
    }
    if(name==='INDEX'){
      if(isFormulaError(values[0]))return values[0];const table=matrix(values[0]);let row=number(values[1]??1),col=number(values[2]??1);if(values.length===2&&table.length===1){col=row;row=1;}
      if(isFormulaError(row)||isFormulaError(col))return fail('#VALUE!','Invalid INDEX offset.');
      if(row===0)return table.map(r=>col===0?r:[r[col-1]??null]);if(col===0)return [table[row-1]??[]];
      return table[row-1]?.[col-1]??fail('#REF!','INDEX outside range.');
    }
    if(name==='FILTER'){
      const maskError=values.slice(1).flatMap(flatten).find(isFormulaError);if(maskError)return maskError;if(isFormulaError(values[0]))return values[0];let result=matrix(values[0]);
      const masks=values.slice(1).map(matrix),height=result.length,width=size(result)[1];
      if(masks.every(m=>m.length===height&&m.every(r=>r.length===1))){result=result.filter((_,r)=>masks.every(m=>truth(m[r][0])===true));}
      else if(masks.every(m=>m.length===1&&m[0].length===width)){result=result.map(row=>row.filter((_,c)=>masks.every(m=>truth(m[0][c])===true)));}
      else return fail('#N/A','FILTER dimensions do not agree.');
      return result.length&&result[0].length?result:fail('#N/A','FILTER returned no matches.');
    }
    if(name==='TRANSPOSE'){
      if(isFormulaError(values[0]))return values[0];const m=matrix(values[0]);return Array.from({length:size(m)[1]},(_,c)=>m.map(r=>r[c]??null));
    }
    if(name==='FLATTEN')return flat().map(v=>[v]);
    if(name==='UNIQUE'){
      if(isFormulaError(values[0]))return values[0];const seen=new Set();return matrix(values[0]).filter(row=>{const key=JSON.stringify(row);if(seen.has(key))return false;seen.add(key);return true;});
    }
    if(name==='SORT'){
      if(isFormulaError(values[0]))return values[0];const table=matrix(values[0]);let indexed=table.map((row,i)=>({row,i}));
      const specs=values.length<2?[[1,true]]:Array.from({length:Math.ceil((values.length-1)/2)},(_,i)=>[values[1+i*2],values[2+i*2]??false]);
      indexed.sort((a,b)=>{for(const [key,asc]of specs){const av=isArray(key)?key[a.i]?.[0]:a.row[number(key)-1],bv=isArray(key)?key[b.i]?.[0]:b.row[number(key)-1];const diff=compare(av,bv)*(truth(asc)===true?1:-1);if(diff)return diff;}return a.i-b.i;});return indexed.map(x=>x.row);
    }
    if(name==='COUNTIF'||name==='SUMIF'){
      const source=flatten(values[0]),sum=flatten(values[2]??values[0]);
      return lift(rule=>source.reduce((n,v,i)=>criterion(v,rule)?n+(name==='COUNTIF'?1:typeof sum[i]==='number'?sum[i]:0):n,0),values[1]);
    }
    if(name==='MAP'){
      const lambda=values.at(-1);return lift((...items)=>invoke(lambda,items),...values.slice(0,-1));
    }
    if(name==='SCAN'){
      let acc=values[0];return matrix(values[1]).map(row=>row.map(v=>(acc=invoke(values[2],[acc,v]))));
    }
    if(name==='QUERY'){
      if(isFormulaError(values[0]))return values[0];const query=text(scalar(values[1])).trim();
      if(/^select\s+\*\s+where\s+col1\s+is\s+not\s+null$/i.test(query)){const rows=matrix(values[0]).filter(r=>r[0]!==null&&r[0]!=='');return rows.length?rows:fail('#N/A','QUERY returned no rows.');}
      return fail('#UNSUPPORTED!','Query is outside the inspected construction model.');
    }
    if(name==='ROWS')return isFormulaError(values[0])?values[0]:matrix(values[0]).length;
    if(name==='TEXT')return lift(formatNumber,...values);
    if(name==='TEXTJOIN'){
      const delimiter=text(scalar(values[0])),ignore=truth(values[1])===true,items=values.slice(2).flatMap(flatten);const e=items.find(isFormulaError);if(e)return e;
      return items.filter(v=>!ignore||v!==null&&v!=='').map(text).join(delimiter);
    }
    if(name==='CHAR')return lift(v=>{const n=number(v);return isFormulaError(n)?n:n>=1&&n<=0x10ffff?String.fromCodePoint(n):fail('#VALUE!','Invalid character code.');},values[0]);
    if(name==='LEN')return lift(v=>isFormulaError(v)?v:text(v).length,values[0]);
    if(name==='LEFT'||name==='RIGHT')return lift((v,count)=>{const n=number(count??1);if(isFormulaError(v))return v;if(isFormulaError(n)||n<0)return fail('#VALUE!','Invalid text length.');const s=text(v);return name==='LEFT'?s.slice(0,n):n?s.slice(-n):'';},values[0],values[1]??1);
    if(name==='REPT')return lift((v,count)=>{const n=number(count);if(isFormulaError(v))return v;if(isFormulaError(n)||n<0||n*text(v).length>100000)return fail('#VALUE!','Invalid repeat count.');return text(v).repeat(Math.floor(n));},...values);
    if(['REGEXMATCH','REGEXEXTRACT','REGEXREPLACE'].includes(name))return lift((v,pattern,replacement)=>{
      if(isFormulaError(v))return v;if(isFormulaError(pattern))return pattern;
      try {const rx=new RegExp(text(pattern),name==='REGEXREPLACE'?'g':'');if(name==='REGEXMATCH')return rx.test(text(v));if(name==='REGEXREPLACE')return text(v).replace(rx,text(replacement));const m=rx.exec(text(v));return m?m[1]??m[0]:fail('#N/A','No regular-expression match.');}catch(error){return fail('#VALUE!',`Invalid regular expression: ${error.message}`);}
    },values[0],values[1],values[2]??'');
    return fail('#UNSUPPORTED!',`Function ${name} is not implemented.`);
  }
  const api={
    cell:(...args)=>operation(()=>cell(...args)),range:(...args)=>operation(()=>range(...args)),array:(...args)=>operation(()=>fullCell(...args)),
    formula:(source,sheet='Main')=>operation(()=>evaluate(ast(source),sheet,{})),
    name:(name,sheet='Main')=>operation(()=>evaluate({type:'name',name},sheet,{})),
    errors:()=>[...failures.values()],
    stats:()=>({steps,operationSteps,cachedCells:cache.size,parsedFormulas:asts.size}),
    inspectAst:ast,
    evaluateAll:()=>operation(()=>{for(const [sheet,data] of Object.entries(sheets))for(const c of Object.keys(data.formulas??{}))fullCell(sheet,c);return api.errors();})
  };
  return api;
}
