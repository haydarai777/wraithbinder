/* ============================================================
   WRAITHBINDER — Patrol board
   ============================================================ */
const PT = { sel: [], id: null };
const hms = ms => { const m = Math.max(0, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; };
function patrolTile() { const r = patrolReady(), n = S.patrol ? S.patrol.act.length : 0; return r ? `${r} patrol${r > 1 ? 's are' : ' is'} back with supplies.` : n ? `${n}/${patrolSlots()} out · next back in ${hms(Math.min(...S.patrol.act.map(p => p.end)) - Date.now())}` : 'Send spare Wraiths out for materials.'; }
function patrolRewardText(r) { const x = Object.assign({}, r); delete x.coc; const a = rewardText(x); const c = r.coc ? `${r.coc.n} ${SPECIES['cocoon_' + r.coc.el].name}${r.coc.n > 1 ? 's' : ''}` : ''; return [c, a].filter(Boolean).join(', '); }
SCREENS.patrol = () => {
  if (!patrolUnlocked()) return `<div class="stack">${backHome()}<div class="empty-note">Patrols start after you clear Rust Harbor.</div></div>`;
  const st = patrolState(), offers = patrolOffers(), free = patrolSlots() - st.act.length;
  return `<div class="stack">${backHome()}<div class="sec-head"><h2>Patrols</h2><span class="eyebrow">${st.act.length}/${patrolSlots()} out</span></div>
    <p class="muted" style="font-size:14px">Wraiths that are not in a formation can go out for a few hours. They bring back materials and learn on the way, also while the game is closed. The board changes every day.</p>
    ${st.act.length ? `<div class="pt-list">${st.act.map(p => { const done = patrolDone(p), K = PATROL_KINDS[p.kind], tot = p.h * 3600000; return `<div class="pt-out ${done ? 'done' : ''}" style="background-image:linear-gradient(90deg, rgba(16,12,24,.94), rgba(16,12,24,.6)),url('${photoURL(AREAS.find(a => a.id === p.a).bg) || ''}')">
        <div class="row spread"><b>${esc(p.t || K.n)}</b><span class="chip ${done ? 'good' : ''}" ${done ? '' : `data-end="${p.end}"`}>${done ? 'Home' : hms(p.end - Date.now())}</span></div>
        <div class="row spread" style="flex-wrap:nowrap"><span class="ar-team">${p.cards.map(cardByUid).filter(Boolean).map(c => `<span class="ar-mini r${SPECIES[c.sp].r}">${artImg(c.sp, { cls: 'px', alt: SPECIES[c.sp].name })}<b>${c.lv}</b></span>`).join('')}</span>
        ${done ? `<button type="button" class="btn small primary" data-act="pt-claim" data-id="${esc(p.id)}">Welcome them back</button>` : `<small class="muted" style="text-align:right">${esc(patrolRewardText(patrolReward(K.r(p.a, p.h, p.el), p.yld)))}</small>`}</div>
        <div class="bar exp"><i style="width:${done ? 100 : Math.max(2, 100 * (1 - (p.end - Date.now()) / tot))}%"></i></div></div>`; }).join('')}</div>` : ''}
    <div class="sec-head"><h3>Today's missions</h3><span class="eyebrow">${free > 0 ? free + ' free slot' + (free > 1 ? 's' : '') : 'All slots busy'}</span></div>
    <div class="pt-list">${offers.map(o => `<button type="button" class="pt-off ${o.used ? 'used' : ''}" data-act="pt-open" data-id="${esc(o.id)}" ${o.used || free <= 0 ? 'disabled' : ''}>
      <span class="pt-h">${o.h}h</span><span class="stack" style="gap:2px;min-width:0"><b>${esc(o.t)}</b><small class="muted">Wants ${elIcon(o.el)} ${ELEMENTS[o.el].name}, ${PROF_NAME[o.role]}</small><small>${esc(patrolRewardText(o.r))}</small></span>
      <span class="chip ${o.used ? 'good' : ''}">${o.used ? 'Taken' : 'Send'}</span></button>`).join('')}</div>
    <small class="muted">${patrolSlots() < 4 ? `Clear Sector ${patrolSlots() === 2 ? 4 : 7} to run one more patrol at a time. ` : ''}Wraiths on patrol cannot be deployed, fused or released until they return.</small></div>`;
};
function patrolSheet() {
  const o = patrolOffers().find(x => x.id === PT.id);
  if (!o) { Modal.close(); return; }
  const sel = PT.sel.map(cardByUid).filter(Boolean), y = patrolYield(o, sel);
  const list = patrolSpares().sort((a, b) => patrolFit(o, b) - patrolFit(o, a) || a.lv - b.lv).slice(0, 60);
  Modal.set(`<div class="eyebrow">Sector ${o.a} · ${o.h} hour${o.h > 1 ? 's' : ''}</div><h2>${esc(o.t)}</h2><p class="muted">${esc(PATROL_KINDS[o.kind].d)}</p>
    <div class="row" style="gap:8px"><span class="chip">${elIcon(o.el)} ${ELEMENTS[o.el].name} +13%</span><span class="chip">${PROF_NAME[o.role]} +9%</span></div>
    <div class="deck-row pt-sel">${[0, 1, 2].map(i => sel[i] ? cardHTML(sel[i], { act: 'pt-pick', noNew: true }) : emptySlot('+')).join('')}</div>
    <div class="thp"><div class="lbl">Yield <span>${y}%</span></div><div class="thp-bar"><i class="hpf" style="width:${y / 1.5}%;background:linear-gradient(90deg,#b07a24,#ffdc8f)"></i></div></div>
    <dl class="kv"><dt>They bring home</dt><dd>${sel.length ? esc(patrolRewardText(patrolReward(o.r, y))) : '—'}</dd><dt>EXP for each</dt><dd>${sel.length ? fmt(patrolExp(o.a, o.h, y)) : '—'}</dd></dl>
    <div class="row"><button type="button" class="btn primary grow" data-act="pt-send" ${sel.length ? '' : 'disabled'}>Send them out</button><button type="button" class="btn small" data-act="pt-auto">Best three</button></div>
    ${list.length ? `<div class="wgrid">${list.map(c => cardHTML(c, { act: 'pt-pick', noNew: true, sel: PT.sel.includes(c.uid), tag: '+' + patrolFit(o, c) + '%', tagCls: 'deck' })).join('')}</div>` : '<div class="empty-note">Every Wraith is in a formation or already out. Summon or bind a few more.</div>'}`);
}
Object.assign(ACT, {
  'pt-open': el => { const o = patrolOffers().find(x => x.id === el.dataset.id); if (!o) return; PT.id = o.id; PT.sel = patrolSuggest(o).map(c => c.uid); Sound.play('tap'); Modal.open('', { cls: 'picker', onClose: () => render() }); patrolSheet(); },
  'pt-auto': () => { PT.sel = patrolSuggest(patrolOffers().find(x => x.id === PT.id)).map(c => c.uid); Sound.play('queue'); patrolSheet(); },
  'pt-pick': el => { const u = Number(el.dataset.uid); if (PT.sel.includes(u)) PT.sel = PT.sel.filter(x => x !== u); else if (PT.sel.length < PATROL_MEMBERS) PT.sel.push(u); else { toast('Three Wraiths at most.', 'bad'); return; } Sound.play('tap'); const m = Modal.body().closest('.modal'), y = m.scrollTop; patrolSheet(); m.scrollTop = y; },
  'pt-send': () => { const r = patrolSend(PT.id, PT.sel); if (r.err) { toast(r.err, 'bad'); return; } Sound.play('wave'); Modal.close(); toast(`They are off. Back in ${r.p.h} hour${r.p.h > 1 ? 's' : ''}.`, 'good'); },
  'pt-claim': async el => {
    const r = patrolClaim(el.dataset.id);
    if (r.err) { toast(r.err, 'bad'); return; }
    Sound.play('coin');
    const lead = cardByUid(r.p.cards[0]);
    await modalAsync(`<div class="res-title">HOME SAFE</div><div class="pt-post">${lead ? artImg(lead.sp, { cls: 'px' }) : ''}<p>“${esc(r.card)}”</p></div>
      ${rewardChips(r.rewards)}${r.cards.length ? `<div class="wgrid">${r.cards.map(x => cardHTML(x.card, { act: false, noNew: true })).join('')}</div>` : ''}
      <div class="exp-rows">${r.exp.map(e => { const c = cardByUid(e.uid); return c ? `<div class="exp-row">${artImg(c.sp, { cls: 'px' })}<div class="stack" style="gap:3px;min-width:0"><span>${esc(SPECIES[c.sp].name)}</span><div class="bar exp"><i style="width:${c.lv >= maxLevelOf(c) ? 100 : 100 * c.exp / expToNext(c.lv)}%"></i></div></div><span class="mono">${e.after > e.before ? `<span class="lvup">LV UP</span> ${e.before}→${e.after}` : c.lv >= maxLevelOf(c) ? 'MAX' : 'Lv ' + c.lv}</span></div>` : ''; }).join('')}</div>
      <button type="button" class="btn primary wide" data-act="modal-close">Continue</button>`);
    render();
  },
});
// countdowns tick without redrawing the screen; when one ends the board refreshes
function patrolTick() {
  if (UI.screen !== 'patrol' || Modal.isOpen()) return;
  let end = false;
  $$('#screen [data-end]').forEach(e => { const l = Number(e.dataset.end) - Date.now(); if (l <= 0) end = true; else e.textContent = hms(l); });
  if (end) { Sound.play('queue'); render(); }
}
