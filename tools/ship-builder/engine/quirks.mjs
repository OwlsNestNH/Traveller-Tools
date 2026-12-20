// Mechanical facts and original summaries from Core Rulebook Update 2022, p188.
// The source table has 33 type/roll outcomes, represented by 23 distinct entries.
export const QUIRK_SOURCE = 'Traveller Core Rulebook Update 2022, p188';
const allTypes = ['Trader', 'Military', 'Other'];
const entry = (id, types, roll, title, help, mechanical = {}, refit = false) => Object.freeze({
  id, types:Object.freeze(types), roll, title,
  label:`${types.length === 3 ? 'All types' : types.join('/')} · ${roll} — ${title}`,
  help, source:QUIRK_SOURCE, mechanical:Object.freeze(mechanical), refit
});

export const QUIRKS = Object.freeze([
  entry('trader-blacklisted',['Trader'],2,'Blacklisted','Broker checks suffer DM−1. The ship risks impoundment in several systems.',{brokerDM:-1}),
  entry('trader-well-maintained',['Trader'],3,'Well maintained','Monthly maintenance costs are halved.',{maintenanceMultiplier:0.5}),
  entry('trader-smuggling-compartments',['Trader'],4,'Concealed compartments','The ship has concealed smuggling compartments. Choose their size and fit explicitly; this result specifies neither.',{},true),
  entry('trader-tainted-cargo',['Trader'],5,'Contaminated cargo bay','Chemical contamination can damage susceptible cargo in transit.'),
  entry('trader-respected',['Trader'],11,'Respected trader','The ship has an established, favourable trading reputation.'),
  entry('trader-computer-upgrade',['Trader'],12,'Computer upgrade','Upgrade the computer by one type. Select the actual replacement in Controls; this flag does not invent or reprice equipment.',{},true),
  entry('military-hull-minus-one',['Military'],2,'Hull damage: −1','Reduce the ship’s Hull by one point.',{hullFlat:-1}),
  entry('military-sensor-upgrade',['Military'],3,'Sensor upgrade','Improve the sensor suite by one type. Select the actual replacement in Sensors; this flag does not invent or reprice equipment.',{},true),
  entry('military-extra-turret',['Military'],4,'Extra turret if possible','Fit one additional turret only if the ship can accommodate it. Select its mount and loadout explicitly.',{},true),
  entry('military-notorious-battle',['Military'],5,'Enemies from a past battle','A notorious battle left the ship with enemies intent on its destruction.'),
  entry('military-distinguished',['Military'],11,'Distinguished naval service','The ship has a favourable reputation within the navy.'),
  entry('military-weapon-budget',['Military'],12,'Additional weapon up to MCr2','Add a weapon priced at no more than MCr2. Select its weapon and legal installation explicitly; this flag does not grant an unspecified fitting.',{},true),
  entry('other-leaky-reactor',['Other'],2,'Leaky reactor','After each jump, roll 2D. A result of 12 exposes every crew member to 2D × 20 rads. Resolve this during play.'),
  entry('other-luxurious',['Other'],3,'Luxurious ship','Steward checks receive DM+1. This does not add accommodation or life-support stores.',{stewardDM:1}),
  entry('other-erroneous-library',['Other'],4,'Unreliable library','Some information in the ship’s library computer is wrong.'),
  entry('other-psionic-echoes',['Other'],5,'Psionic echoes','Unsettling psionic echoes linger aboard the ship.'),
  entry('other-secret-library',['Other'],11,'Unusual library information','The ship’s library contains secret or unusual information.'),
  entry('other-sensor-upgrade',['Other'],12,'Sensor upgrade','Improve the sensor suite by one type. Select the actual replacement in Sensors; this flag does not invent or reprice equipment.',{},true),
  entry('shared-damaged-sensors',allTypes,6,'Damaged sensors','Electronics (sensors) checks suffer DM−1.',{sensorDM:-1}),
  entry('shared-repair-penalty',allTypes,7,'Difficult repairs','All repair attempts suffer DM−1.',{repairDM:-1}),
  entry('shared-double-maintenance',allTypes,8,'High maintenance','Double monthly maintenance costs.',{maintenanceMultiplier:2}),
  entry('shared-hull-damage',allTypes,9,'Hull damage: −10%','Reduce Hull by ten percent. The table gives no rounding convention; the calculated result retains any fraction.',{hullMultiplier:0.9}),
  entry('shared-damaged-thrusters',allTypes,10,'Damaged thrusters','Pilot checks suffer DM−1. Rated Thrust and construction tonnage do not change.',{pilotDM:-1})
]);

const byId = new Map(QUIRKS.map(quirk => [quirk.id,quirk]));
const copy = value => JSON.parse(JSON.stringify(value));

export function getQuirkControl() {
  return {
    field:'quirks',label:'Ship quirks',type:'quirks',source:QUIRK_SOURCE,
    help:'Choose each existing-ship quirk explicitly. Removing it restores the unmodified design calculation. Age discounts are separate; refits still need an explicit component selection.',
    options:QUIRKS.map(quirk => ({value:quirk.id,label:quirk.label,help:quirk.help,source:quirk.source,types:[...quirk.types],roll:quirk.roll}))
  };
}

export function evaluateQuirks(ids, base = {}) {
  if (!Array.isArray(ids) || ids.length > QUIRKS.length || new Set(ids).size !== ids.length || ids.some(id => typeof id !== 'string' || !byId.has(id))) throw new Error('Choose distinct, recognised Core spacecraft quirks.');
  const hull = base.hullPoints ?? 0, maintenance = base.maintenanceCr ?? 0;
  if (!Number.isFinite(hull) || !Number.isFinite(maintenance)) throw new Error('Quirk calculations require finite Hull and maintenance values.');
  const selected = ids.map(id => byId.get(id));
  const modifiers = {brokerDM:0,sensorDM:0,pilotDM:0,repairDM:0,stewardDM:0};
  const multipliers = {hullPoints:1,maintenanceCr:1};
  const adjustments = {hullPoints:0};
  const diagnostics = [];
  for (const quirk of selected) {
    const rule = quirk.mechanical;
    for (const key of Object.keys(modifiers)) modifiers[key] += rule[key] || 0;
    multipliers.hullPoints *= rule.hullMultiplier ?? 1;
    multipliers.maintenanceCr *= rule.maintenanceMultiplier ?? 1;
    adjustments.hullPoints += rule.hullFlat || 0;
    if (quirk.refit) diagnostics.push({severity:'warning',code:`quirk-refit-${quirk.id}`,section:'quirks',field:'quirks',message:`${quirk.title}: ${quirk.help} Check that the selected fittings fulfil this quirk.`,source:QUIRK_SOURCE});
  }
  const totals = {
    hullPoints:hull * multipliers.hullPoints + adjustments.hullPoints,
    maintenanceCr:maintenance * multipliers.maintenanceCr
  };
  if (multipliers.hullPoints !== 1 && adjustments.hullPoints !== 0) diagnostics.push({severity:'warning',code:'quirk-hull-order',section:'quirks',field:'quirks',message:'Both Hull damage quirks are selected. The displayed figure applies −10% to the constructed Hull, then subtracts one. The source does not specify stacking order or rounding; confirm this convention with the referee.',source:QUIRK_SOURCE});
  if (selected.some(quirk => quirk.mechanical.hullMultiplier || quirk.mechanical.hullFlat) && totals.hullPoints <= 0) diagnostics.push({severity:'error',code:'quirk-hull-depleted',section:'quirks',field:'quirks',message:'Selected Hull damage leaves no positive Hull. The result is retained for correction.',source:QUIRK_SOURCE});
  return {totals,multipliers,adjustments,modifiers,selected:copy(selected),diagnostics};
}
