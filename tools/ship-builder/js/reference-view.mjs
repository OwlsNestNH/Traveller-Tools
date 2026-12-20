import {getControlReference, getOptionReference} from './option-references.mjs';
import {worksheetControlLabel, isWorksheetStage} from './worksheet-layout.mjs';

// Read-only presentation. These filters change reference-browser state only;
// construction choices and availability remain the worksheet/API's concern.
const node = (tag, text, className) => {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = String(text);
  if (className) element.className = className;
  return element;
};
const controlsFor = row => [...(row?.controls || []), ...(row?.advancedControls || [])];
const same = (left, right) => Object.is(left, right);
const valueText = value => {
  if (value === undefined || value === null) return 'Not set';
  if (value === '') return '(blank)';
  if (typeof value === 'boolean') return value ? 'Enabled' : 'Disabled';
  if (Array.isArray(value)) return value.length ? value.map(valueText).join('; ') : 'None';
  if (typeof value === 'object') return Object.entries(value).map(([key, entry]) => `${key}: ${valueText(entry)}`).join('; ');
  return String(value);
};
const currentValue = (control, view) => Object.hasOwn(control, 'value') ? control.value : view?.design?.[control.field];

function filterSelect(id, label, entries, value, change, emptyLabel) {
  const wrapper = node('label', undefined, 'reference-filter');
  wrapper.htmlFor = id;
  wrapper.append(node('span', label));
  const select = node('select');
  select.id = id;
  for (const entry of entries) {
    const option = node('option', entry.label);
    option.value = entry.value;
    option.selected = entry.value === value;
    select.append(option);
  }
  if (!entries.length) {
    select.append(node('option', emptyLabel));
    select.disabled = true;
  }
  select.addEventListener('change', () => change(select.value));
  wrapper.append(select);
  return wrapper;
}

function appendReferences(container, result, showMissing = true) {
  for (const reference of result.references || []) {
    const line = node('div', reference.text || [reference.book, reference.page ? `p${reference.page}` : ''].filter(Boolean).join(', '));
    container.append(line);
    const provenance = [
      reference.worksheet ? `Source: ${reference.worksheet}` : '',
      reference.identityWorksheet ? `Option: ${reference.identityWorksheet}` : '',
    ].filter(Boolean).join(' · ');
    if (provenance) container.append(node('div', provenance, 'reference-provenance'));
  }
  if (!(result.references || []).length && showMissing) {
    container.append(node('div', result.note || 'No book/page recorded.', 'reference-note'));
  }
}

function appendControlDetails(container, control, value, {showCurrent = false, showMissing = false} = {}) {
  if (showCurrent && control.type !== 'records') {
    container.append(node('p', `Current: ${valueText(value)}${control.unit ? ` ${control.unit}` : ''}`, 'reference-details'));
  }
  if (control.help) container.append(node('p', control.help, 'reference-note'));
  const editableAutomatic = control.mode === 'automatic' && control.overrideAction && control.overrideAction.disabled !== true;
  const limits = [
    control.min !== undefined ? `Minimum ${valueText(control.min)}` : '',
    control.max !== undefined ? `Maximum ${valueText(control.max)}` : '',
    control.step !== undefined ? `Step ${valueText(control.step)}` : '',
    control.maxItems !== undefined ? `Maximum ${valueText(control.maxItems)} entries` : '',
    control.unit ? `Unit: ${control.unit}` : '',
    editableAutomatic ? 'Automatic; editable on worksheet' : control.mode ? `Mode: ${control.mode}` : '',
    control.readOnly && !editableAutomatic ? 'Read only' : '',
  ].filter(Boolean);
  if (limits.length) container.append(node('p', limits.join(' · '), 'reference-details'));
  if (control.reason) container.append(node('p', control.reason, 'reference-note'));
  const reference = getControlReference(control);
  if (reference.references.length) {
    const source = node('div', undefined, 'reference-details');
    source.append(node('strong', 'Control reference: '));
    appendReferences(source, reference);
    container.append(source);
  } else if (showMissing) appendReferences(container, reference);
  if (reference.provenance) container.append(node('p', reference.provenance, 'reference-provenance'));
}

function recordTable(control, value) {
  const wrapper = node('div', undefined, 'reference-details');
  const records = Array.isArray(value) ? value : [];
  wrapper.append(node('p', `Current: ${records.length} ${records.length === 1 ? 'entry' : 'entries'}`, 'reference-count'));
  if (!records.length) return wrapper;
  const columns = control.columns || [];
  if (!columns.length) {
    for (const entry of records) wrapper.append(node('p', valueText(entry), 'reference-note'));
    return wrapper;
  }
  const table = node('table', undefined, 'reference-table');
  const head = node('thead'), header = node('tr'), body = node('tbody');
  for (const column of columns) {
    const cell = node('th', column.label || column.field);
    cell.scope = 'col';
    header.append(cell);
  }
  head.append(header);
  for (const record of records) {
    const row = node('tr');
    for (const column of columns) {
      const stored = record?.[column.field];
      const option = column.options?.find(entry => same(entry.value, stored));
      const cell = node('td', option?.label || valueText(stored));
      cell.dataset.label = column.label || column.field;
      row.append(cell);
    }
    body.append(row);
  }
  table.append(head, body);
  wrapper.append(table);
  return wrapper;
}

function optionEntries(control, value) {
  const values = control.type === 'quirks' ? (Array.isArray(value) ? value : []) : [value];
  const entries = (control.options || []).map(option => ({
    option, current:values.some(selected => same(option.value, selected)),
    reference:getOptionReference(control, option.value), retained:false,
  }));
  // A retained value must remain visible when changed prerequisites remove it
  // from the catalogue. It is never assigned the closest named option's source.
  for (const selected of values) {
    if (selected === undefined || selected === null || entries.some(entry => same(entry.option.value, selected))) continue;
    entries.unshift({
      option:{value:selected, label:valueText(selected)}, current:true, retained:true,
      reference:getOptionReference(control, selected),
    });
  }
  return entries;
}

function matchesQuery(entry, query) {
  if (!query) return true;
  const {option, reference} = entry;
  const searchable = [
    option.label, valueText(option.value), option.help, option.reason,
    entry.current ? 'current' : '', entry.retained ? 'retained selection' : option.disabled ? 'unavailable' : 'available',
    reference.note, ...reference.references.flatMap(item => [item.book, item.page, item.text, item.worksheet, item.identityWorksheet]),
  ].filter(Boolean).join(' ').toLocaleLowerCase();
  return query.trim().toLocaleLowerCase().split(/\s+/).every(word => searchable.includes(word));
}

/**
 * Render the option/source browser without changing a design. `state` holds
 * only the active reference filters; hooks navigate or refresh that browser.
 */
export function renderOptionReferences(model, view, state = {}, hooks = {}) {
  const pane = node('section', undefined, 'reference-pane');
  pane.setAttribute('aria-label', 'Option references');
  const stages = (model?.stages || []).filter(stage => stage.rows?.length);
  const stage = stages.find(item => item.id === state.stageId)
    || stages.find(item => item.rows.some(row => controlsFor(row).some(control => control.field === state.field)))
    || stages[0];
  const rows = stage?.rows || [];
  const row = rows.find(item => item.id === state.rowId)
    || rows.find(item => controlsFor(item).some(control => control.field === state.field)) || rows[0];
  const controls = controlsFor(row);
  const control = controls.find(item => item.field === state.field) || controls[0];
  const onWorksheet = isWorksheetStage(stage);
  const settingLabel = item => (worksheetControlLabel(row,item) || item.field) + (onWorksheet ? '' : ' · ' + item.field);
  state.stageId = stage?.id || '';
  state.rowId = row?.id || '';
  state.field = control?.field || '';
  state.query = String(state.query ?? '');
  const changed = () => hooks.changed?.();

  const toolbar = node('div', undefined, 'reference-toolbar');
  toolbar.append(filterSelect('reference-section', 'Section', stages.map(item => ({value:item.id, label:item.name || item.id})), state.stageId, value => {
    state.stageId = value; state.rowId = ''; state.field = ''; state.query = ''; changed();
  }, 'No sections'));
  toolbar.append(filterSelect('reference-component', 'Component', rows.map(item => ({value:item.id, label:item.label || item.id})), state.rowId, value => {
    state.rowId = value; state.field = ''; state.query = ''; changed();
  }, 'No components'));
  toolbar.append(filterSelect('reference-setting', 'Setting', controls.map(item => ({value:item.field, label:settingLabel(item)})), state.field, value => {
    state.field = value; state.query = ''; changed();
  }, row ? 'Construction result' : 'No settings'));

  const searchLabel = node('label', undefined, 'reference-filter');
  searchLabel.htmlFor = 'reference-search';
  searchLabel.append(node('span', 'Find option or source'));
  const search = node('input');
  search.id = 'reference-search'; search.type = 'search'; search.value = state.query;
  search.placeholder = 'Name, book, page…';
  searchLabel.append(search);
  toolbar.append(searchLabel);
  const back = node('button', 'Back to worksheet');
  back.id = 'reference-back'; back.type = 'button'; back.disabled = !stage;
  back.addEventListener('click', () => hooks.openWorksheet?.(stage?.id, control?.field));
  toolbar.append(back);
  pane.append(toolbar);
  pane.append(node('p', 'Book/page references are recorded in Technetium’s worksheet or the control’s source. Availability reflects the current design.', 'reference-note'));
  if (!stage || !row) {
    search.disabled = true;
    pane.append(node('p', 'No worksheet components are available.', 'reference-empty'));
    return pane;
  }
  pane.append(node('h2', (control && settingLabel(control)) || row.label || stage.name, 'reference-heading'));
  if (!control) {
    search.disabled = true;
    pane.append(node('p', 'This worksheet allocation has no separate setting.', 'reference-note'));
    appendControlDetails(pane, row, undefined, {showMissing:true});
    return pane;
  }

  const value = currentValue(control, view);
  const browsable = control.type === 'select' || control.type === 'quirks';
  const detailsControl = onWorksheet ? control : {...control,
    mode:control.mode === 'manual' ? 'retained source override' : 'reserved',
    help:'Reserved source cell; retained for compatibility. No defined default or supported choices.',
  };
  appendControlDetails(pane, detailsControl, value, {showCurrent:!browsable, showMissing:!browsable});
  if (!browsable) {
    search.disabled = true;
    if (control.type === 'records') pane.append(recordTable(control, value));
    return pane;
  }

  const entries = optionEntries(control, value);
  const count = node('p', undefined, 'reference-count');
  count.setAttribute('role', 'status');
  const table = node('table', undefined, 'reference-table');
  table.setAttribute('aria-label', `${worksheetControlLabel(row,control) || control.field} options`);
  const head = node('thead'), header = node('tr'), body = node('tbody');
  for (const title of ['Choice', 'Availability', 'Book / page']) {
    const cell = node('th', title); cell.scope = 'col'; header.append(cell);
  }
  head.append(header);
  table.append(head, body);
  const renderChoices = () => {
    const visible = entries.filter(entry => matchesQuery(entry, state.query));
    count.textContent = `${visible.length} of ${entries.length} choices · includes unavailable options`;
    body.replaceChildren();
    for (const entry of visible) {
      const {option, reference, current, retained} = entry;
      const choiceRow = node('tr', undefined, option.disabled ? 'reference-unavailable' : '');
      if (current) choiceRow.classList.add('is-current');
      const choice = node('td');
      choice.dataset.label = 'Choice';
      choice.append(node('span', option.label || valueText(option.value)));
      if (current) choice.append(node('span', 'Current', 'reference-current'));
      if (option.help) choice.append(node('div', option.help, 'reference-note'));
      const availability = node('td', retained ? 'Retained selection' : option.disabled ? 'Unavailable' : 'Available');
      availability.dataset.label = 'Availability';
      if (retained || option.disabled || option.reason) availability.append(node('div', retained ? 'Not present in the current option catalogue.' : option.reason || 'Unavailable for the current design.', 'reference-note'));
      const sources = node('td');
      sources.dataset.label = 'Book / page';
      appendReferences(sources, reference);
      choiceRow.append(choice, availability, sources);
      body.append(choiceRow);
    }
    if (!visible.length) {
      const empty = node('tr'), cell = node('td', entries.length ? 'No options match this search.' : 'No options are recorded for this setting.', 'reference-empty');
      cell.dataset.label = 'Choice';
      cell.colSpan = 3; empty.append(cell); body.append(empty);
    }
  };
  // Keep the search input and its focus in place while filtering the table.
  search.addEventListener('input', () => { state.query = search.value; renderChoices(); });
  pane.append(count, table);
  renderChoices();
  return pane;
}
