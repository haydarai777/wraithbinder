/* ============================================================
   WRAITHBINDER — speaker portraits (original characters)
   Illustrated busts drawn as SVG. Every human speaker shares one face rig (eyes, lids, brows, mouth,
   blush, tears, sweat, shadow) driven by an expression table; hair, clothes and props are per character.
   ECHO is a hologram drawn on the same rig. Wraith bosses use their path-traced renders (see storyActor).
   ============================================================ */
const Portrait = (() => {
  let seq = 0;
  // expression -> rig parameters
  const EX = {
    neutral:    { eye: 'open', o: 1, tilt: 0, bIn: 0, bOut: 0, mouth: 'neutral' },
    talk:       { eye: 'open', o: 1, tilt: 0, bIn: -2, bOut: -1, mouth: 'talk' },
    happy:      { eye: 'open', o: 0.82, lift: -4, tilt: 0, bIn: -4, bOut: -3, mouth: 'smile', blush: 0.35 },
    grin:       { eye: 'closed', bIn: -5, bOut: -4, mouth: 'grin', blush: 0.45 },
    sad:        { eye: 'open', o: 0.74, tilt: -5, look: 3, bIn: -9, bOut: 4, mouth: 'sad', tear: 1 },
    angry:      { eye: 'open', o: 0.8, tilt: 7, bIn: 9, bOut: -4, mouth: 'grit', shade: 0.3 },
    surprised:  { eye: 'open', o: 1.32, iris: 0.8, tilt: 0, bIn: -11, bOut: -10, mouth: 'o' },
    worried:    { eye: 'open', o: 0.96, tilt: -3, look: 1, bIn: -8, bOut: 3, mouth: 'wavy', sweat: 1 },
    determined: { eye: 'open', o: 0.88, tilt: 3.5, bIn: 5, bOut: -1, mouth: 'firm' },
    smirk:      { eye: 'open', o: 0.84, tilt: 1.5, bIn: 1, bOut: -1, bR: -7, mouth: 'smirk' },
    relieved:   { eye: 'relaxed', bIn: -5, bOut: 1, mouth: 'smile', blush: 0.25 },
    tired:      { eye: 'open', o: 0.55, tilt: -1, look: 2, bIn: -3, bOut: 2, mouth: 'neutral' },
  };
  const EXPRESSIONS = Object.keys(EX);

  /* ---------- small helpers ---------- */
  const f1 = n => Math.round(n * 10) / 10;
  const P = (pts) => pts.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ');
  function grad(id, x1, y1, x2, y2, stops) {
    return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  }
  function rgrad(id, cx, cy, r, stops, extra) {
    return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" ${extra || ''}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  }
  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
    const A = ch(pa), B = ch(pb);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }

  /* ---------- face geometry ---------- */
  function facePath(g) {
    const { fw, jw, cw, top, chin } = g;
    const c = 200;
    return `M${c - fw},192 C${c - fw},${top + 32} ${c - fw * 0.56},${top} ${c},${top} C${c + fw * 0.56},${top} ${c + fw},${top + 32} ${c + fw},192 ` +
      `C${c + fw},232 ${c + jw + 18},262 ${c + jw},${chin - 28} C${c + cw + 16},${chin - 10} ${c + cw},${chin} ${c},${chin} ` +
      `C${c - cw},${chin} ${c - cw - 16},${chin - 10} ${c - jw},${chin - 28} C${c - jw - 18},262 ${c - fw},232 ${c - fw},192 Z`;
  }
  function ears(g, skin, shade) {
    const e = s => {
      const x = 200 + s * g.fw;
      return `<path d="M${x - s * 2},196 C${x + s * 14},186 ${x + s * 18},210 ${x + s * 12},230 C${x + s * 8},244 ${x},246 ${x - s * 3},240 Z" fill="${skin}"/>` +
        `<path d="M${x + s * 2},204 C${x + s * 10},200 ${x + s * 11},214 ${x + s * 6},226" fill="none" stroke="${shade}" stroke-width="2" opacity=".55"/>`;
    };
    return e(-1) + e(1);
  }

  /* ---------- eyes ---------- */
  // dir = -1 for the eye on the viewer's left (outer corner to the left), +1 for the right eye
  function eye(id, cx, cy, dir, ex, ch) {
    const X = u => cx + dir * u;
    const lashW = ch.lash || 3;
    const ink = ch.ink || '#1d1416';
    if (ex.eye === 'closed') {
      return `<path d="M${X(20)},${cy + 3} Q${X(1)},${cy - 11} ${X(-18)},${cy + 4}" fill="none" stroke="${ink}" stroke-width="${lashW}" stroke-linecap="round"/>` +
        `<path d="M${X(20)},${cy + 3} L${X(25)},${cy - 1}" stroke="${ink}" stroke-width="${lashW * 0.7}" stroke-linecap="round"/>`;
    }
    if (ex.eye === 'relaxed') {
      return `<path d="M${X(20)},${cy + 1} Q${X(1)},${cy + 8} ${X(-18)},${cy + 2}" fill="none" stroke="${ink}" stroke-width="${lashW}" stroke-linecap="round"/>` +
        `<path d="M${X(18)},${cy - 8} Q${X(1)},${cy - 13} ${X(-14)},${cy - 7}" fill="none" stroke="${ink}" stroke-width="1.2" opacity=".35"/>`;
    }
    const o = (ex.o || 1) * (ch.eyeO || 1);
    const tI = ex.tilt || 0, tO = -(ex.tilt || 0) * (ex.tilt > 0 ? 0.3 : 0.6);
    const lift = ex.lift || 0;
    const lo = Math.min(1, o);
    const Ou = [X(21), cy + 2], In = [X(-19), cy + 3];
    const c1 = [X(14), cy - 12 * o + tO], c2 = [X(-6), cy - 14 * o + tI];
    const c3 = [X(-8), cy + 9 * lo + lift], c4 = [X(12), cy + 10 * lo + lift];
    const shape = `M${P([Ou])} C${P([c1, c2, In])} C${P([c3, c4, Ou])} Z`;
    const ir = 9.8 * (ex.iris || 1) * (ch.irisR || 1);
    const look = ex.look || 0;
    const ix = cx - dir * 1 + (ch.lookX || 0), iy = cy + 1 + look;
    const clip = `${id}c${dir > 0 ? 'r' : 'l'}`;
    const iris = ch.iris || '#5b7fa8';
    let s = `<clipPath id="${clip}"><path d="${shape}"/></clipPath>`;
    s += `<path d="${shape}" fill="${ch.sclera || '#f6f1ea'}"/>`;
    s += `<g clip-path="url(#${clip})">` +
      `<circle cx="${ix}" cy="${iy}" r="${ir}" fill="url(#${id}iris)"/>` +
      `<circle cx="${ix}" cy="${iy}" r="${ir}" fill="none" stroke="${mix(iris, '#000000', 0.55)}" stroke-width="1.4"/>` +
      `<circle cx="${ix}" cy="${iy}" r="${ir * 0.43}" fill="#0c0a0d"/>` +
      `<circle cx="${ix + 3.6}" cy="${iy - 3.6}" r="${ir * 0.27}" fill="#fff"/>` +
      `<circle cx="${ix - 3.2}" cy="${iy + 4}" r="${ir * 0.12}" fill="#fff" opacity=".8"/>` +
      `<path d="M${P([Ou])} C${P([c1, c2, In])} L${X(-19)},${cy - 20} L${X(21)},${cy - 20} Z" fill="${ink}" opacity=".18" transform="translate(0 4)"/>` +
      `</g>`;
    // lash line, outer flick, crease and lower lid
    s += `<path d="M${P([Ou])} C${P([c1, c2, In])}" fill="none" stroke="${ink}" stroke-width="${lashW}" stroke-linecap="round"/>`;
    if (ch.flick !== false) s += `<path d="M${X(20)},${cy + 1.5} Q${X(25)},${cy - 2} ${X(28)},${cy - 7 + tO * 0.5}" fill="none" stroke="${ink}" stroke-width="${lashW * 0.75}" stroke-linecap="round"/>`;
    s += `<path d="M${X(17)},${cy - 9 * o - 3 + tO * 0.6} Q${X(1)},${cy - 18 * o - 2 + (tI + tO) * 0.4} ${X(-15)},${cy - 10 * o - 1 + tI * 0.8}" fill="none" stroke="${ink}" stroke-width="1.3" opacity=".32"/>`;
    s += `<path d="M${P([In])} C${P([c3, c4, Ou])}" fill="none" stroke="${ink}" stroke-width="1.3" opacity=".38"/>`;
    if (ch.bags) s += `<path d="M${X(-14)},${cy + 13 + lift} Q${X(2)},${cy + 18 + lift} ${X(16)},${cy + 12 + lift}" fill="none" stroke="${ch.bags}" stroke-width="2.4" opacity=".35"/>`;
    return s;
  }
  function brow(cx, cy, dir, dIn, dOut, ch) {
    const X = u => cx + dir * u;
    const t = ch.browT || 4.6, arch = ch.browArch || 2;
    const mid = -30 + (dIn + dOut) / 2 - arch;
    const outer = [X(25), cy - 22 + dOut];
    return `<path d="M${P([outer])} Q${X(3)},${cy + mid} ${X(-20)},${cy - 27 + dIn} L${X(-20)},${cy - 27 + dIn + t} Q${X(3)},${cy + mid + t * 0.95} ${X(24)},${cy - 21 + dOut + t * 0.25} Z" fill="${ch.browC || ch.hairLo}"/>`;
  }

  /* ---------- mouths ---------- */
  function mouth(kind, y, ch) {
    const ink = ch.lipInk || '#5b2a2a', lip = ch.lip || '#c9787a', cav = '#4a171c';
    const lower = `<path d="M193,${y + 7} Q200,${y + 10} 207,${y + 7}" fill="none" stroke="${lip}" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>`;
    switch (kind) {
      case 'talk': return `<path d="M190,${y} Q200,${y - 1.5} 210,${y} Q206,${y + 9} 200,${y + 9.5} Q194,${y + 9} 190,${y} Z" fill="${cav}"/><path d="M193,${y + 6} Q200,${y + 3} 207,${y + 6} Q204,${y + 9} 200,${y + 9} Q196,${y + 9} 193,${y + 6} Z" fill="#b8525c"/><path d="M190,${y} Q200,${y - 1.5} 210,${y}" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`;
      case 'smile': return `<path d="M185,${y - 3} Q200,${y + 10} 215,${y - 3}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>` + `<path d="M194,${y + 8} Q200,${y + 10} 206,${y + 8}" fill="none" stroke="${lip}" stroke-width="2" opacity=".4"/>`;
      case 'grin': return `<path d="M182,${y - 4} Q200,${y - 2} 218,${y - 4} Q214,${y + 16} 200,${y + 18} Q186,${y + 16} 182,${y - 4} Z" fill="${cav}"/>` +
        `<path d="M185,${y - 3} Q200,${y - 1} 215,${y - 3} L213,${y + 3} Q200,${y + 5} 187,${y + 3} Z" fill="#f7f0e6"/>` +
        `<ellipse cx="200" cy="${y + 12}" rx="8.5" ry="4" fill="#c25560"/>` +
        (ch.goldTooth ? `<rect x="204" y="${y - 2}" width="5" height="5" rx="1" fill="#e2b33c"/>` : '') +
        `<path d="M182,${y - 4} Q200,${y - 2} 218,${y - 4}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
      case 'sad': return `<path d="M189,${y + 5} Q200,${y - 2} 211,${y + 5}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`;
      case 'grit': return `<path d="M184,${y - 1} Q200,${y - 5} 216,${y - 1} L214,${y + 8} Q200,${y + 5} 186,${y + 8} Z" fill="${cav}"/>` +
        `<path d="M186,${y} Q200,${y - 3.5} 214,${y} L213.5,${y + 3.5} Q200,${y + 1} 186.5,${y + 3.5} Z" fill="#f2ebe1"/><path d="M187,${y + 7} Q200,${y + 4.5} 213,${y + 7} L213,${y + 5} Q200,${y + 2.6} 187,${y + 5} Z" fill="#e8e0d4"/>` +
        `<path d="M184,${y - 1} Q200,${y - 5} 216,${y - 1}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
      case 'o': return `<ellipse cx="200" cy="${y + 4}" rx="6.5" ry="8.5" fill="${cav}"/><ellipse cx="200" cy="${y + 9}" rx="4" ry="2.6" fill="#b8525c"/><ellipse cx="200" cy="${y + 4}" rx="6.5" ry="8.5" fill="none" stroke="${ink}" stroke-width="1.6"/>`;
      case 'wavy': return `<path d="M189,${y + 2} Q194.5,${y - 2} 200,${y + 2} Q205.5,${y + 6} 211,${y + 1}" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>`;
      case 'firm': return `<path d="M188,${y + 2} Q200,${y} 212,${y + 2}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/><path d="M188,${y + 2} L186,${y + 4}" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/><path d="M212,${y + 2} L214,${y + 4}" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>` + lower;
      case 'smirk': return `<path d="M188,${y + 3} Q203,${y + 6} 214,${y - 5}" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>` + lower;
      default: return `<path d="M190,${y + 1} Q200,${y + 3} 210,${y + 1}" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>` + lower;
    }
  }

  /* ---------- the shared human rig ---------- */
  function human(ch, exName, id, opt) {
    const ex = Object.assign({}, EX[exName] || EX.neutral, opt && opt.mouth ? { mouth: opt.mouth } : {});
    const g = Object.assign({ fw: 74, jw: 48, cw: 15, top: 96, chin: 300 }, ch.face || {});
    const face = facePath(g);
    const skin = ch.skin, shade = ch.skinShade || mix(ch.skin, '#5a2c22', 0.35);
    const eyeY = ch.eyeY || 204, mouthY = ch.mouthY || 265;
    const el = ch.color;
    let d = `<defs>` +
      grad(`${id}hair`, 0, 0, 0.35, 1, [[0, ch.hairHi], [0.55, ch.hair], [1, ch.hairLo]]) +
      grad(`${id}skinS`, 0, 0, 1, 0, [[0, '#ffffff', 0.08], [0.55, shade, 0], [1, shade, 0.55]]) +
      rgrad(`${id}iris`, 0.5, 0.75, 0.75, [[0, mix(ch.iris || '#5b7fa8', '#ffffff', 0.35)], [0.55, ch.iris || '#5b7fa8'], [1, mix(ch.iris || '#5b7fa8', '#000000', 0.55)]]) +
      rgrad(`${id}blush`, 0.5, 0.5, 0.5, [[0, ch.blushC || '#f0657a', 0.9], [1, ch.blushC || '#f0657a', 0]]) +
      rgrad(`${id}rim`, 0.5, 0.5, 0.5, [[0, el, 0.9], [1, el, 0]]) +
      grad(`${id}anger`, 0, 0, 0, 1, [[0, '#1a0a12', 0.9], [0.55, '#1a0a12', 0.45], [1, '#1a0a12', 0]]) +
      rgrad(`${id}vig`, 0.45, 0.42, 0.62, [[0, '#ffffff', 0.1], [0.6, shade, 0], [1, shade, 0.5]]) +
      `<clipPath id="${id}face"><path d="${face}"/></clipPath>` +
      `<filter id="${id}blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>` +
      `<filter id="${id}soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>` +
      (ch.defs ? ch.defs(id) : '') + `</defs>`;
    const H = `url(#${id}hair)`;
    let s = d;
    if (ch.back) s += ch.back(id, H, ch);
    if (ch.body) s += ch.body(id, ch);
    // neck
    s += `<path d="M${200 - 27},262 L${200 - 30},346 Q200,364 ${200 + 30},346 L${200 + 27},262 Z" fill="${skin}"/>` +
      `<ellipse cx="200" cy="${(ch.face && ch.face.chin) || 300}" rx="40" ry="22" fill="${shade}" opacity=".7" filter="url(#${id}blur)"/>`;
    if (ch.collar) s += ch.collar(id, ch);
    s += ears(g, skin, shade);
    s += `<path d="${face}" fill="${skin}"/>`;
    s += `<g clip-path="url(#${id}face)"><rect x="100" y="80" width="200" height="240" fill="url(#${id}skinS)"/>` +
      `<rect x="100" y="80" width="200" height="240" fill="url(#${id}vig)"/>` +
      `<ellipse cx="${200 - g.fw + 8}" cy="${eyeY + 34}" rx="16" ry="30" fill="${shade}" opacity=".28" filter="url(#${id}blur)"/><ellipse cx="${200 + g.fw - 8}" cy="${eyeY + 34}" rx="18" ry="32" fill="${shade}" opacity=".4" filter="url(#${id}blur)"/>` +
      `<ellipse cx="163" cy="${eyeY - 4}" rx="24" ry="13" fill="${shade}" opacity=".2" filter="url(#${id}soft)"/><ellipse cx="237" cy="${eyeY - 4}" rx="24" ry="13" fill="${shade}" opacity=".24" filter="url(#${id}soft)"/>` +
      `<path d="M206,${eyeY + 20} Q212,${eyeY + 34} 208,${eyeY + 44}" fill="none" stroke="${shade}" stroke-width="5" opacity=".22" filter="url(#${id}soft)"/>` +
      `<path d="M197,${mouthY - 12} L199,${mouthY - 4} M203,${mouthY - 12} L201,${mouthY - 4}" stroke="${shade}" stroke-width="1.4" opacity=".28"/>` +
      `<ellipse cx="200" cy="${eyeY + 48}" rx="34" ry="10" fill="#ffffff" opacity=".07" filter="url(#${id}soft)"/>` +
      `<ellipse cx="200" cy="${g.chin + 6}" rx="${g.cw + 30}" ry="12" fill="${shade}" opacity=".35" filter="url(#${id}blur)"/>` +
      (ch.bangs ? `<g transform="translate(0 7)" opacity=".28" filter="url(#${id}blur)">${ch.bangs(id, '#2a1410', ch)}</g>` : '') +
      (ch.faceMarks ? ch.faceMarks(id, ch, ex) : '') +
      `</g>`;
    // blush
    const bl = (ex.blush || 0) + (ch.blush || 0);
    if (bl > 0) s += `<ellipse cx="156" cy="${eyeY + 32}" rx="17" ry="9" fill="url(#${id}blush)" opacity="${bl}"/><ellipse cx="244" cy="${eyeY + 32}" rx="17" ry="9" fill="url(#${id}blush)" opacity="${bl}"/>`;
    // nose
    s += `<path d="M198,${eyeY + 22} Q194,${eyeY + 41} 198,${eyeY + 46} Q202,${eyeY + 48} 207,${eyeY + 44}" fill="none" stroke="${shade}" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
      `<ellipse cx="201" cy="${eyeY + 41}" rx="3" ry="2" fill="#ffffff" opacity=".22"/>`;
    // eyes and brows
    const L = 200 - (ch.eyeGap || 37), R = 200 + (ch.eyeGap || 37);
    const ES = ch.eyeS || 1.14;
    const sc = x => `translate(${x} ${eyeY}) scale(${ES}) translate(${-x} ${-eyeY})`;
    s += `<g transform="${sc(L)}">${eye(id, L, eyeY, -1, ex, ch)}</g><g transform="${sc(R)}">${eye(id, R, eyeY, 1, ex, ch)}</g>`;
    s += brow(L, eyeY, -1, ex.bIn || 0, ex.bOut || 0, ch) + brow(R, eyeY, 1, (ex.bR != null ? ex.bR : ex.bIn) || 0, ex.bR != null ? ex.bR - 2 : (ex.bOut || 0), ch);
    s += mouth(ex.mouth, mouthY, ch);
    if (ch.features) s += ch.features(id, ch, ex);
    // tears / sweat
    if (ex.tear) s += `<path d="M${R - 12},${eyeY + 12} Q${R - 16},${eyeY + 26} ${R - 13},${eyeY + 34}" fill="none" stroke="#bfe6ff" stroke-width="3" stroke-linecap="round" opacity=".85"/><circle cx="${R - 13}" cy="${eyeY + 36}" r="2.6" fill="#d8f1ff" opacity=".9"/>`;
    if (ex.sweat) s += `<path d="M266,150 Q259,166 263,172 Q268,177 272,171 Q275,164 266,150 Z" fill="#cfeeff" stroke="#7fb8de" stroke-width="1.4"/><ellipse cx="265" cy="167" rx="1.6" ry="3" fill="#fff"/>`;
    // hair in front, props, then expression shading
    if (ch.bangs) {
      s += ch.bangs(id, H, ch);
      s += `<clipPath id="${id}bang">${ch.bangs(id, '#000', ch)}</clipPath><g clip-path="url(#${id}bang)"><path d="M120,${ch.shineY || 138} Q200,${(ch.shineY || 138) - 26} 280,${ch.shineY || 138}" fill="none" stroke="${ch.hairShine || '#ffffff'}" stroke-width="9" opacity=".22" filter="url(#${id}soft)"/></g>`;
    }
    if (ch.front) s += ch.front(id, ch, ex);
    if (ex.shade) s += `<g clip-path="url(#${id}face)"><rect x="100" y="80" width="200" height="${eyeY - 40}" fill="url(#${id}anger)" opacity="${ex.shade * 2.4}"/></g>`;
    // element rim light down the right side
    s += `<g clip-path="url(#${id}face)"><path d="M${200 + g.fw - 1},150 C${200 + g.fw + 1},200 ${200 + g.jw + 20},252 ${200 + g.jw + 2},${g.chin - 24}" fill="none" stroke="${el}" stroke-width="7" opacity=".45" filter="url(#${id}soft)"/></g>`;
    return s;
  }

  /* ---------- hair & clothing building blocks ---------- */
  const strands = (paths, c, w, a) => paths.map(p => `<path d="${p}" fill="none" stroke="${c}" stroke-width="${w || 1.6}" stroke-linecap="round" opacity="${a || 0.45}"/>`).join('');
  const shoulders = (fill, extra) => `<path d="M30,520 C40,424 100,370 166,354 L234,354 C300,370 360,424 370,520 Z" fill="${fill}"/>${extra || ''}`;

  /* ---------- the cast ---------- */
  const CAST = {
    kestrel: {
      color: '#ffd35a', skin: '#efc29c', skinShade: '#c98b6a', iris: '#4f9e6e', lip: '#d07a72',
      hair: '#b67835', hairHi: '#e0a95a', hairLo: '#6b3e18', browC: '#7a4a20', lash: 2.8,
      face: { fw: 72, jw: 44, cw: 13 },
      back: (id, H) => `<path d="M114,236 C104,176 106,128 126,98 L114,72 L146,84 L152,54 L180,74 L198,44 L216,72 L246,52 L250,84 L284,72 L274,102 C294,128 296,180 286,236 C278,206 268,182 258,166 L142,166 C132,182 122,206 114,236 Z" fill="${H}"/>`,
      body: () => shoulders('#3d4a35', `<path d="M118,384 C140,372 168,366 182,366 L200,420 L218,366 C232,366 260,372 282,384 L276,520 L124,520 Z" fill="#33402d"/><path d="M60,470 L340,470" stroke="#ffd35a" stroke-width="7" opacity=".85"/><path d="M196,420 L196,520" stroke="#20281c" stroke-width="3"/>`),
      collar: () => `<path d="M136,352 C150,334 172,338 182,350 C178,372 160,386 140,384 C128,374 128,362 136,352 Z M264,352 C250,334 228,338 218,350 C222,372 240,386 260,384 C272,374 272,362 264,352 Z" fill="#d9c7a6"/><path d="M140,360 Q156,358 170,368 M260,360 Q244,358 230,368" stroke="#b49c78" stroke-width="2" fill="none"/>`,
      bangs: (id, H) => `<path d="M124,184 L128,126 C146,90 254,90 272,126 L276,184 L264,146 L254,174 L240,136 L224,168 L210,128 L194,166 L180,130 L166,170 L152,138 L140,176 Z" fill="${H}"/>`,
      faceMarks: () => [[168, 236], [176, 240], [160, 241], [232, 236], [224, 240], [240, 241], [171, 246], [229, 246]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#a5603e" opacity=".55"/>`).join(''),
      front: (id) => `<path d="M118,126 Q200,104 282,126" fill="none" stroke="#2b2420" stroke-width="9"/>` +
        [168, 232].map(x => `<circle cx="${x}" cy="116" r="21" fill="#3a3330"/><circle cx="${x}" cy="116" r="16" fill="url(#${id}lens)"/><path d="M${x - 9},108 Q${x - 2},102 ${x + 6},106" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>`).join('') +
        `<path d="M186,116 L214,116" stroke="#3a3330" stroke-width="6"/>` +
        `<circle cx="279" cy="214" r="15" fill="#2b2b2b"/><circle cx="279" cy="214" r="10" fill="#ffd35a"/><circle cx="279" cy="214" r="5" fill="#2b2b2b"/>` +
        `<path d="M284,226 Q270,286 226,284" fill="none" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/><ellipse cx="224" cy="284" rx="6" ry="5" fill="#ffd35a"/>`,
      defs: id => rgrad(`${id}lens`, 0.4, 0.35, 0.7, [[0, '#ffe7a3'], [0.5, '#f0a64a'], [1, '#7a3f12']]),
    },
    ox: {
      color: '#5ccf63', skin: '#8a5a3e', skinShade: '#5e3826', iris: '#4a3022', lip: '#8a4a3e', lipInk: '#3a1d17',
      hair: '#1c1714', hairHi: '#3a302a', hairLo: '#0e0b09', browC: '#1b1512', lash: 2.4, flick: false, eyeO: 0.82, browT: 6, browArch: 0,
      face: { fw: 82, jw: 60, cw: 26, chin: 310 }, mouthY: 272,
      body: () => shoulders('#2f3a2c', `<path d="M70,440 C110,400 150,384 168,380 L170,520 L80,520 Z M330,440 C290,400 250,384 232,380 L230,520 L320,520 Z" fill="#b6e04a" opacity=".9"/><path d="M90,470 L166,454 M310,470 L234,454" stroke="#e6eef0" stroke-width="8" opacity=".85"/>`),
      collar: () => `<path d="M160,360 L200,392 L240,360 L246,374 L200,410 L154,374 Z" fill="#26301f"/>`,
      back: (id) => `<path d="M124,170 C130,112 164,92 200,92 C236,92 270,112 276,170 C266,136 238,118 200,118 C162,118 134,136 124,170 Z" fill="#17120f"/>`,
      faceMarks: (id, ch) => `<path d="M140,252 C150,290 176,318 200,322 C224,318 250,290 260,252 C252,280 236,292 222,290 C214,300 186,300 178,290 C164,292 148,280 140,252 Z" fill="#1d1612" opacity=".88"/>` +
        `<path d="M176,264 Q200,252 224,264 Q212,268 200,264 Q188,268 176,264 Z" fill="#1d1612"/>`,
      features: () => `<path d="M154,176 L168,198" stroke="#c48f72" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`,
      front: () => `<path d="M110,150 C110,82 156,50 200,50 C244,50 290,82 290,150 Z" fill="url(#oxhat)"/><path d="M98,150 Q200,128 302,150 L304,160 Q200,140 96,160 Z" fill="#c9861f"/><path d="M200,52 L200,148" stroke="#f2c25a" stroke-width="6" opacity=".6"/>` +
        `<rect x="184" y="94" width="32" height="22" rx="5" fill="#2a2a2a"/><circle cx="200" cy="105" r="8" fill="#fff7d6"/><circle cx="200" cy="105" r="14" fill="#fff2b0" opacity=".35"/>` +
        `<path d="M130,120 L142,110 M260,124 L250,112" stroke="#8f5a12" stroke-width="2" opacity=".6"/>`,
      defs: () => grad('oxhat', 0, 0, 0.3, 1, [[0, '#ffd166'], [0.6, '#e8a531'], [1, '#a8661a']]),
    },
    lantern: {
      color: '#3ea8ff', skin: '#f2cdb0', skinShade: '#cf987a', iris: '#6a5240', lip: '#c47a74',
      hair: '#4a3328', hairHi: '#7a5a48', hairLo: '#2a1b14', browC: '#4a3328', lash: 2.6,
      face: { fw: 72, jw: 46, cw: 15 },
      back: (id, H) => `<circle cx="200" cy="74" r="28" fill="${H}"/><path d="M120,250 C110,160 138,82 200,80 C262,82 290,160 280,250 C272,214 266,184 262,166 L138,166 C134,184 128,214 120,250 Z" fill="${H}"/>` + strands(['M188,56 Q200,70 214,58', 'M182,80 Q200,92 220,80'], '#a88b78', 2),
      body: () => shoulders('#e9eef2', `<path d="M150,368 L200,452 L250,368 L262,372 L214,520 L186,520 L138,372 Z" fill="#cfd8de"/><path d="M200,452 L200,520" stroke="#b4c0c8" stroke-width="2"/><rect x="246" y="408" width="26" height="26" rx="3" fill="#3ea8ff"/><path d="M259,412 L259,430 M250,421 L268,421" stroke="#fff" stroke-width="5"/>`),
      collar: () => `<path d="M170,352 Q200,380 230,352 L236,368 Q200,398 164,368 Z" fill="#7aa9c9"/><path d="M200,380 L200,404" stroke="#c9a24a" stroke-width="2"/><rect x="193" y="402" width="14" height="18" rx="3" fill="#ffd35a"/><rect x="195" y="406" width="10" height="10" rx="2" fill="#fff4c2"/>`,
      bangs: (id, H) => `<path d="M126,196 C122,126 160,92 200,96 C240,92 278,126 274,196 C268,152 246,122 206,116 L200,106 L194,116 C154,122 132,152 126,196 Z" fill="${H}"/>` + strands(['M140,170 Q156,128 196,112', 'M260,170 Q246,130 206,114'], '#c8b4a6', 2.2, 0.55),
      features: (id, ch) => `<path d="M${200 - 37 - 26},210 l-7,4 M${200 - 37 - 26},216 l-7,1" stroke="#b07a62" stroke-width="1.3" opacity=".55"/><path d="M${237 + 26},210 l7,4 M${237 + 26},216 l7,1" stroke="#b07a62" stroke-width="1.3" opacity=".55"/>`,
      front: () => [163, 237].map(x => `<circle cx="${x}" cy="207" r="25" fill="#cfe6ff" fill-opacity=".1" stroke="#8a6a3a" stroke-width="2.6"/><path d="M${x - 14},194 Q${x - 4},188 ${x + 8},192" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>`).join('') +
        `<path d="M188,205 Q200,198 212,205" stroke="#8a6a3a" stroke-width="2.4" fill="none"/><path d="M138,204 L128,198 M262,204 L272,198" stroke="#8a6a3a" stroke-width="2.4"/>`,
    },
    moth: {
      color: '#b07cff', skin: '#f3ded6', skinShade: '#c9a4a4', iris: '#8a5ad8', lip: '#b5707e', bags: '#8a6a9a',
      hair: '#1d1724', hairHi: '#4a3a66', hairLo: '#0c0910', browC: '#221a2a', lash: 3,
      face: { fw: 70, jw: 42, cw: 12 },
      back: (id, H) => `<path d="M106,520 C96,380 100,232 110,160 C120,92 160,62 200,62 C240,62 280,92 290,160 C300,232 304,380 294,520 Z" fill="${H}"/>`,
      body: () => shoulders('#17131d', `<path d="M120,380 L200,500 L280,380" fill="none" stroke="#b07cff" stroke-width="3" opacity=".7"/>`),
      collar: () => `<path d="M150,330 C160,372 180,392 200,396 C220,392 240,372 250,330 L262,350 C252,392 228,414 200,418 C172,414 148,392 138,350 Z" fill="#231c2c"/>` +
        `<path d="M200,392 C186,378 172,380 174,392 C176,402 190,402 200,396 C210,402 224,402 226,392 C228,380 214,378 200,392 Z" fill="#c9a6ff"/><circle cx="200" cy="394" r="3" fill="#2a1f36"/>`,
      bangs: (id, H) => `<path d="M124,206 C118,124 162,84 212,86 C258,88 284,132 280,256 C272,214 262,186 246,170 C240,204 238,234 232,266 C226,222 218,192 206,170 C182,150 150,160 130,206 Z" fill="${H}"/>` +
        strands(['M214,96 Q262,120 270,220', 'M200,100 Q236,140 236,240', 'M180,100 Q150,120 138,180'], '#6a58a0', 1.8, 0.5),
      front: (id, ch) => `<path d="M128,250 C118,330 122,410 136,500 L160,500 C150,410 146,330 152,262 Z" fill="url(#${id}hair)"/><path d="M272,250 C282,330 278,410 264,500 L240,500 C250,410 254,330 248,262 Z" fill="url(#${id}hair)"/>`,
    },
    vesper: {
      color: '#ffd35a', skin: '#d9a87e', skinShade: '#a8724f', iris: '#6b4a2a', lip: '#b06a5c',
      hair: '#2a211c', hairHi: '#5a4a3e', hairLo: '#100c0a', browC: '#1d1612', lash: 2.8, eyeO: 0.86, browT: 5, browArch: 1, shineY: 116,
      face: { fw: 72, jw: 50, cw: 16 },
      back: (id, H) => `<path d="M124,190 C114,118 150,70 204,66 C256,68 290,112 280,182 C274,152 262,132 246,122 C220,108 180,106 156,118 C140,128 130,152 124,190 Z" fill="${H}"/>` +
        `<path d="M125,192 C122,170 124,150 132,138 L144,192 Z M279,188 C281,166 278,148 270,136 L258,190 Z" fill="#4a3e36"/>` +
        strands(['M131,180 l3,-8 M134,170 l3,-8 M268,178 l-3,-8 M266,168 l-3,-8'], '#2a221e', 1.2, 0.6),
      body: () => shoulders('#1b2333', `<path d="M60,430 C90,396 130,380 150,376 L146,394 C120,402 90,420 70,446 Z M340,430 C310,396 270,380 250,376 L254,394 C280,402 310,420 330,446 Z" fill="#d4a63a"/><path d="M238,420 L262,420 L262,446 L250,456 L238,446 Z" fill="#d4a63a"/><text x="250" y="442" font-size="12" font-family="Georgia,serif" text-anchor="middle" fill="#1b2333" font-weight="700">III</text>`),
      collar: () => `<path d="M160,322 L168,384 L200,396 L232,384 L240,322 L246,330 L248,394 L200,412 L152,394 L154,330 Z" fill="#232c40"/><path d="M168,384 L200,396 L232,384" fill="none" stroke="#d4a63a" stroke-width="3"/>`,
      bangs: (id, H) => `<path d="M134,166 C134,118 168,90 212,88 C250,88 276,110 278,152 C266,132 244,118 216,118 C192,118 168,126 152,144 C144,152 138,160 134,166 Z" fill="${H}"/>` +
        `<path d="M150,138 C170,104 214,92 250,104 C236,104 214,108 196,118 C180,124 162,132 150,138 Z" fill="${H}" opacity=".9"/>` +
        strands(['M148,142 Q186,100 252,108', 'M140,156 Q176,116 240,116', 'M164,118 Q214,94 268,128', 'M156,130 Q200,104 262,118'], '#7a6a5e', 1.6, 0.5),
      features: () => `<path d="M146,236 L168,256" stroke="#e8c2a4" stroke-width="2.6" stroke-linecap="round"/><path d="M146,236 L168,256" stroke="#9a5e44" stroke-width="1" stroke-linecap="round" opacity=".6"/>`,
      front: () => `<path d="M272,206 C284,204 288,222 280,232 L276,248" fill="none" stroke="#2b2b2b" stroke-width="5" stroke-linecap="round"/><circle cx="276" cy="214" r="6" fill="#ffd35a"/><path d="M276,248 Q272,300 258,330" fill="none" stroke="#2b2b2b" stroke-width="2" opacity=".7"/>`,
    },
    silt: {
      color: '#ff6b3d', skin: '#c9926a', skinShade: '#93603f', iris: '#7a5a2a', lip: '#a8605a',
      hair: '#8a3e24', hairHi: '#c06a3e', hairLo: '#4a1e10', browC: '#5a2414', lash: 2.7,
      face: { fw: 70, jw: 44, cw: 13 },
      back: () => `<path d="M92,340 C76,200 118,62 200,56 C282,62 324,200 308,340 C292,300 282,250 278,200 C274,128 242,100 200,100 C158,100 126,128 122,200 C118,250 108,300 92,340 Z" fill="url(#siltHood)"/>`,
      body: () => shoulders('#2e2b2a', `<path d="M60,520 C70,440 100,404 134,392 L150,520 Z M340,520 C330,440 300,404 266,392 L250,520 Z" fill="#3a3634"/>`),
      collar: () => `<path d="M118,300 C150,334 250,334 282,300 C304,330 304,372 272,392 C232,414 168,414 128,392 C96,372 96,330 118,300 Z" fill="url(#siltScarf)"/>` +
        `<path d="M128,330 Q200,360 272,330 M122,352 Q200,384 278,352" fill="none" stroke="#8e1e10" stroke-width="3" opacity=".55"/><path d="M250,384 C262,420 258,470 242,520 L210,520 C226,470 232,430 226,396 Z" fill="#c8321c"/>`,
      bangs: (id, H) => `<path d="M126,200 C124,138 156,108 200,106 C244,108 276,138 274,200 L262,168 L254,192 L242,150 L230,186 L216,146 L204,184 L190,148 L178,186 L166,152 L156,190 L146,160 L136,196 Z" fill="${H}"/>`,
      faceMarks: () => `<ellipse cx="248" cy="246" rx="16" ry="9" fill="#3a2a22" opacity=".35"/>`,
      features: () => `<rect x="190" y="226" width="20" height="9" rx="2" fill="#e8d2ae" transform="rotate(-14 200 230)"/><path d="M194,229 l12,-3" stroke="#c4a882" stroke-width="1.2" transform="rotate(-14 200 230)"/>`,
      front: () => `<path d="M108,200 C112,120 150,86 200,84 C250,86 288,120 292,200 C286,150 252,108 200,108 C148,108 114,150 108,200 Z" fill="#3c3836"/><path d="M118,190 C126,132 160,104 200,102" fill="none" stroke="#56504c" stroke-width="3" opacity=".7"/>`,
      defs: () => grad('siltHood', 0, 0, 0.3, 1, [[0, '#4a4644'], [1, '#232120']]) + grad('siltScarf', 0, 0, 0, 1, [[0, '#ff6a40'], [0.6, '#d93b20'], [1, '#8e1e10']]),
    },
    juno: {
      color: '#3ea8ff', skin: '#6e4530', skinShade: '#47291b', iris: '#3a2416', lip: '#7a3e34', lipInk: '#341812',
      hair: '#2a1d16', hairHi: '#5a4234', hairLo: '#140d09', browC: '#1d130d', lash: 3, blushC: '#c0505a',
      face: { fw: 72, jw: 45, cw: 14 },
      back: (id, H) => `<path d="M104,360 C92,240 104,120 158,82 C182,68 218,68 242,82 C296,120 308,240 296,360 Z" fill="${H}"/>` +
        strands(Array.from({ length: 12 }, (_, i) => { const x = 112 + i * 16; return `M${x},${130 + Math.abs(6 - i) * 6} Q${x + (i % 2 ? 6 : -6)},250 ${x + (i % 2 ? -4 : 4)},350`; }), '#5a4234', 3, 0.7),
      body: () => shoulders('#14454d', `<path d="M134,372 L200,470 L266,372 L280,378 L214,520 L186,520 L120,378 Z" fill="#0f353b"/><circle cx="268" cy="418" r="10" fill="#e9c46a"/><path d="M262,418 a6,6 0 0 1 12,0 M258,418 a10,10 0 0 1 20,0" fill="none" stroke="#14454d" stroke-width="2"/>`),
      collar: () => `<path d="M156,330 L164,380 L200,404 L236,380 L244,330 L256,344 L250,392 L200,424 L150,392 L144,344 Z" fill="#1b5a63"/>`,
      bangs: (id, H) => `<path d="M128,176 C134,116 166,94 200,94 C234,94 266,116 272,176 C262,136 236,114 200,114 C164,114 138,136 128,176 Z" fill="${H}"/>` + strands(['M150,140 Q170,112 200,108', 'M250,140 Q230,112 200,108', 'M200,96 L200,112'], '#7a5a48', 2, 0.6),
      front: (id) => `<path d="M134,160 C120,210 118,270 128,330" fill="none" stroke="url(#${id}hair)" stroke-width="11" stroke-linecap="round"/><path d="M148,154 C138,200 136,250 142,300" fill="none" stroke="url(#${id}hair)" stroke-width="9" stroke-linecap="round"/>` +
        `<path d="M122,190 C112,48 288,48 278,190" fill="none" stroke="#2b2b2b" stroke-width="6"/><rect x="112" y="186" width="20" height="40" rx="9" fill="#2b2b2b"/><rect x="268" y="186" width="20" height="40" rx="9" fill="#2b2b2b"/><rect x="272" y="196" width="12" height="20" rx="5" fill="#3ea8ff"/>` +
        `<path d="M120,222 Q132,286 176,288" fill="none" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/><ellipse cx="178" cy="288" rx="6" ry="5" fill="#3ea8ff"/>` +
        `<circle cx="130" cy="246" r="7" fill="none" stroke="#e9c46a" stroke-width="2.4"/>`,
    },
    rake: {
      color: '#5ccf63', skin: '#e6b48e', skinShade: '#b47c58', iris: '#7a6a2a', lip: '#b06a5a', goldTooth: true,
      hair: '#5a3e24', hairHi: '#8a6a44', hairLo: '#2e1e10', browC: '#3e2a16', lash: 2.6, flick: false, eyeO: 0.84, browT: 5.4,
      face: { fw: 74, jw: 50, cw: 17 },
      back: (id, H) => `<path d="M118,240 C110,190 116,150 130,130 L270,130 C284,150 290,190 282,240 C274,210 266,190 258,178 L142,178 C134,190 126,210 118,240 Z" fill="${H}"/>`,
      body: () => shoulders('#5a4632', `<path d="M110,390 C140,374 166,368 176,368 L188,520 L100,520 Z M290,390 C260,374 234,368 224,368 L212,520 L300,520 Z" fill="#3e5a34"/><rect x="118" y="430" width="34" height="28" rx="4" fill="#33492b"/><rect x="248" y="430" width="34" height="28" rx="4" fill="#33492b"/><circle cx="135" cy="425" r="6" fill="#e2b33c"/><circle cx="265" cy="472" r="5" fill="#c0c0c0"/>`),
      collar: () => `<path d="M150,334 C170,356 230,356 250,334 L262,358 C236,392 164,392 138,358 Z" fill="#a8322a"/><path d="M160,350 l6,6 M180,358 l6,6 M204,360 l6,6 M226,356 l6,6" stroke="#e8c070" stroke-width="2"/>`,
      faceMarks: () => Array.from({ length: 60 }, (_, i) => { const a = (i * 137.5) * Math.PI / 180, r = 22 + (i % 7) * 4; return `<circle cx="${f1(200 + Math.cos(a) * r * 1.6)}" cy="${f1(282 + Math.abs(Math.sin(a)) * r * 0.55)}" r="1" fill="#5a3a24" opacity=".45"/>`; }).join(''),
      features: () => '',
      front: () => `<path d="M136,138 C134,80 160,56 200,56 C240,56 266,80 264,138 Z" fill="url(#rakeHat)"/><path d="M138,124 Q200,112 262,124 L262,138 Q200,126 138,138 Z" fill="#7a2a20"/>` +
        `<path d="M66,140 C66,118 334,118 334,140 C334,160 66,160 66,140 Z" fill="#5e4026"/><path d="M80,140 C120,130 280,130 320,140" fill="none" stroke="#7a5634" stroke-width="3"/><path d="M128,146 L140,160 L132,174 M272,146 L262,160 L270,176" stroke="url(#rakeHat)" stroke-width="7" fill="none" opacity=".0"/>` +
        `<path d="M128,150 C126,166 128,182 132,196 L146,160 Z M272,150 C274,166 272,182 268,196 L254,160 Z" fill="#5a3e24"/>`,
      defs: () => grad('rakeHat', 0, 0, 0.4, 1, [[0, '#8a6440'], [1, '#4a321c']]),
    },
  };
  // a few props reference fixed ids; keep them unique per render
  function uniq(svg, id) { return svg.replace(/(oxhat|siltHood|siltScarf|rakeHat)/g, m => id + m); }

  /* ---------- ECHO: the archive's custodian, a hologram ---------- */
  function echo(exName, id, opt) {
    const ex = Object.assign({}, EX[exName] || EX[ECHO_MAP[exName]] || EX.neutral, opt && opt.mouth ? { mouth: opt.mouth } : {});
    const glitch = exName === 'glitch';
    const ch = {
      color: '#f0a64a', iris: '#ffd38a', sclera: '#fff3dc', ink: '#ffcf7a', lash: 2.2, flick: true, lipInk: '#ffd9a0', lip: '#ffb860',
      hairLo: '#ffbf66', browC: '#ffcf80', irisR: 0.9,
    };
    const face = facePath({ fw: 70, jw: 44, cw: 13, top: 98, chin: 304 });
    let s = `<defs>` +
      grad(`${id}h`, 0, 0, 0, 1, [[0, '#ffe2a8', 0.55], [0.6, '#f0a64a', 0.32], [1, '#a8561a', 0.12]]) +
      rgrad(`${id}iris`, 0.5, 0.5, 0.6, [[0, '#ffffff'], [0.5, '#ffd38a'], [1, '#e07a1a']]) +
      rgrad(`${id}halo`, 0.5, 0.5, 0.5, [[0, '#ffd38a', 0.5], [0.6, '#f0a64a', 0.12], [1, '#f0a64a', 0]]) +
      `<pattern id="${id}scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.3" fill="#fff4dc" opacity=".22"/></pattern>` +
      `<clipPath id="${id}face"><path d="${face}"/></clipPath>` +
      `<filter id="${id}glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
      `<filter id="${id}blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>` +
      `</defs>`;
    s += `<circle cx="200" cy="210" r="168" fill="url(#${id}halo)"/>`;
    // rings
    s += `<g fill="none" stroke="#ffcf80" filter="url(#${id}glow)"><ellipse cx="200" cy="104" rx="104" ry="20" stroke-width="2" opacity=".75"/><ellipse cx="200" cy="104" rx="84" ry="14" stroke-width="1" stroke-dasharray="6 5" opacity=".7"/>` +
      `<ellipse cx="200" cy="330" rx="140" ry="22" stroke-width="1.6" opacity=".45"/></g>`;
    // light ribbons where hair would be
    s += `<g fill="none" stroke="#ffd59a" stroke-linecap="round" filter="url(#${id}glow)" opacity=".7">` +
      ['M132,170 C110,120 140,70 200,66 C258,70 292,118 270,170', 'M126,200 C96,150 118,86 172,60', 'M274,200 C304,150 282,86 228,60', 'M124,230 C88,250 96,330 70,380', 'M276,230 C312,250 304,330 330,380']
        .map((d, i) => `<path d="${d}" stroke-width="${i ? 1.6 : 2.4}" stroke-dasharray="${i ? '14 6 3 6' : ''}"/>`).join('') + `</g>`;
    // body: a lattice of light
    s += `<path d="M40,520 C52,428 110,378 170,364 L230,364 C290,378 348,428 360,520 Z" fill="url(#${id}h)" opacity=".75"/>` +
      `<g stroke="#ffd59a" stroke-width="1" opacity=".45" fill="none">${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${70 + i * 52},520 L${170 + i * 12},364"/>`).join('')}<path d="M80,450 Q200,410 320,450"/><path d="M58,490 Q200,450 342,490"/></g>`;
    s += `<path d="M174,270 L172,352 Q200,368 228,352 L226,270 Z" fill="url(#${id}h)" opacity=".8"/>`;
    // face
    s += `<path d="${face}" fill="url(#${id}h)" stroke="#ffd59a" stroke-width="2" filter="url(#${id}glow)"/>`;
    s += `<g clip-path="url(#${id}face)" opacity=".9"><rect x="100" y="80" width="200" height="240" fill="url(#${id}scan)"/>` +
      `<path d="M150,120 C170,140 170,170 160,190 M250,120 C230,140 230,170 240,190 M200,100 L200,150 M140,250 C160,270 180,280 200,282 C220,280 240,270 260,250" stroke="#fff0d0" stroke-width="1" fill="none" opacity=".45"/>` +
      `<circle cx="200" cy="138" r="5" fill="#fff4dc" opacity=".9"/><path d="M200,143 L200,160 M193,152 L207,152" stroke="#fff4dc" stroke-width="1.2" opacity=".7"/></g>`;
    const eyeY = 206;
    s += `<g filter="url(#${id}glow)">` + eye(id, 163, eyeY, -1, ex, ch) + eye(id, 237, eyeY, 1, ex, ch) +
      brow(163, eyeY, -1, ex.bIn || 0, ex.bOut || 0, ch) + brow(237, eyeY, 1, (ex.bR != null ? ex.bR : ex.bIn) || 0, ex.bR != null ? ex.bR - 2 : (ex.bOut || 0), ch) +
      `<path d="M198,${eyeY + 24} Q195,${eyeY + 40} 199,${eyeY + 45} Q203,${eyeY + 46} 206,${eyeY + 43}" fill="none" stroke="#ffd59a" stroke-width="1.6" opacity=".7"/>` +
      mouth(ex.mouth === 'grin' ? 'smile' : ex.mouth === 'grit' ? 'firm' : ex.mouth, 270, ch) + `</g>`;
    if (ex.tear) s += `<path d="M225,218 Q221,232 224,242" fill="none" stroke="#fff4dc" stroke-width="2.4" stroke-linecap="round" filter="url(#${id}glow)"/>`;
    if (ex.shade) s += `<g clip-path="url(#${id}face)"><rect x="100" y="90" width="200" height="130" fill="#4a1a00" opacity=".35" filter="url(#${id}blur)"/></g>`;
    if (glitch) s += `<g opacity=".85">${[[120, 150, 90, 8], [210, 196, 70, 6], [96, 260, 120, 5], [180, 300, 110, 7], [230, 120, 60, 5]].map(([x, y, w, h], i) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${i % 2 ? '#7ff0ff' : '#ff6a4a'}" opacity=".55"/>`).join('')}</g>` +
      `<path d="${face}" fill="none" stroke="#7ff0ff" stroke-width="2" transform="translate(5 -2)" opacity=".45"/><path d="${face}" fill="none" stroke="#ff6a4a" stroke-width="2" transform="translate(-5 2)" opacity=".4"/>`;
    // data motes
    s += `<g fill="#fff0c8">${[[96, 140, 2], [304, 170, 2.4], [82, 260, 1.6], [318, 290, 1.8], [140, 70, 1.6], [262, 64, 2], [330, 210, 1.4], [70, 200, 1.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity=".8"/>`).join('')}</g>`;
    return s;
  }
  const ECHO_MAP = { warm: 'happy', alarmed: 'surprised', glitch: 'worried', calm: 'neutral', playful: 'smirk' };

  function svg(who, expr, cls, opt) {
    const id = 'pt' + (++seq) + '_';
    let body;
    if (who === 'echo') body = echo(expr, id, opt);
    else if (CAST[who]) body = uniq(human(CAST[who], expr, id, opt), id);
    else return '';
    return `<svg class="${cls || 'portrait'}" viewBox="0 0 400 520" role="img" aria-label="${who} (${expr || 'neutral'})" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  }
  const canTalk = (who, expr) => {
    const ex = EX[expr] || EX[ECHO_MAP[expr]] || EX.neutral;
    return !['grin', 'o', 'grit', 'talk'].includes(ex.mouth);
  };
  return { svg, canTalk, has: who => who === 'echo' || !!CAST[who], CAST, EXPRESSIONS, ECHO_EXPRESSIONS: EXPRESSIONS.concat(Object.keys(ECHO_MAP)) };
})();
