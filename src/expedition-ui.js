/* ============================================================
   WRAITHBINDER — Expedition screens: team, map, relic choices, encounters
   ============================================================ */
const GLYPH = {
  blade: '<path d="M14 4l6-1-1 6L9 19l-4-4z"/><path d="M4 13l7 7M3 21l3-3"/>', eye: '<path d="M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7s-7-2-10-7z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  shield: ICON.shield, heart: '<path d="M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5c0 3-2 6.5-9 11.5z"/>', bolt: ICON.bolt, arrow: '<path d="M4 20L20 4M11 4h9v9"/><path d="M4 12v8h8"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4M12 3v2"/>', flame: '<path d="M12 2c1.5 4 6 6.5 6 12a6 6 0 0 1-12 0c0-2.5 1.2-4 2.5-5.5.3 1.7 1 2.5 2 2.5C10.5 8 10 5 12 2z"/>', target: ICON.target,
  star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>', anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13c0 5 3.5 8 7 8s7-3 7-8M8 11h8"/>',
  spiral: '<path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1-4 6 8 8 0 0 1 8-10"/>', note: '<circle cx="7" cy="18" r="2.5" fill="currentColor"/><circle cx="17" cy="16" r="2.5" fill="currentColor"/><path d="M9.5 18V6l10-2v12"/>',
  fist: '<path d="M5 11V8a2 2 0 0 1 4 0V6.5a2 2 0 0 1 4 0V7a2 2 0 0 1 4 0v1a2 2 0 0 1 3 1.8V13c0 4-3 7-7 7h-2c-3.5 0-6-2.5-6-6z"/><path d="M9 8v4M13 7v5M17 8v4"/>', umbrella: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 3v0M12 12v7a2 2 0 0 1-4 0"/>',
  drop: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>', thorn: '<path d="M4 20C8 12 12 8 20 4M8 14l-4-2M11 11L9 6M14 9l4 3M10 16l4 3"/>', flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
  skull: ICON.skull, compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/>', mask: '<path d="M4 6c5-2 11-2 16 0v5c0 5-4 9-8 10-4-1-8-5-8-10z"/><path d="M7.5 11c1-1 2.5-1 3.5 0M13 11c1-1 2.5-1 3.5 0M9.5 16h5"/>',
  drum: '<ellipse cx="12" cy="8" rx="8" ry="3.5"/><path d="M4 8v8c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5V8M7 11l2 8M17 11l-2 8"/>', cup: '<path d="M6 4h12v5a6 6 0 0 1-12 0z"/><path d="M12 15v4M8 21h8M18 6h2.5c0 3-1 4.5-3 5M6 6H3.5c0 3 1 4.5 3 5"/>',
  mirror: '<ellipse cx="12" cy="9" rx="6" ry="7"/><path d="M12 16v5M9 21h6M9.5 7l3-3M9.5 11l5-5"/>', lamp: '<path d="M8 8h8l2 10H6z"/><path d="M9 8a3 3 0 0 1 6 0M12 3v2M5 21h14M12 12v3"/>', flag: '<path d="M5 21V4c5-2 8 2 14 0v10c-6 2-9-2-14 0"/>',
  quill: '<path d="M20 3C12 4 7 9 6 17l-2 4 4-2c8-1 12-7 12-16z"/><path d="M8 17l6-7"/>', crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>', die: '<path d="M12 2l9 5v10l-9 5-9-5V7z"/><circle cx="12" cy="7.5" r="1.2" fill="currentColor"/><circle cx="7.5" cy="13" r="1.2" fill="currentColor"/><circle cx="16.5" cy="13" r="1.2" fill="currentColor"/><path d="M3 7l9 5 9-5M12 12v10"/>',
};
const relicIcon = (id, cls) => { const r = RELICS[id]; return `<span class="rl-ic q${r.r} ${r.curse ? 'curse' : ''} ${cls || ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPH[r.g] || ''}</svg></span>`; };
const relicText = id => modText(RELICS[id]);
function relicRow(id, right) {
  const r = RELICS[id];
  return `<div class="rl-row">${relicIcon(id)}<div class="stack" style="gap:1px;min-width:0"><b>${esc(r.n)}</b><small>${esc(relicText(id))}</small><small class="muted rl-f">${esc(r.f)}</small></div>${right || ''}</div>`;
}
const EX = { team: null, el: null, th: null, busy: false, lastRes: null };
const pctHp = v => Math.max(1, Math.round(v * 100));
function weekLeftText() { const l = utcWeekLeftMs(); return `${Math.floor(l / 86400000)}d ${Math.floor(l / 3600000) % 24}h`; }
function expTile() {
  const x = expState();
  return x.run ? `Floor ${x.run.f}/${EXP_FLOORS} · ${pctHp(x.run.hp)}% HP · continue` : x.best ? `Best this week ${fmt(x.best)} · ${esc(expRule(x.wk).n)}` : `New map: ${esc(expRule(x.wk).n)}. Every Wraith fights at one level.`;
}

/* ---------- map ---------- */
const EX_STEP = 76;
function expMapHTML(wk, run) {
  const m = expMap(wk), H = EXP_FLOORS * EX_STEP + 40;
  const y = f => H - 46 - (f - 1) * EX_STEP;
  const jit = n => ((hashStr(n.f + ':' + n.l + ':' + wk) % 9) - 4) * 0.7;
  const px = n => 12.5 + 25 * n.l + (n.k === 'boss' ? 0 : jit(n));
  const next = run && !expBusy(run) ? expNext(run) : run ? [] : expNext({ wk, f: 0 });
  const isNext = n => next.includes(n);
  const been = new Set((run ? run.path : []).map(p => p.join('.')));
  const walked = new Set();
  if (run) for (let i = 1; i < run.path.length; i++) walked.add(run.path[i - 1].join('.') + '>' + run.path[i].join('.'));
  let lines = '';
  for (const n of Object.values(m.nodes)) for (const l of n.to) {
    const t = m.at(n.f + 1, l);
    const done = walked.has(n.f + '.' + n.l + '>' + t.f + '.' + t.l), live = run && run.f === n.f && run.l === n.l && isNext(t);
    lines += `<line x1="${px(n)}" y1="${y(n.f)}" x2="${px(t)}" y2="${y(t.f)}" class="${done ? 'done' : live ? 'live' : ''}"/>`;
  }
  const btns = Object.values(m.nodes).map(n => {
    const id = n.f + '.' + n.l, here = run && run.f === n.f && run.l === n.l;
    const st = here ? 'here' : been.has(id) ? 'done' : isNext(n) ? 'next' : run && n.f <= run.f ? 'past' : 'far';
    const els = n.w ? expNodeEls(n).slice(0, 3).map(e => `<i style="background:${ELEMENTS[e].color}"></i>`).join('') : '';
    return `<button type="button" class="ex-node k-${n.k} ${st}" style="left:${px(n)}%;top:${y(n.f)}px" data-act="ex-node" data-f="${n.f}" data-l="${n.l}" aria-label="Floor ${n.f}: ${EXP_KIND[n.k].n}${st === 'next' ? ', reachable' : ''}">
      ${n.k === 'boss' ? artImg(n.e, { cls: 'px' }) : ico(EXP_KIND[n.k].i)}${els ? `<span class="ex-els">${els}</span>` : ''}</button>`;
  }).join('');
  const bg = k => photoURL(m.act[k].bg) ? `background-image:linear-gradient(rgba(10,8,16,.62),rgba(10,8,16,.72)),url('${photoURL(m.act[k].bg)}')` : '';
  return `<div class="ex-map" id="exmap"><div class="ex-in" style="height:${H}px">
    <div class="ex-act" style="height:50%;top:0;${bg(1)}"></div><div class="ex-act" style="height:50%;top:50%;${bg(0)}"></div>
    <svg class="ex-lines" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
    ${Array.from({ length: EXP_FLOORS }, (_, i) => `<span class="ex-fl" style="top:${y(i + 1)}px">${i + 1}</span>`).join('')}
    <span class="ex-an" style="top:8px">${esc(m.act[1].name)}</span><span class="ex-an" style="top:calc(50% + 8px)">${esc(m.act[0].name)}</span>
    ${btns}</div></div>`;
}
function expNodeSheet(f, l) {
  const x = expState(), run = x.run, m = expMap(run ? run.wk : x.wk), n = m.at(f, l), K = EXP_KIND[n.k];
  const can = run && !expBusy(run) && expNext(run).includes(n);
  const foes = n.w ? n.w.map((w, i) => `<div class="ex-wave">${n.w.length > 1 ? `<small class="muted">Wave ${i + 1}</small>` : ''}<span class="ar-team">${w.map(k => `<span class="ar-mini r${SPECIES[k].r}" title="${esc(SPECIES[k].name)}">${artImg(k, { cls: 'px', alt: SPECIES[k].name })}</span>`).join('')}</span></div>`).join('') : '';
  const counters = n.w ? [...new Set(expNodeEls(n).map(e => EL_KEYS.find(k => elemMult(k, e) > 1)))] : [];
  const trick = n.k === 'elite' ? ELITE_TRICKS[n.t] : null;
  const ai = n.k === 'boss' ? BOSS_AI[n.e] : trick;
  Modal.open(`<div class="eyebrow">Floor ${f} · ${esc(m.act[n.a].name)}</div><h2>${trick ? esc(trick.n + ' ' + SPECIES[n.e].name) : n.k === 'boss' ? esc(SPECIES[n.e].name) : K.n}</h2>
    <p class="muted">${K.d}</p>${foes ? `<div class="panel stack" style="gap:6px"><div class="eyebrow">Scouted</div>${foes}
      <div class="row" style="gap:8px"><small class="muted">Strong picks:</small>${counters.map(e => `<span class="row" style="gap:3px">${elIcon(e)} <small>${ELEMENTS[e].name}</small></span>`).join('')}</div>
      ${ai ? `<small class="muted">Moves: ${ai.moves.map(v => esc(v.name)).join(' · ')}</small>` : ''}</div>` : ''}
    ${run ? (can ? `<button type="button" class="btn primary wide big" data-act="ex-go" data-l="${l}">${ico(K.i)} ${n.w ? 'Fight' : 'Go there'}</button>` : `<small class="muted">${n.f <= run.f ? 'Behind you.' : 'Not reachable from where you stand.'}</small>`) : '<small class="muted">Start the expedition to walk this map.</small>'}`);
}

/* ---------- screen ---------- */
function expOwned() { return [...new Set(S.cards.filter(c => !SPECIES[c.sp].fod).map(c => c.sp))]; }
function expTeamCards(list) { return list.map((k, i) => ({ ...normCard(k, i), lv: EXP_LV })); }
SCREENS.expedition = () => {
  if (!expUnlocked()) return `<div class="stack">${backHome()}<div class="empty-note">Expeditions open after you clear Rust Harbor.</div></div>`;
  const x = expState(), run = x.run;
  return `<div class="stack">${backHome()}${run ? expRunHTML(x, run) : expPrepHTML(x)}</div>`;
};
function expRunHTML(x, run) {
  const rule = expMap(run.wk).rule;
  return `<div class="ex-hud"><div class="row spread"><b class="gp-h">Floor ${run.f}<small class="muted">/${EXP_FLOORS}</small></b><span class="chip amber">${fmt(Math.round(run.score * (1 + 0.2 * run.th)))} pts</span>${run.th ? `<span class="chip bad">Threat ${run.th}</span>` : ''}</div>
      <div class="thp"><div class="lbl">Team HP <span>${pctHp(run.hp)}%</span></div><div class="thp-bar"><i class="hpf ${run.hp < 0.3 ? 'low' : ''}" style="width:${100 * run.hp}%"></i></div></div>
      <div class="ex-hud2"><span class="ar-team">${run.team.concat(run.extra ? [run.extra] : []).map((k, i) => `<span class="ar-mini r${SPECIES[k].r}">${artImg(k, { cls: 'px', alt: SPECIES[k].name })}${i === 0 ? `<svg class="ar-crown" viewBox="0 0 24 18">${ICON.crown}</svg>` : ''}</span>`).join('')}</span>
      <button type="button" class="btn small ghost" data-act="ex-bag">Relics ${run.rel.length}</button></div>
      ${run.rel.length ? `<button type="button" class="rl-strip" data-act="ex-bag" aria-label="Your relics">${run.rel.map(id => relicIcon(id)).join('')}</button>` : ''}</div>
    <small class="muted">${expBusy(run) ? 'Something here needs your decision.' : `Choose the next stop. Glowing nodes are within reach. This week: <b>${esc(rule.n)}</b>, ${esc(rule.d)}`}</small>
    ${expMapHTML(run.wk, run)}
    <div class="row"><button type="button" class="btn ghost small" data-act="ex-quit">End the expedition</button></div>`;
}
function expPrepHTML(x) {
  const rule = expRule(x.wk), owned = expOwned(), m = expMap(x.wk);
  if (!EX.team) EX.team = (x.last || []).filter(k => owned.includes(k));
  EX.team = EX.team.filter(k => owned.includes(k));
  if (EX.th == null || EX.th > x.th) EX.th = Math.min(x.th, x.bt || x.th);
  const cards = expTeamCards(EX.team);
  const list = owned.filter(k => !EX.el || SPECIES[k].el === EX.el).sort((a, b) => SPECIES[a].prof.localeCompare(SPECIES[b].prof) || SPECIES[b].r - SPECIES[a].r);
  const next = EXP_MILESTONES.findIndex((q, i) => !(x.ms & (1 << i)));
  return `<div class="banner prime ex-ban" style="background-image:linear-gradient(90deg, rgba(14,10,20,0.92) 0%, rgba(14,10,20,0.55) 70%, rgba(14,10,20,0.2)), url('${photoURL(m.act[1].bg) || ''}')">
      <div class="b-copy"><div class="eyebrow" style="color:var(--amber-hi)">Expedition · new map in ${weekLeftText()}</div><h3>${esc(m.act[0].name)} to ${esc(m.act[1].name)}</h3>
        <p style="font-size:14px">Twelve floors, one HP bar, a relic after every fight. All Wraiths fight at the same level here, so a fresh Lv 1 card is as good as a trained one.</p>
        <p class="ex-rule"><b>${esc(rule.n)}.</b> ${esc(rule.d)}</p></div></div>
    <div class="ex-stats"><div><span class="eyebrow">Best this week</span><b class="mono">${fmt(x.best)}</b></div><div><span class="eyebrow">Highest floor</span><b class="mono">${x.bf}/${EXP_FLOORS}</b></div><div><span class="eyebrow">Clears</span><b class="mono">${x.clears}</b></div></div>
    <div class="sec-head"><h3>Your five</h3><span class="eyebrow">First one leads</span></div>
    <div class="deck-row" id="exrow">${[0, 1, 2, 3, 4].map(i => cards[i] ? cardHTML(cards[i], { act: false, lead: i === 0, noNew: true }) : emptySlot('+')).join('')}</div>
    <div class="row"><button type="button" class="btn small" data-act="ex-auto">Suggest a team</button><button type="button" class="btn ghost small" data-act="ex-clear">Clear</button><span class="grow"></span><small class="muted">Drag to reorder · tap to remove</small></div>
    ${EX.team.length ? resoPanel(cards) : ''}
    <div class="ex-threat"><div class="stack" style="gap:2px"><b class="gp-h">Threat ${EX.th}</b><small class="muted">${EX.th ? `Enemies up to +${Math.round(EXP_TUNE.threatHp * EX.th * 100)}% HP and +${Math.round(EXP_TUNE.threatAtk * EX.th * 100)}% damage on the top floors${EX.th >= 6 ? ', camps heal less' : ''}. ` : ''}Points ×${(1 + 0.2 * EX.th).toFixed(1)}. Clear a run to unlock the next Threat (${x.th}/${EXP_THREAT_MAX}).</small></div>
      <div class="row" style="flex-wrap:nowrap"><button type="button" class="btn small" data-act="ex-th" data-d="-1" ${EX.th > 0 ? '' : 'disabled'} aria-label="Lower Threat">−</button><button type="button" class="btn small" data-act="ex-th" data-d="1" ${EX.th < x.th ? '' : 'disabled'} aria-label="Raise Threat">+</button></div></div>
    <button type="button" class="btn primary big wide" data-act="ex-start" ${EX.team.length === 5 ? '' : 'disabled'}>${ico('route')} ${EX.team.length === 5 ? 'Set out' : `Choose ${5 - EX.team.length} more`}</button>
    <small class="muted">No stamina, no limit on runs. The first three runs of a day pay full supplies (${Math.max(0, 3 - (x.day === todayKey() ? x.dn : 0))} left today).</small>
    <div class="sec-head"><h3>Choose Wraiths</h3><div class="el-filter">${EL_KEYS.map(e => `<button type="button" class="${EX.el === e ? 'on' : ''}" data-act="ex-el" data-el="${e}" aria-label="${ELEMENTS[e].name}">${elIcon(e)}</button>`).join('')}</div></div>
    <div class="wgrid">${list.map(k => cardHTML({ sp: k, lv: EXP_LV }, { act: 'ex-pick', noNew: true, sel: EX.team.includes(k), tag: PROF_NAME[SPECIES[k].prof], tagCls: 'deck' })).join('')}</div>
    <div class="sec-head"><h3>Weekly rewards</h3><span class="eyebrow">By best score</span></div>
    <div class="list">${EXP_MILESTONES.map((q, i) => `<div class="li ${x.ms & (1 << i) ? 'done' : ''}"><div class="li-t"><b>${fmt(q.at)} points</b><small>${rewardText(q.r)}</small>${i === next ? `<div class="bar exp"><i style="width:${Math.min(100, 100 * x.best / q.at)}%"></i></div>` : ''}</div><span class="chip ${x.ms & (1 << i) ? 'good' : ''}">${x.ms & (1 << i) ? 'Claimed' : i === next ? 'Next' : ''}</span></div>`).join('')}</div>
    <div class="row"><button type="button" class="btn small" data-act="ex-rank">${ico('board', 'el-ico')} Weekly ranking</button><button type="button" class="btn small ghost" data-act="ex-codex">Relic Codex ${Object.keys(x.seen).filter(k => !RELICS[k].hidden).length}/${Object.values(RELICS).filter(r => !r.hidden).length}</button></div>
    <div class="sec-head"><h3>This week's map</h3><span class="eyebrow">Tap a stop to scout it</span></div>
    ${expMapHTML(x.wk, null)}`;
}
AFTER.expedition = () => {
  if (!expUnlocked()) return;
  const note = !Battle.b && expResume();
  if (note) { toast(note, 'bad'); render(); return; }
  const run = expState().run;
  const map = $('#exmap');
  if (map && run) { const h = $('.ex-node.next, .ex-node.here', map); if (h) { const sc = $('#screen'); requestAnimationFrame(() => { const r = h.getBoundingClientRect(), R = sc.getBoundingClientRect(); sc.scrollTop += r.top - R.top - R.height * 0.55; }); } }
  if (run && !Modal.isOpen()) expPending();
  if (run) preloadPortraits(expNext(run).map(n => EXP_EVENTS.find(e => e.id === n.ev)).filter(Boolean).map(e => [e.who, '', e.ex]));   // no late pop-in when an encounter opens
  const row = $('#exrow');
  if (row) makeSortable(row, '.wc', {
    tap: i => { if (EX.team[i]) { EX.team.splice(i, 1); Sound.play('unqueue'); render(); } },
    move: (from, to) => { if (from >= EX.team.length) return; to = Math.min(to, EX.team.length - 1); const [k] = EX.team.splice(from, 1); EX.team.splice(to, 0, k); Sound.play('queue'); render(); },
    hold: i => { if (EX.team[i]) speciesInfo(EX.team[i]); },
  });
};
// decisions that are waiting: a relic choice, a camp or an encounter
function expPending() {
  const run = expState().run;
  if (!run) return;
  if (run.ev) return expEventModal(run);
  if (run.camp) return expCampModal(run);
  if (run.offer) return expOfferModal(run);
}
function expOfferModal(run) {
  Modal.open(`<div class="res-title">${run.offer.kind === 'boss' ? 'WARDEN DOWN' : 'CHOOSE A RELIC'}</div>
    <p class="muted" style="text-align:center">Team HP ${pctHp(run.hp)}% · Floor ${run.f}/${EXP_FLOORS}</p>
    <div class="rl-offer">${run.offer.ids.map(id => { const r = RELICS[id]; return `<button type="button" class="rl-card q${r.r} ${r.curse ? 'curse' : ''}" data-act="ex-take" data-id="${id}">${relicIcon(id, 'big')}
      <span class="rl-tx"><span class="eyebrow">${r.curse ? 'Cursed' : RELIC_R[r.r]}${S.exp.seen[id] ? '' : ' · new'}</span><b>${esc(r.n)}</b><span>${esc(relicText(id))}</span><small class="muted rl-f">${esc(r.f)}</small></span></button>`; }).join('')}</div>
    ${run.rel.length ? `<div class="row" style="gap:6px"><small class="muted">You carry</small><span class="rl-strip in">${run.rel.map(id => relicIcon(id)).join('')}</span></div>` : ''}
    <button type="button" class="btn ghost wide" data-act="ex-take" data-id="skip">Leave them · +8% team HP</button>`, { noClose: true, cls: 'rl-modal' });
}
function expCampModal(run) {
  Modal.open(`<div class="ex-scene" style="background-image:url('${photoURL(expMap(run.wk).act[run.f > 6 ? 1 : 0].bg) || ''}')"><span class="ex-fire">${ico('camp')}</span></div>
    <h2>Camp</h2><p class="muted">A dry corner, a fire, an hour nobody is shooting. Team HP is at ${pctHp(run.hp)}%.</p>
    <div class="list"><button type="button" class="btn primary wide" data-act="ex-camp" data-w="rest">Rest <small>+${Math.round(expRest(run) * 100)}% team HP</small></button>
    <button type="button" class="btn wide" data-act="ex-camp" data-w="train">Drill <small>ATK & PSI +7% until the run ends</small></button></div>`, { noClose: true });
}
function expEventModal(run) {
  const ev = EXP_EVENTS.find(e => e.id === run.ev);
  if (!ev) { run.ev = null; return; }
  const face = Portrait.has(ev.who) ? `<img class="pt-img ex-face" data-who="${ev.who}" data-ex="${ev.ex}" src="${portraitURL(ev.who, ev.ex)}" alt="${esc(SPEAKERS[ev.who].n)}">` : artImg(ev.who, { cls: 'px ex-face', alt: SPECIES[ev.who].name });
  Modal.open(`<div class="ex-scene" style="background-image:linear-gradient(rgba(10,8,16,.15),rgba(10,8,16,.55)),url('${photoURL(ev.s) || ''}')">${face}</div>
    <h2>${esc(ev.t)}</h2><p>${esc(ev.d)}</p>
    <div class="list">${ev.o.map((o, i) => { const no = o.need === 'relic' && !run.rel.some(k => !RELICS[k].hidden); return `<button type="button" class="ex-opt" data-act="ex-ev" data-i="${i}" ${no ? 'disabled' : ''}><b>${esc(o.t)}</b><small>${esc(o.c)}</small></button>`; }).join('')}</div>`, { noClose: true, cls: 'ex-evm' });
  portraitFallback(Modal.body());
}
function expBag() {
  const run = expState().run;
  if (!run) return;
  const count = {}; for (const k of run.rel) count[k] = (count[k] || 0) + 1;
  const cards = run.team.map(normCard);
  Modal.open(`<h2>Relics</h2>${run.rel.length ? Object.keys(count).map(k => relicRow(k, count[k] > 1 ? `<span class="chip amber">×${count[k]}</span>` : '')).join('') : '<p class="muted">Nothing yet. Every fight leaves something behind.</p>'}
    <div class="sec-head"><h3>Resonance</h3></div>${resonanceOf(cards).map(r => resoRow(r, { who: false })).join('') || '<small class="muted">None active.</small>'}
    <button type="button" class="btn primary wide" data-act="modal-close">Close</button>`, { cls: 'rs-modal' });
}
function expCodex() {
  const seen = expState().seen;
  Modal.open(`<h2>Relic Codex</h2><p class="muted" style="font-size:14px">Every relic you have carried is recorded here.</p>${[1, 2, 3].map(q => `<div class="sec-head"><h3>${RELIC_R[q]}</h3></div>${Object.values(RELICS).filter(r => r.r === q && !r.hidden).map(r => seen[r.id] ? relicRow(r.id, r.curse ? '<span class="chip bad">Cursed</span>' : '') : `<div class="rl-row off"><span class="rl-ic">?</span><div class="stack" style="gap:1px"><b>Unknown relic</b><small class="muted">Not carried yet.</small></div></div>`).join('')}`).join('')}
    <button type="button" class="btn primary wide" data-act="modal-close">Close</button>`, { cls: 'rs-modal' });
}
async function expSummary(r) {
  if (r.cleared) Sound.play('win');
  await modalAsync(`<div class="res-title ${r.cleared ? '' : 'lose'}">${r.cleared ? 'EXPEDITION CLEARED' : 'EXPEDITION OVER'}</div>
    <p style="text-align:center"><b class="mono" style="font-size:30px;color:var(--amber-hi)">${fmt(r.score)}</b><br><small class="muted">points · floor ${r.f}/${EXP_FLOORS} · ${r.fights} fights won${r.th ? ` · Threat ${r.th}` : ''}</small></p>
    ${r.best ? '<p style="text-align:center"><span class="chip good">Best run this week</span></p>' : ''}
    ${r.unlocked ? `<p style="text-align:center"><span class="chip amber">Threat ${r.unlocked} unlocked</span></p>` : ''}
    <div class="ex-hud2" style="justify-content:center"><span class="ar-team">${r.team.map(k => `<span class="ar-mini r${SPECIES[k].r}">${artImg(k, { cls: 'px' })}</span>`).join('')}</span></div>
    ${r.rel.length ? `<span class="rl-strip in">${r.rel.map(id => relicIcon(id)).join('')}</span>` : ''}
    ${r.ms.length ? `<div class="eyebrow">Weekly reward${r.ms.length > 1 ? 's' : ''} reached: ${r.ms.map(i => fmt(EXP_MILESTONES[i].at)).join(', ')}</div>` : ''}
    ${r.rewards.length ? rewardChips(r.rewards) : ''}${r.f && !r.full ? '<small class="muted">Supplies are reduced after three runs a day. Weekly rewards are not.</small>' : ''}
    <button type="button" class="btn primary wide" data-act="modal-close">Continue</button>`);
}
async function afterExpedition(out, b) {
  if (out.run) {
    await expSummary(out.run);
    while (S.pendingRank > 0) await rankChoice();
  } else if (out.win) Sound.play('win');
  go('expedition');
}
function expBoardTab() {
  const x = expState(), wk = utcWeek();
  const list = Social.expBoard || (Social.recent ? rankExpedition(Social.recent, wk) : null);
  const mine = list ? list.findIndex(p => p.id === Social.uid) : -1;
  return `<div class="panel sb-me"><div class="stack" style="gap:2px"><span class="eyebrow">Your best run</span><b class="mono" style="font-size:20px">${fmt(x.best)}</b>
      <small class="muted">${x.best ? `Floor ${x.bf} · Threat ${x.bt}` : 'No run yet this week'}${mine >= 0 ? ` · #${mine + 1} on the board` : ''}</small></div>
      <button type="button" class="btn small primary" data-act="go" data-to="expedition" ${expUnlocked() ? '' : 'disabled'}>${ico('route', 'el-ico')} Expedition</button></div>
    <p class="muted" style="font-size:14px">Everyone climbs the same map under the same rule (${esc(expRule(wk).n)}), with every Wraith at the same level. The best single run of the week counts. Resets in ${weekLeftText()}.</p>
    ${list == null ? '<div class="empty-note">Loading the ranking…</div>' : list.length ? `<div class="sb-list">${list.slice(0, 100).map((p, i) => `<button type="button" class="sb-row${p.id === Social.uid ? ' me' : ''}" data-act="sb-profile" data-id="${esc(p.id)}">
      <span class="sb-pos${i < 3 ? ' m' + (i + 1) : ''}">${i + 1}</span><span class="sb-av">${p.xteam[0] || p.lead ? artImg(p.xteam[0] || p.lead, { cls: 'px' }) : ''}</span>
      <span class="sb-who"><span class="sb-nm"><b>${esc(p.name)}</b>${p.id === Social.uid ? '<span class="chip good">You</span>' : ''}</span><span class="ex-tm">${p.xteam.map(k => artImg(k, { cls: 'px', alt: SPECIES[k].name })).join('')}</span></span>
      <span class="sb-score"><b class="mono">${fmt(p.xs)}</b><small class="muted">Floor ${p.xf} · T${p.xt}</small></span></button>`).join('')}</div>` : '<div class="empty-note">Nobody has climbed this week\'s map yet. Be the first.</div>'}`;
}
Object.assign(ACT, {
  'ex-pick': el => { const k = el.dataset.sp; if (EX.team.includes(k)) EX.team = EX.team.filter(q => q !== k); else if (EX.team.length < 5) EX.team.push(k); else { toast('Five Wraiths at most. Tap one above to remove it.', 'bad'); return; } Sound.play('tap'); keepScroll(render); },
  'ex-el': el => { EX.el = EX.el === el.dataset.el ? null : el.dataset.el; keepScroll(render); },
  'ex-clear': () => { EX.team = []; render(); },
  'ex-auto': () => {
    const pool = expOwned().map((k, i) => normCard(k, i));
    if (pool.length < 5) { toast('You need five different Wraiths. Summon or bind a few more first.', 'bad'); return; }
    const by = f => pool.filter(f).sort((a, b) => powerOf(b) - powerOf(a));
    const heal = by(c => { const f = SKILLS[SPECIES[c.sp].skill].fx; return f && f.heal && !SKILLS[SPECIES[c.sp].skill].p; })[0];
    const start = [...new Set([heal].concat(by(() => true)).filter(Boolean))].slice(0, 5);
    EX.team = tuneTeam(start, pool, 1e9).map(c => c.sp);
    Sound.play('queue'); render();
  },
  'ex-th': el => { EX.th = Math.max(0, Math.min(expState().th, EX.th + Number(el.dataset.d))); Sound.play('tap'); keepScroll(render); },
  'ex-start': () => { const r = expStart(EX.team, EX.th); if (r.err) { toast(r.err, 'bad'); return; } Sound.init(); Sound.play('wave'); go('expedition'); },
  'ex-node': el => { Sound.play('tap'); expNodeSheet(Number(el.dataset.f), Number(el.dataset.l)); },
  'ex-go': el => {
    const r = expEnter(Number(el.dataset.l));
    if (r.err) { toast(r.err, 'bad'); return; }
    Modal.closeAll(); Sound.init();
    if (r.b) { if (UI.hero) { UI.hero.stop(); UI.hero = null; } Battle.start(r.b, afterBattle); }
    else render();
  },
  'ex-take': el => { const r = expPick(el.dataset.id); if (r.err) { toast(r.err, 'bad'); return; } Sound.play(el.dataset.id === 'skip' ? 'heal' : 'reveal4'); Modal.close(); if (el.dataset.id !== 'skip') toast(RELICS[el.dataset.id].n + ' joins your pack.', 'good'); render(); },
  'ex-camp': el => { const r = expCamp(el.dataset.w); if (r.err) { toast(r.err, 'bad'); return; } Sound.play(el.dataset.w === 'rest' ? 'heal' : 'levelup'); Modal.close(); toast(r.msg, 'good'); render(); },
  'ex-ev': el => {
    const r = expEvent(Number(el.dataset.i));
    if (r.err) { toast(r.err, 'bad'); return; }
    Sound.play('queue');
    Modal.set(`<h2>${esc(r.ev.t)}</h2><p>${esc(r.text)}</p>${r.gains.length ? `<div class="rew-list">${r.gains.map(g => `<span class="rew">${esc(g)}</span>`).join('')}</div>` : ''}<button type="button" class="btn primary wide" data-act="ex-evdone">Continue</button>`);
  },
  'ex-evdone': () => { Modal.close(); render(); },
  'ex-bag': () => expBag(),
  'ex-codex': () => expCodex(),
  'ex-rank': () => { Social.tab = 'exp'; go('social'); },
  'ex-quit': el => {
    if (!el.dataset.sure) { el.dataset.sure = '1'; el.textContent = 'Tap again: end now and collect'; setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.textContent = 'End the expedition'; } }, 4000); return; }
    const run = expState().run; run.offer = run.ev = run.camp = run.fight = null;
    const r = expEnd(false); Social.queue(true); expSummary(r).then(() => go('expedition'));
  },
});
function keepScroll(fn) { const sc = $('#screen'), y = sc ? sc.scrollTop : 0; fn(); if (sc) sc.scrollTop = y; }
