import { clamp } from "./math";

export type Side = 0 | 1;
interface Spot { x: number; y: number }
interface Hooks { land: (to: Side) => void; pass: (count: number, x: number, y: number) => void; /** the girl who can be tapped right now */ ready: (side: Side | -1) => void; drop: (count: number) => void }

/**
 * A film frame flies between the two girls. In the story it always arrives.
 * In the game it has to be tapped onwards in time, and every pass is a little faster than the one before.
 */
export class Rally {
  private spots: [Spot, Spot] = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; private high = 120; private floor = 0;
  private t = 1; private time = 1.35; private to: Side = 0; private last = 0; private state: "rest" | "fly" | "game" | "fall" = "rest"; private count = 0; private early = 0; private hot: Side | -1 = -1;
  private fall = { x: 0, y: 0, vx: 0, vy: 0, r: 0 };

  constructor(private stage: HTMLElement, private clip: HTMLElement, private girls: HTMLElement[], private hooks: Hooks) { this.size(); }

  size() {
    const b = this.stage.getBoundingClientRect(), at = (i: number, x: number, y: number) => { const g = this.girls[i]; return { x: g.offsetLeft + g.offsetWidth * x, y: g.offsetTop + g.offsetHeight * y }; };
    this.spots = b.width < 900 ? [at(0, 0.3, 0.2), at(1, 0.85, 0.14)] : [at(0, 0.83, 0.3), at(1, 0.06, 0.34)]; this.floor = b.height + 80;
    this.high = Math.min(this.spots[0].y, this.spots[1].y) - (b.width < 900 ? 128 : 150);
    if (this.state === "rest") this.put(this.to, 0);
  }
  /** One calm throw, used while they tell the story. */
  toss(to: Side) { this.state = "fly"; this.to = to; this.t = 0; this.time = 1.15; }
  rest(at: Side) { this.heat(-1); this.state = "rest"; this.to = at; this.t = 1; this.put(at, 0); }
  start() { this.count = 0; this.state = "game"; this.to = this.to ? 0 : 1; this.t = 0; this.time = 1.75; this.early = 0; }
  get side() { return this.to; }
  get playing() { return this.state === "game"; }

  /** The visitor taps a girl. A tap counts from shortly before the frame arrives until just after it has passed her. */
  tap(side: Side) {
    if (this.state !== "game" || side !== this.to || this.early > 0) return false;
    const p = this.arc(this.t); if (this.t < 0.6) { this.early = 0.16; return false; }
    this.count++; this.to = side ? 0 : 1; this.t = 0; this.time = Math.max(0.78, 1.55 * 0.955 ** this.count); this.heat(-1); this.hooks.pass(this.count, p.x, p.y);
    return true;
  }

  private heat(side: Side | -1) { if (side !== this.hot) { this.hot = side; this.hooks.ready(side); } }
  private put(side: Side, tilt: number) { const s = this.spots[side]; this.draw(s.x, s.y, (side ? 7 : -7) + tilt); }
  private draw(x: number, y: number, r: number) { this.clip.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) rotate(${r.toFixed(1)}deg)`; }
  /** Position on the arc. After 1 it keeps falling along the same line. */
  private arc(t: number) {
    const a = this.spots[this.to ? 0 : 1], b = this.spots[this.to], top = this.high, h = Math.max(1, (a.y + b.y) / 2 - top) * 4;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - h * t * (1 - t) };
  }

  frame(time: number) {
    const dt = clamp((time - this.last) / 1000, 0, 0.05); this.last = time; if (this.state === "rest") return;
    this.early = Math.max(0, this.early - dt);
    if (this.state === "fall") {
      const f = this.fall; f.vy += 1900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += 260 * dt; this.draw(f.x, f.y, f.r);
      if (f.y > this.floor) { this.state = "rest"; this.hooks.drop(this.count); }
      return;
    }
    this.t += dt / this.time; const dir = this.to ? 1 : -1;
    if (this.state === "fly" && this.t >= 1) { this.state = "rest"; this.put(this.to, 0); this.hooks.land(this.to); return; }
    const p = this.arc(this.t);
    if (this.state === "game" && this.t > 0.6) this.heat(this.to);
    if (this.t > 1.24) { this.heat(-1); const q = this.arc(this.t - 0.02), v = 0.02 * this.time; this.state = "fall"; this.fall = { ...p, vx: ((p.x - q.x) / v) * 0.5, vy: (p.y - q.y) / v, r: dir * (-7 + 374 * this.t) }; }
    this.draw(p.x, p.y, dir * (-7 + 374 * Math.min(this.t, 1.3)));
  }
}
