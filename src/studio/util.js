// h('div.card', {onclick}, child, 'text'): builds DOM. Strings always become text, never markup.
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [a, b] of Object.entries(v)) el.style.setProperty(a, b);
    else if (k in el && !k.startsWith('aria') && !['list', 'form'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(3).filter(k => k !== null && k !== undefined && k !== false));
  return el;
}
export const $ = (s, r = document) => r.querySelector(s);
export const uid = () => crypto.randomUUID?.() || 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
export const daysTo = s => Math.round((day(s) - day(today())) / 864e5);
export const safeUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
export const mediaUrl = u => /^\/(work|duo|things)\/[\w.\/-]+$/.test(u || '') || /^(data:(image|video)\/|blob:)/.test(u || '') ? u : safeUrl(u);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const keep = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};
export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const a = h('textarea', { value: text, style: { position: 'fixed', opacity: 0 } }); (document.querySelector('dialog[open]') || document.body).append(a); a.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {} a.remove(); return ok;
  }
}
const paths = {
  pin: 'M12 17v5M8 3h8l-1 7 3 3v2H6v-2l3-3z', x: 'M5 5l14 14M19 5L5 19', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', inbox: 'M4 13l3-8h10l3 8v6H4zM4 13h5l1 3h4l1-3h5', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  grid: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z', pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', plus: 'M12 5v14M5 12h14',
  check: 'M5 12l5 5 9-11', up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', sound: 'M4 9v6h4l5 4V5L8 9zM16 9c1.5 1.7 1.5 4.3 0 6M18.5 6.5c3 3 3 8 0 11', mute: 'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5', task: 'M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h10', cam: 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7', again: 'M5 12a7 7 0 112 5M5 20v-4h4', link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1', wallet: 'M4 7h15v12H4zM4 7l11-3v3M15 13h4'
};
export function icon(n) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.classList.add('ico'); p.setAttribute('d', paths[n]); s.append(p); return s;
}
export function toast(msg) {
  let t = $('#toast'); if (!t) t = h('div', { id: 'toast', role: 'status' });
  (document.querySelector('dialog[open]') || document.body).append(t);
  t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3200);
}
// Shrinks a picture before upload; for a video, takes a cover frame and its proportions.
export async function readMedia(file) {
  const url = URL.createObjectURL(file), video = file.type.startsWith('video/');
  const el = video ? h('video', { muted: true, playsInline: true, preload: 'auto' }) : new Image();
  await new Promise((ok, no) => {
    const t = setTimeout(() => no(Error('slow')), 20000);
    el.onerror = () => no(Error('type')); el[video ? 'onloadeddata' : 'onload'] = () => { clearTimeout(t); ok(); }; el.src = url;
  });
  if (video) await new Promise(ok => { el.onseeked = ok; el.currentTime = Math.min(.6, (el.duration || 1) / 3); setTimeout(ok, 2500); });
  const w = el.videoWidth || el.naturalWidth, hh = el.videoHeight || el.naturalHeight, k = Math.min(1, 1200 / Math.max(w, hh * .7));
  const c = h('canvas', { width: Math.round(w * k), height: Math.round(hh * k) }); c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
  const still = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .84));
  return { video, still, ratio: +(w / hh).toFixed(4), url };
}
export const dataUrl = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });

