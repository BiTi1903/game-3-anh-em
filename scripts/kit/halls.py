"""The halls behind the finest outfits, one for each: python3 scripts/kit/halls.py [names]

Writes public/art/hall-<name>.bin. Needs bpy, numpy, scipy, scikit-image and meshoptimizer. SAMPLES=24 is
enough for a look. What shines, moves, falls or glows by itself is added by public/hall-looks.js.
"""
import math as m
import os
import sys

import numpy as np

from halls_kit import *
from halls_kit import _bytes, _words  # noqa: F401
from lobby import BLOSSOM, GREEN, MINT, bush, crag, dome

NIGHT = dict(way=(.45, .55, -.70), ink=(.62, .74, 1.0), power=2.6, soft=.12)
WARM = dict(way=(.50, .60, -.62), ink=(1, .80, .58), power=3.4, soft=.08)


def sky(top, side, ground, power=1.):
    return dict(top=tuple(rgb(top)), side=tuple(rgb(side)), ground=tuple(rgb(ground)), power=power)


# ---- Things that only a few halls have -----------------------------------------------------
def feather(M, points, wide, tones, s=(.5, .6, .15, .02), out=(0, -1, 0), rows=7):
    """One plume along points, with a bright rib."""
    q = np.array(points, float)
    t = np.linspace(0, 1, rows)
    u = np.linspace(0, 1, len(q))
    line = np.stack([np.interp(t, u, q[:, i]) for i in range(3)], -1)
    if len(q) > 2:
        line = np.array([sum(m.comb(len(q)-1, i)*(1-v)**(len(q)-1-i)*v**i*q[i] for i in range(len(q))) for v in t])
    side = unit(np.cross(np.gradient(line, axis=0), np.array(out, float)))
    w = wide*np.sin(np.pi*(t*.86+.10))**.7
    P = np.stack([line-side*w[:, None], line+np.array(out)*wide*.18, line+side*w[:, None]], 1).reshape(-1, 3)
    c = mix(tones[0], tones[1], t)
    M.add(P, sheet(rows, 3), np.stack([c*.85, np.clip(c*1.35, 0, 1), c*.85], 1).reshape(-1, 3), s, np.tile(unit(np.array(out, float)+(0, 0, .25)), (rows*3, 1)))


def phoenix(M, x, y, z, k=1., turned=0., body='ffb02e', fire=('d8301c', 'ffc23a'), tip='fff0a8'):
    """A phoenix that spreads its wings, looking at the viewer."""
    with M.place(x, y, z, k, turned):
        M.ball((0, 0, .95), (.30, .34, .44), body, GOLD, turned=(-.35, 0, 0), low=fire[0], seg=16)
        M.tube([(0, -.10, 1.2), (0, -.26, 1.5), (0, -.14, 1.8), (0, -.20, 2.0)], [.20, .13, .10, .11], body, GOLD, seg=10)
        M.ball((0, -.24, 2.06), (.13, .17, .13), body, GOLD, seg=12)
        M.tube([(0, -.38, 2.07), (0, -.50, 2.04), (0, -.57, 1.96)], [.055, .035, .006], 'ffe9a8', GOLD, seg=6)
        for s in (-1, 1):
            M.ball((s*.10, -.33, 2.10), .025, '3a0f12', GLASS, seg=6)
        for i in range(5):
            a = (i-2)*.28
            feather(M, [(0, -.15, 2.14), (m.sin(a)*.25, .05, 2.45), (m.sin(a)*.55, .25, 2.75-.1*abs(i-2))], .05, (fire[0], tip), out=(0, -1, .2))
            M.ball((m.sin(a)*.55, .24, 2.76-.1*abs(i-2)), .05, tip, LIGHT, seg=6)
        for s in (-1, 1):
            for row, (many, long, wide, back) in enumerate(((11, 2.0, .15, .10), (9, 1.35, .14, .02), (7, .8, .13, -.06))):
                for i in range(many):
                    t = i/(many-1)
                    root = np.array((s*(.22+.85*t*(1-.25*row)), back+.05, 1.25+.55*t*(1-.2*row)))
                    a = m.radians(-38+118*t)
                    d = np.array((s*m.cos(a), 0, m.sin(a)))
                    l = long*(.72+.38*m.sin(t*2.6))
                    feather(M, [root, root+d*l*.55+(0, .06, .10), root+d*l+(s*.02, .2, .22*t)], wide, (mix(*fire, .15+.25*row), mix(fire[1], tip, .6*t)), out=(0, -1, .1))
            M.tube([(s*.18, 0, 1.22), (s*.62, -.04, 1.58), (s*1.12, .02, 1.86), (s*1.35, .1, 2.12)], [.15, .12, .08, .03], body, GOLD, seg=8)
        for i in range(9):
            a = (i-4)*.24
            l = 1.9-.10*abs(i-4)
            p = [(0, .15, .75), (m.sin(a)*.5, .75, .55), (m.sin(a)*1.3*l*.6, .95, .1-.1*abs(i-4)), (m.sin(a)*1.5*l*.8, .7, -.45+.13*abs(i-4))]
            feather(M, p, .13, (fire[0], fire[1]), out=(0, -.8, .6), rows=9)
            M.ball(p[-1], (.13, .05, .16), '2fb6a0', (.9, 0, .4, 0), seg=8)
            M.ball(np.array(p[-1])-(0, .04, 0), (.07, .04, .09), tip, LIGHT, seg=8)


def spire(M, x, y, z, r, h, c, top, glow, k=1., trim=GILT, tall=3.4, rows=2, s=STONE, rs=TILE, floors=1):
    """A slender tower with a pointed roof and lit windows."""
    with M.place(x, y, z, k):
        M.lathe((0, 0, 0), [(r*1.25, -.2, rgb(c)*.7), (r*1.18, .15, rgb(c)*.8), (r, .25, c), (r*.94, h*.5, c), (r*.9, h*.88, c), (r*1.22, h*.95, c), (r*1.25, h*.96, trim), (r*1.25, h*.985, trim), (r*1.25, h, c), (r, h, c)], 20, s)
        for i in range(9):
            a = i*TAU/9
            M.box((r*1.18*m.cos(a), r*1.18*m.sin(a), h+.06*r), (r*.28, r*.28, r*.34), c, s, turned=(0, 0, a), soft=.02)
        rr = r*1.02
        M.lathe((0, 0, h), [(rr*1.08, 0, rgb(top)*.6), (rr*1.05, r*.12, top), (rr*.66, r*tall*.36, top), (rr*.34, r*tall*.68, mix(top, 'ffffff', .25)), (.015, r*tall, mix(top, 'ffffff', .6))], 20, rs)
        M.ball((0, 0, h+r*tall), r*.11, trim, GOLD, seg=8)
        M.star((0, 0, h+r*tall+r*.34), r*.30, trim)
        for f in range(rows):
            for a in (-2.35, -1.57, -.79):
                q = h*(.32+.46*f/max(1, rows-1)) if rows > 1 else h*.6
                R = r*.95
                with M.place(R*m.cos(a), R*m.sin(a), q, 1, a+m.pi/2):
                    w, t = r*.30, r*.75
                    b = np.array(bow(w, t, 'sharp', 10))
                    o = np.array(bow(w*1.45, t*1.16, 'sharp', 10))-(0, w*.1)
                    M.add(np.column_stack([b[:, 0], np.full(len(b), -.03), b[:, 1]]), [[0, i, i+1] if False else [0, i+1, i] for i in range(1, len(b)-1)][::1] and [[0, i, i+1] for i in range(1, len(b)-1)][::-1], glow, LIGHT, np.tile((0, -1., 0), (len(b), 1)))
                    band(M, o, b, -.07, .05, c, s)
        for f in range(1, floors):
            q = h*f/floors
            M.lathe((0, 0, q), [(r*.98, -.06, trim), (r*1.10, 0, trim), (r*.98, .06, trim)], 20, GOLD)


def ground_ring(M, c, z=-.16, r=9., s=POLISH):
    M.lathe((0, 0, z-.05), [(r, 0, c), (r*.6, 0, c), (r*.3, 0, c), (0, 0, c)], 48, s)


# ---- The halls ----------------------------------------------------------------------------
def phoenix_palace():
    H = Hall()
    M, F = H['near'], H['far']
    roof = ('7c1420', 'cf3a24', 'ff9a4a')
    dais(M, top=('fff0d8', 'f6d2a8'), side='fff3df', gem='ff6a3c', heart='c2321f')
    paving(M, 1.95, 6.6, 7, ('fbe6cd', 'f0cba6'), -.16, 'b08a6a')
    M.lathe((0, 0, 0), [(7.3, -1.2, 'd9a98a'), (7.25, -.3, 'f3dcc0'), (7.15, -.18, 'fff3df'), (6.9, -.10, 'fff3df'), (6.62, -.10, 'fff3df'), (6.6, -.17, 'fff3df')], 96, STONE)
    for s in (-1, 1):
        rail(M, [(s*6.85*m.sin(a), 6.85*m.cos(a)) for a in np.linspace(.24, 1.9, 24)], .62, 'fff3df', top='ff8a4a', z=-.10)
        M.box((s*3.25, 5.1, .25), (.95, .95, .9), 'fff3df', STONE, cell=.25, low='d9b090')
        M.box((s*3.25, 5.1, .74), (1.12, 1.12, .10), GILT, GOLD)
        phoenix(M, s*3.25, 5.1, .62, .74, -s*.30)
        brazier(M, s*2.15, 3.1, -.16, .62)
        brazier(M, s*5.3, 2.3, -.16, .8)
        tree(M, s*5.1, 5.3, -.1, 1.15, ('8f1f24', 'ee5a2c', 'ffc05a'), 330)
        tree(M, s*8.3, 3.6, -1.1, 1.6, ('a03a5a', 'f58a9a', 'ffe0cf'), 330)
    # The bridge to the palace
    n = 15
    for i in range(n):
        t = (i+.5)/n
        y, z = 6.6+6.4*t, -.1+1.15*m.sin(t*m.pi)**.9
        M.box((0, y, z-.06), (1.9, .46, .16), 'e9b98a', WOOD, soft=.02, cell=.4, turned=(m.cos(t*m.pi)*.45, 0, 0))
    for s in (-1, 1):
        line = [(s*.98, 6.6+6.4*t, .45+1.15*m.sin(t*m.pi)**.9) for t in np.linspace(0, 1, 13)]
        M.tube(line, .075, 'c2321f', TILE, seg=7, steps=2)
        for p in line[::2]:
            M.tube([(p[0], p[1], p[2]-.6), (p[0], p[1], p[2]+.12)], .07, 'c2321f', TILE, seg=7)
            M.ball((p[0], p[1], p[2]+.2), .10, GILT, GOLD, seg=8)
    def isle(x, y, z, r, k, floors, w, trees=True):
        with F.place(x, y, z):
            crag(F, r*1.25, r, r*1.1, 'e7a04a', 'b5622e', .15, 48)
            pagoda(F, 0, .1, .0, w, floors, roof, k=k)
            for s in (-1, 1) if trees else ():
                tree(F, s*r*.85, -r*.25, -.05, r*.30, ('8f1f24', 'ee5a2c', 'ffc05a'), 120)
    isle(0, 16.6, .1, 5.2, 1.55, 3, 3.3)
    isle(-7.6, 12.5, .9, 2.1, .95, 2, 2.2)
    isle(8.0, 14.0, 1.9, 2.2, 1., 2, 2.2)
    isle(-13.5, 22, 3.8, 3., 1.3, 2, 2.3)
    isle(14.5, 24, 1.2, 3.2, 1.4, 3, 2.3)
    isle(-5.5, 30, 6.5, 2.4, 1.1, 1, 2.2, False)
    for x, y, z, w, d in ((-1.9, 11.7, -.1, 1., 6), (2.1, 11.7, -.1, .9, 6), (-8.2, 10.6, .7, .6, 6), (8.8, 12.0, 1.7, .6, 7), (-14, 19.2, 3.6, .8, 8)):
        sheet_fall(F, x, y, z, w, d, .4, foam=False, cols=7, rows=12)
    for i in range(26):
        a = (i-12.5)*.115
        r = 30+10*(i % 3)
        cloud(H['clouds'], r*m.sin(a)*1.1, r*m.cos(a), -4.6+1.5*(i*i % 4)+.05*r, 3.4+1.5*m.sin(i*2.3), .5*m.sin(i), 'fff0e0', 'f2a98c')
    for x, y, z, k in ((-5.5, 9, -3, 1.9), (5.2, 9.5, -3.2, 2.1), (-11, 9, -2.6, 2.2), (12, 10, -2.8, 2.4), (0, 11, -4.2, 2.2), (-16, 15, -2.5, 2.6), (17, 16, -2.5, 3)):
        cloud(H['clouds'], x, y, z, k, rnd.uniform(-.4, .4), 'fff3e6', 'f4b394')
    return H, dict(WARM, ink=(1, .72, .45), power=3.3), sky('ffb98a', 'ffcf9a', 'c56a55', 1.05)


def aurora_castle():
    H = Hall()
    M, F = H['near'], H['far']
    ICE, PALE, DEEP = 'd3efff', 'f2fbff', '5aa6e0'
    TOP, GLOW = '3f78d8', '9ffcf0'
    SILVER = 'cfe2f6'
    dais(M, top=('e6f6ff', 'bfe2f8'), side='eefaff', trim='d6e6f8', gem='7dffe6', heart='3a6fc8')
    paving(M, 1.95, 6.4, 7, ('cfeaff', 'a3d0f2'), -.16, '5f9fd6')
    ground_ring(H['lake'], '5b9fd8', -.24, 46)
    M.lathe((0, 0, 0), [(6.9, -.24, 'bfe0f6'), (6.85, -.14, PALE), (6.45, -.14, PALE), (6.42, -.17, PALE)], 96, SATIN)
    for s in (-1, 1):
        rail(M, [(s*6.65*m.sin(a), 6.65*m.cos(a)) for a in np.linspace(.26, 1.85, 24)], .62, 'e3f5ff', SILVER, '8ff5ff', z=-.14, s=SATIN)
        cluster(M, s*3.2, 4.6, -.2, 1.5, '7fc6ff', 7, c2='b9a6ff')
        cluster(M, s*5.3, 2.8, -.2, 1.15, '8fe8ff', 6, c2='7fb0ff')
        cluster(M, s*2.35, 3.4, -.2, .55, 'b9a6ff', 5)
        for x, y, k in ((7.6, 5.2, 1.7), (9.2, 3.2, 1.9), (6.0, 8.6, 1.9), (10.5, 8, 2.3)):
            pine(F, s*x, y, -.3, k*rnd.uniform(.9, 1.1), ('2a5f8a', '5a9cc0', 'b5e2f0'), 'f4fbff')
    # The castle on its cliff
    with F.place(.0, 19, -.3):
        mount(F, 0, 1.5, 0, 9.5, 4.2, ('4f8fd0', 'a8d8f6', 'f4fbff'), 5, 72, 16, rough=.28, sharp=.55, squash=.6)
        with F.place(0, 0, 2.9):
            F.box((0, 0, 1.5), (4.6, 2.6, 3.4), ICE, SATIN, cell=.4, low=DEEP)
            for x, y, r, h, k in ((0, .4, .95, 6.4, 1), (-1.55, -.6, .62, 4.9, 1), (1.55, -.6, .62, 4.5, 1), (-2.7, -.9, .72, 3.6, 1), (2.75, -.9, .72, 3.9, 1), (-4.1, .1, .55, 2.9, 1), (4.2, .1, .55, 2.6, 1), (-.75, -1.0, .36, 3.9, 1), (.75, -1.0, .36, 3.9, 1), (-5.5, .4, .5, 1.7, 1), (5.6, .4, .5, 1.9, 1)):
                spire(F, x, y, -.5, r, h, ICE, TOP, GLOW, k, SILVER, 4.2, 3 if h > 4 else 2, SATIN, (.9, 0, .06, 0), 2)
            arch(F, 0, -1.45, 0, .9, 1.7, .22, .4, PALE, SATIN, 'sharp', trim=SILVER)
            F.box((0, -1.32, .7), (.85, .05, 1.5), GLOW, LIGHT)
            for s in (-1, 1):
                F.box((s*3.5, -1.0, .5), (1.7, .5, 2.0), ICE, SATIN, cell=.3, low=DEEP)
                F.box((s*5, -.4, .2), (1.3, .5, 1.4), ICE, SATIN, cell=.3, low=DEEP)
                for i in range(6):
                    F.box((s*(2.9+.27*i), -1.1, 1.6), (.14, .3, .24), PALE, SATIN)
        stairs(F, 0, -7.6, .1, 2.0, 14, 'e3f5ff', .24, .42, SILVER, s=SATIN)
        for x, y, k in ((-4.6, -3.2, 2.2), (4.7, -3.3, 2.0), (-6.8, -2.2, 1.6), (6.9, -2.4, 1.7), (-2.1, -4.3, 1.1), (2.2, -4.4, 1.)):
            cluster(F, x, y, .2, k, '8fd4ff', 6, c2='c6b6ff')
    for x, y, r, h, sd in ((-17, 34, 12, 11, 1), (18, 36, 13, 12.5, 2), (-33, 42, 15, 12, 3), (34, 44, 16, 14, 4), (0, 50, 18, 12, 6), (-9, 44, 10, 9, 7), (10, 45, 9, 8, 8)):
        mount(H['hills'], x, y, -.6, r, h, ('2c5a9a', '6fa6dc', 'cfeaff'), sd, 60, 16, ('ffffff', .30), .55)
    for i in range(14):
        a = (i-6.5)*.2
        cloud(H['clouds'], 30*m.sin(a), 26*m.cos(a)+3, -1.2, 2.6+m.sin(i*2.1), .4*m.sin(i*3), 'dff2ff', '8fb8ea', .6)
    return H, dict(NIGHT, ink=(.66, .84, 1.0), power=2.5), sky('5a7fe0', '8fd8e8', '4a70b8', 1.0)


def rotunda(H, r, wall, trim, curtain_c=None, tone='round', high=6.6, glass=None, dome=None, n=9, top=None):
    """A round hall with tall windows on all sides the viewer sees, a cornice and a dome."""
    M = H['near']
    step = m.radians(200)/n
    w = 2*r*m.tan(step/2)
    for i in range(n):
        a = (i-(n-1)/2)*step
        x, y = r*m.sin(a), r*m.cos(a)
        wall_arch(M, x, y, -.16, w, high, w*.62, high*.80, .5, wall, SATIN, tone, -a, trim)
        with M.place(x, y, -.16, 1, -a):
            M.box((0, -.28, .22), (w*.98, .10, .44), rgb(wall)*.8, SATIN)
            M.box((0, -.31, .46), (w*.98, .08, .05), trim, GOLD)
            for u in (-1, 1):
                M.tube([(u*w*.155, .05, 0), (u*w*.155, .05, high*.72)], .03, trim, GOLD, seg=5)
            for q in (.28, .52):
                M.tube([(-w*.31, .05, high*q), (w*.31, .05, high*q)], .025, trim, GOLD, seg=5)
            if curtain_c:
                for u in (-1, 1):
                    curtain(M, u*w*.44, u*w*.02, -.34, .02, high*.84, curtain_c, 4, .09, high*.30, trim, .12, 9)
        b = a+step/2
        for c in ((b, a-step/2) if i == 0 else (b,)):
            column(M, (r-.35)*m.sin(c), (r-.35)*m.cos(c), -.16, high, .26, wall, trim, flutes=10, s=SATIN)
    R = r-.1
    M.lathe((0, 0, high-.2), [(R-.75, .95, trim), (R-.72, .85, trim), (R-.5, .7, wall), (R-.42, .45, trim), (R-.25, .38, wall), (R-.1, .05, wall), (R, 0, trim), (R, -.15, trim)], 72, SATIN)
    d = top or wall
    M.lathe((0, 0, high+.7), [(.6, 5.2, trim), (r*.3, 5.0, d), (r*.62, 3.9, d), (r*.85, 2.1, d), (r*.93, .2, d)], 72, MATT)
    for i in range(18):
        a = i*TAU/18
        M.tube([(r*q*m.sin(a), r*q*m.cos(a), high+.7+z) for q, z in ((.91, .2), (.83, 2.1), (.605, 3.85), (.29, 4.92), (.07, 5.1))], .08, trim, GOLD, seg=5, steps=3)


def ballroom(wall, floor, trim, dr, runner, gem, crystal_c, dome, glow='ffd89a'):
    H = Hall()
    M = H['near']
    dais(M, top=floor[:2], side=wall, trim=trim, gem=gem, heart=runner)
    chequer(M, 9.6, 9.6, floor[2:], -.16, 1.15)
    rotunda(H, 9.4, wall, trim, dr, top=dome)
    y, z = stairs(M, 0, 5.4, -.16, 3.6, 8, wall, .15, .30, trim, runner, SATIN)
    for s in (-1, 1):
        for i in range(0, 9, 2):
            M.box((s*1.95, 5.4+.3*i, .10+.15*i), (.24, .24, .75), wall, SATIN, soft=.02)
            M.ball((s*1.95, 5.4+.3*i, .56+.15*i), .11, gem, (1, 0, .4, 0), seg=10)
        M.tube([(s*1.95, 5.4, .46), (s*1.95, 7.8, 1.66)], .07, trim, GOLD, seg=7)
        with M.place(s*3.1, 4.3, -.16):
            M.lathe((0, 0, 0), [(.30, 0, trim), (.30, .05, trim), (.12, .14, trim), (.06, .3, trim), (.05, 1.5, trim), (.10, 1.58, trim)], 14, GOLD)
            for i in range(6):
                a = i*TAU/6
                d = np.array((m.cos(a), m.sin(a), 0))
                M.tube([(0, 0, 1.45), d*.22+(0, 0, 1.36), d*.40+(0, 0, 1.62)], .025, trim, GOLD, seg=5)
                M.lathe(tuple(d*.40+(0, 0, 1.62)), [(.06, 0, trim), (.06, .03, trim), (.03, .04, 'fff4dc'), (.03, .22, 'fff4dc')], 7, GOLD)
                M.ball(d*.40+(0, 0, 1.93), (.045, .045, .10), glow, LIGHT, seg=7)
            M.lathe((0, 0, 1.58), [(.07, 0, trim), (.03, .04, 'fff4dc'), (.03, .42, 'fff4dc')], 7, GOLD)
            M.ball((0, 0, 2.10), (.05, .05, .11), glow, LIGHT, seg=7)
        chandelier(M, s*3.3, 6.3, 4.1, .95, crystal_c, trim, glow, 6)
        chandelier(M, s*6.2, 3.4, 4.9, 1.0, crystal_c, trim, glow, 6)
    chandelier(M, 0, 6.6, 5.9, 1.35, crystal_c, trim, glow, 6)
    return H


def sapphire_ball():
    H = ballroom('e9edff', ('dfe7ff', 'b7c6f4', '2b4aa8', '91aef0'), 'f0c878', '2a4fc4', '2444b4', '6fd0ff', 'bfe6ff', '4a68c8')
    for x, y, r, h, sd in ((-9, 26, 9, 5, 1), (8, 28, 10, 6, 2)):
        mount(H['hills'], x, y, -1, r, h, ('1c2f74', '3a5cb4', 'a8c4f4'), sd, 48, 12)
    return H, dict(NIGHT, power=1.2), sky('6f8ef0', '93aef8', '5a72c8', 1.0)


def velvet_ball():
    H = ballroom('fff0dc', ('fff0da', 'f2cfae', '8c2338', 'e6a98c'), 'f0b85a', 'b0203f', 'a01c38', 'ff8a9a', 'ffe2c4', 'b0486a')
    return H, dict(WARM, power=1.2), sky('ffb9a0', 'ffc9a4', 'a85a68', 1.0)


def magnolia_falls():
    H = Hall()
    M, F = H['near'], H['far']
    WHITE, PINK = 'fff8f2', ('b56a86', 'f6b4c8', 'fff6f2')
    dais(M, top=('fff3f2', 'f8d9e2'), side=WHITE, gem='ff8fb8', heart='d3648f')
    paving(M, 1.95, 5.0, 5, ('fdefea', 'eecdd6'), -.16, 'b98fa0')
    M.lathe((0, 0, 0), [(5.5, -.5, 'd9b8c0'), (5.45, -.12, WHITE), (5.05, -.12, WHITE), (5.02, -.17, WHITE)], 80, STONE)
    ground_ring(H['lake'], '5fb2c4', -.30, 44)
    # A gate as round as the moon
    a = np.linspace(-.5, m.pi+.5, 49)
    with M.place(0, 5.15, -.12):
        band(M, [(2.75*m.cos(t), 2.15+2.75*m.sin(t)) for t in a], [(2.18*m.cos(t), 2.15+2.18*m.sin(t)) for t in a], -.3, .3, WHITE, STONE)
        for r in (2.24, 2.68):
            band(M, [(r*m.cos(t)+.035*m.cos(t), 2.15+(r+.035)*m.sin(t)) for t in a], [(r*m.cos(t)-.035*m.cos(t), 2.15+(r-.035)*m.sin(t)) for t in a], -.35, -.28, GILT, GOLD)
        for i in range(13):
            t = .12+i*(m.pi-.24)/12
            M.flower((2.46*m.cos(t), -.33, 2.15+2.46*m.sin(t)), 'ffc4d6', .17, 'ffd97a', 6, (0, -1, .1))
        for s in (-1, 1):
            M.box((s*2.5, 0, .4), (1.1, .95, .85), WHITE, STONE, cell=.25, low='d9b8c0')
            M.box((s*2.5, 0, .85), (1.25, 1.1, .09), GILT, GOLD)
    for s in (-1, 1):
        rail(M, [(s*5.2*m.sin(q), 5.2*m.cos(q)) for q in np.linspace(.66, 1.9, 16)], .6, WHITE, top='ffa8c4', z=-.12)
        for x, y, k, t in ((3.9, 3.0, 1.05, PINK), (5.9, 5.6, 1.7, PINK), (8.8, 7.0, 2.1, ('c07a98', 'ffc4d6', 'ffffff'))):
            tree(M, s*x, y, -.25, k, t, 330)
        stone_lantern(M, s*2.6, 3.2, -.16, .85, 'f4e6ea', 'ffd9a0', GILT)
        for i in range(6):
            bush(M, s*(3.0+.5*i), 4.1-.35*i+.2*(i % 2), -.14, .55, (PINK, MINT)[i % 2], 70, ('ffffff', 'ffd0de')[i % 2])
    cliff(F, -19, 19, 17, 8.6, ('8a5f78', 'c99aa4', '7fb87a'), ((0, 4.4), (-8.5, 1.6), (9, 1.8)), top=('7fbf82', 'c8ec9c'))
    sheet_fall(F, 0, 16.2, 8.1, 4.6, 8.3, .7, ('86d4ea', 'f4ffff'), 22, 21, .7)
    sheet_fall(F, -8.5, 16.0, 7.6, 1.5, 7.8, .5, ('86d4ea', 'f4ffff'), 16, 9, .4)
    sheet_fall(F, 9, 16.2, 8.0, 1.7, 8.2, .5, ('86d4ea', 'f4ffff'), 16, 9, .4)
    for x, y, k in ((-4.6, 17.8, 2.0), (4.4, 18, 2.2), (-12, 18, 2.3), (13, 18.3, 2.4), (-6.5, 12.3, 1.6), (6.7, 12.4, 1.7)):
        tree(F, x, y, 7.6 if y > 15 else -.3, k, PINK if abs(x) != 12 else GREEN, 230)
    rocks(F, [(x, rnd.uniform(11.5, 14), -.25) for x in np.linspace(-10, 10, 16) if abs(x) > 1.6], .55)
    for x, y, r, h, sd in ((-20, 40, 16, 15, 1), (16, 44, 18, 18, 2), (0, 52, 18, 14, 3)):
        mount(H['hills'], x, y, 0, r, h, ('a06a90', 'd8a2b8', 'ffe6e0'), sd, 48, 14)
    return H, dict(WARM, ink=(1, .84, .74), power=3.2), sky('ffc2d2', 'ffdcd4', 'b88aa4', 1.1)


def eclipse_ring():
    H = Hall()
    M, F = H['near'], H['far']
    NOIR, EDGE, FIRE = '33203c', '5a3a60', 'ffb040'
    dais(M, top=('4a3050', '2e1c38'), side='4a3152', gem=FIRE, heart='1c1024', star=12)
    paving(M, 1.95, 7.6, 8, ('43304e', '2b1b36'), -.16, 'ff9a2e')
    for s in (-1, 1):
        for i, (q, h, k) in enumerate(((.42, 4.6, 1), (.78, 3.7, .95), (1.12, 4.3, 1.05), (1.48, 3.0, .9))):
            x, y = s*7.0*m.sin(q), 7.0*m.cos(q)
            with M.place(x, y, -.2, k, -s*q):
                with M.place(0, 0, 0, 1, 0, 0):
                    M.box((0, 0, h/2), (1.0, .6, h), NOIR, SATIN, soft=.08, cell=.4, low='1c1024')
                    M.box((0, -.31, h*.55), (.10, .04, h*.62), FIRE, LIGHT, soft=.01)
                    for e in range(4):
                        M.box((0, -.31, h*(.32+.15*e)), (.42-.05*e, .04, .06), FIRE, LIGHT, soft=.01)
                    M.lathe((0, 0, h), [(.55, 0, GILT), (.55, .1, GILT), (.1, .5, GILT), (0, 1.0, GILT)], 4, GOLD)
            brazier(M, s*6.0*m.sin(q+.18), 6.0*m.cos(q+.18), -.16, .7, '2e1c38', ('ff6a1e', 'ffd45a')) if i % 2 == 0 else cluster(M, x*.86, y*.86, -.2, .8, '5a2a6a', 5, tip=FIRE)
    # The broken rings around the dark sun
    def hoop(P, r, wide, parts, teeth):
        for a0, a1 in parts:
            a = np.linspace(a0, a1, max(4, round((a1-a0)*20)))
            o, i = [(r*m.cos(t), r*m.sin(t)) for t in a], [((r-wide)*m.cos(t), (r-wide)*m.sin(t)) for t in a]
            band(P, o, i, -.16, .16, 'e8a040', GOLD)
            g = [((r-wide*.35)*m.cos(t), (r-wide*.35)*m.sin(t)) for t in a[1:-1]], [((r-wide*.62)*m.cos(t), (r-wide*.62)*m.sin(t)) for t in a[1:-1]]
            band(P, g[0], g[1], -.20, -.15, 'ff9a30', LIGHT)
            for t in np.arange(a0+.08, a1-.04, teeth):
                d, e = np.array((m.cos(t), 0, m.sin(t))), np.array((-m.sin(t), 0, m.cos(t)))
                P.add([d*r-e*.11+(0, -.1, 0), d*r+e*.11+(0, -.1, 0), d*(r+.55), d*r-e*.11+(0, .1, 0), d*r+e*.11+(0, .1, 0)], [[0, 1, 2], [3, 2, 4], [0, 2, 3], [1, 4, 2]], 'f6c060', GOLD)
    for key, r, wide, parts, teeth in (('ring1', 4.5, .55, ((.1, 1.7), (1.95, 3.3), (3.6, 5.9)), .26), ('ring2', 6.0, .34, ((.5, 2.5), (2.8, 4.4), (4.7, 6.5)), .16)):
        with H[key].place(0, 15, 5.4):
            hoop(H[key], r, wide, parts, teeth)
    for i in range(16):
        a, r = rnd.uniform(-1.2, 1.2), rnd.uniform(9, 17)
        crystal(H['shards'], r*m.sin(a), r*m.cos(a), rnd.uniform(1.2, 8), rnd.uniform(.2, .5), rnd.uniform(.9, 2.2), '4a2a58', rnd.uniform(-.6, .6), rnd.uniform(0, 6), (.8, 0, .05, 0), FIRE)
    y, z = stairs(F, 0, 8.2, -.2, 3.2, 7, '4a3152', .18, .4, GILT, '8a2a1e', SATIN)
    F.box((0, y+1.4, z/2-.2), (5, 3, z), NOIR, SATIN, cell=.5)
    for x, yy, r, h, sd in ((-15, 30, 11, 8, 1), (15, 31, 12, 9, 2), (-30, 40, 14, 12, 3), (31, 40, 14, 11, 4), (0, 40, 16, 5, 5)):
        mount(H['hills'], x, yy, -.8, r, h, ('1c0f22', '4a2436', 'a8502e'), sd, 56, 14, rough=.9)
    ground_ring(F, '2a1620', -.5, 46, MATT)
    return H, dict(WARM, way=(.45, .62, -.60), ink=(1, .62, .35), power=3.0), sky('b0506a', 'ff9a4a', '5a2030', .95)


def card(M, x, y, z, k, suit, turned=0., tilt=0., roll=0.):
    T = turn(tilt, roll, turned)
    M.box((x, y, z), (1.0*k, .035*k, 1.42*k), 'fff6ea', TILE, (tilt, roll, turned), soft=.015*k)
    at = lambda u, w: np.array((u*k, -.03*k, w*k))@T.T+(x, y, z)
    red, n = ('e0355a', True) if suit in 'hd' else ('3a2a7a', False), T@np.array((0, -1., 0))
    c, _ = red
    shape = {'h': [(0, -.30), (.27, .0), (.26, .16), (.14, .23), (0, .12), (-.14, .23), (-.26, .16), (-.27, 0)], 'd': [(0, -.32), (.22, 0), (0, .32), (-.22, 0)], 's': [(-.10, -.32), (.10, -.32), (.03, -.10), (.24, -.12), (.26, .03), (0, .32), (-.26, .03), (-.24, -.12), (-.03, -.10)], 'c': [(-.10, -.32), (.10, -.32), (.03, -.08), (.22, -.14), (.28, .02), (.12, .08), (.13, .24), (0, .32), (-.13, .24), (-.12, .08), (-.28, .02), (-.22, -.14), (-.03, -.08)]}[suit]
    for scale, du, dw in ((1, 0, 0), (.34, -.36, .52), (.34, .36, -.52)):
        pts = [at(du+u*scale, dw+w*scale) for u, w in shape]
        mid = at(du, dw+.02*scale)
        f = [[0, i+1, (i+1) % len(pts)+1] for i in range(len(pts))]
        P = np.vstack([[mid], pts])
        if (np.cross(P[1]-P[0], P[2]-P[0])@n) < 0:
            f = [q[::-1] for q in f]
        M.add(P, f, c, TILE, np.tile(n, (len(P), 1)))
    e = .47
    for a, b in (((-e*.94, -.66), (e*.94, -.66)), ((-e*.94, .66), (e*.94, .66)), ((-e*.94, -.66), (-e*.94, .66)), ((e*.94, -.66), (e*.94, .66))):
        M.tube([at(*a), at(*b)], .012*k, GILT, GOLD, seg=4)


def illusion_stage():
    H = Hall()
    M, F = H['near'], H['far']
    V, D = '6b2fb8', '2a1458'
    dais(M, top=('d9c6ff', 'a98af0'), side='e6d8ff', gem='66f0ff', heart='3a1a80')
    chequer(M, 7.4, 9.5, ('3a1f78', 'd8c8fa'), -.16, 1.1)
    with M.place(0, 6.4, -.16):
        wall_arch(M, 0, 0, 0, 17, 9.5, 7.6, 6.4, .6, '4a2690', SATIN, 'round', 0, GILT, n=24)
        a = np.array(bow(8.3, 6.75, 'round', 24))
        for i, (x, z) in enumerate(a):
            M.ball((x, -.36, z), .10, 'ffe9a0', LIGHT, seg=8)
        for s in (-1, 1):
            curtain(M, s*4.1, s*1.0, -.55, .05, 6.3, 'a0246a', 8, .18, 2.3, GILT, .3, 14)
            curtain(M, s*8.4, s*4.4, -.75, .05, 8.6, '7a1c5c', 8, .2, None, GILT, .1, 8)
        for i in range(7):
            x0 = -4.2+1.2*i
            n = 9
            t = np.linspace(0, 1, n)
            P = [np.stack([x0+1.2*t, np.full(n, -.75-.12*q), 6.55-q*.3-np.sin(np.pi*t)*(.18+.62*q)], -1) for q in (0, .35, .7, 1)]
            f = sheet(4, n)
            M.add(np.vstack(P), f[:, ::-1] if np.cross(P[1][4]-P[0][4], P[0][5]-P[0][4])[1] < 0 else f, np.vstack([np.tile(rgb('c0307c')*(.6+.2*j), (n, 1)) for j in range(4)]), (.34, 0, 0, .05))
            M.tube(P[3][::2]+(0, -.02, 0), .05, GILT, GOLD, seg=5, steps=2)
    for i in range(9):
        a = (i-4)*.16
        x, y = 5.6*m.sin(a*1.6), 5.55-.9*(1-m.cos(a*1.6))
        M.lathe((x, y, -.16), [(.15, 0, GILT), (.17, .06, GILT), (.13, .22, GILT), (.11, .2, 'fff0b0')], 10, GOLD)
    # Behind the arch the floor ends and the trick begins
    for i in range(13):
        a, r = i*.52+.3, 3.6
        with F.place(r*m.sin(a), 15+r*m.cos(a)*.9, .2+.52*i, 1, -a):
            F.box((0, 0, 0), (1.9, .8, .2), 'e6d8ff', SATIN, soft=.03)
            F.box((0, -.38, .09), (1.92, .05, .05), GILT, GOLD)
    with F.place(0, 20, 8.2):
        arch(F, 0, 0, -1, 1.6, 2.9, .3, .4, 'fff0d0', STONE, 'round', trim=GILT)
        F.box((0, .1, .4), (1.5, .05, 2.6), '9ff6ff', LIGHT)
    with H['hat'].place(3.5, 3.9, -.16, .95, .2, 0):
        h = H['hat']
        h.lathe((0, 0, .0), [(1.0, .0, D), (1.04, .05, D), (.98, .1, D), (.6, .1, D), (.58, .2, 'd03a7a'), (.56, .42, 'd03a7a'), (.56, .44, D), (.66, 1.35, D), (.68, 1.42, GILT), (.63, 1.42, GILT), (.58, 1.0, '12062a'), (0, .9, '7af0ff')], 32, SATIN)
        for i in range(7):
            a = i*.9
            h.star((.35*m.cos(a), .35*m.sin(a), 1.75+.32*i), .16-.008*i, 'ffe9a0', LIGHT, rays=4)
    for s, x, y, z, k, t, r in (('h', -2.7, 4.3, 3.1, .85, .35, .3), ('s', 2.75, 4.7, 3.4, .9, -.4, -.25), ('d', -4.4, 3.2, 1.9, .8, .6, -.3), ('c', 4.9, 3.1, 2.9, .85, -.6, .35)):
        card(H['cards'+('1' if x < 0 else '2')], x, y, z, k, s, t, .12, r)
    for s, x, y, z, k, t, r in (('d', -3.2, 11, 5.0, 1.5, .3, .5), ('h', 3.4, 12, 6.0, 1.6, -.3, -.5), ('c', -1.6, 13, 7.6, 1.2, .1, -.2), ('s', 5.6, 13, 3.2, 1.5, -.5, .3)):
        card(H['cards3'], x, y, z, k, s, t, .1, r)
    for x, y, z, k in ((-4.6, 2.2, -.16, .8), (-3.5, 4.4, -.16, 1.0)):
        M.box((x, y, z+k*.5), (k, k, k), 'ff4f9a' if k < 1 else '35b8e0', TILE, (0, 0, .4), soft=.04)
        M.star((x+.02, y-k*.56, z+k*.5), k*.26, 'fff0b0', GOLD)
    return H, dict(NIGHT, way=(.35, .75, -.56), ink=(.95, .78, 1.0), power=2.1), sky('7a4ae0', 'b06ae8', '3a1f78', .95)


def sunset_dragon():
    H = Hall()
    M, F = H['near'], H['far']
    WARMS, roof = ('f6d2a4', 'd99f70'), ('5a1a1e', 'b8402a', 'f29048')
    dais(M, top=('ffe6c0', 'eab98a'), side='ffe9cc', gem='ff6a2c', heart='a83418')
    paving(M, 1.95, 5.6, 6, WARMS, -.16, '8a5038')
    M.lathe((0, 0, 0), [(6.4, -3.2, '7a4434'), (6.5, -1.2, 'a86248'), (6.2, -.25, 'e0a878'), (6.1, -.11, 'f6d8b0'), (5.65, -.11, 'f6d8b0'), (5.62, -.17, 'f6d8b0')], 72, STONE, wave=lambda a, z: .03*np.sin(a*9)*(z < -.3))
    for s in (-1, 1):
        rail(M, [(s*5.9*m.sin(a), 5.9*m.cos(a)) for a in np.linspace(.12, 1.9, 24)], .62, 'f6d8b0', top='ffb04a', z=-.11)
        brazier(M, s*2.5, 4.3, -.16, .85)
        brazier(M, s*4.6, 1.6, -.16, .8)
        banner(M, s*4.9, 3.5, 4.3, .8, 2.6, 'c23a22', mark='ffe0a0')
        M.tube([(s*4.9, 3.55, -.2), (s*4.9, 3.55, 4.6)], .06, '7a3424', WOOD, seg=7)
    way = coil([(2.6, 16.9, 4.5), (3.5, 18.9, 4.7), (1.7, 21.1, 3.7), (-2.4, 21.9, 2.5), (-5.4, 20.3, 2.8), (-5.8, 19.1, 4.8), (-2.8, 21.3, 6.7), (2.4, 23.2, 7.1), (6.9, 23.3, 5.7), (9.2, 21.9, 3.1)])
    statue(H['dragon'], 'dragon', 0, 0, 0, 1, share=.20, bend=way, glow=.10)
    with F.place(-11, 21, 2.2):
        mount(F, 0, .6, -5, 6.5, 5.2, ('6a3030', 'b8603c', 'f0b070'), 4, 48, 14, sharp=.6)
        pagoda(F, 0, 0, -.1, 2.6, 3, roof, '9a3026', 1.25)
        for x, k in ((-2.4, 1.2), (2.3, 1.4)):
            pine(F, x, -1, -.3, k, ('3a3a2a', '7a6a34', 'd8a84a'))
    with F.place(13, 26, 3.8):
        mount(F, 0, .6, -7, 7, 7.0, ('6a3030', 'b8603c', 'f0b070'), 6, 48, 14, sharp=.6)
        pagoda(F, 0, 0, -.1, 2.4, 2, roof, '9a3026', 1.3)
    for x, y, r, h, sd in ((-22, 42, 16, 17, 1), (20, 46, 17, 19, 2), (-4, 56, 18, 15, 3), (-40, 54, 20, 20, 7), (42, 58, 20, 18, 8)):
        mount(H['hills'], x, y, -7, r, h, ('6a2c3c', 'b05a44', 'ffb878'), sd, 64, 18, rough=.75)
    for i in range(26):
        a = (i-12.5)*.12
        r = 13+8*(i % 4)
        cloud(H['clouds'], r*m.sin(a)*1.25, r*m.cos(a), -5.4+.06*r+.8*(i % 3), 2.6+.06*r+m.sin(i*2.3), .5*m.sin(i), 'ffe2c4', 'd9805e')
    return H, dict(WARM, ink=(1, .66, .38), power=3.5), sky('ff9a6a', 'ffb878', 'a04a48', 1.0)


def throne(M, x, y, z, k, c, trim, seat, gem):
    with M.place(x, y, z, k):
        M.box((0, .1, .45), (1.9, 1.3, .5), c, SATIN, soft=.05, cell=.3)
        M.box((0, 0, .75), (1.5, 1.1, .16), seat, CLOTH[:3]+(0,), soft=.07, cell=.2)
        b = np.array(bow(1.7, 3.0, 'sharp', 16))
        o = np.array(bow(2.1, 3.5, 'sharp', 16))
        band(M, o, b, .45, .8, c, SATIN)
        M.add(np.column_stack([b[:, 0], np.full(len(b), .6), b[:, 1]]), [[0, i+1, i] for i in range(1, len(b)-1)], seat, CLOTH[:3]+(0,), np.tile((0, -1., 0), (len(b), 1)))
        band(M, o*(1.03, 1.02), np.array(o), .40, .5, trim, GOLD)
        for s in (-1, 1):
            M.box((s*.95, 0, 1.15), (.24, 1.2, .18), c, SATIN, soft=.05)
            M.box((s*.95, -.5, .85), (.22, .22, .6), trim, GOLD, soft=.04)
            M.ball((s*.95, -.58, 1.27), .14, gem, (1, 0, .6, 0), seg=10)
            for i in range(4):
                M.lathe((s*(.35+.25*i), .62, 3.25-.52*i), [(.13, 0, trim), (.10, .2, trim), (.0, .95-.1*i, trim)], 6, GOLD)
        M.lathe((0, .62, 3.4), [(.16, 0, trim), (.12, .3, trim), (0, 1.3, trim)], 6, GOLD)
        M.ball((0, .38, 2.35), (.16, .08, .22), gem, (1, 0, .7, 0), seg=12)


def black_dragon():
    H = Hall()
    M, F = H['near'], H['far']
    NOIR, FIRE = '3a2630', 'ff5a22'
    dais(M, top=('4a3038', '2c1a22'), side='503540', gem=FIRE, heart='1a0c10', star=10)
    paving(M, 1.95, 6.8, 7, ('46303a', '2a1a22'), -.16, 'ff5a1c')
    y, z = stairs(M, 0, 4.6, -.16, 4.0, 5, '4a3039', .17, .34, GILT, '9a1a22', SATIN)
    M.box((0, y+1.5, z/2-.1), (6.0, 3.2, z+.1), NOIR, SATIN, cell=.5, low='1c0f16')
    throne(M, 0, y+1.1, z, 1.15, '2c1a24', GILT, 'b01c26', FIRE)
    way = coil([(-2.5, 12.8, 4.4), (-3.5, 14.6, 4.8), (-2.2, 16.8, 5.3), (1.4, 17.6, 4.4), (4.3, 16.4, 3.7), (4.8, 15.2, 5.2), (2.6, 16.6, 6.7), (-1.4, 18, 7.3), (-5.4, 17.6, 5.9), (-7.2, 16.2, 3.5), (-6.6, 14.8, 1.5)])
    statue(H['dragon'], 'dragon', 0, 0, 0, 1, c='7a4a72', share=.20, bend=way, glow=.06, gold='ff7a2a')
    for s in (-1, 1):
        for a, h, t in ((.52, 5.6, .16), (.86, 6.4, .20), (1.2, 5.2, .2), (1.55, 6, .2)):
            x, yy = s*7.2*m.sin(a), 7.2*m.cos(a)
            M.tube([(x*1.12, yy*1.12, -.4), (x*1.10, yy*1.10, h*.45), (x*.96, yy*.96, h*.85), (x*.72, yy*.74, h*1.12)], [.62, .5, .32, .04], '33202c', SATIN, seg=9, steps=5, tip='8a3a30')
            M.lathe((x*1.11, yy*1.11, .55), [(.66, -.1, GILT), (.70, 0, GILT), (.66, .1, GILT)], 14, GOLD)
        banner(M, s*3.9, 7.2, 5.6, 1.1, 3.6, '9a1620', mark='ffb04a')
        brazier(M, s*2.7, 3.9, -.16, 1.0, '2c1a22', ('ff4a14', 'ffc040'))
        brazier(M, s*5.2, 2.1, -.16, .9, '2c1a22', ('ff4a14', 'ffc040'))
        # Fire runs beside the hall
        land(F, s*7.4 if s > 0 else -19, 19 if s > 0 else -7.4, -3, 26, lambda x, yy: -.9+.12*np.sin(x*1.3+yy), lambda x, yy, z: mix('ff3a0c', 'ffc24a', smooth(.38, .66, fbm(np.stack([x*.5, yy*.35, 0*x], -1), 3)))*(.35+.9*smooth(.3, .6, fbm(np.stack([x*.9, yy*.7, 0*x+4], -1), 5)))[..., None], 40, 46, (.3, 0, .9, 0))
        sheet_fall(F, s*9.5, 19, 7.5, 2.4, 8.4, .6, ('ff4a10', 'ffd060'), 16, 9, .4, False)
    for x, yy, r, h, sd in ((-14, 15, 6, 11, 1), (14, 16, 6, 12, 2), (-6, 24, 8, 13, 3), (7, 25, 8, 14, 4), (0, 34, 14, 12, 6), (-24, 24, 10, 15, 7), (25, 25, 10, 14, 8)):
        mount(F, x, yy, -1.2, r, h, ('1c1016', '4a2a30', '7a4038'), sd, 48, 14, rough=.9, sharp=.9)
    return H, dict(way=(.40, .70, -.58), ink=(1, .72, .62), power=2.6, soft=.1), sky('7a4a6a', 'c85a3a', '8a2a14', .95)


def shrine(c, dark, roof_, tones, moon_c, lantern_c, petal, ground_c, fox_c, snow=None, glow='ffd28a', wall='fff0e6', trim=GILT):
    H = Hall()
    M, F = H['near'], H['far']
    dais(M, top=ground_c[:2], side=ground_c[0], gem=lantern_c, heart=c, trim=trim)
    paving(M, 1.95, 5.8, 6, ground_c[:2], -.16, ground_c[2])
    M.lathe((0, 0, 0), [(6.3, -.5, ground_c[2]), (6.25, -.12, ground_c[0]), (5.85, -.12, ground_c[0]), (5.82, -.17, ground_c[0])], 80, STONE)
    ground_ring(H['lake'], ground_c[3], -.30, 46)
    torii(M, 0, 5.6, -.12, 4.3, 4.3, c, dark, trim)
    for s in (-1, 1):
        M.box((s*3.15, 4.15, .22), (.95, 1.1, .76), ground_c[0], STONE, cell=.25, low=ground_c[2])
        M.box((s*3.15, 4.15, .62), (1.08, 1.24, .08), trim, GOLD)
        statue(M, 'fox', s*3.15, 4.2, .64, .78, s*.42, c=fox_c, share=.16, gold='f2c060')
        for x, y, k in ((2.2, 3.0, .85), (4.75, 2.1, .95), (2.35, 7.6, 1.0), (2.35, 10.2, 1.0)):
            stone_lantern(M if y < 6 else F, s*x, y, -.16, k, mix(ground_c[0], 'ffffff', .3), glow, trim)
        rail(M, [(s*6.05*m.sin(a), 6.05*m.cos(a)) for a in np.linspace(.62, 1.9, 16)], .6, ground_c[0], trim, lantern_c, z=-.12)
        if snow:
            for x, y, k in ((6.6, 4.2, 1.7), (8.2, 7.2, 2.2), (5.6, 9.2, 1.9), (10.5, 10.5, 2.6), (7.5, 13, 2.4)):
                pine(F, s*x, y, -.3, k, tones, snow)
        else:
            for x, y, k in ((5.0, 4.4, 1.25), (7.2, 7.2, 1.9), (5.4, 10.4, 1.9), (10.5, 9.5, 2.4)):
                tree(F, s*x, y, -.25, k, tones, 320, lean=-.1*s)
        lantern(M, s*1.15, 5.6, 3.0, 1.15, lantern_c)
    # A path of stone over the water to the shrine
    for i in range(6):
        F.box((0, 6.9+.95*i, -.18), (2.3, .88, .16), ground_c[i % 2], POLISH, soft=.03, cell=.4)
    with F.place(0, 17.5, -.2):
        crag(F, 8.2, 4.6, 2.2, ground_c[0] if snow else '7fb880', ground_c[1] if snow else '4f8a6a', .12, 64)
        yy, zz = stairs(F, 0, -4.6, -.1, 2.6, 7, ground_c[0], .2, .36, trim)
        F.box((0, .6, zz/2), (6.6, 5.0, zz+.1), ground_c[0], STONE, cell=.5, low=ground_c[2])
        pagoda(F, 0, .5, zz, 4.4, 1, roof_, c, 1.0, deep=.72, glow=glow, trim=trim)
        with F.place(0, .7, zz+1.9):
            pagoda(F, 0, 0, -.3, 2.9, 2, roof_, c, .95, deep=.8, glow=glow, trim=trim)
        for s in (-1, 1):
            pagoda(F, s*5.6, .2, .0, 1.7, 2, roof_, c, .85, glow=glow, trim=trim)
    for x, y, r, h, sd in ((-19, 36, 13, 9, 1), (19, 38, 14, 10, 2), (-36, 46, 16, 12, 3), (37, 46, 16, 12, 5), (0, 48, 18, 7, 4)):
        mount(H['hills'], x, y, -.8, r, h, petal, sd, 56, 14, ('ffffff', .35) if snow else None)
    return H


def crescent_shrine():
    H = shrine('d23a66', '3a1f58', ('3a1f58', '7a3f9a', 'e28ac8'), ('b04a86', 'f08ab8', 'ffdcea'), 'ffe9c0', 'ff8fb0', ('5a2f7a', 'a05a9c', 'f4b0c8'), ('f6dcee', 'dcb4d8', '8a5a92', '6a4aa0'), 'fff2f4')
    return H, dict(way=(.45, .62, -.60), ink=(1, .84, .76), power=3.0, soft=.1), sky('8a84e8', 'ffb8c0', '6a5aa0', .95)


def silver_shrine():
    H = shrine('5f7fd0', '23346e', ('1f3474', '5478c8', 'd0e4ff'), ('2f5f8c', '6fa4c8', 'cfeaf8'), 'ffffff', '8fdcff', ('33558f', '7fa6d8', 'e6f2ff'), ('e6f0ff', 'bdd2f2', '5f7fb8', '4a74b8'), 'f4f9ff', 'f8fcff', 'bfeaff', trim='dbe6f6')
    return H, dict(NIGHT, ink=(.78, .88, 1.0), power=2.9), sky('7f9cf0', 'a9c6f6', '4f6cb0', 1.0)


def sun_temple():
    H = Hall()
    M, F = H['near'], H['far']
    W, GOLDY = 'fff6e4', 'f6bf58'
    dais(M, top=('fff6e0', 'f8dfae'), side=W, trim=GOLDY, gem='ffd24a', heart='e8982a', star=12)
    paving(M, 1.95, 4.4, 4, ('fff4de', 'f4dcb2'), -.16, 'c89a5a')
    chequer(M, 8.5, 13.5, ('fdf0d6', 'eccb94'), -.17, 1.3)
    for s in (-1, 1):
        for i, y in enumerate((2.4, 5.2, 8.0, 10.8)):
            column(M, s*3.9, y, -.16, 5.6, .40, W, GOLDY, flutes=12)
            column(M, s*6.6, y, -.16, 5.6, .40, W, GOLDY, flutes=10)
            if i < 3:
                arch(M, s*3.9, y+1.4, 3.2, 2.0, 1.85, .26, .34, W, STONE, 'round', m.pi/2)
        M.box((s*3.9, 6.6, 5.72), (1.0, 9.6, .50), W, STONE, cell=.5, low='e2c090')
        M.box((s*3.9, 6.6, 6.02), (1.15, 9.8, .12), GOLDY, GOLD)
        M.box((s*6.6, 6.6, 5.72), (1.0, 9.6, .50), W, STONE, cell=.5, low='e2c090')
        for i in range(8):
            M.star((s*3.36, 2.6+1.15*i, 5.74), .17, GOLDY, facing=(-s, 0, 0), rays=8)
        brazier(M, s*2.5, 4.6, -.16, .85, 'f0dcb4', ('ffae2a', 'fff0a0'))
        banner(M, s*3.9, 2.0, 4.6, .8, 2.5, '2f6fc4', GOLDY, 'ffe6a0')
        M.lathe((s*2.5, 7.4, -.16), [(.34, 0, GOLDY), (.40, .1, W), (.2, .2, W), (.42, .7, W), (.5, .76, GOLDY), (.4, .74, '7a5a3a')], 16, STONE)
        bush(M, s*2.5, 7.4, .55, .95, GREEN, 120, 'fff2a8')
    y, z = stairs(F, 0, 12.2, -.16, 5.6, 9, W, .20, .36, GOLDY, '2f6fc4')
    F.box((0, y+2.4, z/2-.1), (13, 5, z+.1), W, STONE, cell=.6, low='e2c090')
    # The facade of the sun and the great wheel before it
    with F.place(0, y+3.6, z):
        wall_arch(F, 0, 0, 0, 8.4, 8.4, 4.6, 6.4, .9, W, STONE, 'round', 0, GOLDY, n=26)
        for s in (-1, 1):
            spire(F, s*5.0, 0, 0, .95, 7.0, W, 'f2a830', 'ffe09a', 1, GOLDY, 3.6, 3, STONE, GOLD, 3)
            spire(F, s*7.6, .6, 0, .75, 4.8, W, 'f2a830', 'ffe09a', 1, GOLDY, 3.6, 2, STONE, GOLD, 2)
            wall_arch(F, s*6.4, .5, 0, 1.6, 3.4, .9, 2.4, .4, W, STONE, 'round', 0, GOLDY)
        dome(F, 0, .4, 8.4, 2.6, 'honey')
    sun = H['sun']
    with sun.place(0, y+2.6, z+3.3):
        for r, w, c in ((2.75, .30, GOLDY), (2.15, .16, 'ffd878')):
            a = np.linspace(0, TAU, 73)
            band(sun, [(r*m.cos(t), r*m.sin(t)) for t in a], [((r-w)*m.cos(t), (r-w)*m.sin(t)) for t in a], -.12, .12, c, GOLD)
        sun.ball((0, 0, 0), (1.05, .45, 1.05), 'ffc63a', (.5, .6, .8, 0), seg=28)
        for i in range(24):
            a = i*TAU/24
            d, e, l = np.array((m.cos(a), 0, m.sin(a))), np.array((-m.sin(a), 0, m.cos(a))), 3.7 if i % 2 == 0 else 3.1
            b = 1.2 if i % 2 == 0 else 2.7
            for g in (-1, 1):
                sun.add([d*b-e*.16, d*b+e*.16, d*l, d*b+(0, g*.10, 0)], [[0, 3, 2], [3, 1, 2]] if g < 0 else [[0, 2, 3], [3, 2, 1]], 'ffcf5a', GOLD)
    for i in range(22):
        a = (i-10.5)*.14
        r = 24+9*(i % 3)
        cloud(H['clouds'], r*m.sin(a)*1.2, r*m.cos(a), -3.4+1.3*(i*i % 4)+.03*r, 3.2+1.4*m.sin(i*2.3), .5*m.sin(i), 'fffaf0', 'f6cf94')
    return H, dict(WARM, ink=(1, .90, .74), power=3.1), sky('a8cdfa', 'fff0dc', 'd8b890', 1.1)


def star_sea():
    H = Hall()
    M, F = H['near'], H['far']
    GLASSY = (1, 0, .10, 0)
    dais(M, top=('b9c4ff', '8a8cf0'), side='d8dcff', trim='e8d8ff', gem='8ff0ff', heart='2a2a8a')
    ground_ring(H['sea'], '2b2f8c', -.16, 60)
    for s in (-1, 1):
        cluster(M, s*3.3, 4.4, -.25, 1.5, '8f8cff', 7, GLASSY, 'f4f0ff', '6fd8ff')
        cluster(M, s*5.0, 2.2, -.25, 1.0, '6fd8ff', 6, GLASSY, 'f4f0ff', 'e0a0ff')
        cluster(M, s*6.8, 6.4, -.25, 2.2, 'b08cff', 7, GLASSY, 'f4f0ff', '7fb0ff')
        for i in range(5):
            x, y = s*(1.5+.55*i), 7.2+1.5*i
            M.plate([(x+(.62+.04*i)*m.cos(a), y+(.5+.04*i)*m.sin(a)) for a in np.arange(20)*TAU/20], -.3, -.06, mix('b9c4ff', 'e0a8ff', i/5), POLISH, .03, cells=2)
    # A gate of stars
    with M.place(0, 7.4, -.1):
        a = np.linspace(-.12, m.pi+.12, 61)
        for r, w, c, srf in ((3.5, .16, 'e8d8ff', GOLD), (3.1, .08, '8ff0ff', LIGHT)):
            band(M, [(r*m.cos(t), .4+r*m.sin(t)) for t in a], [((r-w)*m.cos(t), .4+(r-w)*m.sin(t)) for t in a], -.10, .10, c, srf)
        for i in range(13):
            t = i*m.pi/12
            M.star((3.42*m.cos(t), -.16, .4+3.42*m.sin(t)), .34 if i % 3 == 0 else .2, 'fff2c0', (.6, .3, .7, 0), rays=4)
    planet(H['planet1'], 10.5, 30, 12.5, 3.6, ('7fd0ff', 'e8f6ff', 'b48cff'), .35, ('bfe4ff', 'd8b8ff', '8fa8ff'), 3)
    planet(H['planet2'], -14, 36, 7.5, 2.1, ('ff9ad0', 'ffd8c0', 'b060d8'), .2, None, 5)
    planet(H['planet2'], -6.2, 24, 11.5, .9, ('8ff0e0', 'd8fff8', '50a0d0'), .2, None, 7)
    for x, y, z, k in ((-7.5, 15, 3.4, 1.0), (7.8, 17, 4.6, 1.15), (-13, 24, 2.0, 1.4), (14.5, 25, 1.6, 1.5)):
        with H['isles'].place(x, y, z, k):
            crag(H['isles'], 1.9, 1.5, 2.2, '9a8cf0', '5f4cb8', .18, 40)
            cluster(H['isles'], 0, .1, 0, 1.25, '8fd8ff', 7, GLASSY, 'ffffff', 'e0a0ff')
            cluster(H['isles'], .9, -.3, -.05, .6, 'e0a0ff', 5, GLASSY)
    statue(H['whale'], 'whale', -3.6, 15.5, 6.0, .72, 1.05, share=.30, glow=.12)
    for i in range(18):
        a = (i-8.5)*.17
        cloud(H['clouds'], 40*m.sin(a)*1.1, 40*m.cos(a), -1.6+.7*(i % 3), 3.6+1.5*m.sin(i*2.3), .5*m.sin(i), 'c8b8ff', '5a56c8', .8)
    return H, dict(NIGHT, ink=(.84, .80, 1.0), power=2.6), sky('7f78f0', 'b098ff', '4a48b8', 1.05)


def star_throne():
    H = Hall()
    M, F = H['near'], H['far']
    N, L, G = '2e3a78', 'c9d2f6', 'f0c070'
    dais(M, top=('5f72c0', '37468c'), side='8f9fe0', trim=G, gem='9fe8ff', heart='1a2258', star=12)
    paving(M, 1.95, 6.6, 7, ('4f62b0', '303e80'), -.16, 'd8a860')
    M.lathe((0, 0, 0), [(7.2, -2, '1f2858'), (7.15, -.3, '4a5aa8'), (7.05, -.11, L), (6.65, -.11, L), (6.62, -.17, L)], 96, STONE)
    y, z = stairs(M, 0, 4.7, -.16, 4.4, 7, '8f9fe0', .18, .36, G, '3a2f9a', SATIN)
    M.box((0, y+1.7, z/2-.1), (7.2, 3.5, z+.1), N, SATIN, cell=.5, low='161c48')
    throne(M, 0, y+1.0, z, 1.05, '5f70c8', G, '4a2fb0', '8ff0ff')
    for s in (-1, 1):
        rail(M, [(s*6.85*m.sin(a), 6.85*m.cos(a)) for a in np.linspace(.42, 1.9, 20)], .62, L, G, '9fe8ff', z=-.11)
        for i in range(0, 8, 2):
            M.box((s*2.35, 4.7+.36*i, .12+.18*i), (.26, .26, .8), L, STONE, soft=.02)
            M.ball((s*2.35, 4.7+.36*i, .62+.18*i), .13, '9fe8ff', (1, 0, .5, 0), seg=10)
        M.tube([(s*2.35, 4.7, .5), (s*2.35, 7.0, 1.64)], .07, G, GOLD, seg=7)
        for x, yy, h in ((3.5, 4.1, 3.3), (5.4, 2.0, 3.6), (4.3, 7.8, 5.2)):
            column(M, s*x, yy, -.16, h, .28, '8f9fe0', G, flutes=10, s=SATIN)
            crystal(M, s*x, yy, h-.1, .2, .85, '8fe0ff', 0, 0, (1, 0, .55, 0))
            ring(M, (s*x, yy, h+.28), .42, .05, .05, G, turned=(.5*s, .3, 0), seg=32)
    # The rings that measure the sky
    at = (0, 11.5, 6.2)
    for key, r, w, t in (('ring1', 4.2, .30, (1.35, .2, 0)), ('ring2', 3.5, .24, (.5, .5, 0)), ('ring3', 2.8, .20, (-.7, .9, 0))):
        R = H[key]
        ring(R, at, r, .14, w, G, turned=t, seg=96)
        T = turn(*t)
        for i in range(36):
            a = i*TAU/36
            p = np.array((m.cos(a)*(r+.09), m.sin(a)*(r+.09), 0))@T.T+at
            R.ball(p, .05 if i % 3 else .10, '9fe8ff' if i % 3 == 0 else 'ffe6a8', (.9, 0, .7, 0) if i % 3 == 0 else GOLD, seg=6)
    planet(H['core'], *at, 1.05, ('ffd27a', 'fff2c0', 'ff9a4a'), .3, None, 3, (.2, 0, .9, 0))
    for i, (x, yy, zz, r, t) in enumerate(((-2.1, 10.6, 7.4, .28, ('7fd0ff', 'e8f6ff', '5080d0')), (2.3, 10.9, 5.0, .34, ('ff9ad0', 'ffe0d0', 'b060d8')), (.9, 10.2, 8.6, .20, ('8ff0c0', 'f0fff0', '40a090')))):
        planet(H['ring2'], x, yy, zz, r, t, .3, None, i)
    M.lathe((0, 11.5, z-.2), [(1.5, 0, L), (1.5, .2, L), (1.2, .3, G), (.5, .6, L), (.3, 1.4, L), (.55, 2.0, G), (.35, 2.2, G)], 24, STONE)
    for s in (-1, 1):
        for x, yy, r, h in ((9.5, 15, 1.2, 7), (13, 20, 1.5, 9.5), (7.2, 19, 1.0, 9)):
            spire(F, s*x, yy, -4, r, h, '6f80d0', '2f3f9a', 'ffe2a0', 1, G, 3.2, 3, SATIN, TILE, 3)
        for x, yy, zz, k in ((8.5, 11, 2.5, .9), (11.5, 9, 4.5, .7)):
            with H['isles'].place(s*x, yy, zz, k):
                crag(H['isles'], 1.6, 1.3, 1.9, '6f78c8', '3f4690', .18, 36)
                cluster(H['isles'], 0, 0, 0, 1.2, '8fe0ff', 6, c2='c8a8ff')
    for i in range(20):
        a = (i-9.5)*.16
        r = 24+8*(i % 3)
        cloud(H['clouds'], r*m.sin(a)*1.2, r*m.cos(a), -5.2+.06*r+.8*(i % 3), 3.2+1.4*m.sin(i*2.3), .5*m.sin(i), '9fa8f0', '2f3680', .8)
    return H, dict(NIGHT, ink=(.84, .88, 1.0), power=2.7), sky('6f80f0', 'a8a8ff', '3a3f90', 1.0)


def crystal_cathedral():
    H = Hall()
    M, F = H['near'], H['far']
    W, G = 'f8f2ff', 'ecc98e'
    dais(M, top=('fdf6ff', 'e6d8fa'), side=W, trim=G, gem='ff9fe0', heart='b48cf0')
    chequer(M, 4.2, 21, ('f8f0ff', 'd9cdf2'), -.16, 1.25)
    M.add([(-14, -5, -.20), (14, -5, -.20), (14, 21, -.20), (-14, 21, -.20)], [[0, 1, 2], [0, 2, 3]], 'e6dcf4', POLISH)
    glassy = ('ff9ad0', 'a88cff', '7fd8ff', 'ffd27a', '8ff0c8', 'ff8a8a')
    high, half = 5.4, 3.7
    rows = (1.0, 4.4, 7.8, 11.2, 14.6, 18.0)
    for s in (-1, 1):
        for i, y in enumerate(rows):
            x = s*half
            for dx, dy, r in ((0, 0, .30), (-s*.30, 0, .13), (0, .30, .13), (0, -.30, .13), (s*.3, 0, .13)):
                column(M if y < 9 else F, x+dx, y+dy, -.16, high+(.0 if r > .2 else -.05), r, W, G, flutes=8, s=SATIN, cap=1.1 if r > .2 else 1)
            if i < 5:
                P = M if y < 9 else F
                wall_arch(P, x, y+1.7, -.16, 3.4, high+3.4, 2.5, 4.9, .34, W, SATIN, 'pointed', s*-m.pi/2, G, n=18)
                # Windows high in the wall and in the side aisle
                with P.place(x-s*.20, y+1.7, 5.9, 1, -s*m.pi/2):
                    window_glass(P, 0, 0, 0, 1.5, 2.1, glassy, i, G, W)
                with P.place(s*8.2, y+1.7, .9, 1, -s*m.pi/2):
                    window_glass(P, 0, 0, 0, 1.9, 4.4, glassy, i+2, G, W)
                    P.box((0, .25, 2.2), (3.4, .2, 7.5), W, SATIN, cell=.8)
    # Ribs and cells of the vault
    def rib(P, a, b, r=.09, lift=3.3):
        a, b = np.array(a, float), np.array(b, float)
        t = np.linspace(0, 1, 13)
        q = [a*(1-u)+b*u+(0, 0, lift*(1-abs(2*u-1)**1.9)**.72) for u in t]
        P.tube(q, r, W, SATIN, seg=6, steps=1)
    top = high+.1
    for i, y in enumerate(rows):
        P = M if y < 9 else F
        rib(P, (-half, y, top), (half, y, top), .13)
        if i < 5:
            rib(P, (-half, y, top), (half, y+3.4, top), .08)
            rib(P, (half, y, top), (-half, y+3.4, top), .08)
            P.star((0, y+1.7, top+3.18), .42, G, facing=(0, 0, -1), rays=8)
    u = np.linspace(0, 1, 15)
    ys = np.linspace(-4, 19, 24)
    V = np.array([((2*a-1)*half*1.02, y, top+.12+3.3*(1-abs(2*a-1)**1.9)**.72) for y in ys for a in u])
    f = sheet(len(ys), len(u))
    if np.cross(V[f[9, 1]]-V[f[9, 0]], V[f[9, 2]]-V[f[9, 0]])[2] > 0:
        f = f[:, ::-1]
    F.add(V, f, 'e9e0fb', MATT)
    # The rose at the end
    with F.place(0, 20.6, -.16):
        wall_arch(F, 0, 0, 0, 8.4, 10, 5.4, 8.3, .5, W, SATIN, 'pointed', 0, G, n=26)
        for s in (-1, 1):
            for x in (.9, 2.0):
                with F.place(s*x*.95, .05, .8):
                    window_glass(F, 0, 0, 0, .9, 3.2-.3*x, glassy, int(x*3+s), G, W)
        rose(F, 0, 0, 5.7, 1.75, glassy, G, W)
        y2, z2 = stairs(F, 0, -3.2, 0, 4.4, 4, W, .16, .36, G)
    for s in (-1, 1):
        chandelier(M, s*1.9, 6.1, 4.5, .62, 'e0d0ff', G, 'fff0c8', 9)
        chandelier(F, s*1.9, 12.9, 4.9, .8, 'e0d0ff', G, 'fff0c8', 9)
        cluster(M, s*2.5, 3.1, -.2, .72, 'd8b8ff', 7, c2='9fe0ff')
        cluster(M, s*2.6, 9.6, -.2, .9, 'ffb0e0', 7, c2='b0a0ff')
    return H, dict(way=(.50, .55, -.67), ink=(1, .94, .96), power=1.6, soft=.3), sky('e0d0ff', 'f8e6ff', 'c8b8ec', 1.35)


def window_glass(M, x, y, z, w, h, tones, seed, trim, frame):
    """A pointed window of coloured glass that glows, with its tracery."""
    b = np.array(bow(w, h, 'pointed', 16))
    mid = np.array((0, h*.5))
    k = len(b)
    for r0, r1, off in ((0, .42, 0), (.42, .74, 1), (.74, 1, 2)):
        for i in range(k-1):
            q = [mid+(b[i]-mid)*r0, mid+(b[i+1]-mid)*r0, mid+(b[i+1]-mid)*r1, mid+(b[i]-mid)*r1]
            M.add([(x+p[0], y, z+p[1]) for p in q], [[0, 1, 2], [0, 2, 3]], mix(tones[(i//2+off+seed) % len(tones)], 'ffffff', .12+.2*((i*7+off) % 3)/2), LIGHT, np.tile((0, -1., 0), (4, 1)))
    o = np.array(bow(w*1.16, h*1.05, 'pointed', 16))
    band(M, o, b, y-.10, y+.04, frame, SATIN)
    band(M, b*(1.0, 1.0), mid+(b-mid)*.96, y-.06, y-.01, trim, GOLD)
    M.tube([(x, y-.03, z), (x, y-.03, z+h)], .022, trim, GOLD, seg=4)
    for t in (.3, .55):
        M.tube([(x-w/2, y-.03, z+h*t), (x+w/2, y-.03, z+h*t)], .018, trim, GOLD, seg=4)


def rose(M, x, y, z, r, tones, trim, frame):
    for ring_, (r0, r1, n) in enumerate(((.0, .24, 8), (.24, .58, 12), (.58, .94, 24))):
        for i in range(n):
            a = np.linspace(i*TAU/n, (i+1)*TAU/n, 4)
            o, q = [(r*r1*m.cos(t), r*r1*m.sin(t)) for t in a], [(r*r0*m.cos(t), r*r0*m.sin(t)) for t in a]
            P = [(x+u, y, z+w) for u, w in q+o]
            M.add(P, np.vstack([sheet(2, 4)]), mix(tones[(i*(ring_+1)+ring_) % len(tones)], 'ffffff', .15*(i % 3)), LIGHT, np.tile((0, -1., 0), (8, 1)))
            # both ways, so that one of them looks at the viewer
            M.add(P, sheet(2, 4)[:, ::-1], mix(tones[(i*(ring_+1)+ring_) % len(tones)], 'ffffff', .15*(i % 3)), LIGHT, np.tile((0, -1., 0), (8, 1)))
            M.tube([(x+q[0][0], y-.04, z+q[0][1]), (x+o[0][0], y-.04, z+o[0][1])], .03, frame, SATIN, seg=4)
        with M.place(x, y-.04, z):
            a = np.linspace(0, TAU, 49)
            band(M, [((r*r1+.05)*m.cos(t), (r*r1+.05)*m.sin(t)) for t in a], [((r*r1-.05)*m.cos(t), (r*r1-.05)*m.sin(t)) for t in a], -.06, .04, trim, GOLD)
    with M.place(x, y, z):
        a = np.linspace(0, TAU, 61)
        band(M, [(r*1.16*m.cos(t), r*1.16*m.sin(t)) for t in a], [(r*.97*m.cos(t), r*.97*m.sin(t)) for t in a], -.22, .06, frame, SATIN)


# ---- The halls that several outfits share -------------------------------------------------
def firefly_grove():
    H = Hall()
    M, F = H['near'], H['far']
    MOSS = ('2f6a4c', '6fb866', 'c8ec8c')
    dais(M, top=('e6f6d8', 'b8dca8'), side='eef6e0', gem='9fffb0', heart='3f8f5f')
    M.lathe((0, 0, -.14), [(3.4, -.1, '4f9a5f'), (3.0, .0, '6fb866'), (1.8, .02, '7cc26e')], 64, MATT, wave=lambda a, z: .05*np.sin(a*7)+.03*np.sin(a*12))
    ground_ring(H['pond'], '2f8f86', -.20, 40)
    def stem(P, x, y, r, h, lean, glow=False):
        a = np.arange(21)*TAU/20
        t = np.linspace(0, 1, 9)
        foot = lambda v: 1+1.3*(1-v)**7+.10*np.sin(a*5+v*3)+.22*(1-v)**4*np.sin(a*4+x)
        Q = np.concatenate([np.stack([x+lean*v**1.6+r*(1-.3*v)*foot(v)*np.cos(a), y+r*(1-.3*v)*foot(v)*np.sin(a), np.full(21, h*v-.3)], -1) for v in t])
        P.add(Q, sheet(9, 21), np.repeat(mix('3a2f3f', '7a5f58', t), 21, 0)*(.8+.3*np.tile(np.abs(np.sin(a*5)), 9))[:, None], WOOD)
        for i in range(5):
            b = i*TAU/5+x
            P.tube([(x+lean*.7, y, h*.72), (x+lean*.9+1.3*r*m.cos(b), y+1.2*r*m.sin(b), h*.9), (x+lean+3.2*r*m.cos(b), y+2.6*r*m.sin(b), h*1.02)], [r*.36, r*.22, r*.06], '6a5050', WOOD, seg=6)
    for s in (-1, 1):
        for x, y, r, h, l in ((4.6, 5.0, .62, 7, -.5), (7.0, 2.4, .7, 7.5, -.4), (6.8, 9.5, .8, 9, -.3), (3.6, 12.5, .7, 9, .2), (10.5, 7, .9, 9, 0), (9.5, 14, 1.0, 11, 0), (5.8, 18, .9, 11, 0)):
            P = M if y < 8 else F
            stem(P, s*x, y, r, h, s*l)
            n = 200 if y < 8 else 130
            P.leaves([((s*(x+l), y, h+.3), (2.3, 1.9, 1.1)), ((s*(x+l)-1.5, y-.3, h-.3), (1.3, 1.1, .8)), ((s*(x+l)+1.5, y-.2, h-.2), (1.3, 1.1, .8))], n*2, .34, MOSS)
            for i in range(5):
                q, d = s*(x+l)+rnd.uniform(-1.8, 1.8), rnd.uniform(1.2, 3.0)
                P.tube([(q, y-.8, h-.5), (q+.1, y-.85, h-.5-d*.5), (q-.05, y-.8, h-.5-d)], .025, '5a9a5a', LEAF, seg=4)
                lantern(P, q-.05, y-.8, h-.7-d, .9, 'c8ff9a')
        for i in range(9):
            a = .55+.17*i
            x, y = s*(3.1+.25*(i % 3))*m.sin(a), (3.3+.3*(i % 2))*m.cos(a)+.6
            k = rnd.uniform(.5, 1.05)
            if i % 2 == 0:
                # Mushrooms that shine in the dusk
                with M.place(x, y, -.16, k):
                    M.lathe((0, 0, 0), [(.11, 0, 'f6f0e0'), (.08, .3, 'f6f0e0'), (.10, .62, 'fff6e6')], 10, MATT)
                    c, e = (('5fe0d0', 'd8fff6'), ('c88cff', 'f4e0ff'), ('ffb85a', 'fff0c0'))[i//2 % 3]
                    M.lathe((0, 0, .56), [(.10, .04, e), (.44, -.02, e), (.47, .05, c), (.38, .24, c), (.2, .37, e), (0, .41, e)], 16, (.5, 0, .55, 0))
            else:
                bush(M, x, y, -.2, k*.9, MOSS if i % 4 else ('2f7a7a', '6fd0b0', 'd0ffe0'), 90, 'f4e0ff')
        for i in range(7):
            a = i*.5
            x, y = s*(2.7+.3*i), 5.4+1.1*i
            M.plate([(x+.42*m.cos(t), y+.34*m.sin(t)) for t in np.arange(.25, TAU-.1, .4)], -.21, -.17, mix('3f9a6a', '8fd880', rnd.random()), SATIN, .02, cells=2)
            if i % 2:
                for j in range(7):
                    t = j*TAU/7
                    M.flower((x+.06*m.cos(t), y+.06*m.sin(t), -.08), 'ffc8e8', .16, 'ffe07a', 5, (m.cos(t)*.5, m.sin(t)*.5, .8)) if j % 3 == 0 else None
    # An old arch of roots with a light behind it
    for i in range(5):
        r = 2.5+.16*i
        F.tube([(-r, 11+.1*i, -.3), (-r*1.0, 11, 1.8), (-r*.55, 10.9+.1*i, 3.7+.1*i), (0, 11, 4.4+.15*i), (r*.55, 11.1-.1*i, 3.7+.1*i), (r, 11, 1.8), (r*1.05, 11.1, -.3)], .20-.02*i, mix('4a3a42', '7a5f58', i/5), WOOD, seg=7, steps=5)
    for i in range(16):
        t = .1+i*.19
        bush(F, -2.75*m.cos(t), 10.8, .5+3.9*m.sin(t)**.8, .55, MOSS, 60, 'f4e0ff')
    for i in range(11):
        x = (i-5)*3.4
        F.tube([(x, 26+2*(i % 3), -.4), (x+.3, 26, 6), (x-.2, 26, 13)], [.9, .6, .4], '4a6a6a', MATT, seg=8)
    return H, dict(way=(.42, .58, -.69), ink=(.92, 1.0, .74), power=2.6, soft=.15), sky('9fe0b8', 'c8f0b0', '3f8f78', .95)


def sunny_beach():
    H = Hall()
    M, F = H['near'], H['far']
    SAND = ('e8b878', 'fbe0ae', 'fff2d0')
    dais(M, top=('fff4dc', 'f8dcae'), side='fff6e6', gem='5fd8f0', heart='2fb0d0')
    shore = lambda x, y: -.16-.05*np.sin(x*.9)*np.cos(y*.8)-.9*smooth(4.6+.8*np.sin(x*.35), 8.5, y)+.06*(fbm(np.stack([x*.8, y*.8, 0*x], -1), 2)-.5)
    land(M, -16, 16, -5, 9, shore, lambda x, y, z: mix(SAND[1], SAND[2], fbm(np.stack([x*1.1, y*1.1, 0*x], -1), 4))*(1-.28*smooth(-.30, -.55, z))[..., None], 90, 50)
    ground_ring(H['sea'], '18b0c8', -.36, 90)
    def palm(P, x, y, z, k, lean):
        with P.place(x, y, z, k):
            line = [(0, 0, -.2), (lean*.25, 0, 1.4), (lean*.7, .05, 2.8), (lean*1.3, 0, 4.0)]
            P.tube(line, [.24, .18, .15, .13], 'b08458', WOOD, seg=9, steps=6, tip='d8b080')
            top = np.array(line[-1])
            for i in range(11):
                a = i*TAU/11
                d = np.array((m.cos(a), m.sin(a), 0))
                l = 1.9+.3*m.sin(i*3)
                up = .55+.3*(i % 2)
                rib = [top+d*l*t+(0, 0, up*m.sin(t*2.2)-1.25*t*t) for t in np.linspace(0, 1, 8)]
                e = np.array((-m.sin(a), m.cos(a), 0))
                for j in range(1, 8):
                    for g in (-1, 1):
                        w = .62*m.sin(j/8*2.9)+.08
                        r0 = np.array(rib[j-1])
                        P.add([r0, r0+d*.16, r0+d*.34+e*g*w-(0, 0, .22*w+.1), r0+d*.20+e*g*w*.5-(0, 0, .03)], [[0, 1, 2], [0, 2, 3]], np.array([rgb('3f9a4a'), rgb('5fc45a'), rgb('b8ec7a'), rgb('4fb054')]), LEAF, np.tile((0, 0, 1.), (4, 1)))
                P.tube(rib, [.035]*8, '8fd06a', LEAF, seg=4, steps=1)
            for i in range(4):
                P.ball(top+(.16*m.cos(i*1.6), .16*m.sin(i*1.6), -.16), .14, '8a5a34', WOOD, seg=9)
    palm(M, -4.0, 4.2, -.2, 1.05, .6)
    palm(M, 4.6, 3.6, -.2, 1.15, -.7)
    palm(M, -6.5, 2.2, -.2, 1.0, .5)
    palm(M, 7.6, 4.4, -.2, 1.25, -.4)
    with M.place(-2.75, 3.3, -.18, .95, .2):
        M.tube([(0, 0, 0), (.1, 0, 2.6)], .04, 'fff6e6', WOOD, seg=7)
        for i in range(12):
            a0, a1 = i*TAU/12, (i+1)*TAU/12
            t = np.linspace(0, 1, 5)
            P = [(.1+1.35*q*m.cos(a), 1.35*q*m.sin(a), 2.6-.55*q**1.7) for q in t for a in (a0, (a0+a1)/2, a1)]
            M.add(P, sheet(5, 3)[:, ::-1], ('ff6f8a', 'fff6e6')[i % 2], (.3, 0, 0, .05))
        M.box((.9, -.1, .25), (.75, 1.9, .10), 'fff6e6', WOOD, soft=.03)
        M.box((.9, .75, .55), (.75, .10, .85), '4fc8e0', WOOD, (-.5, 0, 0), soft=.03)
        M.box((.9, -.15, .33), (.68, 1.6, .07), '4fc8e0', CLOTH[:3]+(0,), soft=.03)
    with M.place(2.7, 3.2, -.2, .8):
        for x, y, h in ((0, 0, .9), (-.5, .2, .6), (.5, .15, .65), (-.3, -.35, .45), (.35, -.35, .5)):
            M.lathe((x, y, 0), [(.30, 0, SAND[0]), (.24, h, SAND[1]), (.28, h+.04, SAND[1]), (.28, h+.14, SAND[1]), (.18, h+.16, SAND[0])], 14, MATT)
            M.lathe((x, y, h+.14), [(.20, 0, SAND[1]), (.0, .36, SAND[2])], 12, MATT)
        M.tube([(0, 0, 1.2), (0, 0, 1.75)], .014, 'b08458', WOOD, seg=4)
        M.add([(0, 0, 1.75), (.3, -.03, 1.66), (0, 0, 1.55)], [[0, 2, 1]], 'ff6f8a', (.3, 0, 0, .3))
    for x, y, c, k in ((1.9, 2.3, 'ffa8b8', .22), (-1.9, 2.5, 'ffd08a', .2), (3.4, 1.4, 'c8a8ff', .2), (-3.6, 1.5, 'ff9f8a', .24), (2.3, 4.5, 'fff0e0', .2)):
        for i in range(7):
            a = (i-3)*.32
            M.tube([(x, y, -.16), (x+k*.7*m.sin(a), y+k*.7*m.cos(a), -.02), (x+k*1.2*m.sin(a), y+k*1.2*m.cos(a), -.10)], [.02, k*.22, k*.10], c, TILE, seg=6)
    for x, y, c in ((-1.3, 3.3, 'ff9a5a'), (3.9, 2.4, 'ff7f8a')):
        M.star((x, y, -.12), .24, c, MATT, facing=(0, 0, 1), rays=5, thin=.42, deep=.25)
    for key, x, y, k, t, c in (('boat1', -6.5, 17, 1.2, .5, 'ff6f8a'), ('boat2', 8.5, 23, 1.3, -.4, '4fa8f0')):
        B = H[key]
        with B.place(x, y, -.36, k, t):
            n = 15
            u = np.linspace(-1, 1, n)
            deck = [np.stack([1.7*u, g*.55*(1-np.abs(u)**2.6), .48+.20*u*u], -1) for g in (-1, 1)]
            keel = np.stack([1.45*u, 0*u, -.2+.25*np.abs(u)**3], -1)
            for g, edge in zip((-1, 1), deck):
                f = sheet(2, n)
                B.add(np.vstack([edge, keel]), f if g < 0 else f[:, ::-1], np.vstack([np.tile(rgb('fff6e6'), (n, 1)), np.tile(rgb(c), (n, 1))]), SATIN)
                B.add(np.vstack([edge, keel]), f if g > 0 else f[:, ::-1], 'b08458', WOOD)
            B.tube([(0, 0, 0), (0, 0, 4.2)], .05, 'b08458', WOOD, seg=6)
            for g, h in ((1, 3.9), (-1, 3.2)):
                t_ = np.linspace(0, 1, 7)
                P = [(g*(.08+1.5*w*(1-v)), -.28*m.sin(w*3.1)*(1-v), .8+v*(h-.8)) for v in t_ for w in t_]
                f = sheet(7, 7)
                B.add(P, f, mix(c, 'fff6e6', .15 if g < 0 else .92), (.2, 0, 0, .05))
    for x, y, r, h, sd in ((-22, 46, 11, 7, 1), (-12, 52, 9, 5, 2), (24, 50, 13, 9, 3)):
        mount(H['hills'], x, y, -.8, r, h, ('3f9a8a', '7fd08a', 'd8f0a0'), sd, 48, 12)
    for i in range(14):
        a = (i-6.5)*.19
        cloud(H['clouds'], 62*m.sin(a)*1.1, 62*m.cos(a), 1.5+5.5*abs(m.sin(i*1.9)), 4+2*m.sin(i*2.7), .4*m.sin(i*3), 'ffffff', 'bfe2f8')
    return H, dict(way=(.42, .50, -.76), ink=(1, .95, .82), power=3.9, soft=.05), sky('9fdcff', 'e6f6ff', 'f0d8a8', 1.0)


def jade_bay():
    H = Hall()
    M, F = H['near'], H['far']
    W, P_ = 'f2fbfa', ('7fe0d8', 'c8fff4')
    dais(M, top=('e6fbf8', 'b4e8e4'), side=W, gem='ff9fc0', heart='1f9aa8')
    M.lathe((0, 0, 0), [(4.6, -.6, '8fd0cc'), (4.55, -.2, 'd8f4f0'), (4.3, -.13, W), (3.9, -.13, W), (3.5, -.13, 'f4fcfa'), (3.1, -.13, 'eefaf7'), (2.75, -.13, 'eaf8f5'), (2.4, -.13, 'e6f6f3'), (2.15, -.13, 'e0f4f0'), (2.0, -.13, 'e0f4f0'), (1.8, -.13, 'e0f4f0')], 72, SATIN)
    ground_ring(H['sea'], '1f9fb8', -.26, 90)
    # A pavilion of shells on the water
    with M.place(0, 6.6, -.15):
        M.lathe((0, 0, 0), [(3.5, -.3, '8fd0cc'), (3.45, .1, W), (3.2, .16, W), (0, .16, 'd8f4f0')], 48, SATIN)
        for i in range(8):
            a = (i+.5)*TAU/8
            column(M, 2.8*m.cos(a), 2.8*m.sin(a), .16, 3.5, .18, W, 'f2d49a', flutes=8, s=SATIN)
        M.lathe((0, 0, 3.62), [(3.15, 0, W), (3.25, .12, 'f2d49a'), (3.25, .24, 'f2d49a'), (3.0, .30, W)], 48, SATIN)
        k = 64
        a = np.arange(k+1)*TAU/k
        rows_ = [(3.1, .25), (2.95, .7), (2.5, 1.25), (1.7, 1.75), (.8, 2.05), (.1, 2.15)]
        Q = [np.stack([r*(1+.05*np.abs(np.sin(a*8)))*np.cos(a), r*(1+.05*np.abs(np.sin(a*8)))*np.sin(a), np.full(k+1, 3.62+z)], -1) for r, z in rows_]
        M.add(np.concatenate(Q), sheet(6, k+1), np.concatenate([mix(mix('ff9fb8', 'ffd8c8', i/5), 'fff4ec', np.abs(np.sin(a*8))*.6) for i in range(6)]), TILE)
        M.ball((0, 0, 6.05), .30, 'fff4fa', (.95, 0, .35, 0), seg=18)
        with M.place(0, .6, .16):
            for i in range(9):
                b = (i-4)*.24
                M.tube([(0, .2, .5), (.9*m.sin(b), .5, .5+.9*m.cos(b)), (1.5*m.sin(b), .35, .5+1.5*m.cos(b))], [.08, .26, .10], mix('ffb0c8', 'fff0e8', i % 2*.6), TILE, seg=8)
            M.ball((0, 0, .35), (.9, .6, .35), 'fff0f4', TILE, seg=18)
    for s in (-1, 1):
        rail(M, [(s*4.4*m.sin(a), 4.4*m.cos(a)) for a in np.linspace(.62, 1.9, 14)], .58, W, 'f2d49a', 'ffb0c8', z=-.13)
        # Corals and shells
        for x, y, k, c in ((2.9, 2.7, .9, 'ff7f9a'), (3.6, 1.2, .7, 'ffa86a'), (5.9, 4.4, 1.6, 'c88cff'), (6.8, 2.2, 1.3, 'ff8fb0')):
            for i in range(7):
                a = i*.9
                d = np.array((m.cos(a), m.sin(a), 0))
                M.tube([(s*x, y, -.3), np.array((s*x, y, .2*k))+d*.18*k, np.array((s*x, y, .75*k))+d*.34*k, np.array((s*x, y, (1.1+.2*(i % 3))*k))+d*.46*k], [.09*k, .07*k, .06*k, .03*k], c, SATIN, seg=6, tip=mix(c, 'ffffff', .6))
                M.ball(np.array((s*x, y, (1.1+.2*(i % 3))*k))+d*.46*k, .07*k, mix(c, 'ffffff', .6), (.4, 0, .25, 0), seg=6)
        # Rocks with an arch, out in the bay
        F.tube([(s*8.5, 16, -.6), (s*8.8, 16, 2.6), (s*10.6, 16.3, 4.4), (s*12.8, 16.4, 3.8), (s*14, 16, 1.6), (s*14.4, 16, -.6)], [1.5, 1.15, 1.0, 1.1, 1.3, 1.8], '7fa8a0', MATT, seg=11, steps=6, tip='a8d0b8')
        for x, y, k in ((10.2, 15.6, 1.1), (12.6, 15.8, 1.2), (8.8, 15, .8)):
            bush(F, s*x, y, 4.9 if x > 9 else 3.0, k*1.4, MINT, 120, 'ffd0e0')
        for x, y, k in ((6.5, 9.5, 1.0), (9, 11, 1.3)):
            rocks(F, [(s*x, y, -.2), (s*(x+1), y+.5, -.3)], .8*k)
        sheet_fall(F, s*11.2, 15.3, 4.2, .9, 4.4, .3, ('8fe6ec', 'f4ffff'), 12, 7)
    for x, y, r, h, sd in ((-28, 46, 15, 11, 1), (28, 48, 15, 12, 2), (-9, 58, 12, 6, 3), (12, 60, 12, 7, 4)):
        mount(H['hills'], x, y, -.8, r, h, ('3f8fa8', '7fc8c8', 'd8f8e8'), sd, 48, 12)
    for i in range(14):
        a = (i-6.5)*.18
        cloud(H['clouds'], 58*m.sin(a)*1.1, 58*m.cos(a), .4+2.4*abs(m.sin(i*1.9)), 4+1.6*m.sin(i*2.7), .4*m.sin(i*3), 'fff4f0', '9fd8e6')
    return H, dict(WARM, ink=(1, .92, .84), power=3.1), sky('a8e6f0', 'ffe6e0', '5fb0b8', 1.05)


def moon_hill():
    H = Hall()
    M, F = H['near'], H['far']
    LAV = ('5a4aa0', '9a8ae0', 'e0d4ff')
    dais(M, top=('eceaff', 'c8c4f4'), side='f4f2ff', trim='f2d9a0', gem='ffe9a0', heart='5a56b8')
    hill = lambda x, y: -.17-.02*(np.hypot(x, y) < 2.2)+1.5*smooth(5, 12, y)*np.exp(-((x+2.5)/7)**2)*.9+.35*smooth(4, 9, np.abs(x))+.10*(fbm(np.stack([x*.6, y*.6, 0*x], -1), 2)-.5)*(np.hypot(x, y) > 2.4)
    land(M, -18, 18, -5, 16, hill, lambda x, y, z: mix('2f6a86', '7cc4b4', smooth(.3, .7, fbm(np.stack([x*.7, y*.7, 0*x], -1), 4)))*(.8+.35*smooth(0, 1.6, z))[..., None], 90, 56)
    n = 2600
    gx, gy = rng.uniform(-9, 9, n), rng.uniform(-2.5, 13, n)
    ok = np.hypot(gx, gy) > 2.15
    M.grass(np.stack([gx, gy, hill(gx, gy)-.02], -1)[ok], .16, ('3a7f92', 'b4ecd0'))
    for _ in range(170):
        x, y = rnd.uniform(-8, 8), rnd.uniform(-1.5, 12)
        if m.hypot(x, y) > 2.3:
            z = float(hill(np.array(x), np.array(y)))
            M.flower((x, y, z+.20), rnd.choice(('fff6d0', 'd8c8ff', 'ffc8e8', 'a8e8ff')), .09, 'ffe9a0', 5, (0, -.5, .8), .2)
    for s in (-1, 1):
        for x, y, k in ((3.9, 3.9, 1.1), (6.4, 6.0, 1.7), (9.5, 9, 2.2)):
            tree(M, s*x, y, float(hill(np.array(s*x), np.array(y)))-.1, k, LAV if s*x != 3.9 else ('7a5cc0', 'b094ea', 'e4d4ff'), 300)
        for i, (x, y, h) in enumerate(((2.5, 3.1, 1.75), (4.9, 2.0, 1.9), (2.9, 6.5, 1.9))):
            z = float(hill(np.array(s*x), np.array(y)))
            M.tube([(s*x, y, z-.1), (s*x, y, z+h), (s*x-s*.1, y, z+h+.25), (s*x-s*.4, y, z+h+.2)], .035, 'f2d9a0', GOLD, seg=6)
            M.star((s*x-s*.4, y, z+h-.14), .22, 'fff0b0', LIGHT, rays=4, thin=.42)
    # A swing that hangs from a small moon
    S = H['swing']
    with S.place(0, 7.0, 4.6):
        a = np.linspace(.75, TAU-.75, 41)
        o = [(1.9*m.cos(t), 1.9*m.sin(t)) for t in a]
        i_ = [(.55+1.52*m.cos(t*.98+.06), 1.52*m.sin(t*.98+.06)) for t in a]
        band(S, o, i_, -.26, .26, 'fff0c0', (.2, 0, .8, 0), 'f2d08a')
        for u in (-.62, .62):
            S.tube([(u, 0, -1.75), (u, 0, -3.5)], .025, 'f2d9a0', GOLD, seg=5)
            for j in range(4):
                S.star((u, -.03, -2.0-.38*j), .08, 'fff6d0', LIGHT)
        S.box((0, 0, -3.5), (1.6, .5, .10), 'e6d8ff', WOOD, soft=.03)
    with F.place(-5.5, 16.5, 1.4, 1.35):
        F.lathe((0, 0, 0), [(1.7, -.6, '7a72c8'), (1.6, .1, 'd8d4ff'), (1.3, .2, 'e6e2ff'), (1.25, 2.2, 'f0eeff'), (1.45, 2.3, 'f2d9a0'), (1.45, 2.45, 'f2d9a0')], 32, STONE)
        F.lathe((0, 0, 2.45), [(1.4, 0, '4a4ab0'), (1.36, .5, '5a5ac0'), (1.05, 1.05, '7a7ae0'), (.55, 1.4, 'a8a8f4'), (0, 1.5, 'd8d8ff')], 32, TILE)
        F.tube([(.1, -.6, 3.1), (.9, -2.0, 4.3)], [.3, .36], 'f2d9a0', GOLD, seg=12)
        F.ball((.93, -2.05, 4.34), (.3, .1, .3), 'a8f0ff', LIGHT, seg=12)
        for a_ in (-2.2, -1.57, -.95):
            with F.place(1.29*m.cos(a_), 1.29*m.sin(a_), 1.2, 1, a_+m.pi/2):
                window_glass(F, 0, 0, -.4, .5, 1.0, ('ffe9a0', 'ffd88a', 'fff4d0'), 1, 'f2d9a0', 'f0eeff')
    for x, y, r, h, sd in ((-24, 40, 15, 10, 1), (22, 42, 16, 12, 2), (-2, 50, 18, 9, 3), (-46, 54, 18, 13, 5), (46, 54, 18, 12, 6)):
        mount(H['hills'], x, y, -1, r, h, ('3a3a88', '6f6ac8', 'c0b8f8'), sd, 48, 12)
    for i in range(18):
        a = (i-8.5)*.16
        cloud(H['clouds'], 33*m.sin(a)*1.1, 33*m.cos(a), -.6+1.1*(i % 3), 2.8+1.2*m.sin(i*2.3), .5*m.sin(i), 'd8d0ff', '6a66c0', .7)
    return H, dict(NIGHT, ink=(.90, .88, 1.0), power=2.9), sky('8f8cf4', 'c0b4ff', '5450a8', 1.0)


def pane(M, at, w, h, c, glow, side=0):
    """A lit window: one flat piece that looks at the viewer, or to the side."""
    d = np.array((w, 0, 0)) if not side else np.array((0, -side*w, 0))
    at, up = np.array(at), np.array((0, 0, h))
    M.add([at-d-up, at+d-up, at+d+up, at-d+up], [[0, 1, 2], [0, 2, 3]], c, (.3, 0, glow, 0), np.tile((0, -1., 0) if not side else (side, 0, 0), (4, 1)))


def neon_street():
    H = Hall()
    M, F = H['near'], H['far']
    C, P_, Y = '35f0ff', 'ff4fd0', 'ffe04a'
    dais(M, top=('4a4a90', '30306a'), side='5a5aa8', trim='8fd0ff', gem=P_, heart='1a1850')
    M.lathe((0, 0, 0), [(1.72, -.05, C), (1.76, -.02, C), (1.80, -.05, C)], 64, LIGHT)
    chequer(M, 7.6, 30, ('343468', '2a2a58'), -.16, 1.5)
    for s in (-1, 1):
        M.box((s*3.1, 12, -.13), (.07, 34, .05), C if s < 0 else P_, LIGHT, soft=.01)
        for i, (x, y, w, d, h, c, e) in enumerate(((6.1, 3.2, 3.2, 3.4, 7.5, '3a3a7a', C), (6.4, 7.4, 3.6, 4.0, 10.5, '453a86', P_), (6.0, 12.0, 3.2, 4.2, 9, '2f3f80', Y), (6.6, 17, 4.2, 5, 14, '40307a', C), (6.2, 23, 3.6, 5, 11.5, '343a80', P_), (11.5, 11, 5, 6, 17, '30306e', C), (12, 21, 6, 7, 20, '3a2f74', Y))):
            P = M if y < 9 else F
            M_x = s*x
            P.box((M_x, y, h/2-.2), (w, d, h), c, SATIN, soft=.05, cell=.9, low='1a1a44')
            e2 = (C, P_, Y)[(i+(s > 0)) % 3]
            for u in range(int(w/.55)):
                for v in range(int(h/.62)-1):
                    if rnd.random() < .62:
                        pane(P, (M_x-w/2+.36+u*.55, y-d/2-.012, .9+v*.62), .15, .17, rnd.choice((C, 'ffd88a', 'ffb0f0', '8f9fff')), rnd.uniform(.35, .9))
            for u in range(int(d/.6)):
                for v in range(int(h/.62)-1):
                    if rnd.random() < .6:
                        pane(P, (M_x-s*(w/2+.012), y-d/2+.4+u*.6, .9+v*.62), .16, .17, rnd.choice((C, 'ffd88a', 'ffb0f0', '8f9fff')), rnd.uniform(.35, .9), -s)
            P.box((M_x, y-d/2, h-.25), (w+.08, .08, .09), e2, LIGHT, soft=.02)
            P.box((M_x-s*w/2, y, h-.25), (.08, d+.08, .09), e2, LIGHT, soft=.02)
            P.tube([(M_x, y, h-.3), (M_x, y, h+1.4)], .04, '8f9fff', GOLD, seg=5)
            P.ball((M_x, y, h+1.45), .10, 'ff5a6a', LIGHT, seg=7)
        # Signs over the walk
        for y, z, k, c, kind in ((2.2, 2.9, .8, P_, 0), (4.5, 4.1, 1.0, C, 1), (8.4, 3.2, 1.1, Y, 2), (12.5, 5, 1.4, P_, 1)):
            P = M if y < 9 else F
            with P.place(s*3.95, y, z, k, s*-.45):
                P.box((0, .05, 0), (1.25, .10, 1.25), '1c1c48', SATIN, soft=.1)
                if kind == 0:
                    for r in (.50, .34):
                        P.lathe((0, -.04, 0), [(r-.03, 0, c), (r, .03, c), (r+.03, 0, c), (r, -.03, c), (r-.03, 0, c)], 32, LIGHT, turned=(m.pi/2, 0, 0))
                    P.star((0, -.06, 0), .22, Y, LIGHT, rays=5, thin=.45, deep=.1)
                elif kind == 1:
                    P.tube([(0, -.05, -.42), (.42, -.05, .05), (.30, -.05, .36), (0, -.05, .18), (-.30, -.05, .36), (-.42, -.05, .05), (0, -.05, -.42)], .045, c, LIGHT, seg=6)
                else:
                    P.tube([(.05, -.05, .5), (-.28, -.05, .02), (.02, -.05, .02), (-.05, -.05, -.5), (.30, -.05, .08), (.0, -.05, .08), (.05, -.05, .5)], .045, c, LIGHT, seg=6, steps=1)
                P.tube([(s*.6, .05, .4), (s*1.1, .3, .4)], .03, '8f9fff', GOLD, seg=5)
        for y in (1.4, 5.6, 9.8, 14):
            P = M if y < 9 else F
            P.tube([(s*3.5, y, -.16), (s*3.5, y, 2.7), (s*3.2, y, 3.05), (s*2.7, y, 3.05)], .05, '6f78c8', GOLD, seg=6)
            P.box((s*2.75, y, 3.0), (.5, .16, .07), 'fff0d8', LIGHT, soft=.02)
        for i in range(3):
            with M.place(s*(3.9), 1.0+1.2*i, -.16, .62):
                M.lathe((0, 0, 0), [(.3, 0, '4a4a90'), (.36, .45, '5a5aa8'), (.38, .5, C)], 8, SATIN)
                bush(M, 0, 0, .4, 1.1, ('2f7a7a', '4fd0b0', 'b0ffe0'), 80, 'ff9ff0')
    # Cars that fly along the street
    for key, x, y, z, c in (('car1', -1.9, 12, 4.2, P_), ('car2', 2.0, 17, 5.6, C)):
        K = H[key]
        with K.place(x, y, z, .9):
            K.ball((0, 0, 0), (.55, 1.15, .24), '5a5ac0', GLASS, seg=18, square=.8)
            K.ball((0, .1, .2), (.38, .6, .22), '9fe8ff', GLASS, seg=14)
            for u in (-.36, .36):
                K.ball((u, -1.02, .02), (.12, .08, .06), 'fff6d8', LIGHT, seg=8)
                K.box((u, 0, -.2), (.16, 1.5, .05), c, LIGHT, soft=.02)
    # The tower at the end of the street
    with F.place(0, 32, -.2):
        for i, (r, z0, z1) in enumerate(((2.6, 0, 7), (1.9, 7, 12), (1.2, 12, 16.5))):
            F.lathe((0, 0, 0), [(r*1.1, z0, '40408c'), (r, z0+.5, '4a4a9a'), (r*.9, z1-.3, '5a50b0'), (r*1.05, z1, (C, P_, Y)[i])], 12, SATIN)
            for j in range(5):
                zz = z0+(z1-z0)*(j+.5)/5
                F.lathe((0, 0, zz), [(r*1.00, -.06, (C, P_, Y)[(i+j) % 3]), (r*1.03, 0, (C, P_, Y)[(i+j) % 3]), (r*1.0, .06, (C, P_, Y)[(i+j) % 3])], 12, LIGHT)
        F.lathe((0, 0, 16.5), [(.3, 0, '8f9fff'), (.05, 4, 'ffffff')], 8, GOLD)
    return H, dict(NIGHT, ink=(.72, .74, 1.0), power=1.3), sky('5a4ae0', 'e060d0', '30206a', .75)


def lantern_garden():
    H = Hall()
    M, F = H['near'], H['far']
    RED, roof = 'c23a30', ('6a1c2a', 'c8482e', 'ffa858')
    dais(M, top=('ffecd4', 'f4caa0'), side='fff0da', gem='ff7a4a', heart='b83428')
    paving(M, 1.95, 4.8, 5, ('f8dcc0', 'e4b48e'), -.16, 'a06a54')
    M.lathe((0, 0, 0), [(5.3, -.5, 'b8846a'), (5.25, -.12, 'fbe2c6'), (4.85, -.12, 'fbe2c6'), (4.82, -.17, 'fbe2c6')], 72, STONE)
    ground_ring(H['pond'], '5a5a8a', -.28, 44)
    for s in (-1, 1):
        rail(M, [(s*5.05*m.sin(a), 5.05*m.cos(a)) for a in np.linspace(.30, 1.9, 18)], .6, 'e0553c', GILT, 'ffc46b', z=-.12, s=TILE)
        # Two poles carry a string of lanterns across the court
        M.tube([(s*3.6, 3.5, -.16), (s*3.6, 3.5, 4.3)], .07, RED, TILE, seg=8)
        M.ball((s*3.6, 3.5, 4.4), .13, GILT, GOLD, seg=9)
        for x, y, k, t in ((5.4, 5.2, 1.5, ('b0503a', 'f5875a', 'ffd9a0')), (8.2, 7.5, 2.0, BLOSSOM), (6.2, 10.5, 1.9, ('b0503a', 'f5a05a', 'ffe2a8'))):
            tree(F, s*x, y, -.25, k, t, 280)
        stone_lantern(M, s*2.55, 3.6, -.16, .9, 'f0dcc8', 'ffd28a', GILT)
        for i in range(6):
            lantern(F, s*(1.6+.9*i), 8.5+1.7*i, 3.6+.9*(i % 3)+.25*i, 2.2, ('ffb45a', 'ff8a5a')[i % 2])
    for y, z0, dip in ((3.5, 4.25, .95), (3.5, 3.5, .7)):
        pts = [(x, y, z0-dip*(1-(x/3.6)**2)) for x in np.linspace(-3.6, 3.6, 15)]
        M.tube(pts, .018, 'a06a34', WOOD, seg=4, steps=1)
        if z0 > 4:
            for i, p in enumerate(pts[1:-1]):
                if i % 2 == 0:
                    lantern(M, p[0], p[1], p[2]-.42, 1.7, ('ff8f5a', 'ffc46b', 'ff7f8a')[i//2 % 3])
    n = 15
    for i in range(n):
        t = (i+.5)/n
        F.box((0, 4.9+6.2*t, -.12+1.2*m.sin(t*m.pi)**.9), (1.8, .45, .14), 'e9b98a', WOOD, soft=.02, cell=.4, turned=(m.cos(t*m.pi)*.5, 0, 0))
    for s in (-1, 1):
        line = [(s*.95, 4.9+6.2*t, .42+1.2*m.sin(t*m.pi)**.9) for t in np.linspace(0, 1, 13)]
        F.tube(line, .07, RED, TILE, seg=7, steps=2)
        for p in line[::2]:
            F.tube([(p[0], p[1], p[2]-.6), (p[0], p[1], p[2]+.12)], .065, RED, TILE, seg=6)
            F.ball((p[0], p[1], p[2]+.2), .10, GILT, GOLD, seg=8)
    with F.place(0, 15.5, -.1):
        crag(F, 7.5, 4.2, 2.0, '8fb86a', '5a8a5a', .12, 64)
        pagoda(F, 0, .3, 0, 3.6, 2, roof, RED, 1.35)
        for s in (-1, 1):
            pagoda(F, s*5.0, .2, 0, 1.7, 1, roof, RED, 1.0)
    up = H['lights']
    for i in range(34):
        a = (i*.618 % 1-.5)*1.7
        r = 12+22*(i*.377 % 1)
        lantern(up, r*m.sin(a), r*m.cos(a), 4.2+9*(i*.733 % 1)+.08*r, 2.0+1.6*(i*.29 % 1), ('ffb45a', 'ffd07a', 'ff8f5a')[i % 3])
    for x, y, r, h, sd in ((-22, 38, 14, 9, 1), (21, 40, 15, 11, 2), (0, 48, 18, 8, 3)):
        mount(H['hills'], x, y, -1, r, h, ('5a3060', 'a05a70', 'f0a890'), sd, 48, 12)
    for i in range(8):
        x, y = rnd.uniform(-7, 7), rnd.uniform(6, 11)
        if abs(x) > 1.6:
            M.ball((x, y, -.2), (.34, .34, .05), 'ff9fb0', MATT, seg=10)
            lantern(M, x, y, .02, .9, 'ffd07a')
    return H, dict(WARM, ink=(1, .74, .55), power=2.7), sky('c080b8', 'ffb088', '8a4a68', 1.0)


HALLS = {'21': magnolia_falls, '22': sapphire_ball, '39': eclipse_ring, '40': illusion_stage, '111': sunset_dragon, '112': black_dragon, '113': crescent_shrine,
         '114': silver_shrine, '115': phoenix_palace, '116': sun_temple, '117': star_sea, '118': star_throne, '119': crystal_cathedral, '120': aurora_castle,
         'velvet': velvet_ball, 'grove': firefly_grove, 'beach': sunny_beach, 'bay': jade_bay, 'moon': moon_hill, 'neon': neon_street, 'lantern': lantern_garden}
if __name__ == '__main__':
    import random
    for name in sys.argv[1:] or HALLS:
        rnd.seed(11)
        import shapes
        shapes.rng.bit_generator.state = np.random.default_rng(11).bit_generator.state
        made = HALLS[name]()
        save(name, *made[:3], samples=int(os.getenv('SAMPLES', 32)))
