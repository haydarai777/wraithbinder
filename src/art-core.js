/* ============================================================
   WRAITHBINDER — illustrated creature renderer (original designs)
   Vector shapes with gradient form-shading, rim light, glow & FX.
   All creatures are drawn into a 256×256 design box.
   ============================================================ */
const TAU = Math.PI * 2;
const clampL = l => Math.max(3, Math.min(97, l));
const hsl = (c, dl, ds, a) => `hsla(${((c.h % 360) + 360) % 360},${Math.max(0, Math.min(100, c.s + (ds || 0)))}%,${clampL(c.l + (dl || 0))}%,${a == null ? 1 : a})`;
const shiftC = (c, dh, ds, dl) => ({ h: c.h + (dh || 0), s: Math.max(0, Math.min(100, c.s + (ds || 0))), l: clampL(c.l + (dl || 0)) });
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- geometry helpers ---------- */
function symPath(start, segs, cx) {
  cx = cx == null ? 128 : cx;
  const p = new Path2D();
  p.moveTo(start[0], start[1]);
  const pts = [start];
  for (const s of segs) {
    if (s[0] === 'L') { p.lineTo(s[1], s[2]); pts.push([s[1], s[2]]); }
    else if (s[0] === 'Q') { p.quadraticCurveTo(s[1], s[2], s[3], s[4]); pts.push([s[3], s[4]]); }
    else { p.bezierCurveTo(s[1], s[2], s[3], s[4], s[5], s[6]); pts.push([s[5], s[6]]); }
  }
  const m = x => 2 * cx - x;
  for (let i = segs.length - 1; i >= 0; i--) {
    const s = segs[i], a = pts[i];
    if (s[0] === 'L') p.lineTo(m(a[0]), a[1]);
    else if (s[0] === 'Q') p.quadraticCurveTo(m(s[1]), s[2], m(a[0]), a[1]);
    else p.bezierCurveTo(m(s[3]), s[4], m(s[1]), s[2], m(a[0]), a[1]);
  }
  p.closePath();
  return p;
}
function pathOf(cmds) {
  const p = new Path2D();
  for (const c of cmds) {
    const k = c[0];
    if (k === 'M') p.moveTo(c[1], c[2]);
    else if (k === 'L') p.lineTo(c[1], c[2]);
    else if (k === 'Q') p.quadraticCurveTo(c[1], c[2], c[3], c[4]);
    else if (k === 'C') p.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]);
    else if (k === 'Z') p.closePath();
  }
  return p;
}
// mirror a list of path commands horizontally around cx
function mirrorCmds(cmds, cx) {
  cx = cx == null ? 128 : cx;
  return cmds.map(c => {
    if (c[0] === 'Z') return c;
    const o = [c[0]];
    for (let i = 1; i < c.length; i += 2) { o.push(2 * cx - c[i], c[i + 1]); }
    return o;
  });
}
function catmull(pts, n) {
  const out = [];
  const P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        y: 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      });
    }
  }
  const last = pts[pts.length - 1];
  out.push({ x: last[0], y: last[1] });
  return out;
}
function normals(s) {
  return s.map((p, i) => {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
    return { x: -dy / L, y: dx / L };
  });
}
// a tapered tube along a spline; wf(t) gives width at t in [0,1]
function tubePath(pts, wf, n) {
  const s = catmull(pts, n || 8), nm = normals(s);
  const L = s.map((p, i) => { const w = wf(i / (s.length - 1)) / 2; return [p.x + nm[i].x * w, p.y + nm[i].y * w]; });
  const R = s.map((p, i) => { const w = wf(i / (s.length - 1)) / 2; return [p.x - nm[i].x * w, p.y - nm[i].y * w]; });
  const p = new Path2D();
  p.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) p.lineTo(L[i][0], L[i][1]);
  for (let i = R.length - 1; i >= 0; i--) p.lineTo(R[i][0], R[i][1]);
  p.closePath();
  return { path: p, s, nm, L, R };
}
function leafPath(x, y, len, wid, ang, bend) {
  const c = Math.cos(ang), sn = Math.sin(ang);
  const T = (u, v) => [x + u * c - v * sn, y + u * sn + v * c];
  const b = bend || 0;
  const p = new Path2D();
  const p0 = T(0, 0), tip = T(len, b * len * 0.3);
  const c1 = T(len * 0.35, -wid), c2 = T(len * 0.75, -wid * 0.6 + b * len * 0.2);
  const c3 = T(len * 0.75, wid * 0.6 + b * len * 0.2), c4 = T(len * 0.35, wid);
  p.moveTo(p0[0], p0[1]);
  p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], tip[0], tip[1]);
  p.bezierCurveTo(c3[0], c3[1], c4[0], c4[1], p0[0], p0[1]);
  p.closePath();
  return p;
}
function blobPath(cx, cy, rx, ry, bumps, amp, R, phase) {
  const p = new Path2D();
  const n = 48;
  const ph = phase || 0;
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU;
    const k = 1 + amp * Math.sin(a * bumps + ph) + (R ? (R() - 0.5) * amp * 0.6 : 0);
    const x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
    if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}
function ellipsePath(cx, cy, rx, ry, rot) { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, rot || 0, 0, TAU); return p; }
function spikePath(x, y, len, wid, ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  const p = new Path2D();
  p.moveTo(x - s * wid / 2 * -1 + 0, y + c * wid / 2 * -1 + 0);
  p.moveTo(x + (-s) * wid / 2, y + c * wid / 2);
  p.quadraticCurveTo(x + c * len * 0.5 + (-s) * wid * 0.15, y + s * len * 0.5 + c * wid * 0.15, x + c * len, y + s * len);
  p.quadraticCurveTo(x + c * len * 0.5 - (-s) * wid * 0.15, y + s * len * 0.5 - c * wid * 0.15, x - (-s) * wid / 2, y - c * wid / 2);
  p.closePath();
  return p;
}

/* ---------- painting ---------- */
// fill a part with form shading: base gradient (key light top-left), occlusion band, rim light, outline
function paint(ctx, P, path, col, box, o) {
  o = o || {};
  if (P.sil) { ctx.fillStyle = '#1b2029'; ctx.fill(path); ctx.lineWidth = 2; ctx.strokeStyle = '#0a0c10'; ctx.stroke(path); return; }
  const [x0, y0, x1, y1] = box;
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, hsl(col, 17, -4));
  g.addColorStop(0.5, hsl(col, 0));
  g.addColorStop(1, hsl(col, -22, 8));
  ctx.fillStyle = g;
  ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
  ctx.fill(path);
  ctx.save();
  ctx.clip(path);
  ctx.lineJoin = 'round';
  if (o.tex) { ctx.globalAlpha = 1; o.tex(ctx); }
  // ambient occlusion toward the bottom
  const ag = ctx.createLinearGradient(0, y0, 0, y1);
  ag.addColorStop(0.45, 'rgba(10,5,20,0)'); ag.addColorStop(1, 'rgba(10,5,20,0.5)');
  ctx.strokeStyle = ag; ctx.lineWidth = o.aoW || 12; ctx.globalAlpha = 1; ctx.stroke(path);
  // rim light from the upper right (element-tinted)
  if (o.rim !== false) {
    const rg = ctx.createLinearGradient(x1, y0, x0 + (x1 - x0) * 0.35, y0 + (y1 - y0) * 0.65);
    rg.addColorStop(0, P.rim); rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = rg; ctx.lineWidth = o.rimW || 6; ctx.stroke(path);
  }
  // soft key highlight
  if (o.gloss) {
    const [hx, hy, hr] = o.gloss;
    const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr);
    hg.addColorStop(0, 'rgba(255,255,255,0.55)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hg; ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  if (o.lw !== 0) { ctx.lineJoin = 'round'; ctx.lineWidth = (o.lw || 2.2) * 0.6; ctx.strokeStyle = o.ol || P.olSoft || P.ol; ctx.stroke(path); }
}
// thin detail lines (scales, folds, plates) with low alpha
function lines(ctx, P, fn, a, w, col) {
  if (P.sil) return;
  ctx.save();
  ctx.strokeStyle = col || `rgba(12,6,22,${a == null ? 0.35 : a})`;
  ctx.lineWidth = w || 1.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); fn(ctx); ctx.stroke();
  ctx.restore();
}
function glowLines(ctx, P, fn, w) {
  if (P.sil) return;
  ctx.save();
  ctx.strokeStyle = P.glow; ctx.lineWidth = w || 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = P.glow; ctx.shadowBlur = 8;
  ctx.beginPath(); fn(ctx); ctx.stroke();
  ctx.restore();
}
function glow(ctx, P, x, y, r, a, col) {
  if (P.sil) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col || P.glowA(a == null ? 0.8 : a));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function eye(ctx, P, x, y, w, h, tilt, o) {
  o = o || {};
  if (P.sil) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(tilt || 0);
  const p = new Path2D();
  if (o.round) p.ellipse(0, 0, w, h, 0, 0, TAU);
  else { p.moveTo(-w, 0); p.quadraticCurveTo(0, -h * 1.6, w, 0); p.quadraticCurveTo(0, h * 1.4, -w, 0); p.closePath(); }
  ctx.shadowColor = P.glow; ctx.shadowBlur = o.blur == null ? 10 : o.blur;
  ctx.fillStyle = o.col || P.eye;
  ctx.fill(p);
  ctx.shadowBlur = 0;
  if (o.pupil !== false) {
    ctx.fillStyle = 'rgba(18,4,14,0.9)';
    ctx.beginPath();
    if (o.pupil === 'dot') ctx.arc(o.px || 0, 0, Math.min(w, h) * 0.45, 0, TAU);
    else ctx.ellipse(o.px || 0, 0, Math.max(0.8, w * 0.18), h * 0.85, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.arc(-w * 0.35, -h * 0.35, Math.max(0.9, Math.min(w, h) * 0.28), 0, TAU); ctx.fill();
  ctx.lineWidth = 1.2; ctx.strokeStyle = P.ol; ctx.stroke(p);
  ctx.restore();
}
function sparkles(ctx, P, n, x0, y0, x1, y1, size) {
  if (P.sil) return;
  const R = P.R2;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, R()), y = lerp(y0, y1, R()), s = (size || 3) * (0.4 + R());
    ctx.globalAlpha = 0.5 + R() * 0.5;
    ctx.fillStyle = P.fx;
    ctx.shadowColor = P.glow; ctx.shadowBlur = 6;
    if (P.el === 'grove' && R() < 0.6) { ctx.fill(leafPath(x, y, s * 2.4, s * 0.8, R() * TAU)); }
    else if (P.el === 'tide' && R() < 0.6) { ctx.beginPath(); ctx.arc(x, y, s * 0.8, 0, TAU); ctx.lineWidth = 1; ctx.strokeStyle = P.fx; ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.3, y - s * 0.3); ctx.lineTo(x + s, y); ctx.lineTo(x + s * 0.3, y + s * 0.3); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.3, y + s * 0.3); ctx.lineTo(x - s, y); ctx.lineTo(x - s * 0.3, y - s * 0.3); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}
function flameShape(x, y, w, h, R, lean) {
  const p = new Path2D();
  const k = lean || 0;
  p.moveTo(x - w / 2, y);
  p.bezierCurveTo(x - w * 0.6, y - h * 0.45, x - w * 0.1 + k * 0.3, y - h * 0.6, x + k, y - h);
  p.bezierCurveTo(x + w * 0.15 + k * 0.4, y - h * 0.55, x + w * 0.65, y - h * 0.4, x + w / 2, y);
  p.quadraticCurveTo(x, y + w * 0.35, x - w / 2, y);
  p.closePath();
  return p;
}
function flames(ctx, P, x, y, w, h, n) {
  if (P.sil) return;
  const R = P.R2;
  ctx.save();
  for (let i = 0; i < (n || 3); i++) {
    const fw = w * (0.6 + R() * 0.5), fh = h * (0.6 + R() * 0.6), fx = x + (R() - 0.5) * w * 0.8;
    const g = ctx.createLinearGradient(0, y, 0, y - fh);
    g.addColorStop(0, 'rgba(255,90,30,0.95)'); g.addColorStop(0.55, 'rgba(255,180,60,0.9)'); g.addColorStop(1, 'rgba(255,240,170,0.2)');
    ctx.fillStyle = g; ctx.shadowColor = '#ff8a3d'; ctx.shadowBlur = 12;
    ctx.fill(flameShape(fx, y, fw, fh, R, (R() - 0.5) * w * 0.6));
  }
  ctx.restore();
}
function magicCircle(ctx, P, cx, cy, rx, ry) {
  if (P.sil) return;
  ctx.save();
  ctx.strokeStyle = P.glowA(0.7); ctx.shadowColor = P.glow; ctx.shadowBlur = 10;
  ctx.lineWidth = 1.6;
  for (const k of [1, 0.78]) { ctx.beginPath(); ctx.ellipse(cx, cy, rx * k, ry * k, 0, 0, TAU); ctx.stroke(); }
  ctx.lineWidth = 1;
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU, r1 = 0.8, r2 = 0.97;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rx * r1, cy + Math.sin(a) * ry * r1); ctx.lineTo(cx + Math.cos(a) * rx * r2, cy + Math.sin(a) * ry * r2); ctx.stroke();
  }
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU * 2 + 0.3; const x = cx + Math.cos(a) * rx * 0.76, y = cy + Math.sin(a) * ry * 0.76; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.stroke();
  ctx.restore();
}

/* ---------- palettes ---------- */
const EL_STYLE = {
  blaze:   { body: [8, 66, 44], belly: [34, 80, 62], acc: [40, 30, 78], glow: '#ffb347', eye: '#fff1a8', fx: '#ffcf6b', bg: ['#2a0705', '#6e1a0b', '#c4521c'] },
  tide:    { body: [204, 62, 44], belly: [186, 55, 70], acc: [195, 20, 82], glow: '#7fe3ff', eye: '#e9fdff', fx: '#a6ecff', bg: ['#030c1e', '#0b2c55', '#1c6c8f'] },
  grove:   { body: [112, 46, 38], belly: [72, 48, 58], acc: [32, 34, 46], glow: '#c6ff8a', eye: '#fdffb0', fx: '#b8f27a', bg: ['#04120a', '#11361b', '#3b6e2a'] },
  radiant: { body: [44, 72, 62], belly: [48, 60, 86], acc: [40, 85, 54], glow: '#fff3b0', eye: '#ffffff', fx: '#fff6c8', bg: ['#2a1d06', '#7a5a14', '#e8c35c'] },
  umbral:  { body: [272, 34, 30], belly: [290, 30, 46], acc: [300, 12, 76], glow: '#e07bff', eye: '#ff6b8f', fx: '#e7b8ff', bg: ['#08040f', '#24103d', '#5a2a74'] },
};
const TRAITS = {
  // blaze
  cinderling: { flames: 1, small: 1 }, pyreshade: { flames: 1, chains: 1 }, infernorev: { flames: 1, crown: 'flame', big: 1 },
  ashpup: { pup: 1, tail: 'flame', ears: 'big' }, scorchjackal: { tail: 'flame', ears: 'tall', lean: 1 },
  brimwarg: { tail: 'flame', mane: 'spiky', horns: 'back', big: 1 }, pyrecerberus: { heads: 3, tail: 'flame', mane: 'spiky', horns: 'back', big: 1 },
  smogbat: { bat: 1 }, slagborn: { lava: 1 }, foundrycol: { lava: 1, plates: 1, big: 1 }, magmasov: { lava: 1, crown: 'spike', big: 1 },
  salamandrix: { fins: 1, flames: 1 }, calderawyrm: { lavaBelly: 1 }, ignisseraph: { wings: 'flame', halo: 1, flames: 1 }, solphoenix: { plumes: 1, flames: 1 },
  // tide
  polyp: { bubbles: 1 }, reefbell: {}, abyssbloom: { frills: 1 }, rustcrab: { rust: 1, bolt: 1 }, dredgecrab: { rust: 1 }, ironhermit: { shellHouse: 1 },
  siltleech: { fins: 1, thin: 1 }, tidenymph: { hair: 'wave', fins: 1 }, tidesiren: { hair: 'wave', fins: 1, orb: 1 }, maelstromdiva: { hair: 'wave', fins: 1, crown: 'tiara', orb: 1 },
  frosteel: { fins: 1, thin: 1, frost: 1 }, glacierserp: { fins: 1, frost: 1, hood: 1 }, octorig: { mech: 1 }, leviathan: { fins: 1, hood: 1, crown: 'fin' },
  oceanwarden: { shield: 1, crest: 'fin' }, drownedchoir: { faces: 1, frills: 1 }, dredgemaw: { rust: 1, mech: 1 }, hydramatrix: { heads: 3, fins: 1 },
  // grove
  sproutling: { flower: 'bud' }, bramblesprite: { flower: 'rose', thorns: 1 }, thorndryad: { hair: 'leaf', thorns: 1, staff: 1 }, sylvanmatron: { hair: 'leaf', crown: 'flower', staff: 1 },
  mossboar: { tusks: 1, ears: 'round', moss: 1, bulky: 1, tail: 'thin' }, thornback: { tusks: 1, spines: 'thorn', bulky: 1, tail: 'thin' },
  briarbehemoth: { tusks: 1, spines: 'thorn', bulky: 1, horns: 'front', tail: 'thin', big: 1 }, sporemoth: { spores: 1 }, mycelmoth: { spores: 1, mushrooms: 1 }, mycelempress: { spores: 1, crown: 'mush' },
  vinecreeper: { thin: 1, leaves: 1 }, fungaltoad: { mushrooms: 1 }, mantisronin: { blades: 1 }, verdantshogun: { blades: 1, helmet: 1 }, eldertreant: { moss: 1 },
  yggdra: { heart: 1, golden: 1 }, motherbramble: { thorns: 1, flowers: 1, crown: 'thorn' }, behemothprime: { tusks: 1, horns: 'front', bulky: 1, spines: 'rock', tail: 'thin', big: 1 },
  // radiant
  halomite: { firefly: 1 }, lampbeetle: { beetle: 1, lamp: 1 }, sentrydrone: {}, luxsprite: { halo: 1, small: 1 }, staticimp: { sparks: 1, small: 1 },
  prismangel: { wings: 'feather', halo: 1 }, archonlumen: { wings: 'blade', halo: 1, crown: 'tiara' }, sunfeather: { crest: 1 }, garudaprime: { crest: 1, plumes: 1, armor: 1 },
  gildsentinel: { crystals: 1, plates: 1 }, palesphinx: { mane: 'lion', wings: 'feather', tail: 'tuft' }, auroraqilin: { mane: 'flow', horns: 'antler', tail: 'flow', scales: 1, big: 1 },
  solarchon: { wings: 'blade', halo: 1, crown: 'sun', orb: 1 }, seraphzero: { wings: 'blade', halo: 1, mask: 1 }, thunderbird: { crest: 1, plumes: 1, sparks: 1 },
  // umbral
  shademote: { small: 1 }, gloomwraith: { chains: 1 }, nightrevenant: { chains: 1, crown: 'spike', big: 1 }, graverat: { rat: 1, ears: 'round', tail: 'rat' },
  plaguehound: { tail: 'thin', ears: 'tall', ribs: 1 }, barghest: { horns: 'back', mane: 'shadow', tail: 'wisp', big: 1 }, bonecrow: { skull: 1 },
  hollowhusk: { hood: 1, mask: 1 }, hexspider: {}, widowmatri: { crown: 'spike' }, boneknight: { skull: 1, horns: 'helm' }, dreadpaladin: { horns: 'helm', cape: 1 },
  voiddrake: { voidWings: 1 }, eclipsewyrm: { eclipse: 1 }, nocturnequeen: { crown: 'spike', wings: 'bat', hair: 'long' }, hollowregent: { crown: 'spike', cape: 1, skull: 1 },
  axiom: { halo: 1, crown: 'axiom', eyes: 3, big: 1 }, gorgonarray: { snakes: 1, mask: 1 },
  // cocoons
  cocoon_gold: { golden: 1 }, cocoon_prism: { prism: 1 },
};

const Art = {
  cache: new Map(),
  pal(key, sil) {
    const sp = SPECIES[key];
    const st = EL_STYLE[sp.el];
    const R = mulberry32(sp.seed ^ 0x7a11);
    const jit = (v, d) => v + (R() - 0.5) * 2 * d;
    const body = { h: jit(st.body[0], sp.el === 'radiant' ? 8 : 14), s: jit(st.body[1], 10), l: jit(st.body[2], 5) };
    const belly = { h: jit(st.belly[0], 10), s: jit(st.belly[1], 8), l: jit(st.belly[2], 5) };
    const accOpts = sp.el === 'umbral' ? [[300, 10, 78], [45, 60, 55], [0, 0, 82]] : sp.el === 'radiant' ? [[42, 85, 52], [200, 30, 85], [30, 70, 60]] : [st.acc, [42, 70, 56], [210, 12, 74]];
    const a = accOpts[Math.floor(R() * accOpts.length)];
    const acc = { h: a[0], s: a[1], l: a[2] };
    const T = Object.assign({}, TRAITS[key] || {});
    const glowHex = st.glow;
    const toRGBA = (hex, al) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${al})`; };
    return {
      key, sp, el: sp.el, r: sp.r, boss: sp.boss, T, sil: !!sil,
      body, belly, acc, dark: { h: body.h + 10, s: Math.min(70, body.s), l: 14 },
      skin: sp.el === 'umbral' ? { h: 270, s: 18, l: 72 } : sp.el === 'tide' ? { h: 195, s: 35, l: 80 } : sp.el === 'grove' ? { h: 95, s: 30, l: 74 } : sp.el === 'blaze' ? { h: 22, s: 55, l: 72 } : { h: 40, s: 55, l: 84 },
      glow: glowHex, glowA: al => toRGBA(glowHex, al), rim: toRGBA(glowHex, 0.85), eye: st.eye, fx: st.fx,
      ol: `hsl(${body.h + 12},45%,9%)`, olSoft: `hsla(${body.h + 12},45%,8%,0.6)`, bg: st.bg,
      R: mulberry32(sp.seed ^ 0x1234), R2: mulberry32(sp.seed ^ 0x9999),
    };
  },
  // draw the creature into the 256 box on ctx (current transform)
  draw(ctx, key, opt) {
    opt = opt || {};
    const sp = SPECIES[key];
    const P = this.pal(key, opt.silhouette);
    P.R = mulberry32(sp.seed ^ 0x1234); P.R2 = mulberry32(sp.seed ^ 0x9999);
    const fn = ARCH[sp.arche] || ARCH.spirit;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    try { fn(ctx, P, sp); } catch (e) { console.error('art', key, e); }
    ctx.restore();
  },
  canvas(key, size, opt) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    ctx.scale(size / 256, size / 256);
    this.draw(ctx, key, opt);
    return c;
  },
  // creature rendered, then lit per pixel (bump lighting, specular, rim) and bloomed
  lit(key) {
    const id = key + ':lit';
    if (this.cache.has(id)) return this.cache.get(id);
    const sp = SPECIES[key];
    const c = this.canvas(key, 320);
    const RIM = { blaze: [255, 165, 90], tide: [130, 215, 255], grove: [190, 255, 140], radiant: [255, 238, 180], umbral: [215, 140, 255] };
    try {
      RL.lightSprite(c, { arche: sp.arche, seed: (sp.seed % 997) + 1, rim: RIM[sp.el] });
      RL.bloom(c.getContext('2d'), c, { threshold: 0.68, strength: 0.9, scale: 0.5, radius: 5 });
    } catch (e) { }
    this.cache.set(id, c);
    return c;
  },
  url(key, opt) {
    const id = key + (opt && opt.silhouette ? ':s' : '');
    if (this.cache.has(id)) return this.cache.get(id);
    let u = '';
    try { u = (opt && opt.silhouette ? this.canvas(key, 256, opt) : this.lit(key)).toDataURL('image/png'); } catch (e) { u = ''; }
    this.cache.set(id, u);
    return u;
  },
  // painted card illustration (background + creature), 4:5
  cardCanvas(key, w) {
    const h = Math.round(w * 1.25);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    const k = w / 200;
    ctx.scale(k, k);
    paintCardBg(ctx, key, 200, 250);
    const sp = SPECIES[key];
    const s = sp.arche === 'drone' || sp.arche === 'cocoon' || sp.arche === 'slime' ? 0.66 : 0.78;
    ctx.save();
    ctx.translate(100 - 128 * s, 116 - 128 * s);
    ctx.scale(s, s);
    // contact shadow grounding the creature
    const sh = ctx.createRadialGradient(128, 236, 0, 128, 236, 90);
    sh.addColorStop(0, 'rgba(0,0,0,0.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.translate(128, 236); ctx.scale(1, 0.22); ctx.translate(-128, -236); ctx.fillStyle = sh; ctx.fillRect(38, 146, 180, 180); ctx.restore();
    ctx.drawImage(this.lit(key), 0, 0, 256, 256);
    ctx.restore();
    paintCardFx(ctx, key, 200, 250);
    try { RL.bloom(ctx, c, { threshold: 0.8, strength: 0.45, scale: 0.5, radius: 4 }); } catch (e) { }
    return c;
  },
  card(key, w) {
    w = w || 220;
    const id = key + ':c' + w;
    if (this.cache.has(id)) return this.cache.get(id);
    let u = '';
    try { u = this.cardCanvas(key, w).toDataURL('image/jpeg', 0.86); } catch (e) { u = ''; }
    this.cache.set(id, u);
    return u;
  },
};

// Card from a pre-rendered (path-traced) creature image: blurred, graded scene behind it like a shallow
// depth of field, an element glow and sigil, the creature with its rendered contact shadow, then the frame.
Art.photoCard = function (key, img, w) {
  const h = Math.round(w * 1.25);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const k = w / 200;
  ctx.scale(k, k);
  const W = 200, H = 250, sp = SPECIES[key], P = Art.pal(key);
  const kind = cardScene(sp);
  const plate = Art.photoBg[kind];
  ctx.save();
  if (plate && plate.naturalWidth) {
    // path-traced environment plate (bake time only, same origin): portrait crop around the horizon
    const s = plate.naturalWidth;
    ctx.filter = 'blur(' + (2.2 * k).toFixed(1) + 'px) brightness(0.72) saturate(0.95) contrast(1.05)';
    ctx.drawImage(plate, s * 0.12, s * 0.02, s * 0.76, s * 0.95, -10, -12, W + 20, H + 24);
  } else {
    const scene = sceneCanvas(kind, 320, 400, 3 + (sp.seed % 2) * 11);
    ctx.filter = 'blur(' + (2.6 * k).toFixed(1) + 'px) brightness(0.6) saturate(0.85) contrast(1.05)';
    ctx.drawImage(scene, -10, -12, W + 20, H + 24);
  }
  ctx.restore();
  const dg = ctx.createRadialGradient(W / 2, H * 0.48, W * 0.1, W / 2, H * 0.48, W * 0.78);
  dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H);
  const ag = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, W * 0.6);
  ag.addColorStop(0, P.glowA(sp.r >= 4 ? 0.42 : 0.3)); ag.addColorStop(0.6, P.glowA(0.06)); ag.addColorStop(1, P.glowA(0));
  ctx.fillStyle = ag; ctx.fillRect(0, 0, W, H);
  const level = sp.boss || sp.r >= 5 ? 3 : sp.r >= 4 ? 2 : sp.r >= 3 ? 1 : 0;
  ctx.save(); ctx.globalAlpha = 0.7;
  if (level >= 3) rays(ctx, W / 2, H * 0.42, W * 0.9, 0, TAU, 18, P.glow, 0.14, mulberry32(sp.seed));
  sigil(ctx, P, W / 2, H * 0.42, 66, level);
  ctx.restore();
  const S = 218;
  ctx.drawImage(img, (W - S) / 2, 199 - S * 0.93, S, S);
  paintCardFx(ctx, key, W, H, true);
  try { RL.bloom(ctx, c, { threshold: 0.78, strength: 0.5, scale: 0.5, radius: 4 }); } catch (e) { }
  return c;
};

function cardScene(sp) {
  if (sp.raid) return 'rift';
  if (sp.key === 'axiom') return 'core';
  if (sp.boss) { const ar = AREAS.find(a => a.boss === sp.key); if (ar) return ar.bg; }
  const alt = sp.seed % 2;
  return {
    blaze: alt ? 'rim' : 'foundry', tide: ['harbor', 'cathedral', 'causeway'][sp.seed % 3], grove: alt ? 'verge' : 'metro',
    radiant: alt ? 'observatory' : 'spire', umbral: alt ? 'throne' : 'necropolis',
  }[sp.el];
}
Art.photoBg = {};   // kind -> HTMLImageElement, filled by the offline bake hook only
const METAL = {
  1: ['#e2e6ea', '#7c828b', '#c9ced5', '#4a4f57'],
  2: ['#ffd3a0', '#9a5c26', '#e8aa6c', '#5d3214'],
  3: ['#ffffff', '#93a1b0', '#eef3f8', '#5f6b78'],
  4: ['#fff4c4', '#c99232', '#ffe28e', '#7d5210'],
  5: ['#ffd1f1', '#b07cff', '#9ff0ff', '#ffd35a'],
};
function metalGrad(ctx, x0, y0, x1, y1, r) {
  const m = METAL[r] || METAL[1];
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, m[0]); g.addColorStop(0.35, m[1]); g.addColorStop(0.6, m[2]); g.addColorStop(1, m[3]);
  return g;
}
function sigil(ctx, P, cx, cy, r, level) {
  if (level <= 0) return;
  const R = mulberry32(P.sp.seed ^ 0x51a1);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = P.glowA(0.5); ctx.fillStyle = P.glowA(0.5);
  ctx.shadowColor = P.glow; ctx.shadowBlur = 6; ctx.lineWidth = 1;
  const ring = rr => { ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.stroke(); };
  ring(r); ring(r * 0.88);
  for (let i = 0; i < 28; i++) {
    ctx.save(); ctx.rotate(i / 28 * TAU); ctx.translate(0, -r * 0.94);
    ctx.beginPath();
    const k = Math.floor(R() * 4);
    if (k === 0) { ctx.moveTo(-1.6, -1.5); ctx.lineTo(1.6, 1.5); ctx.moveTo(1.6, -1.5); ctx.lineTo(-1.6, 1.5); }
    else if (k === 1) { ctx.moveTo(0, -2); ctx.lineTo(0, 2); ctx.moveTo(-1.6, 0); ctx.lineTo(1.6, 0); }
    else if (k === 2) { ctx.arc(0, 0, 1.6, 0, TAU); }
    else { ctx.moveTo(-1.8, 1.6); ctx.lineTo(0, -1.8); ctx.lineTo(1.8, 1.6); }
    ctx.stroke(); ctx.restore();
  }
  if (level >= 2) {
    const n = P.el === 'umbral' || P.el === 'blaze' ? 5 : 6, rr = r * 0.86;
    ctx.beginPath();
    for (let i = 0; i <= n * 2; i++) { const a = i * (n === 5 ? 2 : 1) / n * TAU - Math.PI / 2; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    if (n === 6) { ctx.closePath(); ctx.moveTo(Math.cos(Math.PI / 6) * rr, Math.sin(Math.PI / 6) * rr); for (let i = 1; i <= 3; i++) { const a = Math.PI / 6 + i * TAU / 3; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } }
    ctx.stroke();
    ring(r * 0.46); ring(r * 0.4);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.43, Math.sin(a) * r * 0.43, 1.2, 0, TAU); ctx.fill(); }
  }
  if (level >= 3) {
    ctx.shadowBlur = 10;
    for (let i = 0; i < 16; i++) { ctx.save(); ctx.rotate(i / 16 * TAU); ctx.beginPath(); ctx.ellipse(0, -r * 1.12, 3.2, 10, 0, 0, TAU); ctx.globalAlpha = 0.55; ctx.stroke(); ctx.restore(); }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 32; i++) { ctx.save(); ctx.rotate(i / 32 * TAU); ctx.beginPath(); ctx.moveTo(0, -r * 1.25); ctx.lineTo(0, -r * (1.32 + (i % 2) * 0.1)); ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
}
function elementFx(ctx, P, W, H, n) {
  const R = mulberry32(P.sp.seed ^ 0xfe);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = R() * W, y = 14 + R() * (H * 0.74), s = 1 + R() * 2.4;
    ctx.globalAlpha = 0.45 + R() * 0.5;
    if (P.el === 'blaze') { blobA(ctx, x, y, s * 4, '#ff8a3d', 0.45); ctx.fillStyle = '#ffe2a0'; ctx.fillRect(x - 0.6, y - s * 1.6, 1.2, s * 3.2); }
    else if (P.el === 'tide') { ctx.strokeStyle = 'rgba(200,245,255,0.85)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(x, y, s * 1.4, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x - s * 0.6, y - s * 0.7, 0.9, 0.9); }
    else if (P.el === 'grove') { ctx.fillStyle = R() < 0.3 ? '#ffb6d9' : '#9fe07a'; ctx.fill(leafPath(x, y, s * 3, s * 1.1, R() * TAU)); }
    else if (P.el === 'radiant') { blobA(ctx, x, y, s * 4, '#fff3b0', 0.5); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.lineTo(x + s * 0.5, y); ctx.lineTo(x, y + s * 2); ctx.lineTo(x - s * 0.5, y); ctx.closePath(); ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(200,140,255,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 5, y - 6, x - 5, y - 10, x + 2, y - 16); ctx.stroke(); blobA(ctx, x, y, s * 3, '#b07cff', 0.4); }
  }
  ctx.restore();
}
function filigree(ctx, x, y, sx, sy, stroke, fill) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 24); ctx.lineTo(0, 7); ctx.quadraticCurveTo(0, 0, 7, 0); ctx.lineTo(24, 0);
  ctx.moveTo(5, 18); ctx.bezierCurveTo(5, 9, 11, 6, 15, 9); ctx.bezierCurveTo(18, 12, 13, 16, 11, 12);
  ctx.moveTo(18, 5); ctx.bezierCurveTo(9, 5, 6, 11, 9, 15);
  ctx.moveTo(24, 0); ctx.quadraticCurveTo(30, 3, 34, 0);
  ctx.moveTo(0, 24); ctx.quadraticCurveTo(3, 30, 0, 34);
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.moveTo(4, 1.5); ctx.lineTo(6.5, 4); ctx.lineTo(4, 6.5); ctx.lineTo(1.5, 4); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function elGlyph(el) {
  const m = (typeof EL_SVG !== 'undefined' && EL_SVG[el]) ? EL_SVG[el].match(/d="([^"]+)"/) : null;
  return m ? new Path2D(m[1]) : null;
}
function paintCardBg(ctx, key, W, H) {
  const sp = SPECIES[key];
  const P = Art.pal(key);
  const kind = cardScene(sp);
  const scene = sceneCanvas(kind, 320, 400, 3 + (sp.seed % 2) * 11);
  ctx.drawImage(scene, 0, 0, W, H);
  // contrast: darken around, brighten the stage behind the creature
  const dg = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.12, W / 2, H * 0.46, W * 0.75);
  dg.addColorStop(0, 'rgba(0,0,0,0)'); dg.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H);
  const ag = ctx.createRadialGradient(W / 2, H * 0.44, 0, W / 2, H * 0.44, W * 0.55);
  ag.addColorStop(0, P.glowA(sp.r >= 4 ? 0.5 : 0.36)); ag.addColorStop(0.65, P.glowA(0.08)); ag.addColorStop(1, P.glowA(0));
  ctx.fillStyle = ag; ctx.fillRect(0, 0, W, H);
  const level = sp.boss || sp.r >= 5 ? 3 : sp.r >= 4 ? 2 : sp.r >= 3 ? 1 : 0;
  if (level >= 3) rays(ctx, W / 2, H * 0.44, W * 0.9, 0, TAU, 18, P.glow, 0.18, mulberry32(sp.seed));
  sigil(ctx, P, W / 2, H * 0.44, 62, level);
  magicCircle(ctx, P, W / 2, H * 0.74, W * 0.36, H * 0.045);
}
function paintCardFx(ctx, key, W, H, photo) {
  const sp = SPECIES[key];
  const P = Art.pal(key);
  if (!photo) {
    elementFx(ctx, P, W, H, 8 + sp.r * 3);
    sparkles(ctx, P, sp.r >= 4 ? 8 : 3, 12, 20, W - 12, H * 0.75, 2.6);
  } else if (sp.r >= 4) {
    sparkles(ctx, P, 5, 12, 20, W - 12, H * 0.6, 2.2);
  }
  vignette(ctx, W, H, 0.35);
  grain(ctx, W, H, 0.06);
  // ---- ornate frame baked into the art ----
  const r = sp.r;
  const mg = metalGrad(ctx, 0, 0, W, H, r);
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = mg; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.rect(4, 4, W - 8, H - 8); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(6.5, 6.5, W - 13, H - 13); ctx.stroke();
  ctx.strokeStyle = mg; ctx.globalAlpha = 0.7; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.rect(8, 8, W - 16, H - 16); ctx.stroke();
  ctx.globalAlpha = 1;
  const fill = (METAL[r] || METAL[1])[0];
  filigree(ctx, 8, 8, 1, 1, mg, fill);
  filigree(ctx, W - 8, 8, -1, 1, mg, fill);
  filigree(ctx, 8, H - 8, 1, -1, mg, fill);
  filigree(ctx, W - 8, H - 8, -1, -1, mg, fill);
  // name plate
  const py0 = H - 52, py1 = H - 10;
  const plate = new Path2D();
  plate.moveTo(14, py0 + 6); plate.lineTo(24, py0); plate.lineTo(W - 24, py0); plate.lineTo(W - 14, py0 + 6);
  plate.lineTo(W - 14, py1 - 4); plate.lineTo(W - 20, py1); plate.lineTo(20, py1); plate.lineTo(14, py1 - 4); plate.closePath();
  const pg = ctx.createLinearGradient(0, py0, 0, py1);
  pg.addColorStop(0, 'rgba(26,18,36,0.94)'); pg.addColorStop(1, 'rgba(8,6,12,0.97)');
  ctx.fillStyle = pg; ctx.fill(plate);
  ctx.strokeStyle = mg; ctx.lineWidth = 1.6; ctx.stroke(plate);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(26, py0 + 3); ctx.lineTo(W - 26, py0 + 3); ctx.stroke();
  ctx.fillStyle = mg; ctx.beginPath(); ctx.moveTo(W / 2, py0 - 5); ctx.lineTo(W / 2 + 6, py0); ctx.lineTo(W / 2, py0 + 5); ctx.lineTo(W / 2 - 6, py0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = mg; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(W / 2 - 9, py0); ctx.quadraticCurveTo(W / 2 - 22, py0 - 6, W / 2 - 34, py0 - 1); ctx.moveTo(W / 2 + 9, py0); ctx.quadraticCurveTo(W / 2 + 22, py0 - 6, W / 2 + 34, py0 - 1); ctx.stroke();
  // element medallion
  const mx = 23, my = 23, mr = 13;
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.fill();
  const ig = ctx.createRadialGradient(mx - 3, my - 3, 1, mx, my, mr - 2.5);
  ig.addColorStop(0, hsl(P.body, 10, 10)); ig.addColorStop(1, '#0b0810');
  ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(mx, my, mr - 2.5, 0, TAU); ctx.fill();
  const gl = elGlyph(sp.el);
  if (gl) { ctx.save(); ctx.translate(mx - 8, my - 8); ctx.fillStyle = ELEMENTS[sp.el].glow; ctx.shadowColor = ELEMENTS[sp.el].color; ctx.shadowBlur = 8; ctx.fill(gl); ctx.restore(); }
  ctx.restore();
}

const ARCH = {};
