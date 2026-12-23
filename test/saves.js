// Save fixtures built with the real game rules.
const load = require('./load');
module.exports = function saves() {
  const G = load(); const out = {};
  const pool = G.SPECIES_LIST.filter(s => !s.fod && !s.boss && !s.raid);
  const clear = n => { for (let a = 1; a <= n; a++) { for (let q = 0; q < 6; q++) G.S.q[G.qid(a, q)] = { c: 1, sh: 7 }; G.S.story.areas[a] = 2; (G.S.story.bossSeen = G.S.story.bossSeen || {})[a] = 1; } };
  const base = (name, rank) => { G.beginGame(name, 'scorchjackal'); G.S.rank = rank; G.S.tut = { b1: true, summoned: true, decked: true }; G.S.login = { last: G.todayKey(), streak: 1 }; G.S.settings.music = false; G.S.settings.sfx = false; };
  base('Fresh', 1); G.S.tut = {}; out.fresh = JSON.parse(G.serialize());
  base('Tester', 18); clear(3); G.S.ae = 120; G.S.cr = 90000; G.S.bp = 900;
  Object.assign(G.S.items, { cat_blaze: 9, cat_tide: 7, cat_grove: 8, cat_radiant: 6, cat_umbral: 5, serum: 4, code: 12, tome: 30, cell: 2 });
  let k = 0; for (const s of pool.concat(pool.filter(x => x.r <= 2))) { G.addCard(s.key, k++ % 9 === 0 ? 12 : 1); } for (let i = 0; i < 12; i++) G.addCard('cocoon_' + G.EL_KEYS[i % 5], 1);
  G.S.cards.forEach(c => { c.nw = 0; }); G.autoBuildDeck(0); G.S.stats.wins = 66; G.S.stats.battles = 107; out.mid = JSON.parse(G.serialize());
  base('Veteran', 60); clear(12); G.S.ae = 900; G.S.cr = 2e6; for (const s of pool) { const c = G.addCard(s.key, G.RAR[s.r].maxLv).card; c.nw = 0; c.oc = 2; c.ench = 30; } G.S.items.code = 5; G.S.items.serum = 9; G.S.items.codex = 6; G.S.items.tome = 80; G.autoBuildDeck(0); G.S.stats.evolves = 5; out.vet = JSON.parse(G.serialize());
  return out;
};
