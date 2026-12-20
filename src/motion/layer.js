// The moving parts of a tile: the canvas with the effect behind the content and the number gliding to its value.
// All tiles of the page share one loop of about 30 frames per second. It stops when no tile with an effect is on
// screen, when the page is hidden and when the device asks for reduced motion.
import { fmtNumber } from "../shared.js";
import { animationConfig, effectOf } from "./config.js";
import { EFFECTS } from "./effects.js";

const STRENGTH = { subtle: 0.75, normal: 1.15, strong: 1.7 };
const FRAME = 31;
const GLIDE = 900;
const FADE = 1000;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// ---- One loop for all layers ----
const layers = new Set();
let raf = 0;
let last = 0;
const active = () => !document.hidden && !reduced.matches && [...layers].some((l) => l.visible);
const tick = (now) => {
  raf = 0;
  if (!active()) return;
  raf = requestAnimationFrame(tick);
  if (now - last < FRAME) return;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  for (const l of layers) if (l.visible) l.draw(now / 1000, dt);
};
const kick = () => {
  if (raf || !active()) return;
  last = performance.now();
  raf = requestAnimationFrame(tick);
};
document.addEventListener("visibilitychange", kick);
reduced.addEventListener("change", kick);

/** Any CSS color as [r, g, b], read back from one painted pixel. */
const rgbCache = new Map();
let probe;
const rgbOf = (color) => {
  let c = rgbCache.get(color);
  if (!c) {
    probe ||= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
      willReadFrequently: true,
    });
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = color;
    probe.fillRect(0, 0, 1, 1);
    c = [...probe.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    rgbCache.set(color, c);
  }
  return c;
};

/** The canvas of one tile. */
class Layer {
  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.className = "fx";
    this.canvas.setAttribute("aria-hidden", "true");
    this.ctx = this.canvas.getContext("2d");
    this.phase = Math.random() * 50;
    this.store = {};
    this.visible = false;
    this.ro = new ResizeObserver(() => this.resize());
    this.io = new IntersectionObserver((entries) => {
      this.visible = entries.at(-1).isIntersecting;
      kick();
    });
  }

  observe() {
    this.ro.observe(this.canvas);
    this.io.observe(this.canvas);
  }

  resize() {
    const d = Math.min(2, devicePixelRatio || 1);
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    this.canvas.width = Math.round(this.w * d);
    this.canvas.height = Math.round(this.h * d);
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
    if (this.s && this.visible) this.draw(performance.now() / 1000, 0);
  }

  /** Shows an effect (see effectOf), or fades out with null. */
  set(s, center) {
    clearTimeout(this.gone);
    if (!s) {
      this.canvas.classList.remove("on");
      if (this.s) this.gone = setTimeout(() => this.stop(), FADE);
      return;
    }
    if (s.effect !== this.s?.effect) this.store = {};
    this.s = { ...s, center, k: STRENGTH[s.intensity] };
    this.colorAt = 0;
    this.canvas.dataset.fx = s.effect;
    this.canvas.classList.add("on");
    if (this.canvas.isConnected) layers.add(this);
    kick();
  }

  draw(t, dt) {
    if (!this.w || !this.h) return;
    // The color is the canvas's CSS color; read again now and then, so a changed theme arrives.
    if (t >= this.colorAt) {
      this.rgb = rgbOf(getComputedStyle(this.canvas).color);
      this.colorAt = t + 2;
    }
    const { s, store } = this;
    const step = Math.min(1, dt * 1.6);
    const ranged = Number.isFinite(s.p);
    store.f = (store.f ?? s.f) + (s.f - (store.f ?? s.f)) * step;
    if (ranged) store.fill = (store.fill ?? s.p) + (s.p - (store.fill ?? s.p)) * step;
    this.ctx.clearRect(0, 0, this.w, this.h);
    EFFECTS[s.effect](this.ctx, {
      ...s,
      w: this.w,
      h: this.h,
      t: t + this.phase,
      dt,
      rgb: this.rgb,
      f: s.f === 0 && store.f < 0.02 ? 0 : store.f,
      p: ranged ? store.fill : undefined,
      store,
    });
  }

  stop() {
    layers.delete(this);
    this.s = null;
    if (this.w) this.ctx.clearRect(0, 0, this.w, this.h);
  }

  disconnect() {
    clearTimeout(this.gone);
    this.ro.disconnect();
    this.io.disconnect();
    this.visible = false;
    if (!this.canvas.classList.contains("on")) this.s = null;
    layers.delete(this);
  }
}

/** Everything that moves in one tile; the card calls update() after each render. */
export class Motion {
  /** `card`: the ha-card, `value`: selector of the element whose first text node is the number. */
  constructor(card, value) {
    this.card = card;
    this.value = value;
  }

  /** `m`: the tile's model, `center`: whether the content is centered. */
  update(config, hass, m, center = false) {
    const a = animationConfig(config);
    // Values glide from the second render on: a new card shows its value at once.
    const glide = !!a?.values && this.num !== undefined;
    this.card.classList.toggle("glide", glide);
    this._number(m, glide);
    if (!a || a.effect === "none") {
      this._drop();
      return;
    }
    this.card.classList.add("motion");
    const s = effectOf(config, hass, m);
    if (!this.layer) {
      if (!s) return;
      this.layer = new Layer();
      this.card.prepend(this.layer.canvas);
      if (this.card.isConnected) this.layer.observe();
    }
    // Snow is cold, not in the warm color of a temperature; a set or a warning color stays.
    const icy = s?.effect === "snow" && !m.level && !config.color;
    this.layer.canvas.style.color = icy ? "var(--light-blue-color, #03a9f4)" : "var(--c)";
    this.layer.set(s, center);
  }

  connect() {
    if (!this.layer) return;
    this.layer.observe();
    if (this.layer.s) layers.add(this.layer);
  }

  disconnect() {
    if (this.frame) {
      // Cut off on the way: show the value itself.
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.shown = this.num;
      const node = this.card.querySelector(this.value)?.firstChild;
      if (node) node.data = this.text;
    }
    this.layer?.disconnect();
  }

  _drop() {
    this.layer?.disconnect();
    this.layer?.canvas.remove();
    this.layer = null;
  }

  /** The text is already the new value; with `glide` it runs there from the one shown before. */
  _number(m, glide) {
    const to = m.na || !Number.isFinite(m.num) ? undefined : m.num;
    const running = this.frame && to === this.num;
    const from = this.shown ?? this.num;
    if (!running || !glide) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    this.num = to;
    this.text = m.value;
    if (to === undefined || !glide || reduced.matches || from === undefined) {
      this.shown = to;
      return;
    }
    if (running || from === to) return;
    const start = performance.now();
    const step = (now) => {
      const x = Math.min(1, Math.max(0, now - start) / GLIDE);
      this.shown = from + (to - from) * (1 - (1 - x) ** 3);
      const node = this.card.querySelector(this.value)?.firstChild;
      if (node) node.data = x < 1 ? fmtNumber(this.shown, m.locale, m.digits) : m.value;
      this.frame = x < 1 ? requestAnimationFrame(step) : 0;
    };
    this.shown = from;
    this.frame = requestAnimationFrame(step);
  }
}
