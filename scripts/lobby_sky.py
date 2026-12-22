"""Paints the lobby sky: a warm horizon over a sea of clouds, lit like the islands.

  python3 scripts/lobby_sky.py [output.webp]
Needs numpy and Pillow. The lower edge fades into the page colour (HAZE).
"""
from pathlib import Path
import sys

import numpy as np
from PIL import Image

W, H = 1536, 768
HAZE = 'd9f0fb'
out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'public/art/lobby-sky.webp'
rng = np.random.default_rng(11)
SUN = -.6, -.8


def rgb(color):
    return np.array([int(color[i:i+2], 16)/255 for i in (0, 2, 4)])


def ramp(x, stops):
    """Colour at x between (position, 'rrggbb') stops."""
    at = [s[0] for s in stops]
    return np.stack([np.interp(x, at, [rgb(s[1])[k] for s in stops]) for k in range(3)], -1)


def smooth(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


def field(size, octaves=4):
    """Tiling noise around 0. Every octave has half the size and half the weight."""
    fy, fx = np.fft.fftfreq(H)[:, None], np.fft.rfftfreq(W)[None]
    total = np.zeros((H, W))
    for k in range(octaves):
        s = size/2**k
        n = np.fft.irfft2(np.fft.rfft2(rng.normal(size=(H, W)))*np.exp(-(fx**2+fy**2)*(s*2.2)**2), (H, W))
        total += n/n.std()/2**k
    return total


warp_x, warp_y = field(34, 3), field(34, 3)
yy, xx = np.mgrid[0:H, 0:W].astype(float)

sky = ramp(yy/H, [(0, '45aef2'), (.28, '74c8f7'), (.52, 'a9e0fa'), (.68, 'dff2f6'), (.8, 'fdf1dc'), (1, HAZE)])
glow = np.exp(-(((xx-W*.2)/(W*.34))**2+((yy-H*.06)/(H*.62))**2))
sky += (rgb('fafdf6')-sky)*(glow*.5)[..., None]


def cloud(cx, base, wide, tall, far=0.):
    """A flat-bottomed heap. Every puff has a crisp sunny crown and melts into the one below."""
    rough = min(tall*.045, 5.5)
    shift, puffs = rng.uniform(-.25, .25), []
    for _ in range(int(26+wide/9)):
        u = np.clip(rng.normal(0, .5), -1, 1)
        heap = max(0, 1-abs(u-shift)**1.5)
        level = rng.uniform(0, 1)**.8
        r = tall*(.12+.24*heap)*rng.uniform(.75, 1.2)*(1.1-.35*level)
        puffs.append((base-heap*level*tall*.86-r*.2, cx+u*wide*.46, r))
    for py, px, r in sorted(puffs):
        reach = r+rough*4
        x0, x1 = np.clip((px-reach, px+reach), 0, W).astype(int)
        y0, y1 = np.clip((py-reach, py+reach), 0, H).astype(int)
        if x1-x0 < 2 or y1-y0 < 2:
            continue
        win = np.s_[y0:y1, x0:x1]
        dx, dy = (xx[win]+warp_x[win]*rough-px)/r, (yy[win]+warp_y[win]*rough-py)/r
        floor = smooth(base+tall*.16, base-tall*.2, yy[win]+warp_y[win]*3)
        d = np.hypot(dx, dy)
        lit = dx*SUN[0]+dy*SUN[1]
        height = np.clip((base-yy[win])/tall, 0, 1)
        tone = np.clip(.42+lit*.42+height*.22, 0, 1)
        paint = ramp(tone, [(0, 'a9cdf0'), (.3, 'c3ddf6'), (.55, 'e3f0fb'), (.78, 'fdfdfb'), (1, 'fff8e6')])
        paint += (rgb('cfeafa')-paint)*far
        alpha = smooth(1, 1-3.2/r, d)*(1-smooth(-.15, 1.05, dy)*.92)*floor
        sky[win] += (paint-sky[win])*alpha[..., None]


# High wisps, then banks that come closer and lie lower
for cx, base, wide, tall, far in ((205, 235, 330, 92, .22), (1265, 205, 400, 118, .12), (905, 150, 190, 42, .4), (1480, 330, 250, 70, .3), (30, 400, 260, 80, .35), (640, 300, 220, 46, .45)):
    cloud(cx, base, wide, tall, far)
for base, wide, tall, far, step in ((492, 300, 105, .62, 190), (556, 400, 138, .38, 235), (640, 500, 165, .12, 300), (745, 600, 190, 0, 330)):
    at = rng.uniform(-150, 0)
    while at < W+150:
        k = rng.uniform(.6, 1.2)
        cloud(at, base+rng.uniform(-12, 16), wide*k, tall*k, far)
        at += step*rng.uniform(.7, 1.25)
    mist = smooth(base-30, base+40, yy)*smooth(base+130, base+40, yy)*.4
    sky += (rgb('d3edfb')-sky)*mist[..., None]
sky += (rgb(HAZE)-sky)*smooth(H-70, H-4, yy)[..., None]
image = Image.fromarray((np.clip(sky, 0, 1)*255+rng.uniform(0, 1, (H, W, 1))).clip(0, 255).astype(np.uint8))
image.save(out, quality=82, method=6)
