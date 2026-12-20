/**
 * Static upper bounds for array formulas in Technetium's construction workbook.
 * These rectangles identify possible owners, not computed answers. An evaluator
 * must preserve actual cells and confirm the live array's extent before using a
 * candidate. No exported cached result participates in this analysis.
 */
import {parseFormula} from './formula-runtime.mjs';

const analysedModels = new WeakMap();
const scalar = (constant) => ({rows:1, cols:1, confidence:'exact', ...(constant === undefined ? {} : {constant})});
const unknown = (reason) => ({rows:null, cols:null, confidence:'unknown', reason});
const rank = {exact:0, bounded:1, unknown:2};
const weakest = (...shapes) => shapes.reduce((c,s) => rank[s.confidence]>rank[c] ? s.confidence : c, 'exact');
const known = s => Number.isFinite(s.rows) && Number.isFinite(s.cols);
const bounded = (shape) => known(shape) ? {...shape, confidence:'bounded'} : shape;

function position(address) {
  const match=/^\$?([A-Za-z]+)\$?(\d+)?$/.exec(address);
  if(!match) return null;
  return {col:[...match[1].toUpperCase()].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0), row:match[2]?Number(match[2]):null};
}

function broadcast(...shapes) {
  if(!shapes.length) return scalar();
  if(shapes.some(s=>!known(s))) return unknown(shapes.find(s=>!known(s)).reason);
  return {rows:Math.max(...shapes.map(s=>s.rows)), cols:Math.max(...shapes.map(s=>s.cols)), confidence:weakest(...shapes)};
}

function union(...shapes) {
  const result=broadcast(...shapes);
  if(!known(result)) return result;
  const different=shapes.some(s=>s.rows!==result.rows || s.cols!==result.cols);
  return different ? bounded(result) : result;
}

function analyse(model) {
  if(analysedModels.has(model)) return analysedModels.get(model);
  const names=new Map(Object.entries(model.names??{}).map(([name,definition])=>[name.toLowerCase(),definition]));
  const asts=new Map(), issues=[], activeNames=new Set();
  const ast=formula=>{
    if(!asts.has(formula)) asts.set(formula,parseFormula(formula));
    return asts.get(formula);
  };

  function shape(node,sheet,env={}) {
    if(!node) return scalar(null);
    switch(node.type) {
      case 'literal': return scalar(node.value);
      case 'error': return scalar();
      case 'unary': {
        const value=shape(node.value,sheet,env);
        if(typeof value.constant==='number') return {...value,constant:node.op==='-'?-value.constant:node.op==='%'?value.constant/100:value.constant};
        return value;
      }
      case 'binary': {
        const left=shape(node.left,sheet,env),right=shape(node.right,sheet,env),result=broadcast(left,right);
        if(Object.hasOwn(left,'constant') && Object.hasOwn(right,'constant')) {
          const a=left.constant,b=right.constant;
          if(node.op==='&') result.constant=String(a??'')+String(b??'');
          else if(typeof a==='number' && typeof b==='number') {
            const n={'+':()=>a+b,'-':()=>a-b,'*':()=>a*b,'/':()=>a/b,'^':()=>a**b}[node.op]?.();
            if(Number.isFinite(n)) result.constant=n;
          }
        }
        return result;
      }
      case 'ref': {
        // A direct cell reference reads its scalar anchor value. A range is a
        // matrix even if one of its cells happens to own a separate spill.
        if(!node.end) return scalar();
        const a=position(node.start),b=position(node.end),data=model.sheets[node.sheet??sheet];
        if(!a||!b||!data) return unknown('Unresolved reference range');
        return {rows:(b.row??data.rows)-(a.row??1)+1,cols:b.col-a.col+1,confidence:'exact'};
      }
      case 'name': {
        const key=node.name.toLowerCase();
        if(Object.hasOwn(env,key)) return env[key];
        if(!names.has(key)) return unknown(`Unknown named expression ${node.name}`);
        if(activeNames.has(key)) return unknown(`Recursive named expression ${node.name}`);
        activeNames.add(key);
        let result;
        try { result=shape(ast(names.get(key)),sheet,env); }
        finally { activeNames.delete(key); }
        return result;
      }
      case 'array': {
        let rows=0,cols=0,confidence='exact';
        for(const row of node.rows) {
          const segments=row.map(n=>shape(n,sheet,env));
          if(segments.some(s=>!known(s))) return unknown('Array-literal segment has unknown shape');
          rows+=Math.max(1,...segments.map(s=>s.rows));
          cols=Math.max(cols,segments.reduce((sum,s)=>sum+s.cols,0));
          confidence=weakest({confidence},...segments);
        }
        return {rows,cols,confidence};
      }
      case 'call': return call(node,sheet,env);
      default: return unknown(`Unsupported AST node ${node.type}`);
    }
  }

  function invoke(lambda,args,sheet,env) {
    if(lambda?.type!=='call'||lambda.name!=='LAMBDA') return unknown('Unresolved LAMBDA');
    const local={...env};
    for(let i=0;i<lambda.args.length-1;i++) {
      const parameter=lambda.args[i];
      if(parameter.type!=='name') return unknown('Non-name LAMBDA parameter');
      local[parameter.name.toLowerCase()]=args[i]??scalar(null);
    }
    return shape(lambda.args.at(-1),sheet,local);
  }

  // An equality against a scalar can select at most the largest multiplicity
  // among fixed literal headers. This proves, for example, that choosing one
  // of Commercial/Military cannot spill a two-column crew table into its label
  // column. Only true model literals participate; formula/cached values do not.
  function literalVector(node,sheet) {
    if(node?.type==='name') {
      const definition=names.get(node.name.toLowerCase());
      if(definition) {
        const resolved=ast(definition);
        if(resolved.type==='ref') return literalVector(resolved,sheet);
      }
      return null;
    }
    if(node?.type!=='ref'||!node.end) return null;
    const data=model.sheets[node.sheet??sheet],a=position(node.start),b=position(node.end);
    if(!data||!a||!b||!a.row||!b.row) return null;
    const rows=b.row-a.row+1,cols=b.col-a.col+1;
    if((rows!==1&&cols!==1)||rows*cols>10000) return null;
    const values=[];
    for(let row=a.row;row<=b.row;row++) for(let col=a.col;col<=b.col;col++) {
      let label='',n=col;
      for(;n>0;n=Math.floor((n-1)/26)) label=String.fromCharCode(65+(n-1)%26)+label;
      const cell=label+row;
      if(Object.hasOwn(data.formulas??{},cell)||!Object.hasOwn(data.values??{},cell)) return null;
      values.push(data.values[cell]);
    }
    // Blank, mixed-type, and boolean comparisons have coercion subtleties that
    // are unnecessary for the inspected header tables; leave those unrefined.
    const type=typeof values[0];
    if(!['string','number'].includes(type)||values.some(v=>typeof v!==type||v===''||(type==='number'&&!Number.isFinite(v)))) return null;
    const frequencies=new Map();
    for(const value of values) {
      const key=type==='string'?value.toLowerCase():value;
      frequencies.set(key,(frequencies.get(key)??0)+1);
    }
    return {rows,cols,maximumMatches:Math.max(...frequencies.values())};
  }

  function equalityMaskBound(node,sheet,env) {
    if(node?.type==='call'&&node.name==='ARRAYFORMULA') return equalityMaskBound(node.args[0],sheet,env);
    if(node?.type!=='binary'||node.op!=='=') return null;
    for(const [vector,other] of [[node.left,node.right],[node.right,node.left]]) {
      const literals=literalVector(vector,sheet),otherShape=shape(other,sheet,env);
      if(literals&&otherShape.rows===1&&otherShape.cols===1) return literals;
    }
    return null;
  }

  function call(node,sheet,env) {
    const {name,args}=node;
    const arg=i=>shape(args[i],sheet,env);
    if(name==='LET') {
      const local={...env};
      for(let i=0;i<args.length-1;i+=2) {
        if(args[i]?.type!=='name') return unknown('Non-name LET binding');
        local[args[i].name.toLowerCase()]=shape(args[i+1],sheet,local);
      }
      return shape(args.at(-1),sheet,local);
    }
    if(name==='LAMBDA') return {...scalar(),lambda:node};
    if(name==='IF') return union(arg(0),arg(1),arg(2));
    if(name==='IFNA'||name==='IFERROR') return union(arg(0),arg(1));
    if(name==='ARRAYFORMULA') return arg(0);
    if(name==='FILTER') {
      const source=arg(0),result=bounded(source);
      if(!known(source)) return result;
      for(const mask of args.slice(1)) {
        const bound=equalityMaskBound(mask,sheet,env);
        if(!bound) continue;
        if(bound.rows===1&&bound.cols===source.cols) result.cols=Math.min(result.cols,bound.maximumMatches);
        else if(bound.cols===1&&bound.rows===source.rows) result.rows=Math.min(result.rows,bound.maximumMatches);
      }
      return result;
    }
    if(name==='UNIQUE') return bounded(arg(0));
    if(name==='SORT') return arg(0);
    if(name==='TRANSPOSE') {const s=arg(0);return known(s)?{rows:s.cols,cols:s.rows,confidence:s.confidence}:s;}
    if(name==='FLATTEN') {
      const shapes=args.map((_,i)=>arg(i));
      return shapes.every(known)?{rows:shapes.reduce((n,s)=>n+s.rows*s.cols,0),cols:1,confidence:weakest(...shapes)}:unknown('FLATTEN argument has unknown shape');
    }
    if(name==='MAP') return broadcast(...args.slice(0,-1).map((_,i)=>arg(i)));
    if(name==='SCAN') return arg(1);
    if(name==='BYROW') {const s=arg(0);return known(s)?{rows:s.rows,cols:1,confidence:s.confidence}:s;}
    if(name==='BYCOL') {const s=arg(0);return known(s)?{rows:1,cols:s.cols,confidence:s.confidence}:s;}
    if(name==='QUERY') {
      const query=arg(1).constant;
      return typeof query==='string'&&/^select\s+\*\s+where\s+col1\s+is\s+not\s+null$/i.test(query.trim()) ? bounded(arg(0)) : unknown('QUERY shape is outside the inspected query form');
    }
    if(name==='VLOOKUP') return broadcast(arg(0),arg(2));
    if(name==='COUNTIF'||name==='SUMIF') return arg(1);
    if(name==='INDEX') {
      const source=arg(0),row=arg(1),col=arg(2),r=row.constant??1,c=col.constant??1;
      if((!Object.hasOwn(row,'constant')&&args.length>1)||(!Object.hasOwn(col,'constant')&&args.length>2)) return bounded(source);
      if(r!==0&&c!==0) return scalar();
      if(!known(source)) return source;
      return {rows:r===0?source.rows:1,cols:c===0?source.cols:1,confidence:source.confidence};
    }
    if(['SUM','MIN','MAX','AND','OR','TEXTJOIN','ROWS','COLUMNS','REDUCE'].includes(name)) return scalar();
    if(['ABS','SQRT','VALUE','INT','N','NOT','ROUND','ROUNDUP','ROUNDDOWN','MOD','TEXT','CHAR','LEN','LEFT','RIGHT','REPT','REGEXMATCH','REGEXREPLACE','REGEXEXTRACT','ISBLANK','ISTEXT','ISNUMBER','ISERROR'].includes(name)) return broadcast(...args.map((_,i)=>arg(i)));
    if(name==='INDIRECT') {
      const reference=arg(0).constant;
      return typeof reference==='string'?shape(ast(reference),sheet,env):unknown('Dynamic INDIRECT target');
    }
    if(name==='SEQUENCE'||name==='MAKEARRAY') {
      const rows=arg(0).constant,cols=arg(1).constant??1;
      return Number.isInteger(rows)&&rows>0&&Number.isInteger(cols)&&cols>0?{rows,cols,confidence:'exact'}:unknown('Array dimensions depend on an input');
    }
    if(name==='HSTACK'||name==='VSTACK') {
      const shapes=args.map((_,i)=>arg(i));
      if(!shapes.every(known)) return unknown('Stack argument has unknown shape');
      return {rows:name==='HSTACK'?Math.max(...shapes.map(s=>s.rows)):shapes.reduce((n,s)=>n+s.rows,0),cols:name==='VSTACK'?Math.max(...shapes.map(s=>s.cols)):shapes.reduce((n,s)=>n+s.cols,0),confidence:weakest(...shapes)};
    }
    const definition=names.get(name.toLowerCase());
    if(definition) return invoke(ast(definition),args.map((_,i)=>arg(i)),sheet,env);
    const local=env[name.toLowerCase()];
    if(local?.lambda) return invoke(local.lambda,args.map((_,i)=>arg(i)),sheet,env);
    return unknown(`Unsupported shape function ${name}`);
  }

  const spills={};
  for(const [sheet,data] of Object.entries(model.sheets)) {
    const candidates=[];
    for(const [anchor,formula] of Object.entries(data.formulas??{})) {
      const explicit=data.arrays?.[anchor]?.range;
      let declared;
      if(explicit) {
        const [first,last=first]=explicit.replaceAll('$','').split(':');
        declared={anchor,start:position(first),end:position(last),confidence:'explicit',declaredRange:explicit};
      }
      let result;
      try { result=shape(ast(formula),sheet); }
      catch(error) { issues.push({sheet,anchor,code:'shape-parse',message:error.message});if(declared)candidates.push(declared);continue; }
      if(!known(result)) { issues.push({sheet,anchor,code:'shape-unknown',message:result.reason});if(declared)candidates.push(declared);continue; }
      if(result.rows<1||result.cols<1) { issues.push({sheet,anchor,code:'shape-invalid'});if(declared)candidates.push(declared);continue; }
      const start=position(anchor),end={col:start.col+result.cols-1,row:start.row+result.rows-1};
      if(declared) {
        // Google exports sometimes declare only the anchor of a dynamic array.
        // Preserve that provenance, but do not let a singleton declaration hide
        // formula-derived followers (for example Fuel!F31 from Fuel!F30).
        const expanded=start.col<declared.start.col||start.row<declared.start.row||end.col>declared.end.col||end.row>declared.end.row;
        candidates.push({...declared,
          start:{col:Math.min(start.col,declared.start.col),row:Math.min(start.row,declared.start.row)},
          end:{col:Math.max(end.col,declared.end.col),row:Math.max(end.row,declared.end.row)},
          confidence:expanded?'bounded':'explicit'});
        continue;
      }
      if(result.rows===1&&result.cols===1) continue;
      candidates.push({anchor,start,end,confidence:result.confidence});
    }
    spills[sheet]=candidates;
  }
  const result={spills,issues};
  analysedModels.set(model,result);
  return result;
}

/** Upper-bound rectangles only. Actual array values determine ownership. */
export function potentialSpills(model) { return analyse(model).spills; }

/** Diagnostics for uncovered static shapes; useful for catalogue/runtime gates. */
export function inspectPotentialSpills(model) { return analyse(model); }
