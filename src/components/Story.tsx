"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useLang } from "@/lib/i18n";
import { clamp } from "@/lib/math";
import { Rally, type Side } from "@/lib/rally";
import { play } from "@/lib/sound";
import type { Settings } from "@/lib/site-data";
import { calm, useScroll } from "./SmoothScroll";
import s from "./Story.module.css";

const GIRLS = ["ani", "megi"] as const, SHOTS = ["cups", "smile", "fiat", "feast", "wine", "valley", "red"], LINES = 4, STEPS = LINES + 1, other = (x: Side): Side => (x ? 0 : 1);
type Mode = "wait" | "play" | "over";

/**
 * A chat with the two of them on a paper stage. The visitor asks, they answer in turn and pass a film frame to whoever speaks.
 * Scrolling and the reply button do the same thing. After the last answer the visitor keeps the frame in the air.
 */
export function Story({ settings }: { settings: Settings }) {
  const { t, lang } = useLang(), { onFrame, scrollTo } = useScroll(), own = settings.takes?.[lang];
  const lines = ([1, 2, 3, 4] as const).map((i) => ({ q: own?.[i - 1]?.trim() && i > 1 ? t("q2") : t(`q${i}`), a: own?.[i - 1]?.trim() || t(`take${i}`) }));
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), clip = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), rally = useRef<Rally | null>(null);
  const [step, setStep] = useState(0), [mode, setMode] = useState<Mode>("wait"), [count, setCount] = useState(0), [best, setBest] = useState(0), [shot, setShot] = useState(0);
  const now = useRef({ step: 0, mode: "wait" as Mode }); useEffect(() => { now.current = { step, mode }; }, [step, mode]);

  const hop = useCallback((side: Side) => { const g = stage.current?.querySelectorAll<HTMLElement>("[data-girl] img")[side]; if (!g || calm()) return; g.animate([{ transform: "none" }, { transform: `translateY(-5%) rotate(${side ? -3.4 : 3.4}deg) scale(.985,1.02)`, offset: 0.3 }, { transform: `translateY(1%) rotate(${side ? 0.8 : -0.8}deg) scale(1.012,.985)`, offset: 0.64 }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(.3,.7,.3,1)" }); }, []);
  /** A few paper bits fly off when the frame is caught. */
  const burst = useCallback((x: number, y: number) => {
    const st = stage.current; if (!st || calm()) return;
    for (let i = 0; i < 9; i++) {
      const b = document.createElement("i"), a = (i / 9) * Math.PI * 2 + Math.random(), r = 46 + Math.random() * 44; b.className = s.bit; b.style.cssText = `left:${x}px;top:${y}px;background:${["#5A1530", "#C8405A", "#BFD6EC", "#FDF8EC"][i % 4]}`; st.append(b);
      b.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 26}px) rotate(${200 + i * 60}deg) scale(.5)`, opacity: 0 }], { duration: 620, easing: "cubic-bezier(.1,.7,.4,1)" }).onfinish = () => b.remove();
    }
  }, []);

  useEffect(() => {
    const el = root.current, st = stage.current, c = clip.current; if (!el || !st || !c) return;
    const girls = [...st.querySelectorAll<HTMLElement>("[data-girl]")];
    const r = new Rally(st, c, girls, {
      land: (to) => { hop(to); play("tap", to ? 0.4 : -0.4); },
      pass: (n, x, y) => { setCount(n); setShot((q) => q + 1); burst(x, y); },
      drop: (n) => { play("latch"); setBest((b) => Math.max(b, n)); setMode("over"); },
      ready: (side) => girls.forEach((g, i) => g.toggleAttribute("data-hot", i === side)),
    });
    rally.current = r; const size = new ResizeObserver(() => r.size()); size.observe(st); girls.forEach((g) => size.observe(g));
    const off = onFrame((time) => {
      const box = el.getBoundingClientRect(); if (box.top > innerHeight || box.bottom < 0) return;
      const p = clamp(-box.top / Math.max(1, box.height - innerHeight)), i = Math.min(LINES, Math.floor(p * STEPS)), was = now.current.step;
      bar.current?.style.setProperty("--p", (p * STEPS).toFixed(3));
      if (i !== was) {
        now.current.step = i; setStep(i); if (now.current.mode !== "wait") { now.current.mode = "wait"; setMode("wait"); r.rest((was % 2) as Side); }
        const to = (Math.min(i, LINES - 1) % 2) as Side; setShot(Math.min(i, LINES - 1));
        if (calm()) r.rest(to); else if (i < LINES || was < LINES) { if (r.side !== to) { hop(other(to)); play("slide", to ? 0.3 : -0.3); r.toss(to); } }
      }
      r.frame(time);
    });
    return () => { off(); size.disconnect(); rally.current = null; };
  }, [onFrame, hop, burst]);

  const go = useCallback((i: number) => { const el = root.current; if (el) scrollTo(el.getBoundingClientRect().top + scrollY + ((i + 0.4) / STEPS) * (el.offsetHeight - innerHeight)); }, [scrollTo]);
  const start = () => { play("tap"); setCount(0); setMode("play"); const r = rally.current; if (r) { hop(r.side); r.start(); } };
  const tap = useCallback((side: Side) => {
    const { mode: m, step: i } = now.current;
    if (m === "play") { if (rally.current?.tap(side)) { hop(side); navigator.vibrate?.(10); play((["foam1", "foam2", "foam3"] as const)[Math.floor(Math.random() * 3)], side ? 0.5 : -0.5); } }
    else if (i < LINES) go(i + 1);
  }, [hop, go]);
  useEffect(() => {
    if (mode !== "play") return;
    const key = (e: KeyboardEvent) => { const side = e.key === "ArrowLeft" ? 0 : e.key === "ArrowRight" ? 1 : null; if (side === null) return; e.preventDefault(); tap(side); };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [mode, tap]);

  const game = step === LINES, img = SHOTS[shot % SHOTS.length];
  return (
    <section className={s.us} id="us" ref={root} aria-label={t("us")} style={{ "--steps": STEPS } as CSSProperties}>
      <div className={`${s.stage} ${mode === "play" ? s.live : ""}`} ref={stage} onPointerDown={(e) => { if (mode === "play" && !(e.target as HTMLElement).closest("button")) tap(e.clientX > innerWidth / 2 ? 1 : 0); }}>
        <svg className={`${s.paper} ${s.window}`} viewBox="0 0 400 520" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <path fill="#5A1530" d="M14 520 18 214Q26 22 199 12 378 20 386 220L390 520Z" /><path fill="#FDF8EC" d="M46 520 50 222Q60 54 200 46 344 54 352 226L356 520Z" />
          <path fill="#BFD6EC" d="M66 520 70 228Q80 76 200 68 324 76 332 230L336 520Z" /><path fill="#C8405A" d="M104 520 106 238Q114 116 200 110 288 116 296 240L298 520Z" /><path fill="#F6C6CF" d="M150 520 152 250Q158 168 201 164 246 168 252 252L254 520Z" />
          <path stroke="#5A1530" strokeWidth="7" fill="none" d="M52 226 104 236M348 228 296 238M82 140 124 172M318 140 278 172M146 84 164 122M256 84 238 122M200 68V110" />
        </svg>
        <svg className={`${s.paper} ${s.wall}`} viewBox="0 0 400 520" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <path fill="#7FA9CF" d="M12 520 26 16 372 6 392 520Z" /><path fill="#BFD6EC" d="M44 520 54 38 98 36 90 520ZM126 520 132 35 176 33 172 520ZM208 520 210 32 254 31 256 520ZM290 520 288 30 332 28 340 520Z" /><path fill="#C8405A" d="M0 92 402 62 404 86 2 118Z" /><path fill="#5A1530" d="M236 62 276 58 282 106 242 110Z" />
        </svg>
        <h2 className={s.title}><span>{t("ani")}</span><i>{t("and")}</i><span>{t("megi")}</span></h2>

        <div className={s.talk}>
          <div className={s.bar} ref={bar} role="group" aria-label={t("us")}>{Array.from({ length: STEPS }, (_, i) => <button key={i} type="button" aria-label={i < LINES ? lines[i].q : t("toGame")} aria-current={i === step} onClick={() => go(i)} style={{ "--i": i } as CSSProperties}><i /></button>)}</div>
          <div className={`${s.chat} ${game ? s.away : ""}`} inert={game}>
            {lines.map((x, i) => (
              <div key={i} className={`${s.turn} ${i <= step ? s.said : ""} ${i === step ? s.fresh : ""} ${i % 2 ? s.right : s.left}`}><div>
                <p className={s.q}>{x.q}</p>
                <p className={s.a}><b>{t(GIRLS[i % 2])}</b>{x.a}</p>
              </div></div>))}
          </div>
          <div className={`${s.game} ${game ? "" : s.away}`} inert={!game} aria-live="polite">
            {mode === "play" ? (count ? <b className={s.big} key={count}>{count}</b> : <p>{t("rallyHint")}</p>) : mode === "over" ? <><h3>{t("dropped")}</h3><p>{t("passes").replace("#", String(count))}{count >= 10 ? ` ${t("oneOfUs")}` : ""}{best > count ? ` ${t("best").replace("#", String(best))}` : ""}</p></> : <><h3>{t("now")}</h3><p>{t("nowP")}</p></>}
          </div>
          <div className={s.reply}>
            {step < LINES - 1 && <button key={step} type="button" className={`btn ${s.ask}`} onClick={() => go(step + 1)}><small>{t("ask")}</small><span>{lines[step + 1].q}</span><Arrow /></button>}
            {step === LINES - 1 && <button key="g" type="button" className={`btn ${s.ask}`} onClick={() => go(LINES)}><span>{t("playUs")}</span><Arrow /></button>}
            {game && mode !== "play" && <><button type="button" className="btn" onClick={start}>{t(mode === "over" ? "again" : "playUs")}</button><button type="button" className="btn line" onClick={() => go(0)}>{t("story")}</button></>}
          </div>
        </div>

        {GIRLS.map((k, i) => (
          <button key={k} type="button" data-girl className={`${s.girl} ${s[k]}`} aria-label={mode === "play" ? `${t(k)}: ${t("passOn")}` : t(k)} onPointerDown={() => { if (mode === "play") tap(i as Side); }} onClick={(e) => { if (mode !== "play" || e.detail === 0) tap(i as Side); }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- cut out by hand, already sized */}
            <img src={`/duo/${k}-cut.webp`} width={i ? 841 : 1048} height={i ? 930 : 1045} alt="" decoding="async" draggable={false} />
          </button>
        ))}
        <div className={s.clip} ref={clip} aria-hidden="true" data-step={mode === "wait" ? Math.min(step, 3) : 3}>
          {/* eslint-disable-next-line @next/next/no-img-element -- small frame */}
          <img key={img} src={`/work/${img}.webp`} alt="" draggable={false} />
        </div>
      </div>
    </section>
  );
}
const Arrow = () => <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>;
