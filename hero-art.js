// Sector hero art: an abstract field of solid blocks on a light ground, with one amber block.
// Drawn on a canvas. The blocks rise into place once, then move with a slow wave.
// On a device with a mouse, the blocks near the pointer rise (the field itself stays still),
// and the amber block brightens when the pointer is near. Phones and reduced motion: no pointer effect.
// Reduced motion: the settled picture only. Each sector sets its own layout in SCENES.
(() => {
  const canvas = document.querySelector('canvas[data-art]');
  if (!canvas) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each layout returns the base height (in block units) of the column at grid cell (i, j).
  const SCENES = {
    // Freight: long, low lanes that rise towards one point, like a route to its destination.
    freight: { cols: 9, rows: 7, star: [6, 3], height: (i, j, c, r) => 0.2 + 2.2 * Math.pow(Math.sin(Math.PI * (i + 0.5) / c) * Math.sin(Math.PI * (j + 0.5) / r), 2) },
    // Insurance: layers stacked in order, one layer rising above the rest.
    insurance: { cols: 8, rows: 7, star: [5, 3], height: (i, j) => 0.4 + 0.3 * j },
    // Financial services: an exact grid of equal columns, one taller.
    'financial-services': { cols: 7, rows: 7, star: [4, 3], height: () => 1.1 },
    // Health: a calm, low field with one block in the centre.
    health: { cols: 7, rows: 7, star: [3, 3], height: () => 0.35 },
    // Government: steps going up, one after another.
    government: { cols: 7, rows: 6, star: [5, 3], height: (i) => 0.4 + 0.4 * i },
    // Local councils: blocks like city streets, with low gaps between them.
    'local-government': { cols: 9, rows: 8, star: [4, 3], height: (i, j) => (i % 3 === 2 || j % 3 === 2) ? 0.12 : 0.8 + 1.4 * (((i * 7 + j * 13) % 5) / 4) },
  };
  const scene = SCENES[canvas.dataset.art] || SCENES.freight;
  const COLOURS = { top: '#1f3447', left: '#0b1520', right: '#142536', starTop: '#f2b544', starLeft: '#c98d1e', starRight: '#e3a636' };

  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, unit = 0, ox = 0, oy = 0, cells = [];
  const narrowCols = (c) => c;

  const layout = () => {
    const c = narrowCols(scene.cols), r = scene.rows;
    const star = [Math.min(scene.star[0], c - 2), scene.star[1]];
    cells = [];
    for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) {
      const isStar = i === star[0] && j === star[1];
      cells.push({ i, j, base: isStar ? 3.2 : scene.height(i, j, c, r), star: isStar });
    }
    cells.sort((a, b) => (a.i + a.j) - (b.i + b.j));
    const span = c + r, zMax = 4.4;
    unit = Math.min((w * 0.9) / span, (h * 0.86) / (span * 0.5 + zMax * 0.8));
    ox = (w - span * unit) / 2 + r * unit;
    oy = (h - (span * unit * 0.5 + zMax * unit * 0.8)) / 2 + zMax * unit * 0.8;
  };

  const P = (x, y, z) => ({ x: ox + (x - y) * unit, y: oy + (x + y) * unit * 0.5 - z * unit * 0.8 });
  const quad = (pts, colour) => {
    ctx.fillStyle = colour; ctx.beginPath();
    pts.forEach((p, n) => (n ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath(); ctx.fill();
  };
  const block = (x, y, z, star, glow = 0) => {
    const g = 0.1, X = x + 1 - g, Y = y + 1 - g, x0 = x + g, y0 = y + g;
    quad([P(x0, Y, 0), P(X, Y, 0), P(X, Y, z), P(x0, Y, z)], star ? COLOURS.starLeft : COLOURS.left);
    quad([P(X, y0, 0), P(X, Y, 0), P(X, Y, z), P(X, y0, z)], star ? COLOURS.starRight : COLOURS.right);
    quad([P(x0, y0, z), P(X, y0, z), P(X, Y, z), P(x0, Y, z)], star ? (glow > 0.02 ? mix(COLOURS.starTop, '#ffe2a3', glow) : COLOURS.starTop) : COLOURS.top);
  };
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const mix = (a, b, f) => {
    const n = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
    const A = n(a), B = n(b);
    return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * f)).join(',')})`;
  };

  // Pointer state (mouse only). px, py: pointer in canvas pixels; on: the pointer is over the hero.
  const pointer = { px: 0, py: 0, on: false, near: 0 };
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
    cells.forEach((cell) => {
      const delay = (cell.i + cell.j) * 0.06 + (cell.star ? 0.5 : 0);
      const rise = easeOut(Math.max(0, Math.min(1, (t - delay) / 1.4)));
      const wave = cell.star || reduce ? 0 : 0.18 * Math.sin(t * 0.6 - cell.i * 0.45 - cell.j * 0.3) * rise;
      // Lift: blocks whose top is near the pointer rise, and settle back when it moves away.
      let target = 0;
      if (pointer.on) {
        const top = P(cell.i + 0.5, cell.j + 0.5, cell.base);
        const d = Math.hypot(top.x - pointer.px, top.y - pointer.py);
        target = Math.exp(-(d * d) / (2 * reach * reach)) * (cell.star ? 0.8 : 1.9);
      }
      cell.lift = (cell.lift || 0) + (target - (cell.lift || 0)) * 0.1;
      if (cell.star) pointer.near += ((target > 0.15 ? 1 : 0) - pointer.near) * 0.08;
      const z = Math.max(0.06, (cell.base + wave + cell.lift) * rise);
      block(cell.i, cell.j, z, cell.star, cell.star ? pointer.near : 0);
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
