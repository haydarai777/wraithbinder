const load = require('./load'); const { t, play, done } = load; const G = load();
for (let w = 2900; w < 3100; w++) {
  const m = G.expMap(w), ns = Object.values(m.nodes);
  let bad = '';
  for (const n of ns) { if (n.f < 12 && !n.to.length) bad = 'dead end'; for (const l of n.to) if (!m.at(n.f + 1, l)) bad = 'broken edge'; if (n.w && !n.w.flat().every(k => G.SPECIES[k])) bad = 'foe'; if (n.k === 'event' && !G.EXP_EVENTS.some(e => e.id === n.ev)) bad = 'event'; }
  // every node reachable
  const seen = new Set(ns.filter(n => n.f === 1)); for (const n of [...seen]) { const st = [n]; while (st.length) { const q = st.pop(); for (const l of q.to) { const z = m.at(q.f + 1, l); if (!seen.has(z)) { seen.add(z); st.push(z); } } } }
  if (seen.size !== ns.length) bad = 'unreachable';
  for (const a of [0, 1]) { if (!ns.some(n => n.a === a && n.k === 'elite')) bad = 'no elite'; if (!ns.some(n => n.a === a && n.k === 'event')) bad = 'no event'; if (!ns.some(n => n.a === a && n.k === 'camp')) bad = 'no camp'; }
  if (m.rule.id === 'hunt' && ns.filter(n => n.k === 'elite').length < 6) bad = 'open season';
  // crossing edges
  for (const n of ns) for (const l of n.to) for (const q of ns) if (q !== n && q.f === n.f) for (const z of q.to) if ((n.l - q.l) * (l - z) < 0) bad = 'crossing';
  if (bad) t('map ' + w, false, bad);
}
t('200 weekly maps are sound', true);
for (const r of Object.values(G.RELICS)) t('relic ' + r.id, G.modText(r).length > 5 && !/undefined|NaN|\[/.test(G.modText(r)) && r.f && r.n, G.modText(r));
t('relic names unique', new Set(Object.values(G.RELICS).map(r => r.n)).size === Object.keys(G.RELICS).length);
for (const e of G.EXP_EVENTS) t('event ' + e.id, (G.SPEAKERS[e.who] || G.SPECIES[e.who]) && e.o.length >= 2 && !e.o[e.o.length - 1].need && e.o.every(o => { const chk = d => !d || ((!d.relic || G.RELICS[d.relic]) && chk(d.else) && chk(d.win) && chk(d.lose)); return chk(o.do); }));
const pool = G.SPECIES_LIST.filter(s => !s.fod && !s.boss && !s.raid).map(s => s.key);
G.S = G.newState('E'); for (const k of pool) G.addCard(k, 1);
t('needs five', !!G.expStart(['polyp', 'polyp', 'ashpup', 'rustcrab', 'smogbat'], 0).err);
t('threat is clamped to what is unlocked', (() => { G.expStart(pool.slice(0, 5), 9); return G.S.exp.run.th === 0; })());
t('second start refused', !!G.expStart(pool.slice(0, 5), 0).err);
t('unreachable refused', !!G.expEnter(9).err);
{ const n = G.expNext(G.S.exp.run)[0]; const e = G.expEnter(n.l); t('battle starts', !!e.b); t('cannot move while fighting', !!G.expEnter(n.l).err);
  G.S = G.migrate(JSON.parse(JSON.stringify(G.S))); t('fight survives a reload', !!G.S.exp.run.fight); t('leaving costs HP', !!G.expResume() && Math.abs(G.S.exp.run.hp - 0.9) < 1e-9 && !G.S.exp.run.fight && !G.expResume()); }
{ const run = G.S.exp.run; const n = G.expNext(run)[0]; const e = G.expEnter(n.l); e.b.over = 'win'; e.b.teamHp = Math.round(e.b.teamHpMax / 2); G.finishBattle(e.b); t('hp carries', Math.abs(run.hp - 0.55) < 0.01, run.hp); t('offer of 3+', run.offer.ids.length >= 3 && new Set(run.offer.ids).size === run.offer.ids.length); t('busy while choosing', !!G.expEnter(0).err); const id = run.offer.ids[0]; G.expPick('nope'); t('bad pick refused', !!run.offer); G.expPick(id); t('relic taken', run.rel.includes(id) && !run.offer); }
t('hostile saves', (() => { for (const bad of [5, [], { run: { team: ['__proto__'], rel: [] } }, { run: { team: ['polyp'], rel: ['__proto__', 'whet'], wk: 'x', f: 99, l: 4 } }, { run: { team: ['polyp'], rel: [], offer: { ids: ['zz'] }, wk: 2973, f: 0 } }, { run: { team: ['polyp'], rel: [], wk: 2973, f: 0, path: 'x', score: 'NaN', th: 1e9 } }, { ms: 1e99, th: 1e9, seen: { __proto__: 1 } }]) { const o = JSON.parse(JSON.stringify(G.newState('x'))); o.exp = bad; const m = G.migrate(o); if (m.exp && m.exp.run && m.exp.run.offer) return false; if (m.exp && m.exp.th > 15) return false; if (m.exp && m.exp.run && (!Array.isArray(m.exp.run.path) || m.exp.run.th > 15 || m.exp.run.score !== 0)) return false; } return true; })());
// full random runs, reloading the save at random
let clears = 0, ends = 0;
for (let i = 0; i < 160; i++) {
  G.S.exp.run = null; G.S.exp.th = i % 6; const l = new Set(); while (l.size < 5) l.add(G.pick(pool)); G.expStart([...l], i % 6);
  G.S.exp.run.wk = 2960 + i % 40;
  for (let g = 0; g < 80 && G.S.exp.run; g++) {
    if (Math.random() < 0.15) { G.S = G.migrate(JSON.parse(G.serialize())); G.expResume(); }
    const r = G.S.exp.run;
    if (r.offer) { G.expPick(Math.random() < 0.1 ? 'skip' : G.pick(r.offer.ids)); continue; }
    if (r.camp) { G.expCamp(Math.random() < 0.5 ? 'rest' : 'train'); continue; }
    if (r.ev) { const e = G.EXP_EVENTS.find(q => q.id === r.ev); if (G.expEvent(G.rint(0, e.o.length - 1)).err) G.expEvent(e.o.length - 1); continue; }
    const e = G.expEnter(G.pick(G.expNext(r)).l); if (e.err) { t('enter', false, e.err); break; }
    if (e.b) { play(G, e.b); const o = G.finishBattle(e.b); if (o.run) { ends++; if (o.run.cleared) clears++; if (!(o.run.score >= 0)) t('score', false); } }
    if (G.S.exp.run && !(G.S.exp.run.hp > 0 && G.S.exp.run.hp <= 1)) t('hp range', false, G.S.exp.run.hp);
  }
  if (G.S.exp.run) t('run ended', false);
}
t('160 runs finish', ends === 160, ends); t('some are cleared', clears > 10 && clears < 140, clears);
t('daily supplies taper', G.S.exp.dn > 3);
const d = G.expDoc(), p = G.cleanProfile('a', Object.assign(G.socialDoc(), { at: 1 }));
t('shared doc round-trips', p.xs === d.xs && p.xteam.length === Math.min(5, d.xteam.length) && G.rankExpedition([p], d.xwk).length === (d.xs > 0 ? 1 : 0));
t('hostile shared doc', (() => { const q = G.cleanProfile('b', { xwk: '1e9', xs: -5, xteam: ['__proto__', 'constructor', 'polyp', 7], xt: 99, xf: 1e9 }); return q.xteam.join() === 'polyp' && q.xt === 15 && q.xf === 12 && q.xs === 0; })());
done('expedition');
