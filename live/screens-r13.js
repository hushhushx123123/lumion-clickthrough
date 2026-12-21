/* 21 Dec 2026: T15, Trial emails after day 0: day 1, day 3 and day 7.
   The welcome email (T1-13) says later reminders follow in the day 1 to 14 email flow; these are the first three.
   Day 1: no first sign-in yet. Day 3: signed in but no first render. Day 7: the trial offer, in the same words as the 7 days left screen in the app.
   A Pro trial is only ever pointed at Lumion Pro. Proposed and drawn, not captures. Service-style emails, no tracking pixels drawn. */
(function () {
  var G = 'Free trial · proposed', FLOW = 'Trial emails: day 1, day 3 and day 7';
  var W = 1440, H = 978; /* the page frame is 1440 x 978: a shorter screen leaves a black band under it */
  var R = function (x, y, w, h, t, l) { return [x / W, y / H, w / W, h / H, t, l]; };
  var CSS = '<style>*{box-sizing:border-box}html,body{margin:0}body{font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;width:' + W + 'px;height:' + H + 'px;position:relative;overflow:hidden;background:#eef1f6;color:#1b2a41}' +
    '.hd{position:absolute;left:300px;top:40px;width:840px;font-size:14px;line-height:24px;color:#5b6a82}.hd b{color:#1b2a41}.hd .s{font-size:22px;font-weight:700;color:#1b2a41;line-height:30px;margin-bottom:6px}' +
    '.m{position:absolute;left:300px;top:150px;width:840px;height:620px;background:#fff;border:1px solid #dde3ee;border-radius:10px;padding:44px 56px}' +
    '.m .lg{font-weight:800;font-size:20px;letter-spacing:.02em;margin-bottom:26px}.m h1{margin:0 0 14px;font-size:30px;line-height:38px}.m p{margin:0 0 14px;font-size:16.5px;line-height:25px;color:#3d4c66}' +
    '.btn{position:absolute;background:#2f6df0;color:#fff;font-weight:700;font-size:16px;text-align:center;border-radius:6px}.alt{position:absolute;color:#2f6df0;font-weight:600;font-size:15.5px}' +
    '.box{border:1px solid #cfe0ff;background:#f1f6ff;border-radius:8px;padding:14px 18px;font-size:15.5px;line-height:24px;color:#1b2a41;margin:6px 0 14px}.foot{position:absolute;left:56px;bottom:22px;font-size:12.5px;color:#8a97ac}' +
    '.nx{position:absolute;left:300px;top:810px;width:840px;height:30px;line-height:30px;text-align:center;font-size:14px;color:#5b6a82}.nx u{color:#2f6df0;font-weight:600;text-decoration:none}' +
    '.tag{position:absolute;right:16px;bottom:14px;background:#fff7e0;color:#7a5600;font-weight:600;font-size:13px;padding:7px 11px;border-radius:5px;border:1px solid #f0d78a;z-index:9}</style>';
  var TAG = '<div class=tag>Proposed email, drawn. Not a capture.</div>';
  var hd = function (when, subj, sent) { return '<div class=hd><div class=s>' + subj + '</div><b>Lumion</b> &lt;hello@lumion.com&gt; &middot; to maria.lopez@studio.example<br>' + when + ' &middot; ' + sent + '</div>'; };
  var doc = function (inner) { return '<html><head><meta charset="utf-8">' + CSS + '</head><body>' + inner + '</body></html>'; };
  var FOOT = '<div class=foot>You are getting this because you started a Lumion Pro trial. Manage email preferences</div>';
  var SC = {}, HT = {};
  function def(id, h, hot) { SC[id] = { H: H, l: [], h: doc(h) }; HT[id] = hot; }

  def('em-d1', hd('Day 1', 'Your Lumion Pro trial is ready when you are', 'Sent if there is no first sign-in in Lumion Pro yet') +
    '<div class=m><div class=lg>LUMION</div><h1>Pick up where you left off</h1><p>Your 14-day trial of Lumion Pro has started. Install it and sign in to begin: it takes about 5 minutes to your first render.</p>' +
    '<div class=box><b>1.</b> Download and install Lumion Pro<br><b>2.</b> Sign in with this email address<br><b>3.</b> Follow the short guide to a first render</div>' +
    '<p>Lumion Pro needs a Windows PC. Not sure yours is ready? Run the free system check first.</p>' + FOOT + '</div>' +
    '<div class=btn style="left:356px;top:600px;width:280px;height:50px;line-height:50px">Download Lumion Pro</div><div class=alt style="left:670px;top:614px">Check my PC first</div>' +
    '<div class=nx>Next, if there is still no first render on day 3: <u>Day 3 email</u></div>' + TAG,
    [R(356, 600, 280, 50, 'new-01', 'Download Lumion Pro'), R(670, 610, 160, 26, 'tn-108-22372', 'Check my PC first'), R(300, 810, 840, 30, 'em-d3', 'Later: day 3 email')]);

  def('em-d3', hd('Day 3', 'Make your first render in 5 minutes', 'Sent if the user signed in but has not made a first render yet') +
    '<div class=m><div class=lg>LUMION</div><h1>Your first render is a few clicks away</h1><p>You are signed in, so you are nearly there. The guide opens an example project, places a tree and a person, and takes your first photo.</p>' +
    '<div class=box>About 5 minutes. Nothing to set up: the example project is ready.</div>' +
    '<p>When the render finishes it appears on the Lumion web app, where you can polish it with AI and share it.</p>' + FOOT + '</div>' +
    '<div class=btn style="left:356px;top:560px;width:280px;height:50px;line-height:50px">Start the guide</div>' +
    '<div class=nx>Next, on day 7: <u>Day 7 email</u></div>' + TAG,
    [R(356, 560, 280, 50, 'new-w0', 'Start the guide'), R(300, 810, 840, 30, 'em-d7', 'Later: day 7 email')]);

  def('em-d7', hd('Day 7', '7 days left: your trial offer', 'Sent to every trial user on day 7, the same offer as the 7 days left screen in the app') +
    '<div class=m><div class=lg>LUMION</div><h1>7 days left in your Lumion Pro trial</h1><p>Keep what you have started. Buy Lumion Pro before your trial ends and get 20% off the first year.</p>' +
    '<div class=box style="font-size:18px"><b>&euro;799</b> a seat for the first year, instead of &euro;999<br><span style="font-size:14px;color:#5b6a82">Offer ends with your trial. No card is on file and nothing is charged automatically.</span></div>' +
    '<p>Your renders stay on the Lumion web app. Your projects open in Lumion Pro for as long as you have a licence.</p>' + FOOT + '</div>' +
    '<div class=btn style="left:356px;top:572px;width:300px;height:50px;line-height:50px">Buy Lumion Pro, &euro;799</div><div class=alt style="left:690px;top:586px">Compare plans</div>' +
    '<div class=nx>Later, with 3 days left, the same offer appears in the app: <u>3 days left</u></div>' + TAG,
    [R(356, 572, 300, 50, 'new-15d', 'Buy Lumion Pro, trial offer'), R(690, 582, 130, 26, 'new-19', 'Compare plans'), R(300, 810, 840, 30, 'new-t3', 'Later: 3 days left in the app')]);

  var TP = {
    em_d1: { title: 'Day 1 email: no first sign-in yet (proposed)', data: [['Sent 24 hours after the code is verified, only if Lumion Pro has not been signed in', 'HubSpot workflow, licensing'], ['Event: email_sent, clicked (source: trial_day1)', 'HubSpot and GA4']],
      numbers: ['Proposed email, drawn. In October 35% of activated trials made any output; this email aims at the users who never got started.'],
      rules: ['Service-style email, no price, no offer. Goes to a Windows download or the system check.', 'Stops as soon as the user signs in to Lumion Pro.'],
      questions: ['Is 24 hours the right wait, and should it be sent on weekends?', 'Should Mac and phone users get a different email, pointing to Lumion AI?'] },
    em_d3: { title: 'Day 3 email: no first render yet (proposed)', data: [['Sent on day 3 if signed in with no first render', 'HubSpot workflow, product telemetry'], ['Event: email_sent, clicked (source: trial_day3)', 'HubSpot and GA4']],
      numbers: ['Proposed email, drawn.'], rules: ['Opens the guide in Lumion Pro (lumion:// link), same as Welcome: choose how to start.', 'Stops once a first render exists.'],
      questions: ['Does the lumion:// link work when Lumion Pro is not running?'] },
    em_d7: { title: 'Day 7 email: the trial offer (proposed)', data: [['Sent on day 7 to every trial user', 'HubSpot workflow, licensing (days left)'], ['Event: email_sent, buy_clicked (source: trial_day7)', 'HubSpot and GA4']],
      numbers: ['Proposed email, drawn. Same offer as T12-02, Home: 7 days left.'],
      rules: ['Leads with Lumion Pro only: a Pro trial user is not offered Lumion AI here. Compare plans shows both.', 'The offer is the same 20% (\u20ac799) as the in-app 7 days left screen and ends with the trial.', 'Buy Lumion Pro opens the pricing page with the trial offer, then the website checkout (T14).'],
      questions: ['Is the 7-days-left offer the same 20% as the 3-days-left pop-up?', 'Should the email list what the user made (renders, AI edits) as the 3-days-left pop-up does?'] }
  };
  var NM = { 'em-d1': 'Email, day 1: no first sign-in', 'em-d3': 'Email, day 3: no first render', 'em-d7': 'Email, day 7: trial offer' };

  window.addEventListener('load', function () { try {
    if (D.flows.some(function (f) { return f.name === FLOW && f.group === G; })) return;
    if (!window.LIVE) return;
    Object.keys(SC).forEach(function (id) { LIVE[id] = SC[id]; });
    Object.keys(HT).forEach(function (id) { D.hot[id] = HT[id]; });
    Object.keys(TP).forEach(function (k) { D.topics[k] = TP[k]; });
    /* the welcome email has no click areas yet: add a strip at its foot that leads to the day 1 email */
    D.hot['new-03w'] = (D.hot['new-03w'] || []).concat([[0.3, 0.93, 0.4, 0.04, 'em-d1', 'Later: day 1 email']]);
    var P = function (id) { return { id: id, name: NM[id], topic: id.replace('-', '_') }; };
    D.flows.push({ group: G, name: FLOW, cover: ['A trial user who has not yet reached a first render', 'The welcome email (day 0)', 'A first render, or a purchase before the trial ends'], steps: ['em-d1', 'em-d3', 'em-d7'].map(P) });
    if (typeof draw === 'function') { var h = location.hash.slice(1), a = h && typeof find === 'function' && find(h); if (a && a[0] >= 0) { f = a[0]; s = a[1]; } draw(); }
  } catch (e) { console.error('r13 trial emails', e); } });
})();
