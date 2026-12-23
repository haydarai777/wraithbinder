// Loads the DOM-free game modules into a Node VM context and exposes their globals.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const LOGIC = ['data.js', 'vouchers.js', 'mods.js', 'engine.js', 'game.js', 'bondtales.js', 'bonds.js', 'expedition.js', 'rivals.js', 'patrol.js', 'events.js'];
module.exports = function load(names) {
  const store = {};
  const ctx = { console, Math, Date, JSON, crypto: globalThis.crypto, TextEncoder, btoa, atob, escape, unescape, setTimeout, clearTimeout,
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } } };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  const files = LOGIC.map(f => path.join(ROOT, 'src', f)).filter(fs.existsSync);
  const src = files.map(f => fs.readFileSync(f, 'utf8')).join('\n;\n');
  const syms = [...new Set([...src.matchAll(/^(?:const|let|function|async function)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]))];
  vm.runInContext(`${src}\n;globalThis.__x={${syms.map(s => `get ${s}(){return ${s}}`).join(',')},set S(v){S=v},setRNG(f){RNG=f}};`, ctx, { filename: 'game-bundle.js' });
  return ctx.__x;
};
module.exports.play = function play(G, b, max) {
  let n = 0;
  while (!b.over && n++ < (max || 300)) { if (b.pendingWave) { G.startNextWave(b); continue; } G.autoPlan(b); G.resolveTurn(b); check(b); }
  return b;
};
function check(b) {
  if (!Number.isFinite(b.teamHp) || b.teamHp < 0 || b.teamHp > b.teamHpMax) throw new Error('team hp ' + b.teamHp + '/' + b.teamHpMax);
  if (!Number.isFinite(b.sp) || b.sp < 0 || b.sp > b.spMax) throw new Error('sp ' + b.sp);
  for (const e of b.enemies) if (!Number.isFinite(e.hp) || e.hp < 0 || e.hp > e.hpMax) throw new Error('enemy hp ' + e.sp + ' ' + e.hp + '/' + e.hpMax);
  for (const k in b.mods) if (!Number.isFinite(b.mods[k])) throw new Error('mod ' + k);
}
module.exports.check = check;
let passed = 0, failed = 0;
module.exports.t = (name, ok, extra) => { if (ok) { passed++; if (process.env.V) console.log('  ok  ' + name); } else { failed++; console.log('  FAIL ' + name + (extra !== undefined ? ' — ' + JSON.stringify(extra) : '')); } };
module.exports.done = label => { console.log(`${label}: ${passed} passed, ${failed} failed`); if (failed) process.exitCode = 1; };
