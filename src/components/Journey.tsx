"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useLang, type TextKey } from "@/lib/i18n";
import { DARK, FIELDS, LIGHT, type FieldKey } from "@/lib/projects";
import { boxStyle, FOCUS, REST, Scene, UNITS } from "@/lib/scene";
import { BOX, CUT } from "@/lib/scene-data";
import { play } from "@/lib/sound";
import { DmButton } from "./DmButton";
import { calm, useScroll } from "./SmoothScroll";
import s from "./Journey.module.css";

const THINGS = ["camera", "tripod", "light", "mic", "phone", "lens"] as const satisfies readonly TextKey[];
const PEOPLE = ["ani", "megi"] as const;
/** The opening goes round these worlds. The first one is still open: "your business". */
const WORLDS: FieldKey[] = ["other", "cafe", "bar", "beauty", "dental", "restaurant", "cottage", "repair"];
const paint = (k: FieldKey) => (k === "other" ? { bg: "var(--sky)", sun: "#F3A9BC", ink: DARK } : FIELDS[k]);
/** A paper circle with a scalloped edge. */
const SUN = (() => { let d = ""; const n = 18; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, p = (r: number, t: number) => `${(100 + r * Math.cos(t)).toFixed(2)} ${(100 + r * Math.sin(t)).toFixed(2)}`; d += `${i ? "" : `M${p(86, a)}`}Q${p(108, (a + b) / 2)} ${p(86, b)}`; } return `${d}Z`; })();

/* eslint-disable @next/next/no-img-element -- finished sprites */
/** What stands on the closed case. The old thing is lifted away while the new one comes down; only the thing itself moves, its shadow stays on the lid and gathers under it. */
function Props({ field }: { field: FieldKey | null }) {
  const [now, setNow] = useState<{ field: FieldKey | null; id: number }>({ field: null, id: 0 }), [old, setOld] = useState<typeof now | null>(null);
  if (now.field !== field) { setOld(now); setNow({ field, id: now.id + 1 }); }
  return [old, now].map((p) => {
    if (!p?.field || p.field === "other") return null;
    const o = `o-${p.field}`, h = `h-${p.field}`, [x, y, w, d] = BOX[o];
    return (
      <div key={p.id} className={`${s.prop} ${p === now ? s.come : s.leave}`} style={{ "--at": `${x + w / 2}% ${y + d}%` } as CSSProperties} onAnimationEnd={(e) => { if (p !== now && e.target === e.currentTarget.lastElementChild) setOld(null); }}>
        <div className={s.shade}><img className={s.piece} src={`/trunk/${h}.webp`} alt="" style={boxStyle(h)} /></div>
        <div className={s.body}><img className={s.piece} src={`/trunk/${o}.webp`} alt="" style={boxStyle(o)} onLoad={(e) => e.currentTarget.closest(`.${s.prop}`)?.setAttribute("data-go", "")} /></div>
      </div>
    );
  });
}

/** The girls stand in the visitor's own kind of business, then their photos land in the case, the case is packed and closed. The visitor's message sits on top. */
export function Journey({ name, field, instagram, onWorld, onPick, children }: { name: string; field: FieldKey | null; instagram: string; onWorld: (tone: "light" | "dark") => void; onPick: (field: FieldKey) => void; children: ReactNode }) {
  const { t, lang } = useLang(), { onFrame, scrollTo } = useScroll();
  const root = useRef<HTMLElement>(null), scene = useRef<Scene | null>(null), [at, setAt] = useState(0), [was, setWas] = useState(0), touched = useRef(0);
  const world = WORLDS[at], look = paint(world);

  useEffect(() => {
    const el = root.current; if (!el) return;
    const one = (n: string) => el.querySelector<HTMLElement>(`[data-part="${n}"]`)!, all = (n: string) => [...el.querySelectorAll<HTMLElement>(`[data-part="${n}"]`)];
    const sc = new Scene({ root: el, pin: one("pin"), run: one("run"), frame: one("frame"), open: one("open"), prints: one("prints"), put: all("put"), fly: all("fly"), top: one("top"), canvas: one("canvas") as HTMLCanvasElement, photos: all("photo"), mark: one("mark"), words: all("word"), set: one("set"), say: one("say"), thing: one("thing"), intro: one("intro"), list: one("list"), ready: one("ready"), shut: one("shut") as HTMLImageElement, rows: all("row") });
    scene.current = sc;
    const stop = onFrame((time) => sc.frame(time));
    return () => { stop(); sc.destroy(); scene.current = null; };
  }, [onFrame, name]);

  const next = useCallback((mine: boolean) => {
    setAt((i) => { setWas(i); return (i + 1) % WORLDS.length; });
    if (mine) { touched.current = performance.now(); play("foam2"); }
    if (!calm()) root.current?.querySelectorAll<HTMLElement>("[data-hop]").forEach((g, i) => g.animate([{ transform: "none" }, { transform: `translateY(-2.6%) rotate(${i ? 1.6 : -1.6}deg)`, offset: 0.32 }, { transform: "translateY(.5%)", offset: 0.68 }, { transform: "none" }], { duration: 520, delay: 60 + i * 70, easing: "ease-out" }));
  }, []);
  useLayoutEffect(() => { scene.current?.fit(); }, [at, lang]);
  useEffect(() => { onWorld(look.ink === LIGHT ? "dark" : "light"); }, [look.ink, onWorld]);
  // the next object is ready before it is needed
  useEffect(() => { const i = new Image(); i.src = `/things/${WORLDS[(at + 1) % WORLDS.length]}.webp`; }, [at]);
  // the worlds change by themselves until the visitor takes over or scrolls on
  useEffect(() => {
    if (calm()) return;
    const id = setInterval(() => { if (!document.hidden && scrollY < innerHeight * 0.08 && performance.now() - touched.current > 9000) next(false); }, 2900);
    return () => clearInterval(id);
  }, [next]);
  const tap = () => { const now = WORLDS[(at + 1) % WORLDS.length]; next(true); if (now !== "other") onPick(now); };
  const move = (e: PointerEvent) => { if (e.pointerType === "mouse") scene.current?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); };

  return (
    <section className={s.trip} id="top" ref={root}>
      <div className={s.pin} data-part="pin" style={{ "--ink": look.ink } as CSSProperties} onPointerMove={move}>
        <div className={s.set} data-part="set" style={{ "--was": paint(WORLDS[was]).bg } as CSSProperties} aria-hidden="true">
          <i key={at} className={at === was ? "" : s.sheet} style={{ background: look.bg }} />
          <svg className={s.sun} viewBox="0 0 200 200" style={{ color: look.sun }}><path d={SUN} fill="currentColor" /></svg>
        </div>
        <div className={s.thing} data-part="thing" aria-hidden="true">
          <img key={world} src={`/things/${world}.webp`} alt="" draggable={false} />
        </div>
        <div className={s.frame} data-part="frame" aria-hidden="true">
          <div className={s.fill} data-part="open">
            <img className={s.full} src="/trunk/s0.webp" alt="" />
            <img className={s.piece} data-part="prints" src="/trunk/p0.webp" alt="" style={{ ...boxStyle("p0"), opacity: 0 }} />
            {THINGS.map((k, i) => <img key={k} className={s.piece} data-part="put" data-src={`/trunk/p${i + 1}.webp`} alt="" style={{ ...boxStyle(`p${i + 1}`), visibility: "hidden" }} />)}
            {THINGS.map((k, i) => <img key={k} className={`${s.piece} ${s.fly}`} data-part="fly" data-src={`/trunk/i${i + 1}.webp`} alt="" style={{ ...boxStyle(`i${i + 1}`), visibility: "hidden" }} />)}
          </div>
          <canvas className={s.full} data-part="canvas" width={960} height={768} style={{ visibility: "hidden" }} />
          <div className={s.fill} data-part="top" style={{ visibility: "hidden" }}>
            <img className={s.full} data-part="shut" data-src="/trunk/shut.webp" alt="" />
<Props field={field} />
          </div>
        </div>
        <button type="button" className={s.tap} tabIndex={-1} aria-hidden="true" onClick={tap} />
        {PEOPLE.map((k, i) => (
          <div key={k} className={s.photo} data-part="photo">
            <img className={s.print} src={`/duo/${k}.webp`} alt="" loading="lazy" />
            <span data-hop><img className={s.cut} src={`/duo/${k}-cut.webp`} alt={t(k)} fetchPriority="high" style={{ left: `${CUT[i][0] * 100}%`, top: `${CUT[i][1] * 100}%`, width: `${CUT[i][2] * 100}%`, height: `${CUT[i][3] * 100}%` }} /></span>
          </div>
        ))}
        <p className={s.mark} data-part="mark" aria-hidden="true">{name.split(" ").map((w, i) => <span key={i} data-part="word"><b>{w}</b></span>)}</p>
        <div className={s.say} data-part="say">
          <p>{t("today")}</p>
          <button type="button" className={s.word} onClick={tap} aria-label={`${t("today")} ${FIELDS[world].your[lang]}. ${t("change")}`}>
            <span key={world}>{FIELDS[world].your[lang]}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 0 1 12.2-4.7M19 12a7 7 0 0 1-12.2 4.7M17.6 3.6v4h-4M6.4 20.4v-4h4" /></svg>
          </button>
          <p className={s.cue} aria-hidden="true">{t("scroll")}</p>
        </div>

        <div className={s.words} data-part="intro" inert><h1>{t("h1")}</h1><p>{t("sub")}</p><div className="acts"><DmButton href={instagram} /><button type="button" className="btn line" onClick={() => scrollTo("#work")}>{t("see")}</button></div></div>
        <div className={`${s.words} ${s.list}`} data-part="list" inert>
          <h2>{t("packing")}</h2>
          <ol>{THINGS.map((k, i) => <li key={k} data-part="row"><button type="button" onClick={() => scene.current && scrollTo(scene.current.at(FOCUS + REST + i + 0.86))}><i /><b>{t(k)}</b></button><p>{t(`${k}P`)}</p></li>)}</ol>
        </div>
        <div className={s.words} data-part="ready" inert><h2>{t("ready")}</h2><p>{t("readyP")}</p></div>
      </div>
      <div className={s.run} data-part="run" style={{ "--u": UNITS } as CSSProperties} />
      {children}
      <div className={s.hold} />
    </section>
  );
}
