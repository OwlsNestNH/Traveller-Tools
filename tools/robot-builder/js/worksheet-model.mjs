// Presentation only. Costs and capacity come from the API's evaluated ledger.
export const worksheetSections = [
  {id:'chassis',label:'Chassis',stage:'chassis',fields:['size']},
  {id:'locomotion',label:'Locomotion',stage:'locomotion',fields:['primary','secondary']},
  {id:'protection',label:'Protection & body',stage:'physical',category:'chassis-modifications',fields:['armourAdded','armourRemoved','resiliency']},
  {id:'manipulators',label:'Manipulators',stage:'physical',category:'manipulator-modification'},
  {id:'default',label:'Default suite',stage:'physical',category:'default-suites'},
  {id:'power',label:'Power',stage:'physical',category:'chassis-modifications',fields:['efficiency','powerPacks']},
  {id:'brain',label:'Robot brain',stage:'brain',fields:['model','bandwidthUpgrade','intellectUpgrade','hardened']},
  {id:'skills',label:'Skill packages',stage:'skills'},
  {id:'equipment',label:'Equipment & adjustments',stage:'physical',category:'slot-cost-options'},
  {id:'weapons',label:'Weapons',stage:'physical',category:'weapons'},
  {id:'finalisation',label:'Finalisation',stage:'finalisation',fields:['removedSlots','priceMode','customPrice']},
];

export function projectWorksheet(view) {
  const ordinary = view.design.kind === 'standard';
  const evaluation = view.evaluation;
  const totals = evaluation.totals || evaluation.previewTotals || null;
  const calculated = ordinary && evaluation.status === 'verified' && !!evaluation.totals;
  const rows = worksheetSections.map(section => ({...section,entries:[],cost:null,slots:null,bandwidth:null}));
  const byId = new Map(rows.map(row=>[row.id,row]));
  if (calculated) {
    const arms = new Set((view.design.selections.physical.manipulators || []).map(arm=>arm.id));
    const groups = {
      chassis:'chassis',secondary:'locomotion',agility:'locomotion','tactical-speed':'locomotion','vehicle-speed':'locomotion',
      armour:'protection','removed-armour':'protection',resiliency:'protection',efficiency:'power','power-packs':'power',
      brain:'brain',bandwidth:'brain',intellect:'brain','removed-slots':'finalisation',
    };
    for (const entry of evaluation.ledger || []) {
      const id = entry.id || '';
      const group = groups[id] || (arms.has(id) || /^base-[12]-removed$/.test(id) ? 'manipulators'
        : id.startsWith('default-') ? 'default'
        : entry.accountingDomain === 'brain-software' ? 'skills'
        : id.startsWith('weapon-') ? 'weapons' : 'equipment');
      byId.get(group).entries.push(entry);
    }
    for (const row of rows) {
      row.cost = row.entries.reduce((n,entry)=>n+entry.cost,0);
      row.slots = row.entries.reduce((n,entry)=>n+entry.slots,0);
      row.bandwidth = row.entries.reduce((n,entry)=>n+(entry.bandwidth || 0),0);
    }
    // Zero-bandwidth package overflow is included by the engine's total, not a
    // separate ledger charge. Keep that consumption visible in the skill row.
    if (totals.bandwidth) byId.get('skills').bandwidth = totals.bandwidth.used - byId.get('brain').bandwidth;
  }
  return {ordinary,calculated,totals,rows,provisional:evaluation.provisional === true || !evaluation.totals && !!evaluation.previewTotals};
}
