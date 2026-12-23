// Balance: auto-played expeditions with several team and relic policies.
const load = require('./load'); const { play } = load; const G = load();
if (process.env.T) Object.assign(G.EXP_TUNE, JSON.parse(process.env.T));
const N = Number(process.argv[2]) || 60, TH = Number(process.argv[3]) || 0;
const pool = G.SPECIES_LIST.filter(s => !s.fod && !s.boss && !s.raid);
G.S = G.newState('Sim'); for (const s of pool) G.addCard(s.key, 1); G.S.exp = null;
const saveGame = 0;
function team(kind) {
  const by = r => pool.filter(s => s.prof === r && (kind !== 'low' || s.r <= 2) && (kind !== 'high' || s.r >= 4)).map(s => s.key);
  const p = a => a[Math.floor(Math.random() * a.length)];
  if (kind === 'random') { const l = new Set(); while (l.size < 5) l.add(p(pool.map(s => s.key))); return [...l]; }
  const l = new Set([p(by('tank').length ? by('tank') : by('bal')), p(by('sup')), p(by('atk')), p(by('psi'))]); while (l.size < 5) l.add(p([...by('atk'), ...by('psi'), ...by('deb')])); return [...l];
}
const rank = id => { const r = G.RELICS[id]; return r.r * 2 + (r.curse ? -1 : 0) + Math.random() * 1.5; };
function run(kind, smart, wk) {
  const x = G.expState(); x.run = null; x.th = 15; x.wk = G.utcWeek();
  G.expStart(team(kind), TH); const r = x.run; r.wk = wk;
  let guard = 0, last = 0;
  while (x.run && guard++ < 60) {
    if (r.offer) { const ids = r.offer.ids; G.expPick(smart ? ids.slice().sort((a, b) => rank(b) - rank(a))[0] : ids[Math.floor(Math.random() * ids.length)]); continue; }
    if (r.camp) { G.expCamp(r.hp < 0.75 ? 'rest' : 'train'); continue; }
    if (r.ev) { const e = G.EXP_EVENTS.find(q => q.id === r.ev); let i = r.hp < 0.45 ? e.o.length - 1 : 0; const a = G.expEvent(i); if (a.err) G.expEvent(e.o.length - 1); continue; }
    let nx = G.expNext(r); if (smart) nx = nx.sort((a, b) => sc(b, r) - sc(a, r)); const n = smart ? nx[0] : nx[Math.floor(Math.random() * nx.length)];
    last = n.f;
    const e = G.expEnter(n.l); if (e.b) { play(G, e.b, 120); const o = G.finishBattle(e.b); if (!x.run) return { f: r.f, cleared: o.run.cleared, score: o.run.score, turns: r.turns, k: n.k }; }
  }
  return { f: r.f, cleared: false, score: 0, turns: r.turns };
}
function sc(n, r) { return ({ camp: r.hp < 0.6 ? 5 : 1.5, elite: r.hp > 0.75 ? 4 : -1, cache: 3.5, event: 3, fight: 2 }[n.k] || 0) + Math.random() * 0.5; }
for (const [kind, smart] of [['random', false], ['low', true], ['mix', true], ['high', true]]) {
  const rs = []; for (let i = 0; i < N; i++) rs.push(run(kind, smart, 2973 + i % 8));
  const died = {}; rs.filter(r => !r.cleared).forEach(r => { died[r.f + 1] = (died[r.f + 1] || 0) + 1; });
  console.log(kind.padEnd(7), 'clear', Math.round(100 * rs.filter(r => r.cleared).length / N) + '%', 'avg floor', (rs.reduce((a, r) => a + r.f, 0) / N).toFixed(1), 'score', Math.round(rs.reduce((a, r) => a + r.score, 0) / N), 'turns', Math.round(rs.reduce((a, r) => a + r.turns, 0) / N), 'died at', JSON.stringify(died));
}
