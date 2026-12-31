import { FIELDS as F } from '@/lib/projects';
export const FIELDS = Object.fromEntries(Object.entries(F).map(([k, f]) => [k, { bg: f.bg, ink: f.ink, n: [f.name.en, f.name.ka] }]));
export const KEYS = Object.keys(FIELDS);
export const still = k => `/things/${FIELDS[k] ? k : 'other'}.webp`, thumb = k => `/things/${FIELDS[k] ? k : 'other'}-s.webp`;
export const APPS = ['CapCut', 'Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Lightroom', 'Canva'];
