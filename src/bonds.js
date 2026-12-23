/* ============================================================
   WRAITHBINDER — Bonds: Mythic Wraiths grow closer to their Binder (no DOM)
   Fighting together, patrols and gifts raise a bond from 0 to 5. Bonds belong to the species, so every copy shares it.
   Levels 1, 3 and 5 open a chapter of that Wraith's story; levels 2, 4 and 5 improve its active skill.
   ============================================================ */
const BOND_LV = [0, 20, 60, 130, 230, 360];      // points needed for each level
const BOND_FIGHT = 5, BOND_LEAD = 3, BOND_GIFT = 15, BOND_GIFT_COST = 3, BOND_GIFTS = 3;
const BOND_SCALE = [1, 1.1, 1.2, 1.2];            // skill power per tier
const BOND_PAY = [{ ae: 2 }, { ae: 3, items: { tome: 2 } }, { ae: 5, items: { tome: 3 } }];
const CHAPTER_LV = [1, 3, 5];
// the awakening at level 5: one change of its own for every signature skill
const AWAKEN = {
  sunfall: { d: 'Also heals the team.', fx: { heal: 1.4 } }, tectonic: { d: 'Deals double damage to targets under 35% HP.', fx: { execute: 1 } },
  moltenaegis: { d: 'Also raises team ATK & PSI by 15% for 2 turns.', fx: { atkUp: [0.15, 2] } }, hearthsong: { d: 'Also cleanses, and restores 2 SP.', fx: { cleanse: 1, sp: 2 } },
  sulfurgaze: { d: 'Burn lasts 4 turns and Exposed 3.', fx: { dot: [0.84, 4], vuln: [0.3, 3] } }, abyss: { d: 'May paralyze every enemy (20%).', fx: { stun: 0.2 } },
  bulwark: { d: 'Also regenerates 4% HP for 2 turns.', fx: { regen: [0.04, 2] } }, pearlrain: { d: 'Also shields the team.', fx: { shield: 1.8 } },
  inkcloud: { d: 'Also burns every enemy for 2 turns.', fx: { dot: [0.4, 2] } }, tidalrend: { d: 'Strikes a fifth time.', h: 1 },
  worldroot: { d: 'Also regenerates 5% HP for 3 turns.', fx: { regen: [0.05, 3] } }, mountainhide: { d: 'Costs 2 SP less.', c: -2 },
  blightweb: { d: 'Also exposes every enemy for 2 turns.', fx: { vuln: [0.2, 2] } }, thornrush: { d: 'Costs 2 SP less.', c: -2 },
  verdantbreath: { d: 'Drains 45% of the damage as team HP.', fx: { drain: 0.45 } }, dawnbreak: { d: 'Also heals the team.', fx: { heal: 1.6 } },
  heavenspear: { d: 'Exposes the target by 50% for 3 turns.', fx: { vuln: [0.5, 3] } }, sunbastion: { d: 'Also restores 2 SP.', fx: { sp: 2 } },
  blindingedge: { d: 'Strikes a fifth time.', h: 1 }, solarstoop: { d: 'Deals double damage to targets under 35% HP.', fx: { execute: 1 } },
  eclipse: { d: 'Also burns every enemy for 2 turns.', fx: { dot: [0.4, 2] } }, nocturne: { d: 'May paralyze every enemy (20%).', fx: { stun: 0.2 } },
  ossuarywall: { d: 'Also regenerates 5% HP for 2 turns.', fx: { regen: [0.05, 2] } }, requiem: { d: 'Also shields the team.', fx: { shield: 1.8 } },
  moonrend: { d: 'Deals double damage to targets under 35% HP.', fx: { execute: 1 } }, genesis: { d: 'Exposes by 45%, and costs 1 SP less.', c: -1, fx: { vuln: [0.45, 2] } },
  whiteout: { d: 'Paralyzes far more often (50%).', fx: { stun: 0.5 } }, encore: { d: 'Strikes a sixth time.', h: 1 },
  prismsap: { d: 'Also cleanses the team.', fx: { cleanse: 1 } }, bloodtide: { d: 'Also exposes every enemy for 2 turns.', fx: { vuln: [0.2, 2] } },
};
const canBond = sp => ownKey(BOND_TALES, sp);
const bondLevel = p => { let l = 0; for (let i = 1; i < BOND_LV.length; i++) if (p >= BOND_LV[i]) l = i; return l; };
const bondRec = sp => (S && S.bond && ownKey(S.bond, sp) ? S.bond[sp] : null);
const bondLv = sp => { const r = bondRec(sp); return r ? bondLevel(r.p) : 0; };
const tierOfLevel = l => (l >= 5 ? 3 : l >= 4 ? 2 : l >= 2 ? 1 : 0);
// whose bond counts: a shared card carries its own tier (b); my own cards (numeric uid) use my bonds; Expedition cards none
function bondTierOf(card) {
  if (card.base || !SPECIES[card.sp] || !canBond(card.sp)) return 0;
  if (card.b != null) return Math.max(0, Math.min(3, card.b | 0));
  return Number.isInteger(card.uid) ? tierOfLevel(bondLv(card.sp)) : 0;
}
const bondSkills = {};
function bondedSkill(id, tier) {
  const base = SKILLS[id];
  if (!tier || !AWAKEN[id]) return base;
  const key = id + tier;
  if (bondSkills[key]) return bondSkills[key];
  const k = BOND_SCALE[tier], r2 = v => Math.round(v * 100) / 100, sk = Object.assign({}, base, { tier });
  if (sk.p) sk.p = r2(sk.p * k);
  if (base.fx) {
    sk.fx = Object.assign({}, base.fx);
    for (const f of ['heal', 'shield']) if (sk.fx[f]) sk.fx[f] = r2(sk.fx[f] * k);
    if (sk.fx.dot) sk.fx.dot = [r2(sk.fx.dot[0] * k), sk.fx.dot[1]];
  }
  if (tier === 3) {
    const up = AWAKEN[id];
    if (up.c) sk.c = Math.max(0, sk.c + up.c);
    if (up.h) sk.h = (sk.h || 1) + up.h;
    if (up.fx) sk.fx = Object.assign({}, sk.fx, up.fx);
  }
  return (bondSkills[key] = sk);
}
function skillOf(card) { return bondedSkill(SPECIES[card.sp].skill, bondTierOf(card)); }

function cleanBond(b) {
  const out = {};
  if (b && typeof b === 'object' && !Array.isArray(b)) for (const k of Object.keys(b)) {
    if (!ownKey(BOND_TALES, k) || !b[k] || typeof b[k] !== 'object') continue;
    out[k] = { p: clampInt(b[k].p, 0, BOND_LV[5]), r: clampInt(b[k].r, 0, 7), d: String(b[k].d || '').slice(0, 10), g: clampInt(b[k].g, 0, BOND_GIFTS) };
  }
  return out;
}
// raises a bond and reports a new level
function bondAdd(sp, pts, ups) {
  if (!canBond(sp)) return 0;
  if (!S.bond) S.bond = {};
  const r = bondRec(sp) || (S.bond[sp] = { p: 0, r: 0, d: '', g: 0 });
  const was = bondLevel(r.p);
  r.p = Math.min(BOND_LV[5], r.p + Math.round(pts));
  const now = bondLevel(r.p);
  if (now > was) { S.stats.bondMax = Math.max(S.stats.bondMax || 0, now); if (ups) ups.push({ sp, lv: now }); }
  return now - was;
}
// after a victory: everyone in the formation, a little more for the Leader
function bondFight(b, out) {
  const ups = [], done = new Set();
  b.team.filter(m => !m.ally && Number.isInteger(m.uid)).forEach(m => {
    if (done.has(m.sp)) return;
    done.add(m.sp);
    bondAdd(m.sp, BOND_FIGHT + (S.decks[S.deck][0] === m.uid ? BOND_LEAD : 0) + (b.meta.tier != null && b.kind === 'event' ? 3 : 0), ups);
  });
  if (ups.length) out.bond = ups;
}
function bondGift(sp) {
  if (!canBond(sp) || !S.cards.some(c => c.sp === sp)) return { err: 'You do not have that Wraith.' };
  const r = bondRec(sp) || { p: 0, r: 0, d: '', g: 0 }, el = SPECIES[sp].el, key = 'cat_' + el, today = todayKey();
  if (r.p >= BOND_LV[5]) return { err: 'You could not be closer.' };
  if (r.d === today && r.g >= BOND_GIFTS) return { err: 'That is enough gifts for today.' };
  if ((S.items[key] || 0) < BOND_GIFT_COST) return { err: `A gift takes ${BOND_GIFT_COST} ${ITEMS[key].n}s.` };
  S.items[key] -= BOND_GIFT_COST;
  if (!S.bond) S.bond = {};
  if (!bondRec(sp)) S.bond[sp] = r;
  if (r.d !== today) { r.d = today; r.g = 0; }
  r.g++;
  const ups = [];
  bondAdd(sp, BOND_GIFT, ups);
  saveGame();
  return { ups, left: BOND_GIFTS - r.g };
}
const chapterOpen = (sp, i) => bondLv(sp) >= CHAPTER_LV[i];
const chapterRead = (sp, i) => { const r = bondRec(sp); return !!(r && r.r & (1 << i)); };
const bondUnread = () => (S && S.bond ? Object.keys(S.bond).reduce((n, sp) => n + (canBond(sp) ? CHAPTER_LV.filter((_, i) => chapterOpen(sp, i) && !chapterRead(sp, i)).length : 0), 0) : 0);
const taleCache = {};
function bondTale(sp) {   // text -> { scene, ch: [{ t, lines }] }
  if (taleCache[sp]) return taleCache[sp];
  const rows = BOND_TALES[sp].split('\n'), out = { scene: rows[0].trim(), ch: [] };
  for (const row of rows.slice(1)) {
    if (row[0] === '#') { out.ch.push({ t: row.slice(1).trim(), lines: [] }); continue; }
    const m = row.match(/^(\w+)(?: (\w+))?: (.+)$/);
    if (!m) continue;
    const who = m[1] === 'w' ? sp : m[1] === 'e' ? 'echo' : m[1] === 's' ? 'sys' : m[1], opt = { scene: out.scene };
    if (who === 'sys') opt.subject = [sp, 'calm'];
    out.ch[out.ch.length - 1].lines.push([who, m[3], who === 'sys' ? null : m[2] || 'neutral', opt]);
  }
  return (taleCache[sp] = out);
}
// marks a chapter as read; the first reading pays out
function readChapter(sp, i) {
  if (!canBond(sp) || !chapterOpen(sp, i)) return { err: 'That chapter is still closed.' };
  const r = bondRec(sp), first = !chapterRead(sp, i), out = [];
  if (first) { r.r |= 1 << i; grant(BOND_PAY[i], out); S.stats.chapters = (S.stats.chapters || 0) + 1; saveGame(); }
  return { first, out };
}
