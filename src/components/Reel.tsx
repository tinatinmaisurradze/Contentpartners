"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useLang } from "@/lib/i18n";
import { FIELDS, say, type Project } from "@/lib/projects";
import { play as sound } from "@/lib/sound";
import { calm } from "./SmoothScroll";
import s from "./Work.module.css";

interface Shot { url: string; video: boolean; poster: string; x: number; y: number; z: number }
const CROPS = [[50, 50, 1], [38, 34, 1.55], [62, 58, 1.35]] as const;

/** One vertical video. Real videos simply play; photos are cut together in the rhythm of the field. */
export function Reel({ project, play }: { project: Project; play: boolean }) {
  const { t, lang } = useLang(), f = FIELDS[project.field] ?? FIELDS.other, [at, setAt] = useState(0), [cut, setCut] = useState(52), video = useRef<HTMLVideoElement>(null), tick = useRef(0);
  const before = project.media.find((m) => m.before), main = useMemo(() => project.media.filter((m) => !m.before), [project]), same = before && before.url === main[0]?.url;
  const shots = useMemo<Shot[]>(() => {
    if (before) return main.slice(0, 1).map((m) => ({ url: m.url, poster: m.poster, video: m.type === "video", x: 50, y: 50, z: 1 }));
    return main.flatMap((m): Shot[] => m.type === "video" ? [{ url: m.url, poster: m.poster, video: true, x: 50, y: 50, z: 1 }] : (main.length > 2 ? CROPS.slice(0, 1) : CROPS).map(([x, y, z]) => ({ url: m.url, poster: m.poster, video: false, x, y, z })));
  }, [main, before]);
  const film = shots[at % Math.max(1, shots.length)]?.video;

  useEffect(() => {
    if (!play || shots.length < 2 || film || calm()) return;
    const id = setTimeout(() => setAt((a) => (a + 1) % shots.length), f.cut);
    return () => clearTimeout(id);
  }, [play, at, shots.length, f.cut, film]);
  useEffect(() => { const v = video.current; if (!v) return; if (play && !calm()) void v.play().catch(() => {}); else v.pause(); }, [play, at]);

  return (
    <div className={s.cuts} style={{ "--fade": `${f.fade}ms`, "--cut": `${f.cut + f.fade}ms` } as CSSProperties}>
      {shots.map((x, i) => {
        const on = i === at % shots.length;
        return x.video ? <video key={i} ref={on ? video : undefined} className={`${s.shot} ${on ? s.live : ""}`} src={x.url} poster={x.poster} muted playsInline loop={shots.length === 1} preload="metadata" onEnded={() => setAt((a) => (a + 1) % shots.length)} />
          // eslint-disable-next-line @next/next/no-img-element -- may be a preview data URL from the studio
          : <img key={i} className={`${s.shot} ${on ? s.live : ""}`} src={x.url} alt={on ? say(project, "title", lang) : ""} decoding="async" style={{ objectPosition: `${x.x}% ${x.y}%`, "--z": x.z } as CSSProperties} />;
      })}
      {before && <>
        {/* eslint-disable-next-line @next/next/no-img-element -- may be a preview data URL from the studio */}
        <img className={`${s.shot} ${s.live} ${s.before} ${same ? s.flat : ""}`} src={before.poster} alt="" style={{ clipPath: `inset(0 ${100 - cut}% 0 0)`, "--z": 1 } as CSSProperties} />
        <span className={s.tagL}>{t("raw")}</span><span className={s.tagR}>{t("graded")}</span>
        <i className={s.divider} style={{ left: `${cut}%` }} />
        <input className={s.range} type="range" min={0} max={100} value={cut} aria-label={t("compare")} onPointerDown={(e) => e.stopPropagation()} onChange={(e) => { const v = Number(e.target.value); if (Math.abs(v - tick.current) > 14) { tick.current = v; sound("focus", v / 50 - 1); } setCut(v); }} />
      </>}
      {!before && shots.length > 1 && <span className={s.dots}>{shots.map((_, i) => <i key={i} className={i <= at % shots.length ? s.done : ""} />)}</span>}
    </div>
  );
}
