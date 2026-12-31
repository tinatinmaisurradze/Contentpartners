import { clamp, ease, easeOut, mix, onto, type Point } from "./math";
import { Lid } from "./frames";
import { BOX, CUT, EDGE, LID } from "./scene-data";
import { play } from "./sound";

/**
 * The opening scene. Scrolling only says how far the story should be. The scene then plays towards that point by the clock,
 * so a rough wheel, a trackpad and a finger all give the same even movement:
 *   0 … FOCUS        the two girls leave the stage, and their photos become prints in the lid
 *   … + ITEMS        the case is packed, one thing per unit
 *   … + SHUT, END    the lid closes and the visitor's message appears next to it
 * Everything is a finished picture that only moves and fades, so the device calculates almost nothing.
 */
export const FOCUS = 1.6, REST = 0.45, ITEMS = 6, SHUT = 1.15, END = 0.3, UNITS = FOCUS + REST + ITEMS + SHUT + END;
const PACK = FOCUS + REST;
/** What the view does while each thing lands: zoom, then the point of the picture to keep in the middle. The last one belongs to the closing lid. */
const VIEW = [[1, 0.5, 0.47], [1.2, 0.48, 0.58], [1.24, 0.49, 0.59], [1.26, 0.47, 0.61], [1.28, 0.53, 0.63], [1.28, 0.53, 0.63], [1.22, 0.56, 0.61], [1.12, 0.5, 0.66]];
/** The photo behind each cutout on the stage: height, and where its middle stands. Computer: of the page height and from the centre. Phone: of the page. */
const STAND = { wide: [{ h: 0.93, x: -0.15 }, { h: 0.715, x: 0.15 }], tall: [{ h: 0.62, x: 0.31 }, { h: 0.475, x: 0.70 }] };

export interface SceneParts {
  root: HTMLElement; pin: HTMLElement; run: HTMLElement; frame: HTMLElement; open: HTMLElement; prints: HTMLElement; put: HTMLElement[]; fly: HTMLElement[]; top: HTMLElement; canvas: HTMLCanvasElement;
  photos: HTMLElement[]; mark: HTMLElement; words: HTMLElement[]; set: HTMLElement; say: HTMLElement; thing: HTMLElement; intro: HTMLElement; list: HTMLElement; ready: HTMLElement; shut: HTMLImageElement; rows: HTMLElement[];
}
interface Box { x: number; y: number; w: number; h: number }

export class Scene {
  private W = 0; private H = 0; private fw = 0; private fh = 0; private unit = 1; private phone = false;
  private u = -1; private last = 0; private shut = 0; private shown = -1; private film: Lid; private alive = true;
  private put = Array<number>(ITEMS).fill(0); private view = [1, 0.5, 0.47]; private pace = [0, 0, 0]; private down = 0; private downPace = 0;
  private point = [0, 0]; private lean = [0, 0]; private slots: Box[] = []; private photosGone = false; private markGone = false;
  private dm: HTMLElement | null = null; private wrap: HTMLElement | null = null; private brand: HTMLElement | null = null;
  private watch: ResizeObserver;

  constructor(private el: SceneParts) {
    this.dm = el.root.querySelector("#dm-card"); this.wrap = el.root.querySelector("#dm"); this.brand = document.querySelector("[data-brand]");
    this.watch = new ResizeObserver(() => this.size()); this.watch.observe(el.pin); this.watch.observe(el.mark); this.size();
    void document.fonts?.ready.then(() => { if (this.alive) this.size(); });
    this.film = new Lid(this.phone ? 2 : 1); void this.load();
  }
  destroy() { this.alive = false; this.film.destroy(); this.watch.disconnect(); if (this.brand) this.brand.style.opacity = ""; }

  /** The stage leans a little towards the pointer: -1 … 1 in both directions. */
  look(x: number, y: number) { this.point = [x, y]; }
  /** Page position of a moment in the story. */
  at(u: number) { return this.el.root.getBoundingClientRect().top + scrollY + u * this.unit; }

  private size() {
    const { pin, run, frame, mark, words } = this.el; this.W = pin.clientWidth; this.H = pin.clientHeight; this.phone = this.W < 900;
    const { W, H, phone } = this;
    this.fh = phone ? Math.min(W * 1.24, H * 0.615) : Math.min(H * 0.97, W * 0.56); this.fw = this.fh * 1.25;
    frame.style.width = `${this.fw}px`; frame.style.height = `${this.fh}px`;
    this.unit = (run.offsetHeight - H * 0.35) / UNITS;

    // the name fills the full width of the page: one line on a computer, two on a phone
    const gut = parseFloat(getComputedStyle(mark).left), wide = W - gut * 2; mark.style.fontSize = "100px";
    const full = phone ? Math.max(...words.map((w) => w.offsetWidth)) : words[words.length - 1].offsetLeft + words[words.length - 1].offsetWidth - words[0].offsetLeft;
    mark.style.fontSize = `${Math.min((100 * wide) / Math.max(1, full), phone ? H * 0.145 : 1e4).toFixed(2)}px`;

    // the girls stand on the lower edge of the page, behind their name
    this.slots = STAND[phone ? "tall" : "wide"].map((p, i) => {
      const h = phone ? Math.min(p.h * H, (p.h * W) / 0.47) : Math.min(p.h * H, W * 0.5 * (p.h / 0.93)), w = h * 0.8, mid = phone ? p.x * W : W * 0.535 + p.x * Math.min(W, H * 2.05);
      return { x: mid - w * (i ? 0.58 : 0.55), y: H + h * 0.03 - h * (CUT[i][1] + CUT[i][3]), w, h };
    });
    this.photosGone = this.markGone = false; this.fit();
  }

  /** The word of the business is as large as it can be without ever touching Ani: a long word becomes smaller, a short one keeps its full size. */
  fit() {
    const word = this.el.say.querySelector("button"), gap = this.phone ? 14 : 34; if (!word) return; word.style.fontSize = "";
    const a = this.slots[0], left = this.el.say.offsetLeft, top = this.el.say.offsetTop + word.offsetTop, low = top + word.offsetHeight + 8, y0 = a.y + CUT[0][1] * a.h, step = (CUT[0][3] * a.h) / EDGE.length;
    const free = EDGE.reduce((x, e, i) => (y0 + i * step < low && y0 + (i + 1) * step > top ? Math.min(x, a.x + e * a.w - gap) : x), this.W - left) - left;
    if (word.offsetWidth > free) word.style.fontSize = `${Math.floor((parseFloat(getComputedStyle(word).fontSize) * free * 10) / word.offsetWidth) / 10}px`;
  }

  frame(time: number) {
    const box = this.el.root.getBoundingClientRect(), dt = Math.min(0.05, Math.max(0.001, (time - this.last) / 1000)); this.last = time;
    if (box.bottom < 0) { if (this.brand && this.brand.style.opacity !== "1") this.brand.style.opacity = "1"; this.markGone = false; return; }
    const goal = clamp(-box.top / (this.unit * UNITS)) * UNITS, first = this.u < 0;
    this.u = first ? goal : Math.abs(goal - this.u) < 0.0005 ? goal : this.u + (goal - this.u) * (1 - Math.exp(-dt * 14));
    this.play(goal, dt, first); this.message(goal);
  }

  private play(goal: number, dt: number, first: boolean) {
    const { el, W, H, fw, fh, phone, u } = this, s = goal - PACK, shutting = s > ITEMS + 0.12;
    // things land one after another; if the visitor is far ahead, the packing speeds up like a time-lapse
    const want = this.put.map((_, i) => Number(s > i + 0.12)), late = want.reduce((n, x, i) => n + Math.abs(x - this.put[i]), 0), rate = (dt / 0.85) * (1 + Math.max(0, late - 1) * 1.1);
    let before = 1;
    this.put.forEach((x, i) => {
      const next = first ? want[i] : want[i] ? (before > 0.34 ? Math.min(1, x + rate) : x) : Math.max(0, x - rate * 1.3);
      if (!first && next > x && x < 0.72 && next >= 0.72) play((["foam1", "foam2", "lamp", "foam3", "foam1", "foam2"] as const)[i], [0, 0, -0.3, 0.2, 0, 0.3][i]);
      before = next; if (next === x && !first) return; this.put[i] = next; this.thing(i, next);
    });
    const count = this.put.filter((x) => x > 0.7).length, now = clamp(want.filter(Boolean).length - 1, 0, ITEMS - 1);
    el.rows.forEach((r, i) => { r.classList.toggle("in", i < count); r.classList.toggle("now", i === now); });

    // the lid closes in one breath once everything is inside
    const packed = this.put[ITEMS - 1] > 0.9, aim = Number(shutting && packed), speed = dt / 1.2; this.shut = first ? Number(shutting) : aim > this.shut ? Math.min(1, this.shut + speed) : Math.max(aim, this.shut - speed); // when it has arrived it stays: a fully closed lid must not move at all
    this.lid(first);

    // the view follows on a soft spring, so it never starts or stops with a jerk
    const hurry = late > 1.6, closing = aim === 1, key = closing ? ITEMS + 1 : s < 0 ? 0 : now + 1, v = VIEW[hurry && !closing ? 0 : key], pull = closing ? 13 : 20;
    const spring = (x: number, p: number, to: number): [number, number] => { if (first) return [to, 0]; const a = pull * (to - x) - 2 * Math.sqrt(pull) * p, q = p + a * dt; return [x + q * dt, q]; };
    v.forEach((to, i) => { [this.view[i], this.pace[i]] = spring(this.view[i], this.pace[i], to); });
    [this.down, this.downPace] = spring(this.down, this.downPace, Number(closing));
    const k = ease(clamp((u - 0.06) / (FOCUS * 0.76))), f = this.down;
    let z = phone ? 1 + (this.view[0] - 1) * 0.8 : this.view[0]; if (phone) z = mix(z, 0.78, f); z *= mix(1.16, 1, k);
    const x = W * (phone ? 0.5 : 0.665) - this.view[1] * fw * z, y = H * (phone ? mix(0.685, 0.235, f) : 0.53) - this.view[2] * fh * z + (1 - k) * H * 1.02;
    el.frame.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${z.toFixed(5)})`;
    this.portraits(k, x, y, z); this.stage(k, dt);

    this.face(el.intro, k > 0.8 && s < -REST * 0.12); this.face(el.list, s >= -REST * 0.12 && !closing && !hurry); this.face(el.ready, phone && closing && !this.near());
    if (s > 1.5 || shutting) void this.film.load(); else if (s < -REST) this.film.free();
  }

  /** One thing comes down and settles into its place. */
  private thing(i: number, x: number) {
    const q = clamp(x / 0.82), d = 1 - easeOut(q), p = clamp((x - 0.66) / 0.2), o = q <= 0 || p >= 1 ? 0 : Math.min(1, q * 6) * (p > 0.5 ? 2 - 2 * p : 1), F = this.el.fly[i].style, P = this.el.put[i].style;
    if (o > 0) { F.transform = `translate3d(${(d * (i % 2 ? 12 : -9)).toFixed(2)}%,${(-d * this.fh * 0.56).toFixed(1)}px,0) rotate(${(d * (i % 2 ? 10 : -10)).toFixed(2)}deg) scale(${(1 + d * 0.28).toFixed(4)})`; F.opacity = o.toFixed(3); F.visibility = "visible"; } else F.visibility = "hidden";
    P.opacity = Math.min(1, p * 2).toFixed(3); P.visibility = p > 0 ? "visible" : "hidden";
  }

  private lid(first: boolean) {
    const { el } = this, x = this.shut; if (x === this.shown && !first) return;
    const was = this.shown; this.shown = x;
    const c = el.canvas.getContext("2d"), img = x > 0 ? this.film.at(x) : undefined;
    if (img && c) { c.clearRect(0, 0, el.canvas.width, el.canvas.height); c.drawImage(img, 0, 0, el.canvas.width, el.canvas.height); }
    // the first and the last picture of the film melt into the still ones, so nothing jumps
    const film = clamp(x / 0.09) * (img ? 1 : 0), still = clamp((x - 0.94) / 0.06);
    el.canvas.style.opacity = film.toFixed(3); el.canvas.style.visibility = film > 0 && still < 1 ? "visible" : "hidden";
    el.open.style.visibility = film < 1 && x < 0.5 ? "visible" : "hidden"; el.top.style.opacity = (img || x < 0.5 ? still : 1).toFixed(3); el.top.style.visibility = still > 0 || (!img && x >= 0.5) ? "visible" : "hidden";
    if (!first && was >= 0) { if (was < 0.55 && x >= 0.55) play("lid"); if (x === 1) play("latch"); }
  }

  /** The visitor's message does not slide in from below: it is already in its place and simply appears. */
  private message(goal: number) {
    if (!this.dm || !this.wrap) return;
    if (this.phone) { if (this.dm.style.transform) this.dm.style.transform = ""; this.dm.classList.add("here"); this.dm.inert = false; return; }
    const top = this.wrap.getBoundingClientRect().top, on = goal > PACK + ITEMS && this.shut > 0.08;
    this.dm.style.transform = top > 0.5 ? `translate3d(0,${(-top).toFixed(2)}px,0)` : ""; this.dm.classList.toggle("here", on); if (this.dm.inert === on) this.dm.inert = !on;
  }
  private near() { return (this.wrap?.getBoundingClientRect().top ?? 1e6) < this.H * 0.62; }

  /** The set of the opening: colour, paper shape, the object, the sentence and the big name. The logo in the header takes over from the name. */
  private stage(k: number, dt: number) {
    const { el } = this, gone = k >= 0.62; if (gone && this.markGone) return; this.markGone = gone;
    const e = 1 - Math.exp(-dt * 6); this.lean[0] += (this.point[0] - this.lean[0]) * e; this.lean[1] += (this.point[1] - this.lean[1]) * e;
    if (this.brand) this.brand.style.opacity = clamp((k - 0.015) / 0.09).toFixed(3);
    const out = ease(clamp(k / 0.6)), v = gone ? "hidden" : "visible", o = clamp(1 - k * 9);
    el.mark.style.visibility = v; el.mark.style.transform = `translate3d(0,${(out * this.H * 0.5).toFixed(2)}px,0)`;
    el.set.style.visibility = v; el.set.style.opacity = clamp(1 - (k - 0.04) / 0.3).toFixed(3);
    el.thing.style.visibility = v; el.thing.style.opacity = clamp(1 - k * 3.4).toFixed(3); el.thing.style.transform = `translate3d(${(this.lean[0] * -22 + out * this.W * 0.3).toFixed(2)}px,${(this.lean[1] * -14 + out * this.H * 0.2).toFixed(2)}px,0)`;
    el.say.style.opacity = o.toFixed(3); el.say.style.visibility = o > 0 ? "visible" : "hidden"; el.say.inert = o < 0.5;
  }

  /** Each girl is a paper cutout laid exactly over the photo it was cut from. On the way to the case the photo appears around her. */
  private portraits(k: number, x: number, y: number, z: number) {
    const { el } = this, gone = k >= 1; el.prints.style.opacity = String(clamp((k - 0.985) / 0.015));
    if (gone && this.photosGone) return; this.photosGone = gone;
    const photo = clamp((k - 0.16) / 0.3), cut = 1 - clamp((k - 0.46) / 0.16);
    el.photos.forEach((p, i) => {
      p.style.visibility = gone ? "hidden" : "visible"; if (gone) return;
      const b = this.slots[i], m = 1 - k, x0 = b.x + this.lean[0] * (i ? 9 : 5) * m, y0 = b.y + Math.max(0, this.lean[1]) * 3 * m;
      const start: Point[] = [[x0, y0], [x0 + b.w, y0], [x0 + b.w, y0 + b.h], [x0, y0 + b.h]], end = LID[i].map(([px, py]): Point => [x + px * this.fw * z, y + py * this.fh * z]);
      p.style.width = `${b.w}px`; p.style.height = `${b.h}px`; p.style.transform = onto(b.w, b.h, start.map((q, j): Point => [mix(q[0], end[j][0], k), mix(q[1], end[j][1], k)]));
      p.style.setProperty("--photo", photo.toFixed(3)); p.style.setProperty("--cut", cut.toFixed(3)); p.style.setProperty("--b", `${(b.w * 0.0286).toFixed(1)}px`);
    });
  }

  private face(e: HTMLElement, on: boolean) { if (e.classList.contains("vis") === on) return; e.classList.toggle("vis", on); e.inert = !on; }

  /** Pictures arrive in the order they are needed. Nothing waits for them. */
  private async load() {
    const bring = (i: HTMLImageElement) => new Promise<void>((ok) => { i.onload = i.onerror = () => ok(); if (i.dataset.src) i.src = i.dataset.src; else ok(); });
    for (let i = 0; i < ITEMS && this.alive; i++) await Promise.all([this.el.fly[i], this.el.put[i]].map((e) => bring(e as HTMLImageElement)));
    if (this.alive) await bring(this.el.shut);
    if (this.alive) for (const n in BOX) if (/^[oh]-/.test(n)) new Image().src = `/trunk/${n}.webp`; // what can stand on the closed case
  }
}
export const boxStyle = (name: string) => { const [left, top, width, height] = BOX[name] ?? [0, 0, 0, 0]; return { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }; };
