/* ============================================================
   WRAITHBINDER — interface: screens, modals, story, flows
   ============================================================ */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

const ICON = {
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  board: '<path d="M3 20h18"/><rect x="9" y="5" width="6" height="15"/><rect x="3" y="11" width="6" height="9"/><rect x="15" y="14" width="6" height="6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  cards: '<rect x="3" y="6" width="12" height="15" rx="1"/><path d="M8 3h11a1 1 0 0 1 1 1v13"/>',
  helix: '<path d="M7 2c0 5 10 6 10 11s-10 5-10 9"/><path d="M17 2c0 5-10 6-10 11s10 5 10 9"/><path d="M8.5 6h7M8.5 18h7M10 12h4"/>',
  book: '<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" fill="currentColor"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  aether: '<path d="M12 2l7 7-7 13L5 9z" fill="currentColor" stroke="none"/><path d="M5 9h14" stroke="#000" stroke-opacity=".35"/>',
  bp: '<path d="M5 12a7 7 0 0 1 14 0M8.5 12a3.5 3.5 0 0 1 7 0"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M12 14v7"/>',
  cr: '<path d="M12 2l8 5v10l-8 5-8-5V7z"/><path d="M14.5 9.5h-3.5a1.75 1.75 0 0 0 0 3.5h2a1.75 1.75 0 0 1 0 3.5H9.5M12 7.5v1.5M12 16.5V18"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  rift: '<path d="M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0"/><path d="M12 6a6 6 0 0 1 6 6M12 18a6 6 0 0 1-6-6M18 12a6 6 0 0 1-6 6M6 12a6 6 0 0 1 6-6" /><path d="M12 2a10 10 0 0 1 10 10M2 12A10 10 0 0 1 12 2"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  radio: '<path d="M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2M8 8a5 5 0 0 0 0 8M16 8a5 5 0 0 1 0 8"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14 7v2M14 11v2M14 15v2"/>',
  skull: '<path d="M5 11a7 7 0 0 1 14 0c0 2.6-1 4-2.5 5v3h-9v-3C6 15 5 13.600 5 11z"/><circle cx="9.300" cy="11.500" r="1.500" fill="currentColor"/><circle cx="14.700" cy="11.500" r="1.500" fill="currentColor"/><path d="M12 14v1.500M10 19v2M14 19v2"/>',
  camp: '<path d="M12 3c1 3 4 4.500 4 8a4 4 0 0 1-8 0c0-1.500.700-2.500 1.500-3.500.300 1 .800 1.500 1.500 1.500 0-2-.500-4 1-6z"/><path d="M4 21l16-4M4 17l16 4"/>',
  chest: '<path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v9H4z"/><path d="M4 12h16M10 12v3h4v-3"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
  gift: '<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1s6 1 6 1zM12 8c2-4 6-4 6-1s-6 1-6 1z"/>',
  sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
};
function ico(name, cls) { return `<svg class="${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name] || ''}</svg>`; }
function helixMark(cls) {
  let d = '';
  for (let i = 0; i <= 12; i++) {
    const y = 6 + i * 5.2, a = Math.sin(i * 0.62) * 22;
    d += `<circle cx="${37 + a}" cy="${y}" r="2.6" fill="#f2a83b"/><circle cx="${37 - a}" cy="${y}" r="2.6" fill="#67d4ff"/>`;
    if (i % 2 === 0) d += `<line x1="${37 + a}" y1="${y}" x2="${37 - a}" y2="${y}" stroke="#ece6d8" stroke-opacity=".35" stroke-width="1.4"/>`;
  }
  return `<svg class="helix-mark ${cls || ''}" viewBox="0 0 74 74" aria-hidden="true">${d}</svg>`;
}
const curIco = k => ico(k === 'ae' ? 'aether' : k === 'bp' ? 'bp' : 'cr');
const CUR_NAME = { ae: 'Aether', bp: 'Bond Points', cr: 'Credits' };
const stars = r => '★'.repeat(r);

/* ---------- card rendering ---------- */
function cardHTML(c, o) {
  o = o || {};
  const s = SPECIES[c.sp];
  const tag = o.tag ? `<span class="tag ${o.tagCls || ''}">${o.tag}</span>` : (c.nw && !o.noNew ? '<span class="tag">NEW</span>' : '');
  return `<button type="button" class="wc r${s.r} el-${s.el}${o.sel ? ' sel' : ''}${o.dis ? ' dis' : ''}" ${o.act !== false ? `data-act="${o.act || 'card'}"` : ''} data-uid="${c.uid || ''}" data-sp="${s.key}" aria-label="${esc(s.name)}, level ${c.lv}">
    <span class="wc-in">${artImg(s.key, { card: 220, cls: 'wc-img' })}
    <span class="wc-top"><span class="wc-cost">${s.cost}</span></span>${tag}
    ${c.lock ? `<svg class="lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">${ICON.lock}</svg>` : ''}
    ${o.lead ? `<svg class="lead" viewBox="0 0 24 18">${ICON.crown}</svg>` : ''}
    <span class="wc-plate"><span class="wc-name">${esc(s.name)}${c.oc ? ` <b class="wc-grade">+${c.oc}</b>` : ''}</span><span class="wc-sub"><span class="wc-lv"><i>Lv </i>${c.lv}</span><span class="wc-stars">${stars(s.r)}</span></span></span></span>
  </button>`;
}
function emptySlot(label, attrs) { return `<button type="button" class="wc empty" ${attrs || ''}>${label}</button>`; }

/* ---------- toasts & modals ---------- */
function toast(msg, kind) {
  const t = document.createElement('div');
  t.className = 'toast ' + (kind || '');
  t.textContent = msg;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), 2900);
}
const Modal = {
  stack: [],
  open(html, opt) {
    opt = opt || {};
    const back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = `<div class="modal ${opt.cls || ''}" role="dialog" aria-modal="true">${opt.noClose ? '' : `<button type="button" class="btn ghost m-close" data-act="modal-close" aria-label="Close">${ico('x')}</button>`}<div class="m-body stack">${html}</div></div>`;
    $('#overlay').appendChild(back);
    back.addEventListener('click', e => { if (e.target === back && !opt.noClose) this.close(); });
    this.stack.push({ back, opt });
    const f = back.querySelector('[autofocus]');
    if (f) setTimeout(() => f.focus(), 30);
    return back.querySelector('.m-body');
  },
  body() { const m = this.stack[this.stack.length - 1]; return m ? m.back.querySelector('.m-body') : null; },
  set(html) { const b = this.body(); if (b) b.innerHTML = html; return b; },
  close() {
    const m = this.stack.pop();
    if (!m) return;
    m.back.remove();
    if (m.opt.onClose) m.opt.onClose();
  },
  closeAll() { while (this.stack.length) this.close(); },
  isOpen() { return this.stack.length > 0; },
};
function modalAsync(html, opt) { return new Promise(res => { Modal.open(html, Object.assign({}, opt, { onClose: () => res() })); }); }

/* ---------- story player ----------
   A visual-novel stage: the scene's path-traced plate behind, up to two speakers in front (the one talking is
   lit, the other dimmed), and the line typing out underneath. Lines are [who, text, expression, opts]:
   illustrated speakers (ECHO and the Signal Network) change face per expression and move their lips while the
   text types; Wraiths appear as their renders with a mood (menace, roar, sly, calm, shadow); narration shows
   the scene and, when the line is about someone, that someone. */
const STORY_SIDE = who => who === 'echo' ? 'L' : Portrait.has(who) ? 'R' : 'R';
// Path-traced portraits (tools/blender/cast3d.py -> art/p/<who>-<expression>[-talk].webp); the SVG rig in
// portraits.js stays as the fallback if an image cannot load.
const PORTRAIT_V = '1';
const PHOTO_EXPR = {
  human: ['neutral', 'happy', 'grin', 'sad', 'angry', 'surprised', 'worried', 'determined', 'smirk', 'relieved', 'tired'],
  echo: ['neutral', 'warm', 'playful', 'determined', 'alarmed', 'worried', 'relieved', 'sad', 'glitch', 'angry'],
};
const PHOTO_TALK = {
  human: ['neutral', 'happy', 'sad', 'worried', 'determined', 'smirk', 'relieved', 'tired'],
  echo: ['neutral', 'warm', 'playful', 'determined', 'worried', 'relieved', 'sad', 'glitch'],
};
const photoExpr = (who, ex) => (PHOTO_EXPR[who === 'echo' ? 'echo' : 'human'].includes(ex) ? ex : 'neutral');
const portraitURL = (who, ex, talk) => `art/p/${who}-${photoExpr(who, ex)}${talk ? '-talk' : ''}.webp?v=${PORTRAIT_V}`;
const canTalkPhoto = (who, ex) => PHOTO_TALK[who === 'echo' ? 'echo' : 'human'].includes(photoExpr(who, ex));
function preloadPortraits(lines) {
  for (const [who, , ex] of lines) {
    if (!Portrait.has(who)) continue;
    const a = new Image(); a.src = portraitURL(who, ex || 'neutral');
    if (canTalkPhoto(who, ex || 'neutral')) { const b = new Image(); b.src = portraitURL(who, ex || 'neutral', true); }
  }
}
// if a rendered portrait fails to load, fall back to the illustrated rig for that actor
function portraitFallback(root) {
  $$('img.pt-img', root).forEach(img => {
    img.onerror = () => {
      const who = img.dataset.who, ex = img.dataset.ex;
      if (img.classList.contains('ex-face')) { img.onerror = null; img.outerHTML = `<div class="ex-face svg">${Portrait.svg(who, ex, 'portrait')}</div>`; return; }
      const box = img.closest('.st-actor, .ally-av');
      if (!box || box.dataset.fallback) return;
      box.dataset.fallback = '1';
      if (box.classList.contains('ally-av')) { box.innerHTML = Portrait.svg(who, ex, 'portrait'); return; }
      const talk = Portrait.canTalk(who, ex) ? `<div class="pt-talk">${Portrait.svg(who, ex, 'portrait', { mouth: 'talk' })}</div>` : '';
      box.innerHTML = `<div class="pt-base">${Portrait.svg(who, ex, 'portrait')}</div>${talk}`;
    };
  });
}
function storyActorHTML(who, expr) {
  if (Portrait.has(who)) {
    const ex = expr || 'neutral';
    const img = talk => `<img class="pt-img" data-who="${who}" data-ex="${ex}" src="${portraitURL(who, ex, talk)}" alt="" draggable="false">`;
    return `<div class="pt-base">${img(false)}</div>${canTalkPhoto(who, ex) ? `<div class="pt-talk">${img(true)}</div>` : ''}`;
  }
  const s = SPECIES[who];
  if (!s) return '';
  const mood = expr || 'menace';
  return `<div class="st-boss ex-${mood}" style="--el:${ELEMENTS[s.el].color}"><div class="aura"></div>${artImg(who, { cls: mood === 'shadow' ? 'sil' : '', alt: s.name })}${mood === 'shadow' ? '<i class="eyes"></i>' : ''}</div>`;
}
function playStory(lines, opt) {
  opt = opt || {};
  return new Promise(resolve => {
    const el = $('#story');
    let i = 0, timer = null, full = '';
    const cast = { L: null, R: null, C: null };   // who stands where: { who, expr }
    let sceneKind = null;
    el.innerHTML = `<div class="st-scene"></div><div class="st-shade"></div><div class="st-stage">${['L', 'R', 'C'].map(k => `<div class="st-actor ${k} gone" data-slot="${k}"></div>`).join('')}</div>` +
      `<div class="dlg"><div class="who"></div><div class="txt"></div><span class="next">TAP ▸</span><button type="button" class="btn ghost small skip" data-skip>Skip</button></div>`;
    const slotEl = k => $(`.st-actor.${k}`, el);
    const setScene = kind => {
      if (!kind || kind === sceneKind) return;
      sceneKind = kind;
      const sc = $('.st-scene', el);
      sc.style.background = photoURL(kind) ? `url("${photoURL(kind)}") 50% 55% / cover no-repeat` : '';
      if (!photoURL(kind)) { try { sc.style.background = `url(${sceneURL(kind, 480, 600, 7)}) center / cover`; } catch (e) { } }
    };
    const place = (k, who, expr) => {
      const a = slotEl(k);
      const cur = cast[k];
      if (cur && cur.who === who && cur.expr === expr) return a;
      const fresh = !cur || cur.who !== who;
      a.innerHTML = storyActorHTML(who, expr);
      delete a.dataset.fallback;
      portraitFallback(a);
      a.dataset.who = who;
      a.classList.remove('gone');
      a.classList.toggle('boss', !Portrait.has(who));
      a.classList.remove('enter', 'pop'); void a.offsetWidth;
      a.classList.add(fresh ? 'enter' : 'pop');
      cast[k] = { who, expr };
      return a;
    };
    const clear = k => { const a = slotEl(k); a.classList.add('gone'); a.classList.remove('talking'); cast[k] = null; };
    const finishType = () => {
      if (timer) { clearInterval(timer); timer = null; const t = $('.txt', el); if (t) t.textContent = full; }
      $$('.st-actor.talking', el).forEach(a => a.classList.remove('talking'));
    };
    const stage = (who, expr, o) => {
      if (o.scene) setScene(o.scene);
      const narr = who === 'sys';
      el.classList.toggle('narration', narr);
      el.classList.toggle('subj', narr && !!o.subject);
      $$('.st-actor', el).forEach(a => a.classList.remove('active', 'idle'));
      if (narr) {
        // the subject of the narration (if any) takes the centre; everyone else steps out
        clear('L'); clear('R');
        if (o.subject) { const a = place('C', o.subject[0], o.subject[1]); a.classList.add('active'); } else clear('C');
        return null;
      }
      clear('C');
      let k = STORY_SIDE(who);
      // an ally speaking while a Warden holds the right side moves to the left
      if (k === 'R' && who !== 'echo' && cast.R && !Portrait.has(cast.R.who) && Portrait.has(who)) k = 'L';
      const a = place(k, who, expr);
      a.classList.add('active');
      const other = k === 'L' ? 'R' : 'L';
      if (cast[other]) slotEl(other).classList.add('idle');
      if (!Portrait.has(who) && expr === 'roar') { el.classList.remove('quake'); void el.offsetWidth; el.classList.add('quake'); Sound.play('big'); }
      return a;
    };
    const show = () => {
      finishType();
      if (i >= lines.length) { el.hidden = true; el.onclick = null; el.classList.remove('narration', 'quake'); document.removeEventListener('keydown', key); resolve(); return; }
      const [who, txt, expr, o] = lines[i];
      const sp = SPEAKERS[who] || SPEAKERS.sys;
      const actor = stage(who, expr, o || {});
      const nm = $('.who', el);
      nm.textContent = who === 'sys' ? '' : sp.n;
      nm.style.color = sp.c;
      nm.hidden = who === 'sys';
      full = txt.replace(/\{name\}/g, S ? S.name : 'Binder');
      const t = $('.txt', el);
      t.textContent = '';
      if (actor && actor.querySelector('.pt-talk')) actor.classList.add('talking');
      let k = 0;
      timer = setInterval(() => { k += 2; t.textContent = full.slice(0, k); if (k >= full.length) finishType(); }, 18);
    };
    const advance = () => { if (timer) { finishType(); return; } i++; show(); };
    const key = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); advance(); } if (e.key === 'Escape') { i = lines.length; show(); } };
    setScene(opt.scene || 'hub');
    preloadPortraits(lines);
    el.hidden = false;
    el.onclick = e => { Sound.init(); if (e.target.closest('[data-skip]')) { i = lines.length; show(); return; } advance(); };
    document.addEventListener('keydown', key);
    show();
  });
}

/* ---------- UI state & router ---------- */
const UI = {
  screen: 'title', params: {}, hero: null, coll: { sort: 'new', el: null }, fuse: { base: null, mats: [] }, wtab: 'deck', atab: 'index',
  confirmNew: false, confirmReset: false, deployAlly: null, deckIdx: null, release: false, relSel: [],
};
const SCREENS = {};
function go(screen, params) {
  if (UI.hero) { UI.hero.stop(); UI.hero = null; }
  UI.screen = screen;
  UI.params = params || {};
  UI.confirmNew = false;
  Social.onScreen(screen);
  render();
  const sc = $('#screen');
  if (sc) sc.scrollTop = 0;
}
function render() {
  const sc = $('#screen');
  const chrome = UI.screen !== 'title';
  $('#topbar').hidden = !chrome;
  $('#tabbar').hidden = !chrome;
  sc.innerHTML = (SCREENS[UI.screen] || SCREENS.home)(UI.params);
  if (AFTER[UI.screen]) AFTER[UI.screen](UI.params);
  portraitFallback(sc);
  $$('canvas[data-scene]', sc).forEach(c => {
    const k = c.dataset.scene;
    if (photoURL(k)) { c.style.background = photoBgCSS(k, '50% ' + Math.round((BAND_FOCUS_PHOTO[k] || 0.5) * 100) + '%'); return; }
    try { drawSceneBand(c.getContext('2d'), c.width, c.height, k, Number(c.dataset.seed) || 0); } catch (e) { }
  });
  updateTopbar();
  updateTabbar();
}
const AFTER = {};

function updateTopbar() {
  if (!S) return;
  const tb = $('#topbar');
  const need = rankNeed(S.rank);
  const sta = staminaNow(), max = maxStamina();
  const next = staminaNextMs();
  tb.innerHTML = `
    <div class="tb-rank"><div class="rank-badge" title="Rank"><b>${S.rank}</b></div>
      <div class="tb-meter" style="width:76px"><div class="lbl">Rank <span>${Math.floor(100 * S.rankExp / need)}%</span></div><div class="bar exp"><i style="width:${Math.min(100, 100 * S.rankExp / need)}%"></i></div></div></div>
    <div class="tb-meter"><div class="lbl">Stamina <span>${S.settings.casual ? '∞' : `${sta}/${max}`}</span></div><div class="bar sta"><i style="width:${S.settings.casual ? 100 : Math.min(100, 100 * sta / max)}%"></i></div>
      <div class="lbl" style="letter-spacing:.06em">${S.settings.casual ? 'Casual mode' : (next ? '+1 in ' + mmss(next) : 'Full')}</div></div>
    <div class="row" style="gap:8px;flex-wrap:nowrap"><div class="tb-cur"><span class="cur ae">${curIco('ae')}${fmt(S.ae)}</span><span class="cur bp">${curIco('bp')}${fmt(S.bp)}</span><span class="cur cr">${curIco('cr')}${fmt(S.cr)}</span></div>
      <button type="button" class="btn ghost tb-gear" data-act="go" data-to="settings" aria-label="Settings">${ico('gear')}</button></div>`;
}
function updateTabbar() {
  const tabs = [['home', 'home', 'Home'], ['quests', 'map', 'Quests'], ['wraiths', 'cards', 'Wraiths'], ['summon', 'helix', 'Summon'], ['archive', 'book', 'Archive']];
  const groups = { home: ['home', 'ops', 'rift', 'network', 'achievements', 'settings', 'social', 'expedition', 'rivals', 'patrol', 'event', 'bonds'], quests: ['quests', 'area', 'deploy'], wraiths: ['wraiths'], summon: ['summon'], archive: ['archive'] };
  const dot = { home: S && (claimableAch().length > 0 || loginAvailable() || patrolReady() > 0), summon: S && freeSummonReady(), archive: S && bondUnread() > 0 };
  $('#tabbar').innerHTML = tabs.map(([k, i, n]) => `<button type="button" class="tab ${groups[k].includes(UI.screen) ? 'on' : ''}" data-act="go" data-to="${k}">${ico(i)}<span>${n}</span>${dot[k] ? '<i class="dot-badge"></i>' : ''}</button>`).join('');
}

/* ============================================================ TITLE */
SCREENS.title = () => {
  const save = S || loadLocal();
  return `<div class="title">
    <div class="title-fan" aria-hidden="true">${['solphoenix', 'leviathan', 'eclipsewyrm'].map(k => `<div class="tf-card">${artImg(k, { card: 220 })}<span>${esc(SPECIES[k].name)}</span></div>`).join('')}</div>
    <div class="logo-wrap"><h1 class="logo">WRAITH<span>BINDER</span></h1></div>
    <p class="tagline">Gene-card battles at the end of the world. Bind living myths, build your formation, and take the city back.</p>
    <div class="title-btns">
      ${save ? `<button type="button" class="btn primary big" data-act="title-continue">Continue</button>
        <button type="button" class="btn ghost" data-act="title-new">${UI.confirmNew ? 'Tap again to erase your save' : 'New Game'}</button>`
      : `<button type="button" class="btn primary big" data-act="title-new">New Game</button>`}
      <button type="button" class="btn ghost small" data-act="title-import">Load a save code</button>
    </div>
    ${save ? `<p class="save-info">${esc(save.name)} · Rank ${save.rank} · ${save.cards.length} Wraiths bound</p>` : ''}
    <p class="credit">An original game. Sound starts after your first tap.</p>
  </div>`;
};

async function newGameFlow() {
  Sound.init();
  S = null;
  await playStory(STORY.intro, { scene: 'core' });
  const name = await askName();
  S = newState(name); // temporary, so {name} resolves in story
  await playStory(STORY.afterName, { scene: 'core' });
  const starter = await askStarter();
  beginGame(name, starter);
  await playStory(STORY.afterStarter, { scene: 'core' });
  Sound.music('home');
  go('home');
}
function askName() {
  return new Promise(res => {
    const body = Modal.open(`<div class="eyebrow">Neural link registration</div><h2>What should ECHO call you?</h2>
      <div class="field"><label for="binder-name">Binder name</label><input class="input" id="binder-name" maxlength="16" value="Binder" autocomplete="off" autofocus></div>
      <button type="button" class="btn primary wide" id="name-ok">Confirm</button>`, { noClose: true });
    const done = () => { const v = ($('#binder-name').value || '').trim().replace(/[<>]/g, '').slice(0, 16) || 'Binder'; Modal.close(); res(v); };
    $('#name-ok', body).onclick = done;
    $('#binder-name', body).addEventListener('keydown', e => { if (e.key === 'Enter') done(); });
  });
}
function askStarter() {
  return new Promise(res => {
    let sel = null;
    const draw = () => Modal.set(`<div class="eyebrow">Ark Archive · Dormant cards</div><h2>Choose your partner</h2>
      <div class="list">${STARTERS.map(st => {
        const s = SPECIES[st.sp], stt = statsOf(st.sp, 5, 0);
        return `<button type="button" class="ally ${sel === st.sp ? 'on' : ''}" data-st="${st.sp}" style="grid-template-columns:64px 1fr">
          ${artImg(st.sp, { cls: 'px', style: 'width:64px' })}
          <div class="stack" style="gap:3px"><div class="row" style="gap:6px">${elIcon(s.el)}<b style="font:600 15px var(--f-head)">${esc(s.name)}</b><span class="chip">${st.role}</span></div>
          <small class="muted">${esc(st.blurb)}</small><small class="mono muted">HP ${stt.hp} · ATK ${stt.atk} · PSI ${stt.psi}</small></div></button>`;
      }).join('')}</div>
      <button type="button" class="btn primary wide" id="st-ok" ${sel ? '' : 'disabled'}>Bind this Wraith</button>`);
    Modal.open('', { noClose: true });
    draw();
    const body = Modal.body();
    body.addEventListener('click', e => {
      const b = e.target.closest('[data-st]');
      if (b) { sel = b.dataset.st; Sound.play('tap'); draw(); return; }
      if (e.target.closest('#st-ok') && sel) { Modal.close(); res(sel); }
    });
  });
}

/* ============================================================ HOME */
SCREENS.home = () => {
  const deck = activeDeckCards();
  const lead = deck[0];
  const ls = lead ? SPECIES[lead.sp] : null;
  const nq = nextQuest();
  const ar = nq ? AREAS.find(a => a.id === nq.a) : null;
  const tip = homeTip();
  const claim = claimableAch().length;
  const rs = riftUnlocked() ? riftState() : null;
  syncRift();
  return `<div class="stack">
    <div class="hero el-${ls ? ls.el : 'blaze'}">
      <canvas class="hero-fx" id="herofx"></canvas>
      <div class="pedestal"></div>
      ${lead ? `${artImg(lead.sp, { cls: 'px hero-sprite', alt: ls.name, style: '--glow:' + ELEMENTS[ls.el].color })}` : ''}
      <div class="hero-cap"><div><div class="eyebrow">Leader</div><h3>${lead ? esc(ls.name) + (lead.oc ? ' +' + lead.oc : '') + ' · Lv ' + lead.lv : 'No leader'}</h3>
        ${lead ? `<small class="muted">${esc(leaderNames(lead))}</small>` : ''}</div>
        <div style="text-align:right"><div class="eyebrow">Binder</div><h3>${esc(S.name)}</h3></div></div>
    </div>
    ${tip}
    ${nq ? `<button type="button" class="btn primary big wide" data-act="quest-open" data-a="${nq.a}" data-qi="${nq.qi}">${ico('sword')} ${qid(nq.a, nq.qi)} · ${esc(ar.quests[nq.qi])}<span class="cost-pill">${questStamina(ar, nq.qi)} STA</span></button>`
      : `<button type="button" class="btn primary big wide" data-act="go" data-to="quests">${ico('map')} Revisit the sectors</button>`}
    ${evUnlocked() ? evBanner() : ''}
    <div class="home-grid">
      ${loginAvailable() ? `<button type="button" class="tile" data-act="login">${ico('gift', 'tile-ico')}<b>Daily Bonus</b><small>Day ${loginDayPreview() + 1} reward is waiting.</small><i class="dot-badge"></i></button>` : ''}
      <button type="button" class="tile ${opsUnlocked() ? '' : 'locked'}" data-act="go" data-to="ops">${ico('target', 'tile-ico')}<b>Special Ops</b><small>${opsUnlocked() ? 'Nest · Vault · Library' : 'Clear Rust Harbor to unlock.'}</small></button>
      <button type="button" class="tile ${rs ? '' : 'locked'}" data-act="go" data-to="rift">${ico('rift', 'tile-ico')}<b>Anomaly Rift</b><small>${rs ? `${esc(rs.def.title)} · ${S.rc}/${RIFT_MAX} charges` : 'Clear the Overgrown Metro to unlock.'}</small></button>
      <button type="button" class="tile ${expUnlocked() ? '' : 'locked'}" data-act="go" data-to="expedition">${ico('route', 'tile-ico')}<b>Expedition</b><small>${expUnlocked() ? expTile() : 'Clear Rust Harbor to unlock.'}</small></button>
      <button type="button" class="tile ${rivalUnlocked() ? '' : 'locked'}" data-act="go" data-to="rivals">${ico('sword', 'tile-ico')}<b>Rivals</b><small>${rivalUnlocked() ? rivalTile() : 'Clear Rust Harbor to unlock.'}</small></button>
      <button type="button" class="tile ${patrolUnlocked() ? '' : 'locked'}" data-act="go" data-to="patrol">${ico('map', 'tile-ico')}<b>Patrols</b><small>${patrolUnlocked() ? patrolTile() : 'Clear Rust Harbor to unlock.'}</small>${patrolReady() ? '<i class="dot-badge"></i>' : ''}</button>
      <button type="button" class="tile" data-act="go" data-to="network">${ico('radio', 'tile-ico')}<b>Signal Network</b><small>${unlockedAllies().length} allies on the frequency.</small></button>
      <button type="button" class="tile" data-act="go" data-to="social">${ico('board', 'tile-ico')}<b>Signal Board</b><small>${Social.live() ? 'Weekly Rift ranking and Binder showcases.' : 'Shared rankings · offline in this view.'}</small></button>
      <button type="button" class="tile" data-act="go" data-to="achievements">${ico('trophy', 'tile-ico')}<b>Achievements</b><small>${claim ? claim + ' reward' + (claim > 1 ? 's' : '') + ' to claim.' : 'Long-term goals and rewards.'}</small>${claim ? '<i class="dot-badge"></i>' : ''}</button>
      <button type="button" class="tile" data-act="voucher">${ico('ticket', 'tile-ico')}<b>Voucher Code</b><small>Have a voucher code? Redeem it for Aether, Bond Points or Credits.</small></button>
    </div>
  </div>`;
};
AFTER.home = () => {
  const c = $('#herofx');
  if (c) {
    const lead = activeDeckCards()[0];
    const kind = lead ? ({ blaze: 'foundry', tide: 'harbor', grove: 'metro', radiant: 'spire', umbral: 'necropolis' })[SPECIES[lead.sp].el] : 'hub';
    UI.hero = new SceneAnim(c, kind, { density: 0.7, pos: '50% 62%' });
    UI.hero.start();
  }
};
function homeTip() {
  const t = S.tut;
  let msg = '';
  let btn = '';
  if (questRec(1, 0).c > 0 && !t.summoned && S.ae >= 45) { msg = 'The summoning terminal is charged. Spend 45 Aether on a Prime Summon ×10 to wake ten Rare-or-better Wraiths.'; btn = `<button type="button" class="btn small primary" data-act="go" data-to="summon">Open Summon</button>`; }
  else if (t.summoned && !t.decked) { msg = 'New Wraiths answered the call. Put them in your formation: Wraiths → Deck → Auto-build, or place them yourself.'; btn = `<button type="button" class="btn small primary" data-act="go" data-to="wraiths">Edit Deck</button>`; }
  else if (evoTip()) { const e = evoTip(); msg = e.msg; btn = e.btn; }
  else if (S.pendingRank > 0) { msg = 'You ranked up. Choose how to grow.'; btn = `<button type="button" class="btn small primary" data-act="rank-choice">Choose</button>`; }
  else msg = TIPS[Math.floor(Date.now() / 20000) % TIPS.length];
  return `<div class="panel echo"><div class="echo-dot"></div><div class="stack" style="gap:6px"><b>ECHO</b><p>${esc(msg)}</p>${btn ? `<div>${btn}</div>` : ''}</div></div>`;
}

/* ============================================================ QUESTS */
SCREENS.quests = () => `<div class="stack">
  <div class="sec-head"><h2>Sectors</h2><span class="eyebrow">Shards ${totalShards()}/${AREAS.length * 18}</span></div>
  ${areasCleared() >= 7 ? '' : `<small class="muted">Sectors 8–12, the Outer Rings, open after the Helix Core.</small>`}
  ${AREAS.map(ar => {
    const un = areaUnlocked(ar.id);
    const cleared = [0, 1, 2, 3, 4, 5].filter(qi => questRec(ar.id, qi).c > 0).length;
    return `<button type="button" class="area-card ${un ? '' : 'locked'}" data-act="${un ? 'area' : 'locked-area'}" data-a="${ar.id}">
      <canvas data-scene="${ar.bg}" data-seed="${ar.id * 31}" width="520" height="92"></canvas><span class="ac-num">SECTOR ${ar.id}</span>
      <div class="ac-body"><div class="row spread"><h3>${esc(ar.name)}</h3>${un ? (areaCleared(ar.id) ? '<span class="chip good">Cleared</span>' : `<span class="chip amber">${cleared}/6</span>`) : `<span class="chip">${ico('lock', 'el-ico')} Locked</span>`}</div>
      <small class="muted">${esc(ar.sub)}</small>
      <div class="ac-stats"><span>${elIcon(ar.el)} ${ELEMENTS[ar.el].name}-heavy</span><span>Lv ${ar.lv[0]}–${ar.bossLv}</span><span>Shards ${areaShards(ar.id)}/18</span><span>${ar.sta}+ STA</span></div></div>
    </button>`;
  }).join('')}
</div>`;

SCREENS.area = p => {
  const ar = AREAS.find(a => a.id === p.a);
  const logsUnlocked = Math.floor(areaShards(ar.id) / 6);
  return `<div class="stack">
    <div class="row"><button type="button" class="btn ghost small" data-act="go" data-to="quests">${ico('back', 'el-ico')} Sectors</button></div>
    <canvas class="area-banner" data-scene="${ar.bg}" data-seed="${ar.id * 31}" width="520" height="120"></canvas>
    <div><div class="eyebrow">Sector ${ar.id} · ${ELEMENTS[ar.el].name}-heavy · Lv ${ar.lv[0]}–${ar.bossLv}</div><h2>${esc(ar.name)}</h2><p class="muted">${esc(ar.sub)}</p></div>
    <div class="qlist">${ar.quests.map((qn, qi) => {
      const rec = questRec(ar.id, qi), un = questUnlocked(ar.id, qi);
      const sh = [0, 1, 2].map(s => `<i class="${rec.sh & (1 << s) ? 'on' : ''}"></i>`).join('');
      return `<button type="button" class="quest ${qi === 5 ? 'boss' : ''} ${un ? '' : 'locked'}" data-act="${un ? 'quest-open' : 'locked-quest'}" data-a="${ar.id}" data-qi="${qi}">
        <span class="qn">${qid(ar.id, qi)}</span>
        <span class="qt"><b>${esc(qn)}</b><small class="muted">${qi === 5 ? 'Warden: ' + esc(SPECIES[ar.boss].name) : (un ? 'Lv ' + (ar.lv[0] + Math.round((ar.lv[1] - ar.lv[0]) * qi / 5)) + ' · ' + (rec.c ? 'Cleared ×' + rec.c : 'Not cleared') : 'Locked')}</small></span>
        <span class="qr"><span class="chip">${questStamina(ar, qi)} STA</span><span class="shards">${sh}</span></span>
      </button>`;
    }).join('')}</div>
    <div class="panel stack" style="gap:6px"><div class="eyebrow">Archive logs from this sector</div><p class="muted" style="font-size:14px">${logsUnlocked}/3 unlocked. Every 6 Memory Shards recovered here opens one log in the Archive.</p></div>
  </div>`;
};

/* ============================================================ DEPLOY */
SCREENS.deploy = p => {
  let title, sub, staCost, enemyEls = [];
  if (p.mode === 'quest') {
    const ar = AREAS.find(a => a.id === p.a);
    title = `${qid(p.a, p.qi)} · ${ar.quests[p.qi]}`;
    sub = ar.name + (p.qi === 5 ? ' · Warden: ' + SPECIES[ar.boss].name : '');
    staCost = questStamina(ar, p.qi);
    enemyEls = [...new Set(ar.pool.concat(p.qi === 5 ? [ar.boss] : []).map(k => SPECIES[k].el))];
  } else if (p.mode === 'ops') {
    const op = OPS[p.kind], t = op.tiers[p.tier];
    title = op.name + ' · ' + t.n; sub = 'Enemy Lv ' + t.lv; staCost = t.sta;
    enemyEls = p.kind === 'vault' ? (vaultElement() === 'all' ? EL_KEYS : [vaultElement()]) : EL_KEYS;
  } else if (p.mode === 'event') {
    const e = evDef(evState().b), boss = p.tier != null;
    title = boss ? `${SPECIES[e.boss].name} ${EV_TIERS[p.tier].n}` : e.stages[p.stage]; sub = `${e.n} · Enemy Lv ${boss ? evBossLv(p.tier) : evStageLv(p.stage)}`; staCost = boss ? EV_BOSS_STA : EV_STA;
    enemyEls = boss ? [SPECIES[e.boss].el] : [...new Set(e.pool.concat(e.elite[p.stage]).map(k => SPECIES[k].el))];
  } else {
    const rs = riftState();
    title = 'Anomaly Rift · ' + rs.def.title; sub = `Stage ${rs.stage} · Lv ${rs.lv} · 6 turns per attempt`; staCost = 0;
    enemyEls = [SPECIES[rs.def.sp].el];
  }
  const offered = offeredAllies();
  if (UI.deployAlly === undefined || (UI.deployAlly && !offered.some(a => a.id === UI.deployAlly && allyReady(a)))) UI.deployAlly = (offered.find(a => allyReady(a)) || {}).id || null;
  const deck = S.decks[S.deck].map(cardByUid).filter(Boolean);
  const cost = deckCost(S.decks[S.deck]), cmax = deckCostMax();
  const counters = enemyEls.map(e => EL_KEYS.find(k => elemMult(k, e) > 1)).filter(Boolean);
  return `<div class="stack">
    <div class="row"><button type="button" class="btn ghost small" data-act="deploy-back">${ico('back', 'el-ico')} Back</button></div>
    <canvas class="area-banner" data-scene="${p.mode === 'quest' ? AREAS.find(a => a.id === p.a).bg : p.mode === 'rift' ? 'rift' : p.mode === 'event' ? evDef(evState().b).bg : p.kind === 'nest' ? 'metro' : 'core'}" data-seed="${p.mode === 'quest' ? p.a * 31 : 5}" width="520" height="120"></canvas>
    <div><div class="eyebrow">Deployment</div><h2>${esc(title)}</h2><p class="muted">${esc(sub)}</p></div>
    <div class="panel stack" style="gap:8px"><div class="eyebrow">Field intel</div>
      <div class="row" style="gap:14px"><span class="muted">Expected:</span>${enemyEls.map(e => `<span class="row" style="gap:4px">${elIcon(e)} ${ELEMENTS[e].name}</span>`).join('')}</div>
      <div class="row" style="gap:14px"><span class="muted">Strong picks:</span>${[...new Set(counters)].map(e => `<span class="row" style="gap:4px">${elIcon(e)} ${ELEMENTS[e].name}</span>`).join('') || '<span class="muted">Any</span>'}</div></div>
    <div class="sec-head"><h3>Bring an ally</h3><span class="eyebrow">+20 BP</span></div>
    <div class="ally-list">${offered.map(a => {
      const c = allyCard(a), s = SPECIES[c.sp], ready = allyReady(a);
      return `<button type="button" class="ally ${UI.deployAlly === a.id ? 'on' : ''} ${ready ? '' : 'cd'}" data-act="${ready ? 'pick-ally' : 'ally-cd'}" data-id="${a.id}">
        ${allyAvatar(a, c, ready)}
        <div class="stack" style="gap:2px;min-width:0"><span class="an">${a.name}</span><small>${elIcon(s.el)} ${esc(s.name)} · Lv ${c.lv}</small><small class="muted">${esc(SKILLS[s.skill].n)} (free, once)</small></div>
        <span class="chip ${ready ? '' : 'bad'}">${ready ? (UI.deployAlly === a.id ? 'Selected' : 'Ready') : 'Resting ' + mmss(S.allyCd[a.id] - Date.now())}</span></button>`;
    }).join('')}
      <button type="button" class="ally ${UI.deployAlly ? '' : 'on'}" data-act="pick-ally" data-id="" style="grid-template-columns:1fr auto"><span class="muted">Go without an ally</span><span class="chip">Solo</span></button></div>
    <div class="sec-head"><h3>Formation</h3><div class="seg" style="width:150px">${[0, 1, 2].map(i => `<button type="button" class="${S.deck === i ? 'on' : ''}" data-act="deck-switch" data-i="${i}">${i + 1}</button>`).join('')}</div></div>
    <div class="deck-row">${[0, 1, 2, 3, 4].map(i => deck[i] ? cardHTML(deck[i], { act: 'card', lead: i === 0, noNew: true }) : emptySlot('Empty')).join('')}</div>
    <div class="costbar ${cost > cmax ? 'over' : ''}"><span>Cost ${cost}/${cmax}</span><div class="bar"><i style="width:${Math.min(100, 100 * cost / cmax)}%"></i></div><button type="button" class="btn ghost small" data-act="go" data-to="wraiths">Edit</button></div>
    ${deck[0] ? `<small class="muted">${leadersOf(deck[0]).map((l, k) => `Leader skill ${k ? 'II' : 'I'}: <b>${esc(l.n)}</b> — ${esc(leaderDesc(l))}`).join('<br>') || 'No leader skill.'}</small>` : ''}
    ${resoLine(deck)}
    <button type="button" class="btn primary big wide" data-act="deploy-go">${ico('sword')} Deploy${staCost ? `<span class="cost-pill">−${staCost} STA</span>` : `<span class="cost-pill">1 charge</span>`}</button>
  </div>`;
};

/* ============================================================ WRAITHS */
SCREENS.wraiths = () => {
  const tab = UI.wtab;
  return `<div class="stack">
    <div class="seg">${[['deck', 'Deck'], ['coll', 'Collection'], ['fuse', 'Fusion'], ['grow', 'Growth']].map(([k, n]) => `<button type="button" class="${tab === k ? 'on' : ''}" data-act="wtab" data-tab="${k}">${n}</button>`).join('')}</div>
    ${tab === 'deck' ? deckTab() : tab === 'coll' ? collTab() : tab === 'grow' ? growTab() : fuseTab()}
  </div>`;
};
function deckTab() {
  const di = UI.deckIdx == null ? S.deck : UI.deckIdx;
  const d = S.decks[di].map(cardByUid).filter(Boolean);
  const cost = deckCost(S.decks[di]), cmax = deckCostMax();
  const lead = d[0] || null;
  const power = d.reduce((a, c) => a + powerOf(c), 0);
  return `<div class="sec-head"><h2>Formation</h2><div class="seg" style="width:150px">${[0, 1, 2].map(i => `<button type="button" class="${di === i ? 'on' : ''}" data-act="deck-view" data-i="${i}">${i + 1}</button>`).join('')}</div></div>
    <p class="muted" style="font-size:14px">Wraiths attack left to right. Slot 1 is your Leader. Drag to reorder; tap a slot to change it.</p>
    <div class="deck-row" id="deckrow">${[0, 1, 2, 3, 4].map(i => d[i] ? cardHTML(d[i], { act: false, lead: i === 0, noNew: true }) : emptySlot('+ Add', `data-slot="${i}"`)).join('')}</div>
    <div class="costbar ${cost > cmax ? 'over' : ''}"><span>Cost ${cost}/${cmax}</span><div class="bar"><i style="width:${Math.min(100, 100 * cost / cmax)}%"></i></div><span>PWR ${fmt(power)}</span></div>
    ${lead ? leaderBoxes(lead) : ''}
    ${resoPanel(d)}
    ${chainPreview(d)}
    <div class="row">${di === S.deck ? '<span class="chip good">Active formation</span>' : `<button type="button" class="btn small" data-act="deck-activate" data-i="${di}">Use this formation</button>`}
      <span class="grow"></span><button type="button" class="btn small" data-act="deck-auto" data-i="${di}">Auto-build</button><button type="button" class="btn ghost small" data-act="deck-clear" data-i="${di}">Clear</button></div>`;
}
function crownSvg() { return `<svg viewBox="0 0 24 18" width="16" height="12" style="color:var(--amber-hi);vertical-align:-1px">${ICON.crown}</svg>`; }
function chainPreview(d) {
  if (d.length < 2) return '';
  let best = 1, cur = 1;
  for (let i = 1; i < d.length; i++) { if (SPECIES[d[i].sp].el === SPECIES[d[i - 1].sp].el) { cur++; best = Math.max(best, cur); } else cur = 1; }
  return `<small class="muted">${best > 1 ? `Longest element chain: <b style="color:var(--amber-hi)">${best} links</b> (+${(best - 1) * 12}% on the last link).` : 'No element chains yet. Place same-element Wraiths next to each other to chain.'}</small>`;
}
function collList(filterFn) {
  const so = UI.coll.sort;
  let list = S.cards.slice();
  if (UI.coll.el) list = list.filter(c => SPECIES[c.sp].el === UI.coll.el);
  if (filterFn) list = list.filter(filterFn);
  const cmp = {
    new: (a, b) => b.uid - a.uid,
    rarity: (a, b) => SPECIES[b.sp].r - SPECIES[a.sp].r || b.lv - a.lv,
    level: (a, b) => b.lv - a.lv || SPECIES[b.sp].r - SPECIES[a.sp].r,
    power: (a, b) => powerOf(b) - powerOf(a),
    no: (a, b) => SPECIES[a.sp].no - SPECIES[b.sp].no || b.lv - a.lv,
  }[so] || ((a, b) => b.uid - a.uid);
  return list.sort(cmp);
}
function collToolbar() {
  return `<div class="toolbar"><select id="sort" aria-label="Sort Wraiths">${[['new', 'Newest'], ['rarity', 'Rarity'], ['level', 'Level'], ['power', 'Power'], ['no', 'Archive No.']].map(([k, n]) => `<option value="${k}" ${UI.coll.sort === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <div class="el-filter">${EL_KEYS.map(e => `<button type="button" class="${UI.coll.el === e ? 'on' : ''}" data-act="el-filter" data-el="${e}" aria-label="${ELEMENTS[e].name}">${elIcon(e)}</button>`).join('')}</div></div>`;
}
function collTab() {
  const list = collList();
  const rel = UI.release;
  return `<div class="sec-head"><h2>Collection</h2><span class="eyebrow">${S.cards.length}/${CARD_CAP}</span></div>
    ${collToolbar()}
    <div class="row">${rel ? `<span class="muted">${UI.relSel.length} selected · +${fmt(UI.relSel.map(cardByUid).filter(Boolean).reduce((a, c) => a + releaseValue(c), 0))} Credits</span><span class="grow"></span>
      <button type="button" class="btn small danger" data-act="release-do" ${UI.relSel.length ? '' : 'disabled'}>Release</button><button type="button" class="btn ghost small" data-act="release-mode">Cancel</button>`
      : `<span class="muted" style="font-size:13px">Tap a Wraith for details.</span><span class="grow"></span><button type="button" class="btn ghost small" data-act="release-mode">Release mode</button>`}</div>
    ${list.length ? `<div class="wgrid">${list.map(c => cardHTML(c, rel ? { act: 'rel-pick', sel: UI.relSel.includes(c.uid), dis: c.lock || inAnyDeck(c.uid) || onPatrol(c.uid), tag: onPatrol(c.uid) ? 'AWAY' : inAnyDeck(c.uid) ? 'DECK' : '', tagCls: 'deck' } : { tag: onPatrol(c.uid) ? 'AWAY' : canEvolveNow(c) ? 'EVOLVE' : inAnyDeck(c.uid) ? 'DECK' : '', tagCls: onPatrol(c.uid) ? 'away' : canEvolveNow(c) ? 'evo' : 'deck' })).join('')}</div>` : '<div class="empty-note">No Wraiths match this filter.</div>'}`;
}
function fuseTab() {
  const base = UI.fuse.base ? cardByUid(UI.fuse.base) : null;
  if (!base) {
    const list = collList(c => !SPECIES[c.sp].fod && fuseUseful(c));
    return `<div class="sec-head"><h2>Fusion</h2><span class="eyebrow">Step 1 of 2</span></div>
      <p class="muted" style="font-size:14px">Choose the Wraith that will absorb the others. Cocoons are the best fodder; same-element material gives +50% EXP. Fusing a <b>duplicate of the same Wraith</b> refines it: +1 grade, +25% all stats (up to +${REFINE_MAX}).</p>
      ${collToolbar()}
      ${list.length ? `<div class="wgrid">${list.map(c => cardHTML(c, { act: 'fuse-base', tag: inAnyDeck(c.uid) ? 'DECK' : (refineOptions(c).length && (c.oc || 0) < REFINE_MAX ? 'DUP ×' + refineOptions(c).length : ''), tagCls: inAnyDeck(c.uid) ? 'deck' : 'dup' })).join('')}</div>` : '<div class="empty-note">No Wraith can be fused right now.</div>'}`;
  }
  const mats = UI.fuse.mats.map(cardByUid).filter(Boolean);
  const exp = fuseExp(base, mats), cost = fuseCost(base, mats);
  const sim = simulateExp(base, exp);
  const gain = fuseGradeGain(base, mats);
  const list = collList(c => c.uid !== base.uid).sort((a, b) => (b.sp === base.sp) - (a.sp === base.sp));
  const s = SPECIES[base.sp];
  return `<div class="sec-head"><h2>Fusion</h2><span class="eyebrow">Step 2 of 2</span></div>
    <div class="panel" style="display:grid;grid-template-columns:96px 1fr;gap:12px;align-items:center">
      ${cardHTML(base, { act: 'fuse-clear', noNew: true })}
      <div class="stack" style="gap:6px"><b style="font:600 16px var(--f-head)">${esc(s.name)}</b>
        <span class="mono">Lv ${base.lv} → <b style="color:${sim.lv > base.lv ? 'var(--good)' : 'var(--bone)'}">${sim.lv}</b> / ${sim.cap}</span>
        <div class="bar exp"><i style="width:${sim.lv >= sim.cap ? 100 : Math.min(100, 100 * sim.exp / expToNext(sim.lv))}%"></i></div>
        ${gain || base.oc ? `<span class="mono">Grade +${base.oc || 0}${gain ? ` → <b style="color:var(--good)">+${(base.oc || 0) + gain}</b> <small class="muted">(all stats ×${(1 + REFINE_STEP * ((base.oc || 0) + gain)).toFixed(2)})</small>` : ''}</span>` : ''}
        <small class="muted">+${fmt(exp)} EXP · ${fmt(cost)} Credits${sim.wasted && !gain ? ` · <span style="color:var(--bad)">${fmt(sim.wasted)} EXP wasted at cap</span>` : ''}</small></div></div>
    <div class="row"><button type="button" class="btn small" data-act="fuse-auto">Add cocoons & commons</button><button type="button" class="btn ghost small" data-act="fuse-none">Clear</button><span class="grow"></span>
      <button type="button" class="btn primary" data-act="fuse-do" ${mats.length && S.cr >= cost ? '' : 'disabled'}>Fuse ${mats.length ? '×' + mats.length : ''}</button></div>
    ${S.cr < cost ? `<small style="color:var(--bad)">You need ${fmt(cost)} Credits.</small>` : ''}
    ${collToolbar()}
    <div class="wgrid">${list.map(c => { const ok = canUseAsMaterial(c, base.uid); const dup = c.sp === base.sp && !SPECIES[c.sp].fod; return cardHTML(c, { act: ok ? 'fuse-mat' : 'fuse-blocked', sel: UI.fuse.mats.includes(c.uid), dis: !ok, tag: onPatrol(c.uid) ? 'AWAY' : inAnyDeck(c.uid) ? 'DECK' : dup ? 'REFINE +' + (1 + (c.oc || 0)) : '', tagCls: inAnyDeck(c.uid) ? 'deck' : dup ? 'dup' : 'deck' }); }).join('')}</div>`;
}

/* ---------- card detail ---------- */
function openCardDetail(uid) {
  const c = cardByUid(uid);
  if (!c) return;
  if (c.nw) { c.nw = 0; saveGame(); }
  Modal.open(cardDetailHTML(c), { cls: 'detail', onClose: () => render() });
}
function cardDetailHTML(c, o) {
  o = o || {};
  const s = SPECIES[c.sp], st = cardStats(c), sk = skillOf(c);
  const cap = maxLevelOf(c);
  const evo = evoRequirements(c);
  const chk = evo ? evoCheck(c) : null;
  const dups = refineOptions(c).length;
  const grade = c.oc || 0, ench = c.ench || 0;
  const refOk = !s.fod && grade < REFINE_MAX && (dups || S.items.chip > 0) && S.cr >= refineCost(c);
  const tomes = S.items.tome || 0;
  const enchOk = !s.fod && ench < ENCH_MAX && tomes > 0 && S.cr >= ENCH_CR;
  const mgmt = !o.view;
  return `<div class="detail-top">
      <div class="detail-art r${s.r}">${artImg(s.key, { card: 320, cls: 'da-img', alt: s.name })}<span class="da-name">${esc(s.name)}</span></div>
      <div class="stack" style="gap:8px;min-width:0">
        <div class="eyebrow">No. ${String(s.no).padStart(3, '0')} · ${RAR[s.r].name} · ${PROF_NAME[s.prof]}</div>
        <h2 style="padding-right:0">${esc(s.name)}${grade ? ` <span class="grade-tag">+${grade}</span>` : ''}</h2>
        <div class="row" style="gap:8px">${elIcon(s.el)} <span>${ELEMENTS[s.el].name}</span><span class="wc-stars" style="color:var(--r${s.r})">${stars(s.r)}</span><span class="chip">Cost ${s.cost}</span></div>
        <div><span class="mono">Lv ${c.lv} / ${cap}</span>${ench ? ` <span class="chip amber">Enchant +${ench}%</span>` : ''}
          <div class="bar exp" style="margin-top:4px"><i style="width:${c.lv >= cap ? 100 : Math.min(100, 100 * c.exp / expToNext(c.lv))}%"></i></div></div>
      </div></div>
    <div class="stats"><div class="stat"><span>HP</span><b>${fmt(st.hp)}</b></div><div class="stat"><span>ATK</span><b>${fmt(st.atk)}</b></div><div class="stat"><span>PSI</span><b>${fmt(st.psi)}</b></div></div>
    ${grade || ench ? `<small class="muted">Includes refine +${grade} (×${(1 + REFINE_STEP * grade).toFixed(2)}) and enchant +${ench}% (×${(1 + ench / 100).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}).</small>` : ''}
    <div class="skill-box${sk.tier ? ' bonded' : ''}"><div class="sk-h"><b>${esc(sk.n)}${sk.tier === 3 ? ' ✦' : ''}</b><span>${sk.c} SP</span></div><p>${esc(skillDesc(sk))}</p>${sk.tier ? `<small class="bd-note">${sk.tier === 3 ? 'Awakened by your bond' : `Bond bonus +${sk.tier * 10}%`}</small>` : ''}</div>
    ${s.fod ? '' : leaderBoxes(c)}
    ${s.fod ? `<div class="skill-box"><div class="sk-h"><b>Fusion fodder</b><span>${fmt(s.fod)} EXP</span></div><p>${s.uni ? 'Counts as every element when fused.' : `Worth +50% when fused into a ${ELEMENTS[s.el].name} Wraith.`}</p></div>` : ''}
    <p class="flavor">${esc(s.flavor)}</p>
    ${mgmt && canBond(c.sp) ? bondPanel(c.sp) : ''}
    ${mgmt && evo ? evoPanel(c, evo, chk) : ''}
    ${mgmt && !s.fod ? leaderGachaPanel(c) : ''}
    ${mgmt && !s.fod ? `<div class="panel stack grow-panel" style="gap:10px">
      <div class="row spread"><b class="gp-h">Refine <span class="grade-tag">+${grade}</span> / +${REFINE_MAX}</b>
        <button type="button" class="btn small ${refOk ? 'primary' : ''}" data-act="detail-refine" data-uid="${c.uid}" ${refOk ? '' : 'disabled'}>${grade < REFINE_MAX ? `Refine · ${fmt(refineCost(c))} Cr` : 'Max grade'}</button></div>
      <div class="pips">${Array.from({ length: REFINE_MAX }, (_, i) => `<i class="${i < grade ? 'on' : ''}"></i>`).join('')}</div>
      <small class="muted">Every grade adds 25% to all stats. Fuse a duplicate ${esc(s.name)} into it (${dups} owned), or use a Refine Chip (${S.items.chip || 0}).</small>
      <div class="row spread"><b class="gp-h">Enchant <span class="mono">+${ench}%</span> / +${ENCH_MAX}%</b><span class="chip">${ITEMS.tome.n} ×${tomes}</span></div>
      <div class="bar exp"><i style="width:${ench}%"></i></div>
      <div class="row"><button type="button" class="btn small ${enchOk ? 'primary' : ''}" data-act="detail-enchant" data-uid="${c.uid}" data-n="1" ${enchOk ? '' : 'disabled'}>Enchant ×1</button>
        <button type="button" class="btn small" data-act="detail-enchant" data-uid="${c.uid}" data-n="10" ${enchOk && tomes >= 2 ? '' : 'disabled'}>×10</button>
        <small class="muted">Each tome: +0.5–2% all stats · ${ENCH_CR} Cr</small></div>
    </div>` : ''}
    ${!mgmt && evo ? `<small class="muted">Evolves into ${esc(SPECIES[evo.to].name)} (${stars(SPECIES[evo.to].r)}) at Lv ${evo.lv}.</small>` : ''}
    <div class="row">
      <button type="button" class="btn small" data-act="detail-lock" data-uid="${c.uid}"${o.view ? ' data-view="1"' : ''}>${c.lock ? 'Unlock' : 'Lock'}</button>
      ${mgmt && !s.fod ? `<button type="button" class="btn small" data-act="detail-lead" data-uid="${c.uid}">Make leader</button>` : ''}
      ${mgmt && !s.fod && fuseUseful(c) ? `<button type="button" class="btn small" data-act="detail-fuse" data-uid="${c.uid}">Fuse into</button>` : ''}
    </div>`;
}

// the leader skills a Wraith brings when it leads: its own (I) plus the one won from the gacha (II)
function leaderBoxes(c) {
  const own = leaderOf(c), x = extraLeaderOf(c);
  let h = `<div class="skill-box"><div class="sk-h"><b>${crownSvg()} ${esc(own.n)}</b><span>Leader skill I</span></div><p>${esc(leaderDesc(own))}</p></div>`;
  if (x) h += `<div class="skill-box lead2"><div class="sk-h"><b>${crownSvg()} ${esc(x.n)}</b><span>Leader skill II</span></div><p>${esc(leaderDesc(x))}</p></div>`;
  return h;
}
const leaderNames = c => leadersOf(c).map(l => l.n).join(' + ') || 'No leader skill';
function leaderGachaPanel(c) {
  const s = SPECIES[c.sp];
  const ready = c.lv >= LEADER_LV;
  const codex = S.items.codex || 0;
  const cur = extraLeaderOf(c);
  const pend = c.ldRoll && LEADERS[c.ldRoll];
  const curBox = cur ? `<div class="skill-box"><div class="sk-h"><b>${esc(cur.n)}</b><span>In slot II</span></div><p>${esc(leaderDesc(cur))}</p></div>`
    : `<div class="skill-box empty"><div class="sk-h"><b>Empty</b><span>Slot II</span></div><p>No second leader skill yet.</p></div>`;
  if (pend) {
    return `<div class="panel stack lead-gacha pending" style="gap:8px"><div class="eyebrow">Leader Skill Gacha · slot II · choose one</div>
      <div class="lg-pair">${curBox}
        <div class="skill-box new"><div class="sk-h"><b>${crownSvg()} ${esc(pend.n)}</b><span>Rolled</span></div><p>${esc(leaderDesc(pend))}</p></div></div>
      <small class="muted">Either way, ${esc(leaderOf(c).n)} (slot I) stays.</small>
      <div class="row"><button type="button" class="btn small primary" data-act="lead-keep" data-uid="${c.uid}" data-keep="1">Equip rolled skill</button><button type="button" class="btn small" data-act="lead-keep" data-uid="${c.uid}" data-keep="0">${cur ? 'Keep current' : 'Discard'}</button></div></div>`;
  }
  const why = leaderRollCheck(c);
  return `<div class="panel stack lead-gacha" style="gap:8px"><div class="row spread"><b class="gp-h">${crownSvg()} Leader Skill Gacha · slot II</b><span class="chip">${ITEMS.codex.n} ×${codex}</span></div>
    <small class="muted">${ready ? `Draw a SECOND leader skill from the ${leaderPool().length} leader skills of ★4 and ★5 Wraiths for a ${ITEMS.codex.n} and ${fmt(LEADER_CR)} Credits. While this Wraith leads, slot II is active together with its own ${esc(leaderOf(c).n)}.` : `A second leader skill slot unlocks at Lv ${LEADER_LV}${RAR[s.r].maxLv < LEADER_LV ? ` (only ★5 Wraiths can reach it; this one caps at Lv ${RAR[s.r].maxLv})` : ` (now Lv ${c.lv})`}.`}</small>
    ${ready ? curBox : ''}
    ${ready ? `<div class="row"><button type="button" class="btn small ${why ? '' : 'primary'}" data-act="lead-roll" data-uid="${c.uid}" ${why ? 'disabled' : ''}>${cur ? 'Roll again' : 'Roll slot II'}</button>${why ? `<small class="muted">${esc(why)}</small>` : ''}</div>` : ''}</div>`;
}

function slotPicker(di, slot) {
  const d = S.decks[di];
  const curUid = d[slot];
  const list = collList(c => !SPECIES[c.sp].fod && !onPatrol(c.uid));
  const cmax = deckCostMax();
  const costWithout = deckCost(d.filter(u => u !== curUid));
  Modal.open(`<div class="eyebrow">Formation ${di + 1} · Slot ${slot + 1}${slot === 0 ? ' · Leader' : ''}</div><h2>Choose a Wraith</h2>
    ${curUid ? `<div class="row"><button type="button" class="btn small" data-act="slot-move" data-dir="-1" ${slot === 0 ? 'disabled' : ''}>◀ Move left</button><button type="button" class="btn small" data-act="slot-move" data-dir="1" ${slot >= d.length - 1 ? 'disabled' : ''}>Move right ▶</button><span class="grow"></span><button type="button" class="btn small danger" data-act="slot-remove">Remove</button></div>` : ''}
    ${collToolbar()}
    <div class="wgrid">${list.map(c => {
      const inThis = d.includes(c.uid);
      const fits = costWithout + SPECIES[c.sp].cost <= cmax || inThis;
      return cardHTML(c, { act: fits ? 'slot-pick' : 'slot-nofit', dis: !fits, sel: c.uid === curUid, tag: inThis ? 'SLOT ' + (d.indexOf(c.uid) + 1) : '', tagCls: 'deck', noNew: true });
    }).join('')}</div>`, { cls: 'picker', onClose: () => render() });
  UI.slotCtx = { di, slot };
}

/* ============================================================ SUMMON */
SCREENS.summon = () => {
  const feat = featuredElement();
  const freeOk = freeSummonReady();
  const sig = SUMMON.signal, pri = SUMMON.prime;
  return `<div class="stack">
    <div class="sec-head"><h2>Summoning Terminal</h2><span class="eyebrow">${S.cards.length}/${CARD_CAP} cards</span></div>
    <div class="banner prime" style="background-image:linear-gradient(90deg, rgba(14,10,20,0.9) 0%, rgba(14,10,20,0.6) 55%, rgba(14,10,20,0.15)), url(${sceneURL('rift', 480, 300, 3)})">
      ${artImg(pickFeatured(feat), { cls: 'px b-art' })}
      <div class="b-copy"><div class="eyebrow" style="color:var(--amber-hi)">Prime Summon · Aether</div><h3>Rare or better, every time.</h3>
        <p class="muted" style="font-size:14px">Today's featured element: ${elIcon(feat)} <b>${ELEMENTS[feat].name}</b> (double odds). A ×10 pull guarantees at least one Epic.</p>
        <p class="rates">Rates: ${rateText('prime')}</p></div>
      <div class="b-btns"><button type="button" class="btn primary" data-act="summon" data-kind="prime" data-n="1" ${S.ae >= pri.one ? '' : 'disabled'}>×1 <span class="cost-pill">${curIco('ae')}${pri.one}</span></button>
        <button type="button" class="btn primary" data-act="summon" data-kind="prime" data-n="10" ${S.ae >= pri.ten ? '' : 'disabled'}>×10 <span class="cost-pill">${curIco('ae')}${pri.ten}</span></button></div>
    </div>
    <div class="banner" style="background-image:linear-gradient(90deg, rgba(14,10,20,0.9) 0%, rgba(14,10,20,0.6) 55%, rgba(14,10,20,0.15)), url(${sceneURL('core', 480, 300, 3)})">
      ${artImg('staticimp', { cls: 'px b-art', style: 'opacity:.95' })}
      <div class="b-copy"><div class="eyebrow" style="color:var(--sp)">Signal Summon · Bond Points</div><h3>Catch whatever is on the frequency.</h3>
        <p class="muted" style="font-size:14px">Earn Bond Points by bringing allies and from support strikes. A ×10 pull guarantees at least one Rare.</p>
        <p class="rates">Rates: ${rateText('signal')}</p></div>
      <div class="b-btns">
        ${freeOk ? `<button type="button" class="btn primary" data-act="summon" data-kind="signal" data-n="1" data-free="1">Free daily ×1</button>` : ''}
        <button type="button" class="btn" data-act="summon" data-kind="signal" data-n="1" ${S.bp >= sig.one ? '' : 'disabled'}>×1 <span class="cost-pill">${curIco('bp')}${sig.one}</span></button>
        <button type="button" class="btn" data-act="summon" data-kind="signal" data-n="10" ${S.bp >= sig.ten ? '' : 'disabled'}>×10 <span class="cost-pill">${curIco('bp')}${sig.ten}</span></button></div>
    </div>
    <div class="panel stack" style="gap:6px"><div class="eyebrow">Where Aether comes from</div>
      <p class="muted" style="font-size:14px">First clears (+3, Wardens +5), completing a quest's three Memory Shards (+2), achievements, daily bonuses and Anomaly Rift milestones.</p></div>
  </div>`;
};
function rateText(kind) { return SUMMON[kind].rates.slice().reverse().map(([r, w]) => `${'★'.repeat(r)} ${w}%`).join(' · '); }
function pickFeatured(el) { const p = SPECIES_LIST.filter(s => s.el === el && s.r === 5 && !s.boss && !s.event); return (p[dayIndex() % p.length] || p[0] || SPECIES_LIST[0]).key; }

async function runSummon(kind, n, free) {
  if (!$('#summonfx').hidden) return;   // one summon at a time
  Sound.init();
  const r = doSummon(kind, n, free);
  if (r.err) { toast(r.err, 'bad'); Sound.play('error'); return; }
  S.tut.summoned = true; saveGame();
  await summonAnim(r.results, kind, n);
  render();
}
function summonAnim(results, kind, n) {
  return new Promise(resolve => {
    const fx = $('#summonfx');
    const maxR = Math.max(...results.map(x => SPECIES[x.card.sp].r));
    const col = maxR >= 5 ? '#ff8ad8' : maxR >= 4 ? '#f2c14e' : maxR >= 3 ? '#67d4ff' : '#9aa6ad';
    fx.hidden = false;
    fx.innerHTML = `<canvas class="helix"></canvas><div class="sum-grid ${results.length === 1 ? 'one' : ''}"></div><div class="sum-actions" hidden></div>`;
    const cv = $('canvas', fx), ctx = cv.getContext('2d');
    const W = cv.width = fx.clientWidth, H = cv.height = fx.clientHeight;
    let t0 = performance.now(), skip = false, raf = 0;
    Sound.play('summon');
    const draw = now => {
      const t = (now - t0) / 1000;
      ctx.fillStyle = 'rgba(5,7,10,0.7)'; ctx.fillRect(0, 0, W, H);
      const speed = 2 + t * 5;
      for (let i = 0; i < 46; i++) {
        const y = H * 0.12 + (H * 0.76) * i / 45, ph = i * 0.38 + t * speed;
        const a = Math.sin(ph) * Math.min(W * 0.18, 120) * (1 + Math.min(1, t) * 0.3);
        const z = Math.cos(ph);
        if (i % 3 === 0) { ctx.strokeStyle = 'rgba(236,230,216,0.22)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(W / 2 + a, y); ctx.lineTo(W / 2 - a, y); ctx.stroke(); }
        ctx.fillStyle = z > 0 ? col : '#f2a83b';
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(z);
        ctx.beginPath(); ctx.arc(W / 2 + a, y, 3 + 2 * Math.max(0, z), 0, 7); ctx.fill();
        ctx.fillStyle = z > 0 ? '#f2a83b' : col;
        ctx.beginPath(); ctx.arc(W / 2 - a, y, 3 + 2 * Math.max(0, -z), 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const grid = $('.sum-grid', fx);
    const reveal = async () => {
      await new Promise(r => { const tm = setTimeout(r, 1500); fx.onclick = () => { skip = true; clearTimeout(tm); r(); }; });
      cancelAnimationFrame(raf);
      ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.8; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
      setTimeout(() => { ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, W, H); drawBackdrop(ctx, W, H, 'rift', 7); ctx.fillStyle = 'rgba(5,7,10,0.6)'; ctx.fillRect(0, 0, W, H); }, 120);
      grid.innerHTML = results.map((x, i) => { const s = SPECIES[x.card.sp]; return `<div class="flip ${s.r >= 5 ? 'hi5' : s.r >= 4 ? 'hi4' : ''}" data-i="${i}" style="position:relative">${x.first ? '<span class="sum-new">NEW</span>' : ''}<div class="fi"><div class="face back">${helixMark()}</div><div class="face front">${cardHTML(x.card, { act: false, noNew: true })}</div></div></div>`; }).join('');
      fx.onclick = () => { skip = true; };
      const flips = $$('.flip', grid);
      for (let i = 0; i < flips.length; i++) {
        const r = SPECIES[results[i].card.sp].r;
        await wait(skip ? 20 : (r >= 4 ? 520 : 200));
        flips[i].classList.add('open');
        Sound.play(r >= 5 ? 'reveal5' : r >= 4 ? 'reveal4' : 'reveal');
        if (r >= 5 && !skip) await wait(700);
      }
      fx.onclick = null;
      const act = $('.sum-actions', fx);
      const def = SUMMON[kind];
      const again = n === 10 ? def.ten : def.one;
      const can = S[def.cur] >= again && S.cards.length + n <= CARD_CAP;
      act.innerHTML = `<small class="sum-hint">Tap a card to see its stats and skills.</small><button type="button" class="btn primary" id="sum-done">Done</button>${can ? `<button type="button" class="btn" id="sum-again">Summon ×${n} again <span class="cost-pill">${again}</span></button>` : ''}`;
      act.hidden = false;
      // inspect any result without leaving the summon screen
      $('#overlay').classList.add('over-fx');
      grid.onclick = e => {
        const f = e.target.closest('.flip.open');
        if (!f) return;
        const c = results[Number(f.dataset.i)].card;
        if (c.nw) { c.nw = 0; saveGame(); }
        Sound.play('tap');
        Modal.open(cardDetailHTML(c, { view: true }), { cls: 'detail' });
      };
      const close = () => { Modal.closeAll(); $('#overlay').classList.remove('over-fx'); fx.hidden = true; fx.innerHTML = ''; };
      $('#sum-done').onclick = () => { close(); resolve(); };
      const ag = $('#sum-again');
      if (ag) ag.onclick = () => { close(); resolve(); runSummon(kind, n, false); };
    };
    reveal();
  });
}

/* ============================================================ ARCHIVE */
SCREENS.archive = () => {
  const tab = UI.atab;
  return `<div class="stack">
    <div class="seg">${[['index', 'Wraith Index'], ['bonds', 'Bonds'], ['logs', 'Logs'], ['guide', 'How to Play']].map(([k, n]) => `<button type="button" class="${tab === k ? 'on' : ''}" data-act="atab" data-tab="${k}">${n}</button>`).join('')}</div>
    ${tab === 'index' ? indexTab() : tab === 'logs' ? logsTab() : tab === 'bonds' ? bondsTab() : guideTab()}
  </div>`;
};
function speciesPower(s, grade, ench) {
  const st = statsOf(s.key, RAR[s.r].maxLv, grade || 0, ench || 0);
  return Math.round(st.hp * 0.3 + st.atk + st.psi);
}
function speciesSources(s) {
  const out = [];
  if (s.boss) { const ar = AREAS.find(a => a.boss === s.key); out.push(ar ? `Warden of Sector ${ar.id}` : 'Warden'); }
  if (s.raid) out.push('Anomaly Rift boss');
  if (s.event) { const e = EVENTS.find(x => x.boss === s.key); out.push(`Event shop: ${e ? e.n : 'seasonal event'}`); }
  if (!s.boss && !s.raid && !s.event && !s.fod && s.r >= 3) out.push('Prime Summon');
  if (!s.boss && !s.raid && !s.event && !s.uni && s.r <= 4) out.push('Signal Summon');
  if (s.fod) out.push('Cocoon Nest (Special Ops)');
  const field = AREAS.filter(a => a.pool.includes(s.key) || a.rare.includes(s.key)).map(a => `Sector ${a.id}${a.rare.includes(s.key) ? ' (rare)' : ''}`);
  if (field.length) out.push('Bound in the field: ' + field.join(', '));
  const warden = AREAS.find(a => a.boss === s.key && !s.boss);
  if (warden) out.push(`Warden of Sector ${warden.id}`);
  if (s.from) out.push('Evolve ' + SPECIES[s.from].name);
  return out;
}
function indexTab() {
  const f = UI.idx || (UI.idx = { el: null, r: 0, sort: 'no', role: '' });
  const owned = ownedSpeciesCount(), seen = Object.keys(S.seen).length;
  let list = SPECIES_LIST.slice();
  if (f.el) list = list.filter(s => s.el === f.el);
  if (f.r) list = list.filter(s => s.r === f.r);
  if (f.role) list = list.filter(s => s.prof === f.role);
  if (f.sort === 'power') list.sort((a, b) => speciesPower(b) - speciesPower(a));
  else if (f.sort === 'rarity') list.sort((a, b) => b.r - a.r || a.no - b.no);
  return `<div class="sec-head"><h2>Wraith Index</h2><span class="eyebrow">Bound ${owned} · Seen ${seen} · Total ${SPECIES_LIST.length}</span></div>
    <p class="muted" style="font-size:14px">Every Wraith's stats, skill and leader skill are on record. Compare them before you spend resources. Tap one to read it.</p>
    <div class="toolbar"><select id="idx-sort" aria-label="Sort the index">${[['no', 'Archive No.'], ['rarity', 'Rarity'], ['power', 'Max power']].map(([k, n]) => `<option value="${k}" ${f.sort === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <select id="idx-role" aria-label="Filter by role"><option value="">All roles</option>${['tank', 'atk', 'psi', 'sup', 'deb', 'bal'].map(k => `<option value="${k}" ${f.role === k ? 'selected' : ''}>${PROF_NAME[k]}</option>`).join('')}</select>
      <div class="el-filter">${EL_KEYS.map(e => `<button type="button" class="${f.el === e ? 'on' : ''}" data-act="idx-el" data-el="${e}" aria-label="${ELEMENTS[e].name}">${elIcon(e)}</button>`).join('')}</div></div>
    <div class="seg small">${[0, 1, 2, 3, 4, 5].map(r => `<button type="button" class="${f.r === r ? 'on' : ''}" data-act="idx-r" data-r="${r}">${r ? '★' + r : 'All'}</button>`).join('')}</div>
    <div class="idx-grid">${list.map(s => {
      const st = S.seen[s.key];
      return `<button type="button" class="idx ${st === 2 ? 'owned' : st ? 'seen' : 'unseen'} el-${s.el}" data-act="idx" data-sp="${s.key}" aria-label="${esc(s.name)}"><span class="no">${String(s.no).padStart(3, '0')}</span>${artImg(s.key, { cls: 'px' })}<span class="idx-r" style="color:var(--r${s.r})">${'★'.repeat(s.r)}</span></button>`;
    }).join('')}</div>`;
}
function speciesInfo(key) {
  const s = SPECIES[key], st = S.seen[key];
  const top = RAR[s.r].maxLv;
  const lv1 = statsOf(key, 1, 0, 0), mx = statsOf(key, top, 0, 0), full = statsOf(key, top, REFINE_MAX, ENCH_MAX);
  const owned = st === 2;
  const sk = SKILLS[s.skill], ld = LEADERS[s.leader];
  const src = speciesSources(s);
  const row = (lbl, k) => `<span>${lbl}</span><b>${fmt(lv1[k])}</b><b>${fmt(mx[k])}</b><b class="hi">${fmt(full[k])}</b>`;
  Modal.open(`<div class="detail-top"><div class="detail-art r${s.r}">${artImg(key, { card: 320, cls: 'da-img' + (owned ? '' : ' dim') })}<span class="da-name">${esc(s.name)}</span></div>
    <div class="stack" style="gap:6px;min-width:0"><div class="eyebrow">No. ${String(s.no).padStart(3, '0')} · ${RAR[s.r].name} · ${PROF_NAME[s.prof]}${s.boss ? ' · Warden' : s.raid ? ' · Rift boss' : ''}</div><h2 style="padding-right:0">${esc(s.name)}</h2>
    <div class="row">${elIcon(s.el)} ${ELEMENTS[s.el].name} <span class="wc-stars" style="color:var(--r${s.r})">${stars(s.r)}</span><span class="chip">Cost ${s.cost}</span></div>
    <span class="chip ${owned ? 'good' : ''}">${owned ? 'Bound' : st ? 'Seen in the field' : 'Not yet encountered'}</span>
    <small class="muted">Max power ${fmt(speciesPower(s))} · at +${REFINE_MAX} & +${ENCH_MAX}% ${fmt(speciesPower(s, REFINE_MAX, ENCH_MAX))}</small></div></div>
    <div class="idx-stats"><span></span><small>Lv 1</small><small>Lv ${top}</small><small>Lv ${top} +${REFINE_MAX} · +${ENCH_MAX}%</small>${row('HP', 'hp')}${row('ATK', 'atk')}${row('PSI', 'psi')}</div>
    <div class="skill-box"><div class="sk-h"><b>${esc(sk.n)}</b><span>${sk.c} SP</span></div><p>${esc(skillDesc(sk))}</p></div>
    <div class="skill-box"><div class="sk-h"><b>${crownSvg()} ${esc(ld.n)}</b><span>Leader</span></div><p>${esc(leaderDesc(ld))}</p></div>
    ${s.fod ? `<div class="skill-box"><div class="sk-h"><b>Fusion fodder</b><span>${fmt(s.fod)} EXP</span></div><p>${s.uni ? 'Counts as every element when fused.' : `Worth +50% when fused into a ${ELEMENTS[s.el].name} Wraith.`}</p></div>` : ''}
    <div class="panel stack" style="gap:4px"><div class="eyebrow">Where to get it</div>${src.length ? src.map(x => `<small>${esc(x)}</small>`).join('') : '<small class="muted">Unknown.</small>'}
      ${s.evo ? `<small class="muted">Evolves into ${esc(SPECIES[s.evo].name)} (${stars(SPECIES[s.evo].r)}) at Lv ${RAR[s.r].evoLv}.</small>` : ''}</div>
    <p class="flavor">${esc(s.flavor)}</p>`, { cls: 'detail' });
}
function logsTab() {
  return `<div class="sec-head"><h2>Archive Logs</h2><span class="eyebrow">Unlocked by Memory Shards</span></div>
    ${AREAS.map(ar => { const n = Math.floor(areaShards(ar.id) / 6); return `<div class="stack" style="gap:8px"><div class="eyebrow">Sector ${ar.id} · ${esc(ar.name)} · ${areaShards(ar.id)}/18 shards</div>
      ${LOGS[ar.id].map((lg, i) => i < n ? `<div class="log"><h3>${esc(lg[0])}</h3><p>${esc(lg[1])}</p></div>` : `<div class="log locked"><h3>Sealed log</h3><p>Recover ${(i + 1) * 6} shards in this sector to open it.</p></div>`).join('')}</div>`; }).join('')}`;
}
function guideTab() {
  return `<div class="stack guide">
    <div class="sec-head"><h2>How to Play</h2></div>
    <div class="el-chart">${EL_KEYS.map(e => { const strong = EL_KEYS.filter(k => elemMult(e, k) > 1); return `<div>${elIcon(e)}<b>${ELEMENTS[e].name}</b><small class="muted">beats ${strong.map(k => ELEMENTS[k].name).join(', ')}</small></div>`; }).join('')}</div>
    ${GUIDE.map(([h, p]) => `<div class="panel"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}
  </div>`;
}

/* ============================================================ OPS / RIFT / NETWORK / ACH / SETTINGS */
SCREENS.ops = () => {
  if (!opsUnlocked()) return `<div class="stack">${backHome()}<div class="empty-note">Special Ops open after you clear Rust Harbor.</div></div>`;
  const ve = vaultElement();
  return `<div class="stack">${backHome()}<div class="sec-head"><h2>Special Ops</h2></div>
    ${['nest', 'vault', 'library'].map(k => {
      const op = OPS[k];
      const chip = k === 'vault' ? `<span class="chip amber">${ve === 'all' ? 'All elements today' : ELEMENTS[ve].name + ' today'}</span>` : k === 'library' ? `<span class="chip amber">${ITEMS.tome.n} ×${S.items.tome || 0}</span>` : '<span class="chip">Cocoons flee after 3 turns</span>';
      const info = t => k === 'nest' ? `Golden ${Math.round(t.gold * 100)}%${t.prism ? ` · Prism ${Math.round(t.prism * 100)}%` : ''}` : k === 'library' ? `${t.tomes[0]}–${t.tomes[1]} Myth Tomes` : `${t.cat} catalysts${t.serum ? ` · Serum ${Math.round(t.serum * 100)}%` : ''}${t.code ? ` · Code ${Math.round(t.code * 100)}%` : ''}`;
      return `<div class="panel stack" style="gap:10px"><div class="row spread"><h3>${op.name}</h3>${chip}</div>
        <p class="muted" style="font-size:14px">${esc(op.desc)}</p>
        <div class="list">${op.tiers.map((t, i) => `<div class="li"><div class="li-t"><b>${esc(t.n)}</b><small>Enemy Lv ${t.lv} · ${info(t)}</small></div>
          <button type="button" class="btn small primary" data-act="ops-open" data-kind="${k}" data-tier="${i}">Go <span class="cost-pill">${t.sta} STA</span></button></div>`).join('')}</div></div>`;
    }).join('')}</div>`;
};
SCREENS.rift = () => {
  if (!riftUnlocked()) return `<div class="stack">${backHome()}<div class="empty-note">Anomaly Rifts open after you clear the Overgrown Metro.</div></div>`;
  syncRift();
  const rs = riftState(), s = SPECIES[rs.def.sp];
  const frac = 1 - rs.hp / rs.hpMax;
  const next = riftNextMs();
  return `<div class="stack">${backHome()}
    <div class="sec-head"><h2>Anomaly Rift</h2><span class="eyebrow">Rotates every Monday</span></div>
    <button type="button" class="btn ghost small sb-link" data-act="sb-rank">${ico('board', 'el-ico')} Weekly ranking · your damage this week ${fmt(lbState().dmg)}</button>
    <div class="banner prime" style="min-height:150px;background-image:linear-gradient(90deg, rgba(14,10,20,0.9) 0%, rgba(14,10,20,0.55) 55%, rgba(14,10,20,0.1)), url(${sceneURL('rift', 480, 300, 9)})">
      ${artImg(s.key, { cls: 'px b-art', style: 'width:150px' })}
      <div class="b-copy"><div class="eyebrow" style="color:#ffb0ea">Stage ${rs.stage} · Lv ${rs.lv} · ${ELEMENTS[s.el].name}</div><h3>${esc(rs.def.title)}</h3>
        <p class="muted" style="font-size:14px">Its HP persists between attempts. You get 6 turns per attempt and no revives.</p></div></div>
    <div class="thp"><div class="lbl">Rift boss HP <span>${fmt(rs.hp)} / ${fmt(rs.hpMax)}</span></div><div class="thp-bar"><i class="hpf" style="width:${100 * rs.hp / rs.hpMax}%;background:linear-gradient(90deg,#b8322b,#ff7a59)"></i></div></div>
    <div class="list">${RIFT_MILESTONES.map((m, i) => `<div class="li ${rs.ms & (1 << i) ? 'done' : ''}"><div class="li-t"><b>${Math.round(m.at * 100)}% damage</b><small>${rewardText(m.r)}</small></div><span class="chip ${rs.ms & (1 << i) ? 'good' : ''}">${rs.ms & (1 << i) ? 'Claimed' : frac >= m.at ? 'Ready' : Math.round(frac * 100) + '%'}</span></div>`).join('')}
      <div class="li"><div class="li-t"><b>Defeat</b><small>8 Aether, Primordial Code, and the ${esc(s.name)} card (guaranteed on your first kill)</small></div><span class="chip">${S.rift.kills} kills</span></div></div>
    <div class="row"><span class="chip amber">Charges ${S.rc}/${RIFT_MAX}</span>${S.rc < RIFT_MAX ? `<small class="muted" id="rift-timer">Next charge in ${mmss(next)}</small>` : ''}<span class="grow"></span>
      <button type="button" class="btn primary" data-act="rift-open" ${S.rc > 0 ? '' : 'disabled'}>Enter the Rift</button></div>
  </div>`;
};
// a Signal Network survivor's face with their Wraith at the shoulder
function allyAvatar(a, c, ready) {
  const ex = ready ? 'happy' : 'tired';
  return `<span class="ally-avw" style="--ac:${(SPEAKERS[a.id] || {}).c || '#f2a83b'}"><span class="ally-av">${Portrait.has(a.id) ? `<img class="pt-img av-face" data-who="${a.id}" data-ex="${ex}" src="${portraitURL(a.id, ex)}" alt="" loading="lazy" draggable="false">` : ''}</span>${artImg(c.sp, { cls: 'px av-w' })}</span>`;
}
SCREENS.network = () => `<div class="stack">${backHome()}<div class="sec-head"><h2>Signal Network</h2><span class="eyebrow">${unlockedAllies().length}/${ALLIES.length} on frequency</span></div>
  <p class="muted" style="font-size:14px">Bring one ally per quest: their Wraith joins your formation and its skill is free once. Allies you leave behind may send support strikes. Each ally rests ${Math.round(ALLY_CD_MS / 60000)} minutes after a mission.</p>
  <div class="ally-list">${ALLIES.map(a => {
    const un = a.unlock <= areasCleared() + 1;
    if (!un) return `<div class="ally cd" style="grid-template-columns:1fr auto"><span class="muted">Unknown signal · clear Sector ${a.unlock - 1}</span><span class="chip">${ico('lock', 'el-ico')}</span></div>`;
    const c = allyCard(a), s = SPECIES[c.sp], ready = allyReady(a);
    return `<div class="ally">${allyAvatar(a, c, ready)}<div class="stack" style="gap:2px;min-width:0"><span class="an">${a.name}</span><small class="muted">${esc(a.bio)}</small><small>${elIcon(s.el)} ${esc(s.name)} · Lv ${c.lv}</small></div><span class="chip ${ready ? 'good' : 'bad'}">${ready ? 'Ready' : mmss(S.allyCd[a.id] - Date.now())}</span></div>`;
  }).join('')}</div></div>`;
SCREENS.achievements = () => {
  const list = ACHIEVEMENTS.map(a => ({ a, st: achState(a) })).sort((x, y) => (y.st.done && !y.st.claimed) - (x.st.done && !x.st.claimed) || x.st.claimed - y.st.claimed);
  return `<div class="stack">${backHome()}<div class="sec-head"><h2>Achievements</h2><span class="eyebrow">${Object.keys(S.ach).length}/${ACHIEVEMENTS.length}</span></div>
    <div class="list">${list.map(({ a, st }) => `<div class="li ${st.claimed ? 'done' : ''}"><div class="li-t"><b>${esc(a.n)}</b><small>${esc(a.d)} · ${rewardText(a.r)}</small>
      <div class="bar exp"><i style="width:${st.frac * 100}%"></i></div></div>
      ${st.claimed ? '<span class="chip good">Done</span>' : st.done ? `<button type="button" class="btn small primary" data-act="ach-claim" data-id="${a.id}">Claim</button>` : `<span class="chip mono">${fmt(Math.min(st.v, a.goal))}/${fmt(a.goal)}</span>`}</div>`).join('')}</div></div>`;
};
SCREENS.settings = () => `<div class="stack">${backHome()}<div class="sec-head"><h2>Settings</h2></div>
  <label class="toggle" for="set-sfx"><span>Sound effects</span><input type="checkbox" id="set-sfx" ${S.settings.sfx ? 'checked' : ''}></label>
  <label class="toggle" for="set-music"><span>Music</span><input type="checkbox" id="set-music" ${S.settings.music ? 'checked' : ''}></label>
  <label class="toggle" for="set-casual"><span><b>Casual mode</b><br><small class="muted">Quests cost no stamina.</small></span><input type="checkbox" id="set-casual" ${S.settings.casual ? 'checked' : ''}></label>
  <label class="toggle" for="set-share2"><span><b>Signal Board sharing</b><br><small class="muted">Show your Binder name, rank, collection, top five Wraiths and weekly Rift damage to other players.</small></span><input type="checkbox" id="set-share2" ${S.settings.share ? 'checked' : ''}></label>
  <div class="panel stack"><div class="eyebrow">Inventory</div><dl class="kv">${Object.keys(ITEMS).map(k => `<dt>${esc(ITEMS[k].n)}</dt><dd>${S.items[k] || 0}</dd>`).join('')}</dl>
    ${S.items.cell > 0 ? `<button type="button" class="btn small" data-act="use-cell">Use an Energy Cell (refill stamina)</button>` : ''}</div>
  <div class="panel stack"><div class="eyebrow">Voucher code</div>
    <p class="muted" style="font-size:14px">Got a 12-character voucher code? Redeem it for Aether, Bond Points or Credits. Each code works once per save.${S.stats.vouchers ? ` You have redeemed ${S.stats.vouchers}.` : ''}</p>
    <div class="row"><button type="button" class="btn small" data-act="voucher">${ico('ticket', 'el-ico')} Redeem a code</button></div></div>
  <div class="panel stack"><div class="eyebrow">Save data</div>
    <p class="muted" style="font-size:14px">Progress saves automatically in this browser${Cloud.status === 'on' ? ' and to your Claude account' : ''}. ${Cloud.status === 'on' ? 'Cloud save is active.' : 'Cloud save is not available in this view.'} Copy a save code to move your progress somewhere else.</p>
    <div class="row"><button type="button" class="btn small" data-act="export">Show save code</button><button type="button" class="btn small" data-act="import">Load save code</button></div>
    <div id="code-box"></div></div>
  <div class="panel stack"><div class="eyebrow">Danger zone</div><button type="button" class="btn danger small" data-act="reset">${UI.confirmReset ? 'Tap again to erase everything' : 'Erase save and start over'}</button></div>
  <div class="panel stack"><div class="eyebrow">Stats</div><dl class="kv"><dt>Battles</dt><dd>${S.stats.battles}</dd><dt>Wins</dt><dd>${S.stats.wins}</dd><dt>Wraiths defeated</dt><dd>${S.stats.kills}</dd><dt>Summons</dt><dd>${S.stats.summons}</dd><dt>Biggest hit</dt><dd>${fmt(S.stats.maxHit)}</dd><dt>Longest chain</dt><dd>${S.stats.maxChain}</dd></dl></div>
</div>`;
AFTER.settings = () => {
  const bind = (id, key, fn) => { const el = $('#' + id); if (el) el.onchange = () => { S.settings[key] = el.checked; saveGame(); if (fn) fn(); updateTopbar(); }; };
  bind('set-sfx', 'sfx');
  bind('set-music', 'music', () => { Sound.init(); if (S.settings.music) Sound.music('home'); else Sound.stopMusic(); });
  bind('set-casual', 'casual');
  bind('set-share2', 'share', () => Social.queue(true));
};
function backHome() { return `<div class="row"><button type="button" class="btn ghost small" data-act="go" data-to="home">${ico('back', 'el-ico')} Home</button></div>`; }
function rewardText(r) {
  const p = [];
  if (r.ae) p.push(r.ae + ' Aether');
  if (r.bp) p.push(r.bp + ' BP');
  if (r.cr) p.push(fmt(r.cr) + ' Credits');
  if (r.items) for (const k in r.items) p.push(r.items[k] + ' ' + ITEMS[k].n);
  if (r.card) p.push(SPECIES[r.card].name);
  return p.join(', ');
}
function rewardChips(list) {
  return `<div class="rew-list">${list.map(x => {
    if (x.k === 'ae' || x.k === 'bp' || x.k === 'cr') return `<span class="rew">${curIco(x.k)}+${fmt(x.n)} ${CUR_NAME[x.k]}</span>`;
    if (x.k === 'item') return `<span class="rew">${ITEMS[x.id].el ? elIcon(ITEMS[x.id].el) : ico('spark')}+${x.n} ${esc(ITEMS[x.id].n)}</span>`;
    if (x.k === 'card') return `<span class="rew">${elIcon(SPECIES[x.card.sp].el)}${esc(SPECIES[x.card.sp].name)}</span>`;
    return '';
  }).join('')}</div>`;
}

/* ============================================================ post-battle */
async function afterBattle(b) {
  const out = finishBattle(b);
  if (b.kind === 'rift' || b.kind === 'arena' || (b.kind === 'exp' && out.run)) Social.queue(true);
  Sound.music('home');
  if (out.bond) setTimeout(() => bondToasts(out.bond), 500);
  if (b.kind === 'exp') { await afterExpedition(out, b); return; }
  if (b.kind === 'rival' || b.kind === 'duel') { await afterRival(out, b); return; }
  await showResults(out, b);
  // story outro for first warden clear
  if (out.win && b.kind === 'quest' && b.meta.qi === 5 && out.first) {
    const sa = STORY.areas[b.meta.aid];
    if (sa && sa.outro) await playStory(sa.outro, { scene: AREAS.find(x => x.id === b.meta.aid).bg });
  }
  if (b.kind === 'event' && out.win) await evAfter(b, out);
  for (const lg of out.logs || []) toast(`Archive log unlocked: ${LOGS[lg.aid][lg.i][0]}`, 'good');
  while (S.pendingRank > 0) await rankChoice();
  const cl = claimableAch();
  if (cl.length) toast(`${cl.length} achievement reward${cl.length > 1 ? 's' : ''} ready on the Home screen.`, 'good');
  if (b.kind === 'quest') go('area', { a: b.meta.aid, next: true });
  else if (b.kind === 'rift') go('rift');
  else if (b.kind === 'event') go('event');
  else if (b.kind === 'arena') { Social.tab = 'arena'; go('social'); }
  else go('ops');
}
function showResults(out, b) {
  const won = out.win;
  const title = b.kind === 'arena' ? (won ? 'ARENA VICTORY' : 'ARENA DEFEAT') : b.kind === 'rift' ? (out.riftKill ? 'RIFT SEALED' : 'RIFT CLOSED') : won ? (out.first && (b.kind === 'quest' || b.kind === 'event') ? 'FIRST CLEAR' : 'VICTORY') : (b.over === 'retreat' ? 'RETREATED' : 'DEFEATED');
  if (won) Sound.play('win');
  const expRows = (out.exp || []).map(e => {
    const c = cardByUid(e.uid);
    if (!c) return '';
    const s = SPECIES[c.sp];
    return `<div class="exp-row">${artImg(c.sp, { cls: 'px' })}<div class="stack" style="gap:3px;min-width:0"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(s.name)}</span><div class="bar exp"><i style="width:${c.lv >= maxLevelOf(c) ? 100 : 100 * c.exp / expToNext(c.lv)}%"></i></div></div>
      <span class="mono">${e.after > e.before ? `<span class="lvup">LV UP</span> ${e.before}→${e.after}` : (c.lv >= maxLevelOf(c) ? 'MAX' : 'Lv ' + c.lv)}</span></div>`;
  }).join('');
  if ((out.exp || []).some(e => e.after > e.before)) setTimeout(() => Sound.play('levelup'), 600);
  const sh = out.shards ? `<div class="row"><span class="eyebrow">Memory Shards</span><span class="shards">${[0, 1, 2].map(s => `<i class="${out.shards.after & (1 << s) ? 'on' : ''}"></i>`).join('')}</span>
    ${out.shards.after !== out.shards.before ? '<span class="chip amber">Recovered</span>' : ''}${out.shards.completed ? '<span class="chip good">Set complete +2 Aether</span>' : ''}</div>` : '';
  return modalAsync(`<div class="res-title ${won ? '' : 'lose'}">${title}</div>
    <p class="muted" style="text-align:center">${esc(b.title)}</p>
    ${b.kind === 'rift' ? `<p style="text-align:center">Damage dealt: <b class="mono">${fmt(out.riftDamage || 0)}</b><br><small class="muted">This week: ${fmt(lbState().dmg)} total${Social.live() && S.settings.share ? ' · posted to the Signal Board' : ''}</small></p>` : ''}
    ${b.kind === 'arena' ? `<p style="text-align:center">Glory <b class="mono" style="color:${out.glory >= 0 ? 'var(--good)' : 'var(--bad)'}">${out.glory >= 0 ? '+' : ''}${out.glory}</b> · now <b class="mono">${fmt(out.gloryNow)}</b>${b.over === 'timeout' ? '<br><small class="muted">Time ran out: the defense held.</small>' : ''}</p>` : ''}
    ${out.rewards.length ? rewardChips(out.rewards) : ''}
    ${out.tok ? `<div class="rew-list"><span class="rew ev-tok">${ico('ticket')}+${out.tok} ${esc(evDef(b.meta.ev).tok)}${out.tok > 1 ? 's' : ''}</span></div>` : ''}
    ${out.rankExp ? `<small class="muted">+${out.rankExp} Rank EXP${out.rank ? ` · <b style="color:var(--good)">Rank up!</b>` : ''}</small>` : ''}
    ${sh}
    ${out.overflow && out.overflow.length ? `<p class="muted" style="font-size:14px;color:var(--bad)">Archive full (${CARD_CAP}). ${out.overflow.map(o => esc(SPECIES[o.sp].name)).join(', ')} could not be bound and ${out.overflow.length > 1 ? 'were' : 'was'} released for ${fmt(out.overflow.reduce((a, o) => a + o.cr, 0))} Credits. Fuse or release Wraiths to make room.</p>` : ''}
    ${out.cards.length ? `<div class="stack" style="gap:6px"><div class="eyebrow">Bound Wraiths</div><div class="wgrid">${out.cards.map(x => cardHTML(x.card, { act: false, tag: x.first ? 'NEW' : '' })).join('')}</div></div>` : ''}
    ${expRows ? `<div class="stack" style="gap:6px"><div class="eyebrow">Formation EXP</div><div class="exp-rows">${expRows}</div></div>` : ''}
    ${!won && b.kind === 'quest' ? `<p class="muted" style="font-size:14px">Tip: level up with Fusion, evolve, or bring Wraiths with an element advantage. Casual mode in Settings removes stamina costs.</p>` : ''}
    <button type="button" class="btn primary wide" data-act="modal-close">Continue</button>`, { noClose: false });
}
function rankChoice() {
  return new Promise(res => {
    const body = Modal.open(`<div class="res-title">RANK ${S.rank}</div><p class="muted" style="text-align:center">Stamina refilled. Choose one upgrade${S.pendingRank > 1 ? ` (${S.pendingRank} left)` : ''}.</p>
      <div class="list">
        <button type="button" class="btn wide" data-rc="sta">+4 Max Stamina <small>now ${maxStamina()}</small></button>
        <button type="button" class="btn wide" data-rc="sp">+2 Max SP <small>now ${maxSP()}</small></button>
        <button type="button" class="btn wide" data-rc="cost">+4 Deck Cost <small>now ${deckCostMax()}</small></button>
      </div>`, { noClose: true });
    body.addEventListener('click', e => {
      const b = e.target.closest('[data-rc]');
      if (!b) return;
      applyRankChoice(b.dataset.rc);
      saveGame();
      Sound.play('levelup');
      Modal.close();
      updateTopbar();
      res();
    });
  });
}

/* ============================================================ flows */
async function openQuest(a, qi) {
  const ar = AREAS.find(x => x.id === a);
  if (!questUnlocked(a, qi)) { toast('Clear the previous quest first.', 'bad'); return; }
  if (!(S.story.areas[a] >= 1) && STORY.areas[a]) { await playStory(STORY.areas[a].intro, { scene: ar.bg }); S.story.areas[a] = 1; saveGame(); }
  UI.deployAlly = undefined;
  go('deploy', { mode: 'quest', a, qi, ar: ar.id });
}
async function deployGo() {
  Sound.init();
  const p = UI.params;
  let r;
  if (p.mode === 'quest') {
    if (p.qi === 5 && !(S.story.bossSeen || {})[p.a] && STORY.areas[p.a]) {
      await playStory(STORY.areas[p.a].boss, { scene: AREAS.find(x => x.id === p.a).bg });
      S.story.bossSeen = S.story.bossSeen || {}; S.story.bossSeen[p.a] = 1;
    }
    r = prepareQuest(p.a, p.qi, UI.deployAlly);
  } else if (p.mode === 'ops') r = prepareOps(p.kind, p.tier, UI.deployAlly);
  else if (p.mode === 'event') { if (p.tier != null) await evStory('boss'); r = prepareEvent({ stage: p.stage, tier: p.tier }, UI.deployAlly); }
  else r = prepareRift(UI.deployAlly);
  if (r.err) {
    Sound.play('error');
    if (r.stamina && S.items.cell > 0) {
      Modal.open(`<h2>Out of stamina</h2><p class="muted">${esc(r.err)} You have ${S.items.cell} Energy Cell${S.items.cell > 1 ? 's' : ''}.</p>
        <div class="row"><button type="button" class="btn primary" data-act="use-cell-close">Use an Energy Cell</button><button type="button" class="btn ghost" data-act="modal-close">Not now</button></div>
        <small class="muted">Or turn on Casual mode in Settings to play without stamina.</small>`);
    } else if (r.stamina) {
      Modal.open(`<h2>Out of stamina</h2><p class="muted">${esc(r.err)} Stamina refills by 1 every 40 seconds, and fully on every rank-up.</p><small class="muted">You can turn on Casual mode in Settings to play without stamina.</small><button type="button" class="btn wide" data-act="modal-close">OK</button>`);
    } else toast(r.err, 'bad');
    updateTopbar();
    return;
  }
  if (UI.hero) { UI.hero.stop(); UI.hero = null; }
  Battle.start(r.b, afterBattle);
}

/* ============================================================ click actions */
const ACT = {
  'modal-close': () => Modal.close(),
  go: el => { Sound.play('tap'); if (el.dataset.to === 'wraiths') { UI.fuse = { base: null, mats: [] }; UI.release = false; } go(el.dataset.to); },
  'title-continue': () => { Sound.init(); S = S || loadLocal(); if (!S) return; Sound.music('home'); Cloud.reconcile(); dailyCheck(); go('home'); warmArt(); },
  'title-new': () => {
    const save = S || loadLocal();
    if (save && !UI.confirmNew) { UI.confirmNew = true; render(); return; }
    UI.confirmNew = false;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
    newGameFlow();
  },
  'title-import': () => importDialog(),
  'quest-open': el => openQuest(Number(el.dataset.a), Number(el.dataset.qi)),
  area: el => { Sound.play('tap'); go('area', { a: Number(el.dataset.a) }); },
  'locked-area': () => toast('Clear the previous sector\'s Warden to open this one.', 'bad'),
  'locked-quest': () => toast('Clear the previous quest first.', 'bad'),
  'pick-ally': el => { UI.deployAlly = el.dataset.id || null; Sound.play('tap'); render(); },
  'ally-cd': () => toast('That ally is resting. Pick another or go solo.', 'bad'),
  'deck-switch': el => { S.deck = Number(el.dataset.i); saveGame(); render(); },
  'deploy-back': () => { const p = UI.params; go(p.mode === 'quest' ? 'area' : p.mode === 'ops' ? 'ops' : p.mode === 'event' ? 'event' : 'rift', { a: p.a }); },
  'deploy-go': () => deployGo(),
  wtab: el => { UI.wtab = el.dataset.tab; UI.release = false; UI.relSel = []; if (el.dataset.tab === 'deck') S.tut.decked = S.tut.summoned ? true : S.tut.decked; render(); },
  'deck-view': el => { UI.deckIdx = Number(el.dataset.i); render(); },
  'deck-activate': el => { S.deck = Number(el.dataset.i); saveGame(); toast('Formation ' + (S.deck + 1) + ' is now active.', 'good'); render(); },
  'deck-auto': el => { autoBuildDeck(Number(el.dataset.i)); S.tut.decked = true; saveGame(); Sound.play('queue'); toast('Formation built from your strongest Wraiths.', 'good'); render(); },
  'deck-clear': el => { S.decks[Number(el.dataset.i)] = []; saveGame(); render(); },
  card: el => { Sound.play('tap'); openCardDetail(Number(el.dataset.uid)); },
  'el-filter': el => { UI.coll.el = UI.coll.el === el.dataset.el ? null : el.dataset.el; if (Modal.isOpen() && UI.slotCtx && Modal.body() && Modal.body().querySelector('[data-act="slot-pick"],[data-act="slot-nofit"]')) { Modal.close(); slotPicker(UI.slotCtx.di, UI.slotCtx.slot); return; } render(); },
  'release-mode': () => { UI.release = !UI.release; UI.relSel = []; render(); },
  'rel-pick': el => { const u = Number(el.dataset.uid); const c = cardByUid(u); if (!c || c.lock || inAnyDeck(u) || onPatrol(u)) { toast('Locked or deployed Wraiths cannot be released.', 'bad'); return; } UI.relSel = UI.relSel.includes(u) ? UI.relSel.filter(x => x !== u) : UI.relSel.concat(u); render(); },
  'release-do': () => {
    const r = doRelease(UI.relSel);
    if (r.err) { toast(r.err, 'bad'); return; }
    Sound.play('coin'); toast(`Released ${r.n} Wraith${r.n > 1 ? 's' : ''} for ${fmt(r.value)} Credits.`, 'good');
    UI.relSel = []; UI.release = false; render();
  },
  'fuse-base': el => { UI.fuse = { base: Number(el.dataset.uid), mats: [] }; Sound.play('tap'); render(); },
  'fuse-clear': () => { UI.fuse = { base: null, mats: [] }; render(); },
  'fuse-mat': el => { const u = Number(el.dataset.uid); const m = UI.fuse.mats; if (m.includes(u)) UI.fuse.mats = m.filter(x => x !== u); else if (m.length < 10) UI.fuse.mats = m.concat(u); else toast('Up to 10 materials per fusion.', 'bad'); Sound.play('tap'); render(); },
  'fuse-blocked': () => toast('Locked or deployed Wraiths cannot be used as material.', 'bad'),
  'fuse-none': () => { UI.fuse.mats = []; render(); },
  'fuse-auto': () => {
    const base = cardByUid(UI.fuse.base);
    if (!base) return;
    if (base.lv >= maxLevelOf(base)) { toast('This Wraith is at its level cap. Add a duplicate of it to refine it instead.', 'bad'); return; }
    const cand = fuseSpares(base);
    const picked = [];
    let exp = 0;
    const need = expNeeded(base, UI.fuse.goal > base.lv ? UI.fuse.goal : maxLevelOf(base));
    for (const c of cand) { if (picked.length >= 10 || exp >= need) break; picked.push(c.uid); exp += fuseExp(base, [c]); }
    UI.fuse.mats = picked;
    if (!picked.length) toast('No cocoons or unlocked ★1 Wraiths to use.', 'bad');
    render();
  },
  'fuse-do': () => fuseFlow(),
  summon: el => runSummon(el.dataset.kind, Number(el.dataset.n), !!el.dataset.free),
  atab: el => { UI.atab = el.dataset.tab; render(); },
  idx: el => speciesInfo(el.dataset.sp),
  'idx-el': el => { const f = UI.idx; f.el = f.el === el.dataset.el ? null : el.dataset.el; render(); },
  'idx-r': el => { UI.idx.r = Number(el.dataset.r); render(); },
  'ops-open': el => { UI.deployAlly = undefined; go('deploy', { mode: 'ops', kind: el.dataset.kind, tier: Number(el.dataset.tier) }); },
  'rift-open': () => { UI.deployAlly = undefined; go('deploy', { mode: 'rift' }); },
  'sb-rank': () => { Social.tab = 'rank'; Sound.play('tap'); go('social'); },
  'ach-claim': el => { const out = claimAch(el.dataset.id); if (out) { Sound.play('coin'); toast('Reward claimed: ' + out.map(x => x.k === 'item' ? x.n + ' ' + ITEMS[x.id].n : x.k === 'card' ? SPECIES[x.card.sp].name : fmt(x.n) + ' ' + CUR_NAME[x.k]).join(', '), 'good'); } render(); },
  login: () => loginModal(),
  'rank-choice': async () => { while (S.pendingRank > 0) await rankChoice(); render(); },
  voucher: () => voucherModal(),
  'use-cell': () => { if (S.items.cell > 0) { S.items.cell--; refillStamina(); saveGame(); toast('Stamina refilled.', 'good'); render(); } },
  'use-cell-close': () => { if (S.items.cell > 0) { S.items.cell--; refillStamina(); saveGame(); toast('Stamina refilled.', 'good'); } Modal.close(); updateTopbar(); },
  export: () => {
    const code = exportCode();
    $('#code-box').innerHTML = `<div class="field"><label for="save-code">Your save code</label><textarea class="input" id="save-code" readonly>${esc(code)}</textarea></div><button type="button" class="btn small" data-act="copy-code">Copy</button>`;
  },
  'copy-code': () => {
    const ta = $('#save-code');
    if (!ta) return;
    const fallback = () => { ta.focus(); ta.select(); toast('Code selected. Copy it with your keyboard or the share menu.'); };
    try { navigator.clipboard.writeText(ta.value).then(() => toast('Save code copied.', 'good'), fallback); } catch (e) { fallback(); }
  },
  import: () => importDialog(),
  reset: () => {
    if (!UI.confirmReset) { UI.confirmReset = true; render(); setTimeout(() => { UI.confirmReset = false; }, 5000); return; }
    UI.confirmReset = false;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
    Cloud.clear();
    S = null; Sound.stopMusic(); go('title');
  },
  'detail-lock': el => { const c = cardByUid(Number(el.dataset.uid)); c.lock = !c.lock; saveGame(); Modal.set(cardDetailHTML(c, { view: !!el.dataset.view })); },
  'detail-refine': el => refineFlow(Number(el.dataset.uid)),
  'lead-roll': el => {
    const r = doLeaderRoll(Number(el.dataset.uid));
    if (r.err) { toast(r.err, 'bad'); Sound.play('error'); return; }
    Sound.play('reveal5');
    Modal.set(cardDetailHTML(r.card));
    const p = Modal.body() && Modal.body().querySelector('.lead-gacha');
    if (p) p.scrollIntoView({ block: 'center' });
  },
  'lead-keep': el => {
    const r = resolveLeaderRoll(Number(el.dataset.uid), el.dataset.keep === '1');
    if (r.err) { toast(r.err, 'bad'); return; }
    Sound.play(el.dataset.keep === '1' ? 'levelup' : 'tap');
    toast(r.leader ? `Leader skill II: ${r.leader.n}` : 'Slot II left empty.', 'good');
    Modal.set(cardDetailHTML(r.card));
  },
  'detail-enchant': el => enchantFlow(Number(el.dataset.uid), Number(el.dataset.n) || 1),
  'detail-lead': el => {
    const u = Number(el.dataset.uid);
    if (onPatrol(u)) { toast('That Wraith is out on patrol.', 'bad'); return; }
    const d = S.decks[S.deck].filter(x => x !== u);
    const nd = [u].concat(d).slice(0, 5);
    if (deckCost(nd) > deckCostMax()) { toast('That would put your formation over the cost limit.', 'bad'); return; }
    S.decks[S.deck] = nd; saveGame(); toast(SPECIES[cardByUid(u).sp].name + ' now leads your formation.', 'good'); Modal.close();
  },
  'detail-fuse': el => { UI.wtab = 'fuse'; UI.fuse = { base: Number(el.dataset.uid), mats: [] }; Modal.closeAll(); go('wraiths'); },
  'detail-evolve': el => evolveFlow(Number(el.dataset.uid)),
  'slot-pick': el => {
    const { di, slot } = UI.slotCtx;
    setDeckSlot(di, slot, Number(el.dataset.uid));
    S.tut.decked = true; saveGame();
    Modal.close();
  },
  'slot-nofit': () => toast('Not enough deck cost. Rank up and choose +Deck Cost, or remove another Wraith.', 'bad'),
  'slot-remove': () => { const { di, slot } = UI.slotCtx; setDeckSlot(di, slot, null); Modal.close(); },
  'slot-move': el => {
    const { di, slot } = UI.slotCtx;
    const d = S.decks[di].slice(), to = slot + Number(el.dataset.dir);
    if (to < 0 || to >= d.length) return;
    [d[slot], d[to]] = [d[to], d[slot]];
    S.decks[di] = d; saveGame(); Modal.close();
  },
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  if (el.closest('#battle') && !el.closest('.modal-back')) return; // battle has its own handler
  const fn = ACT[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el, e); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'idx-sort') { UI.idx.sort = e.target.value; render(); return; }
  if (e.target.id === 'idx-role') { UI.idx.role = e.target.value; render(); return; }
  if (e.target.id === 'sort') { UI.coll.sort = e.target.value; if (Modal.isOpen() && UI.slotCtx && Modal.body() && Modal.body().querySelector('#sort')) { Modal.close(); slotPicker(UI.slotCtx.di, UI.slotCtx.slot); return; } render(); }
});

/* ---------- deck row drag & slot tap ---------- */
AFTER.wraiths = () => {
  const row = $('#deckrow');
  if (!row) return;
  const di = UI.deckIdx == null ? S.deck : UI.deckIdx;
  makeSortable(row, '.wc', {
    tap: i => slotPicker(di, Math.min(i, S.decks[di].length)),
    move: (from, to) => {
      const d = S.decks[di].slice();
      if (from >= d.length) return;
      to = Math.min(to, d.length - 1);
      const [x] = d.splice(from, 1); d.splice(to, 0, x);
      S.decks[di] = d; saveGame(); Sound.play('queue'); render();
    },
    hold: i => { const u = S.decks[di][i]; if (u) openCardDetail(u); },
  });
};

function makeSortable(container, sel, h) {
  let st = null, suppress = false;
  const items = () => $$(sel, container);
  const dropIndex = x => { const its = items(); for (let i = 0; i < its.length; i++) { const r = its[i].getBoundingClientRect(); if (x < r.left + r.width / 2) return i; } return its.length - 1; };
  const clear = () => items().forEach(it => it.classList.remove('drop-before', 'dragging'));
  container.addEventListener('pointerdown', e => {
    const item = e.target.closest(sel);
    if (!item || !container.contains(item) || (e.button != null && e.button > 0)) return;
    st = { item, idx: items().indexOf(item), x: e.clientX, y: e.clientY, drag: false, held: false, ghost: null, id: e.pointerId };
    st.timer = setTimeout(() => { if (st && !st.drag) { st.held = true; suppress = true; if (h.hold) h.hold(st.idx, item); } }, 480);
  });
  container.addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.drag && !st.held && Math.hypot(dx, dy) > 10 && (!h.canDrag || h.canDrag(st.idx))) {
      st.drag = true; clearTimeout(st.timer);
      try { st.item.setPointerCapture(e.pointerId); } catch (er) { }
      st.item.classList.add('dragging');
      const img = st.item.querySelector('img');
      st.ghost = document.createElement('img');
      st.ghost.className = 'tm-ghost px';
      if (img) st.ghost.src = img.src;
      document.body.appendChild(st.ghost);
    }
    if (st.drag) {
      e.preventDefault();
      st.ghost.style.left = e.clientX + 'px'; st.ghost.style.top = e.clientY + 'px';
      const to = dropIndex(e.clientX);
      items().forEach((it, i) => it.classList.toggle('drop-before', i === to && i !== st.idx));
    }
  });
  const end = e => {
    if (!st) return;
    clearTimeout(st.timer);
    if (st.drag) {
      const to = dropIndex(e.clientX);
      if (st.ghost) st.ghost.remove();
      clear();
      suppress = true;
      setTimeout(() => { suppress = false; }, 60);
      const from = st.idx;
      st = null;
      if (to !== from && h.move) h.move(from, to);
      return;
    }
    if (st.held) setTimeout(() => { suppress = false; }, 60);
    st = null;
  };
  container.addEventListener('pointerup', end);
  container.addEventListener('pointercancel', () => { if (st) { clearTimeout(st.timer); if (st.ghost) st.ghost.remove(); clear(); st = null; } });
  container.addEventListener('click', e => {
    const item = e.target.closest(sel);
    if (!item || !container.contains(item)) return;
    e.stopPropagation();
    if (suppress) { suppress = false; return; }
    if (h.tap) h.tap(items().indexOf(item));
  });
  container.addEventListener('contextmenu', e => { const item = e.target.closest(sel); if (!item) return; e.preventDefault(); if (h.hold) h.hold(items().indexOf(item), item); });
}

/* ---------- fusion / evolution / refine / enchant flows ---------- */
async function fuseFlow() {
  const base = cardByUid(UI.fuse.base);
  if (!base) return;
  const mats = UI.fuse.mats.map(cardByUid).filter(Boolean);
  const hasRare = mats.some(m => SPECIES[m.sp].r >= 4 && !SPECIES[m.sp].fod);
  const invested = mats.some(m => (m.ench || 0) > 0 || ((m.oc || 0) > 0 && m.sp !== base.sp) || (m.sp === base.sp && m.lv > base.lv + 10));
  if ((hasRare || invested) && !UI.fuseConfirm) {
    UI.fuseConfirm = true;
    toast(invested ? 'A material has levels, a grade or an enchant that will be lost (only a duplicate\'s grade carries over). Tap Fuse again to confirm.' : 'Your materials include an Epic or Mythic Wraith. Tap Fuse again to confirm.', 'bad');
    setTimeout(() => { UI.fuseConfirm = false; }, 5000);
    return;
  }
  UI.fuseConfirm = false;
  const thumbs = mats.map(m => artImg(m.sp, { cls: 'px', style: 'width:40px' })).join('');
  const r = doFuse(base.uid, UI.fuse.mats);
  if (r.err) { toast(r.err, 'bad'); return; }
  Sound.play('fuse');
  UI.fuse.mats = [];
  const s = SPECIES[base.sp];
  await modalAsync(`<div class="res-title">FUSION</div>
    <div style="display:grid;place-items:center;gap:10px"><div class="row" style="justify-content:center;gap:4px;opacity:.8">${thumbs}</div>
      <div class="detail-art r${s.r}" style="width:170px">${artImg(s.key, { card: 320, cls: 'da-img', style: 'animation:popin .5s ease' })}<span class="da-name">${esc(s.name)}</span></div>
      <b style="font:600 18px var(--f-head)">${esc(s.name)}</b>
      <span class="mono">+${fmt(r.exp)} EXP · Lv ${r.before} → <b style="color:var(--good)">${r.after}</b></span>
      ${r.gradeAfter > r.gradeBefore ? `<span class="grade-up">Refined +${r.gradeBefore} → <b>+${r.gradeAfter}</b> · all stats ×${(1 + REFINE_STEP * r.gradeAfter).toFixed(2)}</span>` : ''}</div>
    <button type="button" class="btn primary wide" data-act="modal-close">Continue</button>`);
  if (r.after > r.before || r.gradeAfter > r.gradeBefore) Sound.play('levelup');
  if (!fuseUseful(cardByUid(base.uid))) UI.fuse = { base: null, mats: [] };
  render();
}
async function evolveFlow(uid) {
  const c = cardByUid(uid);
  const fromSp = c.sp;
  const r = doEvolve(uid);
  if (r.err) { toast(r.err, 'bad'); return; }
  Modal.closeAll();
  Sound.play('evolve');
  const a = SPECIES[fromSp], b = SPECIES[r.to];
  const done = modalAsync(`<div class="res-title">EVOLUTION</div>
    <div style="display:grid;place-items:center;gap:10px">
      <div class="detail-art r${b.r}" style="width:180px"><img class="px da-sil sil" id="evo-img" src="${Sprites.url(a.key)}" alt=""></div>
      <b style="font:600 18px var(--f-head)" id="evo-name">${esc(a.name)}</b><span class="wc-stars" style="color:var(--r${a.r})" id="evo-stars">${stars(a.r)}</span>
      <small class="muted" id="evo-note">The gene sequence is rewriting itself…</small></div>
    <button type="button" class="btn primary wide" data-act="modal-close">Continue</button>`);
  setTimeout(() => {
    const img = $('#evo-img');
    if (!img) return;
    img.removeAttribute('data-art');
    img.src = Sprites.card(b.key, 320);
    img.className = 'da-img';
    img.style.animation = 'popin .5s ease';
    $('#evo-name').textContent = b.name;
    $('#evo-stars').textContent = stars(b.r);
    $('#evo-stars').style.color = `var(--r${b.r})`;
    $('#evo-note').textContent = `${a.name} evolved into ${b.name}! Level cap is now ${maxLevelOf(cardByUid(uid))}.`;
    Sound.play('reveal5');
  }, 1100);
  await done;
  render();
}
function refineFlow(uid) {
  const c = cardByUid(uid);
  const dups = refineOptions(c).sort((x, y) => (x.oc || 0) - (y.oc || 0) || x.lv - y.lv);
  const s = SPECIES[c.sp];
  const g = c.oc || 0;
  const body = Modal.open(`<h2>Refine ${esc(s.name)}</h2>
    <p class="muted">Grade <b>+${g}</b> → <b style="color:var(--good)">+${g + 1}</b>. All stats +25% (×${(1 + REFINE_STEP * g).toFixed(2)} → ×${(1 + REFINE_STEP * (g + 1)).toFixed(2)}). Costs ${fmt(refineCost(c))} Credits.</p>
    <div class="list">${dups.length ? `<button type="button" class="btn wide" data-ref="dup">Fuse a duplicate ${esc(s.name)} (Lv ${dups[0].lv}${dups[0].oc ? ', +' + dups[0].oc : ''})</button>` : ''}
      ${S.items.chip > 0 ? `<button type="button" class="btn wide" data-ref="chip">Use a Refine Chip (have ${S.items.chip})</button>` : ''}</div>
    ${dups.length > 1 ? `<small class="muted">Tip: select several duplicates in Fusion to refine more than once at a time.</small>` : ''}`);
  body.addEventListener('click', e => {
    const b = e.target.closest('[data-ref]');
    if (!b) return;
    const r = doRefine(uid, b.dataset.ref === 'dup' ? dups[0].uid : null);
    if (r.err) { toast(r.err, 'bad'); return; }
    Sound.play('evolve');
    toast(`${s.name} refined to +${c.oc}! All stats ×${(1 + REFINE_STEP * c.oc).toFixed(2)}.`, 'good');
    Modal.close();
    Modal.set(cardDetailHTML(c));
  });
}
function enchantFlow(uid, n) {
  const r = doEnchant(uid, n);
  if (r.err) { toast(r.err, 'bad'); Sound.play('error'); return; }
  Sound.play('levelup');
  const c = r.card;
  toast(`Enchanted ×${r.rolls.length}: ${r.rolls.map(x => '+' + x + '%').join(' ')} → +${r.after}% all stats`, 'good');
  Modal.set(cardDetailHTML(c));
}

/* ---------- login & import ---------- */
function loginModal() {
  if (!loginAvailable()) return;
  const day = loginDayPreview();
  const body = Modal.open(`<div class="eyebrow">Daily bonus</div><h2>Day ${day + 1} of 7</h2>
    <div class="list">${LOGIN_REWARDS.map((r, i) => `<div class="li ${i < day ? 'done' : ''}" style="${i === day ? 'box-shadow:inset 0 0 0 2px var(--amber)' : ''}"><div class="li-t"><b>Day ${i + 1}</b><small>${rewardText(r)}</small></div>${i === day ? '<span class="chip amber">Today</span>' : i < day ? '<span class="chip good">Claimed</span>' : ''}</div>`).join('')}</div>
    <button type="button" class="btn primary wide" id="login-claim">Claim</button>`);
  $('#login-claim', body).onclick = () => {
    const r = claimLogin();
    Modal.close();
    if (r) { Sound.play('coin'); toast('Daily bonus: ' + r.out.map(x => x.k === 'item' ? x.n + ' ' + ITEMS[x.id].n : x.k === 'card' ? SPECIES[x.card.sp].name : fmt(x.n) + ' ' + CUR_NAME[x.k]).join(', '), 'good'); }
    render();
  };
}
function dailyCheck() { if (S && loginAvailable() && UI.screen !== 'title') setTimeout(() => { if (!Modal.isOpen() && !Battle.b) loginModal(); }, 400); }
function voucherModal() {
  const body = Modal.open(`<h2>${ico('ticket', 'el-ico vc-h-ico')} Voucher code</h2>
    <p class="muted">Enter the 12-character code you were given (numbers, or letters and numbers). Each code pays out Aether, Bond Points or Credits once per save; dashes, spaces and letter case do not matter.</p>
    <form class="stack" id="vc-form" autocomplete="off" style="gap:10px">
      <div class="field"><label for="vc-code">Code</label>
        <input class="input vc-input" id="vc-code" inputmode="text" autocapitalize="characters" autocorrect="off" autocomplete="off" spellcheck="false" maxlength="18" placeholder="XXXX-XXXX-XXXX" aria-describedby="vc-msg"></div>
      <div id="vc-msg" class="vc-msg" role="status" aria-live="polite"></div>
      <button type="submit" class="btn primary wide" id="vc-go" disabled>Redeem</button>
    </form>`);
  const inp = $('#vc-code', body), go = $('#vc-go', body), msg = $('#vc-msg', body);
  const show = (t, cls) => { msg.textContent = t; msg.className = 'vc-msg ' + (cls || ''); };
  const refresh = () => {
    const chars = normVoucher(inp.value).replace(/[^0-9A-Z]/g, '').slice(0, 12);
    const f = fmtVoucher(chars);
    if (inp.value !== f) inp.value = f;
    go.disabled = !voucherShape(chars) || !!voucherLockLeft();
  };
  inp.addEventListener('input', () => { refresh(); if (msg.classList.contains('bad')) show(''); });
  const left = voucherLockLeft();
  if (left) show(`Too many wrong codes. Try again in ${Math.ceil(left / 60000)} min.`, 'bad');
  setTimeout(() => inp.focus(), 50);
  $('#vc-form', body).addEventListener('submit', async e => {
    e.preventDefault();
    if (go.disabled) return;
    go.disabled = true; inp.disabled = true;
    show('Checking the code…');
    const r = await redeemVoucher(inp.value);
    inp.disabled = false;
    if (r.err) { show(r.err, 'bad'); Sound.play('error'); refresh(); inp.focus(); return; }
    inp.value = ''; refresh();
    show(`Redeemed: +${fmt(r.amount)} ${CUR_NAME[r.cur]}.`, 'good');
    Sound.play('reveal5');
    toast(`Voucher redeemed: +${fmt(r.amount)} ${CUR_NAME[r.cur]}.`, 'good');
    updateTopbar();
    if (UI.screen === 'settings') render();
  });
}
function importDialog() {
  const body = Modal.open(`<h2>Load a save code</h2><p class="muted">Paste a code from Settings → Save data. This replaces the progress in this browser.</p>
    <div class="field"><label for="import-code">Save code</label><textarea class="input" id="import-code" placeholder="WB1-..."></textarea></div>
    <div id="import-err" style="color:var(--bad);font-size:14px"></div>
    <button type="button" class="btn primary wide" id="import-go">Load</button>`);
  $('#import-go', body).onclick = () => {
    try {
      const o = importCode($('#import-code').value);
      S = o; saveGame(); Modal.closeAll(); toast('Save loaded. Welcome back, ' + S.name + '.', 'good');
      Sound.init(); Sound.music('home'); go('home');
    } catch (err) { $('#import-err').textContent = err.message; }
  };
}
