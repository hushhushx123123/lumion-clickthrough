/* 23 Dec 2026: the date picker for start and due dates: typed fields, two months side by side, the range marked,
   Save, Cancel and Clear dates. Nothing is written until Save. Dates are whole days, 'yyyy-mm-dd', as before.
   DATEPICK.button(...) is the field in a table or panel; DATEPICK.open(button, options) is what it opens. */
(function () {
  const KEY = 'lumion.dates.workdays';
  const e = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const day = v => new Date(v + 'T12:00');
  const weekend = v => day(v).getDay() % 6 === 0;
  const addDays = (v, n) => { const d = day(v); d.setDate(d.getDate() + n); return iso(d); };
  const addMonths = (v, n) => { const d = day(v), want = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(want, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); };
  const first = v => v.slice(0, 8) + '01';
  const long = v => day(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  /* the field shows dd/mm/yyyy; typing also takes d/m/yy, dots, dashes and yyyy-mm-dd. '' is empty, null is not a date. */
  const shown = v => v ? v.slice(8) + '/' + v.slice(5, 7) + '/' + v.slice(0, 4) : '';
  const typed = text => {
    const t = text.trim(); if (!t) return '';
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = /^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{2}|\d{4})$/.exec(t))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
    else return null;
    const x = new Date(y, mo - 1, d, 12);
    return y >= 2000 && y <= 2099 && x.getMonth() === mo - 1 && x.getDate() === d ? iso(x) : null;
  };

  const css = document.createElement('style');
  css.textContent = '.dp{font:inherit;font-size:12px;color:var(--ink);background:transparent;border:1px solid var(--line);border-radius:6px;padding:3px 8px;cursor:pointer;white-space:nowrap;text-align:left;min-height:26px}' +
    '.dp:hover{background:var(--card);border-color:var(--acc)}.dp.empty{color:var(--mut)}.dp:disabled{opacity:.5;cursor:default}' +
    '.dpk{position:fixed;z-index:80;box-sizing:border-box;width:600px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 14px 44px rgba(0,0,0,.28);font-size:14px}' +
    '.dpk .f{display:flex;gap:12px;padding:16px 18px 4px}.dpk .f label{display:flex;flex-direction:column;gap:6px;flex:1;min-width:0;font-size:13px}' +
    '.dpk .f input{font:inherit;width:100%;box-sizing:border-box;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:8px 12px}' +
    '.dpk .f input.on{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}.dpk .f input[aria-invalid="true"]{border-color:var(--warn)}' +
    '.dpk .err{color:var(--warn);font-size:12px;line-height:16px;min-height:16px;margin:4px 18px 0}' +
    '.dpk .ms{display:flex;gap:18px;padding:10px 18px 14px}.dpk .m{flex:1;min-width:0}.dpk .mh{display:grid;grid-template-columns:28px 1fr 28px;align-items:center;text-align:center;margin-bottom:6px}' +
    '.dpk .mh button{font:inherit;font-size:20px;line-height:1;color:var(--mut);background:none;border:0;border-radius:6px;cursor:pointer;height:28px}' +
    '.dpk .g{display:grid;grid-template-columns:repeat(7,1fr);row-gap:3px}.dpk .g i{font-style:normal;text-align:center;font-size:12px;color:var(--mut);padding:2px 0 5px;border-bottom:1px solid var(--line)}' +
    '.dpk .g button{font:inherit;font-size:13px;height:34px;color:var(--ink);background:none;border:0;border-radius:0;cursor:pointer;padding:0}' +
    '.dpk .g button:hover:not(:disabled){box-shadow:inset 0 0 0 1px var(--acc);border-radius:8px}.dpk .g button.we{color:var(--mut)}.dpk .g button:disabled{opacity:.55;cursor:default}' +
    '.dpk .g button.in{background:color-mix(in srgb,var(--acc) 18%,transparent)}' +
    '.dpk .g button.end{background:var(--acc);color:#fff;opacity:1;border-radius:8px}.dpk .g button.a{border-top-right-radius:0;border-bottom-right-radius:0}.dpk .g button.z{border-top-left-radius:0;border-bottom-left-radius:0}' +
    '.dpk .g button.now{font-weight:700;text-decoration:underline}' +
    '.dpk .ft{display:flex;flex-wrap:wrap;align-items:center;gap:8px;border-top:1px solid var(--line);padding:12px 18px}' +
    '.dpk .ft button{font:inherit;font-size:13px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:6px 14px;cursor:pointer}' +
    '.dpk .ft button.save{background:var(--ink);border-color:var(--ink);color:var(--card);font-weight:600}' +
    '.dpk .ft label{margin-left:auto;display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer}' +
    '.dpk :focus-visible{outline:2px solid var(--acc);outline-offset:1px}' +
    '.dpk .mh button.off{visibility:hidden}@media(max-width:600px){.dpk .m+.m{display:none}.dpk .mh button.off{visibility:visible}}';
  document.head.appendChild(css);

  let box = null, st = null;
  const narrow = () => window.innerWidth <= 600;
  const work = () => { try { return localStorage.getItem(KEY) !== '0'; } catch (x) { return true; } };

  /* the button that opened it may have been redrawn since: find it again by what it stands for */
  const trigger = () => st.anchor.isConnected ? st.anchor : st.find && document.querySelector(st.find);
  function place() {
    const b = trigger(); if (!b) return;
    const r = b.getBoundingClientRect(), W = document.documentElement.clientWidth, H = window.innerHeight, w = box.offsetWidth, h = box.offsetHeight;
    const top = r.bottom + 6 + h <= H - 8 ? r.bottom + 6 : r.top - 6 - h >= 8 ? r.top - 6 - h : Math.max(8, (H - h) / 2);
    box.style.top = top + 'px';
    box.style.left = Math.max(8, Math.min(r.left, W - w - 8)) + 'px';
  }
  function close(focus) {
    if (!box) return;
    const b = focus ? trigger() : null;
    box.remove(); box = null; st = null;
    if (b) b.focus({ preventScroll: true });
  }

  function month(start, n) {
    const m = day(start), lead = (new Date(m.getFullYear(), m.getMonth(), 1).getDay() + 6) % 7, size = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const title = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    const nav = (step, label, sign, show) => '<button type="button" data-n="' + step + '" aria-label="' + label + ' month"' + (show ? '' : ' class="off" tabindex="-1" aria-hidden="true"') + '>' + sign + '</button>';
    let h = '<div class="m"><div class="mh">' + nav(-1, 'Previous', '‹', n === 0) + '<b aria-live="polite">' + title + '</b>' + nav(1, 'Next', '›', n === 1) + '</div><div class="g">' +
      ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => '<i aria-hidden="true">' + d + '</i>').join('') + '<span></span>'.repeat(lead);
    const range = st.range && st.s && st.d && st.s <= st.d;
    for (let k = 1; k <= size; k++) {
      const v = v0(start, k), end = v === st.s || v === st.d;
      const cls = [weekend(v) && 'we', v === iso(new Date()) && 'now', end && 'end', range && st.s !== st.d && v === st.s && 'a', range && st.s !== st.d && v === st.d && 'z', range && v > st.s && v < st.d && 'in'].filter(Boolean).join(' ');
      h += '<button type="button" data-day="' + v + '" tabindex="' + (v === st.at ? 0 : -1) + '" class="' + cls + '" aria-pressed="' + (end || !!(range && v > st.s && v < st.d)) + '" aria-label="' + long(v) + '"' +
        (st.work && weekend(v) ? ' disabled' : '') + '>' + k + '</button>';
    }
    return h + '</div></div>';
  }
  const v0 = (monthStart, k) => monthStart.slice(0, 8) + String(k).padStart(2, '0');

  /* the months only: the typed fields stay as they are while someone is in them */
  function paint(focusDay) {
    const ms = box.querySelector('.ms'), next = document.createElement('div');
    next.innerHTML = month(st.month, 0) + month(addMonths(st.month, 1), 1);
    const key = x => [...x.querySelectorAll('[data-day]')].map(b => b.dataset.day).join();
    /* the same months are marked in place: a click that is under way when a typed field is left still lands */
    if (key(ms) === key(next)) {
      const now = ms.querySelectorAll('[data-day]');
      next.querySelectorAll('[data-day]').forEach((b, i) => { ['class', 'tabindex', 'aria-pressed'].forEach(a => now[i].setAttribute(a, b.getAttribute(a))); now[i].disabled = b.disabled; });
    } else ms.innerHTML = next.innerHTML;
    box.querySelectorAll('.f input').forEach(i => i.classList.toggle('on', i.dataset.f === st.active));
    if (focusDay) { const b = box.querySelector('[data-day="' + st.at + '"]'); if (b && !b.disabled) b.focus({ preventScroll: true }); }
  }
  const fill = () => { box.querySelectorAll('.f input').forEach(i => { i.value = shown(st[i.dataset.f]); i.removeAttribute('aria-invalid'); }); };
  const fail = (text, f) => {
    box.querySelector('.err').textContent = text;
    const i = f && box.querySelector('.f input[data-f="' + f + '"]'); if (i) { i.setAttribute('aria-invalid', 'true'); i.focus({ preventScroll: true }); }
  };
  const show = v => { if (first(v) !== st.month && !(box.querySelector('[data-day="' + v + '"]') && !narrow())) st.month = first(v); st.at = v; };

  function pick(v) {
    if (!st.range) st.d = v;
    else if (st.active === 's') { st.s = v; if (st.d && st.d < v) st.d = ''; st.active = 'd'; }
    else if (st.s && v < st.s) { st.s = v; st.d = ''; }
    else { st.d = v; if (!st.s) st.active = 's'; }
    st.at = v; box.querySelector('.err').textContent = ''; fill(); paint(true);
  }

  /* reads what is typed; false leaves the picker open with the reason */
  function read(input, leaving) {
    const f = input.dataset.f, v = typed(input.value);
    if (v === null) { fail('Write the date as dd/mm/yyyy.', !leaving && f); if (leaving) input.setAttribute('aria-invalid', 'true'); return false; }
    input.removeAttribute('aria-invalid'); box.querySelector('.err').textContent = '';
    st[f] = v; input.value = shown(v);
    if (v && !leaving) goTo(v);
    return true;
  }
  const goTo = v => { st.at = v; if (first(v) !== st.month && (narrow() || first(v) !== addMonths(st.month, 1))) st.month = first(v); };
  function save() {
    for (const i of box.querySelectorAll('.f input')) if (i.value !== shown(st[i.dataset.f]) && !read(i)) return;
    const changed = f => st[f] !== st.was[f];
    /* dates saved before this picker are left alone: only what is changed now is checked */
    const off = ['s', 'd'].find(f => st.work && changed(f) && st[f] && weekend(st[f]));
    if (off) return fail(long(st[off]) + ' is a weekend. Untick Working Days Only to use it.', off);
    if ((changed('s') || changed('d')) && st.s && st.d && st.d < st.s) return fail('The due date is before the start date.', 'd');
    const done = st.onSave, s = st.s, d = st.d, b = trigger(), find = st.find;
    close(false);
    done(s, d);
    const again = (find && document.querySelector(find)) || (b && b.isConnected && b);
    if (again) again.focus({ preventScroll: true });
  }

  /* o: range (start and due, or one date), s, d, active ('s' or 'd'), name, find (selector of the button), onSave(s, d) */
  function open(anchor, o) {
    const same = box && st.anchor === anchor;
    close(false);
    if (same) return;
    const range = !!o.range, s = range ? o.s || '' : '', d = o.d || '', active = range ? o.active || 's' : 'd';
    const at = (active === 's' ? s || d : d || s) || iso(new Date());
    st = { anchor, find: o.find, onSave: o.onSave, range, s, d, was: { s, d }, active, at, month: first(at), work: work() };
    /* a due date picked from its own field sits in the right-hand month, with the start before it */
    if (range && active === 'd' && s && first(s) !== first(at) && !narrow()) st.month = addMonths(first(at), -1);
    box = document.createElement('div');
    box.className = 'dpk'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', o.name || 'Dates'); box.tabIndex = -1;
    const field = (f, label) => '<label>' + label + '<input type="text" data-f="' + f + '" inputmode="numeric" autocomplete="off" placeholder="dd/mm/yyyy"></label>';
    box.innerHTML = '<div class="f">' + (range ? field('s', 'Start date') : '') + field('d', 'Due date') + '</div><p class="err" role="alert"></p><div class="ms"></div>' +
      '<div class="ft"><button type="button" class="save">Save</button><button type="button" class="cancel">Cancel</button><button type="button" class="clear">' + (range ? 'Clear dates' : 'Clear date') + '</button>' +
      '<label><input type="checkbox" class="wd"' + (st.work ? ' checked' : '') + '>Working Days Only</label></div>';
    document.body.appendChild(box);
    fill(); paint(); place();

    box.addEventListener('click', ev => {
      ev.stopPropagation();
      const t = ev.target, n = t.closest('[data-n]'), d1 = t.closest('[data-day]');
      if (n) { st.month = addMonths(st.month, +n.dataset.n); st.at = st.month; paint(); place(); const b = box.querySelector('[data-n="' + n.dataset.n + '"]:not(.off)'); if (b) b.focus({ preventScroll: true }); return; }
      if (d1) return pick(d1.dataset.day);
      if (t.closest('.save')) return save();
      if (t.closest('.cancel')) return close(true);
      if (t.closest('.clear')) { st.s = ''; st.d = ''; st.active = st.range ? 's' : 'd'; box.querySelector('.err').textContent = ''; fill(); paint(); }
    });
    box.addEventListener('change', ev => {
      const t = ev.target;
      if (t.classList.contains('wd')) { st.work = t.checked; try { localStorage.setItem(KEY, t.checked ? '1' : '0'); } catch (x) {} box.querySelector('.err').textContent = ''; paint(); }
      else if (t.dataset.f && read(t, true)) {
        /* a start typed with no due date yet: the next day clicked is the due date */
        if (st.range && t.dataset.f === 's' && st.s && !st.d) st.active = 'd';
        paint();
      }
    });
    /* a click or typing makes a field the one the calendar fills; tabbing past it on the way to the calendar does not */
    const take = f => { if (st.active === f) return; st.active = f; if (st[f]) show(st[f]); paint(); };
    box.addEventListener('pointerdown', ev => { if (ev.target.dataset.f) take(ev.target.dataset.f); });
    box.addEventListener('input', ev => {
      const f = ev.target.dataset.f; if (!f) return;
      take(f);
      /* a date typed out in full turns to its month at once */
      const v = /\d{4}\s*$/.test(ev.target.value) && typed(ev.target.value); if (v) { goTo(v); paint(); }
    });
    box.addEventListener('keydown', ev => {
      ev.stopPropagation();
      if (ev.key === 'Escape') { ev.preventDefault(); return close(true); }
      if (ev.key === 'Enter' && ev.target.dataset.f) { ev.preventDefault(); return save(); }
      if (ev.key === 'Tab') { /* Tab goes round inside the picker */
        const stops = [...box.querySelectorAll('input,button:not([tabindex="-1"]):not(:disabled)')].filter(x => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'), i = stops.indexOf(document.activeElement);
        ev.preventDefault(); stops[(i + (ev.shiftKey ? (i < 0 ? 0 : -1) : 1) + stops.length) % stops.length].focus({ preventScroll: true }); return;
      }
      const d1 = ev.target.closest('[data-day]'); if (!d1) return;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key], page = { PageUp: -1, PageDown: 1 }[ev.key];
      if (!step && !page) return;
      ev.preventDefault();
      let v = step ? addDays(d1.dataset.day, step) : addMonths(d1.dataset.day, page);
      while (st.work && weekend(v)) v = addDays(v, (step || page) > 0 ? 1 : -1);
      show(v); paint(true);
    });
    (box.querySelector('.f input[data-f="' + st.active + '"]')).focus({ preventScroll: true });
  }

  /* a click anywhere else is Cancel */
  document.addEventListener('pointerdown', ev => { if (box && !box.contains(ev.target) && !(st.anchor.contains(ev.target))) close(false); }, true);
  addEventListener('resize', () => { if (box) place(); });
  addEventListener('scroll', ev => { if (box && !box.contains(ev.target)) place(); }, true);
  addEventListener('hashchange', () => close(false));

  /* attrs: the data- attributes that say which date this is; v: the saved day or ''; label: read out and shown on hover */
  const button = (attrs, v, text, label, off) => '<button type="button" class="dp' + (v ? '' : ' empty') + '" ' + attrs + ' aria-haspopup="dialog" aria-label="' + e(label + ': ' + (v ? long(v) : 'not set')) + '"' + (off ? ' disabled' : '') + '>' + e(v ? text : 'Add date') + '</button>';

  window.DATEPICK = { open, button, close };
})();
