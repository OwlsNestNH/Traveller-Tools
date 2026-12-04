import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{chromium}=require(path.resolve(process.argv[2]));
const root=path.resolve(new URL('../../..',import.meta.url).pathname),artifacts=path.resolve('verification-artifacts');
await mkdir(artifacts,{recursive:true});
const server=createServer(async(req,res)=>{try{let file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep))throw Error('Path');if((await stat(file)).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css'})[path.extname(file)]||'application/octet-stream');res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`,browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined}),checks=[];
try{
 for(const width of [1440,390,320])for(const build of ['source/dist/index.html','Traveller-Vehicle-Builder.html']){
  const context=await browser.newContext({viewport:{width,height:1000},acceptDownloads:true}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/tools/vehicle-builder/'+build);
  // Exact ten rows in the reported TL9 / 12-Space rover screenshot.
  await page.getByRole('button',{name:'Features',exact:false}).click();
  const reportedFeatures={Agile:['Agility +1','100% of baseline'],Fast:['Speed +1 band','Range is halved'],Monowheel:['Agility +2','Port and starboard armour must remain zero'],'Off-Roader':['Rough terrain','15% of baseline'],'Open-Topped':['Dorsal armour must remain zero','half cover'],Responsive:['Halves the time','Range 25% shorter'],Slow:['Speed -1 band','Range 50% greater'],'Smart Wheels':['Range 10% greater','terrain penalty by 1'],Streamlined:['Agility +1','Speed +1 band'],Unresponsive:['Doubles the time','Saves 25%']};
  assert.equal(await page.locator('[data-feature-choice]').count(),10);
  for(const [name,fragments] of Object.entries(reportedFeatures)){
   const button=page.getByRole('button',{name:'Explain '+name,exact:true});await button.focus();await page.keyboard.press('Enter');
   await page.getByRole('dialog',{name,exact:true}).waitFor();const text=await page.locator('#info-content').innerText();for(const fragment of fragments)assert.ok(text.includes(fragment),name+' missing '+fragment+'; actual content: '+text);assert.match(text,/Limits:.*Minimum TL/s);assert.match(text,/Current choice:/);assert.match(text,/Vehicle Handbook/);
   if(['Agile','Fast','Monowheel'].includes(name))await page.screenshot({path:path.join(artifacts,'vehicle-feature-'+name.toLowerCase()+'-'+(build.startsWith('source')?'source':'standalone')+'-'+width+'.png')});
   await page.keyboard.press('Escape');await page.locator('#info-dialog').waitFor({state:'hidden'});assert.equal(await button.evaluate(el=>document.activeElement===el),true,'Feature help focus '+name);
  }
  await page.locator('[data-feature-choice="Agile"]').selectOption('yes');await page.getByRole('button',{name:'Explain Agile',exact:true}).click();assert.match(await page.locator('#info-content').innerText(),/Current choice: Fitted/);await page.keyboard.press('Escape');await page.locator('[data-feature-choice="Agile"]').selectOption('no');
  await page.getByRole('button',{name:'Chassis',exact:false}).click();
  const type=page.locator('[data-key="type"]');
  await type.selectOption('Walker');await page.getByRole('button',{name:'Explain Vehicle type · Walker',exact:true}).click();assert.match(await page.locator('#info-content').innerText(),/moved by legs/);await page.keyboard.press('Escape');
  await type.selectOption('Ground Vehicle');
  await page.getByRole('button',{name:'Power & mobility',exact:false}).click();await page.getByRole('button',{name:'Explain Primary power · Powered',exact:true}).click();assert.match(await page.locator('#info-content').innerText(),/not a fixed TL3 engine/);assert.match(await page.locator('#info-content').innerText(),/Fission and fusion are separate choices/);await page.screenshot({path:path.join(artifacts,'vehicle-powered-help-'+(build.startsWith('source')?'source':'standalone')+'-'+width+'.png')});await page.keyboard.press('Escape');await page.locator('[data-key="power"]').selectOption('Fission (basic)');
  await page.getByRole('button',{name:'Explain Primary power · Fission (basic)',exact:true}).click();assert.match(await page.locator('#info-content').innerText(),/Hostile Environment Protection/);await page.keyboard.press('Escape');
  await page.locator('[data-key="power"]').selectOption('Powered');
  await page.getByRole('button',{name:'Armour & hull',exact:false}).click();await page.locator('[data-key="hull"]').selectOption('Reinforced');
  await page.getByRole('button',{name:'Explain Hull construction · Reinforced',exact:true}).click();assert.match(await page.locator('#info-content').innerText(),/10% Hull/);await page.keyboard.press('Escape');await page.locator('[data-key="hull"]').selectOption('Standard');
  await page.getByRole('button',{name:'Chassis',exact:false}).click();
  const input=page.getByLabel('Nominal Spaces',{exact:true});
  for(const value of ['12','13','14']){await input.fill(value);await input.press('Tab');assert.equal(await input.inputValue(),value);}
  const help=page.getByRole('button',{name:'Explain Nominal Spaces',exact:true});
  await help.focus();await page.keyboard.press('Enter');await page.getByRole('dialog',{name:'Nominal Spaces',exact:true}).waitFor();await page.keyboard.press('Escape');await assert.doesNotReject(()=>help.evaluate(el=>{if(document.activeElement!==el)throw Error('Focus not restored');}));
  await help.click();await page.getByRole('button',{name:'Close explanation'}).click();assert.equal(await page.locator('#info-dialog').isVisible(),false);
  await help.click();await page.mouse.click(2,2);assert.equal(await page.locator('#info-dialog').isVisible(),false);
  await page.getByRole('button',{name:'Features',exact:false}).click();
  const feature=page.locator('[data-feature-choice]').first();await feature.selectOption('yes');await feature.selectOption('no');
  await page.getByRole('button',{name:'Core systems',exact:false}).click();
  await page.getByRole('searchbox',{name:'Search equipment'}).fill('transceiver');
  const system=page.locator('[data-system]').first();await system.selectOption({label:'Transceiver, 500 km · TL6+'});
  const radioInfo=page.getByRole('button',{name:'Explain Transceiver, 500 km',exact:true});await radioInfo.focus();await page.keyboard.press('Enter');assert.match(await page.locator('#info-content').innerText(),/two-way radio.*500 km/s);await page.keyboard.press('Escape');assert.equal(await radioInfo.evaluate(el=>document.activeElement===el),true);
  await system.selectOption({label:'Transceiver, 5 km · TL5+'});await page.getByRole('button',{name:'Explain Transceiver, 5 km',exact:true}).click();assert.match(await page.locator('#info-content').innerText(),/5 km/);assert.doesNotMatch(await page.locator('#info-content').innerText(),/500 km/);await page.keyboard.press('Escape');
  const quantity=page.locator('[data-system-qty]').first();await quantity.fill('2');await quantity.press('Tab');
  await page.locator('[data-install-system]').first().click();
  assert.match(await page.locator('#editor').innerText(),/Installed:/);
  await page.getByRole('button',{name:'Crew & cargo',exact:false}).click();
  const cargo=page.getByLabel('Cargo Spaces',{exact:true});await cargo.fill('100000');await cargo.press('Tab');assert.match(await page.locator('.section-warnings').innerText(),/SPACE_BUDGET/);
  await cargo.fill('1');await cargo.press('Tab');
  await page.getByRole('button',{name:'Save in this browser',exact:true}).click();
  await cargo.fill('2');await cargo.press('Tab');await page.getByRole('button',{name:'Restore browser save',exact:true}).click();assert.equal(await cargo.inputValue(),'1');
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Save JSON',exact:true}).click();const saved=await download;const savedPath=await saved.path();
  const chooser=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Open design',exact:true}).click();await(await chooser).setFiles(savedPath);await page.getByText('Design opened',{exact:true}).waitFor();assert.equal(await cargo.inputValue(),'1');
  await page.getByRole('button',{name:'External options',exact:false}).click();
  const exterior=page.locator('.system-category').filter({has:page.locator('summary').filter({hasText:'Exterior'})});
  await exterior.locator('summary').click();const exteriorQuantity=exterior.locator('[data-system-qty]').first();
  await exteriorQuantity.focus();await exteriorQuantity.press('ArrowUp');assert.equal(await exteriorQuantity.evaluate(el=>document.activeElement===el),true,'Focus lost after large-category edit');
  const sections=await page.locator('#nav button').allTextContents();
  for(const name of sections){await page.locator('#nav button').filter({hasText:name}).click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Horizontal overflow '+name+' at '+width);}
  await page.getByRole('button',{name:'Core systems',exact:false}).click();
  await page.locator('.system-category').first().scrollIntoViewIfNeeded();
  await page.screenshot({path:path.join(artifacts,`vehicle-${build.startsWith('source')?'source':'standalone'}-${width}.png`)});
  await page.locator('.system-card .info-button').first().click();await page.screenshot({path:path.join(artifacts,`vehicle-help-${build.startsWith('source')?'source':'standalone'}-${width}.png`)});await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Chassis',exact:false}).click();await page.screenshot({path:path.join(artifacts,`vehicle-chassis-${build.startsWith('source')?'source':'standalone'}-${width}.png`)});
  if(width===1440){
   await page.getByRole('button',{name:'Record & checks',exact:false}).click();await page.emulateMedia({media:'print'});
   assert.equal(await page.locator('.vehicle-sheet').isVisible(),true);assert.equal(await page.locator('#summary').isVisible(),false);assert.equal(await page.locator('#nav').isVisible(),false);
   assert.match(await page.locator('.vehicle-sheet').innerText(),/Frontier utility rover/);assert.match(await page.locator('.vehicle-sheet').innerText(),/Transceiver, 5 km/);
   const printName=build.startsWith('source')?'source':'standalone';await page.screenshot({path:path.join(artifacts,'vehicle-print-'+printName+'.png'),fullPage:true});
   const pdf=await page.pdf({path:path.join(artifacts,'vehicle-print-'+printName+'.pdf'),format:'A4',printBackground:true});assert.ok(pdf.length>10000);assert.equal(pdf.subarray(0,4).toString(),'%PDF');await page.emulateMedia({media:'screen'});
  }
  const audit=await context.newPage();audit.on('pageerror',e=>errors.push(e.message));await audit.goto(origin+'/tools/vehicle-builder/'+build);
  await audit.getByRole('button',{name:'Crew & cargo',exact:false}).click();await audit.getByRole('button',{name:'Add passenger group',exact:true}).click();
  await audit.getByRole('button',{name:'Weapon mounts',exact:false}).first().click();await audit.getByRole('button',{name:'Add mount',exact:false}).click();
  await audit.getByRole('button',{name:'Core systems',exact:false}).click();await audit.locator('[data-install-system]').first().click();
  const sectionAudit=[];
  for(const section of await audit.locator('#nav button').allTextContents()){
   await audit.locator('#nav button').filter({hasText:section}).click();
   const result=await audit.locator('#editor input,#editor select,#editor textarea').evaluateAll(controls=>({count:controls.length,missing:controls.filter(el=>{
    const label=el.closest('label'),next=label?.nextElementSibling||el.nextElementSibling;
    const help=next?.matches('.info-button')?next:el.closest('.worksheet-field,.choice-toggle,.quantity-row,.transfer-row,.feature,td')?.querySelector('.info-button');
    return !help?.dataset.info||help.dataset.info.replace(/<[^>]*>/g,'').trim().length<30;
   }).map(el=>el.getAttribute('aria-label')||el.dataset.key||el.outerHTML.slice(0,120))}));
   assert.deepEqual(result.missing,[],'Missing useful adjacent help in '+section+' '+width);sectionAudit.push({section,controls:result.count});
  }
  await audit.getByRole('button',{name:'Weapon mounts',exact:false}).first().click();await audit.locator('[data-prop="weapon"]').selectOption('No weapon installed');await audit.locator('[data-prop="mount"]').selectOption('Turret');
  for(const prop of ['ratedSpaces','reservedCrew']){assert.ok(await audit.locator('[data-prop="'+prop+'"]').count()>0);}
  await audit.close();
  assert.deepEqual(errors,[]);checks.push({width,build,result:'passed',sectionAudit});await context.close();
 }
 for (const width of [1440, 390, 320]) {
  const context = await browser.newContext({viewport:{width,height:1000},acceptDownloads:true});
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(origin+'/index.html');
  const worksheetUrl = await page.getByRole('link',{name:'Alternate Worksheet',exact:true}).getAttribute('href');
  assert.equal(worksheetUrl,'tools/vehicle-builder/worksheet.html');
  await page.goto(origin+'/'+worksheetUrl);
  const grid=page.getByRole('region',{name:'Vehicle construction worksheet'});
  await grid.waitFor();
  await page.getByRole('heading',{name:'Live vehicle stats'}).waitFor();
  const newBuild=page.getByRole('button',{name:'New Build',exact:true});
  const designName=page.getByRole('textbox',{name:'Vehicle name',exact:true});
  assert.equal(await newBuild.isVisible(),true);
  assert.equal(await page.getByRole('button',{name:'Open design',exact:true}).count(),1);
  const firstBuild=page.getByLabel('Nominal Spaces',{exact:true});
  const previousName=await designName.inputValue();
  await designName.fill('Protected draft');
  await page.getByRole('button',{name:'Save in this browser',exact:true}).click();
  const savedBytes=await page.evaluate(()=>localStorage.getItem('traveller-forge-design'));
  assert.ok(savedBytes.includes('Protected draft'));
  // Browser save makes this draft clean: no confirmation is needed.
  await newBuild.click();
  assert.equal(await designName.inputValue(),'Untitled vehicle');
  assert.equal(await grid.getByLabel('Cargo Spaces',{exact:true}).inputValue(),'0');
  assert.equal(await grid.locator('[data-remove-feature]').count(),0);
  await firstBuild.fill('21'); await firstBuild.press('Tab');
  let message='';
  page.once('dialog',async dialog=>{message=dialog.message();await dialog.dismiss();});
  await newBuild.click();
  assert.match(message,/discard unsaved edits/i);
  assert.equal(await firstBuild.inputValue(),'21','Cancel retains current unsaved edits');
  await page.getByRole('button',{name:'Chassis',exact:true}).click();
  page.once('dialog',async dialog=>{await dialog.accept();});
  await newBuild.click();
  assert.equal(await page.locator('#nav').getAttribute('data-active'),'worksheet');
  assert.notEqual(await firstBuild.inputValue(),'21');
  assert.equal(await page.evaluate(()=>localStorage.getItem('traveller-forge-design')),savedBytes);
  await page.getByRole('button',{name:'Restore browser save',exact:true}).click();
  assert.equal(await designName.inputValue(),'Protected draft');
  if(width===1440){
   // A successful import establishes a baseline, even though it is not the browser save.
   const opened={...JSON.parse(savedBytes),name:'Opened JSON'};
   await page.locator('#file-input').setInputFiles({name:'vehicle.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(opened))});
   await page.getByText('Design opened',{exact:true}).waitFor();
   assert.equal(await designName.inputValue(),'Opened JSON');
   await newBuild.click();
   assert.equal(await designName.inputValue(),'Untitled vehicle');
   // Export has its own immutable file; reset must not overwrite the browser save.
   await designName.fill('Exported variant');
   const [exported]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Save JSON',exact:true}).click()]);
   await newBuild.click();
   assert.equal(await designName.inputValue(),'Untitled vehicle');
   assert.equal(JSON.parse(await readFile(await exported.path(),'utf8')).name,'Exported variant');
   assert.equal(await page.evaluate(()=>localStorage.getItem('traveller-forge-design')),savedBytes);
  }
  await page.getByRole('button',{name:'Restore browser save',exact:true}).click();
  await designName.fill(previousName);
  const scope=page.locator('#worksheet-scope');
  const scopeInfo=scope.getByRole('button',{name:'Explain what’s outside scope',exact:true});
  assert.match(await scope.innerText(),/New conventional builds only/);
  await scopeInfo.focus();await page.keyboard.press('Enter');
  const scopeDialog=page.getByRole('dialog',{name:'Outside scope: new conventional builds only',exact:true});
  await scopeDialog.waitFor();
  for(const phrase of [/Refits and repairs.*127–130/,/Biological vehicles.*131–136/,/orbital trajectories and rocket staging/,/flag[s]?.*Construction checks/i]){
   assert.match(await scopeDialog.innerText(),phrase);
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  if(width===1440)await page.keyboard.press('Escape');
  else await scopeDialog.getByRole('button',{name:'Close explanation',exact:true}).click();
  await scopeDialog.waitFor({state:'hidden'});
  assert.equal(await scopeInfo.evaluate(el=>document.activeElement===el),true);
  // Measure the actual column rather than matching a CSS declaration.
  for (const probeWidth of (width===1440?[1440,1100,1050]:[width])) {
   await page.setViewportSize({width:probeWidth,height:1000});
   const tableBox=await grid.boundingBox(),statsBox=await page.locator('.ws-stats').boundingBox();
   assert.ok(tableBox&&statsBox,'Both worksheet panels are visible');
   if(probeWidth>1050){
    assert.ok(statsBox.x>=tableBox.x+tableBox.width,'Desktop stats stay right of the worksheet');
    assert.ok(statsBox.width>=(probeWidth===1440?340:275),'Desktop stats get the additional width');
   }else{
    assert.ok(statsBox.y>=tableBox.y+tableBox.height,'Narrow screens stack the stats below the worksheet');
    assert.ok(Math.abs(statsBox.width-tableBox.width)<=2,'Stacked stats fill the worksheet width');
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'No full-page overflow at '+probeWidth);
  }
  await page.setViewportSize({width,height:1000});
  assert.match(await page.locator('#ws-section-help').innerText(),/Go to section.*far right/);
  assert.equal(await grid.getByRole('columnheader',{name:'Go to section',exact:true}).count(),1);
  const coreRow=grid.getByRole('row',{name:/^Core options/i});
  const picker=coreRow.getByRole('combobox',{name:'Choose Core options to add',exact:true});
  const add=coreRow.getByRole('button',{name:'Add selected Core options',exact:true});
  assert.equal(await add.isEnabled(),false);
  await picker.selectOption('Transceiver, 50 km');await add.click();
  const quantity=coreRow.getByRole('spinbutton',{name:'Quantity of Transceiver, 50 km',exact:true});
  await quantity.fill('2');await quantity.press('Tab');assert.equal(await quantity.inputValue(),'2');
  await coreRow.getByRole('button',{name:'Open Core systems',exact:true}).click();
  assert.equal(await page.locator('#nav button[data-tab="equipment"]').getAttribute('aria-current'),'step');
  assert.match(await page.locator('#editor').innerText(),/Transceiver, 50 km/);
  await page.getByRole('button',{name:'Worksheet',exact:true}).click();
  await coreRow.getByRole('button',{name:'Remove Transceiver, 50 km',exact:true}).click();
  assert.match(await coreRow.innerText(),/None fitted/);
  for (const [caption,item] of [['External options','Winch'],['Interior & comfort','Life Support (short term)'],['Computers & automation','Computer/1']]) {
   const group=grid.getByRole('row',{name:new RegExp('^'+caption,'i')});
   await group.getByRole('combobox',{name:'Choose '+caption+' to add',exact:true}).selectOption(item);
   await group.getByRole('button',{name:'Add selected '+caption,exact:true}).click();
   assert.match(await group.locator('.ws-number').first().innerText(),/^Cr/);
   await group.getByRole('button',{name:'Remove '+item,exact:true}).click();
  }
  const features=grid.getByRole('row',{name:/^Fitted features/});
  await features.getByRole('combobox',{name:'Choose feature to add',exact:true}).selectOption('Agile');
  await features.getByRole('button',{name:'Add selected feature',exact:true}).click();
  await features.getByRole('button',{name:'Remove Agile',exact:true}).click();
  const drives=grid.getByRole('row',{name:/^Auxiliary drives/});
  await drives.getByRole('combobox',{name:'Auxiliary drive 1',exact:true}).selectOption('Aquatic Drive');
  assert.equal(await drives.getByRole('combobox',{name:'Auxiliary drive 1',exact:true}).inputValue(),'Aquatic Drive');
  await drives.getByRole('combobox',{name:'Auxiliary drive 1',exact:true}).selectOption('none');
  const link=grid.getByRole('row',{name:/^Vehicle type/i}).getByRole('button',{name:'Open Chassis',exact:true});
  await link.focus();await page.keyboard.press('Enter');
  assert.equal(await page.locator('#nav button[data-tab="chassis"]').getAttribute('aria-current'),'step');
  await page.getByRole('button',{name:'Worksheet',exact:true}).click();
  const expectedSections=['Worksheet','Chassis','Features','Power & mobility','Armour & hull','Crew & cargo','Weapon mounts','Core systems','External options','Internal options','Computers & automation','Record & checks'];
  assert.deepEqual((await page.locator('#nav button').allTextContents()).map(v=>v.replace(/^\d+/,'')),expectedSections);
  await page.getByRole('button',{name:'Rules coverage',exact:true}).click();
  const audit = page.getByRole('dialog',{name:'Source audit'});
  await audit.waitFor();
  assert.match(await audit.innerText(),/Automated rule coverage/);
  assert.match(await audit.innerText(),/127–130: modifications to existing vehicles/);
  assert.match(await audit.innerText(),/Biological construction/);
  await page.getByRole('button',{name:'Close source audit'}).click();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  const nominal = grid.getByLabel('Nominal Spaces',{exact:true});
  await nominal.fill('20');await nominal.press('Tab');
  const type=grid.locator('select[data-key="type"]');
  await type.selectOption('Walker');
  assert.match(await grid.getByRole('row',{name:/Vehicle type/}).innerText(),/Built-in chassis traits: ATV/);
  assert.doesNotMatch((await grid.getByRole('row',{name:/Fitted features/}).locator('.ws-feature-items').allTextContents()).join(' '),/ATV/);
  await type.selectOption('Grav Vehicle');
  assert.match(await grid.getByRole('row',{name:/Vehicle type/}).innerText(),/Built-in chassis traits: VTOL/);
  await type.selectOption('Ground Vehicle');
  assert.match(await grid.getByRole('row',{name:/Vehicle type/}).innerText(),/Built-in chassis traits: None/);
  await page.getByRole('button',{name:'Open Features',exact:false}).click();
  await page.locator('[data-feature-choice="Off-Roader"]').selectOption('no');
  await page.locator('[data-feature-choice="AFV"]').selectOption('yes');
  await page.getByRole('button',{name:'Worksheet',exact:true}).click();
  assert.match(await grid.getByRole('row',{name:/Granted traits/}).innerText(),/Off-Roader \(Ground AFV\)/);
  assert.doesNotMatch((await grid.getByRole('row',{name:/Fitted features/}).locator('.ws-feature-items').allTextContents()).join(' '),/Off-Roader/);
  await page.getByRole('button',{name:'Open Features',exact:false}).click();
  await page.locator('[data-feature-choice="AFV"]').selectOption('no');
  await page.getByRole('button',{name:'Worksheet',exact:true}).click();
  await type.selectOption('Aeroplane');
  assert.match(await grid.getByRole('row',{name:/Vehicle type/}).innerText(),/Built-in chassis traits: None/);
  assert.doesNotMatch(await grid.getByRole('row',{name:/Granted traits/}).innerText(),/VTOL/);
  await page.getByRole('button',{name:'Open Features',exact:false}).click();
  await page.locator('[data-feature-choice="Tilt Engines"]').selectOption('yes');
  await page.getByRole('button',{name:'Worksheet',exact:true}).click();
  assert.match((await grid.getByRole('row',{name:/Fitted features/}).locator('.ws-feature-items').allTextContents()).join(' '),/Tilt Engines/);
  assert.match(await grid.getByRole('row',{name:/Granted traits/}).innerText(),/VTOL \(Tilt Engines\)/);
  await page.getByRole('button',{name:'Open Features',exact:false}).click();
  await page.locator('[data-feature-choice="Tilt Engines"]').selectOption('no');
  await page.getByRole('button',{name:'Worksheet',exact:true}).click();
  assert.doesNotMatch(await grid.getByRole('row',{name:/Granted traits/}).innerText(),/VTOL/);
  await type.selectOption('Ground Vehicle');
  const cargo=grid.getByLabel('Cargo Spaces',{exact:true});
  await cargo.fill('4');await cargo.press('Tab');
  assert.match(await grid.getByRole('row',{name:/Cargo/}).innerText(),/1,000 kg/);
  await page.getByRole('button',{name:'Save in this browser',exact:true}).click();
  const total=await grid.getByRole('row',{name:/Total build/}).innerText();
  await page.getByRole('button',{name:'Open Features',exact:false}).click();
  await page.getByRole('button',{name:'Worksheet',exact:true}).click();
  assert.equal(await cargo.inputValue(),'4');
  assert.equal(await grid.getByRole('row',{name:/Total build/}).innerText(),total);
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Save JSON',exact:true}).click();
  const file=await download;
  assert.equal(JSON.parse(await readFile(await file.path(),'utf8')).cargo,4);
  await page.waitForFunction(()=>!document.querySelector('#toast').classList.contains('show'));
  await page.screenshot({path:path.join(artifacts,'vehicle-alternate-worksheet-'+width+'.png'),fullPage:true});
  await page.getByRole('link',{name:'Original builder',exact:true}).click();
  await page.getByRole('button',{name:'Restore browser save',exact:true}).click();
  await page.getByRole('button',{name:'Crew & cargo',exact:false}).click();
  assert.equal(await page.getByLabel('Cargo Spaces',{exact:true}).inputValue(),'4');
  assert.deepEqual(errors,[]);
  checks.push({width,build:'worksheet.html',result:'passed'});await context.close();
 }
 await writeFile(path.join(artifacts,'vehicle-browser-results.json'),JSON.stringify(checks,null,2));
 console.log('Both builds: desktop/mobile/320px, all sections, repeated edits, popup keyboard/close/backdrop/focus, totals, equipment, browser save, JSON download/upload and overflow passed.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
