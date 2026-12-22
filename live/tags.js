/* 21 Dec 2026: tagging system. Every screen has one PURPOSE (what the screen is for) and one SOURCE (where the visitor is when they see it).
   Tags are kept here, in one table, keyed by screen id. The T copies of Figma frames (tn-...) share the tag of the frame they copy.
   Used by: the clickthrough (title and side panel), the journey map (chips above each screen and the two filters) and the Tags page.
   To tag a new screen add one line to ROWS. TAGS.missing() lists screens that have no tag yet. */
(function () {
  /* Purpose, grouped in five stages. The stage sets the colour so the map stays readable. */
  var STAGES = {
    find: { label: 'Find', color: '#2f5fc4' },
    account: { label: 'Account', color: '#7a4bc4' },
    run: { label: 'Get running', color: '#b4531f' },
    use: { label: 'Use', color: '#0b7a5c' },
    life: { label: 'Trial and billing', color: '#b0306b' }
  };
  var PURPOSES = [
    { id: 'discover', label: 'Discover', stage: 'find', d: 'Learn what Lumion is and decide to try it: homepage, free trial page, Mac and phone page.' },
    { id: 'plans', label: 'Plans & buy', stage: 'find', d: 'Compare plans, see prices and the trial offer, buy.' },
    { id: 'signup', label: 'Sign up', stage: 'account', d: 'Create the free account, by email, Google or Microsoft.' },
    { id: 'verify', label: 'Verify', stage: 'account', d: 'Prove the email address is real: the code, the email that carries it, wrong or expired codes.' },
    { id: 'signin', label: 'Sign in', stage: 'account', d: 'Come back to an existing account: sign in, desktop sign-in, reset password.' },
    { id: 'eligibility', label: 'Eligibility', stage: 'account', d: 'Decide whether and how this person can start: country and partner rules, students, disposable emails, trial already used.' },
    { id: 'about', label: 'About you', stage: 'account', d: 'Ask who the person is so the product and sales can help: field, company size, role, tools, setup call.' },
    { id: 'install', label: 'Install', stage: 'run', d: 'Get Lumion Pro onto a PC: download, system check, installer.' },
    { id: 'onboard', label: 'Get started', stage: 'run', d: 'Hand the new user from sign-up to the first project: You are all set, welcome email, the welcome and guide screens in the app.' },
    { id: 'build', label: 'Make a render', stage: 'use', d: 'The first render in Lumion Pro: example project, objects, Photo mode, rendering, upload.' },
    { id: 'ai', label: 'AI edit', stage: 'use', d: 'Open the render on the web and enhance it with AI actions.' },
    { id: 'share', label: 'Share', stage: 'use', d: 'Comment on a render and share it with others.' },
    { id: 'explore', label: 'Explore', stage: 'use', d: 'Look around the signed-in web app: projects, renders, AI tools, what is new.' },
    { id: 'trial', label: 'Trial status', stage: 'life', d: 'Where the trial stands: days left, expired, out of AI actions, trial not activated yet.' }
  ];
  /* Source = where exactly. "where" is the address or place; a live screen with a browser bar shows its exact address too. */
  var SOURCES = [
    { id: 'site', label: 'Lumion.com', color: '#2f5fc4', where: 'The public website, lumion.com (home, /pricing, /download, /product/free-trial)', d: 'Marketing website' },
    { id: 'account', label: 'Account page', color: '#7a4bc4', where: 'cloud.lumion.com account pages: /register, /register/verify, /sign-in, /welcome, /desktop-sign-in, password reset, system check', d: 'Web pages for creating and entering an account' },
    { id: 'webapp', label: 'Web app', color: '#0b7a5c', where: 'cloud.lumion.com, signed in: home, renders, /asset, /account/trial', d: 'The signed-in Lumion web app' },
    { id: 'desktop', label: 'Pro app', color: '#b4531f', where: 'Lumion Pro, the desktop app on Windows', d: 'Desktop app' },
    { id: 'installer', label: 'Installer', color: '#8a5a00', where: 'The Windows installer, LumionPro-Setup.exe', d: 'Windows installer' },
    { id: 'email', label: 'Email', color: '#b0306b', where: "The visitor's email inbox", d: 'Email' },
    { id: 'provider', label: 'Google/MS', color: '#5b6472', where: 'The Google or Microsoft sign-in window (accounts.google.com, login.microsoftonline.com)', d: 'Sign-in window of Google or Microsoft' },
    { id: 'support', label: 'Support site', color: '#0e7490', where: 'The Lumion support site', d: 'Support website' }
  ];

  var ROWS = [];
  function row(ids, p, s) { ids.forEach(function (i) { ROWS.push([i, p, s]); }); }

  /* --- proposed screens (new-...) --- */
  row(['new-00', 'new-01m'], 'discover', 'site');
  row(['new-13'], 'eligibility', 'site');
  row(['new-15', 'new-15f', 'new-15d', 'new-15e', 'new-15x1', 'new-15x3', 'new-15x1t', 'new-15x3t'], 'plans', 'site');
  row(['new-01'], 'install', 'site');
  row(['new-04a', 'new-04f', 'new-02h', 'new-04m'], 'signup', 'account');
  row(['new-02g', 'new-02m'], 'signup', 'provider');
  row(['new-03a', 'new-03', 'new-03x'], 'verify', 'account');
  row(['new-03e'], 'verify', 'email');
  row(['new-03w'], 'onboard', 'email');
  row(['new-q1', 'new-q2', 'new-q3'], 'about', 'account');
  row(['new-04d', 'new-04m2'], 'onboard', 'account');
  row(['new-11', 'new-07c', 'new-07e', 'new-07d'], 'signin', 'account');
  row(['new-12', 'new-14'], 'eligibility', 'account');
  row(['new-07'], 'install', 'installer');
  row(['new-07s'], 'signin', 'desktop');
  row(['new-w0', 'new-h1'], 'onboard', 'desktop');
  row(['new-17'], 'about', 'desktop');
  row(['new-h2', 'new-o1', 'new-o2', 'new-o3', 'new-o4', 'new-h3', 'new-p1', 'new-p2', 'new-p3', 'new-p4', 'new-p5'], 'build', 'desktop');
  row(['new-k1', 'new-k2', 'new-k3', 'new-k4', 'new-k5'], 'ai', 'webapp');
  row(['new-k6', 'new-k7', 'new-k8'], 'share', 'webapp');
  row(['new-t1'], 'onboard', 'webapp');
  row(['new-t2', 'new-t3', 'new-18', 'new-06z', 'new-ca1', 'new-16'], 'trial', 'webapp');
  row(['new-19'], 'plans', 'webapp');
  row(['buy-01', 'buy-02', 'buy-03', 'buy-04', 'buy-05', 'buy-06', 'buy-03c', 'buy-02b'], 'plans', 'site');
  row(['em-d1', 'em-d3'], 'onboard', 'email');
  row(['em-d7'], 'trial', 'email');

  /* --- Figma frames (used as they are in Free trial · new design, and as tn-... copies in the proposed journeys) --- */
  row(['108-21556', '108-21662', '108-21609', '108-21762', '108-22872', '108-22973', '108-22697'], 'signup', 'account');
  row(['108-21847'], 'signup', 'provider');
  row(['108-21715', '108-21800', '108-23459', '462-10277', '462-10771', '462-10686', '462-10609', '462-10478'], 'verify', 'account');
  row(['108-22193', '462-9695', '543-23214', '543-23281', '462-10063'], 'about', 'account');
  row(['108-22925', '108-22750', '471-11382', '471-11521', '471-11584', '471-11616', '471-11809', '471-11781'], 'signin', 'account');
  row(['471-11833', '108-22648', '108-23384', '108-23406', '108-23310', '108-23185', '108-23132', '108-23079', '108-23026'], 'eligibility', 'account');
  row(['108-21849', '108-21919', '108-21884', '543-23416', '108-22799', '543-23485', '108-22372', '108-22405', '108-22468'], 'install', 'account');
  row(['108-22005', '108-22059', '108-22093', '108-22127', '462-11171', '471-11967'], 'trial', 'webapp');
  row(['108-22039'], 'explore', 'webapp');

  /* --- First AI edit guide (Mac or phone route) --- */
  row(['ai-g0', 'ai-g1', 'ai-g9'], 'onboard', 'webapp');
  row(['ai-g2', 'ai-g3', 'ai-g4', 'ai-g5', 'ai-g6', 'ai-g7'], 'ai', 'webapp');
  row(['ai-g8'], 'share', 'webapp');

  /* --- Lumion alpha web app tour --- */
  ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].forEach(function (n) { row(['rival-ca-' + n], 'explore', 'webapp'); });
  row(['rival-ca-13'], 'install', 'support');

  var TABLE = {};
  ROWS.forEach(function (r) { TABLE[r[0]] = { p: r[1], s: r[2] }; });
  var PI = {}, SI = {};
  PURPOSES.forEach(function (x) { PI[x.id] = x; });
  SOURCES.forEach(function (x) { SI[x.id] = x; });

  function base(id) { id = String(id || '').replace(/^tn-/, ''); return (window.IMGALIAS && window.IMGALIAS[id]) || id; }
  function url(id) {
    var Lv = window.LIVE && window.LIVE[id];
    if (!Lv || !Lv.h) return '';
    var m = Lv.h.match(/<b>([a-z0-9.\-]+\.[a-z]{2,})<\/b>([^<]*)</i);
    return m ? m[1] + m[2].trim() : '';
  }
  var TAGS = {
    stages: STAGES, purposes: PURPOSES, sources: SOURCES, rows: ROWS,
    of: function (id) { return TABLE[id] || TABLE[base(id)] || { p: '', s: '' }; },
    purpose: function (id) { return PI[id] || null; },
    source: function (id) { return SI[id] || null; },
    color: function (pid) { var p = PI[pid]; return p ? STAGES[p.stage].color : '#5b6472'; },
    /* where exactly: the address on the screen when it has one, otherwise the place the source describes */
    where: function (id) { var t = this.of(id), u = url(id) || url('tn-' + base(id)); if (u) return u; return t.s && SI[t.s] ? SI[t.s].where : ''; },
    /* the screens of all journeys, once each */
    screens: function () {
      var seen = {}, out = [];
      (typeof D!=='undefined' ? D.flows : []).forEach(function (fl, fi) { fl.steps.forEach(function (st, si) { if (!seen[st.id]) { seen[st.id] = 1; out.push({ id: st.id, name: st.name, fi: fi, si: si, group: fl.group, tag: TAGS.of(st.id) }); } }); });
      return out;
    },
    missing: function () { return this.screens().filter(function (x) { return !x.tag.p || !x.tag.s; }); },
    chip: function (kind, id) {
      var o = kind === 'p' ? PI[id] : SI[id]; if (!o) return '';
      var c = kind === 'p' ? this.color(id) : o.color;
      return kind === 'p' ? '<i class="tp" style="background:' + c + '">' + o.label + '</i>' : '<i class="ts"><u style="background:' + c + '"></u>' + o.label + '</i>';
    }
  };
  window.TAGS = TAGS;
})();
