/* ============================================================
   WRAITHBINDER — art access layer: cached, lazily generated images
   ============================================================ */
// Creature art is path-traced offline (tools/blender) and shipped as image files next to the page:
//   art/s/<key>.webp  transparent creature render (battle sprites, portraits, silhouettes via CSS)
//   art/c/<key>.webp  finished card illustration with its ornate frame
const ART_V = '6';
const Sprites = {
  url: key => `art/s/${key}.webp?v=${ART_V}`,
  card: key => `art/c/${key}.webp?v=${ART_V}`,
  peek(key, o) { return o && o.card ? this.card(key) : this.url(key); },
};
function artImg(key, o) {
  o = o || {};
  const cls = (o.cls || '') + (o.sil ? ' sil' : '');
  return `<img class="${cls}" src="${Sprites.peek(key, o)}" decoding="async" loading="lazy" alt="${o.alt ? String(o.alt).replace(/"/g, '&quot;') : ''}"${o.id ? ` id="${o.id}"` : ''}${o.style ? ` style="${o.style}"` : ''}>`;
}
// warm the browser cache for owned Wraiths during idle time
function warmArt() {
  if (!S) return;
  const keys = [...new Set(S.cards.map(c => c.sp))];
  let i = 0;
  const idle = window.requestIdleCallback || (fn => setTimeout(() => fn({ timeRemaining: () => 8 }), 60));
  const work = dl => {
    while (i < keys.length && dl.timeRemaining() > 2) { const a = new Image(); a.src = Sprites.card(keys[i]); const b = new Image(); b.src = Sprites.url(keys[i]); i++; }
    if (i < keys.length) idle(work);
  };
  idle(work);
}

/* Element glyphs (inline SVG) */
const EL_SVG = {
  blaze: '<path d="M8 1.2c.7 2.3 3.9 4 3.9 7.6A3.9 3.9 0 0 1 4.1 9c0-1.7.8-2.8 1.8-3.7-.1 1.4.5 2.4 1.3 2.7C6.6 5.9 7 3.2 8 1.2z"/>',
  tide: '<path d="M8 1.5c2.2 3 4.3 5.4 4.3 8a4.3 4.3 0 0 1-8.6 0C3.7 6.9 5.8 4.5 8 1.5z"/>',
  grove: '<path d="M13.5 2.5C7 2.4 3 5.5 3 10c0 1.2.4 2.3 1 3.1l-1.4 1.4.9.9 1.4-1.4c.8.6 1.9 1 3.1 1 4.5 0 6-5 5.5-12.5zM5.6 11.4c1.6-2.4 3.6-4.2 6-5.6-1.9 1.7-3.6 3.6-5 5.9z"/>',
  radiant: '<path d="M8 .8l1.3 4.3L13.6 3 11.4 7.2 15.2 8l-3.8.8 2.2 4.2-4.3-2.1L8 15.2l-1.3-4.3L2.4 13l2.2-4.2L.8 8l3.8-.8L2.4 3l4.3 2.1z"/>',
  umbral: '<path d="M10.8 1.6A6.6 6.6 0 1 0 14.4 11a5.4 5.4 0 0 1-3.6-9.4z"/>',
};
function elIcon(el, cls) { return `<svg class="el-ico ${cls || ''}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" style="color:${ELEMENTS[el].color}">${EL_SVG[el]}</svg>`; }
