export const LSS_SOURCE = 'Cluster Truck, p. 14 (Life Support and Fuel)';
export const DEFAULT_LSS_UNIT_PRICE_CR = 150;

const nonnegative = (value,name) => {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a finite nonnegative number.`);
  return value;
};
const people = (value,name) => {
  nonnegative(value,name);
  if (!Number.isSafeInteger(value)) throw new RangeError(`${name} must use whole people within the safe integer range.`);
  return value;
};

// Each row describes actual people, not a job slot. A crew member can have
// several roles without becoming several people or consuming extra supplies.
export function summariseComplement(complement = []) {
  if (!Array.isArray(complement)) throw new TypeError('complement must be an array of people groups.');
  const result = {awakeCrew:0,frozenCrew:0,awakePassengers:0,frozenPassengers:0,
    highPassengers:0,middlePassengers:0,basicPassengers:0,otherPassengers:0};
  const roles = new Map();
  for (const [index,row] of complement.entries()) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new TypeError(`complement[${index}] must be a people group.`);
    if (!['crew','passenger'].includes(row.kind)) throw new RangeError(`complement[${index}].kind must be crew or passenger.`);
    const count = people(row.count,`complement[${index}].count`),state = row.state === undefined ? 'awake' : row.state;
    if (!['awake','frozen'].includes(state)) throw new RangeError(`complement[${index}].state must be awake or frozen.`);
    const passengerClass = row.passengerClass === undefined ? 'other' : row.passengerClass;
    const assignedRoles = row.roles === undefined ? [] : row.roles;
    if (!['high','middle','basic','low','other'].includes(passengerClass)) throw new RangeError(`complement[${index}].passengerClass is unknown.`);
    if (!Array.isArray(assignedRoles) || assignedRoles.some(role=>typeof role !== 'string' || !role.trim() || role !== role.trim()) || new Set(assignedRoles).size !== assignedRoles.length) {
      throw new TypeError(`complement[${index}].roles must be unique nonempty role names.`);
    }
    if (row.kind === 'passenger' && assignedRoles.length) throw new TypeError('Assign operational roles to a crew row, not a passenger row.');
    if (row.kind === 'crew' && passengerClass !== 'other') throw new TypeError('A crew row cannot also be a passenger fare class.');
    result[`${state}${row.kind === 'crew' ? 'Crew' : 'Passengers'}`] += count;
    if (row.kind === 'crew' && state === 'awake') {
      for (const role of assignedRoles) roles.set(role,(roles.get(role) ?? 0)+count);
    }
    if (row.kind === 'passenger' && state === 'awake') {
      result[`${['high','middle','basic'].includes(passengerClass) ? passengerClass : 'other'}Passengers`] += count;
    }
  }
  result.totalCrew = result.awakeCrew+result.frozenCrew;
  result.totalPassengers = result.awakePassengers+result.frozenPassengers;
  result.awakePeople = result.awakeCrew+result.awakePassengers;
  result.frozenPeople = result.frozenCrew+result.frozenPassengers;
  result.totalPeople = result.totalCrew+result.totalPassengers;
  for (const [name,value] of Object.entries(result)) people(value,`complement.${name}`);
  result.lssDailyUse = result.awakePeople+result.frozenPeople/10;
  result.roleCoverage = Object.fromEntries(roles);
  return result;
}

// Physical stores only. Stock value is an inventory valuation, not a second
// operating expense. operations.mjs values consumption for an accounting period.
// Legacy awakePeople/frozenPeople callers remain supported; a canonical
// complement replaces those arguments rather than being added to them.
export function evaluateLifeSupport(options) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) throw new TypeError('Life support options must be an object.');
  const {hullTons,loadMode='full',units=0,unitPriceCr=DEFAULT_LSS_UNIT_PRICE_CR,complement} = options;
  if (complement !== undefined && (Object.hasOwn(options,'awakePeople') || Object.hasOwn(options,'frozenPeople'))) {
    throw new TypeError('Use either complement or legacy awakePeople/frozenPeople counts, not both.');
  }
  const occupants = complement === undefined ? null : summariseComplement(complement);
  const awakePeople = occupants ? occupants.awakePeople : options.awakePeople === undefined ? 0 : options.awakePeople;
  const frozenPeople = occupants ? occupants.frozenPeople : options.frozenPeople === undefined ? 0 : options.frozenPeople;
  for (const [name,value] of Object.entries({hullTons,units,unitPriceCr,awakePeople,frozenPeople})) {
    nonnegative(value,name);
  }
  if (!['full','manual'].includes(loadMode)) throw new RangeError('Choose full internal stores or a manual LSS quantity.');
  people(awakePeople,'awakePeople');people(frozenPeople,'frozenPeople');
  people(awakePeople+frozenPeople,'totalPeople');
  const internalCapacity = hullTons * 4;
  const carried = loadMode === 'full' ? internalCapacity : units;
  const internalUnits = Math.min(carried,internalCapacity);
  const cargoUnits = Math.max(0,carried-internalCapacity);
  const dailyUse = awakePeople + frozenPeople / 10;
  const result = {carried,internalCapacity,internalUnits,cargoUnits,cargoTons:cargoUnits/100,dailyUse,
    enduranceDays:dailyUse > 0 ? carried/dailyUse : null,awakePeople,frozenPeople,stockValueCr:carried*unitPriceCr,
    unitPriceCr,source:LSS_SOURCE,...(occupants ? {complement:occupants} : {})};
  if (Object.values(result).some(value => typeof value === 'number' && !Number.isFinite(value))) throw new RangeError('Life support inputs exceed the supported numeric range.');
  return result;
}
