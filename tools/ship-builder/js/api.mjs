import * as engine from '../engine/index.mjs';

// Local application service: the GUI depends on this API, not on rules or storage.
export const STORE_KEY = 'traveller.ship-builder.designs.v1';
export const LOCK_NAME = `${STORE_KEY}.write`;
const MAX_BYTES = 4 * 1024 * 1024;
const clone = value => JSON.parse(JSON.stringify(value));
const fault = (code, message) => Object.assign(new Error(message), {code});
const ok = () => ({level:'ok',code:'ready',message:'Named designs stay in this browser. Export JSON to keep a separate backup.',canSave:true});
const noLocks = () => ({level:'warning',code:'locks-unavailable',message:'This browser cannot coordinate safe saves between tabs. Building and JSON export still work.',canSave:false});
const number = value => Number.isFinite(value) ? new Intl.NumberFormat('en',{maximumFractionDigits:3}).format(Object.is(value,-0) ? 0 : value) : 'Unresolved';
const controlValue = (control, design) => Object.hasOwn(control,'value') ? control.value : design[control.field];
const projectedValue = row => `${typeof row.value === 'number' ? number(row.value) : row.value ?? 'Unresolved'}${row.unit ? ` ${row.unit}` : ''}`;
const presentBlocks = family => (family.blocks || []).filter(block => block.present ?? block.installed ?? true);

export function formatStatblock(design, catalogue, evaluation) {
  const t = evaluation.totals || {}, projection = evaluation.summaryProjection;
  const lifeSupport=evaluation.lifeSupport || {};
  const hasBiosphereOffset=Number.isFinite(lifeSupport.biosphereDailyOffset)&&lifeSupport.biosphereDailyOffset>0;
  const endurance=Number.isFinite(t.lssEnduranceDays) ? number(t.lssEnduranceDays)+' days'
    : t.lssDailyUse!==0 ? 'Unresolved'
    : lifeSupport.awakePeople>0||lifeSupport.frozenPeople>0 ? 'No draw on stores'
    : lifeSupport.awakePeople===0&&lifeSupport.frozenPeople===0 ? 'No occupants counted' : 'Unresolved';
  const period = Number.isFinite(design.accountingDays) ? `${number(design.accountingDays)} days` : 'month';
  const ratePeriod = Number.isFinite(design.ratePeriodDays) && design.ratePeriodDays !== 28 ? `${number(design.ratePeriodDays)}-day rate-period` : 'Monthly';
  const lines = [design.name || 'Untitled ship', `Ship Builder ${catalogue.version || 'Alpha'}`,
    `Source: ${catalogue.source?.title || 'MGT2 High Guard Worksheet'} ${catalogue.source?.version || '1.30.05'} (${catalogue.source?.modifiedDate || '2026-11-28'})`,
    `Status: ${evaluation.status === 'checked' ? 'Checked within the implemented construction rules' : evaluation.status}`,
    'Based on Technetium’s MGT2 High Guard Worksheet v1.30.05.',
    `Hull: ${number(t.tonnage)} dTons | Hull points: ${number(t.hullPoints)} | Required TL: ${number(t.requiredTechLevel)}`,
    `Construction: ${number(t.usedTons)} dTons | Remaining: ${number(t.remainingTons)} dTons | Cargo: ${number(t.cargoTons)} dTons`,
    `Cost: Cr${number(t.costCr)} | Power: ${number(t.powerGenerated)} generated / ${number(t.powerRequired)} required`,
    `${ratePeriod} maintenance: Cr${number(t.maintenanceCr)} | ${ratePeriod === 'Monthly' ? 'Mortgage payment' : ratePeriod + ' mortgage'}: Cr${number(t.monthlyMortgageCr)}`];
  if (projection) {
    if (projection.ratings?.length) lines.push(...projection.ratings.map(row => `${row.label}: ${projectedValue(row)}`));
    for (const group of projection.groups || []) {
      lines.push('', String(group.title || group.id || 'Systems').toUpperCase(), ...(group.rows || []).map(row => `${row.label}: ${projectedValue(row)}`));
      if (group.note) lines.push(group.note);
    }
  } else lines.push(`Thrust: ${number(design.manoeuvre)} | Jump: ${number(design.jump)} | Armour: ${number(design.armourPoints)}`,
    `Sensor DM: ${number(t.sensorDM)} (suite base ${number(t.baseSensorDM)}) | Computer processing: ${number(t.computerBandwidth)}`);
  const dmLabels = {brokerDM:'Broker',pilotDM:'Pilot',repairDM:'Repair attempts',stewardDM:'Steward'};
  const checkModifiers = Object.entries(evaluation.quirks?.modifiers || {}).filter(([key,value]) => dmLabels[key] && value);
  if (checkModifiers.length) lines.push('Quirk check modifiers: ' + checkModifiers.map(([key,value]) => `${dmLabels[key]} ${value>0?'+':''}${number(value)}`).join('; '));
  if (Number.isFinite(t.monthlySalaryCr)) lines.push(`Crew: ${number(t.crewCount)} | Payroll for ${period}: Cr${number(t.monthlySalaryCr)} | Support for ${period}: Cr${number(t.monthlyLifeSupportCr)}`);
  if (Number.isFinite(t.lssCarried)) lines.push('', 'LIFE SUPPORT SUPPLIES (Cluster Truck, p. 14)',
    `Carried: ${number(t.lssCarried)} LSS | Internal capacity: ${number(t.lssInternalCapacity)} LSS`,
    `Internal stores: ${number(t.lssInternalUnits)} LSS | Cargo stores: ${number(t.lssCargoUnits)} LSS (${number(t.lssCargoTons)} dTons)`,
    ...(hasBiosphereOffset ? [`Gross demand: ${number(lifeSupport.grossDailyUse)} LSS/day | Biosphere offset: ${number(lifeSupport.biosphereDailyOffset)} LSS/day (reduces draw; no inventory is added)`] : []),
    `Daily consumption${hasBiosphereOffset?' (net)':''}: ${number(t.lssDailyUse)} LSS | Endurance: ${endurance}`,
    `${Number.isFinite(design.lssUnitPriceCr) ? `Stock value at Cr${number(design.lssUnitPriceCr)}/LSS` : 'Single-unit retail stock value'}: Cr${number(t.lssStockValueCr)} (separate from the ship construction price)`);
  lines.push('', 'CONSTRUCTION');
  for (const row of evaluation.ledger || []) lines.push(`${row.label}${row.detail ? ` — ${row.detail}` : ''}: ${number(row.tons)} dTons; Cr${number(row.costCr)}; ${number(row.power)} power${row.source ? ` [${row.source}]` : ''}`);
  lines.push('', 'SELECTED INPUTS');
  const appendControl = control => {
      const value = controlValue(control,design);
      if (control.type === 'records') {
        for (const row of value || []) lines.push(`  ${control.label}: ${(control.columns || []).map(column => `${column.label}: ${column.options?.find(option => option.value === controlValue(column,row))?.label ?? controlValue(column,row)}`).join('; ')}`);
      } else if (control.type === 'quirks') {
        for (const id of value || []) {
          const quirk = control.options?.find(option => option.value === id);
          lines.push(`  ${quirk?.label || id}${quirk?.help ? ': ' + quirk.help : ''}${quirk?.source ? ' [' + quirk.source + ']' : ''}`);
        }
        if (!value?.length) lines.push(`  ${control.label}: None selected`);
      } else {
        const label = control.options?.find(option => option.value === value)?.label ?? (typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value);
        lines.push(`  ${control.label}: ${label ?? ''}${control.unit ? ` ${control.unit}` : ''}${control.mode ? ` (${control.mode})` : ''}`);
      }
  };
  for (const stage of catalogue.stages || []) {
    lines.push(stage.name);
    for (const control of stage.controls || []) appendControl(control);
    for (const family of stage.families || []) {
      for (const block of presentBlocks(family)) {
        lines.push(`  ${block.label || family.name || block.id}`);
        for (const control of block.controls || []) appendControl(control);
      }
    }
  }
  if (evaluation.diagnostics?.length) lines.push('', 'CHECKS', ...evaluation.diagnostics.map(item => `${item.severity.toUpperCase()}: ${item.message}${item.source ? ` [${item.source}]` : ''}`));
  const coverage = evaluation.coverage || catalogue.coverage || {};
  const coverageText = item => typeof item === 'string' ? item : item.label || item.description || String(item);
  const covered = coverage.implemented || coverage.covered || [];
  if (covered.length) lines.push('', 'CONSTRUCTION SCOPE', ...covered.map(coverageText));
  const limits = coverage.notImplemented || [];
  if (limits.length) lines.push('', 'COVERAGE LIMITS', ...limits.map(item => typeof item === 'string' ? item : item.label || item.description || String(item)));
  if (coverage.notes?.length) lines.push('', 'SOURCE QUALIFICATIONS', ...coverage.notes.map(coverageText));
  if (design.notes) lines.push('', 'DESIGN NOTES', design.notes);
  return lines.join('\n');
}

export function createShipApi(options = {}) {
  const rules = options.engine ?? engine;
  let storage;
  try { storage = Object.hasOwn(options,'storage') ? options.storage : globalThis.localStorage; } catch {}
  const locks = Object.hasOwn(options,'locks') ? options.locks : globalThis.navigator?.locks;
  const idFactory = options.idFactory ?? (() => globalThis.crypto.randomUUID());
  const clock = options.clock ?? (() => new Date().toISOString());
  const listeners = new Set();
  let design = rules.createDesign();
  let saved = {schemaVersion:1,revision:0,designs:[]};
  let expected = null;
  let currentId = null;
  let baseline = JSON.stringify(design);
  let status = ok();
  let busy = false;
  let draftRevision = 0;

  function decodeStore(raw) {
    if (raw === null) return {schemaVersion:1,revision:0,designs:[]};
    if (typeof raw !== 'string' || raw.length > MAX_BYTES) throw fault('invalid-store','Saved designs cannot be read safely. Existing browser data has not been changed.');
    let value;
    try { value = JSON.parse(raw); } catch { throw fault('invalid-store','Saved designs contain invalid JSON. Existing browser data has not been changed.'); }
    if (!value || typeof value !== 'object' || Array.isArray(value) || value.schemaVersion !== 1 || !Number.isSafeInteger(value.revision) || value.revision < 0 || !Array.isArray(value.designs) || value.designs.length > 500 || Object.keys(value).some(key => !['schemaVersion','revision','designs'].includes(key))) throw fault('invalid-store','Saved designs use an unsupported or damaged format. Existing browser data has not been changed.');
    const ids = new Set();
    for (const entry of value.designs) {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry) || typeof entry.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(entry.id) || ids.has(entry.id) || typeof entry.updatedAt !== 'string' || entry.updatedAt.length > 40 || Object.keys(entry).some(key => !['id','updatedAt','design'].includes(key))) throw fault('invalid-store','A saved-design record is damaged. Existing browser data has not been changed.');
      ids.add(entry.id);
      try { entry.design = rules.importDesign(JSON.stringify(entry.design)); }
      catch { throw fault('invalid-store','A saved ship uses an unsupported or damaged design format. Existing browser data has not been changed.'); }
    }
    return value;
  }
  function storageFailure(error,code='storage-unavailable') { status = {level:'error',code:code || 'storage-unavailable',message:error.message || 'Browser storage is unavailable. Export the current design to keep it.',canSave:false}; }
  function readStore() {
    if (!storage || typeof storage.getItem !== 'function') throw fault('storage-unavailable','Browser storage is unavailable. You can still build and export ships.');
    const raw = storage.getItem(STORE_KEY);
    const parsed = decodeStore(raw);
    expected = raw; saved = parsed;
  }
  try { readStore(); } catch (error) { storageFailure(error,error.code); }
  if (status.canSave && typeof locks?.request !== 'function') status = noLocks();
  function assertIdle() { if (busy) throw fault('save-pending','A save is in progress. Wait before changing the design.'); }
  function assertRevision(revision,message='The draft changed while the file was being read. Choose the file again to apply it to this draft.') { if (revision !== undefined && revision !== draftRevision) throw fault('draft-changed',message); }
  function listSaved() { return saved.designs.map(entry => ({id:entry.id,name:entry.design.name,updatedAt:entry.updatedAt})); }
  function buildView(value,revision) {
    const catalogue = rules.getCatalogue(value), evaluation = rules.evaluateDesign(value);
    return clone({design:value,catalogue,evaluation,savedDesigns:listSaved(),storageStatus:{...status,canSave:status.canSave && !busy},dirty:baseline !== JSON.stringify(value),busy,draftRevision:revision,currentId,statblock:formatStatblock(value,catalogue,evaluation)});
  }
  function getView() { return buildView(design,draftRevision); }
  function emit(view=getView()) {
    for (const listener of listeners) { try { listener(clone(view)); } catch (error) { globalThis.console?.error('Ship Builder view listener failed',error); } }
    return view;
  }
  function changed(next) { design = next; draftRevision++; return emit(); }
  function setIdentity(patch) {
    assertIdle();
    if (!patch || typeof patch !== 'object' || Array.isArray(patch) || Object.keys(patch).some(key => !['name','notes'].includes(key))) throw fault('invalid-identity','Only the ship name and design notes can be changed here.');
    return changed(rules.importDesign(JSON.stringify({...design,...patch})));
  }
  function setField(field,value) { assertIdle(); return changed(rules.applySelection(design,{field,value})); }
  function applyAction(command) {
    assertIdle();
    if (!command || typeof command !== 'object' || Array.isArray(command) || typeof command.id !== 'string' || !command.id || Object.keys(command).some(key => !['id','choice','expectedDraftRevision'].includes(key))) throw fault('invalid-action','Choose an available worksheet action.');
    assertRevision(command.expectedDraftRevision,'The draft changed before this option could be applied. Review the current design and try again.');
    if (typeof rules.applyAction !== 'function') throw fault('unsupported-action','This design does not support that worksheet action.');
    const selection = {id:command.id,...(Object.hasOwn(command,'choice') ? {choice:command.choice} : {})};
    const next = rules.applyAction(clone(design),selection);
    const prepared = buildView(next,draftRevision+1);
    design = next; draftRevision++;
    return emit(prepared);
  }
  function newDesign() {
    assertIdle(); const next = rules.createDesign(); currentId = null; baseline = JSON.stringify(next); return changed(next);
  }
  function loadExample(id) { assertIdle(); const next = rules.createExample(id); currentId = null; baseline = null; return changed(next); }
  function loadDesign(id) {
    assertIdle();
    const entry = saved.designs.find(item => item.id === id);
    if (!entry) throw fault('not-found','That saved ship is no longer available. Refresh the saved list.');
    design = clone(entry.design); draftRevision++; currentId = entry.id; baseline = JSON.stringify(design); return emit();
  }
  function importDesign(json,revision) {
    assertIdle(); assertRevision(revision);
    let next;
    try { next = rules.importDesign(json); } catch (error) { if (error instanceof SyntaxError) throw fault('invalid-json','This is not valid Ship Builder JSON. Your draft and saved ships are unchanged.'); throw error; }
    currentId = null; baseline = null; return changed(next);
  }
  function refreshSaved() {
    assertIdle();
    try { readStore(); status = typeof locks?.request === 'function' ? ok() : noLocks(); }
    catch (error) { storageFailure(error,error.code); emit(); throw error; }
    return emit();
  }
  async function saveDesign({asNew=false}={}) {
    assertIdle();
    if (!status.canSave) throw fault(status.code,status.message);
    const snapshot = clone(design);
    rules.importDesign(JSON.stringify(snapshot));
    const targetId = asNew || currentId === null ? idFactory() : currentId;
    if (typeof targetId !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(targetId)) throw fault('invalid-id','Unable to create a safe saved-design identifier.');
    const wasExisting = currentId !== null && !asNew;
    busy = true; emit();
    try {
      await locks.request(LOCK_NAME,{mode:'exclusive'},async () => {
        const actual = storage.getItem(STORE_KEY);
        if (actual !== expected) {
          status = {level:'warning',code:'stale-store',message:'Saved ships changed in another tab. Your draft is safe. Refresh the saved list before saving.',canSave:false};
          throw fault(status.code,status.message);
        }
        const records = clone(saved.designs), index = records.findIndex(entry => entry.id === targetId);
        if ((!wasExisting && index !== -1) || (wasExisting && index === -1)) throw fault('id-conflict','The saved-design identifier changed. Refresh the saved list and save a copy.');
        if (index === -1 && records.length >= 500) throw fault('save-limit','This browser already contains 500 saved ships. Export the draft instead.');
        const entry = {id:targetId,updatedAt:clock(),design:snapshot};
        if (index === -1) records.push(entry); else records[index] = entry;
        const candidate = {schemaVersion:1,revision:saved.revision+1,designs:records}, bytes = JSON.stringify(candidate);
        if (bytes.length > MAX_BYTES) throw fault('save-limit','Saved ships exceed the safe storage limit. Export the draft instead.');
        decodeStore(bytes);
        try { storage.setItem(STORE_KEY,bytes); }
        catch {
          let after;
          try { after = storage.getItem(STORE_KEY); }
          catch { status = {level:'error',code:'save-uncertain',message:'Storage could not confirm whether the save completed. Export your draft and reload before saving again.',canSave:false}; throw fault(status.code,status.message); }
          if (after !== bytes) {
            if (after !== expected) { status = {level:'error',code:'save-uncertain',message:'Storage changed during the save. Export your draft and refresh before saving again.',canSave:false}; throw fault(status.code,status.message); }
            status = {level:'warning',code:'save-failed',message:'The browser did not save this ship. Your previous saves are unchanged; retry or export a backup.',canSave:true}; throw fault(status.code,status.message);
          }
        }
        let confirmed;
        try { confirmed = storage.getItem(STORE_KEY); }
        catch { status = {level:'error',code:'save-uncertain',message:'The save was written but could not be verified. Export your draft and reload before saving again.',canSave:false}; throw fault(status.code,status.message); }
        if (confirmed !== bytes) { status = {level:'error',code:'save-uncertain',message:'The browser returned different data after saving. Export your draft and refresh before saving again.',canSave:false}; throw fault(status.code,status.message); }
        expected = bytes; saved = candidate; currentId = targetId; baseline = JSON.stringify(snapshot); status = ok();
      });
    } finally { busy = false; emit(); }
    return getView();
  }
  function subscribe(listener) {
    if (typeof listener !== 'function') throw fault('invalid-listener','A view listener must be a function.');
    listeners.add(listener); return () => listeners.delete(listener);
  }
  return {getView,getStatblock:()=>getView().statblock,setIdentity,setField,applyAction,newDesign,loadExample,loadDesign,refreshSaved,saveDesign,importDesign,exportDesign:()=>rules.exportDesign(design),listSaved,listExamples:()=>clone(rules.getExamples()),subscribe};
}
