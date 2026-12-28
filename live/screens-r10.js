/* 21 Dec 2026: First AI edit guide for the Mac or phone route (continues T13).
   Built like the First render guide in Lumion Pro: a welcome screen, then a guide card on each web screen, one click per step,
   Step n of 7, a progress bar and Skip guide, ending in a completion screen. It runs on the web app (the Alpha capture screens
   and the Pro web mockups), and ends at the first moment of value: the first enhanced image.
   Also rewrites the Pro wording on the copied sign-up screens (mac-*) for Lumion AI. */
(function () {
  var G = 'Free trial · proposed';
  var F = 1440 / 1372;                       /* Alpha capture pictures are 1372 wide */
  var W = 1440, H = 978;
  var STEPS = 7;
  var FONT = 'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var CSS = '<style>*{box-sizing:border-box}html,body{margin:0}body{' + FONT + ';width:' + W + 'px;height:' + H + 'px;position:relative;overflow:hidden;background:#0e0e10;color:#fff}' +
    '.bg{position:absolute;left:0;top:0;width:' + W + 'px;display:block}.a{position:absolute}' +
    '.gc{position:absolute;background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.45);padding:18px 20px 14px;color:#1b1b1f;z-index:3}' +
    '.gc .k{font-size:11.5px;font-weight:700;letter-spacing:.12em;color:#1f3f8f}.gc .st{position:absolute;right:20px;top:18px;font-size:13px;color:#666}' +
    '.gc h3{margin:11px 0 6px;font-size:21px;line-height:24px;font-weight:600;color:#111}.gc p{margin:0;font-size:14.5px;line-height:20px;color:#333}' +
    '.gc .pr{position:absolute;left:20px;bottom:15px;display:flex;gap:4px}.gc .pr i{display:block;width:20px;height:4px;border-radius:2px;background:#d8dbe2}.gc .pr i.on{background:#2a56b8}' +
    '.gc .sk{position:absolute;right:20px;bottom:11px;font-size:13.5px;color:#555;text-decoration:underline}' +
    '.ar{position:absolute;width:15px;height:15px;background:#fff;transform:rotate(45deg);z-index:3}' +
    '.rg{position:absolute;border:2px solid #fff;border-radius:6px;box-shadow:0 0 0 3px rgba(59,130,246,.85),0 0 18px rgba(59,130,246,.7);z-index:2}' +
    '.tag{position:absolute;right:16px;bottom:16px;background:#fff;color:#1f4fbf;font-weight:700;font-size:15px;padding:7px 11px;border-radius:5px;border:1px solid #c8d3ee;z-index:6}' +
    '</style>';
  function doc(inner, extra) { return '<html><head><meta charset="utf-8">' + CSS + (extra || '') + '</head><body>' + inner + '</body></html>'; }
  function bg(src, alpha) { return '<img class=bg src="' + src + '"' + (alpha ? ' style="height:' + Math.round(923 * F) + 'px"' : '') + '>'; }
  var LOGO = '<div class=a style="left:16px;top:58px;width:118px;height:46px;background:#212123;z-index:1"></div><img class=a src="live/lumion-white.png" style="left:26px;top:67px;height:29px;z-index:1">';
  var TAG = '<div class=tag>Proposed mockup</div>';
  function card(o) {
    var dash = ''; for (var i = 1; i <= STEPS; i++) dash += '<i' + (o.n && i <= o.n ? ' class=on' : (!o.n ? ' class=on' : '')) + '></i>';
    var s = '<div class=gc style="left:' + o.x + 'px;top:' + o.y + 'px;width:' + o.w + 'px;height:' + o.h + 'px"><div class=k>FIRST AI EDIT GUIDE</div><div class=st>' + (o.n ? 'Step ' + o.n + ' of ' + STEPS : o.tag) + '</div><h3>' + o.t + '</h3><p>' + o.b + '</p><div class=pr>' + dash + '</div><div class=sk>Skip guide</div></div>';
    if (o.ar) {
      var a = o.ar, st;
      if (a[0] === 'r') st = 'left:' + (o.x + o.w - 8) + 'px;top:' + (o.y + a[1] - 7) + 'px';
      else if (a[0] === 'l') st = 'left:' + (o.x - 7) + 'px;top:' + (o.y + a[1] - 7) + 'px';
      else if (a[0] === 'b') st = 'left:' + (o.x + a[1] - 7) + 'px;top:' + (o.y + o.h - 8) + 'px';
      else st = 'left:' + (o.x + a[1] - 7) + 'px;top:' + (o.y - 7) + 'px';
      s += '<div class=ar style="' + st + '"></div>';
    }
    return s;
  }
  var R = function (x, y, w, h, t, l) { return [x / W, y / H, w / W, h / H, t, l]; };
  var skip = function (o, to) { return R(o.x + o.w - 110, o.y + o.h - 28, 100, 20, to, 'Skip guide'); };
  var HOME = 'rival-ca-01';

  var SCR = {}, HOT = {};
  function def(id, html, hot, h) { SCR[id] = { H: h || H, l: [], h: html }; HOT[id] = hot; }

  /* 0. welcome, like the Pro welcome screen */
  (function () {
    var chips = ['Pick an image', 'Enhance', 'See the result', 'Share'].map(function (c) { return '<span style="display:inline-block;background:#2a2a30;border-radius:6px;padding:7px 14px;font-size:14.5px;color:#cfcfd6;margin:0 8px 8px 0">' + c + '</span>'; }).join('');
    var h = bg('live/rival-ca-01.jpg', 1) + LOGO + '<div class=a style="inset:0;background:rgba(10,10,12,.88);z-index:2"></div>' +
      '<div class=a style="left:0;top:142px;width:1440px;text-align:center;z-index:3"><div style="font-size:15px;font-weight:700;letter-spacing:.16em;color:#3b82f6">YOUR FREE LUMION AI ACCOUNT IS READY</div>' +
      '<div style="font-size:46px;font-weight:500;margin-top:10px;line-height:54px">Welcome to Lumion AI, Alex</div><div style="font-size:20px;color:#a5a5ad;margin-top:12px">Let\'s enhance your first image. It takes about 2 minutes.</div></div>' +
      '<div class=a style="left:440px;top:292px;width:560px;height:490px;background:#1c1c20;border:2px solid #2f6df0;border-radius:14px;box-shadow:0 0 30px rgba(47,109,240,.35);overflow:hidden;z-index:3">' +
      '<div class=a style="left:0;top:0;width:560px;height:224px;background:url(live/new-k3.jpg) -114px -247px/1081px 734px"></div>' +
      '<div class=a style="right:16px;top:26px;background:rgba(20,20,24,.85);border-radius:6px;padding:6px 12px;font-size:14.5px">About 2 min</div>' +
      '<div class=a style="left:32px;top:244px;font-size:25px;font-weight:600">Enhance an image with AI</div>' +
      '<div class=a style="left:32px;top:284px;width:496px;font-size:16.5px;line-height:24px;color:#a5a5ad">Pick a sample image, enhance it with AI and share it. This first edit is free: you keep all 10 of your AI actions.</div>' +
      '<div class=a style="left:32px;top:348px;width:496px">' + chips + '</div>' +
      '<div class=a style="left:32px;top:400px;width:496px;height:48px;background:#2f6df0;border-radius:6px;text-align:center;line-height:48px;font-size:17px;font-weight:600">Start with a sample image</div></div>' +
      '<div class=a style="left:0;top:818px;width:1440px;text-align:center;font-size:17px;color:#a5a5ad;z-index:3">Not now. <u style="color:#fff">Go to Home</u></div>' + TAG;
    def('ai-g0', doc(h), [R(472, 692, 496, 48, 'ai-g1', 'Start with a sample image'), R(580, 806, 280, 26, HOME, 'Not now, go to Home')]);
  })();

  /* 1. pick a sample render: Renders already holds a few sample images, the user can still add their own */
  (function () {
    var cards = [
      ['Sunset towers', 'url(live/new-k3.jpg) -61px -127px/579px 393px'],
      ['Exterior at dusk', 'url(live/rival-ca-05.jpg) -349px -510px/1505px 1012px'],
      ['Living room', 'url(live/rival-ca-05.jpg) -734px -510px/1505px 1012px']
    ].map(function (c, i) {
      var x = 255 + i * 330;
      return '<div class=a style="left:' + x + 'px;top:262px;width:300px;height:226px;background:#1a1a1d;border:1px solid #2c2c30;border-radius:8px;overflow:hidden;z-index:1">' +
        '<div class=a style="left:0;top:0;width:300px;height:170px;background:' + c[1] + '"></div>' +
        '<div class=a style="left:10px;top:10px;background:rgba(14,14,16,.82);border-radius:4px;padding:2px 8px;font-size:12px;font-weight:600">Sample</div>' +
        '<div class=a style="left:14px;top:182px;font-size:15px;font-weight:600">' + c[0] + '</div><div class=a style="left:14px;top:204px;font-size:12.5px;color:#8d8d95">Ready to enhance</div></div>';
    }).join('');
    var o = { x: 255, y: 508, w: 336, h: 186, n: 1, t: 'Open a sample render', b: 'We added a few sample renders for you. Click one to open it. You can add your own any time with Add render.', ar: ['t', 150] };
    def('ai-g1', doc(bg('live/rival-ca-04.jpg', 1) + LOGO + '<div class=a style="left:225px;top:196px;width:1215px;height:773px;background:#0e0e10"></div>' +
      '<div class=a style="left:255px;top:206px;font-size:13px;font-weight:600">Renders</div><div class=a style="left:1180px;top:206px;width:0"></div>' + cards +
      '<div class=rg style="left:253px;top:260px;width:304px;height:230px;border-radius:9px"></div>' + card(o) + TAG),
      [R(255, 262, 300, 226, 'ai-g2', 'Sunset towers (sample render)'), R(585, 262, 300, 226, 'ai-g2', 'Exterior at dusk (sample render)'), R(915, 262, 300, 226, 'ai-g2', 'Living room (sample render)'),
       R(1132, 133, 190, 42, 'ai-g2', 'Add render: your own image (file picker not drawn)'), skip(o, HOME)]);
  })();

  /* 2 to 5. the Pro web screens, with a new guide card laid over the old one */
  function over(id, pic, o, hot) { def(id, doc('<img class=bg src="' + pic + '" style="height:' + H + 'px">' + card(o)), hot.concat([skip(o, HOME)])); }
  var o2 = { x: 158, y: 176, w: 336, h: 196, n: 2, t: 'Enhance it with AI', b: 'Your image is open. Click AI Edits to improve it in one go.', ar: ['r', 31] };
  over('ai-g2', 'live/new-k1.jpg', o2, [[0.3563, 0.1953, 0.0903, 0.0368, 'ai-g3', 'AI Edits']]);
  var o3 = { x: 606, y: 328, w: 334, h: 172, n: 3, t: 'Choose Enhance', b: 'Enhance improves light, colour and detail in one go. This first one is free: it uses none of your 10.', ar: ['r', 51] };
  over('ai-g3', 'live/new-k2.jpg', o3, [[0.6681, 0.3272, 0.2257, 0.1022, 'ai-g4', 'Enhance']]);
  var o4 = { x: 956, y: 594, w: 336, h: 164, n: 4, t: 'Check the image', b: 'Your image passes the checks. Fix it is optional. Click Continue.', ar: ['b', 272] };
  over('ai-g4', 'live/new-k3.jpg', o4, [[0.8111, 0.8231, 0.0826, 0.0429, 'ai-g5', 'Continue']]);
  var o5 = { x: 956, y: 594, w: 336, h: 188, n: 5, t: 'Keep what matters, then Enhance', b: 'People and vegetation stay as they are. Leave the rest to the AI and click Enhance.', ar: ['b', 276] };
  over('ai-g5', 'live/new-k4.jpg', o5, [[0.8139, 0.8231, 0.0771, 0.0429, 'ai-g6', 'Enhance']]);
  var o6 = { x: 316, y: 298, w: 338, h: 190, tag: 'While you wait', t: 'Enhancing your image', b: 'This takes under a minute. Continue in the background and we will tell you when it is ready.' };
  over('ai-g6', 'live/new-k5.jpg', o6, [[0.4431, 0.7853, 0.1139, 0.0327, 'ai-g7', 'Continue in background']]);

  /* 6. the first moment of value: the enhanced image */
  (function () {
    var o = { x: 158, y: 176, w: 336, h: 196, n: 6, t: 'Your first AI edit is ready', b: 'Version 2 is saved next to your original. That one was free: you still have all 10. Now share it.', ar: ['l', 92] };
    var h = '<img class=bg src="live/new-k1.jpg" style="height:' + H + 'px">' +
      '<div class=a style="left:488px;top:178px;width:172px;height:54px;background:url(live/new-k7.jpg) -488px -178px"></div>' +
      '<div class=a style="left:8px;top:236px;width:94px;height:112px;background:#212123"></div>' +
      '<div class=a style="left:15px;top:242px;width:80px;height:57px;border:2px solid #3b82f6;border-radius:4px;background:url(live/new-k1.jpg) -10px -25px/123px 84px"></div>' +
      '<div class=a style="left:56px;top:246px;background:rgba(20,20,24,.85);border-radius:3px;padding:1px 4px;font-size:10px;font-weight:600">V1.B</div>' +
      '<div class=a style="left:15px;top:306px;width:80px;text-align:center;font-size:13px;color:#ddd">+<br>Variation</div>' +
      '<div class=a style="left:68px;top:232px;background:#16a34a;border-radius:8px;padding:1px 6px;font-size:10px;font-weight:700;z-index:2">New</div>' +
      '<div class=rg style="left:954px;top:117px;width:90px;height:50px"></div>' + card(o);
    def('ai-g7', doc(h), [R(957, 120, 83, 44, 'ai-g8', 'Share'), skip(o, HOME)]);
  })();

  /* 7. share, like Pro step 15 */
  (function () {
    var o = { x: 148, y: 596, w: 336, h: 184, n: 7, t: 'Send it or copy a link', b: 'Invite someone by email, or copy a link. They can view and comment for free.', ar: ['r', 97] };
    def('ai-g8', doc('<img class=bg src="live/new-k8.jpg" style="height:' + H + 'px">' + card(o)),
      [[0.3639, 0.6984, 0.0826, 0.0429, 'ai-g9', 'Copy link'], [0.3639, 0.4387, 0.0889, 0.044, 'ai-g9', 'Send invitation'], [0.6056, 0.2894, 0.0299, 0.044, 'ai-g9', 'Close'], skip(o, HOME)]);
  })();

  /* 8. guide complete */
  (function () {
    var dash = ''; for (var i = 0; i < 7; i++) dash += '<i style="display:inline-block;width:20px;height:4px;border-radius:2px;background:#22c55e;margin-right:4px"></i>';
    var h = bg('live/rival-ca-01.jpg', 1) + LOGO + '<div class=a style="inset:0;background:rgba(8,8,10,.92);z-index:2"></div>' +
      '<div class=a style="left:330px;top:150px;width:780px;height:660px;background:#1c1c20;border:1px solid #3a3a42;border-radius:12px;overflow:hidden;z-index:3">' +
      '<div class=a style="left:0;top:0;width:780px;height:170px;background:url(live/new-k3.jpg) -159px -393px/1506px 1022px"></div><div class=a style="left:0;top:0;width:780px;height:170px;background:linear-gradient(transparent 40%,#1c1c20)"></div>' +
      '<div class=a style="left:726px;top:18px;width:36px;height:36px;border:1px solid #555;border-radius:6px;background:#111;text-align:center;line-height:34px;font-size:20px">&times;</div>' +
      '<div class=a style="left:36px;top:126px;display:flex;align-items:center;gap:10px"><span style="background:#16a34a;border-radius:3px;padding:4px 10px;font-size:12.5px;font-weight:700;letter-spacing:.1em">FIRST AI EDIT GUIDE COMPLETE</span><span>' + dash + '</span></div>' +
      '<div class=a style="left:36px;top:186px;font-size:32px;font-weight:700;line-height:40px">You did it, Alex! <span style="background:linear-gradient(90deg,#f5a623,#ec4899,#a855f7);-webkit-background-clip:text;color:transparent">Your first AI edit is done.</span></div>' +
      '<div class=a style="left:36px;top:246px;width:708px;font-size:16.5px;line-height:23px;color:#b8b8c0">From a plain image to an enhanced one in one go. You have <b style="color:#fff">10 of 10 free AI actions</b> left this month, and they come back every month.</div>' +
      '<div class=a style="left:36px;top:312px;width:345px;height:280px;background:#222227;border:1px solid #3a3a42;border-radius:8px;padding:24px"><div style="font-size:21px;font-weight:600;line-height:26px">Keep going with Lumion AI</div><div style="font-size:15.5px;line-height:23px;color:#a5a5ad;margin-top:12px">Upscale, restyle and generate images in your browser. Your first 10 actions every month stay free and you can upgrade at any time.</div><div class=a style="left:24px;bottom:24px;width:297px;height:46px;background:#2563eb;border-radius:6px;text-align:center;line-height:46px;font-size:16.5px;font-weight:600">Open AI Tools</div></div>' +
      '<div class=a style="left:398px;top:312px;width:345px;height:280px;background:#1d2233;border:1px solid #2f6df0;border-radius:8px;padding:24px"><div style="font-size:12.5px;font-weight:700;letter-spacing:.12em;color:#7aa2ff">ON A WINDOWS PC</div><div style="font-size:21px;font-weight:600;line-height:26px;margin-top:8px">Try Lumion Pro free for 14 days</div><div style="font-size:15.5px;line-height:23px;color:#a5a5ad;margin-top:10px">Build and render your own 3D scenes. We email you the link, and your 14 days start at your first sign-in on the PC.</div><div class=a style="left:24px;bottom:24px;width:297px;height:46px;background:#f5a623;color:#111;border-radius:6px;text-align:center;line-height:46px;font-size:16.5px;font-weight:600">Email me the Pro link</div></div>' +
      '<div class=a style="left:0;top:614px;width:780px;text-align:center;font-size:15.5px;color:#a5a5ad"><u>Go to Home</u></div></div>' + TAG;
    def('ai-g9', doc(h), [R(390, 672, 297, 46, 'rival-ca-05', 'Open AI Tools'), R(752, 672, 297, 46, 'new-01m', 'Email me the Pro link'), R(684, 754, 72, 22, HOME, 'Go to Home'), R(1056, 168, 36, 36, HOME, 'Close')]);
  })();

  var NAMES = {
    'ai-g0': 'Welcome to Lumion AI', 'ai-g1': 'Guide 1: open a sample render', 'ai-g2': 'Guide 2: open AI Edits', 'ai-g3': 'Guide 3: choose Enhance', 'ai-g4': 'Guide 4: check the image',
    'ai-g5': 'Guide 5: settings, then Enhance', 'ai-g6': 'Guide: enhancing, while you wait', 'ai-g7': 'Guide 6: your first AI edit is ready', 'ai-g8': 'Guide 7: share it', 'ai-g9': 'Guide complete'
  };
  var TOP = { 'ai-g0': 'aig_welcome', 'ai-g1': 'aig_steps', 'ai-g2': 'aig_steps', 'ai-g3': 'aig_steps', 'ai-g4': 'aig_steps', 'ai-g5': 'aig_steps', 'ai-g6': 'aig_steps', 'ai-g7': 'aig_value', 'ai-g8': 'aig_steps', 'ai-g9': 'aig_done' };
  var T = {
    aig_welcome: { title: 'Lumion AI welcome (proposed)', data: [['AI actions left', 'Licensing service and account'], ['Event: ai_guide_started', 'GA4 and HubSpot']],
      numbers: ['Proposed screen. Built like the Lumion Pro welcome screen.'],
      rules: ['Shown once, the first time a Lumion AI account opens the web app after the questions.', 'One choice only: start with a sample image. The guide takes about 2 minutes and ends at the first enhanced image.', 'Not now. Go to Home leaves the guide. The guide can be started again from Help (not drawn).', 'Renders already holds a few sample renders, so nobody needs a file at hand. The user can still add their own image with Add render.'],
      questions: ['The welcome only offers the samples. The guide card on step 1 says the user can add their own image; should the welcome say it too?'] },
    aig_steps: { title: 'First AI edit guide (proposed)', data: [['Guide progress', 'Account'], ['Events: ai_guide_step, ai_guide_skipped', 'GA4']],
      numbers: ['Seven steps: open a sample render, open AI Edits, choose Enhance, check the image, settings and Enhance, your first AI edit is ready, share it.'],
      rules: ['The guide is the same idea as the First render guide in Lumion Pro: one card on the real screen, one click per step, Step n of 7, a progress bar and Skip guide.', 'It runs on the web app. The screens are the Alpha capture and the Pro web mockups with a guide card laid over them.', 'Each card highlights the one thing to click and says what it costs: this first Enhance is free and uses none of the 10 AI actions.', 'Skip guide leaves to the web home at any step.', 'While the image is enhancing the card says While you wait and offers Continue in the background.'],
      questions: ['Is Fix it on the image check shown or skipped in the guide?', 'Does the guide run on phones and tablets?'] },
    aig_value: { title: 'First AI edit ready (proposed)', data: [['Versions', 'Render and AI edit'], ['AI actions left', 'Licensing service and account']],
      numbers: ['First moment of value: the enhanced image, saved as Version 2 next to the original.'],
      rules: ['The card points to the new version and says the edit was free, with all 10 AI actions still left.', 'The first AI action a user completes in onboarding is free: it takes none of the 10. It is free once per account, and every AI action after it counts.', 'Share is the next step. The guide counts the edit as done even if the user skips sharing.'],
      questions: ['A before and after compare is not drawn. Should the result open in compare mode?'] },
    aig_done: { title: 'First AI edit guide complete (proposed)', data: [['AI actions left', 'Licensing service and account'], ['Event: ai_guide_completed', 'GA4 and HubSpot']],
      numbers: ['Built like the First render guide complete screen in Lumion Pro.'],
      rules: ['Says how many free AI actions are left this month.', 'Open AI Tools is the main next step. Email me the Pro link is for people with a Windows PC.', 'Your first 10 actions per month stay free and the user can upgrade at any time.'],
      questions: ['Should the Pro offer show here at all, or only later by email?'] }
  };

  /* wording of the copied Pro screens, for Lumion AI */
  function aiWording() {
    var LV = window.LIVE, src = LV['new-04m'] && LV['new-04m'].h;
    var re = /<div class=photo><\/div>[\s\S]*?Nothing is charged automatically\.<\/div><\/div>/;
    var panel = src && (src.match(re) || [])[0];
    ['mac-03a', 'mac-03'].forEach(function (id) { var L = LV[id]; if (L && panel) L.h = L.h.replace(re, function () { return panel; }); });
    var L = LV['mac-03e']; if (L) L.h = L.h.replace('Use this code to finish creating your free Lumion account.', 'Use this code to finish creating your free Lumion account and start Lumion AI.');
    L = LV['mac-q1']; if (L) L.h = L.h.replace('suggest the right tutorials, examples and settings for you', 'suggest the right AI tools, examples and tutorials for you');
  }

  window.addEventListener('load', function () { try {
    var fl = D.flows.filter(function (f) { return f.name === 'Mac or phone: create the account and start' && f.group === G; })[0];
    if (!fl || D.topics.aig_steps) return;
    var LV = window.LIVE;
    aiWording();
    Object.keys(T).forEach(function (k) { D.topics[k] = T[k]; });
    Object.keys(SCR).forEach(function (id) { LV[id] = SCR[id]; D.hot[id] = HOT[id]; });
    /* Lumion AI is ready opens the welcome of the guide */
    (D.hot['new-04m2'] || []).forEach(function (a) { if (a[4] === HOME) a[4] = 'ai-g0'; });
    if (LV['new-04m2']) LV['new-04m2'].l = LV['new-04m2'].l.map(function (x) { return x[1] === HOME ? [x[0], 'ai-g0'] : x; });
    var ids = Object.keys(NAMES).sort();
    var at = fl.steps.map(function (s) { return s.id; }).indexOf('new-04m2') + 1;
    var add = ids.map(function (id) { return { id: id, name: NAMES[id], topic: TOP[id] }; });
    fl.steps.splice.apply(fl.steps, [at, 0].concat(add));
    fl.cover = ['A visitor on a Mac, tablet or phone who chose Start Lumion AI free', 'Create the account the same way as for Lumion Pro', 'A guided first AI edit on the web, then Home'];
    var rn = fl.steps.filter(function (s) { return s.id === 'rival-ca-01'; })[0]; if (rn) rn.name = 'Web home, signed in (Alpha capture)';
    var n2 = D.topics[(fl.steps.filter(function (s) { return s.id === 'new-04m2'; })[0] || {}).topic];
    if (n2 && n2.rules) n2.rules = n2.rules.map(function (r) { return /^Open Lumion AI opens the signed-in web home/.test(r) ? 'Open Lumion AI starts the First AI edit guide: a welcome, then seven steps on the web to the first enhanced image. Skip guide leaves to the web home from the Alpha capture.' : r; });
    /* the Lumion AI is ready page is skipped: the questions lead straight to the welcome of the guide */
    Object.keys(D.hot).forEach(function (k) { if (k === 'new-04m2') return; D.hot[k] = (D.hot[k] || []).map(function (a) { if (a[4] === 'new-04m2') { a = a.slice(); a[4] = 'ai-g0'; } return a; }); });
    Object.keys(LV).forEach(function (k) { if (k === 'new-04m2' || !LV[k] || !LV[k].l) return; LV[k].l = LV[k].l.map(function (x) { return x[1] === 'new-04m2' ? [x[0], 'ai-g0'] : x; }); });
    D.flows.forEach(function (g) { g.steps = g.steps.filter(function (x) { return x.id !== 'new-04m2'; }); });
    if (D.topics.aig_welcome) D.topics.aig_welcome.rules = ['Opens straight after the two questions. The Lumion AI is ready page is skipped, so a new user goes from account creation to this welcome.'].concat(D.topics.aig_welcome.rules);
    if (typeof draw === 'function') { var h = location.hash.slice(1), a = h && typeof find === 'function' && find(h); if (a && a[0] >= 0) { f = a[0]; s = a[1]; } draw(); }
  } catch (e) { console.error('r10 ai guide', e); } });
})();
