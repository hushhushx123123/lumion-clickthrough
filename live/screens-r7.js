/* 21 Dec 2026: seven branch journeys added to Free trial · proposed (T6 to T12), built from the Figma frames of Free trial · new design.
   Screens use ids tn-<figma id>; the image is live/img/<figma id>.webp. Entry links are added to the existing T screens below. */
(function(){
var G='Free trial · proposed';
var T={
 br6:{title:'Verification code problems',data:[['Code','6 digits, sent to the sign-up email'],['Resend','Link under the Confirm button, with a countdown'],['Lock-out','Message under the code boxes']],
  rules:['Resend becomes available after a countdown. The Figma state shows 19 s; the proposed mockup says 60 seconds.','A new code replaces the old one and the screen says "New code is sent".','After 3 wrong codes the screen asks for a new code.','After repeated wrong codes the user waits 60 minutes ("Resend code in 59 min").'],
  questions:['Which countdown is right, 19 s or 60 s?','Do wrong-code attempts reset when a new code is sent?','What can a locked-out user do during the 60 minutes: change email, use Google or Microsoft, contact support?','The proposed mockup says a code works for 15 minutes. Confirm.']},
 br7:{title:'Existing account and sign-in',data:[['Email','Lumion account'],['Password','Lumion account'],['Sign in with Google','Google account linked to the Lumion account']],
  rules:['A registered email on the sign-up form shows an inline message with a Sign in link.','Sign in takes email and password, or Google.','Wrong email or password shows one message that does not say which was wrong.','After sign in the user continues to the download step (You are all set).'],
  questions:['An email already registered with a password, then the user taps Google or Microsoft with that email: link the accounts or block?','Does a user who signs in keep the status of that account (trial used, expired)?']},
 br8:{title:'Reset password',data:[['Email','Lumion account'],['Reset link','Sent by email'],['New password','Lumion account']],
  rules:['The confirmation reads the same whether or not an account exists for the email.','The reset link expires after 30 minutes; an expired link offers a new one.','After the reset the user goes back to Sign in.'],
  questions:['Password rules (length, characters) are not shown on the new-password screen. Not drawn.','Are devices that are signed in signed out after a reset?']},
 br9:{title:'Device check before install',data:[['Graphics card, graphics memory, processor, system memory','Benchmark result against minimum and recommended'],['Result','Ready, or may not be ready']],
  rules:['The benchmark runs from the You are all set screen, before the install.','A device that may not be ready can still continue; the screen suggests a virtual machine or support.','Every result leads back to the download page.'],
  questions:['Virtual machine options and Contact support are not drawn.','Where does the benchmark run, in the browser or in a small helper download?','Is the result stored on the account so support and the partner team can see it?']},
 br10:{title:'Student or educator route',data:[['School or university email','Sign-up form'],['Education licence','Applied for after the offer']],
  rules:['A school or university email triggers the education offer after the code is confirmed.','The offer asks "Studying or teaching?" with Apply for a licence or Continue with the trial.'],
  questions:['Which email domains count as education, and who keeps the list?','The licence application and review are not designed.','Does the student keep the Pro trial while the licence is pending?']},
 br11:{title:'Country and email rules',data:[['Country','Sign-up form; decides partner and availability rules'],['Email','Checked against disposable domains']],
  rules:['In a partner country the form shows an inline message, and Create account opens a pop-up to find the local partner.','Countries Lumion cannot serve show a "not available" message.','Disposable email domains are refused with an inline error.'],
  questions:['What is the final list of partner countries and unavailable countries?','Does the partner pop-up apply to the free Lumion AI account too?','Who owns and updates the disposable domain list?']},
 br12:{title:'Trial days left and expiry',data:[['Trial status','Shown on Home and in the header pill'],['Extension','One 7-day extension per account']],
  rules:['Day one: Home shows that the trial has started.','At 7 days left Home offers an upgrade with 20% off.','After expiry a first-time user can extend by 7 days once; after that only upgrade or support.','Upgrade goes to Pricing.'],
  questions:['The extension confirmation and its email are not drawn.','Who may extend? The trial-used screen says trials with at least one render.','Is the 3-days-left pop-up (T1) sent again after the extension?']}
};
var P=function(id,name,t){return {id:id,name:name,topic:t}};
var F=[
 {name:'Verification code problems',cover:['A new user whose email code did not work','Code screen with resend','Locked out after wrong codes'],
  steps:[P('tn-462-10277','Code screen: resend available','br6'),P('tn-462-10771','New code sent','br6'),P('tn-462-10686','Wrong code, resend in 19 s','br6'),P('tn-462-10609','Wrong three times: ask for a new code','br6'),P('tn-462-10478','Too many wrong codes: wait 60 minutes','br6')]},
 {name:'Existing account and sign-in',cover:['Someone who already has a Lumion account','Sign-up form, email already registered','Signed in, on the way to the download'],
  steps:[P('tn-108-22973','Sign-up: email already registered','br7'),P('tn-108-22925','Sign in with email and password','br7'),P('tn-471-11382','Wrong email or password','br7')]},
 {name:'Reset password',cover:['Someone who forgot the password','Sign in, Forgot password','Password updated'],
  steps:[P('tn-471-11521','Reset password: ask for the link','br8'),P('tn-471-11584','Check your email','br8'),P('tn-471-11616','Create new password','br8'),P('tn-471-11809','Password updated','br8'),P('tn-471-11781','Link expired','br8')]},
 {name:'Device check before install',cover:['A user unsure about the PC','You are all set, Run the benchmark','Ready, or may not be ready'],
  steps:[P('tn-108-22372','Checking your system performance','br9'),P('tn-108-22468','Benchmark: device is ready','br9'),P('tn-108-22405','Benchmark: device may not be ready','br9')]},
 {name:'Student or educator route',cover:['A student or teacher signing up with a school email','Sign-up with a school email','Studying or teaching? offer'],
  steps:[P('tn-108-23406','Sign-up with a school email','br10'),P('tn-108-23459','Check your inbox (school email)','br10'),P('new-12','Student or educator','br10')]},
 {name:'Country and email rules',cover:['A user whose country or email is not accepted','Partner country','Country not available, disposable email'],
  steps:[P('tn-108-23310','Sign-up: country chosen','br11'),P('tn-108-23132','Partner country: inline message','br11'),P('tn-108-23185','Local partner pop-up','br11'),P('tn-108-23079','Country not available','br11'),P('tn-108-23026','Disposable email refused','br11')]},
 {name:'Trial days left and expiry',cover:['A trial user over 14 days','Home on day one','Expired: extend, upgrade or support'],
  steps:[P('tn-108-22059','Home: trial has started','br12'),P('tn-108-22093','Home: 7 days left, upgrade offer','br12'),P('tn-108-22127','Home: expired, can extend','br12'),P('tn-462-11171','Home: expired, no extension left','br12')]}
];
var H={
 'tn-462-10277':[[.05,.67,.9,.13,'new-q1','Confirm (correct code)'],[.42,.88,.16,.04,'tn-462-10771','Resend code'],[.05,.465,.9,.13,'tn-462-10686','Confirm (wrong code)']],
 'tn-462-10771':[[.05,.66,.9,.14,'new-q1','Confirm (correct code)'],[.05,.45,.9,.135,'tn-462-10686','Confirm (wrong code)']],
 'tn-462-10686':[[.05,.44,.9,.125,'tn-462-10609','Try another wrong code'],[.05,.07,.1,.05,'new-04f','Back']],
 'tn-462-10609':[[.05,.44,.9,.125,'tn-462-10478','Keep entering wrong codes'],[.42,.89,.16,.04,'tn-462-10771','Resend code'],[.05,.07,.1,.05,'new-04f','Back']],
 'tn-462-10478':[[.05,.07,.1,.05,'new-04f','Back (change email)']],
 'tn-108-22973':[[.74,.8,.1,.03,'tn-108-22925','Sign in'],[.59,.226,.3,.03,'new-02g','Continue with Google']],
 'tn-108-22925':[[.592,.66,.298,.042,'new-04d','Sign in'],[.59,.616,.07,.03,'tn-471-11521','Forgot password'],[.592,.57,.298,.035,'tn-471-11382','Wrong password'],[.592,.345,.298,.035,'new-02g','Continue with Google'],[.74,.74,.08,.03,'new-04a','Create account']],
 'tn-471-11382':[[.62,.895,.08,.02,'tn-108-22925','Sign in'],[.05,.81,.9,.053,'new-03a','Create account (errors fixed)']],
 'tn-471-11521':[[.36,.512,.3,.048,'tn-471-11584','Send password reset link'],[.45,.58,.075,.03,'tn-108-22925','Back to Sign In']],
 'tn-471-11584':[[.344,.27,.333,.2,'tn-471-11616','Open the link in the email'],[.344,.47,.333,.05,'tn-471-11781','Link opened after 30 minutes']],
 'tn-471-11616':[[.36,.61,.3,.045,'tn-471-11809','Reset password']],
 'tn-471-11809':[[.36,.4,.3,.045,'tn-108-22925','Continue to Sign In']],
 'tn-471-11781':[[.36,.4,.3,.045,'tn-471-11521','Request new link']],
 'tn-108-22372':[[.446,.8,.108,.04,'new-04d','Cancel benchmark'],[.285,.417,.43,.17,'tn-108-22468','Result: device ready'],[.285,.59,.43,.17,'tn-108-22405','Result: may not be ready']],
 'tn-108-22405':[[.856,.012,.12,.06,'new-04d','Back to download page'],[.04,.7,.165,.047,'new-04d','Explore virtual machine options (not drawn)'],[.525,.73,.096,.04,'new-04d','Contact support (not drawn)']],
 'tn-108-22468':[[.04,.4,.13,.05,'new-04d','Back to download page'],[.19,.4,.095,.05,'new-ca1','Go to Lumion Cloud']],
 'tn-108-23406':[[.592,.723,.298,.042,'tn-108-23459','Create account']],
 'tn-108-23459':[[.592,.56,.298,.04,'new-12','Confirm (school email recognised)']],
 'tn-108-23310':[[.592,.545,.298,.036,'tn-108-23132','Country with a local partner'],[.592,.723,.298,.042,'tn-108-23185','Create account']],
 'tn-108-23132':[[.592,.74,.298,.042,'tn-108-23185','Create account']],
 'tn-108-23185':[[.346,.595,.08,.035,'tn-108-23310','Back'],[.535,.595,.115,.035,'new-13','Find my local partner']],
 'tn-108-23079':[[.67,.8,.15,.03,'new-11','Already have an account? Sign in']],
 'tn-108-23026':[[.592,.73,.298,.042,'new-04f','Create account (with another email)']],
 'tn-108-22059':[[.2,.3,.78,.09,'tn-108-22093','Later: 7 days left'],[.198,.417,.12,.04,'new-15','Upgrade subscription']],
 'tn-108-22093':[[.19,.31,.79,.09,'tn-108-22127','Later: trial expired'],[.198,.467,.12,.037,'new-19','Upgrade with 20% off']],
 'tn-108-22127':[[.2,.32,.78,.09,'tn-462-11171','Later: extension used up'],[.198,.443,.12,.04,'new-15','Upgrade subscription'],[.327,.443,.155,.04,'new-18','Extend my free trial with 7 days (confirmation not drawn)']],
 'tn-462-11171':[[.198,.443,.12,.04,'new-15','Upgrade subscription'],[.352,.443,.087,.04,'new-16','Contact support (not drawn)']]
};
/* entry links on existing T screens */
var ADD={
 'new-03a':[[.61,.58,.25,.022,'tn-462-10277','Send a new code']],
 'new-03x':[[.595,.509,.293,.049,'tn-462-10686','Verify email (code wrong again)']],
 'new-04f':[[.595,.517,.098,.047,'tn-108-22973','Email already registered'],[.693,.517,.098,.047,'tn-108-23406','School email (student)'],[.791,.517,.097,.047,'tn-108-23026','Disposable email'],[.595,.687,.146,.047,'tn-108-23310','Country with a local partner'],[.741,.687,.147,.047,'tn-108-23079','Country not available']],
 'new-04d':[[.326,.729,.09,.021,'tn-108-22372','Run the benchmark']],
 'new-18':[[.024,.17,.063,.026,'tn-108-22059','Home: trial banner']]
};
window.addEventListener('load',function(){try{
  if(D.flows.some(function(f){return f.name===F[0].name&&f.group===G}))return;
  Object.keys(T).forEach(function(k){var t=T[k];t.numbers=t.numbers||[];t.data=t.data||[];t.rules=t.rules||[];t.questions=t.questions||[];D.topics[k]=t});
  F.forEach(function(x){D.flows.push({group:G,name:x.name,cover:x.cover,steps:x.steps})});
  Object.keys(H).forEach(function(id){D.hot[id]=H[id]});
  Object.keys(ADD).forEach(function(id){D.hot[id]=(D.hot[id]||[]).concat(ADD[id]);var L=window.LIVE&&window.LIVE[id];if(L&&L.l&&L.l.length)ADD[id].forEach(function(a){L.l.push([a[5],a[4]])})});
  (function(){var L=window.LIVE&&window.LIVE['new-11'];if(!L||L.h.indexOf('Sign in to your Lumion account')>=0)return;var CARD="<div class=cd2 style=\"left:828px;top:200px;width:480px;height:540px;text-align:left\"><div class=\"A dm\" style=\"left:24px;top:26px;font-size:22px;line-height:28px;font-weight:600\">Sign in to your Lumion account</div><div class=A style=\"left:24px;top:64px;width:420px;font-size:13.5px;line-height:21px;color:#9a9aa0\">Sign in to start your trial, manage your subscriptions, and access Lumion.</div><div class=\"A\" style=\"left:30px;top:126px;width:420px;height:46px;background:#2a2a2e;border-radius:3px;text-align:center;line-height:46px;font-size:14.5px;font-weight:600\"><span style=\"position:absolute;left:112px;top:12px\"><svg width=22 height=22 viewBox=\"0 0 24 24\"><path fill=\"#4285F4\" d=\"M23 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.4z\"/><path fill=\"#34A853\" d=\"M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.3 1.1-3.9 1.1-3 0-5.5-2-6.4-4.8H1.8v3A11.500 11.500 0 0 0 12 23.500z\"/><path fill=\"#FBBC05\" d=\"M5.600 14.100a6.900 6.900 0 0 1 0-4.300v-3H1.800a11.500 11.500 0 0 0 0 10.300z\"/><path fill=\"#EA4335\" d=\"M12 5.400c1.700 0 3.200.6 4.400 1.700l3.300-3.300A11.500 11.500 0 0 0 1.800 6.800l3.800 3c.9-2.800 3.400-4.400 6.400-4.400z\"/></svg></span><span style=\"padding-left:26px\">Continue with Google</span></div><div class=\"A\" style=\"left:30px;top:182px;width:420px;height:46px;background:#2a2a2e;border-radius:3px;text-align:center;line-height:46px;font-size:14.5px;font-weight:600\"><span style=\"position:absolute;left:104px;top:16px;transform:scale(.65);transform-origin:0 0\"><div style=\"display:grid;grid-template-columns:12px 12px;gap:2px\"><i style=\"background:#f25022;height:12px\"></i><i style=\"background:#7fba00;height:12px\"></i><i style=\"background:#00a4ef;height:12px\"></i><i style=\"background:#ffb900;height:12px\"></i></div></span><span style=\"padding-left:26px\">Continue with Microsoft</span></div><div class=A style=\"left:30px;right:30px;top:248px;height:1px;background:#2c2c30\"></div><div class=A style=\"left:0;right:0;top:240px;text-align:center;font-size:12px;color:#9a9aa0\"><span style=\"background:#1c1c1e;padding:0 12px\">Or</span></div><div class=A style=\"left:30px;top:274px;font-size:13.5px;color:#d4d4d8\">Email</div><div class=A style=\"left:30px;top:296px;width:420px;height:44px;background:#111113;border:1px solid #2c2c30;border-radius:3px;line-height:42px;padding-left:12px;font-size:14px;font-weight:600\">testaccount@gmail.com</div><div class=A style=\"left:30px;top:354px;font-size:13.5px;color:#d4d4d8\">Password</div><div class=A style=\"left:30px;top:376px;width:420px;height:44px;background:#111113;border:1px solid #2c2c30;border-radius:3px;line-height:42px;padding-left:12px;font-size:14px;letter-spacing:1px\">&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;</div><svg class=A style=\"left:424px;top:390px\" width=18 height=16 viewBox=\"0 0 24 20\" fill=none stroke=\"#d4d4d8\" stroke-width=2><path d=\"M1 10C4 4 8 2 12 2s8 2 11 8c-3 6-7 8-11 8S4 16 1 10z\"/><circle cx=12 cy=10 r=3.500 /></svg><div class=A style=\"left:30px;top:426px;font-size:12px;color:#9a9aa0\">Forgot password</div><div class=\"A blue\" style=\"left:30px;top:452px;width:420px;height:46px;font-size:14.5px\">Sign in</div><div class=A style=\"left:0;right:0;top:508px;text-align:center;font-size:12px;color:#9a9aa0\">Don&#39;t have an account? <span style=\"color:#d4d4d8;font-weight:600\">Create account</span></div></div>";var a=L.h.indexOf('<div class=cd2'),b=L.h.indexOf('<div class=bdg>');if(a<0||b<0)return;L.h=L.h.slice(0,a)+CARD+L.h.slice(b);L.l=[];
  var R=function(x,y,w,h,t,l){return [x/1440,y/978,w/1440,h/978,t,l]};
  D.hot['new-11']=[R(858,326,420,46,'new-02g','Continue with Google'),R(858,382,420,46,'new-02m','Continue with Microsoft'),R(858,576,420,44,'tn-471-11382','Wrong password'),R(858,622,110,18,'tn-471-11521','Forgot password'),R(858,652,420,46,'new-04d','Sign in'),R(1112,708,92,20,'new-04a','Create account')]})();
  (D.hot['new-12']||[]).forEach(function(a){if(a[4]==='new-02b')a[4]='new-q1'});
  try{var DONE=['Email already registered','Too many wrong codes','Resend code feedback','Forgot password','7 days left'];for(var i=MAP_GAPS.length-1;i>=0;i--)if(DONE.indexOf(MAP_GAPS[i][2])>=0)MAP_GAPS.splice(i,1)}catch(e){}
  if(typeof draw==='function'){var h=location.hash.slice(1),a=h&&typeof find==='function'&&find(h);if(a&&a[0]>=0){f=a[0];s=a[1]}draw()}
}catch(e){console.error('branch journeys',e)}});
})();
