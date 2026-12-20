import {worksheetControlLabel} from './worksheet-layout.mjs';

// The worksheet is the editor. Every value and result is supplied by the API.
const node = (tag, text, className) => {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = String(text);
  if (className) element.className = className;
  return element;
};
const safeId = value => String(value).replace(/[^a-zA-Z0-9_-]/g, '-');
const rowNames = new Map([
  [4,'Hull'],[5,'Configuration'],[6,'Ship users'],[7,'Special hull option'],[8,'Armour'],
  [10,'Hull strength'],[13,'Artificial gravity'],[19,'Manoeuvre drive'],[24,'FTL drive'],
  [30,'Power plant'],[39,'Jump / FTL fuel'],[40,'Reactor fuel'],[44,'Reserve fuel'],
  [53,'Main bridge'],[67,'Primary computer'],[68,'Computer options'],[112,'Sensors'],
  [396,'Common areas'],[422,'Cargo allocation'],
]);
const alwaysVisible = new Set([4,5,6,8,19,24,30,39,40,44,45,46,53,67,68,112,143,347,374,375,376,387,396]);

export function worksheetRowName(row) {
  return rowNames.get(row.sourceRow) || row.label || 'Component';
}

function controlPrefix(stage, row) {
  return row.blockId
    ? 'family-' + safeId(stage.id) + '-' + safeId(row.familyId) + '-' + safeId(row.blockId)
    : 'field-' + safeId(stage.id);
}

function defaultRows(stage, keptRows) {
  const shown = new Set();
  const blankFamilies = new Set();
  for (const row of stage.rows) {
    if (row.kind !== 'block' || row.present !== false || alwaysVisible.has(row.sourceRow) || keptRows.has(stage.id + ':' + row.id)) shown.add(row.id);
  }
  // One ready-to-edit empty slot per family avoids an Add-dialog detour.
  for (const row of stage.rows) {
    if (row.present !== false || !row.familyId || blankFamilies.has(row.familyId)) continue;
    shown.add(row.id); blankFamilies.add(row.familyId);
  }
  return shown;
}

function resultCell(row, field, label, format) {
  const cell = node('td', undefined, 'numeric worksheet-result'); cell.dataset.label = label;
  if (!row.ledgerEntries.length) {
    cell.append(node('span', '—'));
    return cell;
  }
  for (const entry of row.ledgerEntries) {
    const value = node('div', format(entry[field]), 'worksheet-result-value');
    value.dataset.ledgerId = entry.id || '';
    if (row.ledgerEntries.length > 1) value.append(node('small', entry.label));
    cell.append(value);
  }
  return cell;
}

function renderRow(stage, row, view, hooks, showResults = true) {
  const tr = node('tr', undefined, 'worksheet-row');
  tr.id = 'row-' + safeId(stage.id) + '-' + safeId(row.id);
  tr.dataset.worksheetRow = row.id;
  if (row.sourceRow != null) tr.dataset.sourceRow = String(row.sourceRow);
  if (row.blockId) tr.dataset.blockId = row.blockId;
  if (row.familyId) tr.dataset.familyId = row.familyId;
  tr.dataset.fitted = String(row.present !== false);
  const title = node('th', undefined, 'worksheet-component'); title.scope = 'row';
  title.append(node('span', worksheetRowName(row), 'worksheet-row-name'));
  if (row.present === false) title.append(node('span', 'Not fitted', 'worksheet-row-state'));
  if (row.status && ['invalid','incompatible','incomplete','review'].includes(row.status)) title.append(node('span', row.status === 'review' ? 'Review' : 'Check selection', 'installation-status'));
  const reference = node('button', 'Options & source', 'row-reference'); reference.type = 'button';
  reference.id = tr.id + '-reference';
  reference.setAttribute('aria-label', 'Options and source for ' + worksheetRowName(row));
  reference.addEventListener('click', () => hooks.openReference(stage.id, row.id));
  title.append(reference);
  tr.append(title);
  const specification = node('td', undefined, 'worksheet-specification'); specification.dataset.label = 'Configuration / quantity';
  const fields = node('div', undefined, 'worksheet-fields');
  const prefix = controlPrefix(stage, row);
  const loadouts = new Map();
  const renderField = control => hooks.renderControl({...control,label:worksheetControlLabel(row,control)}, stage, prefix, true);
  for (const control of row.controls) {
    if (control.hidden) continue;
    const cellRow = Number(/\d+$/.exec(control.field)?.[0]);
    if (row.familyId === 'weapons-turrets' && cellRow > row.sourceRow) {
      if (!loadouts.has(cellRow)) {
        const group = node('div', undefined, 'worksheet-loadout');
        loadouts.set(cellRow,group); fields.append(group);
      }
      loadouts.get(cellRow).append(renderField(control));
    } else fields.append(renderField(control));
  }
  specification.append(fields);
  const advanced = row.advancedControls.filter(control => !control.hidden);
  if (advanced.length) {
    const key = stage.id + ':' + row.id;
    const details = node('details', undefined, 'worksheet-row-details');
    details.id = tr.id + '-technology'; details.dataset.blockKey = key;
    details.open = hooks.rowOpen.get(key) === true;
    const heading = node('summary', 'Technology & advantages'); heading.id = details.id + '-heading';
    details.append(heading);
    const controls = node('div', undefined, 'worksheet-fields');
    const populate = () => {
      if (!controls.childElementCount) for (const control of advanced) controls.append(renderField(control));
    };
    if (details.open) populate();
    details.addEventListener('toggle', () => {
      if (!details.isConnected) return;
      hooks.rowOpen.set(key, details.open);
      if (details.open) populate();
    });
    details.append(controls); specification.append(details);
  }
  if (row.help || row.reason) specification.append(node('p', [row.help,row.reason].filter(Boolean).join(' '), 'help row-help'));
  const details = [...new Set(row.ledgerEntries.map(entry => entry.detail).filter(Boolean))];
  if (details.length) specification.append(node('p', details.join(' · '), 'worksheet-allocation-note'));
  if (!row.controls.length && !advanced.length && row.ledgerEntries.length) specification.append(node('span', row.ledgerEntries.map(entry => entry.label).join(' · '), 'worksheet-allocation-note'));
  if (row.removeAction && row.present !== false) {
    const remove = hooks.actionButton(row.removeAction, 'Clear row', tr.id + '-remove');
    remove.textContent = 'Clear row'; remove.classList.add('worksheet-clear');
    remove.setAttribute('aria-label', 'Clear ' + worksheetRowName(row));
    // Keep this newly empty slot available after the API recalculates the draft.
    remove.addEventListener('click', () => hooks.keptRows.add(stage.id + ':' + row.id), {capture:true});
    // Share the primary control's input line, above any help or subrows.
    const primaryFields = fields.querySelectorAll(':scope > .worksheet-field');
    const actionField = primaryFields[primaryFields.length - 1];
    if (actionField) {
      let actions = actionField.querySelector(':scope > .field-actions');
      if (!actions) {
        actions = node('div', undefined, 'field-actions');
        actionField.append(actions);
      }
      actionField.classList.add('has-actions', 'worksheet-clear-field');
      fields.classList.add('worksheet-fields-with-clear');
      actions.append(remove);
    } else fields.append(remove);
  }
  const broad = row.controls.some(control => ['records','quirks'].includes(control.type));
  if (!showResults) tr.append(specification);
  else if (broad && !row.ledgerEntries.length) {
    specification.colSpan = 4; tr.classList.add('worksheet-record-row'); tr.append(specification);
  } else {
    tr.append(specification,
      resultCell(row, 'tons', 'Used dT', hooks.fmt),
      resultCell(row, 'power', 'Power used', hooks.fmt),
      resultCell(row, 'costCr', 'MCr', hooks.mcr));
  }
  return tr;
}

function stageTable(stage, rows, view, hooks) {
  const table = node('table', undefined, 'worksheet-table editable-worksheet');
  table.setAttribute('aria-label', stage.name + ' construction worksheet');
  // Staffing and supplies are controls; their allocations appear elsewhere.
  // Retain result columns if a future engine supplies entries here.
  const showResults = !['crew', 'life-support'].includes(stage.id) || stage.rows.some(row => row.ledgerEntries.length);
  if (!showResults) table.classList.add('worksheet-controls-only');
  const head = node('thead'), heading = node('tr');
  const labels = ['Component', 'Configuration / quantity'];
  if (showResults) labels.push('Used dT', 'Power used', 'MCr');
  for (const label of labels) {
    const th = node('th', label); th.scope = 'col'; heading.append(th);
  }
  head.append(heading); table.append(head);
  const body = node('tbody');
  for (const row of rows) body.append(renderRow(stage, row, view, hooks, showResults));
  table.append(body); return table;
}

export function renderEditableWorksheet(model, view, hooks) {
  const wrapper = node('div', undefined, 'section-editors worksheet-groups'); wrapper.id = 'section-editors';
  for (const stage of model.stages.filter(stage => stage.rows.length)) {
    const details = node('details', undefined, 'worksheet-section');
    details.id = 'section-' + safeId(stage.id);
    details.dataset.section = stage.id;
    details.open = hooks.openSections.has(stage.id);
    const heading = node('summary'); heading.id = details.id + '-heading';
    heading.append(node('span', stage.name));
    const fitted = stage.rows.filter(row => row.kind === 'block' && row.present !== false).length;
    if (fitted) heading.append(node('span', fitted + ' fitted', 'section-count'));
    details.append(heading);
    const body = node('div', undefined, 'worksheet-section-body');
    const defaults = defaultRows(stage, hooks.keptRows);
    function populate() {
      body.replaceChildren();
      const allRows = hooks.showAllRows || hooks.extraRows.has(stage.id);
      const rows = allRows ? stage.rows : stage.rows.filter(row => defaults.has(row.id));
      body.append(stageTable(stage, rows, view, hooks));
      const moreCount = stage.rows.length - defaults.size;
      if (moreCount && !hooks.showAllRows) {
        const more = node('button', allRows ? 'Show fitted and common rows' : 'Show ' + moreCount + ' more option rows', 'worksheet-more');
        more.type = 'button'; more.id = 'more-rows-' + safeId(stage.id);
        more.setAttribute('aria-expanded', String(allRows));
        more.addEventListener('click', () => {
          if (allRows) hooks.extraRows.delete(stage.id); else hooks.extraRows.add(stage.id);
          populate();
          body.querySelector('#' + CSS.escape(more.id))?.focus({preventScroll:true});
        });
        body.append(more);
      }
    }
    if (details.open) populate();
    details.addEventListener('toggle', () => {
      if (!details.isConnected) return;
      if (details.open) {
        hooks.openSections.add(stage.id);
        if (!body.childElementCount) populate();
      } else hooks.openSections.delete(stage.id);
      hooks.updateExpandButton();
    });
    details.append(body); wrapper.append(details);
  }
  return wrapper;
}
