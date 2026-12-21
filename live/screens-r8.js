/* 21 Dec 2026: one shared sign-up kit.
   - LUMSIGNUP.panel(): the left side of every account creation and sign-up screen (one definition, so the copy and layout cannot drift).
   - Every Continue with Google button has a Continue with Microsoft button under it.
   - A selected country always shows its flag (LUMSIGNUP.flag).
   - The Lumion logo, never the Lumion Cloud logo.
   Loaded after screens-r7.js. It re-applies the panel to the screens that already had one, then builds the screens that were only Figma pictures. */
(function () {
  var L = window.LIVE;
  if (!L || !L['new-04a']) return;

  /* ---------- the copy (edit here, every screen follows) ---------- */
  var COPY = {
    title: 'One free account for all of Lumion',
    items: [
      ['14 days of Lumion Pro', ', the full desktop app on your Windows PC'],
      ['Lumion', ' to share renders and collect comments'],
      ['10 AI actions', ' to enhance and upscale your renders'],
      ['One sign-in', ' for the app, web, support and tutorials']
    ],
    note: 'No credit card needed. Nothing is charged automatically.'
  };

  var TICK = '<span style="flex:none;width:22px;height:22px;border-radius:50%;background:#2f6fe4;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#fff">&#10003;</span>';
  var CARDICON = "<svg width='18' height='14' viewBox='0 0 18 14' style='flex:none'><rect x='.75' y='.75' width='16.5' height='12.5' rx='2' fill='none' stroke='#bff0cf' stroke-width='1.5'/><rect x='.75' y='3.5' width='16.5' height='2.5' fill='#bff0cf'/><rect x='3' y='9' width='5' height='1.5' rx='.75' fill='#bff0cf'/></svg>";

  function panel() {
    var s = '<div class=photo></div><div class="abs" style="left:24px;top:380px;width:696px;height:573px;border-radius:0 0 8px 8px;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.72) 30%,rgba(0,0,0,.85));z-index:2"></div>';
    s += '<div class="abs" style="left:56px;top:520px;width:620px;z-index:3"><div class=h style="font-size:34px;line-height:40px">' + COPY.title + '</div>';
    COPY.items.forEach(function (it) {
      s += '<div style="display:flex;gap:12px;align-items:flex-start;margin-top:14px;font-size:17px;line-height:23px;color:#e5e5ea">' + TICK + '<span><b>' + it[0] + '</b>' + it[1] + '</span></div>';
    });
    s += '<div style="display:inline-flex;align-items:center;gap:8px;margin-top:22px;padding:8px 14px;border-radius:20px;background:rgba(34,197,94,.16);border:1px solid rgba(34,197,94,.5);color:#bff0cf;font-size:15px;font-weight:600">' + CARDICON + COPY.note + '</div></div>';
    return s;
  }
  /* css the panel needs, for screens whose own style block does not have it */
  var PANELCSS = '<style>.abs{position:absolute}.h{font-family:\'Oldschool Grotesk\',\'Helvetica Neue\',Arial,sans-serif;font-weight:600;letter-spacing:-.01em}.photo{position:absolute;left:24px;top:130px;width:696px;height:823px;border-radius:8px;background:url(@@photo@@) center/cover}.photo:after{content:\'\';position:absolute;inset:0;border-radius:8px;background:linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,.35) 50%,rgba(0,0,0,.6))}</style>';

  /* ---------- Google + Microsoft buttons (taken from Create account, so they are the same everywhere) ---------- */
  var m = L['new-04a'].h.match(/<div class="btn g2" style="margin-top:20px">[\s\S]*?Continue with Microsoft<\/div>/);
  var SSO = m ? m[0] : '';

  /* ---------- flags ---------- */
  function svgFlag(inner, vb) {
    return "<svg width='22' height='15' viewBox='" + (vb || '0 0 3 2') + "' preserveAspectRatio='none' style='flex:none;border-radius:2px;margin-right:10px;vertical-align:-2px;box-shadow:0 0 0 1px rgba(255,255,255,.15)'>" + inner + '</svg>';
  }
  function star(cx, cy, r) {
    var p = [], i, a;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; p.push((cx + (i % 2 ? r * .4 : r) * Math.cos(a)).toFixed(3) + ',' + (cy + (i % 2 ? r * .4 : r) * Math.sin(a)).toFixed(3)); }
    return "<polygon points='" + p.join(' ') + "' fill='#fff'/>";
  }
  var us = '';
  (function () { for (var i = 0; i < 13; i++) us += "<rect y='" + (i * 10 / 13).toFixed(3) + "' width='19' height='" + (10 / 13).toFixed(3) + "' fill='" + (i % 2 ? '#fff' : '#B22234') + "'/>"; us += "<rect width='7.6' height='5.385' fill='#3C3B6E'/>"; })();
  var FLAGS = {
    'Netherlands': svgFlag("<rect width='3' height='2' fill='#21468B'/><rect width='3' height='1.333' fill='#fff'/><rect width='3' height='.667' fill='#AE1C28'/>"),
    'Hungary': svgFlag("<rect width='3' height='2' fill='#477050'/><rect width='3' height='1.333' fill='#fff'/><rect width='3' height='.667' fill='#CE2939'/>"),
    'France': svgFlag("<rect width='3' height='2' fill='#EF4135'/><rect width='2' height='2' fill='#fff'/><rect width='1' height='2' fill='#0055A4'/>"),
    'United States': svgFlag(us, '0 0 19 10'),
    'Pakistan': svgFlag("<rect width='3' height='2' fill='#01411C'/><rect width='.75' height='2' fill='#fff'/><circle cx='1.95' cy='1' r='.5' fill='#fff'/><circle cx='2.12' cy='.9' r='.42' fill='#01411C'/>" + star(2.3, .75, .2)),
    'Turkey': svgFlag("<rect width='3' height='2' fill='#E30A17'/><circle cx='1.05' cy='1' r='.5' fill='#fff'/><circle cx='1.2' cy='1' r='.4' fill='#E30A17'/>" + star(1.72, 1, .22))
  };
  function flag(name) { return FLAGS[name] || ''; }
  var CHEV = "<svg width=16 height=16 viewBox='0 0 16 16' style='position:absolute;right:16px;top:14px'><path d='M3 6l5 5 5-5' fill='none' stroke='#c7c7cc' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/></svg>";
  function country(name, err) {
    if (!name) return "<div class='f'>Select your country" + CHEV + '</div>';
    return "<div class='f v" + (err ? ' err' : '') + "'><span style='display:inline-flex;align-items:center'>" + flag(name) + name + '</span>' + CHEV + '</div>';
  }

  window.LUMSIGNUP = { copy: COPY, panel: panel, flag: flag, country: country, sso: SSO };

  /* ---------- 1. re-apply the panel to the screens that already have one ---------- */
  var STD = /<div class=photo><\/div><div class="abs" style="left:24px;top:380px;[\s\S]*?Nothing is charged automatically\.<\/div><\/div>/;
  Object.keys(L).forEach(function (id) {
    var e = L[id], h = e && e.h;
    if (!h) return;
    var mm = h.match(STD);
    if (mm && mm[0].indexOf('One free account for all of Lumion') >= 0) e.h = h.replace(STD, function () { return panel(); });
  });
  /* the browser sign-in screen drew its own left side with other sizes: use the shared one */
  (function () {
    var e = L['new-07e']; if (!e) return;
    var a = e.h.indexOf('<div class=A style="left:24px;top:130px;width:696px;height:822px'), b = e.h.indexOf('<div class=cd2');
    if (a > 0 && b > a) e.h = e.h.slice(0, a) + PANELCSS + panel() + e.h.slice(b);
  })();

  /* ---------- 2. screens that were only Figma pictures ---------- */
  var A = L['new-04a'].h;
  var HEAD = A.slice(0, A.indexOf('<body>') + 6).replace('</style>',
    '.f.err{border-color:#e5484d;background:#1d1214}.errt{color:#ff7a88;font-size:13px;line-height:18px;margin-top:6px}.errt .lk{color:#ff7a88}' +
    '.otp.err div{border-color:#e5484d}.btn.dis{background:#1f3955;border-color:#1f3955;color:#8aa3bf}.bnr{background:#f43f5e;border-radius:4px;padding:12px 14px;font-size:14px;margin-bottom:16px}' +
    '.proto{position:absolute;left:828px;width:480px;border:1.5px dashed #6b6b70;border-radius:8px;padding:10px 14px 12px;font-size:13px;color:#98989d}.proto .chip{display:inline-block;height:38px;line-height:36px;font-size:14px;margin:8px 8px 0 0;color:#fff}' +
    '</style>');
  var CHROME = A.slice(A.indexOf('<div class=hxu>'), A.indexOf('<div class=photo></div>'));
  function screen(path, body, extra) {
    return HEAD + CHROME.split('</b>/register<').join('</b>' + path + '<') + panel() + body + '<div class=badge>Proposed mockup</div>' + (extra || '') + '</body></html>';
  }
  function fld(v, o) { o = o || {}; return "<div class='f" + (o.v ? ' v' : '') + (o.err ? ' err' : '') + "'>" + v + '</div>'; }
  function chk(on) { return '<span class="chk' + (on ? ' on' : '') + '"></span>'; }
  var BUL = '&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;';

  /* the sign-up form, in the states the Figma frames show */
  function signup(o) {
    var s = '<div class=card style="left:828px;top:130px;width:480px;height:823px"><h2>Create your free Lumion account</h2><div class=sub style="font-size:15px">One account for your trial, the app and Lumion.</div>' + SSO +
      '<div class=sub style="text-align:center;margin:12px 0 0;font-size:14px">or</div>' +
      "<div style='display:flex;gap:12px'><div style='flex:1'><div class=lab>First name</div>" + fld(o.first || 'Your first name', { v: !!o.first }) + "</div><div style='flex:1'><div class=lab>Last name</div>" + fld(o.last || 'Your last name', { v: !!o.last }) + '</div></div>' +
      '<div class=lab>Email</div>' + fld(o.email || 'you@company.com', { v: !!o.email, err: !!o.emailErr }) + (o.emailErr ? '<div class=errt>' + o.emailErr + '</div>' : '') +
      '<div class=lab>Password</div>' + fld(o.pass ? BUL : 'At least 8 characters', { v: !!o.pass }) +
      '<div class=lab>Country</div>' + country(o.country, !!o.countryErr) + (o.countryErr ? '<div class=errt>' + o.countryErr + '</div>' : '') +
      '<div class=small style="margin-top:14px">By creating an account you agree to the <span class=lk>Terms</span> and <span class=lk>Privacy Policy</span>.</div>' +
      '<div class=small style="margin-top:6px">' + chk(o.news) + 'Send me Lumion news and tips. Optional.</div>' +
      '<div class="btn' + (o.dis ? ' dis' : '') + '">Create account</div>' +
      '<div class=sub style="text-align:center;font-size:14px;margin-top:16px">Already have an account? <span class=lk>Sign in</span></div></div>';
    return s;
  }
  function signin(o) {
    o = o || {};
    return '<div class=card style="left:828px;top:' + (o.top || 170) + 'px;width:480px"><h2>Sign in to your Lumion account</h2><div class=sub style="font-size:15px">Sign in to start your trial, manage your subscriptions, and access Lumion.</div>' +
      (o.banner ? '<div class=bnr style="margin-top:16px">' + o.banner + '</div>' : '') + SSO +
      '<div class=sub style="text-align:center;margin:12px 0 0;font-size:14px">or</div>' +
      '<div class=lab>Email</div>' + fld('testaccount@gmail.com', { v: 1, err: !!o.err }) + (o.err ? '<div class=errt>Email is incorrect</div>' : '') +
      '<div class=lab>Password</div>' + fld(BUL, { v: 1, err: !!o.err }) + (o.err ? '<div class=errt>Password is incorrect</div>' : '') +
      '<div class=small style="margin-top:10px"><span class=lk>Forgot password</span></div><div class=btn>Sign in</div>' +
      '<div class=sub style="text-align:center;font-size:14px;margin-top:16px">Don\'t have an account? <span class=lk>Create account</span></div></div>';
  }
  function verify(o) {
    var digs = '', i;
    for (i = 1; i <= 6; i++) digs += '<div>' + i + '</div>';
    return '<div class=card style="left:828px;top:250px;width:480px"><div class=small style="margin:-6px 0 14px"><span class=lk>&#8249; Back</span></div><h2>Verify your email</h2>' +
      '<div class=sub style="font-size:15px">We sent a 6-digit code to ' + (o.mail || 'h***4@gmail.com') + '. It works for 15 minutes.</div>' +
      '<div class="otp' + (o.err ? ' err' : '') + '">' + digs + '</div>' +
      (o.msg ? '<div class=errt style="margin-top:10px">' + o.msg + '</div>' : '<div style="height:16px"></div>') +
      '<div class="btn' + (o.dis ? ' dis' : '') + '" style="margin-top:14px">Verify email</div>' +
      '<div class=small style="text-align:center;margin-top:18px;font-size:14px">' + (o.bottom || '<span class=lk>Resend code</span>') + '</div></div>';
  }
  function proto(top, chips) {
    return '<div class=proto style="top:' + top + 'px">Prototype only, not part of the design' + chips.map(function (c) { return '<div class=chip>' + c + '</div>'; }).join('') + '</div>';
  }
  var G = ['Continue with Google', 'new-02g'], M = ['Continue with Microsoft', 'new-02m'];
  function add(id, path, body, links, extra) { L[id] = { h: screen(path, body, extra), l: links }; }

  add('tn-108-22973', '/register', signup({ first: 'Alex', last: 'Jansen', email: 'testaccount@tech.com', emailErr: 'Email already in use. Please <span class=lk>Sign in</span>', pass: 1, country: 'Hungary' }),
    [G, M, ['Sign in', 'tn-108-22925']]);
  add('tn-108-22925', '/sign-in', signin() + proto(800, ['Type a wrong password']),
    [G, M, ['Sign in', 'new-04d'], ['Forgot password', 'tn-471-11521'], ['Create account', 'new-04a'], ['Type a wrong password', 'tn-471-11382']]);
  add('tn-471-11382', '/sign-in', signin({ top: 130, banner: 'Email or password is incorrect.', err: 1 }),
    [G, M, ['Sign in', 'new-04d'], ['Forgot password', 'tn-471-11521'], ['Create account', 'new-04a']]);

  add('tn-108-23406', '/register', signup({ first: 'Sam', last: 'Rivera', email: 'sam.rivera@school.edu', pass: 1, country: 'United States', news: 1 }),
    [G, M, ['Create account', 'tn-108-23459'], ['Sign in', 'new-11']]);
  add('tn-108-23459', '/register/verify', verify({ mail: 's***a@school.edu', bottom: 'Resend code in 19s' }),
    [['Verify email', 'new-12'], ['‹ Back', 'tn-108-23406']]);

  add('tn-108-23310', '/register', signup({ country: 'France' }),
    [G, M, ['France', 'tn-108-23132'], ['Create account', 'tn-108-23185'], ['Sign in', 'new-11']]);
  add('tn-108-23132', '/register', signup({ first: 'Alex', last: 'Jansen', email: 'testaccount@tech.com', pass: 1, country: 'France', countryErr: 'In your region, free trials are set up by a certified local partner. Find yours to request access to a Lumion Pro trial. <span class=lk>Go to Partners</span>', news: 1 }),
    [G, M, ['Go to Partners', 'new-13'], ['Create account', 'tn-108-23185'], ['Sign in', 'new-11']]);
  (function () {
    var modal = '<div class=abs style="left:0;top:48px;width:1440px;height:930px;background:rgba(0,0,0,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);z-index:30"></div>' +
      '<div class=abs style="left:480px;top:330px;width:480px;z-index:31;background:#1c1c1e;border:1px solid #3a3a3c;border-radius:8px;padding:24px"><div style="height:96px;border-radius:4px;background:url(@@photo@@) center/cover"></div>' +
      '<div class=h style="font-size:19px;line-height:26px;margin-top:22px">Get your free trial through a local Lumion partner</div>' +
      '<div class=sub style="font-size:15px;margin-top:8px">In your region, free trials are set up by a certified local partner. Find yours to request access to a Lumion Pro trial.</div>' +
      '<div style="display:flex;justify-content:space-between;margin-top:24px"><div class="btn g2" style="margin:0;width:110px">Back</div><div class=btn style="margin:0;width:200px">Find my local partner</div></div></div>';
    add('tn-108-23185', '/register', signup({ country: 'France' }), [['Back', 'tn-108-23310'], ['Find my local partner', 'new-13']], modal);
  })();
  add('tn-108-23079', '/register', signup({ first: 'Alex', last: 'Jansen', email: 'testaccount@tech.com', pass: 1, country: 'Pakistan', countryErr: 'The Lumion Pro trial isn\'t available in your region yet. We\'re working on expanding access. Check back soon.', news: 1 }),
    [G, M, ['Sign in', 'new-11']]);
  add('tn-108-23026', '/register', signup({ first: 'Alex', last: 'Jansen', email: 'testaccount+12@tech.com', emailErr: 'Not available from the email domain provided.', pass: 1, country: 'Turkey', news: 1 }),
    [G, M, ['Create account', 'new-04f']]);

  /* code screens: same split layout as Verify your email */
  var WRONG = 'Prototype: enter a wrong code';
  add('tn-462-10277', '/register/verify', verify({}) + proto(700, [WRONG]),
    [['Verify email', 'new-q1'], ['Resend code', 'tn-462-10771'], ['‹ Back', 'new-04f'], [WRONG, 'tn-462-10686']]);
  add('tn-462-10771', '/register/verify', verify({ bottom: 'New code is sent &#10003;' }) + proto(700, [WRONG]),
    [['Verify email', 'new-q1'], ['‹ Back', 'new-04f'], [WRONG, 'tn-462-10686']]);
  add('tn-462-10686', '/register/verify', verify({ err: 1, dis: 1, msg: 'Incorrect verification code. Please, try again.', bottom: 'Resend code in 19s' }) + proto(700, ['Prototype: enter another wrong code']),
    [['‹ Back', 'new-04f'], ['Prototype: enter another wrong code', 'tn-462-10609']]);
  add('tn-462-10609', '/register/verify', verify({ err: 1, dis: 1, msg: 'You\'ve entered an incorrect code 3 times. Request a new code to try again.' }) + proto(700, ['Prototype: keep entering wrong codes']),
    [['‹ Back', 'new-04f'], ['Resend code', 'tn-462-10771'], ['Prototype: keep entering wrong codes', 'tn-462-10478']]);
  add('tn-462-10478', '/register/verify', verify({ err: 1, dis: 1, msg: 'You\'ve entered an incorrect code too many times. You can request a new code in 60 minutes.', bottom: 'Resend code in 59 min' }),
    [['‹ Back', 'new-04f']]);

  /* ---------- 3. Figma pictures that only carry the old Lumion Cloud logo: the picture stays, the logo is swapped ---------- */
  function logoFix(id, img) {
    L[id] = { H: 930, l: [], h: HEAD.replace(/body\{[^}]*\}/, 'body{width:1440px;height:930px;position:relative;overflow:hidden;background:#222124}') +
      '<img src="live/img/' + img + '.webp" style="position:absolute;left:0;top:0;width:1440px;height:930px">' +
      '<div style="position:absolute;left:8px;top:4px;width:140px;height:52px;background:#222124"></div>' +
      '<img src="live/lumion-white.png" style="position:absolute;left:24px;top:16px;height:28px"></body></html>' };
  }
  ['108-22372', '108-22468', '108-22405', '108-22059', '108-22093', '108-22127', '462-11171'].forEach(function (k) { logoFix('tn-' + k, k); });

  /* ---------- 4. side-panel notes on the screens this touches ---------- */
  window.addEventListener('load', function () { try {
    var ids = ['new-04a','new-04f','new-03','new-03a','new-03x','new-02h','new-11','new-07e','tn-108-22973','tn-108-22925','tn-471-11382','tn-108-23406','tn-108-23459','tn-108-23310','tn-108-23132','tn-108-23185','tn-108-23079','tn-108-23026','tn-462-10277','tn-462-10771','tn-462-10686','tn-462-10609','tn-462-10478'];
    var logoIds = ['tn-108-22372','tn-108-22468','tn-108-22405','tn-108-22059','tn-108-22093','tn-108-22127','tn-462-11171'];
    var RULE = ['Sign-up and sign-in screens share one left side: One free account for all of Lumion, four ticks (14 days of Lumion Pro, Lumion to share renders and collect comments, 10 AI actions, one sign-in) and No credit card needed. Nothing is charged automatically. It is drawn by one shared function (LUMSIGNUP.panel in live/screens-r8.js), so the text and layout are identical on every screen.',
      'Wherever there is Continue with Google there is Continue with Microsoft under it, in the same size and style.',
      'A selected country always shows its flag in the country field. Before a country is chosen the field shows the placeholder only.',
      'The logo is the Lumion logo. The Lumion Cloud logo is not used.'];
    var done = {};
    function note(list, rules) {
      D.flows.forEach(function (fl) { if (!/proposed/i.test(fl.group)) return; fl.steps.forEach(function (st) {
        if (list.indexOf(st.id) < 0 || !D.topics[st.topic] || done[st.topic + rules.length]) return;
        done[st.topic + rules.length] = 1; var t = D.topics[st.topic]; t.rules = (t.rules || []).concat(rules); }); });
    }
    note(ids, RULE);
    note(logoIds, [RULE[3] + ' These screens are the Figma pictures with the old logo covered and the Lumion logo placed on top.']);
  } catch (e) { console.error(e); } });
})();
