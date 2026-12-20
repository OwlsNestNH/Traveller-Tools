import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {WORKBOOK_MODEL} from '../engine/workbook-model.mjs';
import {WORKBOOK_CONTROLS} from '../engine/workbook-controls.mjs';

// Build-time provenance extraction only. No workbook formulas are evaluated and
// no eligibility, prices or other construction rules are copied into the UI.
const cell = address => {
  const match = /^\$?([A-Z]+)\$?(\d+)$/.exec(address || '');
  return match ? {column:match[1],row:Number(match[2])} : null;
};
const range = value => {
  const [start,end=start] = String(value || '').split(':');
  const first=cell(start),last=cell(end);
  return first && last ? {first,last} : null;
};
const directRange = formula => {
  const match = /^=?(?:'([^']+)'|([A-Za-z_][A-Za-z0-9_ ]*))!(\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?)$/.exec(String(formula || '').trim());
  return match ? {sheet:match[1] || match[2],...range(match[3])} : null;
};
const identityKey = value => JSON.stringify(value);
const columnNumber = column => [...column].reduce((value, letter) => value * 26 + letter.charCodeAt(0) - 64, 0);

function sourceColumnsForTable(sheet, table, sheetTables) {
  const bounds=range(table.range), first=columnNumber(bounds.first.column), last=columnNumber(bounds.last.column);
  const headers=Object.entries(sheet.values || {}).filter(([,value]) => value === 'Source')
    .map(([address]) => cell(address)).filter(header => header && header.row < bounds.first.row);
  const inside=headers.filter(header => columnNumber(header.column) >= first && columnNumber(header.column) <= last);
  if (inside.length) {
    // A nearer section header supersedes Source headings in older tables.
    const nearestRow=Math.max(...inside.map(header => header.row));
    return [...new Set(inside.filter(header => header.row === nearestRow).map(header => header.column))];
  }
  // Some workbook tables omit their trailing Source column from the named
  // range (Computer, Fuel, ground mounts). Keep that adjacent provenance, but
  // never reach across a different table that occupies those same rows.
  const beside=headers.filter(header => columnNumber(header.column) > last && !sheetTables.some(other => {
    if (other === table) return false;
    const otherBounds=range(other.range), otherFirst=columnNumber(otherBounds.first.column);
    return otherBounds.first.row <= bounds.last.row && otherBounds.last.row >= bounds.first.row
      && otherFirst > last && otherFirst <= columnNumber(header.column);
  }));
  if (!beside.length) return [];
  const nearestColumn=Math.min(...beside.map(header => columnNumber(header.column)));
  return [...new Set(beside.filter(header => columnNumber(header.column) === nearestColumn).map(header => header.column))];
}

export function buildReferenceIndex(model, manifest) {
  const fields={},scopes={};
  for (const control of manifest.controls || []) {
    if (control.type !== 'select') continue;
    const formula=control.optionsFormula || control.validation?.formula1;
    const domain=directRange(formula);
    if (!domain || !model.sheets[domain.sheet]) continue;
    const scopeKey=domain.sheet + '!' + domain.first.column + domain.first.row + ':' + domain.last.column + domain.last.row;
    const field=control.sheet + '!' + control.cell;
    fields[field]={scope:scopeKey,formula};
    if (scopes[scopeKey]) continue;
    const sheet=model.sheets[domain.sheet];
    const sheetTables=(model.tables || []).filter(table => table.sheet === domain.sheet && range(table.range));
    const tables=sheetTables.filter(table => {
      const bounds=range(table.range);
      return bounds.first.row <= domain.last.row && bounds.last.row >= domain.first.row
        && columnNumber(bounds.first.column) <= columnNumber(domain.first.column)
        && columnNumber(bounds.last.column) >= columnNumber(domain.last.column);
    });
    const entries={};
    for (const table of tables) {
      const bounds=range(table.range);
      const sourceColumns=sourceColumnsForTable(sheet,table,sheetTables);
      for (let row=Math.max(bounds.first.row,domain.first.row);row<=Math.min(bounds.last.row,domain.last.row);row++) {
        const address=bounds.first.column+row;
        const value=sheet.values[address];
        // A dynamic/formatted identity is deliberately not guessed. A matching
        // literal and a source in that exact row are required for attribution.
        if (!['string','number','boolean'].includes(typeof value) || (typeof value === 'string' && !value.trim()) || sheet.formulas?.[address]) continue;
        const references=sourceColumns.map(column => {
          const sourceCell=column+row;
          const text=sheet.values[sourceCell];
          return typeof text === 'string' && text.trim() && text !== 'Source'
            ? {text:text.trim(),worksheet:domain.sheet+'!'+sourceCell,identityWorksheet:domain.sheet+'!'+address}
            : null;
        }).filter(Boolean);
        const key=identityKey(value);
        entries[key] ||= [];
        if (!entries[key].some(entry => entry.identityWorksheet === domain.sheet+'!'+address)) entries[key].push({identityWorksheet:domain.sheet+'!'+address,references});
      }
    }
    const options={};
    for (const [key,candidates] of Object.entries(entries)) {
      const signatures=candidates.map(candidate => [...new Set(candidate.references.map(reference=>reference.text))].sort().join('\n'));
      if (new Set(signatures).size > 1) options[key]={ambiguous:true};
      else {
        const references=[];
        for (const candidate of candidates) for (const reference of candidate.references) if (!references.some(item=>item.text===reference.text)) references.push(reference);
        if (references.length) options[key]={references};
      }
    }
    scopes[scopeKey]={sheet:domain.sheet,options};
  }
  for (const [field,metadata] of Object.entries(fields)) if (!Object.keys(scopes[metadata.scope].options).length) delete fields[field];
  const usedScopes=new Set(Object.values(fields).map(field=>field.scope));
  for (const key of Object.keys(scopes)) if (!usedScopes.has(key)) delete scopes[key];
  return {version:1,source:{title:manifest.source.title,author:manifest.source.author,version:manifest.source.version,modifiedDate:manifest.source.modifiedDate},fields,scopes};
}

const HELPER = String.raw`
const NO_REFERENCE = 'No book/page recorded for this option.';
const INHERITED_REFERENCE = 'Book/page as recorded in Technetium’s worksheet.';
const asReference = raw => {
  const text=String(raw.text || '').trim();
  const match=/^(.+?)(?:,\s*|\s+|\s*\()\bpp?\.?\s*(\d+(?:\s*[-–,]\s*\d+)*)\)?$/i.exec(text);
  return {...raw,text,book:match ? match[1].trim() : text,...(match ? {page:match[2].replace(/\s*,\s*/g,', ')} : {})};
};
const explicitReferences = source => {
  if (Array.isArray(source)) return source.flatMap(explicitReferences);
  if (source && typeof source === 'object') {
    if (source.book) {
      const pages=source.page ?? source.pages;
      return [{book:String(source.book),...(pages !== undefined ? {page:String(pages)} : {}),text:String(source.book)+(pages !== undefined ? ', p'+pages : '')}];
    }
    return [];
  }
  if (typeof source !== 'string' || /^Technetium|^Workbook\b/i.test(source)) return [];
  return source.split(';').map(part=>part.trim()).filter(part=>/\bpp?\.?\s*\d/i.test(part)).map(text=>asReference({text}));
};

/** Read-only source details already attached to a control (policies and quirks). */
export function getControlReference(control) {
  const references=explicitReferences(control?.source);
  return {references,provenance:typeof control?.source === 'string' ? control.source : undefined,
    note:references.length ? 'Rule references recorded for this control.' : 'No book/page recorded for this control.'};
}

/** Resolve by the control’s exact source domain, never by a global name match. */
export function getOptionReference(control, value=control?.value) {
  const option=control?.options?.find(option=>Object.is(option.value,value));
  const explicit=explicitReferences(option?.source);
  if (explicit.length) return {references:explicit,note:'Rule reference recorded for this option.'};
  if (!option) return {references:[],note:'This value is not in the current option catalogue; no book/page has been assigned.'};
  const field=OPTION_REFERENCE_INDEX.fields[control.field];
  if (!field) return {references:[],note:NO_REFERENCE};
  if (control.eligibility?.source !== field.formula) return {references:[],note:'The current option source does not match the recorded reference index; no book/page has been assigned.'};
  const entry=OPTION_REFERENCE_INDEX.scopes[field.scope]?.options[JSON.stringify(value)];
  if (entry?.ambiguous) return {references:[],note:'Several worksheet rows share this option name with different or missing sources. No unique book/page has been assigned.'};
  const recorded=entry?.references || [];
  const houseRule=recorded.find(reference=>/^(?:house|home)[\s-]?rules?$/i.test(reference.text));
  const references=recorded.filter(reference=>!/^(?:house|home)[\s-]?rules?$/i.test(reference.text)).map(asReference);
  if (houseRule && !references.length) return {references:[],note:'The worksheet marks this option as a house rule; no book/page is recorded.'};
  return {references,note:references.length ? INHERITED_REFERENCE : NO_REFERENCE};
}
`;

export function renderReferenceModule(index) {
  return '// Generated by scripts/generate-option-references.mjs from the pinned worksheet model.\n// Read-only provenance; do not use this index for construction calculations or eligibility.\nconst OPTION_REFERENCE_INDEX = '+JSON.stringify(index)+';\n'+HELPER;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index=buildReferenceIndex(WORKBOOK_MODEL,WORKBOOK_CONTROLS);
  await writeFile(new URL('../js/option-references.mjs',import.meta.url),renderReferenceModule(index));
  const records=Object.values(index.scopes).flatMap(scope=>Object.values(scope.options));
  console.log(JSON.stringify({controls:Object.keys(index.fields).length,scopes:Object.keys(index.scopes).length,referencedOptions:records.filter(record=>record.references?.length).length,ambiguousOptions:records.filter(record=>record.ambiguous).length}));
}
