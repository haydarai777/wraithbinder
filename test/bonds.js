const load = require('./load'); const { t, play, done } = load; const G = load();
const myth = G.SPECIES_LIST.filter(s => s.r === 5 && !s.fod);
t('every ★5 has a story and an awakening', myth.length === 30 && myth.every(s => G.BOND_TALES[s.key] && G.AWAKEN[s.skill]) && Object.keys(G.BOND_TALES).every(k => G.SPECIES[k] && G.SPECIES[k].r === 5), myth.filter(s => !G.BOND_TALES[s.key] || !G.AWAKEN[s.skill]).map(s => s.key));
const src = require('fs').readFileSync(__dirname + '/../src/fx.js', 'utf8'); let words = 0;
const EX = { human: ['neutral', 'happy', 'grin', 'sad', 'angry', 'surprised', 'worried', 'determined', 'smirk', 'relieved', 'tired'], echo: ['neutral', 'warm', 'playful', 'determined', 'alarmed', 'worried', 'relieved', 'sad', 'glitch', 'angry'], w: ['calm', 'menace', 'roar', 'sly', 'shadow'] };
for (const k in G.BOND_TALES) {
  const T = G.bondTale(k), raw = G.BOND_TALES[k].split('\n').length - 1 - 3;
  const ok = T.ch.length === 3 && T.ch.every(c => c.t && c.lines.length >= 3) && T.ch.reduce((n, c) => n + c.lines.length, 0) === raw && new RegExp(`'${T.scene}'|  ${T.scene}:`).test(src);
  const bad = T.ch.flatMap(c => c.lines).filter(l => l[1].length > 330 || (l[0] === k ? !EX.w.includes(l[2]) : l[0] === 'echo' ? !EX.echo.includes(l[2]) : l[0] === 'sys' ? l[2] !== null : !G.SPEAKERS[l[0]] || !EX.human.includes(l[2])));
  t('tale ' + k, ok && !bad.length, bad.length ? bad : { raw, n: T.ch.map(c => c.lines.length), scene: T.scene }); for (const c of T.ch) for (const l of c.lines) words += l[1].split(' ').length;
}
console.log('  words of story:', words);
for (const s of myth) { let prev = null; for (let l = 0; l <= 5; l++) { const sk = G.bondedSkill(s.skill, G.tierOfLevel(l)); const d = G.skillDesc(sk); if (/undefined|NaN/.test(d) || d.length < 10) t('desc ' + s.key, false, d); if (l === 5) t('awakening shows ' + s.key, d !== prev || sk.c !== G.SKILLS[s.skill].c, d); if (l === 4) prev = d; } }
t('base skills are untouched', G.SKILLS.sunfall.p === 2.4 && !G.SKILLS.sunfall.fx.heal && G.SKILLS.tidalrend.h === 4);
G.S = G.newState('B'); const m1 = G.addCard('moonfang', 1).card, m2 = G.addCard('moonfang', 1).card, p1 = G.addCard('polyp', 1).card; G.S.decks[0] = [m1.uid, m2.uid, p1.uid];
const win = kind => { const b = G.createBattle({ kind: kind || 'quest', cards: G.activeDeckCards(), waves: [[{ sp: 'polyp', lv: 1 }]], spMax: 20, meta: { aid: 1, qi: 0, stamina: 1 } }); b.over = 'win'; return G.finishBattle(b); };
let o = win(); t('duplicates count once, Leader bonus', G.S.bond.moonfang.p === 8 && !G.S.bond.polyp, G.S.bond); win(); o = win(); t('level up is reported', o.bond && o.bond[0].lv === 1, o.bond);
t('chapter gate', G.readChapter('moonfang', 1).err && G.bondUnread() === 1); const ae = G.S.ae; const r = G.readChapter('moonfang', 0); t('reading pays once', r.first && G.S.ae === ae + 2 && !G.readChapter('moonfang', 0).first && G.S.ae === ae + 2 && G.bondUnread() === 0);
G.S.items.cat_umbral = 20; const p0 = G.S.bond.moonfang.p; for (let i = 0; i < 3; i++) t('gift ' + i, !G.bondGift('moonfang').err); t('gifts are limited per day', !!G.bondGift('moonfang').err && G.S.items.cat_umbral === 11 && G.S.bond.moonfang.p === p0 + 45); t('no gift for strangers', !!G.bondGift('axiom').err && !!G.bondGift('polyp').err && !!G.bondGift('__proto__').err);
G.S.bond.moonfang.p = 359; const ups = []; G.bondAdd('moonfang', 50, ups); t('capped at 5', G.S.bond.moonfang.p === 360 && ups[0].lv === 5 && G.S.stats.bondMax === 5);
const sk = G.skillOf(m1); t('awakened in battle', sk.tier === 3 && sk.fx.execute && sk.p > 1.2); const b = G.createBattle({ cards: [m1], waves: [[{ sp: 'polyp', lv: 1 }]], spMax: 20 }); t('team uses it', b.team[0].skill.tier === 3);
t('not in the Expedition', G.skillOf(G.normCard('moonfang', 0)).tier === undefined); t('shared card carries its tier', G.packCard(m1).b === 3 && G.cleanCard({ sp: 'moonfang', lv: 5, b: 99 }).b === 3 && G.cleanCard({ sp: 'polyp', lv: 5, b: 3 }).b === undefined && G.skillOf(G.cleanCard({ sp: 'moonfang', lv: 5 })).tier === undefined);
{ const d = G.readDuelCode(G.makeDuelCode([m1], 'x')); t('duel code keeps the bond', d.cards[0].b === 3, d); }
for (const bad of [5, [], { moonfang: 7, __proto__: { p: 1 }, polyp: { p: 9 }, axiom: { p: 1e9, r: 99, d: {}, g: -4 } }]) { const q = JSON.parse(G.serialize()); q.bond = bad; const m = G.migrate(q); t('hostile bonds', Object.keys(m.bond).every(k => k === 'axiom') && (!m.bond.axiom || (m.bond.axiom.p === 360 && m.bond.axiom.r === 7))); } { const q = JSON.parse(G.serialize()); delete q.bond; t('old save', JSON.stringify(G.migrate(q).bond) === '{}'); }
G.S.bond = {}; for (const s of myth) G.S.bond[s.key] = { p: 360, r: 7, d: '', g: 0 }; for (let n = 0; n < 500; n++) { const cards = Array.from({ length: 5 }, (_, i) => ({ uid: i + 1, sp: G.pick(myth).key, lv: G.rint(1, 120), oc: 0, ench: 0 })); play(G, G.createBattle({ cards, waves: [[{ sp: G.pick(myth).key, lv: 60 }, { sp: G.pick(myth).key, lv: 60 }]], spMax: 40 })); } t('awakened fuzz', true);
done('bonds');
