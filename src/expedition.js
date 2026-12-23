/* ============================================================
   WRAITHBINDER — Expedition: a branching 12-floor run with relics (no DOM)
   Every Wraith fights at the same level, so a Lv 1 card is as good as a trained one. Team HP carries over
   from battle to battle. The map and its rule change every Monday 00:00 UTC, the same for everyone.
   ============================================================ */

/* ---------- relics ----------  r: 1 common, 2 rare, 3 epic; curse: a trade-off; g: glyph */
const RELICS = {};
[
  { id: 'whet', n: 'Pier Whetstone', r: 1, g: 'blade', atk: 0.12, f: 'It has sharpened every hook in Rust Harbor.' },
  { id: 'lens', n: 'Cracked Lens', r: 1, g: 'eye', psi: 0.12, f: 'It focuses better since it broke.' },
  { id: 'plate', n: 'Riveted Plate', r: 1, g: 'shield', hp: 0.16, f: 'Somebody scratched a height chart into it.' },
  { id: 'gauze', n: 'Clinic Gauze', r: 1, g: 'heart', heal: 0.02, f: "LANTERN's handwriting: “Change daily. I mean it.”" },
  { id: 'cell', n: 'Leaky Power Cell', r: 1, g: 'bolt', spMax: 4, f: 'Do not lick it. Somebody has.' },
  { id: 'start', n: 'Head Start', r: 1, g: 'arrow', first: 0.3, f: 'A race whistle with one good blow left.' },
  { id: 'bell', n: 'Warning Bell', r: 1, g: 'bell', ward: 1, f: 'It rings a moment before trouble does.' },
  { id: 'coal', n: 'Coal in a Jar', r: 1, g: 'flame', openBurn: 2, f: 'Still glowing. Still complaining.' },
  { id: 'chalk', n: 'Weak-Point Chalk', r: 1, g: 'target', openVuln: 2, f: 'X marks the soft part.' },
  { id: 'bolt', n: 'Lucky Bolt', r: 1, g: 'star', crit: 0.1, f: 'It fell off a crab. The crab has not noticed.' },
  { id: 'harness', n: 'Braced Harness', r: 1, g: 'anchor', chargeSp: 0.15, chargeHeal: 0.06, f: 'Rated for four tons or one bad idea.' },
  { id: 'fuse', n: 'Slow Fuse', r: 1, g: 'spiral', ramp: 0.05, f: 'Patience, then not.' },
  { id: 'hymn', n: 'Torn Hymn Sheet', r: 1, g: 'note', skill: 0.14, f: 'The last line is missing. Good.' },
  { id: 'brass', n: 'Brass Knuckles', r: 1, g: 'fist', basic: 0.35, f: 'Property of the Night Shift.' },
  { id: 'umbrella', n: 'Office Umbrella', r: 1, g: 'umbrella', openShield: 0.15, f: 'A husk held it out to you and walked on.' },
  { id: 'coil', n: 'Static Coil', r: 2, g: 'bolt', atkSp: 4, f: 'Every few blows, it remembers it is a battery.' },
  { id: 'fang', n: 'Leech Circuit', r: 2, g: 'drop', drain: 0.07, f: 'It hums when you are winning.' },
  { id: 'briar', n: 'Briar Coat', r: 2, g: 'thorn', thorns: 0.4, f: 'Hug-proof.' },
  { id: 'catalyst', n: 'Volatile Catalyst', r: 2, g: 'flask', react: 0.7, stun: 0.25, f: 'Shake well. Then run.' },
  { id: 'bellows', n: 'Furnace Bellows', r: 2, g: 'flame', dot: 0.6, stTurns: 1, f: 'Slagheart kept it by the bed.' },
  { id: 'riddle', n: 'Pale Riddle', r: 2, g: 'eye', openStun: 1, f: 'Something hears it and stops to think.' },
  { id: 'nail', n: "Giant's Nail", r: 2, g: 'blade', boss: 0.35, f: 'Pulled from something that did not want to stop.' },
  { id: 'ledger', n: "Reaper's Ledger", r: 2, g: 'skull', exec: 0.45, f: 'The names are written in the future tense.' },
  { id: 'compass', n: 'Element Compass', r: 2, g: 'compass', adv: 0.4, f: 'It points at whatever hates you least.' },
  { id: 'mask', n: 'Neutral Mask', r: 2, g: 'mask', noRes: 1, f: 'No element. No opinion.' },
  { id: 'metronome', n: 'Chain Metronome', r: 2, g: 'note', chain: 0.1, f: 'Tick. Tick. Together.' },
  { id: 'drum', n: 'War Drum', r: 2, g: 'drum', spKill: 2, f: 'The skin is synthetic. Probably.' },
  { id: 'cup', n: 'Overflowing Cup', r: 2, g: 'cup', overheal: 1, healUp: 0.25, f: 'It never empties and never apologises.' },
  { id: 'pearl', n: 'Oracle Pearl', r: 2, g: 'drop', healUp: 0.2, shieldUp: 0.5, f: 'It saw you picking it up.' },
  { id: 'storm', n: 'Bottled Storm', r: 2, g: 'spiral', aoe: 0.28, f: 'Contents under considerable pressure.' },
  { id: 'mirror', n: 'Echo Mirror', r: 2, g: 'mirror', echo: 0.7, f: 'Your reflection swings second.' },
  { id: 'edge', n: "Duelist's Edge", r: 2, g: 'blade', critDmg: 0.55, f: 'One clean cut is a kind of manners.' },
  { id: 'lastlight', n: 'Last Lantern', r: 2, g: 'lamp', low: 0.5, f: 'It burns brightest when there is nothing left to burn.' },
  { id: 'standard', n: 'Unbroken Standard', r: 2, g: 'flag', high: 0.26, f: 'Keep it clean. Keep it up.' },
  { id: 'heart', n: 'Reactor Heart', r: 3, g: 'heart', sp: 1, f: 'It beats once a turn, for you.' },
  { id: 'quill', n: "Archivist's Quill", r: 3, g: 'quill', cost: 1, f: 'It crosses out one word of every price.' },
  { id: 'ash', n: 'Phoenix Ash', r: 3, g: 'flame', phoenix: 1, f: 'Warm. Waiting.' },
  { id: 'prism', n: 'Prism of Accord', r: 3, g: 'star', div: 0.06, f: 'Five colours agree on something at last.' },
  { id: 'crown', n: 'Borrowed Crown', r: 3, g: 'crown', lead: 0.6, f: 'It is a loan. It keeps saying so.' },
  { id: 'comet', n: 'Comet Tail', r: 3, g: 'arrow', last: 0.75, f: 'The end of the line hits hardest.' },
  { id: 'hunter', n: 'Hunter Protocol', r: 3, g: 'target', prey: 0.38, f: 'Seraph ZERO wrote it. Nobody signed it.' },
  { id: 'aegis', n: 'Aegis Fragment', r: 3, g: 'shield', guard: 0.16, f: 'A corner of the shield that held the harbor.' },
  { id: 'glass', n: 'Glass Heart', r: 2, curse: 1, g: 'heart', dmg: 0.5, hp: -0.25, f: 'You can see right through it. So can they.' },
  { id: 'contract', n: 'Blood Contract', r: 2, curse: 1, g: 'quill', dmg: 0.4, bleed: 0.04, f: 'The fine print is moving.' },
  { id: 'regent', n: "Regent's Decree", r: 2, curse: 1, g: 'crown', lead: 1, rest: -0.15, f: 'One rules. The rest applaud.' },
  { id: 'vow', n: 'Vow of Silence', r: 2, curse: 1, g: 'mask', basic: 1, skill: -0.3, f: 'Say nothing. Hit everything.' },
  { id: 'die', n: 'Cracked Die', r: 2, curse: 1, g: 'die', crit: 0.12, critDmg: 0.6, guard: -0.15, f: 'It has seven sides. Do not count them.' },
  { id: 'idol', n: 'Hungry Idol', r: 2, curse: 1, g: 'skull', spKill: 3, atk: 0.15, psi: 0.15, healUp: -0.5, f: 'Feed it. Keep feeding it.' },
  // earned at camps and in encounters, never offered
  { id: 'drill', n: 'Field Drill', r: 1, g: 'fist', hidden: 1, stack: 1, atk: 0.07, psi: 0.07, f: 'Again. From the top.' },
  { id: 'scar', n: 'Old Scar', r: 1, g: 'heart', hidden: 1, stack: 1, hp: 0.08, f: 'It aches before rain.' },
].forEach(x => { RELICS[x.id] = x; });
const RELIC_R = ['', 'Common', 'Rare', 'Epic'];

/* ---------- the rule of the week ---------- */
const EXP_RULES = [
  { id: 'thin', n: 'Thin Air', d: 'Max SP −5, but the gauge gains 1 more SP every turn.', mod: { spMax: -5, sp: 1 } },
  { id: 'ember', n: 'Ember Wind', d: 'Every enemy arrives Burning. Enemies hit 10% harder.', mod: { openBurn: 2 }, foeAtk: 1.1 },
  { id: 'eclipse', n: 'Half Eclipse', d: 'Radiant and Umbral Wraiths: ATK & PSI +20%.', mod: { els: ['radiant', 'umbral'], atk: 0.2, psi: 0.2 } },
  { id: 'glass', n: 'Glass Week', d: 'Everything breaks faster: your damage +30%, damage taken +20%.', mod: { dmg: 0.3, guard: -0.2 } },
  { id: 'flood', n: 'High Water Mark', d: 'Tide and Grove Wraiths: HP +25%. Healing +20%.', mod: { els: ['tide', 'grove'], hp: 0.25, healUp: 0.2 } },
  { id: 'hunt', n: 'Open Season', d: 'More elites on the map, and every elite leaves four relics to choose from.', elite: 1.8, eliteOffer: 4 },
  { id: 'forge', n: 'Hot Metal', d: 'Blaze Wraiths: ATK & PSI +25%. Status Reactions deal 40% more.', mod: { els: ['blaze'], atk: 0.25, psi: 0.25, react: 0.4 } },
  { id: 'fair', n: "RAKE's Clearance", d: 'Every relic choice has four options. Camps heal a third less.', offer: 4, camp: 0.67 },
];
const EXP_FLOORS = 12, EXP_LANES = 4, EXP_LV = 60, EXP_SP = 21;
const EXP_NORM = [0, 0.94, 0.95, 0.96, 0.98, 1];   // what is left of the rarity gap (rarer Wraiths still have stronger, dearer skills)
const EXP_THREAT_MAX = 15;
const EXP_TUNE = { hp0: 0.7, hpF: 0.09, atk0: 0.83, atkF: 0.102, threatHp: 0.08, threatAtk: 0.045, eliteHp: 1.9, eliteAtk: 1.12, boss1: 3.2, boss2: 5, bossAtk: 1.05, rest: 0.35, breather: 0.05 };   // calibrated with test/expsim.js
const EXP_KIND = {
  fight: { n: 'Skirmish', d: 'A normal fight. The winner picks a relic.', i: 'sword' },
  elite: { n: 'Elite', d: 'One dangerous Wraith with a trick of its own. Better relics.', i: 'skull' },
  boss: { n: 'Warden', d: 'The way up goes through it. Leaves an Epic relic.', i: 'crown' },
  camp: { n: 'Camp', d: 'Rest and recover team HP, or train instead.', i: 'camp' },
  event: { n: 'Signal', d: 'Somebody, or something, is on this frequency.', i: 'radio' },
  cache: { n: 'Cache', d: 'A sealed Consortium crate. A relic without a fight.', i: 'chest' },
};
const EXP_POINTS = { fight: 100, elite: 180, boss: 400, camp: 20, event: 30, cache: 20, clear: 500, hp: 300 };
const EXP_MILESTONES = [
  { at: 300, r: { cr: 3000, bp: 150 } }, { at: 800, r: { items: { tome: 4 } } }, { at: 1500, r: { ae: 6 } }, { at: 2400, r: { ae: 8, items: { serum: 1 } } },
  { at: 3400, r: { items: { chip: 1, tome: 6 } } }, { at: 4800, r: { ae: 12, items: { code: 1 } } }, { at: 6500, r: { ae: 15, items: { codex: 1 } } }, { at: 9000, r: { ae: 25, items: { chip: 1, codex: 1 } } },
];
const ELITE_TRICKS = [
  { n: 'Ironclad', hp: 1.05, atk: 0.95, moves: [{ k: 'harden', cd: 3, name: 'Close Ranks', turns: 1 }, { k: 'charge', every: 4, name: 'Breaker Blow', mult: 2.1, t: 1 }] },
  { n: 'Rabid', hp: 0.9, atk: 1.12, moves: [{ k: 'enrage', hpBelow: 0.6, name: 'Bloodlust', mult: 1.35 }, { k: 'charge', every: 3, name: 'Lunge', mult: 1.8, t: 1 }] },
  { n: 'Venomous', hp: 1, atk: 0.95, moves: [{ k: 'poison', cd: 3, name: 'Venom Mist', pct: 0.025 }, { k: 'charge', every: 4, name: 'Toxic Burst', mult: 2, t: 1 }] },
  { n: 'Hexing', hp: 0.95, atk: 1, moves: [{ k: 'weaken', cd: 4, name: 'Wither', turns: 2 }, { k: 'stun', cd: 4, name: 'Binding Word', n: 1 }] },
  { n: 'Undying', hp: 0.95, atk: 0.95, moves: [{ k: 'heal', hpBelow: 0.6, cd: 3, name: 'Knit Flesh', pct: 0.12 }, { k: 'charge', every: 4, name: 'Grave Swing', mult: 2, t: 1 }] },
  { n: 'Silent', hp: 1, atk: 1, moves: [{ k: 'seal', cd: 4, name: 'Hush', turns: 1 }, { k: 'charge', every: 4, name: 'Unheard Strike', mult: 2.2, t: 1 }] },
];

/* ---------- stats at equal level ---------- */
function normStats(sp) {
  const s = SPECIES[sp], p = PROF[s.prof], b = RAR[s.r].base, top = RAR[5];
  const f = (1 + top.g * (EXP_LV - 1)) * EXP_NORM[s.r];
  const tw = k => s.base[k] / (b[k] * p[k === 'hp' ? 0 : k === 'atk' ? 1 : 2] * s.mul);   // the species' own small tweak
  return { hp: Math.round(top.base.hp * p[0] * tw('hp') * f), atk: Math.round(top.base.atk * p[1] * tw('atk') * f), psi: Math.round(top.base.psi * p[2] * tw('psi') * f) };
}
const normCard = (sp, i) => ({ uid: 'x' + i, sp, lv: EXP_LV, oc: 0, ench: 0, st: normStats(sp), base: true });

/* ---------- the weekly map ---------- */
const expRule = wk => EXP_RULES[((wk % EXP_RULES.length) + EXP_RULES.length) % EXP_RULES.length];
const expMaps = {};
function expMap(wk) {
  if (expMaps[wk]) return expMaps[wk];
  const R = mulberry32(hashStr('expedition' + wk)), rule = expRule(wk);
  const P = a => a[Math.floor(R() * a.length)], I = (a, b) => a + Math.floor(R() * (b - a + 1));
  const areas = AREAS.slice().sort(() => R() - 0.5);
  const act = [areas[0], areas[1]];
  const nodes = {}, key = (f, l) => f + '.' + l;
  const add = (f, l) => (nodes[key(f, l)] = nodes[key(f, l)] || { f, l, k: 'fight', to: [], a: f <= 6 ? 0 : 1 });
  // each act: several walks from the bottom to the top; their union is the map
  for (const [lo, hi] of [[1, 5], [7, 11]]) {
    const starts = [0, 1, 2, 3].sort(() => R() - 0.5).slice(0, 3).concat(I(0, 3));
    for (const s of starts) {
      let l = s;
      add(lo, l);
      for (let f = lo; f < hi; f++) {
        let n = Math.max(0, Math.min(EXP_LANES - 1, l + I(-1, 1)));
        // paths may meet but never cross
        const cross = nodes[key(f, n)] && n !== l && nodes[key(f, n)].to.includes(l);
        if (cross) n = l;
        const from = add(f, l); add(f + 1, n);
        if (!from.to.includes(n)) from.to.push(n);
        l = n;
      }
    }
  }
  for (const [f, src] of [[6, 5], [12, 11]]) {
    const b = add(f, 1.5); b.k = 'boss';
    for (const n of Object.values(nodes)) if (n.f === src) n.to = [1.5];
  }
  nodes[key(6, 1.5)].to = Object.values(nodes).filter(n => n.f === 7).map(n => n.l).sort();
  // what waits on each node
  const quiet = { camp: 0, event: 0, cache: 0 };
  for (const n of Object.values(nodes).sort((a, b) => a.f - b.f || a.l - b.l)) {
    n.to.sort((a, b) => a - b);
    if (n.k === 'boss' || n.f === 1 || n.f === 7) continue;
    const g = n.f > 6 ? n.f - 6 : n.f, x = R();
    if (g === 5) n.k = x < 0.62 ? 'camp' : 'fight';
    else if (g >= 3 && x < 0.2 * (rule.elite || 1)) n.k = 'elite';
    else if (x > 0.84) n.k = 'event';
    else if (x > 0.75 && g >= 2) n.k = 'cache';
    if (quiet[n.k] != null) quiet[n.k]++;
  }
  for (const f of [5, 11]) { const row = Object.values(nodes).filter(n => n.f === f); if (!row.some(n => n.k === 'camp')) row[0].k = 'camp'; }
  for (const act2 of [0, 1]) {   // every act holds at least one encounter and one elite
    const mine = Object.values(nodes).filter(n => n.a === act2 && n.k === 'fight' && ![1, 5, 7, 11].includes(n.f));
    if (!Object.values(nodes).some(n => n.a === act2 && n.k === 'event') && mine.length) mine.splice(I(0, mine.length - 1), 1)[0].k = 'event';
    const late = mine.filter(n => (n.f - 1) % 6 >= 2);
    if (!Object.values(nodes).some(n => n.a === act2 && n.k === 'elite') && late.length) P(late).k = 'elite';
  }
  if (rule.elite) for (const act2 of [0, 1]) {   // Open Season: at least three elites per act
    const free = Object.values(nodes).filter(n => n.a === act2 && n.k === 'fight' && (n.f - 1) % 6 >= 1 && (n.f - 1) % 6 <= 4);
    for (let have = Object.values(nodes).filter(n => n.a === act2 && n.k === 'elite').length; have < 3 && free.length; have++) free.splice(I(0, free.length - 1), 1)[0].k = 'elite';
  }
  const evs = EXP_EVENTS.map((e, i) => i).sort(() => R() - 0.5);
  let ei = 0;
  const wardens = [['dredgemaw', 'motherbramble', 'slagheart', 'drownedchoir', 'seraphzero', 'hollowregent'], ['axiom', 'leviathan', 'yggdra', 'magmasov', 'solarchon', 'eclipsewyrm']];
  for (const n of Object.values(nodes)) {
    const ar = act[n.a], pool = ar.pool.concat(ar.rare);
    if (n.k === 'fight') {
      const two = R() < 0.7;
      n.w = Array.from({ length: two ? 2 : 1 }, (_, w) => Array.from({ length: two ? (w ? I(2, 3) : 2) : 3 }, () => P(pool)));
    } else if (n.k === 'elite') {
      n.e = P(ar.rare.length ? ar.rare : pool); n.t = I(0, ELITE_TRICKS.length - 1);
      n.w = [[P(ar.pool), n.e]];
    } else if (n.k === 'boss') { n.e = P(wardens[n.a]); n.w = [[ar.pool[I(0, ar.pool.length - 1)], n.e]]; }
    else if (n.k === 'event') n.ev = EXP_EVENTS[evs[ei++ % evs.length]].id;
  }
  return (expMaps[wk] = { wk, rule, act, nodes, at: (f, l) => nodes[key(f, l)] });
}
function expNodeEls(n) { return [...new Set((n.w || []).flat().map(k => SPECIES[k].el))]; }

/* ---------- state ---------- */
function expUnlocked() { return areaCleared(1); }
function expState() {
  const wk = utcWeek();
  if (!S.exp) S.exp = { wk, best: 0, bt: 0, bf: 0, team: [], runs: 0, clears: 0, ms: 0, th: 0, day: '', dn: 0, seen: {}, run: null };
  const x = S.exp;
  if (x.wk !== wk) Object.assign(x, { wk, best: 0, bt: 0, bf: 0, team: [], runs: 0, clears: 0, ms: 0 });
  return x;
}
function cleanExp(x) {   // save migration
  if (!x || typeof x !== 'object') return null;
  const o = { wk: clampInt(x.wk, 0, 1e7), best: clampInt(x.best, 0, 1e7), bt: clampInt(x.bt, 0, EXP_THREAT_MAX), bf: clampInt(x.bf, 0, EXP_FLOORS), runs: clampInt(x.runs, 0, 1e7), clears: clampInt(x.clears, 0, 1e7),
    ms: clampInt(x.ms, 0, (1 << EXP_MILESTONES.length) - 1), th: clampInt(x.th, 0, EXP_THREAT_MAX), day: String(x.day || ''), dn: clampInt(x.dn, 0, 1e6), seen: {}, run: null };
  const okSp = k => ownKey(SPECIES, k) && !SPECIES[k].fod;
  o.team = Array.isArray(x.team) ? x.team.filter(okSp).slice(0, 5) : [];
  o.last = Array.isArray(x.last) ? [...new Set(x.last.filter(okSp))].slice(0, 5) : [];
  for (const k in x.seen || {}) if (ownKey(RELICS, k)) o.seen[k] = 1;
  const r = x.run;
  if (r && typeof r === 'object' && Array.isArray(r.team) && r.team.length && r.team.every(okSp) && Array.isArray(r.rel)) {
    const m = expMap(clampInt(r.wk, 0, 1e7));
    if (!r.f || m.at(r.f, r.l)) {
      r.rel = r.rel.filter(k => ownKey(RELICS, k));
      if (r.offer && !(Array.isArray(r.offer.ids) && r.offer.ids.every(k => ownKey(RELICS, k)))) r.offer = null;
      if (r.ev && !EXP_EVENTS.some(e => e.id === r.ev)) r.ev = null;
      if (r.extra && !okSp(r.extra)) r.extra = null;
      r.hp = Math.max(0.01, Math.min(1, Number(r.hp) || 1));
      r.wk = m.wk; r.f = clampInt(r.f, 0, EXP_FLOORS); r.th = clampInt(r.th, 0, EXP_THREAT_MAX); r.seed = clampInt(r.seed, 0, 1e9);
      for (const k of ['score', 'fights', 'turns', 'n']) r[k] = clampInt(r[k], 0, 1e6);
      r.path = (Array.isArray(r.path) ? r.path : []).filter(q => Array.isArray(q) && m.at(q[0], q[1])).slice(0, EXP_FLOORS);
      o.run = r;
    }
  }
  return o;
}

/* ---------- a run ---------- */
function expStart(team, threat) {
  const x = expState();
  if (x.run) return { err: 'An expedition is already under way.' };
  const list = [...new Set((team || []).filter(k => ownKey(SPECIES, k) && !SPECIES[k].fod && S.cards.some(c => c.sp === k)))].slice(0, 5);
  if (list.length < 5) return { err: 'Choose five different Wraiths.' };
  const th = clampInt(threat, 0, x.th);
  x.run = { wk: x.wk, seed: Math.floor(rnd() * 1e9), th, team: list, hp: 1, f: 0, l: 0, path: [], rel: [], offer: null, ev: null, fight: null, extra: null, score: 0, fights: 0, turns: 0, phx: 0, n: 0, res: null };
  x.last = list.slice();
  x.runs++;
  saveGame();
  return { run: x.run };
}
const expRng = (run, tag) => mulberry32(hashStr(run.seed + ':' + tag + ':' + run.n));
function expNext(run) {   // the nodes the team can walk to now
  const m = expMap(run.wk);
  if (!run.f) return Object.values(m.nodes).filter(n => n.f === 1);
  return m.at(run.f, run.l).to.map(l => m.at(run.f + 1, l)).filter(Boolean);
}
const expBusy = run => !!(run.offer || run.ev || run.fight || run.camp);
function expMods(run) { return run.rel.map(id => RELICS[id]).concat(expMap(run.wk).rule.mod || []); }
function expScale(run, n) {
  const T = EXP_TUNE, r = expMap(run.wk).rule, late = 0.35 + 0.65 * n.f / EXP_FLOORS;   // Threat bites harder the higher you climb
  return { hp: (T.hp0 + T.hpF * n.f) * (1 + T.threatHp * run.th * late), atk: (T.atk0 + T.atkF * n.f) * (1 + T.threatAtk * run.th * late) * (r.foeAtk || 1) };
}
function expWaves(run, n) {
  const k = expScale(run, n), T = EXP_TUNE;
  const foe = (sp, o) => Object.assign({ sp, lv: EXP_LV, st: normStats(sp), hpMul: k.hp, atkMul: k.atk }, o);
  return n.w.map(w => w.map((sp, i) => {
    if (n.k === 'elite' && i === 1) return foe(sp, { elite: true, title: ELITE_TRICKS[n.t].n, ai: ELITE_TRICKS[n.t], hpMul: k.hp * T.eliteHp, atkMul: k.atk * T.eliteAtk });
    if (n.k === 'boss' && i === 1) return foe(sp, { boss: true, ai: Object.assign({}, BOSS_AI[sp], { hp: n.f > 6 ? T.boss2 : T.boss1, atk: T.bossAtk }) });
    return foe(sp, n.k === 'fight' ? {} : { minion: true });
  }));
}
// step onto a node. Returns { b } for a battle, { kind } otherwise
function expEnter(l) {
  const x = expState(), run = x.run;
  if (!run) return { err: 'No expedition under way.' };
  if (expBusy(run)) return { err: 'Finish this stop first.' };
  const n = expNext(run).find(q => q.l === l);
  if (!n) return { err: 'You cannot reach that from here.' };
  if (n.w) { run.fight = { f: n.f, l: n.l }; return { b: expBattle(run, n) }; }
  expArrive(run, n);
  if (n.k === 'camp') run.camp = 1;
  else if (n.k === 'cache') expOffer(run, 'cache');
  else run.ev = n.ev;
  saveGame();
  return { kind: n.k };
}
function expArrive(run, n) {
  run.f = n.f; run.l = n.l; run.path.push([n.f, n.l]); run.n++;
  run.score += EXP_POINTS[n.k];
}
function expBattle(run, n) {
  const cards = run.team.concat(run.extra ? [run.extra] : []).map(normCard);
  const m = expMap(run.wk);
  const b = createBattle({
    kind: 'exp', title: `Expedition · Floor ${n.f} · ${EXP_KIND[n.k].n}`, cards, waves: expWaves(run, n), spMax: EXP_SP, support: [], bg: m.act[n.a].bg,
    extra: expMods(run), hpFrac: run.hp, phoenix: run.rel.includes('ash') && !run.phx ? 1 : 0, meta: { exp: true, f: n.f, l: n.l, k: n.k },
  });
  for (const w of n.w) for (const k of w) markSeen(k);
  S.stats.battles++;
  saveGame();
  return b;
}
// a battle that was left by closing the page restarts, at a price
function expResume() {
  const run = S.exp && S.exp.run;
  if (!run || !run.fight) return null;
  run.fight = null;
  run.hp = Math.max(0.05, run.hp - 0.1);
  saveGame();
  return 'You left in the middle of a fight. The formation regrouped and lost 10% HP.';
}
function finishExpedition(b, out) {
  const x = expState(), run = x.run;
  out.exp = [];
  if (!run) return out;
  const n = expMap(run.wk).at(b.meta.f, b.meta.l);
  run.fight = null;
  run.turns += b.turn;
  if (b.phoenixUsed) run.phx = 1;
  out.win = b.over === 'win';
  out.expKind = n.k;
  if (!out.win) { out.run = expEnd(false); return out; }
  S.stats.wins++;
  run.fights++;
  run.hp = Math.min(1, b.teamHp / b.teamHpMax + EXP_TUNE.breather);
  expArrive(run, n);
  if (n.f === EXP_FLOORS) { out.run = expEnd(true); return out; }
  expOffer(run, n.k);
  saveGame();
  return out;
}
// relic choice: fights lean common, elites rare, Wardens epic
function expOffer(run, kind) {
  const rule = expMap(run.wk).rule, R = expRng(run, 'offer' + run.rel.length + kind);
  const W = { fight: [62, 33, 5], cache: [35, 52, 13], elite: [0, 72, 28], boss: [0, 0, 1], rare: [0, 85, 15], epic: [0, 0, 1] }[kind] || [62, 33, 5];
  const count = kind === 'elite' && rule.eliteOffer ? rule.eliteOffer : rule.offer || 3;
  const ids = [];
  const pool = Object.values(RELICS).filter(q => !q.hidden && !run.rel.includes(q.id));
  let cursed = false;
  while (ids.length < count) {
    let z = R() * W.reduce((a, b) => a + b, 0), r = 1;
    for (let i = 0; i < 3; i++) { z -= W[i]; if (z <= 0) { r = i + 1; break; } }
    const curse = !cursed && kind !== 'boss' && kind !== 'epic' && R() < 0.12;
    let c = pool.filter(q => !ids.includes(q.id) && (curse ? q.curse : !q.curse && q.r === r));
    if (!c.length) c = pool.filter(q => !ids.includes(q.id) && !q.curse);
    if (!c.length) break;
    if (curse) cursed = true;
    ids.push(c[Math.floor(R() * c.length)].id);
  }
  run.offer = ids.length ? { ids, kind } : null;
}
function expPick(id) {
  const x = expState(), run = x.run;
  if (!run || !run.offer) return { err: 'Nothing to choose.' };
  if (id === 'skip') run.hp = Math.min(1, run.hp + 0.08);
  else {
    if (!run.offer.ids.includes(id)) return { err: 'That relic is not on offer.' };
    expGain(run, id);
  }
  run.offer = null;
  saveGame();
  return { id };
}
function expGain(run, id) { run.rel.push(id); S.exp.seen[id] = 1; }
function expCamp(what) {
  const run = expState().run;
  if (!run || !run.camp) return { err: 'No camp here.' };
  run.camp = null;
  const rule = expMap(run.wk).rule;
  let msg;
  if (what === 'train') { expGain(run, 'drill'); msg = 'Everyone drills until dark. ATK & PSI +7% for the rest of the run.'; }
  else { const h = expRest(run); run.hp = Math.min(1, run.hp + h); msg = `The formation sleeps in shifts. +${Math.round(h * 100)}% team HP.`; }
  saveGame();
  return { msg };
}
const expRest = run => Math.round(EXP_TUNE.rest * (expMap(run.wk).rule.camp || 1) * (run.th >= 6 ? 0.8 : 1) * 100) / 100;

/* ---------- encounters ---------- */
const EXP_EVENTS = [
  { id: 'rake', who: 'rake', ex: 'smirk', t: "RAKE's cart", s: 'metro', d: '“Binder! Terrible place to meet. Wonderful place to sell. Prices are fair, and by fair I mean today only.”', o: [
    { t: 'Buy a rare relic', c: 'Costs 18% team HP', do: { hurt: 0.18, offer: 'rare' }, r: 'RAKE takes payment in blood samples. You decide not to ask who buys those.' },
    { t: 'Trade one of your relics for an Epic', c: 'He picks which one', need: 'relic', do: { lose: 1, offer: 'epic' }, r: '“Sold twice already,” says RAKE, pocketing it.' },
    { t: 'Just talk', c: '+8% team HP', do: { heal: 0.08 }, r: 'He shares his lunch. It is, somehow, still warm.' }] },
  { id: 'clinic', who: 'lantern', ex: 'relieved', t: 'Field clinic', s: 'cathedral', d: '“Sit. All of you. Yes, the one that is on fire, too.” LANTERN has set up a table, a lamp and very little patience.', o: [
    { t: 'Let the clinic work', c: '+30% team HP', do: { heal: 0.3 }, r: 'Forty minutes later everyone is bandaged, including two who were not hurt.' },
    { t: 'Ask for supplies instead', c: "Gain Clinic Gauze", do: { relic: 'gauze', else: { heal: 0.2 } }, r: '“Change it daily,” says LANTERN. “I will know.”' }] },
  { id: 'husk', who: 'hollowhusk', ex: 'calm', t: 'The briefcase', s: 'necropolis', d: 'A Hollow Husk sits on a bench with a briefcase on its knees. It clicks one latch open and looks at you. It clicks it shut again.', o: [
    { t: 'Open the briefcase', c: '60%: a rare relic. 40%: lose 15% HP', do: { p: 0.6, win: { offer: 'rare' }, lose: { hurt: 0.15 } }, r: 'Inside is exactly what you were afraid of, filed alphabetically.', r2: 'Inside is a smaller briefcase. It bites.' },
    { t: 'Sit with it for a while', c: '+12% team HP', do: { heal: 0.12 }, r: 'You watch the trams that do not come. When you stand up it nods, very slightly.' }] },
  { id: 'moth', who: 'moth', ex: 'neutral', t: 'Someone humming', s: 'causeway', d: 'MOTH stands with her back to the water. “I only came to check that I still could,” she says. “One verse. Tell me if anything out there answers.”', o: [
    { t: 'Listen to the verse', c: 'Gain Torn Hymn Sheet', do: { relic: 'hymn', else: { heal: 0.2 } }, r: 'Nothing answers. MOTH looks relieved, and a little disappointed.' },
    { t: 'Hum along', c: 'Everyone: max HP +8%', do: { relic: 'scar' }, r: 'You are flat. The Wraiths do not seem to mind.' }] },
  { id: 'stray', who: 'kestrel', ex: 'surprised', t: 'A stray signal', s: 'rift', d: '“Uh, Binder? One of those Wraiths ahead is not attacking. It is waving. Can they wave? I think it wants to come with you.”', o: [
    { t: 'Let it join', c: 'A sixth Wraith fights with you until the run ends', do: { recruit: 1 }, r: 'It falls in at the end of the line as if it had always been there.' },
    { t: 'Send it to KESTREL', c: '+120 points', do: { score: 120 }, r: '“Wait, to me? What do I feed it? Binder? BINDER?”' }] },
  { id: 'vault', who: 'vesper', ex: 'determined', t: 'Badge access', s: 'spire', d: '“Level three storage,” says VESPER, holding a badge up to a dead reader. “It should be empty. It was also supposed to be locked, so I would not trust the paperwork.”', o: [
    { t: 'Force the inner door', c: 'An Epic relic, and 25% HP lost', do: { hurt: 0.25, offer: 'epic' }, r: 'The alarm is thirty-one years late and extremely sincere.' },
    { t: 'Take what is on the shelves', c: 'Choose a relic', do: { offer: 'cache' }, r: 'VESPER signs the withdrawal form anyway. Old habits.' }] },
  { id: 'well', who: 'pearloracle', ex: 'calm', t: 'The well that looks back', s: 'observatory', d: 'A bell of living nacre floats in the shaft of a dry well. It has seen three futures and will let you out of one of them.', o: [
    { t: 'Ask about the next fight', c: 'ATK & PSI +7%', do: { relic: 'drill' }, r: 'It shows you exactly where to stand. It is not where you would have stood.' },
    { t: 'Ask to forget something', c: 'Remove a cursed relic, or +15% HP', do: { uncurse: 1, else: { heal: 0.15 } }, r: 'You feel lighter. You are fairly sure you had a reason to ask.' }] },
  { id: 'ox', who: 'ox', ex: 'neutral', t: 'Tunnel work', s: 'foundry', d: '“Roof is bad,” says OX. “Can hold it. You go under. Or you help hold it. Holding builds character.”', o: [
    { t: 'Help hold the roof', c: 'Lose 10% HP, gain Riveted Plate', do: { hurt: 0.1, relic: 'plate', else: { relic: 'scar' } }, r: 'OX nods once. From OX, that is a parade.' },
    { t: 'Go under quickly', c: '+10% team HP', do: { heal: 0.1 }, r: 'You are through before the dust settles. OX is still standing there, whistling.' }] },
  { id: 'juno', who: 'juno', ex: 'happy', t: 'Relay tower', s: 'hub', d: '“You are live on every frequency we have,” says JUNO. “People are betting on you. I am not saying which way. Give them something?”', o: [
    { t: 'Promise a flawless climb', c: 'Gain Unbroken Standard', do: { relic: 'standard', else: { score: 150 } }, r: 'The cheer comes back in eleven voices and one crab.' },
    { t: 'Ask them to send supplies', c: '+20% team HP', do: { heal: 0.2 }, r: 'A drone drops a parcel. The note reads: “Do not die. I have forty credits on this. — S.”' }] },
  { id: 'silt', who: 'silt', ex: 'worried', t: 'Grave goods', s: 'throne', d: '“I dig, I do not steal,” says SILT, standing beside an open crypt. “But whoever this was, they really wanted nobody to have it. You are braver than me.”', o: [
    { t: 'Take the cursed thing', c: 'Gain a random cursed relic', do: { curse: 1 }, r: 'It was cold for a hundred years. It is warm now.' },
    { t: 'Close the crypt together', c: '+15% team HP', do: { heal: 0.15 }, r: 'SILT ties a strip of red cloth to the gate. “So they know someone checked.”' }] },
];
function expEvent(i) {
  const x = expState(), run = x.run;
  if (!run || !run.ev) return { err: 'Nothing here.' };
  const ev = EXP_EVENTS.find(e => e.id === run.ev), o = ev && ev.o[i];
  if (!o) return { err: 'No such choice.' };
  if (o.need === 'relic' && !run.rel.some(k => !RELICS[k].hidden)) return { err: 'You have no relic to trade.' };
  const R = expRng(run, 'event');
  let text = o.r;
  const gains = [];
  const act = d => {
    if (!d) return;
    if (d.p != null) { if (R() < d.p) act(d.win); else { text = o.r2 || text; act(d.lose); } return; }
    if (d.hurt) { run.hp = Math.max(0.05, run.hp - d.hurt); gains.push(`−${Math.round(d.hurt * 100)}% team HP`); }
    if (d.heal) { run.hp = Math.min(1, run.hp + d.heal); gains.push(`+${Math.round(d.heal * 100)}% team HP`); }
    if (d.score) { run.score += d.score; gains.push(`+${d.score} points`); }
    if (d.lose) { const own = run.rel.filter(k => !RELICS[k].hidden), id = own[Math.floor(R() * own.length)]; run.rel.splice(run.rel.indexOf(id), 1); gains.push('Lost ' + RELICS[id].n); }
    if (d.relic) { if (!RELICS[d.relic].stack && run.rel.includes(d.relic)) act(d.else); else { expGain(run, d.relic); gains.push('Gained ' + RELICS[d.relic].n); } }
    if (d.curse) { const c = Object.values(RELICS).filter(q => q.curse && !run.rel.includes(q.id)); if (c.length) { const id = c[Math.floor(R() * c.length)].id; expGain(run, id); gains.push('Gained ' + RELICS[id].n); } }
    if (d.uncurse) { const id = run.rel.find(k => RELICS[k].curse); if (id) { run.rel.splice(run.rel.indexOf(id), 1); gains.push(RELICS[id].n + ' is gone'); } else act(d.else); }
    if (d.recruit) {
      const pool = SPECIES_LIST.filter(s => !s.fod && !s.boss && !s.raid && s.r >= 3 && s.r <= 4 && !run.team.includes(s.key));
      run.extra = pool[Math.floor(R() * pool.length)].key; markSeen(run.extra); gains.push(SPECIES[run.extra].name + ' joined');
    }
    if (d.offer) expOffer(run, d.offer);
  };
  act(o.do);
  run.ev = null;
  saveGame();
  return { text, gains, ev };
}

/* ---------- the end of a run ---------- */
function expEnd(cleared) {
  const x = expState(), run = x.run;
  if (!run) return null;
  if (cleared) run.score += EXP_POINTS.clear + Math.round(EXP_POINTS.hp * run.hp);
  const score = Math.round(run.score * (1 + 0.2 * run.th));
  const res = { cleared, score, th: run.th, f: run.f, fights: run.fights, rel: run.rel.slice(), team: run.team.slice(), rewards: [], ms: [], best: false, unlocked: 0, full: true };
  if (run.wk === x.wk) {
    if (score > x.best) { x.best = score; x.bt = run.th; x.bf = run.f; x.team = run.team.slice(); res.best = true; }
    if (cleared) x.clears++;
    EXP_MILESTONES.forEach((m, i) => { if (x.best >= m.at && !(x.ms & (1 << i))) { x.ms |= 1 << i; grant(m.r, res.rewards); res.ms.push(i); } });
  }
  if (cleared) {
    S.stats.expClears = (S.stats.expClears || 0) + 1;
    if (run.th >= x.th && x.th < EXP_THREAT_MAX) { x.th = run.th + 1; res.unlocked = x.th; }
  }
  S.stats.expFloors = (S.stats.expFloors || 0) + run.f;
  // supplies for the climb: the first three runs of a day pay in full
  const today = todayKey();
  if (x.day !== today) { x.day = today; x.dn = 0; }
  if (run.f > 0) x.dn++;
  res.full = x.dn <= 3;
  const k = res.full ? 1 : 0.25;
  const pay = { cr: Math.round(score * 2.2 * k), bp: Math.round(run.f * 8 * k), items: {} };
  const tomes = Math.floor(run.f / 4 * k); if (tomes) pay.items.tome = tomes;
  if (run.f > 0) grant(pay, res.rewards);
  if (run.f > 0 && res.full) addRankExp(run.f * 12);
  x.run = null;
  saveGame();
  return res;
}
// what other Binders see: this week's best run
function expDoc() {
  const x = expState();
  return { xwk: x.wk, xs: x.best, xt: x.bt, xf: x.bf, xteam: x.team.slice(0, 5) };
}
