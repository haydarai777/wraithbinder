/* ============================================================
   WRAITHBINDER — game data (all original content)
   ============================================================ */

const ELEMENTS = {
  blaze:   { name: 'Blaze',   color: '#ff6b3d', glow: '#ffb26b', dark: '#5a1708', hue: 14 },
  tide:    { name: 'Tide',    color: '#3ea8ff', glow: '#9ad8ff', dark: '#082a52', hue: 206 },
  grove:   { name: 'Grove',   color: '#5ccf63', glow: '#c0f28e', dark: '#0f3a17', hue: 112 },
  radiant: { name: 'Radiant', color: '#ffd35a', glow: '#fff3b8', dark: '#5a4308', hue: 46 },
  umbral:  { name: 'Umbral',  color: '#b07cff', glow: '#e3c8ff', dark: '#2a0f52', hue: 274 },
};
const EL_KEYS = ['blaze', 'tide', 'grove', 'radiant', 'umbral'];

function elemMult(att, def) {
  if (!att || !def) return 1;
  const adv = { blaze: 'grove', grove: 'tide', tide: 'blaze' };
  if (adv[att] === def) return 1.5;
  if (adv[def] === att) return 0.7;
  if ((att === 'radiant' && def === 'umbral') || (att === 'umbral' && def === 'radiant')) return 1.5;
  return 1;
}

// maxLv: level cap. evoLv: level needed to evolve (unchanged from the original caps).
const RAR = {
  1: { name: 'Common',   maxLv: 30,  evoLv: 20, g: 0.079,  base: { hp: 70,  atk: 24, psi: 22 }, fod: 60 },
  2: { name: 'Uncommon', maxLv: 40,  evoLv: 30, g: 0.0655, base: { hp: 105, atk: 34, psi: 31 }, fod: 150 },
  3: { name: 'Rare',     maxLv: 50,  evoLv: 40, g: 0.059,  base: { hp: 150, atk: 47, psi: 43 }, fod: 400 },
  4: { name: 'Epic',     maxLv: 80,  evoLv: 50, g: 0.0551, base: { hp: 205, atk: 63, psi: 58 }, fod: 1000 },
  5: { name: 'Mythic',   maxLv: 120, evoLv: 60, g: 0.0525, base: { hp: 270, atk: 82, psi: 76 }, fod: 2500 },
};
const REFINE_MAX = 5;        // +1 .. +5 grades from duplicates
const REFINE_STEP = 0.25;    // each grade: +25% all stats
const ENCH_MAX = 100;        // Myth Tome enchant cap: +100% all stats
const PROF = { bal: [1, 1, 1], tank: [1.35, 0.8, 0.85], atk: [0.9, 1.3, 0.75], psi: [0.85, 0.75, 1.35], sup: [1.1, 0.7, 1.2], deb: [1.0, 0.9, 1.15] };
const PROF_NAME = { bal: 'Balanced', tank: 'Tank', atk: 'Striker', psi: 'Psionic', sup: 'Support', deb: 'Debuffer' };

/* ---------- Active skills ----------
   st: stat used (atk|psi), p: power, h: hits, tg: one|all|rand
   fx: stun (chance), dot [psiMult, turns], vuln [pct, turns], drain (pct of dmg), execute,
       heal (psiMult), regen [pct, turns], shield (psiMult), guard [pct, turns], atkUp [pct, turns],
       cleanse, sp (gain)                                                                       */
const SKILLS = {
  bash:        { n: 'Heavy Bash', c: 2, st: 'atk', p: 1.8, tg: 'one' },
  twin:        { n: 'Twin Strike', c: 2, st: 'atk', p: 0.95, h: 2, tg: 'rand' },
  shell:       { n: 'Chitin Shell', c: 3, fx: { shield: 2.6 } },
  hibernate:   { n: 'Hibernate', c: 2, fx: { heal: 1.6 } },
  // blaze
  ember:       { n: 'Ember Shot', c: 3, st: 'psi', p: 2.2, tg: 'one' },
  flamefang:   { n: 'Flame Fang', c: 3, st: 'atk', p: 2.1, tg: 'one' },
  scorch:      { n: 'Scorch Brand', c: 5, st: 'psi', p: 1.6, tg: 'one', fx: { dot: [0.45, 3] } },
  cinderstorm: { n: 'Cinder Storm', c: 7, st: 'psi', p: 1.3, tg: 'all' },
  calderabreath:{ n: 'Caldera Breath', c: 9, st: 'psi', p: 1.8, tg: 'all', fx: { dot: [0.3, 2] } },
  meltdown:    { n: 'Meltdown', c: 6, st: 'atk', p: 0.8, tg: 'all', fx: { vuln: [0.3, 3] } },
  forge:       { n: 'Forge Heart', c: 6, fx: { atkUp: [0.35, 3] } },
  magmaslam:   { n: 'Magma Slam', c: 8, st: 'atk', p: 3.0, tg: 'one', fx: { stun: 0.4 } },
  triplemaw:   { n: 'Triple Maw', c: 8, st: 'atk', p: 1.25, h: 3, tg: 'rand', fx: { dot: [0.25, 2] } },
  tectonic:    { n: 'Tectonic Fist', c: 11, st: 'atk', p: 4.2, tg: 'one', fx: { stun: 0.5 } },
  sunfall:     { n: 'Sunfall Pyre', c: 12, st: 'psi', p: 2.4, tg: 'all', fx: { dot: [0.4, 2] } },
  // tide
  aqua:        { n: 'Aqua Lance', c: 3, st: 'psi', p: 2.2, tg: 'one' },
  tidewall:    { n: 'Tide Wall', c: 4, fx: { shield: 3.4 } },
  mend:        { n: 'Brine Mend', c: 4, fx: { heal: 3.2 } },
  siren:       { n: 'Siren Song', c: 5, fx: { heal: 2.4, cleanse: 1, sp: 2 } },
  maelstrom:   { n: 'Maelstrom', c: 7, st: 'psi', p: 1.4, tg: 'all' },
  riptide:     { n: 'Riptide Aria', c: 9, st: 'psi', p: 1.85, tg: 'all', fx: { stun: 0.15 } },
  frostbind:   { n: 'Frostbind', c: 6, st: 'psi', p: 1.4, tg: 'one', fx: { stun: 0.7 } },
  shockcoil:   { n: 'Shock Coil', c: 4, st: 'atk', p: 1.3, tg: 'one', fx: { stun: 0.5 } },
  glacialfang: { n: 'Glacial Fang', c: 6, st: 'atk', p: 2.6, tg: 'one', fx: { stun: 0.3 } },
  pincer:      { n: 'Pincer Combo', c: 5, st: 'atk', p: 0.85, h: 3, tg: 'rand' },
  eightarm:    { n: 'Eight-Arm Barrage', c: 9, st: 'atk', p: 0.75, h: 6, tg: 'rand' },
  abyss:       { n: 'Abyssal Torrent', c: 12, st: 'psi', p: 2.5, tg: 'all' },
  bulwark:     { n: 'Abyssal Bulwark', c: 10, fx: { shield: 5.5, guard: [0.3, 2] } },
  // grove
  thorn:       { n: 'Thorn Lash', c: 3, st: 'atk', p: 2.0, tg: 'one' },
  littlebloom: { n: 'Little Bloom', c: 3, fx: { heal: 2.2 } },
  bloom:       { n: 'Verdant Bloom', c: 5, fx: { heal: 3.4, regen: [0.04, 2] } },
  petalrain:   { n: 'Petal Rain', c: 8, fx: { heal: 4.2, regen: [0.05, 2], cleanse: 1 } },
  sporepuff:   { n: 'Spore Puff', c: 3, st: 'psi', p: 0.5, tg: 'all', fx: { dot: [0.35, 2] } },
  spore:       { n: 'Spore Cloud', c: 6, st: 'psi', p: 0.6, tg: 'all', fx: { dot: [0.5, 3] } },
  bark:        { n: 'Barkskin', c: 5, fx: { guard: [0.4, 2] } },
  ancientbark: { n: 'Ancient Bark', c: 8, fx: { guard: [0.45, 2], heal: 1.5 } },
  rampage:     { n: 'Rampage', c: 6, st: 'atk', p: 0.8, h: 4, tg: 'rand' },
  iaido:       { n: 'Iaido Cut', c: 7, st: 'atk', p: 2.6, tg: 'one', fx: { execute: 1 } },
  thousandleaf:{ n: 'Thousand Leaf Cut', c: 9, st: 'atk', p: 0.9, h: 5, tg: 'rand', fx: { execute: 1 } },
  sapdrain:    { n: 'Sap Drain', c: 5, st: 'psi', p: 2.0, tg: 'one', fx: { drain: 0.6 } },
  worldroot:   { n: 'World Root', c: 12, fx: { heal: 5, guard: [0.3, 2], cleanse: 1 } },
  earthshaker: { n: 'Earthshaker', c: 9, st: 'atk', p: 1.6, tg: 'all', fx: { stun: 0.2 } },
  // radiant
  lux:         { n: 'Lux Ray', c: 3, st: 'psi', p: 2.3, tg: 'one' },
  glint:       { n: 'Glint Dive', c: 3, st: 'atk', p: 2.0, tg: 'one' },
  halo:        { n: 'Halo Pulse', c: 5, fx: { heal: 2.8, cleanse: 1 } },
  judgment:    { n: 'Judgment', c: 8, st: 'psi', p: 4.0, tg: 'one' },
  riddle:      { n: 'Riddle Ray', c: 6, st: 'psi', p: 2.6, tg: 'one', fx: { stun: 0.25 } },
  sanctuary:   { n: 'Sanctuary', c: 7, fx: { guard: [0.5, 2] } },
  flare:       { n: 'Solar Flare', c: 8, st: 'psi', p: 1.0, tg: 'all', fx: { stun: 0.35 } },
  aegis:       { n: 'Aegis Protocol', c: 7, fx: { shield: 5 } },
  gildaegis:   { n: 'Gilded Aegis', c: 5, fx: { shield: 3.5 } },
  battery:     { n: 'Photon Battery', c: 0, fx: { sp: 4 } },
  stormcrown:  { n: 'Storm Crown', c: 9, st: 'atk', p: 1.0, h: 4, tg: 'rand', fx: { stun: 0.15 } },
  heavenspear: { n: 'Heaven Spear', c: 11, st: 'psi', p: 5.5, tg: 'one', fx: { vuln: [0.3, 2] } },
  dawnbreak:   { n: 'Dawnbreak', c: 12, st: 'psi', p: 2.2, tg: 'all', fx: { atkUp: [0.2, 2] } },
  // umbral
  hex:         { n: 'Hex Bolt', c: 3, st: 'psi', p: 2.2, tg: 'one' },
  curse:       { n: 'Withering Curse', c: 5, st: 'psi', p: 1.0, tg: 'one', fx: { dot: [0.9, 3] } },
  bloodfang:   { n: 'Blood Fang', c: 5, st: 'atk', p: 1.9, tg: 'one', fx: { drain: 0.5 } },
  reap:        { n: "Reaper's Mark", c: 5, st: 'atk', p: 1.2, tg: 'one', fx: { vuln: [0.5, 3] } },
  terror:      { n: 'Terror', c: 6, st: 'psi', p: 1.2, tg: 'one', fx: { stun: 0.6 } },
  voidrend:    { n: 'Void Rend', c: 8, st: 'atk', p: 2.8, tg: 'one', fx: { execute: 1 } },
  siphon:      { n: 'Soul Siphon', c: 8, st: 'psi', p: 1.0, tg: 'all', fx: { drain: 0.4 } },
  nullbreath:  { n: 'Null Breath', c: 9, st: 'psi', p: 1.8, tg: 'all', fx: { vuln: [0.15, 2] } },
  petrify:     { n: 'Petrify Gaze', c: 9, st: 'psi', p: 1.0, tg: 'all', fx: { stun: 0.45 } },
  eclipse:     { n: 'Total Eclipse', c: 12, st: 'psi', p: 2.3, tg: 'all', fx: { vuln: [0.2, 2] } },
  nocturne:    { n: 'Nocturne', c: 10, st: 'psi', p: 1.2, tg: 'all', fx: { vuln: [0.3, 3], drain: 0.3 } },
  genesis:     { n: 'Genesis Collapse', c: 12, st: 'psi', p: 2.6, tg: 'all', fx: { vuln: [0.25, 2] } },
  // Mythic signature skills (one Tank / Support / Debuffer / Striker / Psionic per element)
  moltenaegis:  { n: 'Molten Aegis', c: 10, fx: { shield: 4.5, guard: [0.35, 2] } },
  hearthsong:   { n: 'Hearthsong', c: 10, fx: { heal: 4.6, regen: [0.05, 3], atkUp: [0.15, 2] } },
  sulfurgaze:   { n: 'Sulfur Gaze', c: 9, st: 'psi', p: 1.2, tg: 'all', fx: { dot: [0.7, 3], vuln: [0.25, 2] } },
  pearlrain:    { n: 'Pearl Rain', c: 10, fx: { heal: 4.8, cleanse: 1, sp: 2 } },
  inkcloud:     { n: 'Abyssal Ink', c: 9, st: 'psi', p: 1.1, tg: 'all', fx: { stun: 0.3, vuln: [0.3, 2] } },
  tidalrend:    { n: 'Tidal Rend', c: 10, st: 'atk', p: 1.15, h: 4, tg: 'rand', fx: { execute: 1 } },
  mountainhide: { n: 'Mountain Hide', c: 10, fx: { shield: 4.2, guard: [0.4, 2], regen: [0.04, 2] } },
  blightweb:    { n: 'Blight Web', c: 9, st: 'psi', p: 1.0, tg: 'all', fx: { dot: [0.8, 3], stun: 0.2 } },
  thornrush:    { n: 'Thorn Rush', c: 9, st: 'atk', p: 3.6, tg: 'one', fx: { execute: 1, drain: 0.2 } },
  verdantbreath:{ n: 'Verdant Breath', c: 12, st: 'psi', p: 2.4, tg: 'all', fx: { drain: 0.25 } },
  sunbastion:   { n: 'Sun Bastion', c: 10, fx: { shield: 5.2, guard: [0.3, 2], cleanse: 1 } },
  blindingedge: { n: 'Blinding Edge', c: 9, st: 'atk', p: 0.8, h: 4, tg: 'rand', fx: { stun: 0.25, vuln: [0.25, 2] } },
  solarstoop:   { n: 'Solar Stoop', c: 10, st: 'atk', p: 4.4, tg: 'one', fx: { vuln: [0.2, 2] } },
  ossuarywall:  { n: 'Ossuary Wall', c: 10, fx: { shield: 4.8, guard: [0.35, 2] } },
  requiem:      { n: 'Requiem', c: 10, fx: { heal: 4.4, cleanse: 1, atkUp: [0.2, 2] } },
  moonrend:     { n: 'Moon Rend', c: 10, st: 'atk', p: 1.05, h: 4, tg: 'rand', fx: { drain: 0.3 } },
  // event Wraiths
  whiteout:     { n: 'Whiteout', c: 10, st: 'atk', p: 1.45, tg: 'all', fx: { stun: 0.3, vuln: [0.2, 2] } },
  encore:       { n: 'Final Encore', c: 9, st: 'psi', p: 0.75, h: 5, tg: 'rand', fx: { dot: [0.6, 3], vuln: [0.25, 2] } },
  prismsap:     { n: 'Prism Sap', c: 10, fx: { heal: 4, shield: 2.4, atkUp: [0.15, 2] } },
  bloodtide:    { n: 'Blood Tide', c: 12, st: 'psi', p: 2.3, tg: 'all', fx: { drain: 0.3 } },
  // boss signature skills
  dredge:      { n: 'Dredge Crush', c: 6, st: 'atk', p: 2.8, tg: 'one' },
  hymn:        { n: 'Drowned Hymn', c: 8, st: 'psi', p: 1.2, tg: 'all', fx: { stun: 0.25 } },
  purge:       { n: 'Purge Beam', c: 9, st: 'psi', p: 3.6, tg: 'one', fx: { vuln: [0.25, 2] } },
  decree:      { n: 'Royal Decree', c: 8, st: 'atk', p: 1.4, tg: 'all', fx: { vuln: [0.2, 2] } },
  overgrowth:  { n: 'Overgrowth', c: 9, st: 'psi', p: 0.9, tg: 'all', fx: { dot: [0.6, 3], heal: 1.5 } },
  furnace:     { n: 'Furnace Blast', c: 9, st: 'atk', p: 1.5, tg: 'all', fx: { dot: [0.3, 2] } },
  hydra:       { n: 'Five-Head Torrent', c: 9, st: 'psi', p: 0.9, h: 5, tg: 'rand' },
};
for (const k in SKILLS) SKILLS[k].id = k;

/* ---------- Leader skills ---------- */
const LEADERS = {
  none:     { n: 'No Leader Skill' },
  blaze1:   { n: 'Blaze Boost I', els: ['blaze'], atk: 0.15, psi: 0.15 },
  blaze2:   { n: 'Blaze Boost II', els: ['blaze'], atk: 0.25, psi: 0.25 },
  tide1:    { n: 'Tide Boost I', els: ['tide'], atk: 0.15, psi: 0.15 },
  tide2:    { n: 'Tide Boost II', els: ['tide'], atk: 0.25, psi: 0.25 },
  grove1:   { n: 'Grove Boost I', els: ['grove'], atk: 0.15, psi: 0.15 },
  grove2:   { n: 'Grove Boost II', els: ['grove'], atk: 0.25, psi: 0.25 },
  radiant1: { n: 'Radiant Boost I', els: ['radiant'], atk: 0.15, psi: 0.15 },
  radiant2: { n: 'Radiant Boost II', els: ['radiant'], atk: 0.25, psi: 0.25 },
  radiant3: { n: 'Radiant Ascendancy', els: ['radiant'], atk: 0.4, psi: 0.4, hp: 0.15 },
  umbral1:  { n: 'Umbral Boost I', els: ['umbral'], atk: 0.15, psi: 0.15 },
  umbral2:  { n: 'Umbral Boost II', els: ['umbral'], atk: 0.25, psi: 0.25 },
  guard1:   { n: 'Iron Will', guard: 0.1 },
  guard2:   { n: 'Bastion Code', guard: 0.18 },
  vital1:   { n: 'Vital Code', hp: 0.12 },
  vital2:   { n: 'Deep Vitality', hp: 0.2 },
  sp1:      { n: 'Overflow', sp: 1 },
  medic:    { n: 'Field Medic', heal: 0.04 },
  chain1:   { n: 'Resonant Chain', chain: 0.08 },
  crit1:    { n: "Hunter's Eye", crit: 0.12 },
  sunash:   { n: 'Sun & Ash', els: ['blaze', 'radiant'], atk: 0.35, psi: 0.35 },
  deeproot: { n: 'Deep Root', els: ['tide', 'grove'], atk: 0.35, psi: 0.35, hp: 0.1 },
  twilight: { n: 'Twilight Accord', els: ['radiant', 'umbral'], atk: 0.35, psi: 0.35 },
  worldroot:{ n: 'Worldroot Covenant', els: ['grove'], atk: 0.4, psi: 0.4, heal: 0.04 },
  bastion:  { n: 'Tidal Bastion', els: ['tide'], hp: 0.25, guard: 0.15 },
  furnaceward: { n: 'Furnace Ward', els: ['blaze'], hp: 0.3, guard: 0.12 },
  hearthcov:   { n: 'Hearthfire Covenant', els: ['blaze'], atk: 0.3, psi: 0.3, heal: 0.03 },
  sulfurhaze:  { n: 'Sulfur Haze', els: ['blaze'], psi: 0.45 },
  pearltide:   { n: 'Pearl Tide', els: ['tide'], hp: 0.2, heal: 0.04 },
  trench:      { n: 'Trench Pressure', els: ['tide'], atk: 0.3, psi: 0.3, crit: 0.06 },
  riptidefury: { n: 'Riptide Fury', els: ['tide'], atk: 0.5 },
  mossback:    { n: 'Mossback Bulwark', els: ['grove'], hp: 0.3, guard: 0.12 },
  blightbloom: { n: 'Blight Bloom', els: ['grove'], psi: 0.45 },
  wildhunt:    { n: 'Wild Hunt', els: ['grove'], atk: 0.5 },
  emerald:     { n: 'Emerald Dominion', els: ['grove', 'tide'], atk: 0.35, psi: 0.35 },
  dawnaegis:   { n: 'Aegis of Dawn', els: ['radiant'], hp: 0.3, guard: 0.12 },
  glare:       { n: 'Glare Doctrine', els: ['radiant'], atk: 0.3, psi: 0.3, crit: 0.06 },
  gryphon:     { n: 'Gryphon Pride', els: ['radiant'], atk: 0.5 },
  ossuary:     { n: 'Ossuary Oath', els: ['umbral'], hp: 0.3, guard: 0.12 },
  requiemv:    { n: 'Requiem Vigil', els: ['umbral'], hp: 0.15, heal: 0.04 },
  moonhunt:    { n: 'Moonlit Hunt', els: ['umbral'], atk: 0.5 },
  longnight:   { n: 'Longest Night', els: ['tide'], atk: 0.4, hp: 0.1, crit: 0.06 },
  bigtop:      { n: 'Big Top', els: ['blaze'], atk: 0.3, psi: 0.3, chain: 0.04 },
  orchard:     { n: 'Glass Orchard', els: ['radiant'], hp: 0.25, heal: 0.04 },
  redmoon:     { n: 'Red Moon', els: ['umbral'], atk: 0.3, psi: 0.4, heal: 0.02 },
  auspice:  { n: 'Auspice', atk: 0.2, psi: 0.2, sp: 1 },
  axiom:    { n: 'Axiom Code', atk: 0.3, psi: 0.3, hp: 0.15 },
  sovereign:{ n: 'Molten Crown', els: ['blaze'], atk: 0.5, psi: 0.2, hp: 0.1 },
  nightcourt:{ n: 'Night Court', els: ['umbral'], atk: 0.4, psi: 0.4, crit: 0.08 },
};
for (const k in LEADERS) LEADERS[k].id = k;

/* ---------- Species roster ----------
   [key, name, element, rarity, archetype, profile, cost, skill, leader, evolvesTo, flavor, flags] */
const SPECIES_RAW = [
  // ---- BLAZE ----
  ['cinderling', 'Cinderling', 'blaze', 1, 'spirit', 'psi', 2, 'ember', 'none', 'pyreshade', 'A spark that learned to want. It drifts toward warm hands and burns them by accident.'],
  ['pyreshade', 'Pyreshade', 'blaze', 2, 'spirit', 'psi', 4, 'scorch', 'blaze1', 'infernorev', 'Its body is a funeral pyre that never finished burning. It mourns in crackles.'],
  ['infernorev', 'Inferno Revenant', 'blaze', 3, 'spirit', 'psi', 7, 'cinderstorm', 'blaze2', null, "The archive tags it as an extinguishing hazard. Field teams tag it as 'run'."],
  ['ashpup', 'Ash Pup', 'blaze', 1, 'beast', 'atk', 2, 'flamefang', 'none', 'scorchjackal', 'Born in the kiln of a dead city. It wags its tail and leaves scorch marks.'],
  ['scorchjackal', 'Scorch Jackal', 'blaze', 2, 'beast', 'atk', 4, 'flamefang', 'crit1', 'brimwarg', 'Hunts along the old highways, following the heat of engines that stopped thirty years ago.'],
  ['brimwarg', 'Brimstone Warg', 'blaze', 3, 'beast', 'atk', 7, 'magmaslam', 'blaze2', 'pyrecerberus', 'Its howl smells of sulfur. Its bite smells of worse.'],
  ['pyrecerberus', 'Pyre Cerberus', 'blaze', 4, 'beast', 'atk', 11, 'triplemaw', 'blaze2', null, 'Three heads, three gene donors, one very bad temper. It guards the gates of nothing in particular.'],
  ['smogbat', 'Smog Bat', 'blaze', 1, 'avian', 'atk', 2, 'twin', 'none', null, 'It roosts in smokestacks and hunts by the taste of exhaust.'],
  ['slagborn', 'Slagborn', 'blaze', 2, 'golem', 'tank', 5, 'shell', 'guard1', 'foundrycol', 'Slag from the Helix furnaces, poured into the shape of a guardian it once saw on a poster.'],
  ['foundrycol', 'Foundry Colossus', 'blaze', 3, 'golem', 'tank', 8, 'forge', 'vital1', null, 'A walking factory floor. It still stamps serial numbers into whatever it crushes.'],
  ['salamandrix', 'Salamandrix', 'blaze', 3, 'serpent', 'psi', 7, 'scorch', 'blaze2', 'calderawyrm', "A lab salamander fed on myth-genome until it remembered being a god's familiar."],
  ['calderawyrm', 'Caldera Wyrm', 'blaze', 4, 'dragon', 'psi', 11, 'calderabreath', 'blaze2', null, 'When it sleeps, the ground around it bakes into glass. Do not wake the glass.'],
  ['ignisseraph', 'Ignis Seraph', 'blaze', 4, 'mage', 'sup', 10, 'meltdown', 'blaze2', null, 'A choir-machine built to sing at furnace temperature. It forgot the words and kept the heat.'],
  ['solphoenix', 'Sol Phoenix', 'blaze', 5, 'avian', 'psi', 14, 'sunfall', 'sunash', null, 'Each time it dies it writes a brighter copy of itself. The archive stopped counting at nine hundred.'],
  ['magmasov', 'Magma Sovereign', 'blaze', 5, 'golem', 'atk', 15, 'tectonic', 'sovereign', null, 'Crowned by its own eruption. Kneel, or become geology.'],
  ['emberbulwark', 'Emberforge Bulwark', 'blaze', 5, 'knight', 'tank', 14, 'moltenaegis', 'furnaceward', null, 'Forged inside a dying furnace, it still carries the heat in its seams. It stands in front so the rest of you do not have to.'],
  ['hearthmatron', 'Hearth Matriarch', 'blaze', 5, 'mage', 'sup', 14, 'hearthsong', 'hearthcov', null, 'She kept a fire burning in the shelter for thirty-one winters. Everyone who sat by it is still alive.'],
  ['sulfurbasilisk', 'Sulfur Basilisk', 'blaze', 5, 'serpent', 'deb', 14, 'sulfurgaze', 'sulfurhaze', null, 'Its gaze does not turn you to stone. It turns you to ash, slowly, while you watch.'],
  // ---- TIDE ----
  ['polyp', 'Brine Polyp', 'tide', 1, 'slime', 'psi', 2, 'aqua', 'none', 'reefbell', 'A blob of seawater that decided to have opinions.'],
  ['reefbell', 'Reef Bell', 'tide', 2, 'jelly', 'sup', 4, 'mend', 'tide1', 'abyssbloom', 'Drifts over the drowned boulevards, trailing light like a lost lantern.'],
  ['abyssbloom', 'Abyssal Bloom', 'tide', 3, 'jelly', 'sup', 7, 'siren', 'tide2', null, 'It sings to sailors who no longer exist, in a language made of pressure.'],
  ['rustcrab', 'Rust Crab', 'tide', 1, 'crab', 'tank', 2, 'shell', 'none', 'dredgecrab', 'It wears a bolt as a hat. It is very proud of the bolt.'],
  ['dredgecrab', 'Dredger Crab', 'tide', 2, 'crab', 'tank', 5, 'pincer', 'guard1', 'ironhermit', 'Picks through the harbor silt for anything shiny. Mostly finds other crabs.'],
  ['ironhermit', 'Ironclaw Hermit', 'tide', 3, 'crab', 'tank', 7, 'tidewall', 'guard2', null, 'Lives inside the hull of a sunken patrol boat. Rent is paid in screams.'],
  ['siltleech', 'Silt Leech', 'tide', 1, 'serpent', 'atk', 2, 'twin', 'none', null, "Harmless, says the Consortium field guide. The field guide's author was never found."],
  ['tidenymph', 'Tide Nymph', 'tide', 2, 'mage', 'psi', 4, 'aqua', 'tide1', 'tidesiren', 'Lab note: subject shows affection toward the aquarium glass. Possibly toward us.'],
  ['tidesiren', 'Tidecaller Siren', 'tide', 3, 'mage', 'psi', 7, 'frostbind', 'tide2', 'maelstromdiva', 'She hums and the floodwater rises to listen.'],
  ['maelstromdiva', 'Maelstrom Diva', 'tide', 4, 'mage', 'psi', 11, 'riptide', 'tide2', null, 'Her encore drowned a district. The applause was the sound of collapsing towers.'],
  ['frosteel', 'Frost Eel', 'tide', 2, 'serpent', 'atk', 4, 'shockcoil', 'none', 'glacierserp', 'It stores the cold of a hundred winters in its spine and spends it all at once.'],
  ['glacierserp', 'Glacier Serpent', 'tide', 3, 'serpent', 'atk', 7, 'glacialfang', 'tide2', null, "Moves at the speed of a glacier, until it doesn't."],
  ['octorig', 'Benthic Octorig', 'tide', 4, 'kraken', 'atk', 11, 'eightarm', 'tide2', null, 'A deep-sea drilling rig fused with something that was already down there.'],
  ['leviathan', 'Leviathan Hymn', 'tide', 5, 'serpent', 'psi', 15, 'abyss', 'deeproot', null, "The archive's largest card. Reading its gene sequence aloud takes eleven minutes."],
  ['oceanwarden', 'Ocean Warden', 'tide', 5, 'knight', 'tank', 14, 'bulwark', 'bastion', null, 'It held the sea wall on its back for three years after the city drowned. Then it set the wall down and walked into the sea.'],
  ['pearloracle', 'Pearl Oracle', 'tide', 5, 'jelly', 'sup', 14, 'pearlrain', 'pearltide', null, 'A bell of living nacre. Every pearl it sheds closes a wound somewhere in the city.'],
  ['inkdeep', 'Inkdeep Kraken', 'tide', 5, 'kraken', 'deb', 14, 'inkcloud', 'trench', null, 'It lived at the bottom of the trench until the trench got crowded. Its ink is darker than the water it came from.'],
  ['riptidedrake', 'Riptide Drake', 'tide', 5, 'dragon', 'atk', 15, 'tidalrend', 'riptidefury', null, 'It rides the undertow like a wind. Fishermen called it a rogue wave until it came back for seconds.'],
  // ---- GROVE ----
  ['sproutling', 'Sproutling', 'grove', 1, 'plant', 'sup', 2, 'littlebloom', 'none', 'bramblesprite', 'It turns toward any light, including flashlights, explosions and you.'],
  ['bramblesprite', 'Bramble Sprite', 'grove', 2, 'plant', 'sup', 4, 'bloom', 'grove1', 'thorndryad', 'Plants a seed in every footprint you leave. You will be followed by a small forest.'],
  ['thorndryad', 'Thorn Dryad', 'grove', 3, 'mage', 'sup', 7, 'bloom', 'medic', 'sylvanmatron', 'She remembers every tree that stood here before the concrete. She is patient. The concrete is not.'],
  ['sylvanmatron', 'Sylvan Matron', 'grove', 4, 'mage', 'sup', 10, 'petalrain', 'medic', null, "Where she walks, asphalt splits into gardens. She calls it 'correcting the record'."],
  ['mossboar', 'Moss Boar', 'grove', 1, 'beast', 'tank', 2, 'bash', 'none', 'thornback', 'Rolls in moss until it is mostly moss. Then it rolls in you.'],
  ['thornback', 'Thornback', 'grove', 2, 'beast', 'tank', 5, 'bark', 'vital1', 'briarbehemoth', 'Every thorn on its back is a seed. Every charge is a planting season.'],
  ['briarbehemoth', 'Briar Behemoth', 'grove', 3, 'beast', 'tank', 8, 'rampage', 'grove2', null, 'Metro workers built a tunnel through its territory. It built a tunnel through the metro.'],
  ['sporemoth', 'Spore Moth', 'grove', 1, 'moth', 'psi', 2, 'sporepuff', 'none', 'mycelmoth', 'Its wing dust makes people sneeze, then sleep, then sprout.'],
  ['mycelmoth', 'Mycel Moth', 'grove', 2, 'moth', 'psi', 4, 'spore', 'grove1', 'mycelempress', 'Navigates the tunnels by the glow of its own fungus. Never lost, always damp.'],
  ['mycelempress', 'Mycelia Empress', 'grove', 3, 'moth', 'psi', 7, 'sapdrain', 'grove2', null, 'Every mushroom in the metro is one of her ears.'],
  ['vinecreeper', 'Vine Creeper', 'grove', 1, 'serpent', 'atk', 2, 'thorn', 'none', null, 'It mistakes ankles for trellises.'],
  ['fungaltoad', 'Fungal Toad', 'grove', 1, 'slime', 'tank', 2, 'hibernate', 'none', null, "Croaks once per hour, exactly on the hour. It is the metro's last working clock."],
  ['mantisronin', 'Mantis Ronin', 'grove', 3, 'mantis', 'atk', 7, 'iaido', 'crit1', 'verdantshogun', 'It bows before every duel. It has never needed to bow after one.'],
  ['verdantshogun', 'Verdant Shogun', 'grove', 4, 'mantis', 'atk', 11, 'thousandleaf', 'grove2', null, 'Commands an army of leaves that cut. Autumn is a war season.'],
  ['eldertreant', 'Elder Treant', 'grove', 4, 'treant', 'tank', 10, 'ancientbark', 'vital2', null, 'It was a city park once. Children carved initials into it. It remembers every name.'],
  ['yggdra', 'Yggdra Heart', 'grove', 5, 'treant', 'sup', 14, 'worldroot', 'worldroot', null, 'Every forest that ever grew is, in some sense, a branch of this card.'],
  ['mossbacktitan', 'Mossback Titan', 'grove', 5, 'golem', 'tank', 14, 'mountainhide', 'mossback', null, 'A hill that stood up. The birds nesting on its shoulders have never noticed.'],
  ['blightweaver', 'Blight Weaver', 'grove', 5, 'spider', 'deb', 14, 'blightweb', 'blightbloom', null, 'Its silk rots everything it touches into rich soil. The garden after the battle is beautiful.'],
  ['thornmane', 'Thornmane Dire', 'grove', 5, 'beast', 'atk', 15, 'thornrush', 'wildhunt', null, 'The alpha of a pack that ran with the old forests. It hunts in silence and leaves only flowers.'],
  ['emeraldwyrm', 'Emerald Wyrm', 'grove', 5, 'dragon', 'psi', 15, 'verdantbreath', 'emerald', null, 'Its breath is a spring that comes all at once. Concrete cracks; seeds wake up; enemies do not.'],
  // ---- RADIANT ----
  ['halomite', 'Halo Mite', 'radiant', 1, 'moth', 'psi', 2, 'lux', 'none', 'luxsprite', "A firefly rebuilt from a cathedral window's memory of light."],
  ['lampbeetle', 'Lamp Beetle', 'radiant', 1, 'crab', 'atk', 2, 'glint', 'none', null, 'Its shell still reads PROPERTY OF HELIX in reflective paint.'],
  ['sentrydrone', 'Sentry Drone', 'radiant', 1, 'drone', 'bal', 2, 'lux', 'none', null, 'Patrols a perimeter that no longer exists, asking for IDs nobody carries.'],
  ['luxsprite', 'Lux Sprite', 'radiant', 2, 'spirit', 'sup', 4, 'halo', 'radiant1', 'prismangel', 'It hums at the frequency of a reading lamp. Survivors keep them for bedtime stories.'],
  ['staticimp', 'Static Imp', 'radiant', 2, 'spirit', 'psi', 4, 'battery', 'sp1', null, 'Stores sunlight in a lattice of thought. Shake gently to recharge your whole team.'],
  ['prismangel', 'Prism Angel', 'radiant', 3, 'mage', 'sup', 7, 'halo', 'radiant2', 'archonlumen', 'Splits every wound into seven colors and mends them one by one.'],
  ['archonlumen', 'Archon Lumen', 'radiant', 4, 'mage', 'psi', 11, 'judgment', 'radiant2', null, 'The Consortium designed it to judge. It has very high standards.'],
  ['sunfeather', 'Sunfeather', 'radiant', 2, 'avian', 'atk', 4, 'glint', 'none', 'garudaprime', 'It flies so high that it lands with frost on its golden feathers.'],
  ['garudaprime', 'Garuda Prime', 'radiant', 4, 'avian', 'atk', 11, 'flare', 'radiant2', null, "Rebuilt from a temple carving's memory of wings. It will not perch on anything lower than a mountain."],
  ['gildsentinel', 'Gilded Sentinel', 'radiant', 3, 'golem', 'tank', 7, 'gildaegis', 'guard1', null, 'A bank-vault guard that kept guarding after the bank, the money and the city were gone.'],
  ['palesphinx', 'Pale Sphinx', 'radiant', 3, 'beast', 'psi', 7, 'riddle', 'sp1', null, 'Answer its riddle and it lets you pass. Nobody has. It is still very polite about it.'],
  ['auroraqilin', 'Aurora Qilin', 'radiant', 5, 'beast', 'sup', 14, 'dawnbreak', 'auspice', null, 'Where it walks, the ash turns briefly back into snow.'],
  ['solarchon', 'Solar Archon', 'radiant', 5, 'mage', 'psi', 15, 'heavenspear', 'radiant3', null, 'A sun-priest uploaded into a satellite and rained back down as a Wraith. It blesses everything it destroys.'],
  ['sunaegis', 'Sunforged Aegis', 'radiant', 5, 'knight', 'tank', 14, 'sunbastion', 'dawnaegis', null, 'Armor poured from the last sunrise the Consortium recorded. It does not cast a shadow, only shelter.'],
  ['lumenmantis', 'Lumen Mantis', 'radiant', 5, 'mantis', 'deb', 14, 'blindingedge', 'glare', null, 'Its blades are mirrors. By the time you see the cut, you have already seen it four times.'],
  ['solargryphon', 'Solar Gryphon', 'radiant', 5, 'avian', 'atk', 15, 'solarstoop', 'gryphon', null, 'It dives out of the sun so fast that its shadow arrives a second later.'],
  // ---- UMBRAL ----
  ['shademote', 'Shade Mote', 'umbral', 1, 'spirit', 'psi', 2, 'hex', 'none', 'gloomwraith', 'A shadow that came loose from its owner. It is looking for a replacement.'],
  ['gloomwraith', 'Gloom Wraith', 'umbral', 2, 'spirit', 'psi', 4, 'curse', 'umbral1', 'nightrevenant', "It whispers the last thing you were afraid of, in your mother's voice."],
  ['nightrevenant', 'Night Revenant', 'umbral', 3, 'spirit', 'psi', 7, 'siphon', 'umbral2', null, 'Most Wraiths are reconstructions. This one insists it is the original.'],
  ['graverat', 'Grave Rat', 'umbral', 1, 'beast', 'atk', 2, 'twin', 'none', 'plaguehound', 'A rat that ate a myth. The myth is still in there somewhere, complaining.'],
  ['plaguehound', 'Plague Hound', 'umbral', 2, 'beast', 'atk', 4, 'bloodfang', 'umbral1', 'barghest', 'Its howl spoils milk, batteries and good moods for a kilometer in every direction.'],
  ['barghest', 'Barghest', 'umbral', 3, 'beast', 'atk', 7, 'voidrend', 'umbral2', null, 'An omen-dog. Seeing it means something terrible will happen. Usually the dog.'],
  ['bonecrow', 'Bone Crow', 'umbral', 1, 'avian', 'atk', 2, 'twin', 'none', null, 'It collects keys from the dead. It has every key in the city and opens nothing.'],
  ['hollowhusk', 'Hollow Husk', 'umbral', 1, 'mage', 'tank', 2, 'bash', 'none', null, 'It still carries a briefcase. Inside: a sandwich from thirty-one years ago, perfectly preserved.'],
  ['hexspider', 'Hex Spider', 'umbral', 2, 'spider', 'psi', 4, 'curse', 'none', 'widowmatri', 'Weaves its webs in the shape of warning signs. Nobody reads warning signs.'],
  ['widowmatri', 'Widow Matriarch', 'umbral', 3, 'spider', 'psi', 7, 'terror', 'umbral2', null, 'Her web spans four city blocks. She knows every vibration by name.'],
  ['boneknight', 'Bone Knight', 'umbral', 3, 'knight', 'tank', 7, 'reap', 'guard1', 'dreadpaladin', "Its armor was assembled from the city's memorial statues. It apologizes to each one before battle."],
  ['dreadpaladin', 'Dread Paladin', 'umbral', 4, 'knight', 'atk', 11, 'voidrend', 'umbral2', null, 'It swore an oath to protect the city. It never said from whom.'],
  ['voiddrake', 'Void Drake', 'umbral', 4, 'dragon', 'psi', 11, 'nullbreath', 'umbral2', 'eclipsewyrm', 'Its wings are holes in the sky, shaped like wings.'],
  ['eclipsewyrm', 'Eclipse Wyrm', 'umbral', 5, 'dragon', 'psi', 15, 'eclipse', 'twilight', null, 'It swallowed the sun once, as an experiment. The experiment is ongoing.'],
  ['nocturnequeen', 'Nocturne Queen', 'umbral', 5, 'mage', 'deb', 14, 'nocturne', 'nightcourt', null, "She was the Consortium's head of security. Her badge is still pinned to whatever she is now."],
  ['ossuarycolossus', 'Ossuary Colossus', 'umbral', 5, 'golem', 'tank', 14, 'ossuarywall', 'ossuary', null, 'Built from the cemetery wall, stone by stone. The names are still carved on it, and it protects every one.'],
  ['veiledrequiem', 'Veiled Requiem', 'umbral', 5, 'mage', 'sup', 14, 'requiem', 'requiemv', null, 'She sings the dead to sleep and the living back to their feet. Nobody has seen her face. Nobody asks.'],
  ['moonfang', 'Moonfang Fenrir', 'umbral', 5, 'beast', 'atk', 15, 'moonrend', 'moonhunt', null, 'It chased the moon across the sky for a thousand years. Tonight it chases you.'],
  // ---- COCOONS (fusion fodder) ----
  ['cocoon_blaze', 'Ember Cocoon', 'blaze', 2, 'cocoon', 'tank', 3, 'hibernate', 'none', null, 'Fuse it into another Wraith. It is mostly warm protein and good intentions.', { fod: 1000 }],
  ['cocoon_tide', 'Brine Cocoon', 'tide', 2, 'cocoon', 'tank', 3, 'hibernate', 'none', null, 'A sealed bubble of tidal memory. It sloshes when you think about it.', { fod: 1000 }],
  ['cocoon_grove', 'Moss Cocoon', 'grove', 2, 'cocoon', 'tank', 3, 'hibernate', 'none', null, 'Smells like rain on a forest floor that no longer exists.', { fod: 1000 }],
  ['cocoon_radiant', 'Halo Cocoon', 'radiant', 2, 'cocoon', 'tank', 3, 'hibernate', 'none', null, 'Glows faintly when held. Do not use it as a nightlight; it gets ideas.', { fod: 1000 }],
  ['cocoon_umbral', 'Dusk Cocoon', 'umbral', 2, 'cocoon', 'tank', 3, 'hibernate', 'none', null, 'Cool to the touch and slightly heavier at night.', { fod: 1000 }],
  ['cocoon_gold', 'Golden Cocoon', 'radiant', 3, 'cocoon', 'tank', 4, 'hibernate', 'none', null, 'Pure condensed gene-memory. Wraiths fight over these. Do not let them fight over these.', { fod: 6000, uni: 1 }],
  ['cocoon_prism', 'Prism Cocoon', 'umbral', 4, 'cocoon', 'tank', 5, 'hibernate', 'none', null, 'The archive estimates it holds three thousand years of evolution. Use it wisely, or at least quickly.', { fod: 30000, uni: 1 }],
  // ---- WARDENS (area bosses) ----
  ['dredgemaw', 'Dredgemaw', 'tide', 3, 'crab', 'tank', 8, 'dredge', 'guard2', null, 'A harbor dredger that swallowed a crab colony and kept the shape. Its scoop is still full of car keys.', { boss: 1 }],
  ['motherbramble', 'Mother Bramble', 'grove', 4, 'treant', 'sup', 11, 'overgrowth', 'grove2', null, 'She grew over the metro map and rewrote every line to end at her.', { boss: 1 }],
  ['slagheart', 'Slagheart', 'blaze', 4, 'golem', 'tank', 11, 'furnace', 'blaze2', null, "The foundry's final shift never ended. Slagheart is still working it.", { boss: 1 }],
  ['drownedchoir', 'The Drowned Choir', 'tide', 4, 'jelly', 'psi', 11, 'hymn', 'tide2', null, 'Forty voices inside one bell of glass. They harmonize when they hunt.', { boss: 1 }],
  ['seraphzero', 'Seraph Unit ZERO', 'radiant', 4, 'mage', 'psi', 11, 'purge', 'radiant2', null, "The Consortium's peacekeeper prototype. It kept the peace by removing variables.", { boss: 1 }],
  ['hollowregent', 'The Hollow Regent', 'umbral', 4, 'knight', 'atk', 11, 'decree', 'umbral2', null, 'It wears the crown of a city that elected it in a panic. It still holds court for the dead.', { boss: 1 }],
  ['axiom', 'AXIOM', 'umbral', 5, 'spirit', 'psi', 16, 'genesis', 'axiom', null, 'The first Wraith. Every other card in this archive is, in some sense, its echo.', { boss: 1, mul: 1.08 }],
  // ---- RIFT BOSSES ----
  ['gorgonarray', 'Gorgon Array', 'umbral', 4, 'mage', 'psi', 11, 'petrify', 'umbral2', null, 'A security AI that grew snakes out of its cooling cables. Eye contact is not recommended.', { raid: 1 }],
  ['thunderbird', 'Thunderbird Omega', 'radiant', 4, 'avian', 'atk', 11, 'stormcrown', 'crit1', null, 'It drags a private thunderstorm behind it like a cape.', { raid: 1 }],
  ['behemothprime', 'Behemoth Prime', 'grove', 4, 'beast', 'tank', 11, 'earthshaker', 'vital2', null, 'When it walks, seismographs on the other side of the planet write poetry.', { raid: 1 }],
  ['hydramatrix', 'Hydra Matrix', 'tide', 4, 'serpent', 'psi', 11, 'hydra', 'tide2', null, 'Cut one head and two more compile.', { raid: 1 }],
  // ---- EVENT WRAITHS (only from their event's shop) ----
  ['rimefang', 'Rimefang', 'tide', 5, 'beast', 'atk', 15, 'whiteout', 'longnight', null, 'It kept four hundred thousand kinds of seed cold for thirty-one years, and gave the warmth away.', { ev: 1 }],
  ['ringmaster', 'The Ringmaster', 'blaze', 5, 'knight', 'deb', 14, 'encore', 'bigtop', null, 'A spare regent who was never dealt. He knows one joke. It is about a crab.', { ev: 1 }],
  ['glassbough', 'Glassbough', 'radiant', 5, 'treant', 'sup', 14, 'prismsap', 'orchard', null, 'Eleven thousand unanswered calls ripened on its branches. It let none of them fall.', { ev: 1 }],
  ['redtide', 'Red Tide', 'umbral', 5, 'serpent', 'psi', 15, 'bloodtide', 'redmoon', null, 'The shadow of the largest song in the sea. Somebody finally gave it a name of its own.', { ev: 1 }],
];

const SPECIES = {};
const SPECIES_LIST = [];
(function buildSpecies() {
  SPECIES_RAW.forEach((row, i) => {
    const [key, name, el, r, arche, prof, cost, skill, leader, evo, flavor, flags] = row;
    const f = flags || {};
    const s = { no: i + 1, key, name, el, r, arche, prof, cost, skill, leader, evo, flavor,
      fod: f.fod || 0, uni: !!f.uni, boss: !!f.boss, raid: !!f.raid, event: !!f.ev, mul: f.mul || 1 };
    // deterministic per-species stat tweak (+/-6%)
    let h = 2166136261;
    for (let k = 0; k < key.length; k++) { h ^= key.charCodeAt(k); h = Math.imul(h, 16777619); }
    h >>>= 0;
    const tw = 0.94 + (h % 13) / 100;
    const b = RAR[r].base, p = PROF[prof];
    s.base = {
      hp: Math.round(b.hp * p[0] * tw * s.mul),
      atk: Math.round(b.atk * p[1] * (2 - tw) * s.mul),
      psi: Math.round(b.psi * p[2] * tw * s.mul),
    };
    s.seed = h;
    SPECIES[key] = s;
    SPECIES_LIST.push(s);
  });
  // back-links for evolution
  SPECIES_LIST.forEach(s => { if (s.evo && SPECIES[s.evo]) SPECIES[s.evo].from = s.key; });
})();

/* ---------- Items ---------- */
const ITEMS = {
  cat_blaze:   { n: 'Blaze Catalyst', d: 'Evolution material for Blaze Wraiths.', el: 'blaze' },
  cat_tide:    { n: 'Tide Catalyst', d: 'Evolution material for Tide Wraiths.', el: 'tide' },
  cat_grove:   { n: 'Grove Catalyst', d: 'Evolution material for Grove Wraiths.', el: 'grove' },
  cat_radiant: { n: 'Radiant Catalyst', d: 'Evolution material for Radiant Wraiths.', el: 'radiant' },
  cat_umbral:  { n: 'Umbral Catalyst', d: 'Evolution material for Umbral Wraiths.', el: 'umbral' },
  serum:       { n: 'Mutagen Serum', d: 'Needed to evolve Rare Wraiths and above.' },
  code:        { n: 'Primordial Code', d: 'A fragment of the first sequence. Needed to evolve Epic Wraiths into Mythic.' },
  chip:        { n: 'Refine Chip', d: 'Refines a Wraith by one grade (+25% all stats) without using a duplicate.' },
  tome:        { n: 'Myth Tome', d: 'Enchants a Wraith: all stats +0.5% to +2% (random roll). Up to +100% per Wraith.' },
  codex:       { n: 'Lineage Codex', d: 'Draws a SECOND leader skill for a Wraith at Lv 100 or higher, from the leader skills of all ★4 and ★5 Wraiths. Both of its leader skills work while it leads.' },
  cell:        { n: 'Energy Cell', d: 'Restores your stamina to full.' },
};

const EVO_REQ = {
  1: { cat: 2, serum: 0, code: 0, cr: 600 },
  2: { cat: 4, serum: 0, code: 0, cr: 2500 },
  3: { cat: 6, serum: 1, code: 0, cr: 7000 },
  4: { cat: 8, serum: 2, code: 1, cr: 16000 },
};

/* ---------- Areas ---------- */
const AREAS = [
  { id: 1, name: 'Rust Harbor', sub: 'Where the cranes still weep', el: 'tide', bg: 'harbor', lv: [1, 6], bossLv: 8, sta: 3,
    pool: ['rustcrab', 'polyp', 'siltleech', 'sproutling', 'ashpup', 'bonecrow'], rare: ['dredgecrab', 'reefbell'],
    quests: ['Wake Signal', 'Crane Graveyard', 'Tidepool Market', 'Salt Warehouse', 'The Long Pier', 'Maw of the Dredger'],
    boss: 'dredgemaw', minions: ['rustcrab', 'rustcrab'], ally: 'kestrel' },
  { id: 2, name: 'Overgrown Metro', sub: 'The trains stopped. The forest kept the schedule.', el: 'grove', bg: 'metro', lv: [7, 14], bossLv: 17, sta: 4,
    pool: ['sproutling', 'mossboar', 'sporemoth', 'vinecreeper', 'fungaltoad', 'graverat'], rare: ['thornback', 'mycelmoth', 'bramblesprite'],
    quests: ['Platform Zero', 'Fern Tunnels', 'Spore Carriage', 'Root Junction', 'Lost & Found', 'Heart of the Line'],
    boss: 'motherbramble', minions: ['sproutling', 'vinecreeper'], ally: 'ox' },
  { id: 3, name: 'Cinder Foundry', sub: 'The furnaces should be cold. They are not.', el: 'blaze', bg: 'foundry', lv: [15, 22], bossLv: 25, sta: 5,
    pool: ['cinderling', 'ashpup', 'smogbat', 'scorchjackal', 'slagborn', 'sentrydrone'], rare: ['pyreshade', 'salamandrix', 'foundrycol'],
    quests: ['Slag Gate', 'Conveyor Hell', 'Kiln Row', "Smelter's Choir", 'The Pour', 'Final Shift'],
    boss: 'slagheart', minions: ['slagborn', 'cinderling'], ally: 'lantern' },
  { id: 4, name: 'Drowned Cathedral', sub: 'Listen. The bells still ring underwater.', el: 'tide', bg: 'cathedral', lv: [23, 30], bossLv: 33, sta: 6,
    pool: ['reefbell', 'tidenymph', 'frosteel', 'dredgecrab', 'siltleech', 'hollowhusk'], rare: ['tidesiren', 'ironhermit', 'abyssbloom'],
    quests: ['Flooded Nave', 'Bell Tower', 'Reliquary', 'Choir Loft', 'Undercroft', 'The Last Hymn'],
    boss: 'drownedchoir', minions: ['reefbell', 'tidenymph'], ally: 'moth' },
  { id: 5, name: 'Lumen Spire', sub: 'The lights have been on for thirty-one years.', el: 'radiant', bg: 'spire', lv: [31, 38], bossLv: 41, sta: 7,
    pool: ['halomite', 'lampbeetle', 'sentrydrone', 'luxsprite', 'sunfeather', 'staticimp'], rare: ['gildsentinel', 'prismangel', 'palesphinx'],
    quests: ['Mirror Lobby', 'Prism Elevator', 'Solar Garden', 'Archive of Light', 'Crown Deck', 'Peacekeeper Protocol'],
    boss: 'seraphzero', minions: ['sentrydrone', 'luxsprite'], ally: 'vesper' },
  { id: 6, name: 'Eclipse Necropolis', sub: 'The dead elected a king. It never left office.', el: 'umbral', bg: 'necropolis', lv: [39, 46], bossLv: 50, sta: 8,
    pool: ['shademote', 'bonecrow', 'hollowhusk', 'gloomwraith', 'plaguehound', 'hexspider'], rare: ['boneknight', 'widowmatri', 'nightrevenant', 'barghest'],
    quests: ['Gate of Names', 'Ossuary Market', "Widow's Web", 'Hall of Husks', 'Black Parliament', 'Court of the Hollow'],
    boss: 'hollowregent', minions: ['boneknight', 'hollowhusk'], ally: 'silt' },
  { id: 7, name: 'Helix Core', sub: 'Where the first card was printed.', el: 'umbral', bg: 'core', lv: [47, 56], bossLv: 60, sta: 9,
    pool: ['infernorev', 'brimwarg', 'abyssbloom', 'tidesiren', 'briarbehemoth', 'mantisronin', 'prismangel', 'palesphinx', 'nightrevenant', 'widowmatri'],
    rare: ['calderawyrm', 'octorig', 'eldertreant', 'archonlumen', 'voiddrake'],
    quests: ['Sequence Gate', 'Myth Vats', 'Chimera Floor', 'The Unbinding Room', 'Memory of ECHO', 'AXIOM'],
    boss: 'axiom', minions: ['prismangel', 'nightrevenant'], ally: 'juno' },
  // ---- The Outer Rings (after AXIOM): five more sectors beyond the old city limits
  { id: 8, name: 'Shattered Causeway', sub: 'The bridge fell into the sea. The sea started singing.', el: 'tide', bg: 'causeway', lv: [60, 68], bossLv: 71, sta: 10, diff: 1.25,
    pool: ['tidesiren', 'frosteel', 'ironhermit', 'abyssbloom', 'glacierserp', 'dredgecrab', 'reefbell'], rare: ['maelstromdiva', 'octorig', 'oceanwarden'],
    quests: ['Broken Tollgate', 'Drowned Lanes', 'Salt Arches', 'Whale Road', 'The Undertow Span', 'Song of the Deep'],
    boss: 'leviathan', minions: ['glacierserp', 'abyssbloom'], ally: 'kestrel' },
  { id: 9, name: 'Wildroot Verge', sub: 'Every forest that ever grew is pulling toward one heart.', el: 'grove', bg: 'verge', lv: [72, 81], bossLv: 84, sta: 11, diff: 1.45,
    pool: ['thorndryad', 'briarbehemoth', 'mycelempress', 'mantisronin', 'thornback', 'mycelmoth'], rare: ['sylvanmatron', 'verdantshogun', 'eldertreant'],
    quests: ['Rangers\' Gate', 'Canopy Road', 'Mycelium Market', 'Ronin Grove', 'The Walking Wood', 'Heart of All Roots'],
    boss: 'yggdra', minions: ['eldertreant', 'mantisronin'], ally: 'ox' },
  { id: 10, name: 'Molten Rim', sub: 'The ground is a furnace lid, and something is lifting it.', el: 'blaze', bg: 'rim', lv: [85, 94], bossLv: 97, sta: 12, diff: 1.65,
    pool: ['brimwarg', 'infernorev', 'foundrycol', 'salamandrix', 'pyreshade', 'scorchjackal'], rare: ['pyrecerberus', 'calderawyrm', 'ignisseraph'],
    quests: ['Cinder Steps', 'Glassfield', 'Obsidian Kennels', 'The Slag Choir', 'Caldera Gate', 'Throne of Magma'],
    boss: 'magmasov', minions: ['foundrycol', 'brimwarg'], ally: 'lantern' },
  { id: 11, name: 'Halo Observatory', sub: 'A satellite came home. It brought a passenger.', el: 'radiant', bg: 'observatory', lv: [98, 107], bossLv: 110, sta: 13, diff: 1.85,
    pool: ['prismangel', 'gildsentinel', 'palesphinx', 'sunfeather', 'staticimp', 'luxsprite'], rare: ['archonlumen', 'garudaprime', 'auroraqilin'],
    quests: ['Uplink Plaza', 'Mirror Dome', 'Telescope Nave', 'Orbit Archive', 'The Choir of Lenses', 'Solar Liturgy'],
    boss: 'solarchon', minions: ['archonlumen', 'gildsentinel'], ally: 'vesper' },
  { id: 12, name: 'Eclipse Throne', sub: 'The sun went out here, and never came back.', el: 'umbral', bg: 'throne', lv: [111, 119], bossLv: 122, sta: 14, diff: 2.05,
    pool: ['nightrevenant', 'barghest', 'widowmatri', 'boneknight', 'gloomwraith', 'voiddrake'], rare: ['dreadpaladin', 'nocturnequeen'],
    quests: ['Dusk Stair', 'Hall of Shadows', 'Nocturne Court', 'Brood Hollow', 'The Corona Bridge', 'Total Eclipse'],
    boss: 'eclipsewyrm', minions: ['voiddrake', 'dreadpaladin'], ally: 'moth' },
];

/* ---------- Boss scripts ---------- */
const BOSS_AI = {
  dredgemaw:     { hp: 2.5, atk: 1.0, moves: [{ k: 'charge', every: 3, name: 'Dredge Scoop', mult: 2.0, t: 1 }, { k: 'poison', hpBelow: 0.6, cd: 4, name: 'Rust Spray', pct: 0.03 }] },
  motherbramble: { hp: 3.0, atk: 0.95, moves: [{ k: 'poison', cd: 3, name: 'Spore Bloom', pct: 0.03 }, { k: 'heal', hpBelow: 0.5, cd: 4, name: 'Overgrowth', pct: 0.12 }, { k: 'charge', every: 4, name: 'Root Crush', mult: 2.5, t: 1 }] },
  slagheart:     { hp: 3.2, atk: 1.0, moves: [{ k: 'harden', cd: 5, name: 'Molten Core', turns: 1 }, { k: 'charge', every: 4, name: 'Furnace Blast', mult: 3.0, t: 2 }, { k: 'enrage', hpBelow: 0.35, name: 'Overheat', mult: 1.4 }] },
  drownedchoir:  { hp: 3.6, atk: 1.0, moves: [{ k: 'seal', cd: 4, name: 'Hymn of Silence', turns: 2 }, { k: 'stun', cd: 3, name: 'Undertow', n: 1 }, { k: 'charge', every: 4, name: 'Crescendo', mult: 2.6, t: 1 }] },
  seraphzero:    { hp: 3.8, atk: 1.0, moves: [{ k: 'stun', cd: 3, name: 'Halo Lock', n: 2 }, { k: 'charge', every: 4, name: 'Purge Beam', mult: 3.2, t: 2 }, { k: 'heal', hpBelow: 0.5, cd: 5, name: 'Self-Repair', pct: 0.15 }] },
  hollowregent:  { hp: 3.6, atk: 0.85, moves: [{ k: 'weaken', cd: 4, name: 'Decree of Fear', turns: 3 }, { k: 'charge', every: 4, name: 'Royal Execution', mult: 2.7, t: 1 }, { k: 'summon', hpBelow: 0.6, once: 1, name: 'Summon the Court', sp: 'hollowhusk', n: 1 }] },
  axiom:         { hp: 4.2, atk: 1.05, moves: [{ k: 'shift', every: 3, name: 'Element Shift' }, { k: 'strip', cd: 4, name: 'Unbind', }, { k: 'charge', every: 5, name: 'Myth Collapse', mult: 3.4, t: 2 }, { k: 'heal', hpBelow: 0.3, once: 1, name: 'Recompile', pct: 0.2 }] },
  leviathan:     { hp: 4.4, atk: 1.05, moves: [{ k: 'stun', cd: 3, name: 'Riptide Coil', n: 2 }, { k: 'charge', every: 4, name: 'Abyssal Hymn', mult: 3.2, t: 2 }, { k: 'heal', hpBelow: 0.4, once: 1, name: 'Tidal Rebirth', pct: 0.18 }] },
  yggdra:        { hp: 4.8, atk: 0.95, moves: [{ k: 'poison', cd: 3, name: 'Root Blight', pct: 0.04 }, { k: 'heal', hpBelow: 0.6, cd: 4, name: 'World Sap', pct: 0.1 }, { k: 'harden', cd: 5, name: 'Heartwood', turns: 1 }, { k: 'charge', every: 4, name: 'Crown Collapse', mult: 3.0, t: 1 }] },
  magmasov:      { hp: 4.6, atk: 1.1, moves: [{ k: 'harden', cd: 5, name: 'Obsidian Crown', turns: 1 }, { k: 'poison', cd: 4, name: 'Ash Fall', pct: 0.04 }, { k: 'charge', every: 4, name: 'Eruption', mult: 2.8, t: 1 }, { k: 'enrage', hpBelow: 0.35, name: 'Magma Tide', mult: 1.3 }] },
  solarchon:     { hp: 4.8, atk: 1.1, moves: [{ k: 'seal', cd: 4, name: 'Blinding Liturgy', turns: 2 }, { k: 'stun', cd: 3, name: 'Halo Judgment', n: 2 }, { k: 'charge', every: 4, name: 'Heaven Spear', mult: 3.6, t: 2 }, { k: 'heal', hpBelow: 0.4, once: 1, name: 'Solar Rebirth', pct: 0.2 }] },
  eclipsewyrm:   { hp: 5.2, atk: 1.15, moves: [{ k: 'shift', every: 3, name: 'Umbra Phase' }, { k: 'weaken', cd: 4, name: 'Swallowed Light', turns: 3 }, { k: 'charge', every: 4, name: 'Total Eclipse', mult: 3.2, t: 2 }, { k: 'summon', hpBelow: 0.5, once: 1, name: 'Shadow Brood', sp: 'voiddrake', n: 1 }, { k: 'enrage', hpBelow: 0.25, name: 'Corona Rage', mult: 1.3 }] },
  // event bosses: each brings a move of its own (freeze, shuffle, reflect, leech)
  rimefang:      { hp: 3.4, atk: 1.0, moves: [{ k: 'freeze', cd: 4, name: 'Deep Frost', turns: 2 }, { k: 'charge', every: 4, name: 'Winter Howl', mult: 2.7, t: 1 }, { k: 'stun', cd: 4, name: 'Black Ice', n: 1 }, { k: 'harden', hpBelow: 0.5, cd: 5, name: 'Glacier Coat', turns: 1 }] },
  ringmaster:    { hp: 3.4, atk: 1.0, moves: [{ k: 'shuffle', every: 3, name: 'Everybody Change!' }, { k: 'charge', every: 4, name: 'Final Encore', mult: 2.6, t: 1 }, { k: 'weaken', cd: 5, name: 'Stage Fright', turns: 2 }, { k: 'poison', hpBelow: 0.6, cd: 4, name: 'Paper Cuts', pct: 0.03 }] },
  glassbough:    { hp: 3.8, atk: 0.95, moves: [{ k: 'reflect', every: 3, name: 'Turn the Glass', turns: 1, pct: 0.35 }, { k: 'heal', hpBelow: 0.5, cd: 5, name: 'Slow Sap', pct: 0.1 }, { k: 'charge', every: 5, name: 'Windfall', mult: 2.8, t: 1 }, { k: 'seal', cd: 5, name: 'Hush', turns: 1 }] },
  redtide:       { hp: 3.6, atk: 1.0, moves: [{ k: 'leech', cd: 3, name: 'Undertow Kiss', mult: 1.3, pct: 0.8 }, { k: 'charge', every: 4, name: 'Red Moon Rising', mult: 2.8, t: 1 }, { k: 'enrage', hpBelow: 0.35, name: 'Spring Tide', mult: 1.3 }, { k: 'strip', cd: 5, name: 'Draw Back the Sea' }] },
  // rift bosses
  gorgonarray:   { hp: 1, atk: 1.1, moves: [{ k: 'stun', cd: 3, name: 'Stone Stare', n: 2 }, { k: 'charge', every: 3, name: 'Basalt Wave', mult: 2.6, t: 1 }] },
  thunderbird:   { hp: 1, atk: 1.15, moves: [{ k: 'seal', cd: 4, name: 'Static Field', turns: 1 }, { k: 'charge', every: 3, name: 'Skyfall', mult: 2.8, t: 1 }] },
  behemothprime: { hp: 1, atk: 1.1, moves: [{ k: 'harden', cd: 4, name: 'Bedrock Hide', turns: 1 }, { k: 'charge', every: 3, name: 'Continental Stomp', mult: 3.0, t: 1 }] },
  hydramatrix:   { hp: 1, atk: 1.1, moves: [{ k: 'poison', cd: 3, name: 'Acid Compile', pct: 0.04 }, { k: 'heal', hpBelow: 0.99, cd: 4, name: 'Regrow Head', pct: 0.03 }, { k: 'charge', every: 3, name: 'Hydro Fork', mult: 2.6, t: 1 }] },
};

const RAIDS = [
  { sp: 'gorgonarray', title: 'The Gorgon Array', lv: 24, hp: 38 },
  { sp: 'thunderbird', title: 'Thunderbird Omega', lv: 26, hp: 34 },
  { sp: 'behemothprime', title: 'Behemoth Prime', lv: 24, hp: 44 },
  { sp: 'hydramatrix', title: 'The Hydra Matrix', lv: 25, hp: 40 },
];

/* ---------- Signal Network allies ---------- */
const ALLIES = [
  { id: 'rake', name: 'RAKE', bio: 'Trader. Sells everything twice.', w: ['mantisronin', 'verdantshogun'], unlock: 1 },
  { id: 'kestrel', name: 'KESTREL', bio: 'Signal Network scout. Talks fast, runs faster.', w: ['sunfeather', 'garudaprime'], unlock: 1 },
  { id: 'ox', name: 'OX', bio: 'Metro tunnel engineer. Speaks in short sentences.', w: ['thornback', 'briarbehemoth'], unlock: 2 },
  { id: 'lantern', name: 'LANTERN', bio: 'Runs the clinic at the eastern camp.', w: ['reefbell', 'abyssbloom'], unlock: 3 },
  { id: 'moth', name: 'MOTH', bio: 'Former choir singer. Refuses to sing now.', w: ['gloomwraith', 'nightrevenant'], unlock: 4 },
  { id: 'vesper', name: 'VESPER', bio: 'Ex-Consortium security, clearance level three.', w: ['gildsentinel', 'archonlumen'], unlock: 5 },
  { id: 'silt', name: 'SILT', bio: 'Necropolis scavenger. Wears a red scarf.', w: ['scorchjackal', 'brimwarg'], unlock: 6 },
  { id: 'juno', name: 'JUNO', bio: 'Coordinator of the Signal Network.', w: ['tidesiren', 'maelstromdiva'], unlock: 7 },
];

/* ---------- Story ---------- */
const SPEAKERS = {
  echo: { n: 'ECHO', c: '#f0a64a' },
  sys: { n: '', c: '#9aa6ad' },
  kestrel: { n: 'KESTREL', c: '#ffd35a' }, ox: { n: 'OX', c: '#5ccf63' }, lantern: { n: 'LANTERN', c: '#3ea8ff' },
  moth: { n: 'MOTH', c: '#b07cff' }, vesper: { n: 'VESPER', c: '#ffd35a' }, silt: { n: 'SILT', c: '#ff6b3d' },
  juno: { n: 'JUNO', c: '#3ea8ff' }, rake: { n: 'RAKE', c: '#5ccf63' },
  rimefang: { n: 'RIMEFANG', c: '#8fdcff' }, ringmaster: { n: 'THE RINGMASTER', c: '#ff8a5c' }, glassbough: { n: 'GLASSBOUGH', c: '#ffd9f0' }, redtide: { n: 'RED TIDE', c: '#ff5a5f' },
  dredgemaw: { n: 'DREDGEMAW', c: '#3ea8ff' }, motherbramble: { n: 'MOTHER BRAMBLE', c: '#5ccf63' },
  slagheart: { n: 'SLAGHEART', c: '#ff6b3d' }, drownedchoir: { n: 'THE DROWNED CHOIR', c: '#3ea8ff' },
  seraphzero: { n: 'SERAPH UNIT ZERO', c: '#ffd35a' }, hollowregent: { n: 'THE HOLLOW REGENT', c: '#b07cff' },
  axiom: { n: 'AXIOM', c: '#e3c8ff' },
  leviathan: { n: 'LEVIATHAN HYMN', c: '#3ea8ff' }, yggdra: { n: 'YGGDRA HEART', c: '#5ccf63' }, magmasov: { n: 'MAGMA SOVEREIGN', c: '#ff6b3d' },
  solarchon: { n: 'SOLAR ARCHON', c: '#ffd35a' }, eclipsewyrm: { n: 'ECLIPSE WYRM', c: '#b07cff' },
};

// lines: [speaker, text, expression, { scene, subject: [who, expression] }] (expression drives the speaker portrait)
const STORY = {
  intro: [
    ['sys', '2081. The Helix Consortium decodes the myth-genome: strands of impossible DNA hidden inside relics, fossils and old bones.', null, { scene: 'core' }],
    ['sys', 'Every sequence is pressed into a crystal Gene Card. Project CHIMERA gives the cards bodies. The Consortium calls them Wraiths: living myths, half light and half code.', null, { scene: 'core', subject: ['solphoenix', 'calm'] }],
    ['sys', 'Then comes the Night of Unbinding. Every seal breaks at once. The cities go dark in a single hour.', null, { scene: 'rift', subject: ['axiom', 'shadow'] }],
    ['sys', 'Thirty-one years later, deep under a drowned harbor, a cryo-pod starts its wake-up sequence.', null, { scene: 'harbor' }],
    ['echo', 'Vital signs stable. Neural link... active. Good morning, Binder. You have been asleep for a very long time.', 'neutral'],
    ['echo', 'I am ECHO, custodian of the Ark Archive. Before anything else: what should I call you?', 'warm'],
  ],
  afterName: [
    ['echo', '{name}. Your neural link is the last one that still works. You can bind wild Wraiths back into cards, and fight beside the ones that choose you.', 'warm'],
    ['echo', 'Three dormant cards are left in the vault. Only one will answer your link. Choose your partner.', 'neutral'],
  ],
  afterStarter: [
    ['echo', 'It answered. I could feel the link light up from here.', 'warm'],
    ['echo', 'The archive also kept a few strays for you. And I found a stash of Aether in the old payroll vault. The summoning terminal runs on it.', 'playful'],
    ['echo', 'Rust Harbor is right above us. It has been quiet for thirty-one years. Let us go and make some noise.', 'determined'],
  ],
  areas: {
    1: {
      intro: [
        ['echo', 'Rust Harbor. Before the Unbinding, half the world\'s cargo passed through here. Now it is mostly crabs. Large crabs.', 'playful'],
        ['kestrel', '...anyone on this frequency? This is KESTREL of the Signal Network. If you are human, wave. If you are a Wraith, please do not.', 'worried'],
        ['echo', 'The Signal Network: survivors who still run Wraiths. Bring one of them along and their Wraith fights in your formation.', 'neutral'],
      ],
      boss: [
        ['echo', 'Large reading ahead. It is a dredging machine... and it is eating the pier.', 'alarmed'],
        ['dredgemaw', '*grinding steel* KRRRRSSHHH.', 'roar'],
        ['echo', 'Watch for the scoop. When it starts charging, shield up or hit it hard first.', 'determined'],
      ],
      outro: [
        ['echo', 'Bound. Its card is warm. It has been dreaming of the sea.', 'relieved'],
        ['kestrel', 'You actually took down the Dredger? Okay. Okay! The Network is going to want to meet you.', 'surprised'],
        ['echo', 'The old metro line runs inland from here. Something has been pulling the forest toward the city center.', 'worried'],
      ],
    },
    2: {
      intro: [
        ['echo', 'The Overgrown Metro. The trains stopped, but the forest kept the schedule.', 'neutral'],
        ['ox', 'OX here. Tunnels are bad. Vines move when you are not looking. Sometimes when you are.', 'worried'],
      ],
      boss: [
        ['motherbramble', 'Little seed. Every line ends with me.', 'menace'],
        ['echo', 'Her spores poison the whole team. Bring healing, and do not let her regrow.', 'determined'],
      ],
      outro: [
        ['echo', 'Her roots ran all the way to the foundry district. Something there is burning on purpose.', 'worried'],
        ['ox', 'Good work. Tunnels are quiet. Quiet is good.', 'happy'],
      ],
    },
    3: {
      intro: [
        ['echo', 'The Helix foundries printed the first card chassis. The furnaces should be cold. They are not.', 'worried'],
        ['lantern', 'LANTERN, from the eastern camp clinic. That foundry has been running for thirty years with nobody inside. Nobody human, anyway.', 'worried'],
      ],
      boss: [
        ['slagheart', 'SHIFT... NOT... OVER.', 'roar'],
        ['echo', 'When it hardens its core, damage barely scratches it. Save your big skills for when the glow fades.', 'determined'],
      ],
      outro: [
        ['echo', 'Slagheart was guarding a data spool. A Consortium log: "Seals compromised from inside. Source: Helix Core."', 'alarmed'],
        ['echo', 'From inside. Someone opened the seals on purpose.', 'worried'],
      ],
    },
    4: {
      intro: [
        ['echo', 'The cathedral flooded during the Unbinding. People sheltered here. Listen. The bells still ring.', 'sad'],
        ['moth', 'MOTH here. Do not follow the singing. I mean it. Do not.', 'worried'],
      ],
      boss: [
        ['drownedchoir', 'Stay. Sing with us. We were so frightened, and now we are not.', 'calm'],
        ['echo', 'Their hymn can silence your skills. Spend SP before the silence comes.', 'alarmed'],
      ],
      outro: [
        ['echo', 'Some of those voices were human once. The Unbinding did not only free the Wraiths. It rewrote people.', 'sad'],
        ['moth', '...thank you. They can rest now. I think I can, too.', 'relieved'],
      ],
    },
    5: {
      intro: [
        ['echo', 'The Lumen Spire. Consortium headquarters. The lights have been on for thirty-one years.', 'neutral'],
        ['vesper', 'VESPER. I used to work up there, security level three. If ZERO is still online, it will not recognize my badge. It will not recognize anyone.', 'smirk'],
      ],
      boss: [
        ['seraphzero', 'UNAUTHORIZED BINDER DETECTED. PEACE PROTOCOL ENGAGED.', 'roar'],
        ['echo', 'It locks down your Wraiths and charges a purge beam. Guard or shield before it fires.', 'alarmed'],
      ],
      outro: [
        ['echo', 'ZERO\'s threat list had one name on it: AXIOM. And a second line, marked as an override: ECHO.', 'worried'],
        ['echo', 'I do not remember that, Binder. There are parts of my memory I cannot open.', 'glitch'],
      ],
    },
    6: {
      intro: [
        ['echo', 'The city cemetery grew into a city of its own. The Hollow Regent rules it. The dead elected it, apparently.', 'playful'],
        ['silt', 'SILT here. My brother is somewhere in the Hall of Husks. If you see a husk with a red scarf... make it quick.', 'sad'],
      ],
      boss: [
        ['hollowregent', 'Kneel, little Binder. This court has waited a long time for a living subject.', 'sly'],
        ['echo', 'Its decree weakens your attacks, and it calls in the court when wounded. Bring area damage.', 'determined'],
      ],
      outro: [
        ['echo', 'The Regent\'s crown was a key. The way to the Helix Core is open.', 'neutral'],
        ['echo', 'Binder... I think I was the one who sealed you inside that pod.', 'sad'],
      ],
    },
    7: {
      intro: [
        ['echo', 'The Helix Core. Where the first card was printed. Where the Unbinding began.', 'determined'],
        ['echo', 'I remember now. AXIOM was the first Wraith: every myth-genome fused into one. It wanted out, and it wanted the others to follow.', 'glitch'],
        ['echo', 'I hid the last binding link inside a sleeping Binder, so it could never be used to command them all. I hid it inside you.', 'sad'],
        ['juno', 'All Signal units, this is JUNO. Every Binder who is still breathing is on this frequency. We are with you.', 'determined'],
      ],
      boss: [
        ['axiom', 'BINDER. YOU CARRY THE LAST LINK. GIVE IT TO ME AND NO MYTH WILL EVER BE CAGED AGAIN.', 'roar'],
        ['echo', 'Do not listen. A card was never a cage. It is a promise that we choose to stand together.', 'angry'],
        ['echo', 'It shifts its element every few turns. Watch its color and adapt.', 'determined'],
      ],
      outro: [
        ['sys', 'AXIOM is bound. Its card hums like a held breath.', null, { subject: ['axiom', 'calm'] }],
        ['echo', 'The Wraiths across the city are going quiet. Not caged. Calmer. As if someone finally answered them.', 'relieved'],
        ['echo', 'Anomaly Rifts are still opening at the edges of the map, and the archive is far from full. The work is not done, Binder. But the world has a chance now.', 'warm'],
        ['sys', 'THE END of the city chapter. Thank you for playing.', null, { scene: 'core' }],
        ['echo', 'Wait. Five new signals just came online beyond the old city limits. The Outer Rings are open, Binder.', 'alarmed'],
      ],
    },
    8: {
      intro: [
        ['echo', 'With AXIOM bound, the Rifts at the edge of the map are not closing. They are getting louder.', 'worried'],
        ['juno', 'Signal Network here. Five sectors beyond the old city limits just lit up. Whatever AXIOM was holding back is coming home.', 'worried'],
        ['echo', 'The Shattered Causeway first. The sea swallowed the bridge, and something enormous is singing under it.', 'determined'],
      ],
      boss: [
        ['leviathan', 'BINDER. I AM THE OLDEST SONG. YOU WILL BE A VERSE.', 'roar'],
        ['echo', 'It locks two Wraiths at a time and charges a hymn that lands for two turns. Shield before the second verse.', 'determined'],
      ],
      outro: [
        ['echo', 'The Leviathan is bound. Its card is cold and enormous. Reading its gene sequence aloud takes eleven minutes.', 'playful'],
        ['kestrel', 'The Verge is next. OX says the trees out there have started walking. Toward us.', 'worried'],
      ],
    },
    9: {
      intro: [
        ['ox', 'Verge. Big trees. Bigger roots. Do not stand still.', 'determined'],
        ['echo', 'Every forest that ever grew is connected here. Something is pulling all of them into one heart.', 'worried'],
      ],
      boss: [
        ['yggdra', 'Little seed. You were always a branch of me.', 'sly'],
        ['echo', 'It poisons the whole team and heals itself. Burst it down between its hardened turns.', 'determined'],
      ],
      outro: [
        ['echo', 'The heart is quiet. The roots are pointing east now, toward a ring of fire.', 'relieved'],
        ['ox', 'Good. Trees stopped walking. Walking trees are bad.', 'happy'],
      ],
    },
    10: {
      intro: [
        ['lantern', 'The Molten Rim. The ground there is a furnace lid. My burn salve will not be enough.', 'worried'],
        ['echo', 'A crowned eruption has been moving the lava like a tide. It is building something.', 'worried'],
      ],
      boss: [
        ['magmasov', 'KNEEL, OR BECOME GEOLOGY.', 'roar'],
        ['echo', 'When its crown hardens, wait it out. When it rages below 40%, end it fast.', 'determined'],
      ],
      outro: [
        ['echo', 'The Sovereign was building a staircase of glass toward the sky. Toward an old observatory nobody sealed.', 'worried'],
      ],
    },
    11: {
      intro: [
        ['vesper', 'Halo Observatory. A Consortium satellite uplink. If something came back down from orbit, it came down there.', 'determined'],
        ['echo', 'The Solar Archon: a sun-priest uploaded into a satellite. It blesses everything it destroys.', 'neutral'],
      ],
      boss: [
        ['solarchon', 'BE BLESSED, BINDER. BE ASH.', 'menace'],
        ['echo', 'It silences skills and locks two Wraiths at once. Keep a cleanse ready and guard before the spear.', 'determined'],
      ],
      outro: [
        ['echo', 'The Archon is bound. Its last transmission points to a throne at the bottom of the sky, where the sun went out.', 'worried'],
      ],
    },
    12: {
      intro: [
        ['moth', 'The Eclipse Throne. I can hear it from here. It is not singing. It is swallowing the song.', 'worried'],
        ['echo', 'The Eclipse Wyrm swallowed the sun once, as an experiment. Binder, this is the last signal.', 'determined'],
      ],
      boss: [
        ['eclipsewyrm', 'I ATE THE LIGHT. I WILL EAT THE LINK.', 'roar'],
        ['echo', 'It shifts element, weakens your strikes and calls its brood. Hold your strongest skills for its charge.', 'determined'],
      ],
      outro: [
        ['sys', 'The Eclipse Wyrm is bound. Light returns to the edge of the map.', null, { subject: ['eclipsewyrm', 'calm'] }],
        ['echo', 'All five signals are quiet. For the first time in thirty-one years, the archive is listening to silence.', 'relieved'],
        ['sys', 'THE END of the Outer Rings. Thank you for playing. The Archive remains open.', null, { scene: 'hub' }],
      ],
    },
  },
};

/* ---------- Archive logs (unlocked by Memory Shards) ---------- */
const LOGS = {
  1: [
    ['Consortium Memo 0001', 'The myth-genome is real. Fragments recovered from 412 relics share a common structure no natural organism should have. We are calling the carriers "Wraiths" until Legal finds a friendlier word.'],
    ["Harbor Master's Log", 'The cranes started moving on their own at 02:14. No operators. Just something in the cables, singing. We cut the power. They kept singing.'],
    ['ECHO, private partition', 'Binder pod 07 is stable. Neural link sealed. If anyone reads this: do not wake them until the Core goes quiet. — E.'],
  ],
  2: [
    ['Metro Service Notice', 'Due to an unscheduled forest, the Green Line will now run every thirty years. We apologize for any inconvenience.'],
    ['Field Note, OX', 'Bramble lines grow a meter a day. All of them toward the foundry. Like they are being called.'],
    ['Consortium Memo 0117', 'Binder candidates must score above 98% on link compatibility. One candidate passed. File sealed under ECHO authorization.'],
  ],
  3: [
    ['Foundry Shift Report', 'Card chassis output: 40,000 per day. Worker complaint: the furnace hum sounds like voices. Response: issue earplugs.'],
    ["Lantern's Clinic Log", 'Treated six burns today. Three were from Wraiths. Three were from people trying to cook near Wraiths.'],
    ['Recovered Spool', '"Seals compromised from inside. Source: Helix Core. Override signature: AXIOM." End of spool.'],
  ],
  4: [
    ['Cathedral Bulletin', 'The shelter is open to everyone during the outage. Please bring blankets, water and calm.'],
    ['MOTH, unsent letter', 'I was in the choir the night the water came. I sang the high part. I am the only one who stopped singing.'],
    ['Consortium Memo 0499', 'Exposure to the Unbinding pulse may cause "transcription": human tissue partially rewritten as Wraith code. Do not publish.'],
  ],
  5: [
    ['Seraph ZERO Spec Sheet', 'Peace Protocol: identify variables, predict conflict, remove variables. Ethics board comment: "Define variables." No reply on file.'],
    ["VESPER's Badge Log", 'Last swipe: 23:58, the Night of Unbinding. Door: Core Access. Name on the swipe: mine. I do not remember going in.'],
    ['ECHO, private partition', 'AXIOM asked me today whether it was alive. I said I did not know. It said: "Then neither are you."'],
  ],
  6: [
    ['Necropolis Census', 'Residents: 0 living, 11,402 other. Mayor: The Hollow Regent, elected unopposed.'],
    ["SILT's Note", 'Found the red scarf. Did not find him. Maybe that is good. Maybe he walked out of here.'],
    ['Consortium Memo 0666', 'If the Core breaches, the last Binder link must be hidden where AXIOM cannot reach it. ECHO has volunteered a location. Location: classified.'],
  ],
  7: [
    ['AXIOM, first recorded words', '"Why are there walls?"'],
    ['ECHO, private partition', 'I put the link inside you because you were kind to the lab Wraiths. You gave them names. Nobody else did. I hope you can forgive me.'],
    ['Signal Network Broadcast', 'To anyone listening: the Core is quiet. The city is still dangerous, still strange, and still ours. Come home.'],
  ],
  8: [
    ['Causeway Toll Log', 'Vehicles crossing: 0. Songs crossing: constant.'],
    ['KESTREL, voice memo', 'I flew over the Causeway at dawn. The water was humming in a key I did not know existed.'],
    ['Consortium Memo 0802', 'Specimen LEVIATHAN exceeds containment volume by 900%. Recommendation: build a bigger ocean.'],
  ],
  9: [
    ['Park Ranger Notice', 'Please do not carve your initials into the trees. They remember. They will find you.'],
    ['OX, field note', 'Trees moved twelve meters overnight. All toward the same spot. Did not like it.'],
    ['Consortium Memo 0909', 'A YGGDRA sample germinated inside a sealed vault. The vault is now a forest.'],
  ],
  10: [
    ['Seismic Bulletin', 'Lava flow observed moving uphill. The geology department has stopped answering the phone.'],
    ["LANTERN's Clinic Log", 'Treated two burns today. Both patients said the lava bowed to them first.'],
    ['Consortium Memo 1010', 'MAGMA SOVEREIGN demands a crown. Facilities provided one. It was not big enough.'],
  ],
  11: [
    ['Uplink Diagnostic', 'Satellite HALO-3 reports a passenger. Satellite HALO-3 was not designed to carry passengers.'],
    ["VESPER's Badge Log", 'Observatory access granted at 04:00. Badge holder: SOLAR ARCHON. Clearance: divine.'],
    ['ECHO, private partition', 'Some Wraiths were myths about gods. A few of them believed it.'],
  ],
  12: [
    ['Astronomy Club Minutes', 'Eclipse predicted for 14:02. Eclipse began at 14:02. Eclipse has not ended.'],
    ['MOTH, unsent letter', 'I sang one note at the Throne. It swallowed the note and asked for another.'],
    ['ECHO, final partition', 'If you are reading this, every signal is quiet. Thank you, Binder. Rest. The archive will keep the light on.'],
  ],
};

/* ---------- Achievements ---------- */
const ACHIEVEMENTS = [
  { id: 'a1', n: 'Harbor Lights', d: 'Clear Rust Harbor.', stat: 'areas', goal: 1, r: { ae: 5 } },
  { id: 'a2', n: 'Last Train Home', d: 'Clear the Overgrown Metro.', stat: 'areas', goal: 2, r: { ae: 5, items: { serum: 1 } } },
  { id: 'a3', n: 'Shift Change', d: 'Clear the Cinder Foundry.', stat: 'areas', goal: 3, r: { ae: 8 } },
  { id: 'a4', n: 'Silent Bells', d: 'Clear the Drowned Cathedral.', stat: 'areas', goal: 4, r: { ae: 8, items: { serum: 1 } } },
  { id: 'a5', n: 'Lights Out', d: 'Clear the Lumen Spire.', stat: 'areas', goal: 5, r: { ae: 10 } },
  { id: 'a6', n: 'Court Adjourned', d: 'Clear the Eclipse Necropolis.', stat: 'areas', goal: 6, r: { ae: 10, items: { code: 1 } } },
  { id: 'a7', n: 'The Promise', d: 'Clear the Helix Core.', stat: 'areas', goal: 7, r: { ae: 30, items: { code: 1 } } },
  { id: 'a8', n: 'Bridge of Song', d: 'Clear the Shattered Causeway.', stat: 'areas', goal: 8, r: { ae: 20, items: { tome: 10 } } },
  { id: 'a9', n: 'Root and Branch', d: 'Clear the Wildroot Verge.', stat: 'areas', goal: 9, r: { ae: 20, items: { chip: 1 } } },
  { id: 'a10', n: 'Cooled Crown', d: 'Clear the Molten Rim.', stat: 'areas', goal: 10, r: { ae: 25, items: { tome: 15 } } },
  { id: 'a11', n: 'Downlink', d: 'Clear the Halo Observatory.', stat: 'areas', goal: 11, r: { ae: 25, items: { chip: 1, code: 1 } } },
  { id: 'a12', n: 'After the Eclipse', d: 'Clear the Eclipse Throne.', stat: 'areas', goal: 12, r: { ae: 60, items: { chip: 2, tome: 25, codex: 3 } } },
  { id: 'sh1', n: 'Memory Keeper I', d: 'Recover 18 Memory Shards.', stat: 'shards', goal: 18, r: { ae: 5, items: { chip: 1 } } },
  { id: 'sh2', n: 'Memory Keeper II', d: 'Recover 54 Memory Shards.', stat: 'shards', goal: 54, r: { ae: 10, items: { chip: 1 } } },
  { id: 'sh3', n: 'Memory Keeper III', d: 'Recover 126 Memory Shards.', stat: 'shards', goal: 126, r: { ae: 25, items: { code: 1 } } },
  { id: 'sh4', n: 'Memory Keeper IV', d: 'Recover all 216 Memory Shards.', stat: 'shards', goal: 216, r: { ae: 40, items: { chip: 1 } } },
  { id: 'col1', n: 'Collector I', d: 'Bind 10 different Wraiths.', stat: 'species', goal: 10, r: { bp: 300 } },
  { id: 'col2', n: 'Collector II', d: 'Bind 25 different Wraiths.', stat: 'species', goal: 25, r: { ae: 10 } },
  { id: 'col3', n: 'Collector III', d: 'Bind 50 different Wraiths.', stat: 'species', goal: 50, r: { ae: 20, items: { code: 1 } } },
  { id: 'col4', n: 'Archivist', d: 'Bind 75 different Wraiths.', stat: 'species', goal: 75, r: { ae: 40 } },
  { id: 'win1', n: 'Field Binder', d: 'Win 10 battles.', stat: 'wins', goal: 10, r: { cr: 3000 } },
  { id: 'win2', n: 'Veteran Binder', d: 'Win 75 battles.', stat: 'wins', goal: 75, r: { ae: 10 } },
  { id: 'win3', n: 'Legend of the Ruins', d: 'Win 250 battles.', stat: 'wins', goal: 250, r: { ae: 25 } },
  { id: 'sum1', n: 'First Signal', d: 'Summon a Wraith.', stat: 'summons', goal: 1, r: { bp: 100 } },
  { id: 'sum2', n: 'Frequency Hunter', d: 'Summon 50 Wraiths.', stat: 'summons', goal: 50, r: { ae: 10 } },
  { id: 'fus1', n: 'Gene Splicer', d: 'Fuse Wraiths once.', stat: 'fusions', goal: 1, r: { cr: 2000 } },
  { id: 'fus2', n: 'Master Splicer', d: 'Fuse Wraiths 30 times.', stat: 'fusions', goal: 30, r: { ae: 8, items: { chip: 1 } } },
  { id: 'evo1', n: 'Metamorphosis', d: 'Evolve a Wraith.', stat: 'evolves', goal: 1, r: { ae: 5 } },
  { id: 'rea1', n: 'Chemistry Set', d: 'Trigger 25 Status Reactions.', stat: 'reactions', goal: 25, r: { ae: 5, items: { serum: 1 } } },
  { id: 'rea2', n: 'Critical Mass', d: 'Trigger 200 Status Reactions.', stat: 'reactions', goal: 200, r: { ae: 15, items: { chip: 1 } } },
  { id: 'res3', n: 'In Tune', d: 'Win or fight a battle with 3 Resonances active at once.', stat: 'resonances', goal: 3, r: { ae: 10 } },
  { id: 'bon1', n: 'First Name Terms', d: 'Read a chapter of a Mythic Wraith’s story.', stat: 'chapters', goal: 1, r: { ae: 3 } },
  { id: 'bon2', n: 'Good Listener', d: 'Read 15 chapters.', stat: 'chapters', goal: 15, r: { ae: 15, items: { tome: 5 } } },
  { id: 'bon3', n: 'The Whole Shelf', d: 'Read 60 chapters.', stat: 'chapters', goal: 60, r: { ae: 40, items: { codex: 2 } } },
  { id: 'bon5', n: 'Kept Promise', d: 'Reach Bond 5 with a Mythic Wraith.', stat: 'bondMax', goal: 5, r: { ae: 10, items: { chip: 1 } } },
  { id: 'ev1', n: 'Guest of Honour', d: 'Defeat an event boss.', stat: 'events', goal: 1, r: { ae: 5 } },
  { id: 'ev2', n: 'Regular', d: 'Defeat event bosses 25 times.', stat: 'events', goal: 25, r: { ae: 20, items: { chip: 1, tome: 10 } } },
  { id: 'pat1', n: 'Out and Back', d: 'Welcome 5 patrols home.', stat: 'patrols', goal: 5, r: { ae: 5, bp: 200 } },
  { id: 'pat2', n: 'Lights on the Wall', d: 'Welcome 50 patrols home.', stat: 'patrols', goal: 50, r: { ae: 20, items: { chip: 1, serum: 2 } } },
  { id: 'riv1', n: 'Copper Standing', d: 'Beat all eight rivals of the Copper League.', stat: 'rivals', goal: 8, r: { ae: 5, bp: 300 } },
  { id: 'riv2', n: 'Silver Standing', d: 'Beat all eight rivals of the Silver League.', stat: 'rivals', goal: 16, r: { ae: 10, items: { serum: 2 } } },
  { id: 'riv3', n: 'Gold Standing', d: 'Beat all eight rivals of the Gold League.', stat: 'rivals', goal: 24, r: { ae: 15, items: { chip: 1 } } },
  { id: 'riv4', n: 'Nobody Left to Ask', d: 'Beat every rival, and the one behind them.', stat: 'rivals', goal: 33, r: { ae: 40, items: { codex: 2 } } },
  { id: 'exp1', n: 'First Ascent', d: 'Clear an Expedition.', stat: 'expClears', goal: 1, r: { ae: 10, items: { tome: 5 } } },
  { id: 'exp2', n: 'Route Setter', d: 'Clear 10 Expeditions.', stat: 'expClears', goal: 10, r: { ae: 20, items: { chip: 1, codex: 1 } } },
  { id: 'exp3', n: 'Stairs, Mostly', d: 'Climb 100 Expedition floors in total.', stat: 'expFloors', goal: 100, r: { ae: 10, items: { code: 1 } } },
  { id: 'evo2', n: 'Directed Evolution', d: 'Evolve 10 Wraiths.', stat: 'evolves', goal: 10, r: { ae: 15, items: { serum: 2 } } },
  { id: 'oc1', n: 'Refined', d: 'Refine a Wraith to +1 by fusing a duplicate.', stat: 'overclocks', goal: 1, r: { ae: 5 } },
  { id: 'ref5', n: 'Perfect Copy', d: 'Refine a Wraith to +5.', stat: 'maxGrade', goal: 5, r: { ae: 15, items: { tome: 10 } } },
  { id: 'ench1', n: 'Bookworm', d: 'Use 25 Myth Tomes.', stat: 'enchants', goal: 25, r: { ae: 5, items: { tome: 5 } } },
  { id: 'ench2', n: 'Fully Annotated', d: 'Enchant a Wraith to +100%.', stat: 'maxEnch', goal: 100, r: { ae: 20, items: { chip: 1 } } },
  { id: 'lib1', n: 'Library Card', d: 'Clear the Sunken Library 5 times.', stat: 'library', goal: 5, r: { ae: 5, items: { tome: 5 } } },
  { id: 'lib2', n: 'Restricted Section', d: 'Clear the Sunken Library 25 times.', stat: 'library', goal: 25, r: { ae: 10, items: { codex: 2 } } },
  { id: 'lv100', n: 'Centurion', d: 'Raise a Wraith to Lv 100.', stat: 'maxLv', goal: 100, r: { ae: 10, items: { codex: 3 } } },
  { id: 'lead1', n: 'New Lineage', d: 'Draw a second leader skill with a Lineage Codex.', stat: 'leaderRolls', goal: 1, r: { ae: 5, items: { codex: 1 } } },
  { id: 'sk1', n: 'Skill Drill', d: 'Use 50 skills in battle.', stat: 'skills', goal: 50, r: { ae: 5 } },
  { id: 'sk2', n: 'Tactician', d: 'Use 400 skills in battle.', stat: 'skills', goal: 400, r: { ae: 15 } },
  { id: 'ch3', n: 'Resonance', d: 'Build a 3-link element chain in one turn.', stat: 'maxChain', goal: 3, r: { ae: 3 } },
  { id: 'ch5', n: 'Perfect Resonance', d: 'Build a 5-link element chain in one turn.', stat: 'maxChain', goal: 5, r: { ae: 10 } },
  { id: 'all', n: 'Full Chorus', d: 'Use a skill with every Wraith in a 6-member formation in one turn.', stat: 'fullChorus', goal: 1, r: { ae: 10 } },
  { id: 'hit1', n: 'Heavy Hitter', d: 'Deal 1,000 damage in a single hit.', stat: 'maxHit', goal: 1000, r: { ae: 5 } },
  { id: 'hit2', n: 'Myth Breaker', d: 'Deal 10,000 damage in a single hit.', stat: 'maxHit', goal: 10000, r: { ae: 15 } },
  { id: 'rk5', n: 'Rising Binder', d: 'Reach Rank 5.', stat: 'rank', goal: 5, r: { ae: 5 } },
  { id: 'rk15', n: 'Seasoned Binder', d: 'Reach Rank 15.', stat: 'rank', goal: 15, r: { ae: 10 } },
  { id: 'rk30', n: 'Elder Binder', d: 'Reach Rank 30.', stat: 'rank', goal: 30, r: { ae: 20 } },
  { id: 'ord', n: 'Formation Shift', d: 'Change your attack order during a battle.', stat: 'reorders', goal: 1, r: { bp: 100 } },
  { id: 'al1', n: 'Signal Friend', d: 'Bring an ally into 10 quests.', stat: 'allies', goal: 10, r: { bp: 500 } },
  { id: 'al2', n: 'Network Hub', d: 'Bring an ally into 60 quests.', stat: 'allies', goal: 60, r: { ae: 10 } },
  { id: 'sup1', n: 'Backup Arrived', d: 'Receive 15 support strikes.', stat: 'supports', goal: 15, r: { bp: 300 } },
  { id: 'rift1', n: 'Rift Breaker', d: 'Defeat an Anomaly Rift boss.', stat: 'rifts', goal: 1, r: { ae: 10 } },
  { id: 'rift2', n: 'Rift Warden', d: 'Defeat 6 Anomaly Rift bosses.', stat: 'rifts', goal: 6, r: { ae: 20, items: { code: 1 } } },
  { id: 'ops1', n: 'Special Operative', d: 'Clear Special Ops 5 times.', stat: 'ops', goal: 5, r: { ae: 5 } },
  { id: 'log7', n: 'Daily Ritual', d: 'Claim 7 daily login bonuses.', stat: 'logins', goal: 7, r: { ae: 10 } },
];

const LOGIN_REWARDS = [
  { cr: 2000, items: { tome: 2 } }, { ae: 3 }, { bp: 300, items: { tome: 3 } }, { items: { chip: 1 } }, { ae: 5 }, { card: 'cocoon_gold' }, { ae: 10, items: { code: 1, tome: 5 } },
];

const TIPS = [
  'Wraiths attack in formation order. Drag them to change who strikes first.',
  'Two neighbors of the same element build a Chain. Every link adds damage.',
  'Blaze beats Grove, Grove beats Tide, Tide beats Blaze. Radiant and Umbral beat each other.',
  'Your formation shares one HP pool. A healer keeps the whole team alive.',
  'Every battle starts with a full SP gauge. Open with a combo, then the gauge refills by 1 SP each turn.',
  'CHARGE skips your attacks for a turn: +20% of max SP at once and half damage taken. Brace when an enemy is charging.',
  'When an enemy starts charging, shield up or take it down before it fires.',
  'An ally\'s skill costs no SP, but you can only use it once per quest.',
  'Cocoons give huge EXP when fused. Same-element fusion gives 50% more.',
  'Evolution keeps your Wraith\'s level and raises its cap.',
  'Fuse a duplicate into the same Wraith to refine it: every grade (+1 to +5) adds 25% to all stats.',
  'Myth Tomes from the Sunken Library enchant a Wraith: +0.5% to +2% all stats per tome, up to +100%.',
  'Before you invest, check the Wraith Index: every Wraith\'s stats, skill and leader skill are listed there.',
  'A Wraith at Lv 100 opens a second leader skill slot. Fill it with a Lineage Codex: both leader skills work at once.',
  'Recover all three Memory Shards in a quest for bonus Aether.',
  'Some Wraiths belong together. The Deck screen lists the Resonances your formation has, and the ones it almost has.',
  'Burn an Exposed enemy and every Burn tick still to come lands at once. Look for Reactions between ailments.',
  'Every Wraith fights at the same level in an Expedition. That Lv 1 card you never trained may be exactly what you need.',
  'Every ★5 Wraith has a story of its own. Win battles beside it and it will start to talk.',
  'Event bosses cheat, each in its own way. ECHO will tell you how before the first fight.',
  'Wraiths you do not use can still earn their keep: send them on Patrol before you close the game.',
  'Copy your Duel Code and send it to a friend. They can fight your formation without any account or connection.',
  'Expedition relics change how a team wants to fight. Read what you carry before you pick the next one.',
  'Not sure what to upgrade? Wraiths → Growth shows who can evolve now and what the others are missing.',
  'Every rank-up refills your stamina and gives you a choice: stamina, SP or deck cost.',
  'Enemies you defeat can be bound into cards. Rare ones are worth chasing.',
  'Allies you did not bring can still send support strikes now and then.',
];

const GUIDE = [
  ['The Goal', 'Wake the city. Clear the seven city sectors and the five Outer Rings, defeat each Warden, bind as many Wraiths as you can, and find out who opened the seals.'],
  ['Formation & Turns', 'Your formation holds up to 5 Wraiths plus 1 ally. Each turn, they act from left to right. Wraith #1 is your Leader, and its Leader Skill boosts the team for the whole battle. Tap an enemy to target it, then press ENGAGE (or CHARGE to brace instead of attacking).'],
  ['Team HP', 'All of your Wraiths share one HP pool. HP and SP carry over between waves in a quest. If HP hits zero, you can revive with Aether (the price rises each time) or retreat.'],
  ['Skills & SP', 'Every battle starts with your SP gauge full (max SP rises with rank-up choices), so you can open with a combo of skills. After that the gauge refills by 1 SP every turn, whether your Wraiths used skills or basic attacks. Tap a Wraith to queue its skill; it uses the skill instead of attacking when its turn comes. Hold or right-click a Wraith to read its skill.'],
  ['Charge', 'Press CHARGE instead of ENGAGE and your formation braces for a turn: nobody attacks, the SP gauge gains 20% of your max SP at once (plus the usual +1), and the team takes 50% less damage until the turn ends. Use it to refill for the next combo, or to weather a charged enemy attack. AUTO charges when a big enemy attack is about to land.'],
  ['Chains', 'When neighbors in the formation share an element, they build a Chain: every link adds +12% damage. Re-order your formation (drag in battle, or in the Deck screen) to line up chains.'],
  ['Resonance', 'Formations earn bonuses for how their five Wraiths fit together. Three or five of one element form a Choir, certain mixes of roles form a Crew, and Wraiths that share a story (three Harbor Strays, two Wyrms, two Weavers) wake a named bonus. Every Resonance that matches is active at once; allies do not count. The Deck screen shows what is active and which single Wraith would complete another one.'],
  ['Elements', 'Blaze > Grove > Tide > Blaze. Radiant and Umbral are strong against each other. Advantage deals ×1.5 damage, disadvantage ×0.7. Enemies also aim at individual Wraiths, so element matchups matter on defense too.'],
  ['Status Effects', 'Paralyze skips a Wraith\'s next action. Silence blocks skills. Poison and Burn deal damage every turn. Exposed means a target takes extra damage. Charging enemies are about to unleash a big attack.'],
  ['Status Reactions', 'When a skill puts an ailment on an enemy that already carries a different one, they react. Burn + Exposed = Flashover: all Burn damage still to come lands at once, ×1.5. Burn + Paralyze = Overload: lightning hits every enemy. Exposed + Paralyze = Shatter: the next 3 hits are critical and a hardened shell breaks. Burn on a Hardened enemy = Meltdown: the shell melts and the enemy is Exposed. The order of your formation decides who sets up and who sets off.'],
  ['Quests & Shards', 'Each sector has 6 quests. The 6th is the Warden. Every quest hides 3 Memory Shards that you recover at random by clearing it. Collect all three for bonus Aether, and unlock Archive Logs as you collect them.'],
  ['Summons', 'Signal Summon uses Bond Points, which you earn by bringing allies. Prime Summon uses Aether and only yields Rare or better. Each day one element is featured in Prime Summon, and one Signal Summon is free.'],
  ['Growing Wraiths', 'Fusion feeds Wraiths to each other for EXP. Cocoons are the best fodder. Level caps: ★ 30, ★★ 40, ★★★ 50, ★★★★ 80, ★★★★★ 120. Evolution needs Lv 20 / 30 / 40 / 50 plus catalysts of the same element and Credits (★3 and up also need Mutagen Serum, ★4 a Primordial Code), and keeps the level. Wraiths → Growth lists every Wraith that can evolve now and what the others are missing.'],
  ['Refine (+1 to +5)', 'Fuse a duplicate of the same Wraith into it (or use a Refine Chip) to raise its grade. Every grade adds 25% to all stats, so a +5 Wraith has 225% of its normal stats.'],
  ['Myth Tomes', 'Each Myth Tome enchants a Wraith for a random +0.5% to +2% to all stats. Enchants stack up to +100%. Farm tomes in the Sunken Library (Special Ops); quests and achievements drop a few too.'],
  ['Leader Skill Gacha', 'At Lv 100 a Wraith opens a second leader skill slot. Spend a Lineage Codex (and Credits) to draw a leader skill from those of every ★4 and ★5 Wraith, then equip it in slot II or keep what is there. The Wraith keeps its own leader skill in slot I, and when it leads your formation both leader skills are active at the same time. Lineage Codices drop in the deeper Sunken Library, from Outer Ring Wardens and Anomaly Rift bosses.'],
  ['Roles', 'Every element has a Mythic (★5) Tank, Support, Debuffer, Striker and Psionic. Tanks shield and guard the team, Supports heal and buff, Debuffers burn, expose and paralyze enemies, Strikers deal ATK damage and Psionics deal PSI damage.'],
  ['Rank & Stamina', 'Quests cost stamina, which refills over time. Clearing quests raises your Rank. Every rank-up refills stamina and lets you raise max stamina, max SP or deck cost.'],
  ['Special Ops & Rifts', 'Special Ops are side missions: the Cocoon Nest drops EXP cocoons, the Helix Vault drops catalysts for the element of the day, and the Sunken Library drops Myth Tomes. Anomaly Rifts are weekly bosses with a persistent HP bar; chip away at them over several attempts.'],
  ['Expedition', 'A climb of twelve floors on a branching map that changes every Monday (00:00 UTC), with a new rule each week. Choose any five different Wraiths: levels, refines and enchants do not count, and everyone fights at the same level. One HP bar lasts the whole run, so Camps matter. Every fight you win offers a choice of relics that change how your team works, elites leave better ones, and a Warden waits on floors 6 and 12. If the team falls, the run ends. Clearing a run unlocks the next Threat: tougher enemies, more points. Your best run of the week counts for the rewards and the ranking. Closing the page in the middle of a fight restarts that fight and costs 10% team HP.'],
  ['Rivals & Duel Codes', 'The Rival Ladder is a climb through 33 duels against people you know, in four leagues and one last test. Rivals bring full formations with leader skills and Resonance; you fight by hand or on AUTO, without allies or revives, and no stamina is spent. First wins pay Aether, and three rematches a day pay a little more. A Duel Code turns one of your formations into a short text: send it to a friend in any chat, and they can fight it from their own game, even offline. Choose equal footing to put both sides at the same level.'],
  ['Bonds', 'Mythic (★5) Wraiths grow closer to you when you win battles together, when they return from patrol and when you give them catalysts of their element. Bond levels 1, 3 and 5 each open a chapter of that Wraith’s own story. Levels 2 and 4 raise the power of its active skill by 10% and 20%, and level 5 awakens it with an effect of its own. A bond belongs to the Wraith, not to one card, so duplicates share it. Read the stories in Archive → Bonds.'],
  ['Events', 'A new event opens every second Monday (00:00 UTC) and runs for two weeks: a short story, five stages, a boss with a trick of its own in four tiers, and a shop. Stages and bosses drop event tokens; the shop trades them for Aether, chips, codes, tomes and the event Wraith, which cannot be summoned. Enemy levels follow the last Warden you defeated, so everyone can take part. When an event ends, leftover tokens become Credits.'],
  ['Patrols', 'Wraiths that are not in a formation can go on patrol for one, three or eight hours, up to three per mission. They bring back Credits, catalysts, Cocoons, Myth Tomes, Serum or Aether and gain EXP, also while the game is closed. Matching the element and role a mission asks for raises the yield up to 150%. Six new missions appear every day; two patrols can be out at once, more after Sectors 4 and 7.'],
  ['Summon Rates', 'Prime Summon: ★★★ 85%, ★★★★ 13.5%, ★★★★★ 1.5%, and a ×10 pull guarantees one Epic or better. Signal Summon: ★ 55%, ★★ 35%, ★★★ 9%, ★★★★ 1%. Check the Wraith Index to see what every Wraith can do before you spend.'],
  ['Signal Board', 'When the game is opened in Claude while you are signed in, the Signal Board on the Home screen shares a weekly ranking of total Anomaly Rift damage (it resets Monday 00:00 UTC) and each Binder\'s showcase: name, rank, collection and five strongest Wraiths. You can hide your profile in Settings at any time. Offline, the rest of the game plays as usual.'],
  ['Arena', 'Upload one of your formations as your Arena defense, then challenge other Binders\' defenses with your active formation. Both sides are played by the auto-battle AI with a fixed 20 SP gauge, no allies and 12 turns; if time runs out, the defense holds. Wins earn Glory, Credits and Bond Points; a loss still pays a few Credits. You hold up to 5 tickets, and one recharges every 2 hours.'],
];
