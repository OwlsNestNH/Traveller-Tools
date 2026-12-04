const assert = require('node:assert/strict');
require('./dist/data.js');
const F = require('./dist/engine.js');
const base = {type:'Ground Vehicle',tl:9,spaces:20,power:'Powered',features:[],crew:1,passengers:0,cargo:0};
const run = x => F.calculate({...base,...x});
const check = (r,code) => r.issues.some(x=>x.code===code);
const eq = (name,q=1) => ({name,quantity:q});
const rows = (name,qs) => qs.map(q=>eq(name,q));
const findMode = (r,kind) => r.modes.find(m=>m.kind===kind);
const fields = (...keys) => obj => keys.map(k=>obj[k]);
let n=0;
function test(label,fn) {fn(); console.log('PASS '+label); n++;}
test('p66 Winch cap and pending face assignments are independent of grouping',()=>{
 for(const q of [1,2,6,7]) for(const qs of [[q],Array(q).fill(1)]) {
  const r=run({equipment:rows('Winch',qs)});
  assert.equal(check(r,'WINCH_LIMIT'),q>6);
  assert.equal(check(r,'WINCH_FACES'),q>=2&&q<=6);
  assert.equal(r.ledger.filter(l=>l.name.startsWith('Winch')).length,qs.length);
  assert.equal(r.total-run({}).total,20*50*q);
 }
 assert.ok(run({power:'Muscle',equipment:[eq('Winch')]}).valid);
});
test('p80 Compensator limit is TL minus 7 across applications',()=>{
 const grav={type:'Grav Vehicle',tl:10};
 for(const [qs,tooMany] of [[[3],false],[[2,1],false],[[4],true],[[3,1],true]]) {
  assert.equal(check(run({...grav,equipment:rows('Inertial Compensator',qs)}),'COMP_LIMIT'),tooMany);
 }
 assert.ok(!check(run({...grav,tl:11,equipment:rows('Inertial Compensator',[3,1])}),'COMP_LIMIT'));
 assert.ok(check(run({tl:10,equipment:[eq('Inertial Compensator')]}),'GRAV_PREREQ'));
});
test('p64 Vacuum seal uses power and does not itself support occupants',()=>{
 const sealed=[eq('Vacuum Environment Protection')];
 for(const power of ['Muscle','Wind','Unpowered']) {
  const r=run({power,equipment:sealed});
  assert.equal(r.issues.find(i=>i.code==='OPTION_POWER')?.page,64);
 }
 const r=run({equipment:sealed});
 assert.ok(r.review && check(r,'VACUUM_OCCUPANTS'));
 assert.ok(!check(run({equipment:[...sealed,eq('Life Support (short term)')]}),'VACUUM_OCCUPANTS'));
 assert.ok(!check(run({crew:0,type:'Structure',equipment:sealed}),'VACUUM_OCCUPANTS'));
});
test('pp38,44 Locomotive triples nominal and added reactor Power',()=>{
 for(const enabled of [true,false]){
  const opts={tl:12,spaces:60,power:'Fusion (basic)',features:enabled?['Locomotive']:[]};
  const a=run(opts),b=run({...opts,extraPower:1});
  assert.equal(a.pp,15*2.5*(enabled?3:1));
  assert.equal(b.pp-a.pp,2.5*(enabled?3:1));
  assert.equal(b.used-a.used,1);
  assert.equal(b.total-a.total,a.primary.p.CostS);
 }
});
test('pp28,37 Use printed aeroplane range and Fast minimum TL',()=>{
 assert.equal(run({type:'Aeroplane',tl:8}).range,1200);
 assert.equal(run({type:'Aeroplane',tl:8,spaces:19}).range,1200);
 assert.deepEqual(F.featureReasons('Fast',{...base,tl:0,features:['Fast']}),[]);
});
test('p33 Report separate surface and submerged performance and both depth limits',()=>{
 const opts={type:'Submersible',tl:8};
 const full=run(opts), depth=run({...opts,depth:2}), small=run({...opts,spaces:19});
 const profile=fields('speed','range','safeDepth','crushDepth');
 assert.deepEqual(profile(findMode(full,'submerged')),[3,150,300,900]);
 assert.deepEqual(profile(findMode(full,'surface')),[4,3000,undefined,undefined]);
 assert.deepEqual(profile(findMode(depth,'submerged')),[3,150,600,1800]);
 assert.equal(findMode(small,'surface'),undefined);
 assert.equal(findMode(run({...opts,tl:12,spaces:80,power:'Fusion (basic)'}),'surface'),undefined);
});
test('pp44–48 Conventional, grid, wind and Fusion+ keep distinct power modes',()=>{
 const offGrid=run({power:'Grid Power',secondary:'Powered'});
 const spec=fields('speed','range','infinite');
 assert.deepEqual(spec(findMode(offGrid,'secondary')),[3,400,false]);
 assert.equal(offGrid.secondary.spaces,6);
 assert.equal(offGrid.secondary.cost,15000);
 assert.deepEqual(spec(findMode(run({secondary:'Grid Power'}),'secondary')),[4,0,true]);
 assert.deepEqual(spec(findMode(run({type:'Watercraft',secondary:'Wind'}),'secondary')),[3,0,true]);
 assert.equal(findMode(run({tl:10,secondary:'Fusion+ (basic)'}),'secondary').range,2000);
});
test('pp48–49 Solar daylight and battery are not unconditional unlimited range',()=>{
 for(const [name,kind] of [['power','primary'],['secondary','secondary']]){
  const r=run({tl:12,[name]:'Solar Panels (advanced)'}),m=findMode(r,kind);
  assert.deepEqual(fields('range','infinite','daylightUnlimitedInHabitableZone','batteryCruiseHours','habitableZoneEdgeSpeedPenalty','outerSystemMinimumSpeedPenalty')(m),[null,false,true,3,1,2]);
 }
});
test('p49 Independent Faster and Slower budgets preserve legacy signed saves',()=>{
 const v=fields('speed','used','capacity','baseCost');
 const both=run({faster:1,slower:1});
 assert.deepEqual(v(both),[4,5,22,28500]);
 assert.deepEqual(v(run({speedMod:2})),v(run({faster:2})));
 assert.deepEqual(v(run({speedMod:-2})),v(run({slower:2})));
 assert.ok(check(run({tl:4,faster:2,slower:1}),'SPEED_TL'));
 assert.ok(check(run({type:'Aeroplane',tl:9,features:['Jet Engines','Supersonic'],faster:1,slower:1}),'SLOWER_SONIC'));
});
test('p50 Exact fuel changes coexist with the legacy stepping convention',()=>{
 const opts={spaces:1000};
 const exact=run({...opts,fuelSpaces:1}),legacy=run({...opts,fuel:1});
 const amount=r=>r.ledger.find(l=>l.name==='Fuel capacity').spaces;
 assert.deepEqual([amount(exact),exact.range],[1,802]);
 assert.deepEqual([amount(legacy),legacy.range],[100,1000]);
 assert.ok(check(run({...opts,fuel:1,fuelSpaces:1}),'FUEL_CONFLICT'));
 assert.ok(check(run({...opts,fuelSpaces:-201}),'FUEL_SPACES'));
});
test('pp51–52 Auxiliary trait and operating limits apply only in the proper mode',()=>{
 const rover=run({tl:12,aux:['Grav Drive','Track Drive']});
 assert.deepEqual(rover.auxResults.map(x=>x.traits),[['VTOL'],['ATV']]);
 assert.ok(!rover.traits.includes('ATV')&&!rover.traits.includes('VTOL'));
 const lift=run({type:'Aeroplane',tl:10,aux:['Lifters','Ground Drive']});
 assert.ok(lift.valid);
 assert.deepEqual(fields('traits','exclusiveWithLandOrWaterLocomotion','maxDistancePlanetDiameters','primaryRangeCostKmPerHour','rocketThrustRoundsMultiplier')(lift.auxResults[0]),[['VTOL'],true,1,50,.75]);
 assert.ok(run({type:'Aeroplane',tl:8,aux:['Leg Drive']}).traits.includes('STOL'));
 assert.equal(run({tl:8,features:['AFV'],aux:['Leg Drive']}).auxResults[0].hopMetres,0);
});
test('p52 Auxiliary submarine depth, crush depth and AFV buoyancy limits',()=>{
 const opt={tl:8,aux:['Submarine Drive']};
 const stats=fields('range','safeDepth','crushDepth','seafloorOnly');
 assert.deepEqual(stats(run(opt).auxResults[0]),[75,150,450,false]);
 assert.deepEqual(stats(run({...opt,features:['AFV'],armour:30}).auxResults[0]),[75,300,900,true]);
});
test('p58 Structures do not require a control station, unlike vehicles',()=>{
 assert.ok(run({type:'Structure',tl:0,power:'Unpowered',controlQuantity:0,crew:0}).valid);
 assert.ok(check(run({controlQuantity:0}),'CONTROL_COUNT'));
 assert.ok(check(run({type:'Structure',controlQuantity:-1}),'CONTROL_COUNT'));
});
test('Zero and malformed weapon quantity are rejected without fitting anything',()=>{
 const mount={weapon:'Machinegun (medium)',mount:'Fixed Mount'};
 for(const q of [0,null,-1,1.5]){
  const r=run({weapons:[{...mount,quantity:q}]});
  assert.ok(check(r,'WEAPON_QUANTITY'));
  assert.equal(r.weaponResults.length,0);
 }
 assert.equal(run({weapons:[mount]}).weaponResults.length,1);
});
test('pp112–113 Correct seven direct-fire catalogue fields',()=>{
 for(const [weapon,stats] of Object.entries({
  'Autocannon (light)':{TL:6},
  'Black Powder Cannon (medium)':{Crew:6},
  'Black Powder Cannon (heavy)':{Crew:9,Loader:3},
  'Railgun (barbette)':{Rangekm:100,MagCost:10000},
  'Rotary Autocannon':{MagCost:1200}
 })){
  const w=F.weapons.find(w=>w.Weapon===weapon);
  for(const [key,value] of Object.entries(stats))assert.equal(w[key],value,weapon+' '+key);
 }
});
test('p92 Test simultaneous software against individual computers, not just pooled bandwidth',()=>{
 const build=items=>run({tl:16,equipment:items.map(([name,q])=>eq(name,q))});
 const impossible=build([['Computer/3',2],['Sensop/2',3]]);
 assert.deepEqual(impossible.softwarePlacement,{status:'unassignable',bandwidth:6,demand:6});
 assert.ok(!impossible.valid&&check(impossible,'BANDWIDTH_PLACEMENT'));
 const fits=build([['Computer/2',1],['Computer/4',1],['Computer/7',1],['Sensop/3',1],['Sensop/2',5]]);
 assert.deepEqual(fits.softwarePlacement,{status:'fit',bandwidth:13,demand:13});
 assert.ok(fits.valid&&!fits.review);
 const failsSingle=build([['Computer/3',2],['Sensop/4',1]]);
 assert.ok(check(failsSingle,'BANDWIDTH'));
 const huge=build([['Computer/3',101],['Sensop/3',101]]);
 assert.equal(huge.bandwidth,303);
 assert.ok(huge.valid&&!huge.review);
 const largeMixed=build([['Computer/3',101],['Sensop/3',100],['Sensop/2',1]]);
 assert.ok(largeMixed.valid&&largeMixed.review&&check(largeMixed,'PROGRAM_ASSIGN'));
});
test('p44 Verify below and at 10%, at 100%, and above installed Power',()=>{
 const build=(q,more=0)=>run({tl:10,spaces:100,power:'Fusion+ (basic)',extraPower:more,crew:14,
  weapons:[{weapon:'Railgun (light)',mount:'Hardpoint',quantity:q}]});
 const specs=fields('output','canRun','firingPenalty','maxSpeedWhileOperating');
 const below=build(1,1),at=build(1),full=build(10),exceeds=build(11);
 assert.deepEqual(specs(below.powerOperation),[11,true,0,below.speed]);
 assert.deepEqual(specs(at.powerOperation),[10,true,1,at.speed-1]);
 assert.deepEqual(specs(full.powerOperation),[10,true,10,0]);
 assert.deepEqual(specs(exceeds.powerOperation),[10,false,0,null]);
 assert.ok(check(exceeds,'POWER_OUTPUT')&&!check(full,'POWER_OUTPUT'));
});
test('p44 Each operating mode reports its own reactor output; pooling is conditional',()=>{
 const opts={tl:13,power:'Fusion+ (basic)',secondary:'Fusion+ (improved)',crew:5};
 const r=run({...opts,weapons:[{weapon:'Railgun (light)',mount:'Hardpoint',quantity:3}]});
 assert.equal(r.pp,4);
 assert.ok(r.powerOperation.canRun&&check(r,'POWER_CONCURRENT'));
 assert.deepEqual(r.modes.map(m=>[m.powerOperation.output,m.powerOperation.canRun]),[[2,false],[2,false]]);
 const backup=run({tl:10,power:'Grid Power',secondary:'Fusion+ (basic)',crew:3,
  weapons:[{weapon:'Railgun (light)',mount:'Hardpoint'}]});
 assert.deepEqual(backup.modes.map(m=>[m.powerOperation.output,m.powerOperation.canRun]),[[0,false],[1,true]]);
 assert.ok(!check(backup,'POWER_CONCURRENT'));
});
console.log(n+' backend handbook regression groups passed.');
