"""Paints the skies: a horizon over a sea of clouds, lit like the islands.

  python3 scripts/lobby_sky.py [day dusk dusk-tall]
day is the lobby. dusk is the sky of Đảo Kỳ Bí and of the loading screen, and
dusk-tall the same sky for a phone held upright. OUT is the folder.
Needs numpy and Pillow. The lower edge fades into the page colour (HAZE).
"""
import os
from pathlib import Path
import sys

import numpy as np
from PIL import Image

SKIES = {
    'day': (1536, 768, 'd9f0fb', 'lobby-sky'),
    'dusk': (1600, 900, '4a2a80', 'mystic-sky'),
    'dusk-tall': (900, 1600, '4a2a80', 'mystic-sky-tall'),
}
kinds = [k for k in sys.argv[1:] if k in SKIES] or list(SKIES)
folder = Path(os.getenv('OUT', Path(__file__).resolve().parents[1] / 'public/art'))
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
        paint = ramp(tone, puff)
        paint += (rgb(air)-paint)*far
        alpha = smooth(1, 1-3.2/r, d)*(1-smooth(-.15, 1.05, dy)*.92)*floor
        sky[win] += (paint-sky[win])*alpha[..., None]


def day():

    global sky
    sky = ramp(yy/H, [(0, '45aef2'), (.28, '74c8f7'), (.52, 'a9e0fa'), (.68, 'dff2f6'), (.8, 'fdf1dc'), (1, HAZE)])
    glow = np.exp(-(((xx-W*.2)/(W*.34))**2+((yy-H*.06)/(H*.62))**2))
    sky += (rgb('fafdf6')-sky)*(glow*.5)[..., None]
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


def stars(count, low):
    """Points of light, the bright ones with a small cross."""
    for _ in range(count):
        x, y = rng.uniform(0, W), low*H*rng.uniform(0, 1)**1.35
        power, r = rng.uniform(.25, 1)**2, rng.uniform(.7, 1.5)
        big = rng.random() < .07
        reach = 16 if big else 5
        x0, x1, y0, y1 = max(0, int(x-reach)), min(W, int(x+reach)+1), max(0, int(y-reach)), min(H, int(y+reach)+1)
        win = np.s_[y0:y1, x0:x1]
        dx, dy = xx[win]-x, yy[win]-y
        light = np.exp(-(dx**2+dy**2)/(2*r*r))
        if big:
            light = light*1.4+np.exp(-np.abs(dx)/4.5-np.abs(dy)/.7)*.8+np.exp(-np.abs(dy)/4.5-np.abs(dx)/.7)*.8
            power = 1
        tone = rgb(('ffffff', 'ffe9c4', 'ffd3f2', 'cfe8ff')[rng.integers(4)])
        sky[win] += (tone-sky[win])*np.clip(light*power*(1-y/(low*H)*.7), 0, 1)[..., None]


def dusk():
    """The hour after sunset: a galaxy above, clouds that still catch the light."""
    global sky
    v, unit = yy/H, min(W, H)
    sky = ramp(v, [(0, '1b1450'), (.2, '30206f'), (.4, '5f3299'), (.56, 'a04cad'), (.68, 'e2789f'), (.77, 'ffb48c'), (.87, 'c0619f'), (1, HAZE)])
    # A band of star dust across the upper half
    line = (yy-H*.2)-(xx-W*.5)*(-.42 if W > H else -.8)
    dust = np.clip(.55+field(unit*.05, 5)*.24, 0, 1)
    band = np.exp(-(line/(unit*.17))**2)*dust*smooth(.66, .3, v)
    sky += (rgb('b06be6')-sky)*(band*.62)[..., None]
    core = np.exp(-((line+field(unit*.045, 3)*unit*.016)/(unit*.065))**2)*dust*smooth(.6, .2, v)
    sky += (rgb('ffb9ec')-sky)*(core*.5)[..., None]
    blue = np.clip(field(unit*.09, 4)*.3, 0, 1)*smooth(.55, .1, v)
    sky += (rgb('3f6fe0')-sky)*(blue*.4)[..., None]
    stars(int(W*H/3800), .66)
    # The moon, with a ring of light in the haze around it
    mx, my, r = (W*.8, H*.2, H*.082) if W > H else (W*.77, H*.135, W*.095)
    d = np.hypot(xx-mx, yy-my)
    sky += (rgb('ffe3f4')-sky)*np.clip(np.exp(-d/(r*1.5))*.62+np.exp(-((d-r*2.35)/(r*.16))**2)*.09, 0, 1)[..., None]
    face = ramp(np.clip(.62-((xx-mx)*SUN[0]*-1+(yy-my)*SUN[1]*-1)/r*.34+field(r*.16, 3)*.07, 0, 1), [(0, 'c79be8'), (.45, 'f7d8f2'), (1, 'fffaf0')])
    sky += (face-sky)*smooth(r+1.2, r-1.2, d)[..., None]
    wide_sky = W > H
    k0 = unit/768
    high = ((.13, .36, 330, 84, .3), (.62, .25, 210, 44, .45), (.93, .47, 300, 86, .22), (.4, .47, 240, 52, .42)) if wide_sky else ((.12, .27, 260, 74, .3), (.9, .33, 270, 78, .26), (.52, .43, 220, 50, .42), (.04, .5, 260, 70, .3))
    for cx, base, wide, tall, far in high:
        cloud(cx*W, base*H, wide*k0, tall*k0, far)
    banks = [(.64, 300, 105, .6, 190), (.72, 400, 138, .36, 235), (.83, 500, 165, .12, 300), (.97, 600, 190, 0, 330)]
    if not wide_sky:
        banks = [(.63, 300, 110, .6, 170), (.7, 400, 138, .38, 200), (.77, 440, 150, .24, 220), (.85, 500, 165, .1, 240), (.95, 560, 190, 0, 250)]
    for base, wide, tall, far, step in banks:
        at = rng.uniform(-150, 0)
        while at < W+150:
            k = rng.uniform(.7, 1.2)*k0
            cloud(at, base*H+rng.uniform(-12, 16)*k0, wide*k, tall*k, far)
            at += step*k0*rng.uniform(.7, 1.25)
        mist = smooth(base-.04, base+.05, v)*smooth(base+.17, base+.05, v)*.34
        sky += (rgb('d56fb0')-sky)*mist[..., None]
    sky += (rgb(HAZE)-sky)*(smooth(.86, 1, v)*.86)[..., None]


DAY = [(0, 'a9cdf0'), (.3, 'c3ddf6'), (.55, 'e3f0fb'), (.78, 'fdfdfb'), (1, 'fff8e6')], 'cfeafa'
DUSK = [(0, '6b3fae'), (.3, '9a58c0'), (.52, 'd987c4'), (.75, 'ffbcb8'), (1, 'fff0cf')], 'b562b4'
for kind in kinds:
    W, H, HAZE, name = SKIES[kind]
    rng = np.random.default_rng(11)
    warp_x, warp_y = field(34, 3), field(34, 3)
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    puff, air = DAY if kind == 'day' else DUSK
    (day if kind == 'day' else dusk)()
    image = Image.fromarray((np.clip(sky, 0, 1)*255+rng.uniform(0, 1, (H, W, 1))).clip(0, 255).astype(np.uint8))
    image.save(folder / f'{name}.webp', quality=82, method=6)
