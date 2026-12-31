"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as Drag } from "react";
import { useLang } from "@/lib/i18n";
import { clamp, ease } from "@/lib/math";
import { DARK, FIELDS, LIGHT, say, type Project } from "@/lib/projects";
import { play } from "@/lib/sound";
import { Reel } from "./Reel";
import { calm, useScroll } from "./SmoothScroll";
import s from "./Work.module.css";

/** Every project is a full screen with its own colour, object and editing rhythm. The timeline below is the scrollbar of the whole section. */
export function Work({ projects, onLike, onTone }: { projects: Project[]; onLike: (p: Project) => void; onTone: (t: "light" | "dark") => void }) {
  const { t, lang } = useLang(), { onFrame, scrollTo } = useScroll();
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), line = useRef<HTMLDivElement>(null), [active, setActive] = useState(0), [near, setNear] = useState(false), now = useRef(-1);
  const n = projects.length, tone = useRef(onTone);
  useEffect(() => { tone.current = onTone; }, [onTone]);
  const place = useMemo(() => (i: number) => { const el = root.current; return el ? el.getBoundingClientRect().top + scrollY + ((el.offsetHeight - innerHeight) * i) / Math.max(1, n - 1) : 0; }, [n]);

  useEffect(() => {
    const el = root.current, st = stage.current, ln = line.current; if (!el || !st || !ln) return;
    const worlds = [...st.querySelectorAll<HTMLElement>("[data-world]")], reels = [...st.querySelectorAll<HTMLElement>("[data-reel]")], strip = ln.firstElementChild as HTMLElement;
    let p = -1, last = 0;
    return onFrame((time) => {
      const dt = Math.min(0.05, (time - last) / 1000); last = time;
      const box = el.getBoundingClientRect(), close = box.top < innerHeight * 1.6 && box.bottom > -innerHeight * 0.6; setNear(close); if (!close) { p = -1; return; }
      // scrolling chooses the project; the change itself always plays to the end, so the page never rests between two of them
      const x = clamp(-box.top / Math.max(1, box.height - innerHeight)) * (n - 1), i = Math.round(x), away = i - p;
      if (p < 0 || calm()) p = i; else if (Math.abs(away) < 0.002) p = i; else p += Math.sign(away) * Math.min(Math.abs(away), (dt / 0.78) * Math.max(1, Math.abs(away)));
      const f = Math.floor(p), q = f + ease(p - f);
      worlds.forEach((w, j) => { const d = q - j; w.style.visibility = Math.abs(d) < 1 ? "visible" : "hidden"; w.style.zIndex = String(j); w.style.clipPath = d < 0 && d > -1 ? `inset(${(-d * 100).toFixed(2)}% 0 0 0)` : "none"; w.style.setProperty("--d", d.toFixed(4)); });
      reels.forEach((r, j) => { const d = j - q; r.style.visibility = Math.abs(d) < 1 ? "visible" : "hidden"; r.style.transform = `translate3d(0,${(d * 104).toFixed(2)}%,0)`; });
      strip.style.transform = `translate3d(${(-(q + 0.5) * (strip.scrollWidth / n)).toFixed(1)}px,0,0)`;
      if (i !== now.current) { if (now.current >= 0 && box.top < innerHeight * 0.5) play("slide"); now.current = i; setActive(i); }
      if (box.top < 60 && box.bottom > 60) tone.current(FIELDS[projects[i].field]?.ink === LIGHT ? "dark" : "light");
    });
  }, [onFrame, n, projects]);

  // dragging the timeline
  const grab = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const down = (e: Drag<HTMLDivElement>) => { grab.current = { x: e.clientX, y: scrollY, moved: false }; };
  const move = (e: Drag<HTMLDivElement>) => {
    const g = grab.current, el = root.current, strip = line.current?.firstElementChild; if (!g || !el || !strip || !e.buttons) return;
    const dx = e.clientX - g.x; if (!g.moved && Math.abs(dx) < 5) return;
    if (!g.moved) { g.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
    const from = place(0), to = place(n - 1); scrollTo(clamp(g.y - (dx / strip.scrollWidth) * n * ((to - from) / Math.max(1, n - 1)), from, to), true);
  };
  const up = () => { const g = grab.current; if (g?.moved) scrollTo(place(now.current)); setTimeout(() => { grab.current = null; }, 0); };

  return (
    <section className={s.work} id="work" ref={root} style={{ "--n": n } as CSSProperties}>
      <div className={s.stage} ref={stage}>
        {projects.map((p, i) => {
          const f = FIELDS[p.field] ?? FIELDS.other;
          return (
            <article key={p.id} data-world className={s.world} inert={i !== active} style={{ "--bg": f.bg, "--ink": f.ink, visibility: i ? "hidden" : "visible" } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element -- decorative render behind the reel */}
              <img className={s.thing} src={`/things/${FIELDS[p.field] ? p.field : "other"}.webp`} alt="" loading="lazy" decoding="async" />
              <div className={s.text}>
                <p className={s.kind}>{f.name[lang]}{p.idea && <span>{t("ourIdea")}</span>}</p><h2>{say(p, "title", lang)}</h2><p className={s.story}>{say(p, "story", lang)}</p>
                {say(p, "made", lang) && <p className={s.made}>{say(p, "made", lang)}</p>}
                <div className="acts"><button type="button" className="btn ink" onClick={() => onLike(p)}>{t("likeThis")}</button>{/^https:/.test(p.link) && <a className="btn line" href={p.link} target="_blank" rel="noopener noreferrer">{t("original")}</a>}</div>
              </div>
            </article>
          );
        })}
        <div className={s.phone}><div className={s.screen}>{projects.map((p, i) => <div key={p.id} data-reel className={s.reel} style={{ visibility: i ? "hidden" : "visible" }}>{near && Math.abs(i - active) < 2 && <Reel project={p} play={near && i === active} />}</div>)}</div></div>
        <div className={s.bar} style={{ "--ink": FIELDS[projects[active]?.field]?.ink ?? DARK } as CSSProperties}>
          <div className={s.line} ref={line} role="group" aria-label={t("timeline")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div className={s.strip}>{projects.map((p, i) => (
              <button key={p.id} type="button" className={s.clip} aria-current={i === active} aria-label={say(p, "title", lang)} onClick={() => { if (!grab.current?.moved) { play("tap"); scrollTo(place(i)); } }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small frames of the timeline */}
                {[0, 1, 2].map((j) => <img key={j} src={(p.media[j % p.media.length] ?? p.media[0]).poster} alt="" draggable={false} loading="lazy" decoding="async" />)}
              </button>))}</div>
            <i className={s.head} />
          </div>
        </div>
      </div>
    </section>
  );
}
