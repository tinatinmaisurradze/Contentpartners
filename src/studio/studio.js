import { h, $, icon, keep, iso, day, today, daysTo, safeUrl, mediaUrl, toast } from './util.js';
import { t, lang, setLang, month, wd, nice, brief } from './i18n.js';
import { store, live, CREW } from './store.js';
import { IDEAS, shelfOf } from '@/lib/projects';
import { FIELDS, KEYS, APPS, thumb, still } from './fields.js';
import { poster, tx } from './card.js';
let me = keep.get('cp-me', ''), app, st, db, tab = 'today', cm, cd = today(), yr = new Date().getFullYear();
const T = ['shoots', 'projects', 'daysoff', 'settings'];
const byDate = (a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''));
const gel = n => '₾' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
const live1 = s => s.status !== 'cancelled';

export async function mount(el) {
  app = el; app.replaceChildren(h('p.boot', {}, t('studio'))); st = await store(); document.title = t('studio');
  const s = await st.session(); if (s !== true) return login(s);
  await load(); if (me) draw(); else who();
}
const L = () => lang === 'ka' ? 1 : 0, P2 = ['ani', 'megi'], ph = k => `/duo/${k}.webp`, av = k => `/duo/${k}-face.webp`, crew = s => ({ ...CREW, ...(s.crew || {}) });
const star = k => h('img.sti', { src: thumb(k), alt: '' });
function who() {
  app.replaceChildren(h('main.who', {}, h('h1', {}, t('who_t')), h('div.pp', {}, P2.map(k => h('button.' + k, { type: 'button', onclick: () => { me = k; keep.set('cp-me', k); tab = 'today'; draw(); scrollTo(0, 0); } }, h('span', {}, h('img', { src: ph(k), alt: '' })), h('b', {}, t(k))))), h('p', {}, t('who_p')), h('a', { href: siteHref(), onclick: goSite }, t('view_site'))));
}
const faces = a => h('span.fc', {}, a.map(k => h('img', { src: av(k), alt: t(k), title: t(k) })));
async function load() { const r = await Promise.all(T.map(x => st.list(x))); db = Object.fromEntries(T.map((k, i) => [k, r[i]])); db.settings = db.settings[0]; }
function login(s) {
  const e = h('span.err', { role: 'alert' }, s === 'stranger' ? t('not_owner') : '');
  app.replaceChildren(h('main.login', {}, h('form', { onsubmit: async ev => { ev.preventDefault(); const f = ev.target, b = $('button', f); b.disabled = true; let ok = false; try { ok = await st.signIn(f.email.value.trim(), f.password.value); } catch {} b.disabled = false; if (ok) mount(app); else e.textContent = t('bad_login'); } },
    h('h1', {}, t('signin_t')), h('label.fl', {}, h('span', {}, t('email')), h('input', { name: 'email', type: 'email', autocomplete: 'username', required: true })), h('label.fl', {}, h('span', {}, t('password')), h('input', { name: 'password', type: 'password', autocomplete: 'current-password', required: true })), e, h('button.btn', { type: 'submit' }, t('signin')), h('a', { href: siteHref(), onclick: goSite }, t('view_site')))));
}
const siteHref = () => location.hash === '#studio' ? '#top' : '/';
const goSite = e => { if (siteHref() === '#top') { e.preventDefault(); location.hash = 'top'; } };
async function save(tb, row) {
  try { const r = await st.save(tb, row); if (tb === 'settings') db.settings = r; else { const i = db[tb].findIndex(x => x.id === r.id); if (i < 0) db[tb].push(r); else db[tb][i] = r; } return r; }
  catch (e) { console.error(e); toast(t('save_fail')); return null; }
}
async function drop(tb, id) { try { await st.remove(tb, id); db[tb] = db[tb].filter(x => x.id !== id); return true; } catch (e) { console.error(e); toast(t('save_fail')); return false; } }
const flip = async () => { setLang(lang === 'ka' ? 'en' : 'ka'); draw(); };
function draw() {
  const L = lang === 'ka' ? 'English' : 'ქართული';
  const out = live && h('button', { type: 'button', onclick: async () => { await st.signOut(); mount(app); } }, t('signout'));
  const V = { today: vToday, cal: vCal, pins: vPins, money: vMoney, site: vSite };
  app.replaceChildren(h('div.stu', {},
    live ? h('span') : h('div.pv', {}, h('span', {}, t('st_local'))),
    h('div.side', {}, h('a.hd', { href: siteHref(), onclick: goSite }, db.settings.name), h('nav', { 'aria-label': t('studio') }, [['today', 'home'], ['cal', 'cal'], ['pins', 'grid'], ['money', 'wallet'], ['site', 'pen']].map(([k, i]) => h('button', { type: 'button', 'aria-current': k === tab ? 'page' : null, onclick: () => { tab = k; draw(); scrollTo(0, 0); } }, icon(i), t('ns_' + k)))),
      h('div.ft', {}, h('button.me', { type: 'button', 'aria-label': t('switch'), onclick: who }, faces([me]), h('span', {}, t(me), h('small', {}, t('switch')))), h('a', { href: siteHref(), onclick: goSite }, t('view_site')), h('button', { type: 'button', onclick: flip }, L), out && out)),
    h('main.main', {}, h('div.mob', {}, h('button.me', { type: 'button', 'aria-label': t('switch'), onclick: who }, faces([me]), t(me)), h('a', { href: siteHref(), onclick: goSite }, t('view_site')), h('button', { type: 'button', onclick: flip }, L), live && h('button', { type: 'button', onclick: async () => { await st.signOut(); mount(app); } }, t('signout'))), V[tab]())));
}
const when = d => { const n = daysTo(d); return n === 0 ? t('is_today') : n === 1 ? t('tomorrow') : t('in_days', { n }); };
const pill = (k, s = k) => h('span.pill.' + k, {}, t(s));
const head = (a, b, ...act) => h('div.hr', {}, h('div', {}, h('h1', {}, a), b && h('p.sub', {}, b)), act.length ? h('div.acts', { style: { margin: 0 } }, act) : null);
const place = s => [s.place, s.city].filter(Boolean).join(', ');
const row = s => h('li', {}, h('button.row', { type: 'button', onclick: () => sheet(s) }, h('span.d', {}, day(s.date).getDate(), h('small', {}, month(day(s.date).getMonth()).slice(0, 3))), h('span', {}, h('b', {}, s.title || t('k_' + s.kind)), h('span.s', {}, [s.time, place(s)].filter(Boolean).join('  '))), h('span.re2', {}, faces([...new Set([...crew(s).film, ...crew(s).edit])]), star(s.field))));
function checks(s, k, tools) {
  const ul = h('ul.ck'), put = () => ul.replaceChildren(...s[k].map((x, i) => h('li', {}, h('label', {}, h('input', { type: 'checkbox', checked: x.done, onchange: e => { x.done = e.target.checked; if (!tools) save('shoots', s); } }), h('span', {}, x.t)), tools && h('button.rm', { type: 'button', 'aria-label': `${t('remove')}: ${x.t}`, onclick: () => { s[k].splice(i, 1); put(); } }, icon('x')))));
  put(); if (!tools) return ul;
  const add = i => { const v = i.value.trim(); if (v) { s[k].push({ t: v.slice(0, 200), done: false }); i.value = ''; put(); } };
  return h('div', {}, ul, h('input.addi', { placeholder: t('add_item'), 'aria-label': `${t(k)}: ${t('add_item')}`, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); add(e.target); } }, onblur: e => add(e.target) }));
}
/* ---- today */
function tasks() {
  const T = [];
  for (const s of db.shoots) { if (!live1(s)) continue; const c = crew(s), sh = s.kind === 'shoot';
    if (s.status !== 'done' && c.film.includes(me) && s.date >= today()) T.push({ s, k: sh ? 'film' : 'meet', d: s.date, n: sh ? t('t_film') : t('k_meeting') });
    if (sh && c.edit.includes(me) && ['plan', 'edit'].includes(c.stage) && (s.status === 'done' || s.date <= today() || c.edit_due)) T.push({ s, k: 'edit', d: c.edit_due || s.date, n: t('t_edit') }); }
  return T.sort((a, b) => a.d.localeCompare(b.d));
}
const finish = async x => { const s = x.s, c = crew(s); const n = x.k === 'edit' ? { ...s, status: 'done', crew: { ...c, stage: 'review' } } : { ...s, status: 'done', crew: { ...c, stage: s.kind === 'shoot' && c.stage === 'plan' ? 'edit' : c.stage } }; if (await save('shoots', n)) { draw(); toast(t('saved_b')); } };
function vToday() {
  const hr = new Date().getHours(), up = db.shoots.filter(s => live1(s) && s.status !== 'done' && s.date >= today()).sort(byDate), a = up[0], T = tasks(), f = a && (FIELDS[a.field] || FIELDS.other), c = a && crew(a);
  return h('div', {}, head(`${t(hr < 12 ? 'hello' : hr < 18 ? 'hello2' : 'hello3')}, ${t(me)}`, nice(today())),
    a ? h('div.nx', { style: { '--bg': f.bg, '--ink': f.ink } }, h('div.a', {}, h('b', {}, `${t('next_up')}, ${when(a.date)}`), h('p.big', {}, a.title || t('k_' + a.kind)), h('p', {}, [nice(a.date), [a.time, a.end_time].filter(Boolean).join('–'), place(a)].filter(Boolean).join('. ')),
        h('p.cw', {}, h('span', {}, t(a.kind === 'shoot' ? 'filming' : 'k_meeting'), faces(c.film)), c.edit.length > 0 && h('span', {}, t('editing'), faces(c.edit))), h('button.btn', { type: 'button', onclick: () => sheet(a) }, t('open_sheet')), h('img.nxi', { src: still(a.field), alt: '' })),
      h('div.b', {}, h('h3', {}, t(a.shots.length ? 'shots' : a.gear.length ? 'gear' : 'notes')), a.shots.length || a.gear.length ? checks(a, a.shots.length ? 'shots' : 'gear') : h('p', {}, [a.contact, a.notes].filter(Boolean).join('. ') || t('nothing_list')))) : h('div.none', {}, t('nothing_next')),
    h('div.two2', {}, h('div', {}, h('h2', {}, t('mine')), T.length ? h('ul.tasks', {}, T.map(x => h('li', {}, h('button.dn', { type: 'button', 'aria-label': `${t('mark')}: ${x.s.title}`, onclick: () => finish(x) }, icon('check')), h('button.tkb', { type: 'button', onclick: () => sheet(x.s) }, h('b', {}, `${x.n}: ${x.s.title}`), h('span.s' + (x.d < today() ? '.warn' : ''), {}, x.d < today() ? `${t('late')}, ${brief(x.d)}` : x.k === 'edit' ? t('due', { d: brief(x.d) }) : `${brief(x.d)}${x.s.time ? ', ' + x.s.time : ''}`, x.k === 'edit' && crew(x.s).apps.length ? '. ' + crew(x.s).apps.join(', ') : ''))))) : h('p.none', {}, t('mine_none'))),
      h('div', {}, up.length > 1 && h('h2', {}, t('week')), up.length > 1 && h('ul.rows', {}, up.slice(1, 6).map(row)))));
}
/* ---- calendar */
const blank = (kind = 'shoot', date = today()) => ({ crew: { ...CREW, film: [...P2] }, field: 'other', kind, title: '', place: '', city: '', address: '', date, time: '', end_time: '', contact: '', deal: 'open', value: 0, status: 'planned', shots: [], gear: [], deliver: '', notes: '' });
function vCal() {
  cm ||= [day(cd).getFullYear(), day(cd).getMonth()]; const [y, m] = cm, lead = (new Date(y, m, 1).getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate(), tail = (7 - (lead + len) % 7) % 7;
  const mv = k => { const d = new Date(y, m + k, 1); cm = [d.getFullYear(), d.getMonth()]; draw(); };
  const on = d => db.shoots.filter(s => live1(s) && s.date === d).sort(byDate), off = db.daysoff.find(x => x.date === cd), L = on(cd);
  return h('div', {}, head(t('nav_cal'), null, h('button.btn', { type: 'button', onclick: () => sheet(blank('shoot', cd)) }, icon('plus'), t('add_shoot')), h('button.btn.line', { type: 'button', onclick: () => sheet(blank('meeting', cd)) }, icon('plus'), t('add_meet'))),
    h('div.cg', {}, h('div.mcal', {}, h('div.mh', {}, h('h2', {}, `${month(m)} ${y}`), h('button', { type: 'button', 'aria-label': t('prev_m'), onclick: () => mv(-1) }, icon('left')), h('button', { type: 'button', 'aria-label': t('next_m'), onclick: () => mv(1) }, icon('right'))),
      h('div.mg', {}, [1, 2, 3, 4, 5, 6, 0].map(i => h('i', {}, wd(i, true))), Array.from({ length: lead }, () => h('span')), Array.from({ length: len }, (_, i) => { const d = iso(new Date(y, m, i + 1)), ev = on(d), o = db.daysoff.some(x => x.date === d); return h('button' + (o ? '.off' : '') + (d === today() ? '.now' : ''), { type: 'button', 'aria-pressed': String(d === cd), 'aria-label': [nice(d), ...ev.map(s => s.title), o && t('blocked')].filter(Boolean).join(', '), onclick: () => { cd = d; draw(); } }, h('span.no', {}, i + 1), ev.map(s => h(`span.ev.${s.kind}.${s.status}`, {}, s.title || t('k_' + s.kind)))); }), Array.from({ length: tail }, () => h('span')))),
      h('aside.dayp', {}, h('h3', {}, nice(cd)), off && h('p', {}, h('span.pill', {}, t('blocked'))), L.length ? h('ul.rows', {}, L.map(s => h('li', {}, h('button.row', { type: 'button', onclick: () => sheet(s) }, h('span', {}, h('b', {}, s.title || t('k_' + s.kind)), h('span.s', {}, [s.time, place(s)].filter(Boolean).join('  '))), pill(s.status))))) : !off && h('p', {}, t('free_day')),
        h('div', {}, h('button.btn.line', { type: 'button', onclick: async () => { if (off ? await drop('daysoff', off.id) : await save('daysoff', { id: cd, date: cd })) draw(); } }, t(off ? 'day_on' : 'day_off'))))));
}
/* ---- editors */
const F = (o, k, label, x = {}) => h('label.fl' + (x.half ? '.hf' : ''), {}, h('span', {}, t(label) + (x.sfx ? (k === 'v' ? ' ' + x.sfx : `, ${x.sfx}`) : '')), h(x.area ? 'textarea' : 'input', { name: k, type: x.area ? null : x.type || 'text', value: o[k] ?? '', rows: x.area || null, maxLength: x.type ? null : x.max || 400, min: x.type === 'number' ? 0 : null, required: !!x.req, placeholder: x.ph || '', inputMode: x.type === 'number' ? 'numeric' : null, oninput: e => { o[k] = x.type === 'number' ? Math.max(0, +e.target.value || 0) : e.target.value; x.on?.(); } }), x.err);
const seg = (o, k, opts, label, names = opts) => h('div', { role: 'group', 'aria-label': t(label) }, h('p', { style: { 'font-weight': 600, 'font-size': '15px', 'margin-bottom': '6px' } }, t(label)), h('div.seg', {}, opts.map((v, i) => h('button', { type: 'button', 'aria-pressed': String(o[k] === v), onclick: e => { o[k] = v; for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, t(names[i])))));
const toggle = (o, k, label, sub, on) => h('label.tg', {}, h('input', { type: 'checkbox', role: 'switch', checked: !!o[k], onchange: e => { o[k] = e.target.checked; on?.(); } }), h('span', {}, h('b', {}, t(label)), sub && h('small', {}, t(sub))));
function panel(title, body, onSave, onDel) {
  const d = h('dialog.sheet', { 'aria-label': title, onclose: () => d.remove() }), foot = h('div.sf');
  const base = () => foot.replaceChildren(h('button.btn', { type: 'submit' }, t('save_b')), onDel ? h('button.btn.line', { type: 'button', onclick: () => { foot.replaceChildren(h('b', { style: { flex: 1 } }, t('del_sure')), h('button.btn', { type: 'button', style: { background: 'var(--red)' }, onclick: async () => { if (await onDel()) { d.close(); draw(); } } }, t('del')), h('button.btn.line', { type: 'button', onclick: base }, t('cancel'))); } }, t('del')) : '');
  base();
  d.append(h('form', { onsubmit: async e => { e.preventDefault(); document.activeElement?.blur?.(); const b = $('[type=submit]', foot); if (b) b.disabled = true; const ok = await onSave(); if (ok) { d.close(); draw(); toast(t('saved_b')); } else if (b) b.disabled = false; } }, h('div.sh', {}, h('h2', {}, title), h('button.round', { type: 'button', 'aria-label': t('close'), onclick: () => d.close() }, icon('x'))), body, foot));
  document.body.append(d); d.showModal(); return d;
}
function sheet(src) {
  const s = structuredClone(src); s.crew = crew(s); const q = [s.address || s.place, s.city].filter(Boolean).join(', '), c = d => d.replace(/-/g, ''), nx = d => { const x = day(d); x.setDate(x.getDate() + 1); return iso(x); };
  const hm = x => x.replace(':', '') + '00', endT = s.end_time > s.time ? s.end_time : s.time && `${String(Math.min(23, +s.time.slice(0, 2) + 1)).padStart(2, '0')}:${+s.time.slice(0, 2) > 22 ? '59' : s.time.slice(3)}`;
  const g = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: s.title || t('k_' + s.kind), dates: s.time ? `${c(s.date)}T${hm(s.time)}/${c(s.date)}T${hm(endT)}` : `${c(s.date)}/${c(nx(s.date))}`, location: q });
  const sh = s.kind === 'shoot';
  panel(s.title || t(sh ? 'add_shoot' : 'add_meet'), [s.id && h('div.lnk', {}, q && h('a', { href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q), target: '_blank', rel: 'noopener' }, t('map')), h('a', { href: g, target: '_blank', rel: 'noopener' }, t('gcal'))), !s.id && h('span'),
    F(s, 'title', 'title', { req: 1, max: 140 }), F(s, 'date', 'date', { type: 'date', req: 1 }), F(s, 'time', 'start', { type: 'time', half: 1 }), F(s, 'end_time', 'end', { type: 'time', half: 1 }), F(s, 'place', 'where', { half: 1 }), F(s, 'city', 'f_city', { half: 1 }), F(s, 'address', 'address'), F(s, 'contact', 'contact'),
    seg(s, 'status', ['planned', 'confirmed', 'done', 'cancelled'], 'status'), 
    fieldPick(s), crewBox(s, sh), moneyBox(s),
    sh && h('div', {}, h('h3', {}, t('shots')), checks(s, 'shots', true)), sh && h('div', {}, h('h3', {}, t('gear')), checks(s, 'gear', true)), sh && F(s, 'deliver', 'deliver'), F(s, 'notes', 'notes', { area: 4, max: 4000 })],
    () => save('shoots', s), s.id && (() => drop('shoots', s.id)));
}
const fieldPick = (o, on) => h('div', { role: 'group', 'aria-label': t('field') }, h('p.gl2', {}, t('field')), h('div.fp', {}, KEYS.map(k => h('button', { type: 'button', style: { '--bg': FIELDS[k].bg, '--ink': FIELDS[k].ink }, 'aria-pressed': String(o.field === k), onclick: e => { o.field = k; for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); on?.(); } }, star(k), h('span', {}, FIELDS[k].n[L()])))));
const people = (c, k, label) => h('div.hf', { role: 'group', 'aria-label': t(label) }, h('p.gl2', {}, t(label)), h('div.seg', {}, P2.map(p => h('button.pf', { type: 'button', 'aria-pressed': String(c[k].includes(p)), onclick: e => { c[k] = c[k].includes(p) ? c[k].filter(x => x !== p) : [...c[k], p]; e.currentTarget.setAttribute('aria-pressed', String(c[k].includes(p))); } }, h('img', { src: av(p), alt: '' }), t(p)))));
function crewBox(s, sh) {
  const c = s.crew, custom = h('input.addi', { placeholder: t('add_item'), 'aria-label': t('apps') }), box = h('div.seg'), put = () => box.replaceChildren(...[...new Set([...APPS, ...c.apps])].map(a => h('button', { type: 'button', 'aria-pressed': String(c.apps.includes(a)), onclick: () => { c.apps = c.apps.includes(a) ? c.apps.filter(x => x !== a) : [...c.apps, a]; put(); } }, a))), add = () => { const v = custom.value.trim(); if (v && !c.apps.includes(v)) c.apps = [...c.apps, v.slice(0, 40)]; custom.value = ''; put(); };
  custom.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }); custom.addEventListener('blur', add); put();
  return h('fieldset.bx', {}, h('h3', {}, t('crew')), h('div.g2', {}, people(c, 'film', sh ? 'filming' : 'k_meeting'), sh && people(c, 'edit', 'editing')), sh && F(c, 'edit_due', 'edit_due', { type: 'date' }), sh && seg(c, 'stage', ['plan', 'edit', 'review', 'posted'], 'stage', ['g_plan', 'g_edit', 'g_review', 'g_posted']), sh && h('div', {}, h('p.gl2', {}, t('apps')), box, custom));
}
function moneyBox(s) {
  const c = s.crew, out = h('div.spl'), put = () => { const n = Math.max(0, (+s.value || 0) - (+c.costs || 0)), a = Math.round(n * c.ani / 100); out.replaceChildren(h('span', {}, t('after', { n: gel(n) })), h('div.bar2', { 'aria-hidden': 'true' }, h('i', { style: { width: c.ani + '%' } }), h('i')), h('div.tw', {}, h('b', {}, `${t('ani')} ${gel(a)}`), h('b', {}, `${t('megi')} ${gel(n - a)}`))); lab.textContent = t('share_l', { a: c.ani, m: 100 - c.ani }); }, lab = h('span');
  const el = h('fieldset.bx', {}, h('h3', {}, t('split_t')), seg(s, 'deal', ['paid', 'exchange', 'open'], 'deal'), h('div.g2', {}, F(s, 'value', 'value', { type: 'number', on: () => put() }), F(c, 'costs', 'costs', { type: 'number', on: () => put() })), h('label.fl', {}, lab, h('input.rg', { type: 'range', min: 0, max: 100, step: 5, value: c.ani, oninput: e => { c.ani = +e.target.value; put(); } })), out, toggle(c, 'paid', 'got_paid')); put(); return el;
}
/* ---- projects */
function vPins() {
  const A = [...db.projects].sort((a, b) => (a.position || 0) - (b.position || 0));
  const mv = async (i, k) => { const a = A[i], b = A[i + k]; if (!b) return; for (const [j, p] of A.entries()) if (p.position !== j && p !== a && p !== b) await save('projects', { ...p, position: j }); await save('projects', { ...a, position: i + k }); await save('projects', { ...b, position: i }); draw(); };
  return h('div', {}, head(t('nav_pins'), t('proj_p'), h('button.btn', { type: 'button', onclick: () => projEd() }, icon('plus'), t('add_proj'))), shelf(A),
    h('h2.h2s', {}, t('all_proj')), A.length ? h('div.pjs', {}, A.map((p, i) => h('div' + (p.published ? '' : '.hid'), {}, poster(p, { onclick: () => projEd(p) }), !p.published && h('span.pill', {}, t('hidden')), h('div.mv', {}, h('button.rm', { type: 'button', disabled: !i, 'aria-label': `${t('earlier')}: ${tx(p, 'title')}`, onclick: () => mv(i, -1) }, icon('left')), h('button.rm', { type: 'button', disabled: i === A.length - 1, 'aria-label': `${t('later')}: ${tx(p, 'title')}`, onclick: () => mv(i, 1) }, icon('right')))))) : h('div.none', {}, h('p', {}, t('proj_none'))));
}
/* what the phone on the site plays: one line per category */
function shelf(A) {
  const S = shelfOf(db.settings.shelf);
  const put = async () => { if (await save('settings', { ...db.settings, shelf: S })) { draw(); toast(t('saved_b')); } };
  const mv = (i, k) => { [S[i], S[i + k]] = [S[i + k], S[i]]; put(); };
  return h('section.shf', { 'aria-label': t('shelf') }, h('h2.h2s', {}, t('shelf')), h('p.sub', {}, t('shelf_p')), h('ol', {}, S.map((x, i) => {
    const f = FIELDS[x.field], name = f.n[L()], mine = A.filter(p => p.field === x.field && p.published && p.media?.length), cur = mine.find(p => p.id === x.project) || mine[0], idea = !cur && IDEAS[x.field];
    return h('li' + (x.on ? '' : '.offd'), { style: { '--bg': f.bg, '--ink': f.ink } },
      h('div.sfi', {}, h('img', { src: thumb(x.field), alt: '' }), h('b', {}, name)),
      h('div.sfm', {}, mine.length ? h('div.sfs', { role: 'group', 'aria-label': `${name}: ${t('plays')}` }, mine.map(p => h('button', { type: 'button', 'aria-pressed': String(p === cur), title: tx(p, 'title'), onclick: () => { x.project = p.id; put(); } }, h('img', { src: mediaUrl(p.media.find(m => !m.before)?.poster || p.media[0].poster), alt: '' }), h('span', {}, tx(p, 'title'))))) : h('p', {}, t(idea ? 'shelf_idea' : 'shelf_empty')),
        h('button.sfa', { type: 'button', onclick: () => projEd(null, x.field) }, icon('plus'), t('add_here'))),
      h('div.sfb', {}, h('button.rm', { type: 'button', disabled: !i, 'aria-label': `${t('earlier')}: ${name}`, onclick: () => mv(i, -1) }, icon('up')), h('button.rm', { type: 'button', disabled: i === S.length - 1, 'aria-label': `${t('later')}: ${name}`, onclick: () => mv(i, 1) }, icon('down')),
        h('label.tg', { title: t('publish') }, h('input', { type: 'checkbox', role: 'switch', checked: x.on, 'aria-label': `${name}: ${t('publish')}`, onchange: e => { x.on = e.target.checked; put(); } }))));
  })));
}
function projEd(src, field = 'cafe') {
  const p = structuredClone(src || { field, title: '', title_ka: '', story: '', story_ka: '', made: '', made_ka: '', link: '', media: [], published: true, position: Math.max(-1, ...db.projects.map(x => x.position || 0)) + 1 }), er = h('span.err'), fe = h('span.err', { role: 'alert' }), pv = h('div.pvw'), ml = h('div.ml'), msg = h('b', {}, t('add_media'));
  const show = () => pv.replaceChildren(poster({ ...p, title: p.title || p.title_ka || '…', title_ka: p.title_ka || p.title || '…' }, { tag: 'div' })), put = () => { ml.replaceChildren(...p.media.map((m, i) => h('figure', {}, h('img', { src: mediaUrl(m.poster), alt: '' }), m.type === 'video' && h('span.pill', {}, 'video'), m.before && h('span.pill', {}, t('raw')), h('div', {}, i > 0 && !m.before && h('button', { type: 'button', onclick: () => { p.media.unshift(p.media.splice(i, 1)[0]); put(); } }, t('cover')), i > 0 && m.type !== 'video' && h('button', { type: 'button', 'aria-pressed': String(!!m.before), onclick: () => { const on = !m.before; p.media.forEach(x => delete x.before); if (on) m.before = true; put(); } }, t(m.before ? 'not_raw' : 'is_raw')), h('button', { type: 'button', onclick: () => { p.media.splice(i, 1); put(); } }, t('remove')))))); show(); };
  const up = h('label.up.sm', {}, msg, h('span', {}, t('media_p')), h('input.sr', { type: 'file', multiple: true, accept: 'video/mp4,video/quicktime,video/webm,image/*', onchange: async e => {
    fe.textContent = ''; msg.textContent = t('uploading'); p.busy = true;
    for (const f of [...e.target.files].slice(0, 12)) { if (f.size > 50 * 1048576) { fe.textContent = `${f.name}: ${t('big_file')}`; continue; } try { const r = await st.upload(f); p.media.push({ url: r.media_url, poster: r.poster_url, type: r.media_type, ratio: r.ratio }); put(); if (!live && r.media_type === 'video') toast(t('prev_video')); } catch (x) { console.error(x); fe.textContent = `${f.name}: ${t(/slow|type/.test(x.message) ? 'bad_file' : 'save_fail')}`; } }
    e.target.value = ''; p.busy = false; msg.textContent = t('add_media'); } })), T2 = (k, label, x = {}) => [F(p, k + '_ka', label, { half: 1, on: show, ...x, sfx: t('in_ka') }), F(p, k, label, { half: 1, on: show, ...x, sfx: t('in_en') })]; put();
  panel(p.title || t('add_proj'), [h('div.pg', {}, h('div', {}, fieldPick(p, show), h('p.sub', {}, t('field_p'))), h('div', {}, h('p.gl2', {}, t('preview')), pv)), h('div', {}, h('p.gl2', {}, t('media')), ml, up, fe, h('p.sub', {}, t('raw_p'))), ...T2('title', 'title', { max: 90 }), ...T2('story', 'story', { area: 3, max: 400 }), ...T2('made', 'made_l', { max: 160, ph: t('made_ph') }), F(p, 'link', 'link', { ph: 'https://', err: er }), toggle(p, 'published', 'publish')],
    async () => { er.textContent = fe.textContent = ''; if (p.busy) { fe.textContent = t('uploading'); return; } if (!p.media.length) { fe.textContent = t('media') + ': ' + t('need'); up.scrollIntoView({ block: 'center' }); return; } if (!p.title && !p.title_ka) { toast(`${t('title')}: ${t('need')}`); return; } if (p.link && !safeUrl(p.link)) { er.textContent = t('bad_link'); return; } const x = { ...p }; delete x.busy; x.title ||= x.title_ka; if (!live) x.media = x.media.map(m => m.url.startsWith('blob:') ? { ...m, url: m.poster, type: 'image' } : m); const row = await save('projects', x);
      // something new plays on the site right away
      if (row && !src && row.published) await save('settings', { ...db.settings, shelf: shelfOf(db.settings.shelf).map(q => q.field === row.field ? { ...q, on: true, project: row.id } : q) });
      return row; }, src && (() => drop('projects', p.id))).classList.add('wide');
}
/* ---- money */
let yrSet;
function vMoney() {
  const all = db.shoots.filter(s => ['confirmed', 'done'].includes(s.status) && +s.value > 0 && s.deal !== 'open'), ys = [...new Set([new Date().getFullYear(), ...all.map(s => +s.date.slice(0, 4))])].sort(); if (!yrSet && all.length && !all.some(s => +s.date.slice(0, 4) === yr)) yr = +[...all].sort(byDate)[0].date.slice(0, 4);
  const Y = all.filter(s => +s.date.slice(0, 4) === yr), paid = Y.filter(s => s.deal === 'paid'), net = s => Math.max(0, +s.value - (+crew(s).costs || 0)), an = s => Math.round(net(s) * crew(s).ani / 100), sum = (a, f) => a.reduce((n, s) => n + f(s), 0), A = sum(paid, an), N = sum(paid, net), due = sum(paid.filter(s => !crew(s).paid), s => +s.value), ex = sum(Y.filter(s => s.deal === 'exchange'), s => +s.value);
  const M = Array.from({ length: 12 }, (_, i) => { const x = paid.filter(s => +s.date.slice(5, 7) === i + 1); return [i, sum(x, an), sum(x, s => net(s) - an(s))]; }).filter(x => x[1] + x[2]), mx = Math.max(1, ...M.map(x => x[1] + x[2]));
  return h('div', {}, head(t('nav_money'), t('money_p')), h('div.tabs', {}, ys.map(y => h('button', { type: 'button', 'aria-pressed': String(y === yr), onclick: () => { yr = y; yrSet = true; draw(); } }, y))), Y.length ? h('div.mny', {}, h('div.tot', {}, h('div', {}, faces(['ani']), h('span', {}, t('ani')), h('b', {}, gel(A))), h('div', {}, faces(['megi']), h('span', {}, t('megi')), h('b', {}, gel(N - A)))), h('p.lead2', {}, h('span', {}, t('after', { n: gel(N) })), due > 0 && h('span', {}, `${t('due_you')}: ${gel(due)}`), ex > 0 && h('span', {}, `${t('m_ex')}: ${gel(ex)}`)),
    h('ul.bars', {}, M.map(([i, a, b]) => h('li', {}, h('span', {}, month(i)), h('span.br', { role: 'img', 'aria-label': `${t('ani')} ${gel(a)}, ${t('megi')} ${gel(b)}` }, h('i', { style: { width: a / mx * 100 + '%' } }), h('i', { style: { width: b / mx * 100 + '%' } })), h('em', {}, gel(a + b))))), h('ul.rows', {}, [...Y].sort(byDate).map(s => h('li', {}, h('button.row', { type: 'button', onclick: () => sheet(s) }, h('span.d', {}, day(s.date).getDate(), h('small', {}, month(day(s.date).getMonth()).slice(0, 3))), h('span', {}, h('b', {}, s.title), h('span.s', {}, s.deal === 'paid' ? `${gel(s.value)}. ${t('ani')} ${gel(an(s))}, ${t('megi')} ${gel(net(s) - an(s))}` : gel(s.value))), pill(s.deal === 'paid' ? (crew(s).paid ? 'confirmed' : 'new') : 'exchange', s.deal === 'paid' ? (crew(s).paid ? 'got_paid' : 'due_you') : 'exchange')))))) : h('div.none', {}, t('m_none', { y: yr })));
}
/* ---- site */
function vSite() {
  const s = structuredClone(db.settings), e2 = h('span.err'), e3 = h('span.err');
  s.takes = { en: [...(s.takes?.en || []), '', '', '', ''].slice(0, 4), ka: [...(s.takes?.ka || []), '', '', '', ''].slice(0, 4) };
  const tk = i => ['ka', 'en'].map(l => { const o = { get v() { return s.takes[l][i]; }, set v(x) { s.takes[l][i] = x; } }; return F(o, 'v', 'take', { half: 1, area: 4, max: 400, sfx: `${i + 1}, ${t(l === 'ka' ? 'in_ka' : 'in_en')}`, ph: t('take' + (i + 1), null, l) }); });
  return h('div', {}, head(t('nav_site'), t('site_p')), h('form.setf', { onsubmit: async e => {
    e.preventDefault(); e2.textContent = e3.textContent = '';
    if (!safeUrl(s.instagram)) { e2.textContent = t('bad_link'); return; } if (s.tiktok && !safeUrl(s.tiktok)) { e3.textContent = t('bad_link'); return; }
    if (await save('settings', s)) { draw(); toast(t('saved_b')); }
  } }, F(s, 'name', 'sname', { req: 1, max: 40 }), h('h2', { style: { margin: '14px 0 0' } }, t('n_hello')), F(s, 'instagram', 'Instagram', { half: 1, req: 1, err: e2 }), F(s, 'tiktok', 'TikTok', { half: 1, err: e3 }), h('h2', { style: { margin: '14px 0 0' } }, t('story_l')), [0, 1, 2, 3].map(tk), h('div', {}, h('button.btn', { type: 'submit' }, t('save_b')))));
}
