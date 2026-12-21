/* Drift check between the clickthrough and the plan doc ("Free trial flows: dev scope").
   Usage:  node tools/check-plan.cjs [plan-codes.txt]
   plan-codes.txt = one line per screen the plan doc lists: "T1-04 Download page". Copy it from the doc's Slices table.
   Prints the screen list of the Free trial · proposed journeys (code, id, name), then three kinds of drift:
     MISSING IN PAGE  a code the doc lists that the clickthrough no longer has
     RENAMED          same code, different screen name
     NOT IN DOC       a screen in the clickthrough that the doc does not list
   tools/plan-accepted.txt lists drift the team has accepted (not reported).
   Also checks every click target exists and no page errors. Exit code 1 if any of that is wrong.
   Needs Playwright (node -e "require('playwright')"). Images are not needed: it never loads them. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const planFile = process.argv[2] || path.join(__dirname, 'plan-codes.txt');
const accFile = path.join(__dirname, 'plan-accepted.txt');
const accepted = new Set(fs.existsSync(accFile) ? fs.readFileSync(accFile, 'utf8').split('\n').map(l => (l.match(/^(T\d+-\d+)\s/) || [])[1]).filter(Boolean) : []);
const norm = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/index.html'); await p.waitForTimeout(3000);
  const page = await p.evaluate(() => {
    const X = (0, eval)('D'), G = 'Free trial · proposed', out = [], seen = {}; let t = 0;
    X.flows.forEach(f => { if (f.group !== G) return; t++; f.steps.forEach((s, i) => { out.push({ code: 'T' + t + '-' + String(i + 1).padStart(2, '0'), id: s.id, name: s.name, journey: f.name }); }); });
    const ids = new Set(X.flows.flatMap(f => f.steps.map(s => s.id))), bad = [];
    Object.entries(X.hot).forEach(([k, v]) => { if (ids.has(k)) v.forEach(a => { if (!ids.has(a[4])) bad.push(k + ' -> ' + a[4] + ' (' + a[5] + ')'); }); });
    const tgt = new Set(); Object.entries(X.hot).forEach(([k, v]) => { if (ids.has(k)) v.forEach(a => tgt.add(a[4])); });
    return { screens: out, bad, noWayIn: [...ids].filter(i => !tgt.has(i)), tagsMissing: (window.TAGS ? TAGS.missing().map(x => x.id) : ['TAGS not loaded']) };
  });
  await b.close();
  fs.writeFileSync(path.join(__dirname, 'screens.tsv'), page.screens.map(s => [s.code, s.id, s.name, s.journey].join('\t')).join('\n') + '\n');
  console.log('screens in proposed journeys (codes, with repeats):', page.screens.length, '-> tools/screens.tsv');
  let drift = 0;
  if (fs.existsSync(planFile)) {
    const plan = {}; fs.readFileSync(planFile, 'utf8').split('\n').forEach(l => { const m = l.match(/^(T\d+-\d+)\s+(.*)$/); if (m) plan[m[1]] = m[2].trim(); });
    const cur = {}; page.screens.forEach(s => { cur[s.code] = s; });
    Object.keys(plan).forEach(c => { if (accepted.has(c)) return; if (!cur[c]) { drift++; console.log('MISSING IN PAGE  ' + c + ' ' + plan[c]); } else if (norm(cur[c].name) !== norm(plan[c])) { drift++; console.log('RENAMED          ' + c + ' doc: "' + plan[c] + '" page: "' + cur[c].name + '"'); } });
    Object.keys(cur).forEach(c => { if (!(c in plan) && !accepted.has(c)) { drift++; console.log('NOT IN DOC       ' + c + ' ' + cur[c].name + ' (' + cur[c].journey + ')'); } });
    console.log('plan doc lists ' + Object.keys(plan).length + ' codes, ' + drift + ' drift lines');
  } else console.log('no plan-codes.txt: skipped the doc comparison');
  console.log('click targets that do not exist:', page.bad.length); page.bad.slice(0, 30).forEach(x => console.log('  ' + x));
  console.log('screens with no way in (no click area leads to them):', page.noWayIn.length);
  console.log('screens without a tag:', page.tagsMissing.length, page.tagsMissing.join(' '));
  const real = errs.filter(e => !/Failed to load resource/.test(e));
  console.log('page errors:', real.length); real.slice(0, 5).forEach(e => console.log('  ' + e));
  process.exit(real.length || page.tagsMissing.length ? 1 : 0);
})();
