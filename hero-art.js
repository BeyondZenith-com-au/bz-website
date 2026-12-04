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
  const ECG = [0.3, 0.3, 0.9, 1.3, 0.9, 0.3, 0.12, 1.6, 0, 0, 1.5, 0.06, 0.3, 0.9, 1.3, 0.9, 0.3, 0.3];

  const SCENES = {
    // Freight: dense stacks of containers in rows, one clean lane down the middle.
    // The amber container drives straight down the lane, back to front, without stopping.
    freight: {
      build() {
        const out = [];
        [0, 2, 5, 7].forEach((x) => { for (let y = 0; y < 8; y++) { const n = ((x * 3 + y * 5 + (x > 4 ? 2 : 0)) % 3) + 1; for (let k = 0; k < n; k++) out.push(C(x, y, 2, 1, 0.74, { z0: k * 0.8 })); } });
        out.push(C(4, 2.5, 1, 2, 0.74, { star: true, move: (t) => { const u = t % 7; return { y: 6 * smooth(Math.max(0, Math.min(1, (u - 0.5) / 5.5))), k: Math.min(1, u / 0.6, (7 - u) / 0.6) }; } }));
        return out;
      },
    },
    // Insurance: homes along the back edge, a solid seawall, uneven waves in front.
    // The amber block patrols the open channel between the wall and the waves.
    insurance: {
      build() {
        const out = [];
        for (let i = 0; i < 9; i++) {
          out.push(C(i + 0.15, 0.15, 0.7, 0.7, 0.55 + (i % 3 === 1 ? 0.25 : 0), { fixedLift: true }));
          out.push(C(i, 1, 1, 1, 1.5, { fixedLift: true }));
          for (let j = 3; j < 8; j++) out.push(C(i, j, 1, 1, 0.7 + 0.5 * (((i * 5 + j * 3) % 4) / 3), { amp: 0.55, liftScale: 0.6 }));
        }
        out.push(C(0, 2, 1, 1, 1.2, { star: true, move: (t) => ({ x: 4 + 4 * Math.sin(t * 0.45) }) }));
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
    // Health: an ECG trace made of small bars on graph-paper tiles. The amber block is the peak.
    // The pointer sends a pulse along the trace.
    health: {
      pulse: true, len: ECG.length,
      build() {
        const out = tiles('sheet');
        ECG.forEach((h, k) => { if (h) out.push(C(k * 0.5, 3.5, 0.5, 1, h * 1.5, { idx: k })); });
        out.push(C(4, 3.5, 1, 1, 5, { star: true, idx: 8.5, liftScale: 0.3 }));
        return out;
      },
    },
    // Government: four tall pillars, each with a gap in its centre. The amber block slides into each gap in turn.
    government: {
      build() {
        const out = tiles('street');
        [0, 1, 2, 3].forEach((k) => out.push(C(0.55 + k * 2.3, 3.3, 1.4, 1.4, 2, { fixedLift: true }), C(0.55 + k * 2.3, 3.3, 1.4, 1.4, 2, { z0: 3.2, fixedLift: true })));
        const seq = [0, 1, 2, 3, 2, 1];
        out.push(C(0.55, 3.3, 1.4, 1.4, 1.2, { z0: 2, star: true, delay: 1.2, move: (t) => {
          const u = t / 3.4, n = Math.floor(u), f = u - n, a = seq[n % 6], b = seq[(n + 1) % 6];
          return { x: 0.55 + (f < 0.4 ? a : a + (b - a) * smooth((f - 0.4) / 0.6)) * 2.3 };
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
        out.push(C(0.05, 2.05, 0.9, 0.9, 1.3, { star: true, move: (t) => { const p = at(Math.min(1, ((t * 0.07) % 1.15))); return { x: p[0] - 0.45, y: p[1] - 0.45 }; } }));
        return out;
      },
    },
  };

  const scene = SCENES[canvas.dataset.art] || SCENES.freight;
  // Projection: screen position of a floor point (x, y) and height z.
  const PR = { sx: [1, -1], sy: [0.5, 0.5], sz: 0.8 };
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
  const bySum = (a, b) => (sheetFirst(a) - sheetFirst(b)) || ((a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2)) || a.z0 - b.z0;
  const order = () => {
    cells.sort(bySum);
    // The amber block is drawn last so nothing hides it (unless the scene needs it inside a gap).
    const i = cells.findIndex((c) => c.star);
    if (i < 0) return;
    const star = cells.splice(i, 1)[0];
    cells.push(star);
    // A block that sits above the amber block (a pillar top over its gap) is drawn after it.
    const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d;
    const above = cells.filter((c) => c !== star && c.z0 >= star.z0 + star.h - 0.01 && over(c, star));
    above.forEach((c) => { cells.splice(cells.indexOf(c), 1); cells.push(c); });
  };
  order();
  cells.forEach((c) => { c.base = c.z0 + c.h; });

  const P = (x, y, z) => ({ x: ox + (x * PR.sx[0] + y * PR.sx[1]) * unit, y: oy + (x * PR.sy[0] + y * PR.sy[1]) * unit - z * PR.sz * unit });
  const layout = () => {
    unit = 1; ox = 0; oy = 0;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    // Fit every position a block can reach (its moves and its mouse-over lift), so nothing is clipped.
    const grow = (c, cx, cy, cz0) => {
      const head = c.fixedLift || c.fixed || c.tone === 'street' ? 0 : 2.1 * (c.liftScale === undefined ? 1 : c.liftScale) + (c.amp || 0.18);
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
  const pointer = { px: 0, py: 0, on: false, near: 0, spawn: false, last: 0 };
  const pulses = [];
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce;
  if (fine) {
    const zone = canvas.closest('.s-head') || canvas;
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = canvas.getBoundingClientRect();
      pointer.px = e.clientX - box.left; pointer.py = e.clientY - box.top; pointer.on = true;
      if (scene.pulse && performance.now() - pointer.last > 1100) { pointer.spawn = true; pointer.last = performance.now(); }
    });
    zone.addEventListener('pointerleave', () => { pointer.on = false; });
  }

  let prev = 0;
  const draw = (t) => {
    const dt = Math.min(0.1, Math.max(0, t - prev)); prev = t;
    ctx.clearRect(0, 0, w, h);
    const reach = unit * 2.4;
    if (!reduce) cells.forEach((c) => { if (c.move) Object.assign(c, c.move(t)); });
    order();
    if (scene.pulse) {
      if (pointer.spawn) {
        pointer.spawn = false;
        let best = null, bd = 1e9;
        cells.forEach((c) => { const d = Math.abs(P(c.x + c.w / 2, c.y + c.d / 2, 0).x - pointer.px); if (d < bd) { bd = d; best = c; } });
        if (best) { pulses.push({ pos: best.idx, dir: 1 }, { pos: best.idx, dir: -1 }); }
      }
      pulses.forEach((p) => { p.pos += p.dir * 16 * dt; });
      for (let k = pulses.length - 1; k >= 0; k--) if (pulses[k].pos < -4 || pulses[k].pos > scene.len + 4) pulses.splice(k, 1);
    }
    cells.forEach((c) => {
      const tone = c.star ? 'amber' : c.tone || 'navy';
      if (c.fixed) { block(c, 0, c.h, tone, 0); return; }
      const delay = c.delay !== undefined ? c.delay : (c.x + c.y) * 0.06 + (c.star ? 0.5 : 0);
      const rise = easeOut(Math.max(0, Math.min(1, (t - delay) / 1.4))) * (c.k === undefined ? 1 : c.k);
      const wave = c.star || reduce || c.tone || c.fixedLift ? 0 : (c.amp || 0.18) * Math.sin(t * 0.6 - c.x * 0.45 - c.y * 0.3) * rise;
      let target = 0;
      if (pointer.on && !c.fixedLift) {
        if (scene.pulse) {
          pulses.forEach((p) => { target += 1.6 * Math.exp(-Math.pow(c.idx - p.pos, 2) / 4.5); });
          target *= c.liftScale === undefined ? 1 : c.liftScale;
        } else {
          const top = P(c.x + c.w / 2, c.y + c.d / 2, c.base);
          const d = Math.hypot(top.x - pointer.px, top.y - pointer.py);
          const near = Math.exp(-(d * d) / (2 * reach * reach));
          if (c.tone === 'street') c.glow += (near - c.glow) * 0.07;
          else target = near * (c.star ? 0.8 : 1.9) * (c.liftScale === undefined ? 1 : c.liftScale);
        }
      } else if (c.tone === 'street') c.glow += (0 - c.glow) * 0.04;
      c.lift = (c.lift || 0) + (target - (c.lift || 0)) * 0.1;
      if (c.star) pointer.near += ((target > 0.15 ? 1 : 0) - pointer.near) * 0.08;
      let zb, zt;
      if (c.z0 > 0) { zb = (c.z0 + wave + c.lift) * rise; zt = zb + Math.max(0.02, c.h * rise); }
      else { zb = 0; zt = Math.max(0.06, (c.h + wave + c.lift) * rise); }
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
