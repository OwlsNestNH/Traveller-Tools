// Presentation only. Controls and ledger entries remain the API's original
// descriptors; this module neither edits a design nor calculates ship rules.
const excludedFields = new Set(['name', 'notes']);
const advancedColumns = new Set(['N', 'O', 'P', 'Q']);

// Keep reserved source values in the model and reference browser, without
// presenting uncertain spreadsheet placeholders as construction controls.
export const isWorksheetStage = stage => stage?.id !== 'advanced-source-inputs' && stage?.rows?.length > 0;

const mainCell = field => {
  const match = /^Main!\$?([A-Z]+)\$?(\d+)$/.exec(String(field ?? ''));
  return match ? {column:match[1], row:Number(match[2])} : null;
};
const rowNumber = value => Number.isInteger(value) && value > 0 ? value : null;
const sourceControls = controls => (controls || []).filter(control => !excludedFields.has(control.field));
const fieldRows = controls => [...new Set(controls.map(control => mainCell(control.field)?.row).filter(Boolean))];
const controlStatus = controls => {
  const statuses = controls.map(control => control.status).filter(Boolean);
  return ['invalid', 'incompatible', 'review'].find(status => statuses.includes(status)) || statuses[0];
};
const controlLabel = controls => [...new Set(controls.map(control => control.label || control.field).filter(Boolean))].join(' / ');

// The source repeats a component name across several columns. Distinguish the
// actual choices in the interface without altering its control descriptors.
export function worksheetControlLabel(row, control) {
  const cell = mainCell(control.field);
  if (!cell) return control.label;
  const labels = {
    'weapons-spinal':{D:'Spinal weapon',I:'Quantity'},
    'weapons-bays':{D:'Bay size',F:'Weapon',I:'Quantity'},
    'weapons-barbettes':{D:'Mount configuration',F:'Weapon',I:'Quantity'},
    'weapons-ground':{D:'Mount configuration',F:'Weapon',I:'Quantity'},
    'weapons-turrets':{D:'Mount configuration',F:'Turret type',I:'Quantity'},
  };
  if (row.familyId === 'weapons-turrets' && cell.row > row.sourceRow) {
    const weapon = 'Weapon ' + (cell.row - row.sourceRow);
    if (cell.column === 'F') return weapon;
    if (cell.column === 'I') return weapon + ' quantity';
    return weapon + ': ' + control.label;
  }
  return labels[row.familyId]?.[cell.column] || control.label;
}

function splitControls(controls) {
  const ordinary = [], advanced = [];
  for (const control of controls) {
    (advancedColumns.has(mainCell(control.field)?.column) ? advanced : ordinary).push(control);
  }
  return {controls:ordinary, advancedControls:advanced};
}

function makeRow({id, label, sourceRow = null, controls = [], ...metadata}) {
  const sourceRows = [...new Set([sourceRow, ...fieldRows(controls)].filter(Boolean))].sort((a, b) => a - b);
  return {
    id, label, sourceRow, sourceRows,
    ...splitControls(controls),
    ledgerEntries:[], present:true, status:controlStatus(controls),
    source:controls[0]?.source, familyId:null, blockId:null, removeAction:undefined,
    ...metadata,
  };
}

function blockRow(stage, family, block) {
  const controls = sourceControls(block.controls);
  const idRow = /-r(\d+)$/.exec(String(block.id ?? ''));
  const sourceRow = rowNumber(block.sourceRow) ?? rowNumber(block.row)
    ?? (idRow ? Number(idRow[1]) : null)
    ?? fieldRows(controls).sort((a, b) => a - b)[0] ?? null;
  return makeRow({
    id:block.id || `${stage.id}-${family.id}-block`,
    label:block.label || family.name || block.id || stage.name,
    sourceRow, controls, kind:'block',
    present:block.present ?? block.installed ?? true,
    status:block.status ?? controlStatus(controls),
    source:block.source ?? controls[0]?.source,
    familyId:family.id, blockId:block.id, removeAction:block.removeAction,
    reason:block.reason, help:block.help, summary:block.summary,
  });
}

function projectStage(stage) {
  const rows = [], fixed = new Map();
  for (const control of sourceControls(stage.controls)) {
    const sourceRow = mainCell(control.field)?.row ?? null;
    const key = sourceRow === null ? `field:${control.field}` : `main:${sourceRow}`;
    let group = fixed.get(key);
    if (!group) {
      group = {id:`${stage.id}-${sourceRow === null ? `field-${control.field}` : `row-${sourceRow}`}`, sourceRow, controls:[]};
      fixed.set(key, group);
    }
    group.controls.push(control);
  }
  for (const group of fixed.values()) {
    rows.push(makeRow({...group, label:controlLabel(group.controls), kind:'controls'}));
  }
  const families = [];
  for (const family of stage.families || []) {
    // Keep add actions available without putting a second copy of the controls
    // into the projection. Every block, including an empty slot, has a row.
    families.push({
      id:family.id, name:family.name || family.label || family.id,
      description:family.description, help:family.help, source:family.source,
      emptyLabel:family.emptyLabel, addAction:family.addAction,
    });
    for (const block of family.blocks || []) rows.push(blockRow(stage, family, block));
  }
  return {id:stage.id, name:stage.name || stage.label || stage.id, description:stage.description || '', source:stage.source, rows, families};
}

function matchingRow(stage, sourceRow) {
  if (!stage || sourceRow === null) return undefined;
  const candidates = stage.rows.filter(row => row.sourceRows.includes(sourceRow));
  if (candidates.length === 1) return candidates[0];
  // A primary row is less ambiguous than a grouped subrow. If neither is
  // unique, retain the result in its own row instead of guessing ownership.
  const primary = candidates.filter(row => row.sourceRow === sourceRow);
  return primary.length === 1 ? primary[0] : undefined;
}

/**
 * Project every editable catalogue control and every evaluated ledger entry
 * onto worksheet rows. No source formulas, totals or eligibility are recomputed.
 *
 * `controls` and `advancedControls` contain the original descriptor objects.
 * `ledgerEntries` contain the original engine entries, exactly once each.
 * `sourceRows` includes the child rows of grouped installations such as turrets
 * and carried craft. Non-source fields use `sourceRow:null` and stay editable.
 */
export function buildWorksheet(view = {}) {
  const stages = (view.catalogue?.stages || []).map(projectStage);
  const byStage = new Map(stages.map(stage => [stage.id, stage]));

  for (const [index, entry] of (view.evaluation?.ledger || []).entries()) {
    const sourceRow = rowNumber(entry.sourceRow);
    let stage = byStage.get(entry.section);
    let row = matchingRow(stage, sourceRow);
    if (!stage && !entry.section && sourceRow !== null) {
      const owners = stages.map(candidate => ({stage:candidate, row:matchingRow(candidate, sourceRow)})).filter(candidate => candidate.row);
      if (owners.length === 1) ({stage, row} = owners[0]);
    }
    if (!stage) {
      const id = entry.section || 'other-results';
      stage = byStage.get(id);
      if (!stage) {
        stage = {id, name:entry.section || 'Other allocations', description:'', rows:[], families:[]};
        stages.push(stage); byStage.set(id, stage);
      }
    }
    if (!row) {
      row = makeRow({
        id:`${stage.id}-ledger-${entry.id || index}-${index}`,
        label:entry.label || entry.id || 'Construction result',
        sourceRow, kind:'ledger', source:entry.source, status:entry.status,
      });
      stage.rows.push(row);
    }
    row.ledgerEntries.push(entry);
    if (row.kind === 'controls' && row.ledgerEntries.length === 1 && entry.label) row.label = entry.label;
  }

  for (const stage of stages) {
    // Stable sorting leaves non-source records, switches and quirks in their
    // catalogue order after the numbered worksheet rows.
    stage.rows.sort((a, b) => (a.sourceRow ?? Infinity) - (b.sourceRow ?? Infinity));
  }
  return {stages};
}
