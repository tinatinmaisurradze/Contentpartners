"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { EMPTY, type Brief } from "@/lib/dm";
import { LangProvider, useLang } from "@/lib/i18n";
import { FIELDS, type FieldKey, type Project } from "@/lib/projects";
import { useSiteData } from "@/lib/site-data";
import { Contact } from "./Contact";
import { DmStarter } from "./DmStarter";
import { Header } from "./Header";
import { Journey } from "./Journey";
import { SmoothScroll, useScroll } from "./SmoothScroll";
import { Story } from "./Story";
import { Work } from "./Work";

const Studio = dynamic(() => import("./Studio").then((m) => m.Studio), { ssr: false });
type Tone = "light" | "dark";

function Page() {
  const { t } = useLang(), { settings, projects } = useSiteData(), { onFrame, scrollTo } = useScroll();
  const [brief, setBrief] = useState<Brief>(EMPTY), [work, setWork] = useState<Tone>("light"), [world, setWorld] = useState<Tone>("light"), [part, setPart] = useState<"stage" | "trip" | "sheet" | "work" | "leave" | "us" | "contact">("stage");
  useEffect(() => onFrame(() => {
    const at = (id: string) => document.getElementById(id)?.getBoundingClientRect().top ?? 1e6;
    setPart(at("contact") < 60 ? "contact" : at("us") < 60 ? "us" : at("us") < innerHeight - 4 ? "leave" : at("work") < 60 ? "work" : innerWidth < 900 && at("dm-card") < 50 ? "sheet" : scrollY < innerHeight * 0.16 ? "stage" : "trip");
  }), [onFrame]);
  const like = useCallback((p: Project) => { setBrief((b) => ({ ...b, field: p.field, like: p })); scrollTo("#dm"); }, [scrollTo]);
  const pick = useCallback((field: FieldKey) => setBrief((b) => ({ ...b, field, like: null })), []);
  const tone = part === "contact" ? "dark" : part === "work" || part === "leave" ? work : part === "stage" ? world : "light";
  return (
    <>
      <div className="turn"><i />{t("turn")}</div>
      <Header name={settings.name} tone={tone} cover={part === "sheet" ? "sheet" : part === "trip" ? "sky" : part === "us" ? "sage" : part === "leave" ? "own" : ""} own={FIELDS[projects[projects.length - 1]?.field]?.bg} />
      <main>
        <Journey name={settings.name} field={brief.field} instagram={settings.instagram} onWorld={setWorld} onPick={pick}><DmStarter brief={brief} change={setBrief} settings={settings} /></Journey>
        <Work key={projects.map((p) => p.id).join()} projects={projects} onLike={like} onTone={setWork} />
        <Story settings={settings} />
        <Contact settings={settings} />
      </main>
    </>
  );
}

export function Site() {
  const [studio, setStudio] = useState(false);
  // previews are one file without a /studio address, so there the studio opens at #studio
  useEffect(() => { if (process.env.NEXT_PUBLIC_PREVIEW !== "1") return; const check = () => setStudio(location.hash === "#studio"); check(); addEventListener("hashchange", check); return () => removeEventListener("hashchange", check); }, []);
  if (studio) return <Studio />;
  return <LangProvider><SmoothScroll><Page /></SmoothScroll></LangProvider>;
}
