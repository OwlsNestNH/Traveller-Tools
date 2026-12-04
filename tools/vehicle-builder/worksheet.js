/* Alternate front page; the existing app owns the design, validation and persistence. */
'use strict';
(() => {
  const view = 'worksheet';
  document.querySelector('#worksheet-scope .info-button').dataset.info =
    document.querySelector('#worksheet-scope-content').innerHTML;
  const snapshot = () => JSON.stringify(state);
  let baseline = snapshot();
  document.addEventListener('vehicle-design-baseline', () => { baseline = snapshot(); });
  document.querySelector('[data-ws-new]').addEventListener('click', () => {
    if (snapshot() !== baseline &&
        !window.confirm('Start a new build and discard unsaved edits? Saved designs will not be changed.')) return;
    state = presets('blank');
    baseline = snapshot();
    for (const pending of [systemPicks, systemQuantities, systemConfigs])
      for (const key of Object.keys(pending)) delete pending[key];
    tab = view;
    filter = '';
    group = 'All';
    render();
    window.scrollTo({top:0});
    const name = document.querySelector('#vehicle-name');
    name.focus();
    name.select();
    toast('New build started');
  });
  const openSection = id => `<button type="button" class="ws-section" data-tab="${id}">Open ${esc(tabs.find(([key]) => key === id)[1])}&nbsp;<span aria-hidden="true">→</span></button>`;
  const line = name => result.ledger.find(x => x.name === name);
  const dash = '—';
  const spaces = x => x == null ? dash : fmt(x);
  const cost = x => x == null ? dash : money(x);
  const share = x => x == null || !result.capacity ? dash : fmt(100 * x / result.capacity)+'%';
  const number = (label, key, attrs) => field(label, key, 'number', attrs);
  const whole = 'min="0" step="1"';
  const row = (category, controls, budget, minTL, perSpace, extra = '') =>
    `<tr><th scope="row">${category}</th><td class="ws-controls">${controls}</td><td class="ws-number">${cost(budget?.cost)}</td><td class="ws-number">${cost(perSpace)}</td><td class="ws-number">${spaces(budget?.spaces)}</td><td class="ws-number">${share(budget?.spaces)}</td><td class="ws-number">${minTL == null ? dash : esc(minTL)}</td><td class="ws-more">${extra}</td></tr>`;
  const label = (value, empty) => `<span class="ws-description">${esc(value || empty)}</span>`;
  const equipmentIn = (option, section) => option && U.section(option, F) === section && !option.Name.startsWith('Control System');
  const quickPicker = (section, caption, choices) => choices.length ?
    `<div class="ws-quick"><select aria-label="Choose ${esc(caption)} to add" data-ws-pick="${section}"><option value="">Choose to add…</option>${choices.map(([value,label])=>`<option value="${esc(value)}">${esc(label)}</option>`).join('')}</select><button type="button" data-ws-add="${section}" aria-label="Add selected ${esc(caption)}" disabled>Add</button></div>` : '';
  const quickEquipment = (section, caption) => {
    const choices = F.options.filter(o=>equipmentIn(o,section)&&o.TL<=state.tl).sort((a,b)=>a.Name.localeCompare(b.Name));
    const installed = state.equipment.map((item,i)=>({item,i,option:F.options.find(o=>o.Name===item.name)})).filter(x=>equipmentIn(x.option,section));
    const names = new Map(installed.map(({item,option})=>[`${item.name}${item.quantity>1?' × '+item.quantity:''}`,option._source]));
    const budget = installed.length ? result.ledger.filter(entry=>names.has(entry.name)&&names.get(entry.name)===entry.source)
      .reduce((sum,entry)=>({cost:sum.cost+entry.cost,spaces:sum.spaces+entry.spaces}),{cost:0,spaces:0}) : undefined;
    const controls = (installed.length ? `<ul class="ws-items">${installed.map(({item,i,option})=>{
      const detail=equipmentDetail(option,item);
      return `<li><span>${esc(item.name)}${detail?`<small>${esc(detail)}</small>`:''}</span><input type="number" min="1" max="1000000" step="1" data-option-qty="${i}" aria-label="${esc(U.quantityLabel(option))} of ${esc(item.name)}" value="${esc(item.quantity)}"><button type="button" data-remove-option="${i}" aria-label="Remove ${esc(item.name)}">Remove</button></li>`;
    }).join('')}</ul>` : label('', 'None fitted')) + quickPicker(section, caption, choices.map(o=>[o.Name,`${o.Name} · TL${o.TL}+`]));
    return row(caption,controls,budget,undefined,undefined,openSection(section));
  };
  const quickFeatures = () =>
    (state.features.length ? `<ul class="ws-items ws-feature-items">${state.features.map(name=>`<li><span>${esc(name)}</span><button type="button" data-remove-feature="${esc(name)}" aria-label="Remove ${esc(name)}">Remove</button></li>`).join('')}</ul>` : label('', 'None fitted')) +
    quickPicker('features','feature',U.availableFeatures(F,state).map(f=>f['Feature Effect']).filter(name=>!state.features.includes(name)).map(name=>[name,name]));
  const quickDrives = () => {
    const options=D.Secondary.filter(a=>a.Secondary!=='n/a'&&a.Secondary!=='none'&&a.TL<=state.tl);
    return [0,1].map(i=>{
      const current=state.aux[i]||'none',name=`Auxiliary drive ${i+1}`;
      const available=options.filter(a=>!state.aux.includes(a.Secondary)||a.Secondary===current);
      return `<div class="worksheet-field"><label class="field">${name}<select data-aux="${i}"><option value="none">None</option>${available.map(a=>`<option value="${esc(a.Secondary)}" ${current===a.Secondary?'selected':''}>${esc(a.Secondary)}</option>`).join('')}${current!=='none'&&!available.some(a=>a.Secondary===current)?`<option value="${esc(current)}" selected>${esc(current)}</option>`:''}</select></label>${choiceInfo(name,'aux',current)}</div>`;
    }).join('');
  };
  document.addEventListener('change',event=>{
    const pick=event.target.closest('[data-ws-pick]');
    if(pick)pick.nextElementSibling.disabled=!pick.value;
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-ws-add]');
    if(!button||button.disabled||tab!==view)return;
    const section=button.dataset.wsAdd,name=button.previousElementSibling.value;
    if(section==='features'){
      if(state.features.includes(name)||!U.availableFeatures(F,state).some(f=>f['Feature Effect']===name))return;
      state.features.push(name);
    } else {
      const o=F.options.find(x=>x.Name===name&&equipmentIn(x,section)&&x.TL<=state.tl);
      if(!o)return;
      const configured=['highFidelity','hardened','mast','rangeBoost','armSize','strIncrease','dexIncrease'];
      const existing=state.equipment.find(item=>item.name===o.Name&&!configured.some(key=>item[key]));
      const quantity=defaultSystemQuantity(o);
      if(existing)existing.quantity=Math.min(1000000,existing.quantity+quantity);
      else state.equipment.push({name:o.Name,quantity});
    }
    render();
    document.querySelector(`[data-ws-pick="${section}"]`)?.focus();
    toast(section==='features'?'Feature fitted':'Equipment installed');
  });
  const availableLabel = (e, name) => e.length ? `${e.length} ${name}` : '';
  const calculationNotes = () => `<details class="ws-notes"><summary>Notes about calculations</summary><p>Costs are in credits. The chassis row includes features and other baseline adjustments. Base Cr/Space is the vehicle type’s unadjusted rate. Some grouped rows show no separate figures; the full ledger itemizes the build.</p><p>Both pages implement the same conventional new-construction rules. Refits, biological vehicles, custom robot brains, orbital planning and combat resolution are not automated. Certain specialist combinations need referee review.</p><button class="ws-coverage" data-action="sources">Open rules coverage &amp; page references</button><p>Both pages use the same JSON format. Save before opening the other page; it will open a separate draft. On the same site, either view can restore the browser save.</p>${openSection('record')}</details>`;
  const defaultSummary = renderSummary;
  renderSummary = function () {
    document.body.classList.toggle('ws-front', tab === view);
    if (tab !== view) return defaultSummary();
    const pct = result.capacity ? Math.round(100 * result.used / result.capacity) : 0;
    const stat = (name, value) => `<tr><th scope="row">${name}</th><td>${value}</td></tr>`;
    const speed = v => {
      const row = D.SpeedBand.find(x => x['Speed Band'] === v);
      return esc(band(v)) + (row?.['High KPH'] > 0 ? `<br>${fmt(row['Low KPH'])}–${fmt(row['High KPH'])} km/h` : '');
    };
    const range = v => result.infinite ? 'Source-dependent' : `${fmt(v)} km`;
    const issues = result.issues.length;
    const status = result.valid ? issues ? `${issues} to review` : 'Checks passed' : 'Fix required';
    $('#summary').innerHTML = `<section class="ws-stats"><h2>Live vehicle stats</h2><table><tbody>${
      stat('Speed', speed(result.speed)) + stat('Range', range(result.range)) +
      stat('Cruise speed', speed(result.cruise)) + stat('Cruise range', range(result.cruiseRange)) +
      stat('Agility', signed(result.agility)) + stat('Comfort', result.comfort === null ? 'No occupants' : `${fmt(result.comfort)} CP/person`) +
      stat('Hull / structure', `${fmt(result.hull)} / ${fmt(result.structure)}`) + stat('Shipping', `${fmt(result.shipping)} t`) +
      stat('Spaces used', `${fmt(result.used)} / ${fmt(result.capacity)} (${pct}%)`) +
      stat('Spaces remaining', fmt(result.remaining)) + stat('Cost', money(result.total))
    }</tbody></table><p class="ws-status ${result.valid ? '' : 'ws-error'}">${status}</p></section>
    <details class="ws-notes" open><summary>Save / load</summary><div class="ws-actions">
      <button data-action="local-save">Save in this browser</button><button data-action="local-load">Restore browser save</button>
      <button data-action="save">Save JSON</button>
    </div></details>${calculationNotes()}${issues ? `<details class="ws-notes" open><summary>Construction checks (${issues})</summary>${issuesHTML()}</details>` : ''}`;
  };

  views[view] = () => {
    const nominal = number('Nominal Spaces', 'spaces', 'min="1" max="1000000" step="1"');
    const tl = number('Tech Level','tl','min="0" max="20" step="1"');
    const type = select('Vehicle type','type',F.types.map(x=>[x.Type, `${x.Type} · TL${x.TL}+`]));
    const plant = select('Primary power','power',F.powers.map(p=>[p.Power, `${p.Power} · TL${p.TL}+`]));
    const auxiliary = state.aux.filter(x=>x&&x!=='none');
    const primary = F.powers.find(x=>x.Power===state.power);
    const auxCost = auxiliary.length ? auxiliary.map(name => line(name)).filter(Boolean) : [];
    const auxBudget = auxCost.length ? auxCost.reduce((a,v)=>({cost:a.cost+v.cost,spaces:a.spaces+v.spaces}),{cost:0,spaces:0}) : undefined;
    const chassis = `<span class="ws-description"><b>Built-in chassis traits:</b> ${esc(result.chassisTraits.join(', ') || 'None')}</span>`;
    const granted = result.grantedTraits.length ?
      `<ul class="ws-list">${result.grantedTraits.map(({trait,source})=>`<li>${esc(trait)} (${esc(source)})</li>`).join('')}</ul>` : label('', 'None');
    const controls = [
      row('Vehicle type', type+nominal+tl+chassis, line('Chassis, features & customisations'), result.t.TL, result.t.Cost, openSection('chassis')),
      row('Power plant', plant, line('Primary: '+state.power), primary?.TL, undefined, openSection('power')),
      row('Range', number('Fuel efficiency steps','efficiency','min="-3" max="3" step="1"')+number('Fuel capacity steps','fuel','min="-2" max="100" step="1"'), line('Fuel capacity'), undefined, undefined, openSection('power')),
      row('Auxiliary drives', quickDrives(), auxBudget, undefined, undefined, openSection('power')),
      row('Fitted features', quickFeatures(), undefined, undefined, undefined, openSection('features')),
      row('Granted traits', granted, undefined, undefined, undefined),
      row('Protection', number('Added overall armour','armour',whole), line('Added armour'), undefined, undefined, openSection('armour')),
      ...[['equipment','Core options'],['external','External options'],['internal','Interior & comfort'],['automation','Computers & automation']].map(([id, caption])=>quickEquipment(id,caption)),
      row('Weapon mounts', label(availableLabel(state.weapons,'mount(s)'),'None fitted'), undefined, undefined, undefined, openSection('weapons')),
      row('Crew seating', number('Crew','crew',whole)+number('Crew Spaces per person','crewSpace','min="0.25" max="100" step="0.25"'), {cost:0,spaces:result.crewSpaces}, undefined, undefined, openSection('crew')),
      row('Passenger seating', number('Main group passengers','passengers',whole)+number('Main group Spaces per person','passengerSpace','min="0.25" max="100" step="0.25"')+(state.passengerGroups.length?label(`${result.passengerCount} total across all groups`):''), {cost:0,spaces:result.passengerSpaces}, undefined, undefined, openSection('crew')),
      row('Cargo', number('Cargo Spaces','cargo',whole)+label(`${fmt(state.cargo*250)} kg nominal cargo`), line('Cargo'), undefined, undefined, openSection('crew'))
    ].join('');
    return `<p id="ws-section-help" class="ws-section-help">Build here, or use <strong>Go to section</strong> at the far right of a row for full settings and rules.</p>
    <div class="ws-grid" role="region" aria-label="Vehicle construction worksheet" aria-describedby="ws-section-help" tabindex="0">
      <table class="ws-table"><thead><tr><th scope="col">Section</th><th scope="col">Specification</th><th scope="col">Cost</th><th scope="col">Base Cr/Space</th><th scope="col">Spaces</th><th scope="col">Space %</th><th scope="col">Min TL</th><th scope="col">Go to section</th></tr></thead>
      <tbody>${controls}</tbody><tfoot><tr><th scope="row">Total build</th><td>${fmt(result.remaining)} Spaces remaining</td><td class="ws-number"><strong>${money(result.total)}</strong></td><td></td><td class="ws-number">${fmt(result.used)} / ${fmt(result.capacity)}</td><td class="ws-number">${share(result.used)}</td><td class="ws-number">TL${fmt(state.tl)}</td><td>${openSection('record')}</td></tr></tfoot></table></div>`;
  };
  tabs.unshift([view, 'Worksheet']);
  tab = view;
  render();
})();
