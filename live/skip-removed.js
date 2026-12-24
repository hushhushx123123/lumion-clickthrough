/* 24 Dec 2026: the onboarding questions are required, so no screen offers Skip for now. Runs after every layer. */
window.addEventListener('load',function(){try{
  var re=/skip for now/i;
  var kill=/<(div|span)\b[^>]*>\s*Skip for now\s*<\/\1>/gi;
  Object.keys(window.LIVE||{}).forEach(function(id){var L=LIVE[id];if(!L)return;
    if(L.h&&re.test(L.h)){L.h=L.h.replace(kill,'').replace(/ You can skip it\./g,'');}
    if(L.l)L.l=L.l.filter(function(p){return !re.test(p[0])});
  });
  Object.keys(D.hot).forEach(function(id){D.hot[id]=D.hot[id].filter(function(a){return !re.test(a[5]||'')})});
  var qOld=/What (?:size is your company|is the company size)\?/g,qNew='How many people work at your company?';
   Object.keys(window.LIVE||{}).forEach(function(id){var L=LIVE[id];if(L&&L.h&&qOld.test(L.h)){qOld.lastIndex=0;L.h=L.h.replace(qOld,qNew)}qOld.lastIndex=0});
   if(typeof draw==='function'&&f>=0&&s>=0)draw();
}catch(e){console.error('skip removed',e)}});
