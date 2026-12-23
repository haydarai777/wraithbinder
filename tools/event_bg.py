#!/usr/bin/env python3
"""Event backdrops: re-graded versions of the rendered plates (art/bg/ev_*.webp)."""
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = os.path.join(os.path.dirname(__file__), '..', 'dist', 'art', 'bg'); N = 1280
yy, xx = np.mgrid[0:N, 0:N] / N
def load(k): return np.asarray(Image.open(f'{D}/{k}.webp').convert('RGB')).astype(float) / 255
def hexc(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def ramp(v, st): return np.stack([np.interp(v, [s[0] for s in st], [hexc(s[1])[i] for s in st]) for i in range(3)], -1)
def L(a): return (a * [0.3, 0.59, 0.11]).sum(-1)
def noise(seed, o=5, c0=3):
    R = np.random.default_rng(seed); out = 0; amp = 1; tot = 0
    for k in range(o): c = c0 * 2 ** k; out = out + np.asarray(Image.fromarray((R.random((c, c)) * 255).astype('uint8')).resize((N, N), Image.BICUBIC)) / 255 * amp; tot += amp; amp *= .5
    return out / tot
def blur(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))) / 255
def screen(a, b): return 1 - (1 - np.clip(a, 0, 1)) * (1 - np.clip(b, 0, 1))
def draw(fn, r=0):
    im = Image.new('RGB', (N, N)); fn(ImageDraw.Draw(im)); a = np.asarray(im.filter(ImageFilter.GaussianBlur(r)) if r else im) / 255; return a
def save(a, k): Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(f'{D}/{k}.webp', quality=80, method=6); print(k, os.path.getsize(f'{D}/{k}.webp'))

def night():   # Rust Harbor under snow, most lamps already dark
    a = load('harbor'); l = L(a); sky = (yy < .52) & (l > .42) & (a[..., 2] > .33); sky = blur(sky.astype(float), 3)
    lit = (l - blur(np.dstack([l] * 3), 7)[..., 0] > .13) & (yy > .3) & (yy < .56) & (sky < .85); g = ramp(np.clip(l * 1.05, 0, 1), [(0, '#02060f'), (.3, '#0e2038'), (.6, '#2f5478'), (1, '#a8cfe8')])
    n = noise(4); s = ramp(np.clip(yy * 1.7, 0, 1), [(0, '#030814'), (.5, '#0c2140'), (1, '#33587c')]) + (np.clip(n - .5, 0, 1) * .5)[..., None] * hexc('#7fa8cc')
    aur = np.exp(-((yy - .2 - .05 * np.sin(xx * 7) - .03 * np.sin(xx * 17 + 1)) / .055) ** 2) * (.35 + .65 * noise(9, 4, 5)); s = screen(s, aur[..., None] * hexc('#3fe0b8') * .55 + np.roll(aur, -90, 0)[..., None] * hexc('#5a6cff') * .3)
    o = g * (1 - sky[..., None]) + s * sky[..., None]; snow = np.clip((yy - .57) * 9, 0, 1) * np.clip(noise(12, 6, 4) * 1.7 - .42, 0, 1); o = o * (1 - snow[..., None] * .82) + (hexc('#a9cbe6') * (.45 + .55 * noise(3, 6, 8)[..., None])) * snow[..., None] * .82
    top = np.clip(l - np.roll(l, 5, 0), 0, 1) * (1 - sky) * 2.2 * (yy < .6); o = screen(o, top[..., None] * hexc('#dff2ff')); o = np.where(lit[..., None], hexc('#ffd48a'), o); o = screen(o, blur(lit[..., None] * hexc('#ffb45a'), 9) * 1.1)
    lamp = lambda d: [d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 205, 130)) for x, y, r in ((955, 452, 13),)]; o = screen(o, draw(lamp, 3)); o = screen(o, draw(lambda d: d.ellipse((800, 300, 1110, 640), fill=(130, 84, 34)), 60) * .9)
    R = np.random.default_rng(2)
    def fl(d):
        for _ in range(900): x, y, r = R.uniform(0, N), R.uniform(0, N), R.uniform(.7, 3.3); d.ellipse((x - r, y - r, x + r, y + r), fill=(int(150 + r * 30),) * 3)
    o = screen(o, draw(fl, .8) * .8); o = screen(o, (np.exp(-((yy - .56) / .06) ** 2) * noise(20) * .55)[..., None] * hexc('#a9cdea')); save(o * (1 - .35 * np.clip(np.hypot(xx - .5, yy - .5) * 1.5 - .4, 0, 1))[..., None], 'ev_night')

def carnival():   # the metro tunnel, strung with paper lanterns
    a = load('metro'); l = L(a); o = ramp(np.clip(l * 1.02, 0, 1), [(0, '#070210'), (.25, '#2c1130'), (.5, '#8a2f3e'), (.75, '#f0a05a'), (1, '#fff0c4')]) * .82 + a * .18
    R = np.random.default_rng(7); lanterns = []; vx, vy = .47, .43
    for side in (0, 1, 2):
        for i in range(8):
            t = (i / 7.6) ** 1.5; x0, y0 = ((.02, .02), (.98, .03), (.52, -.04))[side]; x = x0 + (vx - x0) * t; y = y0 + (vy - .05 - y0) * t + .05 * math.sin(i * 1.3) * (1 - t); lanterns.append((x * N, y * N + 24 * (1 - t), 48 * (1 - t) ** 1.25 + 5, ('#ff5a3c', '#ffc04a', '#ff7fa8', '#ff8f3a')[(i + side) % 4]))
    def lan(d, k):
        for x, y, r, c in lanterns:
            c = tuple(int(v * 255) for v in hexc(c)); d.ellipse((x - r * k, y - r * 1.1 * k, x + r * k, y + r * 1.1 * k), fill=c)
    o = screen(o, draw(lambda d: lan(d, 2.1), 42) * .55); core = draw(lambda d: lan(d, 1), 1.2); m = L(core) > .04; sh = np.ones((N, N))
    for x, y, r, c in lanterns: q = np.hypot((xx * N - x) / r, (yy * N - y) / (r * 1.1)); sh = np.where(q < 1, .62 + .5 * (1 - q ** 2) + .1 * (np.abs(np.sin((xx * N - x) / r * 7)) > .86) * -1.6, sh)
    o = np.where(m[..., None], np.clip(core * sh[..., None] * 1.25, 0, 1), o)
    im = Image.fromarray((np.clip(o, 0, 1) * 255).astype('uint8')); d = ImageDraw.Draw(im)
    for x, y, r, c in lanterns: d.rectangle((x - r * .4, y - r * 1.22, x + r * .4, y - r * 1.02), fill=(74, 32, 22)); d.rectangle((x - r * .4, y + r * 1.02, x + r * .4, y + r * 1.2), fill=(74, 32, 22)); d.line((x, y - r * 1.2, x, y - r * 2.3), fill=(120, 80, 60), width=max(1, int(r / 16)))
    for _ in range(420):
        x, y = R.uniform(0, N), R.uniform(N * .2, N); q = R.uniform(2, 6) * (.4 + y / N); r = R.uniform(0, 3); c = ('#ffcf5a', '#ff5a5a', '#fff4dc', '#ff9ec2', '#7fd8ff')[R.integers(5)]; d.polygon([(x + math.cos(r + k) * q, y + math.sin(r + k) * q * .55) for k in (0, 1.2, 3.14, 4.34)], fill=tuple(int(v * 235) for v in hexc(c)))
    save(np.asarray(im) / 255, 'ev_carnival')

def orchard():   # the solar garden at dusk, light caught in glass
    a = load('spire'); l = L(a); o = ramp(np.clip(l ** 1.5, 0, 1), [(0, '#160f2c'), (.35, '#54407e'), (.65, '#c487b4'), (.88, '#ffd3cd'), (1, '#fff7e6')]) * .84 + a * .1
    R = np.random.default_rng(11); shards = draw(lambda d: [glass(d, R, x) for x in list(R.uniform(-.02, .3, 9)) + list(R.uniform(.7, 1.02, 9))], .7); o = screen(o, shards * .75); o = screen(o, blur(shards, 16) * .7)
    b = np.zeros((N, N, 3))
    for _ in range(80): x, y, r = R.random(), R.uniform(.05, .95), R.uniform(.004, .022); b += np.clip(1 - np.abs(np.hypot(xx - x, yy - y) / r - .55) * 2.2, 0, 1)[..., None] * hexc(('#ffd9a8', '#ffb8e0', '#b8e8ff')[R.integers(3)]) * R.uniform(.12, .4)
    save(screen(o, b), 'ev_orchard')
def glass(d, R, x0):
    x, y = x0 * N, R.uniform(.62, .92) * N; h, w = R.uniform(.22, .5) * N, R.uniform(10, 24)
    def br(x, y, ang, ln, w, k):
        x2, y2 = x + math.cos(ang) * ln, y + math.sin(ang) * ln; c = ('#8fd4ff', '#d8b8ff', '#ffc2e2', '#ffe6b0')[R.integers(4)]; c = tuple(int(v * R.uniform(110, 190)) for v in hexc(c)); px, py = -math.sin(ang), math.cos(ang); d.polygon([(x + px * w, y + py * w), (x - px * w, y - py * w), (x2 - px * w * .55, y2 - py * w * .55), (x2 + px * w * .55, y2 + py * w * .55)], fill=c); d.line((x + px * w * .4, y + py * w * .4, x2 + px * w * .2, y2 + py * w * .2), fill=(240, 235, 255), width=max(1, int(w / 7)))
        if k > 0:
            for _ in range(R.integers(2, 4)): br(x2, y2, ang + R.uniform(-.75, .75), ln * R.uniform(.5, .74), w * .55, k - 1)
        else: r = R.uniform(5, 11); d.ellipse((x2 - r, y2 - r, x2 + r, y2 + r), fill=(255, 224, 176))
    br(x, y, -math.pi / 2 + R.uniform(-.14, .14), h * .42, w, 3)

def redtide():   # the Causeway with a red moon over a red sea
    a = load('causeway'); l = L(a); sat = a.max(-1) - a.min(-1); sea = blur(((a[..., 2] > a[..., 0] * 1.35) & (yy > .45) & (l > .06)).astype(float), 1.5)
    o = ramp(np.clip(l * 1.5, 0, 1), [(0, '#050106'), (.3, '#2c0a14'), (.6, '#8a2a30'), (.85, '#ff9a72'), (1, '#ffe8c8')]); o = o * (1 - sea[..., None]) + ramp(np.clip(l * 2.2, 0, 1), [(0, '#2a0208'), (.5, '#c0182c'), (1, '#ffb48c')]) * sea[..., None]
    r = np.hypot(xx - .33, yy - .24); n = noise(5, 5, 4); moon = np.clip((.15 - r) / .003, 0, 1); dark = blur(((l < .75 * blur(np.dstack([l] * 3), 60)[..., 0]) & (yy < .56)).astype(float), 1); mc = ramp(np.clip(n * 1.3 - .15, 0, 1), [(0, '#7a1420'), (.6, '#e8553f'), (1, '#ffc08a')]) * (1.05 - r / .15 * .35)[..., None]
    k = moon * (1 - dark * .97); o = o * (1 - k[..., None]) + mc * k[..., None]; o = screen(o, (np.exp(-(np.clip(r - .15, 0, 1) / .11)) * .6 * (r > .149) * (1 - dark * .7))[..., None] * hexc('#ff4a36')); o = screen(o, (np.exp(-((xx - .33) / .05) ** 2) * sea * (yy > .5) * .6 * (np.sin(yy * 900) * .5 + .5))[..., None] * hexc('#ffb08a'))
    save(o, 'ev_redtide')
for f in (sys.argv[1:] or ['night', 'carnival', 'orchard', 'redtide']): globals()[f]()
