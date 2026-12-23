/* ============================================================
   WRAITHBINDER — shared boards: weekly Rift ranking and Binder showcases
   Each player owns one public document, players/<their viewer id>, in the artifact's shared db; everyone
   else only reads it. All of this is optional: when the page has no db (opened outside Claude, signed out,
   a saved copy) the boards say so and the rest of the game plays exactly as before.
   ============================================================ */
const Social = {
  state: 'off',            // off | connecting | live
  db: null, user: null, uid: null, ref: null,
  canWrite: null,          // null = not known yet: try, and let a refused write decide
  owner: false, quota: false,
  lastJson: '', writing: false, timer: null, retried: false,
  board: null, expBoard: null, recent: null, boardErr: false, recentErr: false,
  unsubs: [], slowTimer: null, slow: false, watchWk: null, cache: {},
  tab: 'rank',

  async init() {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      this.state = 'connecting';
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      const uid = db && user ? await user.id() : null;
      if (!uid) { this.state = 'off'; this.refresh(); return; }
      this.db = db; this.user = user; this.uid = uid;
      this.ref = db.doc('players/' + uid);
      this.owner = !!(await user.isOwner());
      this.state = 'live';
      if (UI.screen === 'social') this.watch();
      this.refresh();
      this.queue(true);
    } catch (e) { this.state = 'off'; this.ref = null; this.refresh(); }
  },
  live() { return this.state === 'live' && !!this.db; },

  /* ---------- my own document ---------- */
  queue(soon) {
    if (!this.ref || !S || this.canWrite === false) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), soon || !this.lastJson ? 400 : 15000);   // the first post of a visit goes out quickly
  },
  async flush() {
    if (!this.ref || !S || this.writing || this.canWrite === false) return;
    this.writing = true;
    try {
      if (!S.settings.share) {
        if (this.lastJson !== 'hidden') { await this.ref.delete(); this.lastJson = 'hidden'; this.dropMine(); }
      } else {
        const doc = socialDoc();
        const json = JSON.stringify(doc);
        if (json !== this.lastJson) {
          doc.at = Date.now();
          await this.ref.set(doc);
          this.lastJson = json;
          this.canWrite = true;
        }
      }
      this.retried = false;
    } catch (e) { this.writeFailed(e); }
    this.writing = false;
  },
  writeFailed(e) {
    const c = e && e.code;
    if (c === 'unavailable' && !this.retried) { this.retried = true; clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 2500 + Math.random() * 2500); return; }
    if (c === 'quota_exceeded') this.quota = true;
    if (c !== 'unavailable' && c !== 'resource_exhausted') { this.canWrite = false; this.refresh(); }
  },
  dropMine() {
    if (this.board) this.board = this.board.filter(p => p.id !== this.uid);
    if (this.expBoard) this.expBoard = this.expBoard.filter(p => p.id !== this.uid);
    if (this.recent) this.recent = this.recent.filter(p => p.id !== this.uid);
  },

  /* ---------- reading the boards (only while the Signal Board is open) ---------- */
  onScreen(screen) {
    if (screen === 'social') this.watch();
    else this.unwatch();
    if (S && !this.lastJson && screen !== 'title') this.queue(true);
  },
  watch() {
    if (!this.live() || this.unsubs.length) return;
    const wk = utcWeek();
    this.watchWk = wk;
    this.slow = false;
    this.boardErr = this.recentErr = false;
    clearTimeout(this.slowTimer);
    this.slowTimer = setTimeout(() => { this.slow = true; this.refresh(); }, 10000);
    const settled = snap => { if (!snap.metadata.fromCache) { clearTimeout(this.slowTimer); this.slow = false; } };
    const clean = snap => snap.docs.map(d => cleanProfile(d.id, d.data())).filter(Boolean);
    const col = this.db.collection('players');
    try {
      this.unsubs.push(col.where('rwk', '==', wk).orderBy('rdmg', 'desc').limit(100).onSnapshot(snap => {
        this.board = rankBoard(clean(snap), wk); settled(snap); this.refresh();
      }, () => { this.boardErr = true; clearTimeout(this.slowTimer); this.refresh(); }));
      this.unsubs.push(col.where('xwk', '==', wk).orderBy('xs', 'desc').limit(100).onSnapshot(snap => {
        this.expBoard = rankExpedition(clean(snap), wk); this.refresh();
      }, () => { this.expBoard = null; this.refresh(); }));
      this.unsubs.push(col.orderBy('at', 'desc').limit(150).onSnapshot(snap => {
        this.recent = clean(snap); for (const p of this.recent) this.cache[p.id] = p; settled(snap); this.refresh();
      }, () => { this.recentErr = true; clearTimeout(this.slowTimer); this.refresh(); }));
    } catch (e) { this.boardErr = this.recentErr = true; }
  },
  unwatch() {
    for (const u of this.unsubs) { try { u(); } catch (e) { } }
    this.unsubs = [];
    clearTimeout(this.slowTimer);
  },
  refresh() { if (UI.screen === 'social') render(); },
  ranking() {
    const wk = utcWeek();
    if (this.board && !this.boardErr) return this.board;
    return this.recent ? rankBoard(this.recent, wk) : null;    // the ranking query failed: rank what we can see
  },
  me() {
    return S ? cleanProfile(this.uid || 'me', Object.assign(socialDoc(), { at: Date.now() })) : null;
  },
  async profile(id) {
    if (id === this.uid || id === 'me') return this.me();
    const known = (this.recent || []).concat(this.board || [], this.expBoard || []).find(p => p.id === id) || this.cache[id];
    if (known) return known;
    if (!this.live()) return null;
    try {
      const snap = await this.db.doc('players/' + id).get();
      return snap.exists ? (this.cache[id] = cleanProfile(id, snap.data())) : null;
    } catch (e) { return null; }
  },
  // read a player's document straight from the store (their defense may have changed since the list loaded)
  async fresh(id) {
    if (!this.live()) return null;
    try {
      const snap = await this.db.doc('players/' + id).get();
      return snap.exists ? (this.cache[id] = cleanProfile(id, snap.data())) : null;
    } catch (e) { return undefined; }
  },
  async remove(id) {
    if (!this.owner || !this.live()) return false;
    try { await this.db.doc('players/' + id).delete(); } catch (e) { return false; }
    if (this.board) this.board = this.board.filter(p => p.id !== id);
    if (this.expBoard) this.expBoard = this.expBoard.filter(p => p.id !== id);
    if (this.recent) this.recent = this.recent.filter(p => p.id !== id);
    delete this.cache[id];
    return true;
  },
};
saveHooks.push(() => Social.queue());

/* ---------- screen ---------- */
function socialStatusNote() {
  if (Social.state === 'connecting') return `<div class="panel sb-note"><b>Tuning the Signal Board…</b><p class="muted">Connecting to the shared board.</p></div>`;
  if (!Social.live()) return `<div class="panel sb-note"><b>The Signal Board is offline here</b><p class="muted">Rankings and showcases are shared through the Claude page this game is published on, so they need you to open it in Claude while signed in. Everything else in the game works as usual.</p><div class="row"><button type="button" class="btn small" data-act="go" data-to="rivals">${ico('sword', 'el-ico')} Rival Ladder & Duel Codes</button></div></div>`;
  const notes = [];
  if (Social.slow) notes.push('The board is slow to answer. What you see may be out of date.');
  if (Social.canWrite === false) notes.push(Social.quota ? 'The shared board is full, so your entry could not be saved.' : 'You can read the board, but this page does not let your account post to it. Ask the page owner for Contributor access to appear here.');
  else if (!S.settings.share) notes.push('Your profile is hidden. Turn sharing on below to appear on the boards.');
  return notes.length ? `<div class="panel sb-note">${notes.map(n => `<p class="muted">${esc(n)}</p>`).join('')}</div>` : '';
}
function sbRowHTML(p, i, o) {
  const me = p.id === Social.uid;
  const lead = p.lead || (p.top[0] && p.top[0].sp);
  const pos = i < 3 ? `<span class="sb-pos m${i + 1}">${i + 1}</span>` : `<span class="sb-pos">${i + 1}</span>`;
  return `<button type="button" class="sb-row${me ? ' me' : ''}${o.pos ? '' : ' nopos'}" data-act="sb-profile" data-id="${esc(p.id)}">
    ${o.pos ? pos : ''}<span class="sb-av">${lead ? artImg(lead, { cls: 'px' }) : ''}</span>
    <span class="sb-who"><span class="sb-nm"><b>${esc(p.name)}</b>${me ? '<span class="chip good">You</span>' : ''}</span><small class="muted">Rank ${p.rank} · ${p.coll}/${SPECIES_LIST.length} bound</small></span>
    ${o.score ? `<span class="sb-score"><b class="mono">${fmt(p.rdmg)}</b><small class="muted">${p.rruns} run${p.rruns === 1 ? '' : 's'}${p.rkills ? ` · ${p.rkills} seal${p.rkills === 1 ? '' : 's'}` : ''}</small></span>`
      : `<span class="sb-strip">${p.top.slice(0, 3).map(c => artImg(c.sp, { cls: 'px' })).join('')}</span>`}
  </button>`;
}
SCREENS.social = () => {
  if (Social.live() && Social.watchWk != null && Social.watchWk !== utcWeek()) { Social.unwatch(); setTimeout(() => Social.watch(), 0); }
  const tab = Social.tab;
  const left = utcWeekLeftMs();
  const days = Math.floor(left / 86400000), hrs = Math.floor(left / 3600000) % 24;
  const l = lbState();
  let body = '';
  if (Social.live()) {
    if (tab === 'rank') {
      const list = Social.ranking();
      const mine = list ? list.findIndex(p => p.id === Social.uid) : -1;
      body = `<div class="panel sb-me"><div class="stack" style="gap:2px"><span class="eyebrow">Your week</span><b class="mono" style="font-size:20px">${fmt(l.dmg)}</b>
          <small class="muted">${l.runs} Rift run${l.runs === 1 ? '' : 's'} · best ${fmt(l.best)}${mine >= 0 ? ` · #${mine + 1} on the board` : ''}</small></div>
          <button type="button" class="btn small primary" data-act="go" data-to="rift" ${riftUnlocked() ? '' : 'disabled'}>${ico('rift', 'el-ico')} Rift</button></div>
        <p class="muted" style="font-size:14px">Total damage dealt to Anomaly Rift bosses this week. The board resets Monday 00:00 UTC, in ${days}d ${hrs}h.</p>
        ${list == null ? `<div class="empty-note">${Social.boardErr && Social.recentErr ? 'The ranking could not be loaded.' : 'Loading the ranking…'}</div>`
          : list.length ? `<div class="sb-list">${list.slice(0, 100).map((p, i) => sbRowHTML(p, i, { pos: true, score: true })).join('')}</div>`
          : `<div class="empty-note">No Rift damage on the board yet this week. Be the first.</div>`}`;
    } else if (tab === 'exp') body = expBoardTab();
    else if (tab === 'arena') body = arenaTab();
    else {
      const list = Social.recent;
      body = `<p class="muted" style="font-size:14px">Binders on this frequency, most recently active first. Tap one to see their five strongest Wraiths.</p>
        ${list == null ? `<div class="empty-note">${Social.recentErr ? 'The Binder list could not be loaded.' : 'Loading Binders…'}</div>`
          : list.length ? `<div class="sb-list">${list.map((p, i) => sbRowHTML(p, i, {})).join('')}</div>` : '<div class="empty-note">Nobody has shared a profile yet.</div>'}`;
    }
  }
  return `<div class="stack">${backHome()}
    <div class="sec-head"><h2>Signal Board</h2><span class="eyebrow">${Social.live() ? 'Live' : Social.state === 'connecting' ? 'Connecting' : 'Offline'}</span></div>
    ${socialStatusNote()}
    ${Social.live() ? `<div class="seg">${[['rank', 'Rift'], ['exp', 'Expedition'], ['arena', 'Arena'], ['binders', 'Binders']].map(([k, n]) => `<button type="button" class="${tab === k ? 'on' : ''}" data-act="sb-tab" data-tab="${k}">${n}</button>`).join('')}</div>` : ''}
    ${body}
    <div class="panel stack sb-share"><div class="row spread"><div class="stack" style="gap:2px"><b>Your showcase</b><small class="muted">Your Binder name, rank, collection, five strongest Wraiths and weekly Rift damage.</small></div>
      <button type="button" class="btn small" data-act="sb-profile" data-id="me">Preview</button></div>
      <label class="toggle" for="set-share"><span>Share my profile on the Signal Board</span><input type="checkbox" id="set-share" ${S.settings.share ? 'checked' : ''}></label></div>
  </div>`;
};
AFTER.social = () => {
  const t = $('#set-share');
  if (t) t.onchange = () => { S.settings.share = t.checked; saveGame(); Social.queue(true); toast(t.checked ? 'Your profile will appear on the Signal Board.' : 'Your profile is hidden from the Signal Board.', 'good'); render(); };
};
/* ---------- Arena (asynchronous PvP) ---------- */
function nameOf(id) {
  if (id === Social.uid) return S.name;
  const p = Social.cache[id] || (Social.recent || []).find(x => x.id === id);
  return p ? p.name : 'a Binder';
}
function agoText(t) {
  const m = Math.max(0, Math.round((Date.now() - t) / 60000));
  return m < 1 ? 'just now' : m < 60 ? m + 'm ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago';
}
function miniTeam(cards) {
  return `<span class="ar-team">${cards.map((c, i) => `<span class="ar-mini r${SPECIES[c.sp].r}">${artImg(c.sp, { cls: 'px' })}${i === 0 ? `<svg class="ar-crown" viewBox="0 0 24 18">${ICON.crown}</svg>` : ''}<b>${c.lv}</b></span>`).join('')}</span>`;
}
function arenaTab() {
  syncArena();
  const a = arenaState();
  const list = Social.recent;
  const def = defenseCards();
  const atk = activeDeckCards(), myPow = teamPower(atk);
  const next = arenaNextMs();
  // how my defense fared: every attacker logs their fights in their own document
  const hits = [];
  for (const p of list || []) for (const e of p.log) if (e.d === Social.uid) hits.push({ p, e });
  hits.sort((x, y) => y.e.t - x.e.t);
  const held = hits.filter(h => !h.e.w).length;
  const opps = (list || []).filter(p => p.id !== Social.uid && p.def.length)
    .sort((x, y) => Math.abs(x.dpow - myPow) - Math.abs(y.dpow - myPow)).slice(0, 12);
  const stand = (list || []).filter(p => p.def.length || p.aw + p.al).map(p => p.id === Social.uid ? Object.assign({}, p, { glory: a.glory, aw: a.w, al: a.l }) : p)
    .sort((x, y) => y.glory - x.glory || y.aw - x.aw).slice(0, 20);
  const upBtns = S.decks.map((d, i) => d.length ? `<button type="button" class="btn small ${a.def.length && d.slice(0, 5).join() === a.def.join() ? 'primary' : ''}" data-act="ar-upload" data-i="${i}">Formation ${i + 1} · ${fmt(teamPower(d.map(cardByUid).filter(Boolean)))}</button>` : '').join('');
  return `<div class="panel ar-me"><div class="ar-stat"><span class="eyebrow">Glory</span><b class="mono">${fmt(a.glory)}</b><small class="muted">${a.w}W · ${a.l}L</small></div>
      <div class="ar-stat"><span class="eyebrow">Tickets</span><b class="mono">${a.tk}/${ARENA_TK_MAX}</b><small class="muted">${a.tk < ARENA_TK_MAX ? '+1 in ' + mmss(next) : 'Full'}</small></div>
      <div class="ar-stat"><span class="eyebrow">Attack power</span><b class="mono">${fmt(myPow)}</b><small class="muted">Active formation</small></div></div>
    <p class="muted" style="font-size:14px">Fight other Binders' uploaded defense formations. Both sides are played by the auto-battle AI with a fixed ${ARENA_SP} SP gauge and no allies; ${ARENA_TURNS} turns, then the defense holds. A win pays ${rewardText(ARENA_WIN)}; a loss ${rewardText(ARENA_LOSS)}.</p>
    <div class="panel stack ar-def"><div class="row spread"><b>Your defense</b>${def.length ? `<span class="chip">Power ${fmt(teamPower(def))}</span>` : '<span class="chip bad">Not uploaded</span>'}</div>
      ${def.length ? miniTeam(def) : '<p class="muted" style="font-size:14px">Upload a formation so other Binders can challenge it. It stays linked to your Wraiths and grows as they do.</p>'}
      <div class="row ar-up">${upBtns || '<small class="muted">Build a formation first (Wraiths → Deck).</small>'}</div>
      ${hits.length ? `<small class="muted">Challenged ${hits.length} time${hits.length > 1 ? 's' : ''} · held ${held} · broken ${hits.length - held}</small>
        <div class="ar-log">${hits.slice(0, 5).map(h => `<span class="${h.e.w ? 'bad' : 'good'}">${h.e.w ? 'Broken by' : 'Held against'} ${esc(h.p.name)} · ${agoText(h.e.t)}</span>`).join('')}</div>` : ''}</div>
    <div class="sec-head"><h3>Challengers</h3><span class="eyebrow">Closest to your power</span></div>
    ${list == null ? '<div class="empty-note">Looking for defense formations…</div>'
      : opps.length ? `<div class="sb-list">${opps.map(p => arRowHTML(p, myPow)).join('')}</div>`
      : '<div class="empty-note">No other Binder has uploaded a defense yet. Upload yours so they have someone to fight.<br><button type="button" class="btn small" data-act="go" data-to="rivals" style="margin-top:10px">Fight the Rival Ladder</button></div>'}
    ${a.log.length ? `<div class="sec-head"><h3>Your recent fights</h3></div><div class="ar-log">${a.log.slice(0, 6).map(e => `<span class="${e.w ? 'good' : 'bad'}">${e.w ? 'Won' : 'Lost'} vs ${esc(nameOf(e.d))} · ${e.g >= 0 ? '+' : ''}${e.g} Glory · ${agoText(e.t)}</span>`).join('')}</div>` : ''}
    ${stand.length ? `<div class="sec-head"><h3>Glory standings</h3></div><div class="sb-list">${stand.map((p, i) => `<button type="button" class="sb-row${p.id === Social.uid ? ' me' : ''}" data-act="${p.id === Social.uid ? 'sb-profile' : 'ar-opp'}" data-id="${esc(p.id)}">
        <span class="sb-pos${i < 3 ? ' m' + (i + 1) : ''}">${i + 1}</span><span class="sb-av">${(p.def[0] || p.top[0]) ? artImg((p.def[0] || p.top[0]).sp, { cls: 'px' }) : ''}</span>
        <span class="sb-who"><span class="sb-nm"><b>${esc(p.name)}</b>${p.id === Social.uid ? '<span class="chip good">You</span>' : ''}</span><small class="muted">${p.aw}W · ${p.al}L</small></span>
        <span class="sb-score"><b class="mono">${fmt(p.glory)}</b><small class="muted">Glory</small></span></button>`).join('')}</div>` : ''}`;
}
function arRowHTML(p, myPow) {
  const ratio = myPow ? p.dpow / myPow : 1;
  const tag = ratio < 0.85 ? '<span class="chip good">Easier</span>' : ratio > 1.18 ? '<span class="chip bad">Tough</span>' : '<span class="chip amber">Even</span>';
  return `<button type="button" class="sb-row nopos" data-act="ar-opp" data-id="${esc(p.id)}">
    <span class="sb-av">${artImg(p.def[0].sp, { cls: 'px' })}</span>
    <span class="sb-who"><span class="sb-nm"><b>${esc(p.name)}</b>${tag}</span><small class="muted">Glory ${fmt(p.glory)} · Power ${fmt(p.dpow)}</small></span>
    ${miniTeam(p.def.slice(1))}</button>`;
}
function oppHTML(p) {
  syncArena();
  const a = arenaState(), atk = activeDeckCards(), myPow = teamPower(atk);
  const win = 1 / (1 + Math.pow(10, (p.glory - a.glory) / 400));
  const dw = gloryDelta(a.glory, p.glory, true), dl = gloryDelta(a.glory, p.glory, false);
  return `<div class="sb-prof">
      <div class="sb-prof-head">${artImg(p.def[0].sp, { cls: 'px' })}<div class="stack" style="gap:4px;min-width:0"><span class="eyebrow">Arena defense</span><h2>${esc(p.name)}</h2>
        <div class="row" style="gap:6px"><span class="chip amber">Glory ${fmt(p.glory)}</span><span class="chip">${p.aw}W · ${p.al}L</span><span class="chip">Rank ${p.rank}</span></div></div></div>
      <div class="wgrid sb-top">${p.def.map((c, i) => cardHTML(c, { act: 'idx', noNew: true, lead: i === 0 })).join('')}</div>
      <dl class="kv"><dt>Their power</dt><dd>${fmt(p.dpow)}</dd><dt>Your formation</dt><dd>${fmt(myPow)}</dd><dt>Glory at stake</dt><dd><span style="color:var(--good)">+${dw}</span> / <span style="color:var(--bad)">${dl}</span></dd></dl>
      <button type="button" class="btn primary wide" data-act="ar-fight" data-id="${esc(p.id)}" ${a.tk > 0 && atk.length ? '' : 'disabled'}>${ico('sword', 'el-ico')} Challenge <span class="cost-pill">1 ticket · ${a.tk} left</span></button>
      ${a.tk > 0 ? '' : `<small class="muted">Next ticket in ${mmss(arenaNextMs())}.</small>`}
      ${Social.owner ? `<button type="button" class="btn danger small" data-act="sb-remove" data-id="${esc(p.id)}">Remove this entry (page owner)</button>` : ''}
      <small class="muted">${Math.round(win * 100)}% expected by Glory. Your active formation attacks; open Wraiths → Deck to change it.</small>
    </div>`;
}
async function openOpponent(id) {
  const p = await Social.profile(id);
  if (!p || !p.def.length) { toast('That Binder has no defense formation right now.', 'bad'); return; }
  Modal.open(oppHTML(p), { cls: 'sb-modal' });
}
let arenaBusy = false;
async function arenaFight(id) {
  if (arenaBusy) return;
  arenaBusy = true;
  try {
    Sound.init();
    const p = await Social.fresh(id);
    if (p === undefined) { toast('The Signal Board did not answer. Try again in a moment.', 'bad'); return; }
    if (!p || !p.def.length) { toast('That Binder took their defense down.', 'bad'); Modal.closeAll(); render(); return; }
    const r = prepareArena(p);
    if (r.err) { Sound.play('error'); toast(r.err, 'bad'); return; }
    Modal.closeAll();
    if (UI.hero) { UI.hero.stop(); UI.hero = null; }
    Battle.start(r.b, afterBattle);
  } finally { arenaBusy = false; }
}

function profileHTML(p) {
  const me = p.id === Social.uid || p.id === 'me';
  const wk = utcWeek();
  const lead = p.lead || (p.top[0] && p.top[0].sp);
  return `<div class="sb-prof">
      <div class="sb-prof-head">${lead ? artImg(lead, { cls: 'px' }) : ''}<div class="stack" style="gap:4px;min-width:0"><span class="eyebrow">${me ? 'Your showcase' : 'Binder'}</span><h2>${esc(p.name)}</h2>
        <div class="row" style="gap:6px"><span class="chip amber">Rank ${p.rank}</span><span class="chip">${p.coll}/${SPECIES_LIST.length} bound</span><span class="chip">${p.cards} Wraiths</span></div></div></div>
      <dl class="kv"><dt>Victories</dt><dd>${fmt(p.wins)}</dd><dt>Rift damage this week</dt><dd>${p.rwk === wk ? fmt(p.rdmg) : '0'}</dd><dt>Best single run</dt><dd>${p.rwk === wk ? fmt(p.rbest) : '0'}</dd><dt>Rift bosses sealed</dt><dd>${p.rwk === wk ? p.rkills : 0}</dd><dt>Expedition this week</dt><dd>${p.xwk === wk ? fmt(p.xs) : '0'}</dd><dt>Rival Ladder</dt><dd>${p.rv}/${RUNGS}</dd></dl>
      <div class="eyebrow">Five strongest Wraiths</div>
      ${p.top.length ? `<div class="wgrid sb-top">${p.top.map(c => cardHTML(c, { act: 'idx', noNew: true })).join('')}</div>` : '<p class="muted">No Wraiths shared yet.</p>'}
      ${p.def.length ? `<div class="eyebrow">Arena defense · Glory ${fmt(p.glory)} · ${p.aw}W ${p.al}L</div>${miniTeam(p.def)}${!me ? `<button type="button" class="btn small" data-act="ar-opp" data-id="${esc(p.id)}">${ico('sword', 'el-ico')} Challenge in the Arena</button>` : ''}` : ''}
      ${me ? `<small class="muted">${S.settings.share ? (Social.live() ? 'This is what other Binders see.' : 'Other Binders will see this when the Signal Board is online.') : 'Hidden: turn sharing on to show this to other Binders.'}</small>` : ''}
      ${!me && Social.owner ? `<button type="button" class="btn danger small" data-act="sb-remove" data-id="${esc(p.id)}">Remove this entry (page owner)</button>` : ''}
    </div>`;
}
async function openProfile(id) {
  const p = await Social.profile(id);
  if (!p) { toast('That profile is not available.', 'bad'); return; }
  Modal.open(profileHTML(p), { cls: 'sb-modal' });
}
Object.assign(ACT, {
  'ar-upload': el => {
    const r = setDefense(Number(el.dataset.i));
    if (r.err) { toast(r.err, 'bad'); return; }
    Sound.play('queue'); Social.queue(true);
    toast(Social.live() && S.settings.share ? `Defense uploaded · ${r.n} Wraiths · power ${fmt(r.pow)}` : 'Defense saved. Turn on sharing so other Binders can see it.', 'good');
    render();
  },
  'ar-opp': el => { Sound.play('tap'); openOpponent(el.dataset.id); },
  'ar-fight': el => arenaFight(el.dataset.id),
  'sb-tab': el => { Social.tab = el.dataset.tab; Sound.play('tap'); render(); },
  'sb-profile': el => { Sound.play('tap'); openProfile(el.dataset.id); },
  'sb-remove': async el => {
    if (!el.dataset.confirm) { el.dataset.confirm = '1'; el.textContent = 'Tap again to remove it from the boards'; return; }
    const ok = await Social.remove(el.dataset.id);
    toast(ok ? 'Entry removed. It returns if that Binder plays again.' : 'Could not remove that entry.', ok ? 'good' : 'bad');
    Modal.close(); render();
  },
});
