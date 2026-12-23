// Every Expedition encounter and every rival opens with its picture loaded and inside the frame.
const { open } = require('./web'); const saves = require('./saves')(); const load = require('./load'); const { t, done } = load; const G = load();
const size = process.argv[2] || 'phone', part = process.argv[3] || 'all';
const pic = p => p.evaluate(() => { const i = document.querySelector('.ex-scene .ex-face, .rv-stage .ex-face'); if (!i) return { none: true }; const a = i.getBoundingClientRect(), b = i.parentElement.getBoundingClientRect(); const v = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); return { ok: i.tagName !== 'IMG' || i.naturalWidth > 0, tag: i.tagName + '.' + i.className, src: (i.getAttribute('src') || '').slice(0, 60), w: Math.round(a.width), h: Math.round(a.height), seen: Math.round(v), box: Math.round(b.height) }; });
(async () => {
  if (part !== 'rivals') {
    const seed = JSON.parse(JSON.stringify(saves.mid));
    const g0 = await open({ size, save: seed, now: '2026-12-23T12:00:00Z' }); await g0.start();
    await g0.page.click('#screen [data-to="expedition"]'); await g0.page.click('[data-act="ex-auto"]'); await g0.page.click('[data-act="ex-start"]'); await g0.page.waitForTimeout(300);
    const base = await g0.save(); await g0.close();
    const one = async ev => {
      const save = JSON.parse(JSON.stringify(base)); save.exp.run.ev = ev.id;
      const g = await open({ size, save, now: '2026-12-23T12:00:00Z' }); await g.start();
      await g.page.click('#screen [data-to="expedition"]'); await g.page.waitForSelector('.ex-scene'); await g.page.waitForTimeout(700);
      const r = await pic(g.page); t(`${ev.id} (${ev.who}) picture`, r.ok && r.w > 60 && r.seen > 0.7 * r.box, r);
      const o = await g.overflow(); t(`${ev.id} fits`, !o.length, o); t(`${ev.id} clean`, !g.errors.length, g.errors);
      await g.shot(`sc-${ev.id}-${size}`); await g.close();
    };
    const evs = G.EXP_EVENTS.slice(); await Promise.all([0, 1, 2].map(async () => { while (evs.length) await one(evs.shift()); }));
  }
  if (part !== 'events') {
    const g = await open({ size, save: saves.vet || saves.end || saves.veteran || saves.late || saves.mid }); await g.start(); await g.page.click('#screen [data-to="rivals"]');
    await g.page.waitForTimeout(600); const r = await pic(g.page); t('rival picture', r.ok && r.w > 60 && r.seen > 0.7 * r.box, r); await g.shot('sc-rival-' + size);
    t('rival clean', !g.errors.length, g.errors); await g.close();
  }
  done('e2e-scenes ' + size);
})();
