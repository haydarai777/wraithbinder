/* ============================================================
   WRAITHBINDER — synthesized sound effects & ambient music
   ============================================================ */
const Sound = {
  ctx: null, master: null, sfxBus: null, musBus: null, noiseBuf: null,
  musicTimer: null, track: null, step: 0, nextT: 0,

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.8; this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain(); this.sfxBus.gain.value = 0.55; this.sfxBus.connect(this.master);
      this.musBus = this.ctx.createGain(); this.musBus.gain.value = 0.22; this.musBus.connect(this.master);
      const len = this.ctx.sampleRate * 0.5;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ctx = null; }
    if (this.ctx && this.track && S && S.settings.music && !this.musicTimer) { const t = this.track; this.track = null; this.music(t); }
  },
  on() { return this.ctx && S && S.settings.sfx; },

  tone(freq, dur, type, vol, when, slide, bus) {
    const c = this.ctx; const t = when || c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || this.sfxBus); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq, when, q) {
    const c = this.ctx; const t = when || c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq || 1200; f.Q.value = q || 0.8;
    const g = c.createGain();
    g.gain.setValueAtTime(vol || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxBus); s.start(t); s.stop(t + dur + 0.02);
  },

  play(name) {
    if (!this.on()) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'tap': this.tone(660, 0.05, 'square', 0.06); break;
      case 'queue': this.tone(520, 0.06, 'square', 0.08); this.tone(780, 0.08, 'square', 0.08, t + 0.05); break;
      case 'unqueue': this.tone(600, 0.06, 'square', 0.06, t, 380); break;
      case 'hit': this.noise(0.09, 0.32, 1800); this.tone(140, 0.09, 'triangle', 0.25, t, 70); break;
      case 'crit': this.noise(0.16, 0.42, 2600, t, 1.4); this.tone(220, 0.16, 'sawtooth', 0.18, t, 90); break;
      case 'psi': this.tone(380, 0.18, 'sine', 0.2, t, 1100); this.noise(0.12, 0.14, 3200, t + 0.12); break;
      case 'skill': this.tone(330, 0.22, 'sawtooth', 0.12, t, 990); this.tone(660, 0.18, 'square', 0.07, t + 0.08, 1320); break;
      case 'heal': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.12, t + i * 0.06)); break;
      case 'shield': this.tone(260, 0.3, 'triangle', 0.18, t, 520); this.tone(390, 0.3, 'sine', 0.1, t + 0.05); break;
      case 'hurt': this.noise(0.12, 0.3, 500, t, 0.6); this.tone(110, 0.14, 'square', 0.12, t, 60); break;
      case 'big': this.noise(0.4, 0.5, 300, t, 0.5); this.tone(90, 0.45, 'sawtooth', 0.25, t, 40); break;
      case 'kill': this.tone(880, 0.08, 'square', 0.08); this.tone(440, 0.25, 'triangle', 0.12, t + 0.05, 110); this.noise(0.3, 0.12, 4000, t + 0.04); break;
      case 'charge': this.tone(200, 0.45, 'sawtooth', 0.1, t, 600); break;
      case 'status': this.tone(300, 0.12, 'square', 0.08, t, 200); break;
      case 'wave': [392, 523, 659].forEach((f, i) => this.tone(f, 0.14, 'square', 0.08, t + i * 0.07)); break;
      case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, i === 5 ? 0.5 : 0.14, 'square', 0.1, t + i * 0.11)); break;
      case 'lose': [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.14, t + i * 0.2)); break;
      case 'levelup': [523, 784, 1046, 1568].forEach((f, i) => this.tone(f, 0.15, 'square', 0.08, t + i * 0.07)); break;
      case 'summon': this.tone(110, 1.6, 'sawtooth', 0.08, t, 880); this.noise(1.4, 0.08, 2000, t, 0.4); break;
      case 'reveal': this.tone(988, 0.1, 'square', 0.07); break;
      case 'reveal4': [659, 880, 1175].forEach((f, i) => this.tone(f, 0.25, 'square', 0.09, t + i * 0.06)); break;
      case 'reveal5': [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.4, 'sawtooth', 0.07, t + i * 0.07)); this.noise(0.8, 0.1, 5000, t + 0.3); break;
      case 'fuse': this.tone(220, 0.5, 'sine', 0.15, t, 880); this.tone(330, 0.5, 'triangle', 0.08, t + 0.1, 1320); break;
      case 'evolve': [262, 330, 392, 523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.3, 'square', 0.07, t + i * 0.08)); break;
      case 'error': this.tone(180, 0.15, 'square', 0.1, t, 140); break;
      case 'coin': this.tone(988, 0.06, 'square', 0.07); this.tone(1318, 0.12, 'square', 0.07, t + 0.06); break;
    }
  },

  /* ---- generative ambient music: minor pentatonic arps over a slow pad ---- */
  TRACKS: {
    home: { bpm: 72, root: 45, scale: [0, 3, 5, 7, 10], prog: [0, -4, -2, -5], arp: 'sine', pad: 0.05, bass: 0.05 },
    battle: { bpm: 118, root: 45, scale: [0, 3, 5, 7, 10], prog: [0, 0, -2, -4], arp: 'square', pad: 0.03, bass: 0.09, drive: true },
    boss: { bpm: 132, root: 43, scale: [0, 1, 5, 7, 8], prog: [0, 1, 0, -2], arp: 'sawtooth', pad: 0.035, bass: 0.1, drive: true },
  },
  music(name) {
    if (!this.ctx || !S || !S.settings.music) { this.stopMusic(); this.track = name; return; }
    if (this.track === name && this.musicTimer) return;
    this.stopMusic();
    this.track = name;
    if (!name) return;
    this.step = 0;
    this.nextT = this.ctx.currentTime + 0.1;
    this.musicTimer = setInterval(() => this.schedule(), 100);
  },
  stopMusic() { if (this.musicTimer) clearInterval(this.musicTimer); this.musicTimer = null; },
  schedule() {
    if (!this.ctx || document.hidden) return;
    const tr = this.TRACKS[this.track];
    if (!tr) return;
    const sixteenth = 60 / tr.bpm / 4;
    while (this.nextT < this.ctx.currentTime + 0.25) {
      const s = this.step;
      const bar = Math.floor(s / 16) % tr.prog.length;
      const root = tr.root + tr.prog[bar];
      const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
      if (s % 16 === 0) {
        [0, 7, 12, 15].forEach(iv => this.tone(mtof(root + 12 + iv), sixteenth * 16, 'triangle', tr.pad, this.nextT, null, this.musBus));
      }
      if (s % 4 === 0 || (tr.drive && s % 2 === 0)) this.tone(mtof(root), sixteenth * (tr.drive ? 1.6 : 3.5), 'sawtooth', tr.bass, this.nextT, null, this.musBus);
      if (s % 2 === 0) {
        const r = mulberry32(s * 7919 + bar)();
        if (r < (tr.drive ? 0.8 : 0.55)) {
          const deg = tr.scale[Math.floor(r * 97) % tr.scale.length];
          const oct = r > 0.5 ? 24 : 12;
          this.tone(mtof(root + oct + deg), sixteenth * 1.8, tr.arp, tr.drive ? 0.04 : 0.05, this.nextT, null, this.musBus);
        }
      }
      if (tr.drive && s % 8 === 4) {
        const c = this.ctx, t = this.nextT;
        const src = c.createBufferSource(); src.buffer = this.noiseBuf;
        const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
        const g = c.createGain(); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
        src.connect(f); f.connect(g); g.connect(this.musBus); src.start(t); src.stop(t + 0.1);
      }
      this.nextT += sixteenth;
      this.step++;
    }
  },
};
