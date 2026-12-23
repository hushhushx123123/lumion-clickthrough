/* All screens (the screen register): one row per screen of "Free trial · proposed", with stage, purpose, links, events, owners and open questions.
   Screen facts are read live from the clickthrough (links, tags, screen notes). Owners and events come from live/register-data.js. */
(function () {
  const GROUP = 'Free trial · proposed', R = window.REGDATA;
  const e = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const uniq = a => [...new Set(a)];

  /* Owners per screen: one screen owner who signs off, then one owner and a status for each part of the work.
     The screen owner defaults to the RACI "A" of the screen's slice. Tracking is not a screen task: it is the 12 tracking tasks in plan.js;
     the other parts start unassigned. The owner of the
     clickthrough can change them; choices are kept in the artifact database (collection "roles", one document
     per screen id), so they survive publishes. Others only read them. */
  const ROLES = [['signoff', 'Screen owner'], ['copy', 'Copy'], ['design', 'Design'], ['dev', 'Dev'], ['qa', 'QA']];
  const PARTS = ROLES.slice(1), BUILTIN = ROLES.length;
  /* The owner can add people and responsibilities of their own (settings/lists). An added responsibility is optional:
     it only shows in the table, and only counts as missing or to do, on screens where it has an owner or a status. */
  const extraPart = k => k.startsWith('x-');
  const used = (r, k) => !extraPart(k) || !!(r.roles[k] || r.st[k]);
  const STATUS = [['', 'To do'], ['doing', 'In progress'], ['done', 'Done'], ['na', 'Not needed']];
  const stLabel = v => (STATUS.find(x => x[0] === v) || STATUS[0])[1];
  /* Where each screen gets built. The default is the screen's platform tag (live/tags.js); the owner can change it. */
  const PLATFORMS = [['', 'To decide'], ...TAGS.platforms.map(v => [v.id, v.label])];
  /* favicons beside each platform: Lumion's own from lumion.com, the others from simple-icons (CC0) */
  const svg = (body, box) => '<svg class="fav" viewBox="' + (box || '0 0 24 24') + '" aria-hidden="true">' + body + '</svg>';
  const glyph = (d, fill) => svg('<path fill="' + fill + '" d="' + d + '"/>');
  const LUMION = '<img class="fav" alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAAZlBMVEUrVIa31OwtVoh8n8J9n8IuV4mPsM+Psc+TtNKTtdM/ZpS11Ot4m714m75AZ5V3mr2y0emgwNx2mb1CaJZBaZavzuawzueevtq21Oux0Oh7nsBEa5ihwdxDapd5nL+fv9uxz+i41u1XW6t/AAAAg0lEQVR42s3TRw6FMBAD0Ekgv/EbvYf4/pdEQggJUOItXj95Yc3IlfJPuz4IAKjYhAHwNAQgYkCNBMAyMDHgvMCtwgsGBjoGekWAxAyYBwFiIhUGIqOdWroDUNW/r2eHLclHn4DFLveTyJu9sKyiKY5A31iFfidY4r+MV1aXG3DXeckZe94bQLzrBDgAAAAASUVORK5CYII=">';
  const WINDOWS = svg('<path fill="#0078d4" d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.500h9.500V22H2zM12.500 12.500H22V22h-9.500z"/>');
  const ICONS = {
    website: glyph('M13.953 11.462H9.088v2.34h4.748c.281 0 .538-.118.749-.305.187-.187.304-.468.304-.819a1.404 1.404 0 0 0-.257-.842c-.188-.234-.398-.374-.679-.374zm.164-2.83c.21-.14.304-.445.304-.843 0-.35-.094-.608-.257-.771a.935.935 0 0 0-.608-.234H9.088v2.105h4.374c.234 0 .468-.117.655-.257zM21.251 0H2.89c-.585 0-1.053.468-1.053 1.03v18.385c0 .562.468.912 1.03.912H5.58V24l3.368-3.65h12.304c.562 0 .913-.35.913-.935V1.053c0-.562-.351-1.03-.936-1.03zm-3.087 14.9a2.827 2.827 0 0 1-1.006 1.03c-.445.28-.936.538-1.497.655-.562.14-1.17.257-1.801.257H5.579v-13.1h9.403c.468 0 .866.094 1.24.305.351.187.679.444.936.748.524.64.806 1.443.795 2.27 0 .608-.164 1.192-.468 1.754a2.924 2.924 0 0 1-1.403 1.263c.748.21 1.333.585 1.778 1.123.42.561.631 1.286.631 2.199 0 .584-.117 1.076-.35 1.497z', '#09b3af'), webapp: LUMION, desktop: LUMION, installer: WINDOWS,
    paddle: svg('<rect width="24" height="24" rx="5" fill="#ffdd35"/><path transform="translate(4 4) scale(.667)" fill="#111" d="M2.363 7.904v.849a3.95 3.95 0 0 1 3.65 2.425c.198.476.3.987.299 1.502h.791c0-1.04.416-2.037 1.157-2.772a3.962 3.962 0 0 1 2.792-1.149V7.91a3.959 3.959 0 0 1-3.65-2.425 3.893 3.893 0 0 1-.299-1.502h-.791c0 1.04-.416 2.037-1.157 2.772a3.96 3.96 0 0 1-2.792 1.149M13.105 2.51H6.312V0h6.793c4.772 0 8.532 3.735 8.532 8.314 0 4.58-3.76 8.314-8.532 8.314H9.156V24H6.312v-9.882h6.793c3.319 0 5.688-2.352 5.688-5.804 0-3.451-2.37-5.804-5.688-5.804"/>'),
    hubspot: glyph('M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z', '#ff7a59'),
    support: svg('<circle cx="12" cy="12" r="10" fill="none" stroke="#0e7490" stroke-width="2.4"/><path fill="none" stroke="#0e7490" stroke-width="2.4" stroke-linecap="round" d="M9.2 9.3a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.9M12 17.4v.1"/>'),
    provider: glyph('M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z', '#4285f4') + svg('<path fill="#f25022" d="M2 2h9.500v9.500H2z"/><path fill="#7fba00" d="M12.500 2H22v9.500h-9.500z"/><path fill="#00a4ef" d="M2 12.500h9.500V22H2z"/><path fill="#ffb900" d="M12.500 12.500H22V22h-9.500z"/>')
  };
  const favicon = v => ICONS[v] || '';
  const platLabel = v => (PLATFORMS.find(x => x[0] === v) || PLATFORMS[0])[1];
  const platformFor = id => {
    const base = TAGS.table(id).s, v = ownOf(id).platform, set = PLATFORMS.some(x => x[0] === v);
    return { platform: set ? v : base, platBase: base, platChanged: set };
  };
  const TEAM = ['Horatiu', 'Matteo', 'Mads', 'Dimitris', 'Marili', 'David', 'Mehak'];
  /* both maps are keyed by document path, e.g. "roles/new-00" or "settings/lists" */
  /* stored = what the database last reported; pend = our own writes still on their way, shown on top of it */
  let stored = {}, db = null, canEdit = false, loaded = false, note = '';
  const pend = {}, failed = {};
  const docOf = path => (path in pend ? pend[path].value : stored[path]) || {};
  const ownOf = id => docOf('roles/' + id);
  const lists = () => {
    const d = docOf('settings/lists'), seen = new Set();
    const people = Array.isArray(d.people) ? uniq(d.people.filter(n => typeof n === 'string' && n.trim()).map(n => n.trim().slice(0, 60))) : [];
    const parts = Array.isArray(d.parts) ? d.parts.filter(p => p && /^x-[a-z0-9-]{1,40}$/.test(p.k) && typeof p.l === 'string' && p.l.trim() && !seen.has(p.k) && seen.add(p.k)).map(p => ({ k: p.k, l: p.l.trim().slice(0, 40) })) : [];
    return { people, parts };
  };
  const applyLists = () => {
    ROLES.length = BUILTIN; lists().parts.forEach(p => ROLES.push([p.k, p.l]));
    PARTS.length = 0; PARTS.push(...ROLES.slice(1));
  };
  /* a saved name is one string; an empty string means "nobody", also where the default is someone */
  const clean = v => typeof v === 'string' ? v.trim().slice(0, 60) : null;
  const isDay = v => typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v);
  const rolesFor = (id, A) => {
    const base = { signoff: A[0] || '', copy: '', design: '', dev: '', qa: '' }, own = ownOf(id), out = {}, st = {}, changed = [];
    ROLES.forEach(([k]) => { base[k] = base[k] || ''; const v = clean(own[k]); out[k] = v === null ? base[k] : v; if (v !== null) changed.push(k); });
    PARTS.forEach(([k]) => { const v = own.st && own.st[k]; st[k] = STATUS.some(x => x[0] === v) ? v : ''; });
    /* a task is one responsibility on one screen; its optional dates are saved as dt: { part: { s, d } } */
    const dt = {};
    ROLES.forEach(([k]) => { const v = (own.dt && own.dt[k]) || {}; dt[k] = { s: isDay(v.s) ? v.s : '', d: isDay(v.d) ? v.d : '' }; });
    return { roles: out, st, changed, base, dt };
  };

  function rows() {
    try { if (window.PLAN) window.PLAN.apply(); } catch (x) { console.error(x); }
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
      const t = D.topics[x.st.topic] || {}, tag = TAGS.of(x.id), P = TAGS.purpose(tag.p);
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
        slice: k || '', sliceName: sl.name, team: sl.team, ...rolesFor(x.id, sl.A), ...platformFor(x.id), R: sl.R, C: sl.C,
        stage: P ? TAGS.stages[P.stage].label : '', p: tag.p, purpose: P ? P.label : '', purposeText: P ? P.d : '',
        where: TAGS.where(x.id),
        goes: links(x.id).map(id => ref(byId[id] || anywhere[id])), next: nx ? { code: pcAt(x.fi, x.si + 1), id: nx.id, name: nx.name } : null,
        from: (from[x.id] || []).map(ref),
        events, to, evFrom, data, notes: t.data || [], numbers: t.numbers || [], rules: t.rules || [], questions: window.QA ? window.QA.openFor(codes).map(q => q.text) : t.questions || []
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
.reg select.plat{font:inherit;font-size:12px;width:100%;max-width:190px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:3px 4px}
.reg td button{font-size:12px;padding:2px 8px;white-space:nowrap}
.reg .dg{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:6px 24px}
.reg .dg h4{margin:6px 0 2px;font-size:12px;color:var(--mut)}.reg .dg ul{margin:0;padding-left:18px}.reg .dg p{margin:0}
#regprev{position:fixed;z-index:70;width:420px;max-width:calc(100vw - 18px);background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.25);overflow:hidden;pointer-events:none;font-size:13px}
#regprev .pic{aspect-ratio:420/285;overflow:hidden;background:#000}#regprev img{display:block;width:100%;height:100%;object-fit:cover;object-position:top}
#regprev iframe{display:block;border:0;width:1440px;transform-origin:0 0;pointer-events:none}
#regprev .t{padding:7px 10px}#regprev code{font:600 11px ui-monospace,Menlo,monospace;margin-right:6px}
.tgpage button.ls{padding:2px 8px;font-size:12px;margin-left:6px}@media(min-width:900px){.tgpage button.ls,.tgpage td:has(>button.ls){white-space:nowrap}}@media(max-width:899px){.tgpage button.ls{display:block;margin:4px 0 0}.tgpage:has(button.ls){overflow-x:auto}}

.reg-b{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 6px;font-size:13px}.reg-b[hidden]{display:none}.reg-b select,.reg-b input,.reg .roles input[type=text],.reg .roles select{font:inherit;font-size:13px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:4px 8px}
.reg-m{margin:0 0 8px;font-size:13px}.reg-m[hidden]{display:none}.reg-m summary{cursor:pointer;font-weight:600}.reg-m p{margin:6px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.reg-m input{font:inherit;font-size:13px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:4px 8px}.reg-m .chip{border:1px solid var(--line);border-radius:12px;padding:1px 4px 1px 10px;background:var(--card)}.reg-m .chip button{border:0;background:none;color:var(--mut);cursor:pointer;font:inherit;padding:0 4px}
.reg .av{display:inline-flex;align-items:center;justify-content:center;flex:none;width:16px;height:16px;border-radius:50%;margin-right:4px;color:#fff;font-size:10px;font-weight:700;line-height:1;vertical-align:-3px}.reg .av:empty{border:1px dashed var(--line)}.reg .who,.reg-m .chip{overflow-wrap:anywhere;min-width:0}.reg .pick{display:flex;align-items:center;min-width:0}.reg .pick select{flex:1;min-width:0}
.reg h3{margin:14px 0 4px;font-size:14px}.reg h3 small{color:var(--mut)}.reg-t table{margin:0 0 6px}.reg-t label[hidden],.reg-f label[hidden]{display:none}.reg-t td button{white-space:nowrap}.reg-t .sum td button{border:0;background:none;padding:0;cursor:pointer;color:var(--ink);font:inherit}.reg-t select{font:inherit;font-size:12px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:3px 4px;max-width:100%}
header button#taskbtn#taskbtn::before{content:'';-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat;--i:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.4%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M2%204l1.5%201.500L6%203M2%2010.500l1.500%201.500L6%209.500M8.500%204.500H14M8.500%2011H14%22/%3E%3C/svg%3E")}
.reg .who,.reg-m .chip{display:inline-flex;align-items:center;vertical-align:bottom}.reg .av{box-sizing:border-box;padding-bottom:1px}
.reg .fav{width:14px;height:14px;flex:none;margin-right:5px;vertical-align:-2px}
.reg{position:relative}.reg .pills{display:contents}
.reg .pill{display:inline-flex;align-items:stretch;max-width:100%;border:1px dashed var(--line);border-radius:999px;background:var(--card);font-size:13px;overflow:hidden}.reg .pill.set{border-style:solid;border-color:var(--acc);background:color-mix(in srgb,var(--acc) 16%,var(--card))}.reg .pill.set .k,.reg .pill.set .t .ico{color:var(--acc);opacity:1}
.reg-f .q{position:relative;display:inline-flex;align-items:center}.reg .reg-f .q .ico{position:absolute;left:9px;margin:0;pointer-events:none}.reg .reg-f .q input[type=search]{padding-left:29px}
.reg .pill .t,.reg .pill .x,.reg .pills>button{font:inherit;font-size:13px;color:var(--ink);background:none;border:0;cursor:pointer}
.reg .pill .t{display:inline-flex;align-items:center;gap:4px;min-width:0;padding:4px 4px 4px 12px}.reg .pill .t:last-child{padding-right:12px}.reg .pill span.t{cursor:default}
.reg .pill .k{color:var(--mut);white-space:nowrap}.reg .pill .v{max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.reg .pill .av,.reg .pill .fav{margin:0}
.reg .more{font-size:11px;color:var(--mut);white-space:nowrap}.reg .pill .x{padding:0 10px 0 6px;color:var(--mut)}.reg .pill button:hover{background:rgba(127,127,127,.14)}
.reg .pills>button{border:1px solid var(--line);border-radius:999px;padding:4px 12px;background:var(--card)}.reg .pills>button.clear{border-color:transparent;background:none;color:var(--mut)}
.reg .pop{position:absolute;z-index:30;margin:0;padding:4px 0;list-style:none;min-width:180px;width:max-content;max-width:min(320px,calc(100vw - 16px));max-height:320px;overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.18);font-size:13px}
.reg .pop[hidden]{display:none}.reg .pop li{display:flex;align-items:center;gap:4px;padding:5px 12px;cursor:pointer;overflow-wrap:anywhere}.reg .pop li.on,.reg .pop li:hover{background:rgba(127,127,127,.18)}.reg .pop li.sep{border-top:1px solid var(--line);color:var(--mut)}.reg .pop .tick{width:14px;flex:none}.reg .pop .av,.reg .pop .fav{margin:0}
.reg .cal{position:absolute;z-index:31;width:264px;padding:8px;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.18);font-size:13px}.reg .cal[hidden]{display:none}.reg .cal:focus{outline:0}
.reg .cal .top{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}.reg .cal button{font:inherit;color:var(--ink);background:none;border:0;border-radius:6px;cursor:pointer;padding:0;height:30px}.reg .cal .top button{width:30px;font-size:18px}
.reg .cal .grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center}.reg .cal i{font-style:normal;font-size:11px;color:var(--mut)}.reg .cal button:hover{background:rgba(127,127,127,.18)}.reg .cal button.now{box-shadow:inset 0 0 0 1px var(--acc)}.reg .cal button.in{background:var(--acc);color:#fff}.reg .cal button:focus-visible{outline:2px solid var(--ink);outline-offset:-2px}.reg .cal p{margin:6px 0 0;color:var(--mut);font-size:12px}
.reg-w{overflow-x:auto}.reg th{position:relative}.reg table .off{display:none}
.reg .rz{position:absolute;top:0;right:0;width:9px;height:100%;cursor:col-resize;touch-action:none;border-right:2px solid var(--line)}.reg .rz:hover,.reg .rz:focus-visible{border-right:3px solid var(--acc);outline:0}
.reg .ico{width:14px;height:14px;flex:none;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round;margin-right:5px;vertical-align:-2px;opacity:.75}.reg .pill .t .ico{margin-right:1px}
.reg .pills>button{display:inline-flex;align-items:center}.reg .pop .ico{margin-right:2px}
.tgpage button.tgsort{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;white-space:nowrap}.tgpage th[aria-sort] button.tgsort{color:var(--ink);font-weight:600}
@media(max-width:900px){.reg table{width:100%!important}.reg table thead{display:block}.reg thead tr{display:flex;flex-wrap:wrap;gap:10px;border:0}.reg thead th{display:none}.reg thead th.s{display:block}.reg thead th[data-c].off,.reg .rz{display:none}}
.reg td[data-c="stage"] *{white-space:normal;max-width:100%}
.reg-b{position:sticky;bottom:0;z-index:20;background:var(--card);border:1px solid var(--line);border-radius:10px;box-shadow:0 -4px 18px rgba(0,0,0,.14);padding:8px 10px;margin:8px 0 0}.reg-b button{font:inherit;font-size:13px;padding:4px 10px}
.reg tbody input,.reg tbody select,.reg tbody button,.reg tbody a{scroll-margin-bottom:190px}
.reg tr.sel td{background:rgba(127,127,127,.12)}.reg input[type=checkbox]{margin:0;vertical-align:-3px;cursor:pointer}.reg tr.j th label{display:inline-flex;gap:8px;align-items:center;cursor:pointer}
@media(max-width:900px){.reg thead th[data-c="sel"]{display:block}.reg thead th[data-c="sel"]::after{content:' Select all'}}
.reg button.every{font:inherit;font-size:13px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:999px;padding:4px 12px;cursor:pointer}.reg button.every[hidden]{display:none}
.reg .faces{display:flex;flex-wrap:wrap;gap:2px;margin:4px 0}.reg .faces .av{margin:0}.reg td[data-c="tasks"] .late{display:table;margin:2px 0}.reg td[data-c="tasks"] button{display:block;margin-top:4px}
.reg th button.flt{font:inherit;color:inherit;background:none;border:0;border-radius:4px;padding:0 3px;margin-left:2px;cursor:pointer;vertical-align:-1px}.reg th button.flt .ico{margin:0;width:13px;height:13px;opacity:.55}.reg th button.flt:hover{background:rgba(127,127,127,.18)}.reg th button.flt.on{color:var(--acc)}.reg th button.flt.on .ico{opacity:1;fill:currentColor}
.si{width:9px;height:13px;margin-left:5px;vertical-align:-2px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;opacity:.45}
th[aria-sort] .si{opacity:1}th[aria-sort] .si path{opacity:.3}th[aria-sort=ascending] .si .u,th[aria-sort=descending] .si .d{opacity:1;stroke:var(--acc);stroke-width:2}
.reg th.s:has(.flt){padding-right:32px}.reg th.s .flt{position:absolute;right:10px;top:50%;transform:translateY(-50%);margin:0;padding:2px 3px;line-height:1}.reg th.s .flt .ico{display:block}
@media(max-width:900px){.reg thead th.s:has(.flt){padding-right:0}.reg thead th.s .flt{position:static;transform:none;margin-left:4px;display:inline-block;vertical-align:middle}}
.reg input[type=checkbox],.reg .pop[aria-multiselectable] .tick{box-sizing:border-box;width:16px;height:16px;border:1.500px solid color-mix(in srgb,var(--mut) 60%,transparent);border-radius:5px;background:var(--card) center/12px 12px no-repeat}
.reg input[type=checkbox]{appearance:none;-webkit-appearance:none;transition:background-color .1s,border-color .1s}.reg input[type=checkbox]:hover{border-color:var(--acc)}.reg input[type=checkbox]:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.reg input[type=checkbox]:checked,.reg input[type=checkbox]:indeterminate,.reg .pop[aria-multiselectable] li[aria-selected=true] .tick{background-color:var(--acc);border-color:var(--acc);background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 12%27%3E%3Cpath d=%27M2.5 6.2 4.9 8.6 9.6 3.6%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E")}
.reg input[type=checkbox]:indeterminate{background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 12%27%3E%3Cpath d=%27M3 6h6%27 stroke=%27white%27 stroke-width=%272%27 stroke-linecap=%27round%27/%3E%3C/svg%3E")}
@media(prefers-color-scheme:dark){.reg input[type=checkbox]:checked,.reg input[type=checkbox]:indeterminate,.reg .pop[aria-multiselectable] li[aria-selected=true] .tick{background-color:var(--acc);border-color:var(--acc);background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 12%27%3E%3Cpath d=%27M2.5 6.2 4.9 8.6 9.6 3.6%27 fill=%27none%27 stroke=%27%23101114%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E")}
.reg input[type=checkbox]:indeterminate{background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 12%27%3E%3Cpath d=%27M3 6h6%27 stroke=%27%23101114%27 stroke-width=%272%27 stroke-linecap=%27round%27/%3E%3C/svg%3E")}}
.reg .pop[aria-multiselectable] .tick{font-size:0;margin-right:4px}.reg .pop[aria-multiselectable] li.sep[aria-selected=false] .tick{visibility:hidden}@media(forced-colors:active){.reg input[type=checkbox]{appearance:auto;-webkit-appearance:auto}.reg .pop[aria-multiselectable] .tick{font-size:12px}}
.reg th button.sort{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}.reg th[aria-sort] button.sort{color:var(--ink);font-weight:600}
.reg .late{display:inline-block;color:#fff;background:#c0392b;border-radius:4px;padding:0 5px;font-size:11px;font-weight:700;white-space:nowrap}
.reg label.dt{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--mut);min-width:0}.reg label.dt[hidden],.reg-b [hidden]{display:none}
.reg-s{color:var(--mut);font-size:12px;margin:0 0 6px;min-height:1em}
.reg .roles{margin:0 0 10px;padding-bottom:6px;border-bottom:1px solid var(--line)}.reg .roles h4{margin:4px 0;font-size:12px;color:var(--mut)}.reg .roles p{margin:4px 0}
.reg .part{display:grid;grid-template-columns:110px minmax(0,180px) minmax(0,140px) auto auto auto;justify-content:start;gap:6px;align-items:center;margin:0 0 4px}@media(max-width:900px){.reg .part{display:flex;flex-wrap:wrap}.reg .part>b{width:100%}}
@media(max-width:900px){.reg table,.reg tbody,.reg tr,.reg td,.reg tr.j th{display:block;width:auto}.reg colgroup,.reg thead{display:none}
.reg tr{border-top:2px solid var(--line)}.reg td{border-top:0;padding:3px 8px}.reg td[data-l]::before{content:attr(data-l) ": ";color:var(--mut);font-size:12px}.reg td[data-l]>*{vertical-align:top}}
/* table design: even spacing, no column rules, controls that look like text until used */
.reg table{border-radius:10px;border-collapse:separate;border-spacing:0;line-height:1.45}
.reg th,.reg td{padding:10px 10px;overflow-wrap:break-word}
.reg thead th{background:var(--card);vertical-align:middle;font-size:12px;font-weight:600;padding-top:9px;padding-bottom:9px;border-bottom:1px solid var(--line);white-space:nowrap}
.reg th.s .sort{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle}
.reg thead th:first-child{border-top-left-radius:9px}.reg thead th:last-child{border-top-right-radius:9px}
.reg tbody tr:first-child>*{border-top:0}
.reg tr.j th{background:var(--bg);border-top:1px solid var(--line);font-size:12px;padding-top:8px;padding-bottom:8px}
.reg tbody tr.m:hover>td{background:color-mix(in srgb,var(--acc) 5%,var(--card))}
.reg tbody tr.sel>td,.reg tbody tr.cur>td{background:color-mix(in srgb,var(--acc) 10%,var(--card))}
.reg td b{font-weight:600}.reg td small{margin-top:1px}
.reg .rz{border-right:0}.reg .rz::after{content:'';position:absolute;right:3px;top:25%;height:50%;width:1px;background:var(--line)}.reg .rz:hover,.reg .rz:focus-visible{border-right:0}.reg .rz:hover::after,.reg .rz:focus-visible::after{width:3px;background:var(--acc)}
.reg .tree{display:flex;gap:4px;align-items:flex-start;min-width:0}.reg .tree>div{min-width:0}
.reg td button.tw{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;padding:0;margin:-1px 0 0 -4px;border:0;border-radius:5px;background:none;color:var(--mut);cursor:pointer}.reg td button.tw:hover{background:rgba(127,127,127,.18);color:var(--ink)}
.reg .tw svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .12s}.reg .tw[aria-expanded=true] svg{transform:rotate(90deg)}
.reg tr.x>td{border-bottom:0}
.reg tr.c>td[data-c="start"],.reg tr.c>td[data-c="due"]{padding-left:4px;padding-right:2px}
.reg tr.c>td{background:var(--bg);border-top:1px solid color-mix(in srgb,var(--line) 60%,transparent);padding-top:4px;padding-bottom:4px;vertical-align:middle}
.reg tr.c>td[data-c="screen"]{position:relative;padding-left:44px}.reg tr.c>td[data-c="screen"]::before{content:'';position:absolute;left:15px;top:0;bottom:0;border-left:1.500px solid var(--line)}.reg tr.c>td[data-c="screen"]::after{content:'';position:absolute;left:15px;top:50%;width:18px;border-top:1.500px solid var(--line)}
.reg tr.c.end>td[data-c="screen"]::before{bottom:50%}.reg tr.c .sub{font-weight:500}
.reg .ty{display:flex;align-items:flex-start;gap:5px;white-space:normal}.reg .ty .ico{flex:none}.reg tr.grp>td{background:var(--bg);padding:6px 8px}.reg tr.grp button{border:0;background:none;padding:2px 0;font:inherit;font-weight:700;color:inherit;cursor:pointer}.reg tr.grp small{display:inline;color:var(--mut);font-weight:400}.reg table.mine button.tt{display:inline;text-align:left;white-space:normal;font-weight:600}.reg tr.x{cursor:pointer}.reg tr.det>td{padding:6px 16px 10px 32px;white-space:normal;background:var(--bg)}.reg tr.det ul{margin:4px 0 8px;padding-left:18px}.reg tr.det li{margin:3px 0}.reg tr.det p{margin:6px 0 0}.reg tr.same>td{border-top-color:transparent}.reg tr.same>td[data-c="screen"] a,.reg tr.same>td[data-c="journey"],.reg tr.same>td[data-c="platform"]{opacity:0}.reg tr.same:hover>td,.reg tr.same:hover>td[data-c="screen"] a,.reg tr.same>td[data-c="screen"] a:focus-visible{opacity:1}
.reg tbody select,.reg tbody select.plat{font:inherit;font-size:13px;height:28px;color:var(--ink);background-color:transparent;border:1px solid transparent;border-radius:6px;padding:2px 6px;max-width:100%;min-width:0}
.reg tbody select{appearance:none;-webkit-appearance:none;width:100%;padding-right:20px;text-overflow:ellipsis;cursor:pointer;background:transparent url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 10 10%27%3E%3Cpath d=%27M2 3.5 5 6.5 8 3.5%27 fill=%27none%27 stroke=%27%23868c96%27 stroke-width=%271.4%27/%3E%3C/svg%3E") right 6px center/10px no-repeat}
.reg tbody button.dp{max-width:100%;font-size:12px;padding:2px 6px;border-color:transparent}.reg tbody button.dp:hover{border-color:var(--line)}
.reg tbody select:hover,.reg tbody button.dp:hover,.reg tbody select:focus,.reg tbody button.dp:focus{border-color:var(--line);background-color:var(--card)}
.reg tbody select option{background:var(--card);color:var(--ink)}

.reg tbody select.state{font-weight:500}.reg tbody select.state.st-doing{color:var(--acc)}.reg tbody select.state.st-done{color:var(--mut)}
.reg tbody td .pick{display:flex;align-items:center;min-width:0;gap:2px}.reg tbody td .pick>select{flex:1}
.reg tbody td[data-c="platform"] .pick{margin-top:-3px}
.reg-tools{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:2px 0 8px;min-height:30px}.reg-tools .reg-n{margin:0}
.reg .pill.set{background:var(--acc);border-color:var(--acc)}.reg .pill.set .t,.reg .pill.set .x,.reg .pill.set .k,.reg .pill.set .more,.reg .pill.set .t .ico{color:#fff}.reg .pill.set .av{box-shadow:0 0 0 1.500px #fff}
.reg .pill.set button:hover{background:rgba(255,255,255,.18)}
@media(prefers-color-scheme:dark){.reg .pill.set .t,.reg .pill.set .x,.reg .pill.set .k,.reg .pill.set .more,.reg .pill.set .t .ico{color:#0b0d12}.reg .pill.set .av{box-shadow:0 0 0 1.500px #0b0d12}}
.reg aside.reg-d{max-height:none;border-radius:0;border:0;position:fixed;z-index:50;top:var(--hh,0px);right:0;bottom:0;width:min(520px,100vw);box-sizing:border-box;overflow:auto;overscroll-behavior:contain;background:var(--card);border-left:1px solid var(--line);box-sizing:border-box;box-shadow:-12px 0 32px rgba(0,0,0,.18);padding:0 20px 24px;font-size:13px;line-height:1.45}.reg aside.reg-d[hidden]{display:none}
.reg-d .top{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;background:var(--card);margin:0 -20px 12px;padding:14px 20px 12px;border-bottom:1px solid var(--line)}.reg-d .top h3{margin:2px 0 0;font-size:16px}
.reg-d .top button{font:inherit;font-size:20px;line-height:1;width:30px;height:30px;flex:none;color:var(--mut);background:none;border:0;border-radius:6px;cursor:pointer}.reg-d .top button:hover{background:rgba(127,127,127,.18);color:var(--ink)}
.reg-d h4{margin:14px 0 6px;font-size:12px;color:var(--mut)}.reg .dg h4>button{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:space-between;width:100%;gap:8px}.reg .dg h4>button::after{content:"";flex:none;width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);margin-right:2px}.reg .dg h4>button[aria-expanded="false"]::after{transform:rotate(-45deg)}.reg .dg h4>button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}.reg .dg .sec-all{font:inherit;font-size:12px;color:var(--acc);background:none;border:0;padding:0;margin:6px 0 0;cursor:pointer;justify-self:start;grid-column:1/-1;text-align:left}.reg-d .dg{grid-template-columns:1fr;gap:0;margin-top:14px}.reg-d .dg .sec{margin-top:22px}.reg-d .dg .sec h4{margin:0 0 8px;font-size:14px;text-transform:none;letter-spacing:0;color:var(--ink)}.reg-d p{margin:6px 0}
.reg-d .roles .part{display:grid;grid-template-columns:90px minmax(0,1fr) minmax(0,1fr);gap:6px 8px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}
.reg-d .roles .part>.pick{display:flex;align-items:center;min-width:0}.reg-d .roles .part>.pick select{flex:1;min-width:0}
.reg-d .roles .part>label.dt:first-of-type{grid-column:2}.reg-d .roles .part>label.dt .dp{flex:1}.reg-d .roles .part>.late{justify-self:start;grid-column:2}.reg-d .roles .part>span:empty{display:none}
.reg-d .roles select,.reg-d .roles input{font:inherit;font-size:12px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:4px 6px;min-width:0}
.reg-d button[data-add],.reg-d button[data-reset]{font:inherit;font-size:12px;padding:4px 10px}
.reg tbody td button.sub{font:inherit;font-weight:500;color:var(--ink);background:none;border:0;padding:0;cursor:pointer;text-align:left}.reg tbody tr.c td button.sub{padding-top:4px}.reg tbody td button.sub:hover,.reg tbody td button.sub:focus-visible{color:var(--acc);text-decoration:underline}
.reg tbody tr.m{cursor:pointer}
.reg tr.same>td[data-c="screen"] button.info{opacity:0}.reg tr.same:hover>td[data-c="screen"] button.info,.reg tr.same>td[data-c="screen"] button.info:focus-visible{opacity:1}
.reg-d .roles{border-bottom:0}.reg-d .roles .part{border-top:0;padding-top:0;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.reg-d .roles .part>b{display:none}.reg-d .roles .part>label.dt:first-of-type,.reg-d .roles .part>label.dt,.reg-d .roles .part>.late{grid-column:1/-1}.reg-d .roles .part>label.dt{width:100%;justify-content:flex-start}.reg-d .roles .part>label.dt .dp{margin-left:0;flex:none;width:170px}.reg-d .roles .part>label.dt{gap:8px}
.reg tbody td button.info{display:inline-flex;align-items:center;gap:3px;height:20px;margin:-2px 0 0 4px;padding:0 4px;vertical-align:middle;font:inherit;font-size:11px;color:var(--mut);background:none;border:0;border-radius:5px;cursor:pointer}
.reg button.info svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}.reg button.info b{font-weight:600;color:var(--warn)}
.reg tbody tr.m:hover button.info,.reg tbody td button.info:focus-visible,.reg tbody td button.info[aria-expanded=true]{color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,transparent)}
.reg-d .reg-m{margin-top:12px}.reg-d .reg-m input,.reg-d [data-newtask],.reg-d [data-newwho]{font:inherit;font-size:12px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:4px 8px}.reg-d button[data-addtask],.reg-d button[data-madd]{font:inherit;font-size:12px;padding:4px 10px}
@media(min-width:901px){
.reg-w{overflow:visible}.reg-w.box{overflow:auto;max-height:calc(100vh - var(--hh,56px) - 20px)}
.reg .reg-w thead th{position:sticky;top:var(--hh,56px);z-index:6}.reg .reg-w tbody tr.j th{position:sticky;top:calc(var(--hh,56px) + var(--th,40px));z-index:5}
.reg .reg-w.box thead th{top:0}.reg .reg-w.box tbody tr.j th{top:var(--th,40px)}
.reg .reg-w tbody :is(a,button,input,select){scroll-margin-top:calc(var(--hh,56px) + var(--th,40px) + 44px)}
}
@media(min-width:901px){
.reg .reg-w :is(th,td)[data-c="sel"]{position:sticky;left:0;z-index:3}.reg .reg-w :is(th,td)[data-c="screen"]{position:sticky;left:var(--sel,0px);z-index:3}.reg .reg-w tr.c>td[data-c="screen"]{position:sticky;left:var(--sel,0px)}
.reg .reg-w thead th[data-c="sel"],.reg .reg-w thead th[data-c="screen"]{z-index:8}
.reg .reg-w td[data-c="sel"],.reg .reg-w td[data-c="screen"]{background:var(--card)}.reg .reg-w tr.c>td[data-c="sel"],.reg .reg-w tr.c>td[data-c="screen"]{background:var(--bg)}
.reg .reg-w.box :is(th,td)[data-c="screen"]{box-shadow:1px 0 0 var(--line)}
.reg .reg-w tbody tr.j th>:is(label,span){position:sticky;left:10px}
.reg .reg-w.box tbody td:not([data-c="screen"],[data-c="sel"]) :is(a,button,input,select){scroll-margin-left:var(--first,0px)}
}
@media(min-width:901px) and (max-height:500px){.reg .reg-w thead th{top:0}.reg .reg-w tbody tr.j th{top:var(--th,40px)}}
.reg .ws{position:relative;flex:1;min-width:0;display:block;border:1px solid transparent;border-radius:6px;padding:3px 20px 3px 6px;min-height:28px;box-sizing:border-box;overflow-wrap:anywhere;background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 10 10%27%3E%3Cpath d=%27M2 3.5 5 6.5 8 3.5%27 fill=%27none%27 stroke=%27%23868c96%27 stroke-width=%271.4%27/%3E%3C/svg%3E") right 6px top 9px/10px no-repeat}
.reg .ws>span{overflow-wrap:break-word}.reg .ws:hover,.reg .ws:focus-within{border-color:var(--line);background-color:var(--card)}.reg .ws:focus-within{outline:2px solid var(--acc);outline-offset:0}
.reg tbody .ws>select,.reg tbody .ws>select.plat{position:absolute;inset:0;width:100%;height:100%;max-width:none;opacity:0;cursor:pointer}
.reg tbody td .pick{align-items:flex-start}.reg tbody td .pick>.av,.reg tbody td .pick>.fav{margin-top:6px;flex:none}
.reg-shade{position:fixed;inset:0;top:var(--hh,0px);z-index:49;background:rgba(10,12,16,.32)}.reg-shade:has(+aside[hidden]){display:none}
.reg td[data-c="stage"] .tgrow,.reg td[data-c="stage"] .tgrow *{white-space:nowrap}
@media(min-width:901px){.reg-w>table{min-width:1240px}.reg-w>table.mine{min-width:1040px}}
.reg tr.c>td{vertical-align:top}.reg tr.c .sub,.reg tr.c>td[data-c="owner"]>.who,.reg tr.c>td[data-c="tasks"]>span{display:inline-block;padding-top:4px}.reg tr.c>td[data-c="screen"]::after{top:18px}.reg tr.c.end>td[data-c="screen"]::before{bottom:auto;height:18px}
.reg-d .roles .part>label.dt:first-of-type,.reg-d .roles .part>label.dt{grid-column:2/-1}.reg-d .roles .part>label.dt{min-width:0}.reg-d .roles .part>label.dt .dp{flex:none;width:170px}.reg-d .roles .part>label.dt{justify-content:flex-start}.reg-d .roles .part>label.dt::first-line{color:var(--mut)}.reg-d .roles .part>label.dt .dp{margin-left:auto}.reg-d .roles .part>label.dt{width:206px}
@media(max-width:900px){.reg table{border-collapse:collapse;border-radius:0}.reg tbody td{padding:3px 8px}.reg tr.c>td:empty,.reg tr.c>td[data-c="sel"]{display:none}.reg tr.c{border-top:1px solid var(--line)}.reg tbody tr.c>td[data-c]{padding-left:44px;padding-right:8px;border:0}.reg td[data-l]:empty{display:none}.reg tbody tr.c td .pick{display:inline-flex;max-width:calc(100% - 52px)}.reg tbody select,.reg tbody button.dp{width:auto;border-color:var(--line)}.reg td[data-c="more"]{text-align:left}.reg tr.same>td{opacity:1}.reg-d{width:100vw}}
`;
  document.head.appendChild(st);

  let ON = false, VIEW = 'screens';
  /* Table controls, shared by All screens and Tasks: filter pills with an "Add filter" menu, and columns that can be hidden and resized.
     Each viewer's own setup is kept in this browser. */
  let VIEWS = {};
  try { VIEWS = JSON.parse(localStorage.getItem('lumion-view')) || {}; } catch (x) {}
  const strings = v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
  const viewOf = k => {
    const v = VIEWS[k] || {}, w = {};
    Object.entries(v.w || {}).forEach(([c, n]) => { if (n > 0) w[c] = Math.min(900, +n); });
    const sort = v.sort && /^[a-z]+$/.test(v.sort.c) ? { c: v.sort.c, d: v.sort.d < 0 ? -1 : 1 } : null;
    return { f: v.f && typeof v.f === 'object' ? v.f : null, off: strings(v.off), w, sort, shut: strings(v.shut) };
  };
  const keep = (k, part) => { VIEWS[k] = Object.assign({}, VIEWS[k], part); try { localStorage.setItem('lumion-view', JSON.stringify(VIEWS)); } catch (x) {} };

  const noFilter = () => ({ q: '', j: [], k: [], p: [], who: [], role: [], st: [], pl: [], due: [], start: [], ev: [], open: false, gap: false });
  const F = noFilter(), shown = new Set(), openTasks = new Set(), picked = new Set();
  let lastPick = '', typed_ = 0;
  /* the viewer's last filters come back; the search text does not */
  { const f = viewOf('screens').f; if (f) Object.keys(F).forEach(k => { if (Array.isArray(F[k])) F[k] = strings(f[k]); else if (k !== 'q') F[k] = f[k] === true; }); }
  const keepF = () => keep('screens', { f: Object.assign({}, F, { q: '' }) });
  const has = (chosen, v) => !chosen.length || chosen.includes(v);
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
  /* status filter: the chosen part; with a person chosen, the parts they own; otherwise any part. "All done" needs every needed part done */
  const stMatch = (r, who, role) => {
    if (!F.st.length) return true;
    const own = who ? PARTS.map(([k]) => k).filter(k => r.roles[k] === who) : [];
    const ks = PARTS.some(([k]) => k === role) ? [role] : own.length ? own : PARTS.map(([k]) => k), live = ks.filter(k => r.st[k] !== 'na' && used(r, k));
    return F.st.some(v => v === 'done' ? live.length > 0 && live.every(k => r.st[k] === 'done') : live.some(k => r.st[k] === (v === 'todo' ? '' : v)));
  };
  const dateMatch = (r, who, role) => {
    if (!F.due.length && !F.start.length) return true;
    const own = who ? ROLES.map(([k]) => k).filter(k => r.roles[k] === who) : [];
    const ks = ROLES.some(([k]) => k === role) ? [role] : own.length ? own : ROLES.map(([k]) => k);
    return ks.some(k => hasTask(r, k) && dated(r, k, F.due, F.start));
  };
  /* each chosen person in each chosen role is tried on its own, so a further choice only ever adds screens */
  const ownerMatch = r => (F.who.length ? F.who : ['']).some(who => (F.role.length ? F.role : ['']).some(role =>
    (!who || (role ? r.roles[role] === who : ROLES.some(([k]) => r.roles[k] === who) || (r.R || []).includes(who))) && stMatch(r, who, role) && dateMatch(r, who, role)));
  const match = r => has(F.j, r.journey) && has(F.k, r.slice) && has(F.p, r.p) && ownerMatch(r) && has(F.pl, r.platform || 'none') && (!F.ev.length || r.events.some(v => F.ev.includes(v))) &&
    (!F.open || r.questions.length) && (!F.gap || !r.roles.signoff || PARTS.some(([k]) => r.st[k] !== 'na' && used(r, k) && !r.roles[k])) &&
    (!F.q || [r.code, r.name, r.id, r.team, r.purpose, r.stage, r.events.join(' ')].join(' ').toLowerCase().includes(F.q.toLowerCase()));

  /* the sections of a screen's details open and close, remembered in this browser */
  const SECTIONS = ['Tags', 'Data collected · where it goes', 'Conversion numbers', 'Business rules', 'Open questions', 'Flow and roles'], SECKEY = 'lumion.detail.closed';
  let secShut = [];
  try { const v = JSON.parse(localStorage.getItem(SECKEY)); if (Array.isArray(v)) secShut = v; } catch (x) {}
  document.addEventListener('click', ev => {
    const h = ev.target.closest('.dg [data-sec]'), all = ev.target.closest('.dg .sec-all'); if (!h && !all) return;
    const box = ev.target.closest('.dg');
    if (h) { const n = h.dataset.sec, i = secShut.indexOf(n); if (i < 0) secShut.push(n); else secShut.splice(i, 1); }
    else secShut = SECTIONS.every(n => secShut.includes(n)) ? [] : [...SECTIONS];
    try { localStorage.setItem(SECKEY, JSON.stringify(secShut)); } catch (x) {}
    box.querySelectorAll('[data-sec]').forEach(b => { const shut = secShut.includes(b.dataset.sec); b.setAttribute('aria-expanded', String(!shut)); b.closest('.sec').querySelector('.sb').hidden = shut; });
    box.querySelector('.sec-all').textContent = SECTIONS.every(n => secShut.includes(n)) ? 'Open all sections' : 'Close all sections';
  });
  const evText = v => window.PLAN ? window.PLAN.linked(v) : e(v);

  function detail(r) {
    const ul = (a, f) => a.length ? '<ul>' + a.map(x => '<li>' + f(x) + '</li>').join('') + '</ul>' : '<p>None noted.</p>';
    const block = (h, b) => { const shut = secShut.includes(h); return '<div class="sec"><h4><button type="button" data-sec="' + e(h) + '" aria-expanded="' + !shut + '">' + h + '</button></h4><div class="sb"' + (shut ? ' hidden' : '') + '>' + b + '</div></div>'; };
    const html = '<button type="button" class="sec-all">' + (SECTIONS.every(h => secShut.includes(h)) ? 'Open all sections' : 'Close all sections') + '</button>' +
      /* the same sections, in the same order, as the notes beside the screen; Flow and roles is extra */
      block(SECTIONS[0], '<div class="tgrow">' + TAGS.chip('p', r.p) + TAGS.chip('s', r.s) + '</div><p><b>Purpose:</b> ' + e(r.purposeText) + '</p><p><b>Where:</b> ' + e(r.where) + '</p>') +
      block(SECTIONS[1], window.NOTES ? window.NOTES.fields(r.id, r.notes) : ul(r.data, d => e(d[0]))) +
      block(SECTIONS[2], ul(r.numbers, e)) +
      block(SECTIONS[3], ul(r.rules, e)) +
      block(SECTIONS[4], window.QA ? window.QA.screenBlock(r) : ul(r.questions, e)) +
      block(SECTIONS[5], '<p><b>Reached from:</b> ' + (r.from.map(x => link(x)).join(' ') || 'no click area leads here') +
        '</p><p><b>Events sent to:</b> ' + e(r.to.join('; ') || 'not decided') + '</p><p><b>Slice:</b> ' + e(r.slice + '. ' + r.sliceName) + '</p><p><b>Consulted:</b> ' + people(r.C) + '</p>');
    /* events and screen codes named in the text are links */
    const box = document.createElement('div'); box.className = 'dg'; box.innerHTML = html;
    if (window.PLAN) { const codes = /T\d+-\d+/, all = rows(); codes.html = c => { const x = all.find(y => y.code === c); return x && c !== r.code ? link(x) : ''; }; window.PLAN.linkify(box, codes); }
    return box.outerHTML;
  }
  const opt = (v, t, cur) => '<option value="' + e(v) + '"' + (v === cur ? ' selected' : '') + '>' + e(t) + '</option>';
  const everyone = all => uniq([...TEAM, ...lists().people, ...all.flatMap(r => ROLES.map(([k]) => r.roles[k]))]).filter(Boolean);
  /* a colored initial beside each name; the team and added people get their own color, anyone else one from the name */
  const COLORS = ['#2f5fc4', '#b4531f', '#0b7a5c', '#7a4bc4', '#b0306b', '#8a5a00', '#0e7490', '#b3261e', '#3f6212', '#5b6472', '#4338ca', '#9d174d'];
  const colorOf = n => { let i = TEAM.indexOf(n); if (i < 0) i = [...n].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7); return COLORS[i % COLORS.length]; };
  const bubble = n => '<span class="av" aria-hidden="true"' + (n ? ' style="background:' + colorOf(n) + '">' + e(Array.from(n)[0].toUpperCase()) : '>') + '</span>';
  const person = n => n ? '<span class="who">' + bubble(n) + e(n) + '</span>' : '<span class="todo">to assign</span>';
  const partLine = (r, k, l) => r.st[k] === 'na' ? l + ': not needed' : l + ': ' + person(r.roles[k]) + (r.st[k] ? ' <span class="pr">' + stLabel(r.st[k]) + '</span>' : '');
  /* a screen's tasks: the sign-off and each part, one line each, with its own owner, status and dates */
  const roleKeys = r => ROLES.filter(([k]) => k === 'signoff' || used(r, k) || dtOf(r, k).s || dtOf(r, k).d);
  function taskSummary(r) {
    const ks = ROLES.map(([k]) => k).filter(k => hasTask(r, k)), done = ks.filter(k => taskDone(r, k)).length, over = ks.filter(k => late(r, k)).length;
    const who = uniq(ks.map(k => r.roles[k]).filter(Boolean));
    return (ks.length ? '<b>' + done + ' of ' + ks.length + '</b> done' : '<span class="todo">No one assigned</span>') +
      (who.length ? '<span class="faces" role="img" aria-label="Owners: ' + e(who.join(', ')) + '" title="' + e(who.join(', ')) + '">' + who.slice(0, 6).map(bubble).join('') + (who.length > 6 ? '+' + (who.length - 6) : '') + '</span>' : '') + (over ? '<span class="late">' + over + ' overdue</span>' : '');
  }
  function taskRows(r, all) {
    const dis = loaded ? '' : ' disabled', keys = roleKeys(r), sel = canEdit ? '<td data-c="sel"></td>' : '';
    const cell = (c, l, h) => '<td data-c="' + c + '"' + (l ? ' data-l="' + l + '"' : '') + '>' + h + '</td>';
    return keys.map(([k, l], i) => {
      const name = k === 'signoff' ? 'Sign off' : l, when = dtOf(r, k);
      const owner = canEdit ? '<span class="pick">' + bubble(r.roles[k]) + wrapping(r.roles[k] || 'To assign', '<select data-role="' + k + '" data-id="' + e(r.id) + '" aria-label="' + e(name + ' owner on ' + r.code) + '"' + dis + '>' + opt('', 'To assign', r.roles[k]) + everyone(all).map(n => opt(n, n, r.roles[k])).join('') + '</select>') + '</span>' : person(r.roles[k]);
      const state = k === 'signoff' ? '<span class="mut">' + (ready(r) ? 'Ready to sign off' : 'Waiting for its parts') + '</span>' :
        canEdit ? '<select class="state st-' + (r.st[k] || 'todo') + '" data-st="' + k + '" data-id="' + e(r.id) + '" aria-label="' + e(name + ' status on ' + r.code) + '"' + dis + '>' + STATUS.map(([v, t]) => opt(v, t, r.st[k])).join('') + '</select>' : e(stLabel(r.st[k]));
      const day = f => canEdit ? dateInput(r, k, f, name) : e(fmtDay(when[f]));
      return '<tr class="c' + (i === keys.length - 1 ? ' end' : '') + '" data-of="' + e(r.code) + '">' + sel + cell('screen', '', '<button type="button" class="sub" data-open="' + e(r.code) + '" data-k="' + k + '" title="Open this task">' + e(name) + '</button>') + cell('platform', '', '') + cell('stage', '', '') + cell('goes', '', '') + cell('events', '', '') +
        cell('owner', 'Owner', owner) + cell('tasks', 'Status', state) + cell('start', 'Start', day('s')) + cell('due', 'Due', day('d') + (late(r, k) ? lateMark : '')) + '</tr>';
    }).join('');
  }
  /* added people and kinds of task apply to every screen; removing one is done here too */
  let manageOpen = false;
  function manageBlock() {
    const L = lists(), dis = loaded ? '' : ' disabled', chip = (kind, key, label) => '<span class="chip">' + (kind === 'person' ? bubble(label) : '') + e(label) + ' <button type="button" data-mdel="' + kind + '" data-key="' + e(key) + '" aria-label="Remove ' + e(label) + '"' + dis + '>×</button></span>';
    const line = (title, kind, chips, hint, word) => '<p><b>' + title + ':</b> ' + (chips || '<span class="mut">none yet</span>') + '</p><p><input type="text" data-m="' + kind + '" placeholder="' + hint + '" aria-label="' + word + '" maxlength="' + (kind === 'part' ? 40 : 60) + '"' + dis + '> <button type="button" data-madd="' + kind + '"' + dis + '>Add</button></p>';
    return '<details class="reg-m"' + (manageOpen ? ' open' : '') + '><summary>People and task types on all screens</summary>' +
      line('Added people', 'person', L.people.map(n => chip('person', n, n)).join(' '), 'Name', 'Name of a new person') +
      line('Added task types', 'part', L.parts.map(p => chip('part', p.k, p.l)).join(' '), 'For example Legal', 'Name of a new task type') + '<p class="reg-msg mut" aria-live="polite"></p></details>';
  }
  /* the key of the task type with this name, adding it if it is new */
  function keyFor(label) {
    const low = label.toLowerCase(), had = ROLES.find(([, l]) => l.toLowerCase() === low);
    if (had) return { k: had[0], isNew: false };
    const L = lists();
    /* the same name gives the same key, so adding a removed type again brings its entries back */
    const slug = low.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 38) || [...low].map(c => c.codePointAt(0).toString(36)).join('').slice(0, 38);
    const k = L.parts.some(p => p.k === 'x-' + slug) ? 'x-' + slug.slice(0, 30) + '-' + Date.now().toString(36) : 'x-' + slug;
    return { k, isNew: true };
  }
  function partFor(label) {
    const { k, isNew } = keyFor(label), L = lists();
    if (isNew) saveLists({ people: L.people, parts: [...L.parts, { k, l: label.slice(0, 40) }] });
    return k;
  }
  /* what the last "Add task" had to say; kept here because saving redraws the panel */
  let taskMsg = { id: '', text: '' };
  function roleBlock(r, all, only) {
    const dis = loaded ? '' : ' disabled';
    const twins = all.filter(y => y.id === r.id && y.code !== r.code).map(y => y.code);
    const shared = twins.length ? '<p class="mut">Same screen as ' + e(twins.join(', ')) + ': they share these owners.</p>' : '';
    const raci = r.R && r.R.length ? '<p class="mut">RACI for this slice, does the work: ' + e(r.R.join(', ')) + '</p>' : '';
    if (!canEdit) return '<div class="roles"><p>' + (only === 'signoff' ? '<b>Screen owner:</b> ' + person(r.roles.signoff) : partLine(r, only, '<b>' + e(taskName(only)) + '</b>')) + dateText(r, only) + '</p>' + raci + '</div>';
    const pick = ([k, l]) => '<div class="part"><b>' + e(l) + '</b><span class="pick">' + bubble(r.roles[k]) + '<select data-role="' + k + '" data-id="' + e(r.id) + '" aria-label="' + e(l) + (k === 'signoff' ? '' : ' owner') + '"' + dis + '>' +
      opt('', 'To assign', r.roles[k]) + everyone(all).map(n => opt(n, n, r.roles[k])).join('') + '</select></span>' +
      (k === 'signoff' ? '<span></span>' : '<select data-st="' + k + '" data-id="' + e(r.id) + '" aria-label="' + e(l) + ' status"' + dis + '>' + STATUS.map(([v, t]) => opt(v, t, r.st[k])).join('') + '</select>') +
      '<label class="dt">Start ' + dateInput(r, k, 's', l) + '</label><label class="dt">Due ' + dateInput(r, k, 'd', l) + '</label>' + (late(r, k) ? lateMark : '<span></span>') + '</div>';
    return '<div class="roles" data-row="' + e(r.code) + '">' + shared + ROLES.filter(x => x[0] === only).map(pick).join('') +
      '<p><input type="text" data-new="' + e(r.id) + '" placeholder="Someone not in the list" aria-label="Name of another person for this task" maxlength="60"' + dis + '> <select data-newrole="' + e(r.id) + '" hidden><option value="' + only + '"></option></select>' +
      '<button type="button" data-add="' + e(r.id) + '"' + dis + '>Set as owner</button>' + (r.changed.includes(only) ? ' <button type="button" data-reset="' + e(r.id) + '" data-k="' + only + '"' + dis + '>Back to default owner</button>' : '') + '</p>' +
      '<h4>Add a task to this screen</h4><p><input type="text" data-newtask="' + e(r.id) + '" placeholder="Task, e.g. Legal review" aria-label="Name of the new task" maxlength="40"' + dis + '> <input type="text" data-newwho list="reg-who" placeholder="Who does it" aria-label="Who does the new task" maxlength="60"' + dis + '> <button type="button" data-addtask="' + e(r.id) + '"' + dis + '>Add task</button></p>' +
      '<datalist id="reg-who">' + everyone(all).map(n => '<option value="' + e(n) + '">').join('') + '</datalist><p class="task-msg todo" aria-live="polite">' + e(taskMsg.id === r.id ? taskMsg.text : '') + '</p>' + raci + manageBlock() + '</div>';
  }

  /* one write at a time, so two quick changes to a screen cannot overtake each other */
  let queue = Promise.resolve(), redraw = () => {};
  const waiting = () => Object.keys(pend).reduce((n, id) => n + pend[id].n, 0);
  const status = () => {
    const w = waiting(), bad = Object.keys(failed);
    return [note, w ? 'Saving ' + w + (w === 1 ? ' change' : ' changes') + '. Keep this page open.' : '',
      bad.length ? 'Not saved: ' + bad.length + (bad.length === 1 ? ' change' : ' changes') + ' (' + uniq(bad.map(id => failed[id])).join(', ') + '). The page shows what is stored; make the change again.' : '',
      !note && !w && !bad.length && saveCount ? 'Saved' : ''].filter(Boolean).join(' ');
  };
  let saveCount = 0;
  function write(path, value) {
    pend[path] = { value, n: (pend[path] ? pend[path].n : 0) + 1 };
    delete failed[path];
    const empty = !Object.keys(value).length, done = () => { if (!--pend[path].n) delete pend[path]; };
    queue = queue.then(() => empty ? db.doc(path).delete() : db.doc(path).set(value))
      .then(() => { if (empty) delete stored[path]; else stored[path] = value; delete failed[path]; saveCount++; done(); redraw(); }, /* each write carries the whole document */
        err => { failed[path] = (err && err.code) || 'error'; done(); redraw(); });
    return queue;
  }
  const save = (id, value) => write('roles/' + id, value);
  function saveLists(next) { write('settings/lists', next.people.length || next.parts.length ? next : {}); applyLists(); }
  addEventListener('beforeunload', ev => { if (waiting()) { ev.preventDefault(); ev.returnValue = ''; } });
  /* a choice equal to the default is not kept, so the screen keeps following the RACI */
  const withRole = (own, r, role, name) => {
    const next = Object.assign({}, own);
    if (name === r.base[role]) delete next[role]; else next[role] = name;
    return next;
  };
  const withStatus = (own, role, v) => {
    const next = Object.assign({}, own), st = Object.assign({}, own.st);
    if (v) st[role] = v; else delete st[role];
    if (Object.keys(st).length) next.st = st; else delete next.st;
    return next;
  };
  const withDate = (own, role, f, v) => {
    const next = Object.assign({}, own), dt = Object.assign({}, own.dt), one = Object.assign({}, dt[role]);
    if (v) one[f] = v; else delete one[f];
    if (Object.keys(one).length) dt[role] = one; else delete dt[role];
    if (Object.keys(dt).length) next.dt = dt; else delete next.dt;
    return next;
  };
  /* dates are whole days in the viewer's own time zone; a week runs Monday to Sunday */
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => iso(new Date());
  const weekDay = n => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7 + n); return iso(d); };
  const fmtDay = v => { if (!v) return ''; const d = new Date(v + 'T12:00'); return d.toLocaleDateString('en-GB', Object.assign({ day: 'numeric', month: 'short' }, d.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' })); };
  const dtOf = (r, k) => r.dt[k] || { s: '', d: '' };
  /* a sign-off has no status of its own: it counts as done once every part of the screen is */
  const taskDone = (r, k) => k === 'signoff' ? ready(r) : r.st[k] === 'done';
  const hasTask = (r, k) => (r.st[k] !== 'na') && !!(r.roles[k] || dtOf(r, k).s || dtOf(r, k).d);
  const late = (r, k) => { const d = dtOf(r, k).d; return !!d && d < today() && r.st[k] !== 'na' && !taskDone(r, k); };
  const lateMark = '<span class="late">Overdue</span>';
  const DUE = [['over', 'Overdue'], ['week', 'Due this week'], ['next', 'Due next week'], ['later', 'Due later'], ['none', 'No due date']];
  const START = [['started', 'Started'], ['week', 'Starts this week'], ['later', 'Not started yet'], ['none', 'No start date']];
  const period = v => /^r:(20\d\d-\d\d-\d\d):(20\d\d-\d\d-\d\d)$/.exec(v);
  const within = (d, m) => !!d && d >= m[1] && d <= m[2];
  const periodName = v => { const m = period(v); return !m ? null : m[1] === m[2] ? fmtDay(m[1]) : fmtDay(m[1]) + ' – ' + fmtDay(m[2]); };
  const dueIs = (r, k, v) => { const d = dtOf(r, k).d; if (period(v)) return within(d, period(v)); return v === 'over' ? late(r, k) : v === 'none' ? !d : !d ? false : v === 'week' ? d >= weekDay(0) && d <= weekDay(6) : v === 'next' ? d >= weekDay(7) && d <= weekDay(13) : d > weekDay(13); };
  const startIs = (r, k, v) => { const d = dtOf(r, k).s; if (period(v)) return within(d, period(v)); return v === 'none' ? !d : !d ? false : v === 'started' ? d <= today() : v === 'week' ? d >= weekDay(0) && d <= weekDay(6) : d > today(); };
  const dated = (r, k, due, start) => (!due.length || due.some(v => dueIs(r, k, v))) && (!start.length || start.some(v => startIs(r, k, v)));
  /* a screen's row shows its earliest start, and the next due date still open (the last one once all are done) */
  const screenDates = r => {
    const ks = ROLES.map(([k]) => k).filter(k => hasTask(r, k));
    const starts = ks.filter(k => dtOf(r, k).s).sort((a, b) => dtOf(r, a).s.localeCompare(dtOf(r, b).s));
    const dues = ks.filter(k => dtOf(r, k).d).sort((a, b) => dtOf(r, a).d.localeCompare(dtOf(r, b).d)), open = dues.filter(k => !taskDone(r, k));
    const sk = starts[0], dk = open.length ? open[0] : dues[dues.length - 1];
    return { s: sk ? dtOf(r, sk).s : '', sk, d: dk ? dtOf(r, dk).d : '', dk, late: ks.some(k => late(r, k)) };
  };
  /* rows with no date go last, whichever way the column is sorted */
  const byDate = (sort, val) => (a, b) => { const x = val(a), y = val(b); return x === y ? 0 : !x ? 1 : !y ? -1 : (x < y ? -1 : 1) * sort.d; };
  const SORT_ICO = '<svg class="si" viewBox="0 0 10 14" aria-hidden="true"><path class="u" d="M2 5.500 5 2.500l3 3"/><path class="d" d="M2 8.500l3 3 3-3"/></svg>';
  const sortHead = (key, c, label) => { const s = viewOf(key).sort, on = s && s.c === c; return '<th class="s" data-c="' + c + '"' + (on ? ' aria-sort="' + (s.d > 0 ? 'ascending' : 'descending') + '"' : '') + '><button type="button" class="sort" data-sort="' + c + '">' + label + SORT_ICO + '</button></th>'; };
  const codeKey = c => c.replace(/\d+/g, n => n.padStart(3, '0'));
  const num = n => String(n).padStart(4, '0');
  const sortOf = key => { const v = viewOf(key); return v.sort && !v.off.includes(v.sort.c) ? v.sort : null; };
  /* adds the filter button to a heading; it is filled while that filter is on */
  /* Headings stay in view. They stick to the page when the table fits; a table wider than the window scrolls in its own box, so they stick to that. */
  function freeze(wrap) {
    const sel = wrap && wrap.querySelector('thead th[data-c="sel"]'); if (wrap) wrap.style.setProperty('--sel', (sel ? sel.offsetWidth : 0) + 'px');
    const first = wrap && wrap.querySelector('thead th[data-c="screen"]'); if (wrap) wrap.style.setProperty('--first', (first ? first.offsetWidth + (sel ? sel.offsetWidth : 0) + 8 : 0) + 'px');
    const table = wrap && wrap.querySelector('table'); if (!table) return;
    wrap.classList.remove('box');
    if (table.offsetWidth > wrap.clientWidth + 1) wrap.classList.add('box');
    wrap.style.setProperty('--th', (table.tHead ? table.tHead.offsetHeight : 0) + 'px');
  }
  addEventListener('resize', () => document.querySelectorAll('.reg-w').forEach(freeze));
  addEventListener('pointerup', () => document.querySelectorAll('.reg-w').forEach(freeze)); /* after a column was dragged */
  const wrapping = (text, select) => '<span class="ws"><span aria-hidden="true">' + e(text) + '</span>' + select + '</span>';
  const CHEV = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 4 4 4-4 4"/></svg>';
  /* details of one screen, in a panel beside the table */
  const taskName = k => k === 'signoff' ? 'Sign off' : (ROLES.find(x => x[0] === k) || [, k])[1];
  const INFO = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.500 3h11v10h-11ZM10 3v10M4.500 6h3.500M4.500 8.500h3.500"/></svg>';
  const infoBtn = (attr, r, open) => '<button type="button" class="info" ' + attr + ' aria-expanded="' + open + '" aria-label="Details of ' + e(r.code) + (r.questions.length ? ', ' + r.questions.length + ' open questions' : '') + '" title="Screen details' + (r.questions.length ? ' · ' + r.questions.length + ' open questions' : '') + '">' + INFO + (r.questions.length ? '<b>' + r.questions.length + '</b>' : '') + '</button>';
  const drawerHtml = (r, all, k) => '<div class="top"><div><code>' + e(r.code) + (k ? ' ' + e(r.name) : '') + '</code><h3>' + e(k ? taskName(k) : r.name) + '</h3></div>' + (k && window.PLAN ? window.PLAN.copyBtn('task-' + r.id + '--' + k) : '') + '<button type="button" data-close aria-label="Close panel" title="Close (Esc)">×</button></div>' + (k ? roleBlock(r, all, k) : detail(r));
  /* redraws the panel without losing its scroll, the focused control or a half typed name */
  const drawDrawer = (el, r, all, k) => {
    if (!r) { el.hidden = true; el.innerHTML = ''; delete el.dataset.of; return; }
    const of = r.code + '|' + k, same = el.dataset.of === of, at = same && el.contains(document.activeElement) ? document.activeElement : null, top = same ? el.scrollTop : 0;
    const sig = x => [x.tagName, x.getAttribute('data-role'), x.getAttribute('data-st'), x.getAttribute('data-dt'), x.getAttribute('data-dk'), x.getAttribute('data-go'), x.hasAttribute('data-close'), x.hasAttribute('data-add'), x.hasAttribute('data-reset'), x.hasAttribute('data-new'), x.hasAttribute('data-newrole'), x.getAttribute('data-newtask'), x.hasAttribute('data-newwho'), x.hasAttribute('data-addtask'), x.getAttribute('data-m'), x.getAttribute('data-madd'), x.getAttribute('data-mdel'), x.getAttribute('data-key'), x.tagName === 'SUMMARY'].join('|');
    const was = at && sig(at), i = same && el.querySelector('input[data-new]'), typed = i && [i.value, el.querySelector('select[data-newrole]').value], text = same ? ['[data-newtask]', '[data-newwho]', '[data-m="person"]', '[data-m="part"]'].map(q => [q, (el.querySelector(q) || {}).value]) : [];
    el.dataset.of = of; el.setAttribute('aria-label', (k ? taskName(k) + ' on ' : 'Details of ') + r.code + ' ' + r.name); el.innerHTML = drawerHtml(r, all, k); el.hidden = false; el.scrollTop = top;
    const n = el.querySelector('input[data-new]'); if (typed && n) { n.value = typed[0]; el.querySelector('select[data-newrole]').value = typed[1]; }
    text.forEach(([q, v]) => { const x = el.querySelector(q); if (x && v) x.value = v; });
    if (at) { const x = [...el.querySelectorAll('a[href],button,input,select,summary')].find(y => sig(y) === was) || el.querySelector('[data-close]'); x.focus({ preventScroll: true }); }
  };
  const trapTab = (ev, el) => {
    if (ev.key !== 'Tab' || el.hidden) return;
    const list = [...el.querySelectorAll('a[href],button,input,select,summary')].filter(x => !x.disabled && x.getClientRects().length), a = list[0], z = list[list.length - 1], on = document.activeElement;
    if (ev.shiftKey && (on === a || on === el)) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && on === z) { ev.preventDefault(); a.focus(); }
  };
  const filterHead = (th, k, label, on) => th.replace('<th data-c=', '<th class="s" data-c=').replace('</th>', '<button type="button" class="flt' + (on ? ' on' : '') + '" data-key="th:' + k + '" aria-haspopup="listbox" aria-expanded="false" aria-label="Filter by ' + label + (on ? ' (on)' : '') + '" title="Filter by ' + label + '">' + ico('flt') + '</button></th>');
  const sortBy = (key, c) => { const s = viewOf(key).sort; keep(key, { sort: !s || s.c !== c ? { c, d: 1 } : s.d > 0 ? { c, d: -1 } : null }); };
  const dateInput = (r, k, f, label) => DATEPICK.button('data-dt="' + f + '" data-dk="' + k + '" data-id="' + e(r.id) + '"', dtOf(r, k)[f], fmtDay(dtOf(r, k)[f]), (f === 's' ? 'Start' : 'Due') + ' date, ' + label + ' on ' + r.code, !loaded);
  /* the field opens the picker on both dates of that task; only the date that was changed is written */
  document.addEventListener('click', ev => {
    const b = ev.target.closest('button.dp[data-dt]'); if (!b || !loaded || !canEdit) return;
    ev.stopPropagation(); ev.preventDefault();
    const id = b.dataset.id, k = b.dataset.dk;
    const own = rows().find(r => r.id === id); if (!own) return;
    const cur = dtOf(own, k), q = v => '[data-' + v + '="' + CSS.escape(b.dataset[v]) + '"]';
    DATEPICK.open(b, { range: true, s: cur.s, d: cur.d, active: b.dataset.dt, name: b.getAttribute('aria-label').split(':')[0].replace(/^(Start|Due) date/, 'Dates'),
      find: 'button.dp' + q('dt') + q('dk') + q('id'),
      onSave: (s, d) => {
        const now = ownOf(id); let next = now;
        if (s !== cur.s) next = withDate(next, k, 's', s);
        if (d !== cur.d) next = withDate(next, k, 'd', d);
        if (next !== now) { save(id, next); redraw(); }
      } });
  }, true);
  const dateText = (r, k) => { const v = dtOf(r, k); return (v.s ? ', starts ' + fmtDay(v.s) : '') + (v.d ? ', due ' + fmtDay(v.d) : '') + (late(r, k) ? ' ' + lateMark : ''); };
  const withPlatform = (own, r, v) => {
    const next = Object.assign({}, own);
    if (v === r.platBase) delete next.platform; else next.platform = v;
    return next;
  };
  const setRole = (r, role, name) => save(r.id, withRole(ownOf(r.id), r, role, name));

  async function connect() {
    const c = window.claude;
    if (!c || !c.use) { note = 'Saved owner changes are not available in this view; showing the defaults.'; return; }
    const [store, user] = await Promise.all([c.use('db'), c.use('user')]);
    if (!store) { note = 'Saved owner changes could not be loaded; showing the defaults.'; redraw(); return; }
    db = store;
    try { canEdit = !!(user && await user.isOwner()); } catch (x) { canEdit = false; }
    note = 'Loading saved roles…'; redraw();
    const fresh = new Set();
    ['roles', 'settings', 'questions'].forEach(col => store.collection(col).onSnapshot(snap => {
      Object.keys(stored).filter(p => p.startsWith(col + '/')).forEach(p => delete stored[p]);
      snap.docs.forEach(d => { stored[col + '/' + d.id] = d.data(); });
      applyLists();
      if (!snap.metadata.fromCache) fresh.add(col);
      if (fresh.size === 3) { loaded = true; note = ''; }
      redraw();
      if (!ON && window.QA) window.QA.side();
      /* the Tags page counts follow the owner's saved tags */
      if (!ON && document.querySelector('#panel:not([hidden]) .tgpage')) { const y = window.scrollY; draw(); scrollTo(0, y); }
    }, err => { note = 'Saved owner changes stopped loading (' + (err && err.code || 'error') + ').'; loaded = false; redraw(); }));
  }

  function body(all) {
    let h = '', j = '', n = 0;
    /* sorted by a date, the journeys no longer group the rows */
    const sort = sortOf('screens'), list = all.filter(match);
    const val = {
      screen: r => codeKey(r.code), platform: r => r.platform ? platLabel(r.platform) : '', stage: r => r.p ? num(TAGS.purposes.findIndex(v => v.id === r.p)) : '',
      owner: r => ((r.team || '') + ' ' + (r.roles.signoff || '')).trim().toLowerCase(), tasks: r => { const ks = ROLES.map(([k]) => k).filter(k => hasTask(r, k)); return num(ks.filter(k => late(r, k)).length) + num(ks.length - ks.filter(k => taskDone(r, k)).length); },
      start: r => screenDates(r).s, due: r => screenDates(r).d
    };
    if (sort && val[sort.c]) list.sort(byDate(sort, val[sort.c]));
    const roleName = k => (ROLES.find(x => x[0] === k) || [, ''])[1];
    list.forEach(r => {
      n++;
      if (!sort && r.journey !== j) { j = r.journey; h += '<tr class="j"><th colspan="9">' + (canEdit ? '<label><input type="checkbox" data-selj="' + e(j) + '"' + (list.filter(y => y.journey === j).every(y => picked.has(y.id)) ? ' checked' : '') + '> ' + e(j) + '</label>' : '<span>' + e(j) + '</span>') + '</th></tr>'; }
      const when = screenDates(r);
      const goes = r.goes.length ? r.goes.map(x => link(x)).join(' ') : r.next ? link(r.next) + ' <small>next step, no click area</small>' : '<small>end of journey</small>';
      const ev = r.events.length ? r.events.map(v => '<div>' + evText(v) + '</div>').join('') + (r.evFrom === 'proposed' ? '<span class="pr">proposed</span>' : r.evFrom === 'notes' ? '<span class="pr">from screen notes</span>' : '') : '<small>none named</small>';
      const open = [...shown].some(x => x.split('|')[0] === r.code), tk = openTasks.has(r.code);
      h += '<tr class="m' + (picked.has(r.id) ? ' sel' : '') + (tk ? ' x' : '') + (open ? ' cur' : '') + '">' + (canEdit ? '<td data-c="sel"><input type="checkbox" data-sel="' + e(r.id) + '" data-code="' + e(r.code) + '" aria-label="Select ' + e(r.code + ' ' + r.name) + '"' + (picked.has(r.id) ? ' checked' : '') + '></td>' : '') + '<td data-c="screen"><div class="tree"><button type="button" class="tw" data-tk="' + e(r.code) + '" aria-expanded="' + tk + '" aria-label="' + (tk ? 'Hide' : 'Show') + ' tasks on ' + e(r.code) + '" title="' + (tk ? 'Hide tasks' : 'Show tasks') + '">' + CHEV + '</button><div>' + link(r, true) + infoBtn('data-d="' + e(r.code) + '"', r, shown.has(r.code)) + '<small>' + e(r.source) + (sort ? ' · ' + e(r.journey) : '') + '</small></div></div></td>' +
        '<td data-c="platform" data-l="Platform">' + (canEdit ? '<span class="pick">' + favicon(r.platform) + wrapping(platLabel(r.platform) || (PLATFORMS.find(x => !x[0]) || [, 'To decide'])[1], '<select class="plat" data-pl="1" data-id="' + e(r.id) + '" aria-label="Platform for ' + e(r.code) + '"' + (loaded ? '' : ' disabled') + '>' + PLATFORMS.map(([v, t]) => opt(v, t, r.platform)).join('') + '</select>') + '</span>' : (r.platform ? favicon(r.platform) + e(platLabel(r.platform)) : '<span class="todo">to decide</span>')) + '</td>' +
        '<td data-c="stage" data-l="Stage">' + TAGS.chip('p', r.p).replace(/^/, '<span class="tgrow">') + '</span><small>' + e(r.stage) + '</small></td>' +
        '<td data-c="goes" data-l="Goes to">' + goes + '</td><td data-c="events" data-l="Events">' + ev + '</td>' +
        '<td data-c="owner" data-l="Owner"><b>' + e(r.team || 'to assign') + '</b><small>Screen owner: ' + person(r.roles.signoff) + '</small>' + (r.R && r.R.length ? '<small>Does the work: ' + r.R.map(person).join(', ') + '</small>' : '') + '</td>' +
        '<td data-c="tasks" data-l="Tasks">' + taskSummary(r) + '</td>' +
        '<td data-c="start" data-l="Start">' + (when.s ? fmtDay(when.s) + '<small>' + e(roleName(when.sk)) + '</small>' : '') + '</td>' +
        '<td data-c="due" data-l="Due">' + (when.d ? fmtDay(when.d) + '<small>' + e(roleName(when.dk)) + '</small>' : '') + (when.late ? lateMark : '') + '</td>' +
        '</tr>' +
        (tk ? taskRows(r, all) : '');
    });
    return { h: h || '<tr><td colspan="9">No screen matches.</td></tr>', n };
  }
  /* small line icons for the controls, one per filter */
  const ICO = {
    j: 'M3 13V9a3 3 0 0 1 3-3h4a3 3 0 0 0 3-3M11 1l2 2-2 2M3 12.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2', k: 'M8 2 14 5 8 8 2 5ZM2 8l6 3 6-3M2 11l6 3 6-3',
    pl: 'M2 3h12v8H2ZM6 14h4M8 11v3', p: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2M8 5.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', s: 'M9 2h4v12H9M2 8h8M7 5l3 3-3 3',
    who: 'M8 2.500a2.800 2.800 0 1 0 0 5.600 2.800 2.800 0 0 0 0-5.600M2.500 14a5.500 4.500 0 0 1 11 0', role: 'M3 4h10v10H3ZM6 4V2h4v2M6 9h4M6 11.500h2',
    st: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2M5.500 8l2 2 3.500-4', due: 'M2.500 3.500h11v10h-11ZM2.500 7h11M5.500 2v3M10.500 2v3M8 9v2', start: 'M2.500 3.500h11v10h-11ZM2.500 7h11M5.500 2v3M10.500 2v3M7 9l2.500 1.500L7 12',
    open: 'M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2M6.200 6.200a1.800 1.800 0 1 1 2.600 1.600c-.6.3-.8.7-.8 1.4M8 11.400v.2', gap: 'M6.500 2.500a2.800 2.800 0 1 0 0 5.600 2.800 2.800 0 0 0 0-5.600M1.500 14a5 4.500 0 0 1 10 0M11 5l3.500 3.500M14.500 5 11 8.500',
    search: 'M7 2.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9ZM10.500 10.500 14 14', flt: 'M2 3h12L9.500 8.500V13l-3-1.500v-3Z', act: 'M9 1.500 3.500 9H8l-1 5.500L12.500 7H8Z', cols: 'M2 3h12v10H2ZM6 3v10M10 3v10', add: 'M8 3v10M3 8h10', ev: 'M2 8h3l2-5 3 10 2-5h2', first: 'M4 14V2M4 3h8l-2 3 2 3H4', type: 'M2 2h5.500L14 8.500 8.500 14 2 7.500ZM5 5v.2', area: 'M8 2 14 5 8 8 2 5ZM2 8l6 3 6-3M2 11l6 3 6-3', scr: 'M2 3h12v10H2ZM2 6h12'
  };
  const ico = k => ICO[k] ? '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="' + ICO[k] + '"/></svg>' : '';

  /* one popup list per view, for filter values, the Add filter menu and the column chooser */
  let popN = 0;
  function popover(root) {
    const id = 'regpop' + (++popN), list = document.createElement('ul');
    list.className = 'pop'; list.id = id; list.tabIndex = -1; list.hidden = true;
    root.appendChild(list);
    let spec = null, anchor = '', done = null, at = 0, typed = '', typedAt = 0;
    const btn = () => root.querySelector('[data-key="' + CSS.escape(anchor) + '"]');
    const mark = () => {
      [...list.children].forEach((li, i) => li.classList.toggle('on', i === at));
      const li = list.children[at]; if (!li) return;
      list.setAttribute('aria-activedescendant', li.id);
      /* scrollIntoView would move the whole page */
      if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop; else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight;
    };
    const place = () => {
      const b = btn(); if (!b) return;
      const r = b.getBoundingClientRect(), o = root.getBoundingClientRect(), width = list.offsetWidth;
      const below = window.innerHeight - r.bottom - 14, above = r.top - 14, up = below < 220 && above > below;
      list.style.maxHeight = Math.max(80, Math.min(420, up ? above : below)) + 'px';
      list.style.top = (up ? r.top - o.top - list.offsetHeight - 4 : r.bottom - o.top + 4) + 'px';
      list.style.left = (Math.max(8, Math.min(r.left, document.documentElement.clientWidth - width - 8)) - o.left) + 'px';
      b.setAttribute('aria-expanded', 'true');
    };
    const draw = () => {
      if (!spec) return;
      if (!btn()) { /* the table with that heading is gone: the list moves to the filter's pill and stays open */
        anchor = 'pill:' + anchor.split(':')[1]; if (!btn()) return close(false); }
      const s = spec(), top = list.scrollTop;
      list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', s.label);
      if (s.multi) list.setAttribute('aria-multiselectable', 'true'); else list.removeAttribute('aria-multiselectable');
      list.innerHTML = s.items.map((x, i) => '<li role="option" id="' + id + '-' + i + '" aria-selected="' + !!x.on + '"' + (x.sep ? ' class="sep"' : '') + '>' +
        (s.multi ? '<span class="tick" aria-hidden="true">' + (x.on ? '✓' : '') + '</span>' : '') + (x.icon || '') + '<span>' + e(x.l) + '</span></li>').join('') || '<li class="none">Nothing to choose</li>';
      at = Math.min(at, Math.max(0, s.items.length - 1)); place(); list.scrollTop = top; mark();
    };
    const close = focus => {
      if (!spec) return;
      const b = btn(), after = done; spec = null; done = null; list.hidden = true;
      if (b) b.setAttribute('aria-expanded', 'false');
      if (focus && b) b.focus();
      if (after) after(focus);
    };
    const open = (key, make, onClose) => {
      const same = spec && anchor === key; close(false); if (same) return;
      anchor = key; spec = make; done = onClose || null; list.hidden = false; list.scrollTop = 0;
      const s = make(); at = Math.max(0, s.items.findIndex(x => x.on));
      draw(); list.focus({ preventScroll: true });
    };
    const choose = i => {
      const s = spec && spec(), x = s && s.items[i]; if (!x) return;
      at = i; s.pick(x.v); if (s.multi) draw();
    };
    list.addEventListener('mousedown', ev => ev.preventDefault());
    list.addEventListener('click', ev => { const li = ev.target.closest('li[role]'); if (li) choose([...list.children].indexOf(li)); });
    list.addEventListener('keydown', ev => {
      ev.stopPropagation();
      const last = list.children.length - 1, k = ev.key;
      if (k === 'Tab') return close(true);
      if (k === 'Escape') { ev.preventDefault(); return close(true); }
      if (k === 'Enter' || k === ' ') { ev.preventDefault(); return choose(at); }
      if (k === 'ArrowDown') at = Math.min(last, at + 1);
      else if (k === 'ArrowUp') at = Math.max(0, at - 1);
      else if (k === 'Home') at = 0;
      else if (k === 'End') at = last;
      else if (k.length === 1) {
        /* typing jumps to the next entry that starts with what was typed */
        typed = (Date.now() - typedAt > 700 ? '' : typed) + k.toLowerCase(); typedAt = Date.now();
        const all = spec().items.map(x => x.l.toLowerCase()), from = typed.length > 1 ? at : at + 1;
        const hit = all.map((t, i) => (from + i) % all.length).find(i => all[i].startsWith(typed));
        if (hit === undefined) return;
        at = hit;
      } else return;
      ev.preventDefault(); mark();
    });
    list.addEventListener('focusout', ev => { if (ev.relatedTarget !== btn()) close(false); });
    root.addEventListener('mousedown', ev => { const b = ev.target.closest('[data-key]'); if (b && spec) ev.preventDefault(); });
    return { open, close, draw, isOpen: key => !!spec && anchor === key };
  }

  /* leaving the calendar, by Tab or a click elsewhere, closes it */
  let openedCal = null;
  ['pointerdown', 'focusin'].forEach(t => document.addEventListener(t, ev => { if (openedCal && !openedCal.box.contains(ev.target)) openedCal.close(false, ev.type === 'pointerdown'); }, true));
  addEventListener('resize', () => { if (openedCal && !openedCal.box.hidden) openedCal.place(); });

  /* a month to pick a period from: the first day clicked starts it, the second ends it */
  function calendar(root) {
    const box = document.createElement('div');
    box.className = 'cal'; box.hidden = true; box.setAttribute('role', 'dialog'); box.tabIndex = -1; /* a click on its text keeps the focus, so Escape still works */
    root.appendChild(box);
    let anchor = '', month = '', at = '', from = '', to = '', first = '', hover = '', save = null, done = null;
    const day = v => new Date(v + 'T12:00');
    const move = (v, n) => { const d = day(v); d.setDate(d.getDate() + n); return iso(d); };
    const shift = (v, n) => { const d = day(v), want = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(want, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); };
    const inside = v => { const a = first || from, b = first ? hover || first : to; return !!a && v >= (a < b ? a : b) && v <= (a < b ? b : a); };
    const paint = () => box.querySelectorAll('[data-day]').forEach(x => { x.classList.toggle('in', inside(x.dataset.day)); x.setAttribute('aria-pressed', inside(x.dataset.day)); });
    const draw = focusDay => {
      const m = day(month), lead = (new Date(m.getFullYear(), m.getMonth(), 1).getDay() + 6) % 7, size = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      const title = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      let days = '';
      for (let i = 0; i < lead; i++) days += '<span></span>';
      for (let n = 1; n <= size; n++) {
        const v = month.slice(0, 8) + String(n).padStart(2, '0');
        days += '<button type="button" data-day="' + v + '" tabindex="' + (v === at ? 0 : -1) + '"' + (v === today() ? ' class="now" aria-current="date"' : '') + ' aria-label="' + day(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '">' + n + '</button>';
      }
      box.innerHTML = '<div class="top"><button type="button" data-month="-1" aria-label="Previous month">‹</button><b aria-live="polite">' + title + '</b><button type="button" data-month="1" aria-label="Next month">›</button></div>' +
        '<div class="grid">' + ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => '<i aria-hidden="true">' + d + '</i>').join('') + days + '</div>' +
        '<p aria-live="polite">' + (first ? 'From ' + fmtDay(first) + '. Now pick the last day.' : 'Pick the first day of the period.') + '</p>';
      paint();
      if (focusDay) { const b = box.querySelector('[data-day="' + at + '"]'); if (b) b.focus({ preventScroll: true }); }
    };
    const place = () => {
      const b = root.querySelector('[data-key="' + CSS.escape(anchor) + '"]'); if (!b) return;
      const r = b.getBoundingClientRect(), o = root.getBoundingClientRect(), below = window.innerHeight - r.bottom - 10;
      /* above the button only when it fits there and not below */
      const up = below < box.offsetHeight && r.top > box.offsetHeight + 10;
      box.style.top = (up ? r.top - o.top - box.offsetHeight - 4 : r.bottom - o.top + 4) + 'px';
      box.style.left = (Math.max(8, Math.min(r.left, document.documentElement.clientWidth - box.offsetWidth - 8)) - o.left) + 'px';
    };
    const close = (focus, midClick) => {
      if (box.hidden) return;
      box.hidden = true; const after = done; done = null; save = null;
      if (focus) { const b = root.querySelector('[data-key="' + CSS.escape(anchor) + '"]'); if (b) b.focus({ preventScroll: true }); }
      if (after) { if (midClick) document.addEventListener('pointerup', () => setTimeout(after, 0), { once: true }); else after(); }
    };
    const pick = v => {
      if (!first) { first = v; hover = v; at = v; draw(true); return; }
      const a = first < v ? first : v, b = first < v ? v : first, use = save;
      done = null; close(false); use(a, b);
      const btn = root.querySelector('[data-key="' + CSS.escape(anchor) + '"]'); if (btn) btn.focus({ preventScroll: true });
    };
    box.addEventListener('click', ev => {
      const m = ev.target.closest('[data-month]'), d = ev.target.closest('[data-day]');
      ev.stopPropagation();
      if (m) { month = shift(month, +m.dataset.month).slice(0, 8) + '01'; at = month; draw(); place(); box.querySelector('[data-month="' + m.dataset.month + '"]').focus({ preventScroll: true }); }
      if (d) pick(d.dataset.day);
    });
    box.addEventListener('mouseover', ev => { const d = ev.target.closest('[data-day]'); if (d && first) { hover = d.dataset.day; paint(); } });
    box.addEventListener('keydown', ev => {
      ev.stopPropagation();
      if (ev.key === 'Escape') { ev.preventDefault(); return close(true); }
      if (ev.key === 'Tab') { /* Tab goes round inside the calendar */
        const stops = [...box.querySelectorAll('button:not([tabindex="-1"])')], i = stops.indexOf(document.activeElement);
        ev.preventDefault(); stops[(i + (ev.shiftKey ? (i < 0 ? 0 : -1) : 1) + stops.length) % stops.length].focus({ preventScroll: true }); return;
      }
      const d = ev.target.closest('[data-day]'); if (!d) return;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key], page = { PageUp: -1, PageDown: 1 }[ev.key];
      if (!step && !page) return;
      ev.preventDefault();
      at = step ? move(d.dataset.day, step) : shift(d.dataset.day, page); hover = at;
      if (at.slice(0, 7) !== month.slice(0, 7)) { month = at.slice(0, 8) + '01'; draw(true); place(); } else { box.querySelectorAll('[data-day]').forEach(x => { x.tabIndex = x.dataset.day === at ? 0 : -1; }); box.querySelector('[data-day="' + at + '"]').focus({ preventScroll: true }); paint(); }
    });
    return {
      open(key, label, range, use, after) {
        anchor = key; save = use; done = after; first = ''; hover = '';
        from = range ? range[1] : ''; to = range ? range[2] : ''; at = from || today(); month = at.slice(0, 8) + '01';
         openedCal = { box, close, place }; box.setAttribute('aria-label', label + ': pick a period'); box.hidden = false; draw(); place(); draw(true);
      },
      close
    };
  }

  /* defs: {k, label, options() -> [[value, label]], icon(value), none, toggle, fixed}. get(k) is a list of values, or true/false for a toggle */
  function filterBar(root, host, cfg) {
    const pop = popover(root), added = new Set();
    const defs = () => cfg.defs().filter(d => !d.hidden);
    const on = d => d.toggle ? !!cfg.get(d.k) : cfg.get(d.k).length > 0;
    let list = VIEWS[cfg.key] && Array.isArray(VIEWS[cfg.key].pills) ? strings(VIEWS[cfg.key].pills) : cfg.initial.slice();
    const listed = k => { if (!list.includes(k)) { list.push(k); keep(cfg.key, { pills: list }); } };
    const unlist = k => { added.delete(k); list = list.filter(x => x !== k); keep(cfg.key, { pills: list }); };
    const shownDefs = () => {
      const all = defs(), fixed = all.filter(d => d.fixed);
      all.forEach(d => { if (!d.fixed && on(d)) listed(d.k); });
      return [...fixed, ...list.map(k => all.find(d => d.k === k)).filter(d => d && !d.fixed)];
    };
    const render = () => {
      const at = document.activeElement && host.contains(document.activeElement) ? document.activeElement.dataset.key : null;
      const cols = cfg.columns && cfg.columns();
      host.innerHTML = shownDefs().map(d => {
        let face = ico(d.k) + e(d.label);
        if (!d.toggle) {
          const chosen = cfg.get(d.k), names = new Map(d.options()), labels = chosen.map(v => names.get(v) || periodName(v) || v);
          const icons = d.icon ? chosen.slice(0, 3).map(d.icon).join('') : '';
          face = ico(d.k) + '<span class="k">' + e(d.label) + ':</span> ' + icons + '<span class="v">' + e(labels.slice(0, 2).join(', ') || d.none) + '</span>' + (labels.length > 2 ? '<span class="more">+' + (labels.length - 2) + '</span>' : '');
        }
        return '<span class="pill' + (on(d) ? ' set' : '') + '">' + (d.toggle ? '<span class="t">' + face + '</span>' : '<button type="button" class="t" data-key="pill:' + d.k + '" aria-haspopup="listbox" aria-expanded="' + pop.isOpen('pill:' + d.k) + '"' + (cfg.get(d.k).length ? ' title="' + e(cfg.get(d.k).map(v => new Map(d.options()).get(v) || periodName(v) || v).join(', ')) + '"' : '') + '>' + face + '</button>') +
          (d.fixed ? '' : '<button type="button" class="x" data-key="x:' + d.k + '" aria-label="Remove ' + e(d.label) + ' filter">×</button>') + '</span>';
      }).join('') +
        (defs().some(d => !shownDefs().includes(d)) ? '<button type="button" class="add" data-key="add" aria-haspopup="listbox" aria-expanded="' + pop.isOpen('add') + '">' + ico('add') + 'Add filter</button>' : '') +
        (defs().some(d => !d.fixed && on(d)) ? '<button type="button" class="clear" data-key="clear">Clear filters</button>' : '') +
        (cols ? '<button type="button" class="cols" data-key="cols" aria-haspopup="listbox" aria-expanded="' + pop.isOpen('cols') + '">' + ico('cols') + 'Columns' + (cols.off.length ? ' <span class="more">' + cols.off.length + ' hidden</span>' : '') + '</button>' : '');
      if (at) { const el = host.querySelector('[data-key="' + CSS.escape(at) + '"]') || host.querySelector('[data-key]'); if (el) el.focus({ preventScroll: true }); }
      pop.draw();
    };
    const drop = k => { unlist(k); const d = defs().find(y => y.k === k); if (d && on(d)) cfg.set(k, d.toggle ? false : []); };
    const cal = calendar(root);
    const values = (k, from) => {
      const key = from || 'pill:' + k; cal.close(false);
      pop.open(key, () => {
        const d = defs().find(y => y.k === k), chosen = cfg.get(k);
        const range = d.range && chosen.find(period);
        return { label: d.label, multi: true, pick: v => {
            if (v === 'period') { /* the list makes way for the calendar; the pill stays meanwhile */
              const fresh = added.has(k); added.delete(k); pop.close(false); listed(k); if (fresh) added.add(k); render();
              cal.open(key, d.label, range && period(range), (from, to) => { cfg.set(k, [...cfg.get(k).filter(x => !period(x)), 'r:' + from + ':' + to]); cfg.changed(); },
                () => { if (!d.fixed && added.has(k) && !on(defs().find(y => y.k === k))) { unlist(k); render(); } });
              return;
            }
            cfg.set(k, v === null ? [] : chosen.includes(v) ? chosen.filter(x => x !== v) : [...chosen, v]); cfg.changed(); },
          items: [{ v: null, l: d.none, on: !chosen.length }, ...d.options().map(([v, l]) => ({ v, l, on: chosen.includes(v), icon: d.icon ? d.icon(v) : '' })),
            ...(d.range ? [...(range ? [{ v: range, l: periodName(range), on: true }] : []), { v: 'period', l: range ? 'Change the period…' : 'Pick a period…', sep: true, icon: ico('due') }] : [])] };
      }, () => { /* a filter added and left empty goes away again */
        const d = defs().find(y => y.k === k); if (d && !d.fixed && added.has(k) && !on(d)) { unlist(k); const had = document.activeElement && document.activeElement.dataset.key === key; render(); if (had) { const a = host.querySelector('[data-key="add"]'); if (a) a.focus(); } }
      });
    };
    root.addEventListener('click', ev => {
      const th = ev.target.closest('th button[data-key]'); if (th) values(th.dataset.key.split(':')[1], th.dataset.key);
    });
    host.addEventListener('click', ev => {
      const b = ev.target.closest('button[data-key]'); if (!b) return;
      const [kind, k] = b.dataset.key.split(':');
      if (kind === 'pill') values(k);
      else if (kind === 'x') { pop.close(false); cal.close(false); drop(k); cfg.changed(); const a = host.querySelector('[data-key="add"]'); if (a) a.focus(); }
      else if (kind === 'clear') { pop.close(false); cal.close(false); defs().forEach(d => { if (!d.fixed) drop(d.k); }); list = cfg.initial.slice(); keep(cfg.key, { pills: list }); cfg.changed(); const a = host.querySelector('[data-key="add"]'); if (a) a.focus(); }
      else if (kind === 'add') pop.open('add', () => ({ label: 'Add filter', multi: false, items: defs().filter(d => !shownDefs().includes(d)).map(d => ({ v: d.k, l: d.label, icon: ico(d.k) })),
        pick: v => {
          const d = defs().find(y => y.k === v); pop.close(false);
          if (d.toggle) { listed(v); cfg.set(v, true); cfg.changed(); const x = host.querySelector('[data-key="x:' + v + '"]'); if (x) x.focus(); }
          else { added.add(v); listed(v); render(); values(v); }
        } }));
      else pop.open('cols', () => {
        const c = cfg.columns();
        return { label: 'Columns', multi: true, pick: v => { if (v === null) c.reset(); else c.toggle(v); render(); },
          items: [...c.list.map(([v, l]) => ({ v, l, on: !c.off.includes(v) })), { v: null, l: 'Reset columns and widths', sep: true }] };
      });
    });
    return { render, reset: () => { added.clear(); pop.close(false); cal.close(false); } };
  }

  /* Hides the chosen columns and sets the widths. Cells carry data-c; defaults are percentages. Dragging a column edge, or the arrow keys on it, resizes. */
  function columns(table, key, defaults) {
    /* the order the columns were dragged into comes first: widths are then set in that order */
    table.dataset.ck = key; table.redoColumns = () => columns(table, key, defaults);
    if (window.COLORDER) COLORDER.apply(table);
    const view = viewOf(key), head = [...table.querySelectorAll(':scope>thead th')];
    table.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('off', view.off.includes(x.dataset.c)));
    const ths = head.filter(th => !view.off.includes(th.dataset.c)), ids = ths.map(th => th.dataset.c);
    table.querySelectorAll('[colspan]').forEach(x => { x.colSpan = ths.length; });
    const onHandle = document.activeElement && document.activeElement.classList.contains('rz') && table.contains(document.activeElement) ? document.activeElement.parentElement.dataset.c : null;
    const group = table.querySelector('colgroup'); group.innerHTML = ids.map(() => '<col>').join('');
    const total = ids.reduce((n, c) => n + defaults[c], 0);
    let px = null;
    const apply = () => {
      if (!px) { [...group.children].forEach((col, i) => { col.style.width = (defaults[ids[i]] / total * 100) + '%'; }); table.style.width = ''; return; }
      /* narrowed columns never leave the table short of the page: the last one takes up the rest */
      const sum = px.reduce((a, b) => a + b, 0), spare = Math.max(0, table.parentElement.clientWidth - 2 - sum);
      [...group.children].forEach((col, i) => { col.style.width = px[i] + (i === px.length - 1 ? spare : 0) + 'px'; });
      table.style.width = sum + spare + 'px';
    };
    if (ids.some(c => view.w[c])) { const room = table.parentElement.clientWidth || 1000; px = ids.map(c => view.w[c] || Math.round(defaults[c] / total * room)); }
    apply();
    const measure = () => { if (!px) px = ths.map(th => Math.round(th.getBoundingClientRect().width)); };
    const store = () => { const w = Object.assign({}, viewOf(key).w); ids.forEach((c, i) => { w[c] = px[i]; }); keep(key, { w }); };
    const set = (i, n) => { px[i] = Math.max(60, Math.min(900, Math.round(n))); apply(); };
    ths.forEach((th, i) => {
      const old = th.querySelector('.rz'); if (old) old.remove();
      if (th.dataset.c === 'more' || th.dataset.c === 'sel') return;
      const h = document.createElement('span');
      h.className = 'rz'; h.tabIndex = 0; h.setAttribute('role', 'separator'); h.setAttribute('aria-orientation', 'vertical'); h.setAttribute('aria-label', 'Resize ' + th.textContent.trim() + ' column');
      h.title = 'Drag to resize. Double-click to reset the widths.';
      th.appendChild(h);
      h.addEventListener('pointerdown', ev => {
        ev.preventDefault(); measure();
        const x = ev.clientX, start = px[i];
        const move = m => set(i, start + m.clientX - x), up = () => { h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); store(); };
        try { h.setPointerCapture(ev.pointerId); } catch (x2) {}
        h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
      });
      h.addEventListener('keydown', ev => {
        const d = ev.key === 'ArrowLeft' ? -16 : ev.key === 'ArrowRight' ? 16 : 0; if (!d) return;
        ev.preventDefault(); ev.stopPropagation(); measure(); set(i, px[i] + d); store();
      });
      h.addEventListener('dblclick', () => { keep(key, { w: {} }); px = null; apply(); });
      h.addEventListener('click', ev => ev.stopPropagation());
      if (onHandle === th.dataset.c) h.focus({ preventScroll: true });
    });
  }
  const colApi = (key, list, redo) => ({ list, off: viewOf(key).off,
    toggle: c => { const off = viewOf(key).off; keep(key, { off: off.includes(c) ? off.filter(x => x !== c) : [...off, c] }); redo(); },
    reset: () => { keep(key, { off: [], w: {} }); if (window.COLORDER) COLORDER.reset(key); redo(); } });

  /* Tasks: what people own, one row per action. The names are remembered in this browser.
     Each filter takes several values; none chosen means all (for people, the overview). */
  let mine_ = [];
  const T = { type: [], st: ['todo', 'doing'], act: [], j: [], k: [], p: [], s: [], pl: [], ev: [], due: [], start: [], open: false, gap: false };
  { const f = viewOf('tasks').f; if (f) Object.keys(T).forEach(k => { T[k] = Array.isArray(T[k]) ? strings(f[k]) : f[k] === true; }); }
  let tq = '', tqWait = 0;
  /* Tasks has two tabs: the task list ('') and each person's progress ('people', address #people) */
  let tasksTab = '';
  const TASK_TABS = [['', 'Task list', 'Every task: who does it, its status and dates'], ['people', 'By person', 'How much each person has to do']];
  const taskTabs = () => '<p class="teams etabs ttabs" role="group" aria-label="What to show">' + TASK_TABS.map(([v, l, d]) => '<button type="button" class="pb" data-ttab="' + v + '" aria-pressed="' + (tasksTab === v) + '"><b>' + l + '</b><span>' + d + '</span></button>').join('') + '</p>';
  const ownerGap = r => !r.roles.signoff || PARTS.some(([k]) => r.st[k] !== 'na' && used(r, k) && !r.roles[k]);
  const screenOk = r => has(T.j, r.journey) && has(T.k, r.slice) && has(T.p, r.p) && has(T.pl, r.platform || 'none') && (!T.ev.length || r.events.some(v => T.ev.includes(v))) &&
    (!T.open || r.questions.length) && (!T.gap || ownerGap(r)) && (!tq || [r.code, r.name, r.id, r.team, r.purpose, r.stage, r.events.join(' ')].join(' ').toLowerCase().includes(tq.toLowerCase()));
  const taskOpen = new Set();
  /* Tasks also lists work that is not one screen's: Mixpanel developer work by team, and open questions.
     What the owner sets for a team's work is saved in settings/mptasks; a question is edited in Questions. */
  const TYPES = [['track', 'Event tracking'], ['question', 'Question'], ['screen', 'Screen']];
  const TYPE_ICO = { screen: 'M2 3h12v8H2zM6 14h4M8 11v3', track: 'M2 13h12M4 11V7M8 11V3M12 11V9', question: 'M5.5 6a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M8 12.500v.500' };
  const typeCell = t => '<span class="ty"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="' + TYPE_ICO[t] + '"/></svg>' + TYPES.find(x => x[0] === t)[1] + '</span>';
  /* shaped like a screen row where dates and lateness are concerned, with one part called x */
  const asRow = (s, d, st) => ({ dt: { x: { s: isDay(s) ? s : '', d: isDay(d) ? d : '' } }, st: { x: st }, roles: {} });
  const areaName = a => R.slices[a] ? R.slices[a].name : a;
  const otherTasks = () => {
    const out = [];
    const P = window.PLAN;
    (P && P.tracking ? P.tracking() : []).forEach(t => {
      const own = P.taskState(t.id);
      out.push({ type: 'track', key: 'task:' + t.id, t, title: t.title, l: t.stepName, act: t.step, n: own.owner, st: own.st, r: asRow(own.s, own.d, own.st), events: t.events.map(v => v.e) });
    });
    (window.QA && window.QA.taskItems ? window.QA.taskItems() : []).forEach(q => {
      out.push({ type: 'question', key: 'q:' + q.id, q, title: 'Q' + q.n + ' ' + q.text, l: 'Answer', act: 'ans', n: q.owner, st: '', r: asRow('', q.due, ''), events: [] });
    });
    return out;
  };
  /* a filter that only screens can satisfy leaves the other work out */
  const otherOk = t => has(T.type, t.type) && has(T.act, t.act) && !T.j.length && !T.k.length && !T.p.length && !T.open &&
    (!T.pl.length || (t.type === 'track' && T.pl.includes('mixpanel') && (t.t.id === 'mixpanel' || t.t.events.some(v => String(v.to).includes('Mixpanel'))))) && (!T.ev.length || t.events.some(v => T.ev.includes(v))) && (!T.gap || !t.n) &&
    dated(t.r, 'x', T.due, T.start) && (!tq || [t.title, t.n, t.events.join(' ')].join(' ').toLowerCase().includes(tq.toLowerCase()));
  const shutGroups = new Set(viewOf('tasks').shut);
  try { const was = localStorage.getItem('lumion-me') || ''; mine_ = was.startsWith('[') ? JSON.parse(was).map(String) : was ? [was] : []; } catch (x) {}
  const tasksHash = () => '#tasks' + (mine_.length ? '=' + mine_.map(encodeURIComponent).join(',') : '');
  const remember = list => { mine_ = list; try { localStorage.setItem('lumion-me', JSON.stringify(list)); history.replaceState(null, '', tasksHash()); } catch (x) {} };
  /* a screen shared by several journeys is one task */
  const tasksOf = all => {
    const seen = new Set(), out = [];
    all.forEach(r => { if (seen.has(r.id)) return; seen.add(r.id);
      PARTS.forEach(([k, l]) => { const n = r.roles[k]; if (n && r.st[k] !== 'na') out.push({ r, k, l, n, st: r.st[k] }); }); });
    return out;
  };
  const signsOf = (all, n) => { const seen = new Set(); return all.filter(r => r.roles.signoff === n && !seen.has(r.id) && seen.add(r.id)); };
  const ready = r => { const live = PARTS.filter(([k]) => r.st[k] !== 'na' && used(r, k)); return live.length > 0 && live.every(([k]) => r.st[k] === 'done'); };
  const count = list => ['', 'doing', 'done'].map(v => list.filter(t => t.st === v).length);
  /* what one tracking task holds; every event and screen in it is a link, and each of those links back here */
  function trackDetail(t) {
    const P = window.PLAN, byCode = {}; rows().forEach(r => { byCode[r.code] = r; });
    const chip = c => byCode[c] ? link(byCode[c]) : '<code>' + e(c) + '</code>';
    const screens = v => v.codes.length ? ' <span class="mut">on</span> ' + v.codes.slice(0, 3).map(chip).join(' ') + (v.codes.length > 3 ? ' <details class="inl" data-d="t-' + e(v.key) + '"><summary>' + (v.codes.length - 3) + ' more</summary>' + v.codes.slice(3).map(chip).join(' ') + '</details>' : '') : '';
    const list = a => '<ul>' + a.map(v => '<li>' + P.eventLink(v) + ' <span class="mut">to ' + e(v.to || 'not set') + '</span>' + screens(v) + '</li>').join('') + '</ul>';
    const qs = (window.QDATA ? window.QDATA.questions : []).filter(q => t.questions.includes(q.id));
    const answered = id => !!(window.QA && window.QA.isAnswered(id));
    const own = P.taskState(t.id).owner, item = otherTasks().find(x => x.key === 'task:' + t.id);
    const outside = item && (mine_.length && !mine_.includes(own) || !otherOk(item) || T.st.length && !T.st.includes(item.st || 'todo'));
    const who = canEdit ? '<select data-mo="' + e(t.id) + '" aria-label="' + e('Owner of ' + t.title) + '"' + (loaded ? '' : ' disabled') + '>' + opt('', 'to assign', own) + uniq([...everyone(rows()), own]).filter(Boolean).map(v => opt(v, v, own)).join('') + '</select>' : person(own);
    let h = (outside ? '<p class="pr">Shown because you opened it. It does not match your filters.</p>' : '') + '<p><b>Owner:</b> ' + who + ' ' + P.copyBtn('task-' + t.id) + '</p>' + (t.about ? '<p>' + e(t.about) + '</p>' : '');
    if (t.step === 'build') h += '<p><b>' + t.events.length + ' events</b>, for every tool they go to. ' + P.to('built-' + t.id, 'See them in Event tracking') +
      (t.events.some(v => String(v.to).includes('Mixpanel')) ? ' · ' + P.to('mp-' + t.id, 'Mixpanel next steps') : '') + '</p>' + list(t.events);
    if (t.tab) h += '<p>' + P.to(t.tab, 'Open the ' + { mp: 'Mixpanel', ga: 'GA4', hs: 'HubSpot' }[t.tab] + ' tab in Event tracking') + '</p>';
    if (t.funnel) h += '<p><b>Funnel events it uses</b> (each is built in its own task):</p>' + list(t.uses);
    if (qs.length) h += '<p><b>Waits on these questions</b></p><ul>' + qs.map(q => '<li>' + P.to(q.id, 'Q' + +q.id.slice(1)) + ' ' + (answered(q.id) ? '<span class="pr">answered</span> ' : '') + e(q.text) + '</li>').join('') + '</ul>';
    return h;
  }
  const bubbleFor = v => v ? bubble(v) : '';
  const openLists = root => [...root.querySelectorAll('details[data-d][open]')].map(d => d.dataset.d);
  const reopenLists = (root, keys) => (keys || []).forEach(k => { const d = root.querySelector('details[data-d="' + CSS.escape(k) + '"]'); if (d) d.open = true; });
  function drawTasks() {
    const $ = id => document.getElementById(id);
    $('panel').hidden = false; $('screen').hidden = true; $('side').hidden = true; if (window.hidePrev) hidePrev();
    document.querySelector('main').classList.add('wide', 'mapmode');
    ['prev', 'next', 'all'].forEach(i => $(i).hidden = true);
    if ($('copy')) $('copy').hidden = true; if ($('onmap')) $('onmap').hidden = true;
    $('title').textContent = 'Tasks'; $('back').hidden = !hist.length;
    $('panel').innerHTML = '<div class="reg">' + taskTabs() + '<div class="reg-f"><span class="q">' + ico('search') + '<input type="search" data-f="q" placeholder="Search code, name, event" size="28" aria-label="Search tasks" value="' + e(tq) + '"></span><span class="pills"></span></div><p class="reg-s" aria-live="polite"></p><div class="reg-t"></div><div class="reg-shade" data-close></div><aside class="reg-d" role="dialog" aria-modal="true" tabindex="-1" hidden></aside></div>';
    const root = $('panel').firstElementChild, box = root.querySelector('.reg-t'), side = root.querySelector('.reg-d');
    const many = () => mine_.length !== 1;
    const cols = () => [['type', 'Type'], ['action', 'Action'], ...(many() ? [['owner', 'Owner']] : []), ['journey', 'Journey'], ['platform', 'Platform'], ['status', 'Status'], ['start', 'Start'], ['due', 'Due']];
    const WIDTHS = { screen: 24, type: 10, action: 11, owner: 11, journey: 14, platform: 13, status: 13, start: 10, due: 11 };
    /* only the actions the chosen types of work have; one already ticked stays, so it can be unticked */
    const acts = () => {
      const want = t => !T.type.length || T.type.includes(t);
      const steps = window.PLAN ? window.PLAN.STEPS : [];
      return [...PARTS, ['signoff', 'Sign off'], ['ans', 'Answer'], ...steps].filter(([k]) => T.act.includes(k) || (steps.some(x => x[0] === k) ? want('track') : k === 'ans' ? want('question') : want('screen')));
    };
    const fb = filterBar(root, root.querySelector('.pills'), {
      key: 'tasks', initial: ['type', 'st', 'act', 'due'],
      defs: () => {
        const all = rows();
        return [
          { k: 'who', label: 'Owner', none: 'everyone', fixed: true, icon: bubbleFor, options: () => uniq([...everyone(all), ...otherTasks().map(t => t.n), ...mine_]).filter(Boolean).map(n => [n, n]) },
          { k: 'type', label: 'Type', none: 'any', options: () => TYPES },
          { k: 'st', label: 'Status', none: 'any', options: () => [['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done'], ['na', 'Not needed']] },
          { k: 'act', label: 'Action', none: 'any', options: acts },
          { k: 'due', label: 'Due', none: 'any', range: true, options: () => DUE },
          { k: 'start', label: 'Start', none: 'any', range: true, options: () => START },
          { k: 'j', label: 'Journey', none: 'any', options: () => uniq(all.map(r => r.journey)).map(v => [v, v]) },
          { k: 'k', label: 'Slice', none: 'any', options: () => Object.keys(R.slices).map(k => [k, k + '. ' + R.slices[k].name]) },
          { k: 'pl', label: 'Platform', none: 'any', icon: v => favicon(v), options: () => PLATFORMS.map(([v, t]) => [v || 'none', t]) },
          { k: 'p', label: 'Purpose', none: 'any', options: () => TAGS.purposes.map(v => [v.id, v.label]) },
          { k: 'ev', label: 'Events', none: 'any', options: () => uniq(all.flatMap(r => r.events)).sort().map(v => [v, v]) },
          { k: 'open', label: 'Has open questions', toggle: true },
          { k: 'gap', label: 'Owner missing', toggle: true }
        ];
      },
      get: k => k === 'who' ? mine_ : T[k],
      set: (k, v) => { if (k === 'who') remember(v); else T[k] = v; },
      changed: () => { keep('tasks', { f: T }); fill(); },
      /* the column chooser belongs to the task list */
      columns: () => tasksTab === 'people' ? null : colApi('tasks', cols(), () => fill())
    });
    const fill = () => {
      hidePv();
      const all = rows(), tasks = tasksOf(all), extra = otherTasks(), names = uniq([...everyone(all), ...extra.map(t => t.n)]).filter(Boolean);
      /* remember the row and control in focus, and anything half typed in an opened Details */
      const ctl = 'a[href],button,input,select';
      const at = document.activeElement && box.contains(document.activeElement) ? document.activeElement : null;
      const groups = () => [...box.querySelectorAll('tr[data-key]')].map(t => ({ key: t.dataset.key, list: [...t.querySelectorAll(ctl)] }));
      const sig = el => [el.tagName, el.getAttribute('data-ts'), el.getAttribute('data-role'), el.getAttribute('data-st'), el.getAttribute('data-more'), el.getAttribute('data-go'), el.getAttribute('data-dt'), el.getAttribute('data-dk'), el.getAttribute('data-sort')].join('|');
      const headAt = at && at.closest('thead') ? (at.dataset.key ? '[data-key="' + at.dataset.key + '"]' : at.dataset.sort ? '[data-sort="' + at.dataset.sort + '"]' : '') : '';
      const { scrollLeft: left = 0, scrollTop: top = 0 } = box.querySelector('.reg-w') || {};
      const before = at ? groups() : [], gi = before.findIndex(g => g.list.includes(at)), ci = gi < 0 ? -1 : before[gi].list.indexOf(at);
      const pick0 = at && at.dataset.pick, was = at && sig(at), caret = at && at.type === 'text' ? [at.selectionStart, at.selectionEnd] : null;
      if (loaded) T.act = T.act.filter(x => acts().some(([k]) => k === x));
      root.querySelector('.reg-s').textContent = status();
      const where = r => r.platform ? favicon(r.platform) + e(platLabel(r.platform)) : '<span class="todo">to decide</span>';
      let h = '';
      const who = mine_.length ? mine_ : names;
      /* everything but the status filter, so the counts stay complete */
      const pickTask = t => has(T.type, 'screen') && has(T.act, t.k) && screenOk(t.r) && dated(t.r, t.k, T.due, T.start);
      /* work with no owner yet shows when no person is picked */
      const extraF = extra.filter(t => (!mine_.length || mine_.includes(t.n)) && otherOk(t));
      const own = tasks.filter(t => who.includes(t.n)), so = who.flatMap(n => signsOf(all, n).map(r => ({ r, k: 'signoff', l: 'Sign off', n, ready: ready(r) })));
      const ownF = own.filter(pickTask), soF = so.filter(pickTask);
      if (tasksTab === 'people') {
        const rowsOf = who.map(n => {
          const mineNow = [...ownF, ...extraF].filter(t => t.n === n), c = count(mineNow), signed = soF.filter(t => t.n === n);
          return { n, todo: c[0], doing: c[1], done: c[2], signs: signed.length, over: mineNow.filter(t => late(t.r, t.k || 'x')).length + signed.filter(t => late(t.r, 'signoff')).length };
        }).filter(x => x.todo + x.doing + x.done + x.signs);
        const sort = sortOf('sum');
        if (sort) rowsOf.sort(byDate(sort, x => sort.c === 'person' ? x.n.toLowerCase() : num(x[sort.c])));
        h = rowsOf.length ? '<table class="sum"><thead><tr>' + [['person', 'Person'], ['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done'], ['signs', 'Signs off'], ['over', 'Overdue']].map(([c, l]) => c === 'person' ? filterHead(sortHead('sum', c, l), 'who:sum', 'person', mine_.length > 0) : sortHead('sum', c, l)).join('') + '</tr></thead><tbody>' +
          rowsOf.map(x => '<tr><td><button type="button" data-pick="' + e(x.n) + '">' + person(x.n) + '</button></td><td data-l="To do">' + x.todo + '</td><td data-l="In progress">' + x.doing + '</td><td data-l="Done">' + x.done + '</td><td data-l="Signs off">' + x.signs + '</td><td data-l="Overdue">' + (x.over || '') + '</td></tr>').join('') + '</tbody></table>'
          : '<p>No one has a task that matches the filters.</p>';
      } else if (mine_.length) h = mine_.map(n => { const c = count([...ownF, ...extraF].filter(t => t.n === n)); return '<p>' + person(n) + ': <b>' + c[0] + '</b> to do, <b>' + c[1] + '</b> in progress, <b>' + c[2] + '</b> done.</p>'; }).join('');
      if (tasksTab !== 'people') {
        /* one row per action: the parts people own, then the screens they sign off (open work, so hidden when only Done is shown) */
        const want = t => !T.st.length || T.st.includes(t.st || 'todo');
        const items = ownF.filter(want).map(t => ({ r: t.r, k: t.k, l: t.l, n: t.n, st: t.st }))
          .concat(!T.st.length || T.st.some(v => v !== 'done') ? soF : []);
        /* a row whose Details are open stays, whatever the filters say */
        taskOpen.forEach(key => { if (items.some(t => t.r.id + '|' + t.k === key)) return;
          const [id, k] = key.split('|'), t = own.find(x => x.r.id === id && x.k === k) || (k === 'signoff' && so.find(x => x.r.id === id));
          if (t) items.push(t); });
        const sort = sortOf('tasks');
        const val = {
          screen: t => codeKey(t.r.code), action: t => t.l, owner: t => t.n || '', journey: t => t.r.journey, platform: t => t.r.platform ? platLabel(t.r.platform) : '',
          status: t => t.k === 'signoff' ? (t.ready ? '4' : '5') : String(STATUS.findIndex(x => x[0] === (t.st || ''))), start: t => dtOf(t.r, t.k).s, due: t => dtOf(t.r, t.k).d
        };
        /* unsorted, a screen's tasks sit together under its name */
        if (sort && val[sort.c]) items.sort(byDate(sort, val[sort.c]));
        else items.sort((a, b) => codeKey(a.r.code).localeCompare(codeKey(b.r.code), undefined, { numeric: true }));
        const xs = extraF.filter(t => want(t));
        extra.forEach(t => { if (taskOpen.has(t.key) && !xs.includes(t)) xs.push(t); });
        xs.sort((a, b) => (a.t ? a.t.n : 0) - (b.t ? b.t.n : 0));
        const xval = { screen: t => t.type === 'question' ? codeKey('Q' + t.q.n) : t.title, action: t => t.l, owner: t => t.n, journey: t => t.q ? areaName(t.q.area) : '', platform: () => '',
          status: t => String(STATUS.findIndex(x => x[0] === t.st)), start: t => t.r.dt.x.s, due: t => t.r.dt.x.d };
        if (sort && xval[sort.c]) xs.sort(byDate(sort, xval[sort.c]));
        const off = loaded ? '' : ' disabled';
        const cell = (c, l, v) => '<td data-c="' + c + '" data-l="' + l + '">' + v + '</td>';
        const xrow = t => {
          const open = taskOpen.has(t.key), due = t.r.dt.x.d, isLate = late(t.r, 'x') ? lateMark : '';
          const name = t.t ? '<button type="button" class="sub tt" data-x="' + e(t.key) + '" aria-expanded="' + open + '">' + e(t.title) + '</button>'
            : '<a href="#questions=' + e(t.q.id) + '" data-q="' + e(t.q.id) + '"><span class="qn">Q' + t.q.n + '</span> ' + e(t.q.text) + '</a>';
          const owner = t.t && canEdit ? '<select data-mo="' + e(t.t.id) + '" aria-label="' + e('Owner of ' + t.title) + '"' + off + '>' + opt('', 'to assign', t.n) + uniq([...everyone(all), t.n]).filter(Boolean).map(v => opt(v, v, t.n)).join('') + '</select>' : person(t.n);
          const status = t.t && canEdit ? '<select class="state st-' + (t.st || 'todo') + '" data-ms="' + e(t.t.id) + '" aria-label="' + e('Status of ' + t.title) + '"' + off + '>' + STATUS.map(([v, x]) => opt(v, x, t.st)).join('') + '</select>' : e(t.q ? 'To answer' : stLabel(t.st));
          const day = f => !t.t ? (f === 'd' ? e(fmtDay(due)) : '') : canEdit ? DATEPICK.button('data-md="' + f + '" data-mk="' + e(t.t.id) + '"', t.r.dt.x[f], fmtDay(t.r.dt.x[f]), (f === 's' ? 'Start' : 'Due') + ' date, ' + t.title, !loaded) : e(fmtDay(t.r.dt.x[f]));
          const by = { type: typeCell(t.type), action: e(t.l), owner, journey: t.q ? e(areaName(t.q.area)) : '<span class="todo">–</span>', platform: '<span class="todo">–</span>', status, start: day('s'), due: day('d') + isLate };
          let row = '<tr class="x' + (open ? ' cur' : '') + '" data-key="' + e(t.key) + '"><td data-c="screen" data-l="Task">' + name + '</td>' + cols().map(([c, l]) => cell(c, l, by[c])).join('') + '</tr>';
          if (open && t.t) row += '<tr class="det"><td colspan="' + (cols().length + 1) + '">' + trackDetail(t.t) + '</td></tr>';
          return row;
        };
        const screenRows = items.map((t, i) => {
          const { r, k, l, st } = t, key = r.id + '|' + k, open = taskOpen.has(key), grouped = !(sort && val[sort.c]), same = grouped && i > 0 && items[i - 1].r.id === r.id, more = grouped && i < items.length - 1 && items[i + 1].r.id === r.id;
          const status = k === 'signoff' ? (t.ready ? 'Ready to sign off' : '<small>Waiting for its parts</small>') :
            canEdit ? '<select class="state st-' + (st || 'todo') + '" data-ts="' + e(r.id) + '" data-k="' + k + '" aria-label="Status of ' + e(l + ' on ' + r.code) + '"' + (loaded ? '' : ' disabled') + '>' + STATUS.map(([v, x]) => opt(v, x, st)).join('') + '</select>' : e(stLabel(st));
          const when = dtOf(r, k), day = (f, label) => canEdit ? dateInput(r, k, f, l) : e(fmtDay(when[f]));
          return '<tr class="m' + (same ? ' same' : '') + (more ? ' next' : '') + (open ? ' cur' : '') + '" data-key="' + e(key) + '"><td data-c="screen" data-l="Screen">' + link(r, true) + infoBtn('data-more="' + e(r.id) + '|"', r, taskOpen.has(r.id + '|')) + '</td><td data-c="type" data-l="Type">' + typeCell('screen') + '</td><td data-c="action" data-l="Action"><button type="button" class="sub" data-more="' + e(key) + '" aria-expanded="' + open + '" title="Open this task">' + e(l) + '</button>' + (many() ? '</td><td data-c="owner" data-l="Owner">' + person(t.n) : '') + '</td><td data-c="journey" data-l="Journey">' + e(r.journey) + '</td><td data-c="platform" data-l="Platform">' + where(r) + '</td><td data-c="status" data-l="Status">' + status +
            '</td><td data-c="start" data-l="Start">' + day('s') + '</td><td data-c="due" data-l="Due">' + day('d') + (late(r, k) ? lateMark : '') + '</td></tr>';
        }).join('');
        const HEADF = { type: ['type', 'type'], action: ['act', 'action'], owner: ['who', 'person'], journey: ['j', 'journey'], platform: ['pl', 'platform'], status: ['st', 'status'], start: ['start', 'start date'], due: ['due', 'due date'] };
        const th = ([c, l]) => { const f = HEADF[c], x = c === 'type' ? '<th data-c="type">Type</th>' : sortHead('tasks', c, l); return f ? filterHead(x, f[0], f[1], (f[0] === 'who' ? mine_ : T[f[0]]).length) : x; };
        xs.forEach(t => { if (taskOpen.has(t.key)) shutGroups.delete(t.type); });
        const counts = { track: xs.filter(t => t.type === 'track').length, question: xs.filter(t => t.type === 'question').length, screen: items.length };
        const group = k => {
          if (!counts[k]) return '';
          const shut = shutGroups.has(k), name = TYPES.find(x => x[0] === k)[1];
          return '<tr class="grp"><td colspan="' + (cols().length + 1) + '"><button type="button" data-grp="' + k + '" aria-expanded="' + !shut + '">' + (shut ? '▸ ' : '▾ ') + name + ' <small>' + counts[k] + '</small></button></td></tr>' +
            (shut ? '' : k === 'screen' ? screenRows : xs.filter(t => t.type === k).map(xrow).join(''));
        };
        if (own.length || so.length || extra.length) h += '<div class="reg-w"><table class="mine"><colgroup></colgroup><thead><tr>' + th(['screen', 'Task']) + cols().map(th).join('') + '</tr></thead><tbody>' +
          (items.length + xs.length ? TYPES.map(x => group(x[0])).join('') : '<tr><td colspan="' + (cols().length + 1) + '">No tasks match the filters.</td></tr>') + '</tbody></table></div>';
        if (!own.length && !so.length && !extra.some(t => mine_.includes(t.n))) h += '<p>Nothing is assigned ' + (mine_.length ? 'to ' + (mine_.length > 1 ? 'these names' : 'this name') + ' ' : '') + 'yet.</p>';
      }
      const unfolded = openLists(box);
      box.innerHTML = h;
      reopenLists(box, unfolded);
      const table = box.querySelector('table.mine'); if (table) columns(table, 'tasks', WIDTHS);
      const wrap = box.querySelector('.reg-w'); if (wrap) { freeze(wrap); wrap.scrollLeft = left; wrap.scrollTop = top; }
      fb.render();
      if (loaded && [...taskOpen].some(x => x.split('|')[1] && !ROLES.some(y => y[0] === x.split('|')[1]))) taskOpen.clear();
      { const [id, k = ''] = ([...taskOpen][0] || '').split('|'); drawDrawer(side, all.find(r => r.id === id), all, k); }
      if (headAt) { const b = box.querySelector(headAt); if (b) b.focus({ preventScroll: true }); }
      else if (at) {
        const after = groups(), same = gi < 0 ? null : after.find(g => g.key === before[gi].key);
        let el = pick0 ? box.querySelector('[data-pick="' + CSS.escape(pick0) + '"]') : null;
        if (same) el = same.list[ci] && sig(same.list[ci]) === was ? same.list[ci] : same.list.find(x => sig(x) === was) || same.list[0];
        /* the row left the list: go on to the one that took its place */
        else if (gi >= 0 && after.length) { const g = after[Math.min(gi, after.length - 1)]; el = g.list.find(x => x.dataset.ts) || g.list[0]; }
        el = el || root.querySelector('[data-key="pill:who"]'); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' });
        if (caret && el.type === 'text') el.setSelectionRange(caret[0], caret[1]);
      }
    };
    const saveMp = (team, f, v) => {
      const next = Object.assign({}, docOf('settings/mptasks')), one = Object.assign({}, next[team]);
      if (v) one[f] = v; else delete one[f];
      if (Object.keys(one).length) next[team] = one; else delete next[team];
      write('settings/mptasks', next);
    };
    root.addEventListener('click', ev => {
      const g = ev.target.closest('[data-grp]'), x = ev.target.closest('[data-x]'), md = ev.target.closest('[data-md]'), row = ev.target.closest('table.mine tbody tr.x');
      if (g) { const k = g.dataset.grp; if (!shutGroups.delete(k)) shutGroups.add(k); keep('tasks', { shut: [...shutGroups] }); fill(); const b = box.querySelector('[data-grp="' + k + '"]'); if (b) b.focus({ preventScroll: true }); return; }
      if (md && loaded && canEdit) { const k = md.dataset.mk, now = (docOf('settings/mptasks') || {})[k] || {};
        DATEPICK.open(md, { range: true, s: now.s || '', d: now.d || '', active: md.dataset.md, name: md.getAttribute('aria-label'), find: 'button[data-md="' + md.dataset.md + '"][data-mk="' + CSS.escape(k) + '"]',
          onSave: (s, d) => { const next = Object.assign({}, docOf('settings/mptasks')), one = Object.assign({}, next[k]); if (s) one.s = s; else delete one.s; if (d) one.d = d; else delete one.d; if (Object.keys(one).length) next[k] = one; else delete next[k]; write('settings/mptasks', next); fill(); } });
        return; }
      const key = x ? x.dataset.x : row && !ev.target.closest('a,button,input,select,summary') && !String(getSelection()) && row.querySelector('[data-x]') ? row.dataset.key : '';
      if (key) { if (!taskOpen.delete(key)) { taskOpen.clear(); taskOpen.add(key); } fill(); try { history.replaceState(null, '', viewHash()); } catch (x) {} const b = box.querySelector('[data-x="' + CSS.escape(key) + '"]'); if (b) b.focus({ preventScroll: true }); }
    });
    let due = 0;
    redraw = () => { if (!due) due = setTimeout(() => { due = 0; if (ON && root.isConnected) fill(); }, 50); };
    root.addEventListener('change', ev => {
      const c = ev.target;
      if (c.dataset.ts && loaded && canEdit) save(c.dataset.ts, withStatus(ownOf(c.dataset.ts), c.dataset.k, c.value));
      else if (c.dataset.ms !== undefined && loaded && canEdit) saveMp(c.dataset.ms, 'st', c.value);
      else if (c.dataset.mo !== undefined && loaded && canEdit) saveMp(c.dataset.mo, 'owner', c.value);
      else return;
      fill();
    });
    root.addEventListener('click', ev => {
      const pick = ev.target.closest('[data-pick]'), more = ev.target.closest('[data-more]'), a = ev.target.closest('a[data-go]');
      /* a tab, or a name in the person table, is a step Back returns from */
      const tab = ev.target.closest('[data-ttab]');
      if (tab && tab.dataset.ttab !== tasksTab) { step(tab.dataset.ttab); root.querySelector('[data-ttab="' + tasksTab + '"]').focus(); }
      if (pick) { step('', [pick.dataset.pick]); root.querySelector('[data-key="pill:who"]').focus(); }
      const so = ev.target.closest('[data-sort]');
      if (ev.target.closest('[data-close]')) shut();
      const inPanel = ev.target.closest('.reg-d [data-d]'), tr = ev.target.closest('table.mine tbody tr.m');
      if (inPanel) { const r = rows().find(y => y.code === inPanel.dataset.d); taskOpen.clear(); taskOpen.add(r.id + '|'); fill(); side.querySelector('[data-close]').focus(); }
      if (tr && !ev.target.closest('a,button,input,select') && !String(getSelection())) tr.querySelector('.info').click();
      if (so) { sortBy(so.closest('table.sum') ? 'sum' : 'tasks', so.dataset.sort); fill(); const b = root.querySelector('[data-sort="' + so.dataset.sort + '"]'); if (b) b.focus(); }
      if (more) { const k = more.dataset.more, was = taskOpen.has(k), tr0 = more.closest('tr[data-key]'); if (tr0) from = 'tr[data-key="' + CSS.escape(tr0.dataset.key) + '"] [data-more="' + CSS.escape(k) + '"]'; taskOpen.clear(); if (!was) taskOpen.add(k); fill(); (was ? box.querySelector(from) || root.querySelector('[data-key="pill:who"]') : side.querySelector('[data-close]')).focus({ preventScroll: true }); }
      if (a) { ev.preventDefault(); const at = find(a.dataset.go); if (at) { hist.push(entry()); ON = false; go(at[0], at[1], false); try { history.replaceState(null, '', '#' + a.dataset.go); } catch (x) {} } }
    });
    const over = ev => { const a = ev.target.closest('a[data-pv]'); if (a) showPv(a); };
    const out = ev => { const a = ev.target.closest('a[data-pv]'); if (a && !a.contains(ev.relatedTarget)) hidePv(); };
    root.addEventListener('mouseover', over); root.addEventListener('focusin', over);
    root.addEventListener('mouseout', out); root.addEventListener('focusout', out);
    wireRoles(root, () => rows(), fill);
    const step = (tab, who) => {
      hist.push(entry()); $('back').hidden = false; tasksTab = tab; taskOpen.clear(); if (who) remember(who);
      root.querySelectorAll('[data-ttab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ttab === tab)));
      fill(); try { history.replaceState(null, '', viewHash()); } catch (x) {}
    };
    let from = '';
    const shut = () => { const x = [...taskOpen].find(k => k.startsWith('task:')); taskOpen.clear(); fill(); const b = x ? box.querySelector('[data-x="' + CSS.escape(x) + '"]') : from && box.querySelector(from); (b || root.querySelector('[data-f="q"]')).focus({ preventScroll: true }); };
    root.addEventListener('keydown', ev => trapTab(ev, side));
    root.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !ev.defaultPrevented && taskOpen.size) { ev.preventDefault(); shut(); } });
    root.addEventListener('input', ev => { if (ev.target.dataset.f !== 'q') return; tq = ev.target.value; clearTimeout(tqWait); tqWait = setTimeout(() => { if (ON && root.isConnected) fill(); }, 150); });
    root.addEventListener('keydown', ev => ev.stopPropagation());
    fill();
  }

  function wireRoles(root, all, refill) {
    const q = sel => root.querySelector('.reg-d ' + sel);
    const addTask = id => {
      const t = q('input[data-newtask]'), w = q('input[data-newwho]'), name = t.value.trim();
      const say = text => { taskMsg = { id, text }; const m = q('.task-msg'); if (m) m.textContent = text; };
      if (!loaded || !canEdit) return;
      /* a name typed in another case is the same person */
      const typed = w.value.trim().slice(0, 60), who = everyone(rows()).find(n => n.toLowerCase() === typed.toLowerCase()) || typed;
      if (!name || !who) { say('Give the task a name and choose who does it.'); (name ? w : t).focus(); return; }
      if (['platform', 'screen owner', 'sign off'].includes(name.toLowerCase())) { say('“' + name + '” is already used for something else.'); t.focus(); return; }
      const { k } = keyFor(name), current = rows().find(y => y.id === id), stored = clean(ownOf(id)[k]);
      /* a type that was removed keeps what it had on each screen, so adding it back must not overwrite that */
      const has_ = (current && current.roles[k]) || stored;
      partFor(name);
      if (has_) { say('This screen already has that task, with ' + has_ + '. Change the owner from its row in the table.'); refill(); return; }
      const r = rows().find(y => y.id === id), own = withRole(ownOf(id), r, k, who), st = Object.assign({}, own.st);
      if (st[k] === 'na') delete st[k];
      if (Object.keys(st).length) own.st = st; else delete own.st;
      t.value = ''; w.value = ''; say('Added “' + taskName(k) + '” for ' + who + '. It is listed with this screen’s tasks.');
      save(id, own); refill(); if (q('input[data-newtask]')) q('input[data-newtask]').focus();
    };
    const addTo = kind => {
      const i = q('input[data-m="' + kind + '"]'), v = i.value.trim(), L = lists(), low = v.toLowerCase();
      if (!v || !loaded || !canEdit) { i.focus(); return; }
      const taken = kind === 'person' ? everyone(all()).some(n => n.toLowerCase() === low) : ROLES.some(([, l]) => l.toLowerCase() === low) || low === 'platform' || (kind !== 'person' && low === 'tracking');
      if (taken) { q('.reg-msg').textContent = '“' + v + '” is already in the list.'; i.focus(); return; }
      i.value = '';
      if (kind === 'person') saveLists({ people: [...L.people, v.slice(0, 60)], parts: L.parts }); else partFor(v);
      refill(); q('input[data-m="' + kind + '"]').focus();
    };
    root.addEventListener('toggle', ev => { if (ev.target.classList.contains('reg-m')) manageOpen = ev.target.open; }, true);
    root.addEventListener('click', ev => {
      const task = ev.target.closest('[data-addtask]'), add = ev.target.closest('[data-madd]'), del = ev.target.closest('[data-mdel]');
      if (task) return addTask(task.dataset.addtask);
      if (add) return addTo(add.dataset.madd);
      if (!del || !loaded || !canEdit) return;
      const L = lists(), key = del.dataset.key, kind = del.dataset.mdel;
      /* removing a task type takes it off every screen, so it takes a second click */
      if (kind === 'part') {
        if (ev.detail > 1) return;
        if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = 'Click again to remove'; return; }
        saveLists({ people: L.people, parts: L.parts.filter(p => p.k !== key) });
      } else saveLists({ people: L.people.filter(n => n !== key), parts: L.parts });
      refill(); (q('input[data-m="' + kind + '"]') || root.querySelector('[data-f="q"]')).focus({ preventScroll: true });
    });
    root.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter' || ev.repeat) return;
      const d = ev.target.dataset;
      if (d.m) { ev.preventDefault(); addTo(d.m); } else if (d.newtask !== undefined || d.newwho !== undefined) { ev.preventDefault(); addTask(q('[data-addtask]').dataset.addtask); }
    });
    root.addEventListener('change', ev => {
      const c = ev.target, k = c.dataset.role || c.dataset.st || c.dataset.pl || c.dataset.dk; if (!k || !c.dataset.id || !loaded || !canEdit) return;
      const r = all().find(y => y.id === c.dataset.id);
      if (c.dataset.pl) save(r.id, withPlatform(ownOf(r.id), r, c.value)); else if (c.dataset.role) setRole(r, k, c.value); else save(r.id, withStatus(ownOf(r.id), k, c.value));
      refill();
    });
    root.addEventListener('click', ev => {
      const add = ev.target.closest('[data-add]'), back = ev.target.closest('[data-reset]');
      if ((!add && !back) || !loaded || !canEdit) return;
      if (back) { const next = Object.assign({}, ownOf(back.dataset.reset)); delete next[back.dataset.k]; save(back.dataset.reset, next); }
      else {
        const box = add.closest('.roles'), id = add.dataset.add, i = box.querySelector('input[data-new]'), k = box.querySelector('select[data-newrole]').value, name = i.value.trim();
        if (!name) { i.focus(); return; }
        i.value = ''; setRole(all().find(y => y.id === id), k, name);
      }
      refill();
    });
    root.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter' || ev.repeat || !ev.target.dataset.new) return;
      ev.preventDefault(); ev.target.closest('.roles').querySelector('[data-add]').click();
    });
  }

  function drawReg() {
    const $ = id => document.getElementById(id); let all = rows();
    $('panel').hidden = false; $('screen').hidden = true; $('side').hidden = true; if (window.hidePrev) hidePrev();
    document.querySelector('main').classList.add('wide', 'mapmode');
    ['prev', 'next', 'all'].forEach(i => $(i).hidden = true); $('back').hidden = false;
    if ($('copy')) $('copy').hidden = true; if ($('onmap')) $('onmap').hidden = true;
    $('title').textContent = 'All screens'; $('back').hidden = !hist.length; /* nothing to go back to when opened from its address */
    const who = everyone(all);
    $('panel').innerHTML = '<div class="reg">' +
      '<div class="reg-f"><span class="q">' + ico('search') + '<input type="search" data-f="q" placeholder="Search code, name, event" size="28" aria-label="Search rows" value="' + e(F.q) + '"></span><span class="pills"></span></div><div class="reg-tools"><span class="reg-n" aria-live="polite"></span><button type="button" class="every" data-all-tasks></button></div>' +
      '<p class="reg-s" aria-live="polite"></p>' +
      '<div class="reg-w"><table><colgroup></colgroup><thead></thead><tbody></tbody></table></div>' +
      '<div class="reg-b" hidden role="region" aria-label="Change the selected screens"><b aria-live="polite"></b><select data-b="role" aria-label="What to change">' + ROLES.map(([k, l]) => '<option value="' + k + '">' + l + '</option>').join('') + '<option value="platform">Platform</option></select>' +
      '<select data-b="plat" aria-label="Platform to set" hidden><option value="keep">Choose platform</option>' + PLATFORMS.map(([v, t]) => opt(v, t, 'keep')).join('') + '</select>' +
      '<input type="text" data-b="name" list="reg-people" placeholder="Owner" aria-label="Owner to set" maxlength="60"><datalist id="reg-people"></datalist>' +
      '<select data-b="st" aria-label="Status to set" hidden><option value="keep">Status: no change</option>' + STATUS.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join('') + '</select>' +
      '<button type="button" class="dp empty" data-b="dates" data-from="" data-to="" aria-haspopup="dialog">Start and due dates</button>' +
      '<button type="button" data-bulk="set">Apply</button><button type="button" data-bulk="reset">Default owner</button><button type="button" data-bulk="nodates">Clear dates</button><button type="button" data-none>Clear selection</button></div><div class="reg-shade" data-close></div><aside class="reg-d" role="dialog" aria-modal="true" tabindex="-1" hidden></aside></div>';
    const root = $('panel').querySelector('.reg'), tb = root.querySelector('tbody');
    const table = root.querySelector('table'), thead = table.querySelector('thead'), side = root.querySelector('.reg-d');
    const COLS = [['platform', 'Platform'], ['stage', 'Stage'], ['goes', 'Goes to'], ['events', 'Events'], ['owner', 'Owner'], ['tasks', 'Tasks'], ['start', 'Start'], ['due', 'Due']];
    const WIDTHS = { sel: 3, screen: 19, platform: 13, stage: 10, goes: 8, events: 11, owner: 12, tasks: 10, start: 10, due: 10 };
    const HEADF = { platform: ['pl', 'platform'], stage: ['p', 'purpose'], events: ['ev', 'events'], owner: ['who', 'person'], tasks: ['st', 'status'], start: ['start', 'start date'], due: ['due', 'due date'] };
    const head = () => '<tr>' + (canEdit ? '<th data-c="sel"><input type="checkbox" data-selall aria-label="Select all shown screens"></th>' : '') + filterHead(sortHead('screens', 'screen', 'Screen'), 'j', 'journey', F.j.length) + COLS.map(([c, l]) => { const th = c === 'goes' || c === 'events' ? '<th data-c="' + c + '">' + l + '</th>' : sortHead('screens', c, l), f = HEADF[c]; return f ? filterHead(th, f[0], f[1], F[f[0]].length) : th; }).join('') + '</tr>';
    const fb = filterBar(root, root.querySelector('.pills'), {
      key: 'screens', initial: ['j', 'who', 'st', 'due'],
      defs: () => [
        { k: 'j', label: 'Journey', none: 'any', options: () => uniq(all.map(r => r.journey)).map(v => [v, v]) },
        { k: 'k', label: 'Slice', none: 'any', options: () => Object.keys(R.slices).map(k => [k, k + '. ' + R.slices[k].name]) },
        { k: 'pl', label: 'Platform', none: 'any', icon: v => favicon(v), options: () => PLATFORMS.map(([v, t]) => [v || 'none', t]) },
        { k: 'p', label: 'Purpose', none: 'any', options: () => TAGS.purposes.map(v => [v.id, v.label]) },
        { k: 'who', label: 'Owner', none: 'anyone', icon: bubbleFor, options: () => everyone(all).map(n => [n, n]) },
        { k: 'role', label: 'Role', none: 'any', options: () => ROLES.map(([k, l]) => [k, l]) },
        { k: 'st', label: 'Status', none: 'any', options: () => [['todo', 'Something to do'], ['doing', 'Something in progress'], ['done', 'All parts done']] },
        { k: 'due', label: 'Due', none: 'any', range: true, options: () => DUE },
        { k: 'start', label: 'Start', none: 'any', range: true, options: () => START },
        { k: 'ev', label: 'Events', none: 'any', options: () => uniq(all.flatMap(r => r.events)).sort().map(v => [v, v]) },
        { k: 'open', label: 'Has open questions', toggle: true },
        { k: 'gap', label: 'Owner missing', toggle: true }
      ],
      get: k => F[k], set: (k, v) => { F[k] = v; },
      changed: () => { lastPick = ''; disarm(); keepF(); fill(); },
      columns: () => colApi('screens', COLS, () => fill())
    });
    const bar = root.querySelector('.reg-b'), labels = {};
    let opener = ''; /* what opened the panel, to go back to it */
    const disarm = () => bar.querySelectorAll('[data-bulk]').forEach(x => { x.textContent = labels[x.dataset.bulk] || (labels[x.dataset.bulk] = x.textContent); delete x.dataset.sure; });
    disarm();
    const fill = () => {
      hidePv(); all = rows();
      /* keep focus, typed names and picked roles where they are while the rows are rebuilt */
      const ctl = 'a[href],button,input,select';
      const at = document.activeElement && tb.contains(document.activeElement) ? document.activeElement : null;
      const rowOf = el => { const x = el.closest('[data-row]'); if (x) return x.dataset.row; let t = el.closest('tr'); while (t && t.classList.contains('c')) t = t.previousElementSibling; const d = t && t.querySelector('[data-d]'); return d && d.dataset.d; };
      const trsOf = code => { const d = tb.querySelector('[data-d="' + CSS.escape(code) + '"]'); if (!d) return []; const list = [d.closest('tr')]; let n = list[0].nextElementSibling; while (n && n.classList.contains('c')) { list.push(n); n = n.nextElementSibling; } return list; };
      const inRow = code => trsOf(code).flatMap(t => [...t.querySelectorAll(ctl)]);
      const code = at && rowOf(at), idx = code ? inRow(code).indexOf(at) : -1;
      const sig = el => [el.tagName, el.tagName === 'SELECT' || el.type === 'date' ? '' : el.value, el.getAttribute('data-role'), el.getAttribute('data-st'), el.getAttribute('data-pl'), el.getAttribute('data-dt'), el.getAttribute('data-dk'), el.getAttribute('data-tk'), el.getAttribute('data-sel'), el.getAttribute('href')].join('|'), was = at && sig(at);
      const caret = at && at.type === 'text' ? [at.selectionStart, at.selectionEnd] : null;
      /* a saved filter may name someone who only appears once the saved lists have loaded */
      if (loaded) { F.role = F.role.filter(v => ROLES.some(([k]) => k === v)); F.who = F.who.filter(n => everyone(all).includes(n)); }
      const onHead = thead.contains(document.activeElement) && document.activeElement.hasAttribute('data-selall');
      const onJ = document.activeElement && tb.contains(document.activeElement) ? document.activeElement.dataset.selj : undefined;
      const hb = thead.contains(document.activeElement) ? document.activeElement : null;
      const headAt = hb ? (hb.dataset.key ? '[data-key="' + hb.dataset.key + '"]' : hb.dataset.sort ? '[data-sort="' + hb.dataset.sort + '"]' : '') : '';
      thead.innerHTML = head();
      { const codes = all.filter(match).map(r => r.code), b2 = root.querySelector('[data-all-tasks]'); b2.textContent = codes.length && codes.every(c => openTasks.has(c)) ? 'Collapse all tasks' : 'Expand all tasks'; b2.hidden = !codes.length; }
      const b = body(all); tb.innerHTML = b.h; columns(table, 'screens', WIDTHS); freeze(table.parentNode); if (headAt) { const b = thead.querySelector(headAt); if (b) b.focus({ preventScroll: true }); } fb.render();
      { const x = onHead ? thead.querySelector('[data-selall]') : onJ !== undefined ? tb.querySelector('[data-selj="' + CSS.escape(onJ) + '"]') : null; if (x) x.focus({ preventScroll: true }); } root.querySelector('.reg-n').textContent = b.n + ' of ' + all.length + ' screens';
      if (loaded && [...shown].some(x => x.split('|')[1] && !ROLES.some(y => y[0] === x.split('|')[1]))) shown.clear();
      { const [c, k = ''] = ([...shown][0] || '').split('|'); drawDrawer(side, all.find(r => r.code === c), all, k); }
      if (code) { const list = inRow(code), el = list[idx] && sig(list[idx]) === was ? list[idx] : list.find(x => sig(x) === was) || (at.closest('tr.c') && tb.querySelector('[data-tk="' + CSS.escape(code) + '"]')) || tb.querySelector('[data-d="' + CSS.escape(code) + '"]'); if (el) { el.focus({ preventScroll: true }); if (caret && el.type === 'text') el.setSelectionRange(caret[0], caret[1]); }
        else (root.querySelector('[data-key="add"]') || root.querySelector('[data-f="q"]')).focus({ preventScroll: true }); /* the row left the filtered list */ }
      const visible = uniq(all.filter(match).map(r => r.id)), chosen = visible.filter(id => picked.has(id)), away = picked.size - chosen.length;
      bar.hidden = !canEdit || !picked.size; bar.querySelector('b').textContent = chosen.length + (chosen.length === 1 ? ' screen' : ' screens') + ' selected' + (away ? ' (' + away + ' more hidden by the filters stay unchanged)' : '');
      bar.querySelectorAll('select,input,button').forEach(x => { x.disabled = !x.hasAttribute('data-none') && (!loaded || !chosen.length); });
      const every = thead.querySelector('[data-selall]'); if (every) { every.checked = !!visible.length && chosen.length === visible.length; every.indeterminate = chosen.length > 0 && chosen.length < visible.length; }
      tb.querySelectorAll('[data-selj]').forEach(x => { const ids = all.filter(match).filter(r => r.journey === x.dataset.selj).map(r => r.id); x.indeterminate = !x.checked && ids.some(id => picked.has(id)); });
      root.querySelector('#reg-people').innerHTML = everyone(all).map(n => '<option value="' + e(n) + '">').join('');
      root.querySelector('.reg-s').textContent = status();
      /* the lists can change, so the selects that name people and roles are refilled */
      const refill = (el, html) => { const v = el.value; el.innerHTML = html; el.value = v; if (el.selectedIndex < 0) el.selectedIndex = 0; };
      const roleOpts = pre => ROLES.map(([k, l]) => '<option value="' + k + '">' + pre + e(l) + '</option>').join('');
      refill(bar.querySelector('[data-b="role"]'), roleOpts('') + '<option value="platform">Platform</option>');
    };
    let due = 0; /* many writes in a row redraw once */
    redraw = () => { if (!due) due = setTimeout(() => { due = 0; if (ON && root.isConnected) fill(); }, 50); };
    const setBulk = (from, due) => {
      const b = bar.querySelector('[data-b="dates"]'); b.dataset.from = from; b.dataset.to = due;
      b.classList.toggle('empty', !from && !due);
      b.textContent = from && due ? fmtDay(from) + ' – ' + fmtDay(due) : from ? 'Start ' + fmtDay(from) : due ? 'Due ' + fmtDay(due) : 'Start and due dates';
    };
    bar.addEventListener('click', ev => {
      const pickDates = ev.target.closest('[data-b="dates"]');
      if (pickDates) {
        /* nothing is written yet: the dates go on with Apply */
        DATEPICK.open(pickDates, { range: true, s: pickDates.dataset.from, d: pickDates.dataset.to, name: 'Dates to set', find: '.reg-b [data-b="dates"]', onSave: (from, due) => { setBulk(from, due); disarm(); } });
        return;
      }
      if (ev.target.closest('[data-none]')) { picked.clear(); lastPick = ''; disarm(); fill(); const h = thead.querySelector('[data-selall]'); if (h) h.focus(); return; }
      const x = ev.target.closest('[data-bulk]'); if (!x || !loaded || !canEdit) return;
      const state = bar.querySelector('[data-b="st"]').value;
      const what = x.dataset.bulk, role = bar.querySelector('[data-b="role"]').value, name = bar.querySelector('[data-b="name"]').value.trim();
      const plat = bar.querySelector('[data-b="plat"]').value;
      const dates_ = bar.querySelector('[data-b="dates"]'), from = dates_.dataset.from, due = dates_.dataset.to;
      if (what === 'set' && role !== 'platform' && !name && !isDay(from) && !isDay(due) && (state === 'keep' || role === 'signoff')) { bar.querySelector('[data-b="name"]').focus(); return; }
      if (what === 'nodates' && role === 'platform') return;
      if (what === 'set' && role === 'platform' && plat === 'keep') { bar.querySelector('[data-b="plat"]').focus(); return; }
      const shownRows = all.filter(match).filter(r => picked.has(r.id)), ids = uniq(shownRows.map(r => r.id));
      if (ev.detail > 1) return; /* a double-click is not a confirmation */
      /* a change to many screens takes a second click */
      if (!ids.length) return;
      const sure = [ids.join(), role, name, from, due, plat, state].join('|');
      const dates = what === 'set' && role !== 'platform' ? [name, state !== 'keep' && role !== 'signoff' && stLabel(state), isDay(from) && 'start ' + fmtDay(from), isDay(due) && 'due ' + fmtDay(due)].filter(Boolean).join(', ') : '';
      if (x.dataset.sure !== sure) { disarm(); x.dataset.sure = sure; x.textContent = 'Click again: ' + labels[what].toLowerCase() + ' ' + (role === 'platform' ? 'platform' + (what === 'set' ? ' (' + platLabel(plat) + ')' : '') : (ROLES.find(y => y[0] === role) || [, role])[1] + (dates ? ' (' + dates + ')' : '')) + ' on ' + ids.length + (ids.length < shownRows.length ? ' (some repeat across journeys)' : ''); return; }
      disarm();
      ids.forEach(id => {
        const r = shownRows.find(y => y.id === id), own = ownOf(id);
        if (role === 'platform') { const next = what === 'reset' ? withPlatform(own, r, r.platBase) : withPlatform(own, r, plat); if (JSON.stringify(next) !== JSON.stringify(own)) save(id, next); return; }
        if (what === 'reset') { if (role in own) { const rest = Object.assign({}, own); delete rest[role]; save(id, rest); } return; }
        let next = own;
        if (what === 'nodates') next = withDate(withDate(own, role, 's', ''), role, 'd', '');
        else {
          if (name) next = withRole(next, r, role, name);
          if (state !== 'keep' && role !== 'signoff') next = withStatus(next, role, state);
          if (isDay(from)) next = withDate(next, role, 's', from);
          if (isDay(due)) next = withDate(next, role, 'd', due);
        }
        if (JSON.stringify(next) !== JSON.stringify(own)) save(id, next);
      });
      if (what === 'set') { setBulk('', ''); bar.querySelector('[data-b="name"]').value = ''; bar.querySelector('[data-b="st"]').value = 'keep'; }
      fill();
    });
    bar.addEventListener('input', () => { const pl = bar.querySelector('[data-b="role"]').value === 'platform'; bar.querySelector('[data-b="st"]').hidden = pl || bar.querySelector('[data-b="role"]').value === 'signoff'; bar.querySelector('[data-b="plat"]').hidden = !pl; bar.querySelector('[data-b="name"]').hidden = pl; bar.querySelectorAll('[data-b="dates"], [data-bulk="nodates"]').forEach(x => { x.hidden = pl; }); disarm(); });
    const over = ev => { const a = ev.target.closest('a[data-pv]'); if (a) showPv(a); };
    const out = ev => { const a = ev.target.closest('a[data-pv]'); if (a && !a.contains(ev.relatedTarget)) hidePv(); };
    root.addEventListener('mouseover', over); root.addEventListener('focusin', over);
    root.addEventListener('mouseout', out); root.addEventListener('focusout', out);
    root.addEventListener('input', ev => { if (ev.target.dataset.f !== 'q') return; disarm(); F.q = ev.target.value; clearTimeout(typed_); typed_ = setTimeout(() => { if (ON && root.isConnected) fill(); }, 150); });
    wireRoles(root, () => all, fill);
    root.addEventListener('change', ev => {
      const c = ev.target, set = (ids, on) => ids.forEach(id => on ? picked.add(id) : picked.delete(id));
      if (c.hasAttribute('data-sel')) set([c.dataset.sel], c.checked);
      else if (c.hasAttribute('data-selall')) set(all.filter(match).map(r => r.id), c.checked);
      else if (c.hasAttribute('data-selj')) set(all.filter(match).filter(r => r.journey === c.dataset.selj).map(r => r.id), c.checked);
      else return;
      disarm(); fill();
    });
    /* shift-click ticks everything between the last box and this one */
    tb.addEventListener('click', ev => {
      const c = ev.target; if (!c.hasAttribute || !c.hasAttribute('data-sel')) return;
      const boxes = [...tb.querySelectorAll('[data-sel]')], a = boxes.findIndex(x => x.dataset.code === lastPick), z = boxes.indexOf(c);
      if (ev.shiftKey && a >= 0) boxes.slice(Math.min(a, z), Math.max(a, z) + 1).forEach(x => c.checked ? picked.add(x.dataset.sel) : picked.delete(x.dataset.sel));
      lastPick = c.dataset.code;
    });
    const shut = () => { shown.clear(); fill(); const b = opener && tb.querySelector(opener); (b || root.querySelector('[data-f="q"]')).focus({ preventScroll: true }); };
    root.addEventListener('keydown', ev => trapTab(ev, side));
    root.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !ev.defaultPrevented && shown.size) { ev.preventDefault(); shut(); } });
    root.addEventListener('keydown', ev => {
      ev.stopPropagation(); /* arrow keys must not turn screens while filtering */
      if (ev.key === 'Enter' && !ev.repeat && ev.target.dataset.b === 'name') { ev.preventDefault(); bar.querySelector('[data-bulk="set"]').click(); }
    });
    root.addEventListener('click', ev => {
      const tk = ev.target.closest('[data-tk]'), every = ev.target.closest('[data-all-tasks]');
      if (tk) { const c = tk.dataset.tk; openTasks.has(c) ? openTasks.delete(c) : openTasks.add(c); fill(); tb.querySelector('[data-tk="' + CSS.escape(c) + '"]').focus(); }
      if (every) { const codes = all.filter(match).map(r => r.code), shut = codes.every(c => openTasks.has(c)); codes.forEach(c => shut ? openTasks.delete(c) : openTasks.add(c)); fill(); }
      const d = ev.target.closest('[data-d]'), a = ev.target.closest('a[data-go]'), so = ev.target.closest('[data-sort]');
      if (so) { sortBy('screens', so.dataset.sort); fill(); root.querySelector('[data-sort="' + so.dataset.sort + '"]').focus(); }
      if (d) { const c = d.dataset.d, was = shown.has(c); taskMsg = { id: '', text: '' }; if (!side.contains(d)) opener = '[data-d="' + CSS.escape(c) + '"]'; shown.clear(); if (!was) shown.add(c); fill(); (was ? tb.querySelector(opener) : side.querySelector('[data-close]')).focus({ preventScroll: true }); }
      if (ev.target.closest('[data-close]')) shut();
      const sub = ev.target.closest('[data-open]');
      if (sub) { taskMsg = { id: '', text: '' }; opener = '[data-open="' + CSS.escape(sub.dataset.open) + '"][data-k="' + sub.dataset.k + '"]'; shown.clear(); shown.add(sub.dataset.open + '|' + sub.dataset.k); fill(); side.querySelector('[data-close]').focus({ preventScroll: true }); }
      /* the rest of a screen's row opens its details too */
      const row = ev.target.closest('tbody tr.m');
      if (row && !ev.target.closest('a,button,input,select,label,td[data-c="sel"]') && !String(getSelection())) row.querySelector('[data-d]').click();
      if (a) { ev.preventDefault(); const at = find(a.dataset.go); if (at) { hist.push(entry()); ON = false; go(at[0], at[1], false); try { history.replaceState(null, '', '#' + a.dataset.go); } catch (x) {} } }
    });
    fill();
  }

  connect().catch(err => { note = 'Saved owner changes could not be loaded.'; console.error(err); });
  /* the Event tracking tab, filters and open specs, so Back finds them as they were */
  const kept = () => VIEW === 'tasks' ? { tab: tasksTab, who: [...mine_] } : VIEW === 'events' && window.PLAN ? window.PLAN.snapshot() : VIEW === 'questions' && window.QA ? window.QA.snapshot() : undefined;
  /* where Back returns to: scroll, view, its filters, the open details and task panel, and how far that panel was scrolled */
  const entry = () => { const d = document.querySelector('#panel .reg-d:not([hidden])'); return ['reg', window.scrollY, VIEW, kept(), [...shown], [...taskOpen], d ? d.scrollTop : 0, openLists(document.getElementById('panel'))]; };
  /* the open task has its own address: #task-<id>, or #task-<screen id>--<part> for a screen's task */
  const viewHash = () => {
    if (VIEW === 'tasks') { const k = [...taskOpen][0] || ''; if (k.startsWith('task:')) return '#task-' + k.slice(5); const [id, part] = k.split('|'); return part ? '#task-' + id + '--' + part : tasksTab === 'people' ? '#people' : tasksHash(); }
    return VIEW === 'questions' ? window.QA.hash() : VIEW === 'events' ? window.PLAN.hash() : '#' + VIEW;
  };
  const show = () => { ON = true; draw(); try { history.replaceState(null, '', viewHash()); } catch (x) {} };
  const _draw = draw; draw = function () { hidePv(); if (ON) { if (VIEW === 'tasks') drawTasks(); else if (VIEW === 'questions') window.QA.draw(); else if (VIEW === 'raci' || VIEW === 'events') window.PLAN.draw(VIEW); else drawReg(); } else { _draw(); linkFromTags(); } };
  /* the Tags page: sortable tables, and links into All screens filtered by one purpose or platform */
  let tagsAt = 0;
  function fromTags(change) {
    Object.assign(F, noFilter(), change); keepF(); shown.clear();
    hist.push(['tags', tagsAt]); tagsAt = 0; VIEW = 'screens'; show(); scrollTo(0, 0);
  }
  function linkFromTags() {
    const h = document.querySelector('#panel .tgpage h2');
    if (!h || h.dataset.linked) return;
    h.dataset.linked = '1';
    /* Tags: click a heading to sort that table; a third click brings back the original order */
    document.querySelectorAll('#panel .tgpage table:not(.mx)').forEach(table => {
      const body = table.tBodies[0], first = [...body.rows];
      [...table.tHead.rows[0].cells].forEach((th, i) => {
        const label = th.textContent; if (!label) return;
        th.innerHTML = '<button type="button" class="tgsort">' + e(label) + SORT_ICO + '</button>';
        th.firstChild.onclick = () => {
          const d = th.getAttribute('aria-sort'), next = !d ? 'ascending' : d === 'ascending' ? 'descending' : null;
          [...table.tHead.rows[0].cells].forEach(x => { x.removeAttribute('aria-sort'); });
          if (next) { th.setAttribute('aria-sort', next); }
          const list = [...first];
          const text = r => r.cells[th.cellIndex].textContent.trim(), stage = label === 'Stage' && (r => first.findIndex(x => text(x) === text(r)));
          if (next) list.sort((a, b) => (stage ? stage(a) - stage(b) : text(a).localeCompare(text(b), 'en', { numeric: true })) * (next === 'ascending' ? 1 : -1));
          list.forEach(r => body.appendChild(r));
        };
      });
    });
    const all = rows();
    document.querySelectorAll('#panel .tgpage button.mp[data-p], #panel .tgpage button.mp[data-s]').forEach(m => {
      const key = m.dataset.p ? 'p' : 'pl', val = m.dataset.p || m.dataset.s, n = all.filter(r => r[m.dataset.p ? 'p' : 'platform'] === val).length;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ls'; b.textContent = 'Show screen list (' + n + ')';
      b.disabled = !n; b.title = n ? n + (n === 1 ? ' screen in ' : ' screens in ') + GROUP : 'No screens with this tag in ' + GROUP;
      b.onclick = () => { tagsAt = window.scrollY; fromTags({ [key]: [val] }); };
      m.after(b);
    });
  }
  const _go = go; go = function (a, b, c) { ON = false; return _go(a, b, c); };
  const $ = id => document.getElementById(id);
  const btn = document.createElement('button'); btn.id = 'regbtn'; btn.type = 'button'; btn.textContent = 'All screens';
  ($('tagbtn') || $('mapbtn')).after(btn);
  const mineBtn = document.createElement('button'); mineBtn.id = 'taskbtn'; mineBtn.type = 'button'; mineBtn.textContent = 'Tasks';
  btn.after(mineBtn);
  const open = view => {
    if (ON) { if (VIEW !== view) { hist.push(entry()); VIEW = view; show(); scrollTo(0, 0); } return; }
    VIEW = view;
    const t = $('title').textContent;
    if (t === 'Tagging system') hist.push(['tags']);
    else if (t.startsWith('Journey map') && window.mapView) hist.push(['map', mapView()]);
    else hist.push([f, s, window.scrollY]);
    show();
  };
  btn.onclick = () => open('screens');
  mineBtn.onclick = () => open('tasks');
  const qBtn = document.createElement('button'); qBtn.id = 'qbtn'; qBtn.type = 'button'; qBtn.textContent = 'Questions';
  mineBtn.after(qBtn);
  qBtn.onclick = () => open('questions');
  ['back', 'onmap'].forEach(i => { const b = $(i); if (b) b.addEventListener('click', () => { ON = false; }, true); });
  /* Back from the Map or Tags opened here returns to the register */
  ['tagbtn', 'mapbtn'].forEach(i => {
    let y = null;
    $(i).addEventListener('click', () => { y = ON ? window.scrollY : null; ON = false; }, true);
    $(i).addEventListener('click', () => { if (y !== null) hist[hist.length - 1] = ['reg', y, VIEW]; });
  });
  /* arrow keys must not turn screens while the register is open */
  document.addEventListener('keydown', ev => { if (ON && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') && !ev.target.classList.contains('rz') && !(ev.target.closest && ev.target.closest('.cal,.dpk'))) ev.stopPropagation(); }, true);
  const _back = $('back').onclick;
  $('back').onclick = function () {
    const p = hist[hist.length - 1];
    if (p && p[0] === 'reg') {
      hist.pop(); VIEW = p[2] || 'screens'; if (p[3] && VIEW === 'tasks') { tasksTab = p[3].tab; mine_ = p[3].who; try { localStorage.setItem('lumion-me', JSON.stringify(mine_)); } catch (x) {} } else if (p[3] && VIEW === 'questions' && window.QA) window.QA.restore(p[3]); else if (p[3] && window.PLAN) window.PLAN.restore(p[3]);
      const reopen = p[4] && p[5] && p[4].length + p[5].length;
      if (reopen) { shown.clear(); taskOpen.clear(); p[4].forEach(x => shown.add(x)); p[5].forEach(x => taskOpen.add(x)); }
      /* a task opened since then is closed again */
      if (VIEW === 'tasks' && p[5] && !p[5].length) taskOpen.clear();
      show(); reopenLists(document.getElementById('panel'), p[7]); scrollTo(0, p[1]);
      const d = reopen && document.querySelector('#panel .reg-d:not([hidden])');
      if (d) { d.scrollTop = p[6]; const c = d.querySelector('[data-close]'); if (c) c.focus({ preventScroll: true }); }
      return;
    }
    /* a screen left through a link in its notes comes back where the reader was */
    if (p && typeof p[0] === 'number' && p[2]) { const r = _back.apply(this, arguments); scrollTo(0, p[2]); return r; }
    if (p && p[0] === 'tags') { hist.pop(); $('tagbtn').click(); hist.pop(); scrollTo(0, p[1] || 0); return; }
    return _back.apply(this, arguments);
  };
  /* Addresses. #register: the earlier name of #screens. #tasks=Name opens one person's list. Task, event and question
     addresses use permanent ids only, so renaming, reassigning or reordering never breaks them. */
  const screenTask = a => { const m = /^task-(.+)--([a-z0-9-]+)$/.exec(a); return m && ROLES.some(x => x[0] === m[2]) && D.flows.some(fl => fl.group === GROUP && fl.steps.some(x => x.id === m[1])) ? m : null; };
  const trackTask = a => { const m = /^task-([a-z0-9]+)$/.exec(a); return m && window.PLAN && window.PLAN.trackTask(m[1]) ? m[1] : ''; };
  /* true if this address leads somewhere; the link check in tools/qa-screens.cjs asks this of every link */
  const resolve = a => /^(tasks(=.*)?|people|screens|register|questions(=.*)?)$/.test(a) || /^q\d{3,}$/.test(a) && !!(window.QA && window.QA.exists(a)) || !!trackTask(a) || !!screenTask(a) || !!(window.PLAN && window.PLAN.resolve(a));
  let openTask = '';
  const mine = (a = location.hash.slice(1)) => {
    const t = /^tasks(?:=(.*))?$/.exec(a);
    if (a === 'people') { VIEW = 'tasks'; tasksTab = 'people'; taskOpen.clear(); return true; }
    if (t) { VIEW = 'tasks'; tasksTab = ''; taskOpen.clear(); if (t[1]) { try { mine_ = uniq(t[1].split(',').map(n => decodeURIComponent(n).slice(0, 60)).filter(Boolean)); } catch (x) {} } return true; }
    const track = trackTask(a), own = screenTask(a);
    if (track || own) { VIEW = 'tasks'; tasksTab = ''; shown.clear(); taskOpen.clear(); openTask = track ? 'task:' + track : own[1] + '|' + own[2]; taskOpen.add(openTask); return true; }
    if (a === 'screens' || a === 'register') { VIEW = 'screens'; return true; }
    const view = window.PLAN && window.PLAN.fromHash(a);
    if (view) { VIEW = view; return true; }
    /* #q154 is the form of a question link that survives the artifact address: only a plain #name is passed on */
    const q = /^questions(?:=(.*))?$/.exec(a) || /^(q\d{3,})$/.exec(a);
    if (q && window.QA) { VIEW = 'questions'; window.QA.fromHash(q[1]); return true; }
    return false;
  };
  /* where Back should come to from here */
  const here = () => { const t = $('title').textContent; return t === 'Tagging system' ? ['tags'] : t.startsWith('Journey map') && window.mapView ? ['map', mapView()] : [f, s, window.scrollY]; };
  /* brings the task just opened by its address into view */
  const reveal = () => { const k = openTask; openTask = ''; if (!k || !k.startsWith('task:')) return; const place = () => { const r = document.querySelector('#panel tr[data-key="' + CSS.escape(k) + '"]'); if (r) { r.scrollIntoView({ block: 'start' }); scrollBy(0, -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hh')) || 56) - 40); } }; setTimeout(place, 60); };
  function follow(a) {
    const from = ON ? entry() : here(), was = ON;
    if (!mine(a)) return false;
    hist.push(from); ON = true; show(); if (!was || !openTask) scrollTo(0, 0); reveal();
    return true;
  }
  /* the address of this page as people open it, for Copy link */
  const linkBase = () => document.title.includes('(staging)') ? 'https://claude.ai/artifact/JSoDndsZag33vAfeKrrWnB' : BASE;
  document.addEventListener('click', ev => {
    const a = ev.target.closest('a[data-addr]'), c = ev.target.closest('[data-copy]');
    if (c) { ev.preventDefault(); ev.stopPropagation(); jrCopy(linkBase() + '#' + c.dataset.copy, c); }
    else if (a && !ev.defaultPrevented && !(ev.metaKey || ev.ctrlKey || ev.shiftKey)) { ev.preventDefault(); ev.stopPropagation(); hidePv(); follow(a.dataset.addr); }
  }, true);
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '.cl{font:inherit;font-size:12px;color:var(--acc);background:none;border:1px solid var(--line);border-radius:6px;padding:2px 8px;cursor:pointer}details.inl{display:inline}details.inl summary{display:inline;cursor:pointer;color:var(--acc)}.field.trk span{display:block}tr.det li{margin:3px 0}.reg tr.det select[data-mo]{width:auto;display:inline-block;margin-right:12px}.reg p.etabs.ttabs{grid-template-columns:repeat(2,minmax(0,320px))}' }));
  /* the address of the Map or Tags typed while here */
  addEventListener('hashchange', () => { if (ON && (location.hash === '#map' || location.hash === '#tags')) { const h = location.hash; $(h === '#map' ? 'mapbtn' : 'tagbtn').click(); } });
  addEventListener('hashchange', () => { if (mine()) { if (!ON) hist.push([f, s]); show(); reveal(); } });
  /* opening the address directly: the other layers add journeys on load, so draw after them */
  const openAddress = () => { if (mine()) { const start = () => setTimeout(() => { show(); reveal(); }, 0); document.readyState === 'complete' ? start() : addEventListener('load', start); } };
  /* what live/questions.js borrows: the table controls, people and saving */
  window.REGUI = {
    GROUP, e, uniq, person, bubble, resolve, follow, everyone, opt, fmtDay, today, rows, link, wrapping, columns, colApi, sortHead, sortOf, sortBy, byDate, filterHead, filterBar, freeze, keep, viewOf, trapTab, showPv, hidePv, DUE, write, status, own: ownOf,
    dueIs: (d, v, open) => { const m = period(v); return m ? within(d, m) : v === 'none' ? !d : !d ? false : v === 'over' ? open && d < today() : v === 'week' ? d >= weekDay(0) && d <= weekDay(6) : v === 'next' ? d >= weekDay(7) && d <= weekDay(13) : d > weekDay(13); },
    docs: prefix => { const out = {}; uniq([...Object.keys(stored), ...Object.keys(pend)]).forEach(p => { if (p.startsWith(prefix)) { const v = docOf(p); if (Object.keys(v).length) out[p.slice(prefix.length)] = v; } }); return out; },
    canEdit: () => canEdit, loaded: () => loaded, on: view => ON && VIEW === view, setRedraw: fn => { redraw = fn; }, open: view => { const from = ON ? entry() : null; shown.clear(); taskOpen.clear(); if (ON && VIEW === view) { draw(); return; } const n = hist.length; open(view); if (from && hist.length > n) hist[n] = from; },
    ico: k => ico(k),
    /* a step inside a view that Back returns from */
    mark: state => { hist.push(['reg', window.scrollY, VIEW, state]); document.getElementById('back').hidden = false; },
    goTo: code => { const at = find(code); if (at) { hist.push(entry()); ON = false; go(at[0], at[1], false); try { history.replaceState(null, '', '#' + code); } catch (x) {} } },
    page: title => { const $ = id => document.getElementById(id); $('panel').hidden = false; $('screen').hidden = true; $('side').hidden = true; if (window.hidePrev) hidePrev(); document.querySelector('main').classList.add('wide', 'mapmode'); ['prev', 'next', 'all'].forEach(i => $(i).hidden = true); if ($('copy')) $('copy').hidden = true; if ($('onmap')) $('onmap').hidden = true; $('title').textContent = title; $('back').hidden = !hist.length; },
    ready: openAddress
  };
  /* with the Questions layer on the page, the address is read once that layer is there */
  if (!window.QDATA) openAddress();
})();
