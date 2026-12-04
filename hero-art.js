// Sector hero art: simple navy blocks on a light ground, with one amber block.
// Each sector builds a shape that fits its industry (see SCENES). Drawn on a canvas.
// The blocks rise into place once, then move with a slow wave.
// On a device with a mouse the pointer has an effect that fits the sector; phones and reduced motion: none.
// Reduced motion: the settled picture only.
(() => {
  const canvas = document.querySelector('canvas[data-art]');
  if (!canvas) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // One standard for every sector: a 9 x 8 floor grid (x 0..9, y 0..8). Blocks never leave it.
  // A cell is one block: x, y (floor position), w, d (floor size), h (height), z0 (height of its base).
  const C = (x, y, w, d, h, o = {}) => ({ x, y, w, d, h, z0: 0, ...o });
  const tiles = (tone) => { const out = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) out.push(tone === 'sheet' ? C(i, j, 1, 1, 0.05, { tone, fixed: true }) : C(i, j, 1, 1, 0.06, { tone, glow: 0 })); return out; };
  const smooth = (s) => s * s * (3 - 2 * s);
  const SCENES = {
    // Freight: dense stacks of containers in rows, one clean lane down the middle.
    // The amber container rides above the stacks and drives straight down the lane, back to front.
    freight: {
      build() {
        const out = [];
        [0, 2, 5, 7].forEach((x) => { for (let y = 0; y < 8; y++) { const n = ((x * 3 + y * 5 + (x > 4 ? 2 : 0)) % 3) + 1; for (let k = 0; k < n; k++) out.push(C(x, y, 2, 1, 0.74, { z0: k * 0.8, liftScale: 0.5 })); } });
        out.push(C(4, 2.5, 1, 2, 0.74, { z0: 3.1, star: true, liftScale: 0, move: (t) => { const u = t % 7; return { y: 6 * smooth(Math.max(0, Math.min(1, (u - 0.5) / 5.5))), k: Math.min(1, u / 0.6, (7 - u) / 0.6) }; } }));
        return out;
      },
    },
    // Insurance: homes along the back edge, a solid seawall, uneven waves in front.
    // The amber block patrols the open channel between the wall and the waves, above the wave tops.
    insurance: {
      build() {
        const out = [];
        for (let i = 0; i < 9; i++) {
          out.push(C(i + 0.15, 0.15, 0.7, 0.7, 0.55 + (i % 3 === 1 ? 0.25 : 0), { fixedLift: true }));
          out.push(C(i, 1, 1, 1, 1.4, { fixedLift: true }));
          for (let j = 4; j < 8; j++) out.push(C(i, j, 1, 1, 0.5 + 0.4 * (((i * 5 + j * 3) % 4) / 3), { amp: 0.45, liftScale: 0.5 }));
        }
        out.push(C(0, 2.4, 1, 1, 1, { z0: 1.5, star: true, liftScale: 0, move: (t) => ({ x: 4 + 4 * Math.sin(t * 0.45) }) }));
        return out;
      },
    },
    // Financial services: an exact grid of equal columns, one taller.
    'financial-services': {
      build() {
        const out = [];
        for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) out.push(i === 5 && j === 3 ? C(i, j, 1, 1, 3.2, { star: true }) : C(i, j, 1, 1, 1.1));
        return out;
      },
    },
    // Health: a full field of low navy cubes seen from the side. A heartbeat (lub-dub) sweeps left to right
    // and lifts the cubes; the amber cube rides on top of the central row, on the peak of the beat.
    health: {
      view: 'side',
      build() {
        const peak = (t) => -3 + 2.6 * (t % 6);
        const lift = (col, t) => { const d = col + 0.5 - peak(t); return 3 * Math.exp(-d * d / 0.5) + 1.5 * Math.exp(-Math.pow(d + 2.6, 2) / 0.6); };
        const out = [];
        for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) out.push(C(i, j, 1, 1, 0.35, { amp: 0.03, liftScale: 0, head: 3.2, ex: (t) => lift(i, t) }));
        out.push(C(0, 3, 1, 1, 1, { z0: 0.35, star: true, liftScale: 0, move: (t) => {
          const q = peak(t) - 0.5, f = Math.floor(q), x = Math.max(0, Math.min(8, f + smooth(q - f)));
          const i1 = Math.floor(x), i2 = Math.min(8, Math.ceil(x - 0.001));
          return { x, z0: 0.35 + Math.max(lift(i1, t), lift(i2, t)), k: Math.max(0, Math.min(1, peak(t) - 0.2, 8.3 - peak(t))) };
        } }));
        return out;
      },
    },
    // Government: four tall pillars on the grid, each with a gap in its middle.
    // The amber block slides through the gap level and stops in each gap in turn.
    government: {
      build() {
        const out = tiles('street');
        [1, 3, 5, 7].forEach((x) => out.push(C(x, 3, 1, 2, 2.6, { fixedLift: true }), C(x, 3, 1, 2, 2.6, { z0: 3.6, fixedLift: true })));
        const seq = [0, 1, 2, 3, 2, 1];
        out.push(C(1, 3, 1, 2, 1, { z0: 2.6, star: true, delay: 1.2, liftScale: 0, move: (t) => {
          const u = t / 3.4, n = Math.floor(u), f = u - n, a = seq[n % 6], b = seq[(n + 1) % 6];
          return { x: 1 + 2 * (f < 0.4 ? a : a + (b - a) * smooth((f - 0.4) / 0.6)) };
        } }));
        return out;
      },
    },
    // Local councils: a town of streets. The amber block is a service on its route. The pointer lights the streets.
    'local-government': {
      build() {
        const out = [];
        for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) {
          const street = i % 3 === 2 || j % 3 === 2;
          out.push(street ? C(i, j, 1, 1, 0.06, { tone: 'street', glow: 0 }) : C(i, j, 1, 1, 0.7 + 1.1 * (((i * 7 + j * 13) % 5) / 4), { liftScale: 0.6 }));
        }
        const route = [[0.5, 2.5], [5.5, 2.5], [5.5, 5.5], [8.5, 5.5]], len = 11;
        const at = (u) => { let d = u * len; for (let k = 0; k < 3; k++) { const a = route[k], b = route[k + 1], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return route[3]; };
        out.push(C(0, 2, 0.8, 0.8, 1.1, { star: true, move: (t) => { const p = at(Math.min(1, ((t * 0.07) % 1.15))); return { x: p[0] - 0.4, y: p[1] - 0.4 }; } }));
        return out;
      },
    },
  };

  const scene = SCENES[canvas.dataset.art] || SCENES.freight;
  // Projection: screen position of a floor point (x, y) and height z.
  const side = scene.view === 'side';
  const PR = side ? { sx: [1, -0.22], sy: [0, 0.14], sz: 1 } : { sx: [1, -1], sy: [0.5, 0.5], sz: 0.8 };
  const TONES = {
    navy: { top: '#1f3447', left: '#0b1520', right: '#142536' },
    amber: { top: '#f2b544', left: '#c98d1e', right: '#e3a636' },
    sheet: { top: '#d9e0e8', left: '#b9c4cf', right: '#c7d0da' },
    street: { top: '#cfd8e1', left: '#b4bfca', right: '#c0c9d3' },
  };
  const GLOW = '#ffe2a3';

  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, unit = 0, ox = 0, oy = 0;
  const cells = scene.build();
  const sheetFirst = (c) => (c.tone === 'sheet' ? 0 : 1);
  const depth = (c) => (side ? (c.y + c.d / 2) * 100 + (c.x + c.w / 2) : c.x + c.w / 2 + c.y + c.d / 2);
  const bySum = (a, b) => (sheetFirst(a) - sheetFirst(b)) || (depth(a) - depth(b)) || a.z0 - b.z0;
  const over = (a, b) => a.x < b.x + b.w - 0.001 && b.x < a.x + a.w - 0.001 && a.y < b.y + b.d - 0.001 && b.y < a.y + a.d - 0.001;
  // Depth order: by position, with the amber block placed so that blocks under it come before it
  // and blocks above it (a pillar top over a gap) come after it. It is never drawn over anything it does not sit in front of.
  const order = () => {
    cells.sort(bySum);
    const i = cells.findIndex((c) => c.star);
    if (i < 0) return;
    const star = cells.splice(i, 1)[0];
    let pos = cells.findIndex((c) => bySum(c, star) > 0); if (pos < 0) pos = cells.length;
    cells.forEach((c, k) => {
      if (!over(c, star)) return;
      if (c.z0 + c.h <= star.z0 + 0.01) pos = Math.max(pos, k + 1);
    });
    cells.forEach((c, k) => { if (over(c, star) && c.z0 >= star.z0 + star.h - 0.01 && k < pos) pos = Math.max(0, Math.min(pos, k)); });
    cells.splice(pos, 0, star);
  };
  order();
  cells.forEach((c) => { c.base = c.z0 + c.h; });

  const P = (x, y, z) => ({ x: ox + (x * PR.sx[0] + y * PR.sx[1]) * unit, y: oy + (x * PR.sy[0] + y * PR.sy[1]) * unit - z * PR.sz * unit });
  const layout = () => {
    unit = 1; ox = 0; oy = 0;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    // Fit every position a block can reach (its moves and its mouse-over lift), so nothing is clipped.
    const grow = (c, cx, cy, cz0) => {
      const head = c.head || (c.fixedLift || c.fixed || c.tone === 'street' ? 0 : 2.1 * (c.liftScale === undefined ? 1 : c.liftScale) + (c.amp || 0.18));
      [[cx, cy], [cx + c.w, cy], [cx, cy + c.d], [cx + c.w, cy + c.d]].forEach(([px, py]) => [0, cz0 + c.h + head].forEach((z) => {
        const q = P(px, py, z); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
      }));
    };
    cells.forEach((c) => {
      if (!c.move) { grow(c, c.x, c.y, c.z0); return; }
      for (let t = 0; t < 120; t += 0.5) { const m = c.move(t); grow(c, m.x === undefined ? c.x : m.x, m.y === undefined ? c.y : m.y, m.z0 === undefined ? c.z0 : m.z0); }
    });
    unit = Math.min((w * 0.94) / (x1 - x0), (h * 0.9) / (y1 - y0));
    ox = (w - (x1 - x0) * unit) / 2 - x0 * unit;
    oy = (h - (y1 - y0) * unit) / 2 - y0 * unit;
  };

  const mix = (a, b, f) => {
    const n = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
    const A = n(a), B = n(b);
    return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * f)).join(',')})`;
  };
  const quad = (pts, colour) => {
    ctx.fillStyle = colour; ctx.beginPath();
    pts.forEach((p, n) => (n ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath(); ctx.fill();
  };
  const block = (c, zb, zt, tone, glow) => {
    const g = Math.min(0.1, c.w * 0.2, c.d * 0.2), x0 = c.x + g, X = c.x + c.w - g, y0 = c.y + g, Y = c.y + c.d - g;
    const t = TONES[tone];
    quad([P(x0, Y, zb), P(X, Y, zb), P(X, Y, zt), P(x0, Y, zt)], t.left);
    quad([P(X, y0, zb), P(X, Y, zb), P(X, Y, zt), P(X, y0, zt)], t.right);
    quad([P(x0, y0, zt), P(X, y0, zt), P(X, Y, zt), P(x0, Y, zt)], glow > 0.02 ? mix(c.star ? '#f2b544' : '#cfd8e1', c.star ? GLOW : '#f2b544', c.star ? glow : glow * 0.85) : t.top);
  };
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);

  // Pointer state (mouse only).
  const pointer = { px: 0, py: 0, on: false, near: 0 };
  let starNear = false;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce;
  if (fine) {
    const zone = canvas.closest('.s-head') || canvas;
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = canvas.getBoundingClientRect();
      pointer.px = e.clientX - box.left; pointer.py = e.clientY - box.top; pointer.on = true;
    });
    zone.addEventListener('pointerleave', () => { pointer.on = false; });
  }

  const draw = (t) => {
    ctx.clearRect(0, 0, w, h);
    const reach = unit * 2.4;
    cells.forEach((c) => { if (c.move) Object.assign(c, c.move(reduce ? 30 : t)); });
    order();
    cells.forEach((c) => {
      const tone = c.star ? 'amber' : c.tone || 'navy';
      if (c.fixed) { block(c, 0, c.h, tone, 0); return; }
      const delay = c.delay !== undefined ? c.delay : (c.x + c.y) * 0.06 + (c.star ? 0.5 : 0);
      const ex = c.ex ? c.ex(t) * (reduce ? 1 : 1) : 0;
      const rise = easeOut(Math.max(0, Math.min(1, (t - delay) / 1.4))) * (c.k === undefined ? 1 : c.k);
      const wave = c.star || reduce || c.tone || c.fixedLift ? 0 : (c.amp || 0.18) * Math.sin(t * 0.6 - c.x * 0.45 - c.y * 0.3) * rise;
      let target = 0;
      if (pointer.on) {
        const top = P(c.x + c.w / 2, c.y + c.d / 2, c.z0 + c.h);
        const d = Math.hypot(top.x - pointer.px, top.y - pointer.py);
        const near = Math.exp(-(d * d) / (2 * reach * reach));
        if (c.tone === 'street') c.glow += (near - c.glow) * 0.07;
        else if (c.star) starNear = near > 0.3;
        if (!c.fixedLift && c.tone !== 'street') target = near * (c.star ? 0.8 : 1.9) * (c.liftScale === undefined ? 1 : c.liftScale);
      } else if (c.tone === 'street') c.glow += (0 - c.glow) * 0.04;
      c.lift = (c.lift || 0) + (target - (c.lift || 0)) * 0.1;
      if (c.star) { pointer.near += ((starNear ? 1 : 0) - pointer.near) * 0.08; starNear = false; }
      if (rise < 0.02 && c.k !== undefined) return;
      let zb, zt;
      if (c.z0 > 0) { zb = (c.z0 + wave + c.lift) * rise; zt = zb + Math.max(0.02, c.h * rise); }
      else { zb = 0; zt = Math.max(0.06, (c.h + wave + c.lift + ex) * rise); }
      block(c, zb, zt, tone, c.tone === 'street' ? c.glow : c.star ? pointer.near : 0);
    });
  };

  let start = 0, raf = 0, visible = true;
  const frame = (now) => {
    raf = 0;
    if (!start) start = now;
    draw((now - start) / 1000);
    if (visible) raf = requestAnimationFrame(frame);
  };
  const resize = () => {
    const box = canvas.getBoundingClientRect();
    w = box.width; h = box.height;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout();
    if (reduce) draw(30);
  };
  resize();
  new ResizeObserver(resize).observe(canvas);
  if (reduce) return;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }).observe(canvas);
})();
