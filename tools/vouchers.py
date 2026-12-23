#!/usr/bin/env python3
"""Adds voucher codes. Only salted hashes go into src/vouchers.js; the plain codes are written to private/, which git ignores.
  python3 tools/vouchers.py --cur ae --amount 1000 --count 5            digits only
  python3 tools/vouchers.py --cur cr --amount 25000 --count 1 --mixed   letters and digits
Keep the private file yourself: the codes cannot be recovered from the hashes."""
import argparse, hashlib, os, re, secrets, time
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SRC = os.path.join(ROOT, 'src', 'vouchers.js')
ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'   # no 0/O, 1/I
ap = argparse.ArgumentParser(); ap.add_argument('--cur', choices=['cr', 'ae', 'bp'], required=True); ap.add_argument('--amount', type=int, required=True); ap.add_argument('--count', type=int, default=1); ap.add_argument('--mixed', action='store_true'); ap.add_argument('--dry', action='store_true')
a = ap.parse_args(); assert a.amount > 0 and 0 < a.count <= 500
js = open(SRC).read(); salt = bytes.fromhex(re.search(r"salt: '([0-9a-f]+)'", js).group(1)); it = int(re.search(r'iter: (\d+)', js).group(1)); have = set(re.findall(r"'([0-9a-f]{32})': \[", js))
def make():
    while True:
        c = ''.join(secrets.choice(ALPHA if a.mixed else '0123456789') for _ in range(12))
        if not a.mixed or (re.search(r'\d', c) and re.search('[A-Z]', c)): return c
rows, codes = [], []
while len(codes) < a.count:
    c = make(); h = hashlib.pbkdf2_hmac('sha256', c.encode(), salt, it, 16).hex()
    if h in have: continue
    have.add(h); codes.append(c); rows.append(f"  '{h}': ['{a.cur}', {a.amount}],")
if a.dry: print('ok,', len(codes), 'codes made, nothing written'); raise SystemExit
head, body = js.split('list: {\n', 1); lines, tail = body.rsplit('\n} };', 1); lines = sorted(lines.split('\n') + rows)
os.makedirs(os.path.join(ROOT, 'private'), exist_ok=True); out = os.path.join(ROOT, 'private', time.strftime('voucher-%Y%m%d-%H%M%S.txt'))
with open(out, 'w') as f: f.write(f'{a.amount} {a.cur} each, one use per save\n' + '\n'.join(re.sub(r'(.{4})(?=.)', r'\1-', c) for c in codes) + '\n')
open(SRC, 'w').write(head + 'list: {\n' + '\n'.join(lines) + '\n} };' + tail); print('added', len(codes), 'codes ->', out); print('Now run: node build.js, then publish dist/index.html')
