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
  /* what an event is "Built in". The keys are permanent: task addresses (#task-web) and saved owners use them. */
  const TEAMS = [['web', 'Website'], ['id', 'Account'], ['lic', 'Licensing'], ['pro', 'Lumion Pro'], ['cloud', 'Cloud and AI'], ['buy', 'Checkout']];
  /* The 12 tracking tasks. An event belongs to the one build task of what it is built in; test and funnel only point at the funnel events.
     Owner, status and dates are saved on the task alone (settings/mptasks, keyed by the id below); every other page reads them from there. */
  const TRACK = [
    { id: 'consent', step: 'prepare', title: 'Agree on the user ID and consent rules', about: 'Which ID joins one person across the website, the app and Cloud, and what may be sent without consent.', questions: ['q144', 'q146', 'q155', 'q156'] },
    { id: 'mixpanel', step: 'prepare', title: 'Set up Mixpanel', about: 'Projects for test and production, access, and how anonymous and signed-in activity are joined.', tab: 'mp', questions: ['q137', 'q160'] },
    { id: 'ga4', step: 'prepare', title: 'Set up GA4', about: 'Register the parameters before reports need them.', tab: 'ga', questions: ['q153', 'q160'] },
    { id: 'hubspot', step: 'prepare', title: 'Create the HubSpot properties', about: 'The contact properties the events write to, and how a person is matched.', tab: 'hs', questions: ['q005', 'q148', 'q151', 'q158'] },
    { id: 'web', step: 'build', title: 'Add the Website events', questions: ['q150'] },
    { id: 'id', step: 'build', title: 'Add the Account events', questions: ['q140', 'q141', 'q149'] },
    { id: 'lic', step: 'build', title: 'Add the Licensing events', questions: ['q159'] },
    { id: 'pro', step: 'build', title: 'Add the Lumion Pro events', questions: ['q138', 'q145'] },
    { id: 'cloud', step: 'build', title: 'Add the Cloud and AI events', questions: ['q147'] },
    { id: 'buy', step: 'build', title: 'Add the Checkout events', questions: ['q142', 'q157', 'q161'] },
    { id: 'test', step: 'finish', title: 'Test the whole path from sign-up to purchase', about: 'Walk the path once and check that every funnel event arrives.', funnel: true, questions: [] },
    { id: 'funnel', step: 'finish', title: 'Build the funnel report', about: 'One report from sign-up to purchase, on the funnel events.', funnel: true, questions: [] }
  ];
  const STEPS = [['prepare', 'Prepare'], ['build', 'Build events'], ['finish', 'Finish']];
  const isTeam = k => TEAMS.some(t => t[0] === k);
  const slug = key => String(key).replace(/_/g, '-');
  const tools = v => DEST.filter(d => String(v).includes(d));
  const text = (v, d) => typeof v === 'string' ? v.slice(0, 300) : d;
  /* an event added on this page is built where the other events of its screen (or its journey) are */
  const teamFor = code => {
    const [j, n] = code.split('-'), near = [];
    R.catalog.forEach(c => c.codes.forEach(x => { const [k, m] = x.split('-'); if (k === j) near.push([Math.abs(m - n), c.team === 'web' ? 1 : 0, c.team]); }));
    near.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return near.length ? near[0][2] : 'web';
  };
  /* one row per event: the starting list, with what the owner saved on top */
  function eventRows() {
    const stored = saved('events'), mix = row => { const o = stored[row.key]; if (!o) return row; const n = clean(o.e)[0]; return Object.assign({}, row, { e: n || row.e, to: text(o.to, row.to), when: text(o.when, row.when), send: text(o.send, row.send), proposed: false, changed: true }); };
    const base = R.catalog.map(c => mix(Object.assign({ to: '', when: '', send: '' }, c, { key: c.id })));
    const added = Object.keys(stored).filter(k => /^n-T\d+-\d+$/.test(k)).map(k => mix({ key: k, codes: [k.slice(2)], e: '', to: '', when: '', send: '', team: '', added: true })).filter(v => v.e)
      .map(v => Object.assign(v, { team: isTeam(stored[v.key].team) ? stored[v.key].team : teamFor(v.codes[0]) }));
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
     Mixpanel EU was read on 23 Dec 2026 (SPEC.mp in spec-data.js). */
  const RULES = [
    ['One user ID', 'Proposed: after sign-in every event carries the Lumion identity ID as the Mixpanel user ID, the same ID as in HubSpot. No email or name in event properties. Desktop should send only the anonymous install ID until privacy has answered; today\'s Lumion Pro builds already send a user ID (Q144).'],
    ['On every event', 'platform (web, desktop, cloud), app version, plan or trial state, source tag, and a flag for test and internal use.'],
    ['How it is sent', 'Website events go to GA4. Desktop and Cloud send to our backend, which forwards to Mixpanel. Account, licensing and payment events are sent by the server that makes the change. Only the backend writes to HubSpot, and each first-time date is written once.'],
    ['Done means', 'With a test account the event appears once, with every property, in each tool listed under Goes to.']
  ];
  const GENERAL = [
    'Decide where an event goes: pages a visitor sees without an account send to GA4. Everything after the account exists (web app, Lumion Pro, our servers) sends to Mixpanel. An event listed under both goes to GA4 only when it happens on a public page. HubSpot only receives a few facts about a person.',
    'Copy event and property names exactly as written here. They are lowercase with underscores, and capital letters count.',
    'Send only the values from the lists. Never send the text shown on a button or screen.',
    'Never send a name, an email address or anything a person typed.',
    'Open an event in All events and open its arrow to see a ready-made example of what to send.'
  ];
  const HOWTO = {
    hs: { steps: [
      'Create the properties first. In HubSpot open Settings, then Properties, choose Contact properties and press Create property.',
      'Copy the label, the field type and, for dropdowns, every option from the table. Check the internal name before saving, because it cannot be changed afterwards. Properties marked Exists only need the new options added.',
      'Only our server writes to HubSpot, never the website or the app. Use a private app token that may read and write contacts.',
      'When an event happens, find the contact by Lumion identity ID, or by email if there is no ID yet. If neither finds one, create the contact with the email (proposed, see Q158). Then update the contact by its HubSpot record ID.',
      'Dates are sent like 2026-12-23T09:30:00Z. Dropdowns take the stored value, not the label. Several checkboxes are joined with ";".',
      'Follow the write rule: "Write only if empty" means read the contact first and leave a filled value alone.',
      'Test with one test account and check the contact record shows the values.'
    ], sources: [['Property field types', 'https://knowledge.hubspot.com/properties/property-field-types-in-hubspot'], ['Create and edit properties', 'https://knowledge.hubspot.com/properties/create-and-edit-properties'], ['HubSpot custom events, which we do not use', 'https://developers.hubspot.com/docs/api-reference/events-send-event-completions-v3/guide']] },
    mp: { steps: [
      'Nothing has to be created first. Mixpanel adds an event or property the first time it receives it, so a spelling mistake creates a second property. Copy names exactly.',
      'There are two kinds of property. An event property describes one action, such as which plan was clicked. A user profile property describes the person, such as how they signed up, and is stored once per person.',
      'On the website, use the Mixpanel JavaScript library: call mixpanel.identify with the Lumion identity ID after sign-in and mixpanel.reset on sign-out. It then adds the IDs itself.',
      'Lumion Pro, Cloud and our servers send through our backend.',
      'From the backend, send $device_id (the anonymous browser or install ID) whenever it is known, and after sign-in also $user_id (the Lumion identity ID), so the two histories join. Until Q144 (privacy) is answered, Lumion Pro sends the install ID only.',
      'Give every event its own $insert_id, so a retry is not counted twice, and the time it happened.',
      'Keep the type the same every time: a number is never sent as text.',
      'Set profile properties with the people or engage call: "set once" for facts that never change, "set" for plan_state.',
      'After the first test events, check them in Mixpanel\'s live events view and add a short description for each in Lexicon.'
    ], sources: [['Events and properties', 'https://docs.mixpanel.com/docs/data-structure/events-and-properties'], ['Reserved properties', 'https://docs.mixpanel.com/docs/data-structure/property-reference/reserved-properties'], ['Identifying users', 'https://docs.mixpanel.com/docs/tracking-methods/id-management/identifying-users-simplified'], ['Lexicon', 'https://docs.mixpanel.com/docs/data-governance/lexicon']] },
    ga: { steps: [
      'Register the parameters first, or reports will not show them. In GA4 open Admin, then Data display, then Custom definitions.',
      'For each row marked dimension, create a custom dimension with scope Event, using the parameter name exactly. For each row marked metric, create a custom metric. Rows marked "do not register" need nothing.',
      'On the page, call gtag("event", name, parameters) when the thing happens. Do not send page_view yourself: GA4 already does.',
      'After sign-in set user_id to the Lumion identity ID.',
      'True or false and lists arrive as text. Keep names within 40 characters and values within 100.',
      'For test users also send traffic_type "internal", so the internal traffic filter can remove them.',
      'Test with DebugView, which only shows events sent in debug mode (turn it on with Tag Assistant or the debug_mode parameter). New dimensions can take a day or two to show in reports.'
    ], sources: [['Naming rules', 'https://support.google.com/analytics/answer/13316687'], ['Collection limits', 'https://support.google.com/analytics/answer/9267744'], ['Custom dimension limits', 'https://support.google.com/analytics/answer/12229528']] }
  };
  const STATE = { Sending: 'Exists', Change: 'Exists, needs change', Check: 'Confirm with team', New: 'New', None: 'Not checked' };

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
.reg .pm{display:inline-block;margin:0 4px 3px 0}.reg .pm i{font-size:11px;color:var(--mut);font-style:normal}
.reg table.sp{width:100%;border-collapse:collapse;font-size:12px;margin:0 0 8px}.reg table.sp th,.reg table.sp td{padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
.reg table.dv tr.sr>td{background:var(--bg);position:relative;padding:8px 14px 14px 44px}.reg table.dv tr.sr>td::before{content:"";position:absolute;left:15px;top:0;bottom:14px;border-left:1.5px solid var(--line)}.reg tr.sr pre{background:var(--card)}.reg tr.sr h4{margin:10px 0 4px;font-size:13px}.reg tr.sr pre{margin:0;padding:8px 10px;border:1px solid var(--line);border-radius:6px;font-size:12px;white-space:pre-wrap;overflow-wrap:anywhere;max-width:560px}
@media(max-width:900px){.reg table.sp,.reg table.sp tbody,.reg table.sp tr,.reg table.sp td{display:block}.reg table.sp thead{display:none}.reg table.sp tr{margin:0 0 6px;border:1px solid var(--line);border-radius:6px}.reg table.sp td{border:0}.reg table.sp td::before{content:attr(data-l);display:block;font-size:11px;color:var(--mut)}}
.reg h3{font-size:15px;margin:18px 0 6px}.reg .teams button[aria-pressed="true"]{background:var(--acc);border-color:var(--acc);color:var(--card)}
.reg p.etabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;align-items:stretch}.reg .etabs button.pb{display:flex;flex-direction:column;justify-content:flex-start;align-items:flex-start;gap:3px;margin:0;padding:8px 12px;border-radius:8px;text-align:left;white-space:normal}.reg .etabs button b{font-size:13px}.reg .etabs button b .lg{vertical-align:-2px}.reg .etabs button span:not(.lg){font-size:12px;line-height:1.35;color:var(--mut)}.reg .etabs button[aria-pressed="true"] span:not(.lg){color:var(--card)}@media(max-width:900px){.reg p.etabs{grid-template-columns:repeat(2,minmax(0,1fr))}}
.reg .reg-w>table.dv,.reg .reg-w>table.prop{min-width:0}.reg table.dv tr[data-key]{scroll-margin-top:calc(var(--th,40px) + 44px)}.reg table.dv tr.hit>td{background:rgba(64,120,220,.14)}
.reg button.evl{font:inherit;color:var(--acc);background:none;border:0;padding:0;cursor:pointer;text-align:left}.reg button.evl:hover{text-decoration:underline}
.reg .ev-n{font-weight:700}.reg .step{display:block;font-size:11px;color:var(--mut)}.reg table.prop tbody tr.m{cursor:auto}.reg ul.mpp{list-style:none;margin:0 0 12px;padding:0}.reg table.prop tr.every>td{background:var(--bg)}.reg .mpp li{margin:0 0 10px;padding-top:8px;border-top:1px solid var(--line);overflow-wrap:anywhere}.reg .mpp li>div+div{margin-top:3px}.reg .mpl{display:grid;grid-template-columns:52px 1fr;gap:0 8px}.reg .lb{color:var(--mut);font-size:11px;font-weight:700}.reg .mpp-t{margin-top:7px}.reg .mpp-t .lb{display:block}.reg td .mpp li:first-child{padding-top:0;border-top:0}.reg td .mpp{margin:0}.reg td .mpp li:last-child{margin:0}.reg .mpp .mut{color:var(--mut)}.reg div+ul.mpp,.reg p+ul.mpp{columns:2 420px;column-gap:32px}.reg .mpp li{break-inside:avoid}.reg .st{display:inline-block;font-size:11px;font-weight:700;border:1px solid var(--mut);border-radius:999px;padding:0 7px}.reg .st-Sending{border-color:var(--acc);color:var(--acc)}.reg .st-New{background:var(--ink);border-color:var(--ink);color:var(--card)}.reg .st-Check{border-style:dashed}
.reg .reg-w table.sp thead th{position:static}a.evl{color:var(--acc);overflow-wrap:anywhere;font-weight:600}.reg button.evl{max-width:100%}.reg button.evl code{white-space:normal;overflow-wrap:anywhere}.reg .teams button[aria-pressed="true"] .lg svg{fill:currentColor!important}.reg ul.how,.reg ol.how{margin:6px 0;padding-left:20px;max-width:760px}.reg ol.how li{margin:0 0 4px}
@media(max-width:900px){.reg table.dv,.reg table.dv tbody,.reg table.dv tr,.reg table.dv td{display:block;width:auto}.reg table.dv colgroup{display:none}.reg table.dv td{border:0;padding:3px 9px}.reg table.dv td::before{content:attr(data-l);display:block;font-size:11px;color:var(--mut)}.reg dl.rules{display:block}.reg dl.rules dd{margin:0 0 6px}}
`;
  document.head.appendChild(st);

  const F = { q: '', tab: '', open: new Set(), team: [], to: [], state: [], st: [], param: [], scr: [], hstype: [], hsst: [], gakind: [], by: [], mpnext: [], mpwho: [] };
  let edit = null;
  /* what was typed and not saved, per row, so opening another row loses nothing */
  const drafts = {};

  const BAR = '<!--bar-->';
  const CHEV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>';
  function draw(view) {
    const panel = document.getElementById('panel'), title = view === 'raci' ? 'RACI' : 'Event tracking';
    U.page(title);
    panel.innerHTML = '<div class="reg">' + (view === 'events' ? tabsHtml() + '<div class="ph"></div><div class="reg-f"><span class="q">' + U.ico('search') + '<input type="search" data-f="q" placeholder="Search event, screen, code" size="30" aria-label="Search events" value="' + e(F.q) + '"></span><span class="pills"></span></div>' : '') +
      '<p class="reg-s" aria-live="polite"></p><div class="pl"></div></div>';
    const root = panel.firstElementChild, box = root.querySelector('.pl'), head = root.querySelector('.ph');
    const uniqSorted = a => [...new Set(a)].sort().map(x => [x, x]);
    const onEvents = () => !F.tab, not = t => F.tab !== t;
    const fb = view === 'events' ? U.filterBar(root, root.querySelector('.pills'), {
      key: 'events3', initial: ['team', 'to', 'st', 'param', 'hstype', 'hsst', 'gakind', 'by', 'mpnext', 'mpwho'],
      defs: () => [
        { k: 'team', label: 'Built in', none: 'any', hidden: !onEvents() && F.tab !== 'mp', options: () => TEAMS },
        { k: 'to', label: 'Sent to', none: 'any', hidden: !onEvents(), options: () => [...DEST.map(d => [d, d]), ['none', 'Not set']] },
        { k: 'st', label: 'Today', none: 'any', hidden: !onEvents(), options: () => Object.entries(STATE) },
        { k: 'param', label: 'Parameter', none: 'any', hidden: !onEvents(), options: () => uniqSorted(eventRows().flatMap(paramsOf)) },
        { k: 'scr', label: 'Screen', none: 'any', hidden: !onEvents(), options: () => { const names = {}; U.rows().forEach(r => { names[r.code] = r.name; }); return uniqSorted(eventRows().flatMap(v => v.codes)).sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true })).map(([c]) => [c, c + ' ' + (names[c] || '')]); } },
        { k: 'state', label: 'Names', none: 'any', hidden: !onEvents(), options: () => [['set', 'Confirmed'], ['proposed', 'Proposed']] },
        { k: 'hstype', label: 'HubSpot field type', none: 'any', hidden: not('hs'), options: () => uniqSorted(Object.values(SPEC.hubspot).map(h => h.type)) },
        { k: 'hsst', label: 'HubSpot property', none: 'any', hidden: not('hs'), options: () => [['Exists', 'Exists'], ['Create', 'Create']] },
        { k: 'gakind', label: 'GA4 register as', none: 'any', hidden: not('ga'), options: () => ['dimension', 'metric', 'do not register'].map(x => [x, x]) },
        { k: 'mpnext', label: 'Next step', none: 'any', hidden: not('mp'), options: () => Object.values(STEP).map(x => [x, x]) },
        { k: 'mpwho', label: 'Owner', none: 'any', hidden: not('mp'), options: () => uniqSorted(eventRows().filter(v => tools(v.to).includes('Mixpanel')).map(whoOf)) },
        { k: 'by', label: 'Event', none: 'any', hidden: onEvents() || F.tab === 'mp', options: () => uniqSorted(eventRows().filter(v => tools(v.to).includes(TOOL[F.tab]) && (F.tab !== 'hs' || SPEC.eventProps[idOf(v)])).map(v => v.e)) }
      ],
      get: k => F[k], set: (k, v) => { F[k] = v; }, changed: () => fill(),
      columns: () => { const key = F.tab === 'mp' ? 'mpsteps' : F.tab ? F.tab + 'props' : 'events'; return U.colApi(key, COLS_OF[key].slice(1).map(c => [c[0], c[1]]), () => fill()); }
    }) : null;
    const fill = () => {
      U.hidePv(); apply();
      root.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === F.tab)));
      const at = document.activeElement && box.contains(document.activeElement) ? ['data-cell', 'data-ed', 'data-edit', 'data-add', 'data-sort'].map(a => [a, document.activeElement.getAttribute(a)]).find(x => x[1]) : null;
      const inT = at && at[0] === 'data-sort' ? 'table[data-t="' + document.activeElement.closest('table').dataset.t + '"] ' : '';
      const pos = at && document.activeElement.selectionStart, wrap0 = box.querySelector('.reg-w'), left = wrap0 ? wrap0.scrollLeft : 0, up = wrap0 ? wrap0.scrollTop : 0, opened = [...root.querySelectorAll('details[data-d][open]')].map(d => d.dataset.d);
      root.querySelector('.reg-s').textContent = U.status() || '';
      /* what stands above the search and filter bar (title, instructions) is apart from what stands below it */
      const parts = (view === 'raci' ? raciHtml() : eventsHtml()).split(BAR);
      if (head) head.innerHTML = parts.length > 1 ? parts.shift() : '';
      box.innerHTML = parts.join('');
      opened.forEach(k => { const d = root.querySelector('details[data-d="' + CSS.escape(k) + '"]'); if (d) d.open = true; });
      box.querySelectorAll('table[data-t]').forEach(t => { U.columns(t, t.dataset.t, Object.fromEntries(COLS_OF[t.dataset.t].map(c => [c[0], c[2]]))); });
      box.querySelectorAll('.reg-w').forEach(U.freeze); const wrap = box.querySelector('.reg-w'); if (wrap) { wrap.scrollLeft = left; wrap.scrollTop = up; }
      if (fb) fb.render();
      if (view === 'events' && !want) { try { history.replaceState(null, '', hash()); } catch (x) {} }
      if (toSteps && root.querySelector('#mp-steps')) { toSteps = false; settle(() => { const h = root.querySelector('#mp-steps'); if (h) h.scrollIntoView({ block: 'start' }); }); }
      if (want && view === 'events' && box.querySelector('tr[data-key="' + CSS.escape(want) + '"]')) { const k = want; want = ''; reveal(k); }
      if (at) { const x = box.querySelector(inT + '[' + at[0] + '="' + CSS.escape(at[1]) + '"]'); if (x) { x.focus({ preventScroll: true }); if (pos != null && x.setSelectionRange) x.setSelectionRange(pos, pos); } }
    };
    let due = 0;
    U.setRedraw(() => { if (!due) due = setTimeout(() => { due = 0; if ((U.on('raci') || U.on('events')) && root.isConnected) fill(); }, 50); });
    const can = () => U.loaded() && U.canEdit();
    const writeEvent = (key, v) => { const rows = Object.assign({}, saved('events')); if (v) rows[key] = v; else delete rows[key]; U.write('settings/events', Object.keys(rows).length ? { rows } : {}); };
    root.addEventListener('click', ev => {
      const t = ev.target, a = t.closest('a[data-go]'); if (a) { ev.preventDefault(); U.goTo(a.dataset.go); return; }
      const b = t.closest('button');
      if (!b) {
        const row = t.closest('table[data-t="events"] tbody tr.m'), tw = row && row.querySelector('[data-spec]');
        if (tw && !t.closest('a,input,select,textarea,label,summary') && !String(getSelection())) tw.click();
        return;
      }
      if (b.dataset.sort) { U.sortBy(b.closest('table').dataset.t, b.dataset.sort); fill(); return; }
      if (b.dataset.ev) {
        U.mark(snapshot());
        /* from the Properties tab to the event's row: all events, no filters, its build spec open */
        const k = b.dataset.ev; unfilter(k);
        const input = root.querySelector('[data-f="q"]'); if (input) input.value = '';
        fill();
        reveal(k);
        return;
      }
      if (b.dataset.spec) {
        const k = b.dataset.spec, at = b.closest('tr').getBoundingClientRect().top;
        if (F.open.has(k)) F.open.delete(k); else F.open.add(k);
        fill(); const x = box.querySelector('[data-spec="' + CSS.escape(k) + '"]'); if (x) x.focus({ preventScroll: true });
        /* the row stays where it was, also after the tool logos have been put in and rows have grown */
        settle(() => { const row = box.querySelector('tr[data-key="' + CSS.escape(k) + '"]'); if (!row) return; const by = row.getBoundingClientRect().top - at, wrap = row.closest('.reg-w'); if (wrap.classList.contains('box')) wrap.scrollTop += by; else scrollBy(0, by); });
        return;
      }
      if (b.dataset.tab !== undefined) {
        if (F.tab === b.dataset.tab) return;
        U.mark(snapshot()); F.tab = b.dataset.tab; F.by = []; fill(); scrollTo(0, 0); const x = root.querySelector('[data-tab="' + b.dataset.tab + '"]'); if (x) x.focus({ preventScroll: true }); return;
      }
      if (!can()) return;
      const find = k => eventRows().find(v => v.key === k);
      const focusEd = () => box.querySelector('[data-ed="e"]');
      if (b.dataset.edit) { const v = find(b.dataset.edit); edit = drafts[v.key] = drafts[v.key] || { key: v.key, e: v.e, when: v.when, send: v.send, to: v.to, team: v.team }; fill(); const x = focusEd(); if (x) x.focus(); return; }
      if (b.dataset.add) { const k = 'n-' + b.dataset.add; edit = drafts[k] = drafts[k] || { key: k, e: '', when: '', send: '', to: 'Mixpanel', team: teamFor(b.dataset.add), fresh: true }; F.tab = ''; fill(); const x = focusEd(); if (x) { x.focus(); x.scrollIntoView({ block: 'center' }); } return; }
      if (b.dataset.cancel) return cancel();
      if (b.dataset.save) {
        const k = edit.key, v = find(k), now = {}; ['e', 'when', 'send', 'to'].forEach(f => { now[f] = String(edit[f]).trim(); });
        /* saving without a change writes nothing, so a proposed name stays proposed; an empty name is not saved */
        if (!now.e && !k.startsWith('n-')) { const x = focusEd(); if (x) x.focus(); return; }
        if (!now.e && k.startsWith('n-')) writeEvent(k, null); else if (now.e && (!v || ['e', 'when', 'send', 'to'].some(f => now[f] !== v[f]) || k.startsWith('n-') && edit.team !== v.team)) writeEvent(k, Object.assign(now, { e: [now.e] }, k.startsWith('n-') ? { team: edit.team } : {}));
        delete drafts[k];
        edit = null; fill(); const x = box.querySelector('[data-edit="' + CSS.escape(k) + '"]'); if (x) x.focus(); return;
      }
      if (b.dataset.confirm) { const v = find(b.dataset.confirm); writeEvent(v.key, Object.assign({ e: [v.e], to: v.to, when: v.when, send: v.send }, v.added ? { team: v.team } : {})); fill(); return; }
      if (b.dataset.reset) { delete drafts[b.dataset.reset]; edit = null; writeEvent(b.dataset.reset, null); fill(); }
    });
    const cancel = () => { const k = edit.key; delete drafts[k]; edit = null; fill(); const x = box.querySelector('[data-edit="' + CSS.escape(k) + '"]'); if (x) x.focus(); };
    root.addEventListener('change', ev => {
      const c = ev.target; if (edit && c.dataset.ed === 'team') edit.team = c.value;
      if (!c.dataset.cell || !can()) return;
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
    const set = { source_tag: 'direct', page: '/download', button_id: 'download_windows', country: 'NL', screen_name: 'you_are_all_set', email_type: 'welcome', app_version: '2027.0.1', currency: 'EUR', price: 799, amount: 799, item_id: '<library item ID>' };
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
    /* allowed values differ by event, so the example takes this event's */
    if (id === 'photo_mode_opened') { props.mode = 'photo'; props.state = 'enter'; }
    if (id === 'cloud_uploaded') props.result = 'done';
    props.platform = sender;
    props.plan_state = id === 'purchase_completed' ? 'paid' : id === 'trial_ended' || id === 'trial_expired_shown' ? 'trial_expired' : sender === 'web' ? 'anonymous' : 'trial_active';
    const par = table(['Parameter', 'Type', 'Allowed values or format', 'Meaning'], own.map(n => known(n) ? ['<code>' + e(n) + '</code>', SPEC.params[n].t, e(SPEC.params[n].v), e(SPEC.params[n].d)] : ['<code>' + e(n) + '</code>', todo, todo, '']));
    let out = '<h4>Parameters</h4>' + (own.length ? par : '<p>None of its own.</p>') + '<p class="mut">Every event also sends ' + SPEC.common.map(n => '<code>' + n + '</code>').join(', ') + '. Their values are listed under the Mixpanel and GA4 tabs.</p>';
    if (to.includes('Mixpanel')) out += '<h4>Mixpanel</h4>' + (sender === 'web' ? '<pre>' + e('mixpanel.track("' + name + '", ' + JSON.stringify(props, null, 1) + ')') + '</pre>'
      : '<p class="mut">' + (sender === 'server' ? 'Sent by the server that makes the change.' : 'Sent to our backend, which forwards it to Mixpanel.') + (sender === 'desktop' ? ' Until Q144 is answered, send the install ID only, without the Lumion ID.' : '') + '</p><pre>' + e(JSON.stringify({ event: name, properties: Object.assign(sender === 'desktop' ? {} : { $user_id: '<lumion_id>' }, { $device_id: sender === 'desktop' ? '<install ID>' : '<browser ID>', $insert_id: '<unique ID per event>', time: 1797968400 }, props) }, null, 1)) + '</pre>');
    if (to.includes('GA4')) {
      const flat = {}; all.forEach(n => { const x = props[n]; flat[n] = Array.isArray(x) ? x.join(',') : typeof x === 'boolean' ? String(x) : x; });
      out += '<h4>GA4</h4>' + (name === 'page_view' ? '<p>Collected by GA4 itself. Add the parameters to the page configuration.</p>' : '<pre>' + e('gtag("event", "' + name + '", ' + JSON.stringify(flat, null, 1) + ')') + '</pre>') +
        '<p class="mut">Register as custom dimensions or metrics: see the GA4 tab.</p>';
    }
    if (to.includes('HubSpot')) {
      const ids = SPEC.eventProps[id] || [];
      out += '<h4>HubSpot contact properties</h4>' + (ids.length ? table(HSH, ids.map(hsRow)) : '<p>' + 'No property is defined for this event yet.' + '</p>');
    }
    if (SPEC.notes[id]) out += '<p><b>Note:</b> ' + e(SPEC.notes[id]) + '</p>';
    return out;
  }
  /* columns: [id, heading, default width, header filter] */
  const EC = [['screen', 'Event', 21, 'team'], ['when', 'Fires when', 16], ['send', 'Send with it', 15, 'param'], ['to', 'Goes to', 18, 'to'], ['today', 'Today', 18, 'st'], ['screens', 'Screens', 12, 'scr']];
  const HSC = [['screen', 'Property', 20], ['type', 'Field type', 16, 'hstype'], ['values', 'Values', 30], ['rule', 'Write rule', 19], ['by', 'Set by', 15, 'by']];
  const GAC = [['screen', 'Parameter', 18], ['kind', 'Register as', 14, 'gakind'], ['now', 'In GA4 today', 13], ['values', 'Allowed values or format', 30], ['meaning', 'Meaning', 23], ['by', 'Sent by', 15, 'by']];
  const MSC = [['screen', 'Our event', 19, 'team'], ['inmp', 'In Mixpanel today', 18], ['next', 'Next step', 18, 'mpnext'], ['who', 'Owner', 9, 'mpwho'], ['props', 'Properties to send', 36]];
  const COLS_OF = { events: EC, hsprops: HSC, mpsteps: MSC, gaprops: GAC };
  /* what each Mixpanel row asks for, in the order it needs attention */
  const STEP = { hush: 'Decision for Hush', check: 'Team check', change: 'Developer change', build: 'Developer build', done: 'Spec changed to match', none: 'Nothing to do' };
  const stepOf = n => SPEC.mp.steps[n] || (SPEC.mp.events[n] ? ['check', ''] : ['build', 'Add the event.']);
  /* a finished event can still carry a property a team has to settle */
  const stillOpen = v => paramsOf(v).filter(n => SPEC.mp.events[v.e] && !SPEC.common.includes(n) && ['check', 'change'].includes((SPEC.mp.step[n] || [])[0]));
  /* the owner is the one on the event's build task; it is set in Tasks only */
  const whoOf = v => taskState(v.team).owner || 'To assign';
  const qlink = s => e(s).replace(/Q(\d{3})/g, '<a href="#questions=q$1" data-q="q$1">Q$1</a>');
  /* what Mixpanel keeps once per person */
  const PROFILE = [
    ['account_created_at', 'date', 'ISO 8601 UTC', 'When the account was created. Set once', ['account_created']],
    ['trial_signup_method', 'text', 'email | google | microsoft', 'How the person signed up. Set once', ['account_created']],
    ['source_tag', 'text', 'as the event parameter', 'Marketing source at sign-up. Set once', ['account_created']],
    ['plan_state', 'text', 'free | trial_active | trial_expired | paid', 'Current plan. Set again at each change', ['account_created', 'trial_started', 'trial_ended', 'purchase_completed']]
  ];
  const RESERVED = [['$user_id', 'text', 'Lumion identity ID', 'Who the person is, after sign-in'], ['$device_id', 'text', 'anonymous browser or install ID', 'The device, before and after sign-in'],
    ['$insert_id', 'text', 'unique ID per event', 'Stops a retry being counted twice'], ['time', 'number', 'Unix time in seconds', 'When it happened']];
  const NO_REG = ['transaction_id', 'page', 'currency'];
  const headOf = (key, cols) => cols.map(c => { const x = U.sortHead(key, c[0], c[1]); return c[3] ? U.filterHead(x, c[3], c[3] === 'team' ? 'built in' : c[1].toLowerCase(), (F[c[3]] || []).length) : x; }).join('');
  const cmp = (s, a, b) => s.d * (typeof a === 'number' ? a - b : String(a).localeCompare(String(b)));
  const has = (f, v) => !f.length || v.some(x => f.includes(x));
  const found = words => !F.q || words.join(' ').toLowerCase().includes(F.q.toLowerCase());
  /* a cell is [value to sort by, html] */
  function sorted(key, rows, first) {
    const cols = COLS_OF[key], s = U.sortOf(key), i = s ? cols.findIndex(c => c[0] === s.c) : -1;
    if (i >= 0) rows = [...rows].sort((a, b) => cmp(s, a[i][0], b[i][0]));
    return '<div class="reg-w"><table class="prop" data-t="' + key + '"><colgroup></colgroup><thead><tr>' + headOf(key, cols) + '</tr></thead><tbody>' +
      (first ? '<tr class="m every">' + first.map((c, n) => '<td data-c="' + cols[n][0] + '"' + (n ? ' data-l="' + cols[n][1] + '"' : '') + '>' + c + '</td>').join('') + '</tr>' : '') +
      (rows.map(r => '<tr class="m">' + r.map((c, n) => '<td data-c="' + cols[n][0] + '"' + (n ? ' data-l="' + cols[n][1] + '"' : '') + '>' + c[1] + '</td>').join('') + '</tr>').join('') || '<tr><td colspan="' + cols.length + '">No rows match the search and filters.</td></tr>') + '</tbody></table></div>';
  }
  const evl = v => '<button type="button" class="evl" data-ev="' + e(v.key) + '" title="Show in the events table"><code>' + e(v.e) + '</code></button>';
  const links = (rows, key) => !rows.length ? '–' : rows.slice(0, 4).map(evl).join(' ') + (rows.length > 4 ? '<details data-d="' + e(key) + '"><summary>' + (rows.length - 4) + ' more</summary>' + rows.slice(4).map(evl).join(' ') + '</details>' : '');
  const howto = (k, extra) => '<details class="none" data-d="i-' + k + '"><summary>Instructions</summary>' + (extra || '') + '<ol class="how">' + HOWTO[k].steps.map(x => '<li>' + e(x) + '</li>').join('') + '</ol><p><b>For every tool</b></p><ul class="how">' + GENERAL.map(x => '<li>' + e(x) + '</li>').join('') + '</ul><p class="mut">Checked 23 Dec 2026: ' + HOWTO[k].sources.map(x => '<a href="' + x[1] + '" target="_blank" rel="noopener">' + e(x[0]) + '</a>').join(', ') + '.</p></details>';
  const ga4State = n => NO_REG.includes(n) ? 'Built in' : [...SPEC.ga4.dimensions, ...SPEC.ga4.metrics].includes(n) ? 'Registered' : 'To register';
  function ga4Has(events, names) {
    const G = SPEC.ga4, code = a => a.map(n => '<code>' + e(n) + '</code>').join(', ');
    const want = [...new Set(events.map(v => v.e))], have = want.filter(n => G.events.some(x => x[0] === n));
    const need = m => names.filter(n => !NO_REG.includes(n) && (SPEC.params[n].t === 'number') === m && ga4State(n) === 'To register').length;
    return '<details class="none" data-d="has-ga"><summary>What GA4 already has</summary>' +
      '<p>Lumion Main Site property, events of the 30 days before ' + e(G.checked) + '. Of the ' + want.length + ' events planned for GA4, ' + have.length + (have.length === 1 ? ' exists' : ' exist') + ' under that name' + (have.length ? ': ' + code(have) : '') + '.</p>' +
      '<p><b>Close to planned ones, check before building:</b> ' + code(['purchase', 'file_download', 'form_submit_validation_free_trial_form']) + '.</p>' +
      '<p><b>Events (' + G.events.length + '), with their counts:</b> ' + G.events.map(x => '<code>' + e(x[0]) + '</code> ' + x[1].toLocaleString('en-US')).join(', ') + '.</p>' +
      '<p><b>Custom dimensions (' + G.dimensions.length + ' of 50):</b> ' + code(G.dimensions) + '.</p>' +
      '<p><b>Custom metrics (' + G.metrics.length + ' of 50):</b> ' + code(G.metrics) + '.</p>' +
      '<p>Adding ours would make ' + (G.dimensions.length + need(false)) + ' dimensions and ' + (G.metrics.length + need(true)) + ' metrics, with a limit of 50 each. Parameters that are sent but not registered cannot be seen here.</p></details>';
  }
  const mpState = n => SPEC.mp.params[n] || 'Not found';
  const mpNext = n => SPEC.mp.step[n] || ['build', 'Developer adds it'];
  /* one property as a developer needs it: name, what to do about it, what it holds */
  function mpProp(n, d, profile, fresh) {
    /* an event Mixpanel does not have yet needs every property added, whatever other events already send */
    const next = mpNext(n), [k, t] = fresh && (next[0] === 'done' || next[0] === 'none') && n[0] !== '$' ? ['build', ''] : next, today = mpState(n);
    const todo = k === 'build' ? 'Add' : k === 'none' ? 'Already there' : k === 'done' ? t : STEP[k] + ': ' + t;
    const values = String(d.v || '').split('; ').filter(Boolean).map(x => x === 'as the event parameter' ? 'Same as the event parameter' : x.split(' | ').join(', '));
    return '<li><div><code>' + e(n) + '</code> <span class="mut">' + e(d.t) + (profile ? ', on the user profile' : '') + '</span></div>' +
      mpLine('Holds', e(stop(d.d))) +
      (values.length ? mpLine('Values', values.map(x => e(stop(x))).join('<br>')) : '') +
      (k !== 'done' && k !== 'none' && !/^Not found/.test(today) ? mpLine('Today', qlink(stop(today))) : '') +
      mpLine('To do', '<b>' + qlink(stop(todo)) + '</b>') + '</li>';
  }
  /* every piece of a cell gets its own labelled line and ends like a sentence, so it is clear where one stops */
  const stop = t => { const x = String(t || '').trim(); return !x || /[.?!]$/.test(x) ? x : x + '.'; };
  const mpLine = (label, html) => '<div class="mpl"><span class="lb">' + label + '</span><span>' + html + '</span></div>';
  const mpPart = (label, html) => '<div class="mpp-t"><span class="lb">' + label + '</span>' + html + '</div>';
  const propList = items => '<ul class="mpp">' + items.join('') + '</ul>';
  function mpHas(events) {
    const M = SPEC.mp, code = t => String(t).split(', ').map(n => '<code>' + e(n) + '</code>').join(' ');
    const byName = {}, sent = {}; events.forEach(v => { byName[v.e] = byName[v.e] || v; const x = sent[v.e] || (sent[v.e] = { own: new Set(), ids: new Set() }); x.ids.add(idOf(v)); paramsOf(v).filter(n => SPEC.params[n] && !SPEC.common.includes(n)).forEach(n => x.own.add(n)); });
    const all = Object.values(byName), count = k => all.filter(v => stepOf(v.e)[0] === k).length, order = Object.keys(STEP);
    const profileOf = v => PROFILE.filter(p => p[4].some(id => sent[v.e].ids.has(id)));
    const rows = [...all].sort((a, b) => order.indexOf(stepOf(a.e)[0]) - order.indexOf(stepOf(b.e)[0]) || whoOf(a).localeCompare(whoOf(b)))
      .map(v => ({ v, m: M.events[v.e], k: stepOf(v.e)[0], who: whoOf(v), text: stepOf(v.e)[1], own: [...sent[v.e].own], prof: profileOf(v), open: stepOf(v.e)[0] === 'done' ? stillOpen(v) : [] }))
      .filter(x => has(F.mpnext, [STEP[x.k], ...x.own.map(n => mpNext(n)[0]).filter(k => k === 'hush').map(k => STEP[k])]) && has(F.mpwho, [x.who]) && has(F.team, [x.v.team]) && found([x.v.e, x.m ? x.m[0] : 'Not found', x.m ? x.m[2] : '', STEP[x.k], x.text, x.who,
        ...x.own.flatMap(n => [n, mpState(n), mpNext(n)[1], SPEC.params[n].v, SPEC.params[n].d]), ...x.prof.flatMap(p => [p[0], p[2], p[3]])]))
      .map(x => {
        const props = [...x.own.map(n => mpProp(n, SPEC.params[n], false, !x.m)), ...x.prof.map(p => mpProp(p[0], { t: p[1], v: p[2], d: p[3] }, true, !x.m))], note = SPEC.notes[idOf(x.v)];
        return [[x.v.e, evl(x.v) + (x.v.when ? mpPart('When', e(stop(x.v.when))) : '') + (note ? mpPart('Note', e(stop(note))) : '')],
          [x.m ? x.m[0] : '', x.m ? code(x.m[0]) + mpPart('Project', e(x.m[1])) + (x.m[2] ? mpPart('What we saw', e(stop(x.m[2]))) : '') : '<span class="mut">Not found</span>'],
          [order.indexOf(x.k), '<b>' + e(STEP[x.k]) + '</b>' + (x.text ? '<div class="mpp-t">' + qlink(stop(x.text)) + '</div>' : '') + (x.open.length ? mpPart('Still open', x.open.map(n => '<code>' + e(n) + '</code>').join('<br>')) : '')], [x.who, to('task-' + x.v.team, e(x.who), 'Owner ' + x.who + ': open the task ' + trackTask(x.v.team).title)],
          [props.length, props.length ? propList(props) : '<span class="mut">None of its own</span>']];
      });
    /* the page is one table: what a developer needs beside it sits under Instructions */
    return '<h3 id="mp-steps">What to do, event by event (' + all.length + ')</h3>' + howto('mp', mpNotes()) + BAR +
      (rows.length < all.length ? '<p><b>' + rows.length + ' of ' + all.length + ' events shown' + (F.mpwho.length ? ' for ' + e(F.mpwho.join(', ')) : '') + (F.team.length ? ' built in ' + e(F.team.map(teamName).join(', ')) : '') + '.</b></p>' : '') +
      sorted('mpsteps', rows, mpEvery());
  }
  function mpNotes() {
    return '<p>A developer build or change waits for the owner of its task. Owners are set in Tasks; press a name to open the task.</p>';
  }
  /* what goes on every event is the table's first row, whatever the sort and filters, so it is not repeated in each row */
  function mpEvery() {
    const M = SPEC.mp, every = [...SPEC.common.map(n => mpProp(n, SPEC.params[n])), ...RESERVED.map(([n, t, v, d]) => mpProp(n, { t, v, d }))];
    return ['<b>Every event</b>' + mpPart('When', 'With each event below, the finished ones included, on top of its own properties.'),
      M.projects.map(p => '<b>' + e(p[0]) + '</b>' + mpPart(e(p[1]), e(stop((p[2] === null ? '' : p[2] + ' event names, ') + p[3])))).join('<br>') +
        mpPart('Compared', 'On ' + e(M.checked) + '. Counts cover the 30 days up to then.'),
      '<b>Add to every event</b><div class="mpp-t">Each build task adds these to its own events.</div>' +
        mpPart('Before Lumion Pro events count', 'The production project, Pro-Prod, has received nothing yet. Only development, alpha, preview and release builds send, to Pro-Dev.'),
      'Every build task', propList(every)];
  }
  function propsHtml(list) {
    const inTool = t => list.filter(v => tools(v.to).includes(t));
    const sends = (rows, n) => SPEC.common.includes(n) ? rows : rows.filter(v => paramsOf(v).includes(n));
    const byOk = rows => !F.by.length || rows.some(v => F.by.includes(v.e));
    const by = (rows, n) => [SPEC.common.includes(n) ? 'Every event' : rows.map(v => v.e).join(' '), SPEC.common.includes(n) ? '<span class="mut">Every event</span>' : links(rows, n)];
    const paramNames = rows => Object.keys(SPEC.params).filter(n => sends(rows, n).length).sort((a, b) => (SPEC.common.includes(b) - SPEC.common.includes(a)) || a.localeCompare(b));
    const code = n => '<code>' + e(n) + '</code>';

    const hsEv = inTool('HubSpot'), hsIds = Object.keys(SPEC.hubspot), made = hsIds.filter(i => !SPEC.hubspot[i].exists).length;
    const hsRows = hsIds.map(i => ({ i, h: SPEC.hubspot[i], by: hsEv.filter(v => (SPEC.eventProps[idOf(v)] || []).includes(i)) }))
      .filter(x => has(F.hstype, [x.h.type]) && has(F.hsst, [x.h.exists ? 'Exists' : 'Create']) && byOk(x.by) && found([x.i, x.h.label, x.h.type, x.h.v, x.h.rule, ...x.by.map(v => v.e)]))
      .map(x => { const c = hsRow(x.i); return [[x.h.label.replace('★ ', ''), c[0]], [x.h.type, c[1]], [x.h.v, c[2]], [x.h.rule, c[3]], [x.by.map(v => v.e).join(' '), links(x.by, 'hs-' + x.i)]]; });

    const gaEv = inTool('GA4'), gaNames = paramNames(gaEv);
    const kindOf = n => NO_REG.includes(n) ? 'do not register' : SPEC.params[n].t === 'number' ? 'metric' : 'dimension';
    const gaRows = gaNames.map(n => ({ n, d: SPEC.params[n], k: kindOf(n), rows: sends(gaEv, n) }))
      .filter(x => has(F.gakind, [x.k]) && byOk(x.rows) && found([x.n, x.k, x.d.v, x.d.d, ...x.rows.map(v => v.e)]))
      .map(x => [[x.n, code(x.n)], [x.k, x.k], [ga4State(x.n), ga4State(x.n)], [x.d.v, e(x.d.v)], [x.d.d, e(x.d.d)], by(x.rows, x.n)]);
    const count = k => gaNames.filter(n => kindOf(n) === k).length;

    if (F.tab === 'hs') return '<h3>HubSpot contact properties (' + made + ' to create, ' + (hsIds.length - made) + ' exist)</h3>' + howto('hs') + BAR + sorted('hsprops', hsRows);
    if (F.tab === 'mp') return mpHas(inTool('Mixpanel'));
    return '<h3>GA4 parameters (' + count('dimension') + ' dimensions and ' + count('metric') + ' metrics to register)</h3>' + howto('ga') + ga4Has(gaEv, gaNames) + BAR + sorted('gaprops', gaRows);
  }
  /* each tab says what it lists, so the four can be told apart before opening one */
  const TABS = [['', 'All events', 'The full plan: when each event fires, what it sends and where it goes'],
    ['hs', 'HubSpot', 'Set up the CRM: the fields to hold on each contact'],
    ['mp', 'Mixpanel', 'Set up product analytics: what developers add or change, event by event'],
    ['ga', 'GA4', 'Set up web analytics: the parameters to register before reports can use them']];
  const tabsHtml = () => '<p class="teams etabs" role="group" aria-label="What to show">' + TABS.map(([v, l, d]) => '<button type="button" class="pb" data-tab="' + v + '" aria-pressed="' + (F.tab === v) + '"><b>' + l + '</b><span>' + d + '</span></button>').join('') + '</p>';
  const teamName = k => (TEAMS.find(t => t[0] === (k || '')) || ['', ''])[1];
  const stateOf = v => STATE[v.st] ? v.st : 'None';
  function eventsHtml() {
    const all = U.rows(), byCode = {}; all.forEach(r => { byCode[r.code] = r; });
    const list = eventRows(), can = U.canEdit(), dis = U.loaded() ? '' : ' disabled';
    if (F.tab) return propsHtml(list);
    const match = v => has(F.team, [v.team || 'added']) && has(F.to, tools(v.to).length ? tools(v.to) : ['none']) && has(F.state, [v.proposed ? 'proposed' : 'set']) &&
      has(F.st, [stateOf(v)]) && has(F.param, paramsOf(v)) && has(F.scr, v.codes) &&
      found([v.e, v.was, v.when, v.send, v.to, v.note, v.codes.map(c => c + ' ' + ((byCode[c] || {}).name || '')).join(' ')]);
    const one = c => byCode[c] ? U.link(byCode[c]) : '<code>' + e(c) + '</code>';
    const where = v => v.codes.slice(0, 4).map(one).join(' ') + (v.codes.length > 4 ? '<details data-d="s-' + e(v.key) + '"><summary>' + (v.codes.length - 4) + ' more</summary>' + v.codes.slice(4).map(one).join(' ') + '</details>' : '') || '–';
    const fresh = edit && edit.fresh && !list.some(v => v.key === edit.key) ? [{ key: edit.key, codes: [edit.key.slice(2)], e: '', to: edit.to, when: '', send: '', team: edit.team, fresh: true }] : [];
    const field = (k, label, big) => big ? '<textarea data-ed="' + k + '" aria-label="' + label + '" maxlength="300">' + e(edit[k]) + '</textarea>' : '<input data-ed="' + k + '" aria-label="' + label + '" maxlength="200"' + (k === 'to' ? ' list="ev-to"' : '') + ' value="' + e(edit[k]) + '">';
    const s = U.sortOf('events');
    const tr = v => {
      const on = edit && edit.key === v.key, st = stateOf(v);
      const name = on ? field('e', 'Event name') + '<button type="button" class="pb" data-save="1">Save</button><button type="button" class="pb" data-cancel="1">Cancel</button>' + (v.changed ? '<button type="button" class="pb" data-reset="' + e(v.key) + '">' + (v.added ? 'Remove' : 'Back to the starting value') + '</button>' : '')
        : '<code class="ev-n">' + e(v.e) + '</code>' + (v.step ? '<span class="step">Funnel step ' + e(v.step) + '</span>' : v.funnel ? '<span class="step">Funnel</span>' : '') + (v.was ? '<span class="step">Was: ' + e(v.was) + '</span>' : '') +
          (v.proposed ? '<span class="tagp">Proposed name</span><br>' : '') + (can ? '<button type="button" class="pb" data-edit="' + e(v.key) + '"' + dis + '>Edit</button>' + (v.proposed ? '<button type="button" class="pb" data-confirm="' + e(v.key) + '"' + dis + '>Confirm name</button>' : '') : '');
      const open = F.open.has(v.key);
      /* what it is built in and the one task that builds it */
      const built = '<span class="step">Built in ' + e(teamName(v.team)) + '</span><span class="step">Task: ' + taskLink(v.team) + ' · ' + ownerLine(v.team) + '</span>';
      /* the same arrow toggle as the tasks of a screen */
      const tree = on ? name + (v.added || v.fresh ? '<label class="qf">Built in<select data-ed="team">' + TEAMS.map(([k, l]) => opt(k, l, edit.team)).join('') + '</select></label>' : '') : '<div class="tree"><button type="button" class="tw" data-spec="' + e(v.key) + '" aria-expanded="' + open + '" aria-label="' + (open ? 'Hide' : 'Show') + ' build spec of ' + e(v.e) + '" title="' + (open ? 'Hide build spec' : 'Show build spec') + '">' + CHEV + '</button><div>' + name + built + '</div></div>';
      const cell = (c, html) => '<td data-c="' + c[0] + '" data-l="' + c[1] + '">' + html + '</td>';
      return '<tr class="m' + (open && !on ? ' x' : '') + '" data-key="' + e(v.key) + '">' + [tree,
        on ? field('when', 'Fires when', true) : v.when ? e(v.when) : todo,
        on ? field('send', 'Send with it', true) : v.send ? chips(v) : SPEC.native[idOf(v)] ? '<span class="mut">nothing to send</span>' : v.when ? '<span class="mut">common only</span>' : todo,
        on ? field('to', 'Goes to') : v.to ? e(v.to) : todo,
        '<span class="st st-' + st + '">' + STATE[st] + '</span>' + (v.note ? '<br>' + e(v.note) : ''),
        where(v)].map((h, i) => cell(EC[i], h)).join('') + '</tr>' + (open && !on ? '<tr class="sr"><td colspan="6"><p>' + copyBtn(slug(v.key)) + '</p>' + specHtml(v) + '</td></tr>' : '');
    };
    const shown = list.filter(match);
    let body;
    if (s) {
      const val = { screen: v => v.e, when: v => v.when || '', send: v => v.send || '', to: v => v.to || '', today: v => STATE[stateOf(v)], screens: v => v.codes.length ? v.codes[0].replace(/\d+/g, n => n.padStart(3, '0')) : '' };
      body = [...fresh, ...[...shown].sort((a, b) => cmp(s, val[s.c](a), val[s.c](b)))].map(tr).join('');
    } else body = TEAMS.map(([k, label]) => { const rows = [...fresh, ...shown].filter(v => (v.team || '') === k); if (!rows.length) return '';
      /* the funnel events of a team come first, in step order */
      rows.sort((a, b) => (b.funnel ? 1 : 0) - (a.funnel ? 1 : 0));
      return '<tr class="j"><th colspan="6">' + e(label) + ' · ' + rows.length + '</th></tr>' + rows.map(tr).join(''); }).join('');
    /* screens no row names, counting a screen shown in several journeys once */
    const named = new Set(list.flatMap(v => v.codes).map(c => byCode[c] && byCode[c].id));
    const seen = new Set(), missing = all.filter(r => { if (seen.has(r.id) || named.has(r.id)) return false; seen.add(r.id); return true; });
    return       '<details class="none" data-d="rules"><summary>Rules for every event</summary><dl class="rules">' + RULES.map(r => '<dt>' + e(r[0]) + '</dt><dd>' + e(r[1]) + '</dd>').join('') + '</dl></details>' +
      BAR +
      '<p><b>' + shown.length + '</b> shown · ' + list.length + ' events, ' + list.filter(v => v.funnel).length + ' in the funnel, ' + list.filter(v => v.proposed).length + ' with proposed names. Event names and destinations also show on each screen in All screens.</p>' +
      '<datalist id="ev-to">' + ['GA4, HubSpot', ...DEST].map(d => '<option value="' + e(d) + '">').join('') + '</datalist>' +
      '<div class="reg-w"><table class="dv" data-t="events"><colgroup></colgroup><thead><tr>' + headOf('events', EC) + '</tr></thead><tbody>' +
      (body || '<tr><td colspan="6">No events match.</td></tr>') + '</tbody></table></div>' +
      '<details class="none" data-d="missing"><summary>Screens not in this table (' + missing.length + ')</summary><p class="mut">All screens shows what their screen notes say, where there is anything.</p>' +
      missing.map(r => '<span>' + U.link(r) + ' ' + e(r.name) + (r.events.length ? ' <span class="mut">(' + e(r.events.join(', ')) + ')</span>' : '') + (can ? ' <button type="button" class="pb" data-add="' + e(r.code) + '"' + dis + '>Add event</button>' : '') + '</span>').join('') + '</details>';
  }

  const TOOL = { hs: 'HubSpot', mp: 'Mixpanel', ga: 'GA4' };
  /* brings an event's row into view and marks it */
  /* run now and again once the page has stopped changing under it, unless the reader has started to scroll */
  function settle(place) {
    let moved = false; const stop = () => { moved = true; }, types = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    types.forEach(t => addEventListener(t, stop, { passive: true, once: true }));
    place(); requestAnimationFrame(() => { if (!moved) place(); });
    setTimeout(() => { if (!moved) place(); types.forEach(t => removeEventListener(t, stop)); }, 160);
  }
  /* puts a row right under the header and the table's own headings */
  function reveal(k) {
    const find = () => document.querySelector('#panel tr[data-key="' + CSS.escape(k) + '"]'), row = find(); if (!row) return;
    row.classList.add('hit'); const x = row.querySelector('[data-spec]'); if (x) x.focus({ preventScroll: true });
    settle(() => {
      const r = find(); if (!r) return;
      const wrap = r.closest('.reg-w'), th = wrap.querySelector('thead th'), g = wrap.querySelector('tr.j th'), band = g && getComputedStyle(g).position === 'sticky' ? g.offsetHeight : 0, head = (th && getComputedStyle(th).position === 'sticky' ? th.offsetHeight : 0) + band, top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 56;
      if (wrap.classList.contains('box')) { wrap.scrollIntoView({ block: 'start' }); wrap.scrollTop += r.getBoundingClientRect().top - wrap.getBoundingClientRect().top - head; }
      else scrollBy(0, r.getBoundingClientRect().top - top - head - 4);
    });
  }
  const unfilter = k => { F.tab = ''; F.q = ''; LISTS.forEach(n => { F[n] = []; }); F.open.add(k); };
  /* from a screen's notes: All events, nothing filtered, that event's build spec open. Back returns to the screen */
  function show(k) { if (U.on('events')) U.mark(snapshot()); unfilter(k); U.open('events'); reveal(k); try { history.replaceState(null, '', hash()); } catch (x) {} }
  let toSteps = false;
  /* event names become links into this table, wherever they are written. extra: a second pattern with its own link */
  const EVNAME = '[a-z0-9]+(?:_[a-z0-9]+)+';
  const evLink = (key, name) => '<a href="#events" class="evl" data-evl="' + e(key) + '" title="Show in Event tracking">' + e(name) + '</a>';
  function linkify(root, extra) {
    const keys = {}; eventRows().forEach(v => { keys[v.e] = v.key; });
    const re = new RegExp('\\b(' + EVNAME + (extra ? '|' + extra.source : '') + ')\\b'), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), texts = [];
    while (walk.nextNode()) if (!walk.currentNode.parentElement.closest('a,button,select,textarea,code.no')) texts.push(walk.currentNode);
    texts.forEach(t => {
      const parts = t.nodeValue.split(re); if (parts.length < 2) return;
      const box = document.createElement('template');
      box.innerHTML = parts.map((p, i) => i % 2 && keys[p] ? evLink(keys[p], p) : i % 2 && extra && extra.html(p) || e(p)).join('');
      t.replaceWith(box.content);
    });
  }
  const linked = text => { const box = document.createElement('div'); box.textContent = text; linkify(box); return box.innerHTML; };
  document.addEventListener('click', ev => { const a = ev.target.closest('a[data-evl]'); if (a) { ev.preventDefault(); show(a.dataset.evl); } });

  /* what Back restores: the tab, the filters and the open build specs */
  const LISTS = ['team', 'to', 'state', 'st', 'param', 'scr', 'hstype', 'hsst', 'gakind', 'by', 'mpnext', 'mpwho'];
  const snapshot = () => { const o = { tab: F.tab, q: F.q, open: [...F.open] }; LISTS.forEach(k => { o[k] = [...F[k]]; }); return o; };
  function restore(o) { F.tab = o.tab; F.q = o.q; F.open = new Set(o.open); LISTS.forEach(k => { F[k] = [...o[k]]; }); }

  /* ---- tracking tasks and the links between tasks, events, screens and questions ---- */
  const taskState = id => { const o = obj(obj(U.docs('settings/').mptasks)[id]); return { owner: typeof o.owner === 'string' ? o.owner.trim().slice(0, 60) : '', st: ['doing', 'done', 'na'].includes(o.st) ? o.st : '', s: o.s, d: o.d }; };
  const ST_NAME = { '': 'To do', doing: 'In progress', done: 'Done', na: 'Not needed' };
  const tracking = () => {
    const rows = eventRows();
    return TRACK.map((t, i) => Object.assign({}, t, { n: i + 1, stepName: STEPS.find(x => x[0] === t.step)[1],
      events: t.step === 'build' ? rows.filter(v => v.team === t.id) : [], uses: t.funnel ? rows.filter(v => v.funnel) : [] }));
  };
  const trackTask = id => TRACK.find(t => t.id === id);
  /* a link that opens something by its permanent address; Back returns to where it was clicked */
  const to = (addr, html, label) => '<a href="#' + addr + '" data-addr="' + addr + '"' + (label ? ' aria-label="' + e(label) + '"' : '') + '>' + html + '</a>';
  const taskLink = (id, text) => to('task-' + id, e(text || trackTask(id).title));
  const eventLink = v => to(slug(v.key), '<code>' + e(v.e) + '</code>');
  const copyBtn = addr => '<button type="button" class="cl" data-copy="' + addr + '">Copy link</button>';
  const ownerLine = id => { const s = taskState(id); return (s.owner ? e(s.owner) : 'no owner yet') + ' · ' + ST_NAME[s.st]; };
  const blockedBy = qid => TRACK.filter(t => t.questions.includes(qid));
  /* shown with a screen's notes: whether its events work yet, read from the build tasks */
  function screenTracking(rows) {
    if (!rows.length) return '';
    const teams = TEAMS.map(t => t[0]).filter(k => rows.some(v => v.team === k)), sts = teams.map(k => taskState(k).st).filter(v => v !== 'na');
    const state = !sts.length ? 'not needed' : sts.every(v => v === 'done') ? 'built' : sts.some(v => v) ? 'being built' : 'not built yet';
    return '<div class="field trk"><b>Tracking: ' + state + '</b>' + teams.map(k => '<span>' + taskLink(k) + ' (' + ownerLine(k) + ')</span>').join('') + '</div>';
  }

  /* ---- addresses ---- #ev-first-render, #n-T1-05 (an event added on the page), #built-pro, #mp, #mp-pro, #hs, #ga, #events, #raci */
  const eventFor = addr => eventRows().find(v => slug(v.key) === addr);
  const resolve = addr => addr === 'events' || addr === 'raci' || ['mp', 'hs', 'ga'].includes(addr) || /^(mp|built)-/.test(addr) && isTeam(addr.replace(/^(mp|built)-/, '')) || /^(ev|n)-/.test(addr) && !!eventFor(addr);
  let want = '';
  /* sets the tab and filters an address asks for; false if it is not one of this page's */
  function fromHash(addr) {
    const old = /^events=mp(?:-([a-z]+))?$/.exec(addr); if (old) addr = 'mp' + (old[1] ? '-' + old[1] : '');
    if (addr === 'raci') return 'raci';
    const clear = tab => { F.tab = tab; F.q = ''; LISTS.forEach(n => { F[n] = []; }); };
    if (addr === 'events') return 'events';
    if (/^(ev|n)-/.test(addr)) {
      const v = eventFor(addr);
      /* an event added on the page is only known once saved data has arrived */
      if (!v && !(/^n-T\d+-\d+$/.test(addr) && !U.loaded())) return false;
      clear(''); want = v ? v.key : addr; F.open = new Set([want]); return 'events';
    }
    const m = /^(mp|built)(?:-([a-z]+))?$/.exec(addr) || /^(hs|ga)$/.exec(addr);
    if (!m || m[2] && !isTeam(m[2]) || m[1] === 'built' && !m[2]) return false;
    clear(m[1] === 'built' ? '' : m[1]); if (m[2]) F.team = [m[2]];
    if (m[1] === 'mp') toSteps = true;
    return 'events';
  }
  /* the address of what is on screen, so a reload or a copied link opens the same thing */
  function hash() {
    const team = F.team.length === 1 && isTeam(F.team[0]) ? F.team[0] : '';
    if (F.tab) return '#' + F.tab + (F.tab === 'mp' && team ? '-' + team : '');
    if (team) return '#built-' + team;
    return F.open.size === 1 ? '#' + slug([...F.open][0]) : '#events';
  }

  window.PLAN = { apply, draw, restore, snapshot, show, fromHash, hash, resolve, linkify, linked, evLink, rows: eventRows, tracking, trackTask, taskState, taskLink, eventLink, copyBtn, to, slug, blockedBy, screenTracking, TEAMS, STEPS, settle, wanted: () => want, gotIt: () => { want = ''; } };
  const after = document.getElementById('qbtn') || document.getElementById('taskbtn');
  const button = (id, text, view) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.textContent = text; b.onclick = () => U.open(view); return b; };
  if (after) after.after(button('racibtn', 'RACI', 'raci'), button('evbtn', 'Event tracking', 'events'));
})();
