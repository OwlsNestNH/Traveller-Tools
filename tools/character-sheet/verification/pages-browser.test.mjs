import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(new URL('../../../',import.meta.url).pathname),prefix='/Traveller-Tools/';
const server=createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(prefix))throw Error();let file=path.resolve(root,url.pathname.slice(prefix.length));if(file!==root&&!file.startsWith(root+path.sep))throw Error();if(url.pathname.endsWith('/'))file=path.join(file,'index.html');const body=await readFile(file);res.setHeader('Content-Type',file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'text/javascript');res.end(body);}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
const html=await readFile(path.join(root,'tools/character-sheet/index.html'),'utf8'),ctx=vm.createContext({});vm.runInContext(html.match(/\/\* CHARACTER_MODEL_START \*\/([\s\S]*?)\/\* CHARACTER_MODEL_END \*\//)[1],ctx);
const m=ctx.createTravellerProfileStore();m.edit(p=>{p.name='Disposable Pages Fixture';p.current.END=5;p.inventory=[{id:'legacy',name:'Legacy 6.4 kg',mass:6.4,location:'Carried'},{id:'core',name:'Existing Core weapon',kind:'weapon',mass:1,location:'Carried',weaponAddons:'Scope fixture',ammoType:'Ammo fixture',source:{book:'Core Rulebook Update 2022',page:1}}];});const fixture=JSON.parse(m.exportCharacter());fixture.profileVersion=1;
const keys=['traveller-character-generator.v1','traveller-character-generator.crow-edition.v0.1'];
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({acceptDownloads:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
 await context.addInitScript(({keys,origin})=>{if(location.origin!==origin)return;for(const k of keys)if(localStorage.getItem(k)===null)localStorage.setItem(k,'sentinel-'+k);},{keys,origin});
 assert.equal((await page.goto(origin+prefix)).status(),200);const popup=context.waitForEvent('page');await page.getByRole('link',{name:'Launch Traveller Character Sheet',exact:true}).click();const sheet=await popup;sheet.on('pageerror',e=>errors.push(e.message));await sheet.waitForLoadState();
 assert.equal(new URL(sheet.url()).pathname,prefix+'tools/character-sheet/');assert.equal(await sheet.locator('#cs-character-name').innerText(),'New traveller');
 await sheet.locator('#cs-import-json').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});await sheet.getByRole('heading',{name:'Disposable Pages Fixture',exact:true}).waitFor();
 // Use a generated PNG fixture: no personal image or remote asset.
 const png=await sheet.evaluate(()=>{const c=document.createElement('canvas');c.width=8;c.height=8;const g=c.getContext('2d');g.fillStyle='#336699';g.fillRect(0,0,8,8);return c.toDataURL('image/png').split(',')[1];});
 await sheet.locator('#cs-portrait-file').setInputFiles({name:'disposable-portrait.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await sheet.locator('#cs-portrait-image').waitFor({state:'visible'});
 const portrait=await sheet.locator('#cs-portrait-image').getAttribute('src');assert.match(portrait,/^data:image\/jpeg;base64,/);
 assert.ok(await sheet.locator('#cs-portrait-image').evaluate(img=>img.complete&&img.naturalWidth>0));
 await sheet.getByRole('button',{name:'Save all',exact:true}).click();await sheet.reload();
 assert.equal(await sheet.locator('#cs-portrait-image').getAttribute('src'),portrait);
 assert.ok(await sheet.locator('#cs-portrait-image').evaluate(img=>img.complete&&img.naturalWidth>0));
 await sheet.locator('#cs-section-equipment > summary').click();assert.match(await sheet.locator('#cs-inventory-summary').innerText(),/7.4 kg/);
 await sheet.locator('#cs-add-equipment > summary').click();await sheet.getByLabel('Item name',{exact:true}).fill('A long custom equipment name for compact row validation');await sheet.getByLabel('Unit mass (kg)').fill('2');await sheet.getByLabel('Quantity',{exact:true}).fill('2');await sheet.getByRole('button',{name:'Add item',exact:true}).click();assert.match(await sheet.locator('#cs-inventory-summary').innerText(),/11.4 kg/);
 const legacy=sheet.locator('#cs-inventory-rows tr').filter({hasText:'Legacy 6.4 kg'});assert.equal(await legacy.locator('input[type=number]').first().inputValue(),'6.4');
 await sheet.getByRole('button',{name:'Save all',exact:true}).click();
 const downloadPromise=sheet.waitForEvent('download');await sheet.getByRole('button',{name:'Download JSON',exact:true}).click();const download=await downloadPromise,raw=await readFile(await download.path(),'utf8'),exported=JSON.parse(raw);assert.equal(exported.character.portrait,portrait);assert.equal(exported.character.current.END,5);assert.equal(exported.character.inventory[1].ammoType,'Ammo fixture');assert.equal(exported.character.inventory[2].quantity,2);
 await sheet.locator('#cs-import-json').setInputFiles({name:'roundtrip.json',mimeType:'application/json',buffer:Buffer.from(raw)});await sheet.locator('#cs-json-feedback').filter({hasText:'Imported Disposable Pages Fixture as a new profile'}).waitFor();assert.equal(await sheet.locator('#cs-character-select option').count(),4);assert.equal(await sheet.locator('#cs-portrait-image').getAttribute('src'),portrait);
 await sheet.locator('#cs-inventory-rows button[data-remove-equipment]').first().click();await sheet.getByRole('button',{name:'Save all',exact:true}).click();for(const k of keys)assert.equal(await sheet.evaluate(k=>localStorage.getItem(k),k),'sentinel-'+k);
 await sheet.getByRole('button',{name:'Untrained check →'}).click();await sheet.getByLabel('Physical dice total (2–12)').fill('7');await sheet.getByRole('button',{name:'Use physical roll'}).click();assert.match(await sheet.locator('#cs-roll-result').innerText(),/Physical roll 7/);await sheet.getByRole('button',{name:'Roll 2D',exact:true}).click();assert.match(await sheet.locator('#cs-roll-result').innerText(),/Dice [1-6] \+ [1-6]/);await sheet.getByRole('button',{name:'Close',exact:true}).click();
 // Native session replay executes through the module worker at the repo subpath.
 const {createSession,execute}=await import('../../character-generator/engine/session.mjs');let native=createSession('pages-native');for(const command of [{type:'setup',payload:{name:'Native Pages Vargr',species:'vargr',culture:'native'}},{type:'roll-statistics',payload:{}},{type:'accept-statistics',payload:{}}])native=execute(native,command).session;
 await sheet.locator('#cs-import-json').setInputFiles({name:'traveller-character.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(native))});await sheet.getByRole('heading',{name:'Native Pages Vargr',exact:true}).waitFor();assert.match(await sheet.locator('#cs-stats').innerText(),/CHA/);assert.doesNotMatch(await sheet.locator('#cs-stats').innerText(),/SOC/);
 await sheet.getByRole('button',{name:'Save all',exact:true}).click();await sheet.reload();assert.equal(await sheet.locator('#cs-character-name').innerText(),'Native Pages Vargr');
 await sheet.locator('#cs-character-select').selectOption({label:'Disposable Pages Fixture'}).catch(async()=>{const options=await sheet.locator('#cs-character-select option').all();await sheet.locator('#cs-character-select').selectOption(await options[1].getAttribute('value'));});
 for(const width of [1440,767,390]){await sheet.setViewportSize({width,height:1000});if(await sheet.locator('#cs-section-equipment').getAttribute('open')===null)await sheet.locator('#cs-section-equipment > summary').click();assert.ok(await sheet.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const heights=await sheet.locator('#cs-inventory-rows tr').evaluateAll(rows=>rows.map(r=>r.getBoundingClientRect().height));assert.ok(heights.every(h=>h<60),JSON.stringify({width,heights}));}
 assert.deepEqual(errors,[]);console.log('PASS signed-out homepage launch, repo subpath worker, legacy JSON roundtrip, digital/manual dice, storage isolation, desktop/tablet/phone rows, portrait upload/save/reload/JSON roundtrip');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
