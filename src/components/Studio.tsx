"use client";
import { useEffect, useRef } from "react";
import "@/studio/studio.css";

/** The private planner. It draws its own screens, so React only gives it a place on the page. */
export function Studio() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current; if (!el) return;
    document.body.classList.add("st");
    void import("@/studio/studio").then((m) => m.mount(el));
    return () => { document.body.classList.remove("st"); el.replaceChildren(); };
  }, []);
  return <div ref={host} />;
}
