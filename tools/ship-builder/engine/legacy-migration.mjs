import {validateLegacy} from './legacy-schema.mjs';

// Exact labels and slot coordinates from the selected v1.30.05 workbook.
// A v1 design always uses the Default ship-user profile; its room rows therefore
// map to the Default accommodation order, not the order of an alien profile.
const CONFIGURATIONS = {standard:'Standard',streamlined:'Streamlined',sphere:'Sphere',close:'Close Structure',dispersed:'Dispersed Structure',planetoid:'Planetoid','buffered-planetoid':'Buffered Planetoid'};
const REINFORCEMENTS = {none:'None',reinforced:'Reinforced',light:'Light'};
const ARMOURS = {none:'None','titanium-steel':'Titanium Steel',crystaliron:'Crystaliron','bonded-superdense':'Bonded Superdense'};
const PLANTS = {none:'None','fusion-8':'Fusion (TL 8)','fusion-12':'Fusion (TL 12)','fusion-15':'Fusion (TL 15)'};
const BRIDGES = {none:'None',bridge:'Bridge',small:'Small Bridge'};
const SENSORS = {none:'None',basic:'Basic',civilian:'Civilian Grade',military:'Military Grade',improved:'Improved',advanced:'Advanced'};
const MOUNTS = {fixed:'Fixed Mount',single:'Single Turret',double:'Double Turret',triple:'Triple Turret',quad:'Quad Turret'};
const WEAPONS = {none:'None','beam-laser':'Beam Laser','fusion-gun':'Fusion Gun','laser-drill':'Laser Drill','missile-rack':'Missile Rack','particle-beam':'Particle Beam','plasma-gun':'Plasma Gun','plasma-pulse-cannon':'Plasma-Pulse Cannon','pulse-laser':'Pulse Laser',railgun:'Railgun',sandcaster:'Sandcaster'};
const FITTINGS = {'advanced-theatre':'Advanced Theatre',brewery:'Brewery','endless-pool':'Endless Swimming Pool',entertainment:'Entertainment System',gaming:'Gaming Space','gourmet-kitchen':'Gourmet Kitchen','hot-tub':'Hot Tub',pool:'Swimming Pool',theatre:'Theatre','wet-bar':'Wet Bar','zero-g-room':'Zero-G Room'};
const CREW_ROWS = {captain:347,pilot:348,astrogator:349,engineer:351,maintenance:352,general:353,gunner:354,sensop:355,subcraft:356,steward:357,administrator:358,medic:359,officer:360,marine:362,'frozen-watch':363};
const ACCOMMODATION = {luxury:'Luxury Staterooms',high:'High Staterooms',standard:'Staterooms',double:'Staterooms, Double Occupancy',barracks:'Barracks',low:'Low Berths'};
const TURRET_ROWS = [143,148,153,158,163,168];
const clone = value => structuredClone(value);

export function migrateLegacy(value) {
  const old = validateLegacy(value);
  const inputs = {}, legacyExtras = [];
  const set = (cell, input) => { inputs[`Main!${cell}`] = input; };
  const extra = (kind, record) => legacyExtras.push({kind,record:clone(record)});

  set('D4',old.techLevel); set('G4',old.hullTons); set('D5',false); set('G6','Default');
  set('G5',CONFIGURATIONS[old.configuration]); set('F8',ARMOURS[old.armour]); set('I8',old.armourPoints);
  set('F9','None'); set('F10',REINFORCEMENTS[old.reinforcement]); set('G13','Gravity');
  set('E19','Standard'); set('G19',old.manoeuvre === 0 ? 'None' : `Thrust ${old.manoeuvre}`);
  set('E24','Standard'); set('G24',old.jump === 0 ? 'None' : `Jump ${old.jump}`);
  set('E30',PLANTS[old.powerPlant]);
  // Retain the dormant manual output. The v2 autoPower calculation decides when
  // to use it, and a later manual edit can resume from the saved value.
  set('H30',old.powerOutput);
  set('G39',old.jump === 0 && old.jumpFuel === 0 ? '-' : old.jumpFuel === 0 ? 'None' : `J-${old.jumpFuel}`);
  set('G40',old.powerPlant === 'none' ? '-' : old.fuelWeeks === 0 ? 'None' : `${old.fuelWeeks} Weeks`);
  set('F44',old.additionalFuel);
  // With the switch off, the source formula still supplies the scoops included
  // in a streamlined hull, and follows later hull-configuration changes.
  if (old.fuelScoops) set('F45','Fuel Scoops');
  set('F46',old.processingTonsPerDay === 0 ? 'None' : 'Fuel Processors'); set('H46',old.processingTonsPerDay);
  set('F53',BRIDGES[old.bridge]);
  set('F67',old.computer === 'none' ? 'None' : `Computer/${old.computer.slice('computer-'.length)}`);
  set('G68',old.computerFib); set('I68',old.computerBis); set('E112',SENSORS[old.sensors]);

  for (const row of TURRET_ROWS) {
    set(`D${row}`,'Standard'); set(`F${row}`,'None'); set(`I${row}`,0);
    for (let slot = 1; slot <= 4; slot++) { set(`F${row+slot}`,'None'); set(`I${row+slot}`,0); }
  }
  old.turrets.forEach((record,index) => {
    const row = TURRET_ROWS[index];
    if (row === undefined) { extra('turret',record); return; }
    set(`F${row}`,MOUNTS[record.mount]); set(`I${row}`,record.quantity);
    // The source weapon quantity is per mount; the mount quantity is separate.
    // Coalesce identical slots without multiplying either quantity twice.
    const counts = new Map();
    for (const field of ['weapon1','weapon2','weapon3','weapon4']) {
      const weapon = record[field];
      if (weapon !== 'none') counts.set(weapon,(counts.get(weapon) || 0)+1);
    }
    let slot = 1;
    for (const [weapon,count] of counts) { set(`F${row+slot}`,WEAPONS[weapon]); set(`I${row+slot}`,count); slot++; }
  });

  set('G345',`Skill Level ${old.crewSkill}`); set('G346','Commercial');
  // The source normally recommends/creates crew. Migration records the people
  // actually assigned in v1, including explicit zeroes for every other role.
  for (let row = 347; row <= 364; row++) { set(`B${row}`,0); set(`F${row}`,'None'); }
  const assigned = new Set();
  for (const record of old.crew) {
    const row = CREW_ROWS[record.role];
    if (assigned.has(row)) { extra('crew',record); continue; }
    assigned.add(row); set(`B${row}`,record.quantity); set(`F${row}`,ACCOMMODATION[record.accommodation]);
  }
  for (let row = 365; row <= 368; row++) { set(`B${row}`,0); set(`F${row}`,'None'); }
  set('B366',old.lssAwakePassengers); set('F366',old.lssAwakePassengers === 0 ? 'None' : 'Staterooms');
  set('B368',old.lssLowPassengers); set('F368',old.lssLowPassengers === 0 ? 'None' : 'Low Berths');

  // Preserve installed room counts independently of assigned occupants. This
  // prevents automatic accommodation formulas from silently adding rooms.
  for (let row = 374; row <= 392; row++) set(`H${row}`,0);
  set('H374',old.luxuryStaterooms); set('H375',old.highStaterooms); set('H376',old.standardStaterooms);
  set('H377',old.barracks); set('H387',old.lowBerths);
  if (old.autoCommons) extra('inactive-settings',{commonAreaTons:old.commonAreaTons,autoCommons:true});
  else set('H396',old.commonAreaTons);
  for (let row = 397; row <= 404; row++) { set(`E${row}`,'None'); set(`H${row}`,0); set(`I${row}`,0); }
  old.fittings.forEach((record,index) => {
    const row = 397+index;
    if (row > 404) { extra('fitting',record); return; }
    set(`E${row}`,FITTINGS[record.fitting]); set(`H${row}`,record.size); set(`I${row}`,record.quantity);
  });

  set('G427',{default:'Default',standardised:'Standardised',bespoke:'Bespoke'}[old.designType]);
  set('D431',old.jumpsPerMonth);
  set('D433',{wilderness:'Wilderness',unrefined:'Unrefined',refined:'Refined'}[old.fuelling]);
  set('D434',{mortgage:'Mortgage',upfront:'Upfront'}[old.payment]);
  set('D435',old.ownershipPercent/100); set('D436',old.shipShares);

  return {
    schemaVersion:2,name:old.name,notes:old.notes,inputs,
    quirks:clone(old.quirks),lssLoadMode:old.lssLoadMode,lssUnits:old.lssUnits,
    consumablesMode:'core',accountingDays:30,ratePeriodDays:30,lssUnitPriceCr:150,
    jumpPowerMode:'full',autoPower:old.autoPower,customComponents:clone(old.customComponents),
    legacyExtras,additionalDuties:[]
  };
}
