// Checks that every image the screens need is either already published (data/images.txt) or present locally in live/.
// Images are not stored in git. Add a new image to live/ locally, run this, then publish: it will be sent with the code.
//   node tools/images.js            report
//   node tools/images.js --accept   after a publish, add the local images to data/images.txt
import fs from 'node:fs';
import path from 'node:path';
import { open, ROOT } from './lib.js';

const LIST = path.join(ROOT, 'data/images.txt');
const published = new Set(fs.readFileSync(LIST, 'utf8').split('\n').filter(Boolean));
const local = new Set();
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== '.git') walk(p); } else if (/\.(jpg|webp|png)$/.test(e.name)) local.add(path.relative(ROOT, p).split(path.sep).join('/')); } })(ROOT);

if (process.argv.includes('--accept')) {
  const all = new Set([...published, ...local]);
  fs.writeFileSync(LIST, [...all].sort().join('\n') + '\n');
  console.log('data/images.txt now lists', all.size, 'images');
  process.exit(0);
}

const { page, close } = await open();
const refs = await page.evaluate(() => {
  const ids = new Set(); D.flows.forEach(f => f.steps.forEach(s => ids.add(s.id)));
  const need = {}; const add = (p, id) => { (need[p] = need[p] || new Set()).add(id); };
  for (const id of ids) {
    add(src(id), id);
    const L = window.LIVE && LIVE[id];
    if (L && L.h) for (const m of (L.h.match(/live\/[\w\-\/.]+\.(?:jpg|webp|png)/g) || [])) add(m, id);
  }
  return Object.fromEntries(Object.entries(need).map(([k, v]) => [k, [...v]]));
});
await close();

const missing = Object.keys(refs).filter(p => p.startsWith('live/') && !published.has(p) && !local.has(p));
const newLocal = [...local].filter(p => !published.has(p));
console.log(`Images referenced: ${Object.keys(refs).length}. Published: ${published.size}. New local: ${newLocal.length}.`);
if (newLocal.length) console.log('New or changed local images to publish:\n  ' + newLocal.join('\n  '));
if (missing.length) { console.error('\nMISSING images (screen > file):\n  ' + missing.map(p => `${refs[p].join(', ')} > ${p}`).join('\n  ')); process.exit(1); }
console.log('OK');
