// One project as a small card, used for the list and the live preview.
import { h, mediaUrl } from './util.js';
import { lang } from './i18n.js';
import { FIELDS, thumb } from './fields.js';
export const tx = (p, k) => (lang === 'ka' && p[k + '_ka']) || p[k] || '';
export function poster(p, { tag = 'button', onclick } = {}) {
  const f = FIELDS[p.field] || FIELDS.other, m = p.media?.find(x => !x.before);
  return h(`${tag}.po`, { type: tag === 'button' ? 'button' : null, onclick, style: { '--bg': f.bg, '--ink': f.ink } },
    h('span.ph', {}, m ? h('img', { src: mediaUrl(m.poster), alt: '', loading: 'lazy' }) : null), h('span.cap', {}, h('img', { src: thumb(p.field), alt: '' }), h('span', {}, h('b', {}, tx(p, 'title')), h('small', {}, f.n[lang === 'ka' ? 1 : 0]))));
}
