/* Alternate front page; the existing app owns the design, validation and persistence. */
'use strict';
(() => {
  const view = 'worksheet';
  const selectLink = (id, label) => `<button class="ws-section" data-tab="${id}">${label} ↗</button>`;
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
  const list = (values, empty) => values.length ?
    `<ul class="ws-list">${values.map(v => `<li>${esc(v)}</li>`).join('')}</ul>` : label('', empty);
  const installedNames = section => state.equipment.filter(e => {
    const option = F.options.find(o => o.Name === e.name);
    return option && U.section(option, F) === section;
  }).map(e => e.quantity > 1 ? `${e.name} × ${e.quantity}` : e.name);
  const availableLabel = (e, name) => e.length ? `${e.length} ${name}` : '';
  const calculationNotes = () => `<details class="ws-notes"><summary>Notes about calculations</summary><p>Costs are in credits. The chassis row includes features and other baseline adjustments. Base Cr/Space is the vehicle type’s unadjusted rate. Some grouped rows show no separate figures; the full ledger itemizes the build.</p><p>Both pages implement the same conventional new-construction rules. Refits, biological vehicles, custom robot brains, orbital planning and combat resolution are not automated. Certain specialist combinations need referee review.</p><button class="ws-coverage" data-action="sources">Open rules coverage &amp; page references</button><p>Both pages use the same JSON format. Save before opening the other page; it will open a separate draft. On the same site, either view can restore the browser save.</p>${selectLink('record','Full record & ledger')}</details>`;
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
      <button data-action="save">Save JSON</button><button data-action="load">Open design</button>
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
      row('Vehicle type', type+nominal+tl+chassis, line('Chassis, features & customisations'), result.t.TL, result.t.Cost, selectLink('chassis','Chassis')),
      row('Power plant', plant, line('Primary: '+state.power), primary?.TL, undefined, selectLink('power','All power settings')),
      row('Range', number('Fuel efficiency steps','efficiency','min="-3" max="3" step="1"')+number('Fuel capacity steps','fuel','min="-2" max="100" step="1"'), line('Fuel capacity'), undefined, undefined, selectLink('power','Performance')),
      row('Auxiliary drives', list(auxiliary, 'None fitted'), auxBudget, undefined, undefined, selectLink('power','Manage drives')),
      row('Fitted features', list(state.features, 'None fitted'), undefined, undefined, undefined, selectLink('features','Manage features')),
      row('Granted traits', granted, undefined, undefined, undefined),
      row('Protection', number('Added overall armour','armour',whole), line('Added armour'), undefined, undefined, selectLink('armour','Armour & hull')),
      ...[['equipment','Core options'],['external','External options'],['internal','Interior & comfort'],['automation','Computers & automation']].map(([id, caption])=>row(caption,list(installedNames(id),'None fitted'),undefined,undefined,undefined,selectLink(id,'Manage'))),
      row('Weapon mounts', label(availableLabel(state.weapons,'mount(s)'),'None fitted'), undefined, undefined, undefined, selectLink('weapons','Manage mounts')),
      row('Crew seating', number('Crew','crew',whole)+number('Crew Spaces per person','crewSpace','min="0.25" max="100" step="0.25"'), {cost:0,spaces:result.crewSpaces}, undefined, undefined, selectLink('crew','Accommodation')),
      row('Passenger seating', number('Main group passengers','passengers',whole)+number('Main group Spaces per person','passengerSpace','min="0.25" max="100" step="0.25"')+(state.passengerGroups.length?label(`${result.passengerCount} total across all groups`):''), {cost:0,spaces:result.passengerSpaces}, undefined, undefined, selectLink('crew','Passenger groups')),
      row('Cargo', number('Cargo Spaces','cargo',whole)+label(`${fmt(state.cargo*250)} kg nominal cargo`), line('Cargo'), undefined, undefined, selectLink('crew','Cargo & notes'))
    ].join('');
    return `<div class="ws-grid" role="region" aria-label="Vehicle construction worksheet" tabindex="0">
      <table class="ws-table"><thead><tr><th scope="col">Section</th><th scope="col">Specification</th><th scope="col">Cost</th><th scope="col">Base Cr/Space</th><th scope="col">Spaces</th><th scope="col">Space %</th><th scope="col">Min TL</th><th scope="col">Details</th></tr></thead>
      <tbody>${controls}</tbody><tfoot><tr><th scope="row">Total build</th><td>${fmt(result.remaining)} Spaces remaining</td><td class="ws-number"><strong>${money(result.total)}</strong></td><td></td><td class="ws-number">${fmt(result.used)} / ${fmt(result.capacity)}</td><td class="ws-number">${share(result.used)}</td><td class="ws-number">TL${fmt(state.tl)}</td><td>${selectLink('record','Full ledger')}</td></tr></tfoot></table></div>`;
  };
  tabs.unshift([view, 'Worksheet']);
  tab = view;
  render();
})();
