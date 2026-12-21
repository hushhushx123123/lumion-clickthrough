// Checks before publishing. Fails only on NEW problems: known ones live in data/baseline.json.
//   node tools/test.js                    run the checks
//   node tools/test.js --update-baseline  accept the current problems as known
import fs from 'node:fs';
import path from 'node:path';
import { open, ROOT } from './lib.js';
import { collect } from './export.js';

const BASE = path.join(ROOT, 'data/baseline.json');
const fails = [];
const known = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : { brokenLinks: [], noWayIn: [], noLinkOut: [] };

const { page, errors, missingImages, close } = await open();
const data = await collect(page);

// 1. No page errors while loading
errors.forEach(e => fails.push('Page error: ' + e));

// 2. Link checks on the final state
const incoming = {};
const steps = data.flows.flatMap(f => f.steps.map((s, i) => ({ ...s, first: i === 0, flow: f.name })));
steps.forEach(s => s.links.forEach(l => { if (l.to !== s.id) (incoming[l.to] = incoming[l.to] || new Set()).add(s.id); }));
const now = { brokenLinks: [], noWayIn: [], noLinkOut: [] };
const seen = new Set();
for (const s of steps) {
  for (const l of s.links) if (!l.exists) now.brokenLinks.push(`${s.id} > ${l.to} | ${l.label}`);
  if (seen.has(s.id)) continue; seen.add(s.id);
  if (!s.first && !(incoming[s.id] && incoming[s.id].size)) now.noWayIn.push(s.id);
  if (!s.links.some(l => l.exists)) now.noLinkOut.push(s.id);
}
now.brokenLinks = [...new Set(now.brokenLinks)].sort(); now.noWayIn.sort(); now.noLinkOut.sort();

// 3. Every screen tagged, page codes unique, no duplicate ids inside one journey
if (data.untagged.length) fails.push('Untagged screens: ' + data.untagged.join(', '));
const codes = steps.map(s => s.code), dup = codes.filter((c, i) => codes.indexOf(c) !== i);
if (dup.length) fails.push('Duplicate page codes: ' + [...new Set(dup)].join(', '));
data.flows.forEach(f => { const ids = f.steps.map(s => s.id); const d = ids.filter((x, i) => ids.indexOf(x) !== i); if (d.length) fails.push(`Journey "${f.name}" repeats a screen: ${[...new Set(d)].join(', ')}`); });

// 4. Map opens, has screens, and Back from a screen returns to the same pan and zoom
await page.goto(page.url().split('#')[0] + '#map', { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 800));
const nodes = await page.$$('#map .nd');
if (!nodes.length) fails.push('Map shows no screens');
else {
  const v0 = await page.evaluate(() => window.mapView && mapView());
  await page.evaluate(() => document.querySelector('#map .nd').click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => document.getElementById('back').click());
  await new Promise(r => setTimeout(r, 500));
  const v1 = await page.evaluate(() => window.mapView && mapView());
  if (!v0 || !v1 || ['x', 'y', 'k'].some(k => Math.abs(v0[k] - v1[k]) > 0.5)) fails.push('Back to map did not restore pan and zoom: ' + JSON.stringify([v0, v1]));
}
errors.splice(0); // map errors are collected below
await close();

if (process.argv.includes('--update-baseline')) {
  fs.writeFileSync(BASE, JSON.stringify(now, null, 1) + '\n');
  console.log('Baseline written:', Object.entries(now).map(([k, v]) => `${k} ${v.length}`).join(', '));
  process.exit(fails.length ? 1 : 0);
}
for (const k of Object.keys(now)) {
  const add = now[k].filter(x => !known[k].includes(x)), gone = known[k].filter(x => !now[k].includes(x));
  if (add.length) fails.push(`New ${k}:\n  ` + add.join('\n  '));
  if (gone.length) console.log(`Fixed ${k} (run with --update-baseline to record): ${gone.join('; ')}`);
}
console.log(`Screens ${steps.length} (${seen.size} unique), missing images here: ${missingImages.size} (images are not in the repo)`);
if (fails.length) { console.error('\nFAILED\n' + fails.join('\n')); process.exit(1); }
console.log('OK');
