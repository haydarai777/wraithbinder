/* ============================================================
   WRAITHBINDER — battle screen, animation playback & input
   ============================================================ */
const ST_LABEL = {
  poison: ['POISONED', 'bad'], seal: ['SILENCED', 'bad'], weak: ['WEAKENED', 'bad'], exposed: ['EXPOSED', 'bad'], strip: ['BUFFS STRIPPED', 'bad'], frozen: ['SP FROZEN', 'bad'],
  guard: ['GUARD UP', 'good'], atkUp: ['POWER UP', 'good'], regen: ['REGEN', 'good'], cleanse: ['CLEANSED', 'good'],
};
const EST_LABEL = { reflect: 'REFLECTING', stun: 'PARALYZED', dot: 'BURNING', vuln: 'EXPOSED', harden: 'HARDENED', enrage: 'ENRAGED', atkUp: 'FURY' };

const Battle = {
  b: null, onEnd: null, busy: false, auto: false, root: null, scene: null, leaderUid: null, hintStep: -1, keyH: null, resizeH: null,

  start(b, onEnd) {
    this.b = b; this.onEnd = onEnd; this.busy = false;
    this.arena = b.kind === 'arena';      // Arena fights are played by the auto-battle AI on both sides
    this.auto = this.arena || !!S.settings.auto;
    this.leaderUid = b.team[0] && !b.team[0].ally ? b.team[0].uid : null;
    const root = document.createElement('div');
    root.id = 'battle';
    if (this.arena) root.classList.add('arena');
    root.innerHTML = `<canvas class="b-bg"></canvas>
      <div class="b-top"><div class="b-wave" id="b-wave"></div><div class="b-title">${esc(b.title)}</div>
        <div class="b-ctl"><button type="button" class="btn ghost" data-b="speed" aria-label="Battle speed">×${S.settings.speed}</button><button type="button" class="btn ghost ${this.auto ? 'on' : ''}" data-b="auto" ${this.arena ? 'disabled aria-label="Auto-battle (always on in the Arena)"' : ''}>AUTO</button><button type="button" class="btn ghost" data-b="menu" aria-label="Pause menu">${ico('pause', 'el-ico')}</button></div></div>
      <div class="b-field" id="b-field"></div>
      <div class="b-log" id="b-log"></div>
      <div class="b-hud"><div class="thp"><div class="lbl">TEAM HP <span id="b-hptxt"></span></div><div class="thp-bar"><i class="hpg" id="b-hpg"></i><i class="hpf" id="b-hpf"></i><i class="shf" id="b-shf"></i></div></div>
        <div class="tsp"><div class="lbl">SP <span id="b-sptxt"></span></div><div class="sp-pips" id="b-pips"></div></div><div class="t-status" id="b-tst"></div></div>
      <div class="b-team" id="b-team"></div>
 ${this.arena ? `<div class="b-autonote">${ico('sword', 'el-ico')} Arena · auto-battle</div>` : ''}
      <div class="b-actions"><button type="button" class="btn charge" data-b="charge" id="b-charge" aria-label="Charge: skip attacking, gain SP and halve damage taken this turn">CHARGE<small id="b-chgtxt"></small></button><button type="button" class="btn primary engage" data-b="engage" id="b-engage">ENGAGE</button></div>
      <div class="b-fx" id="b-fx"></div><div class="b-banner" id="b-banner"></div>`;
    $('#app').appendChild(root);
    this.root = root;
    this.scene = new SceneAnim($('.b-bg', root), b.bg, { seed: hashStr(b.title) });
    this.scene.start();
    const bossy = b.waves.some(w => w.some(e => e.boss || e.raid));
    Sound.music(bossy ? 'boss' : 'battle');
    this.buildEnemies();
    this.renderTeam();
    this.renderHud();
    this.log(`<span class="hl">${esc(b.title)}</span>${b.reso.length ? ` · Resonance: ${b.reso.map(r => esc(r.n)).join(', ')}` : ''}`);
    root.addEventListener('click', e => {
      const btn = e.target.closest('[data-b]');
      if (btn) { this.control(btn.dataset.b, btn); return; }
      const en = e.target.closest('.enemy');
      if (en && !this.arena) this.target(Number(en.dataset.j));
      const pop = e.target.closest('.skill-pop');
      if (pop) pop.remove();
    });
    makeSortable($('#b-team', root), '.tm', {
      canDrag: () => !this.busy && !this.arena,
      tap: i => { if (this.arena) this.skillInfo(i); else this.tapMember(i); },
      hold: i => this.skillInfo(i),
      move: (from, to) => { if (this.busy) return; if (moveMember(this.b, from, to)) { Sound.play('queue'); this.renderTeam(); this.log('Formation order changed.'); } },
    });
    this.keyH = e => {
      if (!this.b || Modal.isOpen() || !$('#story').hidden || this.arena) return;
      if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.closest && document.activeElement.closest('.b-ctl')) return; e.preventDefault(); this.engage(); }
      else if (/^[1-6]$/.test(e.key)) this.tapMember(Number(e.key) - 1);
      else if (e.key === 'a' || e.key === 'A') this.control('auto', $('[data-b="auto"]', this.root));
      else if (e.key === 'c' || e.key === 'C') this.charge();
    };
    document.addEventListener('keydown', this.keyH);
    this.resizeH = () => this.scene && this.scene.resize();
    window.addEventListener('resize', this.resizeH);
    this.banner(b.waves.length > 1 ? `Wave 1 / ${b.waves.length}` : b.kind === 'rift' ? 'Rift breach' : this.arena ? 'Arena duel' : b.kind === 'rival' ? SPEAKERS[b.meta.who].n : b.kind === 'duel' ? b.meta.name : 'Engage', 'big');
    if (!S.tut.b1 && b.kind === 'quest') { this.hintStep = 0; this.hint(); }
    else if (this.auto) setTimeout(() => this.autoTurn(), 900);
  },

  speedF() { return [1, 1.8, 3][Math.max(0, (S.settings.speed || 1) - 1)] || 1; },
  wait(ms) { return wait(ms / this.speedF()); },
  $(s) { return this.root ? this.root.querySelector(s) : null; },
  enemyEl(j) { return this.$(`.enemy[data-j="${j}"]`); },
  teamEl(i) { return $$('.tm', this.root)[i]; },
  log(html) { const l = this.$('#b-log'); if (l) l.innerHTML = html; },

  /* ---------- rendering ---------- */
  enemyHTML(e, j) {
    const p = Math.max(0, 100 * e.hp / e.hpMax);
    return `<div class="enemy el-${e.curEl} ${e.boss || e.raid ? 'boss' : ''} ${e.elite ? 'elite' : ''} ${j === this.b.target ? 'target' : ''} ${e.hp <= 0 ? 'dead' : ''} ${e.fled ? 'fled' : ''}" data-j="${j}">
      <div class="e-head">${e.lead ? `<svg class="e-crown" viewBox="0 0 24 18" aria-label="Leader">${ICON.crown}</svg>` : ''}<span>${esc(e.name)}</span><span class="lv">Lv${e.lv}</span>${elIcon(e.curEl)}</div>
      <div class="e-sprite">${artImg(e.sp, { cls: 'px' })}<div class="shadow"></div>${e.charge ? `<div class="e-intent">CHARGING ${e.charge.t}</div>` : ''}</div>
      <div class="e-hp"><b style="width:${p}%"></b><i style="width:${p}%"></i></div>
      ${e.boss || e.raid || e.elite ? `<div class="e-hptxt">${fmt(e.hp)} / ${fmt(e.hpMax)}</div>` : ''}
      <div class="e-st">${this.enemyStatus(e)}</div></div>`;
  },
  enemyStatus(e) {
    const s = e.st, o = [];
    if (s.stun > 0) o.push('<span class="est stun">PARA</span>');
    if (s.dot > 0) o.push(`<span class="est dot">BURN ${s.dot}</span>`);
    if (s.vuln > 0) o.push(`<span class="est vuln">EXPOSED ${s.vuln}</span>`);
    if (s.harden > 0) o.push(`<span class="est harden">HARD ${s.harden}</span>`);
    if (s.reflect > 0) o.push('<span class="est reflect">MIRROR</span>');
    if (s.enraged) o.push('<span class="est enrage">RAGE</span>');
    if (s.atkUp > 0) o.push('<span class="est atkup">FURY</span>');
    return o.join('');
  },
  buildEnemies() {
    const f = this.$('#b-field');
    f.innerHTML = this.b.enemies.map((e, j) => this.enemyHTML(e, j)).join('');
    f.classList.toggle('many', this.b.enemies.length >= 5);
    this.renderWave();
  },
  refreshEnemy(j, hp) {
    const el = this.enemyEl(j), e = this.b.enemies[j];
    if (!el || !e) return;
    const v = hp != null ? hp : e.hp;
    const p = Math.max(0, 100 * v / e.hpMax);
    $('.e-hp i', el).style.width = p + '%';
    $('.e-hp b', el).style.width = p + '%';
    const t = $('.e-hptxt', el);
    if (t) t.textContent = `${fmt(v)} / ${fmt(e.hpMax)}`;
  },
  refreshEnemyMeta() {
    this.b.enemies.forEach((e, j) => {
      const el = this.enemyEl(j);
      if (!el) return;
      $('.e-st', el).innerHTML = this.enemyStatus(e);
      const sp = $('.e-sprite', el);
      let it = $('.e-intent', sp);
      if (e.charge && e.hp > 0) { if (!it) { it = document.createElement('div'); it.className = 'e-intent'; sp.appendChild(it); } it.textContent = 'CHARGING ' + e.charge.t; }
      else if (it) it.remove();
      el.classList.toggle('target', j === this.b.target && e.hp > 0);
      el.className = el.className.replace(/el-\w+/, 'el-' + e.curEl);
      const ic = $('.e-head .el-ico', el);
      if (ic) ic.outerHTML = elIcon(e.curEl);
    });
  },
  renderWave() {
    const b = this.b;
    const w = this.$('#b-wave');
    if (w) w.innerHTML = b.turnLimit ? `TURN <b>${Math.min(b.turn, b.turnLimit)}</b>/${b.turnLimit}` : `WAVE <b>${b.wave + 1}</b>/${b.waves.length} · T${b.turn}`;
  },
  renderTeam() {
    const b = this.b;
    this.$('#b-team').innerHTML = b.team.map((m, i) => {
      const can = !m.queued && canQueue(b, i);
      const label = m.ally ? (m.allyUsed ? 'USED' : 'FREE') : m.skill.c + ' SP';
      return `<button type="button" class="tm r${m.r} el-${m.el} ${m.queued ? 'queued' : ''} ${can ? 'can' : ''} ${m.stun > 0 ? 'stun' : ''}" aria-label="${esc(m.name)}: ${esc(m.skill.n)} (${label})">
        <span class="tm-lv">L${m.lv}</span>${m.uid === this.leaderUid ? `<svg class="tm-crown" viewBox="0 0 24 18">${ICON.crown}</svg>` : ''}${m.ally ? '<span class="tm-ally">ALLY</span>' : ''}
        ${artImg(m.sp, { card: 160, cls: 'tm-img' })}
        <span class="tm-sk ${(!m.ally && b.sp < m.skill.c && !m.queued) || (m.ally && m.allyUsed) ? 'no' : ''}">${label}</span></button>`;
    }).join('');
  },
  renderHud(hp, sp, shield) {
    const b = this.b;
    hp = hp != null ? hp : b.teamHp;
    sp = sp != null ? sp : b.sp;
    shield = shield != null ? shield : b.ts.shield;
    const p = Math.max(0, 100 * hp / b.teamHpMax);
    const f = this.$('#b-hpf'), g = this.$('#b-hpg'), s = this.$('#b-shf');
    f.style.width = p + '%'; f.classList.toggle('low', p < 30);
    g.style.width = p + '%';
    s.style.left = '0'; s.style.width = Math.min(100, 100 * shield / b.teamHpMax) + '%';
    this.$('#b-hptxt').textContent = `${fmt(hp)} / ${fmt(b.teamHpMax)}${shield > 0 ? ' · ' + fmt(shield) + ' shield' : ''}`;
    const pend = b.team.filter(m => m.queued && !m.ally).reduce((a, m) => a + m.skill.c, 0);
    let pips = '';
    for (let k = 0; k < b.spMax; k++) pips += `<i class="${k < sp ? 'on' : k < sp + pend ? 'pend' : ''}"></i>`;
    const pe = this.$('#b-pips');
    pe.innerHTML = pips;
    pe.style.width = Math.min(170, b.spMax * 8) + 'px';
    $$('i', pe).forEach(i => { i.style.flex = '1'; i.style.width = 'auto'; });
    this.$('#b-sptxt').textContent = `${sp}/${b.spMax}`;
    const ct = this.$('#b-chgtxt');
    if (ct) ct.textContent = `+${Math.min(b.spMax - sp, chargeGain(b))} SP · −${Math.round(TUNE.chargeGuard * 100)}% DMG`;
    const t = b.ts, o = [];
    if (this.braceShow) o.push(`<span class="est good">BRACED −${Math.round(TUNE.chargeGuard * 100)}%</span>`);
    if (t.guard > 0) o.push(`<span class="est good">GUARD ${Math.round(t.guardPct * 100)}% · ${t.guard}</span>`);
    if (t.atkUp > 0) o.push(`<span class="est good">POWER +${Math.round(t.atkUpPct * 100)}% · ${t.atkUp}</span>`);
    if (t.regen > 0) o.push(`<span class="est good">REGEN ${t.regen}</span>`);
    if (b.mods.heal) o.push('<span class="est good">FIELD MEDIC</span>');
    if (t.poison > 0) o.push(`<span class="est bad">POISON ${t.poison}</span>`);
    if (t.seal > 0) o.push(`<span class="est bad">SILENCE ${t.seal}</span>`);
    if (t.frozen > 0) o.push(`<span class="est frozen">FROZEN SP ${t.frozen}</span>`);
    if (t.weak > 0) o.push(`<span class="est bad">WEAK ${t.weak}</span>`);
    if (t.exposed > 0) o.push(`<span class="est bad">EXPOSED ${t.exposed}</span>`);
    this.$('#b-tst').innerHTML = o.join('');
    this.renderWave();
  },

  /* ---------- fx helpers ---------- */
  pos(el) {
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect(), R = this.root.getBoundingClientRect();
    return { x: r.left - R.left + r.width / 2, y: r.top - R.top + r.height / 2 };
  },
  float(el, text, cls, dy) {
    const p = this.pos(el);
    const d = document.createElement('div');
    d.className = 'dmg ' + (cls || '');
    d.textContent = text;
    d.style.left = (p.x + (Math.random() * 24 - 12)) + 'px';
    d.style.top = (p.y + (dy || -10)) + 'px';
    this.$('#b-fx').appendChild(d);
    setTimeout(() => d.remove(), 950);
  },
  fxAt(el, cls, color) {
    const p = this.pos(el);
    const d = document.createElement('div');
    d.className = cls;
    d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
    d.style.setProperty('--c', color || '#fff');
    this.$('#b-fx').appendChild(d);
    setTimeout(() => d.remove(), 700);
  },
  sparks(el, color, n) {
    const p = this.pos(el);
    for (let k = 0; k < (n || 10); k++) {
      const d = document.createElement('div');
      d.className = 'spark';
      d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
      const a = Math.random() * 6.28, r = 30 + Math.random() * 50;
      d.style.setProperty('--dx', Math.cos(a) * r + 'px'); d.style.setProperty('--dy', Math.sin(a) * r + 'px');
      d.style.setProperty('--c', color || '#fff');
      this.$('#b-fx').appendChild(d);
      setTimeout(() => d.remove(), 750);
    }
  },
  orb(fromEl, toEl, color) {
    return new Promise(res => {
      const a = this.pos(fromEl), b = this.pos(toEl);
      const d = document.createElement('div');
      d.className = 'orb';
      d.style.left = a.x + 'px'; d.style.top = a.y + 'px';
      d.style.setProperty('--c', color);
      d.style.transitionDuration = (0.22 / this.speedF()) + 's';
      this.$('#b-fx').appendChild(d);
      requestAnimationFrame(() => requestAnimationFrame(() => { d.style.left = b.x + 'px'; d.style.top = b.y + 'px'; }));
      setTimeout(() => { d.remove(); res(); }, 230 / this.speedF());
    });
  },
  banner(text, cls) {
    const bn = this.$('#b-banner');
    if (!bn) return;
    bn.innerHTML = `<div class="bn ${cls || ''}">${esc(text)}</div>`;
  },
  shake() { this.root.classList.remove('shake'); void this.root.offsetWidth; this.root.classList.add('shake'); },
  flash() { const f = document.createElement('div'); f.className = 'flash'; this.root.appendChild(f); setTimeout(() => f.remove(), 400); },
  pulseClass(el, cls, ms) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el && el.classList.remove(cls), ms || 320); },
  clearActing() { $$('.tm.acting', this.root).forEach(t => t.classList.remove('acting')); $$('.chainbadge', this.root).forEach(c => c.remove()); },

  /* ---------- input ---------- */
  control(k, btn) {
    if (this.arena && (k === 'engage' || k === 'charge' || k === 'auto')) return;
    if (k === 'engage') return this.engage();
    if (k === 'charge') return this.charge();
    if (k === 'speed') { S.settings.speed = (S.settings.speed % 3) + 1; saveGame(); btn.textContent = '×' + S.settings.speed; Sound.play('tap'); return; }
    if (k === 'auto') {
      this.auto = !this.auto; S.settings.auto = this.auto; saveGame();
      btn.classList.toggle('on', this.auto); Sound.play('tap');
      if (this.auto) { this.hint(null, true); this.autoTurn(); }
      return;
    }
    if (k === 'menu') return this.menu();
    if (k === 'hint-next') { this.hintStep++; this.hint(); return; }
  },
  target(j) {
    if (!this.b || this.busy) return;
    if (setTarget(this.b, j)) { Sound.play('tap'); this.refreshEnemyMeta(); this.log(`Target: <span class="hl">${esc(this.b.enemies[j].name)}</span>`); if (this.hintStep === 0) { this.hintStep = 1; this.hint(); } }
  },
  tapMember(i) {
    const b = this.b;
    if (!b || this.busy || b.over) return;
    const m = b.team[i];
    if (!m) return;
    if (b.ts.seal > 0 && !m.queued) { Sound.play('error'); this.log('Skills are <span class="hl">silenced</span> this turn.'); return; }
    if (m.stun > 0) { Sound.play('error'); this.log(`${esc(m.name)} is paralyzed and will skip this turn.`); return; }
    const was = m.queued;
    if (toggleQueue(b, i)) {
      Sound.play(was ? 'unqueue' : 'queue');
      this.log(was ? `${esc(m.name)} will attack.` : `${esc(m.name)} will use <span class="hl">${esc(m.skill.n)}</span>.`);
      this.renderTeam(); this.renderHud();
      if (this.hintStep === 1 && !was) { this.hintStep = 2; this.hint(); }
    } else {
      Sound.play('error');
      this.log(m.ally ? 'This ally\'s skill was already used this quest.' : `Not enough SP for ${esc(m.skill.n)} (needs ${m.skill.c}).`);
    }
  },
  skillInfo(i) {
    const m = this.b.team[i];
    if (!m) return;
    $$('.skill-pop', this.root).forEach(p => p.remove());
    const d = document.createElement('div');
    d.className = 'skill-pop';
    d.innerHTML = `<div class="sk-h"><b>${esc(m.skill.n)}</b><span class="mono" style="color:var(--sp)">${m.ally ? 'Free · once' : m.skill.c + ' SP'}</span></div><p>${esc(skillDesc(m.skill))}</p>
      <small class="muted">${elIcon(m.el)} ${esc(m.name)} · Lv ${m.lv} · ATK ${fmt(m.atk)} · PSI ${fmt(m.psi)}${m.ally ? ' · ' + esc(m.allyName) : ''}</small><small class="muted">Tap to close.</small>`;
    this.root.appendChild(d);
    setTimeout(() => d.remove(), 6000);
  },
  hint(stepOverride, close) {
    $$('.b-hint', this.root).forEach(h => h.remove());
    if (close || this.hintStep < 0) return;
    const steps = [
      ['Target', 'Tap an enemy to focus your attacks on it.'],
      ['Skills', 'Tap one of your Wraiths to queue its skill. Skills cost SP, shown on each card. The SP gauge starts full and refills by 1 every turn.'],
      ['Order & Chains', 'Wraiths act left to right. Drag a card to reorder. Neighbors of the same element build a Chain for bonus damage.'],
      ['Engage', 'Press ENGAGE to play the turn, or CHARGE to skip attacking: +20% max SP and half damage taken this turn. Hold a card to read its skill. AUTO plays turns for you.'],
    ];
    if (this.hintStep >= steps.length) { this.hintStep = -1; S.tut.b1 = true; saveGame(); return; }
    const [h, t] = steps[this.hintStep];
    const d = document.createElement('div');
    d.className = 'b-hint';
    d.innerHTML = `<button type="button" class="btn small" data-b="hint-next">${this.hintStep === steps.length - 1 ? 'Got it' : 'Next'}</button><b>${h}.</b> ${t}`;
    this.root.appendChild(d);
  },
  menu() {
    if (this.busy) return;
    let confirmRetreat = false;
    const body = Modal.open(`<h2>Paused</h2><p class="muted">${esc(this.b.title)} · Wave ${this.b.wave + 1}/${this.b.waves.length}</p>${battleBonusHTML(this.b)}
      <div class="list"><button type="button" class="btn primary wide" data-m="resume">Resume</button>
      <button type="button" class="btn wide" data-m="guide">How to play</button>
      <button type="button" class="btn danger wide" data-m="retreat">Retreat${this.b.kind === 'rift' ? ' (keeps damage dealt)' : this.arena ? ' (counts as a loss)' : this.b.kind === 'exp' ? ' (ends the expedition)' : this.b.kind === 'rival' || this.b.kind === 'duel' ? ' (counts as a loss)' : ' (stamina is not refunded)'}</button></div>`, { onClose: () => this.resumeAuto() });
    body.addEventListener('click', e => {
      const b = e.target.closest('[data-m]');
      if (!b) return;
      if (b.dataset.m === 'resume') Modal.close();
      else if (b.dataset.m === 'guide') { Modal.close(); Modal.open(`<h2>How to Play</h2>${GUIDE.slice(1, 10).map(([h, p]) => `<div class="panel"><h3 style="color:var(--amber-hi)">${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}<button type="button" class="btn primary wide" data-act="modal-close">Back to battle</button>`, { onClose: () => this.resumeAuto() }); }
      else if (b.dataset.m === 'retreat') {
        if (!confirmRetreat) { confirmRetreat = true; b.textContent = 'Tap again to retreat'; return; }
        Modal.close();
        this.b.over = this.b.kind === 'rift' ? 'timeout' : 'retreat';
        this.finish();
      }
    });
  },

  /* ---------- turn flow ---------- */
  // restart the AUTO loop after a menu / dialog closes (it stops while any modal is open)
  resumeAuto() {
    if (this.auto && this.b && !this.b.over && !this.busy) setTimeout(() => this.autoTurn(), 350);
  },
  // Charge: the whole formation braces instead of acting (+20% max SP, half damage taken this turn)
  charge() {
    const b = this.b;
    if (!b || this.busy || b.over || b.pendingWave || Modal.isOpen()) return;
    b.charging = true;
    return this.engage();
  },
  setActions(on) {
    for (const id of ['#b-engage', '#b-charge']) { const el = this.$(id); if (el) el.disabled = !on; }
  },
  async engage() {
    const b = this.b;
    if (!b || this.busy || b.over || b.pendingWave || Modal.isOpen()) return; // never run a turn behind a menu
    $$('.skill-pop', this.root).forEach(p => p.remove());
    if (this.hintStep >= 0) { this.hintStep = -1; S.tut.b1 = true; saveGame(); this.hint(null, true); }
    this.busy = true;
    this.setActions(false);
    const evs = resolveTurn(b);
    try { await this.play(evs); } catch (err) { console.error(err); }
    await this.afterTurn();
  },
  async afterTurn() {
    const b = this.b;
    if (!b) return;
    this.clearActing();
    this.renderTeam(); this.renderHud(); this.refreshEnemyMeta();
    if (b.pendingWave) {
      await this.wait(350);
      startNextWave(b);
      this.buildEnemies();
      $$('.enemy', this.root).forEach(e => e.classList.add('spawn'));
      Sound.play('wave');
      this.banner(`Wave ${b.wave + 1} / ${b.waves.length}`, 'big');
      this.renderTeam(); this.renderHud();
      await this.wait(500);
    }
    if (b.over) {
      if (b.over === 'lose' && !['rift', 'exp', 'rival', 'duel'].includes(b.kind) && !this.arena) { this.busy = false; this.reviveOffer(); return; }
      await this.wait(600);
      this.finish();
      return;
    }
    this.busy = false;
    this.braceShow = false;
    this.setActions(true);
    this.renderHud();
    if (this.auto) setTimeout(() => this.autoTurn(), 260 / this.speedF());
  },
  autoTurn() {
    if (!this.auto || this.busy || !this.b || this.b.over || this.b.pendingWave || Modal.isOpen()) return;
    autoPlan(this.b);
    this.renderTeam(); this.renderHud(); this.refreshEnemyMeta();
    setTimeout(() => this.engage(), 220 / this.speedF());
  },
  reviveOffer() {
    const b = this.b;
    const cost = [3, 5, 8, 12][Math.min(3, b.revives)];
    const body = Modal.open(`<div class="res-title lose">FORMATION DOWN</div><p class="muted" style="text-align:center">Your team HP reached zero. Revive restores full HP and SP and clears ailments.</p>
      <div class="list"><button type="button" class="btn primary wide" data-r="revive" ${S.ae >= cost ? '' : 'disabled'}>Revive <span class="cost-pill">${curIco('ae')}${cost} Aether</span></button>
      <button type="button" class="btn wide" data-r="quit">Retreat</button></div>${S.ae < cost ? `<small class="muted" style="text-align:center">You have ${S.ae} Aether.</small>` : ''}`, { noClose: true });
    body.addEventListener('click', e => {
      const r = e.target.closest('[data-r]');
      if (!r || r.disabled) return;
      Modal.close();
      if (r.dataset.r === 'revive') {
        S.ae -= cost; saveGame();
        reviveTeam(b);
        Sound.play('heal');
        this.banner('Revived', 'big');
        this.renderTeam(); this.renderHud(); this.refreshEnemyMeta();
        this.setActions(true);
        if (this.auto) setTimeout(() => this.autoTurn(), 700);
      } else this.finish();
    });
  },
  finish() {
    const b = this.b;
    if (!b) return;
    document.removeEventListener('keydown', this.keyH);
    window.removeEventListener('resize', this.resizeH);
    if (this.scene) this.scene.stop();
    this.root.remove();
    this.root = null; this.b = null; this.busy = false;
    if (this.onEnd) this.onEnd(b);
  },

  /* ---------- event playback ---------- */
  async play(evs) {
    const b = this.b;
    let act = null;
    for (const e of evs) {
      if (!this.root) return;
      switch (e.t) {
        case 'act': {
          this.clearActing();
          const card = this.teamEl(e.i);
          if (card) card.classList.add('acting');
          if (card && e.chain > 0) { const cb = document.createElement('span'); cb.className = 'chainbadge'; cb.textContent = `CHAIN ×${e.chain + 1}`; card.appendChild(cb); }
          act = e;
          if (e.kind === 'skill') {
            this.banner(e.name, 'skill');
            Sound.play('skill');
            this.log(`<span class="hl">${esc(e.who)}</span> uses ${esc(e.name)}${e.chain ? ` · Chain ×${e.chain + 1}` : ''}`);
            await this.wait(330);
          } else {
            this.log(`${esc(e.who)} attacks${e.chain ? ` · Chain ×${e.chain + 1}` : ''}`);
            await this.wait(80);
          }
          break;
        }
        case 'hit': {
          const en = this.enemyEl(e.j);
          const enemy = b.enemies[e.j];
          const srcCard = typeof e.src === 'number' ? this.teamEl(e.src) : null;
          const color = act ? ELEMENTS[act.el].color : '#fff';
          const aoe = act && act.tg === 'all';
          if (e.src === 'support') { /* orb already shown */ }
          else if (srcCard && act && act.st === 'psi' && !aoe) await this.orb(srcCard, en, color);
          if (aoe) this.fxAt(en, 'burst', color);
          else if (!(act && act.st === 'psi')) this.fxAt(en, 'slash', color);
          this.pulseClass(en, 'hit', 300);
          const cls = (e.crit ? 'crit ' : '') + (e.em > 1 ? 'adv' : e.em < 1 ? 'res' : '');
          this.float(en, fmt(e.dmg), cls);
          this.refreshEnemy(e.j, e.hp);
          if (e.crit) this.sparks(en, '#ffe066', 8);
          Sound.play(e.crit ? 'crit' : (act && act.st === 'psi' ? 'psi' : 'hit'));
          if (enemy && enemy.boss && e.dmg > enemy.hpMax * 0.08) this.shake();
          await this.wait(aoe ? 70 : e.crit ? 230 : 150);
          break;
        }
        case 'kill': {
          const en = this.enemyEl(e.j);
          this.sparks(en, ELEMENTS[b.enemies[e.j].curEl].glow, 14);
          if (en) { const it = $('.e-intent', en); if (it) it.remove(); en.classList.add('dead'); }
          Sound.play('kill');
          this.log(`<span class="hl">${esc(b.enemies[e.j].name)}</span> is down.`);
          await this.wait(240);
          break;
        }
        case 'heal': {
          this.float(this.$('.thp'), '+' + fmt(e.amt), 'heal', -6);
          this.renderHud(e.hp);
          Sound.play('heal');
          await this.wait(e.kind === 'regen' ? 160 : 220);
          break;
        }
        case 'shield': this.float(this.$('.thp'), '+SHIELD', 'block', -6); this.renderHud(undefined, undefined, e.shield); Sound.play('shield'); await this.wait(180); break;
        case 'tstatus': {
          const lab = ST_LABEL[e.kind] || [e.kind.toUpperCase(), ''];
          if (lab[1] === 'bad') { this.banner(lab[0], 'enemy'); Sound.play('status'); }
          else this.float(this.$('.thp'), lab[0], 'heal', -6);
          this.renderHud();
          await this.wait(lab[1] === 'bad' ? 380 : 160);
          break;
        }
        case 'estatus': {
          const en = this.enemyEl(e.j);
          this.float(en, EST_LABEL[e.kind] || e.kind, 'res', -40);
          if (en) $('.e-st', en).innerHTML = this.enemyStatus(b.enemies[e.j]);
          if (e.kind === 'enrage') { this.banner(b.enemies[e.j].name + ' is enraged!', 'enemy'); this.shake(); }
          await this.wait(140);
          break;
        }
        case 'sp': { this.renderHud(undefined, e.sp); if (e.gain) this.float(this.$('.tsp'), '+' + e.gain + ' SP', 'sp', -4); break; }
        case 'reflect': {
          const c = this.teamEl(e.i);
          this.fxAt(this.enemyEl(e.j), 'burst', '#fff6d8');
          this.float(c || this.$('.thp'), '−' + fmt(e.dmg || e.blocked), e.dmg ? 'phit' : 'block', -20);
          this.renderHud(e.hp, undefined, e.shield);
          await this.wait(110);
          break;
        }
        case 'shuffle': { this.pulseClass(this.$('#b-team'), 'braced', 700); this.renderTeam(); Sound.play('queue'); this.log('The formation <span class="hl">changes places</span>!'); await this.wait(420); break; }
        case 'react': {
          const en = this.enemyEl(e.j);
          this.banner(e.name, 'react');
          this.fxAt(en, 'burst', '#fff2b0');
          this.sparks(en, '#ffd35a', 14);
          Sound.play('crit');
          this.refreshEnemyMeta();
          this.log(`Reaction: <span class="hl">${esc(e.name)}</span>`);
          act = null;
          await this.wait(320);
          break;
        }
        case 'phoenix': this.banner('Phoenix Ash', 'big'); this.renderHud(e.hp); Sound.play('reveal5'); this.flash(); await this.wait(700); break;
        case 'charge': {
          this.braceShow = true;
          this.banner('Charge', 'skill');
          Sound.play('shield');
          this.pulseClass(this.$('#b-team'), 'braced', 900);
          this.renderTeam(); this.renderHud(undefined, e.sp);
          this.float(this.$('.tsp'), '+' + e.gain + ' SP', 'sp', -4);
          this.log(`The formation braces: <span class="hl">+${e.gain} SP</span>, damage taken −${Math.round(e.guard * 100)}% this turn.`);
          await this.wait(520);
          break;
        }
        case 'support': {
          const en = this.enemyEl(e.j);
          this.banner(`${e.name} · Support strike`, 'skill');
          const top = { getBoundingClientRect: () => { const R = this.root.getBoundingClientRect(); return { left: R.left + R.width / 2, top: R.top + 30, width: 0, height: 0 }; } };
          await this.orb(top, en, ELEMENTS[e.el].color);
          act = { el: e.el, st: 'psi' };
          break;
        }
        case 'pskip': { const c = this.teamEl(e.i); this.float(c, 'PARALYZED', 'res', -30); if (c) c.classList.remove('stun'); await this.wait(180); break; }
        case 'waveclear': this.clearActing(); this.banner('Wave clear', 'big'); Sound.play('wave'); await this.wait(650); break;
        case 'victory': this.clearActing(); this.banner(b.kind === 'rift' ? 'Rift sealed' : 'Victory', 'big'); await this.wait(900); break;
        case 'ephase': this.clearActing(); act = null; await this.wait(180); break;
        case 'eattack': { const en = this.enemyEl(e.j); this.pulseClass(en, 'lunge', 340); await this.wait(120); break; }
        case 'eskill': {
          const en = this.enemyEl(e.j);
          this.pulseClass(en, 'lunge', 340);
          this.banner(e.name, 'enemy');
          this.log(`<span class="hl">${esc(b.enemies[e.j].name)}</span> uses ${esc(e.name)}!`);
          if (e.big) { this.flash(); this.shake(); Sound.play('big'); await this.wait(420); }
          else { Sound.play('status'); await this.wait(330); }
          break;
        }
        case 'phit': {
          const c = this.teamEl(e.i);
          this.pulseClass(c, 'hurt', 320);
          this.float(c, e.dmg > 0 ? '-' + fmt(e.dmg) : 'BLOCKED', e.dmg > 0 ? 'team' + (e.em > 1 ? ' adv' : e.em < 1 ? ' res' : '') : 'block', -36);
          if (e.blocked && e.dmg > 0) this.float(c, `${fmt(e.blocked)} blocked`, 'block', -60);
          this.renderHud(e.hp, undefined, e.shield);
          Sound.play(e.big ? 'big' : 'hurt');
          if (e.big) this.shake();
          await this.wait(e.big ? 260 : 140);
          break;
        }
        case 'pstatus': { const c = this.teamEl(e.i); if (c) c.classList.add('stun'); this.float(c, 'PARALYZED', 'res', -40); Sound.play('status'); await this.wait(200); break; }
        case 'pdot': this.float(this.$('.thp'), '-' + fmt(e.dmg) + ' poison', 'team', -6); this.renderHud(e.hp); await this.wait(200); break;
        case 'edot': { const en = this.enemyEl(e.j); this.float(en, fmt(e.dmg), 'res'); this.refreshEnemy(e.j, e.hp); await this.wait(140); break; }
        case 'eheal': { const en = this.enemyEl(e.j); this.float(en, 'HEAL', 'heal', -30); this.refreshEnemy(e.j, e.hp); Sound.play('heal'); await this.wait(200); break; }
        case 'echarge': {
          const en = this.enemyEl(e.j);
          this.pulseClass(en, 'lunge', 340);
          this.banner(`${b.enemies[e.j].name} is charging ${e.name}`, 'enemy');
          this.log(`<span class="hl">Warning:</span> ${esc(e.name)} in ${e.turns} turn${e.turns > 1 ? 's' : ''}. Shield, guard or burst it down.`);
          Sound.play('charge');
          if (en) { let it = $('.e-intent', en); if (!it) { it = document.createElement('div'); it.className = 'e-intent'; $('.e-sprite', en).appendChild(it); } it.textContent = 'CHARGING ' + e.turns; }
          await this.wait(520);
          break;
        }
        case 'echarging': { const en = this.enemyEl(e.j); if (en) { const it = $('.e-intent', en); if (it) it.textContent = 'CHARGING ' + e.turns; } this.float(en, 'CHARGING', 'res', -40); await this.wait(220); break; }
        case 'eskip': this.float(this.enemyEl(e.j), 'PARALYZED', 'res', -40); await this.wait(200); break;
        case 'espawn': {
          const f = this.$('#b-field');
          const tmp = document.createElement('div');
          tmp.innerHTML = this.enemyHTML(b.enemies[e.j], e.j);
          const node = tmp.firstElementChild;
          node.classList.add('spawn');
          f.appendChild(node);
          await this.wait(380);
          break;
        }
        case 'eshift': {
          const en = this.enemyEl(e.j);
          this.pulseClass(en, 'shifted', 600);
          this.refreshEnemyMeta();
          this.banner(`${b.enemies[e.j].name} shifts to ${ELEMENTS[e.el].name}`, 'enemy');
          Sound.play('charge');
          await this.wait(520);
          break;
        }
        case 'flee': { const en = this.enemyEl(e.j); this.float(en, 'FLED', 'res', -30); if (en) en.classList.add('fled'); await this.wait(260); break; }
        case 'defeat': this.banner('Formation down', 'big lose'); Sound.play('lose'); await this.wait(900); break;
        case 'timeout': this.banner(b.kind === 'rift' ? 'Rift collapsing' : 'Time is up', 'big'); await this.wait(900); break;
      }
    }
  },
};
