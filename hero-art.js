// Sector hero art: simple navy blocks on a light ground, with one amber block.
// Each sector builds a shape that fits its industry (see SCENES). Drawn on a canvas.
// The blocks rise into place once, then move with a slow wave.
// On a device with a mouse the pointer has an effect that fits the sector; phones and reduced motion: none.
// Reduced motion: the settled picture only.
(() => {
  const canvas = document.querySelector('canvas[data-art]');
  if (!canvas) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // A cell is one block: x, y (floor position), w, d (floor size), h (height), z0 (height of its base).
  const C = (x, y, w, d, h, o = {}) => ({ x, y, w, d, h, z0: 0, ...o });
  const ECG = [0.3, 0.3, 0.3, 0.5, 0.9, 1.2, 0.9, 0.5, 0.3, 0.12, 1.8, 4.4, 1.5, 0.06, 0.25, 0.3, 0.6, 1.0, 1.4, 1.0, 0.6, 0.3, 0.3, 0.3];

  const SCENES = {
    // Freight: containers stacked in a yard. The amber container is lifted and moves along the lane next.
    freight: {
      view: 'iso', zTop: 4.4,
      build() {
        const rows = { 0: [3, 2, 3, 1], 1: [2, 3, 1, 2], 3: [1, 2, 2, 3], 4: [2, 1, 3, 2] };
        const out = [];
        Object.entries(rows).forEach(([y, stacks]) => stacks.forEach((n, k) => {
          for (let s = 0; s < n; s++) out.push(C(k * 2, +y, 2, 1, 0.74, { z0: s * 0.8 }));
        }));
        out.push(C(3.2, 2, 2, 1, 0.74, { z0: 3.4, star: true, move: (t) => ({ x: 3.2 + 0.9 * Math.sin(t * 0.22) }) }));
        return out;
      },
    },
    // Insurance: an umbrella. Rain lands on the canopy. The amber block stays dry under it.
    insurance: {
      view: 'front', zTop: 7,
      build() {
        const out = [], R = 6.5, mid = 7, base = 2.2, topAt = (cx) => base + 3.2 * Math.sqrt(Math.max(0, 1 - Math.pow((cx - mid) / R, 2)));
        for (let x = 1; x <= 13; x++) out.push(C(x, 0, 1, 1, Math.max(0.25, topAt(x + 0.5) - base), { z0: base, liftScale: 0.7 }));
        out.push(C(mid - 0.18, 0, 0.36, 1, base, { fixedLift: true }));
        [3.4, 4.4, 8.2, 9.2].forEach((x) => out.push(C(x, 0, 0.8, 1, 0.55, { liftScale: 0 })));
        out.push(C(5.4, 0, 0.9, 1, 0.9, { star: true, liftScale: 0 }));
        for (let k = 0; k < 24; k++) {
          const x = -1 + k * 0.67 + ((k * 7) % 5) * 0.06, inside = x > 0.6 && x < 13.6;
          out.push(C(x, 0.35, 0.22, 0.3, 0.5, { fall: { phase: (k * 0.37) % 1, speed: 0.35 + (k % 4) * 0.04, top: 7, floor: inside ? topAt(Math.min(13.5, Math.max(1.5, x + 0.1))) : 0.05 } }));
        }
        return out;
      },
    },
    // Financial services: an exact grid of equal columns, one taller.
    'financial-services': {
      view: 'iso', zTop: 4.4,
      build() {
        const out = [];
        for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) out.push(i === 4 && j === 3 ? C(i, j, 1, 1, 3.2, { star: true }) : C(i, j, 1, 1, 1.1));
        return out;
      },
    },
    // Health: an ECG line made of bars. The amber bar is the peak. The pointer sends a pulse along the line.
    health: {
      view: 'front', zTop: 4.6, pulse: true,
      build() { return ECG.map((h, k) => C(k, 0, 1, 1, h, { idx: k, star: k === 11, liftScale: k === 11 ? 0.3 : 1 })); },
    },
    // Government: a form. Rows are filled in one by one. The amber block is the field that gets approved.
    government: {
      view: 'iso', zTop: 2.6,
      build() {
        const out = [C(-0.7, -0.7, 10.6, 9.4, 0.1, { tone: 'sheet', fixed: true })];
        out.push(C(0, 0.2, 5.5, 0.9, 0.9));
        [4.6, 3.3, 1.8, 0.4, 0].forEach((fw, r) => {
          const y = 1.8 + r * 1.25;
          out.push(C(0, y, 2, 0.7, 0.3), C(2.7, y, 6.4, 0.7, 0.28, { delay: 0.3 + r * 0.25 }));
          if (fw > 0) out.push(C(2.7, y, fw, 0.7, 0.75, { delay: 0.5 + r * 0.25 }));
        });
        out.push(C(2.7, 8, 1, 1, 2.2, { star: true, delay: 2 }));
        out.forEach((c) => { if (c.delay === undefined && !c.fixed) c.delay = 0.1 + c.y * 0.22; });
        return out;
      },
    },
    // Local councils: a town of streets. The amber block is a service arriving. The pointer lights the streets.
    'local-government': {
      view: 'iso', zTop: 2.2, glow: true,
      build() {
        const out = [];
        for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) {
          const street = i % 3 === 2 || j % 3 === 2;
          out.push(street ? C(i, j, 1, 1, 0.06, { tone: 'street', glow: 0 }) : C(i, j, 1, 1, 0.7 + 1.1 * (((i * 7 + j * 13) % 5) / 4), { liftScale: 0.6 }));
        }
        const route = [[0.5, 2.5], [5.5, 2.5], [5.5, 5.5], [8.5, 5.5]], len = 11;
        const at = (u) => { let d = u * len; for (let k = 0; k < 3; k++) { const a = route[k], b = route[k + 1], l = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return route[3]; };
        out.push(C(0, 2, 0.8, 0.8, 1.1, { star: true, move: (t) => { const p = at(Math.min(1, ((t * 0.07) % 1.15) / 1)); return { x: p[0] - 0.4, y: p[1] - 0.4 }; } }));
        return out;
      },
    },
  };

  const scene = SCENES[canvas.dataset.art] || SCENES.freight;
  const front = scene.view === 'front';
  // Projection: screen position of a floor point (x, y) and height z.
  const PR = front ? { sx: [1, -0.3], sy: [0, 0.25], sz: 1 } : { sx: [1, -1], sy: [0.5, 0.5], sz: 0.8 };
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
  const bySum = (a, b) => (a.tone === 'sheet') - (b.tone === 'sheet') ? (b.tone === 'sheet') - (a.tone === 'sheet') : (front ? (a.x + a.w / 2) - (b.x + b.w / 2) : (a.x + a.w / 2 + a.y + a.d / 2) - (b.x + b.w / 2 + b.y + b.d / 2)) || a.z0 - b.z0;
  cells.sort(bySum);
  cells.forEach((c) => { c.base = c.z0 + c.h; });

  const P = (x, y, z) => ({ x: ox + (x * PR.sx[0] + y * PR.sx[1]) * unit, y: oy + (x * PR.sy[0] + y * PR.sy[1]) * unit - z * PR.sz * unit });
  const layout = () => {
    unit = 1; ox = 0; oy = 0;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    cells.forEach((c) => [[c.x, c.y], [c.x + c.w, c.y], [c.x, c.y + c.d], [c.x + c.w, c.y + c.d]].forEach(([px, py]) => [0, Math.max(c.base + (c.liftScale === 0 ? 0 : 0.4), scene.zTop && c.fall ? scene.zTop : 0)].forEach((z) => {
      const p = P(px, py, z); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    })));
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
    const reach = unit * (front ? 2 : 2.4);
    if (!reduce) cells.forEach((c) => { if (c.move) Object.assign(c, c.move(t)); });
    cells.sort(bySum);
    if (scene.pulse) {
      if (pointer.spawn) {
        pointer.spawn = false;
        let best = null, bd = 1e9;
        cells.forEach((c) => { const d = Math.abs(P(c.x + c.w / 2, c.y + c.d / 2, 0).x - pointer.px); if (d < bd) { bd = d; best = c; } });
        if (best) { pulses.push({ pos: best.idx, dir: 1 }, { pos: best.idx, dir: -1 }); }
      }
      pulses.forEach((p) => { p.pos += p.dir * 16 * dt; });
      for (let k = pulses.length - 1; k >= 0; k--) if (pulses[k].pos < -4 || pulses[k].pos > ECG.length + 4) pulses.splice(k, 1);
    }
    cells.forEach((c) => {
      const tone = c.star ? 'amber' : c.tone || 'navy';
      if (c.fall) {
        if (t < 1.8) return;
        const f = (t * c.fall.speed + c.fall.phase) % 1, zb = c.fall.top - (c.fall.top - c.fall.floor) * f;
        if (zb - c.fall.floor < 0.02) return;
        block(c, zb, zb + c.h, 'navy', 0);
        return;
      }
      if (c.fixed) { block(c, 0, c.h, tone, 0); return; }
      const delay = c.delay !== undefined ? c.delay : (c.x + c.y) * 0.06 + (c.star ? 0.5 : 0);
      const rise = easeOut(Math.max(0, Math.min(1, (t - delay) / 1.4)));
      const wave = c.star || reduce || c.tone || c.fixedLift ? 0 : 0.18 * Math.sin(t * 0.6 - c.x * 0.45 - c.y * 0.3) * rise;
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
