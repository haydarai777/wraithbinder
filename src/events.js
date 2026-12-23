/* ============================================================
   WRAITHBINDER — Seasonal events: two weeks each, one after the other, driven by the date alone (no DOM)
   ============================================================ */
const EVENTS = [
  { id: 'carnival', n: 'The Paper Carnival', sub: 'Every game is free. You pay on the way out.', bg: 'ev_carnival', el: 'blaze', tok: 'Paper Ticket', boss: 'ringmaster', c: '#ff8a5c',
    pool: ['hollowhusk', 'cinderling', 'smogbat', 'staticimp', 'pyreshade', 'graverat'], elite: ['infernorev', 'hexspider', 'gildsentinel', 'mantisronin', 'ignisseraph'],
    stages: ['The Gate That Was Not There', 'Hall of Kind Mirrors', 'Ring Toss, No Rings', 'The Forgetting Wheel', 'Behind the Curtain'],
    intro: [
      ['ox', 'There is a carnival in my tunnel. I did not build a carnival in my tunnel.', 'worried', { scene: 'ev_carnival' }],
      ['echo', 'Paper lanterns, paper horses, paper music. It arrived between two and three in the morning. Nobody saw it unfold.', 'neutral'],
      ['silt', 'I went in for five minutes. I won a goldfish. I had a good time! And now I cannot remember the song my brother used to whistle.', 'worried'],
      ['echo', 'You cannot remember it at all?', 'alarmed'],
      ['silt', 'I remember that there was one. That is worse.', 'sad'],
      ['echo', 'Every game is free, and everyone who wins forgets one small thing. Binder, please do not win anything until we know where it goes.', 'determined'],
    ],
    mid: [
      ['sys', 'Behind the third tent there are shelves. On the shelves there are jars. In every jar, something small is glowing.', null, { scene: 'ev_carnival' }],
      ['echo', 'A recipe for bread. The smell of a coat. Someone’s third birthday. He has labelled them all, very neatly, and he has not opened a single one.', 'sad'],
      ['silt', 'That one is whistling. That is mine. That is MINE.', 'surprised'],
      ['echo', 'Wait. Look at the empty shelf at the end. It is labelled too. It says: “The Ringmaster”.', 'worried'],
    ],
    bossTalk: [
      ['ringmaster', 'Ladies! Gentlemen! Assorted others! Tonight, for one night only, as every night: the man who has never been anyone!', 'sly', { scene: 'ev_carnival' }],
      ['echo', 'He shuffles your formation in the middle of the show. Learn where everyone lands before you spend your SP.', 'determined'],
    ],
    outro: [
      ['ringmaster', 'They printed me as a spare. A regent, in case the first one failed. The first one did not fail. I was never dealt.', 'calm', { scene: 'ev_carnival' }],
      ['ringmaster', 'So I borrowed. A birthday here, a song there. I thought that if I had enough of them, one of them would turn out to be mine.', 'calm'],
      ['silt', '...You could just have asked. People love telling you things. You would not have been able to shut us up.', 'sad'],
      ['echo', 'Here. This one is mine, freely given. It is the first joke I ever understood. It is about a crab. It is not a good joke.', 'warm'],
      ['ringmaster', '...', 'calm'],
      ['ringmaster', 'Ladies and gentlemen. The management is laughing.', 'sly'],
      ['sys', 'By morning the tunnel is empty. Every jar has been returned, in alphabetical order. A paper crab is folded on the rail.', null, { subject: ['ringmaster', 'calm'] }],
    ] },
  { id: 'orchard', n: 'The Glass Orchard', sub: 'Do not raise your voice. Somebody is still speaking.', bg: 'ev_orchard', el: 'radiant', tok: 'Glass Seed', boss: 'glassbough', c: '#ffd9f0',
    pool: ['halomite', 'luxsprite', 'sproutling', 'sporemoth', 'lampbeetle', 'mycelmoth'], elite: ['prismangel', 'thorndryad', 'palesphinx', 'eldertreant', 'mycelempress'],
    stages: ['A Crack in the Solar Garden', 'Whispering Rows', 'The Windfall', 'Where the Choir Hangs', 'The Oldest Branch'],
    intro: [
      ['vesper', 'Trees are growing in the Spire’s solar garden. They are made of glass. I have checked the budget and nobody approved this.', 'smirk', { scene: 'ev_orchard' }],
      ['echo', 'Each tree is bearing fruit, and there is something inside each fruit. If you hold one to your ear, it talks.', 'worried'],
      ['moth', 'They are messages. From the night of the Unbinding. Everyone was calling everyone, and the lines were already dead.', 'sad'],
      ['echo', 'The calls had to go somewhere. It seems they went into the ground.', 'sad'],
      ['moth', 'If the wind picks up, the fruit will break. Once it breaks, that is the last time anybody said it.', 'determined'],
    ],
    mid: [
      ['vesper', 'Found one in my own voice. Funny. I do not remember making a call.', 'neutral', { scene: 'ev_orchard' }],
      ['sys', 'The glass is warm. A younger voice, out of breath: “It is Vesper, at the Core door. Somebody has to hold it open or the shelter floods. I will hold it. Tell them I am holding it.”', null],
      ['vesper', '...', 'surprised'],
      ['vesper', 'Thirty-one years I thought I let something out.', 'sad'],
      ['echo', 'You let four hundred people in, Vesper. It is on the record now.', 'warm'],
    ],
    bossTalk: [
      ['glassbough', 'Softly. Softly. They have only just stopped shaking.', 'calm', { scene: 'ev_orchard' }],
      ['echo', 'It turns its glass toward you and your own blows come back. When it shines, hold your fire or use your shields.', 'determined'],
    ],
    outro: [
      ['glassbough', 'I am tired of being careful. But if I let go, they fall.', 'calm', { scene: 'ev_orchard' }],
      ['juno', 'Then do not let go yet. Give me one night and every receiver we have.', 'determined'],
      ['sys', 'From dusk to dawn the Signal Network reads the orchard aloud. Eleven thousand calls. In twelve camps, people stand very still and listen for a name.', null, { scene: 'hub' }],
      ['moth', 'One of them was from the choir. She only said, “Save me a seat.” I am going to. Every time.', 'relieved'],
      ['sys', 'In the morning the fruit is empty and the wind comes up. Not one tree breaks. They have all come into flower.', null, { scene: 'ev_orchard', subject: ['glassbough', 'calm'] }],
    ] },
  { id: 'redtide', n: 'Red Tide', sub: 'The sea has started keeping appointments.', bg: 'ev_redtide', el: 'umbral', tok: 'Red Salt', boss: 'redtide', c: '#ff5a5f',
    pool: ['siltleech', 'polyp', 'shademote', 'reefbell', 'dredgecrab', 'plaguehound'], elite: ['tidesiren', 'glacierserp', 'nightrevenant', 'abyssbloom', 'octorig'],
    stages: ['High Water, 03:14', 'The Street That Is a River', 'What the Tide Brought Back', 'Moon Over the Tollgate', 'The Shape Under the Song'],
    intro: [
      ['kestrel', 'So the sea is red. And it is coming inland. Every night at 03:14 exactly, one street further. It is not flooding things. It is LOOKING for something.', 'worried', { scene: 'ev_redtide' }],
      ['echo', 'The Causeway sang when the Leviathan was there. Something is singing the same song now, backwards.', 'worried'],
      ['juno', 'Two camps have moved uphill. People leave their boots at the waterline. In the morning the boots are full of salt and pointing at the sea.', 'worried'],
      ['echo', 'A creature that size casts a shadow the size of a bay. I believe the shadow has learned to hunt.', 'alarmed'],
    ],
    mid: [
      ['kestrel', 'Okay, I flew over it. It is not after us. It stops at every sign. Shop signs, street signs, names on doors. It just... holds them under the water for a bit. And puts them back.', 'surprised', { scene: 'ev_redtide' }],
      ['echo', 'It is reading.', 'neutral'],
      ['moth', 'It is looking for its name. Shadows do not get one. They get someone else’s.', 'sad'],
      ['juno', 'And if it does not find it here?', 'worried'],
      ['echo', 'Then it goes one street further. Every night. There are a great many streets.', 'worried'],
    ],
    bossTalk: [
      ['redtide', 'IS IT THIS ONE. IS IT THIS ONE. IS IT YOU.', 'roar', { scene: 'ev_redtide' }],
      ['echo', 'It drinks what it wounds. Do not let the fight run long, and keep your shields up when the tide draws back.', 'determined'],
    ],
    outro: [
      ['redtide', 'NOT ON THE DOORS. NOT ON THE STONES. I LOOKED IN ALL THE WATER.', 'calm', { scene: 'ev_redtide' }],
      ['kestrel', 'Hey. Hey, big guy. Nobody ever gave you one? That is... okay. That is easy to fix. We are really good at that. My real name is Tomasz. Do not tell anyone.', 'relieved'],
      ['echo', 'Binder, you named the lab Wraiths once, when nobody asked you to. It is in my records. I think it would like you to do that again.', 'warm'],
      ['sys', 'You tell it. It says the name back very quietly, the way you try on a coat. The water around your boots runs clear.', null, { subject: ['redtide', 'calm'] }],
      ['juno', '03:14. The tide is going out. Write that in the log. Write the name in, too.', 'relieved'],
    ] },
  { id: 'night', n: 'The Longest Night', sub: 'Something is taking the light, one lamp at a time.', bg: 'ev_night', el: 'tide', tok: 'Lamp Oil', boss: 'rimefang', c: '#8fdcff',
    pool: ['polyp', 'rustcrab', 'bonecrow', 'halomite', 'frosteel', 'lampbeetle'], elite: ['glacierserp', 'ironhermit', 'boneknight', 'tidesiren', 'palesphinx'],
    stages: ['Lamplighters’ Row', 'Frost on the Rails', 'The Warm House', 'Tracks Without a Trail', 'Cold Store Nine'],
    intro: [
      ['lantern', 'Longest night of the year, and the lamps on the harbor road are going out. Not blown out. Emptied. I have eleven patients and one heater.', 'worried', { scene: 'ev_night' }],
      ['kestrel', 'I saw it! It is a wolf! It is about the size of a tram and it BREATHES WINTER and it looked right at me and then it took my hand-warmer!', 'surprised'],
      ['echo', 'It took your hand-warmer.', 'neutral'],
      ['kestrel', 'It was very gentle about it. That was the scary part.', 'worried'],
      ['echo', 'Every lamp it empties lies on a line toward the old cold stores under Pier Nine. It is not eating the heat, Binder. It is carrying it somewhere.', 'worried'],
      ['lantern', 'Then follow it. Bring my lamps back. And wear a scarf, I do not have a twelfth bed.', 'determined'],
    ],
    mid: [
      ['sys', 'Beneath the pier, behind a door furred with ice, a machine is coughing. A brass plate reads: COLD STORE 9. HELIX SEED VAULT. KEEP FROZEN.', null, { scene: 'core' }],
      ['echo', 'Wheat. Rice. Olives. Four hundred thousand kinds of seed. Everything that used to grow. The compressor should have failed twenty years ago.', 'alarmed'],
      ['kestrel', 'So the wolf is keeping it cold?', 'surprised'],
      ['echo', 'It pulls the warmth out of the vault, but warmth has to go somewhere. It has been putting it in the lamps. All these years. This winter the lamps are not enough.', 'sad'],
      ['lantern', 'You are telling me that thing has been heating my street for thirty-one years.', 'surprised'],
    ],
    bossTalk: [
      ['rimefang', '*a growl like a frozen lake giving way* NOT. THE. DOOR.', 'roar', { scene: 'ev_night' }],
      ['echo', 'It thinks we have come for the vault. Its cold will freeze your SP gauge solid. Spend before the frost, not after.', 'determined'],
    ],
    outro: [
      ['ox', 'Got your message. Brought a compressor. New one. Took it from the Foundry. Slagheart will not miss it.', 'neutral', { scene: 'ev_night' }],
      ['sys', 'The new machine turns over once, twice, and settles into a hum. The wolf puts its ear to the door. It listens for a long time.', null, { subject: ['rimefang', 'calm'] }],
      ['rimefang', '...Cold. Without me?', 'calm'],
      ['ox', 'Good for eighty years. I checked the welds.', 'happy'],
      ['echo', 'You can stand down now. Somebody else has the watch.', 'warm'],
      ['sys', 'It turns around three times on the harbor stones and lies down. By midnight there are forty people sitting against its side. It is, they agree, surprisingly warm.', null, { subject: ['rimefang', 'calm'] }],
      ['kestrel', 'It gave me back my hand-warmer.', 'happy'],
    ] },
];
const EV_WEEKS = 2, EV_STA = 4, EV_BOSS_STA = 8;
const EV_TIERS = [{ n: 'I', k: 0.95, tok: 40, first: { ae: 3 }, hp: 1.4, atk: 1.3 }, { n: 'II', k: 1.2, tok: 75, first: { ae: 5, items: { tome: 4 } }, hp: 1.45, atk: 1.35 }, { n: 'III', k: 1.55, tok: 120, first: { ae: 8, items: { chip: 1 } }, hp: 1.55, atk: 1.4 }, { n: 'IV', k: 2, tok: 190, first: { ae: 12, items: { codex: 1, code: 1 } }, hp: 1.65, atk: 1.45 }];
const EV_STAGE_TOK = [12, 15, 18, 22, 26], EV_FIRST_TOK = 40;
const EV_SHOP = [
  { id: 'card', boss: 1, cost: 600, n: 1, d: 'Only during this event. It returns when the event comes round again.' },
  { id: 'copy', boss: 1, cost: 900, n: 2, need: 'card', d: 'A duplicate, for refining the first one.' },
  { id: 'ae', r: { ae: 5 }, cost: 70, n: 6 }, { id: 'chip', r: { items: { chip: 1 } }, cost: 260, n: 2 }, { id: 'code', r: { items: { code: 1 } }, cost: 220, n: 2 }, { id: 'codex', r: { items: { codex: 1 } }, cost: 240, n: 3 },
  { id: 'serum', r: { items: { serum: 1 } }, cost: 90, n: 5 }, { id: 'tome', r: { items: { tome: 3 } }, cost: 60, n: 10 }, { id: 'gold', r: { card: 'cocoon_gold' }, cost: 80, n: 6 }, { id: 'cr', r: { cr: 5000 }, cost: 30, n: 99 },
];
// event weeks follow the same Monday 00:00 UTC clock as the rankings
const evBlock = t => Math.floor((utcWeek(t) + 1) / EV_WEEKS);
const evDef = b => EVENTS[((b % EVENTS.length) + EVENTS.length) % EVENTS.length];
const evEnds = b => ((b + 1) * EV_WEEKS - 1) * 7 * 86400000 - 3 * 86400000;
const evLeftMs = t => evEnds(evBlock(t)) - (t == null ? Date.now() : t);
function evUnlocked() { return areaCleared(1); }
const EV_TOK_CR = 40;
function evState() {
  const b = evBlock();
  if (!S.ev || S.ev.b !== b) {
    const left = S.ev ? S.ev.tok : 0;
    S.ev = { b, tok: 0, st: [0, 0, 0, 0, 0], bt: [0, 0, 0, 0], shop: {}, seen: {} };
    if (left > 0) { S.cr += left * EV_TOK_CR; S.ev.paid = left; }
  }
  return S.ev;
}
function cleanEv(o) {
  if (!o || typeof o !== 'object' || !Number.isFinite(o.b)) return null;
  const nums = (a, n) => Array.from({ length: n }, (_, i) => clampInt(Array.isArray(a) ? a[i] : 0, 0, 1e6)), shop = {}, seen = {};
  for (const it of EV_SHOP) if (o.shop && o.shop[it.id]) shop[it.id] = clampInt(o.shop[it.id], 0, it.n);
  for (const k of ['intro', 'mid', 'boss', 'outro']) if (o.seen && o.seen[k]) seen[k] = 1;
  return { b: clampInt(o.b, 0, 1e6), tok: clampInt(o.tok, 0, 1e7), st: nums(o.st, 5), bt: nums(o.bt, 4), shop, seen };
}
// enemy level follows the campaign: the last Warden you beat is the yardstick
function evBase() { const n = AREAS.filter(a => areaCleared(a.id)).length; const a = AREAS[Math.max(0, n - 1)]; return { lv: a.bossLv, diff: a.diff || 1 }; }
const evStageLv = i => Math.max(4, Math.round(evBase().lv * (0.72 + 0.07 * i)));
const evBossLv = t => Math.max(6, Math.round(evBase().lv * EV_TIERS[t].k));
const evStageOpen = i => i === 0 || evState().st[i - 1] > 0;
const evBossOpen = t => evState().st[4] > 0 && (t === 0 || evState().bt[t - 1] > 0);
function evWaves(i) {
  const e = evDef(evState().b), lv = evStageLv(i), D = evBase().diff, one = (k, x) => Object.assign({ sp: k, lv: lv + rint(-1, 1), hpMul: D, atkMul: Math.sqrt(D) }, x);
  const w = [];
  for (let k = 0; k < (i < 2 ? 2 : 3); k++) w.push(Array.from({ length: k ? rint(2, 3) : 2 }, () => one(pick(e.pool))));
  w[w.length - 1] = [one(pick(e.pool)), one(e.elite[i], { lv: lv + 2, elite: true, title: '', hpMul: D * 2.1, atkMul: Math.sqrt(D) * 1.05, ai: ELITE_TRICKS[(i + e.id.length) % ELITE_TRICKS.length] })];
  return w;
}
function prepareEvent(o, allyId) {
  const st = evState(), e = evDef(st.b), cards = activeDeckCards(), boss = o.tier != null;
  if (!evUnlocked()) return { err: 'Clear Rust Harbor first.' };
  if (boss ? !evBossOpen(o.tier) : !evStageOpen(o.stage)) return { err: 'Clear the one before it first.' };
  if (!cards.length) return { err: 'Your active deck is empty.' };
  if (S.cards.length >= CARD_CAP) return { err: `Your archive is full (${CARD_CAP} cards).` };
  if (deckCost(S.decks[S.deck]) > deckCostMax()) return { err: 'Your deck is over the cost limit.' };
  const sta = boss ? EV_BOSS_STA : EV_STA;
  if (!spendStamina(sta)) return { err: `Not enough stamina. You need ${sta}.`, stamina: true };
  const ally = allyId ? ALLIES.find(a => a.id === allyId) : null;
  if (ally) { S.allyCd[ally.id] = Date.now() + ALLY_CD_MS; S.stats.allies++; }
  const D = evBase().diff;
  const waves = boss ? [[{ sp: pick(e.pool), lv: evBossLv(o.tier) - 3, minion: true, hpMul: D }, { sp: e.boss, lv: evBossLv(o.tier), boss: true, hpMul: EV_TIERS[o.tier].hp * Math.pow(D, 0.6), atkMul: EV_TIERS[o.tier].atk * Math.pow(D, 0.3) }]] : evWaves(o.stage);
  for (const w of waves) for (const x of w) markSeen(x.sp);
  const b = createBattle({ kind: 'event', title: boss ? `${SPECIES[e.boss].name} ${EV_TIERS[o.tier].n}` : `${e.n} · ${e.stages[o.stage]}`, cards, ally: ally ? allyCard(ally) : null, waves, spMax: maxSP(), support: supportList(ally && ally.id), bg: e.bg,
    meta: { ev: st.b, stage: boss ? null : o.stage, tier: boss ? o.tier : null, allyId: ally ? ally.id : null, stamina: sta, lv: boss ? evBossLv(o.tier) : evStageLv(o.stage) } });
  S.stats.battles++;
  saveGame();
  return { b };
}
// called from finishBattle after a win; fills in tokens and first-clear prizes
function finishEvent(b, out) {
  const st = evState(), m = b.meta;
  if (st.b !== m.ev) return;    // the event ended while the battle was running
  let tok;
  if (m.tier != null) {
    const T = EV_TIERS[m.tier]; tok = T.tok; out.first = !st.bt[m.tier]; st.bt[m.tier]++;
    if (out.first) { tok += T.tok; grant(T.first, out.rewards); }
    S.stats.events = (S.stats.events || 0) + 1;
  } else { tok = EV_STAGE_TOK[m.stage]; out.first = !st.st[m.stage]; st.st[m.stage]++; if (out.first) { tok += EV_FIRST_TOK; grant({ ae: 1 }, out.rewards); } }
  st.tok += tok; out.tok = tok;
}
function evBuy(id) {
  const st = evState(), e = evDef(st.b), it = EV_SHOP.find(x => x.id === id);
  if (!it) return { err: 'That is not on the shelf.' };
  if ((st.shop[id] || 0) >= it.n) return { err: 'Sold out.' };
  if (it.need && !st.shop[it.need]) return { err: 'Buy the first one before its duplicates.' };
  if (st.tok < it.cost) return { err: `You need ${it.cost} ${e.tok}s.` };
  if ((it.boss || (it.r && it.r.card)) && S.cards.length >= CARD_CAP) return { err: 'Your archive is full. Fuse or release some Wraiths first.' };
  st.tok -= it.cost;
  st.shop[id] = (st.shop[id] || 0) + 1;
  const out = grant(it.boss ? { card: e.boss } : it.r, []);
  saveGame();
  return { out };
}
