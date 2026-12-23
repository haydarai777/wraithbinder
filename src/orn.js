/* ============================================================
   WRAITHBINDER — ornament set: gold SVG frames & dividers as CSS vars
   ============================================================ */
const ORN = (() => {
  const gold = `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c8"/><stop offset=".33" stop-color="#c8923a"/><stop offset=".58" stop-color="#ffe39a"/><stop offset="1" stop-color="#7a5010"/></linearGradient>`;
  const corner = `<g id="c" fill="url(#g)">
      <path d="M2 2h22v3H8.5A3.5 3.5 0 0 0 5 8.5V24H2z"/>
      <path d="M9.5 21c0-7.5 4.2-11.5 10.6-11.5 4.6 0 6.9 3.1 5.2 6.1-1.4 2.4-5 2-5.1-.4 0-1.6 1.9-2.2 2.6-.9-.7-2.6-6.9-2.2-9.1 2.7-.9 2-1.3 3.7-1.3 4z"/>
      <path d="M21 9.5c-4.5 0-6.9 1.6-8.3 3.4 2.6-1.3 5.3-1.7 8.3-1.4z"/>
      <path d="M5.5 5.5l3.2 0 0 3.2z"/>
      <circle cx="30.5" cy="3.5" r="1.7"/><circle cx="3.5" cy="30.5" r="1.7"/>
    </g>`;
  const frame = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs>${gold}</defs>
    <g fill="none" stroke="url(#g)"><rect x="3" y="3" width="90" height="90" rx="2" stroke-width="1.8"/><rect x="7.5" y="7.5" width="81" height="81" stroke-width=".8" stroke-opacity=".6"/></g>
    ${corner}
    <use href="#c" transform="matrix(-1 0 0 1 96 0)"/><use href="#c" transform="matrix(1 0 0 -1 0 96)"/><use href="#c" transform="matrix(-1 0 0 -1 96 96)"/></svg>`;
  const frameSm = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs>${gold}</defs>
    <g fill="none" stroke="url(#g)"><rect x="1.5" y="1.5" width="45" height="45" rx="1.5" stroke-width="1.1" stroke-opacity=".85"/></g>
    <g id="c" fill="url(#g)"><path d="M1 1h11v2H4.5A1.5 1.5 0 0 0 3 4.5V12H1z"/><path d="M5 5h3v3z"/></g>
    <use href="#c" transform="matrix(-1 0 0 1 48 0)"/><use href="#c" transform="matrix(1 0 0 -1 0 48)"/><use href="#c" transform="matrix(-1 0 0 -1 48 48)"/></svg>`;
  const gem = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 10"><defs>${gold}</defs><path d="M6 0.5 11 5 6 9.5 1 5z" fill="url(#g)"/><path d="M6 2.6 8.4 5 6 7.4 3.6 5z" fill="#fff6d8" opacity=".7"/></svg>`;
  const crest = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 16"><defs>${gold}</defs><g fill="url(#g)"><path d="M60 1l6 7-6 7-6-7z"/><path d="M50 8c-8-5-20-6-48-1 28-3 38-2 48 3zM70 8c8-5 20-6 48-1-28-3-38-2-48 3z"/><circle cx="44" cy="8" r="1.6"/><circle cx="76" cy="8" r="1.6"/></g></svg>`;
  const sigil = (() => {
    let p = '';
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; p += `<line x1="${50 + Math.cos(a) * 42}" y1="${50 + Math.sin(a) * 42}" x2="${50 + Math.cos(a) * 46}" y2="${50 + Math.sin(a) * 46}"/>`; }
    let star = ''; for (let i = 0; i <= 12; i++) { const a = i * 5 / 6 * Math.PI * 2 - Math.PI / 2; star += `${i ? 'L' : 'M'}${(50 + Math.cos(a) * 38).toFixed(1)} ${(50 + Math.sin(a) * 38).toFixed(1)}`; }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke="#ffd98a" stroke-width=".8" opacity=".85"><circle cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="41"/><circle cx="50" cy="50" r="20"/>${p}<path d="${star}Z"/></g></svg>`;
  })();
  const tex = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .92  0 0 0 0 .8  0 0 0 .07 0"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>`;
  const url = svg => `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' '))}")`;
  return { frame: url(frame), frameSm: url(frameSm), gem: url(gem), crest: url(crest), sigil: url(sigil), tex: url(tex) };
})();
(function applyOrnaments() {
  const st = document.documentElement.style;
  st.setProperty('--orn-frame', ORN.frame);
  st.setProperty('--orn-frame-sm', ORN.frameSm);
  st.setProperty('--orn-gem', ORN.gem);
  st.setProperty('--orn-crest', ORN.crest);
  st.setProperty('--orn-sigil', ORN.sigil);
  st.setProperty('--orn-tex', ORN.tex);
})();
// scene images as data URLs (for CSS backgrounds of banners and heroes)
const SceneURL = new Map();
function sceneURL(kind, w, h, seed) {
  if (photoURL(kind)) return photoURL(kind);
  const id = kind + w + 'x' + h + (seed || 0);
  if (!SceneURL.has(id)) { try { SceneURL.set(id, sceneCanvas(kind, w, h, seed).toDataURL('image/jpeg', 0.82)); } catch (e) { SceneURL.set(id, ''); } }
  return SceneURL.get(id);
}
