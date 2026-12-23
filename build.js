// Assembles src/* into a single self-contained HTML page: dist/wraithbinder.html (art is served beside it from dist/art).
// dist/index.html is the same page inside a complete document, for hosts that serve the file as it is.
const fs = require('fs');
const path = require('path');
const src = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const CSS = ['style.css', 'battle.css', 'ornate.css', 'modes.css'];
const JS = ['data.js', 'vouchers.js', 'mods.js', 'engine.js', 'game.js', 'bondtales.js', 'bonds.js', 'expedition.js', 'rivals.js', 'patrol.js', 'events.js', 'realism.js', 'art-core.js', 'sprites.js', 'fx.js', 'orn.js', 'audio.js', 'portraits.js', 'ui.js', 'battle-ui.js', 'social.js', 'modes-ui.js', 'expedition-ui.js', 'rivals-ui.js', 'patrol-ui.js', 'events-ui.js', 'bonds-ui.js', 'main.js'];
const css = CSS.map(src).join('\n');
const js = JS.map(f => `/* ---- ${f} ---- */\n` + src(f)).join('\n;\n');
const wrapped = `(function(){'use strict';\n${js}\n})();`;
const html = src('template.html').replace('/*__CSS__*/', () => css).replace('/*__JS__*/', () => wrapped);
if (html.includes('</script>', html.indexOf('<script>') + 8) && html.indexOf('</script>', html.indexOf('<script>') + 8) !== html.lastIndexOf('</script>')) {
  throw new Error('A stray </script> sequence inside the JS would break the page.');
}
const HEAD = `<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n`;
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
const out = path.join(__dirname, 'dist', 'wraithbinder.html');
fs.writeFileSync(out, html);
fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), HEAD + html + '\n</body></html>');
console.log('built', out, (html.length / 1024).toFixed(1) + ' KB');
module.exports = { JS, CSS };
