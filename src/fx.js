/* ============================================================
   WRAITHBINDER — painted scenery (original environments) & particles
   Each scene is painted in layers: sky → far → mid → near → fog → grade.
   ============================================================ */
const SCENES = {
  hub:        { parts: { c: '#f3d9a8', n: 40, vy: 0.12, vx: 0.05, s: 1.6, drift: 1 } },
  harbor:     { parts: { c: '#ffd9b0', n: 26, vy: -0.12, vx: 0.03, s: 1.6 } },
  metro:      { parts: { c: '#c6ff8a', n: 34, vy: 0.08, vx: 0.08, s: 1.8, drift: 1 } },
  foundry:    { parts: { c: '#ffb347', n: 50, vy: -0.6, vx: 0.1, s: 1.8 } },
  cathedral:  { parts: { c: '#a6ecff', n: 30, vy: -0.35, vx: 0, s: 2 } },
  spire:      { parts: { c: '#fff6c8', n: 40, vy: -0.25, vx: 0.04, s: 1.8 } },
  necropolis: { parts: { c: '#e7b8ff', n: 30, vy: -0.12, vx: 0.06, s: 1.8, drift: 1 } },
  core:       { parts: { c: '#9fe8ff', n: 40, vy: -0.3, vx: 0, s: 1.8, square: 1 } },
  rift:       { parts: { c: '#ffb0ea', n: 50, vy: 0, vx: 0, s: 2, swirl: 1 } },
  // outer-ring sectors: path-traced plates; the painted fallback borrows a sibling scene
  causeway:    { base: 'harbor', parts: { c: '#9ffff0', n: 30, vy: -0.15, vx: 0.08, s: 1.6, drift: 1 } },
  verge:       { base: 'metro', parts: { c: '#e8ff9a', n: 40, vy: -0.08, vx: 0.05, s: 1.8, drift: 1 } },
  rim:         { base: 'foundry', parts: { c: '#ff9a3a', n: 60, vy: -0.7, vx: 0.15, s: 1.8 } },
  observatory: { base: 'spire', parts: { c: '#e2f0ff', n: 34, vy: 0.22, vx: 0.14, s: 1.5, drift: 1 } },
  throne:      { base: 'rift', parts: { c: '#d8a0ff', n: 40, vy: -0.2, vx: 0, s: 1.8, drift: 1 } },
  // event backdrops (tools/event_bg.py)
  ev_night:    { base: 'harbor', parts: { c: '#f2faff', n: 90, vy: 0.75, vx: 0.18, s: 1.7, drift: 1 } },
  ev_carnival: { base: 'metro', parts: { c: '#ffd27a', n: 46, vy: 0.3, vx: 0.12, s: 1.9, drift: 1, square: 1 } },
  ev_orchard:  { base: 'spire', parts: { c: '#fff0f8', n: 44, vy: -0.14, vx: 0.05, s: 2.1, drift: 1 } },
  ev_redtide:  { base: 'harbor', parts: { c: '#ff8a72', n: 44, vy: -0.4, vx: 0.05, s: 1.8, drift: 1 } },
};
// path-traced environment plates (tools/blender/envs.py -> dist/art/bg). Shown as CSS backgrounds,
// never drawn into a canvas, so a sandboxed host cannot taint anything.
const PHOTO_V = '1';
const PHOTO_BG = new Set(['hub', 'harbor', 'metro', 'foundry', 'cathedral', 'spire', 'necropolis', 'core', 'rift', 'causeway', 'verge', 'rim', 'observatory', 'throne', 'ev_night', 'ev_carnival', 'ev_orchard', 'ev_redtide']);
const PhotoReady = new Set();
const photoURL = kind => PHOTO_BG.has(kind) ? `art/bg/${kind}.webp?v=${PHOTO_V}` : '';
const sceneBase = kind => (SCENES[kind] && SCENES[kind].base) || kind;
const PHOTO_SHADE = 'radial-gradient(ellipse 80% 75% at 50% 48%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%)';
// vertical focus of each plate when a wide, short strip is cut from it (sector cards and banners)
const BAND_FOCUS_PHOTO = { hub: 0.5, harbor: 0.5, metro: 0.5, foundry: 0.5, cathedral: 0.42, spire: 0.48, necropolis: 0.45, core: 0.42, rift: 0.45,
  causeway: 0.5, verge: 0.5, rim: 0.45, observatory: 0.5, throne: 0.4 };
// bright daylight plates get a light veil so damage numbers and banners keep their contrast
const PHOTO_DIM = { harbor: 0.16, spire: 0.26, observatory: 0.06, throne: 0.14 };
function photoBgCSS(kind, pos) {
  const u = photoURL(kind);
  if (!u) return '';
  const d = PHOTO_DIM[kind] || 0;
  const veil = d ? `linear-gradient(rgba(6,8,12,${d}), rgba(6,8,12,${d})), ` : '';
  return `${veil}${PHOTO_SHADE}, url("${u}") ${pos || '50% 55%'} / cover no-repeat`;
}

/* ---------- paint helpers ---------- */
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
function skyGrad(ctx, w, h, stops) { const g = ctx.createLinearGradient(0, 0, 0, h); for (const [o, c] of stops) g.addColorStop(o, c); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
function blobA(ctx, x, y, r, hex, a, sy) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, sy || 1);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, hexA(hex, a)); g.addColorStop(1, hexA(hex, 0));
  ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
}
function cloudBank(ctx, R, cx, cy, wid, hgt, lit, dark, n, litBelow) {
  for (let i = 0; i < n; i++) {
    const x = cx + (R() - 0.5) * wid, y = cy + (R() - 0.5) * hgt * 0.7, r = hgt * (0.55 + R() * 0.9);
    ctx.save(); ctx.translate(x, y); ctx.scale(1.9, 0.7);
    const g = ctx.createRadialGradient(0, litBelow ? r * 0.35 : -r * 0.35, 0, 0, 0, r);
    g.addColorStop(0, hexA(lit, 0.6)); g.addColorStop(0.5, hexA(dark, 0.4)); g.addColorStop(1, hexA(dark, 0));
    ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
  }
}
function rays(ctx, x, y, len, a0, a1, n, hex, a, R) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = a0 + (a1 - a0) * (n === 1 ? 0.5 : i / (n - 1)) + (R() - 0.5) * 0.05, wd = 0.02 + R() * 0.05;
    const g = ctx.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    g.addColorStop(0, hexA(hex, a * (0.5 + R() * 0.5))); g.addColorStop(1, hexA(hex, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang - wd) * len, y + Math.sin(ang - wd) * len);
    ctx.lineTo(x + Math.cos(ang + wd) * len, y + Math.sin(ang + wd) * len);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function fogBand(ctx, w, y, hh, hex, a) { const g = ctx.createLinearGradient(0, y - hh, 0, y + hh); g.addColorStop(0, hexA(hex, 0)); g.addColorStop(0.5, hexA(hex, a)); g.addColorStop(1, hexA(hex, 0)); ctx.fillStyle = g; ctx.fillRect(0, y - hh, w, hh * 2); }
function starField(ctx, R, w, h, n, a) {
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h, s = R() < 0.08 ? 1.6 : 0.8;
    ctx.fillStyle = `rgba(255,255,255,${(a || 0.8) * (0.3 + R() * 0.7)})`;
    ctx.fillRect(x, y, s, s);
    if (s > 1 && R() < 0.5) { ctx.fillRect(x - 3, y + 0.3, 7, 0.6); ctx.fillRect(x + 0.3, y - 3, 0.6, 7); }
  }
}
let NOISE_TILE = null;
function grain(ctx, w, h, a) {
  if (!NOISE_TILE) {
    NOISE_TILE = document.createElement('canvas'); NOISE_TILE.width = NOISE_TILE.height = 96;
    const nx = NOISE_TILE.getContext('2d'), id = nx.createImageData(96, 96);
    for (let i = 0; i < id.data.length; i += 4) { const v = 96 + Math.random() * 64; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    nx.putImageData(id, 0, 0);
  }
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(NOISE_TILE, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore();
}
function vignette(ctx, w, h, a) { const g = ctx.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.3, w / 2, h * 0.5, Math.max(w, h) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
function grade(ctx, w, h, col, mode, a) { ctx.save(); ctx.globalCompositeOperation = mode; ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(0, 0, w, h); ctx.restore(); }
function poly(ctx, pts, fill) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }

function building(ctx, R, x, base, bw, bh, col, o) {
  o = o || {};
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(x, base);
  if (o.ruined && R() < 0.65) {
    const steps = 3 + Math.floor(R() * 3);
    ctx.lineTo(x, base - bh * (0.75 + R() * 0.25));
    for (let k = 1; k <= steps; k++) ctx.lineTo(x + bw * k / steps, base - bh * (0.5 + R() * 0.5));
  } else {
    ctx.lineTo(x, base - bh);
    if (o.roof === 'spire') { ctx.lineTo(x + bw / 2, base - bh - bw * 1.4); }
    else if (o.roof === 'dome') { ctx.quadraticCurveTo(x + bw / 2, base - bh - bw * 0.7, x + bw, base - bh); }
    ctx.lineTo(x + bw, base - bh);
  }
  ctx.lineTo(x + bw, base); ctx.closePath(); ctx.fill();
  if (o.win) {
    const ws = o.ws || 2;
    for (let yy = base - bh * 0.92; yy < base - ws * 2; yy += ws * 2.4) for (let xx = x + ws; xx < x + bw - ws * 1.5; xx += ws * 2.2) {
      const r = R();
      if (r < (o.lit || 0.18)) { ctx.fillStyle = o.win; ctx.fillRect(xx, yy, ws, ws * 1.2); }
      else if (r < 0.55) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(xx, yy, ws, ws * 1.2); }
    }
  }
  if (o.rim) { ctx.fillStyle = o.rim; ctx.fillRect(o.rimLeft ? x : x + bw - Math.max(1, bw * 0.06), base - bh, Math.max(1, bw * 0.06), bh); }
  if (o.vines) { ctx.strokeStyle = o.vines; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { const vx = x + R() * bw; ctx.beginPath(); ctx.moveTo(vx, base - bh * (0.6 + R() * 0.4)); ctx.quadraticCurveTo(vx + (R() - 0.5) * 8, base - bh * 0.3, vx + (R() - 0.5) * 6, base); ctx.stroke(); } }
}
function skyline(ctx, R, w, base, minW, maxW, minH, maxH, col, o) {
  let x = -maxW * R();
  while (x < w) { const bw = minW + R() * (maxW - minW), bh = minH + R() * (maxH - minH); building(ctx, R, x, base, bw, bh, col, o); x += bw + R() * minW * 0.3; }
}

/* ---------- detailed props ---------- */
function crane(ctx, x, base, H, dir, u, col, rim) {
  ctx.save();
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round';
  const top = base - H, legW = 7 * u;
  ctx.lineWidth = 1.6 * u;
  ctx.beginPath(); ctx.moveTo(x - legW, base); ctx.lineTo(x - legW * 0.35, top); ctx.moveTo(x + legW, base); ctx.lineTo(x + legW * 0.35, top); ctx.stroke();
  ctx.lineWidth = 0.6 * u;
  ctx.beginPath();
  for (let k = 0; k < 9; k++) { const y0 = base - H * k / 9, y1 = base - H * (k + 1) / 9, l0 = legW * (1 - 0.65 * k / 9), l1 = legW * (1 - 0.65 * (k + 1) / 9); ctx.moveTo(x - l0, y0); ctx.lineTo(x + l1, y1); ctx.moveTo(x + l0, y0); ctx.lineTo(x - l1, y1); ctx.moveTo(x - l1, y1); ctx.lineTo(x + l1, y1); }
  ctx.stroke();
  // boom & counter-jib trusses
  const bl = 34 * u, cj = 10 * u, bh = 2.4 * u;
  ctx.lineWidth = 0.9 * u;
  ctx.beginPath(); ctx.moveTo(x - dir * cj, top); ctx.lineTo(x + dir * bl, top); ctx.moveTo(x - dir * cj, top + bh); ctx.lineTo(x + dir * bl, top + bh); ctx.stroke();
  ctx.lineWidth = 0.45 * u; ctx.beginPath();
  for (let k = -cj; k < bl; k += 2.2 * u) { ctx.moveTo(x + dir * k, top); ctx.lineTo(x + dir * (k + 2.2 * u), top + bh); }
  ctx.stroke();
  ctx.fillRect(x - dir * cj - (dir > 0 ? 0 : 4 * u), top - 1 * u, 4 * u, 5 * u);
  ctx.fillRect(x - 3 * u, top - 5 * u, 6 * u, 5 * u);
  ctx.lineWidth = 0.35 * u; ctx.beginPath(); ctx.moveTo(x, top - 5 * u); ctx.lineTo(x + dir * bl * 0.9, top); ctx.moveTo(x, top - 5 * u); ctx.lineTo(x - dir * cj, top); ctx.stroke();
  // hook
  const hx = x + dir * bl * 0.72;
  ctx.beginPath(); ctx.moveTo(hx, top + bh); ctx.lineTo(hx, top + H * 0.42); ctx.stroke();
  ctx.lineWidth = 0.8 * u; ctx.beginPath(); ctx.arc(hx, top + H * 0.42 + 1.4 * u, 1.4 * u, -Math.PI / 2, Math.PI * 0.9); ctx.stroke();
  if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = 0.5 * u; ctx.beginPath(); ctx.moveTo(x + legW * 0.35 * Math.sign(dir || 1), top); ctx.lineTo(x + legW * Math.sign(dir || 1), base); ctx.moveTo(x, top - 5 * u); ctx.lineTo(x + dir * bl, top); ctx.stroke(); }
  ctx.restore();
}
function containers(ctx, R, x, base, cols, rows, u, pal, rim) {
  const cw = 13 * u, ch = 5.2 * u;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (r > 0 && R() < 0.3) continue;
    const cx = x + c * (cw + 0.4 * u) + (r % 2) * 2 * u, cy = base - (r + 1) * ch;
    const col = pal[Math.floor(R() * pal.length)];
    ctx.fillStyle = col; ctx.fillRect(cx, cy, cw, ch - 0.3 * u);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; for (let k = cx + u; k < cx + cw - 0.5 * u; k += 0.9 * u) ctx.fillRect(k, cy + 0.4 * u, 0.3 * u, ch - 1.2 * u);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(cx, cy, cw, 0.35 * u);
    const g = ctx.createLinearGradient(0, cy, 0, cy + ch); g.addColorStop(0, 'rgba(120,50,20,0)'); g.addColorStop(1, 'rgba(120,50,20,0.45)'); ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, ch - 0.3 * u);
    if (rim) { ctx.fillStyle = rim; ctx.fillRect(cx + cw - 0.4 * u, cy, 0.4 * u, ch - 0.3 * u); }
  }
}
function water(ctx, R, w, top, bot, cTop, cBot, glowX, glowHex) {
  const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, cTop); g.addColorStop(1, cBot);
  ctx.fillStyle = g; ctx.fillRect(0, top, w, bot - top);
  for (let i = 0; i < 160; i++) {
    const t = Math.pow(R(), 1.6), y = top + t * (bot - top), len = 4 + t * 34;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.1 * (1 - t)})`;
    ctx.fillRect(R() * w, y, len, Math.max(0.6, t * 1.6));
  }
  if (glowHex) {
    for (let i = 0; i < 70; i++) {
      const t = R(), y = top + t * (bot - top), spread = 6 + t * w * 0.18;
      ctx.fillStyle = hexA(glowHex, 0.25 + 0.5 * (1 - t) * R());
      ctx.fillRect(glowX + (R() - 0.5) * spread, y, 3 + t * 22, Math.max(0.8, t * 2.2));
    }
  }
}
function deadTree(ctx, R, x, base, len, ang, depth, col, wd) {
  if (depth <= 0 || len < 2) return;
  const x2 = x + Math.cos(ang) * len, y2 = base + Math.sin(ang) * len;
  ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo((x + x2) / 2 + (R() - 0.5) * len * 0.3, (base + y2) / 2, x2, y2); ctx.stroke();
  const n = 2 + (R() < 0.4 ? 1 : 0);
  for (let i = 0; i < n; i++) deadTree(ctx, R, x2, y2, len * (0.6 + R() * 0.2), ang + (R() - 0.5) * 1.3, depth - 1, col, wd * 0.62);
}
function gothicArch(ctx, cx, base, aw, ah, thick, col, inner) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(cx - aw / 2 - thick, base);
  ctx.lineTo(cx - aw / 2 - thick, base - ah * 0.6);
  ctx.quadraticCurveTo(cx - aw / 2 - thick, base - ah - thick * 1.5, cx, base - ah - thick * 1.6);
  ctx.quadraticCurveTo(cx + aw / 2 + thick, base - ah - thick * 1.5, cx + aw / 2 + thick, base - ah * 0.6);
  ctx.lineTo(cx + aw / 2 + thick, base);
  ctx.lineTo(cx + aw / 2, base);
  ctx.lineTo(cx + aw / 2, base - ah * 0.6);
  ctx.quadraticCurveTo(cx + aw / 2, base - ah, cx, base - ah - thick * 0.2);
  ctx.quadraticCurveTo(cx - aw / 2, base - ah, cx - aw / 2, base - ah * 0.6);
  ctx.lineTo(cx - aw / 2, base);
  ctx.closePath(); ctx.fill();
  if (inner) { ctx.fillStyle = inner; ctx.beginPath(); ctx.moveTo(cx - aw / 2, base); ctx.lineTo(cx - aw / 2, base - ah * 0.6); ctx.quadraticCurveTo(cx - aw / 2, base - ah, cx, base - ah - thick * 0.2); ctx.quadraticCurveTo(cx + aw / 2, base - ah, cx + aw / 2, base - ah * 0.6); ctx.lineTo(cx + aw / 2, base); ctx.closePath(); ctx.fill(); }
}
function column(ctx, x, top, base, wd, col, hi, sh) {
  const g = ctx.createLinearGradient(x - wd / 2, 0, x + wd / 2, 0);
  g.addColorStop(0, sh); g.addColorStop(0.35, hi); g.addColorStop(0.7, col); g.addColorStop(1, sh);
  ctx.fillStyle = g; ctx.fillRect(x - wd / 2, top, wd, base - top);
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let k = -2; k <= 2; k++) ctx.fillRect(x + k * wd * 0.18 - 0.4, top, 0.8, base - top);
  ctx.fillStyle = hi; ctx.fillRect(x - wd * 0.7, top - wd * 0.35, wd * 1.4, wd * 0.35); ctx.fillRect(x - wd * 0.62, base - wd * 0.3, wd * 1.24, wd * 0.3);
  ctx.fillStyle = sh; ctx.fillRect(x - wd * 0.8, top - wd * 0.5, wd * 1.6, wd * 0.18); ctx.fillRect(x - wd * 0.72, base, wd * 1.44, wd * 0.2);
}
function perspFloor(ctx, w, h, hz, vx, rows, cols, ca, cb, line) {
  for (let r = 0; r < rows; r++) {
    const t0 = Math.pow(r / rows, 2.2), t1 = Math.pow((r + 1) / rows, 2.2);
    const y0 = hz + (h - hz) * t0, y1 = hz + (h - hz) * t1;
    for (let c = -cols; c < cols; c++) {
      const xa0 = vx + (c / cols) * w * 1.6 * t0, xb0 = vx + ((c + 1) / cols) * w * 1.6 * t0;
      const xa1 = vx + (c / cols) * w * 1.6 * t1, xb1 = vx + ((c + 1) / cols) * w * 1.6 * t1;
      poly(ctx, [[xa0, y0], [xb0, y0], [xb1, y1], [xa1, y1]], (r + c) % 2 ? ca : cb);
    }
    if (line) { ctx.fillStyle = line; ctx.fillRect(0, y1, w, Math.max(0.5, t1 * 1.5)); }
  }
}
function lantern(ctx, x, y, u, hex) {
  blobA(ctx, x, y, 12 * u, hex, 0.55);
  ctx.fillStyle = '#120c14'; ctx.fillRect(x - 1.2 * u, y - 2.6 * u, 2.4 * u, 0.6 * u); ctx.fillRect(x - 1.4 * u, y + 2 * u, 2.8 * u, 0.7 * u);
  ctx.fillStyle = hexA(hex, 0.95); ctx.fillRect(x - 1 * u, y - 2 * u, 2 * u, 4 * u);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 0.3 * u, y - 1 * u, 0.6 * u, 1.6 * u);
  ctx.fillStyle = '#120c14'; ctx.fillRect(x - 0.15 * u, y - 5 * u, 0.3 * u, 2.4 * u);
}
function vine(ctx, R, x, y0, y1, u, col, leaf) {
  ctx.strokeStyle = col; ctx.lineWidth = 0.5 * u; ctx.beginPath(); ctx.moveTo(x, y0);
  const sway = (R() - 0.5) * 6 * u; ctx.bezierCurveTo(x + sway, y0 + (y1 - y0) * 0.3, x - sway, y0 + (y1 - y0) * 0.7, x + sway * 0.4, y1); ctx.stroke();
  ctx.fillStyle = leaf;
  for (let t = 0.1; t < 1; t += 0.12) { const yy = y0 + (y1 - y0) * t, xx = x + Math.sin(t * 6) * sway * 0.4; ctx.beginPath(); ctx.ellipse(xx + (t * 10 % 2 ? 1.2 : -1.2) * u, yy, 1.4 * u, 0.7 * u, (t * 10 % 2 ? 0.6 : -0.6), 0, TAU); ctx.fill(); }
}

/* ---------- the scenes ---------- */
const PAINT = {};
PAINT.harbor = (ctx, w, h, R) => {
  const u = w / 100, hz = h * 0.56, sx = w * 0.7;
  skyGrad(ctx, w, hz + 4, [[0, '#0b1729'], [0.4, '#2b3d58'], [0.72, '#8a6158'], [0.9, '#e2925a'], [1, '#ffc27f']]);
  starField(ctx, R, w, hz * 0.35, 40, 0.6);
  blobA(ctx, sx, hz - 6 * u, 48 * u, '#ffae6a', 0.5);
  RL.clouds(ctx, 0, 0, w, hz, { seed: 11, cover: 0.46, freq: 3.4, sunX: sx, sunY: hz - 6 * u, lit: [255, 196, 150], dark: [58, 52, 78], glow: [255, 170, 100], alpha: 0.92 });
  blobA(ctx, sx, hz - 6 * u, 14 * u, '#ffe0a8', 0.95);
  ctx.fillStyle = '#fff1cc'; ctx.beginPath(); ctx.arc(sx, hz - 6 * u, 5.5 * u, 0, TAU); ctx.fill();
  rays(ctx, sx, hz - 6 * u, h * 0.6, -Math.PI * 0.95, -Math.PI * 0.05, 14, '#ffcf98', 0.12, R);
  RL.ridge(ctx, w, hz - 6 * u, 16 * u, 'rgba(120,96,118,0.9)', 'rgba(200,140,120,0.9)', 21, 2.4, 'rgba(255,200,150,0.6)');
  RL.ridge(ctx, w, hz - 1 * u, 9 * u, 'rgba(78,70,96,0.95)', 'rgba(150,110,110,0.95)', 34, 3.4, 'rgba(255,190,140,0.5)');
  fogBand(ctx, w, hz - 4 * u, 6 * u, '#f3b088', 0.35);
  skyline(ctx, R, w, hz + 1, 3 * u, 9 * u, 4 * u, 30 * u, '#3e4560', { ruined: 1, win: 'rgba(255,196,120,0.6)', ws: 0.7 * u, lit: 0.12 });
  fogBand(ctx, w, hz - 2 * u, 7 * u, '#f0a878', 0.45);
  skyline(ctx, R, w, hz + 2, 5 * u, 12 * u, 3 * u, 14 * u, '#262838', { ruined: 1, win: 'rgba(255,190,110,0.7)', ws: 0.8 * u, lit: 0.1, rim: 'rgba(255,170,100,0.55)', rimLeft: 0 });
  // wrecked hull
  ctx.save(); ctx.translate(w * 0.36, hz + 3 * u); ctx.rotate(-0.08);
  poly(ctx, [[-16 * u, 0], [-12 * u, -9 * u], [14 * u, -11 * u], [20 * u, -6 * u], [18 * u, 2 * u]], '#2b1f1d');
  ctx.fillStyle = 'rgba(255,170,90,0.35)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(-9 * u + k * 4.2 * u, -5.5 * u, 0.7 * u, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(150,60,30,0.5)'; ctx.fillRect(-12 * u, -9 * u, 30 * u, 1.2 * u);
  ctx.restore();
  crane(ctx, w * 0.15, hz + 3 * u, 40 * u, 1, u, '#1d1416', 'rgba(255,160,90,0.7)');
  crane(ctx, w * 0.9, hz + 3 * u, 34 * u, -1, u, '#1d1416', 'rgba(255,160,90,0.7)');
  containers(ctx, R, -2 * u, hz + 3 * u, 2, 3, u, ['#7a2f22', '#2e5a5c', '#86662a', '#3a4868', '#5a2a3a'], 'rgba(255,170,100,0.5)');
  containers(ctx, R, 72 * u, hz + 3 * u, 3, 2, u, ['#7a2f22', '#2e5a5c', '#86662a', '#3a4868'], 'rgba(255,170,100,0.5)');
  water(ctx, R, w, hz + 3 * u, h * 0.8, '#3a3a52', '#0b1520', sx, '#ffc890');
  RL.reflect(ctx, w, hz + 3 * u, h * 0.8, 0.5, 2.2 * u, 1.2);
  // pier (near) with planks, bollards, rope & puddles
  const pt = h * 0.8;
  for (let y = pt, k = 0; y < h; k++) { const ph = (h - pt) * 0.06 + k * 1.2 * u; ctx.fillStyle = k % 2 ? '#3a2a22' : '#33241d'; ctx.fillRect(0, y, w, ph); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, y + ph - 0.6, w, 0.8); ctx.fillStyle = 'rgba(255,190,130,0.12)'; ctx.fillRect(0, y, w, 0.6); for (let x = (k * 7) % 13 * u; x < w; x += 18 * u) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x, y, 0.5 * u, ph); ctx.fillStyle = 'rgba(200,190,170,0.5)'; ctx.fillRect(x + 1.4 * u, y + ph * 0.4, 0.5 * u, 0.5 * u); } y += ph; }
  ctx.fillStyle = 'rgba(255,200,140,0.18)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(R() * w, pt + 3 * u + R() * (h - pt - 6 * u), 6 * u + R() * 6 * u, 1.2 * u, 0, 0, TAU); ctx.fill(); }
  for (const bx of [9 * u, 91 * u]) { ctx.fillStyle = '#1c1414'; ctx.fillRect(bx - 2.2 * u, pt - 3 * u, 4.4 * u, 6 * u); ctx.beginPath(); ctx.ellipse(bx, pt - 3 * u, 3 * u, 1.1 * u, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,170,100,0.5)'; ctx.fillRect(bx + 1.6 * u, pt - 3 * u, 0.6 * u, 6 * u); }
  ctx.strokeStyle = '#6b5240'; ctx.lineWidth = 0.8 * u; ctx.beginPath(); ctx.moveTo(9 * u, pt - 2 * u); ctx.quadraticCurveTo(30 * u, pt + 2 * u, 46 * u, pt - 1 * u); ctx.stroke();
  fogBand(ctx, w, pt - 1 * u, 5 * u, '#c88a70', 0.25);
  grade(ctx, w, h, '#ff9a5a', 'soft-light', 0.12);
};

PAINT.metro = (ctx, w, h, R) => {
  const u = w / 100, vx = w * 0.5, vy = h * 0.47;
  skyGrad(ctx, w, h, [[0, '#050c08'], [0.5, '#0d1f16'], [1, '#08120c']]);
  // tunnel light at the end + receding arches
  blobA(ctx, vx, vy, 40 * u, '#c9ffd0', 0.35);
  for (let k = 12; k >= 0; k--) {
    const s = 0.12 + k * 0.075, aw = w * s * 1.2, ah = h * s * 0.75;
    ctx.strokeStyle = k % 2 ? '#1c3a28' : '#16301f'; ctx.lineWidth = Math.max(1, s * 9 * u);
    ctx.beginPath(); ctx.moveTo(vx - aw / 2, vy + ah * 0.6); ctx.lineTo(vx - aw / 2, vy); ctx.quadraticCurveTo(vx - aw / 2, vy - ah * 0.9, vx, vy - ah * 0.95); ctx.quadraticCurveTo(vx + aw / 2, vy - ah * 0.9, vx + aw / 2, vy); ctx.lineTo(vx + aw / 2, vy + ah * 0.6); ctx.stroke();
  }
  blobA(ctx, vx, vy, 8 * u, '#f4fff0', 0.9);
  // side walls tiled in perspective
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 0 : w, xin = vx + side * w * 0.12;
    poly(ctx, [[x0, -1], [xin, vy - h * 0.12], [xin, vy + h * 0.1], [x0, h * 0.78]], '#183326');
    for (let k = 0; k < 14; k++) { const t = k / 14; const xa = lerp(x0, xin, Math.pow(t, 0.7)); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(xa, lerp(0, vy - h * 0.12, Math.pow(t, 0.7)), Math.max(0.6, (1 - t) * 1.2 * u), lerp(h * 0.78, vy + h * 0.1, Math.pow(t, 0.7)) - lerp(0, vy - h * 0.12, Math.pow(t, 0.7))); }
    for (let r = 0; r < 18; r++) { const ty = r / 18; ctx.strokeStyle = 'rgba(160,220,180,0.08)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x0, ty * h * 0.78); ctx.lineTo(xin, lerp(vy - h * 0.12, vy + h * 0.1, ty)); ctx.stroke(); }
    // posters & grime
    for (let k = 0; k < 2; k++) { const t = 0.25 + k * 0.3, px = lerp(x0, xin, t), py = lerp(h * 0.2, vy - 2 * u, t), ps = (1 - t) * 14 * u; ctx.fillStyle = ['#5a3a2a', '#2a3a5a', '#5a5a2a'][(k + (side > 0 ? 1 : 0)) % 3]; ctx.fillRect(px - (side < 0 ? 0 : ps), py, ps, ps * 1.3); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(px - (side < 0 ? 0 : ps) + ps * 0.15, py + ps * 0.15, ps * 0.7, ps * 0.15); }
    for (let k = 0; k < 6; k++) blobA(ctx, lerp(x0, xin, R() * 0.8), R() * h * 0.7, 6 * u, '#000000', 0.35);
  }
  // ceiling cracks & light shafts
  rays(ctx, w * 0.32, 0, h * 0.9, Math.PI * 0.42, Math.PI * 0.5, 3, '#d8ffd8', 0.22, R);
  rays(ctx, w * 0.7, 0, h * 0.9, Math.PI * 0.5, Math.PI * 0.58, 3, '#d8ffd8', 0.18, R);
  ctx.strokeStyle = 'rgba(200,255,200,0.35)'; ctx.lineWidth = 0.8; for (const cx of [32, 70]) { ctx.beginPath(); ctx.moveTo(cx * u - 4 * u, 0); ctx.lineTo(cx * u, 2 * u); ctx.lineTo(cx * u + 3 * u, 1 * u); ctx.stroke(); }
  // floor: platforms + tracks converging
  poly(ctx, [[0, h * 0.78], [vx - w * 0.12, vy + h * 0.1], [vx + w * 0.12, vy + h * 0.1], [w, h * 0.78], [w, h], [0, h]], '#0c1a12');
  for (const side of [-1, 1]) {
    const edgeNear = vx + side * w * 0.3, edgeFar = vx + side * w * 0.05;
    poly(ctx, [[side < 0 ? 0 : w, h * 0.78], [side < 0 ? vx - w * 0.12 : vx + w * 0.12, vy + h * 0.1], [edgeFar, vy + h * 0.1], [edgeNear, h]], '#2a3a2e');
    ctx.strokeStyle = '#d4b23a'; ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.moveTo(edgeFar, vy + h * 0.1); ctx.lineTo(edgeNear - side * 2 * u, h); ctx.stroke();
  }
  for (let k = 0; k < 22; k++) { const t = Math.pow(k / 22, 1.8), y = lerp(vy + h * 0.1, h, t), hw = lerp(w * 0.05, w * 0.3, t); ctx.fillStyle = '#2a1e16'; ctx.fillRect(vx - hw * 0.8, y, hw * 1.6, Math.max(1, t * 2.4 * u)); }
  ctx.strokeStyle = '#9aa3a0'; ctx.lineWidth = 1.2; for (const k of [-0.45, 0.45]) { ctx.beginPath(); ctx.moveTo(vx + k * w * 0.05 * 2, vy + h * 0.1); ctx.lineTo(vx + k * w * 0.5, h); ctx.stroke(); }
  // pillars receding with lamps
  for (const side of [-1, 1]) for (let k = 0; k < 5; k++) {
    const t = 1 - k / 5, x = vx + side * lerp(w * 0.1, w * 0.42, t), top = lerp(vy - h * 0.1, h * 0.05, t), base = lerp(vy + h * 0.1, h * 0.86, t), pw = lerp(1.6 * u, 7 * u, t);
    column(ctx, x, top, base, pw, '#284234', '#3c5c48', '#14241a');
    if (k % 2 === 0) lantern(ctx, x - side * pw * 1.2, lerp(vy - 4 * u, h * 0.32, t), lerp(0.4, 1.2, t) * u, k === 0 ? '#c8ff9a' : '#eaffc0');
    ctx.fillStyle = 'rgba(90,150,70,0.45)'; for (let m = 0; m < 4; m++) { ctx.beginPath(); ctx.ellipse(x + (R() - 0.5) * pw, lerp(top, base, R()), pw * 0.5, pw * 0.25, 0, 0, TAU); ctx.fill(); }
  }
  // hanging vines
  for (let k = 0; k < 16; k++) vine(ctx, R, R() * w, -2, h * (0.1 + R() * 0.35), u, '#1e4a26', 'rgba(110,190,90,0.8)');
  // foreground ferns
  for (const side of [-1, 1]) for (let k = 0; k < 9; k++) {
    const bx = side < 0 ? 4 * u : 96 * u, by = h * 0.98, a = -Math.PI / 2 + side * (0.2 + k * 0.12);
    ctx.fillStyle = k % 2 ? '#2f6a2a' : '#3e7d32';
    const lp = new Path2D(); const L = 18 * u + R() * 10 * u; lp.moveTo(bx, by); lp.quadraticCurveTo(bx + Math.cos(a - 0.2) * L * 0.6, by + Math.sin(a - 0.2) * L * 0.6, bx + Math.cos(a) * L, by + Math.sin(a) * L); lp.quadraticCurveTo(bx + Math.cos(a + 0.2) * L * 0.6, by + Math.sin(a + 0.2) * L * 0.6, bx, by); ctx.fill(lp);
  }
  fogBand(ctx, w, h * 0.8, 8 * u, '#6fae7a', 0.18);
  grade(ctx, w, h, '#6aff9a', 'soft-light', 0.1);
};

PAINT.foundry = (ctx, w, h, R) => {
  const u = w / 100, hz = h * 0.62;
  skyGrad(ctx, w, h, [[0, '#120504'], [0.5, '#2e0e07'], [1, '#1a0805']]);
  // brick wall
  for (let y = 0, r = 0; y < hz; y += 2.6 * u, r++) for (let x = (r % 2) * -3 * u; x < w; x += 6 * u) { const v = 0.6 + R() * 0.4; ctx.fillStyle = `rgba(${Math.round(90 * v)},${Math.round(36 * v)},${Math.round(24 * v)},1)`; ctx.fillRect(x + 0.3, y + 0.3, 5.6 * u, 2.2 * u); }
  blobA(ctx, w * 0.5, hz, 70 * u, '#ff6a20', 0.35);
  // furnace mouths
  for (const [fx, fw] of [[w * 0.2, 22 * u], [w * 0.5, 30 * u], [w * 0.8, 22 * u]]) {
    const fh = fw * 0.9, base = hz - 2 * u;
    ctx.fillStyle = '#1a0a06'; ctx.beginPath(); ctx.moveTo(fx - fw / 2 - 2 * u, base); ctx.lineTo(fx - fw / 2 - 2 * u, base - fh * 0.55); ctx.quadraticCurveTo(fx, base - fh - 6 * u, fx + fw / 2 + 2 * u, base - fh * 0.55); ctx.lineTo(fx + fw / 2 + 2 * u, base); ctx.fill();
    const g = ctx.createRadialGradient(fx, base - fh * 0.3, 1, fx, base - fh * 0.3, fw * 0.7); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.35, '#ffb347'); g.addColorStop(0.75, '#e2501c'); g.addColorStop(1, '#5a1206');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx - fw / 2, base); ctx.lineTo(fx - fw / 2, base - fh * 0.55); ctx.quadraticCurveTo(fx, base - fh - 2 * u, fx + fw / 2, base - fh * 0.55); ctx.lineTo(fx + fw / 2, base); ctx.fill();
    for (let k = 0; k < 9; k++) { const a = Math.PI + k / 8 * Math.PI; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(fx + Math.cos(a) * fw * 0.5, base - fh * 0.55 + Math.sin(a) * fh * 0.45); ctx.lineTo(fx + Math.cos(a) * (fw * 0.5 + 2 * u), base - fh * 0.55 + Math.sin(a) * (fh * 0.45 + 2 * u)); ctx.stroke(); }
    blobA(ctx, fx, base - fh * 0.3, fw, '#ff8a3d', 0.35);
  }
  // big gears
  for (const [gx, gy, gr] of [[w * 0.08, h * 0.22, 14 * u], [w * 0.94, h * 0.16, 11 * u]]) {
    ctx.save(); ctx.translate(gx, gy); ctx.fillStyle = '#140806';
    ctx.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; const r = k % 2 ? gr : gr * 1.15; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a0f08'; ctx.beginPath(); ctx.arc(0, 0, gr * 0.75, 0, TAU); ctx.fill();
    ctx.fillStyle = '#140806'; for (let k = 0; k < 6; k++) { ctx.rotate(TAU / 6); ctx.fillRect(-gr * 0.08, 0, gr * 0.16, gr * 0.72); } ctx.beginPath(); ctx.arc(0, 0, gr * 0.2, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,140,60,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, gr * 1.1, -0.8, 0.6); ctx.stroke();
    ctx.restore();
  }
  // catwalk
  const cy = h * 0.3;
  ctx.fillStyle = '#1b0b07'; ctx.fillRect(0, cy, w, 2.2 * u);
  ctx.strokeStyle = '#1b0b07'; ctx.lineWidth = 0.6 * u; ctx.beginPath(); ctx.moveTo(0, cy - 4 * u); ctx.lineTo(w, cy - 4 * u); for (let x = 0; x < w; x += 5 * u) { ctx.moveTo(x, cy - 4 * u); ctx.lineTo(x, cy); } ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,70,0.4)'; ctx.fillRect(0, cy + 2.2 * u, w, 0.4 * u);
  // chains & hooks
  for (let k = 0; k < 6; k++) { const x = (8 + k * 17 + R() * 6) * u, len = (10 + R() * 22) * u; ctx.strokeStyle = '#2a120a'; ctx.lineWidth = 0.6 * u; for (let y = 0; y < len; y += 1.4 * u) { ctx.beginPath(); ctx.ellipse(x, y, 0.5 * u, 0.8 * u, 0, 0, TAU); ctx.stroke(); } ctx.lineWidth = 0.9 * u; ctx.beginPath(); ctx.arc(x, len + 1.5 * u, 1.5 * u, -Math.PI / 2, Math.PI * 0.9); ctx.stroke(); }
  // pipes
  for (const py of [h * 0.08, h * 0.44]) { const g = ctx.createLinearGradient(0, py, 0, py + 3.4 * u); g.addColorStop(0, '#5a2a18'); g.addColorStop(0.4, '#2a120a'); g.addColorStop(1, '#100604'); ctx.fillStyle = g; ctx.fillRect(0, py, w, 3.4 * u); ctx.fillStyle = '#0c0503'; for (let x = 6 * u; x < w; x += 22 * u) ctx.fillRect(x, py - 0.6 * u, 1.6 * u, 4.6 * u); }
  // ladle pouring
  ctx.save(); ctx.translate(w * 0.66, h * 0.36); ctx.rotate(0.5);
  ctx.fillStyle = '#1a0a06'; ctx.beginPath(); ctx.moveTo(-8 * u, -6 * u); ctx.lineTo(8 * u, -6 * u); ctx.lineTo(6 * u, 6 * u); ctx.lineTo(-6 * u, 6 * u); ctx.closePath(); ctx.fill();
  ctx.restore();
  const sg = ctx.createLinearGradient(0, h * 0.4, 0, hz + 6 * u); sg.addColorStop(0, '#fff2b0'); sg.addColorStop(1, '#ff7a2a');
  ctx.save(); ctx.shadowColor = '#ff8a3d'; ctx.shadowBlur = 14; ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(w * 0.7, h * 0.4); ctx.quadraticCurveTo(w * 0.74, h * 0.5, w * 0.72, hz + 6 * u); ctx.lineTo(w * 0.69, hz + 6 * u); ctx.quadraticCurveTo(w * 0.71, h * 0.5, w * 0.68, h * 0.41); ctx.fill(); ctx.restore();
  // floor plates + molten channel
  poly(ctx, [[0, hz], [w, hz], [w, h], [0, h]], '#1b0d08');
  perspFloor(ctx, w, h, hz, w * 0.5, 9, 7, '#24120b', '#1e0f09', 'rgba(255,140,60,0.12)');
  ctx.save(); ctx.shadowColor = '#ff7a2a'; ctx.shadowBlur = 20;
  const cg = ctx.createLinearGradient(0, hz, 0, h); cg.addColorStop(0, '#ffcf6b'); cg.addColorStop(1, '#ff5a1a');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(w * 0.69, hz + 4 * u); ctx.bezierCurveTo(w * 0.6, h * 0.75, w * 0.3, h * 0.8, w * 0.22, h); ctx.lineTo(w * 0.42, h); ctx.bezierCurveTo(w * 0.46, h * 0.82, w * 0.66, h * 0.74, w * 0.73, hz + 4 * u); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(60,15,5,0.6)'; ctx.lineWidth = 1; for (let k = 0; k < 14; k++) { const t = R(); ctx.beginPath(); ctx.arc(lerp(w * 0.68, w * 0.32, t), lerp(hz + 6 * u, h, t), 1 + t * 3, 0, TAU); ctx.stroke(); }
  // smoke
  for (let k = 0; k < 10; k++) blobA(ctx, R() * w, R() * h * 0.25, (10 + R() * 18) * u, '#120806', 0.55);
  ctx.fillStyle = '#ffd27a'; for (let k = 0; k < 40; k++) ctx.fillRect(R() * w, R() * h * 0.8, 1.2, 1.2);
  grade(ctx, w, h, '#ff7a2a', 'soft-light', 0.14);
};

PAINT.cathedral = (ctx, w, h, R) => {
  const u = w / 100, vx = w * 0.5, wl = h * 0.64;
  skyGrad(ctx, w, h, [[0, '#04091a'], [0.5, '#0b1f3e'], [1, '#050c1c']]);
  // rose window
  const rx = vx, ry = h * 0.22, rr = 17 * u;
  blobA(ctx, rx, ry, rr * 3, '#5a8cff', 0.35);
  ctx.fillStyle = '#0a1426'; ctx.beginPath(); ctx.arc(rx, ry, rr + 3 * u, 0, TAU); ctx.fill();
  const glass = ['#3a7bff', '#8a4dff', '#ffcf5a', '#2fd6c8', '#ff6a9a', '#5a9aff'];
  for (let k = 0; k < 12; k++) { const a0 = k / 12 * TAU, a1 = (k + 1) / 12 * TAU; ctx.fillStyle = glass[k % glass.length]; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.arc(rx, ry, rr, a0, a1); ctx.closePath(); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#0a1426'; ctx.lineWidth = 0.9 * u; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + Math.cos(a) * rr, ry + Math.sin(a) * rr); ctx.stroke(); }
  for (let k = 0; k < 12; k++) { const a = (k + 0.5) / 12 * TAU; ctx.beginPath(); ctx.arc(rx + Math.cos(a) * rr * 0.62, ry + Math.sin(a) * rr * 0.62, rr * 0.2, 0, TAU); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(rx, ry, rr * 0.3, 0, TAU); ctx.fillStyle = '#ffe9a0'; ctx.fill(); ctx.stroke();
  ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.arc(rx, ry, rr, 0, TAU); ctx.stroke();
  rays(ctx, rx, ry, h * 0.85, Math.PI * 0.32, Math.PI * 0.68, 9, '#9ac0ff', 0.13, R);
  // nave arches receding
  for (let k = 6; k >= 0; k--) {
    const t = k / 6, s = lerp(1, 0.25, t);
    for (const side of [-1, 1]) {
      const cx = vx + side * lerp(w * 0.38, w * 0.12, t), base = lerp(h * 0.9, wl - 2 * u, t), aw = 16 * u * s, ah = 34 * u * s;
      gothicArch(ctx, cx, base, aw, ah, 3 * u * s, k % 2 ? '#2c4270' : '#33497a', 'rgba(90,140,255,0.16)');
      ctx.strokeStyle = 'rgba(150,190,255,0.45)'; ctx.lineWidth = Math.max(0.6, 0.5 * u * s); ctx.beginPath(); ctx.moveTo(cx - side * (aw / 2 + 3 * u * s), base); ctx.lineTo(cx - side * (aw / 2 + 3 * u * s), base - ah * 0.6); ctx.stroke();
      column(ctx, cx - side * (aw / 2 + 3 * u * s), base - ah * 1.05, base, 3.2 * u * s, '#2c4270', '#5272b0', '#141e36');
    }
  }
  // vault ribs
  ctx.strokeStyle = 'rgba(40,70,120,0.7)'; ctx.lineWidth = 0.8 * u; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(0, h * (0.05 + k * 0.08)); ctx.quadraticCurveTo(vx, -h * 0.05 + k * h * 0.08, w, h * (0.05 + k * 0.08)); ctx.stroke(); }
  // chandeliers
  for (const cx of [w * 0.27, w * 0.73]) { ctx.strokeStyle = '#0a1222'; ctx.lineWidth = 0.4 * u; ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, h * 0.3); ctx.stroke(); ctx.lineWidth = 0.8 * u; ctx.beginPath(); ctx.ellipse(cx, h * 0.31, 6 * u, 1.6 * u, 0, 0, TAU); ctx.stroke(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, x = cx + Math.cos(a) * 6 * u, y = h * 0.31 + Math.sin(a) * 1.6 * u; blobA(ctx, x, y - 1.2 * u, 3 * u, '#ffd27a', 0.7); ctx.fillStyle = '#fff2c4'; ctx.fillRect(x - 0.25 * u, y - 1.6 * u, 0.5 * u, 1.2 * u); } }
  // flooded floor with reflections
  water(ctx, R, w, wl, h, '#13284a', '#050c18', vx, '#9ac0ff');
  RL.reflect(ctx, w, wl, h, 0.55, 1.6 * u, 1);
  for (let k = 0; k < 6; k++) { const x = R() * w, y = lerp(wl + 4 * u, h - 4 * u, R()); ctx.fillStyle = '#2a1d16'; ctx.save(); ctx.translate(x, y); ctx.rotate((R() - 0.5) * 0.4); ctx.fillRect(-6 * u, -0.8 * u, 12 * u, 1.6 * u); ctx.restore(); if (R() < 0.5) { blobA(ctx, x, y - 1.8 * u, 3 * u, '#ffd27a', 0.6); ctx.fillStyle = '#fff2c4'; ctx.fillRect(x - 0.3 * u, y - 2.4 * u, 0.6 * u, 1.4 * u); } }
  ctx.strokeStyle = 'rgba(160,200,255,0.25)'; ctx.lineWidth = 0.7; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.ellipse(R() * w, lerp(wl, h, R()), 4 * u + R() * 6 * u, 1 * u + R() * 1.4 * u, 0, 0, TAU); ctx.stroke(); }
  fogBand(ctx, w, wl, 6 * u, '#6a9aff', 0.2);
  grade(ctx, w, h, '#3a7bff', 'soft-light', 0.12);
};

PAINT.spire = (ctx, w, h, R) => {
  const u = w / 100, hz = h * 0.6, vx = w * 0.5;
  skyGrad(ctx, w, hz, [[0, '#6f97c9'], [0.45, '#c9d6e6'], [0.8, '#f6e3b8'], [1, '#fff4d8']]);
  rays(ctx, vx, -h * 0.05, h * 1.1, Math.PI * 0.18, Math.PI * 0.82, 16, '#fff3c8', 0.16, R);
  // volumetric clouds and a sea of clouds below the terrace
  RL.clouds(ctx, 0, 0, w, hz, { seed: 5, cover: 0.5, freq: 2.6, sunX: vx, sunY: -h * 0.05, lit: [255, 252, 244], dark: [176, 172, 196], glow: [255, 236, 190], alpha: 0.95 });
  RL.ridge(ctx, w, hz - 8 * u, 14 * u, 'rgba(170,176,206,0.85)', 'rgba(232,222,214,0.9)', 8, 2.2, 'rgba(255,250,230,0.8)');
  RL.clouds(ctx, 0, hz - 16 * u, w, 16 * u, { seed: 9, cover: 0.3, freq: 3, sunX: vx, sunY: -h, lit: [255, 250, 240], dark: [200, 196, 214], glow: [255, 240, 200], alpha: 0.9 });
  // floating islands far away
  for (const [ix, iy, s] of [[w * 0.18, hz * 0.62, 1], [w * 0.84, hz * 0.55, 0.8]]) { ctx.fillStyle = 'rgba(150,140,170,0.75)'; ctx.beginPath(); ctx.moveTo(ix - 8 * u * s, iy); ctx.lineTo(ix + 8 * u * s, iy); ctx.lineTo(ix + 2 * u * s, iy + 8 * u * s); ctx.lineTo(ix - 3 * u * s, iy + 6 * u * s); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(160,210,150,0.8)'; ctx.fillRect(ix - 8 * u * s, iy - 0.8 * u, 16 * u * s, 1 * u); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(ix + 4 * u * s, iy, 0.6 * u, 10 * u * s); }
  // crystal spire
  const sb = hz - 4 * u, st = h * 0.04;
  blobA(ctx, vx, st + 8 * u, 26 * u, '#fff6c8', 0.7);
  poly(ctx, [[vx, st], [vx + 7 * u, sb - 30 * u], [vx + 5 * u, sb], [vx - 5 * u, sb], [vx - 7 * u, sb - 30 * u]], '#f3e7c4');
  poly(ctx, [[vx, st], [vx + 7 * u, sb - 30 * u], [vx + 5 * u, sb], [vx, sb]], '#d9c49a');
  poly(ctx, [[vx, st], [vx - 2 * u, sb - 40 * u], [vx, sb]], 'rgba(255,255,255,0.6)');
  ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 0.6 * u; for (const k of [0.3, 0.5, 0.7]) { ctx.beginPath(); ctx.ellipse(vx, lerp(st, sb, k), 12 * u * (1 - k * 0.3), 2.4 * u, 0, 0, TAU); ctx.stroke(); }
  blobA(ctx, vx, st, 8 * u, '#ffffff', 0.95);
  // balustrade
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(0, hz - 3 * u, w, 1.2 * u); ctx.fillRect(0, hz - 0.4 * u, w, 0.8 * u);
  for (let x = 1 * u; x < w; x += 3 * u) { ctx.fillStyle = '#d8c8a4'; ctx.beginPath(); ctx.ellipse(x, hz - 1.6 * u, 0.8 * u, 1.4 * u, 0, 0, TAU); ctx.fill(); }
  // marble floor
  poly(ctx, [[0, hz], [w, hz], [w, h], [0, h]], '#efe4cc');
  perspFloor(ctx, w, h, hz, vx, 10, 6, '#f7efdc', '#d9c49a', 'rgba(180,140,60,0.35)');
  RL.reflect(ctx, w, hz, h, 0.3, 0.3 * u, 2);
  // columns both sides
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const t = 1 - k / 3, x = vx + side * lerp(w * 0.22, w * 0.46, t), base = lerp(hz + 2 * u, h * 0.98, t), top = lerp(hz - 26 * u, h * 0.02, t); column(ctx, x, top, base, lerp(2.4 * u, 8 * u, t), '#e9dcc0', '#fffaf0', '#b8a47a'); ctx.fillStyle = '#d9a43a'; ctx.fillRect(x - lerp(2.4, 8, t) * u * 0.75, top - lerp(2.4, 8, t) * u * 0.42, lerp(2.4, 8, t) * u * 1.5, lerp(2.4, 8, t) * u * 0.12); }
  // floating crystals & prism beam
  for (let k = 0; k < 8; k++) { const x = R() * w, y = R() * hz * 0.9, s = (1 + R() * 2) * u; poly(ctx, [[x, y - s * 2], [x + s, y], [x, y + s * 2], [x - s, y]], 'rgba(255,255,255,0.85)'); blobA(ctx, x, y, s * 5, '#fff3b0', 0.4); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const pg = ctx.createLinearGradient(0, h * 0.2, w, h * 0.7); ['#ff8ad855', '#ffd35a55', '#7be49555', '#67d4ff55', '#b07cff55'].forEach((c, i) => pg.addColorStop(i / 4, c)); ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(w * 0.62, 0); ctx.lineTo(w * 0.7, 0); ctx.lineTo(w * 0.2, h); ctx.lineTo(w * 0.06, h); ctx.closePath(); ctx.globalAlpha = 0.35; ctx.fill(); ctx.restore();
  grade(ctx, w, h, '#ffd27a', 'soft-light', 0.12);
};

PAINT.necropolis = (ctx, w, h, R) => {
  const u = w / 100, hz = h * 0.6;
  skyGrad(ctx, w, hz + 4, [[0, '#04020a'], [0.5, '#170b28'], [0.85, '#3a1a4e'], [1, '#5a2a66']]);
  starField(ctx, R, w, hz * 0.8, 120, 0.8);
  // eclipse
  const ex = w * 0.68, ey = h * 0.17, er = 9 * u;
  blobA(ctx, ex, ey, er * 6, '#c27bff', 0.35);
  RL.clouds(ctx, 0, hz * 0.1, w, hz * 0.85, { seed: 17, cover: 0.52, freq: 3, sunX: ex, sunY: ey, lit: [200, 150, 230], dark: [30, 16, 46], glow: [230, 170, 255], alpha: 0.85 });
  RL.ridge(ctx, w, hz - 10 * u, 18 * u, 'rgba(50,28,74,0.95)', 'rgba(90,50,110,0.95)', 41, 2.6, 'rgba(220,170,255,0.45)');
  rays(ctx, ex, ey, er * 5, 0, TAU, 24, '#f0c8ff', 0.2, R);
  blobA(ctx, ex, ey, er * 1.8, '#ffffff', 0.9);
  ctx.fillStyle = '#05020a'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#ffe8ff'; ctx.lineWidth = 0.6 * u; ctx.beginPath(); ctx.arc(ex, ey, er, 0, TAU); ctx.stroke();
  // far gothic city
  skyline(ctx, R, w, hz, 3 * u, 8 * u, 6 * u, 26 * u, '#241238', { roof: 'spire', win: 'rgba(200,120,255,0.55)', ws: 0.6 * u, lit: 0.1 });
  fogBand(ctx, w, hz - 4 * u, 8 * u, '#6a3a8a', 0.35);
  // mausoleums
  for (const [mx, mw, mh] of [[w * 0.12, 20 * u, 18 * u], [w * 0.82, 24 * u, 20 * u]]) {
    const base = hz + 6 * u;
    ctx.fillStyle = '#160c22'; ctx.fillRect(mx - mw / 2, base - mh, mw, mh);
    poly(ctx, [[mx - mw / 2 - 2 * u, base - mh], [mx, base - mh - mw * 0.35], [mx + mw / 2 + 2 * u, base - mh]], '#1c1030');
    for (let k = 0; k < 4; k++) column(ctx, mx - mw / 2 + mw * (k + 0.5) / 4, base - mh + 1 * u, base, 1.6 * u, '#2a1c40', '#3c2a5a', '#120a1c');
    ctx.fillStyle = 'rgba(190,120,255,0.35)'; ctx.fillRect(mx - 2 * u, base - mh * 0.5, 4 * u, mh * 0.5);
  }
  // dead trees & crows
  deadTree(ctx, R, w * 0.3, hz + 8 * u, 14 * u, -Math.PI / 2 - 0.1, 6, '#120a1a', 2.2 * u);
  deadTree(ctx, R, w * 0.62, hz + 7 * u, 11 * u, -Math.PI / 2 + 0.15, 5, '#150c1f', 1.8 * u);
  ctx.fillStyle = '#0a0610'; for (let k = 0; k < 5; k++) { const x = R() * w, y = R() * hz * 0.7; ctx.beginPath(); ctx.moveTo(x - 2 * u, y); ctx.quadraticCurveTo(x - 1 * u, y - 1 * u, x, y); ctx.quadraticCurveTo(x + 1 * u, y - 1 * u, x + 2 * u, y); ctx.lineTo(x, y + 0.6 * u); ctx.closePath(); ctx.fill(); }
  // ground + cobble path
  poly(ctx, [[0, hz + 4 * u], [w, hz + 4 * u], [w, h], [0, h]], '#0c0714');
  for (let k = 0; k < 140; k++) { const t = Math.pow(R(), 0.9), y = lerp(hz + 6 * u, h, t), hw = lerp(4 * u, 30 * u, t), x = w * 0.5 + (R() - 0.5) * hw * 2; ctx.fillStyle = `rgba(${60 + R() * 30},${40 + R() * 20},${80 + R() * 30},0.8)`; ctx.beginPath(); ctx.ellipse(x, y, lerp(0.6, 2.6, t) * u, lerp(0.3, 1.2, t) * u, 0, 0, TAU); ctx.fill(); }
  // iron fence
  ctx.strokeStyle = '#08050c'; ctx.lineWidth = 0.5 * u; ctx.beginPath(); ctx.moveTo(0, hz + 2 * u); ctx.lineTo(w, hz + 2 * u); ctx.moveTo(0, hz + 5 * u); ctx.lineTo(w, hz + 5 * u); for (let x = 1 * u; x < w; x += 2.6 * u) { ctx.moveTo(x, hz + 7 * u); ctx.lineTo(x, hz - 1 * u); } ctx.stroke();
  ctx.fillStyle = '#08050c'; for (let x = 1 * u; x < w; x += 2.6 * u) poly(ctx, [[x - 0.6 * u, hz - 1 * u], [x, hz - 2.6 * u], [x + 0.6 * u, hz - 1 * u]], '#08050c');
  // gravestones near
  for (let k = 0; k < 9; k++) {
    const t = 0.3 + R() * 0.7, x = R() * w, base = lerp(hz + 10 * u, h * 1.02, t), s = lerp(0.5, 1.5, t) * u, kind = Math.floor(R() * 4);
    if (Math.abs(x - w * 0.5) < 14 * u * t) continue;
    ctx.fillStyle = `rgb(${38 + R() * 14},${30 + R() * 10},${52 + R() * 16})`;
    if (kind === 0) { ctx.beginPath(); ctx.moveTo(x - 4 * s, base); ctx.lineTo(x - 4 * s, base - 8 * s); ctx.arc(x, base - 8 * s, 4 * s, Math.PI, 0); ctx.lineTo(x + 4 * s, base); ctx.fill(); }
    else if (kind === 1) { ctx.fillRect(x - 1 * s, base - 14 * s, 2 * s, 14 * s); ctx.fillRect(x - 4 * s, base - 11 * s, 8 * s, 2 * s); }
    else if (kind === 2) poly(ctx, [[x - 2.4 * s, base], [x - 1.6 * s, base - 14 * s], [x, base - 17 * s], [x + 1.6 * s, base - 14 * s], [x + 2.4 * s, base]], ctx.fillStyle);
    else { ctx.beginPath(); ctx.moveTo(x - 4 * s, base); ctx.lineTo(x - 4 * s, base - 6 * s); ctx.lineTo(x - 1 * s, base - 8 * s); ctx.lineTo(x + 2 * s, base - 5 * s); ctx.lineTo(x + 4 * s, base - 7 * s); ctx.lineTo(x + 4 * s, base); ctx.fill(); }
    ctx.fillStyle = 'rgba(200,150,255,0.25)'; ctx.fillRect(x + 2.6 * s, base - 8 * s, 0.6 * s, 8 * s);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - 2 * s, base - 6 * s, 4 * s, 0.5 * s); ctx.fillRect(x - 2 * s, base - 4.6 * s, 3 * s, 0.5 * s);
  }
  for (const [lx, ly, s] of [[w * 0.2, h * 0.74, 1], [w * 0.8, h * 0.72, 1.1], [w * 0.5, hz + 8 * u, 0.6]]) lantern(ctx, lx, ly, s * u, '#c27bff');
  fogBand(ctx, w, h * 0.8, 10 * u, '#8a5aa8', 0.25);
  fogBand(ctx, w, hz + 6 * u, 6 * u, '#8a5aa8', 0.3);
  grade(ctx, w, h, '#a86aff', 'soft-light', 0.12);
};

PAINT.core = (ctx, w, h, R) => {
  const u = w / 100, hz = h * 0.66, vx = w * 0.5;
  skyGrad(ctx, w, h, [[0, '#04040c'], [0.55, '#0e0a24'], [1, '#05040e']]);
  // hex wall
  const hr = 4 * u;
  ctx.lineWidth = 0.6;
  for (let row = 0, y = 0; y < hz; row++, y += hr * 1.5) for (let x = (row % 2) * hr * 0.87, c = 0; x < w + hr; x += hr * 1.74, c++) {
    const d = Math.hypot(x - vx, y - h * 0.35) / (w * 0.6);
    ctx.strokeStyle = `rgba(110,160,255,${Math.max(0.05, 0.35 - d * 0.35)})`;
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + Math.PI / 6; ctx.lineTo(x + Math.cos(a) * hr, y + Math.sin(a) * hr); } ctx.closePath(); ctx.stroke();
    if (R() < 0.04) { ctx.fillStyle = 'rgba(120,200,255,0.18)'; ctx.fill(); }
  }
  // giant helix
  blobA(ctx, vx, h * 0.35, 38 * u, '#7a5aff', 0.35);
  const top = h * 0.02, bot = hz + 2 * u;
  for (let pass = 0; pass < 2; pass++) for (let y = top; y < bot; y += 2.2 * u) {
    const ph = (y - top) / (14 * u), a = Math.sin(ph) * 12 * u, z = Math.cos(ph);
    if ((z > 0) !== (pass === 1)) continue;
    const xa = vx + a, xb = vx - a;
    if (Math.floor((y - top) / (2.2 * u)) % 3 === 0) { ctx.strokeStyle = `rgba(230,230,255,${0.25 + 0.2 * Math.abs(z)})`; ctx.lineWidth = 0.6 * u; ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke(); }
    blobA(ctx, xa, y, 3 * u, '#67d4ff', 0.6); blobA(ctx, xb, y, 3 * u, '#ff8ad8', 0.6);
    ctx.fillStyle = '#e8fbff'; ctx.beginPath(); ctx.arc(xa, y, (0.7 + 0.5 * Math.max(0, z)) * u, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe0f4'; ctx.beginPath(); ctx.arc(xb, y, (0.7 + 0.5 * Math.max(0, -z)) * u, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(160,220,255,0.55)'; ctx.lineWidth = 0.4 * u; ctx.setLineDash([2 * u, 1.4 * u]); for (const k of [0.25, 0.5]) { ctx.beginPath(); ctx.ellipse(vx, h * k, 22 * u, 4 * u, -0.1, 0, TAU); ctx.stroke(); } ctx.setLineDash([]);
  // vats
  for (const side of [-1, 1]) for (let k = 0; k < 2; k++) {
    const t = 1 - k * 0.45, x = vx + side * lerp(w * 0.26, w * 0.4, t), vw = lerp(6, 13, t) * u, vt = lerp(h * 0.24, h * 0.12, t), vb = lerp(hz + 1 * u, h * 0.9, t);
    ctx.fillStyle = '#1a1830'; ctx.fillRect(x - vw * 0.6, vt - vw * 0.4, vw * 1.2, vw * 0.4); ctx.fillRect(x - vw * 0.6, vb, vw * 1.2, vw * 0.4);
    const fg = ctx.createLinearGradient(x - vw / 2, 0, x + vw / 2, 0); fg.addColorStop(0, 'rgba(40,200,160,0.25)'); fg.addColorStop(0.4, 'rgba(90,255,200,0.55)'); fg.addColorStop(1, 'rgba(30,140,120,0.3)');
    ctx.fillStyle = fg; ctx.fillRect(x - vw / 2, vt, vw, vb - vt);
    ctx.fillStyle = 'rgba(8,20,24,0.8)'; ctx.beginPath(); ctx.ellipse(x, lerp(vt, vb, 0.5), vw * 0.24, vw * 0.4, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, lerp(vt, vb, 0.32), vw * 0.16, vw * 0.16, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(220,255,240,0.6)'; for (let m = 0; m < 6; m++) { ctx.beginPath(); ctx.arc(x + (R() - 0.5) * vw * 0.7, lerp(vt, vb, R()), 0.3 * u + R() * 0.4 * u, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - vw * 0.35, vt, vw * 0.08, vb - vt);
    blobA(ctx, x, vt, vw, '#5affc8', 0.35);
    ctx.fillStyle = '#ff5a6a'; ctx.fillRect(x - 0.4 * u, vb + vw * 0.12, 0.8 * u, 0.8 * u);
  }
  // cables
  ctx.strokeStyle = '#141228'; ctx.lineWidth = 1.2 * u; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(R() * w, 0); ctx.bezierCurveTo(R() * w, h * 0.3, R() * w, h * 0.2, R() * w, hz); ctx.stroke(); }
  // glossy floor with grid
  poly(ctx, [[0, hz], [w, hz], [w, h], [0, h]], '#07060f');
  ctx.strokeStyle = 'rgba(120,170,255,0.35)'; ctx.lineWidth = 0.7;
  for (let k = -12; k <= 12; k++) { ctx.beginPath(); ctx.moveTo(vx + k * 1.2 * u, hz); ctx.lineTo(vx + k * 12 * u, h); ctx.stroke(); }
  for (let k = 0; k < 10; k++) { const y = hz + (h - hz) * Math.pow(k / 10, 2); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.save(); ctx.globalAlpha = 0.22; ctx.translate(0, hz * 2); ctx.scale(1, -1); ctx.beginPath(); ctx.rect(0, hz - (h - hz), w, h - hz); ctx.clip(); blobA(ctx, vx, h * 0.5, 30 * u, '#7a5aff', 0.7); ctx.restore();
  for (let k = 0; k < 30; k++) { ctx.fillStyle = `rgba(160,230,255,${0.3 + R() * 0.5})`; ctx.fillRect(R() * w, R() * h, 1.4, 1.4); }
  grade(ctx, w, h, '#67d4ff', 'soft-light', 0.1);
};

PAINT.rift = (ctx, w, h, R) => {
  const u = w / 100, cx = w * 0.5, cy = h * 0.38;
  skyGrad(ctx, w, h, [[0, '#03020a'], [1, '#0a0418']]);
  starField(ctx, R, w, h, 160, 0.9);
  RL.nebula(ctx, w, h, 23, [[150, 40, 210], [255, 70, 170], [70, 190, 255]]);
  RL.nebula(ctx, w, h, 57, [[40, 20, 120], [120, 40, 200], [255, 120, 90]]);
  starField(ctx, R, w, h, 120, 1);
  // vortex arms
  ctx.save(); ctx.translate(cx, cy); ctx.globalCompositeOperation = 'lighter';
  for (let arm = 0; arm < 5; arm++) for (let k = 0; k < 60; k++) {
    const t = k / 60, a = arm / 5 * TAU + t * 5.5, r = t * 46 * u;
    ctx.fillStyle = `rgba(${200 + 55 * t},${80 + 120 * (1 - t)},${255},${0.25 * (1 - t)})`;
    ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.55, (1 + t * 4) * u, (0.6 + t * 2) * u, a, 0, TAU); ctx.fill();
  }
  ctx.restore();
  blobA(ctx, cx, cy, 16 * u, '#ffffff', 0.85); blobA(ctx, cx, cy, 34 * u, '#ff8ad8', 0.4);
  ctx.strokeStyle = 'rgba(255,200,255,0.6)'; ctx.lineWidth = 0.6 * u; ctx.beginPath(); ctx.ellipse(cx, cy, 30 * u, 7 * u, -0.2, 0, TAU); ctx.stroke();
  // floating rocks
  for (let k = 0; k < 7; k++) { const x = R() * w, y = lerp(h * 0.15, h * 0.9, R()), s = (2 + R() * 5) * u; ctx.fillStyle = '#1a1024'; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.4, y - s * 0.8); ctx.lineTo(x + s * 0.8, y - s * 0.5); ctx.lineTo(x + s, y + s * 0.3); ctx.lineTo(x, y + s * 0.9); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,140,230,0.6)'; ctx.lineWidth = 0.6; ctx.stroke(); }
  // lightning
  ctx.strokeStyle = 'rgba(230,200,255,0.8)'; ctx.lineWidth = 0.6 * u; ctx.shadowColor = '#ff8ad8'; ctx.shadowBlur = 8;
  for (let k = 0; k < 3; k++) { let x = cx, y = cy; ctx.beginPath(); ctx.moveTo(x, y); const a = R() * TAU; for (let s = 0; s < 7; s++) { x += Math.cos(a) * 5 * u + (R() - 0.5) * 6 * u; y += Math.sin(a) * 5 * u + (R() - 0.5) * 6 * u; ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.shadowBlur = 0;
  // platform at the bottom
  const pg = ctx.createLinearGradient(0, h * 0.82, 0, h); pg.addColorStop(0, '#1a0f26'); pg.addColorStop(1, '#07040c');
  ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(0, h * 0.86); ctx.quadraticCurveTo(w * 0.5, h * 0.8, w, h * 0.86); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
  ctx.strokeStyle = 'rgba(255,150,230,0.5)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, h * 0.86); ctx.quadraticCurveTo(w * 0.5, h * 0.8, w, h * 0.86); ctx.stroke();
  grade(ctx, w, h, '#ff5ad8', 'soft-light', 0.1);
};

PAINT.hub = (ctx, w, h, R) => {
  const u = Math.max(w, h * 0.6) / 100, hz = h * 0.68;
  skyGrad(ctx, w, hz + 4, [[0, '#070a18'], [0.4, '#1d2340'], [0.7, '#5a3a4a'], [0.9, '#c2724a'], [1, '#f0a660']]);
  starField(ctx, R, w, hz * 0.5, 160, 0.7);
  const mx = w * 0.72, my = hz * 0.32;
  blobA(ctx, mx, my, 30 * u, '#ffe2c0', 0.25); ctx.fillStyle = '#f6e6d0'; ctx.beginPath(); ctx.arc(mx, my, 7 * u, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(180,160,150,0.35)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(mx + (R() - 0.5) * 9 * u, my + (R() - 0.5) * 9 * u, (0.6 + R() * 1.6) * u, 0, TAU); ctx.fill(); }
  RL.clouds(ctx, 0, 0, w, hz, { seed: 29, cover: 0.48, freq: 3.2, sunX: w * 0.45, sunY: hz, lit: [255, 190, 150], dark: [44, 42, 70], glow: [255, 160, 110], alpha: 0.9 });
  RL.ridge(ctx, w, hz - 8 * u, 14 * u, 'rgba(90,70,100,0.9)', 'rgba(190,120,110,0.9)', 3, 2.2, 'rgba(255,190,140,0.55)');
  skyline(ctx, R, w, hz, 3 * u, 8 * u, 6 * u, 30 * u, '#2e3048', { ruined: 1, win: 'rgba(255,200,130,0.6)', ws: 0.6 * u, lit: 0.08 });
  fogBand(ctx, w, hz - 3 * u, 6 * u, '#e09a6a', 0.35);
  // the Ark Archive dome
  const dx = w * 0.5, db = hz + 2 * u;
  ctx.fillStyle = '#1a1a28'; ctx.beginPath(); ctx.moveTo(dx - 16 * u, db); ctx.quadraticCurveTo(dx, db - 26 * u, dx + 16 * u, db); ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.6)'; ctx.lineWidth = 0.5 * u; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(dx - 16 * u + k * 6.4 * u, db); ctx.quadraticCurveTo(dx - 16 * u + k * 6.4 * u, db - 20 * u + Math.abs(k - 2.5) * 4 * u, dx, db - 13 * u); ctx.stroke(); }
  blobA(ctx, dx, db - 14 * u, 12 * u, '#ffc870', 0.6);
  skyline(ctx, R, w, hz + 6 * u, 5 * u, 14 * u, 4 * u, 18 * u, '#151622', { ruined: 1, win: 'rgba(255,190,110,0.7)', ws: 0.7 * u, lit: 0.06, vines: 'rgba(60,110,60,0.6)' });
  poly(ctx, [[0, hz + 6 * u], [w, hz + 6 * u], [w, h], [0, h]], '#0a0b12');
  for (let k = 0; k < 40; k++) { const x = R() * w, y = lerp(hz + 8 * u, h, R()), s = (1 + R() * 3) * u; ctx.fillStyle = `rgba(${30 + R() * 20},${30 + R() * 20},${40 + R() * 20},1)`; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * 0.3, y - s * 0.7); ctx.lineTo(x + s, y - s * 0.2); ctx.lineTo(x + s * 0.6, y + s * 0.4); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#0d0f16'; for (let k = 0; k < 4; k++) { const x = R() * w; ctx.beginPath(); ctx.moveTo(x - 4 * u, h); ctx.lineTo(x - 3 * u, h * 0.85); ctx.lineTo(x + 3 * u, h * 0.8); ctx.lineTo(x + 5 * u, h); ctx.fill(); }
  fogBand(ctx, w, hz + 8 * u, 6 * u, '#7a5a6a', 0.3);
  grade(ctx, w, h, '#ff9a5a', 'soft-light', 0.08);
};

/* paint a whole scene with finishing layers */
function drawBackdrop(ctx, w, h, kind, seed) {
  kind = sceneBase(kind);
  const R = mulberry32((seed || 0) ^ hashStr(kind));
  ctx.save();
  (PAINT[kind] || PAINT.hub)(ctx, w, h, R);
  ctx.restore();
  try {
    RL.grit(ctx, w, h, 7, 0.22, h * 0.45);
    const BL = { spire: [0.93, 0.25], hub: [0.7, 0.6], harbor: [0.72, 0.65] }[kind] || [0.66, 0.75];
    RL.bloom(ctx, ctx.canvas, { threshold: BL[0], strength: BL[1], scale: 0.25, radius: 7 });
  } catch (e) { }
  vignette(ctx, w, h, 0.5);
  grain(ctx, w, h, 0.07);
}

class SceneAnim {
  constructor(canvas, kind, opt) {
    this.c = canvas; this.kind = kind; this.opt = opt || {};
    this.ctx = canvas.getContext('2d');
    this.parts = []; this.raf = 0; this.back = null; this.t = 0;
    this.reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.photo = PhotoReady.has(kind);
    const url = photoURL(kind);
    if (url) {
      canvas.style.background = photoBgCSS(kind, this.opt.pos);
      canvas.style.backgroundColor = '#07090b';
      if (!this.photo) {
        const im = new Image();
        im.onload = () => { PhotoReady.add(kind); if (this.kind === kind) { this.photo = true; this.back = null; this.draw(); } };
        im.src = url;
      }
    }
    this.resize();
  }
  resize() {
    const r = this.c.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (this.w === w && this.h === h && (this.back || this.photo)) return;
    this.w = w; this.h = h;
    this.c.width = w * dpr; this.c.height = h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.back = null;
    if (!this.photo) {   // painted fallback until (or unless) the photo plate has loaded
      this.back = document.createElement('canvas');
      this.back.width = w * dpr; this.back.height = h * dpr;
      const bctx = this.back.getContext('2d');
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBackdrop(bctx, w, h, this.kind, this.opt.seed);
    }
    const p = (SCENES[this.kind] || SCENES.hub).parts;
    const n = Math.round(p.n * (this.opt.density || 1) * Math.min(1.6, (w * h) / (420 * 700) + 0.4));
    this.parts = [];
    for (let i = 0; i < n; i++) this.parts.push(this.spawn(true));
    this.draw();
  }
  spawn(any) {
    const p = (SCENES[this.kind] || SCENES.hub).parts;
    return { x: Math.random() * this.w, y: any ? Math.random() * this.h : (p.vy < 0 ? this.h + 5 : -5), z: 0.4 + Math.random() * 0.8, ph: Math.random() * 6.28, a: 0.25 + Math.random() * 0.6 };
  }
  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    if (!this.photo && this.back) ctx.drawImage(this.back, 0, 0, this.w, this.h);
    const p = (SCENES[this.kind] || SCENES.hub).parts;
    ctx.fillStyle = p.c;
    for (const q of this.parts) {
      ctx.globalAlpha = q.a * (0.6 + 0.4 * Math.sin(this.t * 0.03 + q.ph));
      const s = p.s * q.z;
      if (p.square) ctx.fillRect(q.x, q.y, s * 1.5, s * 1.5);
      else { ctx.beginPath(); ctx.arc(q.x, q.y, s, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  step() {
    const p = (SCENES[this.kind] || SCENES.hub).parts;
    this.t++;
    for (const q of this.parts) {
      if (p.swirl) {
        const cx = this.w / 2, cy = this.h * 0.38;
        const dx = q.x - cx, dy = q.y - cy, d = Math.hypot(dx, dy) + 1;
        q.x += (-dy / d) * 1.2 * q.z - dx * 0.004; q.y += (dx / d) * 0.6 * q.z - dy * 0.004;
        if (d < 12) Object.assign(q, this.spawn(true));
      } else {
        q.y += p.vy * q.z * 1.4;
        q.x += p.vx * q.z + (p.drift ? Math.sin(this.t * 0.01 + q.ph) * 0.25 : 0);
      }
      if (q.y < -10 || q.y > this.h + 10 || q.x < -10 || q.x > this.w + 10) Object.assign(q, this.spawn(false), { x: Math.random() * this.w });
    }
    this.draw();
  }
  start() {
    if (this.raf || this.reduce) { this.draw(); return; }
    let last = 0;
    const loop = ts => {
      this.raf = requestAnimationFrame(loop);
      if (ts - last < 33) return;
      last = ts;
      if (!document.hidden) this.step();
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; }
}

// cached scene canvases (for card backgrounds and thumbnails)
const SceneCache = new Map();
function sceneCanvas(kind, w, h, seed) {
  const id = kind + ':' + w + 'x' + h + ':' + (seed || 0);
  if (SceneCache.has(id)) return SceneCache.get(id);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawBackdrop(c.getContext('2d'), w, h, kind, seed);
  SceneCache.set(id, c);
  return c;
}
// a wide, short band of a scene (for sector thumbnails)
const BAND_FOCUS = { harbor: 0.5, metro: 0.42, foundry: 0.5, cathedral: 0.3, spire: 0.5, necropolis: 0.56, core: 0.42, rift: 0.38, hub: 0.62 };
function drawSceneBand(ctx, W, H, kind, seed) {
  const vh = Math.round(W * 1.15);
  const src = sceneCanvas(kind, W, vh, seed);
  const sy = Math.max(0, Math.min(vh - H, Math.round(vh * (BAND_FOCUS[kind] || 0.5) - H / 2)));
  ctx.drawImage(src, 0, sy, W, H, 0, 0, W, H);
}
