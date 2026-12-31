/**
 * The closing lid is a short film of 72 pictures, one for every step of a 60 Hz screen, with the easing and the motion blur already in it.
 * The pictures are kept decoded while the case is near, so drawing one never has to wait, and let go again afterwards.
 */
export const FRAMES = 72;
export class Lid {
  private film: (ImageBitmap | undefined)[] = []; private busy = false; private alive = true; private tries = 0;
  /** A phone plays every second picture and keeps them smaller. */
  constructor(private step: number) {}
  get ready() { return this.film.filter(Boolean).length >= FRAMES / this.step; }

  async load() {
    if (this.busy || this.ready || this.tries > 2) return; this.busy = true; this.tries++;
    const want: number[] = []; for (let i = 0; i < FRAMES; i += this.step) if (!this.film[i]) want.push(i);
    const one = async (i: number) => {
      try {
        const r = await fetch(`/trunk/m${String(i).padStart(2, "0")}.webp`); if (!r.ok) return;
        const b = await createImageBitmap(await r.blob()); if (this.alive && this.busy) this.film[i] = b; else b.close();
      } catch {}
    };
    for (let i = 0; i < want.length && this.busy; i += 4) await Promise.all(want.slice(i, i + 4).map(one));
    this.busy = false;
  }
  free() { if (!this.tries) return; this.busy = false; this.tries = 0; this.film.forEach((b) => b?.close()); this.film = []; }
  destroy() { this.alive = false; this.free(); }

  /** The picture for a moment between 0 and 1, or the closest one that has arrived. */
  at(x: number) {
    const i = Math.min(FRAMES - 1, Math.max(0, Math.floor((x * FRAMES) / this.step) * this.step));
    for (let d = 0; d < 6; d++) { const b = this.film[i - d * this.step] ?? this.film[i + d * this.step]; if (b) return b; }
  }
}
