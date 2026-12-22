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
@media(max-width:600px){header{gap:6px;padding:6px 10px}header h1{display:none}header button{font-size:12px;padding:4px 8px}header select{padding:4px 8px}}`;
  document.head.appendChild(st);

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
