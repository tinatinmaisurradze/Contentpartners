import { clamp } from "./math";

interface Bead { x: number; y: number; px: number; py: number }
const GAP = 7, PULL = 44, CLICK = 27;

/**
 * A thin ball chain, like the one on a window blind. It hangs from the lamp, sways when something passes, and switches the light when it is pulled.
 * Pulling draws a little more chain out of the lamp; letting go lets it run back in.
 */
export class Chain {
  private beads: Bead[] = []; private len = 180; private out = 0; private speed = 0; private armed = true; private last = 0; private ax = 0; private lit = false; private ball: HTMLCanvasElement[] = [];
  private hand: { x: number; y: number } | null = null; private tugAt = -1; private W = 0; private H = 0; private dpr = 1; private still = 0;

  constructor(private canvas: HTMLCanvasElement, private grip: HTMLElement, private click: () => void) { this.ball = [this.paint("#fff3d6", "#d9a45c", "#5c3413"), this.paint("#e6effb", "#7f95b4", "#1f2537")]; this.size(); }

  size() {
    this.dpr = Math.min(3, devicePixelRatio || 1); this.W = this.canvas.clientWidth; this.H = this.canvas.clientHeight; if (!this.W) return;
    this.canvas.width = this.W * this.dpr; this.canvas.height = this.H * this.dpr; this.ax = this.W / 2; this.len = this.H - 96;
    const n = Math.round(this.len / GAP); this.beads = Array.from({ length: n + 1 }, (_, i) => ({ x: this.ax, y: i * GAP, px: this.ax, py: i * GAP })); this.still = 0;
  }
  set light(on: boolean) { this.lit = on; this.still = 0; }

  /** Pointer position inside the canvas, while the grip is held. */
  hold(x: number, y: number) { this.hand = { x, y }; this.tugAt = -1; this.still = 0; }
  drop() { this.hand = null; this.still = 0; }
  /** One pull without a hand: a tap, the keyboard, or the chain showing how it works. */
  tug() { if (this.hand || this.tugAt >= 0) return; this.tugAt = 0; this.armed = true; this.still = 0; }
  /** A small swing, as a hint. */
  nudge(v = 1) { this.still = 0; this.beads.forEach((b, i) => { b.px -= v * 0.5 * (i / this.beads.length); }); }
  /** Something moves past with the speed vx: the beads nearby are taken along. */
  brush(x: number, y: number, vx: number) {
    let hit = false; for (const b of this.beads) { const d = Math.hypot(b.x - x, b.y - y); if (d < 34) { b.px -= clamp(vx, -14, 14) * 0.16 * (1 - d / 34); hit = true; } }
    if (hit) this.still = 0; return hit;
  }

  frame(time: number) {
    const dt = clamp((time - this.last) / 1000, 0, 0.034); this.last = time; if (!this.beads.length || this.still > 1.2) return;
    const n = this.beads.length - 1, end = this.beads[n];
    // how much chain has been pulled out
    let want = 0;
    if (this.hand) want = clamp(Math.hypot(this.hand.x - this.ax, this.hand.y) - this.len, 0, PULL);
    else if (this.tugAt >= 0) { this.tugAt += dt; want = this.tugAt < 0.34 ? PULL * 0.8 * Math.sin((this.tugAt / 0.34) * (Math.PI / 2)) : 0; if (this.tugAt > 0.4) this.tugAt = -1; }
    if (this.hand || this.tugAt >= 0) { this.speed = 0; this.out += (want - this.out) * (1 - Math.exp(-dt * 26)); }
    else { this.speed += (-240 * this.out - 21 * this.speed) * dt; this.out = Math.max(-3, this.out + this.speed * dt); }
    if (this.armed && this.out > CLICK) { this.armed = false; this.click(); } else if (!this.armed && this.out < 7) this.armed = true;

    const seg = (this.len + this.out) / n, steps = 3, h = dt / steps, reach = this.len + this.out;
    for (let s = 0; s < steps; s++) {
      for (let i = 1; i <= n; i++) { const b = this.beads[i], drag = i === n ? 0.997 : 0.994, vx = (b.x - b.px) * drag, vy = (b.y - b.py) * drag; b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + 1700 * h * h; }
      if (this.hand) { const dx = this.hand.x - this.ax, dy = this.hand.y, d = Math.max(1, Math.hypot(dx, dy)), k = Math.min(1, reach / d); end.x = this.ax + dx * k; end.y = Math.max(10, dy * k); }
      for (let q = 0; q < 14; q++) {
        this.beads[0].x = this.ax; this.beads[0].y = 0;
        for (let i = 0; i < n; i++) { const a = this.beads[i], b = this.beads[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - seg) / d, wa = i ? (i + 1 === n ? (this.hand ? 1 : 0.86) : 0.5) : 0, wb = i + 1 === n ? (this.hand ? 0 : 1 - wa) : i ? 0.5 : 1; a.x += dx * f * wa; a.y += dy * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb; }
      }
    }
    const v = Math.hypot(end.x - end.px, end.y - end.py); this.still = v < 0.02 && !this.hand && this.tugAt < 0 && Math.abs(this.out) < 0.1 ? this.still + dt : 0;
    this.draw();
  }

  private draw() {
    const c = this.canvas.getContext("2d"); if (!c) return; const n = this.beads.length - 1, e = this.beads[n], p = this.beads[n - 3] ?? e, b = this.ball[this.lit ? 0 : 1];
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.W, this.H);
    c.strokeStyle = this.lit ? "rgb(176 122 62 / 0.9)" : "rgb(96 112 142 / 0.9)"; c.lineWidth = 1.1; c.beginPath(); this.beads.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke();
    for (let i = 1; i < n; i++) c.drawImage(b, this.beads[i].x - 3, this.beads[i].y - 3, 6, 6);
    // the drop at the end
    const a = Math.atan2(e.x - p.x, e.y - p.y); c.save(); c.translate(e.x, e.y); c.rotate(-a);
    const g = c.createLinearGradient(-7, 0, 7, 0); (this.lit ? ["#8a5520", "#ffe9bf", "#c98d45", "#6e3f15"] : ["#2b3348", "#dfe9f8", "#7d90ae", "#232a3c"]).forEach((x, i) => g.addColorStop([0, 0.34, 0.66, 1][i], x));
    c.fillStyle = g; c.beginPath(); c.moveTo(-1.6, -2); c.bezierCurveTo(-2, 7, -7, 10, -7, 18); c.arc(0, 18, 7, Math.PI, 0, true); c.bezierCurveTo(7, 10, 2, 7, 1.6, -2); c.closePath(); c.fill(); c.restore();
    this.grip.style.transform = `translate3d(${(e.x - this.ax).toFixed(1)}px,${(e.y - this.len).toFixed(1)}px,0)`;
  }
  private paint(hi: string, mid: string, lo: string) {
    const c = document.createElement("canvas"); c.width = c.height = 24; const x = c.getContext("2d")!, g = x.createRadialGradient(9, 8, 1, 12, 12, 11.5); g.addColorStop(0, hi); g.addColorStop(0.45, mid); g.addColorStop(1, lo); x.fillStyle = g; x.beginPath(); x.arc(12, 12, 11, 0, 7); x.fill(); return c;
  }
}
