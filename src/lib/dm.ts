import type { Lang } from "./i18n";
import { FIELDS, say, type FieldKey, type Project } from "./projects";

export interface Brief { field: FieldKey | null; place: string; when: string; like: Project | null }
export const EMPTY: Brief = { field: null, place: "", when: "", like: null };

const handle = (url: string) => { try { return new URL(url).pathname.split("/").filter(Boolean)[0]?.replace(/^@/, "") ?? ""; } catch { return ""; } };
const https = (url: string) => { try { const u = new URL(url); return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };
/** Opens the chat itself, not the profile. */
export const instagramChat = (url: string) => (handle(url) ? `https://ig.me/m/${encodeURIComponent(handle(url))}` : https(url));
export const tiktokProfile = https;
export const atName = (url: string) => `@${handle(url)}`;

/** Instagram and TikTok do not accept a ready message from a website, so the visitor pastes this one. */
export function message({ field, place, when, like }: Brief, lang: Lang) {
  const f = field && field !== "other" ? FIELDS[field].name[lang] : "", p = place.trim();
  if (lang === "ka") return [
    "გამარჯობა, ანი და მეგი! ვიდეო მინდა ჩემი ბიზნესისთვის.", f && `რას ვიღებთ: ${f.toLowerCase()}.`, p && `სად: ${p}.`, when && `როდის: ${when}.`, like && `მომეწონა „${say(like, "title", lang)}“, მეც ასეთი მინდა.`,
  ].filter(Boolean).join(" ");
  return ["Hi Ani and Megi! I’d like a video for my business.", f && `What: ${f.toLowerCase()}.`, p && `Where: ${p}.`, when && `When: ${when.toLowerCase()}.`, like && `I liked “${say(like, "title", lang)}” and want one like it.`].filter(Boolean).join(" ");
}
