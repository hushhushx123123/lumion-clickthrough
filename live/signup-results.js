/* 24 Dec 2026: two missing paths of the sign-up results in Free trial · proposed. Runs after every layer.
   - An unavailable country can be changed and tried again (proposed, open as Q168).
   - Signing in with an account that already used its trial leads to Trial already used (new-14).
   - Create account (new-04f) gets visible chips for every result. Its links are matched by text, so without the chips
     the partner country, disposable email and unavailable country screens could not be clicked at all. */
window.addEventListener('load',function(){try{
  var box=function(x,y,w,h,t,l){return [x/1440,y/978,w/1440,h/978,t,l]};
  var link=function(id,area){D.hot[id]=(D.hot[id]||[]).concat([area]);var L=LIVE[id];if(L.l&&L.l.length)L.l.push([area[5],area[4]])};

  /* Trial already used: same browser bar, left side and card style as Create account (taken from new-04f before it gets its chips) */
  var A=LIVE['new-04f'].h,T=LIVE['new-14'];
  T.h=A.slice(0,A.indexOf('<div class=card')).split('</b>/register<').join('</b>/register/trial-used<')+
    '<div class=card style="left:828px;top:280px;width:480px"><h2>This account has used its trial</h2>'+
    '<div class=sub style="font-size:15px">Your trial projects are still here. Carry on with Lumion Pro, or keep creating with AI for free.</div>'+
    '<div class=btn>Buy Lumion Pro &middot; &euro;999</div><div class="btn g">Request an extension</div>'+
    '<div class=small style="text-align:center;margin-top:8px">Extensions are for trials with at least one render.</div>'+
    '<div class=sub style="text-align:center;font-size:14px;margin-top:22px"><span class=lk>Keep creating with Lumion AI, free</span></div>'+
    '<div class=small style="text-align:center;margin-top:14px">14-day money-back guarantee on Lumion Pro</div></div>'+
    '<div class=badge>Proposed mockup</div></body></html>';
  D.hot['new-14']=[box(857,414,422,48,'new-15','Buy Lumion Pro')];

  /* the Create account hot area on sign-in started to the right of its first word */
  D.hot['new-11'].forEach(function(a){if(a[5]==='Create account'){a[0]=1086/1440;a[2]=118/1440}});

  var U=LIVE['tn-108-23079'],add=' <span class=lk>Choose another country</span> and try again.';
  U.h=U.h.replace('Check back soon.',function(){return 'Check back soon.'+add});
  link('tn-108-23079',box(865,712,480,48,'new-04f','Choose another country'));

  var chip='<span style="display:inline-block;height:38px;line-height:36px;padding:0 12px;margin-top:8px;border:1px solid #48484a;border-radius:6px;background:#2c2c2e;font-size:14px;color:#fff">Sign in: trial already used</span>';
  var S=LIVE['new-11'];
  S.h=S.h.replace('</body>',function(){return '<div style="position:absolute;left:836px;top:772px;width:482px;box-sizing:border-box;border:1.5px dashed #6b6b70;border-radius:8px;padding:10px 14px 12px;font-size:13px;color:#98989d;font-family:Arial,sans-serif">Prototype only, not part of the design<br>'+chip+'</div></body>'});
  link('new-11',box(851,800,200,38,'new-14','Sign in: trial already used'));
  var F=LIVE['new-04f'];
  F.l.push(['Trial already used','new-14']);
  var labs=['Email already registered','School email (student)','Disposable email','Country with a local partner','Country not available','Trial already used'];
  F.h=F.h.replace('</body>',function(){return '<div style="position:absolute;left:56px;top:162px;width:632px;box-sizing:border-box;z-index:5;border:1.5px dashed #8e8e93;border-radius:8px;padding:10px 14px 14px;background:rgba(20,20,22,.88);font-size:13px;color:#c7c7cc;font-family:Arial,sans-serif">Prototype only, not part of the design. What the check can answer:<br>'+labs.map(function(t){return '<span class=chip style="display:inline-block;height:38px;line-height:36px;padding:0 12px;margin:10px 8px 0 0;border:1px solid #48484a;border-radius:6px;background:#2c2c2e;font-size:14px;color:#fff;cursor:pointer">'+t+'</span>'}).join('')+'</div></body>'});

  /* the Sign in under the form: links are matched by text, so it is matched by its whole line */
  LIVE['tn-108-22973'].l.push(['Already have an account','tn-108-22925']);
  LIVE['tn-108-23026'].l.push(['Already have an account','new-11']);

  if(draw&&f>=0&&s>=0)draw();
}catch(e){console.error('signup results',e)}});
