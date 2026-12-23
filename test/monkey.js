// Random tapping through every screen for ~45 s; any script error, NaN or stuck modal fails.
const { open } = require('./web'); const saves = require('./saves')(); const { t, done } = require('./load');
const seed = Number(process.argv[2]) || 1, size = process.argv[3] || 'phone'; let x = seed * 7919; const R = () => (x = (x * 16807) % 2147483647) / 2147483647;
(async () => {
  const save = JSON.parse(JSON.stringify(seed % 2 ? saves.mid : saves.vet)); save.settings.speed = 3; save.settings.casual = true; save.settings.auto = true;
  const g = await open({ size, save, now: '2026-12-23T12:00:00Z' }); const p = g.page; await g.start(); const seen = new Set(), acts = new Set(); let n = 0, bad = []; const t0 = Date.now();
  while (Date.now() - t0 < 45000) {
    const r = await p.evaluate(rv => {
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; };
      const st = document.querySelector('#story:not([hidden])'); if (st) { (rv < .3 ? st.querySelector('[data-skip]') : st).click(); return 'story'; }
      const top = [...document.querySelectorAll('#overlay .modal-back')].pop(), root = top || document.querySelector('#battle') || document.body;
      if (/undefined|NaN|\[object/.test(root.innerText)) window.__bad = root.innerText.match(/.{0,40}(undefined|NaN|\[object).{0,40}/)[0];
      let l = [...root.querySelectorAll('button:not([disabled])')].filter(vis).filter(b => !/^(reset|title-|import|export|copy-code)/.test(b.dataset.act || '') && b.dataset.b !== 'menu' && b.dataset.m !== 'retreat' && !b.closest('#summonfx[hidden]'));
      if (!l.length) return 'none'; const b = l[Math.floor(rv * l.length)]; const k = b.dataset.act || b.dataset.b || b.dataset.r || b.dataset.rc || b.id || b.className; b.click(); return k + (b.dataset.to ? ':' + b.dataset.to : '');
    }, R()).catch(e => { bad.push(String(e).slice(0, 200)); return 'err'; });
    acts.add(r); n++; await p.waitForTimeout(r === 'story' ? 10 : 25);
    if (n % 40 === 0) { const b = await p.evaluate(() => { const b = window.__bad; window.__bad = 0; return b; }); if (b) bad.push(b); }
  }
  t(`monkey ${seed} ${size}: ${n} taps, ${acts.size} actions`, !bad.length && !g.errors.length, bad.concat(g.errors).slice(0, 4)); const s = await g.save(); t('save is valid', s && s.cards.length > 0 && Object.values(s.items).every(v => v >= 0) && s.ae >= 0 && s.cr >= 0 && s.bp >= 0);
  if (process.env.V) console.log([...acts].join(' ')); await g.close(); done('monkey ' + seed + ' ' + acts.size + ' kinds of action');
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
