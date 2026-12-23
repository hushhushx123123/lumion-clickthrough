/* Questions: every open decision, test and gap behind "Free trial · proposed", answered once and linked to its screens.
   The starting list is live/questions-data.js. What the owner changes is kept in the artifact database, collection
   "questions", one document per question id. Table controls, people and saving come from live/register.js. */
(function () {
  const U = window.REGUI, Q0 = window.QDATA, R = window.REGDATA;
  if (!U || !Q0) return;
  const { e, uniq, ico, person, bubble, everyone, opt, fmtDay, today } = U;
  const GROUP = U.GROUP, TYPES = ['Decision', 'Test', 'Gap'];
  const AREAS = [...Object.keys(R.slices).map(k => [k, k + '. ' + R.slices[k].name]), ['All', 'All screens and the project']];
  const areaName = k => (AREAS.find(a => a[0] === k) || [, k])[1];
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  /* who was there when it was decided: a list of names. Answers saved earlier hold one name, or several typed with commas */
  const people = v => uniq((Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[,;]/) : []).filter(n => typeof n === 'string').map(n => n.trim().slice(0, 60)).filter(Boolean));
  const isDay = v => typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v);
  const codeKey = c => c.replace(/\d+/g, n => n.padStart(3, '0'));
  const codes = a => uniq((Array.isArray(a) ? a : []).filter(c => typeof c === 'string' && /^T\d+-\d+$/.test(c))).sort((x, y) => codeKey(x).localeCompare(codeKey(y)));

  /* the stored document of a question wins over the starting list */
  function make(base, own) {
    const q = Object.assign({ first: 0, why: '', with: '', owner: '', due: '' }, base);
    q.added = !!own.added;
    if (typeof own.owner === 'string') q.owner = own.owner.trim().slice(0, 60);
    q.due = isDay(own.due) ? own.due : '';
    const stored = own.st === 'answered' ? { text: str(own.a, 4000), by: people(own.by), on: isDay(own.on) ? own.on : '' } : null;
    q.answer = own.st === 'open' ? null : stored || (base.ans ? Object.assign({}, base.ans, { by: people(base.ans.by) }) : null);
    /* a reopened question keeps what was answered before, as a note */
    /* whether the change an answer calls for has been made. It counts for the answer it was set on: a new answer is to apply again */
    const set = q.answer && (own.ap === 'applied' || own.ap === 'none'), same = set && own.apfor === q.answer.text;
    q.apply = q.answer ? { st: same ? own.ap : 'toapply', note: str(own.apn, 1000), on: same && isDay(own.apon) ? own.apon : '', stale: !!set && !same } : null;
    q.earlier = own.st === 'open' && own.a ? { text: str(own.a, 4000), by: people(own.by), on: isDay(own.on) ? own.on : '' } : null;
    return q;
  }
  function all() {
    const stored = U.docs('questions/'), out = Q0.questions.map(b => make(Object.assign({ n: Number(b.id.slice(1)) }, b), stored[b.id] || {}));
    Object.keys(stored).forEach(id => {
      const d = stored[id];
      if (!d.added || !d.text || Q0.questions.some(b => b.id === id)) return;
      out.push(make({ id, n: Number.isInteger(d.n) && d.n > 0 ? d.n : 0, area: AREAS.some(a => a[0] === d.area) ? d.area : 'All', type: TYPES.includes(d.type) ? d.type : 'Decision', text: str(d.text, 600), codes: codes(d.codes), src: 'added on this page' }, d));
    });
    /* one added before questions were numbered counts on from the starting list, oldest first, so it keeps its number when more are added */
    let last = Q0.questions.length;
    out.filter(q => !q.n).sort((a, b) => a.id.localeCompare(b.id)).forEach(q => { q.n = ++last; });
    return out;
  }
  const open = q => !q.answer;
  const APPLY = [['toapply', 'To apply'], ['applied', 'Applied'], ['none', 'No change needed']];
  const applyTag = q => '<span class="ap ap-' + q.apply.st + '">' + APPLY.find(a => a[0] === q.apply.st)[1] + '</span>';
  /* above every number ever given, so a deleted question's number is not used again */
  const nextNo = () => Math.max(...all().map(q => q.n), ...Object.values(U.docs('questions/')).map(d => Number.isInteger(d.n) ? d.n : 0)) + 1;
  const openFor = list => { const want = new Set(list); return all().filter(q => open(q) && q.codes.some(c => want.has(c))); };

  /* screens by code, for links and names */
  let byCode = {};
  const screens = () => { byCode = {}; U.rows().forEach(r => { byCode[r.code] = r; }); return byCode; };
  const chip = c => byCode[c] ? U.link(byCode[c]) : '<code>' + e(c) + '</code>';
  const chips = (list, max) => !list.length ? '<span class="mut">No single screen</span>' : list.slice(0, max).map(chip).join(' ') + (list.length > max ? ' <span class="mut">+' + (list.length - max) + '</span>' : '');

  const st = document.createElement('style');
  st.textContent = `
header button#qbtn#qbtn::before{content:'';-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat;--i:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23000' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='8' cy='8' r='6'/%3E%3Cpath d='M6.2 6.2a1.8 1.8 0 113 1.4c-.8.5-1.2.9-1.2 1.7M8 11.6h.01'/%3E%3C/svg%3E")}
.reg table.qs{min-width:0}@media(min-width:901px){.reg-w>table.qs{min-width:1040px}}
.reg table.qs button.qt{font:inherit;font-weight:500;color:var(--ink);background:none;border:0;padding:0;text-align:left;white-space:normal;cursor:pointer}.reg table.qs button.qt:hover{color:var(--acc)}
.reg table.qs a{display:inline-block;margin-right:4px}.reg .qr{display:flex;align-items:flex-start}.reg .qc{min-width:0}.reg .rank{flex:none;min-width:42px;font-weight:700;color:var(--acc)}.reg table.qs small.df{color:var(--acc)}.qn{font-weight:700;color:var(--acc)}
.reg .ans{white-space:pre-wrap;overflow-wrap:anywhere}
.reg .ap{display:inline-block;margin-top:3px;padding:1px 7px;border:1px solid var(--line);border-radius:10px;font-size:12px;line-height:1.5;color:var(--mut);white-space:nowrap}.reg .ap-toapply{border-color:var(--acc);color:var(--acc);font-weight:600}
.reg .qa-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:2px 0 8px}.reg .qa-top p{margin:0;color:var(--mut);font-size:13px}
.reg button.qb,.reg-d button.qb{font:inherit;font-size:13px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:999px;padding:4px 12px;cursor:pointer}
.reg button.qb.main{background:var(--acc);border-color:var(--acc);color:var(--card)}
.reg-d label.qf{display:block;margin:10px 0;font-size:12px;color:var(--mut)}
.reg-d .qf{margin:10px 0;font-size:12px;color:var(--mut)}
.reg-d .qby{margin-top:4px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);font-size:13px}
.reg-d .qby summary{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;min-height:32px;box-sizing:border-box;padding:5px 28px 5px 8px;cursor:pointer;list-style:none;position:relative}.reg-d .qby summary::-webkit-details-marker{display:none}
.reg-d .qby summary::after{content:'';position:absolute;right:11px;top:50%;width:6px;height:6px;border:solid var(--mut);border-width:0 1.5px 1.5px 0;transform:translateY(-70%) rotate(45deg)}.reg-d .qby[open] summary::after{transform:translateY(-30%) rotate(225deg)}
.reg-d .qby-list{border-top:1px solid var(--line);padding:4px 0;max-height:220px;overflow:auto}
.reg-d .qby-list label{display:flex;align-items:center;gap:8px;padding:5px 8px;cursor:pointer}.reg-d .qby-list label[hidden]{display:none}.reg-d .qby-list label:hover{background:rgba(127,127,127,.12)}.reg-d .qby-list input[type=checkbox]{flex:none;margin:0;width:15px;height:15px;accent-color:var(--acc)}
.reg-d .qby-list p{display:flex;gap:6px;margin:4px 8px}.reg-d .qby-list p[hidden]{display:none}.reg-d .qby-list p input{flex:1;min-width:0;font:inherit;font-size:13px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:4px 8px}
.reg-d label.qf :is(textarea,input,select){display:block;box-sizing:border-box;width:100%;margin-top:4px;font:inherit;font-size:13px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:6px 8px}
.reg-d label.qf textarea{min-height:84px;resize:vertical}.reg-d label.qf .qface{display:flex;align-items:center;gap:6px;margin-top:4px}.reg-d label.qf .qface>.av{margin:0}.reg-d label.qf .qface>:is(input,select){flex:1;min-width:0;margin:0}.reg-d .two{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
.reg ul.qlist,.reg-d ul.qlist{margin:0;padding-left:18px}.qlist li{margin:3px 0}.qlist a{color:var(--acc)}
.reg-d .qx>b{display:block;font-size:12px;color:var(--mut)}.reg-d p{margin:0 0 10px}
.reg-d dl.qd{margin:14px 0 0;padding-top:12px;border-top:1px solid var(--line);display:grid;grid-template-columns:92px minmax(0,1fr);gap:8px 12px}.reg-d dl.qd dt{font-size:12px;font-weight:700;color:var(--mut)}.reg-d dl.qd dd{margin:0}
.reg-d h4.qsec{margin:18px 0 0;padding-top:14px;border-top:1px solid var(--line);font-size:14px;color:var(--ink)}
.reg-d .two{align-items:start}.reg-d .two>label.qf{margin-bottom:0;min-width:0}.reg-d label.qf .qface>select,.reg-d label.qf .qface>input{height:34px}
.reg-d label.qf>.dp{display:block;box-sizing:border-box;width:100%;height:34px;margin-top:4px;padding:0 8px;font-size:13px;background:var(--card)}
.reg-d .qgo{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.reg-d p.todo:empty{display:none}.reg-d .qsrc{margin-top:18px;font-size:12px}
@media(max-width:480px){.reg-d .two,.reg-d dl.qd{grid-template-columns:1fr}.reg-d dl.qd{gap:2px}.reg-d dl.qd dd{margin-bottom:8px}}
#side .qadd{margin:6px 0;font-size:12px}#side .qadd a{color:var(--acc)}
`;
  document.head.appendChild(st);

  /* what the Tasks page and a screen's details show */
  const num = q => '<span class="qn">Q' + q.n + '</span> ';
  const qLink = q => '<li>' + num(q) + '<a href="#questions" data-q="' + e(q.id) + '">' + e(q.text) + '</a></li>';
  const listFor = list => { const l = openFor(list); return l.length ? '<ul class="qlist">' + l.map(qLink).join('') + '</ul>' : '<p>No open questions.</p>'; };
  const screenBlock = r => listFor([r.code, ...U.rows().filter(y => y.id === r.id).map(y => y.code)]) +
    (U.canEdit() ? '<p><button type="button" class="qb" data-qadd="' + e(r.code) + '">Add a question</button></p>' : '');
  function taskItems() {
    return all().filter(q => open(q) && q.owner).sort((a, b) => (a.first || 999) - (b.first || 999))
      .map(q => ({ id: q.id, n: q.n, text: q.text, owner: q.owner, due: q.due || '', area: q.area || '' }));
  }

  /* the view */
  const noFilter = () => ({ q: '', first: [], st: [], type: [], area: [], who: [], scr: [], due: [], ap: [] });
  const F = Object.assign(noFilter(), { first: ['yes'], st: ['open'] });
  const START = Object.assign({}, F);
  /* a link may show its own list for the moment; the viewer's saved filters come back with the header button */
  let linked = false;
  const loadF = () => { linked = false; const f = U.viewOf('questions').f; Object.assign(F, noFilter(), f ? {} : START); if (f) Object.keys(F).forEach(k => { if (k === 'q') return; F[k] = Array.isArray(F[k]) ? (Array.isArray(f[k]) ? f[k].filter(x => typeof x === 'string') : []) : f[k] === true; });
    /* saved while Decide first was an on/off switch */
    if (f && f.first === true) F.first = ['yes']; };
  loadF();
  const linkTo = change => { linked = true; Object.assign(F, noFilter(), change); };
  let sel = '', adding = null, typed = 0, note = '', apNote = '', byOpen = false;
  /* what was typed in the panel and not saved yet, per question; 'new' is the question being added */
  const drafts = {};
  const draft = (of, k, stored) => drafts[of] && k in drafts[of] ? drafts[of][k] : stored;
  const keepF = () => U.keep('questions', { f: Object.assign({}, F, { q: '' }) });
  const has = (chosen, v) => !chosen.length || chosen.includes(v);
  const dueOk = q => !F.due.length || F.due.some(v => U.dueIs(q.due, v, open(q)));
  /* a screen shown in several journeys has several codes: asking for one of them means the screen */
  let scrWant = new Set();
  const match = q => has(F.first, q.first ? 'yes' : 'no') && (!F.ap.length || !!q.apply && F.ap.includes(q.apply.st)) && has(F.st, open(q) ? 'open' : 'answered') && has(F.type, q.type) && has(F.area, q.area) && has(F.who, q.owner || 'none') && (!F.scr.length || q.codes.some(c => scrWant.has(c))) && dueOk(q) &&
    (!F.q || ['Q' + q.n, q.text, q.why, q.info, q.owner, q.codes.join(' '), areaName(q.area), q.answer && q.answer.text, q.apply && q.apply.note].join(' ').toLowerCase().includes(F.q.toLowerCase()));

  const COLS = [['type', 'Type'], ['area', 'Slice'], ['screens', 'Screens'], ['owner', 'Owner'], ['due', 'Due'], ['answer', 'Answer'], ['change', 'Change status']];
  const WIDTHS = { screen: 34, type: 9, area: 13, screens: 13, owner: 12, due: 11, answer: 14, change: 13 };
  const HEADF = { type: ['type', 'type'], area: ['area', 'slice'], screens: ['scr', 'screen'], owner: ['who', 'owner'], due: ['due', 'due date'], answer: ['st', 'status'], change: ['ap', 'change status'] };

  const dueField = (q, label) => DATEPICK.button('data-qd="' + e(q.id) + '"', q.due, fmtDay(q.due), label, !U.loaded());
  const save = (q, change) => {
    const own = Object.assign({}, U.docs('questions/')[q.id] || {}, change);
    if (q.added) { own.added = true; own.n = q.n; }
    U.write('questions/' + q.id, own);
  };
  const owners = list => uniq([...everyone(U.rows()), ...list.map(q => q.owner)]).filter(Boolean);
  const answerText = q => q.answer ? '<span class="ans">' + e(q.answer.text) + '</span><small>' + q.answer.by.map(person).join(' ') + (q.answer.by.length && q.answer.on ? ', ' : '') + (q.answer.on ? e(fmtDay(q.answer.on)) : '') + '</small>' : '';

  /* a person field with the person's bubble beside it */
  const faced = (name, control) => '<span class="qface">' + bubble(name.trim()) + control + '</span>';
  const chosen = list => list.length ? list.map(person).join(' ') : '<span class="mut">Choose who was there</span>';
  function byField(q, saved, list, dis) {
    const on = draft(q.id, 'by', saved), names = uniq([...owners(list), ...saved, ...on]);
    return '<div class="qf"><span id="qby-l">Decided by</span><details class="qby"' + (byOpen ? ' open' : '') + '><summary aria-describedby="qby-l">' + chosen(on) + '</summary><div class="qby-list" role="group" aria-labelledby="qby-l">' +
      names.map(n => '<label><input type="checkbox" data-by="' + e(n) + '"' + (on.includes(n) ? ' checked' : '') + dis + '>' + person(n) + '</label>').join('') +
      '<p><input data-a="add" maxlength="60" placeholder="Someone else" aria-label="Name of someone else who was there" value="' + e(draft(q.id, 'add', '')) + '"' + dis + '> <button type="button" class="qb" data-qbyadd' + dis + '>Add</button></p></div></details></div>';
  }
  const chosenCodes = list => list.length ? list.map(c => '<code>' + e(c) + '</code>').join(' ') : '<span class="mut">Choose screens</span>';
  const found = (text, t) => text.toLowerCase().includes(t.trim().toLowerCase());
  function codeField(dis) {
    const on = draft('new', 'codes', adding.codes ? [adding.codes] : []), t = draft('new', 'find', '');
    const list = uniq([...Object.keys(byCode), ...on]).sort((a, b) => codeKey(a).localeCompare(codeKey(b)));
    return '<div class="qf"><span id="qcd-l">Screens</span><details class="qby"' + (byOpen ? ' open' : '') + '><summary aria-describedby="qcd-l">' + chosenCodes(on) + '</summary><div class="qby-list" role="group" aria-labelledby="qcd-l">' +
      '<p><input data-a="find" type="search" placeholder="Search by code or name" aria-label="Search screens" value="' + e(t) + '"></p>' +
      list.map(c => { const text = c + ' ' + (byCode[c] ? byCode[c].name : ''); return '<label' + (found(text, t) ? '' : ' hidden') + '><input type="checkbox" data-code="' + e(c) + '"' + (on.includes(c) ? ' checked' : '') + dis + '><span><code>' + e(c) + '</code> ' + e(byCode[c] ? byCode[c].name : '') + '</span></label>'; }).join('') + '<p class="mut none"' + (list.some(c => found(c + ' ' + (byCode[c] ? byCode[c].name : ''), t)) ? ' hidden' : '') + '>No screen matches.</p></div></details></div>';
  }
  const tickedCodes = side => [...side.querySelectorAll('[data-code]:checked')].map(x => x.dataset.code);
  function setBy(list) {
    (drafts[sel] = drafts[sel] || {}).by = list;
  }
  /* a note on what changed: screen codes and web addresses in it become links */
  const linked_ = t => e(t).replace(/https:\/\/[^\s<]*[^\s<.,;:)]|\bT\d+-\d+\b/g, m => m[0] === 'T' ? (byCode[m] ? chip(m) : m) : '<a href="' + m + '" target="_blank" rel="noopener">' + m + '</a>');
  const applyShown = q => '<p>' + applyTag(q) + (q.apply.on ? ' <span class="mut">' + e(fmtDay(q.apply.on)) + '</span>' : '') + '</p>' +
    (q.apply.stale ? '<p class="mut">The answer changed after this was marked, so it is to apply again.</p>' : '') +
    (q.apply.note ? '<p class="ans">' + linked_(q.apply.note) + '</p>' : '');
  function applyField(q, dis) {
    return '<h4 class="qsec">Change from this answer</h4>' + applyShown(q) +
      '<label class="qf">Status<select data-a="ap">' + APPLY.map(([k, l]) => opt(k, l, draft(q.id, 'ap', q.apply.st))).join('') + '</select></label>' +
      '<label class="qf">What changed<textarea data-a="apn" maxlength="1000" placeholder="Screen codes such as T1-05 become links"' + dis + '>' + e(draft(q.id, 'apn', q.apply.stale ? '' : q.apply.note)) + '</textarea></label>' +
      '<p class="todo" aria-live="polite">' + e(apNote) + '</p><p><button type="button" class="qb" data-qap="' + e(q.id) + '"' + dis + '>Save status</button></p>';
  }
  function drawer(list) {
    const dis = U.loaded() ? '' : ' disabled', edit = U.canEdit();
    const top = (code, title) => '<div class="top"><div><code>' + e(code) + '</code><h3>' + e(title) + '</h3></div><button type="button" data-qclose aria-label="Close">×</button></div>';
    const names = '<datalist id="qa-who">' + owners(list).map(n => '<option value="' + e(n) + '">').join('') + '</datalist>';
    if (adding) return top('New question', 'Add a question') +
      '<label class="qf">Question<textarea data-n="text" maxlength="600">' + e(draft('new', 'text', adding.text)) + '</textarea></label>' +
      '<div class="two"><label class="qf">Type<select data-n="type">' + TYPES.map(t => opt(t, t, draft('new', 'type', adding.type))).join('') + '</select></label><label class="qf">Slice<select data-n="area">' + AREAS.map(([k, l]) => opt(k, l, draft('new', 'area', adding.area))).join('') + '</select></label></div>' +
      codeField(dis) +
      '<label class="qf">Owner' + faced(draft('new', 'owner', adding.owner), '<input data-n="owner" list="qa-who" maxlength="60" value="' + e(draft('new', 'owner', adding.owner)) + '">') + '</label>' + names +
      '<p class="todo" aria-live="polite">' + e(note) + '</p><p><button type="button" class="qb main" data-qsave-new' + dis + '>Add question</button></p>';
    const q = list.find(x => x.id === sel); if (!q) return '';
    /* the heading is the question itself; its background, options and recommendation read as text below it */
    const cut = q.text.indexOf('? '), head = cut < 0 ? q.text : q.text.slice(0, cut + 1), rest = cut < 0 ? '' : q.text.slice(cut + 2);
    const more = rest.split(/(?=Options: |Recommended: )/).map(x => x.trim()).filter(Boolean).map(x => {
      const m = x.match(/^(Options|Recommended): (.*)$/s);
      return m ? '<p class="qx"><b>' + m[1] + '</b>' + e(m[2].charAt(0).toUpperCase() + m[2].slice(1)) + '</p>' : '<p>' + e(x) + '</p>';
    }).join('');
    const fact = (k, v) => v ? '<dt>' + k + '</dt><dd>' + e(v) + '</dd>' : '';
    const facts = more + '<dl class="qd">' + fact('Slice', areaName(q.area)) + fact('Decide first', q.first ? 'Number ' + q.first : '') +
      fact('Why it blocks', q.why) + fact('What we know', q.info) + fact('Decides with', q.with) + '</dl>' +
      '<h4>Screens</h4><p>' + (q.codes.length ? q.codes.map(c => chip(c) + (byCode[c] ? ' <span class="mut">' + e(byCode[c].name) + '</span>' : '')).join('<br>') : 'No single screen') + '</p>' +
      (window.PLAN && window.PLAN.blockedBy(q.id).length ? '<h4>Tracking tasks waiting on this</h4><p>' + window.PLAN.blockedBy(q.id).map(t => window.PLAN.taskLink(t.id)).join('<br>') + '</p>' : '') +
      (window.PLAN ? '<p>' + window.PLAN.copyBtn(q.id) + '</p>' : '');
    const title = 'Q' + q.n + ' · ' + q.type;
    const source = '<p class="mut qsrc">From ' + e(q.src) + '.</p>';
    if (!edit) return top(title, head) + facts + '<p><b>Owner:</b> ' + person(q.owner) + (q.due ? ', due ' + e(fmtDay(q.due)) : '') + '</p><h4>Answer</h4>' + (q.answer ? '<p>' + answerText(q) + '</p><h4>Change from this answer</h4>' + applyShown(q) : '<p>Not answered yet.</p>') + source;
    const a = q.answer || q.earlier || { text: '', by: [] };
    return top(title, head) + facts +
      '<h4 class="qsec">Answer</h4><div class="two"><label class="qf">Owner' + faced(q.owner, '<select data-qo="' + e(q.id) + '"' + dis + '>' + opt('', 'To assign', q.owner) + owners(list).map(n => opt(n, n, q.owner)).join('') + '</select>') + '</label>' +
      '<label class="qf">Due' + dueField(q, 'Due date') + '</label></div>' +
      '<label class="qf">Answer<textarea data-a="text" maxlength="4000" placeholder="What was decided?"' + dis + '>' + e(draft(q.id, 'text', a.text)) + '</textarea></label>' +
      byField(q, a.by, list, dis) + names +
      (q.answer ? '<p class="mut">Answered' + (q.answer.on ? ' on ' + e(fmtDay(q.answer.on)) : '') + '.</p>' : '') +
      '<p class="todo" aria-live="polite">' + e(note) + '</p>' +
      '<p class="qgo"><button type="button" class="qb main" data-qsave="' + e(q.id) + '"' + dis + '>' + (q.answer ? 'Update answer' : 'Save answer and close question') + '</button> ' +
      (q.answer ? '<button type="button" class="qb" data-qreopen="' + e(q.id) + '"' + dis + '>Reopen</button> ' : '') +
      (q.added ? '<button type="button" class="qb" data-qdel="' + e(q.id) + '"' + dis + '>Delete question</button>' : '') + '</p>' + (q.answer ? applyField(q, dis) : '') + source;
  }

  /* the address names the open question, or the one screen a link asked for, so it can be copied */
  const hash = () => /^q\d{3,}$/.test(sel) ? '#' + sel : '#questions' + (sel ? '=' + encodeURIComponent(sel) : linked && F.scr.length === 1 ? '=' + F.scr[0] : linked && F.ap.join() === 'toapply' ? '=to-apply' : '');
  let paint = () => {};
  function draw() {
    const $ = id => document.getElementById(id);
    U.page('Questions');
    $('panel').innerHTML = '<div class="reg"><div class="reg-f"><span class="q">' + ico('search') + '<input type="search" data-f="q" placeholder="Search question, screen, answer" size="30" aria-label="Search questions" value="' + e(F.q) + '"></span><span class="pills"></span></div>' +
      '<p class="reg-s" aria-live="polite"></p><div class="qa-top"></div><div class="reg-t"></div><div class="reg-shade"></div><aside class="reg-d" hidden tabindex="-1" role="dialog" aria-label="Question"></aside></div>';
    const root = $('panel').firstElementChild, box = root.querySelector('.reg-t'), side = root.querySelector('.reg-d');
    const fb = U.filterBar(root, root.querySelector('.pills'), {
      key: 'questions', initial: ['first', 'st', 'ap', 'type', 'area', 'who'],
      defs: () => [
        { k: 'first', label: 'Decide first', none: 'any', options: () => [['yes', 'Yes'], ['no', 'No']] },
        { k: 'st', label: 'Status', none: 'any', options: () => [['open', 'Open'], ['answered', 'Answered']] },
        { k: 'ap', label: 'Change status', none: 'any', options: () => APPLY },
        { k: 'type', label: 'Type', none: 'any', options: () => TYPES.map(t => [t, t]) },
        { k: 'area', label: 'Slice', none: 'any', options: () => AREAS },
        { k: 'who', label: 'Owner', none: 'anyone', icon: n => n !== 'none' ? bubble(n) : '', options: () => [...owners(all()).map(n => [n, n]), ['none', 'No owner']] },
        { k: 'scr', label: 'Screen', none: 'any', options: () => uniq(all().flatMap(q => q.codes)).sort((a, b) => codeKey(a).localeCompare(codeKey(b))).map(c => [c, c + (byCode[c] ? ' ' + byCode[c].name : '')]) },
        { k: 'due', label: 'Due', none: 'any', range: true, options: () => U.DUE }
      ],
      get: k => F[k], set: (k, v) => {
        /* only answered questions have a change status, so choosing one leaves the open-questions view */
        if (k === 'ap' && v.length && F.st.join() === 'open') { F.st = []; F.first = []; }
        F[k] = v; },
      changed: () => { keepF(); fill(); },
      columns: () => U.colApi('questions', COLS, () => fill())
    });
    const fill = () => {
      U.hidePv(); screens();
      const list = all(), edit = U.canEdit(), dis = U.loaded() ? '' : ' disabled';
      const ids = new Set(F.scr.map(c => byCode[c] && byCode[c].id));
      scrWant = new Set([...F.scr, ...Object.keys(byCode).filter(c => ids.has(byCode[c].id))]);
      const shown = list.filter(match);
      const val = { screen: q => String(q.n).padStart(5, '0'), type: q => q.type, area: q => q.area === 'All' ? 'Z' : q.area, screens: q => q.codes.length ? codeKey(q.codes[0]) : '', owner: q => q.owner.toLowerCase(), due: q => q.due, answer: q => q.answer ? 'b' + q.answer.on : 'a', change: q => q.apply ? String(APPLY.findIndex(a => a[0] === q.apply.st)) : '' };
      const sort = U.sortOf('questions');
      if (sort && val[sort.c]) shown.sort(U.byDate(sort, val[sort.c]));
      else shown.sort((a, b) => (a.first || 999) - (b.first || 999) || val.area(a).localeCompare(val.area(b)) || val.screens(a).localeCompare(val.screens(b)));
      const nOpen = list.filter(open).length, firstOpen = list.filter(q => q.first && open(q)).length, nApply = list.filter(q => q.apply && q.apply.st === 'toapply').length;
      root.querySelector('.qa-top').innerHTML = '<p><b>' + shown.length + '</b> shown · ' + nOpen + ' open, ' + firstOpen + ' of them to decide first · ' + (list.length - nOpen) + ' answered, ' + nApply + ' of them to apply</p>' +
        '<span>' + (edit ? '<button type="button" class="qb main" data-qnew' + dis + '>Add question</button>' : '') + '</span>';
      root.querySelector('.reg-s').textContent = [U.status(), sel && U.loaded() && !list.some(q => q.id === sel) ? 'There is no question with the id ' + sel + '.' : ''].filter(Boolean).join(' ');
      const th = ([c, l]) => { const f = HEADF[c], x = U.sortHead('questions', c, l); return f ? U.filterHead(x, f[0], f[1], F[f[0]].length) : x; };
      const at = document.activeElement && box.contains(document.activeElement) ? ['data-qrow', 'data-qo', 'data-qd', 'data-sort', 'data-key'].map(k => [k, document.activeElement.getAttribute(k)]).find(x => x[1]) : null;
      const wrap0 = box.querySelector('.reg-w'), left = wrap0 ? wrap0.scrollLeft : 0, up = wrap0 ? wrap0.scrollTop : 0;
      box.innerHTML = '<div class="reg-w"><table class="qs"><colgroup></colgroup><thead><tr>' + th(['screen', 'Question']) + COLS.map(th).join('') + '</tr></thead><tbody>' +
        (shown.length ? '' : '<tr><td colspan="8">No questions match the filters. <button type="button" class="qb" data-qany>Search all questions, answered ones too</button></td></tr>') +
        shown.map(q => '<tr class="m' + (sel === q.id ? ' cur' : '') + '" data-row-q="' + e(q.id) + '"><td data-c="screen"><span class="qr">' + '<span class="rank">Q' + q.n + '</span>' +
          '<span class="qc"><button type="button" class="qt" data-qrow="' + e(q.id) + '">' + e(q.text) + '</button>' + (q.first ? '<small class="df">Decide first, number ' + q.first + '</small>' : '') + (q.why ? '<small>' + e(q.why) + '</small>' : '') + '</span></span></td>' +
          '<td data-c="type" data-l="Type">' + e(q.type) + '</td><td data-c="area" data-l="Slice">' + e(areaName(q.area)) + '</td><td data-c="screens" data-l="Screens">' + chips(q.codes, 4) + '</td>' +
          '<td data-c="owner" data-l="Owner">' + (edit ? '<span class="pick">' + bubble(q.owner) + U.wrapping(q.owner || 'To assign', '<select data-qo="' + e(q.id) + '" aria-label="Owner of this question"' + dis + '>' + opt('', 'To assign', q.owner) + owners(list).map(n => opt(n, n, q.owner)).join('') + '</select>') + '</span>' : person(q.owner)) + '</td>' +
          '<td data-c="due" data-l="Due">' + (edit ? dueField(q, 'Due date of question ' + q.n) : e(fmtDay(q.due))) + (q.due && open(q) && q.due < today() ? '<span class="late">Overdue</span>' : '') + '</td>' +
          '<td data-c="answer" data-l="Answer">' + (q.answer ? answerText(q) : edit ? '<button type="button" class="qb" data-qrow="' + e(q.id) + '">Answer</button>' : '<span class="mut">Open</span>') + '</td>' +
          '<td data-c="change" data-l="Change status">' + (q.apply ? applyTag(q) : '<span class="mut">Not answered</span>') + '</td></tr>').join('') +
        '</tbody></table></div>';
      U.columns(box.querySelector('table.qs'), 'questions', WIDTHS);
      const wrap = box.querySelector('.reg-w'); U.freeze(wrap); wrap.scrollLeft = left; wrap.scrollTop = up;
      fb.render();
      try { history.replaceState(null, '', hash()); } catch (x) {}
      if (at) { const b = box.querySelector('[' + at[0] + '="' + CSS.escape(at[1]) + '"]'); if (b) b.focus({ preventScroll: true }); }
      /* what is half typed in the panel survives a redraw */
      const of = adding ? 'new' : sel, same = side.dataset.of === of, top = side.scrollTop;
      if (!same) byOpen = false;
      const on = same && side.contains(document.activeElement) ? document.activeElement : null;
      const where = on && (on.dataset.a ? ['a', on.dataset.a] : on.dataset.n ? ['n', on.dataset.n] : on.dataset.by ? ['by', on.dataset.by] : on.dataset.code ? ['code', on.dataset.code] : on.tagName === 'SUMMARY' ? ['sum'] : on.hasAttribute('data-qbyadd') ? ['addbtn'] : null), pos = on && on.selectionStart;
      const html = of ? drawer(list) : '';
      const listTop = same ? (side.querySelector('.qby-list') || {}).scrollTop || 0 : 0;
      const had = side.contains(document.activeElement);
      side.dataset.of = of; side.hidden = !html; side.innerHTML = html; side.scrollTop = same ? top : 0;
      if (listTop) { const l = side.querySelector('.qby-list'); if (l) l.scrollTop = listTop; }
      if (where) { const x = where[0] === 'sum' ? side.querySelector('.qby > summary') : where[0] === 'addbtn' ? side.querySelector('[data-qbyadd]') : side.querySelector('[data-' + where[0] + '="' + CSS.escape(where[1]) + '"]'); if (x) { x.focus({ preventScroll: true }); if (pos != null) x.setSelectionRange(pos, pos); } }
      /* the button that was pressed is gone with the old panel: keep the focus inside it, so Escape and Tab still work */
      if (had && html && !side.contains(document.activeElement)) side.focus({ preventScroll: true });
    };
    paint = fill;
    let due = 0;
    U.setRedraw(() => { if (!due) due = setTimeout(() => { due = 0; if (U.on('questions') && root.isConnected) fill(); }, 50); });
    const shut = () => { const was = sel; sel = ''; adding = null; note = apNote = ''; fill(); const b = was && box.querySelector('[data-qrow="' + CSS.escape(was) + '"]'); (b || root.querySelector('[data-f="q"]')).focus({ preventScroll: true }); };
    const show = id => { sel = id; adding = null; note = apNote = ''; fill(); const c = side.querySelector('[data-qclose]'); if (c) c.focus({ preventScroll: true }); };
    root.addEventListener('click', ev => {
      const t = ev.target, row = t.closest('[data-qrow]'), a = t.closest('a[data-go]'), so = t.closest('[data-sort]'), tr = t.closest('tbody tr.m');
      const find1 = k => { const b = t.closest('[data-' + k + ']'); return b && all().find(q => q.id === b.getAttribute('data-' + k)); };
      if (a) { ev.preventDefault(); U.goTo(a.dataset.go); return; }
      if (so) { U.sortBy('questions', so.dataset.sort); fill(); return; }
      if (t.closest('[data-qclose]') || t.classList.contains('reg-shade')) return shut();
      if (t.closest('[data-qany]')) { Object.assign(F, noFilter(), { q: F.q }); keepF(); return fill(); }
      if (t.closest('[data-qnew]')) return add('');
      const day = t.closest('button[data-qd]');
      if (day) {
        if (!U.loaded() || !U.canEdit()) return;
        const id = day.dataset.qd, x = all().find(y => y.id === id), inPanel = side.contains(day);
        DATEPICK.open(day, { range: false, d: x.due, name: 'Due date of question ' + x.n, find: (inPanel ? '.reg-d ' : 'tbody ') + 'button[data-qd="' + CSS.escape(id) + '"]',
          onSave: (_, d) => { const now = all().find(y => y.id === id); if (now && d !== x.due) { save(now, { due: d }); fill(); } } });
        return;
      }
      if (row) return show(row.dataset.qrow);
      if (tr && !t.closest('a,button,input,select') && !String(getSelection())) return show(tr.getAttribute('data-row-q'));
      if (!U.loaded() || !U.canEdit()) return;
      const val = k => { const x = side.querySelector('[data-' + k + ']'); return x ? x.value.trim() : ''; };
      if (t.closest('[data-qbyadd]')) return addName();
      let q;
      if ((q = find1('qsave'))) {
        const text = val('a="text"'); if (!text) { note = 'Write the answer first.'; return fill(); }
        note = ''; save(q, { st: 'answered', a: text.slice(0, 4000), by: withTyped(), on: q.answer && q.answer.text === text && q.answer.on ? q.answer.on : today() });
        /* what is typed about the change is saved by its own button, so it stays */
        if (drafts[q.id]) ['text', 'by', 'add'].forEach(k => delete drafts[q.id][k]);
      } else if ((q = find1('qap'))) {
        const st = val('a="ap"'), text = val('a="apn"');
        if (st === 'applied' && !text) { apNote = 'Say what changed first.'; return fill(); }
        apNote = ''; /* 'to apply' on a changed answer keeps the record of what it was marked for; an unchanged status keeps its date */
        save(q, st !== 'toapply' ? { ap: st, apfor: q.answer.text, apn: text.slice(0, 1000), apon: q.apply.st === st && q.apply.on || today() } : q.apply.stale ? { apn: text.slice(0, 1000) || q.apply.note } : { ap: '', apfor: '', apn: text.slice(0, 1000), apon: '' });
        if (drafts[q.id]) { delete drafts[q.id].ap; delete drafts[q.id].apn; }
      } else if ((q = find1('qreopen'))) { if (drafts[q.id]) ['text', 'by', 'add'].forEach(k => delete drafts[q.id][k]); save(q, { st: 'open', a: q.answer.text, by: q.answer.by, on: q.answer.on }); }
      else if ((q = find1('qdel'))) {
        const b = t.closest('[data-qdel]'); if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Click again to delete'; return; }
        sel = ''; U.write('questions/' + q.id, { n: q.n });
      } else if (t.closest('[data-qsave-new]')) {
        const text = val('n="text"'), list = tickedCodes(side);
        if (!text) { note = 'Write the question first.'; return fill(); }
        const id = 'u-' + Date.now().toString(36);
        U.write('questions/' + id, { added: true, n: nextNo(), text: text.slice(0, 600), type: val('n="type"'), area: val('n="area"'), codes: codes(list), owner: val('n="owner"').slice(0, 60) });
        delete drafts.new; adding = null; sel = id; note = '';
      } else return;
      fill();
    });
    const ticked = () => [...side.querySelectorAll('[data-by]:checked')].map(x => x.dataset.by);
    /* a name typed but not yet added still counts when the answer is saved */
    const withTyped = () => { const i = side.querySelector('[data-a="add"]'), n = i ? i.value.trim() : ''; return n ? uniq([...ticked(), [...side.querySelectorAll('[data-by]')].map(x => x.dataset.by).find(x => x.toLowerCase() === n.toLowerCase()) || n]) : ticked(); };
    /* a name that is not in the list is added and ticked; one typed in another case is the same person */
    function addName() {
      const i = side.querySelector('[data-a="add"]'), typedName = i.value.trim(); if (!typedName) return i.focus();
      const known = [...side.querySelectorAll('[data-by]')].map(x => x.dataset.by).find(n => n.toLowerCase() === typedName.toLowerCase());
      setBy(uniq([...ticked(), known || typedName])); drafts[sel].add = ''; i.value = ''; fill();
      const x = side.querySelector('[data-a="add"]'); if (x) x.focus({ preventScroll: true });
    }
    side.addEventListener('toggle', ev => { if (ev.target.classList.contains('qby') && ev.target.isConnected) byOpen = ev.target.open; }, true);
    side.addEventListener('change', ev => {
      if (!ev.target.dataset.code) return;
      (drafts.new = drafts.new || {}).codes = tickedCodes(side); side.querySelector('.qby > summary').innerHTML = chosenCodes(tickedCodes(side));
    });
    side.addEventListener('input', ev => { if (ev.target.dataset.a === 'find') side.querySelectorAll('.qby-list label').forEach(l => { l.hidden = !found(l.textContent, ev.target.value); }); if (ev.target.dataset.a === 'find') side.querySelector('.qby-list .none').hidden = !!side.querySelector('.qby-list label:not([hidden])'); });
    side.addEventListener('change', ev => { if (!ev.target.dataset.by) return; setBy(ticked()); side.querySelector('.qby > summary').innerHTML = chosen(ticked()); });
    side.addEventListener('keydown', ev => {
      const dd = side.querySelector('.qby[open]');
      if (ev.key === 'Enter' && ev.target.dataset.a === 'add') { ev.preventDefault(); addName(); }
      /* Escape closes the list first, the panel second */
      else if (ev.key === 'Escape' && dd) { ev.preventDefault(); ev.stopPropagation(); dd.open = false; byOpen = false; dd.querySelector('summary').focus(); }
    });
    side.addEventListener('click', ev => { const dd = side.querySelector('.qby[open]'); if (dd && !ev.target.closest('.qby') && ev.target.isConnected) { dd.open = false; byOpen = false; } });
    const noteDraft = c => { const k = c.dataset.a || c.dataset.n; if (k) { const of = adding ? 'new' : sel; (drafts[of] = drafts[of] || {})[k] = c.value; } };
    side.addEventListener('input', ev => { noteDraft(ev.target); const f = ev.target.parentNode; if (f && f.className === 'qface') f.firstChild.outerHTML = bubble(ev.target.value.trim()); });
    root.addEventListener('change', ev => {
      const c = ev.target; noteDraft(c); if (!U.loaded() || !U.canEdit()) return;
      const id = c.dataset.qo || c.dataset.qd, q = id && all().find(x => x.id === id); if (!q) return;
      if (c.dataset.qo) save(q, { owner: c.value });
      else return;
      fill();
    });
    root.addEventListener('input', ev => { if (ev.target.dataset.f !== 'q') return; F.q = ev.target.value; clearTimeout(typed); typed = setTimeout(() => { if (U.on('questions') && root.isConnected) fill(); }, 150); });
    const over = ev => { const a = ev.target.closest('a[data-pv]'); if (a) U.showPv(a); };
    const out = ev => { const a = ev.target.closest('a[data-pv]'); if (a && !a.contains(ev.relatedTarget)) U.hidePv(); };
    root.addEventListener('mouseover', over); root.addEventListener('focusin', over); root.addEventListener('mouseout', out); root.addEventListener('focusout', out);
    root.addEventListener('keydown', ev => U.trapTab(ev, side));
    root.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !ev.defaultPrevented && (sel || adding)) { ev.preventDefault(); shut(); } ev.stopPropagation(); });
    fill();
    if (sel || adding) { const c = side.querySelector('[data-qclose]'); if (c) c.focus({ preventScroll: true }); }
  }

  /* opens the view on one question, or with a new one for a screen */
  function focusQ(id) {
    sel = id; adding = null; note = '';
    U.open('questions');
  }
  function add(code) {
    screens(); sel = ''; note = '';
    /* asked from a screen: start with that screen, not what was ticked last time */
    if (code && drafts.new) { delete drafts.new.codes; delete drafts.new.find; }
    const r = byCode[code];
    adding = { text: '', type: 'Decision', area: (r && r.slice) || 'All', codes: code, owner: '' };
    if (U.on('questions')) { paint(); const t = document.querySelector('.reg-d textarea'); if (t) t.focus(); } else U.open('questions');
  }
  /* #questions=T1-05 lists one screen's questions; #questions=q004 opens one question */
  function fromHash(v) {
    let t = v || '';
    try { t = decodeURIComponent(t); } catch (x) {}
    adding = null; note = '';
    if (!t) { sel = ''; if (linked) loadF(); return; }
    if (t === 'to-apply') { sel = ''; linkTo({ ap: ['toapply'] }); return; }
    if (/^T\d+-\d+$/i.test(t)) { sel = ''; linkTo({ scr: [t.toUpperCase()] }); } else sel = t.slice(0, 60);
  }
  document.addEventListener('click', ev => {
    const q = ev.target.closest('[data-q]'), a = ev.target.closest('[data-qadd]'), every = ev.target.closest('[data-qall]');
    if (q) { ev.preventDefault(); focusQ(q.dataset.q); }
    else if (a) { ev.preventDefault(); add(a.dataset.qadd); }
    else if (every) { ev.preventDefault(); linkTo({ st: ['open'] }); sel = ''; U.open('questions'); }
  }, true);

  document.addEventListener('click', ev => { if (ev.target.closest('#qbtn')) { sel = ''; adding = null; if (linked) loadF(); } }, true);
  /* the notes beside a screen of this group list the same questions */
  function side() {
    const fl = D.flows[f], step = fl && fl.steps[s];
    if (!step || fl.group !== GROUP) return;
    const h = [...document.querySelectorAll('#side h4')].find(x => x.textContent === 'Open questions'); if (!h) return;
    while (h.nextSibling) h.nextSibling.remove();
    const rows = U.rows().filter(y => y.id === step.id), list = openFor(rows.map(y => y.code));
    const code = pcAt(f, s);
    h.insertAdjacentHTML('afterend', (list.length ? '<ul class="q">' + list.map(q => '<li>' + num(q) + e(q.text) + '</li>').join('') + '</ul><p class="qadd"><a href="#questions=' + e(code) + '" data-qscr="' + e(code) + '">Answer in Questions</a></p>' : '<div style="color:var(--mut)">None open.</div>'));
  }
  const step0 = drawStep;
  drawStep = function () { step0.apply(this, arguments); try { side(); } catch (x) { console.error(x); } };

  /* what Back restores: the open question and the filters */
  const snapshot = () => ({ sel, linked, F: JSON.parse(JSON.stringify(F)) });
  const restore = o => { sel = o.sel; linked = o.linked; adding = null; Object.assign(F, o.F); };
  const exists = id => all().some(q => q.id === id), isAnswered = id => all().some(q => q.id === id && !open(q));
  window.QA = { snapshot, restore, exists, isAnswered, openFor, screenBlock, taskItems, draw, fromHash, side, hash };
  U.ready();
})();
