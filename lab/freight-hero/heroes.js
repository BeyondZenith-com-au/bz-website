// Freight hero motion tests (A–D). Canvas only, no libraries.
// Each scene is a function of time, so a reduced-motion visitor gets one settled still frame.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STAR = '#f2b544';
  const ink = (a) => `rgba(238,243,247,${a})`;
  const soft = (a) => `rgba(169,184,199,${a})`;
  const dim = (a) => `rgba(113,135,157,${a})`;
  const night = (a) => `rgba(11,21,32,${a})`;

  const rng = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const frac = (x) => x - Math.floor(x);

  // ---------- A. Routes ----------
  function routes(w, h) {
    const r = rng(7);
    const cols = w < 600 ? 7 : 12, rows = w < 600 ? 6 : 6;
    const hubs = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      hubs.push({ x: w * (0.06 + 0.88 * (i + 0.5 + (r() - 0.5) * 0.7) / cols), y: h * (0.1 + 0.8 * (j + 0.5 + (r() - 0.5) * 0.7) / rows) });
    }
    const edges = [], adj = hubs.map(() => []);
    hubs.forEach((a, i) => {
      const near = hubs.map((b, k) => ({ k, d: Math.hypot(a.x - b.x, a.y - b.y) })).filter((o) => o.k !== i).sort((p, q) => p.d - q.d).slice(0, 3);
      near.forEach(({ k, d }) => {
        if (!edges.some((e) => (e.a === i && e.b === k) || (e.a === k && e.b === i))) { edges.push({ a: i, b: k, d }); adj[i].push({ k, d }); adj[k].push({ k: i, d }); }
      });
    });
    const movers = Array.from({ length: Math.min(260, edges.length * 3) }, () => ({ e: Math.floor(r() * edges.length), s: 0.05 + r() * 0.12, o: r(), dir: r() < 0.5 }));
    const left = hubs.map((p, i) => i).filter((i) => i < rows);
    const right = hubs.map((p, i) => i).filter((i) => i >= hubs.length - rows);
    const pathCache = new Map();
    const shortest = (from, to) => {
      const dist = hubs.map(() => Infinity), prev = hubs.map(() => -1), done = hubs.map(() => false);
      dist[from] = 0;
      for (;;) {
        let u = -1;
        for (let i = 0; i < hubs.length; i++) if (!done[i] && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0 || dist[u] === Infinity || u === to) break;
        done[u] = true;
        adj[u].forEach(({ k, d }) => { if (dist[u] + d < dist[k]) { dist[k] = dist[u] + d; prev[k] = u; } });
      }
      const path = []; for (let v = to; v >= 0; v = prev[v]) path.unshift(v);
      return path;
    };
    const L = 7;
    const cycle = (k) => {
      if (!pathCache.has(k)) {
        const c = rng(100 + k);
        const p = shortest(left[Math.floor(c() * left.length)], right[Math.floor(c() * right.length)]);
        const pts = p.map((i) => hubs[i]);
        let len = 0; const seg = [0];
        for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(len); }
        pathCache.set(k, { pts, seg, len });
        if (pathCache.size > 4) pathCache.delete(pathCache.keys().next().value);
      }
      return pathCache.get(k);
    };
    const at = (P, dist) => {
      let i = 1; while (i < P.seg.length - 1 && P.seg[i] < dist) i++;
      const f = (dist - P.seg[i - 1]) / (P.seg[i] - P.seg[i - 1] || 1);
      return { x: P.pts[i - 1].x + (P.pts[i].x - P.pts[i - 1].x) * f, y: P.pts[i - 1].y + (P.pts[i].y - P.pts[i - 1].y) * f, i };
    };
    return {
      still: L * 0.8,
      draw(ctx, t) {
        ctx.clearRect(0, 0, w, h);
        ctx.lineWidth = 1;
        ctx.strokeStyle = dim(0.22);
        ctx.beginPath(); edges.forEach((e) => { ctx.moveTo(hubs[e.a].x, hubs[e.a].y); ctx.lineTo(hubs[e.b].x, hubs[e.b].y); }); ctx.stroke();
        hubs.forEach((p) => { ctx.fillStyle = soft(0.55); ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); });
        movers.forEach((m) => {
          const e = edges[m.e]; let f = frac(m.o + t * m.s * (140 / e.d)); if (m.dir) f = 1 - f;
          const a = hubs[e.a], b = hubs[e.b];
          ctx.fillStyle = ink(0.35 + 0.4 * Math.sin(f * Math.PI));
          ctx.fillRect(a.x + (b.x - a.x) * f - 1, a.y + (b.y - a.y) * f - 1, 2, 2);
        });
        const k = Math.floor(t / L), u = (t % L) / L;
        const P = cycle(k);
        const travel = easeInOut(clamp(u / 0.7));
        const fade = u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1;
        const head = at(P, P.len * travel);
        ctx.strokeStyle = `rgba(242,181,68,${0.55 * fade})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(P.pts[0].x, P.pts[0].y);
        for (let i = 1; i < head.i; i++) ctx.lineTo(P.pts[i].x, P.pts[i].y);
        ctx.lineTo(head.x, head.y); ctx.stroke();
        ctx.fillStyle = STAR; ctx.globalAlpha = fade;
        ctx.beginPath(); ctx.arc(head.x, head.y, Math.max(4, w * 0.004), 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      },
    };
  }

  // ---------- B. Consolidation ----------
  function consolidate(w, h) {
    const r = rng(21);
    const narrow = w < 600;
    const blocks = narrow ? 4 : 6, bc = 10, br = narrow ? 8 : 9;
    const gap = Math.min(w, h * 2.4) * 0.012;
    const area = { x: w * (narrow ? 0.08 : 0.3), y: h * 0.18, w: w * (narrow ? 0.84 : 0.64), h: h * 0.64 };
    const perRow = narrow ? 2 : 3, blockRows = blocks / perRow;
    const bw = (area.w - gap * 6 * (perRow - 1)) / perRow, bh = (area.h - gap * 6 * (blockRows - 1)) / blockRows;
    const cell = Math.min(bw / bc, bh / br), size = Math.max(2, cell * 0.42);
    const slots = [];
    for (let b = 0; b < blocks; b++) {
      const bx = area.x + (b % perRow) * (bw + gap * 6), by = area.y + Math.floor(b / perRow) * (bh + gap * 6);
      for (let j = 0; j < br; j++) for (let i = 0; i < bc; i++) slots.push({ x: bx + (i + 0.5) * cell, y: by + (j + 0.5) * cell });
    }
    const n = slots.length;
    const ps = slots.map((s, i) => ({ s, x: r() * w, y: r() * h, a: r() * 6.28, b: 0.3 + r() * 0.6, d: r() * 0.75 }));
    const star = n - 1; ps[star].d = 1; ps[star].x = w * 0.08; ps[star].y = h * 0.82;
    const L = 10;
    return {
      still: L * 0.7,
      draw(ctx, t) {
        ctx.clearRect(0, 0, w, h);
        const u = (t % L) / L;
        let m; // 0 loose, 1 settled
        if (u < 0.12) m = 0; else if (u < 0.62) m = (u - 0.12) / 0.5; else if (u < 0.88) m = 1; else m = 1 - (u - 0.88) / 0.12;
        ps.forEach((p, i) => {
          const local = u < 0.88 ? easeInOut(clamp((m - p.d * 0.55) / 0.45)) : easeInOut(clamp(m));
          const lx = p.x + Math.sin(t * p.b + p.a) * 18, ly = p.y + Math.cos(t * p.b * 0.8 + p.a) * 14;
          const x = lx + (p.s.x - lx) * local, y = ly + (p.s.y - ly) * local;
          if (i === star) return;
          ctx.fillStyle = local > 0.98 ? soft(0.75) : ink(0.25 + 0.35 * local);
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        });
        const p = ps[star];
        const local = u < 0.88 ? easeInOut(clamp((m - 0.55) / 0.45)) : easeInOut(clamp(m));
        const lx = p.x + Math.sin(t * 0.5) * 12, ly = p.y + Math.cos(t * 0.4) * 10;
        ctx.fillStyle = STAR;
        const sz = size * 1.6;
        ctx.fillRect(lx + (p.s.x - lx) * local - sz / 2, ly + (p.s.y - ly) * local - sz / 2, sz, sz);
      },
    };
  }

  // ---------- C. Night highway ----------
  function highway(w, h) {
    const r = rng(33);
    const vp = { x: w * (w < 600 ? 0.5 : 0.64), y: h * 0.3 };
    const lanes = 10;
    const laneX = (i) => -w * 0.35 + (w * 1.7 * (i + 0.5)) / lanes;
    const cars = [];
    for (let i = 0; i < lanes; i++) for (let c = 0; c < 9; c++) cars.push({ lane: i, o: r(), s: 0.05 + r() * 0.05 + (i % 2) * 0.02 });
    const depth = (z) => Math.pow(z, 2.6);
    const pos = (lx, d) => ({ x: vp.x + (lx - vp.x) * d, y: vp.y + (h - vp.y) * d });
    return {
      still: 3,
      draw(ctx, t) {
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = dim(0.35); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, vp.y); ctx.lineTo(w, vp.y); ctx.stroke();
        ctx.strokeStyle = dim(0.16);
        ctx.beginPath();
        for (let i = 0; i <= lanes; i++) { const lx = -w * 0.35 + (w * 1.7 * i) / lanes; const p = pos(lx, 1.2); ctx.moveTo(vp.x, vp.y); ctx.lineTo(p.x, p.y); }
        ctx.stroke();
        for (let k = 0; k < 14; k++) { // cross lines rushing towards the viewer
          const d = depth(frac(k / 14 + t * 0.06));
          ctx.strokeStyle = dim(0.1 * d + 0.02); ctx.beginPath();
          const a = pos(laneX(-0.5), d), b = pos(laneX(lanes - 0.5), d); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
        cars.forEach((c) => {
          const z = frac(c.o + t * c.s), d0 = depth(z), d1 = depth(Math.max(0, z - 0.035));
          const a = pos(laneX(c.lane), d0), b = pos(laneX(c.lane), d1);
          ctx.strokeStyle = ink(0.15 + 0.6 * d0); ctx.lineWidth = Math.max(1, 3.2 * d0);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        });
        // The amber vehicle holds its distance while traffic falls behind, and changes lanes into gaps.
        const step = 2.6, k = Math.floor(t / step), f = easeInOut(clamp((t % step) / 1.2));
        const laneAt = (n) => 3 + Math.floor(rng(500 + n)() * 4);
        const lane = laneAt(k) + (laneAt(k + 1) - laneAt(k)) * f;
        const z = 0.8 + Math.sin(t * 0.7) * 0.02, d0 = depth(z), d1 = depth(z - 0.05);
        const a = pos(laneX(lane), d0), b = pos(laneX(lane), d1);
        ctx.strokeStyle = STAR; ctx.lineWidth = Math.max(2, 4.2 * d0); ctx.lineCap = 'square';
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.lineCap = 'butt';
      },
    };
  }

  // ---------- D. The yard (light ground, solid 3D) ----------
  function yard(w, h) {
    const narrow = w < 600;
    const cols = narrow ? 3 : 5, rows = 3;
    const r = rng(48);
    const boxes = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const hgt = 1 + Math.floor(r() * 3);
      for (let z = 0; z < hgt; z++) boxes.push({ gx: i * 2.5, gy: j * 1.4, gz: z });
    }
    boxes.sort((p, q) => (p.gz - q.gz) || ((p.gx + p.gy) - (q.gx + q.gy)));
    const starIdx = boxes.length - 1;
    const order = boxes.map((b, i) => i);
    const gxMax = (cols - 1) * 2.5 + 2, gyMax = (rows - 1) * 1.4 + 1, zMax = 3;
    const span = gxMax + gyMax;
    const cw = Math.min((w * 0.86) / span, (h * 0.8) / (span * 0.5 + zMax * 0.95));
    const ch = cw * 0.5, hz = cw * 0.95;
    const ox = (w - span * cw) / 2 + gyMax * cw, oy = (h - (span * ch + zMax * hz)) / 2 + zMax * hz;
    const P = (x, y, z) => ({ x: ox + (x - y) * cw, y: oy + (x + y) * ch - z * hz });
    const faces = (b, z, star) => {
      const x = b.gx, y = b.gy, X = x + 2, Y = y + 1, Z = z + 0.9;
      const col = star ? ['#f2b544', '#c98d1e', '#e3a636'] : ['#1f3447', '#0b1520', '#142536'];
      const quad = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath(); ctx.fill(); };
      quad([P(x, Y, z), P(X, Y, z), P(X, Y, Z), P(x, Y, Z)], col[1]);
      quad([P(X, y, z), P(X, Y, z), P(X, Y, Z), P(X, y, Z)], col[2]);
      quad([P(x, y, Z), P(X, y, Z), P(X, Y, Z), P(x, Y, Z)], col[0]);
      if (!star) { ctx.strokeStyle = 'rgba(238,243,247,0.08)'; ctx.lineWidth = 1; for (let s = 1; s < 8; s++) { const a = P(x + s * 0.25, Y, z + 0.08), c = P(x + s * 0.25, Y, Z - 0.08); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke(); } }
    };
    let ctx;
    const L = 9;
    return {
      still: L * 0.8,
      draw(c, t) {
        ctx = c;
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(62,79,97,0.18)'; ctx.lineWidth = 1; ctx.beginPath();
        for (let i = -1; i <= Math.ceil(gxMax) + 1; i++) { const a = P(i, -1, 0), b = P(i, gyMax + 1, 0); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
        for (let j = -1; j <= Math.ceil(gyMax) + 1; j++) { const a = P(-1, j, 0), b = P(gxMax + 1, j, 0); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
        ctx.stroke();
        const u = (t % L) / L;
        const fadeAll = u > 0.9 ? 1 - (u - 0.9) / 0.1 : 1;
        ctx.globalAlpha = fadeAll;
        // Draw in painter order: further and lower first. Falling boxes use their landing slot.
        const drawList = order.slice().sort((p, q) => (boxes[p].gy - boxes[q].gy) || (boxes[p].gx - boxes[q].gx) || (boxes[p].gz - boxes[q].gz));
        drawList.forEach((i) => {
          const b = boxes[i];
          const start = (i / boxes.length) * 0.55 + (i === starIdx ? 0.1 : 0);
          const f = clamp((u - start) / 0.1);
          if (f <= 0) return;
          const z = b.gz + (1 - easeOut(f)) * 6;
          ctx.globalAlpha = fadeAll * clamp(f * 3);
          faces(b, z, i === starIdx);
        });
        ctx.globalAlpha = 1;
      },
    };
  }

  const scenes = { routes, consolidate, highway, yard };

  document.querySelectorAll('canvas[data-hero]').forEach((canvas) => {
    const make = scenes[canvas.dataset.hero];
    const ctx = canvas.getContext('2d');
    let scene, w = 0, h = 0, visible = false, raf = 0;
    const start = performance.now();
    const frame = (now) => {
      raf = 0;
      if (!visible || reduce) return;
      scene.draw(ctx, (now - start) / 1000);
      raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      const box = canvas.getBoundingClientRect();
      if (Math.abs(box.width - w) < 1 && Math.abs(box.height - h) < 1 && scene) return;
      w = box.width; h = box.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = make(w, h);
      if (reduce || !visible) scene.draw(ctx, scene.still);
    };
    resize();
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduce && !raf) raf = requestAnimationFrame(frame);
    }).observe(canvas);
  });
})();
