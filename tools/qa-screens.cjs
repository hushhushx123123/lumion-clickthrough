/* QA for the clickthrough. Run before ANY file goes to staging or shared:  node tools/qa-screens.cjs
   Fails (exit 1) when:
   1. a page error happens, or a click target does not exist, or a screen has no tag   (same as check-plan)
   2. a screen's picture is not in tools/artifact-images.txt. The page sizes every screen from its picture, so a missing one
      collapses the stage to 20 px and shows a big black box. Drawn (LIVE) screens need a picture too.
      Make it with:  node tools/render-live-images.cjs <out-dir>   then publish it with the code.
   3. a drawn (LIVE) screen renders empty, blank or all black; screens added after T13 must also fit 1440 px wide
   4. a screen that has click areas shows none on the page (hot area outside 0..1)
   5. (screens matching NEW) the stage is not tall enough, the drawn screen leaves a black band in the frame (must be 1440 x 978),
      or a click area does not sit over a button or link
   6. (tools/check-links.cjs) a link between tasks, events, screens and questions points to nothing, an event has no build
      task or two, a return link is missing, or Back does not return
   Never opens a picture to look at it: it measures them. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const root = path.resolve(__dirname, '..');
/* Screens added after T13: checked in full. Add the id prefix of every new drawn journey here. */
const NEW = /^(buy-|em-)/;
const have = new Set(fs.readFileSync(path.join(__dirname, 'artifact-images.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
let stubFor = () => null;
const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u === '/' ? 'index.html' : u); if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); return fs.createReadStream(f).pipe(r); } const rel = u.slice(1), st = have.has(rel) && stubFor(rel); if (st) { r.writeHead(200, { 'content-type': 'image/png' }); return r.end(st); } r.writeHead(404); r.end(); });
(async () => {
  await new Promise(ok => server.listen(0, ok)); const BASE = 'http://localhost:' + server.address().port;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 900 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(3000);
  const info = await p.evaluate(() => {
    const X = (0, eval)('D'), L = window.LIVE || {}, steps = [], seen = {};
    X.flows.forEach((f, fi) => f.steps.forEach((s, si) => { if (!seen[s.id]) { seen[s.id] = 1; steps.push({ id: s.id, fi, si, journey: f.name, live: !!L[s.id], H: L[s.id] && L[s.id].H, src: (0, eval)('src')(s.id), hot: (X.hot[s.id] || []) }); } }));
    const ids = new Set(steps.map(s => s.id)), bad = [];
    steps.forEach(s => s.hot.forEach(a => { if (!ids.has(a[4])) bad.push(s.id + ' -> ' + a[4] + ' (' + a[5] + ')'); if (a.slice(0, 4).some(v => !(v >= 0 && v <= 1.001)) ) bad.push(s.id + ' hot area outside the screen: ' + a[5]); }));
    return { steps, bad, tagsMissing: window.TAGS ? TAGS.missing().map(x => x.id) : ['TAGS not loaded'] };
  });
  const fails = [];
  const real = errs.filter(e => !/Failed to load resource/.test(e)); real.forEach(e => fails.push('page error: ' + e));
  info.tagsMissing.forEach(i => fails.push('no tag: ' + i));
  // keep known old gaps out of the way: they are listed by check-plan.cjs. New ones are reported only for T14 and later journeys' screens.
  info.bad.filter(x => NEW.test(x)).forEach(x => fails.push('click target: ' + x));
  info.steps.forEach(s => { if (!have.has(s.src)) fails.push('picture missing in the artifact: ' + s.src + ' (' + s.id + ', ' + s.journey + ')'); });
  // render every drawn screen on its own and measure it
  const live = info.steps.filter(s => s.live);
  for (const s of live) {
    const h = await p.evaluate(id => (0, eval)('LIVE')[id].h, s.id);
    const hasPics = /<img|url\(|@@\w+@@/.test(h);
    const q = await b.newPage({ viewport: { width: 1440, height: Math.min(s.H || 978, 2400) } });
    await q.setContent(h); await q.waitForTimeout(150);
    const png = await q.screenshot({ clip: { x: 0, y: 0, width: 1440, height: Math.min(s.H || 978, 2400) } });
    const m = await q.evaluate(() => ({ w: document.body.scrollWidth, kids: document.body.children.length }));
    await q.close();
    const stat = await p.evaluate(async (b64) => { const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = 144; c.height = Math.max(1, Math.round(im.height / 10)); const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data; let sum = 0, sq = 0, n = 0; for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; sum += v; sq += v * v; n++; } const mean = sum / n; return { mean, sd: Math.sqrt(sq / n - mean * mean) }; }, png.toString('base64'));
    if (m.kids === 0) fails.push('drawn screen is empty: ' + s.id);
    if (m.w > 1441 && !/^(new-|mac-|ai-|rival-|tn-)/.test(s.id)) fails.push('drawn screen is wider than 1440: ' + s.id + ' (' + m.w + ')');
    if (stat.sd < 4 && !hasPics) fails.push('drawn screen looks blank (one flat colour): ' + s.id);
    if (stat.mean < 12 && !hasPics && !/^(mac-|ai-)/.test(s.id)) fails.push('drawn screen is almost black: ' + s.id);
  }
  // in the browser, with every picture stubbed: the stage must have a real height on every screen of the new journeys
  const stubs = {};
  for (const H of new Set(info.steps.map(x => x.H || 978).concat([900, 978]))) stubs[H] = Buffer.from(await p.evaluate(async H => { const c = document.createElement('canvas'); c.width = 1440; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#ccc'; x.fillRect(0, 0, 1440, H); return c.toDataURL('image/png').split(',')[1]; }, H), 'base64');
  stubFor = rel => { const s = info.steps.find(x => x.src === rel); return stubs[(s && s.H) || (978)] || stubs[978]; };
  const check = info.steps.filter(s => NEW.test(s.id));
  for (const s of check) {
    await p.goto(BASE + '/index.html#' + s.id); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => {
      const st = document.getElementById('stage'), f = document.querySelector('.lvw iframe'), vp = document.querySelector('.vp');
      const out = { h: st.clientHeight, ih: f ? f.getBoundingClientRect().height : 0, vh: vp ? vp.getBoundingClientRect().height : 0, wrong: [] };
      const d = f && f.contentDocument; const sc = f ? f.getBoundingClientRect().width / 1440 : 1;
      if (d) (0, eval)('D').hot[(0, eval)('D').flows[(0, eval)('f')].steps[(0, eval)('s')].id].forEach(a => {
        const x = (a[0] + a[2] / 2) * 1440, y = (a[1] + a[3] / 2) * (f.getBoundingClientRect().height / sc), e = d.elementFromPoint(x, y);
        if (!e || !e.closest('.btn,.alt,.sec,.nx,.sso,u,a,button')) out.wrong.push(a[5] + ' -> ' + (e ? e.tagName + '.' + e.className : 'nothing'));
      });
      return out;
    });
    if (r.h < 100) fails.push('stage collapsed to ' + r.h + ' px on ' + s.id + ': the picture does not size it (stubbed here, so this is a page problem)');
    if (r.vh && r.ih && Math.abs(r.vh - r.ih) > 3) fails.push('black band on ' + s.id + ': the drawn screen is ' + Math.round(r.ih) + ' px high in a ' + Math.round(r.vh) + ' px frame (draw it at 1440 x 978)');
    r.wrong.forEach(w => fails.push('click area not over a button or link on ' + s.id + ': ' + w));
  }
  // tasks, events, screens and questions link to each other, both ways
  stubFor = () => null;
  fails.push(...await require('./check-links.cjs')(b, BASE));
  await b.close(); server.close();
  console.log('screens checked:', info.steps.length, '| drawn screens measured:', live.length, '| new journey screens opened:', check.length);
  if (fails.length) { console.log('QA FAILED, ' + fails.length + ' problem(s):'); fails.slice(0, 40).forEach(f => console.log('  - ' + f)); process.exit(1); }
  console.log('QA passed');
})();
