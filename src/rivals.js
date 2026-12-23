/* ============================================================
   WRAITHBINDER — Rival Ladder and Duel Codes (no DOM, no shared store: works offline)
   ============================================================ */
const LEAGUES = [
  { n: 'Copper League', lv: [6, 28], oc: 0, ench: 0, first: { ae: 2, cr: 1500 }, all: { ae: 8, items: { chip: 1, tome: 5 } }, turns: 15, hp: 1.1, atk: 1 },
  { n: 'Silver League', lv: [31, 50], oc: 0, ench: 5, first: { ae: 3, cr: 3000 }, all: { ae: 12, items: { code: 1, serum: 2 } }, turns: 16, hp: 1.22, atk: 1.05 },
  { n: 'Gold League', lv: [55, 80], oc: 1, ench: 15, first: { ae: 4, cr: 6000, items: { tome: 2 } }, all: { ae: 20, items: { codex: 2, chip: 1 } }, turns: 18, hp: 1.7, atk: 1.2 },
  { n: 'Mythic League', lv: [86, 116], oc: 2, ench: 35, first: { ae: 6, cr: 10000, items: { tome: 4 } }, all: { ae: 40, items: { chip: 3, codex: 2 } }, turns: 20, hp: 1.7, atk: 1.25 },
];
// per rival: one formation, an opening line and a parting line for each league, and one line for when they win.
// The four openings tell a small story of their own.
const RIVALS = [
  { id: 'rake', bg: 'metro', t: [['mossboar', 'vinecreeper', 'sproutling'], ['mantisronin', 'thornback', 'bramblesprite', 'vinecreeper', 'mycelmoth'], ['verdantshogun', 'eldertreant', 'sylvanmatron', 'garudaprime', 'octorig'], ['lumenmantis', 'blightweaver', 'mossbacktitan', 'yggdra', 'thornmane']],
    pre: [['smirk', 'A duel, Binder? I charge for lessons. First one is free, because the second one always sells.'], ['happy', 'Word got around that you beat me. Do you know what that did to my prices? They went UP. Again!'], ['determined', 'Confession. My Shogun was never merchandise. I tell people it is for sale and then I refuse every offer.'], ['relieved', 'My cart is empty today. I gave the stock to the eastern camp. If you repeat that, I will deny it at a very reasonable rate.']],
    win: [['grin', 'Lovely. I had credits on you. Do not look at me like that.'], ['surprised', 'You cut straight through it. I will tell people it was a demonstration.'], ['happy', 'She bowed to you. She has never bowed to a customer.'], ['happy', 'No charge, Binder. Never was. Tell no one.']],
    lose: ['smirk', 'Refunds are at the discretion of the winner. That is me.'] },
  { id: 'kestrel', bg: 'harbor', t: [['sunfeather', 'bonecrow', 'smogbat'], ['sunfeather', 'luxsprite', 'gildsentinel', 'palesphinx', 'staticimp'], ['garudaprime', 'archonlumen', 'ignisseraph', 'eldertreant', 'verdantshogun'], ['solargryphon', 'solphoenix', 'sunaegis', 'auroraqilin', 'riptidedrake']],
    pre: [['grin', 'Okay so I have never actually won one of these but I am VERY fast and that has to count for something!'], ['determined', 'I practised. On crabs. The crabs were not impressed but I think they were learning.'], ['worried', 'Truth is I run because if I stop I start thinking about who used to fly next to me. So. Let us not stop.'], ['happy', 'Got a second pair of goggles. Been carrying them for years. After this I am giving them to someone who needs them.']],
    win: [['surprised', 'That was so quick! I am not even mad! I am a little mad!'], ['grin', 'I saw it coming this time! I just could not do anything about it! Progress!'], ['relieved', 'You kept up. Nobody keeps up. Thanks, Binder.'], ['happy', 'They are for you. The goggles. Do not make it weird. Okay, I made it weird.']],
    lose: ['surprised', 'Wait, did I win? Can somebody check? CAN SOMEBODY WRITE THIS DOWN?'] },
  { id: 'ox', bg: 'metro', t: [['mossboar', 'fungaltoad', 'thornback', 'sproutling'], ['thornback', 'briarbehemoth', 'mantisronin', 'thorndryad', 'mycelempress'], ['eldertreant', 'sylvanmatron', 'verdantshogun', 'octorig', 'pyrecerberus'], ['mossbacktitan', 'thornmane', 'yggdra', 'emeraldwyrm', 'blightweaver']],
    pre: [['neutral', 'Fight. Good. Talking is over.'], ['neutral', 'Tunnel held all winter. Had time to train. You should worry.'], ['tired', 'Lost two diggers this month. Trained instead of sleeping. Come on.'], ['relieved', 'Green Line runs tomorrow. First train in thirty-one years. Want you on it. First, this.']],
    win: [['happy', 'Hm. Solid.'], ['smirk', 'Wall broke. Will build a thicker one.'], ['relieved', 'Good. Tired now. Good tired.'], ['happy', 'Platform zero. Seven o’clock. Do not be late. Trains are never late.']],
    lose: ['neutral', 'Foundation was bad. Yours, not mine. Start lower.'] },
  { id: 'lantern', bg: 'cathedral', t: [['polyp', 'reefbell', 'rustcrab', 'tidenymph'], ['abyssbloom', 'reefbell', 'ironhermit', 'tidesiren', 'glacierserp'], ['maelstromdiva', 'octorig', 'sylvanmatron', 'eldertreant', 'archonlumen'], ['pearloracle', 'oceanwarden', 'inkdeep', 'leviathan', 'riptidedrake']],
    pre: [['neutral', 'House rules. Anyone who bleeds helps me clean the floor afterwards.'], ['tired', 'I treated nine Wraiths this week. Four of them were yours. I would like that number to go down, so let us see your guard.'], ['worried', 'People think healers do not hit hard. People have never seen what I do to an infection.'], ['relieved', 'The clinic has a second doctor now. I taught her everything. I have an entire evening off and I chose to spend it on this.']],
    win: [['relieved', 'Clean work. Nothing broken that I cannot set.'], ['happy', 'Better. You covered your left side. I noticed.'], ['smirk', 'I will want that technique written down. For medical reasons.'], ['happy', 'Best evening I have had in years. I am going to sleep for eleven hours. Do not get hurt.']],
    lose: ['neutral', 'Sit down. Drink this. Then tell me what you thought was going to happen.'] },
  { id: 'moth', bg: 'causeway', t: [['shademote', 'graverat', 'hollowhusk', 'gloomwraith'], ['gloomwraith', 'nightrevenant', 'widowmatri', 'boneknight', 'abyssbloom'], ['voiddrake', 'dreadpaladin', 'maelstromdiva', 'sylvanmatron', 'eldertreant'], ['veiledrequiem', 'nocturnequeen', 'ossuarycolossus', 'moonfang', 'eclipsewyrm']],
    pre: [['neutral', 'I do not sing any more. My Wraiths do not mind the quiet. Neither should you.'], ['sad', 'There were forty of us in the choir. I still count the seats when I walk into a room.'], ['worried', 'Last night I caught myself humming. It was the high part. I stopped. I am not sure why I stopped.'], ['determined', 'I am going to sing the whole piece tonight, on the causeway, where they can hear it. Fight me first. I need steady hands.']],
    win: [['neutral', 'You fight in rhythm. Did you know?'], ['relieved', 'For a moment I forgot to count.'], ['surprised', 'You were humming too. Do not deny it.'], ['happy', 'Come and listen. Sit in the front. I would like one seat to be taken.']],
    lose: ['neutral', 'You rushed the ending. Everyone does.'] },
  { id: 'vesper', bg: 'spire', t: [['sentrydrone', 'halomite', 'lampbeetle', 'luxsprite', 'staticimp'], ['gildsentinel', 'prismangel', 'palesphinx', 'staticimp', 'sunfeather'], ['archonlumen', 'garudaprime', 'ignisseraph', 'eldertreant', 'voiddrake'], ['solarchon', 'sunaegis', 'lumenmantis', 'auroraqilin', 'solargryphon']],
    pre: [['smirk', 'Security evaluation. Do try to look like a threat.'], ['neutral', 'I read your file. It was very short. Somebody had removed the interesting pages, and the signature on the form was mine.'], ['worried', 'My badge opened the Core door that night. I have spent thirty-one years arranging the facts so that it was not me.'], ['determined', 'It was me. I opened the door because something behind it asked politely. I am done pretending. Now hit me like you mean it.']],
    win: [['grin', 'Clearance granted. Provisionally.'], ['surprised', 'That is going in the file. In ink.'], ['sad', 'Thank you for not asking me about it. You looked like you wanted to.'], ['relieved', 'I resigned today. There was nobody to hand the letter to, so I am handing it to you.']],
    lose: ['smirk', 'Access denied. You may appeal in writing.'] },
  { id: 'silt', bg: 'necropolis', t: [['ashpup', 'scorchjackal', 'cinderling', 'slagborn', 'smogbat'], ['brimwarg', 'scorchjackal', 'foundrycol', 'infernorev', 'salamandrix'], ['pyrecerberus', 'calderawyrm', 'ignisseraph', 'dreadpaladin', 'eldertreant'], ['magmasov', 'hearthmatron', 'sulfurbasilisk', 'emberbulwark', 'moonfang']],
    pre: [['grin', 'Loser carries the shovel. I have a very heavy shovel.'], ['neutral', 'My brother taught me this formation. He always put the dog in front. “Dogs know,” he said.'], ['surprised', 'Somebody left a tin of peaches at my tent. Only one person ever knew I like peaches.'], ['worried', 'There is a husk that walks the east wall at dusk. Red scarf. It waves. I have not gone up there yet. Fight me so I stop shaking.']],
    win: [['happy', 'Fine, fine, I will carry it. It is my shovel anyway.'], ['relieved', 'He would have liked you. He liked people who hit back.'], ['smirk', 'You get half the peaches. Half! Put that down, that is more than half.'], ['happy', 'I went up. He does not talk any more. He remembered the dog, though. He remembered the dog.']],
    lose: ['grin', 'Shovel is over there. Mind your back.'] },
  { id: 'juno', bg: 'hub', t: [['tidenymph', 'scorchjackal', 'bramblesprite', 'luxsprite', 'gloomwraith'], ['tidesiren', 'brimwarg', 'thorndryad', 'gildsentinel', 'nightrevenant'], ['maelstromdiva', 'pyrecerberus', 'eldertreant', 'archonlumen', 'dreadpaladin'], ['leviathan', 'magmasov', 'mossbacktitan', 'auroraqilin', 'nocturnequeen']],
    pre: [['happy', 'You climbed past everyone I have. One of each element, one of each temper. That is how you run a network.'], ['determined', 'I assign the missions, Binder. Now and then I like to remind people that I used to run them.'], ['tired', 'Eleven years on this frequency. I know everyone’s voice. Some days I leave a channel open just in case one comes back.'], ['relieved', 'We counted this morning. Four thousand people, twelve camps, one train. We are not a network of survivors any more. We are a city.']],
    win: [['happy', 'Good. Now I do not have to worry about you. I will anyway.'], ['smirk', 'Not a word of this on the open channel.'], ['relieved', 'I closed the empty channels tonight. All but one. That one is yours.'], ['happy', 'A city needs someone who comes when it calls. I am not asking. I am saying thank you.']],
    lose: ['neutral', 'Regroup, breathe, go again. That is an order, and also a hug.'] },
];
const RIVAL_LAST = { id: 'echo', bg: 'core', lv: 120, oc: 5, ench: 60, turns: 24, hp: 1.7, atk: 1.3, t: ['axiom', 'nocturnequeen', 'pearloracle', 'sunaegis', 'solphoenix'], first: { ae: 60, items: { chip: 3, codex: 3, code: 2 } },
  pre: ['warm', 'There is one more name on the ladder, Binder. I kept every formation you ever fought beside, and I learned from all of them. I would like to know whether I may stand with you, or only watch.'],
  win: ['playful', 'I calculated a nineteen percent chance of that. It was the nicest nineteen percent of my life. You do not need a custodian any more. I would like to stay anyway.'], lose: ['warm', 'Again, whenever you like. I have thirty-one years of patience and nowhere better to be.'] };
const RUNGS = LEAGUES.length * RIVALS.length + 1;
const RIVAL_DAILY = 3;                  // rematches that pay each day
const DUEL_KEEP = 10;

function rivalUnlocked() { return areaCleared(1); }
function rivState() {
  if (!S.riv) S.riv = { n: 0, w: 0, l: 0, day: '', dn: 0, duels: [] };
  return S.riv;
}
function cleanRiv(o) {
  if (!o || typeof o !== 'object') return null;
  return { n: clampInt(o.n, 0, RUNGS), w: clampInt(o.w, 0, 1e9), l: clampInt(o.l, 0, 1e9), day: String(o.day || ''), dn: clampInt(o.dn, 0, 1e6),
    duels: (Array.isArray(o.duels) ? o.duels : []).filter(d => d && typeof d.code === 'string' && !readDuelCode(d.code).err).slice(0, DUEL_KEEP).map(d => ({ code: d.code, w: clampInt(d.w, 0, 1e6), l: clampInt(d.l, 0, 1e6), t: clampInt(d.t, 0, 1e14) })) };
}
// rung 0..32 -> who stands there and with what
function rivalAt(i) {
  if (i >= RUNGS - 1) {
    const R = RIVAL_LAST;
    return { i: RUNGS - 1, who: 'echo', lg: 4, league: "The Custodian's Test", bg: R.bg, lv: R.lv, cards: R.t.map(sp => rivalCard(sp, R.lv, R.oc, R.ench)), pre: R.pre, win: R.win, lose: R.lose, first: R.first, turns: R.turns, hp: R.hp, atk: R.atk };
  }
  const lg = Math.floor(i / RIVALS.length), k = i % RIVALS.length, L = LEAGUES[lg], R = RIVALS[k];
  const lv = Math.round(L.lv[0] + (L.lv[1] - L.lv[0]) * k / (RIVALS.length - 1));
  const first = Object.assign({}, L.first);
  return { i, who: R.id, lg, league: L.n, bg: R.bg, lv, cards: R.t[lg].map(sp => rivalCard(sp, lv, L.oc, L.ench)), pre: R.pre[lg], win: R.win[lg], lose: R.lose, first, all: k === RIVALS.length - 1 ? L.all : null, turns: L.turns, hp: L.hp, atk: L.atk };
}
// rivals have no skill gauge to spend, so higher leagues bring tougher Wraiths instead (calibrated in test/rivals.js)
const rivalWave = R => enemyFormation(R.cards).map(e => Object.assign(e, { hpMul: R.hp, atkMul: R.atk }));
const rivalCard = (sp, lv, oc, ench) => ({ sp, lv: Math.min(lv, RAR[SPECIES[sp].r].maxLv), oc, ench });
function prepareRival(i) {
  const st = rivState();
  if (i > st.n || i < 0 || i >= RUNGS) return { err: 'Beat the rival before this one first.' };
  const cards = activeDeckCards();
  if (!cards.length) return { err: 'Your active deck is empty.' };
  if (deckCost(S.decks[S.deck]) > deckCostMax()) return { err: 'Your deck is over the cost limit.' };
  const R = rivalAt(i);
  for (const c of R.cards) markSeen(c.sp);
  const b = createBattle({ kind: 'rival', title: `${R.league} · ${SPEAKERS[R.who].n}`, cards, waves: [rivalWave(R)], spMax: maxSP(), support: [], turnLimit: R.turns, bg: R.bg, meta: { rung: i, who: R.who } });
  S.stats.battles++;
  saveGame();
  return { b };
}
function finishRival(b, out) {
  const st = rivState(), i = b.meta.rung, R = rivalAt(i);
  out.win = b.over === 'win';
  out.rung = i;
  if (!out.win) { st.l++; grant({ cr: 200 + R.lv * 5 }, out.rewards); saveGame(); return out; }
  st.w++; S.stats.wins++;
  const today = todayKey();
  if (st.day !== today) { st.day = today; st.dn = 0; }
  if (i === st.n) {
    st.n++; out.first = true;
    S.stats.rivals = st.n;
    grant(R.first, out.rewards);
    if (R.all) { grant(R.all, out.rewards); out.leagueDone = R.league; }
  } else if (st.dn < RIVAL_DAILY) { st.dn++; grant({ cr: 600 + R.lv * 30, bp: 60, items: { tome: 1 } }, out.rewards); }
  else grant({ cr: 300 }, out.rewards);
  saveGame();
  return out;
}

/* ---------- Duel Codes ----------
   A formation as a short text: WBD.<base64url of [version, name, cards]>.<checksum>. Anything pasted here is
   somebody else's input: it is parsed, clamped to legal cards and never trusted beyond that. */
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
const duelSum = s => (hashStr('duel' + s) % 46656).toString(36).padStart(3, '0');
function makeDuelCode(cards, name) {
  const list = cards.filter(c => c && !SPECIES[c.sp].fod).slice(0, 5).map(c => {
    const p = packCard(c), a = [SPECIES[p.sp].no, p.lv, p.oc, p.ench, p.ld || 0, p.b || 0];
    while (a.length > 2 && !a[a.length - 1]) a.pop();
    return a;
  });
  if (!list.length) return '';
  const body = b64u(JSON.stringify([1, cleanName(name), list]));
  return `WBD.${body}.${duelSum(body)}`;
}
function readDuelCode(text) {
  const m = String(text == null ? '' : text).slice(0, 4000).replace(/\s+/g, '').match(/WBD\.([A-Za-z0-9_-]{8,900})\.([0-9a-z]{3})/);
  if (!m) return { err: 'No duel code found in that text. It starts with WBD.' };
  if (duelSum(m[1]) !== m[2]) return { err: 'That code is damaged. Copy it again in full.' };
  try {
    const o = JSON.parse(unb64u(m[1]));
    if (!Array.isArray(o) || o[0] !== 1 || !Array.isArray(o[2])) return { err: 'That code is from a newer version of the game. Reload the page and try again.' };
    const cards = o[2].slice(0, 5).map(a => { const s = Array.isArray(a) && SPECIES_LIST[clampInt(a[0], 0, 1e6) - 1]; return s ? cleanCard({ sp: s.key, lv: a[1], oc: a[2], ench: a[3], ld: a[4] || undefined, b: a[5] }) : null; }).filter(Boolean);
    if (!cards.length) return { err: 'That code holds no Wraiths this version knows.' };
    return { code: m[0], name: cleanName(o[1]), cards, pow: teamPower(cards) };
  } catch (e) { return { err: 'That code is damaged. Copy it again in full.' }; }
}
function prepareDuel(code, equal) {
  const d = readDuelCode(code);
  if (d.err) return d;
  let cards = activeDeckCards(), foe = d.cards;
  if (!cards.length) return { err: 'Your active deck is empty.' };
  if (deckCost(S.decks[S.deck]) > deckCostMax()) return { err: 'Your deck is over the cost limit.' };
  if (equal) { cards = cards.map((c, i) => Object.assign(normCard(c.sp, i), { uid: c.uid })); foe = foe.map((c, i) => normCard(c.sp, i)); }
  const st = rivState(), old = st.duels.find(q => q.code === d.code);
  st.duels = [old || { code: d.code, w: 0, l: 0, t: 0 }].concat(st.duels.filter(q => q !== old)).slice(0, DUEL_KEEP);
  st.duels[0].t = Date.now();
  for (const c of foe) markSeen(c.sp);
  const b = createBattle({ kind: 'duel', title: `Duel · ${d.name}${equal ? ' · equal footing' : ''}`, cards, waves: [enemyFormation(foe)], spMax: equal ? ARENA_SP : maxSP(), support: [], turnLimit: 20, bg: 'spire', meta: { duel: d.code, name: d.name, equal: !!equal } });
  S.stats.battles++;
  saveGame();
  return { b };
}
function finishDuel(b, out) {
  const e = rivState().duels.find(q => q.code === b.meta.duel);
  out.win = b.over === 'win';
  if (e) { if (out.win) e.w++; else e.l++; }
  if (out.win) S.stats.wins++;
  saveGame();
  return out;
}
