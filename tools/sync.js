#!/usr/bin/env node
// Records that the plan doc matches the clickthrough. Refuses while the drift check has hard errors.
// Usage: node tools/sync.js <doc revision or note>   (run after tools/manifest.js and tools/doc-parse.js)
const fs = require('fs'), path = require('path'), cp = require('child_process');
const root = path.join(__dirname, '..');
const r = cp.spawnSync('node', [path.join(__dirname, 'drift.js')], { encoding: 'utf8' });
const hard = /Hard errors: (\d+)/.exec(r.stdout);
if (!hard || hard[1] !== '0') { console.log(r.stdout); console.error('Not syncing: fix the hard errors first.'); process.exit(1); }
const man = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const keep = ['code', 'name', 'id', 'purpose', 'source', 'linksHash', 'questionsHash', 'rulesHash'];
let qs = {}; try { const r = JSON.parse(fs.readFileSync(path.join(root, 'qids.json'), 'utf8')); Object.entries(r.questions).forEach(([id, q]) => qs[id] = q.status); } catch (e) {}
const out = { syncedAt: new Date().toISOString().slice(0, 10), docNote: process.argv[2] || '', questions: qs, screens: man.screens.map(s => Object.fromEntries(keep.map(k => [k, s[k]]))) };
fs.writeFileSync(path.join(root, 'sync.json'), JSON.stringify(out, null, 1) + '\n');
console.log('sync.json written for', out.screens.length, 'screens');
