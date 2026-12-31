import type { Lang } from "./i18n";

export type FieldKey = "dental" | "repair" | "restaurant" | "bar" | "cafe" | "cottage" | "beauty" | "other";

export const DARK = "#3B0B20", LIGHT = "#F8EEDF";
interface Field { name: Record<Lang, string>; /** the word in "Today we film your …" */ your: Record<Lang, string>; bg: string; /** the paper shape behind the girls in the opening */ sun: string; ink: string; /** how long one cut lasts, ms */ cut: number; /** how softly cuts change, ms */ fade: number }

/** Each business has its own colour, and its own editing rhythm. */
export const FIELDS: Record<FieldKey, Field> = {
  cafe: { name: { ka: "კაფე", en: "Café" }, your: { ka: "კაფეს", en: "café" }, bg: "#EBDDBF", sun: "#D9A06B", ink: DARK, cut: 1300, fade: 240 },
  beauty: { name: { ka: "ბიუთი", en: "Beauty" }, your: { ka: "სალონს", en: "salon" }, bg: "#EDBBC6", sun: "#C8405A", ink: DARK, cut: 900, fade: 120 },
  bar: { name: { ka: "ბარი", en: "Bar" }, your: { ka: "ბარს", en: "bar" }, bg: "#5A1530", sun: "#8E2A4A", ink: LIGHT, cut: 2300, fade: 900 },
  dental: { name: { ka: "კლინიკა", en: "Dental clinic" }, your: { ka: "კლინიკას", en: "clinic" }, bg: "#BFD6EC", sun: "#F8EEDF", ink: DARK, cut: 1500, fade: 160 },
  restaurant: { name: { ka: "რესტორანი", en: "Restaurant" }, your: { ka: "რესტორანს", en: "restaurant" }, bg: "#E6C27E", sun: "#B5462F", ink: DARK, cut: 1000, fade: 0 },
  repair: { name: { ka: "სახელოსნო", en: "Workshop" }, your: { ka: "სახელოსნოს", en: "workshop" }, bg: "#E9A57C", sun: "#BFD6EC", ink: DARK, cut: 720, fade: 0 },
  cottage: { name: { ka: "კოტეჯი", en: "Cottage" }, your: { ka: "კოტეჯს", en: "cottage" }, bg: "#40523F", sun: "#C9A24D", ink: LIGHT, cut: 3200, fade: 1400 },
  other: { name: { ka: "სხვა", en: "Something else" }, your: { ka: "საქმეს", en: "business" }, bg: "#CDC0E2", sun: "#EDBBC6", ink: DARK, cut: 1200, fade: 200 },
};
export const FIELD_KEYS = Object.keys(FIELDS) as FieldKey[];

export interface Media { url: string; poster: string; type: "image" | "video"; ratio: number; /** the untouched frame, shown in the comparison */ before?: boolean }
export interface Project {
  id: string; field: FieldKey; title: string; title_ka: string; story: string; story_ka: string; made: string; made_ka: string;
  link: string; media: Media[]; idea?: boolean;
}
export const say = (p: Project, key: "title" | "story" | "made", lang: Lang) => (lang === "ka" && p[`${key}_ka`]) || p[key] || p[`${key}_ka`];

const photo = (name: string, ratio = 1.5): Media => ({ url: `/work/${name}.webp`, poster: `/work/${name}.webp`, type: "image", ratio });
const idea = (field: FieldKey, title: [string, string], story: [string, string], media: Media[]): Project => ({
  id: `idea-${field}`, idea: true, field, title_ka: title[0], title: title[1], story_ka: story[0], story: story[1], made: "", made_ka: "", link: "", media,
});

/** How they would film each kind of business. An idea steps aside as soon as the studio has real work for that category. */
export const IDEAS: Partial<Record<FieldKey, Project>> = {
  cafe: idea("cafe", ["როგორც ყოველთვის", "The usual"], ["ერთი დილა ბარისტასთან, რომელმაც ყველა სტუმრის ყავა ზეპირად იცის.", "One morning with a barista who knows every guest’s coffee by heart."], [photo("barista"), photo("happycup"), photo("cups"), photo("croissant")]),
  beauty: idea("beauty", ["წითელი, უმიზეზოდ", "Red, for no reason"], ["ერთი პომადა, ერთი სარკე და ჩვეულებრივი სამშაბათი, რომელიც აღარ არის ჩვეულებრივი.", "One lipstick, one mirror and an ordinary Tuesday that stops being ordinary."], [photo("red", 0.667)]),
  bar: idea("bar", ["მხოლოდ ერთი ჭიქა", "Just one glass"], ["ყველა კარგი საღამო ამ სიტყვებით იწყება. ჩვენ ბოლომდე ვრჩებით.", "Every good evening starts with this sentence. We stay until the end."], [photo("wine"), photo("lights")]),
  dental: idea("dental", ["კბილის ექიმის აღარ მეშინია", "Not afraid of the dentist"], ["კლინიკა ბორმანქანის ხმის გარეშე. მხოლოდ ღიმილი, რომელიც სარკეში პირველად დაინახეს.", "A clinic without the sound of a drill. Only a smile someone sees in the mirror for the first time."], [photo("smile", 0.667)]),
  restaurant: idea("restaurant", ["ბოლო ლუკმა", "The last bite"], ["ერთი დიდი მაგიდა, ბევრი ხელი და არცერთი დადგმული კადრი.", "One big table, a lot of hands and not a single staged shot."], [photo("feast"), { ...photo("feast"), before: true }]),
  repair: idea("repair", ["ისევ გზაზე", "Back on the road"], ["მანქანა სახელოსნოში ბუქსირით მოდის, უკან კი თავისით მიდის.", "A car comes to the workshop on a tow rope and drives home on its own."], [photo("fiat")]),
  cottage: idea("cottage", ["ტელეფონი უჯრაში", "Phone in the drawer"], ["შაბათ-კვირა მთაში: დილის ნისლი, თბილი საწოლი და არსად გეჩქარება.", "A weekend in the mountains: morning fog, a warm bed and nowhere to be."], [photo("valley"), { ...photo("valley"), before: true }]),
};

/** One line of the shelf that Ani and Megi arrange in the studio: which category is shown, in which order, and which project plays in the phone. */
export interface Slot { field: FieldKey; on: boolean; /** empty: the newest one plays */ project: string }
const ORDER: FieldKey[] = ["cafe", "beauty", "bar", "dental", "restaurant", "repair", "cottage", "other"];
/** Completes a saved shelf, so a new or damaged entry can never hide the rest. */
export function shelfOf(saved: unknown): Slot[] {
  const known = (Array.isArray(saved) ? saved : []).filter((x): x is Slot => !!x && ORDER.includes(x.field)), out: Slot[] = [];
  for (const x of known) if (!out.some((o) => o.field === x.field)) out.push({ field: x.field, on: x.on !== false, project: typeof x.project === "string" ? x.project : "" });
  for (const field of ORDER) if (!out.some((o) => o.field === field)) out.push({ field, on: true, project: "" });
  return out;
}
/** What the visitor sees: one screen per category. Real work first, otherwise the idea for that category. */
export function showcase(projects: Project[], saved: unknown): Project[] {
  const list = shelfOf(saved).filter((x) => x.on).flatMap((x) => {
    const mine = projects.filter((p) => p.field === x.field && p.media?.length);
    return mine.find((p) => p.id === x.project) ?? mine[0] ?? IDEAS[x.field] ?? [];
  });
  return list.length ? list : Object.values(IDEAS);
}
