/* Viewer tools: search any screen by code or name from the header, and show the open screen on the journey map. */
(function () {
  const h1 = document.querySelector('header h1');
  const st = document.createElement('style');
  st.textContent = `
#find{position:relative;flex:0 1 220px;min-width:180px}
#findq{width:100%;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:6px 10px 6px 30px}
#find>svg{position:absolute;left:10px;top:50%;width:14px;height:14px;margin-top:-7px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;opacity:.75;pointer-events:none}
#findlist{position:absolute;left:0;top:calc(100% + 4px);width:min(440px,calc(100vw - 24px));max-height:min(420px,60vh);overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:8px;box-shadow:0 12px 32px rgba(0,0,0,.25);padding:4px;z-index:60}
#findlist button{display:block;width:100%;text-align:left;border:0;background:none;padding:6px 8px}
#findlist button.on{background:var(--acc);color:#fff}
#findlist b{font:600 11px ui-monospace,Menlo,monospace;margin-right:8px}
#findlist small{display:block;color:var(--mut);font-size:12px}#findlist button.on small{color:#fff}
#findlist p{margin:0;padding:8px;color:var(--mut)}
#onmap:disabled{opacity:.45;cursor:default}
#map .nd.found{border-color:var(--acc);box-shadow:0 0 0 7px rgba(37,99,217,.6)}
@media(max-width:600px){#find{flex:1 1 100%}}`;
  document.head.appendChild(st);

  /* ---------- search ---------- */
  const box = document.createElement('div');
  box.id = 'find';
  box.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM10.5 10.5 14 14"/></svg><input id="findq" type="search" placeholder="Find a screen: code or name" aria-label="Find a screen by code or name" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="findlist"><div id="findlist" role="listbox" hidden></div>';
  h1.after(box);
  const input = box.querySelector('input'), list = box.querySelector('#findlist');
  /* "T1-4", "t1 04" and "T1-04" are the same code */
  const norm = t => t.toLowerCase().replace(/\b(t\d+|[a-z]{1,3}\d+)[\s-]+0*(\d+)\b/g, '$1-$2').trim();
  let hits = [], at = 0;
  const screens = () => D.flows.flatMap((fl, fi) => fl.steps.map((x, si) => {
    const code = window.pcAt ? pcAt(fi, si) : '';
    return { fi, si, id: x.id, name: x.name, journey: fl.name, group: fl.group, code };
  }));
  function search(raw) {
    const q = norm(raw);
    if (!q) return [];
    const words = q.split(/\s+/), typed = raw.toLowerCase().trim(), found = [];
    screens().forEach((x, order) => {
      const code = norm(x.code), name = x.name.toLowerCase(), all = [name, x.journey.toLowerCase(), x.group.toLowerCase(), x.id.toLowerCase(), code].join(' ');
      const rank = code === q || x.id.toLowerCase() === q ? 0 : code.startsWith(q) || x.code.toLowerCase().startsWith(typed.replace(/\s+/, '-')) ? 1 : name.startsWith(q) || name.includes(typed) ? 2 :
        words.every(w => name.includes(w)) ? 3 : words.every(w => all.includes(w)) ? 4 : -1;
      if (rank >= 0) found.push(Object.assign(x, { rank, order }));
    });
    found.sort((a, b) => a.rank - b.rank || a.order - b.order);
    /* a screen used in several journeys is listed once, under the best match */
    const seen = new Set();
    return found.filter(x => !seen.has(x.id) && seen.add(x.id));
  }
  function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); }
  function paint() {
    list.textContent = '';
    hits.slice(0, 30).forEach((x, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', String(i === at));
      if (i === at) b.className = 'on';
      const c = document.createElement('b'), j = document.createElement('small');
      c.textContent = x.code; j.textContent = x.group + ' · ' + x.journey;
      b.append(c, x.name, j);
      b.onmousedown = e => e.preventDefault();
      b.onclick = () => open(x);
      list.appendChild(b);
    });
    if (!hits.length || hits.length > 30) {
      const p = document.createElement('p');
      p.textContent = hits.length ? (hits.length - 30) + ' more. Keep typing to narrow it down.' : 'No screen matches.';
      list.appendChild(p);
    }
    list.hidden = false; input.setAttribute('aria-expanded', 'true');
    /* keep the list inside the window */
    list.style.left = '0px';
    list.style.left = Math.min(0, document.documentElement.clientWidth - 12 - list.getBoundingClientRect().right) + 'px';
    const on = list.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function open(x) {
    close(); input.value = ''; input.blur();
    if (MAPON) { hist.push(['map', mapView()]); go(x.fi, x.si, false); } else go(x.fi, x.si); /* Back returns to the map */
  }
  const update = () => { if (!input.value.trim()) return close(); hits = search(input.value); at = 0; paint(); };
  input.addEventListener('input', update);
  input.addEventListener('focus', () => { if (list.hidden) update(); });
  /* Tab may move into the results; they close when focus leaves the search altogether */
  box.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget)) close(); });
  box.addEventListener('keydown', e => e.stopPropagation()); /* arrow keys must not turn the screens while searching */
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const n = Math.min(hits.length, 30);
      if (n) { at = (at + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; paint(); }
    } else if (e.key === 'Enter') { if (!list.hidden && hits[at]) open(hits[at]); }
    else if (e.key === 'Escape') { input.value = ''; close(); input.blur(); }
  });
  addEventListener('keydown', e => {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); input.focus(); }
  });

  /* ---------- show on map ---------- */
  const btn = document.createElement('button');
  btn.id = 'onmap'; btn.type = 'button'; btn.textContent = 'Show on map';
  document.getElementById('back').before(btn);
  /* Prev and Next open the bar, so they stay put on a screen and on a journey cover; the screen's own buttons follow them, then the title */
  document.querySelector('.bar').prepend(document.getElementById('prev'), document.getElementById('next'), btn, document.getElementById('all'));
  /* Back stays in the top header on every page, greyed out while there is nowhere to go back to */
  const back = document.getElementById('back');
  document.querySelector('header h1').after(back);
  const backState = () => { back.hidden = false; back.disabled = !hist.length; };
  new MutationObserver(backState).observe(back, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(backState).observe(document.querySelector('main'), { childList: true, subtree: true, characterData: true });
  document.addEventListener('click', () => setTimeout(backState)); addEventListener('hashchange', () => setTimeout(backState));
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: 'header #back:disabled{opacity:.45;cursor:default}@media(min-width:1101px) and (max-width:1600px){header{column-gap:6px}header h1{font-size:14px}header button{padding-left:9px;padding-right:9px}#find{flex-basis:180px;min-width:150px}}@media(max-width:600px){header #back{order:1}}' }));
  /* All journeys while already there is not a step to go back to */
  document.addEventListener('click', e => { if (e.target.closest('#home') && document.getElementById('title').textContent === 'All journeys') e.stopPropagation(); }, true);
  backState();
  const current = () => f >= 0 && s >= 0 ? D.flows[f].steps[s] : null;
  const onTheMap = id => D.flows.some(fl => fl.group === MAP_GROUP && fl.steps.some(x => x.id === id));
  function sync() {
    const x = current();
    btn.hidden = !x || document.getElementById('screen').hidden;
    if (btn.hidden) return;
    btn.disabled = !onTheMap(x.id);
    btn.title = btn.disabled ? 'The map only covers "' + MAP_GROUP + '"' : 'Open the journey map with this screen in the middle';
  }
  btn.onclick = () => {
    const id = current().id;
    window.mapShowAll(); /* a filter left on would fade the screen we are about to show */
    document.getElementById('mapbtn').click();
    /* the map fits itself on the next frame, so move to the screen after that */
    requestAnimationFrame(() => requestAnimationFrame(() => window.mapFocus(id)));
  };
  const _draw = draw;
  draw = function () { _draw(); sync(); };
  sync();
})();
