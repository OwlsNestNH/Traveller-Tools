import {projectWorksheet} from './worksheet-model.mjs';
import {sourceReference} from './rules-presentation.mjs';

const number = new Intl.NumberFormat(undefined,{maximumFractionDigits:2});
const node = (tag,text,classes) => {const item=document.createElement(tag);if(text!==undefined)item.textContent=text;if(classes)item.className=classes;return item;};
const finite = value => typeof value==='number' && Number.isFinite(value);
const fmt = value => finite(value) ? number.format(value) : '—';
const money = value => finite(value) ? 'Cr '+fmt(value) : '—';

function visible(control,values) {
  const match=rule=>rule.allOf?rule.allOf.every(match):rule.anyOf?rule.anyOf.some(match)
    :rule.oneOf?rule.oneOf.includes(values?.[rule.field])
    :Object.hasOwn(rule,'notEquals')?values?.[rule.field]!==rule.notEquals:values?.[rule.field]===rule.equals;
  return !control.visibleWhen || match(control.visibleWhen);
}
function choicesLabel(choice) {
  return choice.label+(choice.eligibility?.available===false?' (unavailable)':choice.implemented===false?' (not yet implemented)':'');
}
function quickField(view,stageId,key,onSelect) {
  const control=view.catalogue.stages.find(stage=>stage.id===stageId)?.controls.find(item=>item.field===key);
  const values=control?.target==='special'?view.design.special:view.design.selections[stageId];
  if(!control || !visible(control,values))return null;
  const id='worksheet-'+stageId+'-'+key;
  const selected=control.readOnly && Object.hasOwn(control,'derivedValue')?control.derivedValue:values?.[key]??control.default;
  const label=node('label',undefined,'worksheet-field');label.htmlFor=id;
  label.append(node('span',control.label));
  let input;
  if(control.readOnly){input=node('output',control.choices?.find(choice=>choice.id===selected)?.label??String(selected??'Not calculated'));}
  else if(control.type==='number' && (!Number.isFinite(control.max) || (control.max-control.min)/(control.step||1)>1000)){
    input=node('input');input.type='number';input.value=selected??'';
    for(const name of ['min','max','step'])if(control[name]!==undefined)input[name]=control[name];
    input.addEventListener('change',()=>onSelect(stageId,key,input.value===''?null:Number(input.value)));
  } else {
    const choices=control.type==='number'
      ? Array.from({length:Math.floor((control.max-control.min)/(control.step||1))+1},(_,i)=>({id:control.min+i*(control.step||1),label:String(control.min+i*(control.step||1))}))
      : control.choices||[];
    input=node('select');
    for(const choice of choices){const item=node('option',choicesLabel(choice));item.value=String(choice.id);input.append(item);}
    if(!choices.some(choice=>choice.id===selected)){const item=node('option',selected==null?'Choose an option':String(selected)+' · unavailable selection');item.value=selected??'';input.append(item);}
    input.value=selected??'';
    input.addEventListener('change',()=>onSelect(stageId,key,choices.find(choice=>String(choice.id)===input.value)?.id??null));
  }
  input.id=id;input.disabled=view.busy===true;label.append(input);
  return label;
}
function chosen(view,stageId,field,values) {
  const control=view.catalogue.stages.find(stage=>stage.id===stageId)?.controls.find(item=>item.field===field);
  return (values||[]).map(id=>control?.choices?.find(choice=>choice.id===id)?.label||id);
}
function list(items,empty='None fitted') {
  const container=node('div',undefined,'worksheet-installed');
  if(!items.length){container.append(node('span',empty,'worksheet-description'));return container;}
  const draw=values=>{const ul=node('ul');for(const value of values)ul.append(node('li',value));return ul;};
  container.append(draw(items.slice(0,4)));
  if(items.length>4){const details=node('details');details.append(node('summary',`Show ${items.length-4} more`),draw(items.slice(4)));container.append(details);}
  return container;
}
function openButton(section,openStage) {
  const button=node('button','Open →','worksheet-open');button.type='button';
  button.setAttribute('aria-label','Open '+section.label);
  button.addEventListener('click',()=>openStage(section.stage,section.category));return button;
}
function description(view,row,model) {
  const {design}=view,s=design.selections,t=model.totals;
  switch(row.id){
    case 'chassis':return list([t?.slots?`${fmt(t.slots.base)} base slots`:null,'Includes primary locomotion cost'].filter(Boolean));
    case 'locomotion':return list([s.physical.agility?`Agility enhancement: ${s.physical.agility}`:null,s.physical.tacticalSpeed?`Tactical movement adjustment: ${s.physical.tacticalSpeed}`:null,s.physical.vehicleSpeed?'Vehicle-speed movement fitted':null].filter(Boolean),'');
    case 'manipulators':return list((s.physical.manipulators||[]).map((arm,index)=>{const result=t?.manipulators?.find(item=>item.id===arm.id);return `${arm.kind==='base'?'Base arm':'Additional manipulator'} ${index+1} · Size ${arm.size==='chassis'?'matches chassis':arm.size}${result?` · STR ${result.strength} / DEX ${result.dexterity}`:''}`;}),'No manipulators');
    case 'default':return list(chosen(view,'physical','defaultSuite',s.physical.defaultSuite));
    case 'power':return list(chosen(view,'physical','powerMode',[s.physical.powerMode]),'');
    case 'skills':return list([
      ...(s.skills.corePackage!=='none'?chosen(view,'skills','corePackage',[s.skills.corePackage]):[]),
      ...chosen(view,'skills','packages',s.skills.packages),
      ...(s.skills.customPackages||[]).map(item=>'Custom: '+(item.speciality||item.skill||item.id)),
    ],'No skill packages installed');
    case 'equipment':return list(model.calculated?row.entries.map(entry=>entry.label):[
      ...chosen(view,'physical','options',s.physical.options),
      ...(s.physical.optionInstances||[]).map(item=>chosen(view,'physical','options',[item.optionId])[0]),
      ...['verifiedVehicleOptions','externalVehicleOptions','externalWear'].flatMap(key=>(s.physical[key]||[]).map(()=>key==='externalWear'?'External worn equipment':'Vehicle option')),
    ]);
    case 'weapons':return list((s.physical.weapons||[]).map(record=>{
      const control=view.catalogue.stages.find(stage=>stage.id==='physical')?.controls.find(item=>item.type==='weapons');
      return control?.itemFields?.find(item=>item.field==='weaponId')?.choices?.find(item=>item.id===record.weaponId)?.label||record.weaponId;
    }),'No weapons installed');
    default:return null;
  }
}
function specialOverview(view,openStage) {
  const wrapper=node('div',undefined,'worksheet-special');
  wrapper.append(node('p','This robot type uses its own construction sequence. Open a stage for the full controls and source notes.','worksheet-help'));
  const table=node('table',undefined,'worksheet-table worksheet-special-table');
  const head=node('thead'),headRow=node('tr');for(const title of ['Section','Selected construction','Settings']){const th=node('th',title);th.scope='col';headRow.append(th);}head.append(headRow);table.append(head);
  const body=node('tbody');
  for(const stage of view.catalogue.stages){
    const row=node('tr'),heading=node('th',stage.label);heading.scope='row';row.append(heading);
    const selected=[];
    for(const control of stage.controls||[]){const values=control.target==='special'?view.design.special:view.design.selections[stage.id];if(!visible(control,values))continue;const value=control.readOnly?control.derivedValue:values?.[control.field];if(value==null||typeof value==='object')continue;selected.push(`${control.label}: ${control.choices?.find(item=>item.id===value)?.label??value}`);}
    const value=node('td',undefined,'worksheet-specification');value.dataset.label='Selected construction';value.append(list(selected,'Open this stage to review its construction choices.'));row.append(value);
    const action=node('td',undefined,'worksheet-action');action.append(openButton({stage:stage.id,label:stage.label},openStage));row.append(action);body.append(row);
  }
  table.append(body);wrapper.append(table);return wrapper;
}

export function renderWorksheet(view,{select,openStage}) {
  const model=projectWorksheet(view),wrapper=node('div',undefined,'robot-worksheet');
  wrapper.append(node('p','Build here, or open a section for its full settings and rules.','worksheet-help'));
  if(!model.ordinary){wrapper.append(specialOverview(view,openStage));return wrapper;}
  if(!model.calculated)wrapper.append(node('p',model.totals?'Resolve the construction checks to complete these rows. Provisional figures are shown in Live robot stats.':'Totals are not available for this selection. The checks panel explains what needs attention.','worksheet-warning'));
  if(model.provisional)wrapper.append(node('p','Provisional construction figures; review the stated assumptions and exclusions.','worksheet-warning'));
  const table=node('table',undefined,'worksheet-table');table.setAttribute('aria-label','Robot construction worksheet');
  const caption=node('caption','Cost and slot use are grouped from the construction ledger. Bandwidth is a separate software budget.');caption.className='worksheet-caption';table.append(caption);
  const head=node('thead'),heading=node('tr');for(const label of ['Section','Specification','Cost','Slots','BW','Settings']){const th=node('th',label);th.scope='col';heading.append(th);}head.append(heading);table.append(head);
  const body=node('tbody');
  for(const row of model.rows){
    const tr=node('tr');tr.dataset.worksheetSection=row.id;
    const th=node('th',row.label);th.scope='row';tr.append(th);
    const specification=node('td',undefined,'worksheet-specification');specification.dataset.label='Specification';
    for(const key of row.fields||[]){const field=quickField(view,row.stage,key,select);if(field)specification.append(field);}
    const detail=description(view,row,model);if(detail)specification.append(detail);
    tr.append(specification);
    for(const [label,value] of [['Cost',money(row.cost)],['Slots',fmt(row.slots)],['BW',fmt(row.bandwidth)]]){
      const td=node('td',value,'worksheet-number');td.dataset.label=label;tr.append(td);
    }
    const action=node('td',undefined,'worksheet-action');action.append(openButton(row,openStage));tr.append(action);body.append(tr);
  }
  table.append(body);
  const foot=node('tfoot'),total=node('tr');
  const totalLabel=node('th',model.provisional?'Provisional construction cost':'Total construction cost');totalLabel.scope='row';totalLabel.colSpan=2;total.append(totalLabel);
  const t=model.calculated?model.totals:null;
  for(const [label,value] of [['Cost',money(t?.constructionCost??t?.cost)],['Slots',fmt(t?.slots?.used)],['BW',fmt(t?.bandwidth?.used)]]){const cell=node('td',value,'worksheet-number');cell.dataset.label=label;total.append(cell);}
  const review=node('td',undefined,'worksheet-action');review.append(openButton({stage:'finalisation',label:'Finalisation'},openStage));total.append(review);foot.append(total);table.append(foot);wrapper.append(table);
  const notes=node('details',undefined,'worksheet-notes');notes.append(node('summary','About these figures'));
  notes.append(node('p','Chassis cost includes primary locomotion. Base arms and default-suite items can be included at no extra charge. Negative slot use records capacity released by a change. Custom list price is separate from construction cost.'));
  notes.append(node('p','The full Finalisation record itemizes every ledger entry, source reference and outstanding check.'));
  const sources=new Set((view.evaluation.ledger||[]).map(entry=>sourceReference(entry.source)).filter(Boolean));
  if(sources.size)notes.append(node('p',[...sources].join(' · '),'source'));
  wrapper.append(notes);return wrapper;
}
