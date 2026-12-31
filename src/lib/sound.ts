"use client";
import { useSyncExternalStore } from "react";

/** Silent until the visitor asks for sound. Files load only then. */
const NAMES = ["foam1", "foam2", "foam3", "latch", "lid", "tap", "focus", "lamp", "slide"] as const;
export type SoundName = (typeof NAMES)[number];
const KEY = "cp-sound-on", listeners = new Set<() => void>(), buffers = new Map<SoundName, AudioBuffer>();
let ctx: AudioContext | null = null, on = false, last = 0;

async function prepare() {
  ctx ??= new AudioContext();
  void ctx.resume();
  await Promise.all(NAMES.filter((n) => !buffers.has(n)).map(async (n) => {
    try { buffers.set(n, await ctx!.decodeAudioData(await (await fetch(`/sound/${n}.mp3`)).arrayBuffer())); } catch {}
  }));
}
export async function setSound(next: boolean) {
  on = next;
  try { localStorage.setItem(KEY, next ? "1" : "0"); } catch {}
  listeners.forEach((l) => l());
  if (next) { await prepare(); play("tap"); }
}
/** Tiny changes in pitch and side keep repeated sounds from feeling mechanical. */
export function play(name: SoundName, pan = 0) {
  if (!on || !ctx || document.hidden) return;
  const buffer = buffers.get(name), now = performance.now();
  if (!buffer || now - last < 45) return;
  last = now;
  const src = ctx.createBufferSource(), gain = ctx.createGain(), side = ctx.createStereoPanner();
  src.buffer = buffer; src.playbackRate.value = 0.96 + Math.random() * 0.08; gain.gain.value = 0.85; side.pan.value = pan;
  src.connect(gain).connect(side).connect(ctx.destination); src.start();
}
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
export const useSound = () => useSyncExternalStore(subscribe, () => on, () => false);
