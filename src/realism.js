/* ============================================================
   WRAITHBINDER — realism pass: noise, blur, per-pixel lighting,
   bloom, volumetric clouds, ridgelines, reflections, nebulae.
   ============================================================ */
const RL = (() => {
  function hash2(ix, iy, s) {
    let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 1442695041)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, s) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, s), b = hash2(ix + 1, iy, s), c = hash2(ix, iy + 1, s), d = hash2(ix + 1, iy + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct, s) {
    let v = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) { v += a * vnoise(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2.03; }
    return v / n;
  }
  function ridged(x, s) { let v = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < 5; i++) { const r = 1 - Math.abs(2 * vnoise(x * f, 0.5, s + i * 13) - 1); v += a * r * r; n += a; a *= 0.5; f *= 2.1; } return v / n; }

  // separable box blur on a single-channel float field (in place, returns array)
  function blur(src, w, h, r, passes) {
    if (r < 1) return src;
    let a = src, b = new Float32Array(w * h);
    const inv = 1 / (2 * r + 1);
    for (let p = 0; p < (passes || 2); p++) {
      for (let y = 0; y < h; y++) {
        const row = y * w;
        let acc = 0;
        for (let k = -r; k <= r; k++) acc += a[row + Math.min(w - 1, Math.max(0, k))];
        for (let x = 0; x < w; x++) {
          b[row + x] = acc * inv;
          acc += a[row + Math.min(w - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
        }
      }
      for (let x = 0; x < w; x++) {
        let acc = 0;
        for (let k = -r; k <= r; k++) acc += b[Math.min(h - 1, Math.max(0, k)) * w + x];
        for (let y = 0; y < h; y++) {
          a[y * w + x] = acc * inv;
          acc += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x];
        }
      }
    }
    return a;
  }
  function blurRGBA(d, w, h, r) {
    const n = w * h, ch = [new Float32Array(n), new Float32Array(n), new Float32Array(n), new Float32Array(n)];
    for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) ch[c][i] = d[i * 4 + c];
    for (let c = 0; c < 4; c++) blur(ch[c], w, h, r, 2);
    for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) d[i * 4 + c] = ch[c][i];
  }

  // [texture strength, specular, shininess, texture frequency]
  const MAT = {
    knight: [0.012, 0.7, 46, 2], drone: [0.006, 0.85, 64, 2], golem: [0.13, 0.25, 16, 1], jelly: [0.004, 0.95, 80, 2], slime: [0.004, 0.95, 80, 2], cocoon: [0.015, 0.6, 40, 2.4],
    dragon: [0.028, 0.45, 30, 2.8], serpent: [0.024, 0.5, 32, 3], crab: [0.03, 0.6, 38, 2.2], spider: [0.024, 0.5, 32, 2.6], beast: [0.03, 0.18, 12, 3.2], avian: [0.016, 0.22, 14, 3],
    mage: [0.01, 0.28, 20, 2.4], spirit: [0.008, 0.32, 22, 2], moth: [0.018, 0.22, 16, 3], mantis: [0.02, 0.5, 34, 2.6], plant: [0.03, 0.28, 18, 2.6], treant: [0.12, 0.12, 10, 1.3], kraken: [0.022, 0.6, 38, 2.4],
  };

  // per-pixel bump lighting of a transparent sprite canvas (in place)
  function lightSprite(canvas, opt) {
    opt = opt || {};
    const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
    const id = ctx.getImageData(0, 0, W, H), d = id.data, N = W * H;
    const A = new Float32Array(N), Lm = new Float32Array(N);
    for (let i = 0; i < N; i++) { const a = d[i * 4 + 3] / 255; A[i] = a; Lm[i] = (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255 * a; }
    const big = blur(Float32Array.from(A), W, H, Math.max(2, Math.round(W * 0.045)), 3);
    const small = blur(Float32Array.from(A), W, H, Math.max(1, Math.round(W * 0.012)), 2);
    const lum = blur(Float32Array.from(Lm), W, H, 1, 1);
    const mat = MAT[opt.arche] || [0.03, 0.3, 20, 2];
    const texK = mat[0], ks = mat[1], shin = mat[2];
    const seed = opt.seed || 1, tf = 36 / W * (mat[3] || 1);
    const hgt = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (A[i] < 0.01) { hgt[i] = big[i] * 1.1 + small[i] * 0.5; continue; }
      const t = texK ? (fbm(x * tf, y * tf, 3, seed) - 0.5) * texK * 2 : 0;
      hgt[i] = big[i] * 1.1 + small[i] * 0.5 + lum[i] * 0.32 + t;
    }
    const S = W * 0.42;
    let Lx = -0.48, Ly = -0.62, Lz = 0.62; { const l = Math.hypot(Lx, Ly, Lz); Lx /= l; Ly /= l; Lz /= l; }
    let Hx = Lx, Hy = Ly, Hz = Lz + 1; { const l = Math.hypot(Hx, Hy, Hz); Hx /= l; Hy /= l; Hz /= l; }
    const rim = opt.rim || [255, 210, 150];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, a = A[i];
      if (a < 0.02) continue;
      const gx = hgt[i + 1] - hgt[i - 1], gy = hgt[i + W] - hgt[i - W];
      let nx = -gx * S, ny = -gy * S, nz = 1;
      const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
      const diff = Math.max(0, nx * Lx + ny * Ly + nz * Lz);
      const sp = Math.pow(Math.max(0, nx * Hx + ny * Hy + nz * Hz), shin) * ks;
      const rimT = Math.pow(1 - nz, 1.6) * Math.max(0, nx * 0.75 - ny * 0.45) * 0.9;
      const p = i * 4;
      const r0 = d[p], g0 = d[p + 1], b0 = d[p + 2];
      const br = Math.max(r0, g0, b0) / 255, mn = Math.min(r0, g0, b0) / 255;
      const emis = Math.max(0, Math.min(1, (br - 0.84) / 0.12)) * (br - mn < 0.6 ? 1 : 0.6);
      const shade = 0.42 + diff * 0.86;
      let r = r0 * shade + sp * 255 + rimT * rim[0];
      let g = g0 * shade + sp * 248 + rimT * rim[1];
      let b = b0 * shade + sp * 235 + rimT * rim[2];
      d[p] = Math.min(255, r * (1 - emis) + r0 * emis);
      d[p + 1] = Math.min(255, g * (1 - emis) + g0 * emis);
      d[p + 2] = Math.min(255, b * (1 - emis) + b0 * emis);
    }
    ctx.putImageData(id, 0, 0);
    // contact shading at the bottom of the silhouette (grounding)
    return canvas;
  }

  // bright-pass bloom composited with 'lighter'
  function bloom(ctx, canvas, opt) {
    opt = opt || {};
    const k = opt.scale || 0.25, thr = opt.threshold == null ? 0.72 : opt.threshold, str = opt.strength == null ? 0.8 : opt.strength;
    const W = Math.max(8, Math.round(canvas.width * k)), H = Math.max(8, Math.round(canvas.height * k));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.drawImage(canvas, 0, 0, W, H);
    const id = x.getImageData(0, 0, W, H), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255;
      const m = Math.max(0, (l - thr) / (1 - thr)) * (d[i + 3] / 255);
      d[i] *= m; d[i + 1] *= m; d[i + 2] *= m; d[i + 3] = 255 * Math.min(1, m * 1.5);
    }
    blurRGBA(d, W, H, Math.max(1, Math.round((opt.radius || 6) * k * 4)));
    x.putImageData(id, 0, 0);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = str;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(c, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  // volumetric fbm clouds lit by a light source; drawn into the logical rect
  function clouds(ctx, x0, y0, w, h, o) {
    const sc = o.res || 0.34, W = Math.max(8, Math.round(w * sc)), H = Math.max(8, Math.round(h * sc));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), id = x.createImageData(W, H), d = id.data;
    const f = (o.freq || 3.2) / W, cov = o.cover == null ? 0.48 : o.cover, seed = o.seed || 3;
    const lx = ((o.sunX == null ? 0.7 * w : o.sunX - x0) * sc), ly = ((o.sunY == null ? h : o.sunY - y0) * sc);
    const lit = o.lit || [255, 214, 170], dark = o.dark || [60, 56, 84], glowC = o.glow || [255, 196, 130];
    for (let py = 0; py < H; py++) {
      const band = o.band ? Math.max(0, 1 - Math.abs(py / H - o.band[0]) / o.band[1]) : 1;
      for (let px = 0; px < W; px++) {
        const n = fbm(px * f * 1.6, py * f * 3.4, 5, seed);
        let dens = Math.max(0, (n - cov) / (1 - cov)) * band;
        if (dens <= 0.001) continue;
        dens = Math.min(1, dens * 1.8);
        const dx = lx - px, dy = ly - py, dl = Math.hypot(dx, dy) || 1;
        const n2 = fbm((px + dx / dl * 3) * f * 1.6, (py + dy / dl * 3) * f * 3.4, 5, seed);
        const light = Math.max(0, Math.min(1, 0.55 + (n - n2) * 6));
        const near = Math.max(0, 1 - dl / (W * 0.6));
        const edge = (1 - dens) * near * 1.4;
        const i = (py * W + px) * 4;
        d[i] = Math.min(255, dark[0] + (lit[0] - dark[0]) * light + glowC[0] * edge);
        d[i + 1] = Math.min(255, dark[1] + (lit[1] - dark[1]) * light + glowC[1] * edge);
        d[i + 2] = Math.min(255, dark[2] + (lit[2] - dark[2]) * light + glowC[2] * edge);
        d[i + 3] = 255 * dens * (o.alpha || 0.95);
      }
    }
    x.putImageData(id, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(c, x0, y0, w, h); ctx.restore();
  }

  // ridged mountain silhouette with atmospheric gradient + sunlit crest
  function ridge(ctx, w, base, amp, colTop, colBot, seed, freq, crest) {
    const p = new Path2D();
    p.moveTo(0, base + amp);
    const n = 120;
    const pts = [];
    for (let i = 0; i <= n; i++) { const x = w * i / n; const y = base - amp * ridged(i / n * (freq || 3), seed); pts.push([x, y]); p.lineTo(x, y); }
    p.lineTo(w, base + amp * 2); p.lineTo(0, base + amp * 2); p.closePath();
    const g = ctx.createLinearGradient(0, base - amp, 0, base + amp * 0.6);
    g.addColorStop(0, colTop); g.addColorStop(1, colBot);
    ctx.fillStyle = g; ctx.fill(p);
    if (crest) { ctx.save(); ctx.clip(p); ctx.strokeStyle = crest; ctx.lineWidth = Math.max(1, amp * 0.03); ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y + 1) : ctx.moveTo(x, y + 1)); ctx.stroke(); ctx.restore(); }
  }

  // mirror what is above yAxis into the band below it, with ripples
  function reflect(ctx, w, yAxis, y1, alpha, amp, blurPx) {
    const cv = ctx.canvas, k = ctx.getTransform().a || 1;
    const tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height;
    const tx = tmp.getContext('2d');
    if (blurPx && 'filter' in tx) tx.filter = `blur(${blurPx * k}px)`;
    tx.drawImage(cv, 0, 0);
    ctx.save();
    const step = 2;
    for (let y = yAxis; y < y1; y += step) {
      const t = (y - yAxis) / Math.max(1, y1 - yAxis);
      const src = yAxis - (y - yAxis) * 1.15;
      if (src < 0) break;
      const off = Math.sin(y * 0.35) * (amp || 2) * (0.3 + t) + Math.sin(y * 0.11 + 1.3) * (amp || 2) * 0.6 * t;
      ctx.globalAlpha = alpha * (1 - t * 0.75);
      ctx.drawImage(tmp, 0, src * k, cv.width, step * k * 1.15, off, y, w, step);
    }
    ctx.restore();
  }

  // colored fbm nebula
  function nebula(ctx, w, h, seed, cols) {
    const sc = 0.3, W = Math.max(8, Math.round(w * sc)), H = Math.max(8, Math.round(h * sc));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), id = x.createImageData(W, H), d = id.data;
    const f = 3 / W;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const n = fbm(px * f, py * f, 6, seed), m = fbm(px * f * 0.7 + 7, py * f * 0.7, 4, seed + 5);
      const dens = Math.max(0, (n - 0.42) / 0.58);
      const t = Math.max(0, Math.min(1, m * 1.6 - 0.3));
      const a = cols[0], b = cols[1], cc = cols[2];
      const i = (py * W + px) * 4;
      const r = t < 0.5 ? a[0] + (b[0] - a[0]) * t * 2 : b[0] + (cc[0] - b[0]) * (t - 0.5) * 2;
      const g = t < 0.5 ? a[1] + (b[1] - a[1]) * t * 2 : b[1] + (cc[1] - b[1]) * (t - 0.5) * 2;
      const bb = t < 0.5 ? a[2] + (b[2] - a[2]) * t * 2 : b[2] + (cc[2] - b[2]) * (t - 0.5) * 2;
      d[i] = r; d[i + 1] = g; d[i + 2] = bb; d[i + 3] = 255 * Math.min(1, dens * dens * 2.4);
    }
    x.putImageData(id, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(c, 0, 0, w, h); ctx.restore();
  }

  // fbm surface grit (stone, rust, grime), low-res, overlay blended
  function grit(ctx, w, h, seed, a, y0) {
    const sc = 0.35, W = Math.max(8, Math.round(w * sc)), H = Math.max(8, Math.round((h - (y0 || 0)) * sc));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), id = x.createImageData(W, H), d = id.data;
    const f = 14 / W;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const n = fbm(px * f, py * f, 4, seed);
      const v = n * 255, i = (py * W + px) * 4;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    x.putImageData(id, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = a; ctx.drawImage(c, 0, y0 || 0, w, h - (y0 || 0)); ctx.restore();
  }

  return { vnoise, fbm, ridged, blur, blurRGBA, lightSprite, bloom, clouds, ridge, reflect, nebula, grit, MAT };
})();
