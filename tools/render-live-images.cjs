/* Makes the pictures for drawn (LIVE) screens that have none yet. The page sizes every screen from its picture.
   Usage: node tools/render-live-images.cjs <out-dir> [id ...]     (no ids = every LIVE screen missing from tools/artifact-images.txt)
   Writes <out-dir>/live/img/<id>.webp at 1440 x the screen's height. Publish them with the code, then add them to tools/artifact-images.txt.
   Needs python3 with Pillow for the webp step. Never open the pictures: measure them. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), out = path.resolve(process.argv[2] || '/tmp/live-images');
const have = new Set(fs.readFileSync(path.join(__dirname, 'artifact-images.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#'));
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('file://' + root + '/index.html'); await p.waitForTimeout(3000);
  let ids = process.argv.slice(3);
  const all = await p.evaluate(() => { const L = (0, eval)('LIVE'), s = (0, eval)('src'); return Object.keys(L).map(i => ({ id: i, src: s(i), H: L[i].H || 978, h: L[i].h })).filter(x => x.h); });
  if (!ids.length) ids = all.filter(x => !have.has(x.src)).map(x => x.id);
  fs.mkdirSync(path.join(out, 'live/img'), { recursive: true });
  for (const id of ids) {
    const x = all.find(y => y.id === id); if (!x) { console.log('no drawn screen', id); continue; }
    await p.setViewportSize({ width: 1440, height: Math.min(x.H, 4000) }); await p.setContent(x.h); await p.waitForTimeout(300);
    const png = path.join(out, id + '.png'); await p.screenshot({ path: png, clip: { x: 0, y: 0, width: 1440, height: Math.min(x.H, 4000) } });
    const dst = path.join(out, x.src);
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],"WEBP",quality=88)', png, dst]);
    console.log('wrote', dst, fs.statSync(dst).size, 'bytes');
  }
  await b.close();
})();
