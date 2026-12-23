/* ============================================================
   WRAITHBINDER — Seasonal event screen: story, stages, boss tiers, shop
   ============================================================ */
const EVU = { tab: 'play' };
const evTime = () => { const l = Math.max(0, evLeftMs()); const d = Math.floor(l / 86400000); return d ? `${d}d ${Math.floor(l / 3600000) % 24}h` : hms(l); };
const evToks = (e, n) => `${fmt(n)} ${e.tok}${n === 1 || e.tok.endsWith('Salt') || e.tok.endsWith('Oil') ? '' : 's'}`;
function evBanner() {
  const st = evState(), e = evDef(st.b), fresh = !st.seen.intro;
  return `<button type="button" class="ev-ban" data-act="go" data-to="event" style="--ev:${e.c};background-image:linear-gradient(90deg, rgba(12,9,20,.92) 0%, rgba(12,9,20,.55) 60%, rgba(12,9,20,.15)),url('${photoURL(e.bg) || ''}')">
    ${artImg(e.boss, { cls: 'px' })}<span class="ev-tx"><span class="eyebrow">Event · ${evTime()} left</span><b>${esc(e.n)}</b><small>${fresh ? esc(e.sub) : st.tok ? 'You hold ' + evToks(e, st.tok) + '.' : esc(e.sub)}</small></span>${fresh ? '<i class="dot-badge"></i>' : ''}</button>`;
}
async function evStory(k, again) {
  const st = evState(), e = evDef(st.b), lines = { intro: e.intro, mid: e.mid, boss: e.bossTalk, outro: e.outro }[k];
  if (!lines || (st.seen[k] && !again)) return;
  await playStory(lines, { scene: e.bg });
  st.seen[k] = 1; saveGame();
}
async function evAfter(b, out) {
  if (evState().b !== b.meta.ev) return;
  if (b.meta.stage === 2 && out.first) await evStory('mid');
  if (b.meta.tier === 0 && out.first) await evStory('outro');
}
SCREENS.event = () => {
  if (!evUnlocked()) return `<div class="stack">${backHome()}<div class="empty-note">Events open after you clear Rust Harbor.</div></div>`;
  const st = evState(), e = evDef(st.b), bs = SPECIES[e.boss], nx = evDef(st.b + 1);
  return `<div class="stack ev" style="--ev:${e.c}">${backHome()}
    <div class="ev-hero" style="background-image:linear-gradient(rgba(12,9,20,.05) 30%,rgba(12,9,20,.92)),url('${photoURL(e.bg) || ''}')">${artImg(e.boss, { cls: 'px', alt: bs.name })}
      <div class="ev-cap"><span class="eyebrow">Ends in ${evTime()}</span><h2>${esc(e.n)}</h2><p>${esc(e.sub)}</p></div></div>
    <div class="row spread"><span class="ev-tok big">${ico('ticket')} ${evToks(e, st.tok)}</span><div class="seg" style="width:200px">${[['play', 'Story'], ['shop', 'Shop']].map(([k, n]) => `<button type="button" class="${EVU.tab === k ? 'on' : ''}" data-act="ev-tab" data-tab="${k}">${n}</button>`).join('')}</div></div>
    ${EVU.tab === 'shop' ? evShopHTML(st, e) : evPlayHTML(st, e)}
    <small class="muted">Next: ${esc(nx.n)}. Leftover ${esc(e.tok)}${e.tok.endsWith('Salt') || e.tok.endsWith('Oil') ? '' : 's'} turn into ${EV_TOK_CR} Credits each when the event ends.</small></div>`;
};
function evPlayHTML(st, e) {
  const bs = SPECIES[e.boss], ai = BOSS_AI[e.boss];
  const ch = [['intro', 'Prologue', true], ['mid', 'Interlude', st.st[2] > 0], ['outro', 'Epilogue', st.bt[0] > 0]];
  return `<div class="row ev-ch">${ch.map(([k, n, ok]) => `<button type="button" class="btn small ${ok ? '' : 'ghost'}" data-act="ev-read" data-k="${k}" ${ok ? '' : 'disabled'}>${ico(ok ? 'book' : 'lock', 'el-ico')} ${n}</button>`).join('')}</div>
    <div class="qlist">${e.stages.map((n, i) => { const open = evStageOpen(i), won = st.st[i]; return `<button type="button" class="quest ${open ? '' : 'locked'}" data-act="${open ? 'ev-stage' : 'ev-locked'}" data-i="${i}">
      <span class="qn">${i + 1}</span><span class="qt"><b>${esc(n)}</b><small class="muted">${open ? `Enemy Lv ${evStageLv(i)} · elite ${esc(SPECIES[e.elite[i]].name)}` : 'Clear the stage before it.'}</small></span>
      <span class="qr"><span class="chip">${EV_STA} STA</span><small class="ev-tok">+${EV_STAGE_TOK[i] + (won ? 0 : EV_FIRST_TOK)}</small></span></button>`; }).join('')}</div>
    <div class="ev-boss"><div class="row" style="gap:12px;flex-wrap:nowrap">${artImg(e.boss, { cls: 'px' })}<div class="stack" style="gap:3px;min-width:0"><span class="eyebrow">Event boss · ${elIcon(bs.el)} ${ELEMENTS[bs.el].name}</span><h3>${esc(bs.name)}</h3><small class="muted">${ai.moves.map(m => esc(m.name)).join(' · ')}</small><small>${esc(EV_HINT[ai.moves.find(m => EV_HINT[m.k]).k])}</small></div></div>
      <div class="ev-tiers">${EV_TIERS.map((T, t) => { const open = evBossOpen(t), won = st.bt[t]; return `<button type="button" class="ev-tier ${won ? 'won' : ''}" data-act="${open ? 'ev-boss' : 'ev-locked'}" data-t="${t}" ${open ? '' : 'aria-disabled="true"'}><b>${T.n}</b><small>Lv ${evBossLv(t)}</small><small class="ev-tok">+${T.tok * (won ? 1 : 2)}</small>${won ? '<i>✓</i>' : open ? '' : ico('lock')}</button>`; }).join('')}</div>
      <small class="muted">First clears also pay: ${EV_TIERS.map(T => `${T.n}: ${rewardText(T.first)}`).join(' · ')}. ${EV_BOSS_STA} STA each.</small></div>`;
}
const EV_HINT = { freeze: 'Freezes your SP gauge: no SP for two turns.', shuffle: 'Shuffles the order of your formation in mid-battle.', reflect: 'Turns its glass: your direct hits come back at you.', leech: 'Heals itself by the damage it deals to you.' };
function evShopHTML(st, e) {
  const bs = SPECIES[e.boss];
  const icon = it => it.boss ? artImg(e.boss, { card: 160 }) : it.r.card ? artImg(it.r.card, { cls: 'px' }) : it.r.ae ? `<span class="ev-gl ae">${curIco('ae')}</span>` : it.r.cr ? `<span class="ev-gl cr">${curIco('cr')}</span>` : `<span class="ev-gl">${ico({ chip: 'gear', code: 'helix', codex: 'crown', serum: 'spark', tome: 'book' }[it.id] || 'gift')}</span>`;
  return `<div class="ev-shop">${EV_SHOP.map(it => { const left = it.n - (st.shop[it.id] || 0), lock = it.need && !st.shop[it.need], can = left > 0 && !lock && st.tok >= it.cost;
    const nm = it.boss ? `${bs.name}${it.id === 'copy' ? ' (duplicate)' : ''}` : rewardText(it.r);
    return `<div class="ev-item ${it.id === 'card' ? 'top' : ''} ${left ? '' : 'out'}"><span class="ev-pic">${icon(it)}</span><div class="stack" style="gap:2px;min-width:0"><b>${esc(nm)}</b>${it.boss && it.id === 'card' ? `<small>${stars(bs.r)} ${PROF_NAME[bs.prof]} · ${esc(SKILLS[bs.skill].n)}</small>` : ''}<small class="muted">${it.d ? esc(it.d) + ' ' : ''}${left ? (it.n >= 99 ? 'Always in stock' : left + ' left') : 'Sold out'}</small>${it.id === 'card' ? `<button type="button" class="btn small ghost" data-act="idx" data-sp="${e.boss}">Read its skills</button>` : ''}</div>
      <button type="button" class="btn small ${can ? 'primary' : ''}" data-act="ev-buy" data-id="${it.id}" ${can ? '' : 'disabled'}>${ico('ticket')} ${it.cost}</button></div>`; }).join('')}</div>`;
}
AFTER.event = () => { const st = evUnlocked() && evState(); if (st && !st.seen.intro) evStory('intro').then(() => { if (UI.screen === 'event') render(); }); if (st && st.paid) { toast(`The last event is over. ${st.paid} leftover tokens became ${fmt(st.paid * EV_TOK_CR)} Credits.`, 'good'); delete st.paid; saveGame(); } };
Object.assign(ACT, {
  'ev-tab': el => { EVU.tab = el.dataset.tab; Sound.play('tap'); keepScroll(render); },
  'ev-read': el => { Sound.play('tap'); evStory(el.dataset.k, true); },
  'ev-stage': el => { UI.deployAlly = undefined; go('deploy', { mode: 'event', stage: Number(el.dataset.i) }); },
  'ev-boss': el => { UI.deployAlly = undefined; go('deploy', { mode: 'event', tier: Number(el.dataset.t) }); },
  'ev-locked': () => toast('Clear the one before it first.', 'bad'),
  'ev-buy': el => {
    const r = evBuy(el.dataset.id);
    if (r.err) { toast(r.err, 'bad'); Sound.play('error'); return; }
    const c = r.out.find(x => x.k === 'card');
    if (c && SPECIES[c.card.sp].event) { Sound.play('reveal5'); Modal.open(`<div class="res-title">A NEW BOND</div>${cardDetailHTML(c.card, { view: true })}`, { cls: 'detail', onClose: () => render() }); return; }
    Sound.play('coin'); toast('Bought: ' + (c ? SPECIES[c.card.sp].name : r.out.map(x => x.k === 'item' ? x.n + ' ' + ITEMS[x.id].n : fmt(x.n) + ' ' + CUR_NAME[x.k]).join(', ')) + '.', 'good'); keepScroll(render);
  },
});
