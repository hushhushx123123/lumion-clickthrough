/* 22 Dec 2026: journeys of one group are listed together. Layers add journeys at page load, so a group such as
   "Free trial · proposed" came back in several runs and the sidebar showed its heading several times.
   A stable sort keeps the order inside each group, so numbering by group (pcAt) does not change.
   This file must come after every layer, so its load handler runs last. */
window.addEventListener('load',function(){try{
  var order=[];D.flows.forEach(function(x){if(order.indexOf(x.group)<0)order.push(x.group)});
  var cur=f>=0?D.flows[f]:null;
  var tmp=D.flows.map(function(x,i){return [x,i]});
  tmp.sort(function(a,b){return order.indexOf(a[0].group)-order.indexOf(b[0].group)||a[1]-b[1]});
  D.flows.length=0;tmp.forEach(function(a){D.flows.push(a[0])});
  if(cur)f=D.flows.indexOf(cur);
  var p=$('pick');while(p.options.length)p.remove(0);
  p.add(new Option('All journeys',-1));D.flows.forEach(function(x,i){p.add(new Option(x.group+' – '+x.name,i))});
  draw();
}catch(e){console.error('merge-groups',e)}});
