/* 23 Dec 2026: every table's columns can be dragged into another order (or moved with Shift + arrow keys on a heading), and
   every heading says on hover what its column holds. The order is remembered in this browser. The first column, which names the
   row, stays put. Tables are redrawn often, so the order is put back after every redraw. */
(function () {
  const KEY = 'lumion.colorder';
  let saved = {};
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object') saved = v; } catch (x) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (x) {} };

  /* what each column holds, by table and column; '*' is for any table */
  const TIPS = {
    screens: { screen: 'Screen code and name. T1-05 is screen 5 of journey 1. Open a row to see its tasks.', platform: 'Where the screen lives and gets built', stage: 'What the screen is for, with the part of the trial journey below it',
      goes: 'Screens you can reach from this one by clicking', events: 'Tracking events sent from this screen', owner: 'Who owns the screen; in an opened row, who does each task', tasks: 'How many of the screen’s tasks are done', start: 'The earliest start date of the screen’s tasks', due: 'The next due date still open on this screen' },
    sum: { person: 'Who the tasks belong to', todo: 'Tasks not started', doing: 'Tasks in progress', done: 'Tasks finished', signs: 'Screens this person approves once all their parts are done', over: 'Tasks past their due date and not done' },
    tasks: { screen: 'Screen code and name', action: 'The kind of task: copy, design, development, QA, tracking or sign off', owner: 'Who does the task', journey: 'The journey the screen belongs to', platform: 'Where the screen lives and gets built', status: 'To do, in progress or done', start: 'When the task starts', due: 'When the task should be done' },
    questions: { screen: 'The question, with its number. “Decide first” marks the ones that hold up other work.', type: 'What kind of question it is', area: 'The part of the trial flow it belongs to', screens: 'Screens the answer affects', owner: 'Who has to answer', due: 'When the answer is needed', answer: 'The answer, who decided it and when',
      status: 'Whether the change that follows from the answer has been made', apply: 'Whether the change that follows from the answer has been made', change: 'Whether the change that follows from the answer has been made' },
    raci: { Work: 'A group of screens, or a piece of work that belongs to no screen', 'Owning team': 'The team responsible for it' },
    events: { screen: 'The name of the tracking event', when: 'The moment the event is sent', send: 'Details (parameters) sent along with the event', to: 'The tools that receive it', today: 'Whether it is already tracked today', screens: 'Screens where the event is sent' },
    hsprops: { screen: 'The property on the HubSpot contact', type: 'The kind of HubSpot field', values: 'What the field can hold', rule: 'When the value is written or overwritten', by: 'The events that fill it in' },
    mpsteps: { screen: 'The event name in this plan', inmp: 'The closest event Mixpanel has today', differs: 'How the existing event differs from the planned one', next: 'What needs to happen next', who: 'Who does the next step' },
    mpprops: { screen: 'The property name in Mixpanel', level: 'Stored on each event or on the user’s profile', type: 'The kind of value', now: 'What Mixpanel holds today', next: 'What needs to happen next', values: 'What the property can hold', meaning: 'What it tells us', by: 'The events that send it' },
    gaprops: { screen: 'The event parameter name in GA4', kind: 'Whether to register it in GA4 as a custom dimension or a custom metric', now: 'Whether GA4 has it today', values: 'What the parameter can hold', meaning: 'What it tells us', by: 'The events that send it' },
    '*': { 'Our event': 'The event name in this plan', 'In Mixpanel': 'The closest event Mixpanel already has', Project: 'The Mixpanel project it was found in', 'What differs': 'How the existing event differs from the planned one',
      Stage: 'The part of the trial journey', Purpose: 'What a screen is for', 'What it covers': 'Which screens get this purpose', Platform: 'Where a screen lives and gets built', 'Where exactly': 'The address or place', Screens: 'How many screens carry this tag' }
  };

  const text = th => th.textContent.replace(/\s+/g, ' ').trim();
  const nameOf = th => th.dataset.c || text(th);
  const headRow = t => t.tHead && t.tHead.rows.length === 1 ? t.tHead.rows[0] : null;
  const plain = row => [...row.cells].every(c => c.colSpan === 1);
  function kindOf(t) {
    if (t.dataset.ck) return t.dataset.ck;
    if (t.dataset.t) return t.dataset.t;
    if (t.classList.contains('raci')) return 'raci';
    if (t.classList.contains('sum')) return 'sum';
    const head = headRow(t);
    return head ? [...head.cells].map(nameOf).sort().join('|') : '';
  }
  /* the columns that may move: not the tick boxes, not the first (the row's name), not one without a heading */
  function movable(cells) {
    const named = cells.filter(c => c.dataset.c !== 'sel').sort((a, b) => a.dataset.oi - b.dataset.oi);
    return named.slice(1).filter(c => text(c) || c.dataset.c);
  }

  function tip(t, th, canMove) {
    if (th.dataset.tip) return;
    const kind = kindOf(t), name = nameOf(th); if (th.dataset.c === 'sel' || !name) return;
    let said = (TIPS[kind] && TIPS[kind][name]) || TIPS['*'][name] || '';
    const label = text(th);
    if (!said && kind === 'raci' && th.classList.contains('p')) said = 'What ' + ((th.querySelector('.who') || th).lastChild.textContent.trim()) + ' does here: R does the work, A signs off, C is consulted, I is kept informed';
    if (!said && t.classList.contains('mx') && label) said = 'Screens on ' + label + ', counted by purpose';
    const hint = canMove ? 'Drag to move this column' : '';
    th.dataset.tip = '1';
    const full = [said, hint].filter(Boolean).join('. ');
    if (full) th.title = full;
    if (canMove && !th.querySelector('button,a,input,select')) th.tabIndex = 0;
  }

  function apply(t) {
    const head = headRow(t); if (!head || !plain(head)) return;
    const cells = [...head.cells], n = cells.length;
    if (cells.every(c => c.dataset.oi === undefined)) cells.forEach((c, i) => { c.dataset.oi = i; });
    if (cells.some(c => c.dataset.oi === undefined)) return;
    const move = movable(cells), move_ = new Set(move);
    cells.forEach(c => tip(t, c, move_.has(c)));
    const order = saved[kindOf(t)] || [];
    const byName = new Map(move.map(c => [nameOf(c), c]));
    const list = order.filter(k => byName.has(k));
    /* a column that is new since the order was saved goes after the one that precedes it */
    move.forEach((c, i) => { const k = nameOf(c); if (!list.includes(k)) list.splice(i ? list.indexOf(nameOf(move[i - 1])) + 1 : 0, 0, k); });
    /* the movable columns fill the places that movable columns had; the rest stay where they were */
    let next = 0;
    const want = cells.slice().sort((a, b) => a.dataset.oi - b.dataset.oi).map(c => +(move_.has(c) ? byName.get(list[next++]) : c).dataset.oi);
    const target = want.join();
    const put = (row, cur) => {
      if (cur.join() === target) return;
      const kids = [...row.children], at = new Map(cur.map((oi, i) => [oi, kids[i]]));
      want.forEach(oi => row.appendChild(at.get(oi)));
    };
    const focus = document.activeElement && t.contains(document.activeElement) ? document.activeElement : null;
    const current = row => row.dataset.co ? row.dataset.co.split(',').map(Number) : [...Array(n).keys()];
    [...t.rows].forEach(row => {
      if (row === head) return put(row, [...head.cells].map(c => +c.dataset.oi));
      if (row.cells.length !== n || !plain(row)) return;
      const cur = current(row);
      if (cur.join() !== target) { put(row, cur); row.dataset.co = target; }
    });
    /* a table that sizes its own columns (columns()) builds them in the heading's order already */
    const group = t.querySelector(':scope>colgroup');
    if (group && !t.dataset.ck && group.children.length === n) { const cur = current(group); if (cur.join() !== target) { put(group, cur); group.dataset.co = target; } }
    if (focus && document.activeElement !== focus) focus.focus({ preventScroll: true });
  }

  const panel = () => document.getElementById('panel');
  const all = () => { const p = panel(); if (p) p.querySelectorAll('table').forEach(apply); };
  new MutationObserver(all).observe(document.body, { childList: true, subtree: true });

  /* moves one column to where another is, and remembers it */
  function moveColumn(t, th, onto) {
    const cells = [...headRow(t).cells], move = movable(cells), names = move.sort((a, b) => a.cellIndex - b.cellIndex).map(nameOf);
    const from = names.indexOf(nameOf(th)), to = names.indexOf(nameOf(onto)); if (from < 0 || to < 0 || from === to) return;
    names.splice(to, 0, names.splice(from, 1)[0]);
    /* hidden columns and ones a filter took away keep their saved places */
    const before = saved[kindOf(t)] || [];
    saved[kindOf(t)] = [...names, ...before.filter(k => !names.includes(k))];
    keep(); apply(t);
    if (t.redoColumns) t.redoColumns();
  }
  const movableHead = el => {
    const th = el && el.closest && el.closest('#panel thead th'); if (!th) return null;
    const t = th.closest('table'), head = headRow(t);
    return head && plain(head) && movable([...head.cells]).includes(th) ? th : null;
  };

  let drag = null;
  const line = document.createElement('div');
  line.className = 'col-line'; line.hidden = true;
  const css = document.createElement('style');
  css.textContent = '.col-line{position:fixed;z-index:60;width:3px;margin-left:-1px;background:var(--acc);border-radius:2px;pointer-events:none}.col-line[hidden]{display:none}' +
    '#panel th.col-drag{opacity:.45}body.col-moving,body.col-moving *{cursor:grabbing!important;user-select:none!important}#panel th[data-tip][tabindex]:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}';
  document.head.appendChild(css);
  document.body.appendChild(line);

  function end(drop) {
    const d = drag; drag = null; if (!d) return;
    line.hidden = true; document.body.classList.remove('col-moving'); d.th.classList.remove('col-drag');
    if (!d.on) return;
    /* the click that ends a drag must not also sort the column */
    const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };
    addEventListener('click', stop, true); setTimeout(() => removeEventListener('click', stop, true), 0);
    if (drop && d.over && d.th.isConnected) moveColumn(d.th.closest('table'), d.th, d.over);
  }
  /* mouse and pen only: a finger on a heading scrolls the table */
  addEventListener('pointerdown', ev => {
    if (ev.button !== 0 || ev.pointerType === 'touch' || ev.target.closest('.rz,.flt,input,select')) return;
    const th = movableHead(ev.target); if (th) drag = { th, x: ev.clientX, on: false, over: null };
  }, true);
  addEventListener('pointermove', ev => {
    if (!drag || drag.dead) return;
    if (!drag.th.isConnected || !(ev.buttons & 1)) return end(false);
    if (!drag.on) { if (Math.abs(ev.clientX - drag.x) < 6) return; drag.on = true; drag.th.classList.add('col-drag'); document.body.classList.add('col-moving'); }
    const cells = [...drag.th.parentElement.cells], can = movable(cells);
    /* what is really under the pointer, so a column hidden behind the fixed first one is not a target */
    const box = drag.th.getBoundingClientRect(), under = document.elementFromPoint(ev.clientX, box.top + box.height / 2);
    drag.over = can.find(c => c.contains(under)) || null;
    line.hidden = !drag.over || drag.over === drag.th;
    if (!line.hidden) {
      const r = drag.over.getBoundingClientRect(), t = drag.th.closest('table').getBoundingClientRect();
      line.style.left = (drag.over.cellIndex > drag.th.cellIndex ? r.right : r.left) + 'px';
      line.style.top = r.top + 'px'; line.style.height = Math.max(r.height, Math.min(t.bottom, window.innerHeight) - r.top) + 'px';
    }
  }, true);
  addEventListener('pointerup', () => end(true), true);
  addEventListener('pointercancel', () => end(false), true);
  addEventListener('dragstart', ev => { if (drag) ev.preventDefault(); }, true);
  addEventListener('keydown', ev => {
    /* a cancelled drag stays until the button is let go, so that letting go does not sort */
    if (ev.key === 'Escape' && drag && drag.on) { ev.preventDefault(); ev.stopPropagation(); drag.dead = true; drag.over = null; line.hidden = true; document.body.classList.remove('col-moving'); drag.th.classList.remove('col-drag'); return; }
    if (!ev.shiftKey || (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') || ev.target.closest('input,select,textarea,.rz')) return;
    const th = movableHead(ev.target); if (!th) return;
    ev.preventDefault(); ev.stopPropagation();
    const t = th.closest('table'), can = movable([...th.parentElement.cells]).sort((a, b) => a.cellIndex - b.cellIndex), to = can[can.indexOf(th) + (ev.key === 'ArrowLeft' ? -1 : 1)];
    if (!to) return;
    const d = ev.target.dataset || {}, mark = d.sort ? '[data-sort="' + d.sort + '"]' : d.key ? '[data-key="' + d.key + '"]' : '', name = nameOf(th), at = [...panel().querySelectorAll('table')].indexOf(t);
    moveColumn(t, th, to);
    /* the same table again: a redraw may have replaced it */
    const table = t.isConnected ? t : panel().querySelectorAll('table')[at], again = table && table.tHead && [...table.tHead.rows[0].cells].find(c => nameOf(c) === name);
    if (again) ((mark && again.querySelector(mark)) || again.querySelector('button') || again).focus({ preventScroll: true });
  }, true);

  window.COLORDER = { apply, reset: kind => { delete saved[kind]; keep(); } };
  all();
})();
