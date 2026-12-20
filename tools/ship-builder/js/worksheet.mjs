import {worksheetControlLabel, isWorksheetStage} from './worksheet-layout.mjs';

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
export const isEmptyAdvantage = value => value == null || ['', 'None', '-'].includes(String(value).trim());
const effectField = control => /^Main![OPQ]\d+$/.test(control.field);
const editableEffect = control => !control.disabled && (!control.readOnly || (control.overrideAction && !control.overrideAction.disabled));

function technologyGroups(controls) {
  const groups = new Map();
  for (const control of controls) {
    const sourceRow = /\d+$/.exec(control.field)?.[0] || control.field;
    if (!groups.has(sourceRow)) groups.set(sourceRow, []);
    groups.get(sourceRow).push(control);
  }
  return [...groups].map(([sourceRow, controls]) => ({sourceRow, controls}));
}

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
    const controls = node('div', undefined, 'worksheet-technology-groups');
    const populate = () => {
      controls.replaceChildren();
      // Turret loadouts share a worksheet row, but each weapon has its own tier
      // and O/P/Q effect slots. Never reveal or shift a different weapon's slot.
      for (const group of technologyGroups(advanced)) {
        const fields = node('div', undefined, 'worksheet-fields worksheet-technology-group');
        fields.dataset.technologyRow = group.sourceRow;
        const effects = group.controls.filter(effectField);
        const pending = effects.some(control => isEmptyAdvantage(control.value) && hooks.revealedAdvantages.has(control.field));
        const available = effects.find(control => isEmptyAdvantage(control.value) && !hooks.revealedAdvantages.has(control.field) && editableEffect(control)
          && (control.options || []).some(option => !option.disabled && !isEmptyAdvantage(option.value)));
        const add = node('button', 'Add advantage', 'worksheet-add-advantage');
        add.type = 'button'; add.id = details.id + '-' + group.sourceRow + '-add';
        add.dataset.addAdvantage = group.sourceRow;
        add.hidden = effects.length > 0 && effects.every(control => !isEmptyAdvantage(control.value));
        add.disabled = view.busy || pending || !available;
        add.title = pending ? 'Choose an effect or None in the open selector.' : available ? 'Add an advantage or disadvantage.' : 'No additional effect is available at the selected technology level.';
        for (const control of group.controls) {
          if (!effectField(control)) { fields.append(renderField(control)); continue; }
          const empty = isEmptyAdvantage(control.value);
          if (empty && !hooks.revealedAdvantages.has(control.field)) continue;
          // A UI-only placeholder lets selecting None dismiss a newly opened
          // empty slot even when the underlying value was already None or '-'.
          const descriptor = empty ? {...control,value:null,placeholder:'Choose an advantage'} : control;
          const field = hooks.renderControl({...descriptor,label:worksheetControlLabel(row,control)}, stage, prefix, true, {
            change: value => {
              hooks.revealedAdvantages.delete(control.field);
              if (empty && isEmptyAdvantage(value)) {
                populate();
                const current = controls.querySelector('[data-technology-row="' + group.sourceRow + '"]');
                const target = current?.querySelector('[data-add-advantage]:not(:disabled):not([hidden])')
                  || current?.querySelector('select:not(:disabled)');
                target?.focus({preventScroll:true});
              } else hooks.setField(control.field, value);
            },
          });
          for (const button of field.querySelectorAll('[data-action-id]')) {
            button.addEventListener('click', () => hooks.revealedAdvantages.delete(control.field), {capture:true});
          }
          fields.append(field);
        }
        if (effects.length) {
          add.addEventListener('click', () => {
            if (add.disabled || !available) return;
            hooks.revealedAdvantages.add(available.field);
            populate();
            controls.querySelector('[data-field="' + available.field + '"]')?.focus({preventScroll:true});
          });
          fields.append(add);
        }
        controls.append(fields);
      }
    };
    if (details.open) populate();
    details.addEventListener('toggle', () => {
      if (!details.isConnected) return;
      hooks.rowOpen.set(key, details.open);
      if (details.open && !controls.childElementCount) populate();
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
  // Keep the global referee switch out of Hull's allocation table. Its original
  // descriptor, field ID and reference row remain intact and appear only once.
  const globals = model.stages.flatMap(stage => stage.rows
    .filter(row => row.controls.length === 1 && row.controls[0].field === 'allowAdditionalAdvantages' && !row.advancedControls.length && !row.ledgerEntries.length)
    .map(row => ({stage,row})));
  if (globals.length) {
    const options = node('div', undefined, 'worksheet-design-options'); options.id = 'worksheet-design-options';
    for (const {stage,row} of globals) {
      const option = node('div', undefined, 'worksheet-global-option');
      option.id = 'row-' + safeId(stage.id) + '-' + safeId(row.id);
      option.dataset.worksheetRow = row.id;
      option.append(hooks.renderControl(row.controls[0], stage, controlPrefix(stage,row), true));
      const reference = node('button', 'Options & source', 'row-reference'); reference.type = 'button';
      reference.id = option.id + '-reference';
      reference.setAttribute('aria-label', 'Options and source for ' + row.label);
      reference.addEventListener('click', () => hooks.openReference(stage.id,row.id));
      option.append(reference); options.append(option);
    }
    wrapper.append(options);
  }
  const globalRows = new Set(globals.map(item => item.row));
  for (const original of model.stages.filter(isWorksheetStage)) {
    const stage = {...original,rows:original.rows.filter(row => !globalRows.has(row))};
    if (!stage.rows.length) continue;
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
