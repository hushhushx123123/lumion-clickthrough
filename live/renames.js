/* 22 Dec 2026: clearer journey names in Free trial · proposed. Names only: screen codes, steps and links are unchanged.
   Runs on load after every layer (the layers and tools look journeys up by their old names), before merge-groups.js.
   "Trial page to first render" keeps its name: the journey table behind the map and #trial-proposed uses it as a key. */
window.addEventListener('load',function(){try{
  var R={'Side branches':'Other side routes',
    'Mac or phone: create the account and start':'Mac or phone: create account and start',
    'Buy: from the trial to a full licence':'Buy a licence from the trial'};
  D.flows.forEach(function(x){
    if(x.group!=='Free trial · proposed')return;
    if(R[x.name])x.name=R[x.name];
    else if(x.name==='Sign up with Google'||x.name==='Sign up with Microsoft')x.name=x.name+' (proposed)';
  });
}catch(e){console.error('renames',e)}});
/* 22 Dec 2026: click areas that sat beside their button, in Free trial · proposed only. Runs after every layer.
   [screen, label, x, y, w, h, target]; the target is given only to add an area that was missing. */
window.addEventListener('load',function(){try{
  [['new-12','Continue with the trial',.595,.589,.293,.047],
   ['mac-u3','Upgrade to Lumion AI',.292,.646,.156,.047],['mac-u3','Compare plans',.458,.646,.119,.047],
   ['new-03a','Send a new code',.604,.575,.073,.018],['mac-03a','Send a new code',.604,.575,.073,.018],
   ['new-03x','Send a new code',.606,.581,.072,.018],
   ['new-04d','Try Lumion AI for free in your browser',.276,.749,.16,.018],['new-04d','Run the benchmark',.316,.727,.085,.018],
   ['tn-108-22405','Contact support (not drawn)',.525,.681,.096,.043],
   ['tn-462-11171','Contact support (not drawn)',.327,.443,.096,.04],
   ['new-03w','Download Lumion Pro',.391,.613,.178,.047,'new-07'],['new-03w','Open Lumion',.576,.613,.18,.047,'new-ca1']
  ].forEach(function(f){
    var list=D.hot[f[0]]||(D.hot[f[0]]=[]),a=list.filter(function(h){return h[5]===f[1]})[0];
    if(a){a[0]=f[2];a[1]=f[3];a[2]=f[4];a[3]=f[5]}else if(f[6])list.push([f[2],f[3],f[4],f[5],f[6],f[1]]);
    else console.error('click area not found: '+f[0]+' '+f[1]);
  });
}catch(e){console.error('click areas',e)}});
