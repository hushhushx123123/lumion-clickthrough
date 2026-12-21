// Shared helpers: static server + headless Chrome. No images are needed for the checks.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

export function chromePath() {
  const c = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].filter(Boolean);
  const p = c.find(x => fs.existsSync(x));
  if (!p) throw new Error('Chrome not found. Set CHROME=/path/to/chrome');
  return p;
}

export function serve() {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const u = decodeURIComponent(q.url.split('?')[0]);
      const f = path.join(ROOT, u === '/' ? 'index.html' : u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(r);
    }).listen(0, '127.0.0.1', () => res({ server: s, url: 'http://127.0.0.1:' + s.address().port + '/' }));
  });
}

// Opens the page. Missing images (404 on .jpg/.webp/.png) are counted, not treated as errors.
export async function open(hash = '') {
  const { server, url } = await serve();
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1500, height: 1000 });
  const errors = [], missingImages = new Set();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) { const u = r.url(); if (/\.(jpg|webp|png)$/.test(u)) missingImages.add(u); else if (!/favicon/.test(u)) errors.push('http ' + r.status() + ' ' + u); } });
  await page.goto(url + (hash ? '#' + hash : ''), { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 300));
  const close = async () => { await browser.close(); server.close(); };
  return { page, errors, missingImages, close };
}
