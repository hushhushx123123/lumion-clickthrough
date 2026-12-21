// Writes data/screens.json: the final state of the clickthrough after every layer has loaded.
// One entry per screen occurrence, with page code, tags and the links a visitor can click.
import fs from 'node:fs';
import path from 'node:path';
import { open, ROOT } from './lib.js';

export async function collect(page) {
  return page.evaluate(() => {
    const out = { flows: [], mapGaps: (typeof MAP_GAPS !== 'undefined' ? MAP_GAPS : []).map(g => ({ id: g[0], kind: g[1], title: g[2], detail: g[3] })) };
    const ids = new Set(); D.flows.forEach(fl => fl.steps.forEach(s => ids.add(s.id)));
    const f0 = f, s0 = s;
    // Run each screen's draw once so late link fixes (Next screen, golden path, etc.) are applied, as in the real page
    D.flows.forEach((fl, i) => fl.steps.forEach((st, j) => { f = i; s = j; try { drawStep(); } catch (e) {} }));
    f = f0; s = s0;
    D.flows.forEach((fl, i) => {
      const steps = fl.steps.map((st, j) => {
        const L = window.LIVE && LIVE[st.id];
        const hot = (D.hot[st.id] || []).filter(a => a[4] !== st.id);
        const links = (L && L.l && L.l.length ? L.l.map(p => ({ label: p[0], to: p[1], via: 'live' })) : hot.map(a => ({ label: a[5], to: a[4], via: 'hot' })))
          .map(l => ({ ...l, exists: ids.has(l.to) }));
        const tg = (window.TAGS && TAGS.of) ? TAGS.of(st.id) : {};
        return { n: j + 1, code: pcAt(i, j), id: st.id, name: st.name, topic: st.topic, purpose: tg.p || '', source: tg.s || '', links };
      });
      out.flows.push({ index: i, group: fl.group, name: fl.name, steps });
    });
    out.untagged = (window.TAGS && TAGS.missing) ? TAGS.missing() : [];
    return out;
  });
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const { page, errors, close } = await open();
  const data = await collect(page);
  await close();
  if (errors.length) { console.error('Page errors:\n' + errors.join('\n')); process.exit(1); }
  const uniq = new Set(data.flows.flatMap(f => f.steps.map(s => s.id)));
  data.summary = { flows: data.flows.length, screenOccurrences: data.flows.reduce((a, f) => a + f.steps.length, 0), uniqueScreens: uniq.size };
  fs.writeFileSync(path.join(ROOT, 'data/screens.json'), JSON.stringify(data, null, 1) + '\n');
  console.log('data/screens.json', JSON.stringify(data.summary), 'untagged:', data.untagged.length);
}
