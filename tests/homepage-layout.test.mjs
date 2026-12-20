import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || process.argv[2] || 'playwright');
const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)));
const browser = await chromium.launch({headless:true, ...(process.env.HOME_BROWSER_CHANNEL ? {channel:process.env.HOME_BROWSER_CHANNEL} : {})});
try {
 const page = await browser.newPage();
 // The homepage is static. Serve only its own files and stub remote badges, so tests never increment production counters.
 await page.context().route('**/*', async route => {
  const url = new URL(route.request().url());
  if (url.hostname === 'homepage.test') {
   const file = path.join(root, url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname);
   try { await route.fulfill({body:await readFile(file),contentType:file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'text/javascript'}); }
   catch { await route.fulfill({status:404,body:'Not found'}); }
  } else if (url.hostname === 'img.shields.io') {
   await route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="80" height="20"><rect width="80" height="20" fill="#2b4cff"/></svg>'});
  } else await route.abort();
 });
 const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 for (const width of [2560,2048,1920,1831,1440,1024,768,600,390,320]) {
  await page.setViewportSize({width,height:1000});
  await page.goto('http://homepage.test/');
  await page.locator('.tool-visits img').first().waitFor();
  const rows=await page.locator('.tool-card').evaluateAll(cards=>cards.map(card=>{
   const rect=n=>{const b=n.getBoundingClientRect(); return {x:b.x,y:b.y,right:b.right,bottom:b.bottom,height:b.height};};
   return {card:rect(card),visits:rect(card.querySelector('.tool-visits, .tool-access')),buttons:[...card.querySelectorAll('a')].map(a=>({...rect(a),text:a.textContent,clipped:a.scrollWidth>a.clientWidth||a.scrollHeight>a.clientHeight}))};
  }));
  assert.equal(rows.length,10);
  const primary=await page.locator('.primary-launch').evaluateAll(links=>links.map(a=>{
   const style=getComputedStyle(a), bounds=a.getBoundingClientRect();
   return {width:bounds.width,height:bounds.height,color:style.color,background:style.backgroundColor,text:a.textContent.trim()};
  }));
  assert.equal(primary.length,4);
  for(const a of primary) {
   assert.equal(a.text,'Launch Tool');
   assert.equal(a.color,primary[0].color);
   assert.equal(a.background,primary[0].background);
   assert.ok(a.height>=44 && Math.abs(a.height-primary[0].height)<1,width+': primary heights');
   assert.ok(Math.abs(a.width-primary[0].width)<1,width+': primary widths');
  }
  const actions=await page.locator('.tool-card > a').evaluateAll(links=>links.map(a=>{
   const style=getComputedStyle(a), bounds=a.getBoundingClientRect();
   return {width:bounds.width,height:bounds.height,fill:style.backgroundColor,color:style.color,corner:style.borderRadius,weight:style.fontWeight};
  }));
  assert.equal(actions.length,21);
  for(const action of actions) {
   assert.equal(action.fill,actions[0].fill,width+': tool card button fill');
   assert.equal(action.color,actions[0].color,width+': tool card button text');
   assert.equal(action.corner,actions[0].corner,width+': tool card button corners');
   assert.equal(action.weight,actions[0].weight,width+': tool card button weight');
   assert.equal(action.height,44,width+': tool card button height');
   assert.ok(Math.abs(action.width-actions[0].width)<1,width+': tool card button width');
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+': page overflow');
  for (const r of rows) {
   for (const b of r.buttons) { assert.ok(!b.clipped,width+': clipped '+b.text); assert.ok(b.x>=r.card.x&&b.right<=r.card.right&&b.bottom<=r.card.bottom,width+': button outside card'); }
   const peers=rows.filter(p=>Math.abs(p.card.y-r.card.y)<1);
   for(const p of peers) {
    assert.ok(Math.abs(p.visits.y-r.visits.y)<1,width+': visit baseline');
    for(let i=0;i<Math.min(p.buttons.length,r.buttons.length);i++) {
     assert.ok(Math.abs(p.buttons[i].y-r.buttons[i].y)<1,width+': action baseline');
     assert.ok(Math.abs(p.buttons[i].height-r.buttons[i].height)<1,width+': action height');
    }
   }
  }
  if(process.env.HOME_SCREENSHOT_DIR && [2048,390].includes(width)) {
   await mkdir(process.env.HOME_SCREENSHOT_DIR,{recursive:true});
   await page.screenshot({path:path.join(process.env.HOME_SCREENSHOT_DIR,'home-'+width+'.png'),fullPage:true});
  }
  console.log('PASS aligned homepage cards at '+width+'px');
 }
 const vehicle=page.locator('.tool-card').filter({has:page.getByRole('heading',{name:'Traveller Vehicle Builder',exact:true})});
 const vehicleLinks=await vehicle.locator('a').evaluateAll(links=>links.map(a=>[a.textContent.trim(),a.getAttribute('href')]));
 assert.deepEqual(vehicleLinks,[
  ['Launch Tool','tools/vehicle-builder/'],
  ['Alternate Worksheet','tools/vehicle-builder/worksheet.html'],
  ['Vehicle Changelog','changes/vehicle.html']
 ]);
 const robot=page.locator('.tool-card').filter({has:page.getByRole('heading',{name:'Robot Builder - Beta',exact:true})});
 assert.deepEqual(await robot.locator('a').evaluateAll(links=>links.map(a=>[a.textContent.trim(),a.getAttribute('href')])),[
  ['Launch Tool','tools/robot-builder/'],
  ['Alternate Worksheet','tools/robot-builder/worksheet.html'],
  ['Robot Builder Changelog','changes/robot.html']
 ]);
 const ship=page.locator('.tool-card').filter({has:page.getByRole('heading',{name:'Traveller Ship Builder',exact:true})});
 assert.deepEqual(await ship.locator('a').evaluateAll(links=>links.map(a=>[a.textContent.trim(),a.getAttribute('href')])),[
  ['Launch Tool','tools/ship-builder/'],
  ['Ship Builder Changelog','changes/ship-builder.html']
 ]);
 assert.match(await ship.innerText(),/5–2,000 dTons/);
 const sheet=page.locator('.tool-card').filter({has:page.getByRole('heading',{name:'Traveller Character Sheet',exact:true})});
 assert.match(await sheet.innerText(),/No sign-in required/);
 assert.equal(await sheet.getByRole('link',{name:'Launch Traveller Character Sheet',exact:true}).getAttribute('href'),'tools/character-sheet/');
 await sheet.getByRole('link',{name:'Character Sheet Changelog',exact:true}).click();
 assert.equal(await page.getByRole('heading',{name:'Character Sheet changelog',exact:true}).count(),1);
 assert.equal(await page.getByRole('link',{name:'Open Character Sheet',exact:true}).getAttribute('href'),'../tools/character-sheet/');
 assert.match(await page.locator('main').innerText(),/Download JSON[\s\S]*Import JSON[\s\S]*private preview/);
 await page.goBack();
 await vehicle.getByRole('link',{name:'Vehicle Changelog',exact:true}).click();
 assert.equal(await page.getByRole('link',{name:'Open Alternate Worksheet',exact:true}).getAttribute('href'),'../tools/vehicle-builder/worksheet.html');
 assert.match(await page.locator('main').innerText(),/December 4, 2026 · Alternate worksheet and construction rules/);
 assert.equal(await page.getByRole('heading',{name:'Outside scope: new conventional builds only',exact:true}).count(),1);
 assert.match(await page.locator('main').innerText(),/Refits and repairs.*127–130[\s\S]*Biological vehicles.*131–136[\s\S]*orbital trajectories and rocket staging/);
 await page.goBack();
 const char=page.locator('.tool-card').nth(3);
 assert.equal(await char.locator('a').first().getAttribute('href'),'tools/character-generator/');
 const djvUrl='https://blog.tremlas.com/games/traveller/mongoose-v2-character-creator/';
 assert.equal(await page.locator(`a[href="${djvUrl}"]`).count(),0,'DJV must not be advertised on the splash page');
 const lockerCard=page.locator('.tool-card').filter({has:page.getByRole('heading',{name:'Traveller Tool Locker',exact:true})});
 const [locker]=await Promise.all([page.waitForEvent('popup'),lockerCard.getByRole('link',{name:'Launch Tool',exact:true}).click()]);
 locker.on('pageerror',e=>errors.push(e.message));
 await locker.waitForLoadState('domcontentloaded');
 assert.match(locker.url(),/tools\/traveller_tools_buttons\/$/);
 const pc=locker.locator('section.card').filter({has:locker.getByRole('heading',{name:'PC Generation (and NPC with extra steps)',exact:true})});
 const djv=pc.locator(`a[href="${djvUrl}"]`);
 await djv.waitFor({state:'visible'});
 assert.equal(await djv.locator('.label').textContent(),'DJV Character Creator — Tremlas');
 assert.equal(await locker.locator(`a[href="${djvUrl}"]`).count(),1);
 assert.equal(await djv.getAttribute('href'),djvUrl);
 assert.equal(await djv.getAttribute('target'),'_blank');
 assert.equal(await djv.getAttribute('rel'),'noopener noreferrer');
 await locker.locator('#search').fill('DJV');
 assert.equal(await djv.isVisible(),true);
 await locker.close();
 const characterChangelog=char.getByRole('link',{name:'Character Changelog',exact:true});
 assert.equal(await characterChangelog.getAttribute('href'),'changes/character.html');
 for(let n=0;n<2;n++){
  await characterChangelog.click();
  assert.match(page.url(),/changes\/character.html$/);
  await page.goBack();
 }
 await char.locator('a').first().focus();
 assert.equal(await char.locator('a').first().evaluate(a=>getComputedStyle(a).outlineStyle),'solid');
 assert.deepEqual(errors,[]);
 console.log('PASS repeat changelog navigation, Back, focus and unchanged launch destination');

 const production = 'https://owlsnestnh.github.io/Traveller-Tools/';
 const pixelBase = 'https://hits.sh/owlsnestnh.github.io/Traveller-Tools/tools/';
 const counters = await browser.newContext();
 const hits = [];
 await counters.route('**/*', async route => {
  const href = route.request().url(), url = new URL(href);
  if (href.startsWith(pixelBase)) {
   hits.push(href);
   return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'});
  }
  if (url.hostname === 'img.shields.io') {
   return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="125" height="20"/>'});
  }
  if (!href.startsWith(production)) return route.abort();
  const file = path.join(root, url.pathname.slice('/Traveller-Tools/'.length) + (url.pathname.endsWith('/')?'index.html':''));
  const contentTypes = {'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json'};
  try { await route.fulfill({body:await readFile(file),contentType:contentTypes[path.extname(file)] || 'application/octet-stream'}); }
  catch { await route.fulfill({status:404,body:'Not found'}); }
 });
 const home = await counters.newPage();
 await home.goto(production);
 assert.equal(await home.locator('.tool-visits img').count(),11);
 assert.deepEqual(hits,[],'Reading the homepage badges must not increment them');
 for (const [label,link,key] of [
  ['Traveller Character Sheet','Launch Traveller Character Sheet','character-sheet'],
  ['Traveller Ship Builder','Launch Traveller Ship Builder','ship-builder'],
  ['Traveller Vehicle Builder','Alternate Worksheet','vehicle-builder/worksheet.html'],
  ['Traveller Vehicle Builder','Launch Vehicle Builder','vehicle-builder'],
 ]) {
  const card=home.locator('.tool-card').filter({has:home.getByRole('heading',{name:label,exact:true})});
  const first=hits.length;
  const hit=counters.waitForEvent('request',{predicate:r=>r.url().startsWith(pixelBase),timeout:10000});
  const [opened]=await Promise.all([home.waitForEvent('popup'),card.getByRole('link',{name:link,exact:true}).click()]);
  assert.equal((await hit).url(),pixelBase+key+'.svg');
  await opened.waitForLoadState('load');
  assert.deepEqual(hits.slice(first),[pixelBase+key+'.svg'],label+' / '+link+' sends one hit to its own counter');
  await opened.close();
 }
 await counters.close();
 console.log('PASS homepage is read-only and each launch records exactly one separate tool open');
} finally {await browser.close();}

