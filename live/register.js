/* All screens (the screen register): one row per screen of "Free trial · proposed", with stage, purpose, links, events, owners and open questions.
   Screen facts are read live from the clickthrough (links, tags, screen notes). Owners and events come from live/register-data.js. */
(function () {
  const GROUP = 'Free trial · proposed', R = window.REGDATA;
  const e = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const uniq = a => [...new Set(a)];

  function rows() {
    try { if (window.liveBuild) liveBuild(); } catch (x) { console.error(x); }
    const list = [];
    D.flows.forEach((fl, fi) => { if (fl.group === GROUP) fl.steps.forEach((st, si) => list.push({ fl, fi, st, si, code: pcAt(fi, si), id: st.id })); });
    const byId = {}; list.forEach(x => { if (!byId[x.id]) byId[x.id] = x; });
    /* what can really be clicked: an HTML screen's own links replace the drawn click areas (same matching as the viewer) */
    const anywhere = {}; D.flows.forEach((fl, fi) => fl.steps.forEach((st, si) => { if (!anywhere[st.id]) anywhere[st.id] = { code: pcAt(fi, si), id: st.id, name: st.name }; }));
    const SEL = '.btn,.chip,.lk,.f,.sub,span,.b1,.shb,u,.hx-nav .sf,.hx-nav .lg,.hx-nav a', cache = {};
    function liveLinks(id) {
      const L = (window.LIVE || {})[id]; if (!L || !L.l || !L.l.length) return [];
      const els = [...new DOMParser().parseFromString(L.h, 'text/html').querySelectorAll(SEL)], on = new Map();
      L.l.forEach(([lab, to]) => { let best = null; els.forEach(n => { const t = n.textContent.trim(); if (t.startsWith(lab) && (!best || t.length < best.textContent.trim().length)) best = n; }); if (best) on.set(best, to); });
      return [...on.values()];
    }
    function targets(x) {
      let t = liveLinks(x.id);
      if (!t.length) t = (D.hot[x.id] || []).filter(a => !(a[5] === 'Next screen' && a[0] === 0 && a[1] === 0)).map(a => a[4]);
      return uniq(t).filter(id => id !== x.id && anywhere[id]);
    }
    const links = id => cache[id] || (cache[id] = targets(byId[id]));
    const from = {}; Object.keys(byId).forEach(id => links(id).forEach(t => (from[t] = from[t] || []).push(byId[id])));
    const ref = x => ({ code: x.code, id: x.id, name: x.name || x.st.name });
    return list.map(x => {
      /* a screen shown again in another journey belongs to the slice of its first appearance */
      const codes = [x.code, ...list.filter(y => y.id === x.id).map(y => y.code)];
      const k = codes.map(c => Object.keys(R.slices).find(s => R.slices[s].codes.includes(c))).find(Boolean), sl = R.slices[k] || { name: '', team: '', A: [], R: [], C: [] };
      const t = D.topics[x.st.topic] || {}, tag = TAGS.of(x.id), P = TAGS.purpose(tag.p), S = TAGS.source(tag.s);
      const data = (t.data || []).filter(r => !/^events?:/i.test(r[0]));
      const notes = (t.data || []).filter(r => /^events?:/i.test(r[0]));
      const spec = R.events.filter(v => v.codes.some(c => codes.includes(c)));
      let events = [], to = [], evFrom = '';
      if (spec.length) { events = uniq(spec.flatMap(v => v.e).map(v => v.replace(/[,;]+$/, ''))); to = uniq(spec.map(v => v.to)); evFrom = 'spec'; }
      else if (notes.length) { events = uniq(notes.map(r => r[0].replace(/^events?:\s*/i, ''))); to = uniq(notes.map(r => r[1])); evFrom = 'notes'; }
      else if (R.proposed[x.code]) { events = R.proposed[x.code]; evFrom = 'proposed'; }
      const nx = x.fl.steps[x.si + 1];
      return {
        code: x.code, id: x.id, name: x.st.name, journey: x.fl.name,
        slice: k || '', sliceName: sl.name, team: sl.team, A: sl.A, R: sl.R, C: sl.C,
        stage: P ? TAGS.stages[P.stage].label : '', p: tag.p, s: tag.s, purpose: P ? P.label : '', purposeText: P ? P.d : '',
        source: S ? S.label : '', where: TAGS.where(x.id),
        goes: links(x.id).map(id => ref(byId[id] || anywhere[id])), next: nx ? { code: pcAt(x.fi, x.si + 1), id: nx.id, name: nx.name } : null,
        from: (from[x.id] || []).map(ref),
        events, to, evFrom, data, rules: t.rules || [], questions: t.questions || []
      };
    });
  }
  window.REGISTER = { rows };

  const st = document.createElement('style');
  st.textContent = `
.reg{max-width:1500px;margin:0 auto}.reg>h2{margin:0 0 6px}.reg>p{color:var(--mut);margin:0 0 10px;max-width:980px}
.reg-f{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 8px}.reg-f input[type=search],.reg-f select{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:5px 8px;max-width:100%}
.reg-f label{font-size:13px;display:flex;gap:4px;align-items:center}.reg-n{color:var(--mut);font-size:13px;margin-left:auto}
.reg table{border-collapse:collapse;width:100%;table-layout:fixed;background:var(--card);border:1px solid var(--line);font-size:13px}
.reg th,.reg td{padding:7px 8px;border-top:1px solid var(--line);text-align:left;vertical-align:top;overflow-wrap:anywhere}
.reg th{color:var(--mut);font-weight:500;border-top:0}
.reg tr.j th{background:var(--bg);color:var(--ink);font-weight:600;border-top:2px solid var(--line)}
.reg a{color:var(--acc);text-decoration:none}.reg a:hover{text-decoration:underline}
.reg code{font:600 11px ui-monospace,Menlo,monospace;white-space:nowrap}
.reg small{display:block;color:var(--mut);font-size:12px}.reg .tgrow{margin:0}
.reg .todo{color:var(--warn);font-weight:600}
.reg .pr{display:inline-block;font-size:10px;text-transform:uppercase;letter-spacing:.04em;border:1px solid var(--line);border-radius:4px;padding:0 4px;color:var(--mut)}
.reg td button{font-size:12px;padding:2px 8px;white-space:nowrap}
.reg tr.d td{background:var(--bg)}.reg .dg{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:6px 24px}
.reg .dg h4{margin:6px 0 2px;font-size:12px;color:var(--mut)}.reg .dg ul{margin:0;padding-left:18px}.reg .dg p{margin:0}
#regprev{position:fixed;z-index:70;width:420px;max-width:calc(100vw - 18px);background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.25);overflow:hidden;pointer-events:none;font-size:13px}
#regprev .pic{aspect-ratio:420/285;overflow:hidden;background:#000}#regprev img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}
#regprev iframe{display:block;border:0;width:1440px;transform-origin:0 0;pointer-events:none}
#regprev .t{padding:7px 10px}#regprev code{font:600 11px ui-monospace,Menlo,monospace;margin-right:6px}
.tgpage button.ls{padding:2px 8px;font-size:12px;margin-left:6px}@media(min-width:900px){.tgpage button.ls,.tgpage td:has(>button.ls){white-space:nowrap}}@media(max-width:899px){.tgpage button.ls{display:block;margin:4px 0 0}.tgpage:has(button.ls){overflow-x:auto}}
@media(max-width:900px){.reg table,.reg tbody,.reg tr,.reg td,.reg tr.j th{display:block;width:auto}.reg colgroup,.reg thead{display:none}
.reg tr{border-top:2px solid var(--line)}.reg td{border-top:0;padding:3px 8px}.reg td[data-l]::before{content:attr(data-l) ": ";color:var(--mut);font-size:12px}.reg td[data-l]>*{vertical-align:top}}`;
  document.head.appendChild(st);

  let ON = false;
  const F = { q: '', j: '', k: '', p: '', s: '', who: '', open: false, gap: false }, shown = new Set();
  const link = (x, name) => '<a href="#' + e(x.code) + '" data-go="' + e(x.code) + '" data-pv="' + e(x.id) + '" aria-label="' + e(x.code + ' ' + x.name) + '"><code>' + e(x.code) + '</code>' + (name ? ' ' + e(x.name) : '') + '</a>';

  /* picture of the linked screen while the pointer or keyboard focus is on a link */
  let pv = null, pvFor = null;
  const hidePv = () => { pvFor = null; if (pv) { pv.hidden = true; pv.textContent = ''; } };
  function showPv(a) {
    if (a === pvFor) return;
    pvFor = a;
    if (!pv) { pv = document.createElement('div'); pv.id = 'regprev'; document.body.appendChild(pv); }
    const id = a.dataset.pv, L = (window.LIVE || {})[id];
    pv.innerHTML = '<div class="pic"></div><div class="t"><code>' + e(a.dataset.go) + '</code>' + e(a.getAttribute('aria-label').slice(a.dataset.go.length + 1)) + '</div>';
    const pic = pv.firstChild;
    if (L && L.h) {
      const fr = document.createElement('iframe'); fr.title = ''; fr.tabIndex = -1; fr.style.height = (L.H || 978) + 'px';
      const h = L.h.replace(/@@(\w+)@@/g, (m, k) => (window.LIVEIMG || {})[k] || '');
      fr.srcdoc = window.absU ? absU(h) : h; pic.appendChild(fr);
    } else { const im = document.createElement('img'); im.alt = ''; im.src = src(id); pic.appendChild(im); }
    pv.hidden = false;
    if (pic.firstChild.tagName === 'IFRAME') pic.firstChild.style.transform = 'scale(' + pic.clientWidth / 1440 + ')';
    placePv();
  }
  function placePv() {
    if (!pvFor) return;
    const r = pvFor.getBoundingClientRect(), w = pv.offsetWidth, h = pv.offsetHeight;
    let x = r.right + 16, y = r.top + r.height / 2 - h / 2;
    if (x + w > innerWidth - 8) x = r.left - w - 16;
    if (x < 8) { x = Math.max(8, (innerWidth - w) / 2); y = r.bottom + 8 + h > innerHeight ? r.top - h - 8 : r.bottom + 8; }
    pv.style.left = x + 'px'; pv.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + 'px';
  }
  addEventListener('scroll', placePv, true); /* stays with its link, also when focusing scrolls the page */
  addEventListener('keydown', ev => { if (ev.key === 'Escape') hidePv(); });
  const people = a => a.length ? e(a.join(', ')) : '<span class="todo">to assign</span>';
  const match = r => (!F.j || r.journey === F.j) && (!F.k || r.slice === F.k) && (!F.p || r.p === F.p) && (!F.s || r.s === F.s) && (!F.who || r.A.includes(F.who) || r.R.includes(F.who)) &&
    (!F.open || r.questions.length) && (!F.gap || !r.A.length || !r.R.length) &&
    (!F.q || [r.code, r.name, r.id, r.team, r.purpose, r.stage, r.events.join(' ')].join(' ').toLowerCase().includes(F.q.toLowerCase()));

  function detail(r) {
    const ul = (a, f) => a.length ? '<ul>' + a.map(x => '<li>' + f(x) + '</li>').join('') + '</ul>' : '<p>None noted.</p>';
    const block = (h, b) => '<div><h4>' + h + '</h4>' + b + '</div>';
    return '<div class="dg">' +
      block('What it should do', ul(r.rules, e)) +
      block('Data captured, and where it goes', ul(r.data, d => e(d[0]) + (d[1] ? ' <small>' + e(d[1]) + '</small>' : ''))) +
      block('Open questions', ul(r.questions, e)) +
      block('Flow and roles', '<p><b>Lives in:</b> ' + e(r.where) + '</p><p><b>Purpose:</b> ' + e(r.purposeText) + '</p><p><b>Reached from:</b> ' + (r.from.map(x => link(x)).join(' ') || 'no click area leads here') +
        '</p><p><b>Events sent to:</b> ' + e(r.to.join('; ') || 'not decided') + '</p><p><b>Slice:</b> ' + e(r.slice + '. ' + r.sliceName) + '</p><p><b>Consulted:</b> ' + people(r.C) + '</p>') + '</div>';
  }
  function body(all) {
    let h = '', j = '', n = 0;
    all.filter(match).forEach(r => {
      n++;
      if (r.journey !== j) { j = r.journey; h += '<tr class="j"><th colspan="6">' + e(j) + '</th></tr>'; }
      const goes = r.goes.length ? r.goes.map(x => link(x)).join(' ') : r.next ? link(r.next) + ' <small>next step, no click area</small>' : '<small>end of journey</small>';
      const ev = r.events.length ? r.events.map(v => '<div>' + e(v) + '</div>').join('') + (r.evFrom === 'proposed' ? '<span class="pr">proposed</span>' : r.evFrom === 'notes' ? '<span class="pr">from screen notes</span>' : '') : '<small>none named</small>';
      const open = shown.has(r.code);
      h += '<tr data-c="' + e(r.code) + '"><td>' + link(r, true) + '<small>' + e(r.source) + '</small></td>' +
        '<td data-l="Stage">' + TAGS.chip('p', r.p).replace(/^/, '<span class="tgrow">') + '</span><small>' + e(r.stage) + '</small></td>' +
        '<td data-l="Goes to">' + goes + '</td><td data-l="Events">' + ev + '</td>' +
        '<td data-l="Owner"><b>' + e(r.team || 'to assign') + '</b><small>Signs off: ' + people(r.A) + '</small><small>Does the work: ' + people(r.R) + '</small></td>' +
        '<td><button type="button" aria-expanded="' + open + '" data-d="' + e(r.code) + '">' + (open ? 'Hide' : 'Details') + '</button>' + (r.questions.length ? '<small>' + r.questions.length + ' open</small>' : '') + '</td></tr>' +
        (open ? '<tr class="d"><td colspan="6">' + detail(r) + '</td></tr>' : '');
    });
    return { h: h || '<tr><td colspan="6">No screen matches.</td></tr>', n };
  }
  function drawReg() {
    const $ = id => document.getElementById(id), all = rows();
    $('panel').hidden = false; $('screen').hidden = true; $('side').hidden = true; if (window.hidePrev) hidePrev();
    document.querySelector('main').classList.add('wide', 'mapmode');
    ['prev', 'next', 'all'].forEach(i => $(i).hidden = true); $('back').hidden = false;
    if ($('copy')) $('copy').hidden = true; if ($('onmap')) $('onmap').hidden = true;
    $('title').textContent = 'All screens'; $('back').hidden = !hist.length; /* nothing to go back to when opened from its address */
    const opt = (v, t, cur) => '<option value="' + e(v) + '"' + (v === cur ? ' selected' : '') + '>' + e(t) + '</option>';
    const who = uniq(all.flatMap(r => [...r.A, ...r.R]));
    $('panel').innerHTML = '<div class="reg"><h2>All screens: ' + e(GROUP) + '</h2><p>One row per screen. Owners come from the RACI tab of the dev scope and are set per slice, so a screen takes the owners of its slice. They are a draft until the team confirms them. Events marked proposed are not agreed yet. Open Details for what the screen should do, the data it captures and its open questions.</p>' +
      '<div class="reg-f"><input type="search" data-f="q" placeholder="Filter: code, name, event" size="30" aria-label="Filter rows" value="' + e(F.q) + '">' +
      '<select data-f="j" aria-label="Journey">' + opt('', 'All journeys', F.j) + uniq(all.map(r => r.journey)).map(v => opt(v, v, F.j)).join('') + '</select>' +
      '<select data-f="k" aria-label="Slice">' + opt('', 'All slices', F.k) + Object.keys(R.slices).map(k => opt(k, k + '. ' + R.slices[k].name, F.k)).join('') + '</select>' +
      '<select data-f="p" aria-label="Purpose">' + opt('', 'All purposes', F.p) + TAGS.purposes.map(v => opt(v.id, v.label, F.p)).join('') + '</select>' +
      '<select data-f="s" aria-label="Source">' + opt('', 'All sources', F.s) + TAGS.sources.map(v => opt(v.id, v.label, F.s)).join('') + '</select>' +
      '<select data-f="who" aria-label="Person">' + opt('', 'Any owner', F.who) + who.map(v => opt(v, v, F.who)).join('') + '</select>' +
      '<label><input type="checkbox" data-f="open"' + (F.open ? ' checked' : '') + '>Has open questions</label>' +
      '<label><input type="checkbox" data-f="gap"' + (F.gap ? ' checked' : '') + '>Owner missing</label><span class="reg-n" aria-live="polite"></span></div>' +
      '<table><colgroup><col style="width:22%"><col style="width:12%"><col style="width:18%"><col style="width:24%"><col style="width:16%"><col style="width:8%"></colgroup><thead><tr><th>Screen</th><th>Stage and purpose</th><th>Goes to</th><th>Events</th><th>Owner</th><th></th></tr></thead><tbody></tbody></table></div>';
    const root = $('panel').querySelector('.reg'), tb = root.querySelector('tbody');
    const fill = () => { hidePv(); const b = body(all); tb.innerHTML = b.h; root.querySelector('.reg-n').textContent = b.n + ' of ' + all.length + ' screens'; };
    const over = ev => { const a = ev.target.closest('a[data-pv]'); if (a) showPv(a); };
    const out = ev => { const a = ev.target.closest('a[data-pv]'); if (a && !a.contains(ev.relatedTarget)) hidePv(); };
    root.addEventListener('mouseover', over); root.addEventListener('focusin', over);
    root.addEventListener('mouseout', out); root.addEventListener('focusout', out);
    root.addEventListener('input', ev => { const k = ev.target.dataset.f; if (!k) return; F[k] = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value; fill(); });
    root.addEventListener('keydown', ev => ev.stopPropagation()); /* arrow keys must not turn screens while filtering */
    root.addEventListener('click', ev => {
      const d = ev.target.closest('[data-d]'), a = ev.target.closest('a[data-go]');
      if (d) { const c = d.dataset.d; shown.has(c) ? shown.delete(c) : shown.add(c); fill(); tb.querySelector('[data-d="' + c + '"]').focus(); }
      if (a) { ev.preventDefault(); const at = find(a.dataset.go); if (at) { hist.push(['reg', window.scrollY]); ON = false; go(at[0], at[1], false); try { history.replaceState(null, '', '#' + a.dataset.go); } catch (x) {} } }
    });
    fill();
  }

  const show = () => { ON = true; draw(); try { history.replaceState(null, '', '#screens'); } catch (x) {} };
  const _draw = draw; draw = function () { hidePv(); if (ON) drawReg(); else { _draw(); linkFromTags(); } };
  /* the Tags page points to the table of all screens, whole or filtered by one purpose or source */
  let tagsAt = 0;
  function fromTags(change) {
    Object.assign(F, { q: '', j: '', k: '', p: '', s: '', who: '', open: false, gap: false }, change); shown.clear();
    hist.push(['tags', tagsAt]); tagsAt = 0; show(); scrollTo(0, 0);
  }
  function linkFromTags() {
    const h = document.querySelector('#panel .tgpage h2');
    if (!h || document.getElementById('toreg')) return;
    h.insertAdjacentHTML('afterend', '<p><button type="button" id="toreg" class="mp">Open All screens</button> Every screen of ' + e(GROUP) + ' with its stage, purpose, links, events and owners.</p>');
    document.getElementById('toreg').onclick = () => fromTags({});
    const all = rows();
    document.querySelectorAll('#panel .tgpage button.mp[data-p], #panel .tgpage button.mp[data-s]').forEach(m => {
      const key = m.dataset.p ? 'p' : 's', val = m.dataset[key], n = all.filter(r => r[key] === val).length;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ls'; b.textContent = 'Show screen list (' + n + ')';
      b.disabled = !n; b.title = n ? n + (n === 1 ? ' screen in ' : ' screens in ') + GROUP : 'No screens with this tag in ' + GROUP;
      b.onclick = () => { tagsAt = window.scrollY; fromTags({ [key]: val }); };
      m.after(b);
    });
  }
  const _go = go; go = function (a, b, c) { ON = false; return _go(a, b, c); };
  const $ = id => document.getElementById(id);
  const btn = document.createElement('button'); btn.id = 'regbtn'; btn.type = 'button'; btn.textContent = 'All screens';
  ($('tagbtn') || $('mapbtn')).after(btn);
  btn.onclick = () => {
    if (ON) return;
    const t = $('title').textContent;
    if (t === 'Tagging system') hist.push(['tags']);
    else if (t.startsWith('Journey map') && window.mapView) hist.push(['map', mapView()]);
    else hist.push([f, s]);
    show();
  };
  ['back', 'onmap'].forEach(i => { const b = $(i); if (b) b.addEventListener('click', () => { ON = false; }, true); });
  /* Back from the Map or Tags opened here returns to the register */
  ['tagbtn', 'mapbtn'].forEach(i => {
    let y = null;
    $(i).addEventListener('click', () => { y = ON ? window.scrollY : null; ON = false; }, true);
    $(i).addEventListener('click', () => { if (y !== null) hist[hist.length - 1] = ['reg', y]; });
  });
  /* arrow keys must not turn screens while the register is open */
  document.addEventListener('keydown', ev => { if (ON && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) ev.stopPropagation(); }, true);
  const _back = $('back').onclick;
  $('back').onclick = function () {
    const p = hist[hist.length - 1];
    if (p && p[0] === 'reg') { hist.pop(); show(); scrollTo(0, p[1]); return; }
    if (p && p[0] === 'tags') { hist.pop(); $('tagbtn').click(); hist.pop(); scrollTo(0, p[1] || 0); return; }
    return _back.apply(this, arguments);
  };
  const mine = () => location.hash === '#screens' || location.hash === '#register'; /* #register: the earlier name */
  /* the address of the Map or Tags typed while here */
  addEventListener('hashchange', () => { if (ON && (location.hash === '#map' || location.hash === '#tags')) { const h = location.hash; $(h === '#map' ? 'mapbtn' : 'tagbtn').click(); } });
  addEventListener('hashchange', () => { if (mine() && !ON) { hist.push([f, s]); show(); } });
  /* opening the address directly: the other layers add journeys on load, so draw after them */
  if (mine()) { const start = () => setTimeout(show, 0); document.readyState === 'complete' ? start() : addEventListener('load', start); }
})();
