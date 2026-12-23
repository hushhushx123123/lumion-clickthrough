/* RACI and Event tracking: the two tables that used to live in the plan doc. The starting values are live/register-data.js
   (slices and events) and the "across" rows of live/questions-data.js. What the owner changes is kept in the artifact
   database (settings/raci and settings/events) and fed back into All screens. Loaded right after live/register.js. */
(function () {
  const U = window.REGUI, R = window.REGDATA;
  if (!U || !R) return;
  const { e, uniq, person, bubble, opt } = U;
  const across = ((window.QDATA || {}).across || []).filter(x => x.work);
  const LETTERS = [['', '–'], ['R', 'R'], ['A', 'A'], ['A,R', 'A, R'], ['C', 'C'], ['I', 'I']];
  const DEST = ['GA4', 'HubSpot', 'Mixpanel'];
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
  const TEAMS = [['web', 'Website'], ['id', 'Account and identity'], ['lic', 'Licensing'], ['pro', 'Lumion Pro desktop'], ['cloud', 'Lumion Cloud web app and Lumion AI'], ['buy', 'Upgrade and checkout'], ['', 'Added on this page']];
  const tools = v => DEST.filter(d => String(v).includes(d));
  const text = (v, d) => typeof v === 'string' ? v.slice(0, 300) : d;
  /* one row per event: the starting list, with what the owner saved on top */
  function eventRows() {
    const stored = saved('events'), mix = row => { const o = stored[row.key]; if (!o) return row; const n = clean(o.e)[0]; return Object.assign({}, row, { e: n || row.e, to: text(o.to, row.to), when: text(o.when, row.when), send: text(o.send, row.send), proposed: false, changed: true }); };
    const base = R.catalog.map(c => mix(Object.assign({ to: '', when: '', send: '' }, c, { key: c.id })));
    const added = Object.keys(stored).filter(k => /^n-T\d+-\d+$/.test(k)).map(k => mix({ key: k, codes: [k.slice(2)], e: '', to: '', when: '', send: '', team: '', added: true })).filter(v => v.e);
    return [...base, ...added];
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
    const rows = eventRows(), sure = rows.filter(v => !v.proposed), open = {};
    R.events = sure.map(v => ({ e: [v.e], codes: v.codes, to: tools(v.to).join(', ') || v.to }));
    rows.filter(v => v.proposed).forEach(v => v.codes.forEach(c => { (open[c] = open[c] || []).push(v.e); }));
    R.proposed = open;
  }

  /* ---- the text around the table ----
     Checked 22 Dec 2026: GA4 (last 30 days, through Windsor.ai), HubSpot, Slack and the telemetry sheets and drafts in Drive.
     Mixpanel itself was not readable, so names that come from a sheet or draft still need that team's yes. */
  const RULES = [
    ['One user ID', 'Proposed: after sign-in every event carries the Lumion identity ID as the Mixpanel user ID, the same ID as in HubSpot. No email or name in event properties. Desktop keeps the anonymous install ID until privacy has answered.'],
    ['On every event', 'platform (web, desktop, cloud), app version, plan or trial state, source tag, and a flag for test and internal use.'],
    ['How it is sent', 'Website events go to GA4. Desktop and Cloud send to our backend, which forwards to Mixpanel. Account, licensing and payment events are sent by the server that makes the change. Only the backend writes to HubSpot, and each first-time date is written once.'],
    ['Done means', 'With a test account the event appears once, with every property, in each tool listed under Goes to.']
  ];
  /* the open questions themselves live in Questions (live/questions-data.js) */
  const ASK = ['q144', 'q145', 'q146', 'q147', 'q148', 'q149', 'q150', 'q151', 'q152', 'q153', 'q154', 'q155', 'q156', 'q157', 'q158', 'q159', 'q160', 'q005', 'q006', 'q137', 'q141', 'q142'];
  const HOWTO = [
    ['Which tool', 'Anonymous website and sign-up pages send to GA4. Everything after the account exists (web app, Lumion Pro, server) goes to Mixpanel. An event listed under both goes to GA4 only when it fires on a public page. HubSpot gets only facts about a person that drive email, lists, scoring or Sales.'],
    ['Names', 'Event and parameter names are lower_snake_case, the same in every tool, and case matters. Values come from the fixed lists, never from on-screen text. GA4 names stay within 40 characters and values within 100. No name, email or free text in any event.'],
    ['Mixpanel', 'Send $device_id (the anonymous browser or install ID) on every event, before and after sign-in, and add $user_id (the Lumion identity ID) once signed in, so the two histories join. Give every event a unique $insert_id (so retries are not counted twice) and time. Keep each property\'s type the same everywhere. Set trial_signup_method and account_created_at once on the user profile.'],
    ['GA4', 'Call gtag with the event name and parameters, and set user_id after sign-in. Register each parameter as an event-scoped custom dimension, or a custom metric if it is a number (limit 50 of each on a standard property). Lists and true/false arrive as text. Do not resend page_view, and do not register transaction_id, page or currency (GA4 has its own fields or they have too many values).'],
    ['HubSpot', 'Write contact properties from the backend only, through the CRM API, finding the contact by Lumion identity ID or email. Send dates as ISO 8601 UTC, dropdowns as the stored value, and multiple checkboxes separated by ";". No custom events are needed, and HubSpot\'s own custom events need an Enterprise subscription.']
  ];
  const SOURCES = [['HubSpot property field types', 'https://knowledge.hubspot.com/properties/property-field-types-in-hubspot'], ['HubSpot custom events', 'https://developers.hubspot.com/docs/api-reference/events-send-event-completions-v3/guide'],
    ['Mixpanel events and properties', 'https://docs.mixpanel.com/docs/data-structure/events-and-properties'], ['Mixpanel reserved properties', 'https://docs.mixpanel.com/docs/data-structure/property-reference/reserved-properties'],
    ['GA4 naming rules', 'https://support.google.com/analytics/answer/13316687'], ['GA4 collection limits', 'https://support.google.com/analytics/answer/9267744'], ['GA4 custom dimension limits', 'https://support.google.com/analytics/answer/12229528']];
  const STATE = { Sending: 'Exists', Change: 'Exists, needs change', Check: 'Confirm with team', New: 'New', None: 'Not checked' };
  const FUNNEL = [['1', 'Visits trial page', 'GA4'], ['2', 'Account created', 'HubSpot'], ['3', 'Email verified', 'HubSpot'], ['4', 'Trial started', 'HubSpot'], ['5', 'First render', 'HubSpot'], ['6', 'First AI edit', 'HubSpot'], ['7', 'Purchase', 'HubSpot']];

  /* ---- the views ---- */
  const icon = path => 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 16 16\' fill=\'none\' stroke=\'%23000\' stroke-width=\'1.4\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'' + path + '\'/%3E%3C/svg%3E")';
  const st = document.createElement('style');
  st.textContent = `
header button#racibtn#racibtn::before,header button#evbtn#evbtn::before{content:'';-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}
header button#racibtn{--i:${icon('M2 3h12v10H2ZM2 6.5h12M6 3v10M10 3v10')}}header button#evbtn{--i:${icon('M9 1.5 3.5 9H8l-1 5.5L12.500 7H8Z')}}
.reg table.dv tr.j th{background:var(--card);font-size:13px}.reg table.dv input,.reg table.dv textarea{box-sizing:border-box;width:100%;font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:4px 6px}.reg table.dv textarea{min-height:80px;resize:vertical}.reg table.dv details summary{cursor:pointer;color:var(--mut)}.reg table.dv .tagp{margin-right:4px}@media(max-width:600px){.reg table.raci td.p{display:inline-block;width:33%;box-sizing:border-box;border:0;text-align:left}.reg table.raci td.p::before{display:block}}
@media(min-width:901px){.reg table.raci{min-width:900px}}
.reg table.raci td.p{text-align:center}.reg table.raci th.p{text-align:center}
.reg .rc{display:inline-block;min-width:34px;padding:2px 6px;border-radius:6px;font-weight:700;text-align:center;border:1px solid transparent}
.reg select.rc{font:inherit;font-weight:700;color:var(--ink);background:transparent;border-color:var(--line);cursor:pointer}
.reg .rc[data-v^="A"]{background:var(--acc);border-color:var(--acc);color:var(--card)}.reg .rc[data-v="R"]{border-color:var(--acc);color:var(--acc)}.reg .rc[data-v="I"],.reg .rc[data-v=""]{color:var(--mut)}
.reg select.rc option{color:var(--ink);background:var(--card)}
.reg button.pb{font:inherit;font-size:12px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:999px;padding:2px 10px;cursor:pointer;margin:2px 4px 0 0}
.reg .tagp{display:inline-block;font-size:11px;border:1px dashed var(--mut);color:var(--mut);border-radius:999px;padding:0 7px;margin-top:3px}
.reg .none{margin:12px 0;font-size:13px}.reg .none summary{cursor:pointer;font-weight:600}.reg .none>span{display:block;margin:4px 0 0}.reg .none p{margin:4px 0}
.reg .fun{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:10px 0;padding:0}.reg .fun li{flex:1 1 118px;border:1px solid var(--line);border-radius:8px;padding:7px 9px;background:var(--card);font-size:13px}.reg .fun li b{color:var(--acc)}.reg .fun li span{display:block;font-size:11px;color:var(--mut)}
.reg dl.rules{margin:6px 0;display:grid;grid-template-columns:max-content 1fr;gap:4px 14px}.reg dl.rules dt{font-weight:700}.reg dl.rules dd{margin:0}
.reg .pm{display:inline-block;margin:0 4px 3px 0}.reg .pm i{font-size:11px;color:var(--mut);font-style:normal}.reg button.spb{display:block}
.reg table.sp{width:100%;border-collapse:collapse;font-size:12px;margin:0 0 8px}.reg table.sp th,.reg table.sp td{padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
.reg table.dv tr.sr>td{background:var(--card);padding:8px 14px 14px}.reg tr.sr h4{margin:10px 0 4px;font-size:13px}.reg tr.sr pre{margin:0;padding:8px 10px;border:1px solid var(--line);border-radius:6px;font-size:12px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:560px}
@media(max-width:900px){.reg table.sp,.reg table.sp tbody,.reg table.sp tr,.reg table.sp td{display:block}.reg table.sp thead{display:none}.reg table.sp tr{margin:0 0 6px;border:1px solid var(--line);border-radius:6px}.reg table.sp td{border:0}.reg table.sp td::before{content:attr(data-l);display:block;font-size:11px;color:var(--mut)}}
.reg h3{font-size:15px;margin:18px 0 6px}.reg .teams button[aria-pressed="true"]{background:var(--acc);border-color:var(--acc);color:var(--card)}
.reg .reg-w>table.dv,.reg .reg-w>table.prop{min-width:0}.reg table.dv tr[data-key]{scroll-margin-top:calc(var(--th,40px) + 44px)}.reg table.dv tr.hit>td{background:rgba(64,120,220,.14)}
.reg button.evl{font:inherit;color:var(--acc);background:none;border:0;padding:0;cursor:pointer;text-align:left}.reg button.evl:hover{text-decoration:underline}
.reg .ev-n{font-weight:700}.reg .step{display:block;font-size:11px;color:var(--mut)}.reg .st{display:inline-block;font-size:11px;font-weight:700;border:1px solid var(--mut);border-radius:999px;padding:0 7px}.reg .st-Sending{border-color:var(--acc);color:var(--acc)}.reg .st-New{background:var(--ink);border-color:var(--ink);color:var(--card)}.reg .st-Check{border-style:dashed}
@media(max-width:900px){.reg table.dv,.reg table.dv tbody,.reg table.dv tr,.reg table.dv td{display:block;width:auto}.reg table.dv colgroup,.reg table.dv thead{display:none}.reg table.dv td{border:0;padding:3px 9px}.reg table.dv td::before{content:attr(data-l);display:block;font-size:11px;color:var(--mut)}.reg dl.rules{display:block}.reg dl.rules dd{margin:0 0 6px}}
`;
  document.head.appendChild(st);

  const F = { q: '', team: [], to: [], state: [], funnel: false, tab: '', open: new Set() };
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
      key: 'events2', initial: ['team', 'to', 'state'],
      defs: () => [
        { k: 'team', label: 'Team', none: 'any', options: () => TEAMS.map(([k, l]) => [k || 'added', l]) },
        { k: 'to', label: 'Sent to', none: 'any', options: () => [...DEST.map(d => [d, d]), ['none', 'Not set']] },
        { k: 'state', label: 'Names', none: 'any', options: () => [['set', 'Confirmed'], ['proposed', 'Proposed']] }
      ],
      get: k => F[k], set: (k, v) => { F[k] = v; }, changed: () => fill()
    }) : null;
    const fill = () => {
      U.hidePv(); apply();
      const at = document.activeElement && box.contains(document.activeElement) ? ['data-cell', 'data-ed', 'data-edit', 'data-add', 'data-sort'].map(a => [a, document.activeElement.getAttribute(a)]).find(x => x[1]) : null;
      const inT = at && at[0] === 'data-sort' ? 'table[data-t="' + document.activeElement.closest('table').dataset.t + '"] ' : '';
      const pos = at && document.activeElement.selectionStart, wrap0 = box.querySelector('.reg-w'), left = wrap0 ? wrap0.scrollLeft : 0, up = wrap0 ? wrap0.scrollTop : 0, open = !!box.querySelector('details[data-d="missing"][open]'), ruleOpen = !!box.querySelector('details[data-d="rules"][open]');
      root.querySelector('.reg-s').textContent = U.status() || '';
      box.innerHTML = view === 'raci' ? raciHtml() : eventsHtml(open, ruleOpen);
      box.querySelectorAll('table.prop').forEach(t => { const cols = t.dataset.t === 'hsprops' ? HSC : PC; U.columns(t, t.dataset.t, Object.fromEntries(cols.map(c => [c[0], c[2]]))); });
      box.querySelectorAll('.reg-w').forEach(U.freeze); const wrap = box.querySelector('.reg-w'); if (wrap) { wrap.scrollLeft = left; wrap.scrollTop = up; }
      if (fb) fb.render();
      if (at) { const x = box.querySelector(inT + '[' + at[0] + '="' + CSS.escape(at[1]) + '"]'); if (x) { x.focus({ preventScroll: true }); if (pos != null && x.setSelectionRange) x.setSelectionRange(pos, pos); } }
    };
    let due = 0;
    U.setRedraw(() => { if (!due) due = setTimeout(() => { due = 0; if ((U.on('raci') || U.on('events')) && root.isConnected) fill(); }, 50); });
    const can = () => U.loaded() && U.canEdit();
    const writeEvent = (key, v) => { const rows = Object.assign({}, saved('events')); if (v) rows[key] = v; else delete rows[key]; U.write('settings/events', Object.keys(rows).length ? { rows } : {}); };
    root.addEventListener('click', ev => {
      const t = ev.target, a = t.closest('a[data-go]'); if (a) { ev.preventDefault(); U.goTo(a.dataset.go); return; }
      const b = t.closest('button'); if (!b) return;
      if (b.dataset.sort) { U.sortBy(b.closest('table').dataset.t, b.dataset.sort); fill(); return; }
      if (b.dataset.ev) {
        /* from the Properties tab to the event's row: all events, no filters, its build spec open */
        const k = b.dataset.ev; F.tab = ''; F.funnel = false; F.q = ''; F.team = []; F.to = []; F.state = []; F.open.add(k);
        const input = root.querySelector('[data-f="q"]'); if (input) input.value = '';
        fill();
        const row = box.querySelector('tr[data-key="' + CSS.escape(k) + '"]');
        if (row) { row.classList.add('hit'); row.scrollIntoView({ block: 'start' }); const x = row.querySelector('[data-spec]'); if (x) x.focus({ preventScroll: true }); }
        return;
      }
      if (b.dataset.spec) { const k = b.dataset.spec; if (F.open.has(k)) F.open.delete(k); else F.open.add(k); fill(); const x = box.querySelector('[data-spec="' + CSS.escape(k) + '"]'); if (x) x.focus(); return; }
      if (b.dataset.funnel !== undefined) { F.tab = b.dataset.funnel; F.funnel = F.tab === '1'; fill(); const x = root.querySelector('[data-funnel="' + b.dataset.funnel + '"]'); if (x) x.focus(); return; }
      if (!can()) return;
      const find = k => eventRows().find(v => v.key === k);
      const focusEd = () => box.querySelector('[data-ed="e"]');
      if (b.dataset.edit) { const v = find(b.dataset.edit); edit = drafts[v.key] = drafts[v.key] || { key: v.key, e: v.e, when: v.when, send: v.send, to: v.to }; fill(); const x = focusEd(); if (x) x.focus(); return; }
      if (b.dataset.add) { const k = 'n-' + b.dataset.add; edit = drafts[k] = drafts[k] || { key: k, e: '', when: '', send: '', to: 'Mixpanel', fresh: true }; F.funnel = false; F.tab = ''; fill(); const x = focusEd(); if (x) { x.focus(); x.scrollIntoView({ block: 'center' }); } return; }
      if (b.dataset.cancel) return cancel();
      if (b.dataset.save) {
        const k = edit.key, v = find(k), now = {}; ['e', 'when', 'send', 'to'].forEach(f => { now[f] = String(edit[f]).trim(); });
        /* saving without a change writes nothing, so a proposed name stays proposed; an empty name is not saved */
        if (!now.e && !k.startsWith('n-')) { const x = focusEd(); if (x) x.focus(); return; }
        if (!now.e && k.startsWith('n-')) writeEvent(k, null); else if (now.e && (!v || ['e', 'when', 'send', 'to'].some(f => now[f] !== v[f]))) writeEvent(k, Object.assign(now, { e: [now.e] }));
        delete drafts[k];
        edit = null; fill(); const x = box.querySelector('[data-edit="' + CSS.escape(k) + '"]'); if (x) x.focus(); return;
      }
      if (b.dataset.confirm) { const v = find(b.dataset.confirm); writeEvent(v.key, { e: [v.e], to: v.to, when: v.when, send: v.send }); fill(); return; }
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
      if (t.dataset.f === 'q') { F.q = t.value; fill(); } else if (edit && t.dataset.ed) edit[t.dataset.ed] = t.value;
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

  const todo = '<span class="todo">to define</span>';
  const SPEC = window.SPEC;
  const known = t => Object.prototype.hasOwnProperty.call(SPEC.params, t);
  const paramsOf = v => text(v.send, '').split(',').map(x => x.trim()).filter(Boolean);
  const idOf = v => String(v.key).replace(/^ev-/, '');
  const sample = n => {
    const d = SPEC.params[n]; if (!d) return '';
    const set = { source_tag: 'direct', page: '/download', button_id: 'download_windows', country: 'NL', screen_name: 'you_are_all_set', email_type: 'welcome', app_version: '2027.0.1', currency: 'EUR', price: 799, amount: 799, library_item_id: '<library item ID>' };
    if (set[n]) return set[n];
    if (d.t === 'boolean') return false;
    const eg = /^e\.g\. ([^ ,(]+)/.exec(d.v), first = eg ? eg[1] : d.v.split(/ \| |, /)[0].replace(/ \(.*$/, '');
    if (d.t === 'number') return Number((/\d+(\.\d+)?/.exec(d.v) || [1])[0]);
    if (d.t === 'list') return d.v.split(', ').slice(0, 2);
    return /^[\w.\/:-]+$/.test(first) ? first : '<' + n + '>';
  };
  const chips = v => paramsOf(v).map(n => '<span class="pm"><code>' + e(n) + '</code>' + (known(n) ? ' <i>' + SPEC.params[n].t + '</i>' : '') + '</span>').join(' ');
  const table = (heads, rows) => '<table class="sp"><thead><tr>' + heads.map(h => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map((c, i) => '<td data-l="' + heads[i] + '">' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const hsRow = id => { const h = SPEC.hubspot[id]; return [e(h.label) + '<br><code>' + e(id) + '</code>', e(h.type) + '<br><span class="tagp">' + (h.exists ? 'Exists' : 'Create') + '</span>', e(h.v), e(h.rule)]; };
  const HSH = ['Property', 'Field type', 'Values', 'Write rule'];
  function specHtml(v) {
    const own = paramsOf(v), name = v.e, id = idOf(v), to = tools(v.to), nat = SPEC.native[id], all = [...own, ...SPEC.common];
    const sender = SPEC.sender.server.includes(id) ? 'server' : SPEC.sender.desktop.includes(id) ? 'desktop' : v.team === 'cloud' && to.includes('Mixpanel') || to.includes('Mixpanel') && !to.includes('GA4') ? 'cloud' : 'web';
    if (nat) return '<h4>HubSpot</h4><p>' + e(nat) + '</p>';
    const props = {}; all.forEach(n => { props[n] = sample(n); });
    props.platform = sender;
    props.plan_state = id === 'purchase_completed' ? 'paid' : id === 'trial_ended' || id === 'trial_expired_shown' ? 'trial_expired' : sender === 'web' ? 'anonymous' : 'trial_active';
    const par = table(['Parameter', 'Type', 'Allowed values or format', 'Meaning'], own.map(n => known(n) ? ['<code>' + e(n) + '</code>', SPEC.params[n].t, e(SPEC.params[n].v), e(SPEC.params[n].d)] : ['<code>' + e(n) + '</code>', todo, todo, '']));
    let out = '<h4>Parameters</h4>' + (own.length ? par : '<p>None of its own.</p>') + '<p class="mut">Every event also sends ' + SPEC.common.map(n => '<code>' + n + '</code>').join(', ') + '. Their values are under Properties.</p>';
    if (to.includes('Mixpanel')) out += '<h4>Mixpanel</h4>' + (sender === 'web' ? '<pre>' + e('mixpanel.track("' + name + '", ' + JSON.stringify(props, null, 1) + ')') + '</pre>'
      : '<p class="mut">' + (sender === 'server' ? 'Sent by the server that makes the change.' : 'Sent to our backend, which forwards it to Mixpanel.') + (sender === 'desktop' ? ' Until Q144 is answered, send the install ID only, without the Lumion ID.' : '') + '</p><pre>' + e(JSON.stringify({ event: name, properties: Object.assign(sender === 'desktop' ? {} : { $user_id: '<lumion_id>' }, { $device_id: sender === 'desktop' ? '<install ID>' : '<browser ID>', $insert_id: '<unique ID per event>', time: 1797968400 }, props) }, null, 1)) + '</pre>');
    if (to.includes('GA4')) {
      const flat = {}; all.forEach(n => { const x = props[n]; flat[n] = Array.isArray(x) ? x.join(',') : typeof x === 'boolean' ? String(x) : x; });
      out += '<h4>GA4</h4>' + (name === 'page_view' ? '<p>Collected by GA4 itself. Add the parameters to the page configuration.</p>' : '<pre>' + e('gtag("event", "' + name + '", ' + JSON.stringify(flat, null, 1) + ')') + '</pre>') +
        '<p class="mut">Register as custom dimensions or metrics: see Properties.</p>';
    }
    if (to.includes('HubSpot')) {
      const ids = SPEC.eventProps[id] || [];
      out += '<h4>HubSpot contact properties</h4>' + (ids.length ? table(HSH, ids.map(hsRow)) : '<p>' + 'No property is defined for this event yet.' + '</p>');
    }
    if (SPEC.notes[id]) out += '<p><b>Note:</b> ' + e(SPEC.notes[id]) + '</p>';
    return out;
  }
  /* columns: [id, heading, default width]; a cell is [value to sort by, html] */
  const HSC = [['screen', 'Property', 20], ['type', 'Field type', 15], ['values', 'Values', 30], ['rule', 'Write rule', 20], ['by', 'Set by', 15]];
  const PC = [['screen', 'Parameter', 16], ['type', 'Mixpanel type', 11], ['ga', 'GA4', 9], ['values', 'Allowed values or format', 33], ['meaning', 'Meaning', 23], ['used', 'Events', 8]];
  function sorted(key, cols, rows) {
    const s = U.sortOf(key), i = s ? cols.findIndex(c => c[0] === s.c) : -1;
    if (i >= 0) rows = [...rows].sort((a, b) => s.d * (typeof a[i][0] === 'number' ? a[i][0] - b[i][0] : String(a[i][0]).localeCompare(String(b[i][0]))));
    return '<div class="reg-w"><table class="prop" data-t="' + key + '"><colgroup></colgroup><thead><tr>' + cols.map(c => U.sortHead(key, c[0], c[1])).join('') + '</tr></thead><tbody>' +
      rows.map(r => '<tr class="m">' + r.map((c, n) => '<td data-c="' + cols[n][0] + '"' + (n ? ' data-l="' + cols[n][1] + '"' : '') + '>' + c[1] + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }
  function propsHtml(list) {
    const used = n => list.filter(v => SPEC.common.includes(n) || paramsOf(v).includes(n));
    const names = Object.keys(SPEC.params).filter(n => used(n).length).sort((a, b) => (SPEC.common.includes(b) - SPEC.common.includes(a)) || a.localeCompare(b));
    const ga = names.filter(n => !['transaction_id', 'page', 'currency'].includes(n) && used(n).some(v => tools(v.to).includes('GA4')));
    const setBy = id => list.filter(v => (SPEC.eventProps[idOf(v)] || []).includes(id) && tools(v.to).includes('HubSpot')).map(v => '<code>' + e(v.e) + '</code>').join(' ');
    const hs = Object.keys(SPEC.hubspot), made = hs.filter(i => !SPEC.hubspot[i].exists).length;
    const setters = id => list.filter(v => (SPEC.eventProps[idOf(v)] || []).includes(id) && tools(v.to).includes('HubSpot'));
    const evl = v => '<button type="button" class="evl" data-ev="' + e(v.key) + '" title="Show in the events table"><code>' + e(v.e) + '</code></button>';
    const hsRows = hs.map(i => { const h = SPEC.hubspot[i], by = setters(i), cells = hsRow(i);
      return [[h.label.replace('★ ', ''), cells[0]], [h.type, cells[1]], [h.v, cells[2]], [h.rule, cells[3]], [by.map(v => v.e).join(' '), by.map(evl).join(' ') || '–']]; });
    const pRows = names.map(n => { const d = SPEC.params[n], g = ga.includes(n) ? (d.t === 'number' ? 'metric' : 'dimension') : '–';
      return [[n, '<code>' + n + '</code>' + (SPEC.common.includes(n) ? '<br><span class="tagp">Every event</span>' : '')], [d.t, d.t], [g, g], [d.v, e(d.v)], [d.d, e(d.d)], [used(n).length, String(used(n).length)]]; });
    return '<h3>How each tool receives it</h3><dl class="rules">' + HOWTO.map(r => '<dt>' + e(r[0]) + '</dt><dd>' + e(r[1]) + '</dd>').join('') + '</dl>' +
      '<p class="mut">Best practice checked 22 Dec 2026: ' + SOURCES.map(x => '<a href="' + x[1] + '" target="_blank" rel="noopener">' + e(x[0]) + '</a>').join(', ') + '.</p>' +
      '<h3>HubSpot contact properties (' + made + ' to create, ' + (hs.length - made) + ' exist)</h3>' + sorted('hsprops', HSC, hsRows) +
      '<h3>Parameters (' + names.length + ')</h3><p class="mut">GA4 needs ' + ga.filter(n => SPEC.params[n].t !== 'number').length + ' custom dimensions and ' + ga.filter(n => SPEC.params[n].t === 'number').length + ' custom metrics.</p>' +
      sorted('evparams', PC, pRows);
  }
  function eventsHtml(isOpen, ruleOpen) {
    const all = U.rows(), byCode = {}; all.forEach(r => { byCode[r.code] = r; });
    const list = eventRows(), can = U.canEdit(), dis = U.loaded() ? '' : ' disabled';
    const has = (f, v) => !f.length || v.some(x => f.includes(x));
    const match = v => (!F.funnel || v.funnel) && has(F.team, [v.team || 'added']) && has(F.to, tools(v.to).length ? tools(v.to) : ['none']) && has(F.state, [v.proposed ? 'proposed' : 'set']) &&
      (!F.q || [v.e, v.was, v.when, v.send, v.to, v.note, v.codes.map(c => c + ' ' + ((byCode[c] || {}).name || '')).join(' ')].join(' ').toLowerCase().includes(F.q.toLowerCase()));
    const one = c => byCode[c] ? U.link(byCode[c]) : '<code>' + e(c) + '</code>';
    const where = v => v.codes.slice(0, 4).map(one).join(' ') + (v.codes.length > 4 ? '<details><summary>' + (v.codes.length - 4) + ' more</summary>' + v.codes.slice(4).map(one).join(' ') + '</details>' : '') || '–';
    const fresh = edit && edit.fresh && !list.some(v => v.key === edit.key) ? [{ key: edit.key, codes: [edit.key.slice(2)], e: '', to: edit.to, when: '', send: '', team: '', fresh: true }] : [];
    const field = (k, label, big) => big ? '<textarea data-ed="' + k + '" aria-label="' + label + '" maxlength="300">' + e(edit[k]) + '</textarea>' : '<input data-ed="' + k + '" aria-label="' + label + '" maxlength="200"' + (k === 'to' ? ' list="ev-to"' : '') + ' value="' + e(edit[k]) + '">';
    const tr = v => {
      const on = edit && edit.key === v.key, st = STATE[v.st] ? v.st : 'None';
      const name = on ? field('e', 'Event name') + '<button type="button" class="pb" data-save="1">Save</button><button type="button" class="pb" data-cancel="1">Cancel</button>' + (v.changed ? '<button type="button" class="pb" data-reset="' + e(v.key) + '">' + (v.added ? 'Remove' : 'Back to the starting value') + '</button>' : '')
        : '<code class="ev-n">' + e(v.e) + '</code>' + (v.step ? '<span class="step">Funnel step ' + e(v.step) + '</span>' : v.funnel ? '<span class="step">Funnel</span>' : '') + (v.was ? '<span class="step">Was: ' + e(v.was) + '</span>' : '') +
          (v.proposed ? '<span class="tagp">Proposed name</span><br>' : '') + (can ? '<button type="button" class="pb" data-edit="' + e(v.key) + '"' + dis + '>Edit</button>' + (v.proposed ? '<button type="button" class="pb" data-confirm="' + e(v.key) + '"' + dis + '>Confirm name</button>' : '') : '');
      const open = F.open.has(v.key);
      const more = on ? '' : '<button type="button" class="pb spb" data-spec="' + e(v.key) + '" aria-expanded="' + open + '">' + (open ? 'Hide build spec' : 'Build spec') + '</button>';
      return '<tr data-key="' + e(v.key) + '"><td data-l="Event">' + name + more + '</td><td data-l="Fires when">' + (on ? field('when', 'Fires when', true) : v.when ? e(v.when) : todo) + '</td><td data-l="Send with it">' + (on ? field('send', 'Send with it', true) : v.send ? chips(v) : SPEC.native[idOf(v)] ? '<span class="mut">nothing to send</span>' : v.when ? '<span class="mut">common only</span>' : todo) + '</td><td data-l="Goes to">' + (on ? field('to', 'Goes to') : v.to ? e(v.to) : todo) +
        '</td><td data-l="Today"><span class="st st-' + st + '">' + STATE[st] + '</span>' + (v.note ? '<br>' + e(v.note) : '') + '</td><td data-l="Screens">' + where(v) + '</td></tr>' + (open && !on ? '<tr class="sr"><td colspan="6">' + specHtml(v) + '</td></tr>' : '');
    };
    const shown = [...fresh, ...list.filter(match)];
    const body = TEAMS.map(([k, label]) => { const rows = shown.filter(v => (v.team || '') === k); if (!rows.length) return '';
      /* the funnel events of a team come first, in step order */
      rows.sort((a, b) => (b.funnel ? 1 : 0) - (a.funnel ? 1 : 0));
      return '<tr class="j"><th colspan="6">' + e(label) + ' · ' + rows.length + '</th></tr>' + rows.map(tr).join(''); }).join('');
    /* screens no row names, counting a screen shown in several journeys once */
    const named = new Set(list.flatMap(v => v.codes).map(c => byCode[c] && byCode[c].id));
    const seen = new Set(), missing = all.filter(r => { if (seen.has(r.id) || named.has(r.id)) return false; seen.add(r.id); return true; });
    const qs = ASK.map(id => window.QDATA.questions.find(q => q.id === id)).filter(Boolean);
    const tabs = '<p class="teams" role="group" aria-label="What to show">' + [['', 'All events'], ['1', 'Funnel only'], ['p', 'Properties']].map(([v, l]) => '<button type="button" class="pb" data-funnel="' + v + '" aria-pressed="' + (F.tab === v) + '">' + l + '</button>').join('') + '</p>';
    if (F.tab === 'p') return tabs + propsHtml(list);
    return tabs +
      (F.funnel ? '<ol class="fun">' + FUNNEL.map(f => '<li><b>' + f[0] + '</b> ' + e(f[1]) + '<span>' + f[2] + '</span></li>').join('') + '</ol><p class="mut">HubSpot holds one date per person for each milestone from step 2 on. People on Mac or phone have no Pro, so they skip steps 4 and 5.</p>' : '') +
      '<details class="none" data-d="rules"' + (ruleOpen ? ' open' : '') + '><summary>Rules for every team, and open questions</summary><dl class="rules">' + RULES.map(r => '<dt>' + e(r[0]) + '</dt><dd>' + e(r[1]) + '</dd>').join('') + '</dl><ul class="ask">' + qs.map(q => '<li><a href="#questions" data-q="' + e(q.id) + '">Q' + Number(q.id.slice(1)) + '. ' + e(q.text) + '</a></li>').join('') + '</ul></details>' +
      '<p><b>' + shown.length + '</b> shown · ' + list.length + ' events, ' + list.filter(v => v.funnel).length + ' in the funnel, ' + list.filter(v => v.proposed).length + ' with proposed names. Event names and destinations also show on each screen in All screens.</p>' +
      '<datalist id="ev-to">' + ['GA4, HubSpot', ...DEST].map(d => '<option value="' + e(d) + '">').join('') + '</datalist>' +
      '<div class="reg-w"><table class="dv"><colgroup><col style="width:21%"><col style="width:16%"><col style="width:15%"><col style="width:18%"><col style="width:18%"><col style="width:12%"></colgroup><thead><tr><th>Event</th><th>Fires when</th><th>Send with it</th><th>Goes to</th><th>Today</th><th>Screens</th></tr></thead><tbody>' +
      (body || '<tr><td colspan="6">No events match.</td></tr>') + '</tbody></table></div>' +
      '<details class="none" data-d="missing"' + (isOpen ? ' open' : '') + '><summary>Screens not in this table (' + missing.length + ')</summary><p class="mut">All screens shows what their screen notes say, where there is anything.</p>' +
      missing.map(r => '<span>' + U.link(r) + ' ' + e(r.name) + (r.events.length ? ' <span class="mut">(' + e(r.events.join(', ')) + ')</span>' : '') + (can ? ' <button type="button" class="pb" data-add="' + e(r.code) + '"' + dis + '>Add event</button>' : '') + '</span>').join('') + '</details>';
  }

  window.PLAN = { apply, draw, rows: eventRows };
  const after = document.getElementById('qbtn') || document.getElementById('taskbtn');
  const button = (id, text, view) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = text; b.onclick = () => U.open(view); return b; };
  if (after) after.after(button('racibtn', 'RACI', 'raci'), button('evbtn', 'Event tracking', 'events'));
})();
