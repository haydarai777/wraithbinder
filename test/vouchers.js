const load = require('./load'); const { t, done } = load; const G = load();
(async () => {
  const L = Object.entries(G.VOUCHERS.list); t('301 codes', L.length === 301 && L.every(([k, v]) => /^[0-9a-f]{32}$/.test(k) && G.voucherPrize(v).amount > 0));
  G.S = G.newState('V'); const r = await G.redeemVoucher('000000000000'); t('wrong code refused', /not valid/.test(r.err)); t('malformed refused', /12 characters/.test((await G.redeemVoucher('abc')).err));
  const src = require('fs').readFileSync(__dirname + '/../dist/index.html', 'utf8'); t('no plain codes in the page', !/[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}(?!X)/.test(src.replace(/XXXX-XXXX-XXXX/g, '')));
  done('vouchers');
})();
