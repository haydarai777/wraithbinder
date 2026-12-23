const load = require('./load'); const { t, play, done } = load; const G = load();
const c = (sp, lv) => ({ uid: Math.random(), sp, lv: lv || 20, oc: 0, ench: 0 });
for (const g of G.STORIES) { t('story keys ' + g.id, g.any.every(k => G.SPECIES[k]) && new Set(g.any).size === g.any.length); t('story text ' + g.id, G.modText(g).length > 10 && !/undefined|NaN/.test(G.modText(g))); }
t('unique ids', new Set(G.STORIES.map(s => s.id)).size === G.STORIES.length);
for (const el of G.EL_KEYS) for (const x of G.CHOIRS[el]) t('choir text', !/undefined|NaN/.test(G.modText(x)));
for (const k of G.MOD_KEYS) if (!['atk', 'psi', 'hp'].includes(k)) t('mod text ' + k, typeof G.MOD_TEXT[k](1) === 'string');
// choirs
let r = G.resonanceOf([c('cinderling'), c('ashpup'), c('slagborn')]);
t('blaze trio', r.some(x => x.id === 'choir-blaze3'), r.map(x => x.id));
r = G.resonanceOf(['cinderling', 'polyp', 'sproutling', 'halomite', 'shademote'].map(k => c(k)));
t('prism', r.some(x => x.id === 'choir-prism'));
r = G.resonanceOf(['rustcrab', 'polyp', 'siltleech'].map(k => c(k)));
t('harbor strays', r.some(x => x.id === 'harbor') && r.some(x => x.id === 'choir-tide3'));
t('duplicates of one species do not make a story', !G.resonanceOf([c('rustcrab'), c('rustcrab'), c('rustcrab')]).some(x => x.id === 'harbor'));
t('fodder ignored', !G.resonanceOf([c('cocoon_blaze'), c('cocoon_blaze'), c('cocoon_blaze')]).length);
// stats applied to the right members only
const a = G.buildTeam(['rustcrab', 'polyp', 'siltleech', 'cinderling'].map(k => c(k)));
const plain = G.cardStats(c('cinderling')), st = G.cardStats(c('polyp'));
t('non member unchanged', a.members[3].atk === plain.atk, [a.members[3].atk, plain.atk]);
t('members boosted', a.members[1].hp > st.hp * 1.25);
t('mods complete', G.MOD_KEYS.every(k => Number.isFinite(a.mods[k])));
// near misses
const near = G.resonanceNear(['rustcrab', 'polyp'].map(k => c(k)), () => true);
t('near lists harbor', near.some(n => n.id === 'harbor'));
// reactions
G.S = G.newState('T');
function duel(team, foe) { return G.createBattle({ cards: team, waves: [[Object.assign({ sp: 'fungaltoad', lv: 40, hpMul: 50 }, foe)]], spMax: 60 }); }
G.setRNG(() => 0.01);
let b = duel([c('salamandrix', 40), c('boneknight', 40)]);   // burn, then exposed
G.toggleQueue(b, 0); G.toggleQueue(b, 1); let ev = G.resolveTurn(b);
t('flashover', ev.some(e => e.t === 'react' && e.kind === 'flashover'), ev.filter(e => e.t === 'react'));
t('burn consumed', b.enemies[0].st.dot === 0);
b = duel([c('widowmatri', 40), c('salamandrix', 40)]); G.toggleQueue(b, 0); G.toggleQueue(b, 1); ev = G.resolveTurn(b);
t('overload', ev.some(e => e.kind === 'overload'));
b = duel([c('widowmatri', 40), c('boneknight', 40), c('ashpup', 20)]); G.toggleQueue(b, 0); G.toggleQueue(b, 1); ev = G.resolveTurn(b);
t('shatter', ev.some(e => e.kind === 'shatter') && b.enemies[0].st.frac === 2, b.enemies[0].st);
b = duel([c('salamandrix', 40)]); b.enemies[0].st.harden = 2; G.toggleQueue(b, 0); ev = G.resolveTurn(b);
t('meltdown', ev.some(e => e.kind === 'thaw'));
b = duel([c('sulfurbasilisk', 60)]); G.toggleQueue(b, 0); ev = G.resolveTurn(b);
t('one skill cannot react with itself', !ev.some(e => e.t === 'react'));
G.setRNG(Math.random);
// every mod key survives a fight
const pool = G.SPECIES_LIST.filter(s => !s.fod).map(s => s.key);
const val = { cost: 1, spMax: 3, spKill: 1, atkSp: 4, openBurn: 2, openVuln: 2, openStun: 1, ward: 1, phoenix: 1, sp: 1, stTurns: 1, noRes: 1, overheal: 1 };
for (const k of G.MOD_KEYS) for (let n = 0; n < 6; n++) {
  const m = {}; m[k] = val[k] || (n % 2 ? 0.3 : 0.1);
  const cards = Array.from({ length: 5 }, () => c(G.pick(pool), 30));
  play(G, G.createBattle({ cards, extra: [m], waves: [[{ sp: G.pick(pool), lv: 28 }, { sp: G.pick(pool), lv: 28 }], [{ sp: 'dredgemaw', lv: 30, boss: true }]], spMax: 20 }));
}
t('all mods fight cleanly', true);
// random fuzz
for (let n = 0; n < 1500; n++) {
  const cards = Array.from({ length: G.rint(1, 5) }, () => c(G.pick(pool), G.rint(1, 30)));
  play(G, G.createBattle({ cards, waves: [Array.from({ length: G.rint(1, 3) }, () => ({ sp: G.pick(pool), lv: G.rint(1, 30) }))], spMax: G.rint(10, 40), hpFrac: Math.random() }));
}
t('fuzz', true);
// arena mirror
function mirror(r, lv, N) { let w = 0; for (let n = 0; n < N; n++) { const p = G.SPECIES_LIST.filter(s => s.r === r && !s.fod && !s.boss && !s.raid).map(s => s.key); const cards = Array.from({ length: 5 }, () => c(G.pick(p), lv)); const b = play(G, G.createBattle({ kind: 'arena', cards, waves: [G.enemyFormation(cards)], spMax: G.ARENA_SP, turnLimit: G.ARENA_TURNS })); if (b.over === 'win') w++; } return w / N; }
const mr = [[3, 45], [4, 70], [5, 100]].map(([r, l]) => mirror(r, l, 400));
console.log('  arena mirror win rate ★3/★4/★5', mr.map(x => Math.round(x * 100) + '%').join(' '));
t('arena mirror stays fair', mr.every(x => x > 0.38 && x < 0.66), mr);
// auto-build and growth
G.S = G.newState('T'); for (let i = 0; i < 80; i++) G.addCard(G.pick(pool), G.rint(1, 20));
G.S.rank = 20; const d = G.autoBuildDeck(0);
t('autobuild within cost', G.deckCost(d) <= G.deckCostMax() && d.length === 5 && new Set(d).size === 5);
Object.assign(G.S.items, { cat_blaze: 20, cat_tide: 20, cat_grove: 20, cat_radiant: 20, cat_umbral: 20, serum: 9, code: 9 }); G.S.cr = 1e6;
const gp = G.growthPlan();
t('growth plan', gp.level.length > 0 && gp.level.every(x => x.exp > 0 && x.c.lv < x.q.lv) && gp.ready.every(x => G.evoCheck(x.c).ok));
t('old save migrates', (() => { const o = JSON.parse(JSON.stringify(G.newState('Old'))); delete o.stats.reactions; delete o.stats.resonances; return G.migrate(o).stats.reactions === 0; })());
done('resonance');
