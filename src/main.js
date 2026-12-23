/* ============================================================
   WRAITHBINDER — boot, cloud save, timers, hot reload
   ============================================================ */
const Cloud = {
  status: 'off', ref: null, writing: false, pending: null, lastJson: '', timer: null,
  async init() {
    try {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const uid = await user.id();
      if (!uid) return;
      this.ref = db.doc('data/users/' + uid + '/save');
      const snap = await Promise.race([this.ref.get(), new Promise(r => setTimeout(() => r(null), 10000))]);
      this.status = 'on';
      if (snap && snap.exists) {
        const d = snap.data();
        this.remote = d && typeof d.json === 'string' ? d : null;
      }
      this.reconcile();
    } catch (e) { this.status = 'off'; this.ref = null; }
  },
  // compare the cloud copy with the local one and offer the newer
  reconcile() {
    if (!this.remote || !this.ref) return;
    let remote;
    try { remote = JSON.parse(this.remote.json); } catch (e) { this.remote = null; return; }
    if (!validState(remote)) { this.remote = null; return; }
    const local = S || loadLocal();
    if (!local) {
      if (UI.screen === 'title') { this.remote = null; S = migrate(remote); try { localStorage.setItem(SAVE_KEY, serialize()); } catch (e) { } render(); toast('Cloud save found and loaded.', 'good'); }
      return;
    }
    if ((remote.savedAt || 0) > (local.savedAt || 0) + 5000 && remote.created !== undefined) {
      const r = this.remote; this.remote = null;
      const when = new Date(remote.savedAt).toLocaleString();
      const body = Modal.open(`<h2>Newer cloud save found</h2><p class="muted">Your Claude account has a save from ${esc(when)} (${esc(remote.name)}, Rank ${remote.rank}, ${remote.cards.length} Wraiths). This browser has Rank ${local.rank} with ${local.cards.length} Wraiths.</p>
        <div class="row"><button type="button" class="btn primary" id="cl-load">Load cloud save</button><button type="button" class="btn ghost" id="cl-keep">Keep this browser's save</button></div>`);
      $('#cl-load', body).onclick = () => { S = migrate(remote); saveGame(); Modal.close(); toast('Cloud save loaded.', 'good'); if (UI.screen === 'title') go('home'); else render(); };
      $('#cl-keep', body).onclick = () => { Modal.close(); this.queue(serialize(), true); };
    } else this.remote = null;
  },
  queue(json, now) {
    if (!this.ref) return;
    // ignore saves where only clock-derived fields changed
    const strip = j => j.replace(/"savedAt":\d+,?/, '').replace(/"staTs":\d+,?/, '').replace(/"rcTs":\d+,?/, '');
    if (!now && this.lastJson && strip(json) === strip(this.lastJson)) return;
    this.pending = json;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), now ? 10 : 12000);
  },
  async flush() {
    if (!this.ref || this.writing || !this.pending) return;
    const json = this.pending;
    this.pending = null;
    if (json === this.lastJson) return;
    this.writing = true;
    try {
      await this.ref.set({ json, savedAt: Date.now(), v: SAVE_VERSION });
      this.lastJson = json;
    } catch (e) {
      if (e && (e.code === 'invalid_argument' || e.code === 'not_granted' || e.code === 'revoked' || e.code === 'capability_disabled')) { this.ref = null; this.status = 'off'; }
    }
    this.writing = false;
    if (this.pending) this.flush();
  },
  clear() { if (this.ref) this.ref.delete().catch(() => {}); this.lastJson = ''; },
};
saveHooks.push(json => Cloud.queue(json));

function boot(hot) {
  const bg = $('#bgfx');
  const bgAnim = new SceneAnim(bg, 'hub', { density: 1, seed: 1234 });
  bgAnim.start();
  window.addEventListener('resize', () => bgAnim.resize());
  if (hot && hot.save) { try { const o = JSON.parse(hot.save); if (validState(o)) S = migrate(o); } catch (e) { } }
  if (S && hot && hot.screen && hot.screen !== 'title' && SCREENS[hot.screen]) go(hot.screen, hot.params || {});
  else go('title');
  setInterval(() => {
    if (!S || UI.screen === 'title' || Battle.b) return;
    updateTopbar();
    patrolTick();
    if (UI.screen === 'rift') { const t = $('#rift-timer'); if (t) { syncRift(); t.textContent = 'Next charge in ' + mmss(riftNextMs()); } }
  }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden && S) { try { localStorage.setItem(SAVE_KEY, serialize()); } catch (e) { } Cloud.flush(); } });
  window.addEventListener('pagehide', () => { if (S) { try { localStorage.setItem(SAVE_KEY, serialize()); } catch (e) { } } });
  document.addEventListener('pointerdown', () => Sound.init(), { once: true });
  Cloud.init();
  Social.init();
  setTimeout(warmArt, 1500);
}

(function start() {
  // offline card baking hook (tools/bake.js): compose path-traced creature renders into framed cards
  if (/[?&]bake\b/.test(location.search)) {
    window.__keys = SPECIES_LIST.map(s => s.key);
    const plate = kind => Art.photoBg[kind] ? Promise.resolve() : new Promise(res => {
      const im = new Image();
      im.onload = () => { Art.photoBg[kind] = im; res(); };
      im.onerror = () => res();   // fall back to the painted scene
      im.src = photoURL(kind);
    });
    window.__bake = (key, src, w) => plate(cardScene(SPECIES[key])).then(() => new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => { try { res(Art.photoCard(key, im, w).toDataURL('image/webp', 0.86)); } catch (e) { rej(String(e)); } };
      im.onerror = () => rej('load ' + src);
      im.src = src;
    }));
    return;
  }
  // test hook (tools / e2e only): play any story script on demand
  if (/[?&]storytest\b/.test(location.search)) { window.__story = (lines, opt) => playStory(lines, opt); window.__STORY = STORY; }
  const hot = window.claude && window.claude.hot;
  if (hot && typeof hot.snapshot === 'function') {
    try { hot.snapshot(() => ({ save: S ? serialize() : null, screen: Battle.b ? 'home' : UI.screen, params: UI.params })); } catch (e) { }
  }
  const run = data => boot(data || {});
  if (hot && typeof hot.ready === 'function') hot.ready(run);
  else run(hot && hot.data ? hot.data : {});
})();
