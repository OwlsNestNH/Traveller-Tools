import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import * as S from '../js/state.mjs';
import {createDashboardBaseline} from '../js/dashboard-baseline.mjs';

// Real Chromium integration tests. Seed only a fresh synthetic campaign before
// boot; every subsequent campaign change goes through the rendered application
// (including exported synthetic backups loaded through its real import form).
// The only doubles are the external map API and the browser's random-die source.
const require = createRequire(import.meta.url);
const artifacts = fileURLToPath(new URL('../verification-artifacts/', import.meta.url));
const base = process.env.TRAVELLER_TEST_URL || 'http://127.0.0.1:8765/';
const KEY = 'traveller-trade-route-calculator:v1';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const origin = {id:'-110,-70', x:-110, y:-70, name:'Mail Origin', sector:'Spinward Marches', hex:'1910', uwp:'A788899-C', zone:'Safe'};
const destination = {...origin, id:'-111,-70', x:-111, name:'Mail Destination', hex:'1810'};
const worlds = [origin, destination];
const mapWorlds = worlds.map(w => ({Name:w.name, Hex:w.hex, UWP:w.uwp, PBG:'703', Zone:'', WorldX:w.x, WorldY:w.y, Sector:w.sector}));
const summary = {
  suite:'Mail real-browser verification', startedAt:new Date().toISOString(),
  baseURL:base, node:process.version, githubSHA:process.env.GITHUB_SHA || null,
  requestedCommit:process.env.TRAVELLER_COMMIT || null, browser:null,
  fixtures:'Synthetic campaigns, intercepted Traveller Map API, automatic dice fixed to 3',
  cases:[], errors:[],
};
const expectedCases=["whole-panel-disclosure-desktop", "whole-panel-disclosure-mobile", "settings-and-independent-rolls", "unavailable-and-undo-check", "repeat-mail-checks-replace-result-and-preserve-audit", "offscreen-mail-draft-invalidated-check-and-undo", "offscreen-mail-draft-invalidated-same-id-import", "whole-consignment-capacity", "accept-jump-deliver-and-undo", "cancel-before-first-jump-full-hold-and-recheck", "first-departure-survives-return-time-route-and-reload", "current-and-legacy-mail-export-import", "cancelled-mail-archive-keeps-mixed-contracts-clean", "manual-mail-reset-does-not-affect-freight", "cancel-read-only-and-stale-cross-tab-confirmation", "toolbar-and-collapsible-mail-details", "combined-freight-and-referee-edit", "political-territory-default-and-preference", "reload-and-read-only-history"];
let browser;
await mkdir(artifacts, {recursive:true});

function campaign({capacity='60', configured=true}={}) {
  const state = S.initial();
  state.initialized = true;
  state.name = 'Disposable Mail browser verification';
  state.bank = '100000';
  state.actual = origin.id;
  state.worlds = Object.fromEntries(worlds.map(w => [w.id, structuredClone(w)]));
  state.route = worlds.map(w => w.id);
  state.ship.capacity = capacity;
  state.ship.armed = configured;
  state.trader.rank = configured ? 2 : 0;
  state.trader.soc = configured ? 1 : 0;
  state.dashboardBaseline = createDashboardBaseline(state);
  return S.validate(state);
}
const errorText = error => error?.stack || String(error);
const read = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), KEY);
const mail = page => page.locator('#mail-card');
const mailSummary = page => mail(page).locator(':scope > summary');
const storageSnapshot = page => page.evaluate(() => ({
  local:Object.fromEntries(Object.keys(localStorage).sort().map(key => [key, localStorage.getItem(key)])),
  session:Object.fromEntries(Object.keys(sessionStorage).sort().map(key => [key, sessionStorage.getItem(key)])),
}));
const modal = page => page.locator('#modal[open]');
const fill = (page, name, value) => modal(page).locator('[name="'+name+'"]').fill(String(value));
const tab = (page, name) => page.locator('#tabs').getByRole('button', {name, exact:true}).click();
const moneyState = state => ({bank:state.bank, hours:state.hours, lots:state.lots, contracts:state.contracts, ledger:state.ledger});
const latestSearch = state => state.events.filter(e => Array.isArray(e.offers)).at(-1);
const freightRows = page => page.locator('#main tbody tr').filter({hasText:'Freight contract'}).allTextContents();
const contractRow = (page, id) => page.locator('#main tbody tr').filter({hasText:id});
const cancelButtons = (page, id) => page.locator('[data-action="mail-cancel"][data-arg="'+id+'"]');
const contract = (state, id) => state.contracts.find(c => c.id === id);
const unchangedAccounting = state => ({bank:state.bank, hours:state.hours, lots:state.lots, ledger:state.ledger});

const normalized = value => value.replace(/\s+/g, ' ').trim();
const manualRoll = 'Availability roll: manual 2D total 12; 12 + 7 DM = 19 (12+ required) Container roll: manual 1D total 3';
const calculationDetails = page => mail(page).locator('details').filter({has:page.locator('summary').filter({hasText:/^How was this calculated\?$/})});
async function toggleMailPanel(page, open, {key=null}={}) {
  assert.equal(await mail(page).evaluate(el => el.open), !open, 'Exercise an actual outer disclosure state change');
  if (key) { await mailSummary(page).focus(); await mailSummary(page).press(key); }
  else await mailSummary(page).click();
  await page.waitForFunction(expected => document.querySelector('#mail-card')?.open === expected, open);
  // Native toggle events are queued. Let the session-state listener finish
  // before a tab change destroys the old node and renders another disclosure.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
async function openMailPanel(page) {
  if (!await mail(page).evaluate(el => el.open)) await toggleMailPanel(page, true);
}
async function compactMailPanel(page, expected) {
  const card = mail(page), summary = mailSummary(page);
  assert.equal(await card.evaluate(el => el.tagName), 'DETAILS', 'The entire Mail panel is a native disclosure');
  assert.equal(await card.getAttribute('aria-label'), 'Mail');
  assert.equal(await card.evaluate(el => el.firstElementChild.tagName), 'SUMMARY', 'The disclosure summary comes before its body');
  assert.equal(await summary.count(), 1);
  assert.equal(await card.evaluate(el => el.children.length), 2, 'The whole panel consists only of its summary and collapsible body');
  assert.equal(await card.locator(':scope > .panel-body').count(), 1);
  assert.equal(await summary.evaluate(el => el.tabIndex), 0, 'The native summary participates in keyboard navigation');
  assert.equal(await summary.locator('button, a, input, select, textarea, [role="button"]').count(), 0, 'Summary contains no nested interactive controls');
  assert.equal(await card.evaluate(el => el.open), false);
  assert.equal(await card.locator(':scope > .panel-body').isVisible(), false, 'All Mail content is hidden while the panel is collapsed');
  const visible = normalized(await card.innerText());
  assert.equal(visible, normalized(await summary.innerText()), 'Only the title and compact summary remain visible');
  assert.equal(await summary.locator('strong').innerText(), 'Mail');
  const status = summary.locator('.mail-card-status');
  assert.equal(await status.isVisible(), true, 'Current result remains visible while Mail is collapsed');
  assert.equal(await status.getAttribute('role'), 'status');
  assert.equal(normalized(await status.innerText()), expected);
  assert.doesNotMatch(visible, /From Settings:|Availability roll:|Container roll:|How was this calculated|Containers rolled|Edit mail settings/);
  const bounds = await card.boundingBox(), viewport = page.viewportSize();
  assert.ok(bounds.height <= 140, 'Collapsed Mail remains a compact header on desktop and mobile');
  assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= viewport.width + 2, 'Compact Mail fits the viewport');
  assert.ok(await page.locator('main').evaluate(el => el.scrollWidth <= el.clientWidth + 2), 'Compact Mail does not overflow the main content');
}
async function visibleRoll(page, expected) {
  await openMailPanel(page);
  const card = mail(page), roll = card.locator('.mail-result .mail-roll-summary');
  assert.equal(await calculationDetails(page).count(), 1);
  assert.equal(await calculationDetails(page).evaluate(el => el.open), false, 'The roll must be readable before expanding calculation details');
  assert.equal(await roll.count(), 1);
  assert.equal(await roll.isVisible(), true);
  assert.equal(await roll.evaluate(el => el.closest('details')?.id === 'mail-card'), true, 'Roll summary is inside the open outer panel and outside collapsed calculation/accepted details');
  assert.equal(normalized(await roll.innerText()), expected);
  const visible = normalized(await card.innerText());
  assert.ok(visible.includes(expected), 'The complete formula is visible after expanding the outer Mail panel');
  assert.doesNotMatch(visible, /Freight-band DM|Origin world DM/, 'Detailed calculation is still collapsed');
  assert.equal(await card.getByRole('button', {name:'Audit', exact:true}).isVisible(), true);
}
async function contractToolbar(page) {
  const toolbar = page.locator('#contract-actions');
  assert.equal(await toolbar.count(), 1);
  assert.deepEqual(await toolbar.getByRole('button').allTextContents(), ['Find contracts','Manual contract','Check for mail','Find passengers','Set passenger capacity']);
  const check = page.locator('#main [data-action="mail-check"]');
  assert.equal(await check.count(), 1, 'Only one Check for mail action exists');
  assert.equal(await mail(page).locator('[data-action="mail-check"]').count(), 0, 'The Mail card no longer owns the check action');
  assert.equal(await check.evaluate(el => el.parentElement.id === 'contract-actions' && el.previousElementSibling.dataset.action === 'contract-manual'), true, 'Check follows Manual contract in the contract toolbar');
  await page.mouse.move(0, 0); // Compare resting primary styles, not a hovered button.
  const buttons = await toolbar.getByRole('button').evaluateAll(elements => elements.map(el => {
    const style = getComputedStyle(el), rect = el.getBoundingClientRect();
    return {label:el.textContent, primary:el.classList.contains('primary'), background:style.backgroundColor, color:style.color, border:style.borderColor, x:rect.x, right:rect.right, y:rect.y};
  }));
  assert.equal(buttons[0].background, 'rgb(98, 211, 221)', 'Find contracts retains the existing light-blue primary background');
  for (const button of buttons) {
    assert.equal(button.primary, true, button.label+' uses primary styling');
    for (const property of ['background','color','border']) assert.equal(button[property], buttons[0][property], button.label+' matches Find contracts '+property);
    assert.ok(button.x >= 0 && button.right <= page.viewportSize().width + 2, button.label+' fits the viewport');
  }
  if (page.viewportSize().width > 600) {
    assert.ok(buttons.every(button => button.y === buttons[0].y), 'Desktop actions share a row');
    assert.ok(buttons[0].x < buttons[1].x && buttons[1].x < buttons[2].x, 'Desktop visual order matches toolbar order');
  }
}
async function toggleAccepted(page, open, {keyboard=false}={}) {
  await openMailPanel(page);
  const details = page.locator('#mail-accepted-details');
  assert.equal(await details.count(), 1);
  assert.equal(await details.evaluate(el => el.tagName), 'DETAILS', 'Accepted mail uses a native disclosure');
  assert.equal(await details.evaluate(el => el.open), !open, 'Exercise an actual disclosure state change');
  const summary = details.locator(':scope > summary');
  if (keyboard) { await summary.focus(); await summary.press('Enter'); }
  else await summary.click();
  await page.waitForFunction(expected => document.querySelector('#mail-accepted-details')?.open === expected, open);
}
async function savedRowRoll(page, id, expected) {
  const row = page.locator('#main tbody tr').filter({hasText:id});
  assert.equal(await row.count(), 1);
  const roll = row.locator('td').first().locator('.mail-roll-summary');
  assert.equal(await roll.isVisible(), true, 'Persisted contract roll is immediately visible in its description cell');
  assert.equal(normalized(await roll.innerText()), expected);
  assert.ok(normalized(await row.innerText()).includes(expected));
}
async function cancelledRowHidden(page, id) {
  assert.equal(await contractRow(page, id).count(), 0, 'Cancelled Mail is absent from the main Contracts tables, not merely disabled or visually hidden');
  assert.equal(await page.locator('#main [data-action="contract-audit"][data-arg="'+id+'"]').count(), 0, 'The cancelled contract Audit/View action is no longer in the main Contracts list');
  assert.equal(await cancelButtons(page, id).count(), 0, 'Cancelled Mail cannot be cancelled again');
}
async function openMailAudit(page) {
  await openMailPanel(page);
  await mail(page).getByRole('button', {name:'Audit', exact:true}).click();
  assert.equal(await page.locator('#modal-title').innerText(), 'Mail roll audit');
  assert.equal(await page.locator('#modal-submit').isVisible(), false, 'The Mail audit is read-only');
  assert.equal(await modal(page).locator('input, select, textarea, [data-mutate]').count(), 0);
  return modal(page).locator('.mail-audit').innerText();
}

async function submit(page, name) {
  await modal(page).getByRole('button', {name, exact:true}).click();
  await page.waitForFunction(() => !document.querySelector('#modal').open || !!document.querySelector('#modal-error').textContent);
  assert.equal(await page.locator('#modal-error').textContent(), '', 'The UI commit must not report an error');
  await page.locator('#modal').waitFor({state:'hidden'});
}
async function cancel(page) {
  await modal(page).getByRole('button', {name:'Cancel', exact:true}).click();
  await page.locator('#modal').waitFor({state:'hidden'});
}
async function closeAudit(page) {
  await modal(page).getByRole('button', {name:'Close', exact:true}).click();
  await page.locator('#modal').waitFor({state:'hidden'});
}
async function openCheck(page, {combined=false}={}) {
  if (combined) await page.getByRole('button', {name:'Find contracts', exact:true}).click();
  else await page.locator('#contract-actions').getByRole('button', {name:'Check for mail', exact:true}).click();
  await modal(page).locator('[name="destination"]').selectOption(destination.id);
}
async function checkMail(page, {combined=false, dice=8, availability=12, containers=3, days=17}={}) {
  await openCheck(page, {combined});
  // null keeps the actual automatic search roll. Empty strings keep automatic
  // mail availability/container rolls independently of the search roll.
  if (dice !== null) await fill(page, 'dice', dice);
  await fill(page, 'skill', 0);
  await fill(page, 'characteristic', 0);
  await modal(page).getByText('Manual mail rolls (optional)', {exact:true}).click();
  await fill(page, 'mailAvailability', availability);
  await fill(page, 'mailContainers', containers);
  if (combined) {
    await fill(page, 'days', days);
    await modal(page).getByText('Override freight / mail dice', {exact:true}).click();
    await fill(page, 'diceSequence', Array(256).fill(3).join(','));
  }
  await submit(page, combined ? 'Generate offers' : 'Check for mail');
  return latestSearch(await read(page));
}
async function undo(page) {
  await tab(page, 'History');
  await page.getByRole('button', {name:'Undo latest change', exact:true}).click();
  await tab(page, 'Contracts');
}
async function acceptMail(page) {
  await openMailPanel(page);
  await mail(page).getByRole('button', {name:'Accept whole mail consignment', exact:true}).click();
  assert.match(await modal(page).textContent(), /does not pay you yet/);
  await submit(page, 'Accept whole contract');
}
async function openMailCancel(page, id, {details=false}={}) {
  if (details) await openMailPanel(page);
  const target = details ? page.locator('#mail-accepted-details') : contractRow(page, id);
  await target.locator('[data-action="mail-cancel"][data-arg="'+id+'"]').click();
  assert.equal(await page.locator('#modal-title').innerText(), 'Cancel mail');
  assert.equal(await modal(page).getByRole('button', {name:'Cancel mail and start over', exact:true}).isEnabled(), true);
}
async function commitMailCancel(page, id) {
  await openMailCancel(page, id);
  await submit(page, 'Cancel mail and start over');
}
async function committedJump(page, hours=168) {
  await tab(page, 'Overview');
  await page.locator('[data-action="jump"]').click();
  await fill(page, 'hours', hours);
  await submit(page, 'COMMIT JUMP');
  await tab(page, 'Contracts');
}
async function exportCampaign(page) {
  await tab(page, 'Settings');
  const downloadReady = page.waitForEvent('download');
  {const utility=page.locator('#main').getByRole('button',{name:'Backup all ships',exact:true,includeHidden:true});for(const detail of await utility.locator('xpath=ancestor::details').all())if(!await detail.evaluate(el=>el.open))await detail.locator(':scope > summary').click({position:{x:8,y:8}});await utility.click();}
  const download = await downloadReady;
  const stream = await download.createReadStream();
  assert.ok(stream, 'A real JSON backup is downloaded');
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  assert.equal(await download.failure(), null);
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
async function importCampaign(page, state, filename='synthetic-mail-backup.json') {
  // Validate the synthetic fixture before exercising the real import flow.
  S.validate(structuredClone(state));
  await page.locator('#import-file').setInputFiles({name:filename, mimeType:'application/json', buffer:Buffer.from(JSON.stringify(state))});
  await page.getByRole('heading', {name:'Load campaign (JSON)', exact:true}).waitFor();
  await modal(page).locator('[name="backed"]').check();
  await submit(page, 'Replace selected ship');
  await tab(page, 'Contracts');
}
async function assertCancelBlocked(page, id, reason) {
  const buttons = cancelButtons(page, id);
  assert.ok(await buttons.count() > 0, 'An accepted mail contract explains why cancellation is unavailable');
  for (const button of await buttons.all()) assert.equal(await button.isDisabled(), true);
  assert.match(await contractRow(page, id).innerText(), reason);
}
async function historyAudit(page, id) {
  await tab(page, 'History');
  await page.locator('[data-action="event-audit"][data-arg="'+id+'"]').click();
  assert.equal(await modal(page).locator('[data-action="contract-accept"]').count(), 0);
  assert.equal(await page.locator('#modal-submit').isVisible(), false, 'Historical offers are read-only');
}
async function screenshot(page, result, filename, target=page) {
  await target.screenshot({path:join(artifacts, filename), ...(target === page ? {fullPage:true} : {})});
  result.screenshots.push(filename);
}
async function runCase(id, options, body) {
  const result = {id, status:'running', startedAt:new Date().toISOString(), screenshots:[], errors:[], pageErrors:[], unexpectedRequests:[]};
  summary.cases.push(result);
  let context;
  let traceStarted = false;
  try {
    context = await browser.newContext({viewport:{width:1440, height:1100}, serviceWorkers:'block'});
    context.setDefaultTimeout(15000);
    context.setDefaultNavigationTimeout(20000);
    context.on('page', page => page.on('pageerror', error => result.pageErrors.push(errorText(error))));
    await context.tracing.start({screenshots:true, snapshots:true, sources:true});
    traceStarted = true;
    const initial = campaign(options);
    await context.addInitScript(({key, initial, appOrigin}) => {
      if (location.origin !== appOrigin) return;
      // A guard is essential: reload and second-tab checks must retain the
      // campaign written by real UI actions instead of silently reseeding it.
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(initial));
      const nativeRandom = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = function(array) {
        if (array instanceof Uint32Array && array.length === 1) { array[0] = 2; return array; }
        return nativeRandom(array);
      };
    }, {key:KEY, initial, appOrigin:new URL(base).origin});
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin === new URL(base).origin) return route.continue();
      if (url.origin === 'https://travellermap.com' && url.pathname.startsWith('/api/')) {
        const headers = {'Access-Control-Allow-Origin':'*'};
        if (url.pathname.endsWith('/jumpworlds')) return route.fulfill({json:{Worlds:mapWorlds}, headers});
        if (url.pathname.endsWith('/universe')) return route.fulfill({json:{Sectors:[{Names:[{Text:'Spinward Marches'}], Abbreviation:'Spin', X:-4, Y:-1}]}, headers});
        if (url.pathname.endsWith('/metadata')) return route.fulfill({json:{Subsectors:[{Index:'C', Name:'Regina'}]}, headers});
        if (url.pathname.endsWith('/sec')) return route.fulfill({json:'Hex\tName\r\n'+mapWorlds.map(w => w.Hex+'\t'+w.Name).join('\r\n'), headers});
      }
      result.unexpectedRequests.push(url.href);
      return route.abort('blockedbyclient');
    });
    const page = await context.newPage();
    await page.goto(base);
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    await body(page, context, result, initial);
    assert.deepEqual(result.pageErrors, [], 'No uncaught browser errors');
    assert.deepEqual(result.unexpectedRequests, [], 'No live external network dependencies');
    result.status = 'passed';
  } catch (error) {
    result.status = 'failed';
    result.errors.push(errorText(error));
    for (const [index, page] of (context?.pages() || []).entries()) {
      if (page.isClosed()) continue;
      try { await screenshot(page, result, 'mail-'+id+'-failure-'+(index+1)+'.png'); }
      catch (captureError) { result.errors.push('Failure screenshot: '+errorText(captureError)); }
    }
  } finally {
    if (traceStarted) {
      result.trace = 'mail-'+id+'-trace.zip';
      try { await context.tracing.stop({path:join(artifacts, result.trace)}); }
      catch (error) { result.status='failed'; result.errors.push('Trace save: '+errorText(error)); }
    }
    if (context) {
      try { await context.close(); }
      catch (error) { result.status='failed'; result.errors.push('Context close: '+errorText(error)); }
    }
    result.finishedAt = new Date().toISOString();
    console.log(result.status.toUpperCase()+': '+id);
    for (const error of result.errors) console.error(error);
  }
}

try {
  summary.testedCommit = execFileSync('git', ['rev-parse', 'HEAD'], {cwd:root, encoding:'utf8'}).trim();
  if (summary.requestedCommit) assert.equal(summary.testedCommit, summary.requestedCommit, 'Test the exact requested PR head');
  const playwright = require(process.argv[2] || 'playwright');
  browser = await playwright.chromium.launch({headless:true, ...(process.env.TRAVELLER_BROWSER_CHANNEL ? {channel:process.env.TRAVELLER_BROWSER_CHANNEL} : {})});
  summary.browser = {name:'Chromium', version:browser.version(), channel:process.env.TRAVELLER_BROWSER_CHANNEL || 'bundled', headless:true};

  for (const [size, viewport] of [['desktop',{width:1440,height:1100}], ['mobile',{width:390,height:844}]]) {
    await runCase('whole-panel-disclosure-'+size, {}, async (page, context, result, initial) => {
      await page.setViewportSize(viewport);
      await contractToolbar(page);
      await compactMailPanel(page, 'Not checked this session');
      await screenshot(page, result, 'mail-'+size+'-panel-default-compact.png');
      const untouchedStorage = await storageSnapshot(page);
      const collapsedHeight = (await mail(page).boundingBox()).height;
      await toggleMailPanel(page, true, {key:'Enter'});
      assert.equal(await mail(page).getByRole('button', {name:'Edit mail settings', exact:true}).isVisible(), true);
      assert.match(await mail(page).innerText(), /No mail check in this session/);
      assert.ok((await mail(page).boundingBox()).height > collapsedHeight + 40, 'Opening reveals the full Mail body');
      await tab(page, 'History');
      await tab(page, 'Contracts');
      assert.equal(await mail(page).evaluate(el => el.open), true, 'Open outer panel survives tab changes');
      await toggleMailPanel(page, false, {key:'Space'});
      await tab(page, 'Settings');
      await tab(page, 'Contracts');
      await compactMailPanel(page, 'Not checked this session');
      assert.deepEqual(await read(page), initial, 'Initial disclosure gestures do not alter campaign state');
      assert.deepEqual(await storageSnapshot(page), untouchedStorage, 'Disclosure preferences are not written to local or session storage');

      // The toolbar remains usable while the entire Mail card is genuinely shut.
      // Neither this check helper nor these assertions silently opens the panel.
      const search = await checkMail(page);
      await compactMailPanel(page, 'Mail available · 15 t · Cr 75,000 on delivery');
      assert.equal(await page.locator('#message').isVisible(), true);
      assert.match(await page.locator('#message').innerText(), /Mail available: 3 containers, 15 tons/);
      assert.deepEqual(moneyState(await read(page)), moneyState(initial), 'A collapsed check records history without changing accounting');
      assert.equal(await page.locator('#mail-accepted-details').count(), 0);
      await screenshot(page, result, 'mail-'+size+'-panel-offer-compact.png');
      await toggleMailPanel(page, true, {key:'Space'});
      await visibleRoll(page, manualRoll);
      assert.equal(await mail(page).getByRole('button', {name:'Accept whole mail consignment', exact:true}).isVisible(), true);
      const originalAudit = normalized(await openMailAudit(page));
      await closeAudit(page);
      await screenshot(page, result, 'mail-'+size+'-panel-offer-expanded.png');
      const checkedState = await read(page), checkedStorage = await storageSnapshot(page);
      const offerRow = page.locator('#main tbody tr').filter({hasText:'Mail contract'});
      const originalOffer = normalized(await offerRow.innerText());
      await toggleMailPanel(page, false, {key:'Enter'});
      await tab(page, 'History');
      await tab(page, 'Contracts');
      await compactMailPanel(page, 'Mail available · 15 t · Cr 75,000 on delivery');
      await toggleMailPanel(page, true);
      await visibleRoll(page, manualRoll);
      assert.equal(normalized(await offerRow.innerText()), originalOffer, 'Closing and reopening retains the same actionable offer');
      assert.deepEqual(await read(page), checkedState, 'The offer, dice, audit and History remain unchanged');
      assert.deepEqual(await storageSnapshot(page), checkedStorage, 'Toggling a checked panel writes no persisted state');

      // Real referee edits must survive collapse and update the compact terms,
      // while recorded dice and the original search remain immutable.
      await mail(page).getByRole('button', {name:'Edit / referee override', exact:true}).click();
      await fill(page, 'description', 'Priority dispatch');
      await fill(page, 'quantity', 10);
      await fill(page, 'payment', 60000);
      await fill(page, 'due', '');
      await fill(page, 'reason', 'Referee replaces one container');
      await submit(page, 'Save');
      assert.equal(await mail(page).evaluate(el => el.open), true, 'An offer edit preserves the open outer panel');
      const editedState = await read(page), editedStorage = await storageSnapshot(page);
      assert.deepEqual(editedState.events.find(event => event.id === search.id), search);
      assert.equal(editedState.events.find(event => event.label === 'Contract offer edit').offer.overrides.length, 1);
      await toggleMailPanel(page, false);
      await compactMailPanel(page, 'Mail available · 10 t · Cr 60,000 on delivery');
      await toggleMailPanel(page, true);
      await visibleRoll(page, manualRoll);
      assert.match(await mail(page).innerText(), /Referee-edited terms/);
      assert.equal(normalized(await openMailAudit(page)), originalAudit, 'Reopening does not reroll or replace the recorded calculation');
      await closeAudit(page);
      await mail(page).getByRole('button', {name:'Edit / referee override', exact:true}).click();
      assert.equal(await modal(page).locator('[name="description"]').inputValue(), 'Priority dispatch');
      assert.equal(await modal(page).locator('[name="quantity"]').inputValue(), '10');
      assert.equal(await modal(page).locator('[name="payment"]').inputValue(), '60000');
      await cancel(page);
      await toggleMailPanel(page, false);
      assert.deepEqual(await read(page), editedState);
      assert.deepEqual(await storageSnapshot(page), editedStorage, 'Disclosure, Audit and dismissed editing preserve every stored byte');

      // Persisted/table actions remain independent of whether Mail is open.
      await offerRow.getByRole('button', {name:'Accept', exact:true}).click();
      await submit(page, 'Accept whole contract');
      const accepted = await read(page), id = accepted.contracts.at(-1).id;
      await compactMailPanel(page, 'Mail accepted · 10 t reserved · Cr 60,000 on delivery');
      assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), true, 'Newly accepted inner details start open even inside a closed outer panel');
      await savedRowRoll(page, id, manualRoll);
      await screenshot(page, result, 'mail-'+size+'-panel-accepted-compact.png');
      await toggleMailPanel(page, true);
      await toggleAccepted(page, false, {keyboard:true});
      assert.equal(await mail(page).evaluate(el => el.open), true, 'Closing accepted details does not close the outer panel');
      await visibleRoll(page, manualRoll);
      await mail(page).getByText('How was this calculated?', {exact:true}).click();
      assert.equal(await calculationDetails(page).evaluate(el => el.open), true);
      const acceptedStorage = await storageSnapshot(page);
      await toggleMailPanel(page, false);
      assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), false);
      assert.equal(await calculationDetails(page).evaluate(el => el.open), true, 'Closing the outer panel does not toggle its calculation disclosure');
      await toggleMailPanel(page, true);
      assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), false, 'Reopening Mail retains collapsed accepted details');
      assert.equal(await calculationDetails(page).evaluate(el => el.open), true, 'Reopening Mail retains expanded calculations');
      await mail(page).getByText('How was this calculated?', {exact:true}).click();
      await toggleMailPanel(page, false);
      await tab(page, 'History');
      await tab(page, 'Contracts');
      await compactMailPanel(page, 'Mail accepted · 10 t reserved · Cr 60,000 on delivery');
      assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), false, 'Outer and inner collapse preferences survive rendering independently');
      await toggleMailPanel(page, true);
      assert.equal(normalized(await openMailAudit(page)), originalAudit, 'Audit is available after opening Mail while accepted details remain shut');
      await closeAudit(page);
      await toggleMailPanel(page, false);
      assert.deepEqual(await read(page), accepted);
      assert.deepEqual(await storageSnapshot(page), acceptedStorage, 'Nested disclosure changes cannot alter contracts, dice, History or storage');
      await commitMailCancel(page, id);
      await compactMailPanel(page, 'Mail cancelled · 10 t released · No payment');
      await cancelledRowHidden(page, id);
      assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), false, 'Cancellation preserves the independent inner preference');
      assert.equal(contract(await read(page), id).status, 'cancelled');
      assert.deepEqual(unchangedAccounting(await read(page)), unchangedAccounting(accepted));

      // A new check updates the collapsed summary, never forces Mail open,
      // and resets only the accepted-details preference for the new result.
      await checkMail(page, {availability:2});
      await compactMailPanel(page, 'No mail available');
      assert.match(await page.locator('#message').innerText(), /No mail available this check/);
      assert.equal(await page.locator('#mail-accepted-details').count(), 0);
      await toggleMailPanel(page, true);
      await visibleRoll(page, 'Availability roll: manual 2D total 2; 2 + 7 DM = 9 (12+ required)');
      assert.match(await openMailAudit(page), /Not rolled: no mail available/);
      await closeAudit(page);
      await toggleMailPanel(page, false);
      await checkMail(page);
      await compactMailPanel(page, 'Mail available · 15 t · Cr 75,000 on delivery');
      await page.locator('#main tbody tr').filter({hasText:'Available · unpaid'}).getByRole('button', {name:'Accept', exact:true}).click();
      await submit(page, 'Accept whole contract');
      const nextId = (await read(page)).contracts.at(-1).id;
      assert.notEqual(nextId, id);
      assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), true, 'The new result resets only accepted details to expanded');
      await compactMailPanel(page, 'Mail accepted · 15 t reserved · Cr 75,000 on delivery');
      await toggleMailPanel(page, true);
      await toggleAccepted(page, false);
      await toggleMailPanel(page, false);
      await committedJump(page);
      await compactMailPanel(page, 'Mail accepted · 15 t reserved · Cr 75,000 on delivery');
      await contractRow(page, nextId).getByRole('button', {name:'Deliver', exact:true}).click();
      await submit(page, 'Commit delivery & payout');
      await compactMailPanel(page, 'Mail delivered · 15 t delivered · Cr 75,000 paid');
      assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), false, 'Delivery preserves the separate inner disclosure state');
      await savedRowRoll(page, nextId, manualRoll);
      await screenshot(page, result, 'mail-'+size+'-panel-delivered-compact.png');

      // Transfer the real navigator lock. The original tab retains its session
      // result and must still permit display-only expansion and audit reading.
      const reader = await context.newPage();
      await reader.goto(base);
      await reader.getByText('Read-only: campaign open in another tab.', {exact:true}).waitFor();
      await reader.getByRole('button', {name:'Take over editing', exact:true}).click();
      await reader.getByText('Editing in this tab', {exact:true}).waitFor();
      await page.getByText('Read-only: editing transferred to another tab.', {exact:true}).waitFor();
      const readOnlyState = await read(page), readOnlyStorage = await storageSnapshot(page);
      await compactMailPanel(page, 'Mail delivered · 15 t delivered · Cr 75,000 paid');
      await toggleMailPanel(page, true, {key:'Enter'});
      assert.equal(normalized(await openMailAudit(page)), originalAudit, 'Read-only tabs can expand Mail and inspect its recorded audit');
      await closeAudit(page);
      await toggleAccepted(page, true);
      assert.equal(await mail(page).getByRole('button', {name:'Edit mail settings', exact:true}).isDisabled(), true);
      assert.equal(await page.locator('#contract-actions').getByRole('button', {name:'Check for mail', exact:true}).isDisabled(), true);
      await toggleMailPanel(page, false, {key:'Space'});
      assert.deepEqual(await read(page), readOnlyState);
      assert.deepEqual(await storageSnapshot(page), readOnlyStorage, 'Read-only disclosure and audit actions have no persistence effects');
      await toggleMailPanel(page, true);
      await page.reload();
      await page.getByText('Read-only: campaign open in another tab.', {exact:true}).waitFor();
      await tab(page, 'Contracts');
      await compactMailPanel(page, 'Mail delivered · 15 t delivered · Cr 75,000 paid');
      await savedRowRoll(page, nextId, manualRoll);
      assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0, 'Reload displays the latest recorded result without restoring session offers');
      assert.deepEqual(await read(page), readOnlyState, 'Reload resets presentation to compact without changing saved contracts');
    });
  }

  await runCase('settings-and-independent-rolls', {configured:false}, async (page, context, result, initial) => {
    assert.match(await mail(page).textContent(), /No mail check in this session/);
    assert.match(await mail(page).textContent(), /session-only; previous checks remain read-only in History/);
    assert.match(await mail(page).textContent(), /armed ship No \(\+0\)/);
    assert.deepEqual(await read(page), initial);
    await openMailPanel(page);
    await mail(page).getByRole('button', {name:'Edit mail settings', exact:true}).click();
    assert.equal(await page.locator('#modal-title').textContent(), 'Ship, trader & options');
    await modal(page).locator('[name="armed"]').check();
    await fill(page, 'rank', 2);
    await fill(page, 'soc', 1);
    await submit(page, 'Save');
    assert.match(await mail(page).textContent(), /armed ship Yes \(\+2\).*Naval \/ Scout rank 2.*SOC DM \+1/);
    await tab(page, 'Settings');
    {const utility=page.getByRole('button',{name:'Ship, trader & options',exact:true,includeHidden:true});for(const detail of await utility.locator('xpath=ancestor::details').all())if(!await detail.evaluate(el=>el.open))await detail.locator(':scope > summary').click({position:{x:8,y:8}});await utility.click();}
    assert.equal(await modal(page).locator('[name="armed"]').isChecked(), true);
    assert.equal(await modal(page).locator('[name="rank"]').inputValue(), '2');
    assert.equal(await modal(page).locator('[name="soc"]').inputValue(), '1');
    await cancel(page);
    await tab(page, 'Contracts');
    const beforeChecks = moneyState(await read(page));

    // An interrupted check records nothing and consumes no session offer.
    const beforeCancel = await read(page);
    await openCheck(page);
    assert.equal(await modal(page).locator('[name="days"], [name="diceSequence"]').count(), 0);
    const preview = await page.locator('#mail-dm-preview').textContent();
    await fill(page, 'skill', 2);
    assert.equal(await page.locator('#mail-dm-preview').textContent(), preview, 'Freight-search inputs must not change the mail estimate');
    const manualSummary = modal(page).getByText('Manual mail rolls (optional)', {exact:true});
    await manualSummary.focus();
    await manualSummary.press('Enter');
    assert.equal(await manualSummary.evaluate(el => el.parentElement.open), true, 'Mail roll details open with the keyboard');
    await fill(page, 'mailAvailability', 13);
    assert.equal(await modal(page).locator('[name="mailAvailability"]').evaluate(el => el.validity.rangeOverflow), true);
    await modal(page).getByRole('button', {name:'Check for mail', exact:true}).click();
    assert.equal(await modal(page).count(), 1, 'Native number validity blocks an invalid submission');
    assert.deepEqual(await read(page), beforeCancel);
    await fill(page, 'mailAvailability', 2.5);
    assert.equal(await modal(page).locator('[name="mailAvailability"]').evaluate(el => el.validity.stepMismatch), true);
    await fill(page, 'mailAvailability', 12);
    await fill(page, 'mailContainers', 0);
    assert.equal(await modal(page).locator('[name="mailContainers"]').evaluate(el => el.validity.rangeUnderflow), true);
    await fill(page, 'mailContainers', 7);
    assert.equal(await modal(page).locator('[name="mailContainers"]').evaluate(el => el.validity.rangeOverflow), true);
    await cancel(page);
    assert.deepEqual(await read(page), beforeCancel);

    let audit = await checkMail(page, {dice:null, availability:'', containers:''});
    assert.deepEqual(audit.searchDice, {dice:[3,3], total:6});
    assert.deepEqual(audit.mailAudit.dice, {dice:[3,3], total:6});
    assert.deepEqual(audit.mailAudit.count, {dice:[3], total:3});
    assert.equal(audit.mailAudit.total, 13);
    await visibleRoll(page, 'Availability roll: 2D 3 + 3 = 6; 6 + 7 DM = 13 (12+ required) Container roll: 1D 3 = 3');
    await screenshot(page, result, 'mail-desktop-automatic-roll.png');
    audit = await checkMail(page, {availability:12, containers:''});
    assert.equal(await mail(page).evaluate(el => el.open), true, 'A new check preserves an already-open outer Mail panel');
    assert.deepEqual(audit.mailAudit.dice, {dice:null, total:12, manual:true});
    assert.deepEqual(audit.mailAudit.count, {dice:[3], total:3});
    await visibleRoll(page, 'Availability roll: manual 2D total 12; 12 + 7 DM = 19 (12+ required) Container roll: 1D 3 = 3');
    audit = await checkMail(page, {availability:'', containers:5});
    assert.deepEqual(audit.mailAudit.dice, {dice:[3,3], total:6});
    assert.deepEqual(audit.mailAudit.count, {dice:null, total:5, manual:true});
    await visibleRoll(page, 'Availability roll: 2D 3 + 3 = 6; 6 + 7 DM = 13 (12+ required) Container roll: manual 1D total 5');
    audit = await checkMail(page, {availability:5});
    assert.equal(audit.mailAudit.total, 12);
    assert.match(await mail(page).innerText(), /Mail available/);
    await visibleRoll(page, 'Availability roll: manual 2D total 5; 5 + 7 DM = 12 (12+ required) Container roll: manual 1D total 3');
    audit = await checkMail(page);
    assert.deepEqual(audit.searchDice, {dice:null, total:8, manual:true});
    assert.deepEqual(audit.generatedSearchDice, {dice:[3,3], total:6});
    assert.deepEqual(audit.mailAudit.dice, {dice:null, total:12, manual:true});
    assert.deepEqual(audit.mailAudit.count, {dice:null, total:3, manual:true});
    assert.deepEqual(audit.mailAudit.modifiers, {freight:2, armed:2, lowTech:0, rank:2, soc:1});
    assert.equal(audit.offers.length, 1);
    assert.equal(audit.offers[0].dueHours, null);
    assert.deepEqual(moneyState(await read(page)), beforeChecks, 'Checking creates only history, never income or accepted cargo');
    assert.match(await mail(page).textContent(), /Mail available/);
    assert.match(await mail(page).textContent(), /15 t/);
    assert.match(await mail(page).textContent(), /Cr 75,000/);
    await visibleRoll(page, manualRoll);
    await screenshot(page, result, 'mail-desktop-available.png');
    const beforeAudit = await read(page);
    const originalAuditText = await openMailAudit(page);
    for (const label of ['Recorded search inputs','Origin at this check','Destination at this check','Origin world modifiers','Destination world modifiers','Population DM','Starport DM','Technology DM','Travel-zone DM','Origin world DM','Destination world DM','Distance DM','Search Effect','Combined freight traffic DM','Freight-band DM','Armed ship DM','Low technology DM','Naval / Scout rank DM','Social Standing DM']) assert.ok(originalAuditText.includes(label), label);
    const auditFacts = await modal(page).locator('.mail-audit dt').evaluateAll(labels => labels.map(label => [label.textContent, label.nextElementSibling.textContent]));
    for (const label of ['Distance DM','Low technology DM','Search skill DM','Search characteristic DM']) assert.ok(auditFacts.some(([key,value]) => key === label && value === '+0'), label+' records zero');
    assert.ok(auditFacts.some(([label,value]) => label === 'Search Effect' && value === 'Not applied to mail'), 'Mail audit explicitly excludes the search Effect');
    assert.equal(auditFacts.filter(([label,value]) => label === 'Travel-zone DM' && value === '+0').length, 2, 'Both endpoint zero zone DMs are visible');
    await screenshot(page, result, 'mail-desktop-audit.png');
    await closeAudit(page);
    assert.deepEqual(await read(page), beforeAudit, 'Opening and closing Audit does not change campaign data');
    await visibleRoll(page, manualRoll);
    await mail(page).getByText('How was this calculated?', {exact:true}).click();
    const details = await calculationDetails(page).innerText();
    for (const label of ['Origin world DM','Destination world DM','Distance DM','Search Effect','Population DM','Starport DM','Technology DM','Travel-zone DM','Availability 2D roll','Freight-band DM','Armed ship DM','Low technology DM','Naval / Scout rank DM','Social Standing DM','Final availability result','Container-count die','Manual roll total: 12','Manual roll total: 3','INT-002','INT-004','no automatic deadline or late penalty']) assert.ok(details.includes(label), label);
    await screenshot(page, result, 'mail-desktop-details.png');
    await page.setViewportSize({width:390, height:844});
    const bounds = await mail(page).boundingBox();
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 392, 'Mail card fits a 390px mobile viewport');
    assert.ok(await page.locator('main').evaluate(el => el.scrollWidth <= el.clientWidth + 2), 'Main content does not overflow on mobile');
    const labelWidths = await mail(page).locator('.preview dt').evaluateAll(labels => labels.map(label => label.getBoundingClientRect().width));
    assert.ok(labelWidths.every(width => width >= 90), 'Mail audit labels retain readable columns instead of wrapping one character per line');
    await screenshot(page, result, 'mail-mobile-details.png');
    await mail(page).getByText('How was this calculated?', {exact:true}).click();
    await visibleRoll(page, manualRoll);
    await screenshot(page, result, 'mail-mobile-visible-roll.png');
    assert.equal(normalized(await openMailAudit(page)), normalized(originalAuditText));
    const auditBounds = await modal(page).boundingBox();
    assert.ok(auditBounds.x >= 0 && auditBounds.x + auditBounds.width <= 392, 'Audit dialog fits a 390px viewport');
    assert.ok(await modal(page).locator('.mail-audit').evaluate(el => el.scrollWidth <= el.clientWidth + 2), 'Audit content does not overflow on mobile');
    const auditLabelWidths = await modal(page).locator('.mail-audit .preview dt').evaluateAll(labels => labels.map(label => label.getBoundingClientRect().width));
    assert.ok(auditLabelWidths.length > 0 && auditLabelWidths.every(width => width >= 90), 'Audit labels remain readable on mobile');
    await screenshot(page, result, 'mail-mobile-audit.png');
    await closeAudit(page);
    // Later Settings edits must not silently recalculate the saved check.
    await mail(page).getByRole('button', {name:'Edit mail settings', exact:true}).click();
    await modal(page).locator('[name="armed"]').uncheck();
    await fill(page, 'rank', 0);
    await fill(page, 'soc', -2);
    await submit(page, 'Save');
    await visibleRoll(page, manualRoll);
    assert.equal(normalized(await openMailAudit(page)), normalized(originalAuditText), 'Audit uses recorded settings, not current values');
    await closeAudit(page);
    assert.deepEqual(latestSearch(await read(page)), audit, 'Settings edits leave the recorded search immutable');
  });

  await runCase('unavailable-and-undo-check', {}, async (page, context, result, initial) => {
    const audit = await checkMail(page, {dice:2, availability:2, containers:6});
    assert.match(await mail(page).textContent(), /No mail available/);
    assert.match(await mail(page).textContent(), /No containers or payment offered/);
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0);
    assert.equal(audit.offers.length, 0);
    assert.equal('count' in audit.mailAudit, false, 'An unavailable check never rolls containers');
    assert.deepEqual(moneyState(await read(page)), moneyState(initial));
    await visibleRoll(page, 'Availability roll: manual 2D total 2; 2 + 7 DM = 9 (12+ required)');
    assert.doesNotMatch(await mail(page).locator('.mail-result').innerText(), /Container roll|1D/);
    await screenshot(page, result, 'mail-desktop-unavailable.png');
    assert.match(await openMailAudit(page), /Not rolled: no mail available/);
    await closeAudit(page);
    await mail(page).getByText('How was this calculated?', {exact:true}).click();
    assert.match(await calculationDetails(page).innerText(), /Not rolled: no mail available/);
    await screenshot(page, result, 'mail-desktop-unavailable-details.png');
    await undo(page);
    assert.match(await mail(page).textContent(), /No mail check in this session/);
    assert.deepEqual(moneyState(await read(page)), moneyState(initial));
  });

  await runCase('repeat-mail-checks-replace-result-and-preserve-audit', {}, async (page, context, result, initial) => {
    const first = await checkMail(page);
    const originalFirst = structuredClone(first);
    assert.equal((await read(page)).latestMailCheckId, first.id);
    await compactMailPanel(page, 'Mail available · 15 t · Cr 75,000 on delivery');
    assert.equal(await page.locator('#main tbody tr').filter({hasText:'Mail contract'}).count(), 1);
    const reader = await context.newPage();
    await reader.goto(base);
    await reader.getByText('Read-only: campaign open in another tab.', {exact:true}).waitFor();
    await tab(reader, 'Contracts');
    await compactMailPanel(reader, 'Previous mail result · Offer no longer active');

    const second = await checkMail(page, {availability:2});
    assert.equal(second.supersedesMailCheckId, first.id, 'The replacement records which check it superseded');
    assert.equal((await read(page)).latestMailCheckId, second.id);
    assert.equal(await mail(page).count(), 1, 'Repeated checks never stack Mail panels');
    await compactMailPanel(page, 'No mail available');
    assert.equal(await page.locator('#main tbody tr').filter({hasText:'Mail contract'}).count(), 0, 'An unavailable result replaces the earlier offer');
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0);
    const originalSecond = structuredClone(second);
    await screenshot(page, result, 'mail-repeated-check-unavailable-replaces-offer.png');
    await reader.waitForFunction(() => document.querySelector('#mail-card .mail-card-status')?.textContent === 'No mail available');
    assert.equal(await mail(reader).count(), 1);
    assert.equal(await reader.locator('[data-action="contract-accept"]').count(), 0);
    const unavailableState = await read(page);
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    await compactMailPanel(page, 'No mail available');
    assert.equal(await mail(page).count(), 1);
    assert.deepEqual(await read(page), unavailableState, 'Unavailable latest results also survive reload without campaign mutation');
    const unavailableBackup = await exportCampaign(page);
    await importCampaign(page, unavailableBackup, 'synthetic-latest-unavailable-mail-result.json');
    await compactMailPanel(page, 'No mail available');
    assert.equal((await read(page)).latestMailCheckId, second.id);
    assert.deepEqual((await read(page)).events, unavailableState.events);

    const third = await checkMail(page, {containers:1});
    assert.equal(third.supersedesMailCheckId, second.id);
    const current = await read(page);
    assert.equal(current.latestMailCheckId, third.id);
    assert.equal(await mail(page).count(), 1);
    await compactMailPanel(page, 'Mail available · 5 t · Cr 25,000 on delivery');
    const offers = page.locator('#main tbody tr').filter({hasText:'Mail contract'});
    assert.equal(await offers.count(), 1, 'Only the latest Mail offer is actionable');
    assert.ok((await offers.innerText()).includes(third.offers[0].offerId));
    assert.equal(await page.locator('[data-action="contract-accept"][data-arg="'+first.offers[0].offerId+'"]').count(), 0, 'The older offer cannot be accepted');
    assert.deepEqual(current.events.find(e => e.id === first.id), originalFirst);
    assert.deepEqual(current.events.find(e => e.id === second.id), originalSecond);
    assert.deepEqual(moneyState(current), moneyState(initial), 'Repeated checks never reserve cargo or pay money');
    await screenshot(page, result, 'mail-repeated-check-latest-offer-only.png');
    await reader.waitForFunction(() => document.querySelector('#mail-card .mail-card-status')?.textContent === 'Previous mail result · Offer no longer active' && document.querySelector('#mail-card .mail-result .mail-roll-summary')?.textContent.includes('manual 1D total 1'));
    await compactMailPanel(reader, 'Previous mail result · Offer no longer active');
    assert.equal(await mail(reader).count(), 1);
    assert.equal(await reader.locator('[data-action="contract-accept"]').count(), 0, 'Cross-tab replacement never restores actionable historical offers');
    await visibleRoll(reader, 'Availability roll: manual 2D total 12; 12 + 7 DM = 19 (12+ required) Container roll: manual 1D total 1');
    await screenshot(reader, result, 'mail-read-only-cross-tab-latest-check.png');
    assert.deepEqual(await read(reader), current);

    for (const [superseded, replacement] of [[first,second],[second,third]]) {
      await historyAudit(page, superseded.id);
      assert.match(await modal(page).innerText(), /Superseded mail check/);
      assert.ok((await modal(page).innerText()).includes(replacement.id), 'The old audit identifies its replacement check');
      await modal(page).getByText('Mail search result', {exact:true}).click();
      assert.match(await modal(page).innerText(), superseded === first ? /Manual roll total: 12/ : /Manual roll total: 2/);
      assert.equal(await modal(page).locator('[data-mutate], input, select, textarea').count(), 0);
      await screenshot(page, result, 'mail-superseded-'+(superseded === first ? 'available' : 'unavailable')+'-history-audit.png');
      await closeAudit(page);
    }
    await historyAudit(page, third.id);
    assert.doesNotMatch(await modal(page).innerText(), /Superseded mail check/);
    await closeAudit(page);
    assert.deepEqual(await read(page), current, 'History labels derive from linkage without rewriting any saved audit');

    await undo(page);
    assert.equal((await read(page)).latestMailCheckId, second.id, 'Undo restores the prior latest-result reference');
    assert.equal(await mail(page).count(), 1);
    assert.match(await mail(page).textContent(), /No mail available/);
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0, 'Undo never revives an earlier actionable offer');
    await historyAudit(page, second.id);
    assert.doesNotMatch(await modal(page).innerText(), /Superseded mail check/, 'Undo removes the superseding relationship together with its check');
    await closeAudit(page);
    await undo(page);
    assert.equal((await read(page)).latestMailCheckId, first.id);
    assert.equal(await mail(page).count(), 1);
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0, 'An older available result restored by Undo stays read-only');
    await visibleRoll(page, manualRoll);
    assert.equal(normalized(await openMailAudit(page)).includes('Manual roll total: 12'), true);
    await closeAudit(page);
    const restored = await read(page);
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    assert.equal(await mail(page).count(), 1);
    await compactMailPanel(page, 'Previous mail result · Offer no longer active');
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0);
    await visibleRoll(page, manualRoll);
    assert.deepEqual(await read(page), restored);
    const backup = await exportCampaign(page);
    await importCampaign(page, backup, 'synthetic-restored-latest-mail-result.json');
    assert.equal((await read(page)).latestMailCheckId, first.id);
    assert.equal(await mail(page).count(), 1);
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0);
    await visibleRoll(page, manualRoll);
    assert.deepEqual((await read(page)).events, restored.events);
    assert.deepEqual(moneyState(await read(page)), moneyState(initial));
  });

  for (const replacement of ['check-and-undo','same-id-import']) {
    await runCase('offscreen-mail-draft-invalidated-'+replacement, {}, async (page, context, result, initial) => {
      const first = await checkMail(page), firstOfferId = first.offers[0].offerId;
      assert.equal(await page.locator('#main tbody tr').filter({hasText:firstOfferId}).count(), 1);
      const backup = await exportCampaign(page);
      await tab(page, 'History');
      assert.equal(await mail(page).count(), 0, 'The original writer stays away from Contracts throughout the external changes');

      const other = await context.newPage();
      await other.goto(base);
      await other.getByText('Read-only: campaign open in another tab.', {exact:true}).waitFor();
      await other.getByRole('button', {name:'Take over editing', exact:true}).click();
      await other.getByText('Editing in this tab', {exact:true}).waitFor();
      await page.getByText('Read-only: editing transferred to another tab.', {exact:true}).waitFor();
      await tab(other, 'Contracts');

      if (replacement === 'check-and-undo') {
        const second = await checkMail(other, {containers:2});
        assert.equal(second.supersedesMailCheckId, first.id);
        // Waiting for the rendered History button proves the background tab
        // consumed the storage update without ever rendering its Mail panel.
        await page.locator('[data-action="event-audit"][data-arg="'+second.id+'"]').waitFor({state:'visible'});
        assert.equal(await mail(page).count(), 0);
        await undo(other);
        const undoEvent = (await read(other)).events.at(-1);
        assert.equal(undoEvent.label, 'Undo: Mail check');
        await page.locator('[data-action="event-audit"][data-arg="'+undoEvent.id+'"]').waitFor({state:'visible'});
      } else {
        // This replacement deliberately preserves the check and offer IDs.
        // Observe its real storage event because the History rows themselves
        // are identical before and after replacing the exported campaign.
        await page.evaluate(key => {
          window.__mailImportStorageRevision = null;
          const observed = event => {
            if (event.key !== key || !event.newValue) return;
            window.removeEventListener('storage', observed);
            window.__mailImportStorageRevision = JSON.parse(event.newValue).revision;
          };
          window.addEventListener('storage', observed);
        }, KEY);
        await importCampaign(other, backup, 'synthetic-same-id-mail-check-replacement.json');
        const imported = await read(other);
        await page.waitForFunction(revision => window.__mailImportStorageRevision === revision, imported.revision);
        await page.evaluate(() => { delete window.__mailImportStorageRevision; });
        assert.equal(imported.latestMailCheckId, first.id);
        assert.equal(latestSearch(imported).offers[0].offerId, firstOfferId);
        assert.deepEqual(imported.events, backup.events);
      }

      assert.equal(await mail(page).count(), 0);
      const received = await read(page);
      assert.equal(received.latestMailCheckId, first.id);
      assert.deepEqual(received.events.find(event => event.id === first.id), first);
      assert.deepEqual(moneyState(received), moneyState(initial));
      await tab(page, 'Contracts');
      await compactMailPanel(page, 'Previous mail result · Offer no longer active');
      assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0, 'Returning to Contracts cannot resurrect the original session draft');
      assert.equal(await page.locator('#main tbody tr').filter({hasText:'Mail contract'}).count(), 0);
      await screenshot(page, result, 'mail-offscreen-'+replacement+'-read-only.png');

      await page.getByRole('button', {name:'Take over editing', exact:true}).click();
      await page.getByText('Editing in this tab', {exact:true}).waitFor();
      await other.getByText('Read-only: editing transferred to another tab.', {exact:true}).waitFor();
      await compactMailPanel(page, 'Previous mail result · Offer no longer active');
      assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0, 'Taking ownership back cannot revive an invalidated offer');
      assert.equal(await page.locator('[data-action="draft-edit"]').count(), 0);
      assert.deepEqual(await read(page), received, 'Changing tab ownership does not change the campaign or historical offer');
      await visibleRoll(page, manualRoll);
      await openMailAudit(page);
      await closeAudit(page);

      const fresh = await checkMail(page, {containers:1});
      assert.notEqual(fresh.id, first.id);
      assert.notEqual(fresh.offers[0].offerId, firstOfferId);
      assert.equal(fresh.supersedesMailCheckId, first.id);
      assert.equal(await page.locator('#main tbody tr').filter({hasText:'Mail contract'}).count(), 1, 'Only an explicit fresh check creates a new actionable offer');
      assert.equal(await page.locator('[data-action="contract-accept"][data-arg="'+firstOfferId+'"]').count(), 0);
      assert.equal(await mail(page).getByRole('button', {name:'Accept whole mail consignment', exact:true}).isEnabled(), true);
      assert.deepEqual(moneyState(await read(page)), moneyState(initial));
      await screenshot(page, result, 'mail-offscreen-'+replacement+'-fresh-offer.png');
    });
  }

  await runCase('whole-consignment-capacity', {capacity:'14'}, async (page, context, result) => {
    await checkMail(page);
    await openMailPanel(page);
    assert.match(await mail(page).textContent(), /Does not fit.*14 t free/s);
    assert.match(await mail(page).textContent(), /partial acceptance is not available/);
    assert.equal(await mail(page).getByRole('button', {name:'Accept whole mail consignment', exact:true}).isDisabled(), true);
    // The generic contracts table is a second route to acceptance. It must not
    // bypass the same whole-consignment capacity rule.
    const before = await read(page);
    await page.locator('#main tbody tr').filter({hasText:'Mail contract'}).getByRole('button', {name:'Accept', exact:true}).click();
    await modal(page).getByRole('button', {name:'Accept whole contract', exact:true}).click();
    await page.locator('#modal-error').getByText('Not enough capacity for the whole contract', {exact:true}).waitFor();
    assert.deepEqual(await read(page), before);
    assert.equal(await modal(page).locator('[name="quantity"]').count(), 0);
    await cancel(page);
    await mail(page).getByRole('button', {name:'Edit mail settings', exact:true}).click();
    await fill(page, 'capacity', 15);
    await submit(page, 'Save');
    assert.equal(await mail(page).getByRole('button', {name:'Accept whole mail consignment', exact:true}).isDisabled(), false);
    await acceptMail(page);
    const accepted = await read(page);
    assert.equal(accepted.contracts.length, 1);
    assert.equal(accepted.contracts[0].quantity, '15');
    assert.equal(accepted.bank, before.bank);
    assert.match(await mail(page).textContent(), /15 t reserved/);
    await visibleRoll(page, manualRoll);
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    await compactMailPanel(page, 'Mail accepted · 15 t reserved · Cr 75,000 on delivery');
    await openMailPanel(page);
    assert.match(await mail(page).innerText(), /Mail accepted/);
    await visibleRoll(page, manualRoll);
    await savedRowRoll(page, accepted.contracts[0].id, manualRoll);
    assert.deepEqual(await read(page), accepted, 'Reload preserves the accepted contract and its saved roll');
    await page.locator('[data-action="contract-audit"][data-arg="'+accepted.contracts[0].id+'"]').click();
    assert.match(await modal(page).innerText(), /Search 2D\s+Manual roll total: 8/);
    assert.match(await modal(page).innerText(), /Origin at this check/);
    assert.equal(await page.locator('#modal-submit').isVisible(), false);
    await closeAudit(page);
    await screenshot(page, result, 'mail-desktop-accepted-reloaded-roll.png');
  });

  await runCase('accept-jump-deliver-and-undo', {}, async page => {
    await checkMail(page);
    const checked = await read(page);
    await openMailPanel(page);
    await mail(page).getByRole('button', {name:'Accept whole mail consignment', exact:true}).click();
    await cancel(page);
    assert.deepEqual(await read(page), checked);
    await acceptMail(page);
    assert.equal((await read(page)).bank, '100000');
    assert.equal((await read(page)).contracts[0].status, 'accepted');
    await visibleRoll(page, manualRoll);
    assert.match(await page.locator('#hold-summary .value').textContent(), /15 \/ 60 t/);
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0);
    await undo(page);
    assert.deepEqual(moneyState(await read(page)), moneyState(checked));
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0, 'Undo acceptance does not revive a session offer');
    await checkMail(page);
    await acceptMail(page);
    const accepted = await read(page);
    const contractId = accepted.contracts[0].id;
    await tab(page, 'Overview');
    await page.locator('[data-action="jump"]').click();
    await fill(page, 'hours', 168);
    await submit(page, 'COMMIT JUMP');
    await tab(page, 'Contracts');
    const arrived = await read(page);
    assert.equal(arrived.actual, destination.id);
    assert.equal(arrived.routeIndex, 1);
    assert.equal(arrived.hours, 168);
    assert.equal(arrived.bank, accepted.bank, 'Arrival never auto-pays mail');
    assert.equal(arrived.contracts[0].status, 'accepted');
    assert.match(await page.locator('#hold-summary .value').textContent(), /15 \/ 60 t/);
    assert.equal(arrived.ledger.filter(e => e.contractId === contractId).length, 0);
    assert.match(await mail(page).textContent(), /At destination/);
    assert.match(await mail(page).textContent(), /15 t reserved/);
    await page.getByRole('button', {name:'Deliver', exact:true}).click();
    await cancel(page);
    assert.deepEqual(await read(page), arrived);
    await page.getByRole('button', {name:'Deliver', exact:true}).click();
    await submit(page, 'Commit delivery & payout');
    let delivered = await read(page);
    assert.equal(delivered.bank, '175000');
    assert.equal(delivered.contracts[0].status, 'delivered');
    assert.equal(delivered.contracts[0].payout, '75000');
    assert.equal(delivered.contracts[0].late, false);
    assert.equal(delivered.contracts[0].penaltyDie, null);
    assert.equal(await cancelButtons(page, contractId).count(), 0, 'Delivered mail cannot be cancelled or reset');
    assert.equal(delivered.ledger.filter(e => e.contractId === contractId).length, 1);
    assert.match(await mail(page).textContent(), /Mail delivered/);
    assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), true, 'Delivered details remain open when the accepted disclosure was not collapsed');
    await visibleRoll(page, manualRoll);
    assert.match(await mail(page).textContent(), /Released after delivery/);
    assert.match(await page.locator('#hold-summary .value').textContent(), /0 \/ 60 t/);
    assert.equal(await page.locator('[data-action="deliver"]').count(), 0, 'A delivered contract has no second payout action');
    await undo(page);
    assert.deepEqual(moneyState(await read(page)), moneyState(arrived));
    assert.match(await mail(page).textContent(), /15 t reserved/);
    assert.match(await page.locator('#hold-summary .value').textContent(), /15 \/ 60 t/);
    await page.getByRole('button', {name:'Deliver', exact:true}).click();
    await submit(page, 'Commit delivery & payout');
    delivered = await read(page);
    assert.equal(delivered.bank, '175000');
    assert.equal(delivered.ledger.filter(e => e.contractId === contractId && e.type === 'Mail delivery').length, 1);
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    assert.deepEqual(await read(page), delivered);
    await savedRowRoll(page, contractId, manualRoll);
    assert.equal(await page.locator('[data-action="deliver"], [data-action="contract-accept"]').count(), 0);
    assert.equal(await cancelButtons(page, contractId).count(), 0, 'Reload does not revive a reset action for delivered mail');
    const deliveredBackup = await exportCampaign(page);
    await importCampaign(page, deliveredBackup);
    assert.deepEqual((await read(page)).contracts, delivered.contracts);
    assert.deepEqual((await read(page)).ledger, delivered.ledger);
    assert.equal((await read(page)).bank, delivered.bank);
    assert.equal(await page.locator('[data-action="deliver"], [data-action="contract-accept"], [data-action="mail-cancel"]').count(), 0, 'Import does not revive any action for a paid consignment');
  });

  await runCase('cancel-before-first-jump-full-hold-and-recheck', {capacity:'15'}, async (page, context, result) => {
    const checked = await checkMail(page, {combined:true});
    const freight = await freightRows(page);
    assert.ok(freight.length > 0);
    await acceptMail(page);
    const accepted = await read(page), original = accepted.contracts[0], id = original.id;
    assert.equal(original.firstDeparture, null, 'Acceptance explicitly records that no jump has been committed');
    assert.equal(await cancelButtons(page, id).count(), 2, 'Both accepted details and the persisted contract row offer cancellation');
    assert.match(await page.locator('#hold-summary .value').innerText(), /15 \/ 15 t/);
    await screenshot(page, result, 'mail-desktop-accepted-cancel-action.png');

    // Every ordinary dismissal leaves the contract, full hold, and audit intact.
    for (const method of ['Cancel','Close dialog','Escape']) {
      await openMailCancel(page, id, {details:true});
      if (method === 'Escape') await page.keyboard.press('Escape');
      else await modal(page).getByRole('button', {name:method, exact:true}).click();
      await page.locator('#modal').waitFor({state:'hidden'});
      assert.deepEqual(await read(page), accepted, method+' does not commit a cancellation');
      assert.deepEqual(await freightRows(page), freight);
    }
    await page.setViewportSize({width:390, height:844});
    const bounds = await mail(page).boundingBox();
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 392);
    assert.ok(await page.locator('main').evaluate(el => el.scrollWidth <= el.clientWidth + 2));
    await screenshot(page, result, 'mail-mobile-accepted-cancel-action.png');
    await openMailCancel(page, id, {details:true});
    assert.match(await modal(page).innerText(), /15 t|15 tons/);
    assert.match(await modal(page).innerText(), /no (income|payment)|income.*0|Cr 0/i);
    const dialogBounds = await modal(page).boundingBox();
    assert.ok(dialogBounds.x >= 0 && dialogBounds.x + dialogBounds.width <= 392);
    await screenshot(page, result, 'mail-mobile-cancel-confirmation.png');
    await page.setViewportSize({width:1440, height:1100});
    await screenshot(page, result, 'mail-desktop-cancel-confirmation.png');
    // Exercise a duplicated browser submit, rather than calling the state API.
    await page.locator('#modal-form').evaluate(form => { form.requestSubmit(); form.requestSubmit(); });
    await page.locator('#modal').waitFor({state:'hidden'});
    const cancelled = await read(page), saved = contract(cancelled, id);
    assert.equal(cancelled.revision, accepted.revision + 1, 'Repeated submission commits only once');
    assert.equal(cancelled.undo.length, accepted.undo.length + 1);
    assert.equal(cancelled.contracts.length, 1);
    assert.equal(saved.status, 'cancelled');
    assert.equal(saved.firstDeparture, null);
    assert.equal(saved.cancelledHours, accepted.hours);
    assert.deepEqual(saved.cancellation, {world:origin.id, revision:cancelled.revision, source:'recorded'});
    for (const field of ['id','offerId','kind','origin','destination','quantity','payment','dueHours','audit','rulesVersion']) assert.deepEqual(saved[field], original[field], field+' remains auditable');
    assert.deepEqual(unchangedAccounting(cancelled), unchangedAccounting(accepted), 'Cancellation releases the hold without changing money, time, cargo, or the ledger');
    assert.deepEqual(cancelled.events.find(e => e.id === checked.id), checked, 'The original roll history is immutable');
    assert.match(await page.locator('#hold-summary .value').innerText(), /0 \/ 15 t/);
    assert.match(await mail(page).innerText(), /Mail cancelled/);
    assert.match(await mail(page).innerText(), /Released after cancellation/);
    await visibleRoll(page, manualRoll);
    await cancelledRowHidden(page, id);
    assert.equal(await page.locator('#main tbody tr').filter({hasText:'Mail contract'}).count(), 0, 'The cancelled consignment and its offer are absent from both Contracts tables');
    assert.equal(await page.getByText('No accepted or delivered contracts.', {exact:true}).isVisible(), true, 'A list containing only cancelled Mail uses the empty state');
    assert.deepEqual(await freightRows(page), freight, 'Cancelling Mail does not discard unrelated freight offers');
    await screenshot(page, result, 'mail-desktop-cancelled-row-absent.png');
    const cancellationAudit = cancelled.events.find(e => e.label === 'Mail cancellation audit' && e.contract?.id === id);
    assert.ok(cancellationAudit);
    assert.deepEqual(cancellationAudit.contract, saved);
    await historyAudit(page, cancellationAudit.id);
    const auditText = await modal(page).innerText();
    for (const text of ['Mail lifecycle','Cancellation result','Cargo space released','Income','Penalty','Cr 0']) assert.ok(auditText.includes(text), text);
    await screenshot(page, result, 'mail-desktop-cancellation-history-audit.png');
    await closeAudit(page);
    await tab(page, 'Contracts');
    await page.setViewportSize({width:390, height:844});
    await cancelledRowHidden(page, id);
    await screenshot(page, result, 'mail-mobile-cancelled-row-absent.png');
    await page.setViewportSize({width:1440, height:1100});

    await undo(page);
    const restored = await read(page);
    assert.deepEqual(restored.contracts, accepted.contracts, 'Undo restores the exact same accepted contract, including the unused departure marker');
    assert.deepEqual(unchangedAccounting(restored), unchangedAccounting(accepted));
    assert.match(await page.locator('#hold-summary .value').innerText(), /15 \/ 15 t/);
    await savedRowRoll(page, id, manualRoll);
    assert.equal(await contractRow(page, id).locator('[data-action="mail-cancel"]').isEnabled(), true);
    await commitMailCancel(page, id);
    await cancelledRowHidden(page, id);
    const cancelledAgain = contract(await read(page), id);
    await checkMail(page);
    assert.equal(await mail(page).getByRole('button', {name:'Accept whole mail consignment', exact:true}).isEnabled(), true);
    await acceptMail(page);
    const reaccepted = await read(page), next = reaccepted.contracts.at(-1);
    assert.notEqual(next.id, id);
    assert.notEqual(next.offerId, original.offerId, 'A new check produces a new offer rather than reviving the cancelled one');
    assert.equal(next.status, 'accepted');
    assert.equal(next.firstDeparture, null);
    assert.deepEqual(contract(reaccepted, id), cancelledAgain);
    await cancelledRowHidden(page, id);
    await savedRowRoll(page, next.id, manualRoll);
    assert.deepEqual(unchangedAccounting(reaccepted), unchangedAccounting(accepted));
    assert.match(await page.locator('#hold-summary .value').innerText(), /15 \/ 15 t/);
    await commitMailCancel(page, next.id);
    await cancelledRowHidden(page, next.id);
    await checkMail(page, {availability:2});
    assert.match(await mail(page).innerText(), /No mail available/);
    assert.equal(await page.locator('#main tbody tr').filter({hasText:'Mail contract'}).locator('[data-action="contract-accept"]').count(), 0);
    assert.equal((await read(page)).contracts.filter(c => c.status === 'accepted').length, 0);
    assert.deepEqual(await freightRows(page), freight);
    assert.match(await page.locator('#hold-summary .value').innerText(), /0 \/ 15 t/);
  });

  await runCase('first-departure-survives-return-time-route-and-reload', {}, async (page, context, result) => {
    await checkMail(page);
    await acceptMail(page);
    const accepted = await read(page), id = accepted.contracts[0].id;
    await tab(page, 'Overview');
    await page.locator('[data-action="jump"]').click();
    await cancel(page);
    const prepared = await read(page);
    const travelState = state => Object.fromEntries(Object.entries(state).filter(([key]) => !['revision','events','jumpAttempts'].includes(key)));
    assert.deepEqual(travelState(prepared), travelState(accepted), 'Opening or dismissing a jump saves dice without marking departure or changing travel state');
    assert.deepEqual(prepared.events.slice(0,-1), accepted.events);
    assert.equal(prepared.events.at(-1).label, 'Jump roll prepared');
    assert.equal(prepared.jumpAttempts.length, 1);
    assert.equal(prepared.jumpAttempts[0].mulliganUsed, false);
    await page.locator('[data-action="jump"]').click();await cancel(page);
    assert.deepEqual(await read(page), prepared, 'Reopening and cancelling retain exactly the saved preparation');
    await committedJump(page, 0);
    const zeroHourJump = await read(page), first = contract(zeroHourJump, id).firstDeparture;
    assert.equal(typeof first, 'object');
    assert.ok(first);
    assert.equal(first.from, origin.id);
    assert.equal(first.to, destination.id);
    assert.equal(first.hours, 0, 'Departure is established even when a referee commits a zero-hour jump');
    assert.equal(first.revision, zeroHourJump.revision);
    assert.ok(zeroHourJump.events.some(e => e.id === first.eventId && e.label === 'Jump audit'));
    await assertCancelBlocked(page, id, /first.*jump|depart|already.*jump/i);
    await undo(page);
    assert.deepEqual((await read(page)).contracts, accepted.contracts, 'Undoing the first jump restores the pre-departure marker');
    assert.equal(await contractRow(page, id).locator('[data-action="mail-cancel"]').isEnabled(), true);

    await committedJump(page);
    const departed = await read(page), marker = contract(departed, id).firstDeparture;
    await assertCancelBlocked(page, id, /first.*jump|depart|already.*jump/i);
    // Commit an actual return journey. Equal current/accepted worlds are not
    // evidence that the consignment never left.
    await tab(page, 'Overview');
    await page.locator('#route-menu > summary').click();
    await page.getByRole('button', {name:'Build route', exact:true}).click();
    await page.locator('svg [data-action="map-world"][data-arg="'+origin.id+'"]').click();
    await page.waitForFunction(() => document.querySelector('[data-action="route-save"]')?.disabled === false);
    await page.getByRole('button', {name:'Save planned route', exact:true}).click();
    await submit(page, 'Save route');
    await committedJump(page);
    assert.equal((await read(page)).actual, origin.id);
    assert.deepEqual(contract(await read(page), id).firstDeparture, marker, 'Later jumps never replace the first departure');
    await assertCancelBlocked(page, id, /first.*jump|depart|already.*jump/i);
    await tab(page, 'Settings');
    {const utility=page.getByRole('button',{name:'Advance / correct time',exact:true,includeHidden:true});for(const detail of await utility.locator('xpath=ancestor::details').all())if(!await detail.evaluate(el=>el.open))await detail.locator(':scope > summary').click({position:{x:8,y:8}});await utility.click();}
    await fill(page, 'date', '001-1104');
    await fill(page, 'hours', 0);
    await fill(page, 'reason', 'Synthetic referee date correction after return');
    await submit(page, 'Save');
    await tab(page, 'Overview');
    await page.locator('#route-menu > summary').click();
    await page.getByRole('button', {name:'Clear planned route', exact:true}).click();
    await submit(page, 'Clear route');
    const edited = await read(page);
    assert.equal(edited.routeIndex, 0);
    assert.equal(edited.hours, 0);
    assert.deepEqual(edited.route, [origin.id]);
    assert.deepEqual(contract(edited, id).firstDeparture, marker);
    await tab(page, 'Contracts');
    await assertCancelBlocked(page, id, /first.*jump|depart|already.*jump/i);
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    assert.deepEqual(await read(page), edited);
    await assertCancelBlocked(page, id, /first.*jump|depart|already.*jump/i);
    const backup = await exportCampaign(page);
    await importCampaign(page, backup);
    assert.deepEqual(contract(await read(page), id).firstDeparture, marker);
    await assertCancelBlocked(page, id, /first.*jump|depart|already.*jump/i);
    await screenshot(page, result, 'mail-departed-after-return-date-route-reload-import.png');
    // A valid old export can also prove a past jump. Remove the new field and
    // its generated inverse patch to reproduce the pre-marker schema exactly.
    const legacyDeparted = structuredClone(backup);
    delete legacyDeparted.latestMailCheckId;
    delete contract(legacyDeparted, id).firstDeparture;
    for (const entry of legacyDeparted.undo) entry.inverse = entry.inverse.filter(op => !(op.path[0] === 'contracts' && op.path.at(-1) === 'firstDeparture'));
    await importCampaign(page, legacyDeparted, 'synthetic-legacy-mail-returned-to-origin.json');
    assert.equal((await read(page)).actual, origin.id);
    assert.equal((await read(page)).hours, 0);
    await assertCancelBlocked(page, id, /first.*jump|depart|already.*jump/i);
  });

  await runCase('current-and-legacy-mail-export-import', {}, async (page, context, result) => {
    await checkMail(page);
    await acceptMail(page);
    const backup = await exportCampaign(page), id = backup.contracts[0].id;
    assert.equal(backup.contracts[0].firstDeparture, null);
    await importCampaign(page, backup);
    assert.equal(await cancelButtons(page, id).count(), 2, 'Reload/import displays the latest accepted consignment and persisted row without reviving a session offer');
    for (const button of await cancelButtons(page, id).all()) assert.equal(await button.isEnabled(), true);
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0);
    await commitMailCancel(page, id);
    const cancelledBackup = await exportCampaign(page);
    await importCampaign(page, cancelledBackup);
    assert.deepEqual((await read(page)).contracts, cancelledBackup.contracts);
    assert.deepEqual((await read(page)).ledger, cancelledBackup.ledger);
    assert.deepEqual((await read(page)).events, cancelledBackup.events, 'Import retains every cancellation and roll event');
    await cancelledRowHidden(page, id);
    const cancellationAudit = cancelledBackup.events.find(e => e.label === 'Mail cancellation audit' && e.contract?.id === id);
    assert.ok(cancellationAudit);
    await historyAudit(page, cancellationAudit.id);
    assert.match(await modal(page).innerText(), /Mail lifecycle/);
    assert.match(await modal(page).innerText(), /Cancelled before first jump; no payment or penalty/);
    assert.equal(await page.locator('#modal-submit').isVisible(), false);
    await closeAudit(page);
    const importedCancellation = await read(page);
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    assert.deepEqual(await read(page), importedCancellation);
    await cancelledRowHidden(page, id);
    await historyAudit(page, cancellationAudit.id);
    assert.match(await modal(page).innerText(), /Cancellation result/);
    await closeAudit(page);
    await tab(page, 'Contracts');

    // A valid backup may retain the cancelled contract but omit old event or
    // Undo records. Its frozen contract audit must remain reachable in History.
    const noTrail = structuredClone(cancelledBackup);
    noTrail.events = [];
    noTrail.undo = [];
    delete noTrail.latestMailCheckId;
    await importCampaign(page, noTrail, 'synthetic-cancelled-mail-without-event-trail.json');
    await cancelledRowHidden(page, id);
    assert.deepEqual((await read(page)).contracts, cancelledBackup.contracts);
    await tab(page, 'History');
    const archive = page.locator('#cancelled-mail-history');
    assert.equal(await archive.locator('tbody tr').count(), 1, 'The saved contract remains archived without a cancellation event');
    await archive.locator('[data-action="contract-audit"][data-arg="'+id+'"]').click();
    assert.match(await modal(page).innerText(), /Mail lifecycle/);
    assert.match(await modal(page).innerText(), /Cancellation result/);
    assert.match(await modal(page).innerText(), /Container-count die/);
    assert.equal(await page.locator('#modal-submit').isVisible(), false);
    assert.equal(await modal(page).locator('input, select, textarea, [data-mutate]').count(), 0);
    await screenshot(page, result, 'mail-import-missing-event-trail-archive-audit.png');
    await closeAudit(page);
    assert.deepEqual((await read(page)).events, [], 'Rendering a legacy archive never invents missing audit events');

    // Old schema-1 exports omitted the marker. Preserve the genuine UI-created
    // acceptance/undo trail, removing the newly introduced lifecycle metadata.
    const legacy = structuredClone(backup);
    delete legacy.latestMailCheckId;
    delete legacy.contracts[0].firstDeparture;
    delete legacy.contracts[0].acceptanceEventId;
    legacy.events = legacy.events.filter(e => e.label !== 'Mail acceptance audit');
    await importCampaign(page, legacy, 'synthetic-legacy-mail-complete-trail.json');
    assert.equal(await contractRow(page, id).locator('[data-action="mail-cancel"]').isEnabled(), true, 'A complete legacy acceptance trail proves no committed departure');
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    assert.equal(await contractRow(page, id).locator('[data-action="mail-cancel"]').isEnabled(), true);
    await commitMailCancel(page, id);
    assert.equal(contract(await read(page), id).cancellation.source, 'legacy-undo');
    assert.equal(contract(await read(page), id).firstDeparture, null);
    await undo(page);
    assert.equal(Object.hasOwn(contract(await read(page), id), 'firstDeparture'), false, 'Undo also restores the original legacy representation');
    assert.equal(await contractRow(page, id).locator('[data-action="mail-cancel"]').isEnabled(), true, 'Undo preserves verified legacy eligibility across the import revision seam');

    const unknown = structuredClone(legacy);
    unknown.undo = [];
    unknown.events = [];
    await importCampaign(page, unknown, 'synthetic-legacy-mail-missing-trail.json');
    await assertCancelBlocked(page, id, /cannot.*(verify|confirm)|unknown|unverified|incomplete|not.*recorded/i);
    const unchanged = await read(page);
    await page.locator('[data-action="contract-audit"][data-arg="'+id+'"]').click();
    assert.equal(await page.locator('#modal-submit').isVisible(), false);
    assert.match(await modal(page).innerText(), /Mail lifecycle/);
    await closeAudit(page);
    assert.deepEqual(await read(page), unchanged);
    await screenshot(page, result, 'mail-legacy-unverified-cancellation-disabled.png');
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    await assertCancelBlocked(page, id, /cannot.*(verify|confirm)|unknown|unverified|incomplete|not.*recorded/i);
  });

  await runCase('cancelled-mail-archive-keeps-mixed-contracts-clean', {}, async (page, context, result) => {
    // Build every lifecycle through the real controls so the main view contains
    // accepted/delivered Mail and freight alongside a retained cancelled record.
    const checks = [], mailIds = [];
    for (let i=0; i<3; i++) {
      checks.push(await checkMail(page));
      await acceptMail(page);
      mailIds.push((await read(page)).contracts.at(-1).id);
    }
    const [cancelledId, deliveredId, acceptedId] = mailIds;
    await page.getByRole('button', {name:'Manual contract', exact:true}).click();
    await modal(page).locator('[name="kind"]').selectOption('freight');
    await modal(page).locator('[name="destination"]').selectOption(destination.id);
    await fill(page, 'quantity', 5);
    await fill(page, 'payment', 1000);
    await fill(page, 'reason', 'Synthetic freight retained beside mixed Mail lifecycles');
    await submit(page, 'Save');
    const freightId = (await read(page)).contracts.at(-1).id;
    await commitMailCancel(page, cancelledId);
    await committedJump(page);
    await contractRow(page, deliveredId).getByRole('button', {name:'Deliver', exact:true}).click();
    await submit(page, 'Commit delivery & payout');
    await toggleMailPanel(page, false);
    const mixed = await read(page), storedCancelled = contract(mixed, cancelledId);
    const cancellationEvent = mixed.events.find(e => e.label === 'Mail cancellation audit' && e.contract?.id === cancelledId);
    assert.ok(cancellationEvent);
    assert.deepEqual(mixed.contracts.map(c => [c.kind,c.status]), [['mail','cancelled'],['mail','delivered'],['mail','accepted'],['freight','accepted']]);
    assert.equal(mixed.bank, '175000');
    assert.equal(mixed.ledger.filter(e => e.contractId === deliveredId && e.type === 'Mail delivery').length, 1);
    assert.equal(mixed.ledger.filter(e => e.contractId === cancelledId).length, 0);
    for (const check of checks) assert.deepEqual(mixed.events.find(e => e.id === check.id), check, 'Later checks and lifecycle changes retain the exact original roll audit');
    const assertMixedRows = async target => {
      await cancelledRowHidden(target, cancelledId);
      assert.equal(await target.locator('#main tbody tr').count(), 3, 'Only the two non-cancelled Mail contracts and freight remain');
      await savedRowRoll(target, acceptedId, manualRoll);
      await savedRowRoll(target, deliveredId, manualRoll);
      assert.match(await contractRow(target, acceptedId).innerText(), /Accepted · unpaid/);
      assert.match(await contractRow(target, deliveredId).innerText(), /Delivered · paid Cr 75,000/);
      assert.match(await contractRow(target, freightId).innerText(), /Freight contract/);
      assert.match(await target.locator('#hold-summary .value').innerText(), /20 \/ 60 t/);
      assert.equal(await target.locator('#cancelled-mail-history').count(), 0, 'The cancelled archive is History-only');
    };
    for (const [size, viewport] of [['desktop',{width:1440,height:1100}], ['mobile',{width:390,height:844}]]) {
      await page.setViewportSize(viewport);
      await compactMailPanel(page, 'Mail accepted · 15 t reserved · Cr 75,000 on delivery');
      await assertMixedRows(page);
      await screenshot(page, result, 'mail-'+size+'-mixed-contracts-cancelled-absent.png');
      await historyAudit(page, cancellationEvent.id);
      const auditText = await modal(page).innerText();
      for (const text of ['Cancellation result','15 t','Cr 75,000','Cargo space released','Income','Penalty','Cr 0','Container-count die']) assert.ok(auditText.includes(text), text);
      assert.equal(await modal(page).locator('input, select, textarea, [data-mutate]').count(), 0, 'Cancellation event audit is entirely read-only');
      await screenshot(page, result, 'mail-'+size+'-mixed-cancellation-event-audit.png');
      await closeAudit(page);
      const archive = page.locator('#cancelled-mail-history');
      assert.equal(await archive.getByRole('heading', {name:'Cancelled mail archive', exact:true}).isVisible(), true);
      assert.equal(await archive.locator('tbody tr').count(), 1);
      assert.equal(await archive.locator('[data-action="deliver"], [data-action="mail-cancel"], [data-action="contract-accept"], [data-mutate]').count(), 0, 'The archive exposes audit only');
      await archive.locator('[data-action="contract-audit"][data-arg="'+cancelledId+'"]').click();
      assert.match(await modal(page).innerText(), /Cancelled before first jump; no payment or penalty/);
      assert.equal(await page.locator('#modal-submit').isVisible(), false);
      await closeAudit(page);
      await screenshot(page, result, 'mail-'+size+'-cancelled-history-archive.png', archive);
      await tab(page, 'Contracts');
    }
    assert.deepEqual(await read(page), mixed, 'Main-list filtering and every archive/event audit leave all stored facts unchanged');
    const backup = await exportCampaign(page);
    assert.deepEqual(backup.contracts, mixed.contracts, 'JSON export retains cancelled contracts alongside every other status');
    assert.deepEqual(backup.events, mixed.events);
    await importCampaign(page, backup, 'synthetic-mixed-mail-lifecycles.json');
    await assertMixedRows(page);
    assert.deepEqual((await read(page)).contracts, mixed.contracts);
    assert.deepEqual((await read(page)).events, mixed.events);
    const imported = await read(page);
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    await assertMixedRows(page);
    assert.deepEqual(await read(page), imported, 'Reload applies presentation filtering without rewriting the campaign');

    const reader = await context.newPage();
    await reader.goto(base);
    await reader.getByText('Read-only: campaign open in another tab.', {exact:true}).waitFor();
    await tab(reader, 'Contracts');
    await assertMixedRows(reader);
    for (const button of await reader.locator('#main [data-mutate]').all()) assert.equal(await button.isDisabled(), true);
    const readOnlyStorage = await storageSnapshot(reader);
    await historyAudit(reader, cancellationEvent.id);
    assert.match(await modal(reader).innerText(), /Cancellation result/);
    await closeAudit(reader);
    await reader.locator('#cancelled-mail-history [data-action="contract-audit"][data-arg="'+cancelledId+'"]').click();
    assert.equal(await reader.locator('#modal-submit').isVisible(), false);
    assert.equal(await modal(reader).locator('input, select, textarea, [data-mutate]').count(), 0);
    await screenshot(reader, result, 'mail-read-only-cancelled-archive-audit.png');
    await closeAudit(reader);
    assert.deepEqual(await storageSnapshot(reader), readOnlyStorage, 'Read-only archived audit inspection changes no storage');
    assert.deepEqual(contract(await read(reader), cancelledId), storedCancelled);
  });

  await runCase('manual-mail-reset-does-not-affect-freight', {capacity:'10'}, async page => {
    for (const kind of ['freight','mail']) {
      await page.getByRole('button', {name:'Manual contract', exact:true}).click();
      await modal(page).locator('[name="kind"]').selectOption(kind);
      await modal(page).locator('[name="destination"]').selectOption(destination.id);
      await fill(page, 'quantity', 5);
      await fill(page, 'payment', 1000);
      await fill(page, 'reason', 'Synthetic manual '+kind+' contract');
      await submit(page, 'Save');
    }
    const accepted = await read(page), manual = accepted.contracts.find(c => c.kind === 'mail'), freight = accepted.contracts.find(c => c.kind === 'freight');
    assert.equal(manual.audit.manual, true);
    assert.equal(manual.firstDeparture, null);
    assert.equal(await cancelButtons(page, freight.id).count(), 0, 'Freight never receives the Mail-only reset');
    assert.match(await page.locator('#hold-summary .value').innerText(), /10 \/ 10 t/);
    await commitMailCancel(page, manual.id);
    const cancelled = await read(page);
    assert.equal(contract(cancelled, manual.id).status, 'cancelled');
    assert.deepEqual(contract(cancelled, freight.id), freight);
    assert.deepEqual(unchangedAccounting(cancelled), unchangedAccounting(accepted));
    await cancelledRowHidden(page, manual.id);
    assert.equal(await contractRow(page, freight.id).count(), 1, 'Accepted freight remains listed when manual Mail is cancelled');
    assert.match(await page.locator('#hold-summary .value').innerText(), /5 \/ 10 t/);
    await undo(page);
    assert.deepEqual((await read(page)).contracts, accepted.contracts);
    assert.equal(await contractRow(page, manual.id).count(), 1, 'Undo restores manual Mail to the main list');
    assert.match(await page.locator('#hold-summary .value').innerText(), /10 \/ 10 t/);
  });

  await runCase('cancel-read-only-and-stale-cross-tab-confirmation', {}, async (page, context) => {
    await checkMail(page);
    await acceptMail(page);
    const accepted = await read(page), id = accepted.contracts[0].id;
    await openMailCancel(page, id);
    const reader = await context.newPage();
    await reader.goto(base);
    await reader.getByText('Read-only: campaign open in another tab.', {exact:true}).waitFor();
    await tab(reader, 'Contracts');
    for (const button of await cancelButtons(reader, id).all()) assert.equal(await button.isDisabled(), true, 'Read-only tabs cannot cancel persisted accepted Mail');
    await reader.locator('[data-action="contract-audit"][data-arg="'+id+'"]').click();
    assert.equal(await reader.locator('#modal-submit').isVisible(), false);
    await closeAudit(reader);
    assert.deepEqual(await read(page), accepted);
    await reader.getByRole('button', {name:'Take over editing', exact:true}).click();
    await reader.getByText('Editing in this tab', {exact:true}).waitFor();
    await page.getByText('Read-only: editing transferred to another tab.', {exact:true}).waitFor();
    assert.equal(await page.locator('#modal-submit').isDisabled(), true);
    await page.locator('#modal-form').evaluate(form => form.requestSubmit());
    assert.deepEqual(await read(page), accepted, 'Submitting an already-open confirmation after lock loss is inert');
    await commitMailCancel(reader, id);
    const cancelled = await read(reader);
    assert.equal(contract(cancelled, id).status, 'cancelled');
    await contractRow(page, id).waitFor({state:'detached'});
    await cancelledRowHidden(reader, id);
    await cancelledRowHidden(page, id);
    await page.locator('#modal-form').evaluate(form => { form.requestSubmit(); form.requestSubmit(); });
    assert.deepEqual(await read(page), cancelled, 'A stale confirmation cannot repeat another tab’s committed cancellation');
    await cancel(page);
    await cancelledRowHidden(page, id);
    const cancellationAudit = cancelled.events.find(e => e.label === 'Mail cancellation audit' && e.contract?.id === id);
    assert.ok(cancellationAudit);
    await historyAudit(page, cancellationAudit.id);
    assert.match(await modal(page).innerText(), /Mail lifecycle/);
    assert.equal(await page.locator('#modal-submit').isVisible(), false);
    await closeAudit(page);
    assert.deepEqual(await read(page), cancelled);
  });

  await runCase('toolbar-and-collapsible-mail-details', {}, async (page, context, result, initial) => {
    await contractToolbar(page);
    assert.equal(await page.locator('#mail-accepted-details').count(), 0, 'No accepted-only disclosure appears before a check');
    await page.locator('#contract-actions').getByRole('button', {name:'Manual contract', exact:true}).click();
    assert.equal(await page.locator('#modal-title').innerText(), 'Manual transport contract');
    await cancel(page);
    assert.deepEqual(await read(page), initial, 'Repositioned Manual contract still opens its non-mutating form');
    await checkMail(page);
    assert.equal(await page.locator('#mail-accepted-details').count(), 0, 'Unaccepted offers do not acquire an accepted-only disclosure');
    await acceptMail(page);
    let details = page.locator('#mail-accepted-details');
    assert.equal(await details.evaluate(el => el.open), true, 'Accepted details start open');
    assert.equal(normalized(await details.locator(':scope > summary').innerText()), 'Accepted mail details · 15 t reserved');
    const saved = await read(page), savedRaw = await page.evaluate(key => localStorage.getItem(key), KEY);
    assert.equal(Object.hasOwn(saved, 'mailAcceptedDetailsOpen'), false);
    const originalAudit = normalized(await openMailAudit(page));
    await closeAudit(page);

    for (const [size, viewport] of [['desktop',{width:1440,height:1100}], ['mobile',{width:390,height:844}]]) {
      await page.setViewportSize(viewport);
      await contractToolbar(page);
      details = page.locator('#mail-accepted-details');
      assert.equal(await details.evaluate(el => el.open), true);
      assert.equal(await details.getByRole('button', {name:'Edit mail settings', exact:true}).isVisible(), true);
      for (const label of ['Containers rolled','Total tons','Payment on delivery','Hold capacity']) assert.equal(await details.getByText(label, {exact:true}).isVisible(), true, label+' starts visible');
      const expandedHeight = (await mail(page).boundingBox()).height;
      await toggleAccepted(page, false, {keyboard:size === 'desktop'});
      assert.equal(await details.getByRole('button', {name:'Edit mail settings', exact:true}).isVisible(), false);
      assert.equal(await details.locator('.preview').isVisible(), false, 'Settings and contract stats collapse together');
      assert.doesNotMatch(await mail(page).innerText(), /From Settings:|Containers rolled|Hold capacity|Deliver explicitly/);
      assert.equal(await mail(page).getByRole('heading', {name:'Mail accepted', exact:true}).isVisible(), true);
      assert.equal(await mail(page).getByText('Mail Origin → Mail Destination', {exact:true}).isVisible(), true);
      assert.equal(await mail(page).getByText('How was this calculated?', {exact:true}).isVisible(), true);
      assert.equal(await calculationDetails(page).evaluate(el => el.closest('#mail-accepted-details') === null), true, 'Calculation disclosure remains independent');
      await visibleRoll(page, manualRoll);
      const bounds = await mail(page).boundingBox();
      assert.ok(bounds.height < expandedHeight, 'Collapsing makes the accepted card shorter');
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= viewport.width + 2, 'Collapsed card fits the '+size+' viewport');
      assert.ok(await page.locator('main').evaluate(el => el.scrollWidth <= el.clientWidth + 2), 'Collapsed Mail layout does not overflow');
      await screenshot(page, result, 'mail-'+size+'-accepted-collapsed.png');
      assert.equal(normalized(await openMailAudit(page)), originalAudit, 'Audit stays accessible with details collapsed');
      await closeAudit(page);
      await mail(page).getByText('How was this calculated?', {exact:true}).click();
      assert.equal(await calculationDetails(page).evaluate(el => el.open), true);
      assert.match(await calculationDetails(page).innerText(), /Freight-band DM/);
      assert.equal(await details.evaluate(el => el.open), false, 'Opening calculations does not reopen accepted details');
      await mail(page).getByText('How was this calculated?', {exact:true}).click();
      await tab(page, 'History');
      await tab(page, 'Contracts');
      assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), false, 'Collapsed state survives a tab render');
      await visibleRoll(page, manualRoll);
      await toggleAccepted(page, true, {keyboard:size === 'desktop'});
      assert.equal(await page.locator('#mail-accepted-details').getByRole('button', {name:'Edit mail settings', exact:true}).isVisible(), true);
      await tab(page, 'History');
      await tab(page, 'Contracts');
      assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), true, 'Reopened state also survives a tab render');
      assert.deepEqual(await read(page), saved, 'Collapse, reopen, Audit and tab navigation do not mutate any campaign data');
      assert.equal(await page.evaluate(key => localStorage.getItem(key), KEY), savedRaw, 'Disclosure state never rewrites the saved campaign');
    }

    await toggleAccepted(page, false);
    await checkMail(page);
    assert.equal(await page.locator('#mail-accepted-details').count(), 0);
    await acceptMail(page);
    assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), true, 'A new check resets accepted details to open');
    const contractId = (await read(page)).contracts.at(-1).id;
    await toggleAccepted(page, false);
    await tab(page, 'Overview');
    await page.locator('[data-action="jump"]').click();
    await fill(page, 'hours', 168);
    await submit(page, 'COMMIT JUMP');
    await tab(page, 'Contracts');
    assert.equal(await page.locator('#mail-accepted-details').evaluate(el => el.open), false, 'Arrival keeps the disclosure preference');
    await page.locator('[data-action="deliver"][data-arg="'+contractId+'"]').click();
    await submit(page, 'Commit delivery & payout');
    const delivered = await read(page);
    for (const [size, viewport] of [['desktop',{width:1440,height:1100}], ['mobile',{width:390,height:844}]]) {
      await page.setViewportSize(viewport);
      details = page.locator('#mail-accepted-details');
      assert.equal(await details.evaluate(el => el.open), false, 'Delivery preserves collapsed state');
      assert.equal(normalized(await details.locator(':scope > summary').innerText()), 'Delivered mail details · Cr 75,000 paid');
      assert.equal(await mail(page).getByRole('heading', {name:'Mail delivered', exact:true}).isVisible(), true);
      await visibleRoll(page, manualRoll);
      assert.equal(normalized(await openMailAudit(page)), originalAudit);
      await closeAudit(page);
      await screenshot(page, result, 'mail-'+size+'-delivered-collapsed.png');
      await toggleAccepted(page, true);
      assert.equal(await details.getByText('Released after delivery', {exact:true}).isVisible(), true);
      await toggleAccepted(page, false);
      assert.deepEqual(await read(page), delivered, 'Delivered disclosure toggles cannot change payments, contracts or History');
    }
  });

  await runCase('combined-freight-and-referee-edit', {}, async page => {
    const combined = await checkMail(page, {combined:true, containers:2});
    const freight = combined.offers.filter(c => c.kind === 'freight');
    assert.ok(freight.length > 0, 'Combined Find contracts still generates freight');
    assert.ok(freight.every(c => c.dueHours === 17*24));
    assert.equal(combined.offers.find(c => c.kind === 'mail').dueHours, null);
    const beforeRows = await freightRows(page);
    assert.equal(beforeRows.length, freight.length);
    const beforeMoney = moneyState(await read(page));
    const originalAudit = structuredClone(combined);
    await checkMail(page, {containers:1});
    assert.deepEqual(await freightRows(page), beforeRows, 'Standalone Mail retains exact visible freight offers');
    assert.deepEqual((await read(page)).events.find(e => e.id === combined.id), originalAudit);
    assert.deepEqual(moneyState(await read(page)), beforeMoney);
    await undo(page);
    assert.deepEqual(await freightRows(page), beforeRows, 'Undo Mail check retains existing freight');
    assert.match(await mail(page).textContent(), /Previous mail result/);
    assert.equal((await read(page)).latestMailCheckId, combined.id);
    assert.equal(await page.locator('#main tbody tr').filter({hasText:'Mail contract'}).count(), 0);
    await undo(page);
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0, 'Undo combined search removes every actionable offer');

    const search = await checkMail(page, {combined:true});
    const searchBeforeEdit = structuredClone(search);
    await openMailPanel(page);
    await mail(page).getByRole('button', {name:'Edit / referee override', exact:true}).click();
    await fill(page, 'description', 'Priority dispatch');
    await fill(page, 'quantity', 10);
    await fill(page, 'payment', 60000);
    await fill(page, 'due', '');
    await fill(page, 'reason', 'Referee replaces one container');
    await submit(page, 'Save');
    assert.match(await mail(page).textContent(), /10 t/);
    assert.match(await mail(page).textContent(), /Cr 60,000/);
    assert.match(await mail(page).textContent(), /Referee-edited terms/);
    const edited = await read(page);
    assert.deepEqual(edited.events.find(e => e.id === search.id), searchBeforeEdit, 'Editing never rewrites original history');
    assert.equal(edited.events.find(e => e.label === 'Contract offer edit').offer.overrides.length, 1);
    assert.deepEqual(moneyState(edited), beforeMoney);
    await page.locator('#main tbody tr').filter({hasText:'Mail contract'}).getByRole('button', {name:'Audit/View', exact:true}).click();
    for (const text of ['Referee replaces one container','Manual roll total: 3','Cr 75,000','Cr 60,000']) assert.ok((await modal(page).textContent()).includes(text), text);
    await closeAudit(page);
    await undo(page);
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0, 'Undo referee edit discards stale session offers');
    assert.match(await mail(page).textContent(), /Previous mail result/);
    assert.equal((await read(page)).latestMailCheckId, search.id);
    assert.deepEqual(moneyState(await read(page)), beforeMoney);
  });

  await runCase('political-territory-default-and-preference', {}, async (page, context, result, initial) => {
    const preferenceKey = 'traveller-trade-route-calculator:political-territory:v1';
    await tab(page, 'Overview');
    const toggle = page.getByLabel('Political territory', {exact:true});
    assert.equal(await toggle.isChecked(), true, 'A fresh browser defaults political territory on');
    assert.deepEqual(await read(page), initial, 'Map default never changes the campaign');
    await screenshot(page, result, 'map-political-default-on.png');
    await toggle.uncheck();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), preferenceKey), 'false');
    assert.equal(await page.locator('.map-territories').count(), 0);
    await tab(page, 'Contracts');
    await tab(page, 'Overview');
    assert.equal(await toggle.isChecked(), false, 'An explicit off choice survives redraw');
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    assert.equal(await toggle.isChecked(), false, 'An explicit off choice survives reload');
    assert.deepEqual(await read(page), initial);

    // Import a synthetic backup through the actual file input and confirmation.
    await page.locator('#import-file').setInputFiles({name:'synthetic-map-preference.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(initial))});
    await page.getByRole('heading', {name:'Load campaign (JSON)', exact:true}).waitFor();
    await modal(page).locator('[name="backed"]').check();
    await submit(page, 'Replace selected ship');
    await tab(page, 'Overview');
    assert.equal(await toggle.isChecked(), false, 'Campaign import preserves the browser map preference');
    assert.equal(await page.evaluate(key => localStorage.getItem(key), preferenceKey), 'false');
    const imported = await read(page);
    assert.deepEqual(moneyState(imported), moneyState(initial));
    assert.equal(Object.hasOwn(imported.settings, 'showTerritories'), false, 'Map display preference stays outside campaign JSON');
    await toggle.check();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), preferenceKey), 'true');
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    assert.equal(await toggle.isChecked(), true, 'An explicit on choice also survives reload');
    assert.deepEqual(await read(page), imported, 'Toggling the map never changes accounting or History');
  });

  await runCase('reload-and-read-only-history', {}, async (page, context) => {
    const audit = await checkMail(page);
    const saved = await read(page);
    assert.equal(Object.hasOwn(saved, 'mailCheck'), false);
    assert.equal(Object.hasOwn(saved, 'contractDrafts'), false);
    assert.equal(saved.latestMailCheckId, audit.id, 'Only a reference to the latest saved audit is persisted');
    await page.reload();
    await page.getByText('Editing in this tab', {exact:true}).waitFor();
    await tab(page, 'Contracts');
    await compactMailPanel(page, 'Previous mail result · Offer no longer active');
    await visibleRoll(page, manualRoll);
    assert.equal(await page.locator('[data-action="contract-accept"]').count(), 0);
    assert.deepEqual(await read(page), saved);
    await historyAudit(page, audit.id);
    await modal(page).getByText('Mail search result', {exact:true}).click();
    assert.match(await modal(page).innerText(), /Mail available/);
    assert.match(await modal(page).innerText(), /Manual roll total: 12/);
    await closeAudit(page);
    assert.deepEqual(await read(page), saved);

    // The same real browser storage and navigator.locks make this tab read-only.
    const reader = await context.newPage();
    await reader.goto(base);
    await reader.getByText('Read-only: campaign open in another tab.', {exact:true}).waitFor();
    await tab(reader, 'Contracts');
    await compactMailPanel(reader, 'Previous mail result · Offer no longer active');
    assert.equal(await reader.locator('#contract-actions').getByRole('button', {name:'Check for mail', exact:true}).isDisabled(), true);
    await openMailPanel(reader);
    assert.equal(await mail(reader).getByRole('button', {name:'Edit mail settings', exact:true}).isDisabled(), true);
    await historyAudit(reader, audit.id);
    await modal(reader).getByText('Mail search result', {exact:true}).click();
    assert.match(await modal(reader).innerText(), /Mail available/);
    assert.deepEqual(await read(reader), saved);
    await closeAudit(reader);
  });
} catch (error) {
  summary.errors.push(errorText(error));
  console.error(errorText(error));
} finally {
  if (browser) {
    try { await browser.close(); }
    catch (error) { summary.errors.push('Browser close: '+errorText(error)); }
  }
  summary.finishedAt = new Date().toISOString();
  summary.expectedCases = expectedCases;
  summary.passed = summary.errors.length === 0 && summary.cases.length === expectedCases.length && expectedCases.every(id => summary.cases.some(c => c.id === id && c.status === 'passed'));
  await writeFile(join(artifacts, 'mail-browser-summary.json'), JSON.stringify(summary, null, 2)+'\n');
}
if (!summary.passed) throw new Error('Mail browser verification failed. See verification-artifacts/mail-browser-summary.json and per-case traces/screenshots.');
console.log('PASS: all '+expectedCases.length+' Mail/map browser scenarios; desktop/mobile screenshots, per-case Playwright traces and commit-tagged JSON summary saved.');
