/* ============================================================
   WRAITHBINDER — game state, progression & economy (no DOM)
   ============================================================ */

const SAVE_KEY = 'wraithbinder.save.v1';
const SAVE_VERSION = 1;
const STA_MS = 40000;          // stamina regen: 1 per 40 s
const RIFT_MS = 30 * 60000;    // rift charge regen: 1 per 30 min
const RIFT_MAX = 3;
const CARD_CAP = 300;
const ALLY_CD_MS = 5 * 60000;  // ally cooldown after being borrowed

let S = null; // the live save state

function todayKey(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function dayIndex() { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000); }
function weekIndex() { return Math.floor((dayIndex() + 3) / 7); } // weeks start on Monday
function featuredElement() { return EL_KEYS[(dayIndex() % 5 + 5) % 5]; }
function vaultElement() {
  const wd = new Date().getDay(); // 0 Sun .. 6 Sat
  return ({ 1: 'blaze', 2: 'tide', 3: 'grove', 4: 'radiant', 5: 'umbral' })[wd] || 'all';
}

function newState(name) {
  return {
    v: SAVE_VERSION, created: Date.now(), savedAt: Date.now(),
    name: name || 'Binder', rank: 1, rankExp: 0, pendingRank: 0,
    up: { sta: 0, sp: 0, cost: 0 },
    sta: 21, staTs: Date.now(),
    ae: 50, bp: 300, cr: 3000,
    items: { cat_blaze: 0, cat_tide: 0, cat_grove: 0, cat_radiant: 0, cat_umbral: 0, serum: 0, code: 0, chip: 0, cell: 2, tome: 0, codex: 0 },
    cards: [], nextUid: 1,
    decks: [[], [], []], deck: 0,
    q: {}, seen: {}, ach: {}, logsSeen: {},
    stats: { wins: 0, battles: 0, summons: 0, fusions: 0, evolves: 0, overclocks: 0, skills: 0, maxChain: 1, fullChorus: 0, maxHit: 0, reorders: 0, allies: 0, supports: 0, rifts: 0, ops: 0, logins: 0, kills: 0, enchants: 0, maxEnch: 0, maxGrade: 0, library: 0, maxLv: 0, leaderRolls: 0, vouchers: 0, reactions: 0, resonances: 0, expClears: 0, expFloors: 0, rivals: 0, patrols: 0, events: 0, bondMax: 0, chapters: 0 },
    login: { last: '', streak: 0 },
    daily: { date: '', free: false },
    allyCd: {},
    rift: null, rc: RIFT_MAX, rcTs: Date.now(),
    story: { intro: false, starter: false, areas: {} },
    tut: {},
    vouchers: {}, vch: { f: 0, until: 0 },   // redeemed voucher hashes; wrong-code counter and lock
    settings: { sfx: true, music: true, speed: 1, casual: false, auto: false, share: true },
    lb: null,   // this UTC week's Rift tally for the shared ranking
    arena: null,   // Arena (async PvP): defense formation, Glory, tickets, recent attacks
    exp: null,     // Expedition: this week's record and the run under way
    riv: null,     // Rival Ladder progress and saved duel codes
    patrol: null,  // Patrols under way and today's missions already taken
    ev: null,      // seasonal event progress, tokens and purchases
    bond: {},      // per Mythic species: points, chapters read, gifts today
  };
}

/* ---------- persistence ---------- */
function serialize() { return JSON.stringify(S); }
function validState(o) { return o && typeof o === 'object' && o.v === SAVE_VERSION && Array.isArray(o.cards) && Array.isArray(o.decks); }
function migrate(o) {
  const base = newState(o.name);
  for (const k in base) if (o[k] === undefined) o[k] = base[k];
  for (const k in base.stats) if (o.stats[k] === undefined) o.stats[k] = 0;
  for (const k in base.items) if (o.items[k] === undefined) o.items[k] = 0;
  for (const k in base.settings) if (o.settings[k] === undefined) o.settings[k] = base.settings[k];
  if (!o.vouchers || typeof o.vouchers !== 'object' || Array.isArray(o.vouchers)) o.vouchers = {};
  if (o.lb && (typeof o.lb !== 'object' || !Number.isFinite(o.lb.wk) || !Number.isFinite(o.lb.dmg))) o.lb = null;
  if (o.arena && (typeof o.arena !== 'object' || !Array.isArray(o.arena.def) || !Array.isArray(o.arena.log))) o.arena = null;
  if (!o.vch || typeof o.vch !== 'object') o.vch = { f: 0, until: 0 };
  o.vch.f = Math.max(0, Math.min(VOUCHER_FAILS, Number(o.vch.f) || 0));
  o.vch.until = Math.max(0, Math.min(Date.now() + VOUCHER_LOCK_MS, Number(o.vch.until) || 0));
  o.cards = o.cards.filter(c => c && SPECIES[c.sp]);
  for (const c of o.cards) {
    c.oc = Math.max(0, Math.min(REFINE_MAX, c.oc || 0));
    c.ench = Math.max(0, Math.min(ENCH_MAX, Number(c.ench) || 0));
    const cap = RAR[SPECIES[c.sp].r].maxLv;
    if (c.lv > cap) { c.lv = cap; c.exp = 0; }
    if (c.ld && (!LEADERS[c.ld] || c.ld === 'none' || c.ld === SPECIES[c.sp].leader)) delete c.ld;   // c.ld = second leader skill slot
    if (c.ldRoll && !LEADERS[c.ldRoll]) delete c.ldRoll;
  }
  // unique uids, a fresh uid counter, decks without missing / duplicate / fodder entries
  const seenUid = new Set();
  o.cards = o.cards.filter(c => { if (!Number.isInteger(c.uid) || seenUid.has(c.uid)) return false; seenUid.add(c.uid); return true; });
  o.nextUid = Math.max(Number(o.nextUid) || 1, ...o.cards.map(c => c.uid + 1), 1);
  const byUid = new Map(o.cards.map(c => [c.uid, c]));
  o.decks = o.decks.slice(0, 3).map(d => [...new Set((d || []).filter(u => byUid.has(u) && !SPECIES[byUid.get(u).sp].fod))].slice(0, 5));
  if (o.arena) {
    const a = o.arena;
    a.def = [...new Set(a.def.filter(u => byUid.has(u) && !SPECIES[byUid.get(u).sp].fod))].slice(0, 5);
    a.glory = clampInt(a.glory, 0, GLORY_MAX); a.w = clampInt(a.w, 0, 1e9); a.l = clampInt(a.l, 0, 1e9);
    a.tk = clampInt(a.tk, 0, ARENA_TK_MAX); a.tkTs = clampInt(a.tkTs, 0, Date.now());
    a.log = a.log.map(cleanLogEntry).filter(Boolean).slice(0, ARENA_LOG);
  }
  try { o.exp = cleanExp(o.exp); } catch (e) { o.exp = null; }
  try { o.riv = cleanRiv(o.riv); } catch (e) { o.riv = null; }
  try { o.ev = cleanEv(o.ev); } catch (e) { o.ev = null; }
  try { o.bond = cleanBond(o.bond); } catch (e) { o.bond = {}; }
  try { o.patrol = cleanPatrol(o.patrol, o.cards); } catch (e) { o.patrol = null; }
  if (o.patrol) { const away = new Set(o.patrol.act.flatMap(a => a.cards)); o.decks = o.decks.map(d => d.filter(u => !away.has(u))); }
  while (o.decks.length < 3) o.decks.push([]);
  if (!(o.deck >= 0 && o.deck <= 2)) o.deck = 0;
  return o;
}
function loadLocal() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw);
    return validState(o) ? migrate(o) : null;
  } catch (e) { return null; }
}
let saveHooks = [];
function saveGame() {
  if (!S) return;
  S.savedAt = Date.now();
  const json = serialize();
  try { localStorage.setItem(SAVE_KEY, json); } catch (e) { /* storage unavailable */ }
  for (const fn of saveHooks) { try { fn(json); } catch (e) { } }
}
function exportCode() {
  const json = serialize();
  const b64 = btoa(unescape(encodeURIComponent(json)));
  return 'WB1-' + b64 + '-' + (hashStr(json) % 9973);
}
function importCode(code) {
  code = String(code || '').trim().replace(/\s+/g, '');
  const m = code.match(/^WB1-([A-Za-z0-9+/=]+)-(\d+)$/);
  if (!m) throw new Error('That does not look like a Wraithbinder save code.');
  let json;
  try { json = decodeURIComponent(escape(atob(m[1]))); } catch (e) { throw new Error('The save code is damaged. Copy it again in full.'); }
  if (String(hashStr(json) % 9973) !== m[2]) throw new Error('The save code failed its checksum. Copy it again in full.');
  const o = JSON.parse(json);
  if (!validState(o)) throw new Error('This save code is from an unknown version.');
  return migrate(o);
}

/* ---------- derived limits ---------- */
const maxStamina = () => 20 + S.rank + S.up.sta * 4;
const maxSP = () => 15 + S.up.sp * 2;
const deckCostMax = () => 24 + S.rank * 2 + S.up.cost * 4;
const rankNeed = r => Math.round(60 + 40 * Math.pow(r - 1, 1.35));

function syncStamina() {
  const max = maxStamina();
  const now = Date.now();
  if (S.sta >= max) { S.staTs = now; return; }
  const gained = Math.floor((now - S.staTs) / STA_MS);
  if (gained > 0) {
    S.sta = Math.min(max, S.sta + gained);
    S.staTs += gained * STA_MS;
    if (S.sta >= max) S.staTs = now;
  }
}
function staminaNow() { syncStamina(); return S.sta; }
function staminaNextMs() { syncStamina(); if (S.sta >= maxStamina()) return 0; return STA_MS - (Date.now() - S.staTs); }
function spendStamina(n) {
  if (S.settings.casual) return true;
  syncStamina();
  if (S.sta < n) return false;
  const wasFull = S.sta >= maxStamina();
  S.sta -= n;
  if (wasFull) S.staTs = Date.now();
  return true;
}
function refillStamina() { S.sta = Math.max(S.sta, maxStamina()); S.staTs = Date.now(); }

function syncRift() {
  const now = Date.now();
  if (S.rc >= RIFT_MAX) { S.rcTs = now; return; }
  const g = Math.floor((now - S.rcTs) / RIFT_MS);
  if (g > 0) { S.rc = Math.min(RIFT_MAX, S.rc + g); S.rcTs += g * RIFT_MS; if (S.rc >= RIFT_MAX) S.rcTs = now; }
}
function riftNextMs() { syncRift(); return S.rc >= RIFT_MAX ? 0 : RIFT_MS - (Date.now() - S.rcTs); }

/* ---------- cards ---------- */
function cardByUid(uid) { return S.cards.find(c => c.uid === uid); }
function addCard(sp, lv) {
  const cap = RAR[SPECIES[sp].r].maxLv;
  const c = { uid: S.nextUid++, sp, lv: Math.max(1, Math.min(cap, Math.round(lv || 1))), exp: 0, oc: 0, ench: 0, lock: false, nw: 1, t: Date.now() };
  S.cards.push(c);
  const first = S.seen[sp] !== 2;
  S.seen[sp] = 2;
  return { card: c, first };
}
// Bound / gifted cards: if the archive is full, the Wraith is released on the spot for Credits.
function bindCard(sp, lv, out) {
  if (S.cards.length >= CARD_CAP) {
    const v = releaseValue({ sp, lv: lv || 1 });
    S.cr += v;
    if (S.seen[sp] !== 2) S.seen[sp] = Math.max(S.seen[sp] || 0, 1);
    if (out) (out.overflow = out.overflow || []).push({ sp, cr: v });
    return null;
  }
  return addCard(sp, lv);
}
function markSeen(sp) { if (!S.seen[sp]) S.seen[sp] = 1; }
function inAnyDeck(uid) { return S.decks.some(d => d.includes(uid)); }
function activeDeckCards() { return S.decks[S.deck].map(cardByUid).filter(Boolean); }
function deckCost(uids) { return uids.map(cardByUid).filter(Boolean).reduce((a, c) => a + SPECIES[c.sp].cost, 0); }
function ownedSpeciesCount() { return Object.keys(S.seen).filter(k => S.seen[k] === 2).length; }

function addExpToCard(card, amount) {
  const cap = maxLevelOf(card);
  const before = card.lv;
  if (card.lv >= cap) return { gained: 0, before, after: card.lv };
  card.exp += Math.round(amount);
  while (card.lv < cap && card.exp >= expToNext(card.lv)) { card.exp -= expToNext(card.lv); card.lv++; }
  if (card.lv >= cap) card.exp = 0;
  if (S && S.stats) S.stats.maxLv = Math.max(S.stats.maxLv || 0, card.lv);
  return { gained: amount, before, after: card.lv };
}
function simulateExp(card, amount) {
  const c = { sp: card.sp, lv: card.lv, exp: card.exp, oc: card.oc };
  const cap = maxLevelOf(c);
  let exp = c.exp + amount, lv = c.lv, wasted = 0;
  while (lv < cap && exp >= expToNext(lv)) { exp -= expToNext(lv); lv++; }
  if (lv >= cap) { wasted = exp; exp = 0; }
  return { lv, exp, wasted, cap };
}

/* ---------- rewards ---------- */
function grant(r, out) {
  out = out || [];
  if (!r) return out;
  if (r.ae) { S.ae += r.ae; out.push({ k: 'ae', n: r.ae }); }
  if (r.bp) { S.bp += r.bp; out.push({ k: 'bp', n: r.bp }); }
  if (r.cr) { S.cr += r.cr; out.push({ k: 'cr', n: r.cr }); }
  if (r.items) for (const k in r.items) { S.items[k] = (S.items[k] || 0) + r.items[k]; out.push({ k: 'item', id: k, n: r.items[k] }); }
  if (r.card) {
    const res = bindCard(r.card, r.cardLv || 1);
    if (res) out.push({ k: 'card', card: res.card, first: res.first });
    else { const v = releaseValue({ sp: r.card, lv: r.cardLv || 1 }); out.push({ k: 'cr', n: v }); }
  }
  return out;
}

function addRankExp(n) {
  S.rankExp += n;
  let gained = 0;
  while (S.rankExp >= rankNeed(S.rank)) { S.rankExp -= rankNeed(S.rank); S.rank++; gained++; }
  if (gained) { S.pendingRank += gained; refillStamina(); }
  return gained;
}
function applyRankChoice(kind) {
  if (S.pendingRank <= 0) return false;
  if (!['sta', 'sp', 'cost'].includes(kind)) return false;
  S.up[kind]++;
  S.pendingRank--;
  if (kind === 'sta') refillStamina();
  return true;
}

/* ---------- quests ---------- */
const qid = (a, qi) => a + '-' + (qi + 1);
function questRec(a, qi) { return S.q[qid(a, qi)] || { c: 0, sh: 0 }; }
function areaCleared(a) { return questRec(a, 5).c > 0; }
function areasCleared() { let n = 0; for (const ar of AREAS) if (areaCleared(ar.id)) n++; return n; }
function areaUnlocked(a) { return a === 1 || areaCleared(a - 1); }
function questUnlocked(a, qi) { return areaUnlocked(a) && (qi === 0 || questRec(a, qi - 1).c > 0); }
function shardCount(mask) { return (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1); }
function areaShards(a) { let n = 0; for (let qi = 0; qi < 6; qi++) n += shardCount(questRec(a, qi).sh); return n; }
function totalShards() { return AREAS.reduce((t, ar) => t + areaShards(ar.id), 0); }
function nextQuest() {
  for (const ar of AREAS) for (let qi = 0; qi < 6; qi++) if (questRec(ar.id, qi).c === 0 && questUnlocked(ar.id, qi)) return { a: ar.id, qi };
  return null;
}
function questStamina(ar, qi) { return ar.sta + (qi === 5 ? 2 : 0); }
function questExp(ar, qi) { const g = (ar.id - 1) * 6 + qi + 1; return Math.round(25 + 12 * Math.pow(g, 1.45)); }

function questWaves(ar, qi) {
  const rec = questRec(ar.id, qi);
  const rng = mulberry32(hashStr(ar.id * 100 + qi) ^ Math.imul(rec.c + 1, 2654435761));
  const R = () => rng();
  const P = arr => arr[Math.floor(R() * arr.length)];
  const lvBase = ar.lv[0] + Math.round((ar.lv[1] - ar.lv[0]) * qi / 5);
  const lvOf = () => Math.max(1, lvBase + Math.floor(R() * 3) - 1);
  const D = ar.diff || 1; // Outer Rings: tougher enemies (HP ×D, ATK ×√D)
  const tough = e => (D > 1 ? Object.assign(e, e.boss ? { hpMul: Math.pow(D, 0.6), atkMul: Math.pow(D, 0.3) } : { hpMul: D, atkMul: Math.sqrt(D) }) : e);
  if (ar.id === 1 && qi === 0) {
    return [[{ sp: 'rustcrab', lv: 1 }, { sp: 'polyp', lv: 1 }], [{ sp: 'siltleech', lv: 2 }, { sp: 'sproutling', lv: 1 }]];
  }
  const boss = qi === 5;
  const nWaves = boss ? 3 : (qi < 2 ? 3 : (R() < 0.5 ? 3 : 4));
  const waves = [];
  for (let w = 0; w < nWaves; w++) {
    if (boss && w === nWaves - 1) {
      const wave = [];
      if (ar.minions[0]) wave.push({ sp: ar.minions[0], lv: Math.max(1, ar.bossLv - 3), minion: true });
      wave.push({ sp: ar.boss, lv: ar.bossLv, boss: true });
      if (ar.minions[1] && ar.id >= 3) wave.push({ sp: ar.minions[1], lv: Math.max(1, ar.bossLv - 3), minion: true });
      waves.push(wave.map(tough));
      continue;
    }
    const maxN = qi === 0 ? 2 : 3;
    const n = Math.max(1, Math.min(3, 1 + Math.floor(R() * maxN) + (w === nWaves - 1 ? 1 : 0)));
    const wave = [];
    for (let k = 0; k < Math.min(3, n); k++) wave.push({ sp: P(ar.pool), lv: lvOf() });
    if (ar.rare.length && R() < 0.12 + qi * 0.02) wave[Math.floor(R() * wave.length)] = { sp: P(ar.rare), lv: lvBase + 1, rare: true };
    waves.push(wave.map(tough));
  }
  return waves;
}

/* ---------- allies ---------- */
function allyCard(a) {
  const evolved = S.rank >= 18 && a.w[1];
  const sp = evolved ? a.w[1] : a.w[0];
  const cap = RAR[SPECIES[sp].r].maxLv;
  const lv = clamp(Math.round(3 + S.rank * 1.7), 1, cap);
  return { sp, lv, oc: 0, ench: 0, allyId: a.id, allyName: a.name };
}
function unlockedAllies() {
  const cleared = areasCleared();
  return ALLIES.filter(a => a.unlock <= cleared + 1);
}
function allyReady(a) { return !S.allyCd[a.id] || S.allyCd[a.id] <= Date.now(); }
function offeredAllies() {
  const list = unlockedAllies();
  const rng = mulberry32(hashStr('offer' + Math.floor(Date.now() / 600000) + S.rank));
  const arr = list.slice().sort(() => rng() - 0.5);
  return arr.slice(0, 3);
}
function supportList(excludeId) {
  return unlockedAllies().filter(a => a.id !== excludeId).map(a => {
    const c = allyCard(a);
    return { name: a.name, el: SPECIES[c.sp].el, power: 30 + S.rank * 14 };
  });
}

/* ---------- battle preparation ---------- */
function prepareQuest(aid, qi, allyId) {
  const ar = AREAS.find(x => x.id === aid);
  const cards = activeDeckCards();
  if (!cards.length) return { err: 'Your active deck is empty. Add a Wraith in the Deck screen.' };
  if (S.cards.length >= CARD_CAP) return { err: `Your archive is full (${CARD_CAP} cards). Fuse or release some Wraiths first.` };
  if (deckCost(S.decks[S.deck]) > deckCostMax()) return { err: 'Your deck is over the cost limit. Remove a Wraith or rank up.' };
  const cost = questStamina(ar, qi);
  if (!spendStamina(cost)) return { err: `Not enough stamina. You need ${cost}.`, stamina: true };
  const ally = allyId ? ALLIES.find(a => a.id === allyId) : null;
  if (ally) { S.allyCd[ally.id] = Date.now() + ALLY_CD_MS; S.stats.allies++; }
  const waves = questWaves(ar, qi);
  for (const w of waves) for (const e of w) markSeen(e.sp);
  const b = createBattle({
    kind: 'quest', title: qid(aid, qi) + ' · ' + ar.quests[qi], cards, ally: ally ? allyCard(ally) : null,
    waves, spMax: maxSP(), support: supportList(ally && ally.id), bg: ar.bg,
    meta: { aid, qi, allyId: ally ? ally.id : null, stamina: cost },
  });
  S.stats.battles++;
  saveGame();
  return { b };
}

const OPS = {
  nest: {
    name: 'Cocoon Nest', desc: 'Cocoons gather here. Defeat them before they flee and bind them as fusion fodder.',
    tiers: [{ n: 'Shallow Nest', lv: 8, sta: 6, gold: 0.1, prism: 0 }, { n: 'Deep Nest', lv: 24, sta: 10, gold: 0.18, prism: 0.03 }, { n: "Queen's Nest", lv: 42, sta: 14, gold: 0.28, prism: 0.08 },
      { n: 'Ancient Nest', lv: 75, sta: 18, gold: 0.4, prism: 0.15 }],
  },
  vault: {
    name: 'Helix Vault', desc: 'Sealed vaults guarded by Wraiths of one element. Clear them for evolution catalysts.',
    tiers: [{ n: 'Outer Vault', lv: 12, sta: 6, cat: 2, serum: 0 }, { n: 'Inner Vault', lv: 28, sta: 10, cat: 4, serum: 0.3 }, { n: 'Core Vault', lv: 46, sta: 14, cat: 6, serum: 0.7 },
      { n: 'Abyss Vault', lv: 80, sta: 18, cat: 8, serum: 1, code: 0.2 }],
  },
  library: {
    name: 'Sunken Library', desc: 'A flooded Consortium library. Its psionic guardians hoard Myth Tomes, which enchant a Wraith\'s stats.',
    tiers: [{ n: 'Reading Room', lv: 14, sta: 6, tomes: [1, 2] }, { n: 'Restricted Stacks', lv: 34, sta: 10, tomes: [2, 3] },
      { n: 'Forbidden Vault', lv: 60, sta: 14, tomes: [3, 5], codex: 0.15 }, { n: 'Abyssal Index', lv: 95, sta: 18, tomes: [5, 7], codex: 0.45 }],
  },
};
const OPS_BG = { nest: 'metro', vault: 'core', library: 'cathedral' };
function opsUnlocked() { return areaCleared(1); }
function riftUnlocked() { return areaCleared(2); }

function prepareOps(kind, tier, allyId) {
  const op = OPS[kind], t = op.tiers[tier];
  const cards = activeDeckCards();
  if (!cards.length) return { err: 'Your active deck is empty.' };
  if (S.cards.length >= CARD_CAP) return { err: `Your archive is full (${CARD_CAP} cards).` };
  if (deckCost(S.decks[S.deck]) > deckCostMax()) return { err: 'Your deck is over the cost limit.' };
  if (!spendStamina(t.sta)) return { err: `Not enough stamina. You need ${t.sta}.`, stamina: true };
  const ally = allyId ? ALLIES.find(a => a.id === allyId) : null;
  if (ally) { S.allyCd[ally.id] = Date.now() + ALLY_CD_MS; S.stats.allies++; }
  const waves = [];
  if (kind === 'nest') {
    const els = ['cocoon_blaze', 'cocoon_tide', 'cocoon_grove', 'cocoon_radiant', 'cocoon_umbral'];
    for (let w = 0; w < 3; w++) {
      const wave = [];
      const n = 2 + (rnd() < 0.5 ? 1 : 0);
      for (let k = 0; k < n; k++) {
        let sp = pick(els);
        if (rnd() < t.gold) sp = 'cocoon_gold';
        if (w === 2 && rnd() < t.prism) sp = 'cocoon_prism';
        wave.push({ sp, lv: t.lv, flee: 3, hpMul: 0.9, atkMul: 0.6 });
      }
      waves.push(wave);
    }
  } else if (kind === 'library') {
    const maxR = tier === 0 ? 2 : tier === 1 ? 3 : 4;
    const pool = SPECIES_LIST.filter(s => !s.boss && !s.raid && !s.event && !s.fod && ['mage', 'spirit', 'moth', 'jelly'].includes(s.arche) && s.r <= maxR).map(s => s.key);
    const keepers = SPECIES_LIST.filter(s => !s.boss && !s.raid && !s.event && s.arche === 'mage' && s.r === Math.min(4, maxR + 1)).map(s => s.key);
    for (let w = 0; w < 3; w++) {
      const wave = [];
      const n = 2 + (w === 2 ? 1 : 0);
      for (let k = 0; k < n; k++) wave.push({ sp: pick(pool), lv: t.lv + rint(-1, 1) });
      if (w === 2 && keepers.length) wave[1] = { sp: pick(keepers), lv: t.lv + 3, hpMul: 1.6 };
      waves.push(wave);
    }
  } else {
    const el = vaultElement();
    const pool = SPECIES_LIST.filter(s => !s.boss && !s.raid && !s.event && !s.fod && (el === 'all' || s.el === el) && s.r <= (tier === 0 ? 2 : tier === 1 ? 3 : 4)).map(s => s.key);
    for (let w = 0; w < 3; w++) {
      const wave = [];
      const n = 2 + (w === 2 ? 1 : 0);
      for (let k = 0; k < n; k++) wave.push({ sp: pick(pool), lv: t.lv + rint(-1, 1) });
      waves.push(wave);
    }
  }
  for (const w of waves) for (const e of w) markSeen(e.sp);
  const b = createBattle({
    kind: 'ops', title: op.name + ' · ' + t.n, cards, ally: ally ? allyCard(ally) : null, waves, spMax: maxSP(),
    support: supportList(ally && ally.id), bg: OPS_BG[kind] || 'core', meta: { ops: kind, tier, allyId: ally ? ally.id : null, stamina: t.sta },
  });
  S.stats.battles++;
  saveGame();
  return { b };
}

/* ---------- Anomaly Rift ---------- */
function riftState() {
  const wk = weekIndex();
  if (!S.rift || S.rift.wk !== wk) S.rift = { wk, idx: ((wk % RAIDS.length) + RAIDS.length) % RAIDS.length, stage: 1, hp: null, ms: 0, kills: 0, best: 0 };
  const def = RAIDS[S.rift.idx];
  const lv = def.lv + 6 * (S.rift.stage - 1);
  const hpMax = Math.round(statsOf(def.sp, lv, 0).hp * def.hp * (1 + 0.35 * (S.rift.stage - 1)));
  if (S.rift.hp == null || S.rift.hp > hpMax) S.rift.hp = hpMax;
  return { def, lv, hpMax, hp: S.rift.hp, stage: S.rift.stage, ms: S.rift.ms };
}
const RIFT_MILESTONES = [
  { at: 0.25, r: { bp: 150 } },
  { at: 0.5, r: { cr: 3000, items: { serum: 1, tome: 3 } } },
  { at: 0.75, r: { ae: 3 } },
];
function prepareRift(allyId) {
  syncRift();
  if (S.rc <= 0) return { err: 'No Rift charges left. One recharges every 30 minutes.' };
  const cards = activeDeckCards();
  if (!cards.length) return { err: 'Your active deck is empty.' };
  if (deckCost(S.decks[S.deck]) > deckCostMax()) return { err: 'Your deck is over the cost limit.' };
  const rs = riftState();
  if (S.rc >= RIFT_MAX) S.rcTs = Date.now();
  S.rc--;
  const ally = allyId ? ALLIES.find(a => a.id === allyId) : null;
  if (ally) { S.allyCd[ally.id] = Date.now() + ALLY_CD_MS; S.stats.allies++; }
  markSeen(rs.def.sp);
  const b = createBattle({
    kind: 'rift', title: 'Anomaly Rift · ' + rs.def.title, cards, ally: ally ? allyCard(ally) : null,
    waves: [[{ sp: rs.def.sp, lv: rs.lv, raid: true, raidHp: rs.hp, raidHpMax: rs.hpMax }]], spMax: maxSP(),
    support: supportList(ally && ally.id), turnLimit: 6, bg: 'rift', meta: { rift: true, allyId: ally ? ally.id : null, hpStart: rs.hp, hpMax: rs.hpMax },
  });
  S.stats.battles++;
  saveGame();
  return { b };
}

/* ---------- battle results ---------- */
function bindChance(r) { return [0, 0.08, 0.06, 0.04, 0.02, 0.01][r] || 0.02; }

function finishBattle(b) {
  const out = { win: b.over === 'win', rewards: [], cards: [], exp: [], shards: null, first: false, rank: 0, logs: [], kind: b.kind, title: b.title };
  // stats from battle
  S.stats.skills += b.stats.skills;
  S.stats.maxChain = Math.max(S.stats.maxChain, b.stats.maxChain);
  S.stats.maxHit = Math.max(S.stats.maxHit, b.stats.maxHit);
  S.stats.reorders += b.stats.reorders;
  S.stats.supports += b.stats.supports;
  S.stats.kills += b.stats.kills;
  if (b.stats.fullChorus) S.stats.fullChorus = 1;
  S.stats.reactions += b.stats.reactions || 0;
  S.stats.resonances = Math.max(S.stats.resonances, (b.reso || []).length);
  const bpSupport = b.stats.supports * 5 + (b.meta.allyId ? 20 : 0);
  if ((b.over === 'win' || b.kind === 'rift') && b.kind !== 'duel') bondFight(b, out);
  if (b.kind === 'rift') return finishRift(b, out, bpSupport);
  if (b.kind === 'arena') return finishArena(b, out);
  if (b.kind === 'exp') return finishExpedition(b, out);
  if (b.kind === 'rival') return finishRival(b, out);
  if (b.kind === 'duel') return finishDuel(b, out);
  if (!out.win) { if (bpSupport) grant({ bp: bpSupport }, out.rewards); saveGame(); return out; }
  S.stats.wins++;
  let credits = 0;
  for (const k of b.kills) credits += (4 + k.lv * 2) * (k.boss ? 10 : 1);
  const deck = activeDeckCards();
  if (b.kind === 'quest') {
    const { aid, qi } = b.meta;
    const ar = AREAS.find(x => x.id === aid);
    const key = qid(aid, qi);
    const rec = S.q[key] || { c: 0, sh: 0 };
    out.first = rec.c === 0;
    rec.c++;
    credits += 40 * aid + 20 * qi;
    // memory shards
    const before = rec.sh;
    let found = 0;
    for (let s = 0; s < 3; s++) if (!(rec.sh & (1 << s)) && rnd() < 0.45) { rec.sh |= 1 << s; found++; }
    if (out.first && rec.sh === before) { for (let s = 0; s < 3; s++) if (!(rec.sh & (1 << s))) { rec.sh |= 1 << s; break; } }
    S.q[key] = rec;
    const completed = shardCount(rec.sh) === 3 && shardCount(before) < 3;
    out.shards = { before, after: rec.sh, completed };
    if (completed) grant({ ae: 2 }, out.rewards);
    // newly unlocked logs
    const shardsNow = areaShards(aid);
    const shardsBefore = shardsNow - (shardCount(rec.sh) - shardCount(before));
    [6, 12, 18].forEach((th, i) => { if (shardsBefore < th && shardsNow >= th) out.logs.push({ aid, i }); });
    // first clear
    if (out.first) {
      if (qi === 5) {
        const items = {}; items['cat_' + ar.el] = 4;
        if (aid >= 2) items.serum = 1;
        if (aid >= 3) items.code = 1;
        grant({ ae: 5, items }, out.rewards);
      } else grant({ ae: 3 }, out.rewards);
    }
    // exp & rank
    const xp = questExp(ar, qi);
    for (const c of deck) { const r = addExpToCard(c, xp); out.exp.push({ uid: c.uid, ...r }); }
    out.rank = addRankExp(b.meta.stamina * 12 + 10);
    out.rankExp = b.meta.stamina * 12 + 10;
    // Myth Tomes
    const tomes = (rnd() < 0.12 + 0.02 * qi ? 1 : 0) + (qi === 5 && out.first ? 2 : 0) + (aid >= 8 && rnd() < 0.5 ? 1 : 0) + (out.first && qi === 5 && aid >= 8 ? 5 : 0);
    if (tomes) grant({ items: { tome: tomes } }, out.rewards);
    if (qi === 5 && aid >= 8 && (out.first || rnd() < 0.2)) grant({ items: { codex: 1 } }, out.rewards);
    // catalysts
    const catEl = ar.id === 7 ? pick(EL_KEYS) : ar.el;
    if (rnd() < 0.4 || qi === 5) { const it = {}; it['cat_' + catEl] = qi === 5 ? 2 : 1; grant({ items: it }, out.rewards); }
    // binds
    let binds = 0;
    for (const k of b.kills) {
      if (k.boss) {
        if (out.first || rnd() < 0.08) { const r = bindCard(k.sp, Math.round(k.lv * 0.6), out); if (r) out.cards.push(r); }
        continue;
      }
      if (binds < 2 && rnd() < bindChance(k.r)) { binds++; const r = bindCard(k.sp, Math.round(k.lv * 0.5), out); if (r) out.cards.push(r); }
    }
    if (out.first && qi === 5) S.story.areas[aid] = Math.max(S.story.areas[aid] || 0, 2);
  } else if (b.kind === 'ops') {
    S.stats.ops++;
    const op = OPS[b.meta.ops], t = op.tiers[b.meta.tier];
    credits += 150 * (b.meta.tier + 1);
    const xp = Math.round(120 + 260 * b.meta.tier * b.meta.tier + 180 * b.meta.tier);
    for (const c of deck) { const r = addExpToCard(c, xp); out.exp.push({ uid: c.uid, ...r }); }
    out.rank = addRankExp(b.meta.stamina * 12 + 10);
    out.rankExp = b.meta.stamina * 12 + 10;
    if (b.meta.ops === 'nest') {
      for (const k of b.kills) {
        const s = SPECIES[k.sp];
        if (s.uni || rnd() < 0.5) { const r = bindCard(k.sp, 1, out); if (r) out.cards.push(r); }
      }
    } else if (b.meta.ops === 'library') {
      S.stats.library++;
      const items = { tome: rint(t.tomes[0], t.tomes[1]) };
      if (t.codex && rnd() < t.codex) items.codex = 1;
      grant({ items }, out.rewards);
    } else {
      const el = vaultElement();
      const items = {};
      for (let i = 0; i < t.cat; i++) { const e = el === 'all' ? pick(EL_KEYS) : el; items['cat_' + e] = (items['cat_' + e] || 0) + 1; }
      if (rnd() < t.serum) items.serum = 1;
      if (t.code && rnd() < t.code) items.code = 1;
      grant({ items }, out.rewards);
    }
  }
  else if (b.kind === 'event') {
    const xp = Math.round(60 + b.meta.lv * 22 * (b.meta.tier != null ? 1.6 : 1));
    for (const c of deck) { const r = addExpToCard(c, xp); out.exp.push({ uid: c.uid, ...r }); }
    out.rankExp = b.meta.stamina * 12 + 10;
    out.rank = addRankExp(out.rankExp);
    finishEvent(b, out);
  }
  grant({ cr: Math.round(credits), bp: bpSupport }, out.rewards);
  saveGame();
  return out;
}

function finishRift(b, out, bpSupport) {
  const rs = riftState();
  const boss = b.enemies[0];
  const dealt = Math.max(0, b.meta.hpStart - boss.hp);
  out.riftDamage = dealt;
  S.rift.best = Math.max(S.rift.best || 0, dealt);
  recordRiftScore(dealt, boss.hp <= 0);
  S.rift.hp = boss.hp;
  const frac = 1 - boss.hp / rs.hpMax;
  RIFT_MILESTONES.forEach((m, i) => {
    if (frac >= m.at && !(S.rift.ms & (1 << i))) { S.rift.ms |= 1 << i; grant(m.r, out.rewards); out.milestone = true; }
  });
  const xp = 200 + rs.lv * 12;
  for (const c of activeDeckCards()) { const r = addExpToCard(c, xp); out.exp.push({ uid: c.uid, ...r }); }
  if (boss.hp <= 0) {
    out.win = true;
    out.riftKill = true;
    S.stats.wins++;
    S.stats.rifts++;
    const firstKill = !S.rift.kills;
    S.rift.kills++;
    grant({ ae: 8, items: { code: 1, codex: S.rift.stage >= 2 ? 1 : 0 } }, out.rewards);
    if (firstKill || rnd() < 0.35) { const r = bindCard(rs.def.sp, 1, out); if (r) out.cards.push(r); }
    S.rift.stage++;
    S.rift.hp = null;
    S.rift.ms = 0;
  } else out.win = false;
  grant({ cr: Math.round(dealt / 12) + 200, bp: bpSupport }, out.rewards);
  saveGame();
  return out;
}

/* ---------- social boards: what this player shares (the shared db itself lives in social.js) ---------- */
const SOCIAL_V = 1;
// ranking weeks are global: they start Monday 00:00 UTC for everyone, whatever their clock's time zone
function utcWeek(t) { return Math.floor((Math.floor((t == null ? Date.now() : t) / 86400000) + 3) / 7); }
function utcWeekLeftMs(t) { t = t == null ? Date.now() : t; return ((utcWeek(t) + 1) * 7 - 3) * 86400000 - t; }
function lbState() {
  const wk = utcWeek();
  if (!S.lb || S.lb.wk !== wk) S.lb = { wk, dmg: 0, best: 0, runs: 0, kills: 0 };
  return S.lb;
}
function recordRiftScore(dealt, killed) {
  const l = lbState();
  dealt = Math.max(0, Math.round(dealt) || 0);
  l.dmg += dealt;
  l.best = Math.max(l.best, dealt);
  l.runs++;
  if (killed) l.kills++;
}
function topCards(n) {
  return S.cards.filter(c => !SPECIES[c.sp].fod).sort((a, b) => powerOf(b) - powerOf(a) || b.lv - a.lv).slice(0, n);
}
function packCard(c) {
  const o = { sp: c.sp, lv: c.lv, oc: c.oc || 0, ench: c.ench || 0 };
  if (c.ld) o.ld = c.ld;
  const b = bondTierOf(c);
  if (b) o.b = b;
  return o;
}
// the player's public showcase + weekly Rift tally, as stored at players/<id>
function socialDoc() {
  const l = lbState();
  const lead = activeDeckCards()[0];
  return {
    v: SOCIAL_V, name: cleanName(S.name), rank: S.rank, coll: ownedSpeciesCount(), cards: S.cards.length, lead: lead ? lead.sp : '',
    top: topCards(5).map(packCard), wins: S.stats.wins,
    rwk: l.wk, rdmg: l.dmg, rbest: l.best, rruns: l.runs, rkills: l.kills,
    ...arenaDoc(), ...expDoc(), rv: S.riv ? S.riv.n : 0,
  };
}
// everything read from the shared store is someone else's input: clamp it into shapes this game can draw
const clampInt = (v, a, b) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a; };
function cleanName(n) { return String(n == null ? '' : n).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 16) || 'Binder'; }
const ownKey = (obj, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(obj, k);   // never trust '__proto__' & co.
function cleanCard(o) {
  if (!o || typeof o !== 'object' || !ownKey(SPECIES, o.sp)) return null;
  const s = SPECIES[o.sp];
  if (!s || s.fod) return null;
  const c = { sp: s.key, lv: clampInt(o.lv, 1, RAR[s.r].maxLv), oc: clampInt(o.oc, 0, REFINE_MAX), ench: clampInt(o.ench, 0, ENCH_MAX) };
  if (ownKey(LEADERS, o.ld) && o.ld !== 'none' && o.ld !== s.leader) c.ld = o.ld;
  if (o.b && ownKey(BOND_TALES, s.key)) c.b = clampInt(o.b, 0, 3);
  return c;
}
function cleanProfile(id, d) {
  if (!d || typeof d !== 'object') return null;
  const top = Array.isArray(d.top) ? d.top.slice(0, 5).map(cleanCard).filter(Boolean) : [];
  const rdmg = clampInt(d.rdmg, 0, 1e13), rruns = clampInt(d.rruns, 0, 1e6);
  const def = Array.isArray(d.def) ? d.def.slice(0, 5).map(cleanCard).filter(Boolean) : [];
  return {
    id: String(id), name: cleanName(d.name), rank: clampInt(d.rank, 1, 9999), coll: clampInt(d.coll, 0, SPECIES_LIST.length),
    cards: clampInt(d.cards, 0, CARD_CAP), lead: ownKey(SPECIES, d.lead) && !SPECIES[d.lead].fod ? d.lead : '', top, wins: clampInt(d.wins, 0, 1e9),
    rwk: clampInt(d.rwk, 0, 1e7), rdmg, rbest: clampInt(d.rbest, 0, rdmg), rruns, rkills: clampInt(d.rkills, 0, rruns), at: clampInt(d.at, 0, 1e14),
    def, dpow: teamPower(def), glory: d.glory == null ? GLORY0 : clampInt(d.glory, 0, GLORY_MAX), aw: clampInt(d.aw, 0, 1e9), al: clampInt(d.al, 0, 1e9),
    rv: clampInt(d.rv, 0, RUNGS), xwk: clampInt(d.xwk, 0, 1e7), xs: clampInt(d.xs, 0, 1e7), xt: clampInt(d.xt, 0, EXP_THREAT_MAX), xf: clampInt(d.xf, 0, EXP_FLOORS),
    xteam: Array.isArray(d.xteam) ? d.xteam.slice(0, 5).filter(k => ownKey(SPECIES, k) && !SPECIES[k].fod) : [],
    log: Array.isArray(d.log) ? d.log.slice(0, ARENA_LOG).map(cleanLogEntry).filter(Boolean) : [],
  };
}
// weekly ranking from cleaned profiles: this week's entries only, most damage first
function rankBoard(list, wk) {
  return list.filter(p => p && p.rwk === wk && p.rdmg > 0).sort((a, b) => b.rdmg - a.rdmg || b.rbest - a.rbest || a.at - b.at);
}

const rankExpedition = (list, wk) => list.filter(p => p && p.xwk === wk && p.xs > 0).sort((a, b) => b.xs - a.xs || b.xt - a.xt || a.at - b.at);

/* ---------- Arena: asynchronous PvP against other players' uploaded defense formations ---------- */
const ARENA_TK_MAX = 5;
const ARENA_TK_MS = 2 * 3600000;    // one ticket every 2 hours
const ARENA_TURNS = 12;
const ARENA_SP = 20;                 // everyone fights with the same SP gauge, so rank-ups do not decide PvP
const ARENA_LOG = 15;
const GLORY0 = 1000, GLORY_MAX = 9999;
const ARENA_WIN = { cr: 1500, bp: 40 }, ARENA_LOSS = { cr: 300 };
function arenaState() {
  if (!S.arena) S.arena = { def: [], glory: GLORY0, w: 0, l: 0, log: [], tk: ARENA_TK_MAX, tkTs: Date.now(), up: 0 };
  return S.arena;
}
function syncArena() {
  const a = arenaState(), now = Date.now();
  if (a.tk >= ARENA_TK_MAX) { a.tkTs = now; return; }
  const g = Math.floor((now - a.tkTs) / ARENA_TK_MS);
  if (g > 0) { a.tk = Math.min(ARENA_TK_MAX, a.tk + g); a.tkTs += g * ARENA_TK_MS; if (a.tk >= ARENA_TK_MAX) a.tkTs = now; }
}
function arenaNextMs() { syncArena(); const a = arenaState(); return a.tk >= ARENA_TK_MAX ? 0 : ARENA_TK_MS - (Date.now() - a.tkTs); }
function defenseCards() { return arenaState().def.map(cardByUid).filter(c => c && !SPECIES[c.sp].fod); }
function teamPower(cards) { return cards.reduce((t, c) => t + powerOf(c), 0); }
// upload a formation as this player's Arena defense (the cards stay linked, so it grows as they level up)
function setDefense(di) {
  const d = (S.decks[di] || []).filter(u => cardByUid(u));
  if (!d.length) return { err: 'That formation is empty.' };
  const a = arenaState();
  a.def = d.slice(0, 5);
  a.up = Date.now();
  saveGame();
  return { n: a.def.length, pow: teamPower(defenseCards()) };
}
function arenaDoc() {
  const a = arenaState(), def = defenseCards();
  return { def: def.map(packCard), dpow: teamPower(def), glory: a.glory, aw: a.w, al: a.l, log: a.log.slice(0, ARENA_LOG) };
}
function cleanLogEntry(e) {
  if (!e || typeof e !== 'object' || typeof e.d !== 'string' || !/^[A-Za-z0-9_\-.~:@+]{1,80}$/.test(e.d)) return null;
  return { d: e.d, w: e.w ? 1 : 0, t: clampInt(e.t, 0, 1e14), g: clampInt(e.g, -64, 64) };
}
// the defender's formation as enemies: real card stats with their leader skills and Resonance applied, like buildTeam does
const arenaWave = def => enemyFormation(def);
function gloryDelta(mine, theirs, won) {
  const expect = 1 / (1 + Math.pow(10, (theirs - mine) / 400));
  return Math.round(32 * ((won ? 1 : 0) - expect));
}
// opp: a cleaned profile (cleanProfile) with a defense formation
function prepareArena(opp) {
  syncArena();
  const a = arenaState();
  if (a.tk <= 0) return { err: 'No Arena tickets left. One recharges every 2 hours.' };
  if (!opp || !opp.def || !opp.def.length) return { err: 'That Binder has no defense formation.' };
  const cards = activeDeckCards();
  if (!cards.length) return { err: 'Your active deck is empty.' };
  if (deckCost(S.decks[S.deck]) > deckCostMax()) return { err: 'Your deck is over the cost limit.' };
  if (a.tk >= ARENA_TK_MAX) a.tkTs = Date.now();
  a.tk--;
  for (const c of opp.def) markSeen(c.sp);
  const b = createBattle({
    kind: 'arena', title: 'Arena · ' + cleanName(opp.name), cards, ally: null, waves: [arenaWave(opp.def)], spMax: ARENA_SP,
    support: [], turnLimit: ARENA_TURNS, bg: 'spire', meta: { arena: true, opp: { id: opp.id, name: cleanName(opp.name), glory: opp.glory, pow: opp.dpow } },
  });
  S.stats.battles++;
  saveGame();
  return { b };
}
function finishArena(b, out) {
  const a = arenaState(), o = b.meta.opp;
  const won = b.over === 'win';
  out.win = won;
  const d = gloryDelta(a.glory, o.glory, won);
  a.glory = clampInt(a.glory + d, 0, GLORY_MAX);
  out.glory = d;
  out.gloryNow = a.glory;
  if (won) { a.w++; S.stats.wins++; grant(ARENA_WIN, out.rewards); }
  else { a.l++; grant(ARENA_LOSS, out.rewards); }
  a.log.unshift({ d: o.id, w: won ? 1 : 0, t: Date.now(), g: d });
  a.log = a.log.slice(0, ARENA_LOG);
  saveGame();
  return out;
}

/* ---------- summons ---------- */
const SUMMON = {
  signal: { name: 'Signal Summon', cur: 'bp', one: 100, ten: 1000, rates: [[1, 55], [2, 35], [3, 9], [4, 1]] },
  prime: { name: 'Prime Summon', cur: 'ae', one: 5, ten: 45, rates: [[3, 85], [4, 13.5], [5, 1.5]] },
};
function summonPool(kind, r) {
  return SPECIES_LIST.filter(s => s.r === r && !s.boss && !s.raid && !s.event && (kind === 'signal' ? !s.uni : !s.fod));
}
function rollRarity(kind) {
  const rates = SUMMON[kind].rates;
  let tot = rates.reduce((a, x) => a + x[1], 0), r = rnd() * tot;
  for (const [rar, w] of rates) { r -= w; if (r <= 0) return rar; }
  return rates[0][0];
}
function rollSpecies(kind, r) {
  const pool = summonPool(kind, r);
  const feat = featuredElement();
  const weights = pool.map(s => (s.fod ? 0.6 : 1) * (kind === 'prime' && s.el === feat ? 2 : 1));
  let tot = weights.reduce((a, b) => a + b, 0), x = rnd() * tot;
  for (let i = 0; i < pool.length; i++) { x -= weights[i]; if (x <= 0) return pool[i].key; }
  return pool[pool.length - 1].key;
}
function freeSummonReady() { return S.daily.date !== todayKey() || !S.daily.free; }
function doSummon(kind, count, free) {
  const def = SUMMON[kind];
  if (S.cards.length + count > CARD_CAP) return { err: `Your archive would exceed ${CARD_CAP} cards. Fuse or release some first.` };
  if (free) {
    if (kind !== 'signal' || count !== 1 || !freeSummonReady()) return { err: 'The free summon is already used today.' };
    S.daily = { date: todayKey(), free: true };
  } else {
    const cost = count === 10 ? def.ten : def.one * count;
    if (S[def.cur] < cost) return { err: def.cur === 'ae' ? `You need ${cost} Aether.` : `You need ${cost} Bond Points.` };
    S[def.cur] -= cost;
  }
  const results = [];
  for (let i = 0; i < count; i++) {
    let r = rollRarity(kind);
    if (count === 10 && i === 9) {
      const floor = kind === 'prime' ? 4 : 3;
      if (!results.some(x => SPECIES[x.card.sp].r >= floor)) r = Math.max(r, floor);
    }
    results.push(addCard(rollSpecies(kind, r), 1));
  }
  S.stats.summons += count;
  saveGame();
  return { results };
}

/* ---------- fusion / refine / enchant / evolution / release ---------- */
// Each duplicate fused into the same Wraith raises its grade by 1 (plus the duplicate's own grade).
function fuseGradeGain(base, mats) {
  if (SPECIES[base.sp].fod) return 0;
  const g = mats.filter(m => m.sp === base.sp).reduce((a, m) => a + 1 + (m.oc || 0), 0);
  return Math.max(0, Math.min(g, REFINE_MAX - (base.oc || 0)));
}
const refineCost = (card, steps) => { let c = 0; for (let i = 0; i < (steps || 1); i++) c += 2500 * ((card.oc || 0) + i + 1); return c; };
function fuseCost(base, mats) {
  const gain = fuseGradeGain(base, mats);
  return mats.reduce((a, m) => a + 60 * SPECIES[m.sp].r, 0) + base.lv * 12 + (gain ? refineCost(base, gain) : 0);
}
function fuseExp(base, mats) {
  let exp = 0;
  const bel = SPECIES[base.sp].el;
  for (const m of mats) {
    const s = SPECIES[m.sp];
    exp += fodderValue(m) * ((s.uni || s.el === bel) ? 1.5 : 1);
  }
  return Math.round(exp);
}
function canUseAsMaterial(c, baseUid) { return c.uid !== baseUid && !c.lock && !inAnyDeck(c.uid) && !onPatrol(c.uid); }
function fuseUseful(base) { return base.lv < maxLevelOf(base) || ((base.oc || 0) < REFINE_MAX && !SPECIES[base.sp].fod); }
function doFuse(baseUid, matUids) {
  const base = cardByUid(baseUid);
  if (!base) return { err: 'Choose a base Wraith first.' };
  const mats = matUids.map(cardByUid).filter(Boolean);
  if (!mats.length) return { err: 'Choose at least one material.' };
  if (mats.some(m => !canUseAsMaterial(m, baseUid))) return { err: 'Locked or deployed Wraiths cannot be used as material.' };
  const gain = fuseGradeGain(base, mats);
  if (base.lv >= maxLevelOf(base) && !gain) return { err: 'This Wraith is already at its level cap. Fuse a duplicate to refine it instead.' };
  const cost = fuseCost(base, mats);
  if (S.cr < cost) return { err: `You need ${fmt(cost)} Credits.` };
  const exp = fuseExp(base, mats);
  S.cr -= cost;
  const ids = new Set(mats.map(m => m.uid));
  S.cards = S.cards.filter(c => !ids.has(c.uid));
  const res = addExpToCard(base, exp);
  const gradeBefore = base.oc || 0;
  if (gain) {
    base.oc = gradeBefore + gain;
    S.stats.overclocks += gain;
    S.stats.maxGrade = Math.max(S.stats.maxGrade || 0, base.oc);
  }
  S.stats.fusions++;
  saveGame();
  return { exp, cost, ...res, gradeBefore, gradeAfter: base.oc || 0 };
}
function refineOptions(card) {
  return S.cards.filter(c => c.sp === card.sp && c.uid !== card.uid && !c.lock && !inAnyDeck(c.uid) && !onPatrol(c.uid));
}
const overclockOptions = refineOptions;
function doRefine(uid, dupUid) {
  const card = cardByUid(uid);
  if (!card) return { err: 'That Wraith is gone.' };
  if (SPECIES[card.sp].fod) return { err: 'Cocoons cannot be refined.' };
  if ((card.oc || 0) >= REFINE_MAX) return { err: `This Wraith is already at +${REFINE_MAX}.` };
  const cost = refineCost(card);
  if (S.cr < cost) return { err: `You need ${fmt(cost)} Credits.` };
  let bonus = 0;
  if (dupUid) {
    const d = cardByUid(dupUid);
    if (!d || d.sp !== card.sp || !canUseAsMaterial(d, uid)) return { err: 'That duplicate cannot be used.' };
    bonus = d.oc || 0;
    S.cards = S.cards.filter(c => c.uid !== dupUid);
  } else {
    if ((S.items.chip || 0) < 1) return { err: 'You need a duplicate or a Refine Chip.' };
    S.items.chip--;
  }
  S.cr -= cost;
  card.oc = Math.min(REFINE_MAX, (card.oc || 0) + 1 + bonus);
  S.stats.overclocks++;
  S.stats.maxGrade = Math.max(S.stats.maxGrade || 0, card.oc);
  saveGame();
  return { card };
}
const doOverclock = doRefine;
const ENCH_CR = 200;
const enchantRoll = () => (5 + Math.floor(rnd() * 16)) / 10; // 0.5 .. 2.0 in 0.1 steps
function doEnchant(uid, n) {
  const card = cardByUid(uid);
  if (!card) return { err: 'That Wraith is gone.' };
  if (SPECIES[card.sp].fod) return { err: 'Cocoons cannot be enchanted.' };
  if ((card.ench || 0) >= ENCH_MAX) return { err: `This Wraith is already enchanted to +${ENCH_MAX}%.` };
  if ((S.items.tome || 0) < 1) return { err: 'You need a Myth Tome. Farm them in the Sunken Library (Special Ops).' };
  if (S.cr < ENCH_CR) return { err: `You need ${ENCH_CR} Credits per tome.` };
  const before = card.ench || 0;
  const rolls = [];
  let left = Math.min(n || 1, S.items.tome, Math.floor(S.cr / ENCH_CR));
  while (left-- > 0 && (card.ench || 0) < ENCH_MAX) {
    const r = enchantRoll();
    card.ench = Math.min(ENCH_MAX, Math.round(((card.ench || 0) + r) * 10) / 10);
    rolls.push(r);
    S.items.tome--;
    S.cr -= ENCH_CR;
  }
  S.stats.enchants = (S.stats.enchants || 0) + rolls.length;
  S.stats.maxEnch = Math.max(S.stats.maxEnch || 0, card.ench);
  saveGame();
  return { rolls, before, after: card.ench, card };
}
function evoRequirements(card) {
  const s = SPECIES[card.sp];
  if (!s.evo) return null;
  const req = EVO_REQ[s.r];
  return { to: s.evo, lv: RAR[s.r].evoLv, cat: req.cat, catKey: 'cat_' + s.el, serum: req.serum, code: req.code, cr: req.cr };
}
function evoCheck(card) {
  const q = evoRequirements(card);
  if (!q) return { ok: false, why: 'This Wraith has no further form.' };
  const miss = [];
  if (card.lv < q.lv) miss.push(`Reach Lv ${q.lv}`);
  if ((S.items[q.catKey] || 0) < q.cat) miss.push(`${q.cat} ${ITEMS[q.catKey].n}`);
  if (q.serum && (S.items.serum || 0) < q.serum) miss.push(`${q.serum} Mutagen Serum`);
  if (q.code && (S.items.code || 0) < q.code) miss.push(`${q.code} Primordial Code`);
  if (S.cr < q.cr) miss.push(`${fmt(q.cr)} Credits`);
  return { ok: !miss.length, miss, q };
}
function doEvolve(uid) {
  const card = cardByUid(uid);
  if (!card) return { err: 'That Wraith is gone.' };
  const chk = evoCheck(card);
  if (!chk.ok) return { err: 'Missing: ' + chk.miss.join(', ') + '.' };
  const q = chk.q;
  S.items[q.catKey] -= q.cat;
  if (q.serum) S.items.serum -= q.serum;
  if (q.code) S.items.code -= q.code;
  S.cr -= q.cr;
  const from = card.sp;
  card.sp = q.to;
  const first = S.seen[q.to] !== 2;
  S.seen[q.to] = 2;
  S.stats.evolves++;
  saveGame();
  return { from, to: q.to, first, card };
}
/* ---------- growth advisor: what to do next with the cards you own ---------- */
const VAULT_DAY = { blaze: 'Mondays', tide: 'Tuesdays', grove: 'Wednesdays', radiant: 'Thursdays', umbral: 'Fridays' };
// where each missing evolution material comes from, in the player's words
function evoSource(k) {
  if (k === 'lv') return 'Fuse Cocoons and spare ★1 Wraiths into it, or bring it to battles.';
  if (k === 'cat') return 'Helix Vault (Special Ops) on its element day or at the weekend.';
  if (k === 'serum') return 'Inner Vault and deeper, Sector Wardens, Anomaly Rift milestones.';
  if (k === 'code') return 'Anomaly Rift kills, Sector 3+ Wardens, achievements, the Abyss Vault.';
  return 'Any battle. Special Ops pay the most.';
}
// EXP this card still needs to reach a level
function expNeeded(card, lv) {
  let t = -card.exp;
  for (let l = card.lv; l < Math.min(lv, maxLevelOf(card)); l++) t += expToNext(l);
  return Math.max(0, Math.round(t));
}
function fuseSpares(base) {   // material the player can feed without regret: Cocoons and unlocked ★1 Wraiths
  return S.cards.filter(c => canUseAsMaterial(c, base.uid) && c.sp !== base.sp && (SPECIES[c.sp].fod || SPECIES[c.sp].r === 1)).sort((a, b) => fodderValue(b) - fodderValue(a));
}
function growthPlan() {
  const deck = new Set(S.decks[S.deck]);
  const rank = c => (deck.has(c.uid) ? 1e6 : 0) + SPECIES[c.sp].r * 1e4 + c.lv * 100;
  const best = new Map();   // one entry per species: the strongest copy
  for (const c of S.cards) {
    if (SPECIES[c.sp].fod || !SPECIES[c.sp].evo) continue;
    const o = best.get(c.sp);
    if (!o || rank(c) > rank(o)) best.set(c.sp, c);
  }
  const ready = [], level = [], mats = [];
  for (const c of [...best.values()].sort((a, b) => rank(b) - rank(a))) {
    const q = evoRequirements(c), chk = evoCheck(c);
    if (chk.ok) { ready.push({ c, q }); continue; }
    const needLv = c.lv < q.lv;
    const lack = [];
    if ((S.items[q.catKey] || 0) < q.cat) lack.push('cat');
    if ((S.items.serum || 0) < q.serum) lack.push('serum');
    if ((S.items.code || 0) < q.code) lack.push('code');
    if (S.cr < q.cr) lack.push('cr');
    if (needLv && !lack.length) level.push({ c, q, exp: expNeeded(c, q.lv) });
    else mats.push({ c, q, lack: (needLv ? ['lv'] : []).concat(lack) });
  }
  level.sort((a, b) => a.exp - b.exp);   // the quickest evolution first
  const refine = [];
  const seen = new Set();
  for (const c of S.cards.slice().sort((a, b) => rank(b) - rank(a))) {
    if (SPECIES[c.sp].fod || seen.has(c.sp) || (c.oc || 0) >= REFINE_MAX) continue;
    seen.add(c.sp);
    const n = refineOptions(c).length;
    if (n) refine.push({ c, n });
  }
  return { ready, level, mats, refine };
}
function releaseValue(c) { const s = SPECIES[c.sp]; return Math.round(50 * s.r * (1 + c.lv / 10) * (s.fod ? 0.5 : 1)); }
function doRelease(uids) {
  const list = uids.map(cardByUid).filter(Boolean);
  if (list.some(c => c.lock || inAnyDeck(c.uid) || onPatrol(c.uid))) return { err: 'Locked, deployed or patrolling Wraiths cannot be released.' };
  const ids0 = new Set(list.map(c => c.uid));
  if (!S.cards.some(c => !ids0.has(c.uid) && !SPECIES[c.sp].fod)) return { err: 'You must keep at least one Wraith that can fight.' };
  const value = list.reduce((a, c) => a + releaseValue(c), 0);
  const ids = new Set(list.map(c => c.uid));
  S.cards = S.cards.filter(c => !ids.has(c.uid));
  S.cr += value;
  saveGame();
  return { value, n: list.length };
}

/* ---------- leader skill gacha (Lineage Codex) ----------
   A Lv100+ Wraith unlocks a SECOND leader skill slot. Each roll draws a leader skill from the ★4/★5 heroes;
   the player keeps it in the second slot or keeps the one already there. The Wraith's own leader skill never
   changes, and when it leads the formation both skills are active at the same time. */
const LEADER_LV = 100;
const LEADER_CR = 5000;
function leaderPool() {
  const ids = [];
  for (const s of SPECIES_LIST) if (s.r >= 4 && !s.boss && !s.raid && !s.event && !s.fod && s.leader !== 'none' && !ids.includes(s.leader)) ids.push(s.leader);
  return ids;
}
// what a roll on this card can produce: never its own leader skill, never the one already in slot 2
const leaderRollPool = card => leaderPool().filter(id => id !== SPECIES[card.sp].leader && id !== card.ld);
function leaderRollCheck(card) {
  if (!card) return 'That Wraith is gone.';
  if (SPECIES[card.sp].fod) return 'Cocoons cannot lead.';
  if (card.lv < LEADER_LV) return `Reach Lv ${LEADER_LV} to unlock a second leader skill.`;
  if (card.ldRoll) return 'Choose what to do with the skill you already rolled first.';
  if ((S.items.codex || 0) < 1) return 'You need a Lineage Codex. They drop in the deeper Sunken Library and from Outer Ring Wardens.';
  if (S.cr < LEADER_CR) return `You need ${fmt(LEADER_CR)} Credits.`;
  return '';
}
// Spends one codex and stores the rolled skill as a pending choice (card.ldRoll) until kept or discarded.
function doLeaderRoll(uid) {
  const card = cardByUid(uid);
  const why = leaderRollCheck(card);
  if (why) return { err: why };
  const pool = leaderRollPool(card);
  if (!pool.length) return { err: 'No other leader skills to draw.' };
  const pickId = pool[Math.floor(rnd() * pool.length)];
  S.items.codex--;
  S.cr -= LEADER_CR;
  card.ldRoll = pickId;
  S.stats.leaderRolls = (S.stats.leaderRolls || 0) + 1;
  saveGame();
  return { card, from: card.ld || null, to: pickId };
}
/* ---------- voucher codes ----------
   12-character codes handed out by the game's owner: 12 digits, or a mix of letters and digits (any letter case). The page carries only a salt and a PBKDF2-SHA256 hash of each
   code (VOUCHERS, built by tools/vouchers.py), so the codes cannot be read from the source and each offline
   guess costs VOUCHERS.iter hash rounds. A code pays out once per save; repeated wrong codes lock entry for a while. */
const VOUCHER_FAILS = 5;
const VOUCHER_LOCK_MS = 10 * 60 * 1000;
const normVoucher = s => String(s == null ? '' : s).replace(/[\s\-‐-―._]/g, '').toUpperCase();
const fmtVoucher = s => normVoucher(s).replace(/([0-9A-Z]{4})(?=[0-9A-Z])/g, '$1-');
// well-formed: 12 digits, or 12 letters and digits with at least one of each
const voucherShape = c => /^\d{12}$/.test(c) || (/^[0-9A-Z]{12}$/.test(c) && /\d/.test(c) && /[A-Z]/.test(c));
function voucherLockLeft() {
  const u = (S.vch && S.vch.until) || 0;
  return u > Date.now() ? u - Date.now() : 0;
}
async function voucherKey(code) {
  const subtle = globalThis.crypto && globalThis.crypto.subtle;
  if (!subtle || typeof TextEncoder === 'undefined') throw new Error('no-webcrypto');
  const salt = new Uint8Array(VOUCHERS.salt.match(/../g).map(h => parseInt(h, 16)));
  const base = await subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: VOUCHERS.iter }, base, 128);
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('');
}
async function redeemVoucher(input) {
  const code = normVoucher(input);
  if (!voucherShape(code)) return { err: 'A voucher code has 12 characters: numbers, or letters and numbers.' };
  const wait = voucherLockLeft();
  if (wait) return { err: `Too many wrong codes. Try again in ${Math.ceil(wait / 60000)} min.`, locked: true };
  let key;
  try { key = await voucherKey(code); } catch (e) { return { err: 'This browser cannot check voucher codes (Web Crypto is unavailable).' }; }
  // everything below runs in one synchronous step, so two quick submits of the same code cannot both pay out
  if (!S) return { err: 'No save is loaded.' };
  const v = S.vch || (S.vch = { f: 0, until: 0 });
  const { cur, amount } = voucherPrize(Object.prototype.hasOwnProperty.call(VOUCHERS.list, key) ? VOUCHERS.list[key] : null);
  if (!amount) {
    v.f = (v.f || 0) + 1;
    let msg = `That code is not valid. ${VOUCHER_FAILS - v.f} ${VOUCHER_FAILS - v.f === 1 ? 'try' : 'tries'} left before a ${VOUCHER_LOCK_MS / 60000}-minute lock.`;
    if (v.f >= VOUCHER_FAILS) { v.f = 0; v.until = Date.now() + VOUCHER_LOCK_MS; msg = `That code is not valid. Voucher entry is locked for ${VOUCHER_LOCK_MS / 60000} minutes.`; }
    saveGame();
    return { err: msg };
  }
  if (S.vouchers[key]) return { err: 'This code has already been redeemed on this save.', used: true };
  S.vouchers[key] = Date.now();
  v.f = 0;
  S[cur] = (S[cur] || 0) + amount;
  S.stats.vouchers = (S.stats.vouchers || 0) + 1;
  saveGame();
  return { cur, amount, total: S[cur] };
}
// a VOUCHERS.list entry is [currency, amount] (a bare number = Credits); anything else pays nothing
const VOUCHER_CURS = ['cr', 'ae', 'bp'];
function voucherPrize(e) {
  const [cur, amount] = Array.isArray(e) ? e : ['cr', e];
  return VOUCHER_CURS.includes(cur) && Number.isInteger(amount) && amount > 0 ? { cur, amount } : { cur: null, amount: 0 };
}

// keep=true puts the rolled skill into the second slot; keep=false keeps the current second skill (or none)
function resolveLeaderRoll(uid, keep) {
  const card = cardByUid(uid);
  if (!card || !card.ldRoll) return { err: 'There is no rolled leader skill to choose.' };
  if (keep) card.ld = card.ldRoll;
  if (!card.ld || card.ld === SPECIES[card.sp].leader || !LEADERS[card.ld]) delete card.ld;
  delete card.ldRoll;
  saveGame();
  return { card, leader: extraLeaderOf(card), leaders: leadersOf(card) };
}

/* ---------- deck building ---------- */
function setDeckSlot(deckIdx, slot, uid) {
  const d = S.decks[deckIdx].slice();
  if (uid != null && onPatrol(uid)) return d;
  const cur = d.indexOf(uid);
  if (uid == null) { d.splice(slot, 1); }
  else if (cur >= 0) { const t = d[slot]; d[slot] = uid; if (t != null) d[cur] = t; else d.splice(cur, 1); }
  else if (slot >= d.length) d.push(uid);
  else d[slot] = uid;
  const clean = d.filter(u => u != null).slice(0, 5);
  S.decks[deckIdx] = clean;
  saveGame();
  return clean;
}
// how strong a formation is once leader skill and Resonance are counted
function formationValue(cards) {
  if (!cards.length) return 0;
  const fx = teamEffects(cards), m = fx.mods;
  let v = 0;
  cards.forEach((c, i) => {
    const st = c.st || cardStats(c), f = fx.factor(c.sp, i, cards.length, false);
    v += st.hp * 0.3 * f.hp / (1 - Math.max(0, m.guard)) + st.atk * f.atk + st.psi * f.psi;
  });
  const healer = cards.some(c => { const sk = SKILLS[SPECIES[c.sp].skill]; return sk.fx && sk.fx.heal && !sk.p; });
  return v * (healer ? 1.12 : 1) * (1 + m.crit * 0.5 + m.sp * 0.05 + m.heal * 1.5 + m.skill * 0.5 + (m.dot + m.healUp + m.shieldUp + m.stun + m.react) * 0.06);
}
// swap single cards while that makes the formation (with its Resonance) stronger and still affordable
function tuneTeam(items, pool, cap) {
  const lead = list => { const l = list.slice().sort((a, b) => powerOf(b) - powerOf(a)); const i = l.findIndex(c => leaderOf(c).id !== 'none'); if (i > 0) l.unshift(l.splice(i, 1)[0]); return l; };
  let cur = lead(items), val = formationValue(cur);
  for (let pass = 0; pass < 6; pass++) {
    let next = null;
    for (let i = 0; i < cur.length; i++) for (const c of pool) {
      if (cur.includes(c)) continue;
      const t = cur.slice(); t[i] = c;
      if (t.reduce((a, x) => a + SPECIES[x.sp].cost, 0) > cap) continue;
      const l = lead(t), v = formationValue(l);
      if (v > val * 1.005) { val = v; next = l; }
    }
    if (!next) break;
    cur = next;
  }
  return cur;
}
function autoBuildDeck(deckIdx) {
  // knapsack: maximise team value under the cost cap with at most 5 Wraiths
  const cap = deckCostMax();
  const pool = S.cards.filter(c => !SPECIES[c.sp].fod && !onPatrol(c.uid)).sort((a, b) => powerOf(b) - powerOf(a)).slice(0, 60);
  const isHealer = c => { const sk = SKILLS[SPECIES[c.sp].skill]; return !!(sk.fx && sk.fx.heal && !sk.p); };
  const value = c => powerOf(c);
  // dp[k][w] = {v, items}
  let dp = Array.from({ length: 6 }, () => new Array(cap + 1).fill(null));
  dp[0][0] = { v: 0, items: [] };
  for (const c of pool) {
    const w = SPECIES[c.sp].cost, v = value(c);
    for (let k = 4; k >= 0; k--) for (let x = cap - w; x >= 0; x--) {
      const cur = dp[k][x];
      if (!cur) continue;
      const nv = cur.v + v;
      const tgt = dp[k + 1][x + w];
      if (!tgt || tgt.v < nv) dp[k + 1][x + w] = { v: nv, items: cur.items.concat(c) };
    }
  }
  let best = null;
  for (let k = 1; k <= 5; k++) for (let x = 0; x <= cap; x++) {
    const e = dp[k][x];
    if (!e) continue;
    const healBonus = e.items.some(isHealer) ? 1.12 : 1;
    const score = e.v * healBonus;
    if (!best || score > best.score) best = { score, items: e.items };
  }
  if (!best) { S.decks[deckIdx] = []; saveGame(); return []; }
  let team = tuneTeam(best.items, pool, cap).sort((a, b) => powerOf(b) - powerOf(a));
  // leader: strongest Wraith with a leader skill; group same elements for chains; healer goes last
  let li = team.findIndex(c => extraLeaderOf(c));   // a Wraith with two leader skills leads
  if (li < 0) li = team.findIndex(c => leaderOf(c).id !== 'none');
  const leader = li >= 0 ? team.splice(li, 1)[0] : team.shift();
  const healer = team.find(isHealer);
  if (healer) team.splice(team.indexOf(healer), 1);
  const lel = SPECIES[leader.sp].el;
  team.sort((a, b) => (SPECIES[b.sp].el === lel) - (SPECIES[a.sp].el === lel) || SPECIES[a.sp].el.localeCompare(SPECIES[b.sp].el) || powerOf(b) - powerOf(a));
  const ordered = [leader].concat(team, healer ? [healer] : []);
  S.decks[deckIdx] = ordered.map(c => c.uid);
  saveGame();
  return S.decks[deckIdx];
}

/* ---------- achievements ---------- */
function achStat(stat) {
  switch (stat) {
    case 'areas': return areasCleared();
    case 'shards': return totalShards();
    case 'species': return ownedSpeciesCount();
    case 'rank': return S.rank;
    default: return S.stats[stat] || 0;
  }
}
function achState(a) {
  const v = achStat(a.stat);
  return { v, done: v >= a.goal, claimed: !!S.ach[a.id], frac: Math.min(1, v / a.goal) };
}
function claimableAch() { return ACHIEVEMENTS.filter(a => { const st = achState(a); return st.done && !st.claimed; }); }
function claimAch(id) {
  const a = ACHIEVEMENTS.find(x => x.id === id);
  if (!a) return null;
  const st = achState(a);
  if (!st.done || st.claimed) return null;
  S.ach[id] = 1;
  const out = grant(a.r, []);
  saveGame();
  return out;
}

/* ---------- daily login ---------- */
function loginAvailable() { return S.login.last !== todayKey(); }
function claimLogin() {
  if (!loginAvailable()) return null;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const streakKept = S.login.last === todayKey(y);
  const day = streakKept ? (S.login.streak % 7) : 0;
  S.login = { last: todayKey(), streak: (streakKept ? S.login.streak : 0) + 1 };
  S.stats.logins++;
  const r = LOGIN_REWARDS[day];
  const out = grant(r, []);
  saveGame();
  return { day, out };
}
function loginDayPreview() {
  const y = new Date(); y.setDate(y.getDate() - 1);
  const streakKept = S.login.last === todayKey(y) || S.login.last === todayKey();
  if (S.login.last === todayKey()) return (S.login.streak - 1) % 7;
  return streakKept ? S.login.streak % 7 : 0;
}

/* ---------- starters ---------- */
const STARTERS = [
  { sp: 'scorchjackal', role: 'Striker', blurb: 'Fast, hard-hitting Blaze hunter. Its leader skill sharpens critical hits.' },
  { sp: 'tidenymph', role: 'Psionic', blurb: 'Tide caster with strong single-target psionics. Grows into a storm-singing diva.' },
  { sp: 'bramblesprite', role: 'Support', blurb: 'Grove healer that keeps the whole formation standing. Gentle, stubborn, unkillable.' },
];
function beginGame(name, starterSp) {
  S = newState(name);
  const p = addCard(starterSp, 5).card;
  const c2 = addCard('rustcrab', 3).card;
  const c3 = addCard(starterSp === 'bramblesprite' ? 'halomite' : 'sproutling', 3).card;
  p.nw = c2.nw = c3.nw = 0;
  S.decks[0] = [p.uid, c2.uid, c3.uid];
  S.items['cat_' + SPECIES[starterSp].el] = 4;
  S.story.intro = true;
  S.story.starter = true;
  saveGame();
}
