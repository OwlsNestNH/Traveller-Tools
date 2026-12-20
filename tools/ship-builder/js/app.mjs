import {createShipApi} from './api.mjs';

// Presentation only: construction choices and all accounting come through the API.
const $ = id => document.getElementById(id);
const node = (tag, text, className) => {
  const result = document.createElement(tag);
  if (text !== undefined) result.textContent = String(text);
  if (className) result.className = className;
  return result;
};
const finite = value => typeof value === 'number' && Number.isFinite(value);
const number = new Intl.NumberFormat('en', {maximumFractionDigits:4});
const credits = new Intl.NumberFormat('en', {maximumFractionDigits:2});
const millions = new Intl.NumberFormat('en', {maximumFractionDigits:6});
const unsignedZero = value => Object.is(value, -0) ? 0 : value;
const fmt = value => finite(value) ? number.format(unsignedZero(value)) : '—';
const money = value => finite(value) ? 'Cr ' + credits.format(unsignedZero(value)) : '—';
const mcr = value => finite(value) ? millions.format(unsignedZero(value / 1000000)) : '—';
const clone = value => JSON.parse(JSON.stringify(value));
const safeId = value => String(value).replace(/[^a-zA-Z0-9_-]/g, '-');
const sectionName = stage => stage.name || stage.label || stage.id;
const unitText = unit => unit === 'tons' ? 'dTons' : unit === 'tons/day' ? 'dTons/day' : unit;
const sourceText = source => {
  if (!source) return '';
  if (typeof source === 'string') return source;
  if (Array.isArray(source)) return source.map(sourceText).filter(Boolean).join(' · ');
  return [source.title || source.book || source.name, source.version, source.tab || source.sheet, source.range || source.cells || (source.pages ? 'p' + source.pages : '')].filter(Boolean).join(' · ');
};
const coverageText = value => typeof value === 'string' ? value : value?.label || value?.name || value?.message || value?.description || '';
const api = createShipApi();
let view;
let activeSection = 'worksheet';
const openSections = new Set();
const quirkChoices = new Map();
let initialEditors = true;
const editorStages = () => (view.catalogue.stages || []).filter(stage => (stage.controls || []).some(control => !['name','notes'].includes(control.field)));

function announce(message, error = false) {
  const box = $('notice');
  box.textContent = message;
  box.classList.toggle('error', error);
  box.hidden = !message;
}

async function safely(action, success) {
  try {
    const result = await action();
    if (success) announce(typeof success === 'function' ? success(result) : success);
    else announce('');
    return result;
  } catch (error) {
    announce(error?.message || 'That change could not be completed. Your draft is still available.', true);
    if (view) render(api.getView());
    return undefined;
  }
}

function canReplace() {
  return !view?.dirty || window.confirm('This ship has unsaved changes. Replace the current draft? Saved designs will remain available.');
}

function setField(field, value) {
  return safely(() => api.setField(field, value));
}

function openSection(id, focusField) {
  const details = $('section-' + safeId(id));
  if (!details) return;
  activeSection = id;
  openSections.add(id);
  details.open = true;
  renderNavigation();
  details.scrollIntoView({block:'start', behavior:'auto'});
  const target = focusField ? details.querySelector('[data-field="' + CSS.escape(focusField) + '"]') : details.querySelector('summary');
  target?.focus({preventScroll:true});
  updateExpandButton();
}

function renderNavigation() {
  const nav = $('stage-nav');
  nav.replaceChildren();
  const overview = node('button', 'Worksheet', activeSection === 'worksheet' ? 'active' : '');
  overview.type = 'button';
  if (activeSection === 'worksheet') overview.setAttribute('aria-current', 'location');
  overview.addEventListener('click', () => {
    activeSection = 'worksheet'; renderNavigation();
    $('construction').scrollIntoView({block:'start'}); $('construction').focus({preventScroll:true});
  });
  nav.append(overview);
  for (const stage of editorStages()) {
    const button = node('button', sectionName(stage), activeSection === stage.id ? 'active' : '');
    button.type = 'button';
    button.dataset.section = stage.id;
    if (activeSection === stage.id) button.setAttribute('aria-current', 'location');
    button.addEventListener('click', () => openSection(stage.id));
    nav.append(button);
  }
  const files = node('a', 'Design files'); files.href = '#design-files'; nav.append(files);
}

function updateExpandButton() {
  const stages = editorStages();
  const allOpen = stages.length > 0 && stages.every(stage => openSections.has(stage.id));
  $('expand-editors').textContent = allOpen ? 'Close all sections' : 'Open all sections';
  $('expand-editors').setAttribute('aria-expanded', String(allOpen));
}

function inputFor(control, value, id, change, busy) {
  let input;
  if (control.type === 'select') {
    input = node('select');
    const choices = control.options || [];
    for (const choice of choices) {
      const option = node('option', choice.label + (choice.disabled ? ' · unavailable' : ''));
      option.value = String(choice.value);
      option.disabled = choice.disabled === true;
      if (choice.reason) option.title = choice.reason;
      input.append(option);
    }
    if (!choices.some(choice => String(choice.value) === String(value))) {
      const retained = node('option', value == null ? 'Choose an option' : String(value) + ' · retained selection');
      retained.value = value == null ? '' : String(value);
      input.append(retained);
    }
    input.value = value == null ? '' : String(value);
    const current = choices.find(choice => String(choice.value) === String(value));
    if (current) input.title = current.label + (current.reason ? ': ' + current.reason : '');
    input.addEventListener('change', () => {
      const choice = choices.find(option => String(option.value) === input.value);
      if (choice) change(choice.value);
    });
  } else if (control.type === 'checkbox') {
    input = node('input'); input.type = 'checkbox'; input.checked = value === true;
    input.addEventListener('change', () => change(input.checked));
  } else {
    input = node('input'); input.type = control.type === 'number' ? 'number' : 'text';
    input.value = value == null ? '' : String(value);
    if (control.type === 'number') {
      input.inputMode = 'decimal';
      for (const key of ['min','max','step']) if (control[key] !== undefined) input[key] = String(control[key]);
      if (control.step === undefined) input.step = 'any';
    } else input.maxLength = control.maxLength || 300;
    input.addEventListener('change', () => {
      if (control.type === 'number') {
        if (input.value === '' || !input.checkValidity()) {
          input.reportValidity();
          input.value = value == null ? '' : String(value);
          announce('The value for ' + control.label + ' was not applied. Enter a valid value; the previous selection has been retained.', true);
          return;
        }
        change(Number(input.value));
      } else change(input.value);
    });
  }
  input.id = id;
  input.dataset.field = control.field;
  input.disabled = busy === true || control.disabled === true || control.readOnly === true;
  return input;
}

function fieldControl(control, value, prefix, change, busy) {
  const box = node('div', undefined, 'field');
  const id = prefix + '-' + safeId(control.field);
  const input = inputFor(control, value, id, change, busy);
  const label = node('label', undefined, control.type === 'checkbox' ? 'checkbox-label' : '');
  label.htmlFor = id;
  const title = node('span', control.label);
  if (control.unit) title.append(node('span', ' (' + unitText(control.unit) + ')', 'unit'));
  if (control.type === 'checkbox') label.append(input, title); else label.append(title, input);
  box.append(label);
  const helpParts = [control.help];
  const selected = (control.options || []).find(option => option.value === value);
  if (selected?.reason) helpParts.push(selected.reason);
  const help = helpParts.filter(Boolean).join(' ');
  if (help) {
    const note = node('p', help, 'help'); note.id = id + '-help';
    input.setAttribute('aria-describedby', note.id); box.append(note);
  }
  const source = sourceText(control.source);
  if (source) box.append(node('span', source, 'source'));
  return box;
}

function recordsControl(control, stage) {
  const box = node('section', undefined, 'records-control');
  const titleId = 'records-' + safeId(stage.id) + '-' + safeId(control.field);
  box.setAttribute('aria-labelledby', titleId);
  const heading = node('div', undefined, 'records-heading');
  const title = node('h3', control.label); title.id = titleId;
  const add = node('button', control.addLabel || 'Add item'); add.type = 'button';
  add.id = titleId + '-add';
  add.setAttribute('aria-label', 'Add item to ' + control.label);
  add.disabled = view.busy || control.disabled === true || (finite(control.maxItems) && (view.design[control.field] || []).length >= control.maxItems);
  add.addEventListener('click', () => {
    const rows = clone(view.design[control.field] || []);
    rows.push(clone(control.defaultItem || {}));
    setField(control.field, rows);
  });
  heading.append(title, add); box.append(heading);
  if (control.help) box.append(node('p', control.help, 'help'));
  const records = view.design[control.field] || [];
  if (!records.length) box.append(node('p', 'No items added.', 'records-empty'));
  else {
    const table = node('table', undefined, 'records-table');
    table.setAttribute('aria-label', control.label);
    const head = node('thead'), header = node('tr');
    for (const column of control.columns || []) {
      const th = node('th', column.label + (column.unit ? ' (' + unitText(column.unit) + ')' : '')); th.scope = 'col'; header.append(th);
    }
    const actionHeading = node('th', 'Remove'); actionHeading.scope = 'col'; header.append(actionHeading); head.append(header); table.append(head);
    const body = node('tbody');
    records.forEach((record, index) => {
      const row = node('tr'); row.dataset.recordIndex = String(index);
      for (const column of control.columns || []) {
        const cell = node('td');
        const id = titleId + '-' + index + '-' + safeId(column.field);
        const input = inputFor(column, record[column.field], id, next => {
          const rows = clone(view.design[control.field] || []);
          if (!rows[index]) return;
          rows[index][column.field] = next;
          setField(control.field, rows);
        }, view.busy);
        input.dataset.parentField = control.field;
        const label = node('label'); label.htmlFor = id;
        label.append(node('span', column.label + (column.unit ? ' (' + unitText(column.unit) + ')' : ''), 'record-label'), input);
        input.setAttribute('aria-label', control.label + ', item ' + (index + 1) + ', ' + column.label);
        if (column.help) {
          const help = node('span', column.help, 'record-help'); help.id = id + '-help';
          input.setAttribute('aria-describedby', help.id); label.append(help);
        }
        cell.append(label); row.append(cell);
      }
      const action = node('td');
      const remove = node('button', 'Remove', 'remove-record'); remove.type = 'button'; remove.id = titleId + '-' + index + '-remove';
      remove.disabled = view.busy;
      remove.setAttribute('aria-label', 'Remove item ' + (index + 1) + ' from ' + control.label);
      remove.addEventListener('click', () => {
        const rows = clone(view.design[control.field] || []); rows.splice(index, 1);
        setField(control.field, rows);
      });
      action.append(remove); row.append(action); body.append(row);
    });
    table.append(body); box.append(table);
  }
  const source = sourceText(control.source); if (source) box.append(node('span', source, 'source'));
  return box;
}

function quirksControl(control, stage) {
  const box = node('section', undefined, 'records-control quirks-control');
  const prefix = 'quirks-' + safeId(stage.id) + '-' + safeId(control.field);
  const heading = node('h3', control.label); heading.id = prefix + '-title';
  box.setAttribute('aria-labelledby', heading.id); box.append(heading);
  if (control.help) box.append(node('p', control.help, 'help'));
  const selected = view.design[control.field] || [];
  const options = control.options || [];
  const row = node('div', undefined, 'quirk-picker');
  const label = node('label', 'Choose a quirk'); label.htmlFor = prefix + '-picker';
  const picker = node('select'); picker.id = label.htmlFor; picker.dataset.field = control.field;
  const placeholder = node('option', 'Choose a quirk to add'); placeholder.value = ''; picker.append(placeholder);
  for (const choice of options) {
    const included = selected.includes(choice.value);
    const option = node('option', choice.label + (included ? ' · already added' : choice.disabled ? ' · unavailable' : ''));
    option.value = String(choice.value); option.disabled = included || choice.disabled === true;
    picker.append(option);
  }
  const priorChoice = quirkChoices.get(control.field);
  picker.value = options.some(choice => String(choice.value) === priorChoice && !selected.includes(choice.value) && !choice.disabled) ? priorChoice : '';
  picker.disabled = view.busy || control.disabled === true;
  label.append(picker);
  const add = node('button', 'Add quirk'); add.id = prefix + '-add'; add.type = 'button';
  add.disabled = view.busy || !picker.value;
  const explanation = node('p', '', 'help'); explanation.id = prefix + '-help'; picker.setAttribute('aria-describedby', explanation.id);
  function showChoice() {
    const choice = options.find(choice => String(choice.value) === picker.value);
    explanation.textContent = choice?.help || choice?.reason || '';
    add.disabled = view.busy || !choice || selected.includes(choice.value) || choice.disabled === true;
  }
  picker.addEventListener('change', () => { quirkChoices.set(control.field, picker.value); showChoice(); });
  add.addEventListener('click', () => {
    const choice = options.find(choice => String(choice.value) === picker.value);
    const current = view.design[control.field] || [];
    if (!choice || current.includes(choice.value) || choice.disabled) return;
    quirkChoices.delete(control.field);
    setField(control.field, [...current, choice.value]);
  });
  row.append(label, add); box.append(row, explanation); showChoice();
  if (!selected.length) box.append(node('p', 'No quirks selected.', 'records-empty'));
  else {
    const list = node('ul', undefined, 'quirk-list');
    selected.forEach((id, index) => {
      const choice = options.find(choice => choice.value === id);
      const item = node('li'); item.dataset.quirkId = String(id);
      const text = node('div'); text.append(node('strong', choice?.label || 'Unknown quirk: ' + id));
      if (choice?.help) text.append(node('p', choice.help, 'help'));
      const source = sourceText(choice?.source); if (source) text.append(node('span', source, 'source'));
      const remove = node('button', 'Remove'); remove.type = 'button'; remove.id = prefix + '-' + index + '-remove';
      remove.disabled = view.busy; remove.setAttribute('aria-label', 'Remove quirk: ' + (choice?.label || id));
      remove.addEventListener('click', () => setField(control.field, (view.design[control.field] || []).filter(value => value !== id)));
      item.append(text, remove); list.append(item);
    });
    box.append(list);
  }
  const source = sourceText(control.source); if (source) box.append(node('span', source, 'source'));
  return box;
}

function renderEditors() {
  const target = $('section-editors'); target.replaceChildren();
  const stages = editorStages();
  if (initialEditors && stages.length) { openSections.add(stages[0].id); initialEditors = false; }
  for (const stage of stages) {
    const details = node('details', undefined, 'panel editor-section');
    details.id = 'section-' + safeId(stage.id); details.open = openSections.has(stage.id);
    const heading = node('summary', sectionName(stage)); heading.id = details.id + '-heading';
    details.append(heading);
    details.addEventListener('toggle', () => {
      if (details.open) openSections.add(stage.id); else openSections.delete(stage.id);
      updateExpandButton();
    });
    const body = node('div', undefined, 'editor-body');
    if (stage.description) body.append(node('p', stage.description, 'stage-description'));
    const fields = node('div', undefined, 'fields-grid');
    for (const control of stage.controls || []) {
      if (['name','notes'].includes(control.field)) continue;
      if (control.type === 'records') fields.append(recordsControl(control, stage));
      else if (control.type === 'quirks') fields.append(quirksControl(control, stage));
      else fields.append(fieldControl(control, view.design[control.field], 'field-' + safeId(stage.id), value => setField(control.field, value), view.busy));
    }
    body.append(fields); details.append(body); target.append(details);
  }
  updateExpandButton();
}

function renderLedger() {
  const target = $('ledger'); target.replaceChildren();
  const evaluation = view.evaluation;
  const totals = evaluation.totals || {};
  $('ledger-note').textContent = evaluation.status === 'invalid'
    ? 'This design needs attention. Shown figures do not certify a valid construction; review the checks.'
    : 'Open a section to change its components. Tonnage, cost and power come from the shared construction engine.';
  $('ledger-note').classList.toggle('warning', evaluation.status !== 'checked');
  const table = node('table', undefined, 'worksheet-table'); table.setAttribute('aria-label', 'Ship construction worksheet');
  const caption = node('caption', 'dTons are displacement tons. MCr is millions of Credits. Component power is shown as reported by the construction ledger; operating requirements are listed in Live ship totals.');
  table.append(caption);
  const head = node('thead'), heading = node('tr');
  for (const label of ['Component / configuration', 'dTons', 'MCr', 'Power']) { const th = node('th', label); th.scope = 'col'; heading.append(th); }
  head.append(heading); table.append(head);
  const body = node('tbody');
  let previousSection = null;
  for (const entry of evaluation.ledger || []) {
    if (entry.section && previousSection !== entry.section) {
      previousSection = entry.section;
      const stage = (view.catalogue.stages || []).find(item => item.id === entry.section);
      const group = node('tr', undefined, 'ledger-section'), th = node('th'); th.colSpan = 4; th.scope = 'rowgroup';
      if (stage) { const edit = node('button', sectionName(stage) + '  ›'); edit.type = 'button'; edit.setAttribute('aria-label', 'Edit ' + sectionName(stage)); edit.addEventListener('click', () => openSection(stage.id)); th.append(edit); }
      else th.textContent = String(entry.section);
      group.append(th); body.append(group);
    }
    const row = node('tr'); row.dataset.ledgerId = entry.id || '';
    const title = node('th', entry.label); title.scope = 'row';
    if (entry.detail) title.append(node('span', entry.detail, 'ledger-detail'));
    const source = sourceText(entry.source); if (source) title.title = source;
    row.append(title, node('td', fmt(entry.tons), 'numeric'), node('td', mcr(entry.costCr), 'numeric'), node('td', fmt(entry.power), 'numeric'));
    body.append(row);
  }
  if (!(evaluation.ledger || []).length) { const row = node('tr'), cell = node('td', 'No construction ledger is available for this draft.'); cell.colSpan = 4; row.append(cell); body.append(row); }
  table.append(body);
  const foot = node('tfoot'), totalRow = node('tr'), totalLabel = node('th', 'Construction totals'); totalLabel.scope = 'row';
  totalRow.append(totalLabel, node('td', fmt(totals.usedTons), 'numeric'), node('td', mcr(totals.costCr), 'numeric'), node('td', fmt(totals.powerRequired), 'numeric'));
  foot.append(totalRow); table.append(foot); target.append(table);
}

function metric(label, value, negative = false) {
  const row = node('div', undefined, 'metric');
  row.append(node('dt', label), node('dd', value, negative ? 'negative' : ''));
  return row;
}

function renderTotals() {
  const totals = view.evaluation.totals || {};
  const strip = $('compact-summary'); strip.replaceChildren();
  for (const [label, value, negative] of [
    ['Hull', fmt(totals.tonnage) + ' dT', false],
    ['Cargo available', fmt(totals.cargoTons) + ' dT', totals.cargoTons < 0],
    ['Construction', 'MCr ' + mcr(totals.costCr), false],
    ['Power remaining', fmt(totals.powerRemaining), totals.powerRemaining < 0],
  ]) {
    const item = node('div', undefined, 'compact-item'); item.append(node('span', label), node('strong', value, negative ? 'negative' : '')); strip.append(item);
  }
  const target = $('summary-metrics'); target.replaceChildren();
  const cost = node('div', undefined, 'cost-total');
  cost.append(node('span', 'Construction cost', 'metric-label'), node('span', 'MCr ' + mcr(totals.costCr), 'metric-value'), node('p', money(totals.costCr), 'help'));
  target.append(cost);
  const dl = node('dl', undefined, 'metrics');
  for (const [label, value, negative] of [
    ['Hull displacement', fmt(totals.tonnage) + ' dT', false],
    ['Construction dTons', fmt(totals.usedTons) + ' dT', false],
    ['Space remaining', fmt(totals.remainingTons) + ' dT', totals.remainingTons < 0],
    ['Cargo available', fmt(totals.cargoTons) + ' dT', totals.cargoTons < 0],
    ['Power generated', fmt(totals.powerGenerated), false],
    ['Power required', fmt(totals.powerRequired), false],
    ['Power remaining', fmt(totals.powerRemaining), totals.powerRemaining < 0],
    ['Hull points', fmt(totals.hullPoints), false],
    ['Sensor DM', fmt(totals.sensorDM), false],
    ['Required tech level', fmt(totals.requiredTechLevel), false],
    ['Monthly maintenance', money(totals.maintenanceCr), false],
    ['Monthly mortgage', money(totals.monthlyMortgageCr), false],
  ]) dl.append(metric(label, value, negative));
  const dmNames = {brokerDM:'Broker',pilotDM:'Pilot',repairDM:'Repair attempts',stewardDM:'Steward'};
  for (const [key,value] of Object.entries(view.evaluation.quirks?.modifiers || {})) {
    if (dmNames[key] && value) dl.append(metric(dmNames[key] + ' quirk DM', (value > 0 ? '+' : '') + fmt(value)));
  }
  target.append(dl);
  const status = $('design-status');
  status.textContent = {checked:'Checks passed',review:'Review needed',invalid:'Needs attention'}[view.evaluation.status] || 'Unresolved';
  status.className = 'tag ' + (['checked','review','invalid'].includes(view.evaluation.status) ? view.evaluation.status : 'review');
  renderLifeSupport(totals);
}

function renderLifeSupport(totals) {
  const section = $('life-support');
  section.hidden = !Object.hasOwn(totals, 'lssCarried');
  const target = $('life-support-metrics'); target.replaceChildren();
  if (section.hidden) return;
  const carried = node('div', undefined, 'lss-stock');
  carried.append(node('span', 'Carried / internal capacity', 'metric-label'), node('strong', fmt(totals.lssCarried) + ' / ' + fmt(totals.lssInternalCapacity) + ' units', 'metric-value'));
  target.append(carried);
  const endurance = finite(totals.lssEnduranceDays) ? fmt(totals.lssEnduranceDays) + ' days'
    : totals.lssDailyUse === 0 ? 'No occupants counted' : 'Unresolved';
  const list = node('dl', undefined, 'metrics');
  list.append(
    metric('Internal stowage', fmt(totals.lssInternalUnits) + ' units'),
    metric('Cargo overflow', fmt(totals.lssCargoUnits) + ' units · ' + fmt(totals.lssCargoTons) + ' dT'),
    metric('Daily use', fmt(totals.lssDailyUse) + ' units/day'),
    metric('Endurance', endurance),
    metric('Retail stock value', money(totals.lssStockValueCr)),
  );
  target.append(list, node('p', 'Endurance uses the current crew and passenger complement. Supply stock value is separate from ship construction cost.', 'help'), node('span', 'Cluster Truck, p14', 'source'));
}

function renderIssues() {
  const target = $('issues'); target.replaceChildren();
  const diagnostics = view.evaluation.diagnostics || [];
  if (!diagnostics.length) target.append(node('p', 'No issues reported for the implemented construction rules.', 'checks-clear'));
  else {
    const list = node('ul', undefined, 'issues');
    for (const item of diagnostics) {
      const severity = ['error','warning','info'].includes(item.severity) ? item.severity : 'warning';
      const row = node('li', undefined, 'issue ' + severity);
      row.dataset.code = item.code || '';
      const message = node('p', item.message);
      const lead = node('span', severity === 'error' ? 'Error: ' : severity === 'warning' ? 'Review: ' : 'Note: ', 'sr-only'); message.prepend(lead);
      row.append(message);
      const source = sourceText(item.source); if (source) row.append(node('span', source, 'source'));
      const stage = (view.catalogue.stages || []).find(stage => stage.id === item.section || (stage.controls || []).some(control => control.field === item.field));
      if (stage) {
        const button = node('button', 'Open ' + sectionName(stage)); button.type = 'button';
        button.addEventListener('click', () => openSection(stage.id, item.field)); row.append(button);
      }
      list.append(row);
    }
    target.append(list);
  }
  const content = $('coverage-content'); content.replaceChildren();
  const source = sourceText(view.catalogue.source);
  if (source) content.append(node('p', source, 'source'));
  content.append(node('p', 'This alpha checks the implemented construction options. A passed check is not a certification of every High Guard rule or design.'));
  const coverage = view.evaluation.coverage || view.catalogue.coverage || {};
  for (const [heading, values] of [['Implemented', coverage.implemented], ['Not yet implemented', coverage.notImplemented]]) {
    if (!Array.isArray(values) || !values.length) continue;
    content.append(node('h3', heading));
    const list = node('ul'); for (const value of values) { const text = coverageText(value); if (text) list.append(node('li', text)); } content.append(list);
  }
}

function populateSelect(select, items, placeholder, selected, name) {
  select.replaceChildren(); const empty = node('option', placeholder); empty.value = ''; select.append(empty);
  for (const item of items) { const option = node('option', name(item)); option.value = item.id; select.append(option); }
  select.value = items.some(item => item.id === selected) ? selected : '';
}

function renderPrintSheet() {
  const {design, catalogue, evaluation} = view;
  const totals = evaluation.totals || {};
  const controls = (catalogue.stages || []).flatMap(stage => stage.controls || []);
  const label = (field, value = design[field]) => controls.find(control => control.field === field)?.options?.find(option => option.value === value)?.label || String(value ?? '—');
  const sheet = $('print-sheet'); sheet.replaceChildren();
  const header = node('header', undefined, 'print-header');
  header.append(node('p', 'TRAVELLER · SHIP RECORD', 'print-eyebrow'), node('h1', design.name || 'Untitled ship'));
  const status = {checked:'Checked within implemented alpha rules',review:'Review required — see checks',invalid:'Incomplete or invalid — see checks'}[evaluation.status] || 'Unresolved construction';
  header.append(node('p', label('configuration') + ' · ' + fmt(totals.tonnage) + ' dTons · TL ceiling ' + fmt(design.techLevel) + ' · ' + status, 'print-subtitle'));
  sheet.append(header);
  const ratings = node('dl', undefined, 'print-ratings');
  for (const [name, value] of [
    ['Thrust',fmt(design.manoeuvre)],['Jump',fmt(design.jump)],['Armour',fmt(design.armourPoints)],['Hull',fmt(totals.hullPoints)],
    ['Cargo',fmt(totals.cargoTons) + ' dT'],['Sensor DM',fmt(totals.sensorDM)],['Crew',fmt(totals.crewCount)],['Required TL',fmt(totals.requiredTechLevel)],
  ]) { const cell = node('div'); cell.append(node('dt', name), node('dd', value)); ratings.append(cell); }
  sheet.append(ratings);
  const panel = title => { const box = node('section', undefined, 'print-panel'); box.append(node('h2', title)); return box; };
  const rows = values => {
    const list = node('dl', undefined, 'print-metrics');
    for (const [name, value] of values) { const row = node('div'); row.append(node('dt',name),node('dd',value)); list.append(row); }
    return list;
  };
  const overview = node('div', undefined, 'print-grid');
  const systems = panel('Flight & systems');
  systems.append(rows([
    ['Computer',label('computer')],['Sensors',label('sensors')],['Power',fmt(totals.powerGenerated) + ' generated / ' + fmt(totals.powerRequired) + ' required'],
    ['Power remaining',fmt(totals.powerRemaining)],['Fuel carried',fmt(totals.fuelTons) + ' dT'],['Reactor fuel endurance',fmt(design.fuelWeeks) + ' weeks'],
    ['Construction allocation',fmt(totals.usedTons) + ' dT'],['Space remaining',fmt(totals.remainingTons) + ' dT'],
  ]));
  const finances = panel('Construction & monthly costs');
  finances.append(rows([
    ['Ship price','MCr ' + mcr(totals.costCr)],['Mortgage',money(totals.monthlyMortgageCr)],['Maintenance',money(totals.maintenanceCr)],
    ['Crew payroll',money(totals.monthlySalaryCr)],['Assigned-crew support',money(totals.monthlyLifeSupportCr)],['Budgeted jump fuel',money(totals.monthlyJumpFuelCr)],
    ['Monthly budget',money(totals.monthlyOperatingCr)],
  ]),node('p','Operating budget excludes port fees, reactor fuel purchases and unassigned passenger costs.','print-small'));
  overview.append(systems,finances); sheet.append(overview);
  const suppliesAndQuirks = node('div', undefined, 'print-grid');
  const supplies = panel('Life support supplies');
  const endurance = finite(totals.lssEnduranceDays) ? fmt(totals.lssEnduranceDays) + ' days' : totals.lssDailyUse === 0 ? 'No occupants counted' : 'Unresolved';
  supplies.append(rows([
    ['Carried / internal capacity',fmt(totals.lssCarried) + ' / ' + fmt(totals.lssInternalCapacity) + ' LSS'],
    ['Internal stores',fmt(totals.lssInternalUnits) + ' LSS'],['Cargo stores',fmt(totals.lssCargoUnits) + ' LSS · ' + fmt(totals.lssCargoTons) + ' dT'],
    ['Consumption',fmt(totals.lssDailyUse) + ' LSS/day'],['Endurance',endurance],['Retail stock value',money(totals.lssStockValueCr)],
  ]),node('p','Current crew and additional passengers determine endurance. LSS stock value is separate from construction cost. Cluster Truck p14.','print-small'));
  const quirks = panel('Ship quirks');
  const quirkOptions = controls.find(control => control.type === 'quirks')?.options || [];
  const quirkList = node('ul', undefined, 'print-quirks');
  for (const id of design.quirks || []) {
    const quirk = quirkOptions.find(option => option.value === id);
    const item = node('li'); item.append(node('strong',quirk?.label || id));
    if (quirk?.help) item.append(node('span',quirk.help));
    quirkList.append(item);
  }
  if (!(design.quirks || []).length) quirks.append(node('p','No quirks selected.','print-small')); else quirks.append(quirkList);
  const dmNames = {brokerDM:'Broker',pilotDM:'Pilot',repairDM:'Repair attempts',stewardDM:'Steward'};
  const modifiers = Object.entries(evaluation.quirks?.modifiers || {}).filter(([key,value]) => dmNames[key] && value);
  if (modifiers.length) quirks.append(node('p','Check adjustments: ' + modifiers.map(([key,value]) => dmNames[key] + ' DM' + (value > 0 ? '+' : '') + fmt(value)).join('; ') + '.','print-small'));
  quirks.append(node('p','Sensor DM above includes sensor quirks. Core Rulebook Update 2022 p188.','print-small'));
  suppliesAndQuirks.append(supplies,quirks); sheet.append(suppliesAndQuirks);

  const construction = panel('Construction');
  const ledger = node('table',undefined,'print-ledger');
  const head = node('thead'), headRow = node('tr');
  for (const title of ['Component','dTons','MCr','Power']) { const th = node('th',title); th.scope='col'; headRow.append(th); }
  head.append(headRow); ledger.append(head);
  const body = node('tbody');
  for (const entry of evaluation.ledger || []) {
    const row = node('tr'); const title = node('th',entry.label); title.scope='row';
    if (entry.detail) title.append(node('span',entry.detail,'print-component-detail'));
    row.append(title,node('td',fmt(entry.tons)),node('td',mcr(entry.costCr)),node('td',fmt(entry.power))); body.append(row);
  }
  ledger.append(body);
  const footer = node('tfoot'), total = node('tr'), totalTitle = node('th','Construction totals'); totalTitle.scope='row';
  total.append(totalTitle,node('td',fmt(totals.usedTons)),node('td',mcr(totals.costCr)),node('td',fmt(totals.powerRequired))); footer.append(total); ledger.append(footer);
  construction.append(ledger,node('p','Power required is the engine’s operating requirement; jump and normal operation are separate cases.','print-small')); sheet.append(construction);

  const crew = panel('Crew assignments');
  const crewControl = controls.find(control => control.field === 'crew');
  const roleLabel = (field,value) => crewControl?.columns?.find(column => column.field === field)?.options?.find(option => option.value === value)?.label || String(value ?? '—');
  if ((design.crew || []).length) {
    const table = node('table',undefined,'print-crew'); const thead = node('thead'), headings = node('tr');
    for (const title of ['Role','People','Accommodation']) { const th=node('th',title); th.scope='col'; headings.append(th); }
    thead.append(headings); table.append(thead); const tbody=node('tbody');
    for (const record of design.crew) { const row=node('tr'); row.append(node('td',roleLabel('role',record.role)),node('td',fmt(record.quantity)),node('td',roleLabel('accommodation',record.accommodation))); tbody.append(row); }
    table.append(tbody); crew.append(table);
  } else crew.append(node('p','No crew assigned.','print-small'));
  sheet.append(crew);
  if (design.notes) { const notes=panel('Design notes'); notes.append(node('p',design.notes,'print-notes')); sheet.append(notes); }
  if ((evaluation.diagnostics || []).length) {
    const checks=panel('Checks & referee decisions'), list=node('ul',undefined,'print-checks');
    for (const issue of evaluation.diagnostics) list.append(node('li',(issue.severity === 'error' ? 'Error: ' : 'Review: ') + issue.message));
    checks.append(list); sheet.append(checks);
  }
  const scope=node('footer',undefined,'print-scope');
  const coverage = evaluation.coverage || catalogue.coverage || {};
  const implemented = (coverage.implemented || []).map(coverageText).filter(Boolean);
  const limits = (coverage.notImplemented || []).map(coverageText).filter(Boolean);
  scope.append(node('p',sourceText(catalogue.source) + ' · Ship Builder ' + (catalogue.version || 'Alpha')),
    node('p','Alpha coverage: ' + (implemented[0] || 'Implemented construction rules only.') + ' A checked result is limited to the implemented rules.'),
    node('p',limits.length ? 'Outside this release: ' + limits.join(' ') : 'Confirm source exceptions and referee choices before use.'));
  sheet.append(scope);
  $('print-output').classList.add('structured-ready');
}

function renderFiles() {
  const saved = $('saved-design'), examples = $('example-design');
  populateSelect(saved, view.savedDesigns || [], 'Choose a saved design', saved.value, item => item.name || 'Untitled ship');
  populateSelect(examples, view.catalogue.examples || [], 'Choose an example', examples.value, item => item.name);
  $('load-design').disabled = view.busy || !saved.value;
  $('load-example').disabled = view.busy || !examples.value;
  saved.disabled = view.busy; examples.disabled = view.busy;
  $('example-note').textContent = (view.catalogue.examples || []).find(item => item.id === examples.value)?.description || '';
  $('storage-note').textContent = view.storageStatus?.message || 'Saved designs stay in this browser. Export a JSON backup to keep a separate copy.';
  $('storage-note').classList.toggle('negative', view.storageStatus?.level === 'error');
  for (const id of ['save-design','save-copy']) $(id).disabled = view.busy || view.storageStatus?.canSave === false;
  for (const id of ['new-design','refresh-saved','import-file','export-design','print-design']) $(id).disabled = view.busy;
}

function render(next) {
  const focused = document.activeElement;
  const focusId = focused?.id;
  const selection = focused?.tagName === 'INPUT' && ['text','search'].includes(focused.type) || focused?.tagName === 'TEXTAREA'
    ? [focused.selectionStart, focused.selectionEnd] : null;
  view = next;
  $('ship-name').value = view.design.name || '';
  $('ship-notes').value = view.design.notes || '';
  $('ship-name').disabled = view.busy; $('ship-notes').disabled = view.busy;
  $('draft-status').textContent = view.busy ? 'Saving…' : view.dirty ? 'Unsaved changes' : view.currentId ? 'Saved design' : 'New design';
  $('source-note').textContent = sourceText(view.catalogue.source) || (view.catalogue.version ? 'Worksheet basis: ' + view.catalogue.version : 'Source-backed construction alpha');
  renderNavigation(); renderTotals(); renderLedger(); renderEditors(); renderIssues(); renderFiles();
  const statblock = view.statblock ?? api.getStatblock();
  $('print-statblock').textContent = typeof statblock === 'string' ? statblock : JSON.stringify(statblock, null, 2);
  renderPrintSheet();
  if (focusId) {
    const replacement = $(focusId);
    if (replacement && !replacement.disabled) {
      replacement.focus({preventScroll:true});
      if (selection && typeof replacement.setSelectionRange === 'function') replacement.setSelectionRange(...selection);
    }
  }
}

$('ship-name').addEventListener('change', event => safely(() => api.setIdentity({name:event.target.value})));
$('ship-notes').addEventListener('change', event => safely(() => api.setIdentity({notes:event.target.value})));
$('show-sources').addEventListener('change', event => document.querySelector('main.shell').classList.toggle('show-sources', event.target.checked));
$('new-design').addEventListener('click', () => { if (canReplace()) safely(() => api.newDesign(), 'New ship draft opened.'); });
$('save-design').addEventListener('click', () => safely(() => api.saveDesign({asNew:false}), 'Design saved in this browser.'));
$('save-copy').addEventListener('click', () => safely(() => api.saveDesign({asNew:true}), 'A separate copy was saved in this browser.'));
$('refresh-saved').addEventListener('click', () => safely(() => api.refreshSaved(), 'Saved-design list refreshed.'));
$('saved-design').addEventListener('change', () => { $('load-design').disabled = view.busy || !$('saved-design').value; });
$('example-design').addEventListener('change', () => {
  $('load-example').disabled = view.busy || !$('example-design').value;
  $('example-note').textContent = (view.catalogue.examples || []).find(item => item.id === $('example-design').value)?.description || '';
});
$('load-design').addEventListener('click', () => { const id = $('saved-design').value; if (id && canReplace()) safely(() => api.loadDesign(id), 'Saved ship loaded.'); });
$('load-example').addEventListener('click', () => { const id = $('example-design').value; if (id && canReplace()) safely(() => api.loadExample(id), 'Example opened as an unsaved draft.'); });
$('expand-editors').addEventListener('click', () => {
  const stages = editorStages();
  const allOpen = stages.length > 0 && stages.every(stage => openSections.has(stage.id));
  for (const stage of stages) {
    if (allOpen) openSections.delete(stage.id); else openSections.add(stage.id);
    const details = $('section-' + safeId(stage.id)); if (details) details.open = !allOpen;
  }
  updateExpandButton();
});
$('export-design').addEventListener('click', () => safely(() => {
  const json = api.exportDesign();
  const blob = new Blob([json], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const link = node('a'); link.href = url;
  link.download = (view.design.name || 'traveller-ship').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0,80) + '.json';
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}, 'JSON backup prepared.'));
$('import-file').addEventListener('change', event => {
  const file = event.target.files?.[0]; event.target.value = '';
  if (!file || !canReplace()) return;
  const revision = view.draftRevision;
  safely(async () => {
    if (file.size > 1000000) throw new Error('That JSON file exceeds the 1 MB import limit.');
    const text = await file.text();
    return api.importDesign(text, revision);
  }, 'JSON opened as an unsaved draft.');
});
$('print-design').addEventListener('click', () => safely(() => {
  const statblock = api.getStatblock();
  $('print-statblock').textContent = typeof statblock === 'string' ? statblock : JSON.stringify(statblock, null, 2);
  renderPrintSheet();
  window.print();
}));
window.addEventListener('beforeunload', event => { if (view?.dirty) { event.preventDefault(); event.returnValue = ''; } });
api.subscribe(render);
render(api.getView());
