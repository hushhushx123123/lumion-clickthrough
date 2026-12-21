#!/usr/bin/env node
// Writes manifest.json: one row per screen on the journey map (group "Free trial · proposed"), read from the page itself.
// Codes (T1-04 ...) are positional, so they shift when screens are inserted. The stable key is the screen id.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { withPage } = require('./lib');
const reg = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'qids.json'), 'utf8')); } catch (e) { return null; } })();
const h = s => crypto.createHash('sha256').update(String(s)).digest('hex').slice(0, 10);
async function build() {
  return withPage(async (p, errors) => {
    const screens = await p.evaluate(() => {
      const M = __mapModel();
      return M.nodes.filter(n => n.type !== 'check').map(n => {
        const t = D.topics[n.topic] || {};
        return {
          code: n.code, alias: n.alias || [], id: n.id, name: n.name, topic: n.topic || '',
          purpose: n.tag.p, source: n.tag.s,
          links: n.out.filter(e => e.kind !== 'auto').map(e => ({ label: e.label, to: e.to ? e.to.id : (e.outside || e.missing), kind: e.kind })),
          questions: t.questions || [], rules: t.rules || [],
          gaps: n.gaps.map(g => g.title),
        };
      });
    });
    screens.forEach(s => {
      // Question ids come from qids.json (kept by tools/qids.js); a question with no id yet shows as null.
      s.questionIds = s.questions.map(q => { const e = reg && Object.entries(reg.questions).find(([id, v]) => v.topic === s.topic && v.status === 'open' && v.text === q); return e ? e[0] : null; });
      s.questionsHash = h(JSON.stringify(s.questions));
      s.rulesHash = h(JSON.stringify(s.rules));
      s.linksHash = h(JSON.stringify(s.links));
      delete s.rules; // keep the file small; the hash is enough to see that a rule changed
    });
    return { generated: 'by tools/manifest.js', count: screens.length, errors, screens };
  });
}
module.exports = build;
if (require.main === module) build().then(m => {
  fs.writeFileSync(path.join(__dirname, '..', 'manifest.json'), JSON.stringify(m, null, 1) + '\n');
  console.log('manifest.json:', m.count, 'screens,', m.errors.length, 'page errors');
  process.exit(m.errors.length ? 1 : 0);
});
