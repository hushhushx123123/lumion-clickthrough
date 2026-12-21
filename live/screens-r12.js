/* 21 Dec 2026: T14, Buy: from the trial to a full licence.
   Every Buy Lumion Pro button now leads into the checkout on lumion.com, as it works today. A first subscription cannot be bought in the web app yet
   (the web app only adds seats and extra licences), so the journey stays on the website. The open decision is in the plan doc, section H.
   The five screens are schematic: they follow the notes of the old purchase screens (order, account, billing, payment, confirmation) and are NOT captures.
   Replace them with captures of the live checkout when they are available. */
(function () {
  var G = 'Free trial · proposed', FLOW = 'Buy: from the trial to a full licence';
  var W = 1440, H = 978; /* the page frame is 1440 x 978: a shorter screen leaves a black band under it */
  var R = function (x, y, w, h, t, l) { return [x / W, y / H, w / W, h / H, t, l]; };
  var CSS = '<style>*{box-sizing:border-box}html,body{margin:0}body{font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;width:' + W + 'px;height:' + H + 'px;position:relative;overflow:hidden;background:#f4f6fa;color:#1b2a41}' +
    '.top{position:absolute;left:0;top:0;width:100%;height:64px;background:#fff;border-bottom:1px solid #dde3ee;padding:0 40px;line-height:64px;font-size:15px;color:#5b6a82}.top .lg{font-weight:800;color:#1b2a41;font-size:22px;letter-spacing:.02em;margin-right:28px}' +
    '.steps{position:absolute;left:0;top:64px;width:100%;height:56px;background:#fff;border-bottom:1px solid #dde3ee;padding:0 40px;display:flex;gap:34px;align-items:center;font-size:14px;color:#8a97ac}.steps b{color:#1b2a41}' +
    '.steps i{display:inline-block;width:22px;height:22px;border-radius:11px;background:#dde3ee;color:#fff;text-align:center;line-height:22px;font-style:normal;font-size:12px;margin-right:8px}.steps .on i{background:#2f6df0}.steps .done i{background:#0b7a5c}' +
    '.c{position:absolute;background:#fff;border:1px solid #dde3ee;border-radius:10px;padding:28px 30px}.c h2{margin:0 0 6px;font-size:24px}.c p{margin:0 0 14px;font-size:15px;color:#5b6a82;line-height:22px}' +
    '.f{height:44px;border:1px solid #c9d2e2;border-radius:6px;margin:6px 0 14px;padding:0 14px;line-height:42px;font-size:15px;color:#1b2a41;background:#fff}.lb{font-size:13px;font-weight:600;color:#5b6a82}' +
    '.row{display:flex;justify-content:space-between;font-size:15px;line-height:34px;border-bottom:1px solid #eef1f6}.row b{font-weight:600}.tot{font-size:18px;font-weight:700;border-bottom:0}' +
    '.btn{position:absolute;background:#2f6df0;color:#fff;font-weight:700;font-size:16px;text-align:center;border-radius:6px}.sec{position:absolute;color:#2f6df0;font-size:15px;font-weight:600}' +
    '.tag{position:absolute;right:16px;bottom:14px;background:#fff7e0;color:#7a5600;font-weight:600;font-size:13px;padding:7px 11px;border-radius:5px;border:1px solid #f0d78a;z-index:9}' +
    '.sso{height:44px;border:1px solid #c9d2e2;border-radius:6px;margin-bottom:10px;text-align:center;line-height:42px;font-size:15px;font-weight:600;background:#fff}.two{display:flex;gap:16px}.two>div{flex:1}' +
    '.ok{width:64px;height:64px;border-radius:32px;background:#0b7a5c;color:#fff;font-size:36px;text-align:center;line-height:64px;margin-bottom:14px}</style>';
  var TAG = '<div class=tag>Schematic of the lumion.com checkout today. Replace with captures.</div>';
  var URLB = function (path) { return '<div class=top><span class=lg>LUMION</span><b>lumion.com</b>' + path + '</div>'; };
  var STEPS = function (n) { var nm = ['Order', 'Account', 'Billing', 'Payment']; return '<div class=steps>' + nm.map(function (x, i) { return '<span class="' + (i + 1 < n ? 'done' : i + 1 === n ? 'on' : '') + '"><i>' + (i + 1 < n ? '&#10003;' : i + 1) + '</i>' + (i + 1 === n ? '<b>' + x + '</b>' : x) + '</span>'; }).join('') + '</div>'; };
  var doc = function (inner) { return '<html><head><meta charset="utf-8">' + CSS + '</head><body>' + inner + '</body></html>'; };
  var SUM = '<div class=row><span>Lumion Pro, Named-user</span><b>1 seat</b></div><div class=row><span>Plan length</span><b>1 year</b></div><div class=row><span>Trial offer, 20% off</span><b>&minus;&euro;200</b></div><div class="row tot"><span>Total</span><span>&euro;799</span></div>';
  var SC = {}, HT = {};
  function def(id, h, hot) { SC[id] = { H: H, l: [], h: doc(h) }; HT[id] = hot; }

  def('buy-01', URLB('/checkout') + STEPS(1) +
    '<div class=c style="left:40px;top:150px;width:820px;height:520px"><h2>Your order</h2><p>Lumion Pro, with the trial offer applied to your account.</p>' +
    '<div class=row><span><b>Product</b></span><span>Lumion Pro</span></div><div class=row><span><b>Seat type</b></span><span>Named-user</span></div><div class=row><span><b>Seats</b></span><span>1</span></div><div class=row><span><b>Plan length</b></span><span>1 year</span></div>' +
    '<div class=lb style="margin-top:22px">Discount code (one per cart)</div><div class=f style="width:340px;color:#8a97ac">Enter a code</div></div>' +
    '<div class=c style="left:890px;top:150px;width:510px;height:380px"><h2>Summary</h2>' + SUM + '</div>' +
    '<div class=btn style="left:890px;top:560px;width:510px;height:52px;line-height:52px">Continue</div><div class=sec style="left:40px;top:690px">&larr; Back to pricing</div>' + TAG,
    [R(890, 560, 510, 52, 'buy-02', 'Continue'), R(40, 690, 160, 24, 'new-15', 'Back to pricing')]);

  def('buy-02', URLB('/checkout/account') + STEPS(2) +
    '<div class=c style="left:40px;top:150px;width:820px;height:520px"><h2>Your Lumion account</h2><p>Signed in as the account that started the trial, so the licence lands on the same account.</p>' +
    '<div class=lb>Email</div><div class=f>maria.lopez@studio.example</div><div class=lb>Password</div><div class=f style="color:#8a97ac">&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;</div>' +
    '<div class=two><div class=sso>Continue with Google</div><div class=sso>Continue with Microsoft</div></div><p style="margin-top:6px">New here? Create an account first: the 6-digit email code applies.</p></div>' +
    '<div class=c style="left:890px;top:150px;width:510px;height:380px"><h2>Summary</h2>' + SUM + '</div>' +
    '<div class=btn style="left:890px;top:560px;width:510px;height:52px;line-height:52px">Continue</div><div class=sec style="left:40px;top:690px">&larr; Back to order</div>' + TAG,
    [R(890, 560, 510, 52, 'buy-03', 'Continue'), R(40, 690, 160, 24, 'buy-01', 'Back to order')]);

  def('buy-03', URLB('/checkout/billing') + STEPS(3) +
    '<div class=c style="left:40px;top:150px;width:820px;height:600px"><h2>Billing details</h2><p>Personal or company. Company purchases add a Tax ID or VAT number.</p>' +
    '<div class=two><div><div class=lb>First name</div><div class=f>Maria</div></div><div><div class=lb>Last name</div><div class=f>Lopez</div></div></div>' +
    '<div class=lb>Billing email</div><div class=f>maria.lopez@studio.example</div><div class=two><div><div class=lb>Company (optional)</div><div class=f>Lopez Studio</div></div><div><div class=lb>Tax ID / VAT</div><div class=f style="color:#8a97ac">Optional</div></div></div>' +
    '<div class=lb>Address</div><div class=f>Calle Mayor 12</div><div class=two><div><div class=lb>City</div><div class=f>Madrid</div></div><div><div class=lb>ZIP</div><div class=f>28013</div></div><div><div class=lb>Country</div><div class=f>Spain</div></div></div></div>' +
    '<div class=c style="left:890px;top:150px;width:510px;height:380px"><h2>Summary</h2>' + SUM + '</div>' +
    '<div class=btn style="left:890px;top:560px;width:510px;height:52px;line-height:52px">Continue to payment</div><div class=sec style="left:40px;top:780px">&larr; Back to account</div>' + TAG,
    [R(890, 560, 510, 52, 'buy-04', 'Continue to payment'), R(40, 780, 190, 24, 'buy-02', 'Back to account')]);

  def('buy-04', URLB('/checkout/payment') + STEPS(4) +
    '<div class=c style="left:40px;top:150px;width:820px;height:520px"><h2>Payment</h2><p>Paid through Paddle, who handle card details. Nothing is stored by Lumion.</p>' +
    '<div class=two><div class=sso style="border-color:#2f6df0">Card</div><div class=sso>PayPal</div></div>' +
    '<div class=lb>Card number</div><div class=f style="color:#8a97ac">1234 1234 1234 1234</div><div class=two><div><div class=lb>Expiry</div><div class=f style="color:#8a97ac">MM / YY</div></div><div><div class=lb>Security code</div><div class=f style="color:#8a97ac">CVC</div></div></div></div>' +
    '<div class=c style="left:890px;top:150px;width:510px;height:380px"><h2>Summary</h2>' + SUM + '</div>' +
    '<div class=btn style="left:890px;top:560px;width:510px;height:52px;line-height:52px">Pay &euro;799</div><div class=sec style="left:40px;top:690px">&larr; Back to billing</div>' + TAG,
    [R(890, 560, 510, 52, 'buy-05', 'Pay'), R(40, 690, 170, 24, 'buy-03', 'Back to billing')]);

  def('buy-05', URLB('/checkout/done') +
    '<div class=c style="left:320px;top:150px;width:800px;height:600px;text-align:center"><div class=ok style="margin:0 auto 14px">&#10003;</div><h2>Thank you, your order is complete</h2>' +
    '<p>Lumion Pro, Named-user, 1 year. A receipt and your licence details are on their way to maria.lopez@studio.example.</p>' +
    '<div class=row style="margin-top:12px"><span>Order</span><b>#LP-000000</b></div><div class=row><span>Licence key</span><b>XXXX-XXXX-XXXX-XXXX</b></div><div class=row><span>Valid until</span><b>1 year from today</b></div>' +
    '<p style="margin-top:22px">Already have Lumion Pro installed? Open it and the licence is active: no new download or key needed.</p></div>' +
    '<div class=btn style="left:520px;top:640px;width:400px;height:52px;line-height:52px">Open Lumion</div>' + TAG,
    [R(520, 640, 400, 52, 'new-t2', 'Open Lumion (the web app)')]);

  var TP = {
    buy_01: { title: 'Checkout: your order (today, schematic)', data: [['Seats, product, plan length', 'Cart'], ['Discount code (one per cart)', 'Cart'], ['Event: checkout_started (source: trial)', 'GA4 and HubSpot']],
      numbers: ['Schematic, not a capture. The website checkout is used as it works today.'],
      rules: ['Every Buy Lumion Pro button in the trial journey opens the pricing page, and its Buy button opens this order.', 'The trial offer (20% off, EUR 799) shows as a line on the order. A holiday code is a separate code field: one code per cart.'],
      questions: ['Keep the website checkout for the first subscription, or move it into the web app? The web app today only adds seats and extra licences.', 'Is the trial offer applied to the account automatically, or does it need a code?'] },
    buy_02: { title: 'Checkout: account (today, schematic)', data: [['Email, password or Google / Microsoft sign-in', 'Lumion account'], ['6-digit email code (new accounts only)', 'Sendgrid']],
      numbers: ['Schematic, not a capture.'], rules: ['A trial user is already signed in, so this step only confirms the account. The licence must land on the account that started the trial.', 'Country can redirect to a partner or be blocked at account creation.'],
      questions: ['If the buyer uses another email than the trial account, is the trial licence replaced or does a second account get created?'] },
    buy_03: { title: 'Checkout: billing details (today, schematic)', data: [['First and last name, billing email', 'Billing profile / Paddle'], ['Company name, Tax ID / VAT', 'Company purchases'], ['Address, city, ZIP, country', 'Billing profile / Paddle']],
      numbers: ['Schematic, not a capture.'], rules: ['Company or personal. Saved billing info is prefilled when it exists.'], questions: ['Can billing details be prefilled from the onboarding answers (company, country)?'] },
    buy_04: { title: 'Checkout: payment (today, schematic)', data: [['Card or PayPal', 'Paddle (merchant of record)'], ['Event: purchase_completed', 'GA4 and HubSpot']],
      numbers: ['Schematic, not a capture.'], rules: ['Paddle replaces 2Checkout. Card details are never stored by Lumion.'], questions: ['Some older subscription screens still name 2Checkout: update them?'] },
    buy_05: { title: 'Checkout: order complete (today, schematic)', data: [['Order, licence key', 'Licensing (Nexa / Bedrock)'], ['Trial licence turns into a full licence', 'Licensing']],
      numbers: ['Schematic, not a capture.'], rules: ['The trial licence becomes the paid licence on the same account. Nothing to reinstall.', 'The buyer returns to the Lumion web app, where the trial pill is replaced by the plan name.'],
      questions: ['How fast does Lumion Pro pick up the paid licence: at next start or straight away?', 'Which email confirms the purchase, and who owns its content?'] }
  };
  var NM = { 'buy-01': 'Checkout: your order', 'buy-02': 'Checkout: account', 'buy-03': 'Checkout: billing details', 'buy-04': 'Checkout: payment', 'buy-05': 'Order complete' };
  var PRICING = ['new-15', 'new-15f', 'new-15d', 'new-15e', 'new-15x1', 'new-15x3', 'new-15x1t', 'new-15x3t'];

  window.addEventListener('load', function () { try {
    if (D.flows.some(function (f) { return f.name === FLOW && f.group === G; })) return;
    if (!window.LIVE) return;
    Object.keys(SC).forEach(function (id) { LIVE[id] = SC[id]; });
    Object.keys(HT).forEach(function (id) { D.hot[id] = HT[id]; });
    Object.keys(TP).forEach(function (k) { D.topics[k] = TP[k]; });
    /* the Buy button on every pricing screen: take the box of the one that already has it (the trial offer screen), so the size matches after the page rescale */
    var src = (D.hot['new-15d'] || []).filter(function (a) { return /^Buy Lumion Pro/.test(a[5]); })[0];
    if (src) PRICING.forEach(function (id) {
      var hs = D.hot[id] || (D.hot[id] = []), tr = /d$|e$|t$/.test(id) && id !== 'new-15f', old = hs.filter(function (a) { return /^Buy Lumion Pro/.test(a[5]); })[0];
      var label = tr ? 'Buy Lumion Pro, trial offer' : 'Buy Lumion Pro';
      if (old) { old[4] = 'buy-01'; old[5] = label; } else hs.push([src[0], src[1], src[2], src[3], 'buy-01', label]);
    });
    var P = function (id) { return { id: id, name: NM[id], topic: id.replace('-', '_') }; };
    D.flows.push({ group: G, name: FLOW, cover: ['A trial user, or a visitor, who chose Buy Lumion Pro', 'Pricing page, Buy Lumion Pro', 'A paid Lumion Pro licence on the same account'], steps: ['buy-01', 'buy-02', 'buy-03', 'buy-04', 'buy-05'].map(P) });
    if (typeof draw === 'function') { var h = location.hash.slice(1), a = h && typeof find === 'function' && find(h); if (a && a[0] >= 0) { f = a[0]; s = a[1]; } draw(); }
  } catch (e) { console.error('r12 buy journey', e); } });
})();
