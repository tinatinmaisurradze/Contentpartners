"use client";
import { useEffect, useState } from "react";
import type { Lang } from "./i18n";
import { showcase, type Project } from "./projects";

export interface Settings { name: string; instagram: string; tiktok: string; takes?: Partial<Record<Lang, string[]>>; shelf?: unknown }
export interface SiteData { settings: Settings; projects: Project[] }
const DEFAULTS: Settings = { name: "Content Partners", instagram: "https://www.instagram.com/contentpartners/", tiktok: "https://www.tiktok.com/@contentpartners" };
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL, KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const shape = (settings: Partial<Settings> | null, projects: Project[]): SiteData => {
  const clean = Object.fromEntries(Object.entries(settings ?? {}).filter(([, v]) => v));
  return { settings: { ...DEFAULTS, ...clean }, projects: showcase(projects, settings?.shelf) };
};

/** Two small public reads. The database's own rules decide what a visitor may see. */
async function load(): Promise<SiteData> {
  if (URL_ && KEY) {
    const get = async (path: string) => {
      const r = await fetch(`${URL_}/rest/v1/${path}`, { headers: { apikey: KEY } });
      if (!r.ok) throw new Error(`Supabase ${r.status}`);
      return r.json();
    };
    const [settings, projects] = await Promise.all([get("settings?id=eq.1&select=name,instagram,tiktok,takes,shelf"), get("projects?published=eq.true&order=position")]);
    return shape(settings[0] ?? null, projects);
  }
  // no database yet: whatever was added in the studio on this device
  const db = JSON.parse(localStorage.getItem("cp-studio-1") ?? "null");
  return shape(db?.settings ?? null, (db?.projects ?? []).filter((p: { published?: boolean }) => p.published));
}

export function useSiteData() {
  const [data, setData] = useState<SiteData>(() => shape(null, []));
  useEffect(() => {
    let alive = true;
    load().then((d) => alive && setData(d)).catch((e) => console.warn("Showing the built-in content:", e));
    return () => { alive = false; };
  }, []);
  return data;
}
