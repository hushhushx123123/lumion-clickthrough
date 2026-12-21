#!/usr/bin/env node
// Pre-publish check: page errors, broken links, "No way in" gaps against the saved baseline (tools/baseline.json).
// Usage: node tools/check.js [--update-baseline]
const fs = require('fs'), path = require('path');
const { withPage } = require('./lib');
const bf = path.join(__dirname, 'baseline.json');
withPage(async (p, errors) => {
  const r = await p.evaluate(() => {
    const M = __mapModel(), ns = M.nodes.filter(n => n.type !== 'check');
    return {
      broken: ns.flatMap(n => n.out.filter(e => e.kind === 'bad').map(e => `${n.id} -> ${e.missing} (${e.label}) [${n.code} ${n.name}]`)),
      noWayIn: ns.filter(n => n.noway).map(n => `${n.id} [${n.code} ${n.name}]`),
      untagged: TAGS.missing().length,
    };
  });
  if (process.argv.includes('--update-baseline')) { fs.writeFileSync(bf, JSON.stringify({ note: 'Known gaps keyed by screen id (codes shift). Only NEW ones fail the check.', noWayIn: r.noWayIn, broken: r.broken }, null, 1) + '\n'); console.log('baseline updated:', r.noWayIn.length, 'no-way-in,', r.broken.length, 'broken'); return; }
  const B = fs.existsSync(bf) ? JSON.parse(fs.readFileSync(bf, 'utf8')) : { noWayIn: [], broken: [] };
  const key = x => x.replace(/ \[.*$/, ''), base = B.noWayIn.map(key), baseB = B.broken.map(x => x.replace(/ \[.*$/, ''));
  const bad = [];
  errors.forEach(e => bad.push('page error: ' + e));
  r.broken.filter(x => !baseB.includes(key(x))).forEach(e => bad.push('new broken link: ' + e));
  r.noWayIn.filter(x => !base.includes(key(x))).forEach(x => bad.push('new "No way in": ' + x));
  if (r.untagged) bad.push(r.untagged + ' screens have no tag');
  console.log(bad.length ? 'FAIL\n  ' + bad.join('\n  ') : `OK (known and unchanged: ${r.noWayIn.length} "No way in", ${r.broken.length} broken links)`);
  process.exit(bad.length ? 1 : 0);
});
