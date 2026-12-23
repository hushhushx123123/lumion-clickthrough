/* Link check: tasks, events, screens and questions must link to each other, both ways. Run by tools/qa-screens.cjs.
   Fails when a link points to nothing, an event has no build task or two, or a return link is missing.
   The page gets a stand-in database with one owner on a task and one event added on the page, so those are covered too. */
const STUB = `window.__DB={'settings/mptasks':{web:{owner:'Test owner',st:'doing'}},'settings/events':{rows:{'n-T1-05':{e:['added_in_test'],to:'Mixpanel'}}}};window.__SUB=[];
window.claude={use:async k=>k==='user'?{isOwner:async()=>true}:{doc:p=>({set:async v=>{__DB[p]=v;__SUB.forEach(f=>f())},delete:async()=>{delete __DB[p];__SUB.forEach(f=>f())}}),
collection:c=>({onSnapshot:fn=>{const f=()=>fn({docs:Object.keys(__DB).filter(p=>p.startsWith(c+'/')).map(p=>({id:p.slice(c.length+1),data:()=>__DB[p]})),metadata:{fromCache:false}});__SUB.push(f);setTimeout(f,50)}})}};`;

module.exports = async function checkLinks(browser, BASE) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }), fails = [], errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(STUB);
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(3000);
  const out = await p.evaluate(async () => {
    const P = window.PLAN, U = window.REGUI, fails = [], wait = () => new Promise(ok => setTimeout(ok, 120));
    const fail = m => { if (!fails.includes(m)) fails.push(m); };
    const panel = () => document.getElementById('panel');
    const events = P.rows(), tasks = P.tracking(), rows = U.rows(), codes = new Set(rows.map(r => r.code));
    const qids = new Set(window.QDATA.questions.map(q => q.id));
    let links = 0;
    /* every link on what is showing now must lead somewhere */
    const sweep = (where, root) => (root || panel()).querySelectorAll('a[href^="#"],button[data-ev]').forEach(a => {
      links++;
      const d = a.dataset;
      if (d.addr) { if (!U.resolve(d.addr)) fail(where + ': link to nothing #' + d.addr); }
      else if (d.go) { if (!codes.has(d.go)) fail(where + ': no screen ' + d.go); }
      else if (d.evl || d.ev) { if (!events.some(v => v.key === (d.evl || d.ev))) fail(where + ': no event ' + (d.evl || d.ev)); }
      else if (d.q) { if (!qids.has(d.q)) fail(where + ': no question ' + d.q); }
      else if (!d.qscr && !U.resolve(a.getAttribute('href').slice(1))) fail(where + ': link to nothing ' + a.getAttribute('href'));
    });
    const has = (root, addr) => !!root && !!root.querySelector('a[data-addr="' + addr + '"]');

    /* each event: exactly one build task */
    events.forEach(v => { const n = tasks.filter(t => t.events.some(x => x.key === v.key)).length; if (n !== 1) fail('event ' + v.e + ' is in ' + n + ' build tasks'); });
    if (new Set(events.map(v => P.slug(v.key))).size !== events.length) fail('two events share one address');
    if (!events.some(v => v.key === 'n-T1-05')) fail('the event added on the page did not load');

    /* task -> events, screens and questions */
    for (const t of tasks) {
      if (!U.follow('task-' + t.id)) { fail('task address does not open: #task-' + t.id); continue; }
      await wait();
      const det = panel().querySelector('tr[data-key="task:' + t.id + '"] + tr.det');
      if (!det) { fail('task ' + t.id + ' does not show its details'); continue; }
      t.events.concat(t.uses).forEach(v => { if (!has(det, P.slug(v.key))) fail('task ' + t.id + ' has no link to event ' + v.e); v.codes.forEach(c => { if (codes.has(c) && !det.querySelector('a[data-go="' + c + '"]')) fail('task ' + t.id + ' has no link to screen ' + c); }); });
      t.questions.forEach(q => { if (!qids.has(q)) fail('task ' + t.id + ' waits on a question that does not exist: ' + q); else if (!has(det, q)) fail('task ' + t.id + ' has no link to ' + q); });
      sweep('task ' + t.id);
    }
    /* event -> its task (the return link), and every event address opens that event */
    for (const v of events) {
      if (!U.follow(P.slug(v.key))) { fail('event address does not open: #' + P.slug(v.key)); continue; }
      await wait();
      const tr = panel().querySelector('tr[data-key="' + CSS.escape(v.key) + '"]');
      if (!tr || !tr.nextElementSibling || !tr.nextElementSibling.classList.contains('sr')) fail('event ' + v.e + ': its address does not open its row');
      else if (!has(tr, 'task-' + v.team)) fail('event ' + v.e + ': no link back to its task');
    }
    U.follow('events'); await wait(); sweep('Event tracking');
    for (const tab of ['mp', 'hs', 'ga']) { U.follow(tab); await wait(); sweep('tab ' + tab); }
    U.follow('mp'); await wait();
    if (!panel().querySelector('td[data-c="who"] a[data-addr="task-web"]') || !panel().textContent.includes('Test owner')) fail('Mixpanel tab: the owner does not come from the task or does not link to it');
    for (const [k] of P.TEAMS) if (!U.resolve('built-' + k) || !U.resolve('mp-' + k)) fail('no address for Built in ' + k);

    /* screen -> events and tracking tasks, the same block in a screen's details and in the notes beside it */
    let screens = 0;
    for (const r of rows) {
      const own = events.filter(v => v.codes.includes(r.code)); if (!own.length) continue;
      screens++;
      const box = document.createElement('div'); box.innerHTML = window.NOTES.fields(r.id, r.notes);
      own.forEach(v => { if (!has(box, 'task-' + v.team)) fail('screen ' + r.code + ': no link to the tracking task ' + v.team); if (!box.querySelector('a[data-evl="' + v.key + '"]')) fail('screen ' + r.code + ': no link to event ' + v.e); });
      sweep('screen ' + r.code, box);
    }
    /* question -> the task it blocks */
    for (const id of new Set(tasks.flatMap(t => t.questions))) {
      U.follow(id); await wait();
      const d = panel().querySelector('.reg-d:not([hidden])');
      tasks.filter(t => t.questions.includes(id)).forEach(t => { if (!has(d, 'task-' + t.id)) fail('question ' + id + ': no link back to task ' + t.id); });
      sweep('question ' + id);
    }
    /* a screen's own task has an address too */
    const one = 'task-' + rows[0].id + '--copy';
    if (!U.follow(one)) fail('screen task address does not open: #' + one); else { await wait(); if (!panel().querySelector('.reg-d:not([hidden]) [data-copy="' + one + '"]')) fail('screen task does not show from #' + one); }
    return { fails, links, events: events.length, tasks: tasks.length, screens };
  });
  fails.push(...out.fails);

  /* Back returns to the place a link was followed from */
  const click = async sel => { await p.click(sel); await p.waitForTimeout(400); };
  const at = () => p.evaluate(() => ({ title: document.getElementById('title').textContent, hash: location.hash }));
  const expect = async (what, title, hash) => { const a = await at(); if (a.title !== title || hash && a.hash !== hash) fails.push(what + ': expected ' + title + ' ' + (hash || '') + ', got ' + a.title + ' ' + a.hash); };
  await p.goto('about:blank'); await p.goto(BASE + '/index.html#task-web'); await p.waitForTimeout(2500);
  await expect('address of a task', 'Tasks', '#task-web');
  await click('tr.det a[data-addr="ev-page-view"]'); await expect('task to event', 'Event tracking', '#ev-page-view');
  await click('#back'); await expect('Back from the event', 'Tasks', '#task-web');
  if (!await p.$('tr[data-key="task:web"] + tr.det')) fails.push('Back from the event: the task is no longer open');
  await click('tr.det a[data-addr="q150"]'); await expect('task to question', 'Questions', '#q150');
  await click('.reg-d a[data-addr="task-web"]'); await expect('question to task', 'Tasks', '#task-web');
  await click('#back'); await expect('Back from the task', 'Questions', '#q150');
  await click('#back'); await expect('Back again', 'Tasks', '#task-web');
  /* from a filtered Event tracking table: filters are still there after Back */
  await p.goto('about:blank'); await p.goto(BASE + '/index.html#built-pro'); await p.waitForTimeout(2500);
  const shownRows = () => p.evaluate(() => document.querySelectorAll('#panel table[data-t="events"] tbody tr.m').length);
  const before = await shownRows();
  await click('#panel table[data-t="events"] tbody tr.m a[data-addr="task-pro"]'); await expect('event to task', 'Tasks', '#task-pro');
  await click('#back'); await expect('Back to the filtered table', 'Event tracking', '#built-pro');
  if (await shownRows() !== before) fails.push('Back to Event tracking lost its filter');
  /* the two tabs of Tasks: the list and each person's progress */
  await p.goto('about:blank'); await p.goto(BASE + '/index.html#people'); await p.waitForTimeout(2500);
  await expect('address of the By person tab', 'Tasks', '#people');
  if (!await p.$('#panel table.sum') || await p.$('#panel table.mine')) fails.push('By person tab: expected the person table alone');
  await click('table.sum [data-pick]');
  if (await p.$('#panel table.sum') || !await p.$('#panel table.mine')) fails.push('pressing a name should open that person\'s task list');
  await click('#back'); await expect('Back to By person', 'Tasks', '#people');
  errs.forEach(e => fails.push('page error in link check: ' + e));
  await p.close();
  console.log('link check:', out.tasks, 'tracking tasks |', out.events, 'events (one of them added in the test) |', out.screens, 'screens with events |', out.links, 'links followed or looked up');
  return fails;
};
