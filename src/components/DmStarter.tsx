"use client";
import { useState } from "react";
import { instagramChat, message, tiktokProfile, type Brief } from "@/lib/dm";
import { useLang } from "@/lib/i18n";
import { FIELD_KEYS, FIELDS } from "@/lib/projects";
import { play } from "@/lib/sound";
import type { Settings } from "@/lib/site-data";
import s from "./DmStarter.module.css";

const WHEN = ["w0", "w1", "w2", "w3"] as const;

/** Writes the first message for the visitor. Nothing is required and nothing is stored. */
export function DmStarter({ brief, change, settings }: { brief: Brief; change: (b: Brief) => void; settings: Settings }) {
  const { t, lang } = useLang(), [state, setState] = useState<"" | "done" | "fail">(""), [when, setWhen] = useState<(typeof WHEN)[number] | null>(null);
  const text = message({ ...brief, when: when && when !== "w3" ? t(when) : "" }, lang);
  const set = (part: Partial<Brief>) => { setState(""); change({ ...brief, ...part }); };
  const copy = () => {
    play("tap");
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => setState("done"), () => setState("fail"));
    else setState("fail");
  };
  const tiktok = tiktokProfile(settings.tiktok);
  return (
    <div className={s.wrap} id="dm">
      <div className={s.card} id="dm-card">
        <h2>{t("dmT")}</h2>
        <div className={s.asks}>
          <div role="group" aria-labelledby="q-what"><h3 id="q-what">{t("what")}</h3>
            <div className={s.chips}>{FIELD_KEYS.map((k) => <button key={k} type="button" aria-pressed={brief.field === k} onClick={() => { play("foam2"); set({ field: brief.field === k ? null : k, like: null }); }}>{FIELDS[k].name[lang]}</button>)}</div></div>
          <div role="group" aria-labelledby="q-when"><h3 id="q-when">{t("when")}</h3>
            <div className={s.chips}>{WHEN.map((k) => <button key={k} type="button" aria-pressed={when === k} onClick={() => { play("tap"); setState(""); setWhen(when === k ? null : k); }}>{t(k)}</button>)}</div></div>
          <label className={s.where}><span className={s.lab}>{t("where")}</span><input value={brief.place} maxLength={60} placeholder={t("wherePh")} autoComplete="address-level2" onChange={(e) => set({ place: e.target.value })} /></label>
        </div>
        <div className={s.chat}>
          <p className={s.bubble} aria-label={t("yourMsg")}>{text}</p>
          <div className="acts">
            <a className="btn" href={instagramChat(settings.instagram)} target="_blank" rel="noopener noreferrer" onClick={copy}>{t("copyOpen")}</a>
            {tiktok && <a className="btn line" href={tiktok} target="_blank" rel="noopener noreferrer" onClick={copy}>{t("inTiktok")}</a>}
          </div>
          <p className={s.note} role="status">{state === "done" ? t("pasteIt") : state === "fail" ? t("copyFail") : t("price")}</p>
        </div>
      </div>
    </div>
  );
}
