/* ============================================================
   WRAITHBINDER — Rival Ladder and Duel Code screens
   ============================================================ */
const RV = { tab: 'ladder', di: null, equal: false };
const LG_CLS = ['cu', 'ag', 'au', 'my', 'ec'];
function rivalTile() { const n = rivState().n; return n >= RUNGS ? 'Ladder complete · duel codes for friends' : `Next: ${SPEAKERS[rivalAt(n).who].n} · ${n}/${RUNGS}`; }
const rivalFace = (who, ex, cls) => `<img class="pt-img ex-face ${cls || ''}" data-who="${who}" data-ex="${ex}" src="${portraitURL(who, ex)}" alt="${esc(SPEAKERS[who].n)}" draggable="false">`;
SCREENS.rivals = () => {
  if (!rivalUnlocked()) return `<div class="stack">${backHome()}<div class="empty-note">Rivals answer your challenge after you clear Rust Harbor.</div></div>`;
  return `<div class="stack">${backHome()}<div class="sec-head"><h2>Rivals</h2><span class="eyebrow">${rivState().n}/${RUNGS}</span></div>
    <div class="seg">${[['ladder', 'Ladder'], ['duel', 'Duel Code']].map(([k, n]) => `<button type="button" class="${RV.tab === k ? 'on' : ''}" data-act="rv-tab" data-tab="${k}">${n}</button>`).join('')}</div>
    ${RV.tab === 'ladder' ? ladderHTML() : duelHTML()}</div>`;
};
function ladderHTML() {
  const st = rivState(), cur = Math.min(st.n, RUNGS - 1), R = rivalAt(cur), done = st.n >= RUNGS;
  const leagues = LEAGUES.map((L, lg) => {
    const rows = RIVALS.map((r, k) => rungHTML(lg * RIVALS.length + k, st)).join('');
    const open = Math.floor(cur / RIVALS.length) >= lg;
    return `<div class="rv-lg ${LG_CLS[lg]} ${open ? '' : 'shut'}"><div class="row spread"><h3>${L.n}</h3><small class="muted">Lv ${L.lv[0]}–${L.lv[1]} · clear bonus: ${rewardText(L.all)}</small></div><div class="rv-rungs">${rows}</div></div>`;
  }).join('');
  return `${done ? `<div class="panel stack" style="gap:6px"><b class="gp-h">The ladder is yours</b><p class="muted">Nobody is left above you. Rematches still pay three times a day, and every rival has a team worth studying.</p></div>` : rivalCardHTML(R, true)}
    <small class="muted">Tap any rival you have beaten for a rematch. The first ${RIVAL_DAILY} rematch wins of a day pay Credits, Bond Points and a Myth Tome (${st.day === todayKey() ? Math.max(0, RIVAL_DAILY - st.dn) : RIVAL_DAILY} left today).</small>
    ${leagues}
    <div class="rv-lg ec ${st.n >= RUNGS - 1 ? '' : 'shut'}"><div class="row spread"><h3>The Custodian's Test</h3><small class="muted">${rewardText(RIVAL_LAST.first)}</small></div><div class="rv-rungs">${rungHTML(RUNGS - 1, st)}</div></div>`;
}
function rungHTML(i, st) {
  const R = rivalAt(i), won = i < st.n, now = i === st.n;
  return `<button type="button" class="rv-rung ${won ? 'won' : now ? 'now' : 'far'}" data-act="rv-open" data-i="${i}" ${won || now ? '' : 'disabled'} aria-label="${esc(SPEAKERS[R.who].n)}, ${R.league}${won ? ', beaten' : now ? ', next' : ', locked'}">
    ${won || now ? rivalFace(R.who, won ? 'happy' : 'neutral', 'rv-av') : ico('lock')}<span>${SPEAKERS[R.who].n}</span>${won ? '<b>✓</b>' : ''}</button>`;
}
function rivalCardHTML(R, hero) {
  const mine = activeDeckCards(), my = teamPower(mine), pow = teamPower(R.cards);
  const won = R.i < rivState().n, sp = SPEAKERS[R.who];
  const feel = my >= pow * 1.25 ? ['good', 'You look stronger'] : my >= pow * 0.8 ? ['amber', 'Close match'] : ['bad', 'Dangerous'];
  return `<div class="rv-card"><div class="rv-stage" style="background-image:linear-gradient(rgba(10,8,16,.1),rgba(10,8,16,.75)),url('${photoURL(R.bg) || ''}')">${rivalFace(R.who, R.pre[0], 'big')}
      <div class="rv-tag"><span class="eyebrow">${R.league} · Duel ${R.i + 1}/${RUNGS}</span><h3 style="color:${sp.c}">${sp.n}</h3></div></div>
    <p class="rv-say">“${esc(R.pre[1])}”</p>
    <div class="row spread">${miniTeam(R.cards)}</div>
    <dl class="kv"><dt>Their power</dt><dd>${fmt(pow)}</dd><dt>Your formation</dt><dd>${fmt(my)} <span class="chip ${feel[0]}">${feel[1]}</span></dd><dt>${won ? 'Rematch' : 'First win'}</dt><dd>${won ? 'Credits, BP, 1 Myth Tome' : rewardText(R.first)}</dd></dl>
    ${resonanceOf(R.cards).length ? `<small class="muted">Their Resonance: ${resonanceOf(R.cards).map(r => esc(r.n)).join(', ')}</small>` : ''}
    <div class="row"><button type="button" class="btn primary grow" data-act="rv-fight" data-i="${R.i}" ${mine.length ? '' : 'disabled'}>${ico('sword')} ${won ? 'Rematch' : 'Accept the duel'}</button><button type="button" class="btn small ghost" data-act="go" data-to="wraiths">Edit deck</button></div>
    <small class="muted">${R.turns} turns, no allies, no revives, no stamina.</small></div>`;
}
/* ---------- Duel Codes ---------- */
function duelHTML() {
  const st = rivState();
  if (RV.di == null || !S.decks[RV.di].length) RV.di = S.decks[S.deck].length ? S.deck : Math.max(0, S.decks.findIndex(d => d.length));
  const cards = S.decks[RV.di].map(cardByUid).filter(Boolean), code = makeDuelCode(cards, S.name);
  return `<div class="panel stack" style="gap:8px"><b class="gp-h">Send a formation to a friend</b>
      <p class="muted" style="font-size:14px">This text holds your Binder name and one formation, nothing else. Paste it in any chat. Your friend enters it below in their own game.</p>
      <div class="seg small">${[0, 1, 2].map(i => `<button type="button" class="${RV.di === i ? 'on' : ''}" data-act="rv-di" data-i="${i}" ${S.decks[i].length ? '' : 'disabled'}>Formation ${i + 1}</button>`).join('')}</div>
      ${cards.length ? `<div class="row spread">${miniTeam(cards)}<span class="chip">Power ${fmt(teamPower(cards))}</span></div>
      <textarea class="input rv-code" id="rv-mine" readonly rows="3" aria-label="Your duel code">${esc(code)}</textarea>
      <button type="button" class="btn primary wide" data-act="rv-copy">Copy duel code</button>` : '<p class="muted">Build a formation first (Wraiths → Deck).</p>'}</div>
    <div class="panel stack" style="gap:8px"><b class="gp-h">Fight a friend's formation</b>
      <div class="field"><label for="rv-in">Duel code</label><textarea class="input rv-code" id="rv-in" rows="3" placeholder="WBD.…" autocomplete="off" spellcheck="false"></textarea></div>
      <div id="rv-err" class="vc-msg bad" role="status" aria-live="polite"></div>
      <button type="button" class="btn wide" data-act="rv-read">Open the challenge</button></div>
    ${st.duels.length ? `<div class="sec-head"><h3>Recent duels</h3></div><div class="sb-list">${st.duels.map((d, i) => { const q = readDuelCode(d.code); return q.err ? '' : `<button type="button" class="sb-row nopos" data-act="rv-again" data-i="${i}"><span class="sb-av">${artImg(q.cards[0].sp, { cls: 'px' })}</span><span class="sb-who"><span class="sb-nm"><b>${esc(q.name)}</b></span><small class="muted">You won ${d.w}, lost ${d.l} · ${agoText(d.t)}</small></span>${miniTeam(q.cards.slice(1))}</button>`; }).join('')}</div>` : ''}`;
}
function duelSheet(d) {
  const mine = activeDeckCards(), my = teamPower(mine);
  Modal.open(`<div class="eyebrow">Duel</div><h2>${esc(d.name)}</h2>
    <div class="wgrid sb-top">${d.cards.map((c, i) => cardHTML(c, { act: 'idx', noNew: true, lead: i === 0 })).join('')}</div>
    <dl class="kv"><dt>Their power</dt><dd>${fmt(d.pow)}</dd><dt>Your formation</dt><dd>${fmt(my)}</dd></dl>
    <label class="toggle" for="rv-eq"><span><b>Equal footing</b><br><small class="muted">Both sides fight at the same level. Refines, enchants and second leader skills do not count.</small></span><input type="checkbox" id="rv-eq" ${RV.equal ? 'checked' : ''}></label>
    <button type="button" class="btn primary wide" data-act="rv-duel" data-code="${esc(d.code)}" ${mine.length ? '' : 'disabled'}>${ico('sword')} Fight with your active formation</button>
    <small class="muted">Friendly match: 20 turns, no rewards, nothing lost.</small>`);
  const c = $('#rv-eq', Modal.body());
  if (c) c.onchange = () => { RV.equal = c.checked; };
}
async function afterRival(out, b) {
  const duel = b.kind === 'duel', R = duel ? null : rivalAt(b.meta.rung);
  await modalAsync(`<div class="res-title ${out.win ? '' : 'lose'}">${out.win ? (out.first ? 'RIVAL DEFEATED' : 'DUEL WON') : 'DUEL LOST'}</div>
    <p class="muted" style="text-align:center">${esc(b.title)}${b.over === 'timeout' ? '<br><small>Time ran out before anyone fell.</small>' : ''}</p>
    ${out.leagueDone ? `<p style="text-align:center"><span class="chip amber">${esc(out.leagueDone)} complete</span></p>` : ''}
    <div class="ex-stats"><div><span class="eyebrow">Damage</span><b class="mono">${fmt(b.stats.dmg)}</b></div><div><span class="eyebrow">Turns</span><b class="mono">${b.turn}</b></div><div><span class="eyebrow">Reactions</span><b class="mono">${b.stats.reactions}</b></div></div>
    ${out.rewards.length ? rewardChips(out.rewards) : ''}
    <button type="button" class="btn primary wide" data-act="modal-close">Continue</button>`, {});
  if (out.win) Sound.play('win');
  if (R && (out.first || !out.win)) { const [ex, tx] = out.win ? R.win : R.lose; await playStory([[R.who, tx, ex]], { scene: R.bg }); }
  while (S.pendingRank > 0) await rankChoice();
  RV.tab = duel ? 'duel' : 'ladder';
  go('rivals');
  const cl = claimableAch();
  if (cl.length) toast(`${cl.length} achievement reward${cl.length > 1 ? 's' : ''} ready on the Home screen.`, 'good');
}
function startDuel(r) {
  if (r.err) { Sound.play('error'); toast(r.err, 'bad'); return; }
  Sound.init(); Modal.closeAll();
  if (UI.hero) { UI.hero.stop(); UI.hero = null; }
  Battle.start(r.b, afterBattle);
}
Object.assign(ACT, {
  'rv-tab': el => { RV.tab = el.dataset.tab; Sound.play('tap'); render(); },
  'rv-open': el => { Sound.play('tap'); Modal.open(rivalCardHTML(rivalAt(Number(el.dataset.i))), { cls: 'rv-modal' }); portraitFallback(Modal.body()); },
  'rv-fight': el => startDuel(prepareRival(Number(el.dataset.i))),
  'rv-di': el => { RV.di = Number(el.dataset.i); keepScroll(render); },
  'rv-copy': () => copyText($('#rv-mine'), 'Duel code copied. Send it to a friend.'),
  'rv-read': () => { const d = readDuelCode($('#rv-in').value); const e = $('#rv-err'); if (d.err) { e.textContent = d.err; Sound.play('error'); return; } e.textContent = ''; Sound.play('queue'); duelSheet(d); },
  'rv-again': el => { const d = readDuelCode(rivState().duels[Number(el.dataset.i)].code); if (!d.err) { Sound.play('tap'); duelSheet(d); } },
  'rv-duel': el => startDuel(prepareDuel(el.dataset.code, RV.equal)),
});
function copyText(ta, msg) {
  if (!ta) return;
  const fallback = () => { ta.focus(); ta.select(); toast('Text selected. Copy it with your keyboard or the share menu.'); };
  try { navigator.clipboard.writeText(ta.value).then(() => toast(msg, 'good'), fallback); } catch (e) { fallback(); }
}
