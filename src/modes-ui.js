/* ============================================================
   WRAITHBINDER — screens for Resonance, Growth and the side modes
   ============================================================ */

/* ---------- Resonance panels ---------- */
const RESO_ICON = { choir: 'spark', crew: 'shield', story: 'book' };
function resoRow(r, o) {
  o = o || {};
  const who = r.any ? `<span class="rs-who">${r.any.filter(k => SPECIES[k]).map(k => `<span class="rs-f ${(o.keys || r.keys || []).includes(k) ? 'on' : S.seen[k] === 2 ? 'own' : ''}" title="${esc(SPECIES[k].name)}">${artImg(k, { cls: 'px', alt: SPECIES[k].name })}</span>`).join('')}</span>` : '';
  return `<div class="rs-row ${o.off ? 'off' : ''}"><span class="rs-ic ${r.el ? 'el-' + r.el : ''}">${r.el ? elIcon(r.el) : ico(RESO_ICON[r.kind] || 'spark')}</span>
    <div class="rs-t"><b>${esc(r.n)}</b>${r.need && typeof r.need === 'string' ? `<small class="muted">${esc(r.need)}</small>` : r.any ? `<small class="muted">any ${r.need} of</small>` : ''}<p>${esc(modText(Object.assign({}, r, { d: undefined })))}</p>${o.why ? `<small class="rs-why">${o.why}</small>` : ''}${o.who === false ? '' : who}</div></div>`;
}
function resoPanel(cards) {
  if (!cards.length) return '';
  const on = resonanceOf(cards);
  const near = cards.length ? resonanceNear(cards, k => S.seen[k] === 2 && S.cards.some(c => c.sp === k)).slice(0, 3) : [];
  return `<div class="panel stack rs-panel" style="gap:8px"><div class="row spread"><b class="gp-h">${ico('spark', 'el-ico')} Resonance</b><span class="chip ${on.length ? 'good' : ''}">${on.length} active</span></div>
    ${on.length ? on.map(r => resoRow(r, { who: false })).join('') : '<small class="muted">None yet. Three of one element, certain role mixes, or Wraiths that share a story wake one.</small>'}
    ${near.length ? `<div class="eyebrow">One Wraith away</div>${near.map(nearRow).join('')}` : ''}
    <button type="button" class="btn ghost small" data-act="reso-all">All Resonances</button></div>`;
}
function nearRow(n) {
  const why = n.add ? 'Add ' + n.add.slice(0, 3).map(k => `<b>${esc(SPECIES[k].name)}</b>`).join(' or ') + ' (you own ' + (n.add.length > 1 ? 'them' : 'it') + ').'
    : n.role ? `Add a <b>${PROF_NAME[n.role]}</b>.` : `Add one more <b>${ELEMENTS[n.el].name}</b> Wraith.`;
  return `<div class="rs-row near"><span class="rs-ic">${n.el ? elIcon(n.el) : ico(n.role ? 'shield' : 'book')}</span><div class="rs-t"><b>${esc(n.n)}</b><p>${esc(modText(Object.assign({}, n.src, { d: undefined })))}</p><small class="rs-why">${why}</small></div></div>`;
}
function resoLine(cards) {
  const on = resonanceOf(cards);
  return `<small class="muted">Resonance: ${on.length ? on.map(r => `<b>${esc(r.n)}</b>`).join(', ') : 'none active'}</small>`;
}
function battleBonusHTML(b) {
  const r = b.reso || [];
  return r.length ? `<div class="panel stack" style="gap:6px"><div class="eyebrow">Resonance</div>${r.map(x => resoRow(x, { who: false })).join('')}</div>` : '';
}
function resoCatalog() {
  const cards = S.decks[UI.deckIdx == null ? S.deck : UI.deckIdx].map(cardByUid).filter(Boolean);
  const on = new Set(resonanceOf(cards).map(r => r.id)), here = cards.map(c => c.sp);
  const mark = id => on.has(id) ? '<span class="chip good">Active</span>' : '';
  Modal.open(`<h2>Resonance</h2><p class="muted" style="font-size:14px">Every Resonance that matches your five Wraiths is active at once. Allies do not count.</p>
    <div class="sec-head"><h3>Choirs</h3></div>
    ${EL_KEYS.map(el => [0, 1].map(k => resoRow({ ...CHOIRS[el][k], el, els: [el], kind: 'choir', need: (k ? 5 : 3) + ' ' + ELEMENTS[el].name + ' Wraiths' }, { why: mark('choir-' + el + (k ? 5 : 3)) })).join('')).join('')}
    ${resoRow({ n: 'Prism Accord', kind: 'choir', need: 'one of every element', atk: 0.12, psi: 0.12, hp: 0.12 }, { why: mark('choir-prism') })}
    <div class="sec-head"><h3>Crews</h3></div>${CREWS.map(c => resoRow({ ...c, kind: 'crew', need: c.d }, { why: mark(c.id) })).join('')}
    <div class="sec-head"><h3>Stories</h3></div>
    ${STORIES.map(g => `<div class="rs-story">${resoRow({ ...g, kind: 'story' }, { keys: here, why: `“${esc(g.d)}” ${mark(g.id)}` })}</div>`).join('')}
    <div class="sec-head"><h3>Status Reactions</h3></div>
    <p class="muted" style="font-size:14px">Put a second ailment on an enemy that already carries a different one.</p>
    ${Object.values(REACTIONS).map(r => `<div class="rs-row"><span class="rs-ic">${ico('bolt')}</span><div class="rs-t"><b>${r.n}</b><small class="muted">${r.a} + ${r.b}</small><p>${r.d}</p></div></div>`).join('')}
    <button type="button" class="btn primary wide" data-act="modal-close">Close</button>`, { cls: 'rs-modal' });
}

/* ---------- evolution help ---------- */
const canEvolveNow = c => !!SPECIES[c.sp].evo && evoCheck(c).ok;
function evoReqs(c, q) {
  return [
    { k: 'lv', ok: c.lv >= q.lv, t: `Lv ${q.lv}`, have: c.lv >= q.lv ? 'ready' : 'now Lv ' + c.lv },
    { k: 'cat', ok: (S.items[q.catKey] || 0) >= q.cat, t: `${q.cat} ${ITEMS[q.catKey].n}`, have: 'have ' + (S.items[q.catKey] || 0) },
    q.serum && { k: 'serum', ok: (S.items.serum || 0) >= q.serum, t: `${q.serum} Mutagen Serum`, have: 'have ' + (S.items.serum || 0) },
    q.code && { k: 'code', ok: (S.items.code || 0) >= q.code, t: `${q.code} Primordial Code`, have: 'have ' + (S.items.code || 0) },
    { k: 'cr', ok: S.cr >= q.cr, t: `${fmt(q.cr)} Credits`, have: S.cr >= q.cr ? 'ready' : 'have ' + fmt(S.cr) },
  ].filter(Boolean);
}
function evoPanel(c, q, chk) {
  const to = SPECIES[q.to], a = statsOf(c.sp, c.lv, c.oc, c.ench), b = statsOf(q.to, Math.min(c.lv, RAR[to.r].maxLv), c.oc, c.ench);
  const reqs = evoReqs(c, q), miss = reqs.filter(r => !r.ok);
  const spare = c.lv < q.lv ? fuseSpares(c) : [];
  return `<div class="panel stack evo-panel ${chk.ok ? 'ready' : ''}" style="gap:8px">
    <div class="evo-head">${artImg(c.sp, { cls: 'px' })}<span class="evo-arrow">▸</span>${artImg(q.to, { cls: 'px' })}
      <div class="stack" style="gap:2px;min-width:0"><span class="eyebrow">Evolution</span><b class="gp-h">${esc(to.name)}</b><span class="wc-stars" style="color:var(--r${to.r})">${stars(to.r)}</span></div></div>
    <div class="req-list">${reqs.map(r => `<span class="${r.ok ? 'ok' : 'no'}">${r.t} (${r.have})</span>`).join('')}</div>
    ${miss.map(r => `<small class="evo-how"><b>${r.k === 'lv' ? 'Level' : r.k === 'cat' ? ELEMENTS[to.el].name + ' Catalysts' : r.k === 'serum' ? 'Serum' : r.k === 'code' ? 'Primordial Code' : 'Credits'}:</b> ${evoSource(r.k)}${r.k === 'cat' ? ` ${ELEMENTS[to.el].name} day: ${VAULT_DAY[to.el]}.` : ''}</small>`).join('')}
    <small class="muted">HP ${fmt(a.hp)} → <b>${fmt(b.hp)}</b> · ATK ${fmt(a.atk)} → <b>${fmt(b.atk)}</b> · PSI ${fmt(a.psi)} → <b>${fmt(b.psi)}</b>. Level, grade and enchant stay; the level cap becomes ${RAR[to.r].maxLv}.</small>
    <div class="row"><button type="button" class="btn small ${chk.ok ? 'primary' : ''}" data-act="detail-evolve" data-uid="${c.uid}" ${chk.ok ? '' : 'disabled'}>Evolve</button>
      ${c.lv < q.lv ? `<button type="button" class="btn small ${spare.length ? 'primary' : ''}" data-act="grow-fuse" data-uid="${c.uid}" data-lv="${q.lv}">Fuse up to Lv ${q.lv}</button>${spare.length ? `<small class="muted">${spare.length} spare Cocoons and ★1 Wraiths ready</small>` : ''}` : ''}</div></div>`;
}
// ECHO's home tip while the player has never evolved anything
function evoTip() {
  if (S.stats.evolves || !opsUnlocked()) return null;
  const p = growthPlan();
  const r = p.ready[0] || p.level[0];
  if (!r) return null;
  const a = SPECIES[r.c.sp], b = SPECIES[r.q.to];
  const msg = p.ready.length ? `Your ${a.name} is ready to evolve into ${b.name}. You have everything it needs.`
    : `Your ${a.name} can evolve into ${b.name}. You already have the materials; it only needs to reach Lv ${r.q.lv} (now ${r.c.lv}). Fusing Cocoons into it is the fastest way.`;
  return { msg, btn: `<button type="button" class="btn small primary" data-act="card" data-uid="${r.c.uid}">${p.ready.length ? 'Evolve it' : 'Show me'}</button> <button type="button" class="btn small ghost" data-act="grow-open">All growth options</button>` };
}
function growRow(c, right, sub) {
  const s = SPECIES[c.sp];
  return `<div class="gw-row"><button type="button" class="gw-card" data-act="card" data-uid="${c.uid}" aria-label="${esc(s.name)}">${artImg(c.sp, { cls: 'px' })}${s.evo ? `<span class="evo-arrow">▸</span>${artImg(s.evo, { cls: 'px dim2' })}` : ''}</button>
    <div class="stack" style="gap:2px;min-width:0"><b>${esc(s.name)}${c.oc ? ' +' + c.oc : ''}</b><small class="muted">Lv ${c.lv} · ${stars(s.r)}</small>${sub ? `<small>${sub}</small>` : ''}</div>${right}</div>`;
}
function growTab() {
  const p = growthPlan();
  const LACK = { lv: 'levels', cat: 'catalysts', serum: 'Serum', code: 'Primordial Code', cr: 'Credits' };
  const sec = (h, n, note, rows, max) => rows.length ? `<div class="sec-head"><h3>${h}</h3><span class="eyebrow">${n}</span></div>${note ? `<small class="muted">${note}</small>` : ''}<div class="gw-list">${rows.slice(0, max).join('')}</div>${rows.length > max ? `<small class="muted">…and ${rows.length - max} more.</small>` : ''}` : '';
  const coc = S.cards.filter(c => SPECIES[c.sp].fod).length;
  return `<div class="sec-head"><h2>Growth</h2><span class="eyebrow">What to do next</span></div>
    <div class="gw-stock">${EL_KEYS.map(e => `<span>${elIcon(e)}<b class="mono">${S.items['cat_' + e] || 0}</b></span>`).join('')}<span>Serum <b class="mono">${S.items.serum || 0}</b></span><span>Code <b class="mono">${S.items.code || 0}</b></span><span>Tomes <b class="mono">${S.items.tome || 0}</b></span><span>Cocoons <b class="mono">${coc}</b></span></div>
    ${sec('Ready to evolve', p.ready.length, '', p.ready.map(x => growRow(x.c, `<button type="button" class="btn small primary" data-act="detail-evolve" data-uid="${x.c.uid}">Evolve</button>`, `becomes <b>${esc(SPECIES[x.q.to].name)}</b> ${stars(SPECIES[x.q.to].r)}`)), 12)}
    ${sec('Only levels missing', p.level.length, 'You already hold the materials. Fuse Cocoons and spare ★1 Wraiths into them, or bring them to battles.', p.level.map(x => growRow(x.c, `<button type="button" class="btn small" data-act="grow-fuse" data-uid="${x.c.uid}" data-lv="${x.q.lv}">Fuse up</button>`, `Lv ${x.q.lv} needed · about ${Math.max(1, Math.ceil(x.exp / 1200))} Cocoon${x.exp > 1200 ? 's' : ''} of EXP`)), 8)}
    ${sec('Duplicates to fuse', p.refine.length, 'Each duplicate fused into its twin adds 25% to all stats (up to +5).', p.refine.map(x => growRow(x.c, `<button type="button" class="btn small" data-act="detail-fuse" data-uid="${x.c.uid}">Fuse</button>`, `${x.n} duplicate${x.n > 1 ? 's' : ''} in your archive`)), 8)}
    ${sec('Materials to collect', p.mats.length, 'Catalysts come from the Helix Vault, Serum from its deeper tiers and Wardens, Primordial Codes from Rift bosses.', p.mats.map(x => growRow(x.c, `<span class="chip">${x.lack.filter(k => k !== 'lv').map(k => LACK[k]).join(', ') || 'levels'}</span>`, `for <b>${esc(SPECIES[x.q.to].name)}</b> ${stars(SPECIES[x.q.to].r)}`)), 8)}
    ${!p.ready.length && !p.level.length && !p.refine.length && !p.mats.length ? '<div class="empty-note">Nothing to grow yet. Summon or bind more Wraiths first.</div>' : ''}`;
}
Object.assign(ACT, {
  'reso-all': () => { Sound.play('tap'); resoCatalog(); },
  'grow-open': () => { UI.wtab = 'grow'; Sound.play('tap'); go('wraiths'); },
  'grow-fuse': el => {
    const u = Number(el.dataset.uid);
    Modal.closeAll();
    UI.wtab = 'fuse'; UI.fuse = { base: u, mats: [], goal: Number(el.dataset.lv) || 0 };
    go('wraiths');
    ACT['fuse-auto']();
  },
});
