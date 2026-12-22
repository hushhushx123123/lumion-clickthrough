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
