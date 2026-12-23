/* 22 Dec 2026: the notes beside a screen. Each section opens and closes (remembered in this browser), one button does all of them,
   and the owner can give a screen of Free trial · proposed another purpose or platform tag. A changed tag is saved in the artifact
   database with the screen's owners (roles/<screen id>: tp, platform), so All screens, Tasks and the Tags page follow it. */
(function () {
  const U = window.REGUI, T = window.TAGS, side = document.getElementById('side');
  if (!U || !T || !side) return;
  const KEY = 'lumion.notes.closed', e = U.e;
  let closed = [];
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) closed = v; } catch (x) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(closed)); } catch (x) {} };

  const defaults = T.of;
  T.of = function (id) {
    const t = defaults.call(T, id), o = U.own(id);
    return { p: T.purpose(o.tp) ? o.tp : t.p, s: T.platform(o.platform) ? o.platform : t.s };
  };

  const css = document.createElement('style');
  css.textContent = '#side h4>button{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:space-between;width:100%;gap:8px}' +
    '#side h4>button::after{content:"";flex:none;width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);margin-right:2px}' +
    '#side h4>button[aria-expanded="false"]::after{transform:rotate(-45deg)}#side h4>button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}' +
    '#side [data-shut]{display:none!important}' +
    '#side .sec-all{font:inherit;font-size:12px;color:var(--acc);background:none;border:0;padding:0;margin:2px 0;cursor:pointer}' +
    '#side .tagpick{display:grid;grid-template-columns:auto 1fr;gap:6px 8px;align-items:center;margin:8px 0;font-size:12px}' +
    '#side .tagpick select{font:inherit;font-size:12px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:4px 6px;min-width:0}' +
    '#side .tagmsg{font-size:12px;color:var(--mut)}' +
    /* Free trial · proposed: section titles as in a screen's details on All screens */
    '#side.proposed>h4{margin:22px 0 8px;font-size:14px;text-transform:none;letter-spacing:0;color:var(--ink)}';
  document.head.appendChild(css);

  const heads = () => [...side.querySelectorAll(':scope>h4')];
  const nameOf = h => h.textContent.trim();
  function paint() {
    heads().forEach(h => {
      const shut = closed.includes(nameOf(h));
      h.firstElementChild.setAttribute('aria-expanded', String(!shut));
      for (let n = h.nextElementSibling; n && n.tagName !== 'H4'; n = n.nextElementSibling) n.toggleAttribute('data-shut', shut);
    });
    const all = side.querySelector('.sec-all');
    if (all) all.textContent = heads().every(h => closed.includes(nameOf(h))) ? 'Open all sections' : 'Close all sections';
  }

  function picker() {
    const fl = D.flows[f], step = fl && fl.steps[s], head = heads().find(h => nameOf(h) === 'Tags');
    const old = side.querySelector('.tagpick'); if (old) { old.nextElementSibling.remove(); old.remove(); }
    if (!head || !step || fl.group !== U.GROUP || !U.canEdit()) return;
    const t = T.of(step.id), dis = U.loaded() ? '' : ' disabled';
    const pick = (k, label, list, cur) => '<label for="tag-' + k + '">' + label + '</label><select id="tag-' + k + '" data-tag="' + k + '" data-id="' + e(step.id) + '"' + dis + '>' + list.map(v => U.opt(v.id, v.label, cur)).join('') + '</select>';
    let end = head; while (end.nextElementSibling && end.nextElementSibling.tagName !== 'H4') end = end.nextElementSibling;
    end.insertAdjacentHTML('afterend', '<div class="tagpick">' + pick('tp', 'Purpose', T.purposes, t.p) + pick('platform', 'Platform', [T.platform(''), ...T.platforms], t.s) + '</div><p class="tagmsg" aria-live="polite">' + e(U.status()) + '</p>');
  }

  /* Events in "Data collected" come from the Event tracking table (with the owner's saved changes), so the two cannot differ.
     Only screens of Free trial · proposed; hand-written rows about other data stay. The same list is shown in a screen's
     details on All screens, so the two sidebars cannot differ either. */
  function fields(id, data) {
    /* a screen shown in several journeys has several codes: its events are those of all of them */
    const codes = U.rows().filter(r => r.id === id).map(r => r.code);
    const mine = window.PLAN ? window.PLAN.rows().filter(v => v.codes.some(c => codes.includes(c))) : [];
    const rows = (data || []).filter(d => !/^events?:/i.test(d[0]) && !(window.PLAN && /^(Page views|Button clicks|Plan clicked)/.test(d[0])));
    const to = t => String(t || '').replace(/^Product telemetry( \(to be set up\))?/, 'Mixpanel').replace(/product telemetry/, 'Mixpanel');
    const html = (window.PLAN ? window.PLAN.screenTracking(mine) : '') + rows.map(d => '<div class="field">' + e(d[0]) + '<span>' + e(to(d[1])) + '</span></div>').join('') +
      mine.map(v => '<div class="field">Event: ' + window.PLAN.evLink(v.key, v.e) + (v.send && v.send !== 'to define' ? ' (' + e(v.send) + ')' : '') + (v.proposed ? ' · name to confirm' : '') +
        '<span>' + e(v.to || 'destination to define') + '</span></div>').join('');
    const box = document.createElement('div');
    box.innerHTML = html || '<div class="field">No event is tracked on this screen.</div>';
    /* an event named in a hand-written row is a link too */
    if (window.PLAN) window.PLAN.linkify(box);
    return box.innerHTML;
  }
  window.NOTES = { fields };
  function events() {
    const fl = D.flows[f], step = fl && fl.steps[s], head = heads().find(h => nameOf(h).startsWith('Data collected'));
    if (!head || !step || fl.group !== U.GROUP || !window.PLAN || head.dataset.ev) return;
    if (!U.rows().some(r => r.id === step.id)) return;
    head.dataset.ev = '1';
    while (head.nextElementSibling && head.nextElementSibling.tagName !== 'H4') head.nextElementSibling.remove();
    head.insertAdjacentHTML('afterend', fields(step.id, (D.topics[step.topic] || {}).data));
  }

  function decorate() {
    const title = side.querySelector(':scope>h2'); if (!title || !heads().length) return;
    heads().forEach(h => { if (!h.querySelector(':scope>button')) { const b = document.createElement('button'); b.type = 'button'; b.textContent = h.textContent; h.textContent = ''; h.appendChild(b); } });
    if (!side.querySelector('.sec-all')) title.insertAdjacentHTML('afterend', '<button type="button" class="sec-all"></button>');
    side.classList.toggle('proposed', !!D.flows[f] && D.flows[f].group === U.GROUP);
    events(); picker(); paint();
  }

  side.addEventListener('click', ev => {
    const h = ev.target.closest('h4>button'), all = ev.target.closest('.sec-all');
    if (h) { const n = nameOf(h.parentNode), i = closed.indexOf(n); if (i < 0) closed.push(n); else closed.splice(i, 1); }
    else if (all) { const names = heads().map(nameOf); closed = names.every(n => closed.includes(n)) ? closed.filter(n => !names.includes(n)) : [...new Set([...closed, ...names])]; }
    else return;
    keep(); paint();
  });
  /* the arrow keys move between screens; inside a picker they pick a tag */
  side.addEventListener('keydown', ev => { if (ev.target.closest('select')) ev.stopPropagation(); });
  side.addEventListener('change', ev => {
    const c = ev.target, k = c.dataset.tag, id = c.dataset.id;
    if (!k || !U.loaded() || !U.canEdit()) return;
    const next = Object.assign({}, U.own(id));
    if (c.value === defaults.call(T, id)[k === 'tp' ? 'p' : 's']) delete next[k]; else next[k] = c.value;
    const again = () => { const had = document.activeElement && document.activeElement.dataset.tag; drawStep(); const b = had && side.querySelector('[data-tag="' + had + '"]'); if (b) b.focus(); };
    const done = U.write('roles/' + id, next);
    again(); done.then(again);
  });

  const step0 = drawStep;
  drawStep = function () { step0.apply(this, arguments); try { decorate(); } catch (x) { console.error(x); } };
  /* register.js calls this when saved data arrives while a screen is open: tags may have changed */
  const notes = window.QA && window.QA.side;
  if (window.QA) window.QA.side = function () { notes(); if (!side.hidden && !side.contains(document.activeElement)) drawStep(); };
  if (!side.hidden) drawStep();
})();
