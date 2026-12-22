/* RACI and Event tracking: the two tables that used to live in the plan doc. The starting values are live/register-data.js
   (slices and events) and the "across" rows of live/questions-data.js. What the owner changes is kept in the artifact
   database (settings/raci and settings/events) and fed back into All screens. Loaded right after live/register.js. */
(function () {
  const U = window.REGUI, R = window.REGDATA;
  if (!U || !R) return;
  const { e, uniq, person, bubble, opt } = U;
  const across = ((window.QDATA || {}).across || []).filter(x => x.work);
  const LETTERS = [['', '–'], ['R', 'R'], ['A', 'A'], ['A,R', 'A, R'], ['C', 'C'], ['I', 'I']];
  const DEST = ['GA4', 'HubSpot', 'Lumion', 'Licensing service', 'Product telemetry'];
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const saved = doc => obj(obj(U.docs('settings/')[doc]).rows);

  /* ---- RACI ---- */
  const RACI = [
    ...Object.keys(R.slices).map(k => { const s = R.slices[k]; return { k, label: k + '. ' + s.name, team: s.team, at: s, list: true, base: { A: s.A.slice(), R: s.R.slice(), C: s.C.slice() } }; }),
    ...across.map((x, i) => ({ k: 'x' + i, label: x.work, team: x.team, at: x, list: false, base: { A: x.A ? [x.A] : [], R: x.R.slice(), C: x.C.slice() } }))
  ];
  const TEAM = ['Matteo', 'Mads', 'Horatiu', 'Dimitris', 'Marili', 'David', 'Mehak'];
  /* one row as { name: letter }; everyone not named in a row that has someone is kept informed */
  function cells(row, names, stored) {
    const own = obj(stored[row.k]), used = row.base.A.length + row.base.R.length + row.base.C.length > 0 || Object.values(own).some(Boolean), out = {};
    names.forEach(n => {
      const b = row.base, def = b.A.includes(n) ? (b.R.includes(n) ? 'A,R' : 'A') : b.R.includes(n) ? 'R' : b.C.includes(n) ? 'C' : used ? 'I' : '';
      out[n] = own[n] && LETTERS.some(l => l[0] === own[n]) ? own[n] : def;
    });
    return out;
  }
  const people = () => {
    const stored = saved('raci'), extra = [...Object.values(stored).flatMap(r => Object.keys(obj(r))), ...((obj(U.docs('settings/').lists).people) || [])];
    return uniq([...TEAM, ...extra.filter(n => typeof n === 'string' && n.trim()).map(n => n.trim())]);
  };

  /* ---- events ---- */
  const clean = a => (Array.isArray(a) ? a : []).filter(x => typeof x === 'string').map(x => x.trim().slice(0, 120)).filter(Boolean).slice(0, 20);
  const SPEC = R.events.map(v => ({ key: 's-' + v.codes[0], codes: v.codes, e: v.e, to: v.to }));
  const PROPOSED = Object.entries(R.proposed || {}).map(([c, names]) => ({ key: 'p-' + c, codes: [c], e: names, to: '', proposed: true }));
  function eventRows() {
    const stored = saved('events'), mix = row => { const o = stored[row.key]; return o ? Object.assign({}, row, { e: clean(o.e), to: typeof o.to === 'string' ? o.to.slice(0, 120) : row.to, proposed: false, changed: true }) : row; };
    const added = Object.keys(stored).filter(k => /^n-T\d+-\d+$/.test(k)).map(k => mix({ key: k, codes: [k.slice(2)], e: [], to: '', added: true }));
    return [...SPEC.map(mix), ...PROPOSED.map(mix), ...added];
  }

  /* what All screens reads is brought up to date with what was saved */
  function apply() {
    const names = people(), stored = saved('raci');
    RACI.forEach(row => {
      const c = cells(row, names, stored), pick = test => names.filter(n => test(c[n]));
      const A = pick(v => v.startsWith('A')), Rs = pick(v => v.endsWith('R')), C = pick(v => v === 'C');
      /* keep the order of the starting list, so the screen owner and the names read as before */
      const order = (list, base) => [...base.filter(n => list.includes(n)), ...list.filter(n => !base.includes(n))];
      row.at.A = row.list ? order(A, row.base.A) : order(A, row.base.A)[0] || '';
      row.at.R = order(Rs, row.base.R); row.at.C = order(C, row.base.C);
    });
    const rows = eventRows();
    R.events = rows.filter(v => !v.proposed).map(v => ({ e: v.e, codes: v.codes, to: v.to }));
    R.proposed = Object.fromEntries(rows.filter(v => v.proposed).map(v => [v.codes[0], v.e]));
  }

  /* ---- the views ---- */
  const icon = path => 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 16 16\' fill=\'none\' stroke=\'%23000\' stroke-width=\'1.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'' + path + '\'/%3E%3C/svg%3E")';
  const st = document.createElement('style');
  st.textContent = `
header button#racibtn#racibtn::before,header button#evbtn#evbtn::before{content:'';-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}
header button#racibtn{--i:${icon('M2 3h12v10H2ZM2 6.5h12M6 3v10M10 3v10')}}header button#evbtn{--i:${icon('M9 1.5 3.5 9H8l-1 5.5L12.500 7H8Z')}}
.reg table.raci,.reg table.ev{min-width:0}@media(max-width:600px){.reg table.raci td.p{display:inline-block;width:33%;box-sizing:border-box;border:0;text-align:left}.reg table.raci td.p::before{display:block}}
@media(min-width:901px){.reg table.raci{min-width:900px}.reg table.ev{min-width:860px}}
.reg table.raci td.p{text-align:center}.reg table.raci th.p{text-align:center}
.reg .rc{display:inline-block;min-width:34px;padding:2px 6px;border-radius:6px;font-weight:700;text-align:center;border:1px solid transparent}
.reg select.rc{font:inherit;font-weight:700;color:var(--ink);background:transparent;border-color:var(--line);cursor:pointer}
.reg .rc[data-v^="A"]{background:var(--acc);border-color:var(--acc);color:var(--card)}.reg .rc[data-v="R"]{border-color:var(--acc);color:var(--acc)}.reg .rc[data-v="I"],.reg .rc[data-v=""]{color:var(--mut)}
.reg select.rc option{color:var(--ink);background:var(--card)}
.reg table.ev ul{margin:0;padding:0;list-style:none}.reg table.ev li{margin:1px 0}.reg table.ev a{display:inline-block;margin-right:4px}
.reg table.ev textarea,.reg table.ev input{box-sizing:border-box;width:100%;font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:5px 7px}.reg table.ev textarea{min-height:84px;resize:vertical}
.reg button.pb{font:inherit;font-size:12px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:999px;padding:2px 10px;cursor:pointer;margin:2px 4px 0 0}
.reg .tagp{display:inline-block;font-size:11px;border:1px dashed var(--mut);color:var(--mut);border-radius:999px;padding:0 7px;margin-top:3px}
.reg .none{margin:12px 0;font-size:13px}.reg .none summary{cursor:pointer;font-weight:600}.reg .none>span{display:block;margin:4px 0 0}.reg .none p{margin:4px 0}
`;
  document.head.appendChild(st);

  const F = { q: '', k: [], to: [], state: [] };
  let edit = null;
  /* what was typed and not saved, per row, so opening another row loses nothing */
  const drafts = {};

  function draw(view) {
    const panel = document.getElementById('panel'), title = view === 'raci' ? 'RACI' : 'Event tracking';
    U.page(title);
    panel.innerHTML = '<div class="reg">' + (view === 'events' ? '<div class="reg-f"><span class="q">' + U.ico('search') + '<input type="search" data-f="q" placeholder="Search event, screen, code" size="30" aria-label="Search events" value="' + e(F.q) + '"></span><span class="pills"></span></div>' : '') +
      '<p class="reg-s" aria-live="polite"></p><div class="pl"></div></div>';
    const root = panel.firstElementChild, box = root.querySelector('.pl');
    const fb = view === 'events' ? U.filterBar(root, root.querySelector('.pills'), {
      key: 'events', initial: ['k', 'to', 'state'],
      defs: () => [
        { k: 'k', label: 'Slice', none: 'any', options: () => Object.keys(R.slices).map(k => [k, k + '. ' + R.slices[k].name]) },
        { k: 'to', label: 'Sent to', none: 'any', options: () => [...uniq([...DEST, ...eventRows().flatMap(v => dests(v.to))]).map(d => [d, d]), ['none', 'Not set']] },
        { k: 'state', label: 'Names', none: 'any', options: () => [['set', 'Confirmed'], ['proposed', 'Proposed']] }
      ],
      get: k => F[k], set: (k, v) => { F[k] = v; }, changed: () => fill()
    }) : null;
    const fill = () => {
      U.hidePv(); apply();
      const at = document.activeElement && box.contains(document.activeElement) ? ['data-cell', 'data-ev', 'data-eto', 'data-edit', 'data-add'].map(a => [a, document.activeElement.getAttribute(a)]).find(x => x[1]) : null;
      const pos = at && document.activeElement.selectionStart, wrap0 = box.querySelector('.reg-w'), left = wrap0 ? wrap0.scrollLeft : 0, up = wrap0 ? wrap0.scrollTop : 0, open = !!box.querySelector('details[open]');
      root.querySelector('.reg-s').textContent = U.status() || '';
      box.innerHTML = view === 'raci' ? raciHtml() : eventsHtml(open);
      const wrap = box.querySelector('.reg-w'); if (wrap) { U.freeze(wrap); wrap.scrollLeft = left; wrap.scrollTop = up; }
      if (fb) fb.render();
      if (at) { const x = box.querySelector('[' + at[0] + '="' + CSS.escape(at[1]) + '"]'); if (x) { x.focus({ preventScroll: true }); if (pos != null && x.setSelectionRange) x.setSelectionRange(pos, pos); } }
    };
    let due = 0;
    U.setRedraw(() => { if (!due) due = setTimeout(() => { due = 0; if ((U.on('raci') || U.on('events')) && root.isConnected) fill(); }, 50); });
    const can = () => U.loaded() && U.canEdit();
    const writeEvent = (key, v) => { const rows = Object.assign({}, saved('events')); if (v) rows[key] = v; else delete rows[key]; U.write('settings/events', Object.keys(rows).length ? { rows } : {}); };
    root.addEventListener('click', ev => {
      const t = ev.target, a = t.closest('a[data-go]'); if (a) { ev.preventDefault(); U.goTo(a.dataset.go); return; }
      const b = t.closest('button'); if (!b || !can()) return;
      const find = k => eventRows().find(v => v.key === k);
      if (b.dataset.edit) { const v = find(b.dataset.edit); edit = drafts[v.key] = drafts[v.key] || { key: v.key, e: v.e.join('\n'), to: v.to }; fill(); const x = box.querySelector('[data-ev]'); if (x) x.focus(); return; }
      if (b.dataset.add) { const k = 'n-' + b.dataset.add; edit = drafts[k] = drafts[k] || { key: k, e: '', to: 'GA4, HubSpot', fresh: true }; fill(); const x = box.querySelector('[data-ev]'); if (x) { x.focus(); x.scrollIntoView({ block: 'center' }); } return; }
      if (b.dataset.cancel) return cancel();
      if (b.dataset.save) {
        const names = clean(edit.e.split('\n')), k = edit.key;
        const v = find(k), to = edit.to.trim().slice(0, 120);
        /* saving without a change writes nothing, so a proposed name stays proposed */
        if (!names.length && k.startsWith('n-')) writeEvent(k, null); else if (!v || names.join('\n') !== v.e.join('\n') || to !== v.to) writeEvent(k, { e: names, to });
        delete drafts[k];
        edit = null; fill(); const x = box.querySelector('[data-edit="' + CSS.escape(k) + '"]'); if (x) x.focus(); return;
      }
      if (b.dataset.confirm) { const v = find(b.dataset.confirm); writeEvent(v.key, { e: v.e, to: v.to }); fill(); return; }
      if (b.dataset.reset) { delete drafts[b.dataset.reset]; edit = null; writeEvent(b.dataset.reset, null); fill(); }
    });
    const cancel = () => { const k = edit.key; delete drafts[k]; edit = null; fill(); const x = box.querySelector('[data-edit="' + CSS.escape(k) + '"]'); if (x) x.focus(); };
    root.addEventListener('change', ev => {
      const c = ev.target; if (!c.dataset.cell || !can()) return;
      const [k, n] = c.dataset.cell.split('|'), names = people(), rows = Object.assign({}, saved('raci')), row = RACI.find(x => x.k === k);
      const now = cells(row, names, rows); now[n] = c.value;
      /* one person signs off on each row */
      if (c.value.startsWith('A')) names.forEach(m => { if (m !== n && now[m].startsWith('A')) now[m] = now[m] === 'A,R' ? 'R' : 'C'; });
      rows[k] = now; U.write('settings/raci', { rows }); fill();
    });
    root.addEventListener('input', ev => {
      const t = ev.target;
      if (t.dataset.f === 'q') { F.q = t.value; fill(); } else if (edit && t.dataset.ev) edit.e = t.value; else if (edit && t.dataset.eto) edit.to = t.value;
    });
    const over = ev => { const a = ev.target.closest('a[data-pv]'); if (a) U.showPv(a); };
    const out = ev => { const a = ev.target.closest('a[data-pv]'); if (a && !a.contains(ev.relatedTarget)) U.hidePv(); };
    root.addEventListener('mouseover', over); root.addEventListener('focusin', over); root.addEventListener('mouseout', out); root.addEventListener('focusout', out);
    root.addEventListener('keydown', ev => { if (ev.key === 'Escape' && edit) cancel(); ev.stopPropagation(); });
    fill();
  }

  function raciHtml() {
    const names = people(), stored = saved('raci'), can = U.canEdit(), dis = U.loaded() ? '' : ' disabled';
    const tr = row => {
      const c = cells(row, names, stored);
      return '<tr class="m"><td><b>' + e(row.label) + '</b></td><td data-l="Owning team">' + e(row.team) + '</td>' + names.map(n => '<td class="p" data-l="' + e(n) + '">' +
        (can ? '<select class="rc" data-v="' + e(c[n]) + '" data-cell="' + e(row.k + '|' + n) + '" aria-label="' + e(n + ' on ' + row.label) + '"' + dis + '>' + LETTERS.map(([v, l]) => opt(v, l, c[n])).join('') + '</select>' : '<span class="rc" data-v="' + e(c[n]) + '">' + e(LETTERS.find(l => l[0] === c[n])[1]) + '</span>') + '</td>').join('') + '</tr>';
    };
    const group = t => '<tr class="j"><th colspan="' + (names.length + 2) + '">' + t + '</th></tr>';
    const open = [133, 134, 135, 136].map(n => (window.QDATA.questions.find(q => q.id === 'q' + n) || {})).filter(q => q.id);
    return '<p><b>R</b> does the work · <b>A</b> signs off (one per row) · <b>C</b> is consulted before · <b>I</b> is kept informed. The A of a slice is the default screen owner in All screens.</p>' +
      '<div class="reg-w"><table class="raci"><colgroup><col style="width:24%"><col style="width:13%">' + names.map(() => '<col>').join('') + '</colgroup><thead><tr><th>Work</th><th>Owning team</th>' + names.map(n => '<th class="p">' + person(n) + '</th>').join('') + '</tr></thead><tbody>' +
      group('Screens, by slice') + RACI.filter(r => r.list).map(tr).join('') + group('Work that belongs to no single screen') + RACI.filter(r => !r.list).map(tr).join('') + '</tbody></table></div>' +
      (open.length ? '<p class="none"><b>Open questions about this table:</b><br>' + open.map(q => '<a href="#questions" data-q="' + e(q.id) + '">' + e(q.text) + '</a>').join('<br>') + '</p>' : '');
  }

  const dests = v => String(v).split(',').map(s => s.trim()).filter(Boolean);
  function eventsHtml(isOpen) {
    const all = U.rows(), byCode = {}; all.forEach(r => { byCode[r.code] = r; });
    const sliceOf = codes => uniq(codes.map(c => Object.keys(R.slices).find(k => R.slices[k].codes.includes(c)) || (byCode[c] && byCode[c].slice)).filter(Boolean)).sort();
    const list = eventRows(), can = U.canEdit(), dis = U.loaded() ? '' : ' disabled';
    const has = (f, v) => !f.length || v.some(x => f.includes(x));
    const match = v => has(F.k, sliceOf(v.codes)) && has(F.to, dests(v.to).length ? dests(v.to) : ['none']) && has(F.state, [v.proposed ? 'proposed' : 'set']) &&
      (!F.q || [v.e.join(' '), v.to, v.codes.map(c => c + ' ' + ((byCode[c] || {}).name || '')).join(' ')].join(' ').toLowerCase().includes(F.q.toLowerCase()));
    const where = v => v.codes.map(c => byCode[c] ? U.link(byCode[c]) + ' <span class="mut">' + e(byCode[c].name) + '</span>' : '<code>' + e(c) + '</code>').join('<br>');
    const fresh = edit && edit.fresh && !list.some(v => v.key === edit.key) ? [{ key: edit.key, codes: [edit.key.slice(2)], e: [], to: edit.to, fresh: true }] : [];
    const tr = v => {
      const on = edit && edit.key === v.key, k = sliceOf(v.codes);
      const events = on ? '<textarea data-ev="1" aria-label="Events, one per line" placeholder="One event per line">' + e(edit.e) + '</textarea><button type="button" class="pb" data-save="1">Save</button><button type="button" class="pb" data-cancel="1">Cancel</button>' + (v.changed ? '<button type="button" class="pb" data-reset="' + e(v.key) + '">' + (v.added ? 'Remove' : 'Back to the starting value') + '</button>' : '')
        : (v.e.length ? '<ul>' + v.e.map(x => '<li>' + e(x) + '</li>').join('') + '</ul>' : '<span class="todo">No event named</span>') +
          (v.proposed ? '<span class="tagp">Proposed</span><br>' : '') + (can ? '<button type="button" class="pb" data-edit="' + e(v.key) + '"' + dis + '>Edit</button>' + (v.proposed ? '<button type="button" class="pb" data-confirm="' + e(v.key) + '"' + dis + '>Confirm names</button>' : '') : '');
      return '<tr class="m" data-key="' + e(v.key) + '"><td data-l="Events">' + events + '</td><td data-l="Where it fires">' + where(v) + '</td><td data-l="Slice">' + (k.length ? k.map(x => '<span title="' + e(R.slices[x].name) + '">' + e(x) + '</span>').join(', ') : '–') + '</td><td data-l="Sent to">' +
        (on ? '<input data-eto="1" aria-label="Sent to" list="ev-to" maxlength="120" value="' + e(edit.to) + '">' : v.to ? e(v.to) : '<span class="todo">to decide</span>') + '</td></tr>';
    };
    const shown = [...fresh, ...list.filter(match)];
    /* screens no row names, counting a screen shown in several journeys once */
    const named = new Set(list.flatMap(v => v.codes).map(c => byCode[c] && byCode[c].id));
    const seen = new Set(), missing = all.filter(r => { if (seen.has(r.id) || named.has(r.id)) return false; seen.add(r.id); return true; });
    return '<p><b>' + shown.length + '</b> shown · ' + list.length + ' events or event groups, ' + list.filter(v => v.proposed).length + ' with proposed names that product and analytics should confirm. Event names and destinations show on each screen in All screens.</p>' +
      '<datalist id="ev-to">' + ['GA4, HubSpot', ...DEST].map(d => '<option value="' + e(d) + '">').join('') + '</datalist>' +
      '<div class="reg-w"><table class="ev"><colgroup><col style="width:36%"><col style="width:40%"><col style="width:7%"><col style="width:17%"></colgroup><thead><tr><th>Events (properties)</th><th>Where it fires</th><th>Slice</th><th>Sent to</th></tr></thead><tbody>' +
      (shown.length ? shown.map(tr).join('') : '<tr><td colspan="4">No events match.</td></tr>') + '</tbody></table></div>' +
      '<details class="none"' + (isOpen ? ' open' : '') + '><summary>Screens not in this table (' + missing.length + ')</summary><p class="mut">All screens shows what their screen notes say, where there is anything.</p>' +
      missing.map(r => '<span>' + U.link(r) + ' ' + e(r.name) + (r.events.length ? ' <span class="mut">(' + e(r.events.join(', ')) + ')</span>' : '') + (can ? ' <button type="button" class="pb" data-add="' + e(r.code) + '"' + dis + '>Add event</button>' : '') + '</span>').join('') + '</details>';
  }

  window.PLAN = { apply, draw };
  const after = document.getElementById('qbtn') || document.getElementById('taskbtn');
  const button = (id, text, view) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = text; b.onclick = () => U.open(view); return b; };
  if (after) after.after(button('racibtn', 'RACI', 'raci'), button('evbtn', 'Event tracking', 'events'));
})();
