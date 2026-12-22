/* All screens (the screen register): one row per screen of "Free trial · proposed", with stage, purpose, links, events, owners and open questions.
   Screen facts are read live from the clickthrough (links, tags, screen notes). Owners and events come from live/register-data.js. */
(function () {
  const GROUP = 'Free trial · proposed', R = window.REGDATA;
  const e = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const uniq = a => [...new Set(a)];

  /* Owners per screen: one screen owner who signs off, then one owner and a status for each part of the work.
     The screen owner defaults to the RACI "A" of the screen's slice and tracking to Matteo (RACI, event tracking);
     the other parts start unassigned. The owner of the
     clickthrough can change them; choices are kept in the artifact database (collection "roles", one document
     per screen id), so they survive publishes. Others only read them. */
  const ROLES = [['signoff', 'Screen owner'], ['copy', 'Copy'], ['design', 'Design'], ['dev', 'Dev'], ['qa', 'QA'], ['tracking', 'Tracking']];
  const PARTS = ROLES.slice(1), BUILTIN = ROLES.length;
  /* The owner can add people and responsibilities of their own (settings/lists). An added responsibility is optional:
     it only shows in the table, and only counts as missing or to do, on screens where it has an owner or a status. */
  const extraPart = k => k.startsWith('x-');
  const used = (r, k) => !extraPart(k) || !!(r.roles[k] || r.st[k]);
  const STATUS = [['', 'To do'], ['doing', 'In progress'], ['done', 'Done'], ['na', 'Not needed']];
  const stLabel = v => (STATUS.find(x => x[0] === v) || STATUS[0])[1];
  /* Where each screen gets built. The default is read off the screen (source tag, checkout, sender); the owner can change it. */
  const PLATFORMS = [['', 'To decide'], ['website', 'Website (Storyblok)'], ['webapp', 'Lumion web app'], ['desktop', 'Lumion desktop app'], ['installer', 'Windows installer'],
    ['paddle', 'Paddle (checkout)'], ['hubspot', 'HubSpot (emails, forms)'], ['provider', 'Google / Microsoft']];
  /* favicons beside each platform: Lumion's own from lumion.com, the others from simple-icons (CC0) */
  const svg = (body, box) => '<svg class="fav" viewBox="' + (box || '0 0 24 24') + '" aria-hidden="true">' + body + '</svg>';
  const glyph = (d, fill) => svg('<path fill="' + fill + '" d="' + d + '"/>');
  const LUMION = '<img class="fav" alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAAZlBMVEUrVIa31OwtVoh8n8J9n8IuV4mPsM+Psc+TtNKTtdM/ZpS11Ot4m714m75AZ5V3mr2y0emgwNx2mb1CaJZBaZavzuawzueevtq21Oux0Oh7nsBEa5ihwdxDapd5nL+fv9uxz+i41u1XW6t/AAAAg0lEQVR42s3TRw6FMBAD0Ekgv/EbvYf4/pdEQggJUOItXj95Yc3IlfJPuz4IAKjYhAHwNAQgYkCNBMAyMDHgvMCtwgsGBjoGekWAxAyYBwFiIhUGIqOdWroDUNW/r2eHLclHn4DFLveTyJu9sKyiKY5A31iFfidY4r+MV1aXG3DXeckZe94bQLzrBDgAAAAASUVORK5CYII=">';
  const WINDOWS = svg('<path fill="#0078d4" d="M2 2h9.5v9.5H2zM12.5 2H22v9.5h-9.5zM2 12.500h9.500V22H2zM12.500 12.500H22V22h-9.500z"/>');
  const ICONS = {
    website: glyph('M13.953 11.462H9.088v2.34h4.748c.281 0 .538-.118.749-.305.187-.187.304-.468.304-.819a1.404 1.404 0 0 0-.257-.842c-.188-.234-.398-.374-.679-.374zm.164-2.83c.21-.14.304-.445.304-.843 0-.35-.094-.608-.257-.771a.935.935 0 0 0-.608-.234H9.088v2.105h4.374c.234 0 .468-.117.655-.257zM21.251 0H2.89c-.585 0-1.053.468-1.053 1.03v18.385c0 .562.468.912 1.03.912H5.58V24l3.368-3.65h12.304c.562 0 .913-.35.913-.935V1.053c0-.562-.351-1.03-.936-1.03zm-3.087 14.9a2.827 2.827 0 0 1-1.006 1.03c-.445.28-.936.538-1.497.655-.562.14-1.17.257-1.801.257H5.579v-13.1h9.403c.468 0 .866.094 1.24.305.351.187.679.444.936.748.524.64.806 1.443.795 2.27 0 .608-.164 1.192-.468 1.754a2.924 2.924 0 0 1-1.403 1.263c.748.21 1.333.585 1.778 1.123.42.561.631 1.286.631 2.199 0 .584-.117 1.076-.35 1.497z', '#09b3af'), webapp: LUMION, desktop: LUMION, installer: WINDOWS,
    paddle: svg('<rect width="24" height="24" rx="5" fill="#ffdd35"/><path transform="translate(4 4) scale(.667)" fill="#111" d="M2.363 7.904v.849a3.95 3.95 0 0 1 3.65 2.425c.198.476.3.987.299 1.502h.791c0-1.04.416-2.037 1.157-2.772a3.962 3.962 0 0 1 2.792-1.149V7.91a3.959 3.959 0 0 1-3.65-2.425 3.893 3.893 0 0 1-.299-1.502h-.791c0 1.04-.416 2.037-1.157 2.772a3.96 3.96 0 0 1-2.792 1.149M13.105 2.51H6.312V0h6.793c4.772 0 8.532 3.735 8.532 8.314 0 4.58-3.76 8.314-8.532 8.314H9.156V24H6.312v-9.882h6.793c3.319 0 5.688-2.352 5.688-5.804 0-3.451-2.37-5.804-5.688-5.804"/>'),
    hubspot: glyph('M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z', '#ff7a59'),
    provider: glyph('M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z', '#4285f4') + svg('<path fill="#f25022" d="M2 2h9.500v9.500H2z"/><path fill="#7fba00" d="M12.500 2H22v9.500h-9.500z"/><path fill="#00a4ef" d="M2 12.500h9.500V22H2z"/><path fill="#ffb900" d="M12.500 12.500H22V22h-9.500z"/>')
  };
  const favicon = v => ICONS[v] || '';
  const platLabel = v => (PLATFORMS.find(x => x[0] === v) || PLATFORMS[0])[1];
  const platformDefault = (codes, source) => codes.some(c => /^T14-0[234578]$/.test(c)) ? 'paddle' : codes.some(c => c === 'T1-13' || /^T15-/.test(c)) ? 'hubspot' :
    ({ site: 'website', account: 'webapp', webapp: 'webapp', desktop: 'desktop', installer: 'installer', provider: 'provider', email: 'webapp' })[source] || '';
  const platformFor = (id, codes, source) => {
    const base = platformDefault(codes, source), v = ownOf(id).platform, set = PLATFORMS.some(x => x[0] === v);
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
  const rolesFor = (id, A) => {
    const base = { signoff: A[0] || '', copy: '', design: '', dev: '', qa: '', tracking: 'Matteo' }, own = ownOf(id), out = {}, st = {}, changed = [];
    ROLES.forEach(([k]) => { base[k] = base[k] || ''; const v = clean(own[k]); out[k] = v === null ? base[k] : v; if (v !== null) changed.push(k); });
    PARTS.forEach(([k]) => { const v = own.st && own.st[k]; st[k] = STATUS.some(x => x[0] === v) ? v : ''; });
    return { roles: out, st, changed, base };
  };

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
        slice: k || '', sliceName: sl.name, team: sl.team, ...rolesFor(x.id, sl.A), ...platformFor(x.id, codes, tag.s), R: sl.R, C: sl.C,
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
.reg select.plat{font:inherit;font-size:12px;width:100%;max-width:190px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:3px 4px}
.reg td button{font-size:12px;padding:2px 8px;white-space:nowrap}
.reg tr.d td{background:var(--bg)}.reg .dg{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:6px 24px}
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
.reg .dd{position:relative;display:inline-block}.reg .dd>button{display:inline-flex;align-items:center;max-width:260px;font:inherit;font-size:13px;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:6px;padding:4px 8px;cursor:pointer}.reg .dd>button>span:not(.av):not(.caret){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.reg .dd .caret{margin-left:8px;color:var(--mut)}
.reg .dd ul{position:absolute;z-index:30;left:0;top:calc(100% + 2px);margin:0;padding:4px 0;list-style:none;min-width:100%;width:max-content;max-width:min(300px,80vw);max-height:300px;overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.18);font-size:13px}.reg .dd ul[hidden]{display:none}.reg .dd li{display:flex;align-items:center;padding:5px 12px;cursor:pointer;overflow-wrap:anywhere}.reg .dd li[aria-selected="true"]{font-weight:700}.reg .dd li:hover,.reg .dd li.on{background:rgba(127,127,127,.18)}
.reg-s{color:var(--mut);font-size:12px;margin:0 0 6px;min-height:1em}
.reg .roles{margin:0 0 10px;padding-bottom:6px;border-bottom:1px solid var(--line)}.reg .roles h4{margin:4px 0;font-size:12px;color:var(--mut)}.reg .roles p{margin:4px 0}
.reg .part{display:grid;grid-template-columns:110px minmax(0,180px) minmax(0,140px);gap:6px;align-items:center;margin:0 0 4px}
@media(max-width:900px){.reg table,.reg tbody,.reg tr,.reg td,.reg tr.j th{display:block;width:auto}.reg colgroup,.reg thead{display:none}
.reg tr{border-top:2px solid var(--line)}.reg td{border-top:0;padding:3px 8px}.reg td[data-l]::before{content:attr(data-l) ": ";color:var(--mut);font-size:12px}.reg td[data-l]>*{vertical-align:top}}`;
  document.head.appendChild(st);

  let ON = false, VIEW = 'screens';
  const F = { q: '', j: '', k: '', p: '', s: '', who: '', role: '', st: '', pl: '', open: false, gap: false }, shown = new Set();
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
  const stMatch = r => {
    if (!F.st) return true;
    const own = F.who ? PARTS.map(([k]) => k).filter(k => r.roles[k] === F.who && (k !== 'tracking' || r.changed.includes(k))) : [];
    const ks = PARTS.some(([k]) => k === F.role) ? [F.role] : own.length ? own : PARTS.map(([k]) => k), live = ks.filter(k => r.st[k] !== 'na' && used(r, k));
    if (F.st === 'done') return live.length > 0 && live.every(k => r.st[k] === 'done');
    return live.some(k => r.st[k] === (F.st === 'todo' ? '' : F.st));
  };
  const match = r => (!F.j || r.journey === F.j) && (!F.k || r.slice === F.k) && (!F.p || r.p === F.p) && (!F.s || r.s === F.s) && (!F.who || (F.role ? r.roles[F.role] === F.who : ROLES.some(([k]) => (k !== 'tracking' || r.changed.includes(k)) && r.roles[k] === F.who))) &&
    stMatch(r) && (!F.pl || (F.pl === 'none' ? !r.platform : r.platform === F.pl)) &&
    (!F.open || r.questions.length) && (!F.gap || !r.roles.signoff || PARTS.some(([k]) => r.st[k] !== 'na' && used(r, k) && !r.roles[k])) &&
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
  const opt = (v, t, cur) => '<option value="' + e(v) + '"' + (v === cur ? ' selected' : '') + '>' + e(t) + '</option>';
  const everyone = all => uniq([...TEAM, ...lists().people, ...all.flatMap(r => ROLES.map(([k]) => r.roles[k]))]).filter(Boolean);
  /* a colored initial beside each name; the team and added people get their own color, anyone else one from the name */
  const COLORS = ['#2f5fc4', '#b4531f', '#0b7a5c', '#7a4bc4', '#b0306b', '#8a5a00', '#0e7490', '#b3261e', '#3f6212', '#5b6472', '#4338ca', '#9d174d'];
  const colorOf = n => { let i = TEAM.indexOf(n); if (i < 0) i = [...n].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7); return COLORS[i % COLORS.length]; };
  const bubble = n => '<span class="av" aria-hidden="true"' + (n ? ' style="background:' + colorOf(n) + '">' + e(Array.from(n)[0].toUpperCase()) : '>') + '</span>';
  const person = n => n ? '<span class="who">' + bubble(n) + e(n) + '</span>' : '<span class="todo">to assign</span>';
  const partLine = (r, k, l) => r.st[k] === 'na' ? l + ': not needed' : l + ': ' + person(r.roles[k]) + (r.st[k] ? ' <span class="pr">' + stLabel(r.st[k]) + '</span>' : '');
  function roleBlock(r, all) {
    const dis = loaded ? '' : ' disabled';
    const twins = all.filter(y => y.id === r.id && y.code !== r.code).map(y => y.code);
    const shared = twins.length ? '<p class="mut">Same screen as ' + e(twins.join(', ')) + ': they share these owners.</p>' : '';
    const raci = r.R && r.R.length ? '<p class="mut">RACI for this slice, does the work: ' + e(r.R.join(', ')) + '</p>' : '';
    if (!canEdit) return '<div class="roles"><h4>Owners</h4><p><b>Screen owner:</b> ' + person(r.roles.signoff) + '</p>' + PARTS.filter(([k]) => used(r, k)).map(([k, l]) => '<p>' + partLine(r, k, '<b>' + e(l) + '</b>') + '</p>').join('') + raci + '</div>';
    const pick = ([k, l]) => '<div class="part"><b>' + e(l) + '</b><span class="pick">' + bubble(r.roles[k]) + '<select data-role="' + k + '" data-id="' + e(r.id) + '" aria-label="' + e(l) + (k === 'signoff' ? '' : ' owner') + '"' + dis + '>' +
      opt('', 'To assign', r.roles[k]) + everyone(all).map(n => opt(n, n, r.roles[k])).join('') + '</select></span>' +
      (k === 'signoff' ? '<span></span>' : '<select data-st="' + k + '" data-id="' + e(r.id) + '" aria-label="' + e(l) + ' status"' + dis + '>' + STATUS.map(([v, t]) => opt(v, t, r.st[k])).join('') + '</select>') + '</div>';
    return '<div class="roles" data-row="' + e(r.code) + '"><h4>Owners on this screen</h4>' + shared + ROLES.map(pick).join('') +
      '<p><input type="text" data-new="' + e(r.id) + '" placeholder="Someone else" aria-label="Name of another person" maxlength="60"' + dis + '> <select data-newrole="' + e(r.id) + '" aria-label="Part for that person"' + dis + '>' + ROLES.map(([k, l]) => '<option value="' + k + '">' + e(l) + '</option>').join('') + '</select> ' +
      '<button type="button" data-add="' + e(r.id) + '"' + dis + '>Add</button>' + (r.changed.length ? ' <button type="button" data-reset="' + e(r.id) + '"' + dis + '>Back to default owners</button>' : '') + '</p>' + raci + '</div>';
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
    ['roles', 'settings'].forEach(col => store.collection(col).onSnapshot(snap => {
      Object.keys(stored).filter(p => p.startsWith(col + '/')).forEach(p => delete stored[p]);
      snap.docs.forEach(d => { stored[col + '/' + d.id] = d.data(); });
      applyLists();
      if (!snap.metadata.fromCache) fresh.add(col);
      if (fresh.size === 2) { loaded = true; note = ''; }
      redraw();
    }, err => { note = 'Saved owner changes stopped loading (' + (err && err.code || 'error') + ').'; loaded = false; redraw(); }));
  }

  function body(all) {
    let h = '', j = '', n = 0;
    all.filter(match).forEach(r => {
      n++;
      if (r.journey !== j) { j = r.journey; h += '<tr class="j"><th colspan="7">' + e(j) + '</th></tr>'; }
      const goes = r.goes.length ? r.goes.map(x => link(x)).join(' ') : r.next ? link(r.next) + ' <small>next step, no click area</small>' : '<small>end of journey</small>';
      const ev = r.events.length ? r.events.map(v => '<div>' + e(v) + '</div>').join('') + (r.evFrom === 'proposed' ? '<span class="pr">proposed</span>' : r.evFrom === 'notes' ? '<span class="pr">from screen notes</span>' : '') : '<small>none named</small>';
      const open = shown.has(r.code);
      h += '<tr data-c="' + e(r.code) + '"><td>' + link(r, true) + '<small>' + e(r.source) + '</small></td>' +
        '<td data-l="Platform">' + (canEdit ? '<span class="pick">' + favicon(r.platform) + '<select class="plat" data-pl="1" data-id="' + e(r.id) + '" aria-label="Platform for ' + e(r.code) + '"' + (loaded ? '' : ' disabled') + '>' + PLATFORMS.map(([v, t]) => opt(v, t, r.platform)).join('') + '</select></span>' : (r.platform ? favicon(r.platform) + e(platLabel(r.platform)) : '<span class="todo">to decide</span>')) + '</td>' +
        '<td data-l="Stage">' + TAGS.chip('p', r.p).replace(/^/, '<span class="tgrow">') + '</span><small>' + e(r.stage) + '</small></td>' +
        '<td data-l="Goes to">' + goes + '</td><td data-l="Events">' + ev + '</td>' +
        '<td data-l="Owner"><b>' + e(r.team || 'to assign') + '</b><small>Screen owner: ' + person(r.roles.signoff) + '</small>' + PARTS.filter(([k]) => used(r, k)).map(([k, l]) => '<small>' + partLine(r, k, e(l)) + '</small>').join('') + '</td>' +
        '<td><button type="button" aria-expanded="' + open + '" data-d="' + e(r.code) + '">' + (open ? 'Hide' : 'Details') + '</button>' + (r.questions.length ? '<small>' + r.questions.length + ' open</small>' : '') + '</td></tr>' +
        (open ? '<tr class="d"><td colspan="7">' + roleBlock(r, all) + detail(r) + '</td></tr>' : '');
    });
    return { h: h || '<tr><td colspan="7">No screen matches.</td></tr>', n };
  }
  /* My tasks: what one person owns, grouped by responsibility. The name is remembered in this browser. */
  let me = '', taskShow = 'open', taskAct = '';
  const taskOpen = new Set();
  try { me = localStorage.getItem('lumion-me') || ''; } catch (x) {}
  const remember = n => { me = n; try { localStorage.setItem('lumion-me', n); history.replaceState(null, '', '#tasks' + (n ? '=' + encodeURIComponent(n) : '')); } catch (x) {} };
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
  function drawTasks() {
    const $ = id => document.getElementById(id);
    $('panel').hidden = false; $('screen').hidden = true; $('side').hidden = true; if (window.hidePrev) hidePrev();
    document.querySelector('main').classList.add('wide', 'mapmode');
    ['prev', 'next', 'all'].forEach(i => $(i).hidden = true);
    if ($('copy')) $('copy').hidden = true; if ($('onmap')) $('onmap').hidden = true;
    $('title').textContent = 'My tasks'; $('back').hidden = !hist.length;
    $('panel').innerHTML = '<div class="reg"><h2>My tasks: ' + e(GROUP) + '</h2><p class="reg-f"><span>Tasks for </span><span><select data-t="who" aria-label="Person"></select></span> <label>Show <select data-t="show" aria-label="Which tasks">' +
      opt('open', 'To do and in progress', taskShow) + opt('done', 'Done', taskShow) + opt('all', 'Everything', taskShow) + '</select></label> <label>Action <select data-t="act" aria-label="Action"></select></label></p><p class="reg-s" aria-live="polite"></p><div class="reg-t"></div></div>';
    const root = $('panel').firstElementChild, box = root.querySelector('.reg-t'), sel = root.querySelector('[data-t="who"]');
    let syncMe = null;
    const fill = () => {
      hidePv();
      const all = rows(), tasks = tasksOf(all), names = everyone(all);
      /* remember the row and control in focus, and anything half typed in an opened Details */
      const ctl = 'a[href],button,input,select';
      const at = document.activeElement && box.contains(document.activeElement) ? document.activeElement : null;
      const groups = () => [...box.querySelectorAll('tr[data-key]')].map(t => ({ key: t.dataset.key, list: [t, t.nextElementSibling].filter((x, n) => x && (!n || x.classList.contains('d'))).flatMap(x => [...x.querySelectorAll(ctl)]) }));
      const sig = el => [el.tagName, el.getAttribute('data-ts'), el.getAttribute('data-role'), el.getAttribute('data-st'), el.getAttribute('data-more'), el.getAttribute('data-go')].join('|');
      const before = at ? groups() : [], gi = before.findIndex(g => g.list.includes(at)), ci = gi < 0 ? -1 : before[gi].list.indexOf(at);
      const pick0 = at && at.dataset.pick, was = at && sig(at), caret = at && at.type === 'text' ? [at.selectionStart, at.selectionEnd] : null;
      const typed = [...box.querySelectorAll('tr.d')].map(t => { const i = t.querySelector('input[data-new]'); return i && [t.dataset.of, i.value, t.querySelector('select[data-newrole]').value]; }).filter(Boolean);
      const acts = [...PARTS, ['signoff', 'Sign off']];
      if (taskAct && !acts.some(([k]) => k === taskAct)) taskAct = '';
      const actSel = root.querySelector('[data-t="act"]');
      actSel.innerHTML = opt('', 'All actions', taskAct) + acts.map(([k, l]) => opt(k, l, taskAct)).join('');
      actSel.parentElement.hidden = !me;
      sel.innerHTML = opt('', 'Everyone (overview)', me) + uniq(me ? [...names, me] : names).map(n => opt(n, n, me)).join('');
      if (syncMe) syncMe(); else syncMe = dropdown(sel, bubbleFor);
      root.querySelector('.reg-s').textContent = status();
      const where = r => r.platform ? favicon(r.platform) + e(platLabel(r.platform)) : '<span class="todo">to decide</span>';
      let h = '';
      if (!me) {
        h = '<table class="sum"><thead><tr><th>Person</th><th>To do</th><th>In progress</th><th>Done</th><th>Signs off</th></tr></thead><tbody>' + names.map(n => {
          const c = count(tasks.filter(t => t.n === n)), so = signsOf(all, n).length;
          return c[0] + c[1] + c[2] + so ? '<tr><td><button type="button" data-pick="' + e(n) + '">' + person(n) + '</button></td><td data-l="To do">' + c[0] + '</td><td data-l="In progress">' + c[1] + '</td><td data-l="Done">' + c[2] + '</td><td data-l="Signs off">' + so + '</td></tr>' : '';
        }).join('') + '</tbody></table>';
      } else {
        const own = tasks.filter(t => t.n === me), c = count(own), so = signsOf(all, me);
        const want = t => taskShow === 'all' || (taskShow === 'done' ? t.st === 'done' : t.st !== 'done');
        h = '<p>' + person(me) + ': <b>' + c[0] + '</b> to do, <b>' + c[1] + '</b> in progress, <b>' + c[2] + '</b> done.' + '</p>';
        /* one row per action: the parts this person owns, then the screens they sign off */
        const items = own.filter(t => want(t) || taskOpen.has(t.r.id + '|' + t.k)).map(t => ({ r: t.r, k: t.k, l: t.l, st: t.st }))
          .concat(so.filter(r => taskShow !== 'done').map(r => ({ r, k: 'signoff', l: 'Sign off', ready: ready(r) })))
          .filter(t => !taskAct || t.k === taskAct);
        if (items.length) h += '<table class="mine"><colgroup><col style="width:24%"><col style="width:11%"><col style="width:19%"><col style="width:19%"><col style="width:18%"><col style="width:9%"></colgroup><thead><tr><th>Screen</th><th>Action</th><th>Journey</th><th>Platform</th><th>Status</th><th></th></tr></thead><tbody>' + items.map(t => {
          const { r, k, l, st } = t, key = r.id + '|' + k, open = taskOpen.has(key);
          const status = k === 'signoff' ? (t.ready ? 'Ready to sign off' : '<small>Waiting for its parts</small>') :
            canEdit ? '<select data-ts="' + e(r.id) + '" data-k="' + k + '" aria-label="Status of ' + e(l + ' on ' + r.code) + '"' + (loaded ? '' : ' disabled') + '>' + STATUS.map(([v, x]) => opt(v, x, st)).join('') + '</select>' : e(stLabel(st));
          return '<tr data-key="' + e(key) + '"><td data-l="Screen">' + link(r, true) + '</td><td data-l="Action">' + e(l) + '</td><td data-l="Journey">' + e(r.journey) + '</td><td data-l="Platform">' + where(r) + '</td><td data-l="Status">' + status +
            '</td><td><button type="button" data-more="' + e(key) + '" aria-expanded="' + open + '">' + (open ? 'Hide' : 'Details') + '</button></td></tr>' +
            (open ? '<tr class="d" data-of="' + e(key) + '"><td colspan="6">' + roleBlock(r, all) + detail(r) + '</td></tr>' : '');
        }).join('') + '</tbody></table>';
        if (!own.length && !so.length) h += '<p>Nothing is assigned to this name yet.</p>';
        else if (!items.length) h += '<p>No tasks match the filters.</p>';
      }
      box.innerHTML = h;
      typed.forEach(([of, v, k]) => { const t = box.querySelector('tr.d[data-of="' + CSS.escape(of) + '"]'), i = t && t.querySelector('input[data-new]'); if (i) { i.value = v; t.querySelector('select[data-newrole]').value = k; } });
      if (at) {
        const after = groups(), same = gi < 0 ? null : after.find(g => g.key === before[gi].key);
        let el = pick0 ? box.querySelector('[data-pick="' + CSS.escape(pick0) + '"]') : null;
        if (same) el = same.list[ci] && sig(same.list[ci]) === was ? same.list[ci] : same.list.find(x => sig(x) === was) || same.list[0];
        /* the row left the list: go on to the one that took its place */
        else if (gi >= 0 && after.length) { const g = after[Math.min(gi, after.length - 1)]; el = g.list.find(x => x.dataset.ts) || g.list[0]; }
        el = el || root.querySelector('.dd button'); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' });
        if (caret && el.type === 'text') el.setSelectionRange(caret[0], caret[1]);
      }
    };
    let due = 0;
    redraw = () => { if (!due) due = setTimeout(() => { due = 0; if (ON && root.isConnected) fill(); }, 50); };
    root.addEventListener('change', ev => {
      const c = ev.target;
      if (c.dataset.t === 'who') remember(c.value);
      else if (c.dataset.t === 'show') taskShow = c.value;
      else if (c.dataset.t === 'act') taskAct = c.value;
      else if (c.dataset.ts && loaded && canEdit) save(c.dataset.ts, withStatus(ownOf(c.dataset.ts), c.dataset.k, c.value));
      else return;
      fill();
    });
    root.addEventListener('click', ev => {
      const pick = ev.target.closest('[data-pick]'), more = ev.target.closest('[data-more]'), a = ev.target.closest('a[data-go]');
      if (pick) { remember(pick.dataset.pick); fill(); root.querySelector('.dd button').focus(); }
      if (more) { const k = more.dataset.more; if (!taskOpen.delete(k)) { /* one Details per screen: opening it under another action moves it there */
        const id = k.split('|')[0]; [...taskOpen].filter(x => x.split('|')[0] === id).forEach(x => taskOpen.delete(x)); taskOpen.add(k); } fill(); (box.querySelector('[data-more="' + CSS.escape(k) + '"]') || box.querySelector('[data-more]') || root.querySelector('.dd button')).focus(); }
      if (a) { ev.preventDefault(); const at = find(a.dataset.go); if (at) { hist.push(['reg', window.scrollY, VIEW]); ON = false; go(at[0], at[1], false); try { history.replaceState(null, '', '#' + a.dataset.go); } catch (x) {} } }
    });
    const over = ev => { const a = ev.target.closest('a[data-pv]'); if (a) showPv(a); };
    const out = ev => { const a = ev.target.closest('a[data-pv]'); if (a && !a.contains(ev.relatedTarget)) hidePv(); };
    root.addEventListener('mouseover', over); root.addEventListener('focusin', over);
    root.addEventListener('mouseout', out); root.addEventListener('focusout', out);
    wireRoles(root, () => rows(), fill);
    root.addEventListener('keydown', ev => ev.stopPropagation());
    fill();
  }

  function wireRoles(root, all, refill) {
    root.addEventListener('change', ev => {
      const c = ev.target, k = c.dataset.role || c.dataset.st || c.dataset.pl; if (!k || !c.dataset.id || !loaded || !canEdit) return;
      const r = all().find(y => y.id === c.dataset.id);
      if (c.dataset.pl) save(r.id, withPlatform(ownOf(r.id), r, c.value)); else if (c.dataset.role) setRole(r, k, c.value); else save(r.id, withStatus(ownOf(r.id), k, c.value));
      refill();
    });
    root.addEventListener('click', ev => {
      const add = ev.target.closest('[data-add]'), back = ev.target.closest('[data-reset]');
      if ((!add && !back) || !loaded || !canEdit) return;
      if (back) { const { st, platform } = ownOf(back.dataset.reset); save(back.dataset.reset, Object.assign({}, st && { st }, platform !== undefined && { platform })); }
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

  let ddN = 0;
  function dropdown(select, icon) {
    const id = 'regdd' + (++ddN), wrap = document.createElement('span'); wrap.className = 'dd';
    wrap.innerHTML = '<button type="button" aria-haspopup="listbox" aria-expanded="false"></button><ul id="' + id + '" role="listbox" tabindex="-1" hidden></ul>';
    select.after(wrap); select.hidden = true;
    const btn = wrap.firstChild, list = wrap.lastChild, name = select.getAttribute('aria-label');
    let at = 0, sig = '', typed = '', typedAt = 0;
    list.setAttribute('aria-label', name);
    const face = o => icon(o.value) + '<span>' + e(o.textContent) + '</span>';
    const mark = () => {
      [...list.children].forEach((li, i) => li.classList.toggle('on', i === at));
      const li = list.children[at]; if (li) { list.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
    };
    const sync = () => {
      const o = select.options[select.selectedIndex] || select.options[0]; if (!o) return;
      btn.innerHTML = face(o) + '<span class="caret" aria-hidden="true">▾</span>'; btn.setAttribute('aria-label', name + ': ' + o.textContent);
      const next = [...select.options].map(x => x.value + '\u0001' + x.textContent).join('\u0002') + '\u0002' + select.value;
      if (next === sig) return;
      sig = next;
      list.innerHTML = [...select.options].map((x, i) => '<li role="option" id="' + id + '-' + i + '" aria-selected="' + (x.value === select.value) + '">' + face(x) + '</li>').join('');
      at = Math.min(at, select.options.length - 1); if (!list.hidden) mark();
    };
    const close = focus => { if (list.hidden) return; list.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (focus) btn.focus(); };
    const open = () => { list.hidden = false; btn.setAttribute('aria-expanded', 'true'); at = Math.max(0, select.selectedIndex); list.focus({ preventScroll: true }); mark(); };
    const choose = i => {
      const o = select.options[i]; close(true);
      if (!o || o.value === select.value) return;
      select.value = o.value; sync();
      ['input', 'change'].forEach(t => select.dispatchEvent(new Event(t, { bubbles: true })));
    };
    btn.addEventListener('mousedown', ev => ev.preventDefault());
    btn.addEventListener('click', () => { if (list.hidden) open(); else close(true); });
    btn.addEventListener('keydown', ev => { if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); ev.stopPropagation(); open(); } });
    list.addEventListener('click', ev => { const li = ev.target.closest('li'); if (li) choose([...list.children].indexOf(li)); });
    list.addEventListener('mousedown', ev => ev.preventDefault());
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
        const all = [...select.options].map(o => o.textContent.toLowerCase()), from = typed.length > 1 ? at : at + 1;
        const hit = all.map((t, i) => (from + i) % all.length).find(i => all[i].startsWith(typed));
        if (hit === undefined) return;
        at = hit;
      } else return;
      ev.preventDefault(); mark();
    });
    wrap.addEventListener('focusout', ev => { if (!wrap.contains(ev.relatedTarget)) close(false); });
    sync();
    return sync;
  }
  const bubbleFor = v => v ? bubble(v) : '';

  function drawReg() {
    const $ = id => document.getElementById(id); let all = rows();
    $('panel').hidden = false; $('screen').hidden = true; $('side').hidden = true; if (window.hidePrev) hidePrev();
    document.querySelector('main').classList.add('wide', 'mapmode');
    ['prev', 'next', 'all'].forEach(i => $(i).hidden = true); $('back').hidden = false;
    if ($('copy')) $('copy').hidden = true; if ($('onmap')) $('onmap').hidden = true;
    $('title').textContent = 'All screens'; $('back').hidden = !hist.length; /* nothing to go back to when opened from its address */
    const who = everyone(all);
    $('panel').innerHTML = '<div class="reg"><h2>All screens: ' + e(GROUP) + '</h2>' +
      '<details class="reg-m" hidden><summary>People and responsibilities</summary>' +
      '<p><b>Added people:</b> <span data-l="people"></span> <input type="text" data-m="person" placeholder="Name" aria-label="Name of a new person" maxlength="60"> <button type="button" data-madd="person">Add person</button></p>' +
      '<p><b>Added responsibilities:</b> <span data-l="parts"></span> <input type="text" data-m="part" placeholder="For example Legal" aria-label="Name of a new responsibility" maxlength="40"> <button type="button" data-madd="part">Add responsibility</button></p>' +
      '<p class="reg-msg mut" aria-live="polite"></p></details>' +
      '<div class="reg-f"><input type="search" data-f="q" placeholder="Filter: code, name, event" size="30" aria-label="Filter rows" value="' + e(F.q) + '">' +
      '<select data-f="j" aria-label="Journey">' + opt('', 'All journeys', F.j) + uniq(all.map(r => r.journey)).map(v => opt(v, v, F.j)).join('') + '</select>' +
      '<select data-f="k" aria-label="Slice">' + opt('', 'All slices', F.k) + Object.keys(R.slices).map(k => opt(k, k + '. ' + R.slices[k].name, F.k)).join('') + '</select>' +
      '<select data-f="pl" aria-label="Platform">' + opt('', 'All platforms', F.pl) + PLATFORMS.map(([v, t]) => opt(v || 'none', t, F.pl)).join('') + '</select>' +
      '<select data-f="p" aria-label="Purpose">' + opt('', 'All purposes', F.p) + TAGS.purposes.map(v => opt(v.id, v.label, F.p)).join('') + '</select>' +
      '<select data-f="s" aria-label="Source">' + opt('', 'All sources', F.s) + TAGS.sources.map(v => opt(v.id, v.label, F.s)).join('') + '</select>' +
      '<select data-f="who" aria-label="Person">' + opt('', 'Any owner', F.who) + who.map(v => opt(v, v, F.who)).join('') + '</select>' +
      '<select data-f="role" aria-label="Role of that person">' + opt('', 'In any role (default tracking not counted)', F.role) + ROLES.map(([k, l]) => opt(k, 'Role: ' + l, F.role)).join('') + '</select>' +
      '<select data-f="st" aria-label="Status">' + opt('', 'Any status', F.st) + opt('todo', 'Something to do', F.st) + opt('doing', 'Something in progress', F.st) + opt('done', 'All parts done', F.st) + '</select>' +
      '<label><input type="checkbox" data-f="open"' + (F.open ? ' checked' : '') + '>Has open questions</label>' +
      '<label><input type="checkbox" data-f="gap"' + (F.gap ? ' checked' : '') + '>Owner missing</label><span class="reg-n" aria-live="polite"></span></div>' +
      '<div class="reg-b" hidden><b></b><select data-b="role" aria-label="Role to assign">' + ROLES.map(([k, l]) => '<option value="' + k + '">' + l + '</option>').join('') + '<option value="platform">Platform</option></select>' +
      '<select data-b="plat" aria-label="Platform to assign" hidden>' + PLATFORMS.map(([v, t]) => opt(v, t, '')).join('') + '</select>' +
      '<input type="text" data-b="name" list="reg-people" placeholder="Person" aria-label="Person to assign" maxlength="60"><datalist id="reg-people"></datalist>' +
      '<button type="button" data-bulk="set">Set</button><button type="button" data-bulk="reset">Back to default</button></div><p class="reg-s" aria-live="polite"></p>' +
      '<table><colgroup><col style="width:17%"><col style="width:16%"><col style="width:11%"><col style="width:14%"><col style="width:18%"><col style="width:16%"><col style="width:8%"></colgroup><thead><tr><th>Screen</th><th>Platform</th><th>Stage and purpose</th><th>Goes to</th><th>Events</th><th>Owner</th><th></th></tr></thead><tbody></tbody></table></div>';
    const root = $('panel').querySelector('.reg'), tb = root.querySelector('tbody');
    const syncWho = dropdown(root.querySelector('[data-f="who"]'), bubbleFor), syncPlat = dropdown(root.querySelector('[data-f="pl"]'), v => favicon(v));
    const bar = root.querySelector('.reg-b'), labels = {};
    const disarm = () => bar.querySelectorAll('[data-bulk]').forEach(x => { x.textContent = labels[x.dataset.bulk] || (labels[x.dataset.bulk] = x.textContent); delete x.dataset.sure; });
    disarm();
    const fill = () => {
      hidePv(); all = rows();
      /* keep focus, typed names and picked roles where they are while the rows are rebuilt */
      const ctl = 'a[href],button,input,select';
      const at = document.activeElement && tb.contains(document.activeElement) ? document.activeElement : null;
      const rowOf = el => { const x = el.closest('[data-row]'); if (x) return x.dataset.row; let t = el.closest('tr'); if (t && t.classList.contains('d')) t = t.previousElementSibling; const d = t && t.querySelector('[data-d]'); return d && d.dataset.d; };
      const trsOf = code => { const d = tb.querySelector('[data-d="' + CSS.escape(code) + '"]'); if (!d) return []; const t = d.closest('tr'), n = t.nextElementSibling; return n && n.classList.contains('d') ? [t, n] : [t]; };
      const inRow = code => trsOf(code).flatMap(t => [...t.querySelectorAll(ctl)]);
      const code = at && rowOf(at), idx = code ? inRow(code).indexOf(at) : -1;
      const sig = el => [el.tagName, el.tagName === 'SELECT' ? '' : el.value, el.getAttribute('data-role'), el.getAttribute('data-st'), el.getAttribute('data-pl'), el.getAttribute('href')].join('|'), was = at && sig(at);
      const caret = at && at.type === 'text' ? [at.selectionStart, at.selectionEnd] : null;
      const typed = [...tb.querySelectorAll('.roles[data-row]')].map(x => [x.dataset.row, x.querySelector('input[data-new]').value, x.querySelector('select[data-newrole]').value]);
      if (F.role && !ROLES.some(([k]) => k === F.role)) F.role = '';
      if (F.who && !everyone(all).includes(F.who)) F.who = '';
      const b = body(all); tb.innerHTML = b.h; root.querySelector('.reg-n').textContent = b.n + ' of ' + all.length + ' screens';
      typed.forEach(([c, v, k]) => { const x = tb.querySelector('.roles[data-row="' + CSS.escape(c) + '"]'); if (x) { x.querySelector('input[data-new]').value = v; x.querySelector('select[data-newrole]').value = k; } });
      if (code) { const list = inRow(code), el = list[idx] && sig(list[idx]) === was ? list[idx] : list.find(x => sig(x) === was) || tb.querySelector('[data-d="' + CSS.escape(code) + '"]'); if (el) { el.focus({ preventScroll: true }); if (caret && el.type === 'text') el.setSelectionRange(caret[0], caret[1]); }
        else root.querySelector('[data-f="st"]').focus({ preventScroll: true }); /* the row left the filtered list */ }
      bar.hidden = !canEdit; bar.querySelector('b').textContent = 'Assign on the ' + uniq(all.filter(match).map(r => r.id)).length + ' screens shown:';
      bar.querySelectorAll('select,input,button').forEach(x => { x.disabled = !loaded || !b.n; });
      root.querySelector('#reg-people').innerHTML = everyone(all).map(n => '<option value="' + e(n) + '">').join('');
      root.querySelector('.reg-s').textContent = status();
      const L = lists(), m = root.querySelector('.reg-m'), chip = (kind, key, label) => '<span class="chip">' + (kind === 'person' ? bubble(label) : '') + e(label) + ' <button type="button" data-mdel="' + kind + '" data-key="' + e(key) + '" aria-label="Remove ' + e(label) + '"' + (loaded ? '' : ' disabled') + '>×</button></span>';
      m.hidden = !canEdit;
      /* only rebuilt when the list changes, so focus and a half-done "Click again" survive other redraws */
      const chips = (sel, html) => { const el = m.querySelector(sel), sig = html + loaded; if (el.dataset.sig !== sig) { el.dataset.sig = sig; el.innerHTML = html; } };
      chips('[data-l="people"]', L.people.map(n => chip('person', n, n)).join(' ') || '<span class="mut">none yet</span>');
      chips('[data-l="parts"]', L.parts.map(p => chip('part', p.k, p.l)).join(' ') || '<span class="mut">none yet</span>');
      m.querySelectorAll('input,[data-madd]').forEach(x => { x.disabled = !loaded; });
      /* the lists can change, so the selects that name people and roles are refilled */
      const refill = (el, html) => { const v = el.value; el.innerHTML = html; el.value = v; if (el.selectedIndex < 0) el.selectedIndex = 0; };
      const roleOpts = pre => ROLES.map(([k, l]) => '<option value="' + k + '">' + pre + e(l) + '</option>').join('');
      refill(root.querySelector('[data-f="who"]'), '<option value="">Any owner</option>' + everyone(all).map(n => '<option value="' + e(n) + '">' + e(n) + '</option>').join(''));
      refill(root.querySelector('[data-f="role"]'), '<option value="">In any role (default tracking not counted)</option>' + roleOpts('Role: '));
      refill(bar.querySelector('[data-b="role"]'), roleOpts('') + '<option value="platform">Platform</option>');
      syncWho(); syncPlat();
    };
    let due = 0; /* many writes in a row redraw once */
    redraw = () => { if (!due) due = setTimeout(() => { due = 0; if (ON && root.isConnected) fill(); }, 50); };
    bar.addEventListener('click', ev => {
      const x = ev.target.closest('[data-bulk]'); if (!x || !loaded || !canEdit) return;
      const what = x.dataset.bulk, role = bar.querySelector('[data-b="role"]').value, name = bar.querySelector('[data-b="name"]').value.trim();
      const plat = bar.querySelector('[data-b="plat"]').value;
      if (what !== 'reset' && role !== 'platform' && !name) { bar.querySelector('[data-b="name"]').focus(); return; }
      const shownRows = all.filter(match), ids = uniq(shownRows.map(r => r.id));
      if (ev.detail > 1) return; /* a double-click is not a confirmation */
      /* a change to many screens takes a second click */
      if (x.dataset.sure !== String(shownRows.length)) { disarm(); x.dataset.sure = String(shownRows.length); x.textContent = 'Click again: ' + labels[what].toLowerCase() + ' on ' + ids.length + (ids.length < shownRows.length ? ' (some repeat across journeys)' : ''); return; }
      disarm();
      ids.forEach(id => {
        const r = shownRows.find(y => y.id === id), own = ownOf(id);
        if (role === 'platform') { const next = what === 'reset' ? withPlatform(own, r, r.platBase) : withPlatform(own, r, plat); if (JSON.stringify(next) !== JSON.stringify(own)) save(id, next); return; }
        if (what === 'reset') { if (role in own) { const rest = Object.assign({}, own); delete rest[role]; save(id, rest); } return; }
        const next = withRole(own, r, role, name);
        if (JSON.stringify(next) !== JSON.stringify(own)) save(id, next);
      });
      fill();
    });
    const panel = root.querySelector('.reg-m');
    const addTo = kind => {
      const i = panel.querySelector('[data-m="' + kind + '"]'), v = i.value.trim(), L = lists(), low = v.toLowerCase();
      if (!v || !loaded || !canEdit) { i.focus(); return; }
      const taken = kind === 'person' ? everyone(all).some(n => n.toLowerCase() === low) : ROLES.some(([, l]) => l.toLowerCase() === low) || low === 'platform';
      panel.querySelector('.reg-msg').textContent = taken ? '“' + v + '” is already in the list.' : '';
      if (taken) { i.focus(); return; }
      if (kind === 'person') { if (!everyone(all).some(n => n.toLowerCase() === low)) saveLists({ people: [...L.people, v.slice(0, 60)], parts: L.parts }); }
      else if (!ROLES.some(([, l]) => l.toLowerCase() === low) && low !== 'platform') {
        /* the same name gives the same key, so adding a removed responsibility again brings its entries back */
        const slug = low.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 38) || [...low].map(c => c.codePointAt(0).toString(36)).join('').slice(0, 38);
        const k = L.parts.some(p => p.k === 'x-' + slug) ? 'x-' + slug.slice(0, 30) + '-' + Date.now().toString(36) : 'x-' + slug;
        saveLists({ people: L.people, parts: [...L.parts, { k, l: v.slice(0, 40) }] });
      }
      i.value = ''; fill(); i.focus();
    };
    panel.addEventListener('click', ev => {
      const add = ev.target.closest('[data-madd]'), del = ev.target.closest('[data-mdel]');
      if (add) return addTo(add.dataset.madd);
      if (!del || !loaded || !canEdit) return;
      const L = lists(), key = del.dataset.key;
      /* removing a responsibility takes it off every screen, so it takes a second click */
      if (del.dataset.mdel === 'part') {
        if (ev.detail > 1) return;
        if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = 'Click again to remove'; return; }
        saveLists({ people: L.people, parts: L.parts.filter(p => p.k !== key) });
      } else saveLists({ people: L.people.filter(n => n !== key), parts: L.parts });
      fill(); panel.querySelector('[data-m="' + del.dataset.mdel + '"]').focus();
    });
    panel.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.repeat && ev.target.dataset.m) { ev.preventDefault(); addTo(ev.target.dataset.m); } });
    bar.addEventListener('input', () => { const pl = bar.querySelector('[data-b="role"]').value === 'platform'; bar.querySelector('[data-b="plat"]').hidden = !pl; bar.querySelector('[data-b="name"]').hidden = pl; disarm(); });
    const over = ev => { const a = ev.target.closest('a[data-pv]'); if (a) showPv(a); };
    const out = ev => { const a = ev.target.closest('a[data-pv]'); if (a && !a.contains(ev.relatedTarget)) hidePv(); };
    root.addEventListener('mouseover', over); root.addEventListener('focusin', over);
    root.addEventListener('mouseout', out); root.addEventListener('focusout', out);
    root.addEventListener('input', ev => { const k = ev.target.dataset.f; if (!k) return; disarm(); F[k] = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value; fill(); });
    wireRoles(root, () => all, fill);
    root.addEventListener('keydown', ev => {
      ev.stopPropagation(); /* arrow keys must not turn screens while filtering */
      if (ev.key === 'Enter' && !ev.repeat && ev.target.dataset.b === 'name') { ev.preventDefault(); bar.querySelector('[data-bulk="set"]').click(); }
    });
    root.addEventListener('click', ev => {
      const d = ev.target.closest('[data-d]'), a = ev.target.closest('a[data-go]');
      if (d) { const c = d.dataset.d; shown.has(c) ? shown.delete(c) : shown.add(c); fill(); tb.querySelector('[data-d="' + c + '"]').focus(); }
      if (a) { ev.preventDefault(); const at = find(a.dataset.go); if (at) { hist.push(['reg', window.scrollY, VIEW]); ON = false; go(at[0], at[1], false); try { history.replaceState(null, '', '#' + a.dataset.go); } catch (x) {} } }
    });
    fill();
  }

  connect().catch(err => { note = 'Saved owner changes could not be loaded.'; console.error(err); });
  const show = () => { ON = true; draw(); try { history.replaceState(null, '', VIEW === 'tasks' ? '#tasks' + (me ? '=' + encodeURIComponent(me) : '') : '#screens'); } catch (x) {} };
  const _draw = draw; draw = function () { hidePv(); if (ON) { if (VIEW === 'tasks') drawTasks(); else drawReg(); } else { _draw(); linkFromTags(); } };
  /* the Tags page points to the table of all screens, whole or filtered by one purpose or source */
  let tagsAt = 0;
  function fromTags(change) {
    Object.assign(F, { q: '', j: '', k: '', p: '', s: '', who: '', role: '', st: '', pl: '', open: false, gap: false }, change); shown.clear();
    hist.push(['tags', tagsAt]); tagsAt = 0; VIEW = 'screens'; show(); scrollTo(0, 0);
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
  const mineBtn = document.createElement('button'); mineBtn.id = 'taskbtn'; mineBtn.type = 'button'; mineBtn.textContent = 'My tasks';
  btn.after(mineBtn);
  const open = view => {
    if (ON) { if (VIEW !== view) { hist.push(['reg', window.scrollY, VIEW]); VIEW = view; show(); scrollTo(0, 0); } return; }
    VIEW = view;
    const t = $('title').textContent;
    if (t === 'Tagging system') hist.push(['tags']);
    else if (t.startsWith('Journey map') && window.mapView) hist.push(['map', mapView()]);
    else hist.push([f, s]);
    show();
  };
  btn.onclick = () => open('screens');
  mineBtn.onclick = () => open('tasks');
  ['back', 'onmap'].forEach(i => { const b = $(i); if (b) b.addEventListener('click', () => { ON = false; }, true); });
  /* Back from the Map or Tags opened here returns to the register */
  ['tagbtn', 'mapbtn'].forEach(i => {
    let y = null;
    $(i).addEventListener('click', () => { y = ON ? window.scrollY : null; ON = false; }, true);
    $(i).addEventListener('click', () => { if (y !== null) hist[hist.length - 1] = ['reg', y, VIEW]; });
  });
  /* arrow keys must not turn screens while the register is open */
  document.addEventListener('keydown', ev => { if (ON && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) ev.stopPropagation(); }, true);
  const _back = $('back').onclick;
  $('back').onclick = function () {
    const p = hist[hist.length - 1];
    if (p && p[0] === 'reg') { hist.pop(); VIEW = p[2] || 'screens'; show(); scrollTo(0, p[1]); return; }
    if (p && p[0] === 'tags') { hist.pop(); $('tagbtn').click(); hist.pop(); scrollTo(0, p[1] || 0); return; }
    return _back.apply(this, arguments);
  };
  /* #register: the earlier name of #screens. #tasks=Name opens one person's list */
  const mine = () => {
    const h = location.hash, t = /^#tasks(?:=(.*))?$/.exec(h);
    if (t) { VIEW = 'tasks'; if (t[1]) { try { me = decodeURIComponent(t[1]).slice(0, 60); } catch (x) {} } return true; }
    if (h === '#screens' || h === '#register') { VIEW = 'screens'; return true; }
    return false;
  };
  /* the address of the Map or Tags typed while here */
  addEventListener('hashchange', () => { if (ON && (location.hash === '#map' || location.hash === '#tags')) { const h = location.hash; $(h === '#map' ? 'mapbtn' : 'tagbtn').click(); } });
  addEventListener('hashchange', () => { if (mine()) { if (!ON) hist.push([f, s]); show(); } });
  /* opening the address directly: the other layers add journeys on load, so draw after them */
  if (mine()) { const start = () => setTimeout(show, 0); document.readyState === 'complete' ? start() : addEventListener('load', start); }
})();
