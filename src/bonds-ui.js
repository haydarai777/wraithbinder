/* ============================================================
   WRAITHBINDER — Bonds: shelf of personal stories, bond panel on the card sheet
   ============================================================ */
const bondNames = ['Stranger', 'Acquaintance', 'Companion', 'Friend', 'Confidant', 'Kin'];
const heartRow = l => `<span class="bd-hearts" aria-label="Bond ${l} of 5">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" class="${i <= l ? 'on' : ''}" aria-hidden="true">${GLYPH.heart}</svg>`).join('')}</span>`;
function bondChapters(sp) {
  const T = bondTale(sp);
  return `<div class="bd-chs">${T.ch.map((c, i) => { const open = chapterOpen(sp, i), read = chapterRead(sp, i); return `<button type="button" class="bd-ch ${open ? (read ? 'read' : 'new') : 'shut'}" data-act="bd-read" data-sp="${sp}" data-i="${i}" ${open ? '' : 'disabled'}>
    <span class="bd-n">${['I', 'II', 'III'][i]}</span><span class="stack" style="gap:1px;min-width:0"><b>${open ? esc(c.t) : 'Closed chapter'}</b><small class="muted">${open ? (read ? 'Read again' : 'New · ' + rewardText(BOND_PAY[i])) : 'Opens at bond ' + CHAPTER_LV[i]}</small></span></button>`; }).join('')}</div>`;
}
function bondSkillNote(sp) {
  const l = bondLv(sp), sk = SPECIES[sp].skill, up = AWAKEN[sk], t = tierOfLevel(l);
  const row = (need, txt) => `<small class="${l >= need ? 'on' : ''}">Bond ${need} · ${txt}</small>`;
  return `<div class="bd-ups"><b>${esc(SKILLS[sk].n)}${t === 3 ? ' ✦' : ''}</b>${row(2, 'power +10%')}${row(4, 'power +20%')}${row(5, 'awakens: ' + esc(up.d))}</div>`;
}
function bondBar(sp) {
  const r = bondRec(sp), p = r ? r.p : 0, l = bondLevel(p);
  return `<div class="bar exp bd-bar"><i style="width:${l >= 5 ? 100 : 100 * (p - BOND_LV[l]) / (BOND_LV[l + 1] - BOND_LV[l])}%"></i></div>`;
}
function bondPanel(sp) {
  const l = bondLv(sp), r = bondRec(sp), p = r ? r.p : 0, el = SPECIES[sp].el, have = S.items['cat_' + el] || 0;
  const today = r && r.d === todayKey() ? r.g : 0, can = l < 5 && today < BOND_GIFTS && have >= BOND_GIFT_COST;
  return `<div class="panel stack bd-panel" style="gap:8px"><div class="row spread"><b class="gp-h">Bond · ${bondNames[l]}</b>${heartRow(l)}</div>
    ${bondBar(sp)}<small class="muted">${l >= 5 ? 'Nothing left to prove.' : `${p}/${BOND_LV[l + 1]} to the next level. +${BOND_FIGHT} for every battle won together, +${BOND_FIGHT + BOND_LEAD} when it leads, +3 for every hour on patrol.`}</small>
    ${bondChapters(sp)}${bondSkillNote(sp)}
    ${l < 5 ? `<div class="row"><button type="button" class="btn small ${can ? 'primary' : ''}" data-act="bd-gift" data-sp="${sp}" ${can ? '' : 'disabled'}>Give a gift · ${BOND_GIFT_COST} ${elIcon(el)}</button><small class="muted">+${BOND_GIFT} · ${BOND_GIFTS - today} left today · you have ${have} ${esc(ITEMS['cat_' + el].n)}s</small></div>` : ''}</div>`;
}
function bondsTab() {
  const all = SPECIES_LIST.filter(s => canBond(s.key)), own = new Set(S.cards.map(c => c.sp));
  const list = all.sort((a, b) => (own.has(b.key) - own.has(a.key)) || bondLv(b.key) - bondLv(a.key) || a.no - b.no);
  return `<div class="sec-head"><h2>Bonds</h2><span class="eyebrow">${list.reduce((n, s) => n + [0, 1, 2].filter(i => chapterRead(s.key, i)).length, 0)}/${list.length * 3} chapters</span></div>
    <p class="muted" style="font-size:14px">Every Mythic Wraith has a story of its own. Fight beside it, send it on patrol or bring it gifts, and it will begin to talk.</p>
    <div class="bd-grid">${list.map(s => { const l = bondLv(s.key), mine = own.has(s.key), fresh = CHAPTER_LV.some((_, i) => chapterOpen(s.key, i) && !chapterRead(s.key, i)); return `<button type="button" class="bd-card ${mine || l ? '' : 'far'} el-${s.el}" data-act="bd-open" data-sp="${s.key}">
      ${artImg(s.key, { cls: 'px', alt: '' })}<b>${esc(s.name)}</b>${mine || l ? heartRow(l) : '<small class="muted">Not bound yet</small>'}${fresh ? '<i class="dot-badge"></i>' : ''}</button>`; }).join('')}</div>`;
}
function bondSheet(sp) {
  const s = SPECIES[sp], T = bondTale(sp);
  Modal.open(`<div class="ex-scene" style="background-image:linear-gradient(rgba(10,8,16,.1),rgba(10,8,16,.6)),url('${photoURL(T.scene) || ''}')">${artImg(sp, { cls: 'px ex-face', alt: s.name })}</div>
    <div><div class="eyebrow">${ELEMENTS[s.el].name} · ${PROF_NAME[s.prof]}</div><h2>${esc(s.name)}</h2><p class="flavor" style="margin:4px 0 0">${esc(s.flavor)}</p></div>
    ${S.cards.some(c => c.sp === sp) || bondLv(sp) ? bondPanel(sp) : `${bondSkillNote(sp)}<div class="panel stack" style="gap:4px"><div class="eyebrow">Where to get it</div>${speciesSources(s).map(x => `<small>${esc(x)}</small>`).join('')}</div>`}`, { cls: 'bd-modal', onClose: () => render() });
}
// a sheet that shows bond data is redrawn in place after a gift or a chapter
function bondRefresh(sp) {
  const b = Modal.body();
  if (!b) { render(); return; }
  const pn = b.querySelector('.bd-panel');
  if (pn) pn.outerHTML = bondPanel(sp);
}
function bondToasts(ups) {
  for (const u of ups) {
    const i = CHAPTER_LV.indexOf(u.lv);
    toast(`${SPECIES[u.sp].name} · Bond ${u.lv}. ${i >= 0 ? `Chapter ${['I', 'II', 'III'][i]} is open in Archive → Bonds.` : 'Its skill grows stronger.'}`, 'good');
  }
}
Object.assign(ACT, {
  'bd-open': el => { Sound.play('tap'); bondSheet(el.dataset.sp); },
  'bd-gift': el => {
    const sp = el.dataset.sp, r = bondGift(sp);
    if (r.err) { toast(r.err, 'bad'); Sound.play('error'); return; }
    Sound.play(r.ups.length ? 'levelup' : 'heal');
    if (r.ups.length) bondToasts(r.ups); else toast(`${SPECIES[sp].name} keeps it close.`, 'good');
    bondRefresh(sp);
  },
  'bd-read': async el => {
    const sp = el.dataset.sp, i = Number(el.dataset.i);
    if (!chapterOpen(sp, i)) return;
    const T = bondTale(sp);
    Sound.play('tap');
    await playStory([['sys', `${SPECIES[sp].name}, chapter ${['one', 'two', 'three'][i]}: “${T.ch[i].t}”`, null, { scene: T.scene, subject: [sp, 'calm'] }]].concat(T.ch[i].lines), { scene: T.scene });
    const r = readChapter(sp, i);
    if (r.first) {
      Sound.play('coin');
      toast('A story kept: ' + r.out.map(x => x.k === 'item' ? x.n + ' ' + ITEMS[x.id].n : fmt(x.n) + ' ' + CUR_NAME[x.k]).join(', ') + '.', 'good');
      if (i === 2) toast(`${SKILLS[SPECIES[sp].skill].n} has awakened. ${AWAKEN[SPECIES[sp].skill].d}`, 'good');
    }
    bondRefresh(sp); updateTopbar(); updateTabbar();
  },
});
