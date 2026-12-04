// Sector hero motion: one engine that follows the approved rule sheet
// (brand/hero-motion-rules.md in the project, approved by Anastas 4 Dec 2026).
// Each industry is one small scene config in SCENES. Values are Anastas's tuned settings of 4 Dec 2026,
// from the hero motion playground. Change a scene in the playground first, then copy the values here.
// Mouse effect: desktop mouse only. Reduced motion: one still frame.
(() => {
/* ===== 1. RULES (from hero-motion-rules.md). The engine reads only these. ===== */
const RULES = {
  cols: 8, rows: 9,                                  // 1.1 grid: 8 columns (x) and 9 rows (y)
  camera: { sx: [1, -1], sy: [0.5, 0.5], sz: 0.8 },  // 1.2 local councils camera, all scenes
  cube: { inset: 0.07, seam: 0.035 },                // 1.1 uniform 1x1x1 cubes, stacks only
  fit: { w: 0.92, h: 0.88 },                         // 1.9 full grid and motion inside the canvas
  eps: 0.02,                                         // 1.4 touch is allowed, overlap is not
  navy: { top: '#1f3447', left: '#0b1520', right: '#142536' },
  amber: { top: '#f2b544', left: '#c98d1e', right: '#e3a636' },
  glow: '#ffe2a3',
  mouse: { lift: 0.9, reach: 2.4, tint: 0.6, ease: 0.1, margin: 1.2 }, // 1.8 local councils mouse
  loop: 5                                            // 1.7 about 5 s, zero bounce
};

/* ===== 2. SCENES. Each is only cells, amber path and timing. ===== */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (s) => { s = clamp(s, 0, 1); return s * s * (3 - 2 * s); };
const col = (n, skip = -1) => Array.from({ length: n }, (_, i) => i).filter((i) => i !== skip);
const along = (pts, f) => {
  const seg = pts.slice(1).map((b, i) => Math.abs(b[0] - pts[i][0]) + Math.abs(b[1] - pts[i][1]));
  let d = f * seg.reduce((s, v) => s + v, 0);
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, d / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } d -= seg[i]; }
};
const forGrid = (fn) => { const out = []; for (let x = 0; x < RULES.cols; x++) for (let y = 0; y < RULES.rows; y++) { const l = fn(x, y); if (l && l.length) out.push({ x, y, levels: l }); } return out; };
const P = (k, label, min, max, step, v, unit = '') => ({ k, label, min, max, step, v, unit });

const SCENES = [
  { id: 'local-government', name: 'Local councils', headline: 'Software for local government', still: 0.3,
    brief: '3 Dec version: town streets. The amber block is a service vehicle that drives a route. Streets are open lanes (no floor, rule 1.1).',
    params: [P('loop', 'Loop length', 3, 16, 0.5, 6, 's'), P('tallest', 'Tallest building', 1, 4, 1, 2, 'cubes'), P('ride', 'Amber ride height', 0, 3, 0.1, 0, 'cubes'), P('wave', 'Slow wave (3 Dec)', 0, 0.5, 0.01, 0.18, 'cubes'),
      { k: 'path', label: 'Amber route', type: 'select', v: 'route', options: [['route', '3 Dec route, then restart'], ['loop', 'Round the block, no restart']] }],
    cells: (p) => forGrid((x, y) => (x % 3 === 2 || y % 3 === 2) ? null : col(1 + Math.round(((x * 7 + y * 13) % 5) / 4 * (p.tallest - 1)))),
    amber: (u, p) => { const [x, y] = p.path === 'loop' ? along([[2, 2], [5, 2], [5, 5], [2, 5], [2, 2]], u) : along([[0, 2], [5, 2], [5, 5], [7, 5]], smooth(u / 0.87)); return { x, y, z: p.ride }; } },

  { id: 'financial-services', name: 'Financial services', headline: 'Software for financial services and fintech', still: 0,
    brief: 'Grid of columns with one amber column. Concept kept, clipping fixed.',
    params: [P('loop', 'Loop length', 3, 16, 0.5, 5, 's'), P('height', 'Column height', 1, 3, 1, 1, 'cubes'), P('amberH', 'Amber column height', 2, 6, 1, 3, 'cubes'), P('wave', 'Slow wave (3 Dec)', 0, 0.5, 0.01, 0.37, 'cubes')],
    cells: (p) => forGrid((x, y) => (x === 5 && y === 3) ? null : col(p.height)),
    amber: (u, p) => ({ x: 5, y: 3, z: 0, n: p.amberH, mouse: true }) },

  { id: 'insurance', name: 'Insurance', headline: 'Software and data for insurance brokers', still: 0.25,
    brief: 'The Active Buffer. Homes along the back edge behind a solid navy seawall. Uneven waves rise and fall in front. The amber signal patrols the open channel and stops each surge.',
    params: [P('loop', 'Loop length', 3, 16, 0.5, 5, 's'), P('homes', 'Home height', 1, 2, 1, 1, 'cubes'), P('wall', 'Seawall height', 1, 4, 1, 3, 'cubes'), P('tallest', 'Tallest wave stack', 1, 3, 1, 2, 'cubes'),
      P('surge', 'Surge height', 0, 2, 0.05, 1.15, 'cubes'), P('stop', 'Surge stop at amber', 0, 1, 0.05, 0.75), P('ride', 'Amber ride height', 0, 3, 0.1, 1, 'cubes')],
    cells: (p) => forGrid((x, y) => y === 0 ? col(p.homes) : y === 1 ? col(p.wall) : y >= 4 ? col(1 + (x * 5 + y * 3) % p.tallest) : null),
    lift: (s, u, p, a) => { if (s.y < 4) return 0; const w = 0.5 + 0.5 * Math.sin(TAU * 2 * u - s.x * 0.9 + s.y * 0.7 + (s.x * s.y) % 3); return p.surge * w * (1 - p.stop * Math.exp(-((s.x - a.x) ** 2) / 2)); },
    amber: (u, p) => ({ x: 3.5 - 3.5 * Math.cos(TAU * u), y: 2.5, z: p.ride }) },

  { id: 'government', name: 'Government', headline: 'Software for government agencies', still: 0.27,
    brief: 'The Inter-Agency Connector. Four tall pillars stand apart, each with an open middle slot that faces the corridor. The amber block slides horizontally into each slot, one by one.',
    params: [P('loop', 'Loop length (6 slot visits)', 4, 20, 0.5, 14.5, 's'), P('height', 'Pillar height', 3, 8, 1, 7, 'cubes'), P('slot', 'Slot level', 1, 6, 1, 4, 'cubes up'), P('hold', 'Time locked in slot', 0, 0.6, 0.05, 0.3)],
    cells: (p) => { const slot = Math.min(p.slot, p.height - 2); return [1, 3, 5, 7].map((y) => ({ x: 3, y, levels: col(p.height, slot) })); },
    amber: (u, p) => {
      const ys = [1, 3, 5, 7], seq = [0, 1, 2, 3, 2, 1], N = seq.length, k = Math.floor(u * N) % N, f = u * N - Math.floor(u * N);
      const from = ys[seq[(k + N - 1) % N]], to = ys[seq[k]], tr = (1 - p.hold) * 0.5, io = (1 - p.hold) * 0.25;
      let x = 4, y = to;
      if (f < tr) y = from + (to - from) * smooth(f / tr);
      else if (f < tr + io) x = 4 - smooth((f - tr) / io);
      else if (f < tr + io + p.hold) x = 3;
      else x = 3 + smooth((f - tr - io - p.hold) / io);
      return { x, y, z: Math.min(p.slot, p.height - 2) };
    } },

  { id: 'freight-and-logistics', name: 'Freight and logistics', headline: 'Software for freight and logistics', still: 0.45,
    brief: 'The Unobstructed Corridor. Dense stacks of containers in tight rows, one clean central lane. The amber shipment moves straight down the lane from back to front.',
    params: [P('loop', 'Loop length', 3, 16, 0.5, 5, 's'), P('tallest', 'Tallest stack', 1, 4, 1, 3, 'cubes'), P('ride', 'Amber ride height', 0, 4, 0.1, 3, 'cubes'), P('drive', 'Share of loop moving', 0.5, 1, 0.05, 0.95)], mouse: { mouseLift: 1.15, mouseReach: 1.9 },
    cells: (p) => forGrid((x, y) => y === 4 ? null : col(1 + (x * 3 + y * 5 + (y > 4 ? 2 : 0)) % p.tallest)),
    amber: (u, p) => ({ x: 7 * smooth(u / p.drive), y: 4, z: p.ride }) },

  { id: 'health', name: 'Health', headline: 'Healthcare software development', still: 0.4,
    brief: 'Lub-dub heartbeat. A full 8x9 field of cubes. A 3D ECG wave crosses the grid left to right and lifts the cubes. One amber cube rides the central row on the peak of the spike.',
    params: [P('loop', 'Loop length', 3, 16, 0.5, 5, 's'), P('lub', 'Lub height', 0.5, 4, 0.1, 2.6, 'cubes'), P('dub', 'Dub height', 0, 3, 0.1, 1.3, 'cubes'), P('width', 'Pulse width', 0.3, 1.5, 0.05, 0.6), P('gap', 'Lub to dub gap', 1, 3, 0.1, 1.8, 'cells')],
    cells: () => forGrid(() => [0]),
    lift: (s, u, p) => { const d = s.x + 0.5 - (-2 + u * (12 + p.gap)); return p.lub * Math.exp(-d * d / p.width) + p.dub * Math.exp(-((d + p.gap) ** 2) / p.width); },
    amber: (u, p) => ({ x: clamp(-2 + u * (12 + p.gap) - 0.5, 0, 7), y: 4, z: 0, ride: true }) },
];
const COMMON = [P('mouseLift', 'Mouse lift', 0, 2, 0.05, RULES.mouse.lift, 'cubes'), P('mouseReach', 'Mouse reach', 1, 4, 0.1, RULES.mouse.reach, 'cells')];

/* ===== 3. ENGINE ===== */
const E = RULES.eps;
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const mix = (a, b, f) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(',')})`; };
const proj = (v, x, y, z) => ({ x: v.ox + (x * RULES.camera.sx[0] + y * RULES.camera.sx[1]) * v.unit, y: v.oy + (x * RULES.camera.sy[0] + y * RULES.camera.sy[1] - z * RULES.camera.sz) * v.unit });

function build(sc, p) { const s = sc.cells(p); s.sort((a, b) => (a.x + a.y) - (b.x + b.y)); s.forEach((c) => { c.top = Math.max(...c.levels) + 1; }); return s; }

// Highest lift a stack may take so no cube of it reaches the amber block (rule 1.8).
function cap(s, base, a, mg) {
  if (!(s.x < a.x + 1 + mg - E && a.x - mg < s.x + 1 - E && s.y < a.y + 1 + mg - E && a.y - mg < s.y + 1 - E)) return Infinity;
  let c = Infinity;
  for (const l of s.levels) { const b = base + l; if (b >= a.z + a.n - E) continue; if (b + 1 <= a.z + E) c = Math.min(c, a.z - b - 1); else return 0; }
  return Math.max(0, c);
}

function frame(sc, p, stacks, mem, t, view, ptr, instant) {
  const u = (((t / p.loop) % 1) + 1) % 1;
  const a = Object.assign({ n: 1, z: 0 }, sc.amber(u, p));
  const reach = p.mouseReach * (view ? view.unit : 1), out = [];
  const ease = (o, v, k) => instant ? v : o + (v - o) * k;
  stacks.forEach((s, i) => {
    const base = (sc.lift ? sc.lift(s, u, p, a) : 0) + (p.wave ? p.wave * Math.sin(TAU * u - s.x * 0.45 - s.y * 0.3) : 0);
    let near = 0;
    if (ptr) { const q = proj(view, s.x + 0.5, s.y + 0.5, base + (mem.m[i] || 0) + s.top); near = Math.exp(-((q.x - ptr.x) ** 2 + (q.y - ptr.y) ** 2) / (2 * reach * reach)); }
    let target = near * p.mouseLift;
    if (!a.ride) target = Math.min(target, cap(s, base, a, RULES.mouse.margin));
    let m = ease(mem.m[i] || 0, target, RULES.mouse.ease);
    if (!a.ride) m = Math.min(m, cap(s, base, a, 0));
    mem.m[i] = m; mem.n[i] = ease(mem.n[i] || 0, near, 0.15);
    out.push({ s, z: base + m, near: mem.n[i] });
  });
  if (a.ride) out.forEach((o) => { if (o.s.x < a.x + 1 - E && a.x < o.s.x + 1 - E && o.s.y < a.y + 1 - E && a.y < o.s.y + 1 - E) a.z = Math.max(a.z, o.z + o.s.top); });
  let an = 0;
  if (ptr) { const q = proj(view, a.x + 0.5, a.y + 0.5, a.z + a.n); an = Math.exp(-((q.x - ptr.x) ** 2 + (q.y - ptr.y) ** 2) / (2 * reach * reach)); }
  mem.an = ease(mem.an || 0, an, 0.12);
  if (a.mouse) { mem.am = ease(mem.am || 0, an * p.mouseLift * 0.5, RULES.mouse.ease); a.z += mem.am; }
  a.glow = mem.an;
  return { u, a, out };
}

// Depth order (rule 1.3): cubes in grid order, amber placed after every cube behind it and before every cube in front.
function order(st) {
  const list = [];
  st.out.forEach((o) => o.s.levels.forEach((l) => list.push({ x: o.s.x, y: o.s.y, z: o.z + l, near: o.near })));
  const a = st.a, asx = a.x - a.y, at = 0.5 * (a.x + a.y) - 0.8 * (a.z + a.n), ab = 0.5 * (a.x + a.y + 2) - 0.8 * a.z;
  let pos = 0, firstFront = Infinity, clip = 0;
  list.forEach((c, i) => {
    const front = c.x >= a.x + 1 - E || c.y >= a.y + 1 - E || c.z >= a.z + a.n - E;
    const behind = c.x + 1 <= a.x + E || c.y + 1 <= a.y + E || c.z + 1 <= a.z + E;
    if (!front && !behind) { clip++; return; }
    if (Math.abs((c.x - c.y) - asx) >= 2 - E) return;
    const ct = 0.5 * (c.x + c.y) - 0.8 * (c.z + 1), cb = 0.5 * (c.x + c.y + 2) - 0.8 * c.z;
    if (cb <= at + E || ct >= ab - E) return;
    if (behind && !front) pos = i + 1; else if (front && !behind) firstFront = Math.min(firstFront, i);
  });
  return { list, pos, clip, conflict: firstFront < pos };
}

function cube(ctx, v, x, y, z, h, T, tint, glow) {
  const g = RULES.cube.inset, s = RULES.cube.seam, x0 = x + g, X = x + 1 - g, y0 = y + g, Y = y + 1 - g, zb = z + s, zt = z + h - s;
  const q = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((p, i) => { const r = proj(v, ...p); i ? ctx.lineTo(r.x, r.y) : ctx.moveTo(r.x, r.y); }); ctx.closePath(); ctx.fill(); };
  const k = tint * RULES.mouse.tint;
  q([[x0, Y, zb], [X, Y, zb], [X, Y, zt], [x0, Y, zt]], k > 0.01 ? mix(T.left, RULES.amber.left, k * 0.5) : T.left);
  q([[X, y0, zb], [X, Y, zb], [X, Y, zt], [X, y0, zt]], k > 0.01 ? mix(T.right, RULES.amber.right, k * 0.5) : T.right);
  q([[x0, y0, zt], [X, y0, zt], [X, Y, zt], [x0, Y, zt]], glow > 0.02 ? mix(T.top, RULES.glow, glow) : k > 0.01 ? mix(T.top, RULES.amber.top, k) : T.top);
}

function render(ctx, v, st, pal, only) {
  ctx.clearRect(0, 0, v.W, v.H);
  const o = order(st), a = st.a, navy = pal ? pal.navy : RULES.navy, amb = pal ? pal.amber : RULES.amber;
  const drawA = () => { for (let k = 0; k < a.n; k++) cube(ctx, v, a.x, a.y, a.z + k, 1, amb, 0, k === a.n - 1 ? a.glow : 0); };
  if (only) { drawA(); return o; }
  o.list.forEach((c, i) => { if (i === o.pos) drawA(); cube(ctx, v, c.x, c.y, c.z, 1, navy, c.near, 0); });
  if (o.pos >= o.list.length) drawA();
  return o;
}

// Fit every place a cube can reach over the loop, with full mouse lift (rule 1.9).
function fit(sc, p, stacks, W, H) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const add = (x, y, z) => { const sx = x - y, sy = 0.5 * (x + y) - 0.8 * z; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); };
  const box = (x, y, zb, zt) => [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]].forEach(([px, py]) => { add(px, py, zb); add(px, py, zt); });
  for (let k = 0; k < 72; k++) {
    const st = frame(sc, p, stacks, { m: [], n: [] }, (k / 72) * p.loop, null, null, true);
    st.out.forEach((o) => box(o.s.x, o.s.y, o.z + Math.min(...o.s.levels), o.z + o.s.top + p.mouseLift));
    box(st.a.x, st.a.y, st.a.z, st.a.z + st.a.n + (st.a.ride || st.a.mouse ? p.mouseLift : 0));
  }
  const unit = Math.min((W * RULES.fit.w) / (x1 - x0), (H * RULES.fit.h) / (y1 - y0));
  return { W, H, unit, ox: (W - (x1 - x0) * unit) / 2 - x0 * unit, oy: (H - (y1 - y0) * unit) / 2 - y0 * unit };
}

/* ===== 4. PAGE RUNNER ===== */
const canvas = document.querySelector('canvas[data-art]');
if (!canvas) return;
const id = canvas.dataset.art === 'freight' ? 'freight-and-logistics' : canvas.dataset.art;
const sc = SCENES.find((s) => s.id === id);
if (!sc) return;
const p = Object.assign(Object.fromEntries([...sc.params, ...COMMON].map((q) => [q.k, q.v])), sc.mouse || {});
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce;
const ctx = canvas.getContext('2d');
let view = null, stacks = null, mem = { m: [], n: [] }, ptr = null;
if (fine) {
  const zone = canvas.closest('.s-head') || canvas;
  zone.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const b = canvas.getBoundingClientRect(); ptr = { x: e.clientX - b.left, y: e.clientY - b.top }; });
  zone.addEventListener('pointerleave', () => { ptr = null; });
}
const draw = (t) => { if (!view) return; render(ctx, view, frame(sc, p, stacks, mem, reduce ? sc.still * p.loop : t, view, reduce ? null : ptr, reduce)); };
const resize = () => {
  const b = canvas.getBoundingClientRect(); if (!b.width || !b.height) return;
  const d = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(b.width * d); canvas.height = Math.round(b.height * d);
  ctx.setTransform(d, 0, 0, d, 0, 0);
  stacks = build(sc, p); view = fit(sc, p, stacks, b.width, b.height); mem = { m: [], n: [] };
  draw(last);
};
let start = 0, last = 0, raf = 0, visible = true;
const tick = (now) => { raf = 0; if (!start) start = now; last = (now - start) / 1000; draw(last); if (visible) raf = requestAnimationFrame(tick); };
resize();
new ResizeObserver(resize).observe(canvas);
if (reduce) return;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); }).observe(canvas);
})();
