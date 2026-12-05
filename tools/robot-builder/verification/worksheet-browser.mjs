import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {createRobotApi, STORE_KEY} from '../js/api.mjs';
import {sheetFixtures} from './reference-sheet-fixtures.mjs';

const require = createRequire(import.meta.url);
const {chromium} = require(process.argv[2] || 'playwright');
const root = process.env.ROBOT_TEST_URL || 'http://127.0.0.1:8778/tools/robot-builder/';
const worksheet = new URL('worksheet.html', root).href;
const site = new URL('../../', root).href;
const out = path.resolve(process.env.ROBOT_ARTIFACTS || 'verification-artifacts/robot');
await fs.mkdir(out, {recursive: true});
const browser = await chromium.launch({headless: true, ...(process.env.ROBOT_BROWSER_CHANNEL ? {channel: process.env.ROBOT_BROWSER_CHANNEL} : {})});
const context = await browser.newContext({viewport: {width: 1440, height: 1000}, locale: 'en-US', acceptDownloads: true});
const checks = [], errors = [], hits = [], dialogs = [];
let dialogDecision = 'accept';
const check = (label, condition) => {assert.ok(condition, label); checks.push(label);};
context.on('page', page => {
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {if (message.type() === 'error' && !message.text().includes('favicon')) errors.push(message.text());});
  page.on('dialog', dialog => {
    dialogs.push({type: dialog.type(), message: dialog.message()});
    return dialog.type() === 'beforeunload' || dialogDecision === 'accept' ? dialog.accept() : dialog.dismiss();
  });
});
context.on('request', request => {if (new URL(request.url()).hostname === 'hits.sh') hits.push(request.url());});
await context.route('https://img.shields.io/**', route => route.fulfill({status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="90" height="20"><text x="4" y="14">visits: fixture</text></svg>'}));
await context.addInitScript(() => {window.__worksheetPrints = 0; window.print = () => {window.__worksheetPrints++;};});

const page = await context.newPage();
const ready = async target => {
  await target.locator('#stage-nav button').first().waitFor();
  await target.waitForFunction(() => document.querySelector('#stage-panel')?.getAttribute('aria-busy') === 'false');
};
const click = async locator => {await locator.click(); await ready(locator.page());};
const openStage = async label => click(page.locator('#stage-nav button').filter({hasText: label}));
const exportDesign = async (target = page) => {
  const pending = target.waitForEvent('download');
  await click(target.locator('#export-design'));
  const download = await pending;
  return JSON.parse(await fs.readFile(await download.path(), 'utf8'));
};
const importDesign = async design => {
  await page.locator('#import-file').setInputFiles({name: 'worksheet-synthetic.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(design))});
  await page.waitForFunction(name => document.querySelector('#robot-name')?.value === name, design.name);
  await ready(page);
};
const setControl = async (id, value) => {
  const locator = page.locator('#' + id);
  const kind = await locator.evaluate(element => element.tagName === 'SELECT' ? 'select' : element.type);
  if (kind === 'select') await locator.selectOption(String(value));
  else if (kind === 'checkbox') await locator.setChecked(value);
  else {await locator.fill(String(value)); await locator.press('Tab');}
  await ready(page);
};
const formatted = value => new Intl.NumberFormat('en-US', {maximumFractionDigits: 2}).format(value);
const assertEngineParity = async (design, label, target = page) => {
  const api = createRobotApi();
  api.importDesign(JSON.stringify(design));
  const {evaluation} = api.getView();
  const totals = evaluation.totals || evaluation.previewTotals;
  const actual = await target.locator('#summary-metrics .metric').evaluateAll(rows => Object.fromEntries(rows.map(row => [row.querySelector('dt').textContent, row.querySelector('dd').textContent])));
  const costValue = await target.locator('#summary-metrics .metric dd').first().textContent();
  check(label + ' cost matches shared engine', costValue === (totals?.cost != null ? 'Cr ' + formatted(totals.cost) : 'Not calculated'));
  for (const [key, caption] of [['slots', 'Slots'], ['bandwidth', 'Bandwidth']]) {
    if ((evaluation.notApplicableMetrics || []).includes(key)) continue;
    check(label + ' ' + caption + ' matches shared engine', actual[caption] === (totals?.[key] ? formatted(totals[key].used) + ' / ' + formatted(totals[key].capacity) : 'Not calculated'));
  }
  if (design.kind === 'standard' && totals) {
    for (const [key, caption, suffix] of [['hits', 'Hits', ''], ['armour', 'Protection', ''], ['intelligence', 'Intelligence', ''], ['tacticalSpeed', 'Move / action', ' m']]) {
      check(label + ' ' + caption + ' matches shared engine', actual[caption] === formatted(totals[key]) + suffix);
    }
    if (totals.constructionCost !== totals.cost) check(label + ' list price does not hide construction cost', actual['Construction cost'] === 'Cr ' + formatted(totals.constructionCost));
  }
  return api;
};
const layout = async label => {
  const bounds = await page.evaluate(() => ({width: innerWidth, page: document.documentElement.scrollWidth}));
  check(label + ' has no page overflow', bounds.page <= bounds.width + 1);
};

try {
  await page.goto(site);
  const card = page.locator('.tool-card').filter({has: page.getByRole('heading', {name: 'Robot Builder - Beta', exact: true})});
  check('original homepage launch is retained', await card.getByRole('link', {name: 'Launch Robot Builder', exact: true}).getAttribute('href') === 'tools/robot-builder/');
  const alternate = card.getByRole('link', {name: 'Alternate Worksheet', exact: true});
  check('homepage alternate route is separate', await alternate.getAttribute('href') === 'tools/robot-builder/worksheet.html');
  const pendingLaunch = page.waitForEvent('popup');
  await alternate.click();
  const launched = await pendingLaunch;
  await ready(launched);
  check('homepage alternate launch resolves', launched.url() === worksheet);
  await launched.close();
  await page.goto(worksheet);
  await ready(page);
  check('alternate route is opted in', await page.locator('body').getAttribute('data-view') === 'worksheet');
  check('worksheet plus six stages are available', await page.locator('#stage-nav button').count() === 7);
  check('worksheet is the initial view', await page.locator('#stage-title').textContent() === 'Construction worksheet');
  let design = await exportDesign();
  const baseline = await assertEngineParity(design, 'baseline');
  check('baseline is the real Cr12000 build', baseline.getView().evaluation.totals.cost === 12000);
  check('subset coverage remains qualified', await page.locator('#design-status').textContent() === 'Subset checked');

  await page.locator('#robot-name').fill('Worksheet regression robot');
  await page.locator('#robot-name').press('Tab');
  const choices = [
    ['chassis', 'size', 'size-6'],
    ['locomotion', 'primary', 'grav'], ['locomotion', 'secondary', 'walker'],
    ['physical', 'armourAdded', 2], ['physical', 'powerPacks', 1],
    ['brain', 'model', 'very-advanced-tl12'], ['brain', 'bandwidthUpgrade', 'bw-2'],
    ['brain', 'intellectUpgrade', 1], ['brain', 'hardened', true],
    ['finalisation', 'removedSlots', 1], ['finalisation', 'priceMode', 'custom'], ['finalisation', 'customPrice', 654321],
  ];
  for (const [stage, field, value] of choices) await setControl('worksheet-' + stage + '-' + field, value);
  design = await exportDesign();
  for (const [stage, field, value] of choices) check('quick field reaches design: ' + stage + '.' + field, design.selections[stage][field] === value);
  await assertEngineParity(design, 'edited worksheet');
  for (const [section, title, category] of [
    ['chassis', 'Chassis Size'], ['locomotion', 'Locomotion'],
    ['protection', 'Physical Options', 'chassis-modifications'],
    ['manipulators', 'Physical Options', 'manipulator-modification'],
    ['default', 'Physical Options', 'default-suites'],
    ['power', 'Physical Options', 'chassis-modifications'],
    ['brain', 'Robot Brain'], ['skills', 'Skill Packages'],
    ['equipment', 'Physical Options', 'slot-cost-options'],
    ['weapons', 'Physical Options', 'weapons'], ['finalisation', 'Finalisation'],
  ]) {
    const open = page.locator('tr[data-worksheet-section="' + section + '"] .worksheet-open');
    if (section === 'power') {await open.press('Enter'); await ready(page);}
    else await click(open);
    check('row opens correct full stage: ' + section, await page.locator('#stage-title').textContent() === title);
    if (category) check('row opens correct physical category: ' + section, await page.locator('#physical-category').inputValue() === category);
    await openStage('Worksheet');
  }
  for (const name of ['Chassis Size', 'Locomotion', 'Physical Options', 'Robot Brain', 'Skill Packages', 'Finalisation']) {
    await openStage(name);
    check(name + ' full editor opens', await page.locator('#stage-title').textContent() === name);
  }
  await openStage('Chassis Size');
  check('full editor shares quick-field state', await page.locator('#field-chassis-size').inputValue() === 'size-6');
  await setControl('field-chassis-size', 'size-5');
  await openStage('Worksheet');
  check('worksheet reflects a full-editor change', await page.locator('#worksheet-chassis-size').inputValue() === 'size-5');
  check('stage navigation preserves identity', await page.locator('#robot-name').inputValue() === 'Worksheet regression robot');
  design = await exportDesign();
  await assertEngineParity(design, 'full-editor change');

  dialogDecision = 'dismiss';
  const beforeCancel = dialogs.length;
  await click(page.locator('#new-design'));
  dialogDecision = 'accept';
  check('new design asks before discarding edits', dialogs.length === beforeCancel + 1 && /unsaved/i.test(dialogs.at(-1).message));
  check('cancel retains the complete draft', JSON.stringify(await exportDesign()) === JSON.stringify(design));
  await click(page.locator('#save-design'));
  await page.getByText('Design saved.', {exact: true}).waitFor();
  const saved = await page.evaluate(key => localStorage.getItem(key), STORE_KEY);
  const savedId = JSON.parse(saved).designs.find(record => record.design.name === design.name).id;
  check('worksheet saves the existing schema', JSON.parse(saved).schemaVersion === 1);
  await page.reload();
  await ready(page);
  await page.locator('#saved-design').selectOption(savedId);
  await click(page.locator('#load-design'));
  check('worksheet load restores exact design', JSON.stringify(await exportDesign()) === JSON.stringify(design));
  const classic = await context.newPage();
  await classic.goto(root);
  await ready(classic);
  check('classic retains six construction stages', await classic.locator('#stage-nav button').count() === 6);
  check('classic keeps its initial stage', await classic.locator('#stage-title').textContent() === 'Chassis Size');
  await classic.locator('#saved-design').selectOption(savedId);
  await click(classic.locator('#load-design'));
  check('classic reads worksheet saves without conversion', JSON.stringify(await exportDesign(classic)) === JSON.stringify(design));
  await assertEngineParity(design, 'classic shared save', classic);
  await classic.close();

  await page.locator('#import-file').setInputFiles({name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{')});
  await page.locator('#notice.error').waitFor();
  check('invalid import preserves the complete draft', JSON.stringify(await exportDesign()) === JSON.stringify(design));
  check('invalid import preserves saved bytes', await page.evaluate(key => localStorage.getItem(key), STORE_KEY) === saved);

  await page.locator('#example-design').selectOption('startek');
  await click(page.locator('#load-example'));
  check('StarTek example loads', await page.locator('#robot-name').inputValue() === 'StarTek');
  const startek = await exportDesign();
  const startekApi = await assertEngineParity(startek, 'StarTek');
  check('StarTek includes the documented power pack', startekApi.getView().evaluation.totals.constructionCost === 697300);
  const fixtures = sheetFixtures();
  await importDesign(fixtures.invalid);
  check('invalid special construction stays visible', await page.locator('#robot-kind').inputValue() === 'metamorphic' && await page.locator('#design-status').textContent() === 'Needs correction');
  await assertEngineParity(await exportDesign(), 'invalid special construction');
  await importDesign(fixtures.blocked);
  check('blocked construction is not reported as passed', await page.locator('#design-status').textContent() === 'Rules incomplete');
  await assertEngineParity(await exportDesign(), 'blocked construction');
  check('blocked cost is unavailable, not zero', await page.locator('#summary-metrics .metric dd').first().textContent() === 'Not calculated');

  await importDesign({...fixtures.populated, name: '<img src=x onerror=window.__worksheetUnsafe=1>'});
  check('imported names remain literal text', await page.locator('#robot-name').inputValue() === '<img src=x onerror=window.__worksheetUnsafe=1>' && !(await page.evaluate(() => window.__worksheetUnsafe)));
  await importDesign(fixtures.populated);
  await openStage('Worksheet');
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({width, height: 1000});
    await layout('worksheet ' + width);
    check('worksheet name control is available ' + width, await page.locator('#robot-name').isVisible());
    check('worksheet quick choice is available ' + width, await page.locator('#worksheet-chassis-size').isVisible());
    await page.screenshot({path: path.join(out, 'worksheet-' + width + '.png'), fullPage: true});
    await openStage('Robot Brain');
    await layout('brain detail ' + width);
    await openStage('Worksheet');
  }
  await page.setViewportSize({width: 1440, height: 1000});
  await page.locator('#output-format').selectOption('reference');
  await page.locator('#sheet-preview .robot-sheet').waitFor();
  await click(page.locator('#print-design'));
  check('worksheet uses the existing reference print', await page.locator('#print-output .robot-sheet').count() === 1 && (await page.locator('#print-output').textContent()).includes(fixtures.populated.name));
  check('reference print includes current list price', (await page.locator('#print-output').textContent()).includes('76,543'));
  check('print action invoked once', await page.evaluate(() => window.__worksheetPrints) === 1);
  await page.emulateMedia({media: 'print'});
  check('worksheet editor stays out of print', await page.locator('#stage-panel').isHidden());
  await page.pdf({path: path.join(out, 'worksheet-reference.pdf'), format: 'A4', printBackground: true});
  await page.emulateMedia({media: 'screen'});
  await page.locator('#output-format').selectOption('detailed');
  await click(page.locator('#print-design'));
  const printApi = createRobotApi(); printApi.importDesign(JSON.stringify(fixtures.populated));
  check('detailed print is unchanged shared output', await page.locator('#print-output pre').textContent() === printApi.getStatblock());
  check('printing leaves design data unchanged', JSON.stringify(await exportDesign()) === JSON.stringify(fixtures.populated));
  check('print and import leave earlier save unchanged', await page.evaluate(key => localStorage.getItem(key), STORE_KEY) === saved);
  await click(page.locator('#new-design'));
  check('accepted new build clears only the draft', await page.locator('#robot-name').inputValue() === 'Untitled robot' && await page.evaluate(key => localStorage.getItem(key), STORE_KEY) === saved);
  check('preview does not increment published visits', hits.length === 0);
  check('no browser runtime errors', errors.length === 0);
  await fs.writeFile(path.join(out, 'worksheet-browser.json'), JSON.stringify({checks, errors, hits}, null, 2));
  console.log('PASS ' + checks.length + ' Robot Builder worksheet browser checks');
} catch (error) {
  await page.screenshot({path: path.join(out, 'worksheet-failure.png'), fullPage: true}).catch(() => {});
  await fs.writeFile(path.join(out, 'worksheet-browser-failure.json'), JSON.stringify({message: error.message, stack: error.stack, checks, errors, hits}, null, 2));
  throw error;
} finally {
  await browser.close();
}
