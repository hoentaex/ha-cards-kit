// The effects behind a tile's content, drawn on a canvas in the tile's color: soft, slow, denser with the value.
// draw(ctx, s): s = { w, h, t (seconds), dt, rgb, f (liveliness 0-1), k (strength), dir, p (fill 0-100 or undefined),
// center (content centered, as in the normal gauge), store (kept between frames) }. Idea inspired by Breathe Cards
// (https://github.com/breathe-cards/breathe-cards); the drawings are our own.
const R = Math.random;
const TAU = Math.PI * 2;
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

/** Keeps n particles; a changed count fades in and out (p.a) instead of popping. */
const swarm = (s, n, make) => {
  const list = (s.store.p ||= []);
  while (list.length < n) list.push({ ...make(), a: s.store.seeded ? 0 : 1 });
  s.store.seeded = true;
  list.forEach((p, i) => {
    p.a = Math.max(0, Math.min(1, p.a + (i < n ? 1 : -1) * s.dt * 0.6));
  });
  while (list.length > n && list.at(-1).a <= 0) list.pop();
  return list;
};

/** Power, current, data rate: threads with light gliding along them; still at 0, reversed below 0. */
function flow(ctx, s) {
  const { w, h, t, rgb, f, k, store } = s;
  if (f <= 0) return;
  store.x = (store.x ?? 0) + s.dt * (0.05 + 0.11 * f) * s.dir;
  const n = h < 80 ? 2 : 3;
  for (let i = 0; i < n; i++) {
    const y = (x) =>
      h * (0.3 + (0.5 * i) / Math.max(1, n - 1)) + Math.sin((x / w) * 4.2 + i * 1.7 + t * 0.22) * h * 0.09;
    const path = () => {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) x ? ctx.lineTo(x, y(x)) : ctx.moveTo(x, y(x));
    };
    ctx.lineCap = "round";
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(rgb, 0.16 * k);
    path();
    ctx.stroke();
    for (let j = 0; j < 2; j++) {
      const head = ((((store.x + i * 0.37 + j * 0.5) % 1) + 1) % 1) * 1.5 - 0.25;
      const g = ctx.createLinearGradient((head - 0.2) * w, 0, (head + 0.2) * w, 0);
      g.addColorStop(0, rgba(rgb, 0));
      g.addColorStop(0.5, rgba(rgb, (0.35 + 0.3 * f) * k));
      g.addColorStop(1, rgba(rgb, 0));
      ctx.strokeStyle = g;
      ctx.lineWidth = 2;
      path();
      ctx.stroke();
    }
  }
}

/** Battery, tank: a liquid at the real fill level: a clear surface line, denser towards the bottom, a few air bubbles. */
function level(ctx, s) {
  const { w, h, t, rgb, k, p } = s;
  const y0 = h * (1 - (0.04 + (0.9 * p) / 100));
  const amp = Math.min(3.6, 1.6 + h * 0.016);
  const wave = (x, a, len, sp, ph) =>
    y0 + Math.sin((x / w) * TAU * len + t * sp + ph) * a + Math.sin((x / w) * TAU * len * 2.3 - t * sp * 0.7) * a * 0.3;
  const body = (f) => {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 4; x += 4) ctx.lineTo(x, f(x));
    ctx.lineTo(w, h);
    ctx.closePath();
  };
  // back wave, a little higher
  body((x) => wave(x, amp, 1.1, -0.42, 2) - 3);
  ctx.fillStyle = rgba(rgb, 0.14 * k);
  ctx.fill();
  // front wave: light at the surface (behind the text), denser at the bottom
  const front = (x) => wave(x, amp, 1.45, 0.55, 0);
  const g = ctx.createLinearGradient(0, y0, 0, h);
  g.addColorStop(0, rgba(rgb, 0.2 * k));
  g.addColorStop(1, rgba(rgb, 0.42 * k));
  body(front);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  for (let x = 0; x <= w + 4; x += 4) x ? ctx.lineTo(x, front(x)) : ctx.moveTo(x, front(x));
  ctx.strokeStyle = rgba(rgb, 0.9 * Math.min(1, k + 0.1));
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // air bubbles in the right half, fading at the surface
  for (const b of swarm(s, h < 80 ? 3 : 6, () => ({
    x: 0.5 + R() * 0.46,
    q: R(),
    r: 1 + R() * 1.6,
    v: 4 + R() * 4,
    ph: R() * 6,
  }))) {
    const depth = h - y0;
    if (depth < 14) continue;
    b.q += (b.v * s.dt) / depth;
    if (b.q > 1) {
      b.q = 0;
      b.x = 0.5 + R() * 0.46;
    }
    ctx.strokeStyle = rgba(rgb, 0.6 * k * b.a * Math.min(1, b.q * 6, (1 - b.q) * 6));
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(b.x * w + Math.sin(t * 0.8 + b.ph) * 1.5, h - b.q * (depth - 5), b.r, 0, TAU);
    ctx.stroke();
  }
  // lighter behind the text (left), full on the right; the stronger the setting, the more it gives way to the text
  const m = ctx.createLinearGradient(0, 0, w, 0),
    left = Math.min(1, (s.center ? 0.36 : 0.26) / k);
  m.addColorStop(0, `rgba(0,0,0,${left})`);
  m.addColorStop(0.42, `rgba(0,0,0,${left})`);
  m.addColorStop(0.7, `rgba(0,0,0,${s.center ? left : left + (1 - left) * 0.55})`);
  m.addColorStop(1, s.center ? `rgba(0,0,0,${left})` : "#000");
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = m;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
}

/** Temperature: warm air rising in slow curves. */
function warmth(ctx, s) {
  const { w, h, t, rgb, f, k } = s;
  const n = 5;
  for (let i = 0; i < n; i++) {
    const on = Math.max(0, Math.min(1, f * n - i + 0.6));
    if (!on) continue;
    const x0 = w * (0.52 + (0.42 * (((i * 2) % n) + 0.5)) / n);
    const g = ctx.createLinearGradient(0, h, 0, 0);
    const a = (i % 2 ? 0.2 : 0.42) * on * k * (0.8 + 0.2 * Math.sin(t * 0.5 + i * 2));
    g.addColorStop(0, rgba(rgb, 0));
    g.addColorStop(0.35, rgba(rgb, a));
    g.addColorStop(1, rgba(rgb, 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = i % 2 ? 5 : 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let y = h; y >= 0; y -= 4) {
      const q = (h - y) / h;
      const x = x0 + Math.sin(q * 4.6 - t * 0.55 + i * 2.1) * (2 + q * 9);
      y === h ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/** Humidity: a little mist and slowly sinking drops. */
function drops(ctx, s) {
  const { w, h, t, rgb, f, k } = s;
  for (let i = 0; i < 3; i++) {
    const x = w * (0.5 + 0.22 * i) + Math.sin(t * 0.12 + i * 2) * w * 0.08,
      r = w * 0.32;
    const g = ctx.createRadialGradient(x, h * 0.3, 0, x, h * 0.3, r);
    g.addColorStop(0, rgba(rgb, (0.04 + 0.1 * f) * k));
    g.addColorStop(1, rgba(rgb, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  for (const p of swarm(s, Math.round(((4 + 16 * f) * (w * h)) / 18000), () => ({
    x: R(),
    y: R(),
    r: 1.3 + R() * 1.5,
    v: 3 + R() * 4,
    ph: R() * 6,
  }))) {
    p.y += (p.v * s.dt) / h;
    if (p.y > 1.08) {
      p.y = -0.08;
      p.x = R();
    }
    const x = p.x * w + Math.sin(t * 0.4 + p.ph) * 2,
      y = p.y * h,
      r = p.r;
    ctx.fillStyle = rgba(rgb, 0.5 * k * p.a);
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2.3);
    ctx.quadraticCurveTo(x + r, y - r * 0.6, x + r, y);
    ctx.arc(x, y, r, 0, Math.PI);
    ctx.quadraticCurveTo(x - r, y - r * 0.6, x, y - r * 2.3);
    ctx.fill();
  }
}

/** CO₂, gas: bubbles rising slowly. */
function bubbles(ctx, s) {
  const { w, h, t, rgb, f, k } = s;
  for (const p of swarm(s, Math.round(((4 + 17 * f) * (w * h)) / 18000), () => ({
    x: R(),
    y: R(),
    r: R() < 0.35 ? 5 + R() * 4 : 1.6 + R() * 2.4,
    v: 3.5 + R() * 4,
    ph: R() * 6,
  }))) {
    p.y -= (p.v * s.dt) / h;
    if (p.y * h < -p.r - 2) {
      p.y = 1 + (p.r + 2) / h;
      p.x = R();
    }
    const x = p.x * w + Math.sin(t * 0.45 + p.ph) * 3,
      y = p.y * h;
    ctx.fillStyle = rgba(rgb, 0.1 * k * p.a);
    ctx.strokeStyle = rgba(rgb, 0.42 * k * p.a);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
}

/** Particulates: fine specks drifting. */
function dust(ctx, s) {
  const { w, h, t, rgb, f, k } = s;
  for (const p of swarm(s, Math.round(((14 + 90 * f) * (w * h)) / 18000), () => ({
    x: R(),
    y: R(),
    r: 0.6 + R() * 1.3,
    ph: R() * 6,
  }))) {
    p.x = (p.x + ((1.6 + Math.sin(t * 0.3 + p.ph) * 2.4) * s.dt) / w + 1) % 1;
    p.y = (p.y + (Math.cos(t * 0.35 + p.ph * 1.3) * 2 * s.dt) / h + 1) % 1;
    ctx.fillStyle = rgba(rgb, (0.3 + 0.2 * Math.sin(t * 0.7 + p.ph * 5)) * k * p.a);
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, p.r, 0, TAU);
    ctx.fill();
  }
}

/** Anything else: a slow, breathing glow (about 7 s per breath). */
function glow(ctx, s) {
  const { w, h, t, rgb, f, k } = s;
  const b = 0.5 + 0.5 * Math.sin((t * TAU) / 7);
  const x = w * (s.center ? 0.5 : 0.82),
    y = h * (s.center ? 0.4 : 0.35),
    r = Math.max(w, h) * (0.45 + 0.1 * b);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(rgb, (0.08 + 0.16 * f) * (0.45 + 0.55 * b) * k * 1.3));
  g.addColorStop(1, rgba(rgb, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Energy (kWh): a field of small cells, filled like the bar, with a soft shimmer; only the shimmer without a range. */
function cells(ctx, s) {
  const { w, h, t, rgb, f, k, store } = s;
  const ranged = Number.isFinite(s.p),
    size = h < 80 ? 6 : 7,
    step = size + 4,
    x0 = s.center ? 12 : w * 0.54;
  const cols = Math.max(1, Math.floor((w - 12 - x0) / step)),
    rows = Math.max(1, Math.floor((h - (h < 80 ? 14 : s.center ? 20 : 62)) / step));
  const ox = w - 12 - cols * step + 4,
    oy = h < 80 || s.center ? (h - rows * step + 4) / 2 : 42; // below the name
  const n = cols * rows,
    lit = ranged ? f * n : f > 0 ? n : 0;
  store.on ||= [];
  for (let i = 0; i < n; i++) {
    const c = Math.floor(i / rows),
      r = rows - 1 - (i % rows);
    const to = Math.max(0, Math.min(1, lit - i));
    store.on[i] = (store.on[i] ?? to) + (to - (store.on[i] ?? to)) * Math.min(1, s.dt * 3);
    const shimmer = 0.5 + 0.5 * Math.sin(t * 0.9 - c * 0.45 + r * 0.35);
    ctx.fillStyle = rgba(rgb, (0.1 + store.on[i] * ((ranged ? 0.28 : 0.04) + 0.34 * shimmer ** 3)) * k);
    ctx.beginPath();
    ctx.roundRect(ox + c * step, oy + r * step, size, size, 2);
    ctx.fill();
  }
}

/** Soft disc: bright in the middle, no hard edge. */
const disc = (ctx, rgb, x, y, r, a) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(rgb, a));
  g.addColorStop(0.82, rgba(rgb, a * 0.85));
  g.addColorStop(1, rgba(rgb, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};
const halo = (ctx, rgb, x, y, r, a) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(rgb, a));
  g.addColorStop(0.4, rgba(rgb, a * 0.4));
  g.addColorStop(1, rgba(rgb, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};

/** Solar power, brightness: a soft sun with slowly breathing halos; larger and brighter with the value, none at 0. */
function sun(ctx, s) {
  const { w, h, t, rgb, f, k } = s;
  if (f <= 0) return;
  if (s.center) {
    // Around the arc of the gauge: the icon in the middle is the sun, only its halos are drawn.
    const u = h / 120;
    const [x, y] = [w / 2, h * 0.37];
    halo(ctx, rgb, x, y, (70 + 60 * f) * u, (0.14 + 0.16 * f) * k);
    [42, 54, 68].forEach((r, i) => {
      const b = 0.5 + 0.5 * Math.sin(t * 0.7 - i * 1.1);
      ctx.fillStyle = rgba(rgb, [0.11, 0.08, 0.05][i] * (0.5 + 0.5 * f) * (0.6 + 0.4 * b) * k);
      ctx.beginPath();
      ctx.arc(x, y, (r + 3 * b) * (0.85 + 0.15 * f) * u, 0, TAU);
      ctx.fill();
    });
    return;
  }
  const low = h < 80,
    u = low ? 0.6 : 1,
    x = w - 34 * u - 4,
    y = low ? h / 2 : 36,
    r = (9 + 5 * f) * u;
  halo(ctx, rgb, x, y, (60 + 90 * f) * u, (0.2 + 0.22 * f) * k);
  [1.75, 2.7, 3.9].forEach((m, i) => {
    const b = 0.5 + 0.5 * Math.sin(t * 0.7 - i * 1.1);
    ctx.fillStyle = rgba(rgb, [0.2, 0.12, 0.07][i] * (0.55 + 0.45 * f) * (0.6 + 0.4 * b) * k);
    ctx.beginPath();
    ctx.arc(x, y, r * (m + 0.16 * b) * (0.8 + 0.2 * f), 0, TAU);
    ctx.fill();
  });
  disc(ctx, rgb, x, y, r, (0.55 + 0.3 * f) * Math.min(1.15, k));
}

/** Wind: long soft streaks, faster and more of them with the speed. */
function wind(ctx, s) {
  const { w, h, t, rgb, f, k } = s;
  if (f <= 0) return;
  for (const p of swarm(s, Math.round((4 + 12 * f) * Math.max(0.6, (w * h) / 25000)), () => ({
    x: R() * 1.4,
    y: 0.08 + R() * 0.84,
    l: 0.18 + R() * 0.25,
    v: 0.7 + R() * 0.6,
    ph: R() * 6,
  }))) {
    p.x += p.v * (0.05 + 0.3 * f) * s.dt;
    if (p.x > 1.4) {
      p.x = 0;
      p.y = 0.08 + R() * 0.84;
    }
    const x1 = p.x * w,
      x0 = x1 - p.l * w,
      y = (x) => p.y * h + Math.sin(x / 42 + p.ph + t * 0.2) * 3.5;
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, rgba(rgb, 0));
    g.addColorStop(0.75, rgba(rgb, 0.5 * k * p.a));
    g.addColorStop(1, rgba(rgb, 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 5) x === x0 ? ctx.moveTo(x, y(x)) : ctx.lineTo(x, y(x));
    ctx.stroke();
  }
}

/** Rain: fine slanted drops and small rings where they land; nothing at 0. */
function rain(ctx, s) {
  const { w, h, rgb, f, k, store } = s;
  const rings = (store.rings ||= []),
    floor = h - 7;
  for (const p of swarm(s, f <= 0 ? 0 : Math.round(((5 + 26 * f) * (w * h)) / 25000), () => ({
    x: 0.2 + R() * 0.9,
    y: R() * h,
    l: 7 + R() * 7,
    v: 55 + R() * 35,
  }))) {
    p.y += p.v * s.dt;
    const x = p.x * w - p.y * 0.16;
    if (p.y > floor) {
      if (rings.length < 14 && R() < 0.5) rings.push({ x, q: 0 });
      p.y = -p.l;
      p.x = 0.2 + R() * 0.9;
      continue;
    }
    ctx.strokeStyle = rgba(rgb, 0.5 * k * p.a);
    ctx.lineWidth = 1.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, p.y);
    ctx.lineTo(x + p.l * 0.16, p.y - p.l);
    ctx.stroke();
  }
  store.rings = rings.filter((r) => (r.q += s.dt * 0.9) < 1);
  for (const r of store.rings) {
    ctx.strokeStyle = rgba(rgb, 0.45 * k * (1 - r.q));
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(r.x, floor, 1 + r.q * 8, 0.5 + r.q * 2.2, 0, 0, TAU);
    ctx.stroke();
  }
}

/** Frost: snow drifting down, more of it the colder it is. */
function snow(ctx, s) {
  const { w, h, t, rgb, f, k } = s;
  for (const p of swarm(s, Math.round(((10 + 26 * f) * (w * h)) / 25000), () => ({
    x: R(),
    y: R(),
    r: 0.9 + R() * 1.9,
    v: 5 + R() * 6,
    ph: R() * 6,
  }))) {
    p.y += (p.v * s.dt) / h;
    if (p.y > 1.04) {
      p.y = -0.04;
      p.x = R();
    }
    ctx.fillStyle = rgba(rgb, (0.3 + 0.14 * p.r) * k * p.a);
    ctx.beginPath();
    ctx.arc(p.x * w + Math.sin(t * 0.5 + p.ph) * 5, p.y * h, p.r, 0, TAU);
    ctx.fill();
  }
}

export const EFFECTS = { flow, cells, sun, level, warmth, snow, drops, rain, wind, bubbles, dust, glow };
