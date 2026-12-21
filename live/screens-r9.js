/* 21 Dec 2026: T13, Mac or phone: create the account and start Lumion AI. Continues T4-08 (Mac or phone: start free).
   The account is created with the same steps as the Lumion Pro sign-up (verify email, code email, code entered, two questions).
   Those screens are shared pictures, copied under mac-* ids so that the route ends in Lumion AI and not in the Pro download.
   After You are all set the first steps are the signed-in web screens from the Alpha capture (rival-ca-*). */
(function () {
  var G = 'Free trial · proposed';
  var CL = { 'mac-03a': 'new-03a', 'mac-03e': 'new-03e', 'mac-03': 'new-03', 'mac-q1': 'new-q1', 'mac-q2': 'new-q2' };
  window.IMGALIAS = window.IMGALIAS || {};
  Object.keys(CL).forEach(function (k) { window.IMGALIAS[k] = CL[k]; });
  var RT = { 'new-03e': 'mac-03e', 'new-03': 'mac-03', 'new-q1': 'mac-q1', 'new-q2': 'mac-q2', 'new-04d': 'new-04m2' };
  var NAMES = { 'mac-03a': 'Verify your email', 'mac-03e': 'Email with the code', 'mac-03': 'Code entered', 'mac-q1': 'Questions step 1: field, company size', 'mac-q2': 'Questions step 2: role, tools' };
  var SAME = 'Same screen and steps as the Lumion Pro sign-up (T1-07 to T1-11). It is copied here so that this route ends in Lumion AI, not in the Pro download: the last question leads to Lumion AI is ready.';

  window.addEventListener('load', function () { try {
    if (D.flows.some(function (f) { return f.name === 'Mac or phone: create the account and start' && f.group === G; })) return;
    var LV = window.LIVE || {};
    function topicOf(id) { var k = null; D.flows.forEach(function (f) { f.steps.forEach(function (s) { if (s.id === id && !k) k = s.topic; }); }); return k; }
    function tr(a) { return a.map(function (x) { var y = x.slice(); if (RT[y[4]]) y[4] = RT[y[4]]; return y; }); }

    /* 1. copies of the shared sign-up screens */
    Object.keys(CL).forEach(function (id) {
      var o = CL[id];
      D.hot[id] = tr(D.hot[o] || []);
      if (LV[o]) { var c = {}; Object.keys(LV[o]).forEach(function (k) { c[k] = LV[o][k]; }); c.l = (LV[o].l || []).map(function (x) { return [x[0], RT[x[1]] || x[1]]; }); LV[id] = c; }
      var tk = topicOf(o), nk = 'mac_' + o.replace('new-', '');
      if (tk && D.topics[tk]) { var t = JSON.parse(JSON.stringify(D.topics[tk])); t.rules = (t.rules || []).concat([SAME]); D.topics[nk] = t; } else { D.topics[nk] = { title: NAMES[id], data: [], numbers: [], rules: [SAME], questions: [] }; }
    });

    /* 2. T4-08 now creates the account the same way as Pro */
    (D.hot['new-04m'] || []).forEach(function (a) { a[4] = 'mac-03a'; });
    var L4 = LV['new-04m'];
    if (L4) L4.l = L4.l.map(function (x) { if (/^Continue with (Google|Microsoft)/.test(x[0])) return [x[0], 'mac-q1']; if (x[1] === 'new-04m2') return [x[0], 'mac-03a']; return x; });

    /* 3. Lumion AI is ready opens the signed-in web home from the Alpha capture */
    (D.hot['new-04m2'] || []).forEach(function (a) { if (a[4] === 'new-06') a[4] = 'rival-ca-01'; });
    var L2 = LV['new-04m2']; if (L2) L2.l = L2.l.map(function (x) { return x[1] === 'new-06' ? [x[0], 'rival-ca-01'] : x; });

    /* 4. the journey */
    var P = function (id, name, t) { return { id: id, name: name, topic: t }; };
    var tk = function (id) { return topicOf(id); };
    var steps = [
      P('new-04m', 'Mac or phone: start free (T4-08)', tk('new-04m')),
      P('mac-03a', 'Verify your email', 'mac_03a'), P('mac-03e', 'Email with the code', 'mac_03e'), P('mac-03', 'Code entered', 'mac_03'),
      P('mac-q1', NAMES['mac-q1'], 'mac_q1'), P('mac-q2', NAMES['mac-q2'], 'mac_q2'),
      P('new-04m2', 'Lumion AI is ready', tk('new-04m2')),
      P('rival-ca-01', 'Web home, signed in (Alpha capture)', tk('rival-ca-01')),
      P('rival-ca-05', 'AI Tools (Alpha capture)', tk('rival-ca-05')),
      P('rival-ca-06', 'AI Tools: Image Generator (Alpha capture)', tk('rival-ca-06'))
    ];
    D.flows.push({ group: G, name: 'Mac or phone: create the account and start',
      cover: ['A visitor on a Mac, tablet or phone who chose Start Lumion AI free', 'Create the account the same way as for Lumion Pro', 'First steps on the web, from the Alpha capture'], steps: steps });

    /* 5. notes */
    var n4 = D.topics[tk('new-04m')];
    if (n4) { n4.rules = (n4.rules || []).concat(['Create the account with the same steps as the Lumion Pro sign-up: Start free opens Verify your email, then the code, then the two questions (T13). Google and Microsoft skip the code because the provider has verified the email.']); }
    var n2 = D.topics[tk('new-04m2')];
    if (n2) { n2.rules = (n2.rules || []).concat(['Open Lumion AI opens the signed-in web home from the Alpha capture, then AI Tools and the Image Generator. The Alpha screens are the real web app today; the proposed first-visit pop-up and a Lumion AI welcome are not drawn.']); }

    if (typeof draw === 'function') { var h = location.hash.slice(1), a = h && typeof find === 'function' && find(h); if (a && a[0] >= 0) { f = a[0]; s = a[1]; } draw(); }
  } catch (e) { console.error('r9 mac route', e); } });
})();
