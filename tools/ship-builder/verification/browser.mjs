import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';

// CI regression only: every run creates a fresh browser context and synthetic
// designs. No existing user profiles, sessions or uploaded campaign files are used.
const require = createRequire(import.meta.url);
const {chromium} = require(process.argv[2] || 'playwright');
const root = process.env.SHIP_TEST_URL || 'http://127.0.0.1:8788/tools/ship-builder/';
const out = path.resolve(process.env.SHIP_ARTIFACTS || 'verification-artifacts/ship-builder');
const storeKey = 'traveller.ship-builder.designs.v1';
await fs.mkdir(out, {recursive:true});
const browser = await chromium.launch({headless:true});
const context = await browser.newContext({viewport:{width:1440,height:1000},locale:'en-US',acceptDownloads:true});
const checks = [], errors = [], dialogs = [], failedResources = [];
let dialogDecision = 'accept';
const check = (label, value) => { assert.ok(value, label); checks.push(label); };
const equal = (label, actual, expected) => { assert.deepEqual(actual, expected, label); checks.push(label); };
context.on('page', target => {
  target.on('pageerror', error => errors.push(error.message));
  target.on('console', message => { if (message.type() === 'error' && !message.text().includes('favicon')) errors.push(message.text()); });
  target.on('dialog', dialog => {
    dialogs.push({type:dialog.type(),message:dialog.message()});
    return dialog.type() === 'beforeunload' || dialogDecision === 'accept' ? dialog.accept() : dialog.dismiss();
  });
});
context.on('response', response => { if (response.url().startsWith(root) && response.status() >= 400) failedResources.push({url:response.url(),status:response.status()}); });
await context.addInitScript(() => {
  window.__shipPrints = [];
  window.print = () => {
    window.dispatchEvent(new Event('beforeprint'));
    window.__shipPrints.push({
      text:document.querySelector('#print-output')?.textContent || '',
      sheet:document.querySelector('#print-sheet')?.textContent || '',
      inputs:document.querySelectorAll('#print-sheet input, #print-sheet select, #print-sheet button').length,
    });
    window.dispatchEvent(new Event('afterprint'));
  };
});
const page = await context.newPage();
page.setDefaultTimeout(15000);
const ready = async () => {
  await page.locator('#stage-nav button[data-section="hull"]').waitFor();
  await page.waitForFunction(() => {
    const status = document.querySelector('#draft-status')?.textContent;
    return !!status && !['Loading…','Saving…'].includes(status) && !!document.querySelector('#summary-metrics .cost-total .metric-value')?.textContent;
  });
};
const metrics = async (selector = '#summary-metrics') => page.locator(selector + ' .metric').evaluateAll(rows => Object.fromEntries(rows.map(row => [row.querySelector('dt').textContent,row.querySelector('dd').textContent])));
const cost = () => page.locator('#summary-metrics .cost-total .metric-value').textContent();
const openStage = async stage => {
  await page.locator('#stage-nav button[data-section="' + stage + '"]').click();
  await page.waitForFunction(id => document.getElementById('section-' + id)?.open === true, stage);
};
const change = async (stage, field, value) => {
  await openStage(stage);
  const control = page.locator('#field-' + stage + '-' + field);
  const type = await control.evaluate(element => element.tagName === 'SELECT' ? 'select' : element.type);
  if (type === 'select') await control.selectOption(String(value));
  else if (type === 'checkbox') await control.setChecked(value);
  else { await control.fill(String(value)); await control.press('Tab'); }
  await ready();
};
const fill = async (id, value) => { const input = page.locator('#' + id); await input.fill(String(value)); await input.press('Tab'); await ready(); };
const exportDesign = async () => {
  const pending = page.waitForEvent('download');
  await page.locator('#export-design').click();
  const download = await pending;
  const bytes = await fs.readFile(await download.path(), 'utf8');
  return {design:JSON.parse(bytes),bytes,filename:download.suggestedFilename()};
};
const importBytes = async (bytes, expectedName) => {
  await page.locator('#import-file').setInputFiles({name:'ship-builder-ci.json',mimeType:'application/json',buffer:Buffer.from(bytes)});
  await page.getByText('JSON opened as an unsaved draft.',{exact:true}).waitFor();
  await page.waitForFunction(name => document.querySelector('#ship-name')?.value === name, expectedName);
  await ready();
};
const addQuirk = async id => {
  await openStage('quirks');
  await page.locator('#quirks-quirks-quirks-picker').selectOption(id);
  await page.getByRole('button',{name:'Add quirk',exact:true}).click();
  await page.locator('[data-quirk-id="' + id + '"]').waitFor();
  await ready();
};
const removeQuirk = async id => {
  await openStage('quirks');
  await page.locator('[data-quirk-id="' + id + '"] button').click();
  await page.locator('[data-quirk-id="' + id + '"]').waitFor({state:'detached'});
  await ready();
};
const layout = async label => {
  const bounds = await page.evaluate(() => ({width:innerWidth,body:document.body.scrollWidth,html:document.documentElement.scrollWidth}));
  check(label + ' has no horizontal page overflow', Math.max(bounds.body,bounds.html) <= bounds.width + 1);
};

try {
  await page.goto(root);
  await ready();
  equal('default construction price is the independently specified MCr35.53 reference', await cost(), 'MCr 35.53');
  let summary = await metrics();
  equal('default construction uses 69 dTons', summary['Construction dTons'], '69 dT');
  equal('default cargo is 131 dTons', summary['Cargo available'], '131 dT');
  equal('default Hull is 80', summary['Hull points'], '80');
  equal('default maintenance is Cr2960.83', summary['Monthly maintenance'], 'Cr 2,960.83');
  equal('fresh CI context has no saved ships', await page.locator('#saved-design option').count(), 1);
  check('the page identifies alpha coverage', (await page.locator('.alpha').textContent()).includes('Alpha'));
  check('unsupported construction scope is visible in the disclosure', (await page.locator('#coverage-content').textContent()).includes('Not yet implemented'));
  const sourceToggle = page.getByRole('checkbox',{name:'Show source references',exact:true});
  const fieldSource = page.locator('#section-hull .field .source').first();
  check('repeated source references are hidden by default', !(await sourceToggle.isChecked()) && await fieldSource.isHidden());
  check('essential field guidance remains visible without citations', await page.locator('#field-hull-techLevel-help').isVisible());
  await sourceToggle.check();
  check('source-reference toggle reveals field citations', await fieldSource.isVisible());
  await sourceToggle.uncheck();
  check('source-reference toggle hides citations again', await fieldSource.isHidden());
  await page.locator('#coverage>summary').click();
  check('scope disclosure retains its source with the toggle off', await page.locator('#coverage-content .source').first().isVisible());
  await page.locator('#coverage>summary').click();
  equal('full internal life support uses 800 units and three crew', (await metrics('#life-support-metrics'))['Daily use'], '3 units/day');

  await change('hull','configuration','streamlined');
  equal('configuration choice changes construction price', await cost(), 'MCr 37.53');
  equal('configuration reaches exported design', (await exportDesign()).design.configuration, 'streamlined');
  await change('hull','configuration','standard');
  await change('finance','designType','standardised');
  equal('standardised design adjustment appears in the UI', await cost(), 'MCr 31.977');
  await change('finance','designType','default');
  equal('restoring design type restores price', await cost(), 'MCr 35.53');

  await openStage('fittings');
  await page.locator('#records-fittings-customComponents-add').click();
  await page.locator('#records-fittings-customComponents-0-label').waitFor();
  await fill('records-fittings-customComponents-0-label','Synthetic instrument case');
  await fill('records-fittings-customComponents-0-costCr',250000);
  await fill('records-fittings-customComponents-0-quantity',2);
  equal('two custom cases consume two tons', (await metrics())['Construction dTons'], '71 dT');
  equal('record quantity multiplies its entered cost', await cost(), 'MCr 36.03');
  const withCases = (await exportDesign()).design;
  equal('record edits reach the JSON model', withCases.customComponents[0], {label:'Synthetic instrument case',quantity:2,tons:1,costCr:250000,power:0});
  await page.getByRole('button',{name:'Remove item 1 from Custom components',exact:true}).click();
  equal('removing a record restores cargo', (await metrics())['Cargo available'], '131 dT');
  equal('removing a record restores price', await cost(), 'MCr 35.53');
  await openStage('weapons');
  await page.locator('#records-weapons-turrets-add').click();
  await page.locator('#records-weapons-turrets-0-weapon1').selectOption('pulse-laser');
  equal('a weapon dropdown updates the saved loadout', (await exportDesign()).design.turrets[0].weapon1, 'pulse-laser');
  check('installed weapon accounting changes the cost', await cost() !== 'MCr 35.53');
  await page.getByRole('button',{name:'Remove item 1 from Weapon groups',exact:true}).click();
  equal('removing the weapon restores the reference price', await cost(), 'MCr 35.53');

  await openStage('quirks');
  equal('all 23 distinct Core quirks are offered', await page.locator('#quirks-quirks-quirks-picker option').count(), 24);
  await addQuirk('trader-well-maintained');
  equal('well maintained halves monthly maintenance', (await metrics())['Monthly maintenance'], 'Cr 1,480.42');
  // isDisabled() follows an enclosing label to its select in Playwright 1.58.2.
  // Inspect the option itself; the picker must remain enabled for other quirks.
  check('an existing quirk option is disabled', await page.locator('#quirks-quirks-quirks-picker option[value="trader-well-maintained"]').evaluate(option => option.disabled && option.hasAttribute('disabled')));
  check('Add quirk waits for a new distinct choice', await page.getByRole('button',{name:'Add quirk',exact:true}).isDisabled());
  await addQuirk('shared-hull-damage');
  equal('ten-percent Hull damage changes current Hull to 72', (await metrics())['Hull points'], '72');
  await removeQuirk('trader-well-maintained');
  equal('removing maintenance quirk restores its value independently', (await metrics())['Monthly maintenance'], 'Cr 2,960.83');
  equal('removing one quirk retains the other Hull adjustment', (await metrics())['Hull points'], '72');
  await removeQuirk('shared-hull-damage');
  equal('removing Hull damage restores 80 Hull', (await metrics())['Hull points'], '80');
  await addQuirk('military-hull-minus-one');
  equal('flat Hull damage subtracts exactly one', (await metrics())['Hull points'], '79');
  await removeQuirk('military-hull-minus-one');
  await addQuirk('trader-well-maintained');
  await addQuirk('shared-hull-damage');
  await addQuirk('shared-damaged-thrusters');
  equal('three distinct selected quirks remain listed', await page.locator('.quirk-list li').count(), 3);

  await change('accommodation','lssLoadMode','manual');
  await change('accommodation','lssUnits',1050);
  let supplies = await metrics('#life-support-metrics');
  equal('1050 LSS occupies 800 internal and 250 overflow units', supplies['Internal stowage'], '800 units');
  equal('overflow uses 2.5 cargo tons', supplies['Cargo overflow'], '250 units · 2.5 dT');
  equal('1050 LSS lasts 350 days for the three crew', supplies.Endurance, '350 days');
  equal('retail stock is separately valued at Cr157500', supplies['Retail stock value'], 'Cr 157,500');
  equal('overflow reduces cargo once', (await metrics())['Cargo available'], '128.5 dT');
  equal('supply stock is excluded from construction price', await cost(), 'MCr 35.53');
  await change('accommodation','lssAwakePassengers',7);
  await change('accommodation','lssLowPassengers',20);
  supplies = await metrics('#life-support-metrics');
  equal('crew, awake passengers and frozen passengers consume 12 LSS/day', supplies['Daily use'], '12 units/day');
  equal('mixed complement endurance is 87.5 days', supplies.Endurance, '87.5 days');
  await change('accommodation','lssAwakePassengers',0);
  await change('accommodation','lssLowPassengers',0);
  await fill('ship-name','CI reference ship');
  const portable = await exportDesign();
  check('download supplies an actual JSON filename', portable.filename.endsWith('.json'));
  equal('export retains manual life-support quantity', portable.design.lssUnits, 1050);
  equal('export retains the full selected quirk list', portable.design.quirks, ['trader-well-maintained','shared-hull-damage','shared-damaged-thrusters']);
  await fs.writeFile(path.join(out,'synthetic-ship-design.json'),portable.bytes);

  await page.locator('#save-design').click();
  await page.getByText('Design saved in this browser.',{exact:true}).waitFor();
  const firstSavedBytes = await page.evaluate(key => localStorage.getItem(key), storeKey);
  const firstSaved = JSON.parse(firstSavedBytes);
  equal('one named ship is saved', firstSaved.designs.length, 1);
  const firstId = firstSaved.designs[0].id;
  equal('save contains the same design as the downloaded JSON', firstSaved.designs[0].design, portable.design);
  await page.reload(); await ready();
  await page.locator('#saved-design').selectOption(firstId);
  await page.locator('#load-design').click();
  await page.getByText('Saved ship loaded.',{exact:true}).waitFor();
  equal('reload and named load preserve the complete design', (await exportDesign()).design, portable.design);
  equal('loaded LSS remains 350 days', (await metrics('#life-support-metrics')).Endurance, '350 days');
  equal('loaded quirks retain the Hull result', (await metrics())['Hull points'], '72');
  await page.locator('#save-copy').click();
  await page.getByText('A separate copy was saved in this browser.',{exact:true}).waitFor();
  const copyStore = JSON.parse(await page.evaluate(key => localStorage.getItem(key), storeKey));
  equal('Save a copy creates two distinct records', copyStore.designs.length, 2);
  check('Save a copy creates a separate ID', copyStore.designs[0].id !== copyStore.designs[1].id);
  await fill('ship-name','CI independent copy');
  await page.locator('#save-design').click();
  await page.getByText('Design saved in this browser.',{exact:true}).waitFor();
  const updatedCopies = JSON.parse(await page.evaluate(key => localStorage.getItem(key), storeKey));
  equal('editing the copy leaves the original saved ship unchanged', updatedCopies.designs.find(item => item.id === firstId).design, portable.design);
  equal('editing the copy changes only its own identity', updatedCopies.designs.find(item => item.id !== firstId).design.name, 'CI independent copy');

  const beforeBadImport = await exportDesign();
  const savedBeforeBadImport = await page.evaluate(key => localStorage.getItem(key), storeKey);
  await page.locator('#import-file').setInputFiles({name:'invalid-synthetic.json',mimeType:'application/json',buffer:Buffer.from('{')});
  await page.locator('#notice.error').waitFor();
  equal('invalid JSON preserves the active draft', (await exportDesign()).design, beforeBadImport.design);
  equal('invalid JSON preserves saved bytes', await page.evaluate(key => localStorage.getItem(key), storeKey), savedBeforeBadImport);
  await page.locator('#new-design').click(); await ready();
  await importBytes(portable.bytes,portable.design.name);
  equal('actual downloaded JSON reimports without data loss', (await exportDesign()).design, portable.design);
  equal('import stages an unsaved draft', await page.locator('#draft-status').textContent(), 'Unsaved changes');
  equal('JSON import does not overwrite named saves', await page.evaluate(key => localStorage.getItem(key), storeKey), savedBeforeBadImport);
  dialogDecision = 'dismiss';
  const beforeCancel = dialogs.length;
  await page.locator('#new-design').click();
  dialogDecision = 'accept';
  check('replacing an unsaved draft asks for confirmation', dialogs.length === beforeCancel + 1 && /unsaved/i.test(dialogs.at(-1).message));
  equal('cancel keeps the imported design', (await exportDesign()).design, portable.design);

  // Exercise the same accessible controls at every supported layout, including
  // an editable record and the long quirk descriptions, not only the empty page.
  await openStage('weapons');
  await page.locator('#records-weapons-turrets-add').click();
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:1000});
    await openStage('hull');
    await page.getByLabel('Design name',{exact:true}).fill('CI viewport ' + width);
    await page.getByLabel('Design name',{exact:true}).press('Tab'); await ready();
    equal('accessible identity edit works at ' + width + 'px', await page.locator('#ship-name').inputValue(), 'CI viewport ' + width);
    await openStage('accommodation');
    await page.locator('#field-accommodation-lssUnits').focus();
    equal('life-support quantity is keyboard reachable at ' + width + 'px', await page.evaluate(() => document.activeElement.id), 'field-accommodation-lssUnits');
    await page.locator('#field-accommodation-lssUnits').fill('1050');
    await page.locator('#field-accommodation-lssUnits').press('Tab'); await ready();
    equal('life-support values survive responsive editing at ' + width + 'px', (await metrics('#life-support-metrics'))['Cargo overflow'], '250 units · 2.5 dT');
    await openStage('weapons');
    const slot = page.getByRole('combobox',{name:'Weapon groups, item 1, Slot 1',exact:true});
    await slot.selectOption(width === 320 ? 'pulse-laser' : 'beam-laser'); await ready();
    equal('accessible weapon dropdown works at ' + width + 'px', await slot.inputValue(), width === 320 ? 'pulse-laser' : 'beam-laser');
    await openStage('quirks');
    check('selected quirks remain readable at ' + width + 'px', await page.locator('[data-quirk-id="shared-damaged-thrusters"]').isVisible());
    await layout('worksheet ' + width + 'px');
    await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0,0); });
    await page.waitForFunction(() => window.scrollY === 0);
    await page.screenshot({path:path.join(out,'ship-builder-' + width + '.png'),fullPage:true});
  }
  await page.setViewportSize({width:1440,height:1000});
  await openStage('weapons');
  await page.getByRole('button',{name:'Remove item 1 from Weapon groups',exact:true}).click();
  await fill('ship-name','CI printable ship');
  const beforePrint = (await exportDesign()).design;
  await page.locator('#print-design').click();
  const prints = await page.evaluate(() => window.__shipPrints);
  equal('Print sheet invokes the print action once', prints.length, 1);
  check('the final sheet has a structured read-only layout', prints[0].sheet.includes('CI printable ship') && prints[0].inputs === 0);
  check('beforeprint sees life-support carried and overflow figures', /1,050/.test(prints[0].sheet) && /250/.test(prints[0].sheet) && /350/.test(prints[0].sheet));
  check('beforeprint includes each selected quirk and its effect', /Well maintained/.test(prints[0].sheet) && /Hull damage/.test(prints[0].sheet) && /Damaged thrusters/.test(prints[0].sheet) && /Pilot/.test(prints[0].sheet));
  await page.emulateMedia({media:'print'});
  check('interactive construction controls are excluded from print', await page.locator('.shell').isHidden());
  check('the structured ship sheet is visible in print', await page.locator('#print-sheet').isVisible());
  check('the long text audit is not duplicated in the printed ship sheet', await page.locator('#print-statblock').isHidden());
  await page.pdf({path:path.join(out,'synthetic-ship-sheet.pdf'),format:'A4',printBackground:true});
  await page.emulateMedia({media:'screen'});
  equal('printing leaves the design unchanged', (await exportDesign()).design, beforePrint);
  equal('printing leaves all named saves unchanged', await page.evaluate(key => localStorage.getItem(key), storeKey), savedBeforeBadImport);
  equal('no tool resources failed to load', failedResources, []);
  equal('no browser runtime errors', errors, []);
  await fs.writeFile(path.join(out,'browser-summary.json'),JSON.stringify({status:'passed',count:checks.length,checks,errors,failedResources,viewports:[1440,768,390,320]},null,2));
  console.log('PASS ' + checks.length + ' Ship Builder browser checks');
} catch (error) {
  await page.screenshot({path:path.join(out,'ship-builder-failure.png'),fullPage:true}).catch(() => {});
  await fs.writeFile(path.join(out,'browser-summary.json'),JSON.stringify({status:'failed',count:checks.length,message:error.message,stack:error.stack,checks,errors,failedResources,dialogs},null,2));
  throw error;
} finally {
  await browser.close();
}
