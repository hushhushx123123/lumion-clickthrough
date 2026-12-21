#!/usr/bin/env node
// Reads the plan doc tabs (saved Docs-tool results or raw xml) and writes doc-screens.json: every "T1-04 Download page" line.
// Doc rule: what the doc says today = text with <ins> left out and <del> kept; a block with suggest=ins is left out too.
// Usage: node tools/doc-parse.js "Dev scope=path1.json" "Event tracking=path2.json" ...
const fs = require('fs'), path = require('path');
function xmlOf(file) {
  const raw = fs.readFileSync(file, 'utf8');
  let m = raw.trim();
  if (m.startsWith('<doc')) return m;
  const j = JSON.parse(m);
  const parts = Array.isArray(j) ? j.map(x => x.text || '') : [m];
  for (const t of parts) { try { const o = JSON.parse(t); if (o.data && o.data.xml) return o.data.xml; } catch (e) {} }
  throw new Error('no doc xml in ' + file);
}
const ent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
function lines(xml) {
  xml = xml.replace(/<(\w+)\b[^>]*suggest=['"]ins['"][^>]*>[\s\S]*?<\/\1>/g, ''); // whole inserted blocks
  xml = xml.replace(/<ins\b[^>]*>[\s\S]*?<\/ins>/g, '');
  const out = [];
  for (const m of xml.matchAll(/<paragraph\b[^>]*>([\s\S]*?)<\/paragraph>/g)) {
    out.push(ent(m[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim());
  }
  return out;
}
const res = []; const sources = []; const qrefs = [];
for (const a of process.argv.slice(2)) {
  const i = a.indexOf('='); const tab = a.slice(0, i), file = a.slice(i + 1);
  for (const l of lines(xmlOf(file))) {
    for (const q of l.matchAll(/\bQ-[a-z0-9_]+-\d{2}\b/gi)) qrefs.push({ tab, id: q[0] });
    const m = l.match(/^(T\d+-\d{2})\s+(.+)$/);
    if (m) res.push({ tab, code: m[1], title: m[2] });
  }
  sources.push(tab);
}
fs.writeFileSync(path.join(__dirname, '..', 'doc-screens.json'), JSON.stringify({ tabs: sources, screens: res, questionRefs: qrefs }, null, 1) + '\n');
console.log('doc-screens.json:', res.length, 'screen lines,', qrefs.length, 'question ids from', sources.join(', '));
