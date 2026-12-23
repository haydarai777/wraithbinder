// Rebuilds framed card art (art/c) from the creature sprites (art/s) with the page's own ?bake hook.
const { open } = require('../test/web'); const fs = require('fs'), path = require('path');
(async () => {
  const D = path.join(__dirname, '..', 'dist', 'art');
  const w = Number(process.argv[2]) || 400, only = process.argv.slice(3);
  const p = await open({ query: '?bake' });
  const keys = await p.page.evaluate(() => window.__keys);
  let n = 0;
  for (const k of keys) {
    const out = path.join(D, 'c', k + '.webp');
    if (only.length ? !only.includes(k) : fs.existsSync(out)) continue;
    const url = await p.page.evaluate(([k, w]) => window.__bake(k, 'art/s/' + k + '.webp', w), [k, w]);
    fs.writeFileSync(only.length && process.env.OUT ? path.join(process.env.OUT, k + '.webp') : out, Buffer.from(url.split(',')[1], 'base64')); n++;
  }
  console.log('baked', n); await p.close();
})();
