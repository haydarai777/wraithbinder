/* ============================================================
   WRAITHBINDER — Patrols: spare Wraiths go out for a few hours and bring materials home (no DOM)
   ============================================================ */
const PATROL_MEMBERS = 3;
const PATROL_KINDS = {
  scout:  { n: 'Scouting Run', d: 'Walk the perimeter and trade with the camps on the way.', h: [1, 3], r: (a, h) => ({ cr: h * (350 + a * 140), bp: h * 30 }) },
  sweep:  { n: 'Catalyst Sweep', d: 'Pick through the vault spill for evolution catalysts.', h: [1, 3], r: (a, h, el) => ({ items: { ['cat_' + el]: h === 1 ? 1 : 3 }, cr: h * 120 }) },
  nest:   { n: 'Cocoon Recovery', d: 'Bring sleeping Cocoons home before something eats them.', h: [3, 8], r: (a, h, el) => ({ coc: { el, n: h === 3 ? 2 : 5 } }) },
  pages:  { n: 'Page Hunt', d: 'Loose Myth Tomes drift out of the Sunken Library after rain.', h: [3, 8], r: (a, h) => ({ items: { tome: (h === 3 ? 2 : 5) + (a >= 6 ? 1 : 0) } }) },
  cold:   { n: 'Cold Chain', d: 'Carry Mutagen Serum between clinics without letting it warm up.', h: [8], r: a => ({ items: { serum: a >= 5 ? 2 : 1 }, cr: 1500 }) },
  signal: { n: 'Signal Trace', d: 'Follow a faint Aether trace to wherever it is coming from.', h: [8], r: a => ({ ae: a >= 6 ? 3 : 2, bp: 80 }) },
};
const PATROL_TITLES = {
  1: ['the Long Pier', 'the crane yard', 'the tide market'], 2: ['the Green Line', 'Fern Tunnels', 'Platform Zero'], 3: ['the slag gate', 'Kiln Row', 'the cooling ponds'], 4: ['the flooded nave', 'the bell tower', 'the undercroft'],
  5: ['the mirror lobby', 'the solar garden', 'the crown deck'], 6: ['the Gate of Names', 'the bone market', 'the hall of husks'], 7: ['the sequence gate', 'the myth vats', 'the chimera floor'], 8: ['the broken tollgate', 'the whale road', 'the salt arches'],
  9: ['the canopy road', 'the ronin grove', 'the walking wood'], 10: ['the cinder steps', 'the glassfield', 'the kennels'], 11: ['the uplink plaza', 'the orbit archive', 'the mirror dome'], 12: ['the dusk stair', 'the corona bridge', 'the brood hollow'],
};
// {A} leads the patrol, {B} is another member (or {A} again when alone)
const POSTCARDS = [
  '{A} found a vending machine that still works. {A} and the vending machine are now friends.', '{B} insists the footprints were huge. {A} insists they were {B}’s own footprints.', 'It rained the whole way. {A} says this is the best day of the year.',
  '{A} refused to cross the bridge. The bridge fell down an hour later. {A} has been unbearable since.', 'We met a child who asked if {A} bites. {A} looked very hurt. {A} does bite.', '{B} carried everything. {A} carried the conversation.',
  'Nothing to report. {A} would like it noted that nothing was reported extremely well.', '{A} stopped to look at the sea for an hour. Nobody hurried it.', 'There was a piano in the street. {B} sat on it. It was, briefly, music.',
  '{A} buried something and will not say what. The map now has an X on it.', 'A camp gave us soup. {B} fell into the soup. The camp gave us more soup.', '{A} keeps pointing north. We checked. There is only north there.',
  'Three husks waved from a bus stop. {A} waved back. The bus did not come.', '{B} learned a new word today. It is not a word we can print.', 'We followed the light. It was {A}. It had been {A} the whole time.',
  'Somebody painted a mural of the old city. {A} added a paw. It looks better now.', '{A} and {B} are not speaking. It is about a hat.', 'The radio played one song, all night, very quietly. {A} knew the words.',
  '{B} slept through the danger. {A} says there was danger. {B} would like proof.', 'We found a wall of names. {A} read every one of them. Then we came home.', '{A} raced a train. There are no trains on that line. {A} came second.',
  'A scavenger tried to buy {B}. {A} asked how much. {B} heard.', 'The stars were out. {B} counted them. {B} got to nine and started again, happier.', '{A} brought you a stone. It is a very ordinary stone. Please say something nice about it.',
];
function patrolUnlocked() { return areaCleared(1); }
function patrolSlots() { return areaCleared(7) ? 4 : areaCleared(4) ? 3 : 2; }
function patrolState() {
  const day = todayKey();
  if (!S.patrol) S.patrol = { day, used: {}, act: [], n: 0 };
  if (S.patrol.day !== day) { S.patrol.day = day; S.patrol.used = {}; }
  return S.patrol;
}
function cleanPatrol(p, cards) {
  if (!p || typeof p !== 'object') return null;
  const uids = new Set(cards.map(c => c.uid)), taken = new Set();
  const act = (Array.isArray(p.act) ? p.act : []).slice(0, 6).map(a => {
    if (!a || !ownKey(PATROL_KINDS, a.kind) || !AREAS.some(x => x.id === a.a) || !EL_KEYS.includes(a.el) || !Number.isFinite(a.end) || !Array.isArray(a.cards)) return null;
    const list = [...new Set(a.cards)].filter(u => uids.has(u) && !taken.has(u)).slice(0, PATROL_MEMBERS);
    if (!list.length) return null;
    list.forEach(u => taken.add(u));
    const h = PATROL_KINDS[a.kind].h.includes(a.h) ? a.h : PATROL_KINDS[a.kind].h[0];
    return { id: String(a.id), kind: a.kind, a: a.a, el: a.el, h, t: String(a.t || ''), cards: list, end: Math.min(a.end, Date.now() + h * 3600000), yld: clampInt(a.yld, 50, 150) };
  }).filter(Boolean);
  const used = {};
  for (const k in p.used || {}) if (/^[\w-]{1,40}$/.test(k) && k !== '__proto__') used[k] = 1;
  return { day: String(p.day || ''), used, act, n: clampInt(p.n, 0, 1e7) };
}
const onPatrol = uid => !!(S.patrol && S.patrol.act.some(a => a.cards.includes(uid)));
// today's six missions: seeded by the day, drawn from the sectors the player has cleared
function patrolOffers() {
  const st = patrolState(), R = mulberry32(hashStr('patrol' + st.day));
  const areas = AREAS.filter(a => areaCleared(a.id));
  if (!areas.length) return [];
  const kinds = Object.keys(PATROL_KINDS).sort(() => R() - 0.5), roles = ['tank', 'atk', 'psi', 'sup', 'deb'];
  return Array.from({ length: 6 }, (_, i) => {
    const kind = kinds[i % kinds.length], K = PATROL_KINDS[kind], ar = areas[Math.floor(R() * areas.length)];
    const el = ar.id === 7 ? EL_KEYS[Math.floor(R() * 5)] : ar.el, h = K.h[Math.floor(R() * K.h.length)];
    const place = PATROL_TITLES[ar.id][Math.floor(R() * 3)], role = roles[Math.floor(R() * (areas.length > 2 ? 5 : 4))];
    const id = st.day + '-' + i;
    return { id, kind, a: ar.id, el, h, role, t: `${K.n}: ${place}`, r: K.r(ar.id, h, el), used: !!st.used[id] };
  });
}
function patrolSpares() { return S.cards.filter(c => !SPECIES[c.sp].fod && !inAnyDeck(c.uid) && !onPatrol(c.uid)); }
const patrolFit = (o, c) => 10 + (SPECIES[c.sp].el === o.el ? 13 : 0) + (SPECIES[c.sp].prof === o.role ? 9 : 0) + SPECIES[c.sp].r;
function patrolYield(o, cards) { return cards.length ? Math.min(150, 50 + cards.reduce((t, c) => t + patrolFit(o, c), 0)) : 0; }
// the best three spare cards for a mission; among equals the lowest level goes, since patrols teach
function patrolSuggest(o) {
  return patrolSpares().sort((a, b) => patrolFit(o, b) - patrolFit(o, a) || a.lv - b.lv).slice(0, PATROL_MEMBERS);
}
function patrolReward(r, yld) {
  const k = yld / 100, out = {};
  for (const c of ['cr', 'bp', 'ae']) if (r[c]) out[c] = Math.max(1, Math.round(r[c] * k));
  if (r.items) { out.items = {}; for (const i in r.items) out.items[i] = Math.max(1, Math.round(r.items[i] * k)); }
  if (r.coc) out.coc = { el: r.coc.el, n: Math.max(1, Math.round(r.coc.n * k)) };
  return out;
}
const patrolExp = (a, h, yld) => Math.round(h * (110 + 35 * a) * yld / 100);
function patrolSend(id, uids) {
  const st = patrolState(), o = patrolOffers().find(x => x.id === id);
  if (!o || o.used) return { err: 'That mission is no longer on the board.' };
  if (st.act.length >= patrolSlots()) return { err: `Only ${patrolSlots()} patrols can be out at the same time.` };
  const list = [...new Set(uids)].map(cardByUid).filter(c => c && !SPECIES[c.sp].fod && !inAnyDeck(c.uid) && !onPatrol(c.uid)).slice(0, PATROL_MEMBERS);
  if (!list.length) return { err: 'Choose at least one Wraith that is not in a formation.' };
  const p = { id, kind: o.kind, a: o.a, el: o.el, h: o.h, t: o.t, cards: list.map(c => c.uid), end: Date.now() + o.h * 3600000, yld: patrolYield(o, list) };
  st.act.push(p);
  st.used[id] = 1;
  saveGame();
  return { p };
}
const patrolDone = p => Date.now() >= p.end;
function patrolReady() { return S.patrol ? S.patrol.act.filter(patrolDone).length : 0; }
function patrolClaim(id) {
  const st = patrolState(), i = st.act.findIndex(p => p.id === id);
  if (i < 0) return { err: 'That patrol is already home.' };
  const p = st.act[i];
  if (!patrolDone(p)) return { err: 'They are still out there.' };
  const cards = p.cards.map(cardByUid).filter(Boolean);
  st.act.splice(i, 1);
  st.n++;
  S.stats.patrols = (S.stats.patrols || 0) + 1;
  const r = patrolReward(PATROL_KINDS[p.kind].r(p.a, p.h, p.el), p.yld), out = { rewards: [], exp: [], cards: [], p, yld: p.yld };
  if (r.coc) for (let k = 0; k < r.coc.n; k++) { const b = bindCard(rnd() < 0.08 ? 'cocoon_gold' : 'cocoon_' + r.coc.el, 1, out); if (b) out.cards.push(b); }
  grant(r, out.rewards);
  const xp = patrolExp(p.a, p.h, p.yld);
  for (const c of cards) { const e = addExpToCard(c, xp); out.exp.push({ uid: c.uid, ...e }); }
  const ups = [];
  for (const c of cards) bondAdd(c.sp, p.h * 3, ups);
  if (ups.length) out.bond = ups;
  const nm = c => (c ? SPECIES[c.sp].name : 'The patrol'), A = nm(cards[0]), B = nm(cards[1] || cards[0]);
  let line = POSTCARDS[hashStr(p.id + p.end) % POSTCARDS.length];
  if (cards.length < 2 && line.includes('{B}')) line = POSTCARDS.filter(x => !x.includes('{B}'))[hashStr(p.id) % POSTCARDS.filter(x => !x.includes('{B}')).length];
  out.card = line.replace(/\{A\}/g, A).replace(/\{B\}/g, B);
  saveGame();
  return out;
}
