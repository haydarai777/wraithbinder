/* ============================================================
   WRAITHBINDER — team modifiers: Resonance, relic effects, status reactions (no DOM)
   Leader skills, Resonances and Expedition relics all describe their effect with the same keys;
   the battle engine reads the summed result from b.mods.
   ============================================================ */

/* ---------- modifier keys ----------
   member stats : atk, psi, hp            (fractions; may be limited by els: [...] or keys: [...])
   team         : guard, sp, heal, chain, crit   (the original leader-skill keys)
   offence      : dmg, critDmg, skill, basic, aoe, boss, exec, first, low, high, ramp, prey, adv, noRes, drain
   status       : stun, dot, stTurns, react
   support      : healUp, shieldUp, overheal, chargeSp, chargeHeal, cost, spMax, spKill, atkSp
   openers      : openShield, openBurn, openVuln, openStun, ward
   defence      : thorns, bleed (costs HP each turn), phoenix
   formation    : lead, rest, last, div, echo */
const MOD_KEYS = ['atk', 'psi', 'hp', 'guard', 'sp', 'heal', 'chain', 'crit', 'dmg', 'critDmg', 'skill', 'basic', 'aoe', 'boss', 'exec', 'first', 'low', 'high',
  'ramp', 'prey', 'adv', 'noRes', 'drain', 'stun', 'dot', 'stTurns', 'react', 'healUp', 'shieldUp', 'overheal', 'chargeSp', 'chargeHeal', 'cost', 'spMax', 'spKill',
  'atkSp', 'openShield', 'openBurn', 'openVuln', 'openStun', 'ward', 'thorns', 'bleed', 'phoenix', 'lead', 'rest', 'last', 'div', 'echo'];
const GUARD_CAP = 0.65;

const P1 = v => Math.round(v * 1000) / 10 + '%';
const MOD_TEXT = {
  guard: v => v > 0 ? `damage taken −${P1(v)}` : `damage taken +${P1(-v)}`, sp: v => `+${v} SP per turn`, heal: v => `heals ${P1(v)} of team HP each turn`, chain: v => `Chain bonus +${P1(v)} per link`,
  crit: v => `critical chance +${P1(v)}`, dmg: v => `all damage ${v > 0 ? '+' : '−'}${P1(Math.abs(v))}`, critDmg: v => `critical damage +${P1(v)}`, skill: v => `skill damage +${P1(v)}`, basic: v => `basic attacks +${P1(v)}`,
  aoe: v => `area skills +${P1(v)}`, boss: v => `damage to Wardens and elites +${P1(v)}`, exec: v => `damage to enemies under 35% HP +${P1(v)}`, first: v => `damage on the first turn of a wave +${P1(v)}`,
  low: v => `damage while team HP is under 40% +${P1(v)}`, high: v => `damage while team HP is over 80% +${P1(v)}`, ramp: v => `damage +${P1(v)} for every turn the battle lasts (up to 10)`,
  prey: v => `damage to enemies with an ailment +${P1(v)}`, adv: v => `element advantage deals ×${1.5 + v} instead of ×1.5`, noRes: () => 'element disadvantage no longer lowers your damage', drain: v => `${P1(v)} of all damage returns as team HP`,
  stun: v => `paralyze chance ×${Math.round((1 + v) * 100) / 100}`, dot: v => `Burn damage +${P1(v)}`, stTurns: v => `Burn and Exposed last ${v} turn${v > 1 ? 's' : ''} longer`, react: v => `Reaction damage +${P1(v)}`,
  healUp: v => v > 0 ? `healing +${P1(v)}` : `healing −${P1(-v)}`, shieldUp: v => `shields +${P1(v)}`, overheal: () => 'healing above full HP becomes a shield', chargeSp: v => `CHARGE gives +${P1(v)} more of max SP`, chargeHeal: v => `CHARGE also heals ${P1(v)} of team HP`,
  cost: v => `skills cost ${v} SP less`, spMax: v => `${v > 0 ? '+' : '−'}${Math.abs(v)} max SP`, spKill: v => `+${v} SP for every enemy defeated`, atkSp: v => `every ${v}th basic attack restores 1 SP`,
  openShield: v => `start each battle with a shield worth ${P1(v)} of team HP`, openBurn: v => `every enemy arrives Burning (${v} turns)`, openVuln: v => `every enemy arrives Exposed (${v} turns)`, openStun: v => `${v} enemy per wave arrives Paralyzed`,
  ward: v => `the first ${v > 1 ? v + ' hits' : 'hit'} of each battle deal${v > 1 ? '' : 's'} no damage`, thorns: v => `attackers take ${P1(v)} of the damage they deal`, bleed: v => `the team loses ${P1(v)} of its HP each turn`,
  phoenix: () => 'once per run, a fatal blow leaves the team at 35% HP', lead: v => `the Leader's ATK & PSI +${P1(v)}`, rest: v => `everyone else's ATK & PSI ${v > 0 ? '+' : '−'}${P1(Math.abs(v))}`,
  last: v => `the last Wraith in the formation: ATK & PSI +${P1(v)}`, div: v => `ATK, PSI & HP +${P1(v)} for each different element in the formation`, echo: v => `the first Wraith's basic attack strikes again for ${P1(v)}`,
};
function modText(m) {
  const who = m.els ? m.els.map(e => ELEMENTS[e].name).join(' & ') + ' Wraiths: ' : m.keys ? 'these Wraiths: ' : '';
  const st = [];
  const sg = v => (v > 0 ? '+' : '−') + P1(Math.abs(v));
  if (m.atk && m.atk === m.psi && m.atk === m.hp) st.push(`ATK, PSI & HP ${sg(m.atk)}`);
  else {
    if (m.atk && m.atk === m.psi) st.push(`ATK & PSI ${sg(m.atk)}`);
    else { if (m.atk) st.push(`ATK ${sg(m.atk)}`); if (m.psi) st.push(`PSI ${sg(m.psi)}`); }
    if (m.hp) st.push(`HP ${sg(m.hp)}`);
  }
  const out = st.length ? [who + st.join(', ')] : [];
  for (const k of MOD_KEYS) if (m[k] && MOD_TEXT[k]) out.push(MOD_TEXT[k](m[k]));
  const s = out.join('; ');
  return s ? s[0].toUpperCase() + s.slice(1) + '.' : '';
}
// sum of a list of modifier sources into one complete record. Guards multiply instead of adding up.
function sumMods(list) {
  const o = {};
  for (const k of MOD_KEYS) o[k] = 0;
  let through = 1;
  for (const m of list) {
    if (!m) continue;
    for (const k of MOD_KEYS) if (m[k] && k !== 'guard') o[k] += m[k];
    if (m.guard) through *= 1 - m.guard;
  }
  o.guard = Math.min(GUARD_CAP, 1 - through);
  return o;
}

/* ---------- Resonance ----------
   Bonuses for how the five Wraiths of a formation fit together (allies do not count). Three families:
   element choirs, crews (roles) and stories (named groups of Wraiths). Everything that matches is active at once. */
const CHOIRS = {
  blaze: [{ n: 'Kindled Choir', atk: 0.1, psi: 0.1, dot: 0.2 }, { n: 'Inferno Choir', atk: 0.18, psi: 0.18, dot: 0.45, crit: 0.05 }],
  tide: [{ n: 'Rising Tide', atk: 0.08, psi: 0.08, healUp: 0.15, shieldUp: 0.15 }, { n: 'High Water', atk: 0.14, psi: 0.14, healUp: 0.3, shieldUp: 0.3, sp: 1 }],
  grove: [{ n: 'Common Root', hp: 0.1, atk: 0.05, psi: 0.05, heal: 0.015 }, { n: 'Old Growth', hp: 0.18, atk: 0.1, psi: 0.1, heal: 0.03 }],
  radiant: [{ n: 'Daybreak', atk: 0.08, psi: 0.08, guard: 0.05 }, { n: 'High Noon', atk: 0.15, psi: 0.15, guard: 0.1, stun: 0.2 }],
  umbral: [{ n: 'Long Shadow', atk: 0.08, psi: 0.08, crit: 0.06 }, { n: 'Midnight', atk: 0.15, psi: 0.15, crit: 0.1, drain: 0.03 }],
};
const CREWS = [
  { id: 'crew-wall', n: 'Shieldwall', d: '2 Tanks', need: { tank: 2 }, guard: 0.06, shieldUp: 0.2 },
  { id: 'crew-line', n: 'Field Line', d: 'a Tank and a Support', need: { tank: 1, sup: 1 }, hp: 0.08, healUp: 0.1 },
  { id: 'crew-pack', n: 'Hunting Pack', d: '3 Strikers', need: { atk: 3 }, atk: 0.1, crit: 0.05 },
  { id: 'crew-mind', n: 'Mind Lattice', d: '3 Psionics', need: { psi: 3 }, psi: 0.12 },
  { id: 'crew-hex', n: 'Hex Cabal', d: '2 Debuffers', need: { deb: 2 }, stun: 0.25, react: 0.4 },
  { id: 'crew-full', n: 'Full Crew', d: 'a Tank, Support, Debuffer, Striker and Psionic', need: { tank: 1, sup: 1, deb: 1, atk: 1, psi: 1 }, atk: 0.1, psi: 0.1, hp: 0.1, react: 0.25 },
];
// named groups: `any` lists the Wraiths that belong to the story, `need` how many of them must fight together
const STORIES = [
  { id: 'harbor', n: 'Harbor Strays', any: ['rustcrab', 'polyp', 'siltleech', 'lampbeetle', 'dredgecrab'], need: 3, d: 'They waited on the same pier for thirty-one years.', atk: 0.25, psi: 0.25, hp: 0.3 },
  { id: 'office', n: 'Office Hours', any: ['hollowhusk', 'sentrydrone', 'gildsentinel', 'staticimp'], need: 3, d: 'Nobody told them the company closed.', hp: 0.2, sp: 1 },
  { id: 'nightshift', n: 'The Night Shift', any: ['slagborn', 'foundrycol', 'smogbat', 'cinderling', 'slagheart'], need: 3, d: 'The whistle blew once and never again.', atk: 0.22, psi: 0.22, hp: 0.12 },
  { id: 'garden', n: 'Rooftop Garden', any: ['sproutling', 'bramblesprite', 'thorndryad', 'sylvanmatron', 'fungaltoad'], need: 3, d: 'Water, light, patience.', hp: 0.15, healUp: 0.25 },
  { id: 'moths', n: 'Lamp Season', any: ['sporemoth', 'mycelmoth', 'mycelempress', 'halomite', 'luxsprite'], need: 2, d: 'Every one of them is flying toward the same light.', psi: 0.16, stun: 0.15 },
  { id: 'kennel', n: 'The Old Kennel', any: ['ashpup', 'scorchjackal', 'brimwarg', 'plaguehound', 'barghest', 'moonfang', 'pyrecerberus', 'thornmane'], need: 3, d: 'Different fires, same howl.', atk: 0.2, crit: 0.08 },
  { id: 'undertow', n: 'Undertow Trio', any: ['tidenymph', 'tidesiren', 'maelstromdiva', 'drownedchoir'], need: 2, d: 'One melody, sung an octave apart.', psi: 0.16, skill: 0.08 },
  { id: 'bells', n: 'Ring of Bells', any: ['reefbell', 'abyssbloom', 'pearloracle'], need: 2, d: 'They ring for whoever is still listening.', healUp: 0.25, heal: 0.01 },
  { id: 'coldchain', n: 'Cold Chain', any: ['frosteel', 'glacierserp', 'leviathan', 'hydramatrix'], need: 2, d: 'The cold travels down the coils from one to the next.', atk: 0.14, psi: 0.14, stun: 0.2 },
  { id: 'rust', n: 'Salvage Union', any: ['dredgecrab', 'ironhermit', 'octorig', 'dredgemaw'], need: 2, d: 'What sinks belongs to them.', hp: 0.15, thorns: 0.12 },
  { id: 'blades', n: 'Three Bows', any: ['mantisronin', 'verdantshogun', 'lumenmantis'], need: 2, d: 'They bow, and somebody loses.', atk: 0.2, exec: 0.15 },
  { id: 'weavers', n: 'The Weavers', any: ['hexspider', 'widowmatri', 'blightweaver'], need: 2, d: 'One web, three signatures.', atk: 0.1, psi: 0.15, dot: 0.3 },
  { id: 'oath', n: 'Oath of Walls', any: ['emberbulwark', 'oceanwarden', 'sunaegis', 'dreadpaladin', 'boneknight', 'hollowregent'], need: 2, d: 'Each swore to hold a different gate.', hp: 0.15, guard: 0.05 },
  { id: 'titans', n: 'Slow Mountains', any: ['mossbacktitan', 'ossuarycolossus', 'magmasov', 'foundrycol', 'gildsentinel', 'slagheart'], need: 2, d: 'They remember when the ground was softer.', hp: 0.12, atk: 0.12 },
  { id: 'wyrms', n: "Wyrms' Parliament", any: ['calderawyrm', 'riptidedrake', 'emeraldwyrm', 'voiddrake', 'eclipsewyrm'], need: 2, d: 'The motion to burn it down is carried.', atk: 0.14, psi: 0.14, aoe: 0.1 },
  { id: 'wings', n: 'Dawn Patrol', any: ['sunfeather', 'garudaprime', 'solargryphon', 'solphoenix', 'thunderbird'], need: 2, d: 'First light belongs to whoever gets up there.', atk: 0.14, psi: 0.14, first: 0.15 },
  { id: 'matrons', n: 'The Matriarchs', any: ['hearthmatron', 'sylvanmatron', 'widowmatri', 'nocturnequeen', 'motherbramble'], need: 2, d: 'Dinner is at eight. Do not be late.', healUp: 0.2, psi: 0.12, atk: 0.08 },
  { id: 'choirs', n: 'Seraphic Error', any: ['ignisseraph', 'prismangel', 'archonlumen', 'solarchon', 'seraphzero', 'veiledrequiem'], need: 2, d: 'Same scripture, incompatible versions.', psi: 0.15, skill: 0.08 },
  { id: 'graves', n: 'Quiet Procession', any: ['gloomwraith', 'nightrevenant', 'veiledrequiem', 'shademote', 'pyreshade', 'infernorev'], need: 3, d: 'They walk slowly so the living can keep up.', psi: 0.18, drain: 0.04 },
  { id: 'riddles', n: 'Two Riddles', any: ['palesphinx', 'auroraqilin', 'graverat'], need: 2, d: 'One asks. One already knows. One ate the answer.', atk: 0.12, psi: 0.12, sp: 1 },
  { id: 'forest', n: 'The Walking Wood', any: ['eldertreant', 'yggdra', 'motherbramble', 'briarbehemoth', 'thornback', 'mossboar'], need: 2, d: 'It was over there yesterday.', hp: 0.15, heal: 0.015 },
  { id: 'ember', n: 'Ash and Venom', any: ['salamandrix', 'sulfurbasilisk', 'calderawyrm'], need: 2, d: 'Do not breathe in.', psi: 0.15, dot: 0.35 },
  { id: 'trench', n: 'Below the Light', any: ['inkdeep', 'octorig', 'leviathan', 'abyssbloom'], need: 2, d: 'Pressure is only a problem for visitors.', atk: 0.13, psi: 0.13, prey: 0.1 },
  { id: 'first', n: 'First and Last', any: ['axiom', 'nocturnequeen', 'eclipsewyrm', 'solarchon'], need: 2, d: 'The first sequence recognises its children.', atk: 0.15, psi: 0.15, hp: 0.1 },
];
function resonanceOf(cards) {
  const list = (cards || []).filter(c => c && SPECIES[c.sp] && !SPECIES[c.sp].fod).slice(0, 5);
  const sp = list.map(c => SPECIES[c.sp]);
  const out = [];
  const byEl = {};
  for (const s of sp) byEl[s.el] = (byEl[s.el] || 0) + 1;
  for (const el of EL_KEYS) {
    if (!(byEl[el] >= 3)) continue;
    const full = byEl[el] >= 5, t = CHOIRS[el][full ? 1 : 0];
    out.push({ id: 'choir-' + el + (full ? 5 : 3), kind: 'choir', el, need: full ? '5 ' + ELEMENTS[el].name : '3 ' + ELEMENTS[el].name, ...t, els: [el] });
  }
  if (EL_KEYS.every(el => byEl[el])) out.push({ id: 'choir-prism', kind: 'choir', n: 'Prism Accord', need: 'one of every element', atk: 0.12, psi: 0.12, hp: 0.12 });
  const byRole = {};
  for (const s of sp) byRole[s.prof] = (byRole[s.prof] || 0) + 1;
  for (const c of CREWS) if (Object.keys(c.need).every(k => (byRole[k] || 0) >= c.need[k])) out.push({ ...c, kind: 'crew', need: c.d, d: '' });
  const keys = new Set(sp.map(s => s.key));
  for (const g of STORIES) {
    const here = g.any.filter(k => keys.has(k));
    if (here.length >= g.need) out.push({ ...g, kind: 'story', keys: here });
  }
  return out;
}
// Resonances that need exactly one more Wraith (used by the Deck screen); owned = species the player can add now
function resonanceNear(cards, owned) {
  const list = (cards || []).filter(c => c && SPECIES[c.sp] && !SPECIES[c.sp].fod).slice(0, 5);
  const sp = list.map(c => SPECIES[c.sp]), keys = new Set(sp.map(s => s.key));
  const have = new Set(resonanceOf(list).map(r => r.id));
  const out = [];
  for (const g of STORIES) {
    if (have.has(g.id)) continue;
    const here = g.any.filter(k => keys.has(k));
    const add = g.any.filter(k => !keys.has(k) && owned(k));
    if (here.length === g.need - 1 && add.length) out.push({ id: g.id, n: g.n, src: g, add });
  }
  const byRole = {}, byEl = {};
  for (const s of sp) { byRole[s.prof] = (byRole[s.prof] || 0) + 1; byEl[s.el] = (byEl[s.el] || 0) + 1; }
  for (const c of CREWS) {
    if (have.has(c.id)) continue;
    const lack = Object.keys(c.need).map(k => [k, Math.max(0, c.need[k] - (byRole[k] || 0))]).filter(x => x[1]);
    if (lack.length === 1 && lack[0][1] === 1) out.push({ id: c.id, n: c.n, src: c, role: lack[0][0] });
  }
  for (const el of EL_KEYS) if (byEl[el] === 2) out.push({ id: 'choir-' + el, n: CHOIRS[el][0].n, src: { ...CHOIRS[el][0], els: [el] }, el });
  return out;
}

/* ---------- Status Reactions ----------
   When a skill puts a second ailment on an enemy that already carries a different one, the two react. */
const REACTIONS = {
  flashover: { n: 'Flashover', a: 'Burn', b: 'Exposed', d: 'All Burn damage still to come lands at once, ×1.5.' },
  overload: { n: 'Overload', a: 'Burn', b: 'Paralyze', d: 'Lightning jumps to every enemy for 1.2× the PSI of the Wraith that caused it.' },
  shatter: { n: 'Shatter', a: 'Exposed', b: 'Paralyze', d: 'The next 3 hits on that enemy are critical, and a hardened shell breaks.' },
  thaw: { n: 'Meltdown', a: 'Hardened', b: 'Burn', d: 'The hardened shell melts and the enemy is Exposed for 2 turns.' },
};
