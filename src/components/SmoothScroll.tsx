"use client";
import Lenis from "lenis";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";

type Frame = (time: number) => void;
interface ScrollValue {
  /** Runs on every animation frame, after the scroll position is final. */
  onFrame: (fn: Frame) => () => void;
  scrollTo: (target: string | number, instant?: boolean) => void;
}
const ScrollContext = createContext<ScrollValue | null>(null);
export const calm = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenis = useRef<Lenis | null>(null), frames = useRef(new Set<Frame>());

  useEffect(() => {
    const quiet = calm(), l = quiet ? null : new Lenis({ lerp: 0.095, wheelMultiplier: 0.9, anchors: false });
    lenis.current = l;
    let raf = 0;
    const loop = (time: number) => {
      l?.raf(time);
      frames.current.forEach((f) => f(time));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); l?.destroy(); };
  }, []);

  const onFrame = useCallback((fn: Frame) => { frames.current.add(fn); return () => { frames.current.delete(fn); }; }, []);
  const scrollTo = useCallback((target: string | number, instant = false) => {
    const y = typeof target === "number" ? target : (() => { const el = document.querySelector(target); return el ? el.getBoundingClientRect().top + scrollY : 0; })();
    if (!lenis.current) { window.scrollTo(0, y); return; }
    const far = Math.abs(y - scrollY) / innerHeight;
    lenis.current.scrollTo(y, { immediate: instant, duration: Math.min(2.6, 0.9 + far * 0.16), easing: (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2), lock: true });
  }, []);
  const value = useMemo(() => ({ onFrame, scrollTo }), [onFrame, scrollTo]);
  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}
export function useScroll() {
  const v = useContext(ScrollContext);
  if (!v) throw new Error("useScroll needs SmoothScroll");
  return v;
}
