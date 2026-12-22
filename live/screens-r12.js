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

  /* buy-01 to buy-04, buy-06, buy-03c and buy-02b are real captures of lumion.com (21 and 22 Dec 2026): pictures live/img/<id>.webp, no drawn layer.
     buy-05 (order complete) is still drawn: it only appears after a real purchase. Personal details in the captures are replaced by placeholders. */
  var HH = { 'buy-01': 978, 'buy-02': 978, 'buy-02b': 978, 'buy-03': 1105, 'buy-03c': 1297, 'buy-04': 978, 'buy-06': 992 };
  var A = function (id, x, y, w, h, t, l) { var H2 = HH[id]; return [x / W, y / H2, w / W, h / H2, t, l]; };
  HT['buy-01'] = [A('buy-01', 457, 862, 526, 40, 'buy-02', 'Continue'), A('buy-01', 58, 27, 82, 18, 'new-15', 'Back to store (pricing)')];
  HT['buy-02'] = [A('buy-02', 249, 371, 430, 40, 'buy-03', 'Continue as the signed-in account'), A('buy-02', 249, 427, 430, 40, 'buy-02b', 'Use a different account'), A('buy-02', 1128, 200, 70, 20, 'buy-01', 'Edit order')];
  HT['buy-02b'] = [A('buy-02b', 249, 649, 430, 40, 'buy-03', 'Sign in'), A('buy-02b', 249, 195, 55, 18, 'buy-02', 'Back')];
  HT['buy-03'] = [A('buy-03', 251, 960, 431, 40, 'buy-04', 'Proceed to payment'), A('buy-03', 252, 262, 214, 47, 'buy-03c', 'Company')];
  HT['buy-03c'] = [A('buy-03c', 251, 1152, 431, 40, 'buy-04', 'Proceed to payment'), A('buy-03c', 468, 262, 212, 47, 'buy-03', 'Personal')];
  HT['buy-04'] = [A('buy-04', 251, 658, 431, 44, 'buy-05', 'Subscribe now'), A('buy-04', 1170, 584, 30, 18, 'buy-03', 'Edit billing details')];
  HT['buy-06'] = [A('buy-06', 967, 883, 445, 46, 'buy-01', 'Checkout'), A('buy-06', 1120, 952, 140, 20, 'new-15', 'Continue shopping')];

  def('buy-05', URLB('/checkout/done') +
    '<div class=c style="left:320px;top:150px;width:800px;height:600px;text-align:center"><div class=ok style="margin:0 auto 14px">&#10003;</div><h2>Thank you, your order is complete</h2>' +
    '<p>Lumion Pro, Named-user, 1 year. A receipt and your licence details are on their way to alex@studio.com.</p>' +
    '<div class=row style="margin-top:12px"><span>Order</span><b>#LP-000000</b></div><div class=row><span>Licence key</span><b>XXXX-XXXX-XXXX-XXXX</b></div><div class=row><span>Valid until</span><b>1 year from today</b></div>' +
    '<p style="margin-top:22px">Already have Lumion Pro installed? Open it and the licence is active: no new download or key needed.</p></div>' +
    '<div class=btn style="left:520px;top:640px;width:400px;height:52px;line-height:52px">Open Lumion</div>' + TAG,
    [R(520, 640, 400, 52, 'new-t2', 'Open Lumion (the web app)')]);

  var TP = {
    buy_01: { title: 'Checkout: your order (live capture)', data: [['Seats, licence type, plan length (1 or 3 years)', 'Cart'], ['Discount code field, Apply', 'Cart'], ['Price shown in the visitor\'s currency, taxes line', 'Paddle pricing preview']],
      numbers: ['Real capture of lumion.com/checkout on 21 Dec 2026, 1 seat, Lumion Pro, 1-year plan, no code.'],
      rules: ['The Buy button on the pricing page adds the plan to a cart drawer, and the drawer\'s Checkout button opens this order.', 'There is no trial-offer line today: a code (for example the holiday code) goes in the Discount field, one per cart.'],
      questions: ['Keep the website checkout for the first subscription, or move it into the web app? The web app today only adds seats and extra licences.', 'Is the trial offer applied to the account automatically, or does it need a code?'] },
    buy_02: { title: 'Checkout: account (live capture)', data: [['Signed-in account: name and email', 'Lumion account'], ['Use a different account', 'Lumion account']],
      numbers: ['Real capture of lumion.com/checkout?step=account, signed in. Name and email are the sample buyer used across the clickthrough.'], rules: ['A signed-in buyer only confirms the account: the purchase is linked to it, and the buyer uses it to sign in to Lumion and manage seats.', 'Use a different account signs the buyer out and shows the sign-in form, and the order is kept.'],
      questions: ['If the buyer uses another email than the trial account, is the trial licence replaced or does a second account get created?'] },
    buy_03: { title: 'Checkout: billing details (live capture)', data: [['Company or Personal', 'Billing profile / Paddle'], ['First and last name, billing email (from the account)', 'Billing profile / Paddle'], ['Company name, VAT number (optional), address, city, ZIP, country, state', 'Billing profile / Paddle'], ['Terms, EULA and Privacy Policy tick box', 'Legal']],
      numbers: ['Real capture of lumion.com/checkout, billing step, Personal. VAT (21%, Romania) appears in the order summary.'], rules: ['Billing email is taken from the account and cannot be edited here. Country decides the tax line.', 'Proceed to payment stays blocked until the terms box is ticked.'], questions: ['Can billing details be prefilled from the onboarding answers (company, country)?'] },
    buy_03c: { title: 'Checkout: billing details, Company (live capture)', data: [['Company name, VAT number (optional)', 'Billing profile / Paddle']], numbers: ['Real capture, same step with Company selected.'], rules: ['The Company tab adds company name and VAT number.'], questions: [] },
    buy_02b: { title: 'Checkout: account, signed out (live capture)', data: [['Email and password, Google or Microsoft sign-in', 'Lumion account'], ['Create one: new account', 'Lumion account']], numbers: ['Real capture of the account step when nobody is signed in, or after Use a different account.'], rules: ['The order is kept while the buyer signs in.'], questions: ['If the buyer uses another email than the trial account, is the trial licence replaced or does a second account get created?'] },
    buy_06: { title: 'Cart drawer on the pricing page (live capture)', data: [['Licence type (Named user or Floating seat), plan length, seats', 'Cart'], ['Total per year, Checkout button', 'Cart']], numbers: ['Real capture of lumion.com/product/buy after Add to cart. Shown with a Floating seat, 1-year plan.'], rules: ['Add to cart opens this drawer, and its Checkout button opens the order step.'], questions: ['Should a trial user skip the cart and land on the order step directly?'] },
    buy_04: { title: 'Checkout: payment (live capture)', data: [['Card or PayPal', 'Paddle (merchant of record)'], ['Name on card, card number, expiry, CVV', 'Paddle'], ['Product updates and offers tick box', 'Act-3D B.V.'], ['Event: purchase_completed', 'GA4 and HubSpot']],
      numbers: ['Real capture of lumion.com/checkout?step=payment, stopped before any payment. The renewal date and amount show under the button.'], rules: ['Sold by Paddle, provided by Act-3D B.V. Card details are never stored by Lumion.', 'Account and billing details stay visible as cards, each with an Edit link.'], questions: ['Some older subscription screens still name 2Checkout: update them?'] },
    buy_05: { title: 'Checkout: order complete (today, schematic)', data: [['Order, licence key', 'Licensing (Nexa / Bedrock)'], ['Trial licence turns into a full licence', 'Licensing']],
      numbers: ['Schematic, not a capture.'], rules: ['The trial licence becomes the paid licence on the same account. Nothing to reinstall.', 'The buyer returns to the Lumion web app, where the trial pill is replaced by the plan name.'],
      questions: ['How fast does Lumion Pro pick up the paid licence: at next start or straight away?', 'Which email confirms the purchase, and who owns its content?'] }
  };
  var NM = { 'buy-06': 'Cart drawer', 'buy-03c': 'Checkout: billing details, Company', 'buy-02b': 'Checkout: account, signed out', 'buy-01': 'Checkout: your order', 'buy-02': 'Checkout: account', 'buy-03': 'Checkout: billing details', 'buy-04': 'Checkout: payment', 'buy-05': 'Order complete' };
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
      if (old) { old[4] = 'buy-06'; old[5] = label; } else hs.push([src[0], src[1], src[2], src[3], 'buy-06', label]);
    });
    var P = function (id) { return { id: id, name: NM[id], topic: id.replace('-', '_') }; };
    D.flows.push({ group: G, name: FLOW, cover: ['A trial user, or a visitor, who chose Buy Lumion Pro', 'Pricing page, Buy Lumion Pro', 'A paid Lumion Pro licence on the same account'], steps: ['buy-06', 'buy-01', 'buy-02', 'buy-03', 'buy-04', 'buy-05', 'buy-03c', 'buy-02b'].map(P) });
    if (typeof draw === 'function') { var h = location.hash.slice(1), a = h && typeof find === 'function' && find(h); if (a && a[0] >= 0) { f = a[0]; s = a[1]; } draw(); }
  } catch (e) { console.error('r12 buy journey', e); } });
})();
