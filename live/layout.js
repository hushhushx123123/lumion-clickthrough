/* Viewer layout: sticky header, and the two sidebars (journeys left, notes right) can be minimized.
   Touches only the viewer around the screens, not any screen or journey. */
(function () {
  const main = document.querySelector('main'), header = document.querySelector('header');
  const st = document.createElement('style');
  st.textContent = `
header{position:sticky;top:0;z-index:40}
main{--nw:220px;--aw:340px;grid-template-columns:var(--nw) minmax(0,1fr) var(--aw)}
main.wide{grid-template-columns:var(--nw) minmax(0,1fr)}
main.nmin{--nw:34px}main.amin{--aw:34px}
.col{position:sticky;top:calc(var(--hh,56px) + 12px);max-height:calc(100vh - var(--hh,56px) - 24px);display:flex;flex-direction:column;gap:6px;min-width:0}
.col>nav,.col>aside{position:static;flex:0 1 auto;min-height:0;max-height:none;overflow:auto}
.col>.tog{flex:none;font-size:12px;padding:3px 8px;color:var(--mut)}
.col-l>.tog{align-self:flex-start}.col-r>.tog{align-self:flex-end}
main.nmin .col-l>nav,main.amin .col-r>aside{display:none}
main.nmin .col-l>.tog,main.amin .col-r>.tog{align-self:stretch;writing-mode:vertical-rl;padding:10px 0;width:34px}
main.wide .col-r,main.mapmode .col{display:none}
/* with a sidebar minimized the screen may grow to fit the window height, and never gets narrower than with both open */
@media(min-width:1001px){main.nmin .stage,main.amin .stage,main.nmin #winwrap,main.amin #winwrap{max-width:max(840px,min(1100px,100vw - 624px),min(1440px,(100vh - 180px) * 1.47))}}
html{scroll-padding-top:calc(var(--hh,56px) + 12px)}
@media(max-height:500px){header{position:static}html{scroll-padding-top:0}.col{top:12px;max-height:calc(100vh - 24px)}}
@media(max-width:1000px){.col{position:static;max-height:none}.col-l{display:none}.col-r{margin-top:12px}.col>aside{margin-top:0}
main.amin .col-r>.tog{writing-mode:horizontal-tb;width:auto;padding:6px 10px}}
/* phones: a shorter header, so that staying on top does not cover much of the screen */
@media(max-width:600px){header{gap:6px;padding:6px 10px}header h1{display:none}header button{font-size:12px;padding:4px 8px}header select{padding:4px 8px}}
/* an icon on each header button and screen bar button, keyed by id so that it stays when a button's label changes */
.bar{flex-wrap:wrap;align-items:flex-start}.bar b{align-self:center}.bar b{flex:1 1 160px;min-width:0}@media(max-width:1400px){.bar b{flex-basis:100%}}@media(max-width:1120px){.bar{gap:4px}.bar button{font-size:11.5px;padding:4px 5px}#onmap::before,#all::before,#back::before{width:11px;height:11px;margin-right:3px}}
header button::before,#onmap::before,#all::before,#back::before{content:'';display:inline-block;width:14px;height:14px;margin-right:6px;vertical-align:-2px;background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}
header #home{--i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%225%22%20height%3D%225%22%20rx%3D%221%22/%3E%3Crect%20x%3D%229%22%20y%3D%222%22%20width%3D%225%22%20height%3D%225%22%20rx%3D%221%22/%3E%3Crect%20x%3D%222%22%20y%3D%229%22%20width%3D%225%22%20height%3D%225%22%20rx%3D%221%22/%3E%3Crect%20x%3D%229%22%20y%3D%229%22%20width%3D%225%22%20height%3D%225%22%20rx%3D%221%22/%3E%3C/svg%3E")}
header #mapbtn{--i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M2%204l4-2%204%202%204-2v10l-4%202-4-2-4%202zM6%202v10M10%204v10%22/%3E%3C/svg%3E")}
header #tagbtn{--i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M2%202h5.5L14%208.5%208.5%2014%202%207.5z%22/%3E%3Cpath%20d%3D%22M5%205h.01%22/%3E%3C/svg%3E")}
header #regbtn{--i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Crect%20x%3D%222%22%20y%3D%222.5%22%20width%3D%2212%22%20height%3D%2211%22%20rx%3D%221.5%22/%3E%3Cpath%20d%3D%22M2%206.5h12M2%2010h12M6.5%206.5v7%22/%3E%3C/svg%3E")}
#onmap{--i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2014.5s-4.5-4.2-4.5-7.8a4.5%204.5%200%20019%200c0%203.600-4.5%207.8-4.5%207.8z%22/%3E%3Ccircle%20cx%3D%228%22%20cy%3D%226.700%22%20r%3D%221.600%22/%3E%3C/svg%3E")}
#back{--i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6.5%203.5L3%207l3.5%203.5M3%207h6.5a3.5%203.5%200%20010%207H8%22/%3E%3C/svg%3E")}
#all{--i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M3%203l4.2%2010%201.5-4.3L13%207.2z%22/%3E%3C/svg%3E")}
header #copy{--i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M6.8%209.2l2.4-2.4M7.5%204.5l1.2-1.2a2.8%202.8%200%20014%204L11.5%208.500M8.5%2011.500l-1.2%201.2a2.8%202.8%200%2001-4-4L4.500%207.500%22/%3E%3C/svg%3E")}
header button:not(#home,#mapbtn,#tagbtn,#regbtn,#all,#copy,#back)::before{content:none}
/* the header button of the page that is open stays filled */
header button[aria-current="page"],header button[aria-current="page"]:hover{background:var(--acc);border-color:var(--acc);color:var(--card)}
@media(max-width:600px){header{gap:4px;padding:6px 8px}header button{font-size:11.5px;padding:4px 6px}header button::before{width:11px;height:11px;margin-right:3px}#onmap::before,#all::before,#back::before{width:11px;height:11px;margin-right:3px}.bar{gap:4px}.bar b{flex:1 1 100%}.bar button{font-size:11.5px;padding:4px 6px}}@media(max-width:400px){.bar{gap:3px}.bar button{font-size:11px;padding:4px 3px;min-width:0}#onmap::before,#all::before,#back::before{width:10px;height:10px;margin-right:2px}}`;
  document.head.appendChild(st);

  /* mark the header button of the open page. Every page sets its own title, so the title says which one is open;
     a single screen or a journey cover has its journey's name there, and then no button is marked */
  const title = document.getElementById('title');
  const PAGES = [['home', 'All journeys'], ['mapbtn', 'Journey map'], ['tagbtn', 'Tagging system'], ['regbtn', 'All screens'], ['taskbtn', 'Tasks'], ['qbtn', 'Questions'], ['racibtn', 'RACI'], ['evbtn', 'Event tracking']];
  const markPage = () => PAGES.forEach(([id, name]) => {
    const b = document.getElementById(id);
    if (!b) return;
    if (title.textContent.startsWith(name)) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    if (title.textContent.startsWith(name) && copy) copy.hidden = false;   // every page can be linked to, not only screens
  });
  /* Copy link on a page copies the address of that page as it is open now; on a screen or a journey it stays as it was */
  const copy = document.getElementById('copy'), copyScreen = copy && copy.onclick;
  if (copy) copy.onclick = e => {
    if (!header.querySelector('button[aria-current="page"]')) { copyScreen.call(copy, e); return; }
    const base = document.title.includes('(staging)') ? 'https://claude.ai/artifact/JSoDndsZag33vAfeKrrWnB' : BASE;
    jrCopy(base + location.hash, copy);
  };
  new MutationObserver(markPage).observe(title, { childList: true, characterData: true, subtree: true });
  markPage();

  const setH = () => document.documentElement.style.setProperty('--hh', header.offsetHeight + 'px');
  new ResizeObserver(setH).observe(header); setH();

  const store = { get(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } },
                  set(k, v) { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} } };

  [['nav', 'col-l', 'nmin', 'journeys', '‹', '›'], ['side', 'col-r', 'amin', 'notes', '›', '‹']].forEach(([id, col, cls, what, hide, show]) => {
    const panel = document.getElementById(id), box = document.createElement('div'), b = document.createElement('button');
    box.className = 'col ' + col; b.type = 'button'; b.className = 'tog'; b.id = 'tog-' + what; b.setAttribute('aria-controls', id);
    panel.before(box); box.append(b, panel);
    const paint = min => {
      main.classList.toggle(cls, min);
      const text = (min ? 'Show ' : 'Hide ') + what, arrow = min ? show : hide;
      b.textContent = col === 'col-l' ? arrow + ' ' + text : text + ' ' + arrow;
      b.setAttribute('aria-expanded', String(!min));
    };
    b.onclick = () => { const min = !main.classList.contains(cls); paint(min); store.set('lct-' + cls, min); };
    paint(store.get('lct-' + cls));
  });
})();
