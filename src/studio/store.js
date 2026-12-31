import { uid, keep, dataUrl, readMedia } from './util.js';
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL, SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const live = !!(SUPABASE_URL && SUPABASE_KEY);
export const DEFAULTS = { id: 1, name: 'Content Partners', instagram: 'https://www.instagram.com/contentpartners/', tiktok: 'https://www.tiktok.com/@contentpartners', takes: { en: ['', '', '', ''], ka: ['', '', '', ''] }, shelf: [] };
export const CREW = { film: ['ani', 'megi'], edit: [], edit_due: '', apps: [], stage: 'plan', costs: 0, ani: 50, paid: false };
const empty = () => ({ settings: { ...DEFAULTS }, projects: [], shoots: [], daysoff: [] });

/** Without a database everything stays in this browser. */
function localStore() {
  const K = 'cp-studio-1'; let db = { ...empty(), ...keep.get(K, {}) };
  const flush = () => { if (!keep.set(K, db)) throw new Error('This browser is out of space.'); };
  return {
    async session() { return true; }, async signIn() { return true; }, async signOut() {},
    async list(t) { return structuredClone(t === 'settings' ? [{ ...DEFAULTS, ...db.settings }] : db[t]); },
    async save(t, row) {
      if (t === 'settings') db.settings = row;
      else { row = { ...row, id: row.id || uid() }; const i = db[t].findIndex(x => x.id === row.id); if (i < 0) db[t].push(row); else db[t][i] = row; }
      flush(); return structuredClone(row);
    },
    async remove(t, id) { db[t] = db[t].filter(x => x.id !== id); flush(); },
    async upload(file) { const m = await readMedia(file), still = await dataUrl(m.still); return { media_url: m.video ? m.url : still, poster_url: still, media_type: m.video ? 'video' : 'image', ratio: m.ratio }; }
  };
}
async function supabaseStore() {
  const { createClient } = await import('@supabase/supabase-js');
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  return {
    async session() { const { data } = await sb.auth.getSession(); if (!data.session) return false; return ok(await sb.rpc('is_owner')) ? true : 'stranger'; },
    async signIn(email, password) { const { error } = await sb.auth.signInWithPassword({ email, password }); return !error; },
    async signOut() { await sb.auth.signOut(); },
    async list(t) {
      let q = sb.from(t).select('*');
      if (t === 'projects') q = q.order('position');
      const d = ok(await q); return t === 'settings' ? [{ ...DEFAULTS, ...(d[0] || {}) }] : d;
    },
    async save(t, row) { const r = { ...row }; if (!r.id) r.id = uid(); return ok(await sb.from(t).upsert(r).select().single()); },
    async remove(t, id) { ok(await sb.from(t).delete().eq('id', id)); },
    async upload(file) {
      const m = await readMedia(file), base = uid(), pub = p => sb.storage.from('media').getPublicUrl(p).data.publicUrl;
      const put = async (p, b, type) => { ok(await sb.storage.from('media').upload(p, b, { contentType: type, cacheControl: '31536000' })); return pub(p); };
      const poster_url = await put(base + '.jpg', m.still, 'image/jpeg');
      const media_url = m.video ? await put(`${base}.${file.type === 'video/webm' ? 'webm' : file.type === 'video/quicktime' ? 'mov' : 'mp4'}`, file, file.type) : poster_url;
      URL.revokeObjectURL(m.url);
      return { media_url, poster_url, media_type: m.video ? 'video' : 'image', ratio: m.ratio };
    }
  };
}
let S0; export const store = () => S0 ||= live ? supabaseStore() : Promise.resolve(localStore());
