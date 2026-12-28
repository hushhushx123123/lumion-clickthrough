/* 21 Dec 2026: upgrade and usage prompts on the Lumion AI web app (T13), for people on the free plan who are NOT on a Pro trial.
   Modelled on the Pro web prompts (T1-43 header pill, T1-45 usage page, T1-47 out of AI actions).
   The web screens of this route are copied as mac-ca-* so that the Alpha tour keeps its own, unchanged screens. */
(function () {
  var G = 'Free trial · proposed', FLOW = 'Mac or phone: create the account and start';
  var F = 1440 / 1372, W = 1440, H = 978;
  var FONT = 'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var CSS = '<style>*{box-sizing:border-box}html,body{margin:0}body{' + FONT + ';width:' + W + 'px;height:' + H + 'px;position:relative;overflow:hidden;background:#0e0e10;color:#fff}' +
    '.bg{position:absolute;left:0;top:0;width:' + W + 'px;height:' + Math.round(923 * F) + 'px;display:block}.a{position:absolute}' +
    '.pill{position:absolute;left:985px;top:63px;width:288px;height:36px;border-radius:18px;background:#212123;border:1px solid #3a3a42;font-size:14px;line-height:34px;text-align:center;color:#cfcfd6;z-index:4}.pill b{color:#fff}' +
    '.sb{position:absolute;left:23px;top:548px;width:197px;height:168px;border-radius:10px;background:#1d2233;border:1px solid #2f6df0;padding:14px;z-index:4}' +
    '.sb .k{font-size:11px;font-weight:700;letter-spacing:.12em;color:#7aa2ff}.sb .t{font-size:15px;font-weight:600;margin-top:6px;line-height:19px}' +
    '.sb .bar{height:5px;border-radius:3px;background:#3a3f55;margin-top:10px}.sb .bar i{display:block;width:90%;height:5px;border-radius:3px;background:#2f6df0}' +
    '.sb .s{font-size:12px;color:#a5a5ad;margin-top:6px}.btn{display:block;background:#2f6df0;color:#fff;font-weight:600;border-radius:5px;text-align:center}' +
    '.sb .btn{margin-top:12px;height:34px;line-height:34px;font-size:14px}' +
    '.tag{position:absolute;right:16px;bottom:16px;background:#fff;color:#1f4fbf;font-weight:700;font-size:15px;padding:7px 11px;border-radius:5px;border:1px solid #c8d3ee;z-index:9}' +
    '.dim{position:absolute;inset:0;background:rgba(8,8,10,.72);z-index:5}' +
    '.md{position:absolute;background:#1c1c20;border:1px solid #3a3a42;border-radius:12px;z-index:6;padding:38px 40px}' +
    '.md .k{font-size:12.5px;font-weight:700;letter-spacing:.12em;color:#7aa2ff}.md h2{margin:10px 0 8px;font-size:32px;line-height:38px;font-weight:700}.md p{margin:0;font-size:16.5px;line-height:24px;color:#a5a5ad}' +
    '.x{position:absolute;right:38px;top:20px;width:42px;height:42px;border:1px solid #555;border-radius:6px;background:#111;text-align:center;line-height:40px;font-size:22px}' +
    '.row{display:flex;gap:0;margin-top:26px;border:1px solid #2f2f36;border-radius:8px;background:#212127}.row>div{flex:1;padding:16px 18px}.row>div+div{border-left:1px solid #2f2f36}' +
    '.row .l{font-size:14px;color:#a5a5ad;display:flex;justify-content:space-between}.row .l b{color:#fff}.row .br{height:6px;border-radius:3px;background:#3a3f55;margin-top:12px}.row .br i{display:block;height:6px;border-radius:3px;background:#2f6df0}.row .n{font-size:12.5px;color:#8d8d95;margin-top:10px}' +
    '.offer{margin-top:20px;border:1px solid #2f6df0;border-radius:8px;background:#1d2233;padding:20px 22px}.offer .pr{font-size:30px;font-weight:700}.offer .pr span{font-size:16px;font-weight:400;color:#a5a5ad}.offer p{margin-top:8px}' +
    '.bt{display:flex;gap:14px;align-items:center;margin-top:24px}.bt .btn{height:46px;line-height:46px;padding:0 26px;font-size:16.5px}.bt .g{background:#2a2a30}.bt u{margin-left:auto;color:#cfcfd6;font-size:15.5px}' +
    '.fn{font-size:12.5px;color:#8d8d95;margin-top:18px}' +
    '.ban{position:absolute;left:243px;top:112px;width:1100px;height:42px;border-radius:8px;background:#1d2233;border:1px solid #2f6df0;z-index:4;font-size:15.5px;line-height:40px;padding-left:20px;color:#dfe5f5}.ban b{color:#fff}.ban .btn{position:absolute;right:62px;top:4px;width:190px;height:32px;line-height:32px;font-size:14.5px}.ban .c{position:absolute;right:20px;top:0;font-size:20px;line-height:40px;color:#a5a5ad}' +
    '</style>';
  function doc(inner) { return '<html><head><meta charset="utf-8">' + CSS + '</head><body>' + inner + '</body></html>'; }
  var LOGO = '<div class=a style="left:16px;top:58px;width:118px;height:46px;background:#212123;z-index:1"></div><img class=a src="live/lumion-white.png" style="left:26px;top:67px;height:29px;z-index:1">';
  var TAG = '<div class=tag>Proposed mockup</div>';
  var PILL = '<div class=pill>Lumion AI Free · <b>10 of 10</b> AI actions left</div>';
  var SIDE = sideH(100, '10');
  function sideH(w, n) { return '<div class=sb><div class=k>LUMION AI FREE</div><div class=t>' + n + ' of 10 free AI actions left</div><div class=bar><i style="width:' + w + '%"></i></div><div class=s>Back to 10 on 1 Jan</div><div class="btn">Upgrade to Lumion AI</div></div>'; }
  var R = function (x, y, w, h, t, l) { return [x / W, y / H, w / W, h / H, t, l]; };
  var PRICING = 'new-15', COMPARE = 'new-19', USAGE = 'mac-u1';
  var MAP = { 'rival-ca-01': 'mac-ca-01', 'rival-ca-05': 'mac-ca-05', 'rival-ca-06': 'mac-ca-06' };
  var NM = { 'mac-ca-01': 'Web home, signed in (Alpha capture, free plan prompts)', 'mac-ca-05': 'AI Tools (Alpha capture, free plan prompts)', 'mac-ca-06': 'AI Tools: Image Generator (Alpha capture)',
    'mac-u1': 'Usage: Lumion AI Free', 'mac-u2': 'AI Tools: 2 free AI actions left', 'mac-u3': 'Out of free AI actions: upgrade to Lumion AI' };
  var SC = {}, HT = {};
  function def(id, h, hot) { SC[id] = { H: H, l: [], h: doc(h.replace(/(<img class=bg [^>]*>)/, '$1' + LOGO)) }; HT[id] = hot; }
  var SBH = [R(23, 548, 197, 168, USAGE, 'Lumion AI Free card'), R(34, 660, 175, 34, PRICING, 'Upgrade to Lumion AI')];

  /* usage page, opened from the header pill */
  var home = '<img class=bg src="live/rival-ca-01.jpg">';
  def('mac-ca-01', home + PILL + SIDE + TAG, []);
  def('mac-ca-05', '<img class=bg src="live/rival-ca-05.jpg">' + PILL + SIDE + TAG, []);
  def('mac-ca-06', '<img class=bg src="live/rival-ca-06.jpg">' + TAG, []);
  def('mac-u1', home + '<div class=dim></div><div class=md style="left:380px;top:120px;width:680px"><div class=x>&times;</div><div class=k>YOUR PLAN</div><h2>Lumion AI Free</h2>' +
    '<p style="height:48px">You have used <b style="color:#fff">0 of 10</b> free AI actions this month. Your first guided edit was free.</p>' +
    '<div class=row><div><div class=l><span>AI actions this month</span><b>10 of 10 left</b></div><div class=br><i style="width:0%;background:#2f6df0"></i></div><div class=n>Resets on 1 Jan</div></div></div>' +
    '<div class=offer><div class=pr>€29 <span>a month</span></div><p>Upgrade to the full Lumion AI. Your work stays saved.</p></div>' +
    '<div class=bt><div class=btn style="width:250px;padding:0;text-align:center">Upgrade to Lumion AI</div><div class="btn g" style="width:170px;padding:0;text-align:center">Compare plans</div><u>Not now</u></div><div class=fn>Prices exclude VAT.</div></div>' + TAG,
    [R(421, 548, 250, 46, PRICING, 'Upgrade to Lumion AI'), R(685, 548, 170, 46, COMPARE, 'Compare plans'), R(945, 555, 76, 30, 'mac-ca-01', 'Not now'), R(979, 141, 42, 42, 'mac-ca-01', 'Close')]);
  def('mac-u2', '<img class=bg src="live/rival-ca-05.jpg">' + PILL.replace('<b>10 of 10</b>', '<b style="color:#f5a623">2 of 10</b>') + sideH(20, '2') +
    '<div class=ban><b>2 free AI actions left this month.</b> Upgrade to Lumion AI to keep going.<div class=btn>Upgrade to Lumion AI</div><div class=c>&times;</div></div>' + TAG,
    [R(1090, 116, 190, 32, PRICING, 'Upgrade to Lumion AI'), R(1318, 116, 24, 36, 'mac-ca-05', 'Dismiss'), R(23, 548, 197, 168, USAGE, 'Lumion AI Free card')]);
  def('mac-u3', '<img class=bg src="live/rival-ca-06.jpg"><div class=dim style="z-index:5"></div>' +
    '<div class=md style="left:380px;top:200px;width:680px"><div class=x>&times;</div><div class=k style="color:#f5a623">10 OF 10 FREE AI ACTIONS USED</div><h2>You have used your free AI actions.</h2>' +
    '<p>Your last result is saved. Your 10 free actions come back on <b style="color:#fff">1 Jan</b>, or upgrade to Lumion AI now.</p>' +
    '<div class=row><div><div class=l><span>AI actions this month</span><b>0 of 10 left</b></div><div class=br><i style="width:100%;background:#f5a623"></i></div><div class=n>Resets on 1 Jan</div></div></div>' +
    '<div class=offer><div class=pr>€29 <span>a month</span></div><p>Upgrade to the full Lumion AI. Your work stays saved.</p></div>' +
    '<div class=bt><div class=btn>Upgrade to Lumion AI</div><div class="btn g">Compare plans</div><u>Keep exploring</u></div><div class=fn>Prices exclude VAT.</div></div>' + TAG,
    [R(420, 640, 270, 46, PRICING, 'Upgrade to Lumion AI'), R(704, 640, 190, 46, COMPARE, 'Compare plans'), R(900, 650, 130, 24, 'mac-ca-05', 'Keep exploring'), R(1000, 220, 44, 44, 'mac-ca-05', 'Close')]);

  var TP = {
    mac_pill: { title: 'Free plan prompts on the Lumion AI web app (proposed)', data: [['AI actions left this month', 'Licensing service and account'], ['Events: usage_viewed, upgrade_clicked (source: pill, sidebar, banner, limit)', 'GA4 and HubSpot']],
      numbers: ['For people on the free Lumion AI plan who are not on a Pro trial. Same pattern as the Pro web: a header pill that shows status only, one Upgrade card in the sidebar.', 'Figures are examples: 10 free AI actions a month, price €29 a month.'],
      rules: ['The pill shows the plan and AI actions left. It has no Buy button and opens the usage page.', 'The sidebar card is the one place to upgrade from. The pill and the card never both show a Buy button.', 'The prompts show on every web page of the route except full-screen tools.', 'They stop for anyone on a Pro trial or a paid plan: those people see the Pro prompts (T1-43 to T1-47).'],
      questions: ['Is 10 free AI actions a month the final free allowance?', 'Should the pill show at all times, or only after the first AI edit?'] },
    mac_u1: { title: 'Usage: Lumion AI Free (proposed)', data: [['AI actions used and left, reset date', 'Licensing service and account'], ['Events: usage_viewed, upgrade_clicked, plans_viewed', 'GA4']],
      numbers: ['Opens from the header pill and the sidebar card. Modelled on the Pro trial status page (T1-45).'],
      rules: ['Shows what was used and what is left, and when the actions come back.', 'The free first edit from onboarding is not counted as used.', 'Upgrade to Lumion AI opens the pricing page (T1-02). Compare plans opens the plans pop-up (T1-46).', 'No card is asked for here and nothing is charged until the user confirms on the pricing page.'],
      questions: ['Compare plans reuses T1-46, which highlights the Pro trial plan. It should highlight Lumion AI Free for this user.', 'Does Upgrade go to the pricing page or straight to checkout?'] },
    mac_u2: { title: '2 free AI actions left (proposed)', data: [['Event: ai_low_shown, upgrade_clicked (source: low_banner), banner_dismissed', 'GA4 and HubSpot']],
      numbers: ['Shown when 2 or fewer free AI actions are left.'],
      rules: ['A banner at the top of the page, once per day, with Upgrade to Lumion AI. The pill turns amber.', 'Dismiss hides it for the rest of the day.'],
      questions: ['Is 2 the right threshold?'] },
    mac_u3: { title: 'Out of free AI actions (proposed)', data: [['Event: ai_limit_reached, upgrade_clicked (source: ai_limit), compare_clicked, keep_exploring_clicked', 'GA4 and HubSpot'], ['AI actions used, reset date', 'Lumion and licensing']],
      numbers: ['Shown when an AI edit or generation would use an action and none are left. Same pop-up idea as Pro T1-47.'],
      rules: ['The last result is kept. Browsing, renders, sharing and comments still work.', 'Says when the free actions come back and offers Upgrade to Lumion AI.', 'Keep exploring closes it.'],
      questions: ['Should Upgrade offer a Pro trial to people on a Windows PC here, as the guide-complete screen does?'] }
  };

  window.addEventListener('load', function () { try {
    var fl = D.flows.filter(function (f) { return f.name === FLOW && f.group === G; })[0];
    if (!fl || D.topics.mac_pill || !window.LIVE || !LIVE['ai-g0']) return;
    window.IMGALIAS = window.IMGALIAS || {}; IMGALIAS['mac-ca-01'] = IMGALIAS['mac-u1'] = 'rival-ca-01'; IMGALIAS['mac-ca-05'] = IMGALIAS['mac-u2'] = 'rival-ca-05'; IMGALIAS['mac-ca-06'] = IMGALIAS['mac-u3'] = 'rival-ca-06';
    Object.keys(TP).forEach(function (k) { D.topics[k] = TP[k]; });
    Object.keys(SC).forEach(function (id) { LIVE[id] = SC[id]; });
    /* hotspots: copies of the Alpha ones, pointing at the copies, plus the prompts */
    Object.keys(MAP).forEach(function (o) {
      var n = MAP[o], hs = (D.hot[o] || []).map(function (a) { a = a.slice(); a[4] = MAP[a[4]] || a[4]; return a; });
      if (n === 'mac-ca-01' || n === 'mac-ca-05') { hs = hs.filter(function (a) { return !(a[0] < 0.2 && a[1] > 0.54 && a[1] < 0.75); }); hs = hs.concat(SBH, [R(985, 63, 288, 36, USAGE, 'Lumion AI Free pill')]); }
      D.hot[n] = hs.concat(HT[n] || []);
    });
    D.hot['mac-ca-06'] = (D.hot['mac-ca-06'] || []).concat([R(1268, 856, 96, 40, 'mac-u3', 'Generate (no free AI actions left)')]);
    ['mac-u1', 'mac-u2', 'mac-u3'].forEach(function (id) { D.hot[id] = HT[id]; });
    /* the route now ends on the copies */
    function fix(a) { return a.map(function (x) { x = x.slice(); if (MAP[x[4]]) x[4] = MAP[x[4]]; return x; }); }
    Object.keys(D.hot).forEach(function (k) { if (/^(ai-g|mac-|new-04m)/.test(k) && !/^mac-(ca|u)/.test(k)) D.hot[k] = fix(D.hot[k] || []); });
    Object.keys(LIVE).forEach(function (k) { if (/^(ai-g|mac-|new-04m)/.test(k) && !/^mac-(ca|u)/.test(k) && LIVE[k] && LIVE[k].l) LIVE[k].l = LIVE[k].l.map(function (x) { return [x[0], MAP[x[1]] || x[1]]; }); });
    fl.steps.forEach(function (s) { if (MAP[s.id]) { s.id = MAP[s.id]; s.name = NM[s.id]; var t0 = D.topics[s.topic]; if (t0) { var nt = JSON.parse(JSON.stringify(t0)); nt.rules = (nt.rules || []).concat(s.id === 'mac-ca-06' ? [] : ['Free plan prompts on this page: a header pill with the AI actions left, and an Upgrade card in the sidebar (see Usage: Lumion AI Free). Proposed, drawn on top of the Alpha capture.']); s.topic = s.id.replace('-', '_'); D.topics[s.topic] = nt; } } });
    ['mac-u1', 'mac-u2', 'mac-u3'].forEach(function (id) { fl.steps.push({ id: id, name: NM[id], topic: id.replace('-', '_') }); });
    D.topics.mac_pill.rules = D.topics.mac_pill.rules.concat([]);
    fl.cover = fl.cover.concat(['Upgrade and usage prompts for people on the free plan: header pill, sidebar card, low and out-of-actions messages']);
    if (typeof draw === 'function') { var h = location.hash.slice(1), a = h && typeof find === 'function' && find(h); if (a && a[0] >= 0) { f = a[0]; s = a[1]; } draw(); }
  } catch (e) { console.error('r11 free plan prompts', e); } });
})();
