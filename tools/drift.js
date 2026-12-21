#!/usr/bin/env node
// Drift check: manifest.json (code) against doc-screens.json (plan doc) and against sync.json (last confirmed state).
// Hard errors (exit 1): the doc names a code that does not exist, a title that differs, or a screen is missing from the Dev scope tab.
// Doc impact (exit 1 until acknowledged): tags, links, questions or rules changed since the last sync.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const rd = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const norm = s => s.toLowerCase().replace(/\([^)]*\)/g, '').replace(/^mac or phone:\s*/, '').replace(/[“”"’']/g, '').replace(/\s+/g, ' ').trim();
// Flows the doc leaves out of its main screen list on purpose (the doc says: T5 adds 4 more screens). Change here if that changes.
const OUT_OF_LIST = /^T5-/;
const man = rd('manifest.json'), doc = rd('doc-screens.json');
let sync = null; try { sync = rd('sync.json'); } catch (e) {}
let qreg = null; try { qreg = rd('qids.json'); } catch (e) {}
const byCode = {}; man.screens.forEach(s => { byCode[s.code] = s; s.alias.forEach(a => byCode[a] = s); });
const errors = [], impact = [];
for (const d of doc.screens) {
  const s = byCode[d.code];
  if (!s) { errors.push(`${d.tab}: ${d.code} "${d.title}" does not exist in the clickthrough (codes shift when screens are inserted)`); continue; }
  const a = norm(d.title), b = norm(s.name);
  if (a !== b && !b.startsWith(a) && !a.startsWith(b)) errors.push(`${d.tab}: ${d.code} is "${d.title}" in the doc but "${s.name}" in the clickthrough`);
}
const inScope = new Set(doc.screens.filter(d => d.tab === 'Dev scope').map(d => (byCode[d.code] || {}).id));
for (const s of man.screens) if (!inScope.has(s.id) && !OUT_OF_LIST.test(s.code)) errors.push(`Dev scope: ${s.code} "${s.name}" is in the clickthrough but not listed in the doc`);
if (sync) {
  const prev = {}; sync.screens.forEach(s => prev[s.id] = s);
  for (const s of man.screens) {
    const p = prev[s.id];
    if (!p) { impact.push(`${s.code} ${s.name}: new screen`); continue; }
    if (p.code !== s.code) impact.push(`${s.name}: code moved ${p.code} -> ${s.code}`);
    if (p.name !== s.name) impact.push(`${s.code}: renamed "${p.name}" -> "${s.name}"`);
    if (p.purpose !== s.purpose || p.source !== s.source) impact.push(`${s.code} ${s.name}: tag ${p.purpose}/${p.source} -> ${s.purpose}/${s.source}`);
    if (p.linksHash !== s.linksHash) impact.push(`${s.code} ${s.name}: links changed`);
    if (!qreg && p.questionsHash !== s.questionsHash) impact.push(`${s.code} ${s.name}: questions changed (answered, added or removed)`);
    if (p.rulesHash !== s.rulesHash) impact.push(`${s.code} ${s.name}: rules changed`);
  }
  const now = new Set(man.screens.map(s => s.id));
  for (const p of sync.screens) if (!now.has(p.id)) impact.push(`${p.code} ${p.name}: screen removed`);
} else impact.push('no sync.json yet: run "node tools/sync.js" once the doc has been checked');
// Question ids: the doc may only mention ids that exist; a retired id (answered or removed) needs the doc to record the answer.
if (qreg) {
  const unreg = man.screens.some(s => s.questionIds.includes(null));
  if (unreg) impact.push('page questions without an id: run "node tools/qids.js"');
  for (const r of (doc.questionRefs || [])) { const q = qreg.questions[r.id.replace(/^q/, 'Q')]; if (!q) errors.push(`${r.tab}: ${r.id} is not a known question id`); else if (q.status === 'retired') impact.push(`${r.tab}: still mentions ${r.id}, which is closed (${q.text.slice(0, 60)}...)`); }
  if (sync && sync.questions) {
    for (const [id, q] of Object.entries(qreg.questions)) {
      const was = sync.questions[id];
      if (!was) impact.push(`${id}: new question (${q.text.slice(0, 70)})`);
      else if (was !== q.status) impact.push(`${id}: ${was} -> ${q.status}, record the answer in the doc (${q.text.slice(0, 70)})`);
    }
  }
}
console.log(`Hard errors: ${errors.length}`); errors.slice(0, 60).forEach(e => console.log('  ' + e));
console.log(`Doc impact since last sync: ${impact.length}`); impact.slice(0, 60).forEach(e => console.log('  ' + e));
process.exit(errors.length || impact.length ? 1 : 0);
