import MODEL from './workbook-model.mjs';

// Optional referee override for the audited positive advantage-points filter.
// The source workbook remains unchanged. Tier eligibility, exclusions, signs,
// installation guards and every numerical construction formula stay in use.
const POINT_LIMIT = 'ABS(values)<=ABS(VLOOKUP(highTech, dataHighTech, 3,)-SUM(ARRAYFORMULA(IFNA(VLOOKUP(previous, {options,values}, 2,)))))';
const ADDITIONAL_ADVANTAGES = `IF(VLOOKUP(highTech, dataHighTech, 3,)>0, values>0, ${POINT_LIMIT})`;
const SECTION = {Drives:'drives',Power:'power',Weapons:'weapons',Screens:'screens'};
const EXPECTED = {Drives:18,Power:9,Weapons:114,Screens:24};
const changes = {}, installations = [];

for (const [sheet, expected] of Object.entries(EXPECTED)) {
  let count=0;
  for (const [cell,formula] of Object.entries(MODEL.sheets[sheet].formulas)) {
    if (!formula.includes(POINT_LIMIT)) continue;
    if (!/^[FGH]\d+$/.test(cell) || formula.split(POINT_LIMIT).length!==2) {
      throw new Error(`Unexpected high-tech filter at ${sheet}!${cell}; review the source before enabling additional advantages.`);
    }
    changes[`${sheet}!${cell}`]=formula.replace(POINT_LIMIT,ADDITIONAL_ADVANTAGES);
    count++;
    if (cell.startsWith('F')) {
      const match=/^=LET\(highTech, Main!N(\d+), previous,, options, (B\d+:B\d+), values, (C\d+:C\d+), exclude, (D\d+:D\d+),/.exec(formula);
      const tierCell=`E${cell.slice(1)}`;
      const location=/^=LET\(location, Main!([A-Z]+\d+),/.exec(MODEL.sheets[sheet].formulas[tierCell]||'');
      if (!match || !location) throw new Error(`Unrecognised high-tech installation at ${sheet}!${cell}; review the source mapping.`);
      installations.push({sheet,row:Number(match[1]),options:match[2],values:match[3],location:location[1],section:SECTION[sheet]});
    }
  }
  if (count!==expected) throw new Error(`${sheet}: expected ${expected} audited high-tech filters, found ${count}.`);
}
if (installations.length!==55) throw new Error('The audited high-tech override must map exactly 55 source installations.');
Object.freeze(changes);

/** Return only the approved filter corrections; disabled mode changes nothing. */
export function getHighTechCorrections(enabled=false) {
  return enabled===true ? {...changes} : {};
}

/** Explain each positive point-budget excess without inventing a new tier. */
export function getHighTechDiagnostics(workbook,enabled=false) {
  if (enabled!==true) return [];
  const diagnostics=[];
  for (const installation of installations) {
    const {sheet,row,options,values,location,section}=installation;
    const tier=workbook.cell('Main',`N${row}`);
    const allowance=workbook.formula(`=VLOOKUP(Main!N${row},dataHighTech,3,)`);
    if (!Number.isFinite(allowance) || allowance<=0) continue;
    const component=workbook.cell('Main',location);
    if (component==null || ['', 'None', '-', '—'].includes(String(component).trim())) continue;
    const choices=['O','P','Q'].map(column=>({
      field:`Main!${column}${row}`,
      label:workbook.cell('Main',`${column}${row}`),
      points:workbook.formula(`=IFNA(VLOOKUP(Main!${column}${row},{${sheet}!${options},${sheet}!${values}},2,),0)`)
    }));
    // An invalid unknown choice remains the source validator's responsibility.
    // Disadvantages cannot offset the positive budget or acquire this waiver.
    if (choices.some(choice=>!Number.isFinite(choice.points))) continue;
    const advantages=choices.filter(choice=>choice.points>0);
    const pointsUsed=advantages.reduce((sum,choice)=>sum+choice.points,0);
    if (pointsUsed<=allowance) continue;
    diagnostics.push({
      severity:'warning',code:'ADDITIONAL_ADVANTAGES',field:`Main!N${row}`,section,
      message:`${component} uses ${pointsUsed} advantage points (${advantages.map(choice=>`${choice.label}: ${choice.points}`).join('; ')}); ${tier} normally allows ${allowance}. Allow additional advantages is enabled: this excess requires referee review. The source tier's cost and tech-level formulas remain in use; no extra-tier surcharge or tech-level increase is assumed.`,
      source:`Technetium, MGT2 High Guard Worksheet v1.30.05, Main!N${row}:Q${row}; ${sheet}!${options}`,
      pointsUsed,pointsAllowed:allowance,pointsExcess:pointsUsed-allowance,tier,
      advantages
    });
  }
  return diagnostics;
}
