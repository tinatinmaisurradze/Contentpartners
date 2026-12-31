"use client";
import type { CSSProperties } from "react";
import { useLang } from "@/lib/i18n";
import { setSound, useSound } from "@/lib/sound";
import { useScroll } from "./SmoothScroll";
import s from "./Header.module.css";

export function Header({ name, tone, cover, own }: { name: string; tone: "light" | "dark"; cover: "" | "sky" | "sheet" | "sage" | "own"; own?: string }) {
  const { t, lang, toggle } = useLang(), sound = useSound(), { scrollTo } = useScroll();
  const link = (id: string, label: string) => <a href={`#${id}`} onClick={(e) => { e.preventDefault(); scrollTo(`#${id}`); }}>{label}</a>;
  return (
    <header className={`${s.top} ${tone === "dark" ? s.dark : ""} ${cover && s[cover]}`} style={{ "--own": own } as CSSProperties}>
      <a className={s.skip} href="#work">{t("skip")}</a>
      <a className={s.brand} href="#top" onClick={(e) => { e.preventDefault(); scrollTo(0); }} data-brand aria-label={name}>{name.split(" ").map((w, i) => <span key={i}>{w}</span>)}</a>
      <nav aria-label={name}>{link("work", t("work"))}{link("us", t("us"))}{link("contact", t("contact"))}</nav>
      <button type="button" className={s.sound} aria-pressed={sound} aria-label={t(sound ? "soundOff" : "soundOn")} title={t(sound ? "soundOff" : "soundOn")} onClick={() => void setSound(!sound)}><i /><i /><i /><i /></button>
      <button type="button" className={s.lang} lang={lang === "ka" ? "en" : "ka"} aria-label={lang === "ka" ? "English" : "ქართული"} onClick={toggle}>{lang === "ka" ? "EN" : "ქა"}</button>
      <button type="button" className={s.go} onClick={() => scrollTo("#dm")}>{t("write")}</button>
    </header>
  );
}
