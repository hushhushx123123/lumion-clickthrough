/* Hover tips on click areas: where the button goes. Real URL when the screen shows one, otherwise a short description. */
(function(){
var EMAIL=/(^|\b)(email with|welcome email|check your (email|inbox))|^email\b|inbox$/i,
    DESK=/^desktop|lumion pro desktop|^pro opens|^place a tree|^add a person|^model view|^photo mode|^render photos|^rendering( complete)?(:|,|$)|welcome: choose how|^pick the example|^sign in to lumion pro|installing lumion/i,
    PROV=/^(google|microsoft)\b.*(choose account|sign-in)/i;
function info(to){var a=null;try{a=find(to)}catch(e){}var fl=a&&D.flows[a[0]],st=fl&&fl.steps[a[1]];return {name:st?st.name:'',jr:fl?fl.name:'',id:to}}
function url(to){var L=window.LIVE&&window.LIVE[to];if(!L||!L.h)return '';var m=L.h.match(/<b>([a-z0-9.\-]+\.[a-z]{2,})<\/b>([^<]*)</i);return m?m[1]+m[2].trim():''}
window.hsTip=function(to,label){
  var t=info(to),n=t.name||to,u=url(to),d;
  if(/not drawn/i.test(label))d='Not drawn yet. Shows "'+n+'".';
  else if(/^(next screen|continue)$/i.test(label)&&/^(next screen|continue)/i.test(label)&&false)d='';
  else if(/^next screen/i.test(label))d='Prototype only: goes to the next screen, "'+n+'".';
  else if(/^mail-/.test(to)||EMAIL.test(n))d='Opens the email app: '+n+'.';
  else if(PROV.test(n))d='Opens the '+(/^google/i.test(n)?'Google':'Microsoft')+' sign-in window ('+(/^google/i.test(n)?'accounts.google.com':'login.microsoftonline.com')+').';
  else if(DESK.test(n))d='Opens the Lumion Pro desktop app: '+n+'.';
  else if(u)d='https://'+u;
  else d='Goes to the screen "'+n+'"'+(t.jr?' ('+t.jr+')':'')+'.';
  return {label:label,desc:d};
};
var tip;function box(doc,sc){var e=doc.createElement('div');e.setAttribute('data-tip','1');e.style.cssText='position:fixed;z-index:2147483647;pointer-events:none;display:none;max-width:'+Math.round(340/sc)+'px;background:#16181d;color:#fff;border:1px solid #4d8dff;border-radius:'+(6/sc)+'px;padding:'+(6/sc)+'px '+(9/sc)+'px;font:'+(12.5/sc)+'px/1.35 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.4)';doc.body.appendChild(e);return e}
function show(e,doc,x,y,sc,t){e.innerHTML='';var b=doc.createElement('b');b.textContent=t.label;b.style.display='block';var s=doc.createElement('span');s.textContent=t.desc;s.style.cssText='color:#c9d6ff;word-break:break-all';e.appendChild(b);e.appendChild(s);e.style.display='block';
  var W=doc.documentElement.clientWidth,w=e.offsetWidth,left=x+14/sc;if(left+w>W-4)left=Math.max(4,x-w-10/sc);e.style.left=left+'px';e.style.top=(y+16/sc)+'px'}
/* main page: click-area buttons */
document.addEventListener('mouseover',function(ev){var b=ev.target.closest&&ev.target.closest('.hs');if(!b||!b.dataset.to)return;if(!tip||!tip.isConnected)tip=box(document,1);show(tip,document,ev.clientX,ev.clientY,1,window.hsTip(b.dataset.to,b.dataset.lab||''))});
document.addEventListener('mousemove',function(ev){if(tip&&tip.isConnected&&ev.target.closest&&ev.target.closest('.hs')&&ev.target.closest('.hs').dataset.to)show(tip,document,ev.clientX,ev.clientY,1,window.hsTip(ev.target.closest('.hs').dataset.to,ev.target.closest('.hs').dataset.lab||''))});
document.addEventListener('mouseout',function(ev){if(tip&&ev.target.closest&&ev.target.closest('.hs'))tip.style.display='none'});
/* mouseout is not enough: an area that is removed (click, arrow key, next screen) or a pointer that leaves quickly fires none.
   So a tip is also dropped on click, key, scroll, when the pointer leaves the page, and when the stage is redrawn */
var frameTip=null;function hide(){if(tip)tip.style.display='none';if(frameTip)frameTip.style.display='none'}
['click','keydown','scroll'].forEach(function(n){document.addEventListener(n,hide,true)});
window.addEventListener('blur',function(){if(!document.activeElement||document.activeElement.tagName!=='IFRAME')hide()});
document.documentElement.addEventListener('mouseleave',hide);
/* the pointer is on the main page, so it is not over an area inside the screen frame */
document.addEventListener('mouseover',function(ev){if(frameTip&&ev.target.tagName!=='IFRAME')frameTip.style.display='none'});
document.addEventListener('mousemove',function(ev){if(tip&&!(ev.target.closest&&ev.target.closest('.hs')))tip.style.display='none'});
/* live HTML screens: elements wired with data-to inside the frame */
function wireFrame(fr){try{var d=fr.contentDocument;if(!d||!d.body||d.body.__tips)return;d.body.__tips=1;var sc=(document.getElementById('stage').clientWidth||1440)/1440,e=box(d,sc);frameTip=e;
  d.documentElement.addEventListener('mouseleave',hide);['click','keydown','scroll'].forEach(function(n){d.addEventListener(n,hide,true)});
  d.addEventListener('mouseover',function(ev){var el=ev.target.closest&&ev.target.closest('[data-to]');if(!el)return;show(e,d,ev.clientX,ev.clientY,sc,window.hsTip(el.getAttribute('data-to'),el.textContent.trim().replace(/\s+/g,' ').slice(0,60)))});
  d.addEventListener('mousemove',function(ev){var el=ev.target.closest&&ev.target.closest('[data-to]');if(el)show(e,d,ev.clientX,ev.clientY,sc,window.hsTip(el.getAttribute('data-to'),el.textContent.trim().replace(/\s+/g,' ').slice(0,60)));else e.style.display='none'});
  d.addEventListener('mouseout',function(ev){if(ev.target.closest&&ev.target.closest('[data-to]'))e.style.display='none'})}catch(x){}}
function hook(){var st=document.getElementById('stage');if(!st)return setTimeout(hook,100);
  new MutationObserver(function(ms){if(ms.some(function(m){return m.removedNodes.length}))hide();ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1){var fr=n.querySelector&&n.querySelector('iframe');if(fr){fr.addEventListener('load',function(){setTimeout(function(){wireFrame(fr)},0)})}}})})}).observe(st,{childList:true});
  var fr0=st.querySelector('.lvw iframe');if(fr0)wireFrame(fr0)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);else hook();
})();
