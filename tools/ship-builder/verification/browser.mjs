import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {legacyCreateDesign} from '../engine/legacy-schema.mjs';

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
let pdfPages = null;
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
page.setDefaultTimeout(30000);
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
const field = (stage, name) => page.locator('#section-' + stage + ' [data-field="' + name + '"]');
const fieldBox = (stage, name) => page.locator('#section-' + stage + ' .field').filter({has:page.locator('[data-field="' + name + '"]')});
const change = async (stage, field, value) => {
  await openStage(stage);
  const control = page.locator('#section-' + stage + ' [data-field="' + field + '"]');
  const type = await control.evaluate(element => element.tagName === 'SELECT' ? 'select' : element.type);
  if (type === 'select') await control.selectOption(String(value));
  else if (type === 'checkbox') await control.setChecked(value);
  else { await control.fill(String(value)); await control.press('Tab'); }
  await ready();
};
const override = async (stage, name) => {
  await openStage(stage);
  await fieldBox(stage,name).getByRole('button',{name:'Override',exact:true}).click();
  await ready();
};
const addFamily = async (stage, family, label) => {
  await openStage(stage);
  const box=page.locator('[data-family-id="' + family + '"]');
  const search=box.locator('input[type="search"]');
  if(await search.count()) await search.fill('');
  await box.locator('.family-picker select').selectOption({label});
  await box.locator('.family-picker button').click();
  await ready();
};
const removeBlock = async (stage, block) => {
  await openStage(stage);
  await page.locator('[data-block-id="' + block + '"] > .installation-body > .installation-actions button').click();
  await page.locator('[data-block-id="' + block + '"]').waitFor({state:'detached'});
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
  equal('new designs use a 28-day budget',await field('life-support','accountingDays').inputValue(),'28');
  equal('new designs use a 28-day base rate period',await field('life-support','ratePeriodDays').inputValue(),'28');
  equal('default operating projection identifies the 28-day month',await page.locator('[data-projection-group="operating"] > summary').textContent(),'Budget · 28 days');
  equal('fresh CI context has no saved ships', await page.locator('#saved-design option').count(), 1);
  check('the page identifies alpha coverage', (await page.locator('.alpha').textContent()).includes('Alpha'));
  check('the scope disclosure includes source qualifications', (await page.locator('#coverage-content').textContent()).includes('independent book audit'));
  const credit='Based on Technetium’s MGT2 High Guard Worksheet v1.30.05.';
  equal('Technetium receives visible source credit',await page.locator('main.shell > footer .source-credit').textContent(),credit);
  check('all source stages are available',await page.locator('#stage-nav button[data-section]').count()>=22);
  for(const stage of ['screens','ammunition','protection','subcraft','options','crew','cargo']) check(stage + ' stage is offered',await page.locator('#stage-nav button[data-section="'+stage+'"]').count()===1);
  const sourceToggle = page.getByRole('checkbox',{name:'Show source references',exact:true});
  const fieldSource = page.locator('#section-hull .field .source').first();
  check('repeated source references are hidden by default', !(await sourceToggle.isChecked()) && await fieldSource.isHidden());
  check('the author credit is not hidden with source references',await page.locator('main.shell > footer .source-credit').isVisible());
  await sourceToggle.check();
  check('source-reference toggle reveals field citations', await fieldSource.isVisible());
  await sourceToggle.uncheck();
  check('source-reference toggle hides citations again', await fieldSource.isHidden());
  await page.locator('#coverage>summary').click();
  check('scope disclosure retains its source with the toggle off', await page.locator('#coverage-content .source').first().isVisible());
  await page.locator('#coverage>summary').click();
  equal('full internal life support uses 800 units and three crew', (await metrics('#life-support-metrics'))['Daily use'], '3 units/day');

  // An actual version 1 JSON import must migrate into editable source-backed
  // inputs, rather than abandoning existing browser saves when the GUI expands.
  const legacy=legacyCreateDesign({name:'CI legacy merchant'});
  await importBytes(JSON.stringify(legacy),legacy.name);
  let migrated=(await exportDesign()).design;
  equal('version 1 import migrates to schema 2',migrated.schemaVersion,2);
  equal('legacy import preserves its historical 30-day periods',[migrated.accountingDays,migrated.ratePeriodDays],[30,30]);
  equal('legacy hull maps to its source input',migrated.inputs['Main!G4'],200);
  equal('legacy pilot accommodation uses the exact source label',migrated.inputs['Main!F348'],'Staterooms');
  equal('legacy import retains the reference cost',await cost(),'MCr 35.53');
  equal('unused legacy turret slots stay collapsed and absent',await page.locator('[data-family-id="weapons-turrets"] .installation-block').count(),0);
  await page.locator('#example-design').selectOption('small-craft-25');
  await page.locator('#load-example').click();await ready();
  equal('small-craft example is available below 100 tons',(await metrics())['Hull displacement'],'25 dT');
  equal('small craft retains its source cockpit',(await exportDesign()).design.inputs['Main!F53'],'Cockpit');
  await page.locator('#new-design').click();await ready();

  equal('source TL minimum is 5',await field('hull','Main!D4').getAttribute('min'),'5');
  equal('source TL maximum is 30',await field('hull','Main!D4').getAttribute('max'),'30');
  await change('hull','Main!D4',5);
  equal('TL5 is retained as an editable draft',(await exportDesign()).design.inputs['Main!D4'],5);
  await openStage('drives');
  equal('incompatible installed FTL remains visible at low TL',await field('drives','Main!G24').inputValue(),'Jump 1');
  check('low-TL incompatibility is explained',/outside|tech|TL/i.test(await page.locator('#issues').textContent()));
  await change('hull','Main!D4',30);
  equal('TL30 is supported without the old TL15 cutoff',(await exportDesign()).design.inputs['Main!D4'],30);
  await addFamily('hull','hull-defenses','Armour: Bonded Superdense');
  equal('advanced source armour can be installed',await field('hull','Main!F8').inputValue(),'Bonded Superdense');
  await change('hull','Main!D4',12);
  equal('lowering TL retains installed incompatible armour',await field('hull','Main!F8').inputValue(),'Bonded Superdense');
  check('retained incompatible armour has a disabled option with a reason',await field('hull','Main!F8').locator('option:checked').evaluate(o=>o.disabled&&/Unavailable/.test(o.textContent)));
  await removeBlock('hull','hull-defenses-r8');
  equal('removing the incompatible installation restores baseline',await cost(),'MCr 35.53');

  await change('hull','Main!G5','Streamlined');
  equal('configuration choice changes construction price', await cost(), 'MCr 37.53');
  equal('configuration reaches exported source inputs', (await exportDesign()).design.inputs['Main!G5'], 'Streamlined');
  await change('hull','Main!G5','Standard');
  await change('finalisation','Main!G427','Standardised');
  equal('standardised design adjustment appears in the UI', await cost(), 'MCr 31.977');
  await change('finalisation','Main!G427','Default');
  equal('restoring design type restores price', await cost(), 'MCr 35.53');

  await openStage('common-areas');
  check('automatic source formula displays a read-only result',await field('common-areas','Main!H396').evaluate(x=>x.readOnly&&x.value==='4'));
  await override('common-areas','Main!H396');
  await change('common-areas','Main!H396',8);
  equal('manual source override reaches JSON',(await exportDesign()).design.inputs['Main!H396'],8);
  await fieldBox('common-areas','Main!H396').getByRole('button',{name:'Use automatic default',exact:true}).click();await ready();
  check('reset removes the manual override instead of freezing its result',!Object.hasOwn((await exportDesign()).design.inputs,'Main!H396'));
  equal('reset restores the automatic common area result',await field('common-areas','Main!H396').inputValue(),'4');
  await change('accommodation','Main!H376',5);
  equal('automatic common areas react to later room edits',await field('common-areas','Main!H396').inputValue(),'5');
  await change('accommodation','Main!H376',4);
  equal('restoring rooms restores the baseline cost',await cost(),'MCr 35.53');

  await openStage('custom');
  await page.locator('#records-custom-customComponents-add').click();
  await page.locator('#records-custom-customComponents-0-label').waitFor();
  await fill('records-custom-customComponents-0-label','Synthetic instrument case');
  await fill('records-custom-customComponents-0-costCr',250000);
  await fill('records-custom-customComponents-0-quantity',2);
  equal('two custom cases consume two tons', (await metrics())['Construction dTons'], '71 dT');
  equal('record quantity multiplies its entered cost', await cost(), 'MCr 36.03');
  const withCases = (await exportDesign()).design;
  equal('record edits reach the JSON model', withCases.customComponents[0], {label:'Synthetic instrument case',quantity:2,tons:1,costCr:250000,power:0});
  await page.getByRole('button',{name:'Remove item 1 from Custom components',exact:true}).click();
  equal('removing a record restores cargo', (await metrics())['Cargo available'], '131 dT');
  equal('removing a record restores price', await cost(), 'MCr 35.53');
  await addFamily('weapons','weapons-turrets','Single Turret');
  await override('weapons','Main!F144');
  await change('weapons','Main!F144','Pulse Laser');
  equal('a weapon dropdown updates the source loadout', (await exportDesign()).design.inputs['Main!F144'], 'Pulse Laser');
  check('installed weapon accounting changes the cost', await cost() !== 'MCr 35.53');
  await removeBlock('weapons','weapons-turrets-r143');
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

  await change('life-support','lssLoadMode','manual');
  await change('life-support','lssUnits',1050);
  await change('life-support','lssUnitPriceCr',150);
  let supplies = await metrics('#life-support-metrics');
  equal('1050 LSS occupies 800 internal and 250 overflow units', supplies['Internal stowage'], '800 units');
  equal('overflow uses 2.5 cargo tons', supplies['Cargo overflow'], '250 units · 2.5 dT');
  equal('1050 LSS lasts 350 days for the three crew', supplies.Endurance, '350 days');
  equal('stock is separately valued at Cr157500', supplies['Stores value at Cr 150/LSS'], 'Cr 157,500');
  equal('overflow reduces cargo once', (await metrics())['Cargo available'], '128.5 dT');
  equal('supply stock is excluded from construction price', await cost(), 'MCr 35.53');
  const useLSS=page.getByRole('checkbox',{name:'Use LSS',exact:true});
  check('Use LSS is unchecked for the default Core budget',!(await useLSS.isChecked()));
  equal('Core mode budgets person charges once',(await metrics('[data-projection-group="operating"]'))['Support total'],'Cr 7,000');
  const unchangedStores={...supplies};
  await change('life-support','consumablesMode',true);
  check('Use LSS is checked in LSS mode',await useLSS.isChecked());
  equal('checking Use LSS retains the existing lss schema value',(await exportDesign()).design.consumablesMode,'lss');
  equal('28-day LSS mode budgets consumption at the configured unit price',(await metrics('[data-projection-group="operating"]'))['Consumed LSS'],'Cr 12,600');
  equal('28-day LSS mode includes cabin overhead once',(await metrics('[data-projection-group="operating"]'))['Support total'],'Cr 16,600');
  equal('changing budget mode preserves stores and endurance',await metrics('#life-support-metrics'),unchangedStores);
  check('LSS help identifies the active accounting mode',/LSS mode selected/.test(await fieldBox('life-support','consumablesMode').textContent()));
  await change('life-support','consumablesMode',false);
  equal('unchecking Use LSS restores the existing core schema value',(await exportDesign()).design.consumablesMode,'core');
  equal('unchecking Use LSS restores Core support charges',(await metrics('[data-projection-group="operating"]'))['Support total'],'Cr 7,000');
  equal('Core mode retains LSS stores and endurance',await metrics('#life-support-metrics'),unchangedStores);
  await change('life-support','consumablesMode',true);
  await addFamily('crew','crew-passengers','Middle');
  await change('crew','Main!B366',7);
  await addFamily('crew','crew-passengers','Low');
  await change('crew','Main!B368',20);
  supplies = await metrics('#life-support-metrics');
  equal('crew, awake passengers and frozen passengers consume 12 LSS/day', supplies['Daily use'], '12 units/day');
  equal('mixed complement endurance is 87.5 days', supplies.Endurance, '87.5 days');
  await removeBlock('crew','crew-passengers-r366');
  await removeBlock('crew','crew-passengers-r368');
  equal('removing passengers returns the actual complement to three',(await metrics('#life-support-metrics'))['Daily use'],'3 units/day');
  await change('life-support','accountingDays',14);
  await change('life-support','ratePeriodDays',28);
  equal('operating projection names the selected period',await page.locator('[data-projection-group="operating"] > summary').textContent(),'Budget · 14 days');
  equal('selected-period crew payroll is prorated',(await metrics('[data-projection-group="operating"]'))['Crew pay'],'Cr 7,500');
  await change('life-support','accountingDays',28);
  await change('life-support','ratePeriodDays',28);
  await fill('ship-name','CI reference ship');
  const portable = await exportDesign();
  check('download supplies an actual JSON filename', portable.filename.endsWith('.json'));
  equal('export retains the selected LSS accounting mode',portable.design.consumablesMode,'lss');
  equal('export retains the chosen 28-day periods',[portable.design.accountingDays,portable.design.ratePeriodDays],[28,28]);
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
  await openStage('life-support');
  check('named save and reload retain the checked Use LSS choice',await page.getByRole('checkbox',{name:'Use LSS',exact:true}).isChecked());
  equal('named reload retains the 28-day LSS support budget',(await metrics('[data-projection-group="operating"]'))['Support total'],'Cr 16,600');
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
  await openStage('life-support');
  check('JSON import retains the checked Use LSS choice',await page.getByRole('checkbox',{name:'Use LSS',exact:true}).isChecked());
  equal('import stages an unsaved draft', await page.locator('#draft-status').textContent(), 'Unsaved changes');
  equal('JSON import does not overwrite named saves', await page.evaluate(key => localStorage.getItem(key), storeKey), savedBeforeBadImport);
  dialogDecision = 'dismiss';
  const beforeCancel = dialogs.length;
  await page.locator('#new-design').click();
  dialogDecision = 'accept';
  check('replacing an unsaved draft asks for confirmation', dialogs.length === beforeCancel + 1 && /unsaved/i.test(dialogs.at(-1).message));
  equal('cancel keeps the imported design', (await exportDesign()).design, portable.design);

  // The two approved book adaptations are editable examples, not a separate
  // preset catalogue. Loading them must not write over the named CI saves.
  await page.locator('#example-design').selectOption('harrier-hg2022');
  await page.locator('#load-example').click();
  await page.waitForFunction(()=>document.querySelector('#ship-name')?.value==='Harrier (High Guard 2022 adaptation)');await ready();
  let exampleSummary=await metrics(),exampleSupplies=await metrics('#life-support-metrics');
  equal('Harrier loads its approved drive, Hull and cargo values',[exampleSummary.Thrust,exampleSummary.FTL,exampleSummary['Hull points'],exampleSummary['Cargo available']],['6 G','Jump 2','88','29.42 dT']);
  equal('Harrier shows its construction cost and explicit operating power',[await cost(),exampleSummary['Power generated'],exampleSummary['Power required']],['MCr 361.206','260','287']);
  equal('Harrier crew and stores use its actual complement',[exampleSummary.Crew,exampleSupplies['Internal stowage'],exampleSupplies['Daily use']],['11','800 units','11 units/day']);
  const harrier=(await exportDesign()).design;
  equal('Harrier opens with the approved advantage override',harrier.allowAdditionalAdvantages,true);
  equal('Harrier retains the three explicit four-point advantages',['O24','P24','Q24'].map(cell=>harrier.inputs['Main!'+cell]),['Early Jump','Size Reduction','Stealth Jump']);
  check('Harrier exposes review status',await page.locator('#design-status').evaluate(element=>element.classList.contains('review')));
  const harrierPrint=await page.locator('#print-sheet').textContent();
  check('Harrier print preserves all selected advantages and the referee warning',['Early Jump','Size Reduction','Stealth Jump','referee review'].every(text=>harrierPrint.includes(text)));
  await change('hull','allowAdditionalAdvantages',false);
  check('disabling the allowance makes the over-budget Harrier invalid',await page.locator('#design-status').evaluate(element=>element.classList.contains('invalid')));
  equal('turning off the allowance retains every explicit source input',(await exportDesign()).design.inputs,harrier.inputs);
  await change('hull','allowAdditionalAdvantages',true);
  check('reenabling the allowance restores Harrier review status',await page.locator('#design-status').evaluate(element=>element.classList.contains('review')));
  equal('turning the allowance back on restores the exact Harrier draft',(await exportDesign()).design,harrier);
  await page.locator('#example-design').selectOption('ruguelka-corsair-hg2022');
  await page.locator('#load-example').click();
  await page.waitForFunction(()=>document.querySelector('#ship-name')?.value==='Ruguelka Corsair (corrected HG2022 build)');await ready();
  exampleSummary=await metrics();exampleSupplies=await metrics('#life-support-metrics');
  equal('Ruguelka loads its approved 63-ton cargo configuration',[exampleSummary.Thrust,exampleSummary.FTL,exampleSummary['Hull points'],exampleSummary['Cargo available']],['5 G','Jump 2','160','63 dT']);
  equal('Ruguelka shows the corrected construction cost and power',[await cost(),exampleSummary['Power generated'],exampleSummary['Power required']],['MCr 195.24','390','313']);
  equal('Ruguelka crew and stores use its actual complement',[exampleSummary.Crew,exampleSupplies['Internal stowage'],exampleSupplies['Daily use']],['19','1,600 units','19 units/day']);
  equal('loading book examples preserves named browser saves',await page.evaluate(key=>localStorage.getItem(key),storeKey),savedBeforeBadImport);
  const biosphereFixture=structuredClone(portable.design);
  biosphereFixture.name='CI biosphere accounting';biosphereFixture.lssUnitPriceCr=1;biosphereFixture.additionalDuties=[];
  for(let row=347;row<=364;row++)biosphereFixture.inputs['Main!B'+row]=0;
  Object.assign(biosphereFixture.inputs,{'Main!B348':1,'Main!F348':'Staterooms','Main!B366':1,'Main!F366':'Staterooms','Main!D311':'Biosphere','Main!I311':2});
  await importBytes(JSON.stringify(biosphereFixture),biosphereFixture.name);
  const biosphereSupplies=await metrics('#life-support-metrics');
  equal('biosphere fixture has one crew member and one awake passenger',(await metrics()).Crew,'1');
  equal('biosphere display separates gross demand, offset and net daily draw',[biosphereSupplies['Gross demand'],biosphereSupplies['Biosphere offset'],biosphereSupplies['Daily use']],['2 units/day','2 units/day','0 units/day']);
  equal('occupied zero-draw biosphere does not claim an empty complement',biosphereSupplies.Endurance,'No draw on stores');
  equal('biosphere integration does not add carried inventory',[biosphereSupplies['Internal stowage'],biosphereSupplies['Cargo overflow']],['800 units','250 units · 2.5 dT']);
  const biospherePrint=await page.locator('#print-sheet').textContent();
  check('final ship sheet exposes biosphere net draw and occupied zero-draw endurance',['Gross demand','Biosphere offset','Net draw','No draw on stores'].every(text=>biospherePrint.includes(text)));
  await change('life-support','consumablesMode',false);
  const coreBiosphereSupplies=await metrics('#life-support-metrics');
  equal('Core accounting retains the same physical biosphere support',[coreBiosphereSupplies['Gross demand'],coreBiosphereSupplies['Biosphere offset'],coreBiosphereSupplies['Daily use'],coreBiosphereSupplies.Endurance],['2 units/day','2 units/day','0 units/day','No draw on stores']);
  await change('life-support','consumablesMode',true);
  await change('life-support','lssUnitPriceCr',0);
  const zeroPriceSupplies=await metrics('#life-support-metrics');
  equal('biosphere physical support is independent of LSS price',[zeroPriceSupplies['Gross demand'],zeroPriceSupplies['Biosphere offset'],zeroPriceSupplies['Daily use'],zeroPriceSupplies.Endurance],['2 units/day','2 units/day','0 units/day','No draw on stores']);
  check('physical biosphere support needs no positive-price conversion',await page.locator('#issues [data-code="BIOSPHERE_LSS_PRICE_REQUIRED"]').count()===0);
  await importBytes(portable.bytes,portable.design.name);
  equal('the synthetic layout and print fixture is restored exactly',(await exportDesign()).design,portable.design);

  // Exercise the same accessible controls at every supported layout, including
  // an editable record and the long quirk descriptions, not only the empty page.
  await addFamily('weapons','weapons-turrets','Single Turret');
  await override('weapons','Main!F144');
  while(await page.locator('#section-editors > details[open] > summary').count()) await page.locator('#section-editors > details[open] > summary').first().click();
  for (const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:1000});
    await openStage('hull');
    await page.getByLabel('Design name',{exact:true}).fill('CI viewport ' + width);
    await page.getByLabel('Design name',{exact:true}).press('Tab'); await ready();
    equal('accessible identity edit works at ' + width + 'px', await page.locator('#ship-name').inputValue(), 'CI viewport ' + width);
    await openStage('life-support');
    await page.locator('#field-life-support-lssUnits').focus();
    equal('life-support quantity is keyboard reachable at ' + width + 'px', await page.evaluate(() => document.activeElement.id), 'field-life-support-lssUnits');
    await page.locator('#field-life-support-lssUnits').fill('1050');
    await page.locator('#field-life-support-lssUnits').press('Tab'); await ready();
    equal('life-support values survive responsive editing at ' + width + 'px', (await metrics('#life-support-metrics'))['Cargo overflow'], '250 units · 2.5 dT');
    await openStage('weapons');
    const slot = field('weapons','Main!F144');
    check('source weapon dropdown has an accessible label at ' + width + 'px',await slot.evaluate(x=>!!x.labels?.length));
    await slot.selectOption(width === 320 ? 'Pulse Laser' : 'Beam Laser'); await ready();
    equal('accessible weapon dropdown works at ' + width + 'px', await slot.inputValue(), width === 320 ? 'Pulse Laser' : 'Beam Laser');
    await openStage('quirks');
    check('selected quirks remain readable at ' + width + 'px', await page.locator('[data-quirk-id="shared-damaged-thrusters"]').isVisible());
    await layout('worksheet ' + width + 'px');
    await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0,0); });
    await page.waitForFunction(() => window.scrollY === 0);
    await page.screenshot({path:path.join(out,'ship-builder-' + width + '.png'),fullPage:true});
  }
  await page.setViewportSize({width:1440,height:1000});
  await removeBlock('weapons','weapons-turrets-r143');
  await fill('ship-name','CI printable ship');
  const beforePrint = (await exportDesign()).design;
  await page.locator('#print-design').click();
  const prints = await page.evaluate(() => window.__shipPrints);
  equal('Print sheet invokes the print action once', prints.length, 1);
  check('the final sheet has a structured read-only layout', prints[0].sheet.includes('CI printable ship') && prints[0].inputs === 0);
  check('beforeprint sees life-support carried and overflow figures', /1,050/.test(prints[0].sheet) && /250/.test(prints[0].sheet) && /350/.test(prints[0].sheet));
  check('beforeprint includes each selected quirk and its effect', /Well maintained/.test(prints[0].sheet) && /Hull damage/.test(prints[0].sheet) && /Damaged thrusters/.test(prints[0].sheet) && /Pilot/.test(prints[0].sheet));
  check('printed ship sheet credits Technetium',prints[0].sheet.includes(credit));
  check('printed ship sheet includes effective systems and selected-period budget',/Computer\/5/.test(prints[0].sheet)&&/Budget · 28 days/.test(prints[0].sheet)&&/Support total/.test(prints[0].sheet));
  check('printed ship sheet retains Hull, cargo and financing totals',/72/.test(prints[0].sheet)&&/128\.5/.test(prints[0].sheet)&&/1,480\.42/.test(prints[0].sheet)&&/148,041\.67/.test(prints[0].sheet));
  check('printed ship sheet includes actual crew assignments',/Pilot/.test(prints[0].sheet)&&/Astrogator/.test(prints[0].sheet)&&/Engineer/.test(prints[0].sheet)&&/Staterooms/.test(prints[0].sheet));
  await page.emulateMedia({media:'print'});
  check('interactive construction controls are excluded from print', await page.locator('.shell').isHidden());
  check('the structured ship sheet is visible in print', await page.locator('#print-sheet').isVisible());
  check('the long text audit is not duplicated in the printed ship sheet', await page.locator('#print-statblock').isHidden());
  const pdf=await page.pdf({path:path.join(out,'synthetic-ship-sheet.pdf'),format:'A4',printBackground:true});
  // This Chromium-generated fixture has ordinary uncompressed Page dictionaries.
  // Check its actual PDF bytes, not an estimated DOM height or a print CSS rule.
  pdfPages=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
  equal('the simple synthetic ship record fits on one readable A4 page',pdfPages,1);
  await page.emulateMedia({media:'screen'});
  equal('printing leaves the design unchanged', (await exportDesign()).design, beforePrint);
  equal('printing leaves all named saves unchanged', await page.evaluate(key => localStorage.getItem(key), storeKey), savedBeforeBadImport);
  equal('no tool resources failed to load', failedResources, []);
  equal('no browser runtime errors', errors, []);
  await fs.writeFile(path.join(out,'browser-summary.json'),JSON.stringify({status:'passed',count:checks.length,checks,errors,failedResources,pdfPages,viewports:[1440,768,390,320]},null,2));
  console.log('PASS ' + checks.length + ' Ship Builder browser checks');
} catch (error) {
  await page.screenshot({path:path.join(out,'ship-builder-failure.png'),fullPage:true}).catch(() => {});
  await fs.writeFile(path.join(out,'browser-summary.json'),JSON.stringify({status:'failed',count:checks.length,message:error.message,stack:error.stack,checks,errors,failedResources,pdfPages,dialogs},null,2));
  throw error;
} finally {
  await browser.close();
}
