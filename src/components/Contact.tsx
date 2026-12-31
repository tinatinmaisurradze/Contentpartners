"use client";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Chain } from "@/lib/chain";
import { atName, instagramChat, tiktokProfile } from "@/lib/dm";
import { useLang } from "@/lib/i18n";
import type { Settings } from "@/lib/site-data";
import { play } from "@/lib/sound";
import { calm, useScroll } from "./SmoothScroll";
import s from "./Contact.module.css";

/** A dark studio with one film lamp. The ball chain on the lamp switches the light. */
export function Contact({ settings }: { settings: Settings }) {
  const { t } = useLang(), { onFrame } = useScroll(), [lit, setLit] = useState(false), [used, setUsed] = useState(false);
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), grip = useRef<HTMLButtonElement>(null), chain = useRef<Chain | null>(null), held = useRef<{ x: number; y: number; moved: boolean } | null>(null), mouse = useRef({ x: 0, t: 0 });
  const tiktok = tiktokProfile(settings.tiktok);

  useEffect(() => {
    const el = root.current, c = canvas.current, g = grip.current; if (!el || !c || !g) return;
    const ch = new Chain(c, g, () => { setLit((x) => !x); play("lamp", 0.4); navigator.vibrate?.(8); }); chain.current = ch;
    const size = new ResizeObserver(() => ch.size()); size.observe(c);
    let near = false, shown = false, id = 0;
    const off = onFrame((time) => { if (near) ch.frame(time); });
    // on the first visit the chain pulls itself once, which shows what it is for
    const see = new IntersectionObserver(([e]) => {
      near = e.isIntersecting;
      if (e.intersectionRatio > 0.5 && !shown) { shown = true; if (calm()) setLit(true); else id = window.setTimeout(() => ch.tug(), 420); }
    }, { threshold: [0, 0.51] });
    see.observe(el);
    return () => { off(); size.disconnect(); see.disconnect(); clearTimeout(id); chain.current = null; };
  }, [onFrame]);
  useEffect(() => { if (chain.current) chain.current.light = lit; }, [lit]);
  // until it has been used, the chain swings a little from time to time
  useEffect(() => { if (used || calm()) return; const id = setInterval(() => chain.current?.nudge(Math.random() > 0.5 ? 1 : -1), 3600); return () => clearInterval(id); }, [used]);

  const spot = useCallback((e: PointerEvent) => { const b = canvas.current!.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] as const; }, []);
  const down = (e: PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); held.current = { x: e.clientX, y: e.clientY, moved: false }; };
  const move = (e: PointerEvent<HTMLButtonElement>) => { const h = held.current; if (!h) return; if (!h.moved && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 5) return; if (!h.moved) { h.moved = true; setUsed(true); } const [x, y] = spot(e); chain.current?.hold(x, y - 18); };
  const up = () => { const h = held.current; held.current = null; if (!h) return; if (h.moved) chain.current?.drop(); else { setUsed(true); chain.current?.tug(); } };
  const pass = (e: PointerEvent) => { if (held.current || e.pointerType !== "mouse") return; const [x, y] = spot(e), dx = x - mouse.current.x; mouse.current.x = x; chain.current?.brush(x, y, dx); };

  return (
    <section className={`${s.end} ${lit ? s.lit : ""}`} id="contact" ref={root} onPointerMove={pass}>
      <div className={s.rig}>
        {/* eslint-disable @next/next/no-img-element -- renders of one lamp, stacked */}
        <img className={s.beam} src="/lamp/beam.webp" alt="" loading="lazy" />
        <i className={s.bloom} />
        <div className={s.dust} aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 96}%`, top: `${(i * 53) % 88}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${9 + (i % 5) * 2.2}s` }} />)}</div>
        <img className={s.lamp} src="/lamp/off.webp" alt="" loading="lazy" /><img className={`${s.lamp} ${s.on}`} src="/lamp/on.webp" alt="" loading="lazy" />
        <div className={s.chain}>
          <canvas ref={canvas} aria-hidden="true" />
          <button ref={grip} type="button" className={s.grip} aria-pressed={lit} aria-label={t("chain")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={(e) => { if (e.detail === 0) { setUsed(true); chain.current?.tug(); } }} />
          <p className={`${s.hint} ${used ? s.quiet : ""}`} aria-hidden="true"><svg viewBox="0 0 24 28"><path d="M12 3v21M4 16l8 8 8-8" /></svg>{t("pull")}</p>
        </div>
      </div>
      <div className={s.text}>
        <h2 key={lit ? "a" : "b"}>{t(lit ? "lit" : "unlit")}</h2>
        <ul>
          <li><a href={instagramChat(settings.instagram)} target="_blank" rel="noopener noreferrer"><small>Instagram</small>{atName(settings.instagram)}</a></li>
          {tiktok && <li><a href={tiktok} target="_blank" rel="noopener noreferrer"><small>TikTok</small>{atName(settings.tiktok)}</a></li>}
        </ul>
      </div>
      <footer><span>© {new Date().getFullYear()} {settings.name}</span><a href="/studio">{t("studio")}</a></footer>
    </section>
  );
}
