// Shared helper: open the clickthrough in headless Chrome and read the model the page itself builds.
const path = require('path');
const { chromium } = require('playwright');
const PAGE = 'file://' + path.resolve(__dirname, '..', 'index.html');
exports.withPage = async function (fn) {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  try {
    await p.goto(PAGE);
    await p.waitForTimeout(2500);
    await p.click('#mapbtn');
    await p.waitForTimeout(1500);
    return await fn(p, errors);
  } finally { await b.close(); }
};
