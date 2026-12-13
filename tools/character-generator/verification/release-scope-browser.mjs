import {dismissTechnicalError} from './technical-error-browser-assertions.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createServer} from '../server.mjs';
import {createSession,execute,exportSession} from '../engine/session.mjs';
import {assignmentSetup,run,force,settleAssignment} from './assignment-fixtures.mjs';
const army=settleAssignment(force(run(assignmentSetup('recorded-total-29'),'skip-precareer'),'career',{id:'core.army',assignment:'infantry'},[6,6]));
const compactFixture=run(army,'gm-override',{field:'stat.STR',value:9,reason:'Synthetic Compact View browser check'});
assert.equal(compactFixture.state.stage,'survival');
const compactRaw=exportSession(compactFixture.session);
const require=createRequire(import.meta.url),{chromium}=require(process.argv[2]||'playwright');
const key='traveller-character-generator.v1',out=new URL('./artifacts/',import.meta.url);await mkdir(out,{recursive:true});
const raw=exportSession(execute(createSession('deferred-browser'),{type:'setup',payload:{species:'zhodani',name:'Preserved old Traveller'}}).session);
const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
let browser;const checks=[],errors=[];
try{
 browser=await chromium.launch({headless:true,...(process.env.CHARACTER_BROWSER_CHANNEL?{channel:process.env.CHARACTER_BROWSER_CHANNEL}:{})});
 for(const width of [1440,320])for(const transport of ['', '?api=local']){
  const context=await browser.newContext({viewport:{width,height:950}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(origin+'/'+transport);await page.getByRole('heading',{name:'Start your Traveller'}).waitFor();
   assert.deepEqual(await page.locator('[name=species] option').evaluateAll(options=>options.map(o=>o.value)),['human','aslan','vargr','aezorgh']);assert.equal(await page.locator('[name=zhodaniPsi]').count(),0);
   await page.locator('#setup-gm-controls').evaluate(el=>el.open=true);await page.locator('#setup-optional-settings>summary').click();await page.locator('#setup-gm-controls').evaluate(el=>el.open=true);await page.locator('#setup-gm-settings').evaluate(el=>el.open=true);await page.locator('[name=gm]').check();assert.equal(await page.locator('[name=extras][value=PSI]').isEnabled(),true);
   await page.locator('[name=species]').selectOption('vargr');await page.locator('[name=species]').selectOption('human');assert.equal(await page.locator('[name=zhodaniPsi]').count(),0);
   // Both transports reject tampered persisted current-revision Zhodani saves,
   // retain their original bytes through reload, and expose only read-only history.
   await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw});await page.reload();await page.locator('#recovery-inspect').waitFor();
   assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),raw);await dismissTechnicalError(page);await page.locator('#recovery-inspect').click();assert.equal(await page.locator('#legacy-actions>li').count(),1);
   const pending=page.waitForEvent('download');await page.locator('#recovery-save').click();const download=await pending,stream=await download.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);assert.deepEqual(Buffer.concat(chunks),Buffer.from(raw));
   await page.reload();await page.locator('#recovery-inspect').waitFor();assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),raw);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   const name='release-scope-'+width+(transport?'-http':'-static');await page.screenshot({path:fileURLToPath(new URL(name+'.png',out)),fullPage:true});checks.push({name,pass:true});
  }finally{await context.close();}
 }
 for(const width of [1440,320])for(const transport of ['', '?api=local']){
  const context=await browser.newContext({viewport:{width,height:950}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  const saved=()=>page.evaluate(k=>localStorage.getItem(k),key);
  try{
   await page.goto(origin+'/'+transport);
   await page.locator('#character-view-switch').waitFor();
   await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw:compactRaw});
   await page.reload();
   await page.getByRole('link',{name:'Open Compact View'}).click();
   await page.waitForURL(origin+'/compact.html'+transport);
   await page.getByRole('link',{name:'Open Full View'}).waitFor();
   assert.equal(await saved(),compactRaw,'opening the alternate page does not change the saved session');
   const history=page.locator('#compact-roll-history');
   assert.equal(await history.evaluate(el=>el.open),false);
   await history.locator('summary').click();
   // The browser queues the native details toggle after the click. Wait for the saved log to render.
   await page.waitForFunction(()=>document.querySelector('#compact-roll-text')?.textContent.includes('Action 1:'));
   assert.equal(await saved(),compactRaw,'opening inline history does not change the saved session');
   const prior=JSON.parse(compactRaw).events.length;
   await page.locator('[data-action=survival-check]').click();
   await page.waitForFunction(({key,prior})=>JSON.parse(localStorage.getItem(key)).events.length===prior+1,{key,prior});
   const accepted=await saved();
   assert.match(await history.innerText(),/Survival: \[6, 5\]/);
   const recordHeading=page.locator('#army-career-overview h2');
   assert.equal(await recordHeading.count(),1);
   assert.equal(await recordHeading.innerText(),'Your Traveller');
   assert.equal(await page.locator('#army-career-rail #sheet').count(),1);
   assert.notEqual(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgba(0, 0, 0, 0)','Keep a readable background when removing the shared hero image or gradient');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
   const layout=await page.evaluate(()=>{
    const bounds=id=>document.getElementById(id).getBoundingClientRect();
    const decision=bounds('army-career-dialog'),record=bounds('army-career-rail'),log=bounds('compact-roll-history');
    return {stacked:decision.bottom<=record.top+1&&record.bottom<=log.top+1,
     aligned:[record,log].every(panel=>Math.abs(panel.left-decision.left)<=1&&Math.abs(panel.right-decision.right)<=1)};
   });
   assert.deepEqual(layout,{stacked:true,aligned:true},'Career decision, record, and history share a single column');
   const name='compact-view-'+width+(transport?'-http':'-static');
   await page.screenshot({path:fileURLToPath(new URL(name+'.png',out)),fullPage:true});
   await page.getByRole('link',{name:'Open Full View'}).click();
   await page.waitForURL(origin+'/index.html'+transport);
   await page.locator('#last-action-result').waitFor();
   assert.equal(await page.locator('#compact-roll-history').count(),0);
   assert.equal(await saved(),accepted,'returning to full view neither rerolls nor changes the saved session');
   checks.push({name,pass:true});
  }finally{await context.close();}
 }
 assert.deepEqual(errors,[]);await writeFile(new URL('release-scope-browser-results.json',out),JSON.stringify({checks,errors},null,2));console.log(JSON.stringify({checks,errors}));
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
