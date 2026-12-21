// Tells you what to change in the plan doc after the clickthrough changed.
// It compares data/screens.json (current) with data/plan-synced.json (the state the doc was last brought in line with).
//   node tools/drift.js                 report
//   node tools/drift.js --mark-synced   record the current state as "doc is up to date"
// The doc itself is a Claude Doc, so a Claude session applies the report as suggestions. No doc read is needed.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.js';

const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const cur = J('data/screens.json'), { slices, outsideSlices } = J('data/slices.json');
const PROP = 'Free trial · proposed';

const byCode = {}, byId = {};
cur.flows.forEach(f => f.steps.forEach(s => { byCode[s.code] = s; (byId[s.id] = byId[s.id] || []).push(s); }));
const proposed = [...new Set(cur.flows.filter(f => f.group === PROP).flatMap(f => f.steps.map(s => s.id)))];

if (process.argv.includes('--mark-synced')) {
  const codes = {};
  Object.values(slices).forEach(v => v.codes.forEach(c => { if (byCode[c]) codes[c] = { id: byCode[c].id, name: byCode[c].name, purpose: byCode[c].purpose, source: byCode[c].source }; }));
  [...outsideSlices.codes].forEach(c => { if (byCode[c]) codes[c] = { id: byCode[c].id, name: byCode[c].name, purpose: byCode[c].purpose, source: byCode[c].source }; });
  fs.writeFileSync(path.join(ROOT, 'data/plan-synced.json'), JSON.stringify({ syncedAt: new Date().toISOString().slice(0, 10), uniqueProposed: proposed.length, codes }, null, 1) + '\n');
  console.log('Marked synced:', Object.keys(codes).length, 'codes,', proposed.length, 'unique screens');
  process.exit(0);
}

const syn = fs.existsSync(path.join(ROOT, 'data/plan-synced.json')) ? J('data/plan-synced.json') : null;
const out = [];
const sliceOf = {}; Object.entries(slices).forEach(([k, v]) => v.codes.forEach(c => (sliceOf[c] = k)));

// 1. Codes in a slice that no longer exist, or now point to another screen
for (const [k, v] of Object.entries(slices)) for (const c of v.codes) {
  const now = byCode[c], was = syn && syn.codes[c];
  if (!now) out.push(`Slice ${k}: ${c}${was ? ' (' + was.name + ')' : ''} no longer exists. Remove or replace the line in the doc.`);
  else if (was && was.id !== now.id) out.push(`Slice ${k}: ${c} was "${was.name}", now "${now.name}". The code shifted: relink and rename.`);
  else if (was && was.name !== now.name) out.push(`Slice ${k}: ${c} renamed "${was.name}" > "${now.name}".`);
  else if (was && (was.purpose !== now.purpose || was.source !== now.source)) out.push(`Slice ${k}: ${c} tags changed (${was.purpose} / ${was.source} > ${now.purpose} / ${now.source}).`);
}
// 2. Screens in the proposed group that no slice lists (by any of their codes)
const sliced = id => (byId[id] || []).some(s => sliceOf[s.code] || outsideSlices.codes.includes(s.code));
for (const id of proposed) if (!sliced(id)) { const s = byId[id][0]; out.push(`Not in any slice: ${byId[id].map(x => x.code).join(' = ')} "${s.name}". Add it to a slice in data/slices.json and to the doc.`); }
// 3. Count
const stated = syn ? syn.uniqueProposed : null;
if (stated !== null && stated !== proposed.length) out.push(`Unique screens in scope: doc says ${stated}, the clickthrough has ${proposed.length}. Update the scope paragraph.`);

if (!syn) console.log('No plan-synced.json yet: run with --mark-synced once the doc matches.\n');
console.log(`Clickthrough: ${proposed.length} unique proposed screens, ${cur.flows.reduce((a, f) => a + f.steps.length, 0)} occurrences.`);
if (out.length) { console.log('\nDoc needs changes:\n- ' + out.join('\n- ')); process.exit(1); }
console.log('Doc is in line with the clickthrough.');
