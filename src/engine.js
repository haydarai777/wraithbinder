/* ============================================================
   WRAITHBINDER — core rules & battle engine (no DOM)
   ============================================================ */

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hashStr(s) {
  let h = 2166136261;
  s = String(s);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
let RNG = Math.random;
const rnd = () => RNG();
const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = arr => arr[Math.floor(rnd() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pct = v => Math.round(v * 100) + '%';
const fmt = n => Math.round(n).toLocaleString('en-US');

/* ---------- tuning ---------- */
const TUNE = {
  enemyHp: 2.8,
  enemyAtk: 1.1,
  chainStep: 0.12,
  critBase: 0.07,
  // SP: every battle starts with a full SP gauge; the team gains spRegen SP each turn whatever it did.
  spRegen: 1,
  spKill: 0,          // SP per enemy defeated
  spWave: 0,          // SP when a new wave starts
  // Charge: the formation braces instead of acting: +20% of max SP at once, -50% damage taken that turn
  chargeSp: 0.2,
  chargeGuard: 0.5,
  bossStunResist: 0.5,
  // Arena: another player's defense formation fights as enemies with their real stats (grade, enchant, leader
  // skills), scaled so that two equal formations make a fair fight under the auto-battle AI
  // (calibrated with test/arena-sim.js: mirror matches ~50-55% for the attacker from ★3 up, +25% levels wins ~80%)
  pvpHp: 2.0,
  pvpAtk: 1.3,
};

/* ---------- card math ---------- */
function maxLevelOf(card) { return RAR[SPECIES[card.sp].r].maxLv; }
function baseCapOf(card) { return RAR[SPECIES[card.sp].r].maxLv; }
// grade: refine +0..+5 (each +25% all stats); ench: Myth Tome enchant in percent (0..100)
function statsOf(sp, lv, grade, ench) {
  const s = SPECIES[sp];
  const g = RAR[s.r].g;
  const f = (1 + g * (lv - 1)) * (1 + REFINE_STEP * (grade || 0)) * (1 + (ench || 0) / 100);
  return { hp: Math.round(s.base.hp * f), atk: Math.round(s.base.atk * f), psi: Math.round(s.base.psi * f) };
}
const cardStats = c => statsOf(c.sp, c.lv, c.oc, c.ench);
// Leader skills. Every Wraith has its species' own leader skill; a Lv100+ Wraith can also win a second one
// from the Leader Skill Gacha (card.ld). When that Wraith leads the formation, both are active together.
const leaderOf = c => (c && LEADERS[SPECIES[c.sp].leader]) || LEADERS.none;
const extraLeaderOf = c => (c && c.ld && LEADERS[c.ld] && c.ld !== SPECIES[c.sp].leader && c.ld !== 'none') ? LEADERS[c.ld] : null;
const leadersOf = c => { if (!c) return []; const x = extraLeaderOf(c); return [leaderOf(c)].concat(x ? [x] : []).filter(l => l.id !== 'none'); };
const LEAD_GUARD_CAP = 0.45;
// combined effect of a list of leader skills: stat bonuses add up per member, team modifiers add up
function leaderMods(leads) {
  const sum = k => leads.reduce((a, l) => a + (l[k] || 0), 0);
  return { guard: Math.min(LEAD_GUARD_CAP, sum('guard')), sp: sum('sp'), heal: sum('heal'), chain: sum('chain'), crit: sum('crit') };
}
function expToNext(lv) { return Math.round(8 * Math.pow(lv, 1.6) + 10); }
function fodderValue(card) {
  const s = SPECIES[card.sp];
  if (s.fod) return s.fod;
  return Math.round(RAR[s.r].fod * (1 + 0.06 * (card.lv - 1)));
}
function powerOf(card) {
  const st = cardStats(card);
  return Math.round(st.hp * 0.3 + st.atk + st.psi);
}

/* ---------- descriptions ---------- */
function skillDesc(sk) {
  if (!sk) return '';
  const fx = sk.fx || {};
  const out = [];
  if (sk.p && sk.tg) {
    const stat = sk.st === 'atk' ? 'ATK' : 'PSI';
    if (sk.tg === 'all') out.push(`Deals ${sk.p}× ${stat} damage to all enemies.`);
    else if (sk.tg === 'rand') out.push(`Strikes random enemies ${sk.h} times for ${sk.p}× ${stat} each.`);
    else out.push(`Deals ${sk.p}× ${stat} damage to one enemy.`);
  }
  if (fx.execute) out.push('Double damage against targets under 35% HP.');
  if (fx.stun) out.push(`${pct(fx.stun)} chance to paralyze.`);
  if (fx.dot) out.push(`Burns for ${fx.dot[0]}× PSI per turn (${fx.dot[1]} turns).`);
  if (fx.vuln) out.push(`Exposes ${sk.tg === 'all' ? 'enemies' : 'the target'}: +${pct(fx.vuln[0])} damage taken for ${fx.vuln[1]} turns.`);
  if (fx.drain) out.push(`Restores team HP equal to ${pct(fx.drain)} of damage dealt.`);
  if (fx.heal) out.push(`Heals the team for ${fx.heal}× PSI.`);
  if (fx.regen) out.push(`Regenerates ${pct(fx.regen[0])} HP per turn for ${fx.regen[1]} turns.`);
  if (fx.shield) out.push(`Shields the team for ${fx.shield}× PSI.`);
  if (fx.guard) out.push(`Cuts damage taken by ${pct(fx.guard[0])} for ${fx.guard[1]} turns.`);
  if (fx.atkUp) out.push(`Team ATK & PSI +${pct(fx.atkUp[0])} for ${fx.atkUp[1]} turns.`);
  if (fx.cleanse) out.push('Removes poison, silence and weakness.');
  if (fx.sp) out.push(`Restores ${fx.sp} SP.`);
  return out.join(' ');
}
function leaderDesc(ld) {
  if (!ld || ld.id === 'none') return 'No effect.';
  const parts = [];
  const who = ld.els ? ld.els.map(e => ELEMENTS[e].name).join(' & ') + ' Wraiths' : 'All Wraiths';
  const st = [];
  if (ld.atk && ld.psi && ld.atk === ld.psi) st.push(`ATK & PSI +${pct(ld.atk)}`);
  else { if (ld.atk) st.push(`ATK +${pct(ld.atk)}`); if (ld.psi) st.push(`PSI +${pct(ld.psi)}`); }
  if (ld.hp) st.push(`HP +${pct(ld.hp)}`);
  if (st.length) parts.push(`${who}: ${st.join(', ')}`);
  if (ld.guard) parts.push(`Damage taken -${pct(ld.guard)}`);
  if (ld.sp) parts.push(`+${ld.sp} SP per turn`);
  if (ld.heal) parts.push(`Heals ${pct(ld.heal)} of team HP each turn`);
  if (ld.chain) parts.push(`Chain bonus +${pct(ld.chain)} per link`);
  if (ld.crit) parts.push(`Critical chance +${pct(ld.crit)}`);
  return parts.join('. ') + '.';
}
function skillKind(sk) {
  const fx = sk.fx || {};
  if (sk.p) return 'attack';
  if (fx.heal) return 'heal';
  if (fx.shield || fx.guard) return 'defend';
  if (fx.sp) return 'charge';
  return 'buff';
}

/* ---------- team & battle setup ---------- */
// the active skill a card fights with
function skillOf(card) { return SKILLS[SPECIES[card.sp].skill]; }

function memberFrom(card, ally) {
  const s = SPECIES[card.sp];
  const st = card.st || cardStats(card);   // card.st: fixed stats (Expedition: every Wraith fights at the same level)
  return {
    uid: card.uid || ('ally-' + (card.allyId || 'x')), sp: card.sp, name: s.name, el: s.el, r: s.r, lv: card.lv,
    hp: st.hp, atk: st.atk, psi: st.psi, skill: skillOf(card), ally: !!ally, allyName: card.allyName || '',
    stun: 0, queued: false, allyUsed: false,
  };
}
// Combines leader skills, Resonance and any extra modifier sources (Expedition relics, weekly rules) for a formation.
// Returns per-member stat factors plus the team-wide record the engine reads as b.mods.
function teamEffects(cards, extra) {
  const leaders = cards.length ? leadersOf(cards[0]) : [];
  const reso = resonanceOf(cards);
  const src = reso.concat(extra || []);
  const lm = leaderMods(leaders);
  const mods = sumMods([lm].concat(src));
  const kinds = new Set(cards.map(c => SPECIES[c.sp].el)).size;
  // stat bonus of one member: leader skills, then everything else, added up
  const factor = (sp, i, n, ally) => {
    const f = { atk: 0, psi: 0, hp: 0 };
    for (const m of leaders.concat(src)) {
      if (m.els && !m.els.includes(SPECIES[sp].el)) continue;
      if (m.keys && !m.keys.includes(sp)) continue;
      for (const k in f) f[k] += m[k] || 0;
    }
    const pos = (i === 0 ? mods.lead : mods.rest) + (i === n - 1 && i > 0 ? mods.last : 0);
    if (!ally) { f.atk += pos; f.psi += pos; }
    const dv = mods.div * kinds;
    return { atk: Math.max(0.2, 1 + f.atk + dv), psi: Math.max(0.2, 1 + f.psi + dv), hp: Math.max(0.2, 1 + f.hp + dv) };
  };
  return { leaders, reso, mods, factor };
}
function buildTeam(cards, allyCard, extra) {
  const members = cards.map(c => memberFrom(c, false));
  if (allyCard) members.push(memberFrom(allyCard, true));
  const fx = teamEffects(cards, extra);
  members.forEach((m, i) => {
    const f = fx.factor(m.sp, i, cards.length, m.ally);
    m.atk = Math.max(1, Math.round(m.atk * f.atk));
    m.psi = Math.max(1, Math.round(m.psi * f.psi));
    m.hp = Math.max(1, Math.round(m.hp * f.hp));
    if (fx.mods.cost && m.skill.c > 0) m.skill = Object.assign({}, m.skill, { c: Math.max(1, m.skill.c - fx.mods.cost) });
  });
  return { members, mods: fx.mods, leader: fx.leaders[0] || LEADERS.none, leaders: fx.leaders, reso: fx.reso };
}
// the same formation fighting as enemies (Arena, rivals, duels): stats with leader skills and Resonance applied.
// Enemies do not read team modifiers, so damage reduction is turned into extra HP.
function enemyFormation(cards, extra) {
  const fx = teamEffects(cards, extra);
  return cards.map((c, i) => {
    const st = c.st || cardStats(c), f = fx.factor(c.sp, i, cards.length, false);
    return {
      sp: c.sp, lv: c.lv, pvp: true, lead: i === 0, oc: c.oc || 0, sk: skillOf(c),
      st: { hp: Math.round(st.hp * f.hp / (1 - Math.max(0, fx.mods.guard))), atk: Math.round(st.atk * f.atk), psi: Math.round(st.psi * f.psi) },
    };
  });
}

function createBattle(opt) {
  const t = buildTeam(opt.cards, opt.ally, opt.extra);
  const spMax = Math.max(5, opt.spMax + t.mods.spMax);
  const hpMax = t.members.reduce((a, m) => a + m.hp, 0);
  const b = {
    kind: opt.kind || 'quest', title: opt.title || '', waves: opt.waves, wave: 0,
    team: t.members, leader: t.leader, leaders: t.leaders, reso: t.reso, mods: t.mods,
    teamHp: opt.hpFrac != null ? Math.max(1, Math.min(hpMax, Math.round(hpMax * opt.hpFrac))) : hpMax, teamHpMax: hpMax,
    spMax, sp: spMax, spRegen: TUNE.spRegen + t.mods.sp, charging: false, braced: 0,
    enemies: [], target: 0, turn: 1, waveTurn: 1,
    ts: { shield: 0, guard: 0, guardPct: 0, atkUp: 0, atkUpPct: 0, regen: 0, regenPct: 0, poison: 0, poisonDmg: 0, seal: 0, weak: 0, exposed: 0, frozen: 0 },
    stats: { dmg: 0, maxHit: 0, skills: 0, maxChain: 1, kills: 0, fullChorus: false, supports: 0, reorders: 0, charges: 0, reactions: 0, taken: 0 },
    kills: [], over: null, pendingWave: false, support: opt.support || [], turnLimit: opt.turnLimit || 0, revives: 0,
    bg: opt.bg || 'harbor', meta: opt.meta || {},
    ward: t.mods.ward, phoenix: opt.phoenix != null ? opt.phoenix : t.mods.phoenix, atkCount: 0,
  };
  if (t.mods.openShield) b.ts.shield = Math.round(hpMax * t.mods.openShield);
  spawnWave(b);
  return b;
}

function spawnWave(b) {
  b.enemies = b.waves[b.wave].map(d => makeEnemy(d));
  b.target = Math.max(0, b.enemies.findIndex(e => e.boss || e.raid));
  if (!b.enemies[b.target]) b.target = 0;
  b.waveTurn = 1;
  b.pendingWave = false;
  const md = b.mods;
  if (md.openBurn || md.openVuln || md.openStun) {
    const psi = Math.max(...b.team.map(m => m.psi));
    for (const en of b.enemies) {
      if (md.openBurn) { en.st.dot = md.openBurn; en.st.dotDmg = Math.round(psi * 0.4 * (1 + md.dot)); }
      if (md.openVuln) { en.st.vuln = md.openVuln; en.st.vulnPct = 0.25; }
    }
    const soft = b.enemies.filter(en => !en.boss && !en.raid);
    for (let k = 0; k < md.openStun && soft.length; k++) soft.splice(Math.floor(rnd() * soft.length), 1)[0].st.stun = 1;
  }
}

function makeEnemy(d) {
  const s = SPECIES[d.sp];
  const st = d.st || statsOf(d.sp, d.lv, 0);
  const ai = d.ai || ((d.boss || d.raid) ? BOSS_AI[d.sp] : null);
  const am = (d.atkMul || 1) * (ai ? ai.atk : 1) * (d.pvp ? TUNE.pvpAtk : TUNE.enemyAtk);
  let hpMax = Math.round(st.hp * (d.pvp ? TUNE.pvpHp : TUNE.enemyHp) * (d.hpMul || 1) * (ai && !d.raid ? ai.hp : 1));
  if (d.raid) hpMax = d.raidHpMax;
  return {
    sp: d.sp, name: d.title ? d.title + ' ' + s.name : s.name, el: s.el, curEl: s.el, r: s.r, lv: d.lv,
    boss: !!d.boss, raid: !!d.raid, elite: !!d.elite, title: d.title || '', minion: !!d.minion, cocoon: !!s.fod, pvp: !!d.pvp, lead: !!d.lead, oc: d.oc || 0,
    hp: d.raid ? d.raidHp : hpMax, hpMax,
    atk: Math.max(1, Math.round(st.atk * am)), psi: Math.max(1, Math.round(st.psi * am)),
    skill: d.sk || SKILLS[s.skill], cd: rint(1, 3), ai, moveCd: {}, used: {}, charge: null, turnN: 0,
    st: { stun: 0, stunImm: 0, dot: 0, dotDmg: 0, vuln: 0, vulnPct: 0, harden: 0, atkUp: 0, enraged: 0, frac: 0, reflect: 0, reflectPct: 0 },
    enrageMult: 1, flee: d.flee || 0, fled: false,
  };
}

const aliveIdx = b => b.enemies.map((e, j) => (e.hp > 0 && !e.fled) ? j : -1).filter(j => j >= 0);
function currentTarget(b) {
  const a = aliveIdx(b);
  if (!a.length) return -1;
  if (!a.includes(b.target)) b.target = a[0];
  return b.target;
}

/* ---------- player-side controls ---------- */
function canQueue(b, i) {
  const m = b.team[i];
  if (!m || b.over || b.pendingWave) return false;
  if (b.ts.seal > 0 || m.stun > 0) return false;
  if (m.ally) return !m.allyUsed;
  return b.sp >= m.skill.c;
}
function toggleQueue(b, i) {
  const m = b.team[i];
  if (!m) return false;
  if (m.queued) {
    m.queued = false;
    if (!m.ally) b.sp += m.skill.c;
    return true;
  }
  if (!canQueue(b, i)) return false;
  m.queued = true;
  if (!m.ally) b.sp -= m.skill.c;
  return true;
}
function moveMember(b, from, to) {
  if (from === to || from < 0 || to < 0 || from >= b.team.length || to >= b.team.length) return false;
  const [m] = b.team.splice(from, 1);
  b.team.splice(to, 0, m);
  b.stats.reorders++;
  return true;
}
function setTarget(b, j) {
  if (b.enemies[j] && b.enemies[j].hp > 0 && !b.enemies[j].fled) { b.target = j; return true; }
  return false;
}

/* ---------- damage helpers ---------- */
function calcDamage(b, el, en, base, chainMul, opt) {
  opt = opt || {};
  const md = b.mods;
  let em = elemMult(el, en.curEl);
  if (em > 1) em += md.adv;
  if (opt.pierce || md.noRes) em = Math.max(1, em);
  const hp = b.teamHp / b.teamHpMax;
  let more = 1 + md.dmg + (opt.skill ? md.skill : 0) + (opt.basic ? md.basic : 0) + (opt.aoe ? md.aoe : 0) + (en.boss || en.raid || en.elite ? md.boss : 0)
    + (b.waveTurn === 1 ? md.first : 0) + (hp < 0.4 ? md.low : 0) + (hp > 0.8 ? md.high : 0) + (md.ramp ? md.ramp * Math.min(10, b.turn - 1) : 0)
    + (md.prey && (en.st.dot > 0 || en.st.vuln > 0 || en.st.stun > 0) ? md.prey : 0) + (md.exec && en.hp / en.hpMax < 0.35 ? md.exec : 0);
  let dmg = base * em * chainMul * Math.max(0.1, more);
  if (b.ts.atkUp > 0) dmg *= 1 + b.ts.atkUpPct;
  if (b.ts.weak > 0) dmg *= 0.7;
  if (en.st.vuln > 0) dmg *= 1 + en.st.vulnPct;
  if (en.st.harden > 0 && !opt.pierce) dmg *= 0.45;
  const crit = en.st.frac > 0 || rnd() < TUNE.critBase + md.crit;
  if (en.st.frac > 0) en.st.frac--;
  if (crit) dmg *= 1.5 + md.critDmg;
  dmg *= 0.93 + rnd() * 0.14;
  return { dmg: Math.max(1, Math.round(dmg)), crit, em };
}

function damageEnemy(b, j, res, E, src) {
  const en = b.enemies[j];
  const dealt = Math.min(en.hp, res.dmg);
  en.hp = Math.max(0, en.hp - res.dmg);
  b.stats.dmg += dealt;
  if (res.dmg > b.stats.maxHit) b.stats.maxHit = res.dmg;
  E({ t: 'hit', j, dmg: res.dmg, crit: res.crit, em: res.em, hp: en.hp, src });
  // reflecting enemies throw part of every direct blow back at the team (never the killing part)
  if (en.st.reflect > 0 && typeof src === 'number' && b.teamHp > 1) {
    let back = Math.min(b.teamHp - 1, Math.max(1, Math.round(dealt * en.st.reflectPct))), blocked = 0;
    if (b.ts.shield > 0) { blocked = Math.min(b.ts.shield, back); b.ts.shield -= blocked; back -= blocked; }
    b.teamHp -= back;
    E({ t: 'reflect', j, i: src, dmg: back, blocked, hp: b.teamHp, shield: b.ts.shield });
  }
  if (en.hp <= 0) {
    E({ t: 'kill', j });
    b.stats.kills++;
    b.kills.push({ sp: en.sp, lv: en.lv, boss: en.boss, raid: en.raid, r: en.r });
    killSp(b, en, E);
    en.charge = null;
  }
  return dealt;
}

function killSp(b, en, E) {
  const n = TUNE.spKill + b.mods.spKill;
  if (en.raid || !n) return;
  b.sp = Math.min(b.spMax, b.sp + n);
  E({ t: 'sp', sp: b.sp });
}
function healTeam(b, amount, E, kind) {
  amount = Math.round(amount * Math.max(0, 1 + b.mods.healUp));
  if (amount <= 0 || b.teamHp <= 0) return 0;
  const before = b.teamHp;
  b.teamHp = Math.min(b.teamHpMax, b.teamHp + amount);
  if (b.teamHp > before || kind !== 'drain') E({ t: 'heal', amt: b.teamHp - before, hp: b.teamHp, kind: kind || 'skill' });
  const over = amount - (b.teamHp - before);
  if (b.mods.overheal && over > 0) {
    const cap = Math.round(b.teamHpMax * 0.4), sh = Math.min(over, Math.max(0, cap - b.ts.shield));
    if (sh > 0) { b.ts.shield += sh; E({ t: 'shield', shield: b.ts.shield }); }
  }
  return b.teamHp - before;
}

function tryStun(b, j, chance, E) {
  const en = b.enemies[j];
  if (!en || en.hp <= 0) return false;
  let c = chance * (1 + b.mods.stun);
  if (en.boss || en.raid) { if (en.st.stunImm > 0) return false; c *= TUNE.bossStunResist; }
  if (rnd() < c) {
    en.st.stun = 1;
    if (en.boss || en.raid) en.st.stunImm = 3;
    if (en.charge) en.charge.t += 1;
    E({ t: 'estatus', j, kind: 'stun' });
    return true;
  }
  return false;
}

/* ---------- player actions ---------- */
function doAttack(b, i, m, chainMul, chain, E) {
  const j = currentTarget(b);
  if (j < 0) return;
  E({ t: 'act', i, who: m.name, kind: 'attack', j, chain, st: 'atk', el: m.el });
  const res = calcDamage(b, m.el, b.enemies[j], m.atk, chainMul, { basic: 1 });
  let dealt = damageEnemy(b, j, res, E, i);
  if (b.mods.echo && i === 0) {
    const k = currentTarget(b);
    if (k >= 0) dealt += damageEnemy(b, k, calcDamage(b, m.el, b.enemies[k], m.atk * b.mods.echo, chainMul, { basic: 1 }), E, i);
  }
  if (b.mods.drain) healTeam(b, dealt * b.mods.drain, E, 'drain');
  if (b.mods.atkSp && ++b.atkCount % b.mods.atkSp === 0) { b.sp = Math.min(b.spMax, b.sp + 1); E({ t: 'sp', sp: b.sp, gain: 1 }); }
}

/* ---------- status reactions (REACTIONS in mods.js) ----------
   had: ailments the enemy carried before this skill; got: what the skill just added */
function reactOn(b, j, m, had, got, E) {
  const en = b.enemies[j];
  if (!en || en.hp <= 0) return;
  const boost = 1 + b.mods.react;
  const fire = (kind, x) => { b.stats.reactions++; E({ t: 'react', j, kind, name: REACTIONS[kind].n, ...x }); };
  if (got.dot && had.harden) {
    en.st.harden = 0;
    en.st.vuln = Math.max(en.st.vuln, 2); en.st.vulnPct = Math.max(en.st.vulnPct, 0.25);
    fire('thaw');
  }
  if ((got.vuln && had.dot) || (got.dot && had.vuln)) {
    const dmg = Math.max(1, Math.round(en.st.dotDmg * en.st.dot * 1.5 * boost));
    en.st.dot = 0; en.st.dotDmg = 0;
    fire('flashover');
    damageEnemy(b, j, { dmg, crit: false, em: 1 }, E, 'react');
  }
  if ((got.stun && had.vuln) || (got.vuln && had.stun)) {
    en.st.frac = 3; en.st.harden = 0;
    fire('shatter');
  }
  if ((got.stun && had.dot) || (got.dot && had.stun)) {
    fire('overload');
    for (const k of aliveIdx(b)) damageEnemy(b, k, { dmg: Math.max(1, Math.round(m.psi * 1.2 * boost * (0.93 + rnd() * 0.14))), crit: false, em: 1 }, E, 'react');
  }
}

function doSkill(b, i, m, chainMul, chain, E) {
  const sk = m.skill;
  const fx = sk.fx || {};
  E({ t: 'act', i, who: m.name, kind: 'skill', name: sk.n, chain, st: sk.st || 'psi', el: m.el, tg: sk.tg || null, sk: skillKind(sk) });
  b.stats.skills++;
  let dealt = 0;
  if (sk.p && sk.tg) {
    const stat = sk.st === 'atk' ? m.atk : m.psi;
    let targets = [];
    if (sk.tg === 'all') targets = aliveIdx(b);
    else if (sk.tg === 'rand') {
      for (let h = 0; h < (sk.h || 1); h++) {
        const a = aliveIdx(b);
        if (!a.length) break;
        const t0 = currentTarget(b);
        targets.push(h === 0 && t0 >= 0 ? t0 : pick(a));
      }
    } else { const t0 = currentTarget(b); if (t0 >= 0) targets = [t0]; }
    for (const j of targets) {
      const en = b.enemies[j];
      if (!en || en.hp <= 0) continue;
      let base = stat * sk.p;
      if (fx.execute && en.hp / en.hpMax < 0.35) base *= 2;
      const res = calcDamage(b, m.el, en, base, chainMul, { skill: 1, aoe: sk.tg === 'all' });
      dealt += damageEnemy(b, j, res, E, i);
      if (en.hp > 0) {
        const had = { dot: en.st.dot > 0, vuln: en.st.vuln > 0, stun: en.st.stun > 0, harden: en.st.harden > 0 }, got = {};
        const xt = b.mods.stTurns;
        if (fx.stun && !had.stun) got.stun = tryStun(b, j, fx.stun, E);
        else if (fx.stun) tryStun(b, j, fx.stun, E);
        if (fx.dot) { got.dot = !had.dot; en.st.dot = Math.max(en.st.dot, fx.dot[1] + xt); en.st.dotDmg = Math.max(en.st.dotDmg, Math.round(m.psi * fx.dot[0] * (1 + b.mods.dot))); E({ t: 'estatus', j, kind: 'dot' }); }
        if (fx.vuln) { got.vuln = !had.vuln; en.st.vuln = Math.max(en.st.vuln, fx.vuln[1] + xt); en.st.vulnPct = Math.max(en.st.vulnPct, fx.vuln[0]); E({ t: 'estatus', j, kind: 'vuln' }); }
        reactOn(b, j, m, had, got, E);
      }
    }
    const back = (fx.drain || 0) + b.mods.drain;
    if (back && dealt > 0) healTeam(b, dealt * back, E, 'drain');
  }
  if (fx.heal) healTeam(b, m.psi * fx.heal, E, 'skill');
  if (fx.regen) { b.ts.regen = Math.max(b.ts.regen, fx.regen[1]); b.ts.regenPct = Math.max(b.ts.regenPct, fx.regen[0]); E({ t: 'tstatus', kind: 'regen' }); }
  if (fx.shield) { b.ts.shield += Math.round(m.psi * fx.shield * (1 + b.mods.shieldUp)); E({ t: 'shield', shield: b.ts.shield }); }
  if (fx.guard) { b.ts.guard = Math.max(b.ts.guard, fx.guard[1]); b.ts.guardPct = Math.max(b.ts.guard > 0 ? b.ts.guardPct : 0, fx.guard[0]); E({ t: 'tstatus', kind: 'guard' }); }
  if (fx.atkUp) { b.ts.atkUp = Math.max(b.ts.atkUp, fx.atkUp[1]); b.ts.atkUpPct = Math.max(b.ts.atkUpPct, fx.atkUp[0]); E({ t: 'tstatus', kind: 'atkUp' }); }
  if (fx.cleanse) { b.ts.poison = 0; b.ts.poisonDmg = 0; b.ts.seal = 0; b.ts.weak = 0; b.ts.exposed = 0; b.ts.frozen = 0; E({ t: 'tstatus', kind: 'cleanse' }); }
  if (fx.sp) { b.sp = Math.min(b.spMax, b.sp + fx.sp); E({ t: 'sp', sp: b.sp, gain: fx.sp }); }
}

/* ---------- enemy actions ---------- */
const SLOT_W = [30, 22, 17, 13, 10, 8];
function pickSlot(b) {
  const n = b.team.length;
  let tot = 0;
  for (let i = 0; i < n; i++) tot += SLOT_W[i] || 6;
  let r = rnd() * tot;
  for (let i = 0; i < n; i++) { r -= SLOT_W[i] || 6; if (r <= 0) return i; }
  return 0;
}
function hitTeam(b, en, j, base, E, o) {
  o = o || {};
  const i = o.slot != null ? o.slot : pickSlot(b);
  const m = b.team[i];
  const em = elemMult(en.curEl, m.el);
  let dmg = base * em;
  if (en.st.atkUp > 0) dmg *= 1.3;
  if (en.st.enraged) dmg *= en.enrageMult;
  dmg *= 1 - b.mods.guard;
  if (b.ts.guard > 0) dmg *= 1 - b.ts.guardPct;
  if (b.braced > 0) dmg *= 1 - b.braced;
  if (b.ts.exposed > 0) dmg *= 1.25;
  dmg *= 0.92 + rnd() * 0.16;
  dmg = Math.max(1, Math.round(dmg));
  if (b.ward > 0) { b.ward--; E({ t: 'phit', j, i, dmg: 0, blocked: dmg, em, big: !!o.big, hp: b.teamHp, shield: b.ts.shield, ward: 1 }); return 0; }
  const full = dmg;
  let blocked = 0;
  if (b.ts.shield > 0) { blocked = Math.min(b.ts.shield, dmg); b.ts.shield -= blocked; dmg -= blocked; }
  b.teamHp = Math.max(0, b.teamHp - dmg);
  b.stats.taken += dmg;
  E({ t: 'phit', j, i, dmg, blocked, em, big: !!o.big, hp: b.teamHp, shield: b.ts.shield });
  if (b.mods.thorns && en.hp > 0) damageEnemy(b, j, { dmg: Math.max(1, Math.round(full * b.mods.thorns)), crit: false, em: 1 }, E, 'thorns');
  return dmg;
}

function enemyGenericSkill(b, j, en, E) {
  const sk = en.skill;
  const fx = sk.fx || {};
  E({ t: 'eskill', j, name: sk.n });
  if (sk.p && sk.tg) {
    const stat = sk.st === 'atk' ? en.atk : en.psi;
    let dealt = 0;
    if (sk.tg === 'all') {
      const per = stat * sk.p * 1.5 / b.team.length;
      for (let i = 0; i < b.team.length && b.teamHp > 0; i++) dealt += hitTeam(b, en, j, per, E, { slot: i });
    } else if (sk.tg === 'rand') {
      for (let h = 0; h < (sk.h || 1) && b.teamHp > 0; h++) dealt += hitTeam(b, en, j, stat * sk.p * 0.8, E);
    } else dealt += hitTeam(b, en, j, stat * sk.p * 0.75, E);
    if (fx.drain && dealt > 0) { en.hp = Math.min(en.hpMax, en.hp + Math.round(dealt * fx.drain)); E({ t: 'eheal', j, hp: en.hp }); }
    if (fx.stun && rnd() < fx.stun * 0.6) stunMembers(b, 1, E);
    if (fx.dot) poisonTeam(b, Math.round(en.psi * fx.dot[0] * 0.6), fx.dot[1], E);
    if (fx.vuln) { b.ts.exposed = Math.max(b.ts.exposed, fx.vuln[1]); E({ t: 'tstatus', kind: 'exposed', bad: true }); }
  } else {
    if (fx.heal) {
      const a = aliveIdx(b);
      let low = j;
      for (const k of a) if (b.enemies[k].hp / b.enemies[k].hpMax < b.enemies[low].hp / b.enemies[low].hpMax) low = k;
      const t = b.enemies[low];
      t.hp = Math.min(t.hpMax, t.hp + Math.round(en.psi * fx.heal * 0.9));
      E({ t: 'eheal', j: low, hp: t.hp });
    }
    if (fx.shield || fx.guard) { en.st.harden = 2; E({ t: 'estatus', j, kind: 'harden' }); }
    if (fx.atkUp) { for (const k of aliveIdx(b)) b.enemies[k].st.atkUp = 3; E({ t: 'estatus', j, kind: 'atkUp' }); }
    if (fx.sp && !en.charge) { en.charge = { t: 1, mult: 2.2, name: sk.n + ' Overload' }; E({ t: 'echarge', j, name: en.charge.name, turns: 1 }); }
    if (fx.cleanse) { for (const k of aliveIdx(b)) { const s = b.enemies[k].st; s.dot = 0; s.vuln = 0; } }
    if (fx.regen && !fx.heal) { en.hp = Math.min(en.hpMax, en.hp + Math.round(en.hpMax * fx.regen[0] * 2)); E({ t: 'eheal', j, hp: en.hp }); }
  }
}

function stunMembers(b, n, E) {
  const idx = b.team.map((m, i) => i).filter(i => b.team[i].stun <= 0);
  for (let k = 0; k < n && idx.length; k++) {
    const i = idx.splice(Math.floor(rnd() * idx.length), 1)[0];
    b.team[i].stun = 1;
    if (b.team[i].queued) { b.team[i].queued = false; if (!b.team[i].ally) b.sp = Math.min(b.spMax, b.sp + b.team[i].skill.c); }
    E({ t: 'pstatus', i, kind: 'stun' });
  }
}
function poisonTeam(b, dmg, turns, E) {
  b.ts.poison = Math.max(b.ts.poison, turns);
  b.ts.poisonDmg = Math.max(b.ts.poisonDmg, Math.max(1, dmg));
  E({ t: 'tstatus', kind: 'poison', bad: true });
}

function bossMove(b, j, en, E) {
  const ai = en.ai;
  if (!ai) return false;
  for (const mv of ai.moves) {
    const id = mv.name;
    if (mv.once && en.used[id]) continue;
    if (mv.hpBelow && en.hp / en.hpMax > mv.hpBelow) continue;
    if (mv.every && en.turnN % mv.every !== 0) continue;
    if (mv.cd && (en.moveCd[id] || 0) > 0) continue;
    if (mv.cd && !mv.every && !mv.hpBelow && rnd() > 0.7) continue;
    if (mv.k === 'enrage' && en.st.enraged) continue;
    if (mv.k === 'summon' && b.enemies.filter(e => e.hp > 0).length >= 4) continue;
    if (mv.k === 'charge' && en.charge) continue;
    // execute
    if (mv.cd) en.moveCd[id] = mv.cd;
    if (mv.once) en.used[id] = 1;
    switch (mv.k) {
      case 'charge':
        en.charge = { t: mv.t, mult: mv.mult, name: mv.name };
        E({ t: 'echarge', j, name: mv.name, turns: mv.t });
        return true;
      case 'poison':
        E({ t: 'eskill', j, name: mv.name });
        hitTeam(b, en, j, en.psi * 0.6, E);
        poisonTeam(b, Math.round(b.teamHpMax * mv.pct), 3, E);
        return true;
      case 'heal':
        en.hp = Math.min(en.hpMax, en.hp + Math.round(en.hpMax * mv.pct));
        E({ t: 'eskill', j, name: mv.name });
        E({ t: 'eheal', j, hp: en.hp });
        return true;
      case 'harden':
        en.st.harden = mv.turns + 1;
        E({ t: 'eskill', j, name: mv.name });
        E({ t: 'estatus', j, kind: 'harden' });
        return true;
      case 'enrage':
        en.st.enraged = 1; en.enrageMult = mv.mult;
        E({ t: 'eskill', j, name: mv.name });
        E({ t: 'estatus', j, kind: 'enrage' });
        return true;
      case 'seal':
        b.ts.seal = Math.max(b.ts.seal, mv.turns + 1);
        for (const m of b.team) if (m.queued) { m.queued = false; if (!m.ally) b.sp = Math.min(b.spMax, b.sp + m.skill.c); }
        E({ t: 'eskill', j, name: mv.name });
        E({ t: 'tstatus', kind: 'seal', bad: true });
        hitTeam(b, en, j, en.psi * 0.7, E);
        return true;
      case 'stun':
        E({ t: 'eskill', j, name: mv.name });
        hitTeam(b, en, j, en.atk * 0.8, E);
        stunMembers(b, mv.n, E);
        return true;
      case 'weaken':
        b.ts.weak = Math.max(b.ts.weak, mv.turns + 1);
        E({ t: 'eskill', j, name: mv.name });
        E({ t: 'tstatus', kind: 'weak', bad: true });
        return true;
      case 'summon': {
        E({ t: 'eskill', j, name: mv.name });
        const lv = Math.max(1, en.lv - 4);
        for (let k = 0; k < mv.n; k++) {
          const ne = makeEnemy({ sp: mv.sp, lv, minion: true });
          b.enemies.push(ne);
          E({ t: 'espawn', j: b.enemies.length - 1 });
        }
        return true;
      }
      case 'shift': {
        const order = ['radiant', 'blaze', 'tide', 'grove', 'umbral'];
        const nx = order[(order.indexOf(en.curEl) + 1) % order.length];
        en.curEl = nx;
        E({ t: 'eshift', j, el: nx, name: mv.name });
        return true;
      }
      case 'freeze':   // the SP gauge stops refilling
        b.ts.frozen = Math.max(b.ts.frozen, mv.turns);
        E({ t: 'eskill', j, name: mv.name });
        E({ t: 'tstatus', kind: 'frozen', bad: true });
        hitTeam(b, en, j, en.atk * 0.6, E);
        return true;
      case 'shuffle': {   // the formation changes places; queued skills stay with their Wraith
        for (let i = b.team.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [b.team[i], b.team[k]] = [b.team[k], b.team[i]]; }
        E({ t: 'eskill', j, name: mv.name });
        E({ t: 'shuffle' });
        hitTeam(b, en, j, en.psi * 0.6, E);
        return true;
      }
      case 'reflect':
        en.st.reflect = mv.turns + 1; en.st.reflectPct = mv.pct;
        E({ t: 'eskill', j, name: mv.name });
        E({ t: 'estatus', j, kind: 'reflect' });
        return true;
      case 'leech': {
        E({ t: 'eskill', j, name: mv.name });
        const got = hitTeam(b, en, j, Math.max(en.atk, en.psi) * mv.mult, E);
        if (got > 0) { en.hp = Math.min(en.hpMax, en.hp + Math.round(got * mv.pct)); E({ t: 'eheal', j, hp: en.hp }); }
        return true;
      }
      case 'strip':
        b.ts.shield = 0; b.ts.guard = 0; b.ts.atkUp = 0; b.ts.regen = 0;
        E({ t: 'eskill', j, name: mv.name });
        E({ t: 'tstatus', kind: 'strip', bad: true });
        hitTeam(b, en, j, en.psi * 1.0, E);
        return true;
    }
  }
  return false;
}

function enemyAct(b, j, en, E) {
  en.turnN++;
  if (en.st.stun > 0) { en.st.stun--; E({ t: 'eskip', j }); return; }
  if (en.charge) {
    en.charge.t--;
    if (en.charge.t <= 0) {
      const c = en.charge;
      en.charge = null;
      E({ t: 'eskill', j, name: c.name, big: true });
      hitTeam(b, en, j, Math.max(en.atk, en.psi) * c.mult, E, { big: true });
    } else E({ t: 'echarging', j, turns: en.charge.t });
    return;
  }
  if (en.ai && bossMove(b, j, en, E)) return;
  en.cd--;
  if (!en.ai && en.skill && en.cd <= 0 && rnd() < 0.5) {
    en.cd = 3 + rint(0, 1);
    enemyGenericSkill(b, j, en, E);
    return;
  }
  E({ t: 'eattack', j });
  hitTeam(b, en, j, en.atk, E);
}

// a fatal blow: Phoenix effects (once) keep the team standing at 35% HP
function teamDown(b, E) {
  if (b.teamHp > 0) return false;
  b.teamHp = 0;
  if (b.phoenix > 0) {
    b.phoenix--; b.phoenixUsed = true;
    b.teamHp = Math.max(1, Math.round(b.teamHpMax * 0.35));
    b.ts.poison = 0; b.ts.poisonDmg = 0;
    E({ t: 'phoenix', hp: b.teamHp });
    return false;
  }
  b.over = 'lose';
  E({ t: 'defeat' });
  return true;
}
function endOfTurn(b, E) {
  if (b.ts.poison > 0 && b.teamHp > 0) {
    const d = Math.max(1, Math.round(b.ts.poisonDmg * (1 - (b.braced || 0))));
    b.teamHp = Math.max(0, b.teamHp - d);
    E({ t: 'pdot', dmg: d, hp: b.teamHp });
    b.ts.poison--;
    if (!b.ts.poison) b.ts.poisonDmg = 0;
  }
  if (b.mods.bleed && b.teamHp > 1) {
    const d = Math.min(b.teamHp - 1, Math.max(1, Math.round(b.teamHpMax * b.mods.bleed)));
    b.teamHp -= d;
    E({ t: 'pdot', dmg: d, hp: b.teamHp });
  }
  let heal = 0;
  if (b.mods.heal) heal += b.teamHpMax * b.mods.heal;
  if (b.ts.regen > 0) { heal += b.teamHpMax * b.ts.regenPct; b.ts.regen--; if (!b.ts.regen) b.ts.regenPct = 0; }
  if (heal > 0 && b.teamHp > 0) healTeam(b, heal, E, 'regen');
  for (const k of ['guard', 'atkUp', 'seal', 'weak', 'exposed']) if (b.ts[k] > 0) b.ts[k]--;
  if (!b.ts.guard) b.ts.guardPct = 0;
  if (!b.ts.atkUp) b.ts.atkUpPct = 0;
  for (const m of b.team) if (m.stun > 0 && m.stunFresh) m.stunFresh = false;
  for (let j = 0; j < b.enemies.length; j++) {
    const en = b.enemies[j];
    if (en.hp <= 0 || en.fled) continue;
    if (en.st.dot > 0) {
      const d = Math.min(en.hp, en.raid ? en.st.dotDmg : en.st.dotDmg);
      en.hp = Math.max(0, en.hp - d);
      b.stats.dmg += d;
      E({ t: 'edot', j, dmg: d, hp: en.hp });
      en.st.dot--;
      if (!en.st.dot) en.st.dotDmg = 0;
      if (en.hp <= 0) {
        E({ t: 'kill', j });
        b.stats.kills++;
        b.kills.push({ sp: en.sp, lv: en.lv, boss: en.boss, raid: en.raid, r: en.r });
        killSp(b, en, E);
        continue;
      }
    }
    for (const k of ['vuln', 'harden', 'atkUp', 'stunImm', 'reflect']) if (en.st[k] > 0) en.st[k]--;
    if (!en.st.vuln) en.st.vulnPct = 0;
    for (const id in en.moveCd) if (en.moveCd[id] > 0) en.moveCd[id]--;
    if (en.flee && b.waveTurn >= en.flee) { en.fled = true; en.charge = null; E({ t: 'flee', j }); }
  }
}

function checkWaveClear(b, E) {
  if (aliveIdx(b).length) return false;
  if (b.wave < b.waves.length - 1) { b.pendingWave = true; E({ t: 'waveclear', wave: b.wave }); }
  else { b.over = 'win'; E({ t: 'victory' }); }
  return true;
}

function startNextWave(b) {
  if (!b.pendingWave) return;
  b.wave++;
  spawnWave(b);
  let refund = 0;
  for (const m of b.team) if (m.queued) { m.queued = false; if (!m.ally) refund += m.skill.c; }
  b.sp = Math.min(b.spMax, b.sp + refund + TUNE.spWave);
}

// Charge: nobody acts this turn. Queued skills are refunded, the gauge gains chargeSp of max SP and the team
// takes chargeGuard less damage until the turn ends (the usual per-turn SP still arrives at the end of the turn).
function chargePhase(b, E) {
  for (const m of b.team) {
    if (m.queued) { m.queued = false; if (!m.ally) b.sp = Math.min(b.spMax, b.sp + m.skill.c); }
    if (m.stun > 0) m.stun--;
  }
  const before = b.sp;
  b.sp = Math.min(b.spMax, b.sp + chargeGain(b));
  b.braced = TUNE.chargeGuard;
  b.stats.charges++;
  E({ t: 'charge', gain: b.sp - before, sp: b.sp, guard: b.braced });
  if (b.mods.chargeHeal) healTeam(b, b.teamHpMax * b.mods.chargeHeal, E, 'skill');
}
const chargeGain = b => Math.max(1, Math.round(b.spMax * (TUNE.chargeSp + b.mods.chargeSp)));
function chargeTurn(b) {
  if (!b || b.over || b.pendingWave) return [];
  b.charging = true;
  return resolveTurn(b);
}
function resolveTurn(b) {
  const ev = resolveTurnInner(b);
  b.charging = false;
  b.braced = 0;
  return ev;
}
function resolveTurnInner(b) {
  const ev = [];
  const E = o => ev.push(o);
  if (b.over || b.pendingWave) return ev;
  if (b.charging) chargePhase(b, E);
  else playerPhase(b, E);
  if (checkWaveClear(b, E)) { b.turn++; turnSp(b, E); return ev; }
  return enemyPhaseAndEnd(b, ev, E);
}
// the per-turn SP: every turn that ends with the team standing pays it, whatever the team did
function turnSp(b, E) {
  if (b.over === 'lose') return;
  if (b.ts.frozen > 0) { b.ts.frozen--; return; }
  b.sp = Math.min(b.spMax, b.sp + b.spRegen);
  E({ t: 'sp', sp: b.sp, regen: true });
}
function playerPhase(b, E) {
  // ----- player phase -----
  const queuedAll = b.team.length >= 6 && b.team.every(m => m.queued);
  if (queuedAll) b.stats.fullChorus = true;
  let prevEl = null, chain = 0;
  for (let i = 0; i < b.team.length; i++) {
    const m = b.team[i];
    if (!aliveIdx(b).length) break;
    if (m.stun > 0) {
      m.stun--;
      m.queued = false;
      E({ t: 'pskip', i });
      prevEl = null; chain = 0;
      continue;
    }
    if (prevEl === m.el) chain++; else chain = 0;
    prevEl = m.el;
    if (chain + 1 > b.stats.maxChain) b.stats.maxChain = chain + 1;
    const chainMul = 1 + chain * (TUNE.chainStep + b.mods.chain);
    if (m.queued) {
      m.queued = false;
      if (m.ally) m.allyUsed = true;
      doSkill(b, i, m, chainMul, chain, E);
    } else doAttack(b, i, m, chainMul, chain, E);
  }
  // ----- support strike -----
  if (aliveIdx(b).length && b.support.length && rnd() < 0.14) {
    const a = pick(b.support);
    const j = currentTarget(b);
    if (j >= 0) {
      E({ t: 'support', name: a.name, el: a.el, j });
      const res = calcDamage(b, a.el, b.enemies[j], a.power, 1);
      damageEnemy(b, j, res, E, 'support');
      b.stats.supports++;
    }
  }
}
function enemyPhaseAndEnd(b, ev, E) {
  // ----- enemy phase -----
  E({ t: 'ephase' });
  const acting = b.enemies.length; // enemies summoned during this phase act from the next turn
  for (let j = 0; j < acting; j++) {
    const en = b.enemies[j];
    if (en.hp <= 0 || en.fled) continue;
    enemyAct(b, j, en, E);
    if (b.teamHp <= 0 && b.phoenix > 0) teamDown(b, E);
    if (b.teamHp <= 0) break;
  }
  if (teamDown(b, E)) return ev;
  // ----- end of turn -----
  endOfTurn(b, E);
  if (teamDown(b, E)) return ev;
  b.turn++;
  b.waveTurn++;
  turnSp(b, E);
  if (checkWaveClear(b, E)) return ev;
  if (b.turnLimit && b.turn > b.turnLimit) { b.over = 'timeout'; E({ t: 'timeout' }); }
  return ev;
}

function reviveTeam(b) {
  b.teamHp = b.teamHpMax;
  b.ts.poison = 0; b.ts.poisonDmg = 0; b.ts.seal = 0; b.ts.weak = 0; b.ts.exposed = 0; b.ts.frozen = 0;
  for (const m of b.team) m.stun = 0;
  b.sp = b.spMax;
  b.over = null;
  b.revives++;
}

/* ---------- auto-battle planner ---------- */
function autoPlan(b) {
  if (b.over || b.pendingWave) return;
  b.charging = false;
  const alive = aliveIdx(b);
  if (!alive.length) return;
  autoPick(b, alive);
  const hp = b.teamHp / b.teamHpMax;
  const danger = alive.some(j => b.enemies[j].charge && b.enemies[j].charge.t <= 1);
  const mirror = hp < 0.6 && alive.every(j => b.enemies[j].st.reflect > 0) && !b.team.some(m => m.queued && m.skill.p);
  if ((danger && hp < 0.75 || mirror) && !b.team.some(m => m.queued)) b.charging = true;
}
function autoPick(b, alive) {
  // pick target
  let best = alive[0], bestScore = -Infinity;
  for (const j of alive) {
    const en = b.enemies[j];
    let s = 0;
    if (en.charge) s += 400;
    s += (1 - en.hp / en.hpMax) * 120;
    for (const m of b.team) s += (elemMult(m.el, en.curEl) - 1) * 35;
    if (en.boss || en.raid) s += alive.length > 1 ? -40 : 0;
    s -= en.hp / Math.max(1, b.teamHpMax) * 10;
    if (s > bestScore) { bestScore = s; best = j; }
  }
  b.target = best;
  if (b.ts.seal > 0) return;
  const hpPct = b.teamHp / b.teamHpMax;
  const danger = alive.some(j => b.enemies[j].charge && b.enemies[j].charge.t <= 1);
  const bossPresent = alive.some(j => b.enemies[j].boss || b.enemies[j].raid);
  const lastWave = b.wave === b.waves.length - 1;
  const healerIdx = b.team.findIndex(m => !m.ally && (m.skill.fx || {}).heal && !m.skill.p);
  const reserve = (healerIdx >= 0 && hpPct > 0.55 && (bossPresent || lastWave)) ? b.team[healerIdx].skill.c : 0;
  const totalEnemyHp = alive.reduce((a, j) => a + b.enemies[j].hp, 0);
  for (let i = 0; i < b.team.length; i++) {
    const m = b.team[i];
    if (m.queued || m.stun > 0) continue;
    const sk = m.skill, fx = sk.fx || {};
    const kind = skillKind(sk);
    let want = false;
    if (kind === 'heal') want = hpPct < (bossPresent ? 0.62 : 0.5) || (fx.cleanse && b.ts.poison > 0 && hpPct < 0.8);
    else if (kind === 'defend') want = danger || hpPct < 0.4;
    else if (kind === 'charge') want = b.sp <= b.spMax - fx.sp;
    else if (kind === 'buff') want = bossPresent || alive.length >= 2;
    else {
      // damage skill: avoid overkill on trivial waves
      want = !(totalEnemyHp < m.atk * 1.2 && !bossPresent);
      if (sk.tg === 'all' && alive.length === 1 && !bossPresent) want = sk.c <= 5;
    }
    if (!want) continue;
    if (m.ally) { if (bossPresent || lastWave || kind === 'heal') toggleQueue(b, i); continue; }
    const keep = (kind === 'heal' || kind === 'defend') ? 0 : reserve;
    if (b.sp - sk.c >= keep) toggleQueue(b, i);
  }
}
