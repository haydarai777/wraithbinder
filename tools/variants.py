#!/usr/bin/env python3
"""Event-form creature art: re-lights existing path-traced renders into new Wraiths (art/s/<key>.webp).
Usage: python3 tools/variants.py [key ...]   then  node tools/bake.js 400  for the framed cards."""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
D = os.path.join(os.path.dirname(__file__), '..', 'dist', 'art', 's'); S = 3   # supersampling for drawn parts
def load(k): return np.asarray(Image.open(f'{D}/{k}.webp').convert('RGBA')).astype(float) / 255
def lum(a): return (a[..., :3] * [0.3, 0.59, 0.11]).sum(-1)
def hexc(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def ramp(v, stops):
    xs = [s[0] for s in stops]; cs = np.array([hexc(s[1]) for s in stops])
    return np.stack([np.interp(v, xs, cs[:, i]) for i in range(3)], -1)
def sat(a): m, n = a[..., :3].max(-1), a[..., :3].min(-1); return np.where(m > 1e-4, (m - n) / np.maximum(m, 1e-4), 0)
def hue(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = a[..., :3].max(-1); d = np.maximum(m - a[..., :3].min(-1), 1e-5)
    return np.where(m == r, ((g - b) / d) % 6, np.where(m == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
def noise(n, seed, o=4):
    R = np.random.default_rng(seed); out = np.zeros((n, n)); amp = 1; tot = 0
    for k in range(o):
        c = 4 * 2 ** k; g = Image.fromarray((R.random((c, c)) * 255).astype('uint8')).resize((n, n), Image.BICUBIC); out += np.asarray(g) / 255 * amp; tot += amp; amp *= .5
    return out / tot
def body_mask(a):   # the creature without its soft ground shadow
    solid = (a[..., 3] > .75).astype('uint8') * 255
    return np.asarray(Image.fromarray(solid).filter(ImageFilter.MedianFilter(3)).filter(ImageFilter.GaussianBlur(.8))) / 255
def img(a): return Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'), 'RGBA')
def contrast(v, lo, hi, g=1): return np.clip((v - lo) / (hi - lo), 0, 1) ** g
def layer(): return Image.new('RGBA', (400 * S, 400 * S), (0, 0, 0, 0))
def down(l): return l.resize((400, 400), Image.LANCZOS)
def over(base, top): base.alpha_composite(top); return base
def glow(im, col, r, k):
    a = np.asarray(im.split()[3].filter(ImageFilter.GaussianBlur(r))).astype(float) / 255 * k; o = np.zeros((400, 400, 4)); o[..., :3] = hexc(col); o[..., 3] = np.clip(a, 0, 1); return img(o)
def crystal(d, x, y, ang, L, W, cols, al=225):
    ux, uy = math.cos(ang), math.sin(ang); px, py = -uy, ux
    b1 = (x + px * W * .5, y + py * W * .5); b2 = (x - px * W * .5, y - py * W * .5); m = (x + ux * L * .1, y + uy * L * .1)
    s1 = (x + ux * L * .72 + px * W * .42, y + uy * L * .72 + py * W * .42); s2 = (x + ux * L * .72 - px * W * .42, y + uy * L * .72 - py * W * .42); ms = (x + ux * L * .68, y + uy * L * .68); t = (x + ux * L, y + uy * L)
    for poly, c in ((( b1, s1, ms, m), cols[0]), ((b2, s2, ms, m), cols[1]), ((s1, t, ms), cols[2]), ((s2, t, ms), cols[1])): d.polygon(poly, fill=tuple(int(v * 255) for v in hexc(c)) + (al,))
    d.line([m, ms, t], fill=(255, 255, 255, 235), width=max(2, int(W * .06))); d.line([b1, s1, t], fill=(255, 255, 255, 150), width=2)
def flecks(n, seed, col, lo=1, hi=3.2, box=(20, 10, 380, 385), al=(90, 230)):
    R = np.random.default_rng(seed); l = layer(); d = ImageDraw.Draw(l)
    for _ in range(n):
        x, y, r = R.uniform(box[0], box[2]) * S, R.uniform(box[1], box[3]) * S, R.uniform(lo, hi) * S * .5; d.ellipse((x - r, y - r, x + r, y + r), fill=tuple(int(v * 255) for v in hexc(col)) + (int(R.uniform(*al)),))
    return down(l)
def back_points(m, xs):   # topmost body pixel per column with the outward direction
    out = []
    for x in xs:
        ys = np.where(m[:, x] > .6)[0]
        if len(ys): out.append((x, ys[0]))
    return out

def rimefang():
    a = load('moonfang'); m = body_mask(a); L = lum(a); n = noise(400, 3, 5)
    v = contrast(L, .03, .78, .72) * .86 + n * .16
    c = ramp(v, [(0, '#07131f'), (.28, '#1d4467'), (.55, '#5fa3cf'), (.78, '#c4ebff'), (1, '#ffffff')])
    eye = (L > .8) & (a[..., 2] > a[..., 0] * 1.02); eye[170:, :] = False
    o = a.copy(); o[..., :3] = c * .93 + a[..., :3] * .07; o[eye, :3] = hexc('#e6ffff')
    sh = 1 - m; o[..., :3] = o[..., :3] * m[..., None] + hexc('#0a1c2c') * sh[..., None]; o[..., 3] = np.where(m > .5, a[..., 3], a[..., 3] * .8)
    out = Image.new('RGBA', (400, 400), (0, 0, 0, 0)); base = img(o); over(out, glow(img(np.dstack([o[..., :3], m])), '#8fdcff', 15, .55))
    l = layer(); d = ImageDraw.Draw(l); R = np.random.default_rng(8)
    pts = back_points(m, range(150, 312, 11))
    for i, (x, y) in enumerate(pts):
        k = 1 - abs(i - len(pts) * .42) / len(pts); ang = -math.pi / 2 + (x - 215) / 260 + R.uniform(-.16, .16)
        for q in (-1, 1): crystal(d, (x + q * 4) * S, (y + 13) * S, ang + q * .28, R.uniform(24, 34) * k * S, R.uniform(7, 10) * S, ('#8fd0f2', '#3f87b8', '#e8fbff'), 205)
        crystal(d, x * S, (y + 14) * S, ang, R.uniform(44, 66) * (k + .15) * S, R.uniform(10, 14) * S, ('#bfeaff', '#4f9ccb', '#ffffff'), 235)
    ice = down(l); over(out, glow(ice, '#7fd8ff', 7, .7)); over(out, ice); over(out, base)
    e = np.zeros((400, 400, 4)); e[..., :3] = hexc('#9ff4ff'); e[..., 3] = np.asarray(Image.fromarray((eye * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5))) / 255 * 1.5; over(out, img(e))
    over(out, flecks(95, 5, '#eefaff', .8, 3)); mist = noise(400, 12, 4); y = np.linspace(0, 1, 400)[:, None]; f = np.zeros((400, 400, 4)); f[..., :3] = hexc('#cfeeff'); x = np.linspace(-1, 1, 400)[None]
    f[..., 3] = np.clip(mist - .42, 0, 1) * 1.6 * np.clip((y - .74) * 6, 0, 1) * np.clip((1 - y) * 8, 0, 1) * np.clip(1.15 - np.abs(x) * 1.25, 0, 1); return over(out, img(f))

def ringmaster():
    a = load('hollowregent'); m = body_mask(a); L = lum(a); h, s = hue(a), sat(a); yy, xx = np.mgrid[0:400, 0:400]
    gold = (s > .28) & (h > .04) & (h < .2); cape = (s > .16) & ((h > .8) | (h < .03))
    o = a.copy(); red = ramp(contrast(L, .02, .5, .8), [(0, '#1b0206'), (.35, '#7d0f1c'), (.7, '#e2433b'), (1, '#ffd9b8')])
    ivory = ramp(contrast(L, .02, .55, .8), [(0, '#241a14'), (.4, '#a08a68'), (.75, '#f3e2bd'), (1, '#ffffff')]); brass = ramp(contrast(L, .02, .6, .75), [(0, '#241003'), (.4, '#a8641a'), (.75, '#ffc65c'), (1, '#fff6d2')])
    stripe = ((xx + (yy - 200) * .28) / 17 % 2 < 1); coat = np.where(stripe[..., None], red, ivory)
    chest = (yy > 128) & (yy < 215) & (np.abs(xx - 172) < 34)
    o[..., :3] = np.where(chest[..., None], red, brass); o[cape, :3] = coat[cape]; o[(yy > 232) & ~cape & (xx < 215) & (xx > 128), :3] = coat[(yy > 232) & ~cape & (xx < 215) & (xx > 128)]
    crown = yy < 86; o[crown, :3] = brass[crown]; face = (yy > 84) & (yy < 124) & (np.abs(xx - 172) < 17) & (s < .22) & (L > .25); o[face, :3] = np.clip(ramp(contrast(L, .1, .8, .7), [(0, '#8a7f86'), (.6, '#f7f2ee'), (1, '#ffffff')])[face], 0, 1)
    sword = (yy > 222) & (np.abs(xx - 153) < 8) & (s < .2); o[sword, :3] = ramp(contrast(L, .1, .8), [(0, '#5a6572'), (1, '#ffffff')])[sword]
    o[..., :3] = o[..., :3] * m[..., None] + hexc('#16060a') * (1 - m)[..., None]
    out = Image.new('RGBA', (400, 400), (0, 0, 0, 0)); over(out, glow(img(np.dstack([o[..., :3], m])), '#ff8a3c', 16, .5)); over(out, img(o))
    l = layer(); d = ImageDraw.Draw(l); R = np.random.default_rng(4)
    for t in ((158, 104), (184, 104)): d.ellipse(((t[0] - 3) * S, (t[1] - 2.2) * S, (t[0] + 3) * S, (t[1] + 2.2) * S), fill=(255, 190, 80, 255))
    d.arc((160 * S, 104 * S, 184 * S, 120 * S), 25, 155, fill=(178, 20, 34, 255), width=int(2.4 * S))
    for i in range(9):   # paper lanterns and playing cards on an arc
        t = math.pi * (1.06 + .88 * i / 8); cx, cy = 186 + math.cos(t) * 158, 188 + math.sin(t) * 150
        if i % 2 == 0:
            w = 13; col = ('#ff5a3c', '#ffc04a', '#ff7f9f')[i // 2 % 3]; d.line([(cx * S, (cy - 26) * S), (cx * S, (cy - 13) * S)], fill=(255, 220, 160, 170), width=3); d.ellipse(((cx - w) * S, (cy - 14) * S, (cx + w) * S, (cy + 14) * S), fill=tuple(int(v * 255) for v in hexc(col)) + (235,))
            for q in (-.55, 0, .55): d.arc(((cx - w * abs(q) - 1) * S, (cy - 14) * S, (cx + w * abs(q) + 1) * S, (cy + 14) * S), 90 if q < 0 else 270, 270 if q < 0 else 90, fill=(120, 20, 20, 150), width=2)
            d.rectangle(((cx - 5) * S, (cy - 16) * S, (cx + 5) * S, (cy - 12) * S), fill=(90, 50, 20, 255)); d.rectangle(((cx - 5) * S, (cy + 12) * S, (cx + 5) * S, (cy + 16) * S), fill=(90, 50, 20, 255))
        else:
            r = R.uniform(-.7, .7); w, hh = 9, 13; P = [(-w, -hh), (w, -hh), (w, hh), (-w, hh)]; P = [((cx + x * math.cos(r) - y * math.sin(r)) * S, (cy + x * math.sin(r) + y * math.cos(r)) * S) for x, y in P]; d.polygon(P, fill=(250, 243, 226, 245), outline=(120, 30, 30, 255))
            g = [(0, -5.5), (4, 0), (0, 5.5), (-4, 0)]; d.polygon([((cx + x * math.cos(r) - y * math.sin(r)) * S, (cy + x * math.sin(r) + y * math.cos(r)) * S) for x, y in g], fill=(196, 28, 40, 255))
    for _ in range(80):
        x, y, r = R.uniform(15, 385) * S, R.uniform(5, 375) * S, R.uniform(0, 3.1); q = R.uniform(2, 3.8) * S; c = ('#ffcf5a', '#ff5a5a', '#fff4dc', '#ff9ec2')[R.integers(4)]; d.polygon([(x + math.cos(r + k) * q, y + math.sin(r + k) * q * .6) for k in (0, 1.2, 3.14, 4.34)], fill=tuple(int(v * 255) for v in hexc(c)) + (220,))
    deco = down(l); over(out, glow(deco, '#ffb347', 9, .45)); return over(out, deco)

def glassbough():
    a = load('yggdra'); m = body_mask(a); L = lum(a); yy, xx = np.mgrid[0:400, 0:400]; n = noise(400, 21, 5); s = sat(a)
    leaf = (yy < 185) & (((s > .2) & (L > .32)) | (yy < 140)); v = contrast(L, .03, .7, .62)
    t = (n * 1.7 + yy / 400 * .8 + xx / 900) % 1
    ir = ramp(t, [(0, '#8fe9ff'), (.3, '#c7b6ff'), (.55, '#ffc4e6'), (.8, '#fff0b8'), (1, '#8fe9ff')]); trunk = ir * (.3 + .85 * v[..., None]) + np.clip(v - .62, 0, 1)[..., None] * 1.3
    lf = ramp(t, [(0, '#ffd36a'), (.35, '#ff9fc8'), (.65, '#fff1b8'), (1, '#ffb27a')]) * (.45 + .8 * v[..., None]) + np.clip(v - .7, 0, 1)[..., None]
    o = a.copy(); o[..., :3] = np.where(leaf[..., None], lf, trunk); core = (np.hypot(xx - 186, yy - 249) < 17); o[core, :3] = hexc('#fffbe8')
    edge = np.asarray(Image.fromarray((np.clip(L, 0, 1) * 255).astype('uint8')).filter(ImageFilter.FIND_EDGES)) / 255; o[..., :3] += np.clip(edge - .12, 0, 1)[..., None] * 1.1
    o[..., :3] = np.clip(o[..., :3], 0, 1) * m[..., None] + hexc('#1a2030') * (1 - m)[..., None]; o[..., 3] = np.where(m > .5, a[..., 3] * np.where(leaf, .95, .9), a[..., 3] * .7)
    out = Image.new('RGBA', (400, 400), (0, 0, 0, 0)); over(out, glow(img(np.dstack([o[..., :3], m])), '#ffe9b0', 18, .5)); over(out, img(o))
    l = layer(); d = ImageDraw.Draw(l); R = np.random.default_rng(6)
    for i in range(15):   # hanging fruit of glass, each with a light inside
        x, y = R.uniform(108, 292), R.uniform(118, 178); L2 = R.uniform(10, 34); r = R.uniform(5.5, 8.5); c = ('#ffd98a', '#ffb0d6', '#a9e8ff')[i % 3]; d.line([(x * S, y * S), (x * S, (y + L2) * S)], fill=(255, 255, 255, 120), width=2); y += L2 + r
        d.ellipse(((x - r) * S, (y - r) * S, (x + r) * S, (y + r * 1.15) * S), fill=tuple(int(v * 255) for v in hexc(c)) + (190,), outline=(255, 255, 255, 230)); d.ellipse(((x - r * .4) * S, (y - r * .35) * S, (x + r * .4) * S, (y + r * .5) * S), fill=(255, 255, 240, 255)); d.arc(((x - r * .7) * S, (y - r * .7) * S, (x + r * .3) * S, (y + r * .3) * S), 170, 280, fill=(255, 255, 255, 255), width=3)
    for i in range(12): x = 105 + i * 15 + R.uniform(-4, 4); crystal(d, x * S, 366 * S, -math.pi / 2 + (x - 188) / 130 + R.uniform(-.1, .1), R.uniform(16, 38) * S, R.uniform(6, 10) * S, ('#d8c8ff', '#8fb4e8', '#ffffff'), 200)
    deco = down(l); over(out, glow(deco, '#fff0c0', 8, .65)); over(out, deco)
    g = np.zeros((400, 400, 4)); g[..., :3] = hexc('#fff3c8'); g[..., 3] = np.clip(1 - np.hypot(xx - 186, yy - 249) / 52, 0, 1) ** 2 * .8; over(out, img(g)); return over(out, flecks(60, 9, '#fff6d8', .8, 2.6))

def redtide():
    a = load('leviathan'); m = body_mask(a); L = lum(a); yy, xx = np.mgrid[0:400, 0:400]; n = noise(400, 33, 5); v = contrast(L, .04, .72, .85) * .9 + (n - .5) * .22
    c = ramp(v, [(0, '#080106'), (.25, '#3a0412'), (.5, '#a3142b'), (.74, '#ff6a4d'), (.9, '#ffd0a0'), (1, '#fff5e0')]); o = a.copy(); o[..., :3] = c
    fin = (L > .5) & (sat(a) < .42); o[fin, :3] = o[fin, :3] * .45 + ramp(v, [(0, '#1a0310'), (.6, '#d2284a'), (1, '#ffc6b8')])[fin] * .55
    o[..., :3] = np.clip(o[..., :3], 0, 1) * m[..., None] + hexc('#1c0208') * (1 - m)[..., None]; o[..., 3] = np.where(m > .5, a[..., 3], a[..., 3] * .85)
    out = Image.new('RGBA', (400, 400), (0, 0, 0, 0)); moon = np.zeros((400, 400, 4)); r = np.hypot(xx - 168, yy - 128); moon[..., :3] = ramp(np.clip(n * 1.2 - .1, 0, 1), [(0, '#5a0a16'), (1, '#e0503a')]); moon[..., 3] = np.clip((104 - r) / 2.5, 0, 1) * .62
    halo = np.zeros((400, 400, 4)); halo[..., :3] = hexc('#ff4a3a'); halo[..., 3] = np.clip(1 - np.abs(r - 104) / 46, 0, 1) ** 2 * .42; over(out, img(halo)); over(out, img(moon)); over(out, glow(img(np.dstack([o[..., :3], m])), '#ff3b45', 14, .55)); over(out, img(o))
    l = layer(); d = ImageDraw.Draw(l); R = np.random.default_rng(3)
    for x, y in ((149, 118), (172, 121)): d.ellipse(((x - 4) * S, (y - 2.6) * S, (x + 4) * S, (y + 2.6) * S), fill=(255, 240, 190, 255))
    for i in range(20):   # drops lifting out of the water
        x, y, q = R.uniform(40, 365), R.uniform(150, 372), R.uniform(2.5, 6.5); d.ellipse(((x - q) * S, (y - q) * S, (x + q) * S, (y + q * 1.2) * S), fill=(168, 18, 40, 225)); d.ellipse(((x - q * .5) * S, (y - q * .6) * S, (x) * S, (y - q * .05) * S), fill=(255, 190, 180, 235))
    deco = down(l); over(out, glow(deco, '#ffb070', 6, .8)); over(out, deco)
    f = np.zeros((400, 400, 4)); yn = yy / 400; f[..., :3] = ramp(n, [(0, '#3a0410'), (1, '#c02a38')]); f[..., 3] = np.clip(n - .4, 0, 1) * 1.7 * np.clip((yn - .76) * 7, 0, 1) * np.clip((1 - yn) * 9, 0, 1) * np.clip(1.15 - np.abs(xx - 200) / 170, 0, 1); return over(out, img(f))
ALL = dict(rimefang=rimefang, ringmaster=ringmaster, glassbough=glassbough, redtide=redtide)
if __name__ == '__main__':
    for k in sys.argv[1:] or ALL: ALL[k]().save(f'{D}/{k}.webp', quality=88, method=6); print(k, os.path.getsize(f'{D}/{k}.webp'))
