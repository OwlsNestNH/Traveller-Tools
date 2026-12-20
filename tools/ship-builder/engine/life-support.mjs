export const LSS_SOURCE = 'Cluster Truck, p. 14 (Life Support and Fuel)';

// Physical stores only. Retail stock value is not a construction cost or a
// replacement for the workbook's monthly support budget.
export function evaluateLifeSupport({hullTons,loadMode='full',units=0,awakePeople=0,frozenPeople=0}) {
  for (const [name,value] of Object.entries({hullTons,units,awakePeople,frozenPeople})) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a finite nonnegative number.`);
  }
  if (!['full','manual'].includes(loadMode)) throw new RangeError('Choose full internal stores or a manual LSS quantity.');
  if (!Number.isSafeInteger(awakePeople) || !Number.isSafeInteger(frozenPeople)) throw new RangeError('Life support occupancy must use whole people.');
  const internalCapacity = hullTons * 4;
  const carried = loadMode === 'full' ? internalCapacity : units;
  const internalUnits = Math.min(carried,internalCapacity);
  const cargoUnits = Math.max(0,carried-internalCapacity);
  const dailyUse = awakePeople + frozenPeople / 10;
  const result = {carried,internalCapacity,internalUnits,cargoUnits,cargoTons:cargoUnits/100,dailyUse,
    enduranceDays:dailyUse > 0 ? carried/dailyUse : null,awakePeople,frozenPeople,stockValueCr:carried*150,source:LSS_SOURCE};
  if (Object.values(result).some(value => typeof value === 'number' && !Number.isFinite(value))) throw new RangeError('Life support inputs exceed the supported numeric range.');
  return result;
}
