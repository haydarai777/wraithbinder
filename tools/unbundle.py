"""Rebuild src/ from a published index.html (the build only concatenates files, so nothing is lost).
usage: python tools/unbundle.py PUBLISHED.html"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = open(sys.argv[1], encoding='utf8').read()
i = raw.index('<title>Wraithbinder')
page = raw[i:]
j = page.rfind('</body></html>')
if j > 0:
    page = page[:j]
page = page.rstrip('\n') + '\n'
a = page.index('<script>\n') + len('<script>\n')
b = page.rindex('</script>')
wrapped = page[a:b]
head = "(function(){'use strict';\n"
k = wrapped.index(head)
js = wrapped[k + len(head):wrapped.rindex('\n})();')]
css_a = page.index('<style>') + len('<style>')
css_b = page.index('</style>')
css = page[css_a:css_b]
parts = re.split(r'(?:^|\n;\n)/\* ---- ([\w-]+\.js) ---- \*/\n', js)
out = {}
for n, body in zip(parts[1::2], parts[2::2]):
    out[n] = body
order = parts[1::2]
os.makedirs(os.path.join(ROOT, 'src'), exist_ok=True)
for n, body in out.items():
    open(os.path.join(ROOT, 'src', n), 'w', encoding='utf8').write(body)
m1 = css.index('/* ---------- battle ---------- */')
m2 = css.index('/* ---------- ornate layer')
lead = len(css) - len(css.lstrip('\n'))
sheets = {'style.css': css[lead:m1].rstrip('\n') + '\n', 'battle.css': css[m1:m2].rstrip('\n') + '\n', 'ornate.css': css[m2:].rstrip('\n') + '\n'}
for n, body in sheets.items():
    open(os.path.join(ROOT, 'src', n), 'w', encoding='utf8').write(body)
tpl = page[:css_a] + '\n/*__CSS__*/\n' + page[css_b:a] + '/*__JS__*/' + page[b if wrapped.endswith('})();') else a + wrapped.rindex('})();') + 5:]
open(os.path.join(ROOT, 'src', 'template.html'), 'w', encoding='utf8').write(tpl)
print('order', order)
print({n: body.count('\n') for n, body in out.items()})
