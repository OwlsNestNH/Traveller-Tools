import {DEFAULT_LSS_UNIT_PRICE_CR,LSS_SOURCE,summariseComplement} from './life-support.mjs';

export {summariseComplement};
export const DEFAULT_ACCOUNTING_DAYS = 30;
export const CORE_MAINTENANCE_PERIOD_DAYS = 28;
export const SUPPORT_SOURCE = 'Core Rulebook Update 2022, p. 154; High Guard Update 2022, pp. 50–51';
export const CREW_SOURCE = 'High Guard Update 2022, pp. 22–23, 28';

// Room overhead is independent of occupancy. These are periodic rates, before
// the separate Core per-person supplies charge or its LSS-valued replacement.
export const ACCOMMODATION_SUPPORT_RATES = Object.freeze({
  standardStaterooms:Object.freeze({rateCr:1000,unit:'stateroom',whole:true,source:'Core Rulebook Update 2022, p. 154'}),
  highStaterooms:Object.freeze({rateCr:3000,unit:'stateroom',whole:true,source:'High Guard Update 2022, p. 51'}),
  luxuryStaterooms:Object.freeze({rateCr:5000,unit:'stateroom',whole:true,source:'High Guard Update 2022, p. 51'}),
  barracksTons:Object.freeze({rateCr:500,unit:'ton',whole:false,source:'High Guard Update 2022, p. 50'}),
  brigUnits:Object.freeze({rateCr:1000,unit:'brig',whole:true,source:'High Guard Update 2022, p. 51'}),
  cabinSpaceTons:Object.freeze({rateCr:250,unit:'ton',whole:false,source:'High Guard Update 2022, p. 51'})
});

const nonnegative = (value,name) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a finite nonnegative number.`);
  return value;
};
const whole = (value,name) => {
  nonnegative(value,name);
  if (!Number.isSafeInteger(value)) throw new RangeError(`${name} must be a whole number within the safe integer range.`);
  return value;
};
const object = (value,name) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`${name} must be an object.`);
  return value;
};
const finiteResults = values => {
  if (values.some(value=>!Number.isFinite(value))) throw new RangeError('Operating inputs exceed the supported numeric range.');
};
const countCeil = value => Math.ceil(value);

/**
 * Period support budget, using the same complement as the physical LSS stores.
 * accommodation: counts of standard/high/luxuryStaterooms, barracksTons,
 * brigUnits and cabinSpaceTons. Missing quantities mean zero, not zero occupancy.
 * Core and LSS consumables are alternatives, never cumulative charges.
 * Stock on hand and cash spent filling/refilling tanks are deliberately not
 * inputs to this consumption budget and must not be added to its total again.
 */
export function evaluateSupportBudget({complement=[],accommodation={},consumablesMode='core',
  accountingDays=DEFAULT_ACCOUNTING_DAYS,ratePeriodDays=DEFAULT_ACCOUNTING_DAYS,
  lssUnitPriceCr=DEFAULT_LSS_UNIT_PRICE_CR} = {}) {
  if (!['core','lss'].includes(consumablesMode)) throw new RangeError('consumablesMode must be core or lss.');
  nonnegative(accountingDays,'accountingDays');nonnegative(ratePeriodDays,'ratePeriodDays');
  if (ratePeriodDays === 0) throw new RangeError('ratePeriodDays must be greater than zero.');
  nonnegative(lssUnitPriceCr,'lssUnitPriceCr');object(accommodation,'accommodation');
  for (const key of Object.keys(accommodation)) {
    if (!Object.hasOwn(ACCOMMODATION_SUPPORT_RATES,key)) throw new RangeError(`Unknown accommodation support quantity: ${key}.`);
  }
  const occupants = summariseComplement(complement),periodFraction = accountingDays/ratePeriodDays;
  const accommodationBreakdown = Object.entries(ACCOMMODATION_SUPPORT_RATES).map(([type,rate])=>{
    const quantity = accommodation[type] === undefined ? 0 : accommodation[type];
    (rate.whole ? whole : nonnegative)(quantity,`accommodation.${type}`);
    return {type,quantity,unit:rate.unit,rateCr:rate.rateCr,
      basePeriodCr:quantity*rate.rateCr,costCr:quantity*rate.rateCr*periodFraction,source:rate.source};
  }).filter(row=>row.quantity > 0);
  const cabinOverheadCr = accommodationBreakdown.reduce((sum,row)=>sum+row.costCr,0);
  const coreAwakeConsumablesCr = consumablesMode === 'core' ? occupants.awakePeople*1000*periodFraction : 0;
  const coreFrozenConsumablesCr = consumablesMode === 'core' ? occupants.frozenPeople*100*periodFraction : 0;
  const coreConsumablesCr = coreAwakeConsumablesCr+coreFrozenConsumablesCr;
  const lssUnitsUsed = occupants.lssDailyUse*accountingDays;
  const lssConsumablesCr = consumablesMode === 'lss' ? lssUnitsUsed*lssUnitPriceCr : 0;
  const consumablesCr = coreConsumablesCr+lssConsumablesCr,totalCr = cabinOverheadCr+consumablesCr;
  finiteResults([periodFraction,cabinOverheadCr,coreAwakeConsumablesCr,coreFrozenConsumablesCr,
    coreConsumablesCr,lssUnitsUsed,lssConsumablesCr,consumablesCr,totalCr,
    ...accommodationBreakdown.flatMap(row=>[row.basePeriodCr,row.costCr])]);
  return {complement:occupants,accommodationBreakdown,cabinOverheadCr,coreAwakeConsumablesCr,
    coreFrozenConsumablesCr,coreConsumablesCr,lssUnitsUsed,lssConsumablesCr,consumablesCr,totalCr,
    accounting:{consumablesMode,accountingDays,ratePeriodDays,periodFraction,lssUnitPriceCr,
      sourceIntegration:'Core per-person supplies are combined with Core standard-room and High Guard accommodation overhead rates. In LSS mode, LSS-valued consumption replaces both awake-person and occupied-low-berth supplies charges.',
      periodAssumption:ratePeriodDays === DEFAULT_ACCOUNTING_DAYS
        ? 'Published periodic support rates are treated as one 30-day accounting month and prorated by days. Thirty days is an accounting assumption; the Core Maintenance Period is four weeks.'
        : ratePeriodDays === CORE_MAINTENANCE_PERIOD_DAYS
          ? 'Published periodic support rates use the Core four-week (28-day) Maintenance Period and are prorated by days.'
          : `Published periodic support rates are assigned to a custom ${ratePeriodDays}-day period and prorated by days.`,
      stockValueIncluded:false,initialFillIncluded:false,refillIncluded:false,
      expenseBasis:'Forecast supplies consumed during the period. Stock valuation and refill cash flows are separate; neither is added again to this consumption expense.',
      sources:[SUPPORT_SOURCE,...(consumablesMode === 'lss' ? [LSS_SOURCE] : [])]}};
}

const COMMERCIAL_GUNNERS = Object.freeze({
  fixed:1,turret:1,barbette:1,screen:1,'small-bay':1,'medium-bay':2,'large-bay':4
});

/**
 * Commercial role guidance, not mandatory distinct people or an automatic wage
 * bill. hullTons is external displacement, including a planetoid's reserved
 * volume. driveAndPlantTons is the mother's actual drives and power plants.
 * carriedCraft rows: {count=1,hullTons,driveAndPlantTons=0,pilotPositions=1}.
 * weaponMounts rows: {kind,count=1,tons}; tons is required per spinal mount only.
 * Bays/spinal weapons use their military weapon staffing even on a commercial
 * vessel. Fixed mounts are one gunner each, not one per barrel and not zero.
 */
export function evaluateCrewRecommendations({complement=[],hullTons,manoeuvreInstalled=true,
  jumpInstalled=false,driveAndPlantTons=0,carriedCraft=[],weaponMounts=[],
  sensorsInstalled=true,operations='commercial'} = {}) {
  if (operations !== 'commercial') throw new RangeError('This crew evaluator currently supports commercial operations only.');
  nonnegative(hullTons,'hullTons');nonnegative(driveAndPlantTons,'driveAndPlantTons');
  for (const [name,value] of Object.entries({manoeuvreInstalled,jumpInstalled,sensorsInstalled})) {
    if (typeof value !== 'boolean') throw new TypeError(`${name} must be true or false.`);
  }
  if (!Array.isArray(carriedCraft) || !Array.isArray(weaponMounts)) throw new TypeError('carriedCraft and weaponMounts must be arrays.');
  const occupants = summariseComplement(complement);
  let carriedHullTons=0,carriedDriveAndPlantTons=0,carriedPilotPositions=0;
  for (const [index,row] of carriedCraft.entries()) {
    object(row,`carriedCraft[${index}]`);
    const {count:rawCount=1,driveAndPlantTons:craftEngineering=0,pilotPositions=1}=row;
    const count=whole(rawCount,`carriedCraft[${index}].count`);
    carriedHullTons += count*nonnegative(row.hullTons,`carriedCraft[${index}].hullTons`);
    carriedDriveAndPlantTons += count*nonnegative(craftEngineering,`carriedCraft[${index}].driveAndPlantTons`);
    carriedPilotPositions += count*whole(pilotPositions,`carriedCraft[${index}].pilotPositions`);
  }
  const weaponRequirements = weaponMounts.map((row,index)=>{
    object(row,`weaponMounts[${index}]`);
    if (!Object.hasOwn(COMMERCIAL_GUNNERS,row.kind) && row.kind !== 'spinal') throw new RangeError(`Unknown weapon mount kind: ${row.kind}.`);
    const {count:rawCount=1,tons:rawTons=0}=row;
    const count=whole(rawCount,`weaponMounts[${index}].count`);
    const tons=nonnegative(rawTons,`weaponMounts[${index}].tons`);
    if (row.kind === 'spinal' && count > 0 && tons === 0) throw new RangeError('An installed spinal mount needs its actual positive tonnage.');
    const gunnersPerMount=row.kind === 'spinal' ? countCeil(tons/100) : COMMERCIAL_GUNNERS[row.kind];
    return {kind:row.kind,count,tons,gunnersPerMount,gunners:count*gunnersPerMount,
      source:row.kind === 'fixed' ? 'High Guard Update 2022, p. 28' : 'High Guard Update 2022, p. 23'};
  });
  const gunner=weaponRequirements.reduce((sum,row)=>sum+row.gunners,0);
  const engineeringTons=driveAndPlantTons+carriedDriveAndPlantTons,maintenanceTons=hullTons+carriedHullTons;
  finiteResults([carriedHullTons,carriedDriveAndPlantTons,carriedPilotPositions,engineeringTons,maintenanceTons,gunner]);
  const tableRecommendations={captain:0,pilot:(hullTons > 0 ? 1 : 0)+carriedPilotPositions,
    astrogator:jumpInstalled ? 1 : 0,engineer:countCeil(engineeringTons/35),
    maintenance:countCeil(maintenanceTons/1000),gunner,
    steward:countCeil(occupants.highPassengers/10)+countCeil(occupants.middlePassengers/100),
    administrator:countCeil(hullTons/2000),sensop:sensorsInstalled ? countCeil(hullTons/7500) : 0,
    medic:countCeil(occupants.totalPeople/120),officer:Math.floor(occupants.totalCrew/20)};
  for (const [role,count] of Object.entries(tableRecommendations)) whole(count,`${role} recommendation`);
  const smallCraft=hullTons > 0 && hullTons <= 100 && !jumpInstalled;
  const recommendations=Object.fromEntries(Object.entries(tableRecommendations).map(([role,count])=>[role,smallCraft && role !== 'pilot' ? 0 : count]));
  const optionalRecommendations=smallCraft
    ? Object.fromEntries(Object.entries(tableRecommendations).filter(([role,count])=>role !== 'pilot' && count > 0)) : {};
  const shortfalls=Object.fromEntries(Object.entries(recommendations).filter(([role,count])=>count > (occupants.roleCoverage[role] ?? 0))
    .map(([role,count])=>[role,count-(occupants.roleCoverage[role] ?? 0)]));
  return {recommendations,optionalRecommendations,shortfalls,complement:occupants,
    assignedRoleCoverage:occupants.roleCoverage,weaponRequirements,
    basis:{hullDisplacementTons:hullTons,driveAndPlantTons,carriedHullTons,carriedDriveAndPlantTons,
      carriedPilotPositions,engineeringTons,maintenanceTons,manoeuvreInstalled,jumpInstalled,sensorsInstalled},
    metadata:{operations,source:CREW_SOURCE,smallCraft,rolesAreNotDistinctPeople:true,automaticallyAddsCrew:false,
      fixedMountGunnersPerMount:1,
      guidance:'These are recommended functions. People may cover several roles; no people, bunks or salaries are added automatically. Frozen crew do not provide active role coverage.',
      rounding:'Fractional crew requirements round up. Officers are the explicit exception: one per full 20 crew.',
      medicalBasis:'All crew and passengers aboard, including frozen occupants, are counted for the medical recommendation.',
      stewardBasis:'High and middle passenger groups are rounded separately, following the worksheet convention for the listed High Guard ratios.',
      smallCraftBasis:'Non-jump craft of 100 tons or less have a pilot-only baseline. Additional table roles are returned separately as optional guidance.'}};
}
