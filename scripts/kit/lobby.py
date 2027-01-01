"""The square of the lobby and all that lies around it: python3 scripts/kit/lobby.py [names]

One unit is half a player. The player stands at 0,0,0 and looks along -y. Needs bpy, numpy, meshoptimizer.
"""
import math as m
import sys

import numpy as np

from shapes import CLOTH, GLASS, GOLD, LEAF, LIGHT, MATT, STONE, TAU, TILE, WOOD, Model, mix, rgb, rnd, rng, smooth, unit
import bake

CREAM, IVORY, LILAC, PLUM, HONEY, GILT = 'f6e6cf', 'fff6e6', 'b9a3e0', '5b3f9e', 'c98a4b', 'f0b85a'
ROOFS = {'violet': ('3f2a86', '6d4fc4', 'a58cf0'), 'rose': ('a8426e', 'dd6f93', 'ffb0b8'), 'teal': ('0f5f66', '2b9c97', '86dfc8'), 'honey': ('a85a22', 'e09540', 'ffd07c'), 'sky': ('2b4f9e', '4f86d8', 'a3cdf8')}
GREEN, MINT, BLOSSOM, LILACS = ('3c8f5a', '74c464', 'd2ee90'), ('369a84', '6cd0a8', 'c8f6d0'), ('d0669a', 'f8a4c6', 'ffe0e6'), ('7a5cc0', 'b094ea', 'e4d4ff')
SOIL, ROCK = ('5d4560', '8d6a78', 'c9a08e'), ('6b5a7c', '9a86a3', 'd6bfc0')


# ---- Things ---------------------------------------------------------------------------
def tree(M, x, y, z, k, tones, count=420, lean=0.):
    count = round(count*1.9)
    with M.place(x, y, z, k, rnd.uniform(0, TAU)):
        M.tube([(0, 0, -.1), (.04, .02, .35), (.02+lean, -.03, .8)], [.13, .085, .06], '8a5a48', WOOD, seg=7, tip='b17e5c')
        for a in (.6, 2.8, 4.7):
            M.tube([(.03, 0, .5), (.25*m.cos(a), .25*m.sin(a), .85)], [.05, .025], '9a6a50', WOOD, seg=5)
        M.leaves([((0, 0, 1.25), (.52, .52, .46)), ((.38, .1, .98), (.36, .34, .3)), ((-.36, .12, 1.0), (.36, .36, .31)), ((.02, -.34, .98), (.36, .33, .3)), ((.04, .36, 1.08), (.34, .33, .3))], count, .105, tones)


def bush(M, x, y, z, k, tones, count=130, petals=None):
    with M.place(x, y, z, k):
        blobs = [((0, 0, .2), (.34, .3, .26)), ((.26, .05, .14), (.22, .2, .18)), ((-.25, .03, .15), (.22, .2, .19))]
        M.leaves(blobs, round(count*1.6), .075, tones)
        for _ in range(9 if petals else 0):
            a, h = rnd.uniform(0, TAU), rnd.uniform(.2, 1)
            d = np.array((m.cos(a)*m.cos(h), -abs(m.sin(a)*m.cos(h)), m.sin(h)))
            M.flower(np.array((0, 0, .2))+d*(.37, .33, .29), petals, .075, look=d)


def lantern(M, x, y, z, k=1., tone='ffc46b'):
    with M.place(x, y, z, k):
        M.ball((0, 0, 0), (.13, .13, .15), tone, LIGHT, low='ff8f5a', seg=12)
        for s, r in ((1, .09), (-1, .08)):
            M.lathe((0, 0, s*.13), [(r*.9, -.025, GILT), (r*1.15, .0, GILT), (r*.8, .03, GILT), (.0, .045 if s > 0 else .03, GILT)], 10, GOLD)
        M.ball((0, 0, -.2), (.018, .018, .05), GILT, GOLD, seg=6)


def lamp(M, x, y, z=0., k=1., side=1):
    """A lamp post of the square: a fluted stem, a curl and a paper lantern."""
    with M.place(x, y, z, k):
        M.lathe((0, 0, 0), [(.15, 0, CREAM), (.15, .07, CREAM), (.1, .11, CREAM), (.085, .2, IVORY), (.05, .25, GILT), (.05, .28, GILT)], 14, STONE)
        M.lathe((0, 0, 0), [(.034, .28, PLUM), (.03, 1.5, '7a5cc0')], 9, TILE)
        M.ball((0, 0, .85), (.05, .05, .035), GILT, GOLD, seg=10)
        M.tube([(0, 0, 1.45), (side*.02, 0, 1.68), (side*.2, 0, 1.78), (side*.34, 0, 1.64)], [.03, .027, .022, .016], GILT, GOLD, seg=6)
        M.tube([(0, 0, 1.4), (-side*.13, 0, 1.52), (-side*.1, 0, 1.64), (-side*.02, 0, 1.6)], [.02, .016, .012, .008], GILT, GOLD, seg=5)
        M.star((0, 0, 1.86), .1, GILT)
        M.tube([(side*.34, 0, 1.64), (side*.34, 0, 1.52)], .008, GILT, GOLD, seg=4)
        lantern(M, side*.34, 0, 1.36, 1.)


def roof(M, w, d, h, tone, rows=6, over=.14, curl=.12):
    """A gable of round tiles. Every tile is one bent leaf of clay, so a roof stays light."""
    dark, mid, light = (rgb(t) for t in ROOFS[tone])
    half, long = d/2+over, w/2+over
    n = max(5, round(long*2/.17))
    for side in (-1, 1):
        for r in range(rows):
            t0, t1 = r/rows-.03, (r+1.32)/rows
            for j in range(n+(r % 2)):
                u = -long+(j+.5-(.5 if r % 2 else 0))*2*long/n
                tint = mix(mid, light, rnd.uniform(0, .5))*rnd.uniform(.9, 1.06)
                P = []
                for t in (t0, (t0+t1)/2, t1):
                    t = min(t, 1)
                    z = h*(t+curl*(1-t)**3)
                    y = side*half*(1-t)
                    lift = .035*(1-(t-t0)/(t1-t0))+.012
                    for q in (-1, -.45, .45, 1):
                        P.append((np.clip(u+q*long/n*1.02, -long, long), y-side*(0), z+lift*(1-q*q*.75)+.01))
                f = []
                for a in range(2):
                    for b in range(3):
                        i = a*4+b
                        f += [[i, i+1, i+5], [i, i+5, i+4]] if side < 0 else [[i, i+5, i+1], [i, i+4, i+5]]
                M.add(P, f, np.stack([mix(dark, tint, .55)]*4+[tint]*4+[tint*1.05]*4), TILE)
    for e in (-1, 1):
        for side in (-1, 1):
            M.tube([(e*long, side*half*1.02, h*curl-.03), (e*long, side*half*.5, h*.52), (e*long, 0, h*1.04)], .035, HONEY, WOOD, seg=6, steps=3)
        M.star((e*long, 0, h*1.1+.06), .1, GILT, facing=(0, -1, 0))
    M.tube([(-long, 0, h*1.03), (0, 0, h*1.0), (long, 0, h*1.03)], .045, mid, TILE, seg=7)


def window(M, x, y, z, w, h, turned=0.):
    with M.place(x, y, z, 1, turned):
        M.box((0, 0, 0), (w+.08, .05, h+.08), HONEY, WOOD, soft=.02)
        M.box((0, -.02, 0), (w, .04, h), 'ffcb78', LIGHT, soft=.03, low='ffa95c')
        M.box((0, -.045, 0), (.022, .02, h), HONEY, WOOD, soft=.005)
        M.box((0, -.045, .02), (w, .02, .022), HONEY, WOOD, soft=.005)
        M.box((0, -.05, -h/2-.05), (w+.14, .09, .04), IVORY, STONE, soft=.01)


def cottage(M, x, y, z, k, tone, turned=0., floors=1, wall=IVORY):
    with M.place(x, y, z, k, turned):
        w, d, h = 1.1, .9, .72*floors
        M.box((0, 0, .05), (w+.14, d+.14, .14), 'cbb6b8', STONE, cell=.3)
        M.box((0, 0, h/2+.1), (w, d, h), wall, MATT, soft=.03, cell=.18, low=rgb(wall)*(.86, .78, .84))
        for u in (-w/2, w/2):
            for v in (-d/2, d/2):
                M.box((u, v, h/2+.08), (.08, .08, h), HONEY, WOOD, soft=.015)
        for i in range(1, floors+1):
            M.box((0, -d/2, .72*i+.05), (w, .07, .07), HONEY, WOOD, soft=.015)
        t = h+.1
        for u in (-1, 1):
            a, b, c = (u*w/2, -d/2, t), (u*w/2, d/2, t), (u*w/2, 0, t+.62)
            M.add([a, b, c], [[0, 1, 2]] if u > 0 else [[0, 2, 1]], wall, MATT)
        with M.place(0, 0, t-.06):
            roof(M, w, d, .72, tone)
        M.box((-.22, -d/2, .36), (.32, .06, .52), HONEY, WOOD, soft=.04)
        M.box((-.22, -d/2-.02, .35), (.24, .06, .46), ROOFS[tone][1], TILE, soft=.05)
        M.ball((-.14, -d/2-.06, .34), .018, GILT, GOLD, seg=6)
        M.box((-.22, -d/2-.12, .07), (.44, .2, .07), 'd9c7c4', STONE)
        window(M, .26, -d/2-.01, .46, .22, .26)
        for i in range(1, floors):
            for u in (-.26, .26):
                window(M, u, -d/2-.01, .72*i+.45, .2, .26)
        for s in (-1, 1):
            window(M, s*(w/2+.01), 0, .46, .2, .26, s*m.pi/2)
        M.box((.3, .2, t+.55), (.15, .15, .42), 'd8b9a6', STONE, soft=.015)
        M.box((.3, .2, t+.78), (.2, .2, .06), 'f0d9c0', STONE, soft=.015)
        for i in range(4):
            M.flower((.13+i*.085, -d/2-.1, .31+.02*(i % 2)), ('ff8fa3', 'ffe08a', 'c9a2ff')[i % 3], .045)


def tower(M, x, y, z, r, h, tone, k=1., light=True):
    with M.place(x, y, z, k):
        M.lathe((0, 0, 0), [(r*1.18, -.1, 'cbb6b8'), (r*1.15, .1, 'd9c7c4'), (r, .16, IVORY), (r*.96, h*.35, IVORY), (r*.92, h*.7, IVORY), (r*.9, h*.93, IVORY), (r*1.16, h, 'ffe6c0'), (r*1.18, h*1.02, GILT), (r*1.18, h*1.05, GILT)], 20, STONE)
        d, c, l = ROOFS[tone]
        M.lathe((0, 0, h*1.04), [(r*1.38, -.03, d), (r*1.34, .03, c), (r*.95, r*.7, c), (r*.5, r*1.7, c), (r*.18, r*2.7, l), (.01, r*3.3, l)], 20, TILE, wave=lambda a, z_: .03*np.cos(a*10))
        M.ball((0, 0, h*1.04+r*3.3), .05, GILT, GOLD, seg=8)
        M.star((0, 0, h*1.04+r*3.3+.17), .13, GILT)
        for i in range(2 if h > 1.4 else 1):
            window(M, 0, -r*.95, h*(.38+.36*i), r*.55, r*.8)


def crag(M, rx, ry, deep, top='6fbf6a', rim='3f8f58', rough=.16, seg=72, flat=.0):
    """A floating island: a soft lawn over a body of layered rock that runs to a point."""
    seeds = [(rnd.randint(2, 4), rnd.uniform(0, TAU), .5), (5, rnd.uniform(0, TAU), .3), (9, rnd.uniform(0, TAU), .2)]

    def edge(a):
        return 1+rough*.5*sum(w*np.sin(k*a+b) for k, b, w in seeds)
    a = np.arange(seg+1)*TAU/seg
    P, C, N = [], [], []
    for t in (0, .25, .5, .7, .84, .93, .985, 1.0):
        e = edge(a)*t
        z = flat+.05*(1-t)-(.16*max(0, t-.9)/.1)
        P.append(np.stack([rx*e*np.cos(a), ry*e*np.sin(a), np.full(seg+1, z)], -1))
        C.append(mix(top, rim, np.full(seg+1, smooth(.6, 1, t)))*(1+.08*np.sin(a*7+t*9))[:, None])
        N.append(np.stack([np.cos(a)*max(0, t-.85)*4, np.sin(a)*max(0, t-.85)*4, np.ones(seg+1)], -1))
    M.add(np.concatenate(P), sheet_up(8, seg+1), np.concatenate(C), LEAF[:3]+(0,), np.concatenate(N))
    rows = 15
    P, C = [], []
    for i in range(rows):
        t = i/(rows-1)
        w = (1-t)**.62*(1+.05*m.sin(t*19))+.02
        e = edge(a)*(1+rough*.32*min(1, t*5)*np.sin(a*11+t*8)*np.cos(a*6-t*13))
        step = .05*((i % 3) == 0)
        P.append(np.stack([rx*(w-step)*.985*e*np.cos(a), ry*(w-step)*.985*e*np.sin(a), flat-.15-deep*t**1.05+.05*min(1, t*5)*np.sin(a*5+i)], -1))
        C.append(mix(SOIL[2], SOIL[1], smooth(0, .25, np.full(seg+1, t)))*(1-smooth(.3, 1, t))+rgb(SOIL[0])*smooth(.3, 1, t)+.04*np.sin(a*9+i*2)[:, None]*.4)
    M.add(np.concatenate(P), sheet_up(rows, seg+1), np.clip(np.concatenate(C), .01, 1), MATT)
    return edge


def sheet_up(rows, cols):
    from shapes import sheet
    return sheet(rows, cols)[:, ::-1]


def rocks(M, points, k=.2):
    for x, y, z in points:
        s = k*rnd.uniform(.6, 1.5)
        M.ball((x, y, z), (s*1.3, s, s*.8), mix(ROCK[1], ROCK[2], rnd.random()), STONE, (rnd.random(), rnd.random(), rnd.uniform(0, 3)), low=ROCK[0], seg=8, square=.75)


def lawn(M, edge, rx, ry, count, tall=.09, z=.05, free=lambda x, y: np.zeros_like(x, bool), tones=('6abf68', 'd8f29a')):
    a, r = rng.uniform(0, TAU, count), np.sqrt(rng.uniform(0, .95, count))
    x, y = rx*edge(a)*r*np.cos(a), ry*edge(a)*r*np.sin(a)
    keep = ~free(x, y)
    M.grass(np.stack([x, y, np.full(count, z)-.16*np.maximum(0, r-.9)/.1], -1)[keep], tall, tones)


def falls(M, x, y, z, drop, wide, way=(0, -1)):
    """Water over the edge of an island. Its third number tells the shader to let it run."""
    way = np.array((*way, 0), float)
    side = np.cross(way, (0, 0, 1))
    P, C = [], []
    for i in range(12):
        t = i/11
        for q in np.linspace(-1, 1, 7):
            P.append(np.array((x, y, z))+way*(.34*min(1, t*4)**.5+.05*t)+side*q*wide*(1+.25*t)*.5-np.array((0, 0, 1))*drop*max(0, t-.08)**1.3+way*.05*(1-q*q))
            C.append(mix('58b8e8', 'd8f2ff', abs(q)*.5+.45*t))
    M.add(P, sheet_up(12, 7)[:, ::-1], np.array(C), (.9, .5, .25, 0))


def dome(M, x, y, z, r, tone, seg=24):
    d, c, l = ROOFS[tone]
    rows = [(r*1.02, 0, GILT), (r*1.06, .05*r, GILT), (r*1.0, .1*r, c), (r*1.1, .42*r, c), (r*1.02, .8*r, c), (r*.7, 1.18*r, l), (r*.3, 1.46*r, l), (.02, 1.75*r, l)]
    M.lathe((x, y, z), rows, seg, TILE, wave=lambda a, z_: .035*np.abs(np.cos(a*6)))
    M.ball((x, y, z+1.78*r), r*.1, GILT, GOLD, seg=8)
    M.star((x, y, z+1.78*r+r*.34), r*.26, GILT)


# ---- Models ---------------------------------------------------------------------------
def plaza():
    """The square the player stands on: a star of marble, two rings of paving, a low wall and flowers."""
    M = Model()
    # The star in the middle
    M.plate([(1.02*m.cos(a), 1.02*m.sin(a)) for a in np.arange(64)*TAU/64], -.1, 0, '4a3590', TILE, .01, cells=5)
    for i in range(16):
        a = i*TAU/16+TAU/32
        M.ball((.88*m.cos(a), .88*m.sin(a), .004), (.022, .022, .008), GILT, GOLD, seg=8)
    for k, (long, short, c1, c2, z) in enumerate(((.7, .2, 'c7b2f2', '9d84dc', .012), (.96, .2, 'ffefd0', 'eab765', .024))):
        for i in range(4):
            a = i*TAU/4+(TAU/8 if k == 0 else 0)
            for s in (-1, 1):
                tip, side = (long*m.cos(a), long*m.sin(a)), (short*m.cos(a+s*TAU/8), short*m.sin(a+s*TAU/8))
                o = [(0, 0), side, tip] if s < 0 else [(0, 0), tip, side]
                M.plate(o, 0, z, c1 if s < 0 else c2, TILE, .006, cells=3)
    M.lathe((0, 0, 0), [(1.09, -.08, GILT), (1.09, 0, GILT), (1.07, .022, GILT), (1.02, .022, GILT), (1.0, 0, GILT)], 64, GOLD)

    def paving(r0, r1, rows, n0, tones, z=0.):
        for r in range(rows):
            a0, a1 = r0+(r1-r0)*r/rows, r0+(r1-r0)*(r+1)/rows
            n = round(n0*(a0+a1)/(r0*2))
            for i in range(n):
                gap = .008
                b0, b1 = (i+.5*(r % 2))*TAU/n+gap/a0, (i+1+.5*(r % 2))*TAU/n-gap/a0
                bs = np.linspace(b0, b1, 4)
                o = [(a0+gap, b) for b in bs[::-1]]+[(a1-gap, b) for b in bs]
                o = [(rr*m.cos(b), rr*m.sin(b)) for rr, b in o]
                M.plate(o, z-.1, z+rnd.uniform(-.004, .006), mix(*tones, rnd.random())*rnd.uniform(.94, 1.04), STONE, .012, side='8f7a96', cells=1)
    M.lathe((0, 0, -.03), [(3.1, 0, '8d789c'), (0, 0, '8d789c')], 48, MATT)
    paving(1.1, 1.9, 3, 26, ('f3e4d6', 'e2cfd6'))
    paving(1.98, 2.72, 3, 44, ('e9d9ea', 'cfbce0'))
    M.lathe((0, 0, 0), [(1.985, -.01, 'a58bd6'), (1.975, .01, 'a58bd6'), (1.905, .01, 'a58bd6'), (1.895, -.01, 'a58bd6')], 72, TILE)
    for i in range(24):
        a = i*TAU/24
        M.star((1.94*m.cos(a), 1.94*m.sin(a), .008), .05, GILT, facing=(0, 0, 1), deep=.12)
    # A round kerb of marble, and one step down to the garden
    M.lathe((0, 0, 0), [(3.25, -.3, 'b79fb0'), (3.24, -.16, 'e6d3d4'), (3.2, -.13, 'e6d3d4'), (2.97, -.12, 'd8c4c8'), (2.96, .04, IVORY), (2.92, .07, IVORY), (2.76, .07, IVORY), (2.73, .05, IVORY), (2.72, -.02, IVORY)], 96, STONE)
    # The low wall behind the player, open in the middle where the path runs on
    for side in (-1, 1):
        for a0, a1 in ((.33, 1.32),):
            bs = np.linspace(a0, a1, 11)
            pts = [(side*2.84*m.sin(b), 2.84*m.cos(b)) for b in bs]
            for i, (x, y) in enumerate(pts):
                if i in (0, 5, 10):
                    with M.place(x, y, .06, 1, -side*bs[i]):
                        M.box((0, 0, .26), (.22, .22, .5), IVORY, STONE, cell=.12, low='dccad0')
                        M.box((0, 0, .53), (.29, .29, .07), IVORY, STONE)
                        M.ball((0, 0, .66), .1, 'b79cf0', GLASS, low='7a5cc0', seg=14)
                        M.lathe((0, 0, .55), [(.07, 0, GILT), (.08, .03, GILT), (.05, .05, GILT)], 12, GOLD)
                        M.star((0, -.115, .3), .07, GILT)
                else:
                    M.lathe((x, y, .06), [(.05, 0, IVORY), (.055, .03, IVORY), (.03, .07, IVORY), (.056, .17, 'fbe9dc'), (.028, .29, IVORY), (.05, .33, IVORY)], 10, STONE)
            for lo, hi, w in ((.06, .1, .075), (.385, .46, .085)):
                ring = np.linspace(a0, a1, 25)
                for prof, nn in ((((-w, hi-.015), (-w+.015, hi)), (0, 1)), (((-w+.015, hi), (w-.015, hi)), (0, 1)), (((w-.015, hi), (w, hi-.015)), (1, 1)), (((-w, lo), (-w, hi-.015)), (-1, 0)), (((w, hi-.015), (w, lo)), (1, 0))):
                    P = [((2.84+e)*side*m.sin(b), (2.84+e)*m.cos(b), h) for e, h in prof for b in ring]
                    N = [(nn[0]*side*m.sin(b), nn[0]*m.cos(b), nn[1]) for _ in prof for b in ring]
                    f = sheet_up(2, 25)
                    P = np.array(P)
                    if (np.cross(P[f[0, 1]]-P[f[0, 0]], P[f[0, 2]]-P[f[0, 0]])@np.array(N[f[0, 0]])) < 0:
                        f = f[:, ::-1]
                    M.add(P, f, IVORY, STONE, N)
        lamp(M, side*1.24, 2.78, .06, 1.0, -side)
        lamp(M, side*3.15, .95, -.12, 1.05, -side)
        # Flowers along the foot of the wall, inside and outside
        for b in np.linspace(.5, 1.25, 7):
            r = 2.52+rnd.uniform(-.03, .03)
            with M.place(side*r*m.sin(b), r*m.cos(b), 0, .5):
                M.lathe((0, 0, 0), [(.3, 0, '8a6fd0'), (.36, .05, '8a6fd0'), (.4, .26, 'a58bea'), (.43, .28, GILT), (.43, .33, GILT), (.36, .33, '5d4560'), (0, .34, '5d4560')], 14, TILE)
            tones, petal = ((BLOSSOM, 'fff0c0'), (GREEN, 'ff9fc0'), (LILACS, 'ffe59a'), (MINT, 'ffffff'))[int(b*7) % 4]
            bush(M, side*r*m.sin(b), r*m.cos(b), .14, .55, tones, 80, petal)
    # The garden around, a ring of lawn that drops into rock
    edge = crag(M, 5.4, 4.9, 2.6, '8ccf74', '58a866', .1, 96, flat=-.22)

    def paved(x, y):
        return (np.hypot(x, y) < 3.24) | ((np.abs(x) < .62) & (y > 0))
    lawn(M, edge, 5.4, 4.9, 2600, .1, -.18, paved)
    for side in (-1, 1):
        for x, y, k, t in ((3.95, 1.7, .62, BLOSSOM), (2.6, 3.75, 1.0, GREEN), (4.55, .2, .55, MINT), (1.75, 4.1, .8, LILACS if side > 0 else BLOSSOM)):
            tree(M, side*x, y, -.22, k*rnd.uniform(.94, 1.06), t, 460)
        for x, y, t, p in ((3.5, 1.0, LILACS, 'ffe08a'), (3.3, 2.5, GREEN, 'ff9fc0'), (2.2, 3.35, MINT, 'ffffff'), (3.75, -.5, GREEN, 'ffb0c8'), (1.2, 3.6, BLOSSOM, 'fff0c0'), (3.6, -1.6, MINT, 'fff0a0')):
            bush(M, side*x, y, -.2, rnd.uniform(.75, 1.05), t, 150, p)
    for _ in range(150):
        a, r = rnd.uniform(0, TAU), rnd.uniform(3.35, 4.5)
        x, y = r*m.cos(a), r*m.sin(a)
        if not paved(x, y):
            M.flower((x, y, -.06+rnd.uniform(-.03, .03)), rnd.choice(('ff8fb0', 'ffd97a', 'ffffff', 'c6a2ff', 'ff9f8a')), .06, stem=.13)
    rocks(M, [(4.9*m.cos(a), 4.4*m.sin(a), -.25) for a in rng.uniform(0, TAU, 16)], .16)
    # The path to the landing: flat stones
    for i in range(9):
        M.plate([((.3+rnd.uniform(-.03, .03))*m.cos(a)+rnd.uniform(-.05, .05), 3.45+i*.17+.1*m.sin(a)) for a in np.arange(12)*TAU/12], -.3, -.16, mix('e9d9ea', 'f3e4d6', rnd.random()), STONE, .02, cells=1)
    return M


def bay():
    """The town of the lighthouse on its own island in the sea."""
    M = Model()
    edge = crag(M, 7.6, 3.6, 1.7, '8ccf74', '5aa868', .13, 100)
    M.lathe((0, .9, .0), [(3.9, 0, '74bd6c'), (3.5, .45, '8ccf74'), (3.1, .55, '98d67c'), (0, .6, '98d67c')], 48, MATT, squash=.5, wave=lambda a, z: .05*np.sin(a*5))
    spots = [(-4.7, -.6, 1.05, 'rose', .2, 1), (-3.3, -1.1, 1.0, 'violet', .05, 1), (-1.9, -1.35, .95, 'honey', -.05, 1), (1.7, -1.4, 1.0, 'teal', .05, 1), (3.1, -1.1, 1.05, 'rose', -.1, 2), (4.6, -.7, 1.0, 'sky', -.25, 1), (-2.6, .5, 1.05, 'sky', .1, 2), (2.3, .5, 1.05, 'violet', -.08, 2), (5.7, .1, .9, 'honey', -.3, 1), (-5.8, .15, .9, 'teal', .3, 1)]
    for x, y, k, tone, t, fl in spots:
        cottage(M, x, y, .5 if abs(x) < 3 and y > 0 else .04, k, tone, t, fl, rnd.choice((IVORY, 'ffe9dc', 'f3e8ff')))
    # The castle of the town, on the height
    with M.place(0, 1.1, .55):
        M.box((0, 0, .9), (2.3, 1.2, 1.8), IVORY, MATT, soft=.04, cell=.25, low='e4d2dc')
        with M.place(0, 0, 1.78):
            roof(M, 2.3, 1.2, 1.0, 'violet', 7)
        for u in (-.7, 0, .7):
            window(M, u, -.61, 1.2, .26, .42)
        M.box((0, -.62, .42), (.56, .08, .84), HONEY, WOOD, soft=.05)
        M.box((0, -.65, .4), (.44, .08, .74), '6d4fc4', TILE, soft=.07)
        tower(M, -1.35, -.35, 0, .42, 2.5, 'rose')
        tower(M, 1.35, -.35, 0, .42, 2.2, 'teal')
    # The lighthouse stands to the side, where no head hides it
    with M.place(-4.15, .75, .1, 1.0):
        M.lathe((0, 0, 0), [(1.0, -.1, 'bda6b4'), (.95, .2, 'd9c7c4'), (.72, .24, IVORY), (.66, 1.0, IVORY), (.655, 1.01, '7a5cc0'), (.61, 1.6, '7a5cc0'), (.605, 1.61, IVORY), (.55, 2.4, IVORY), (.545, 2.41, '7a5cc0'), (.51, 2.9, '7a5cc0'), (.505, 2.91, IVORY), (.48, 3.4, IVORY), (.68, 3.56, 'ffe6c0'), (.74, 3.6, GILT), (.74, 3.66, GILT), (.3, 3.66, HONEY)], 32, STONE)
        for i in range(14):
            a = i*TAU/14
            M.tube([(.68*m.cos(a), .68*m.sin(a), 3.64), (.68*m.cos(a), .68*m.sin(a), 3.95)], .014, GILT, GOLD, seg=4)
        M.tube([(.68*m.cos(a), .68*m.sin(a), 3.95) for a in np.linspace(0, TAU, 13)], .022, GILT, GOLD, seg=5, steps=2)
        M.lathe((0, 0, 0), [(.33, 3.66, 'ffd684'), (.35, 3.95, 'fff1c4'), (.33, 4.25, 'ffd684')], 18, LIGHT)
        for i in range(8):
            a = i*TAU/8
            M.tube([(.37*m.cos(a), .37*m.sin(a), 3.66), (.37*m.cos(a), .37*m.sin(a), 4.28)], .016, GILT, GOLD, seg=4)
        M.lathe((0, 0, 0), [(.4, 4.27, '3f2a86'), (.58, 4.25, '5a3fb0'), (.58, 4.3, '6d4fc4'), (.42, 4.5, '6d4fc4'), (.2, 4.76, '8f74dc'), (.02, 4.98, 'a58cf0')], 24, TILE)
        M.ball((0, 0, 5.0), .06, GILT, GOLD, seg=8)
        M.star((0, 0, 5.27), .24, 'ffe7a8', LIGHT)
        for h, a in ((.7, -1.5), (2.05, -1.4), (3.15, -1.6)):
            r = .735-.083*h
            window(M, r*m.cos(a), r*m.sin(a), h, .17, .26, a+m.pi/2)
    for x, y, k, t in ((-6.6, .5, 1.2, GREEN), (-5.3, 1.3, 1.35, BLOSSOM), (-3.3, 1.7, 1.3, BLOSSOM), (-1.6, 2.1, 1.2, GREEN), (1.9, 2.0, 1.25, BLOSSOM), (3.6, 1.2, 1.4, MINT), (4.9, 1.2, 1.3, BLOSSOM), (6.5, .6, 1.2, GREEN), (-.9, -1.7, .7, BLOSSOM), (.95, -1.75, .7, LILACS), (3.95, -1.6, .65, GREEN), (-4.05, -1.55, .65, LILACS)):
        tree(M, x, y, .02 if abs(x) > 3.2 or y < 0 else .4, k, t, 380)
    for _ in range(18):
        a = rnd.uniform(-m.pi+.15, -.15)
        bush(M, 6.5*m.cos(a), 2.9*m.sin(a), .0, rnd.uniform(.7, 1.1), rnd.choice((GREEN, MINT, BLOSSOM, LILACS)), 90, rnd.choice(('ffe08a', 'ffffff', 'ff9fc0')))
    lawn(M, edge, 7.6, 3.6, 1500, .1, .03)
    # A landing of planks with two lamps and boats
    for i in range(13):
        M.box((0, -2.9-i*.16, -.45+.0*i), (1.15, .145, .07), mix(HONEY, 'e9b877', rnd.random()), WOOD, soft=.015)
    for s in (-1, 1):
        for i in range(4):
            M.lathe((s*.6, -3.0-i*.6, -1.3), [(.06, 0, '8a5530'), (.06, 1.1, HONEY), (.08, 1.12, GILT), (.0, 1.2, GILT)], 8, WOOD)
        lamp(M, s*.75, -2.75, -.2, .9, -s)
    for i in range(6):
        M.box((0, -2.45-i*.08+.2, .0-i*.085), (1.3-.02*i, .2, .09), 'eadada', STONE)
    return M


def ship():
    """A little sailing boat."""
    M = Model()
    u = np.linspace(-1, 1, 15)
    rows, tones = [], []
    for t in np.linspace(0, m.pi, 9):
        wide = .36*np.sqrt(np.clip(1-np.abs(u)**2.5, 0, 1))+.01
        rows.append(np.stack([u, -wide*m.cos(t), .34+.15*np.abs(u)**2.2-.36*m.sin(t)*(1-np.abs(u)**3*.8)], -1))
        tones.append(mix('c98a4b', '8a5530', np.full(15, m.sin(t))))
    f = sheet_up(9, 15)
    M.add(np.concatenate(rows), f, np.concatenate(tones), WOOD)
    M.add(np.concatenate(rows)*(.96, .94, 1)+(0, 0, .015), f[:, ::-1], np.concatenate(tones)*.7, WOOD)
    M.box((0, 0, .27), (1.5, .5, .04), 'e9b877', WOOD)
    for r in (rows[0], rows[-1]):
        M.tube(r[::2], .028, '7a5cc0', TILE, seg=5, steps=2)
    M.tube([(.1, 0, .2), (.1, 0, 2.4)], .032, HONEY, WOOD, seg=6)
    for side, far, low, top, c in ((1, .82, .5, 2.25, 'fff4e2'), (-1, .62, .55, 1.95, 'd9c6ff')):
        k = 9
        P = [(.1+side*(.05+j/(k-1)*(1-i/(k-1))*far), -.26*m.sin(m.pi*min(1, j/(k-1)*(1-i/(k-1))*1.1+.08))*(1-i/(k-1)*.6), low+(top-low)*i/(k-1)) for i in range(k) for j in range(k)]
        M.add(P, sheet_up(k, k), c, (.1, 0, 0, .25))
    M.star((.4, -.3, 1.05), .17, GILT)
    lantern(M, -.84, 0, .78, .7)
    return M


def isle(draw, tall=1.5):
    M = Model()
    edge = crag(M, 2.0, 1.55, 1.9, '92d47a', '5cac6a', .12, 72)
    draw(M)
    lawn(M, edge, 2.0, 1.55, 700, .09, .03)
    rocks(M, [(1.75*m.cos(a), 1.32*m.sin(a), -.05) for a in rng.uniform(-m.pi, 0, 7)], .12)
    return M


def mystery():
    """Đảo Kỳ Bí: a gate of stars between garden, pets and sea."""
    def draw(M):
        M.lathe((0, .1, .0), [(1.0, 0, 'cbb6d8'), (1.0, .1, 'e6d8f0'), (.82, .1, 'e6d8f0'), (.82, .2, IVORY), (0, .2, IVORY)], 32, STONE)
        # The ring of the gate
        with M.place(0, .15, 1.28):
            k = 40
            for r0, r1, d, c, s in ((.78, 1.0, .17, 'b9a3e8', STONE), (.72, .8, .21, GILT, GOLD)):
                a = np.linspace(0, TAU, k+1)
                for (ra, ya), (rb, yb) in (((r0, -d), (r1, -d)), ((r1, -d), (r1, d)), ((r1, d), (r0, d)), ((r0, d), (r0, -d))):
                    P = np.concatenate([np.stack([r*np.cos(a), np.full(k+1, y), r*np.sin(a)], -1) for r, y in ((ra, ya), (rb, yb))])
                    n = np.array((-(yb-ya), 0, (rb-ra)))
                    N = np.concatenate([np.stack([(yb-ya)*np.cos(a), np.full(k+1, -(rb-ra)), (yb-ya)*np.sin(a)], -1)]*2)
                    f = sheet_up(2, k+1)
                    if (np.cross(P[f[0, 1]]-P[f[0, 0]], P[f[0, 2]]-P[f[0, 0]])@N[f[0, 0]]) < 0:
                        f = f[:, ::-1]
                    M.add(P, f, c, s, N)
            for i in range(12):
                a = i*TAU/12
                M.ball((.9*m.cos(a), -.19, .9*m.sin(a)), (.05, .03, .05), ('ffe08a', '8fe8ff', 'ff9fd0')[i % 3], LIGHT, seg=8)
            M.star((0, -.1, 1.12), .26, 'ffe7a8', LIGHT)
            # The whirl: bands of light that wind to the middle
            P, C = [], []
            for i in range(11):
                r = .76*i/10
                for j in range(49):
                    a = j*TAU/48
                    w = .5+.5*m.sin(3*a+r*13)
                    P.append((r*m.cos(a), .02+.1*(1-i/10), r*m.sin(a)))
                    C.append(mix(mix('4a2fb8', '27c5e8', w), 'ffd2f4', max(0, 1-r*2.4)))
            M.add(P, sheet_up(11, 49), np.array(C)*1.0, (.4, 0, .8, 0), np.tile((0, -1., 0), (len(P), 1)))
        for s in (-1, 1):
            M.lathe((s*1.0, .1, .1), [(.2, 0, 'cbb6d8'), (.2, .12, IVORY), (.13, .17, IVORY), (.11, .95, IVORY), (.17, 1.03, GILT), (.17, 1.1, GILT)], 14, STONE)
            M.ball((s*1.0, .1, 1.24), .14, '9fe6ff' if s > 0 else 'ffb0dc', LIGHT, seg=12)
        # Garden on the left, a pet house on the right, a pool in front
        for i in range(3):
            M.box((-1.25+.02*i, -.5-.24*i, .09), (.75, .17, .14), '7a4f45', MATT, cell=.2)
            for j in range(5):
                M.leaves([((-1.52+.14*j, -.5-.24*i, .22), .07)], 12, .07, GREEN, core=False)
                M.ball((-1.52+.14*j, -.53-.24*i, .22), .045, ('ff8a4a', 'ff5f7e', 'ffd24a')[i], TILE, seg=8)
        with M.place(1.25, -.45, .02, .62, -.35):
            M.ball((0, 0, .42), (.6, .55, .55), 'ffe3ea', MATT, low='e8b8c8', seg=20)
            M.lathe((0, 0, .0), [(.72, .55, ROOFS['rose'][0]), (.74, .6, ROOFS['rose'][1]), (.5, .95, ROOFS['rose'][1]), (.02, 1.15, ROOFS['rose'][2])], 20, TILE)
            M.ball((0, -.47, .3), (.24, .12, .27), '5d3a5c', MATT, seg=14)
            for s in (-1, 1):
                M.lathe((s*.36, 0, .92), [(.17, 0, ROOFS['rose'][1]), (.1, .2, ROOFS['rose'][2]), (.01, .36, ROOFS['rose'][2])], 12, TILE)
        M.plate([(.05+.52*m.cos(a), -1.0+.3*m.sin(a)) for a in np.arange(28)*TAU/28], -.05, .07, '58cfe0', (.95, .4, .12, 0), .01, cells=2)
        rocks(M, [(.05+.56*m.cos(a), -1.0+.33*m.sin(a), .05) for a in np.arange(15)*TAU/15], .07)
        for i, c in enumerate(('ff8fa3', 'ffb65c', 'c79bff')):
            x = -.3+i*.38
            for b in range(5):
                a = b*TAU/5
                M.tube([(x, -.84, .05), (x+.05*m.cos(a), -.84+.05*m.sin(a), .18), (x+.12*m.cos(a), -.84+.1*m.sin(a), .3)], [.03, .024, .016], c, MATT, seg=5)
        tree(M, -1.3, .55, 0, .85, BLOSSOM, 300)
        tree(M, 1.35, .6, 0, .8, MINT, 300)
        falls(M, .05, -1.33, .05, 1.25, .34)
    return isle(draw)


def nest():
    """Tổ Ấm: a white house with golden domes among blossoms."""
    def draw(M):
        M.box((0, .2, .07), (2.6, 1.5, .14), 'e6d8dc', STONE, cell=.25)
        M.box((0, .25, .62), (1.5, .95, 1.0), IVORY, MATT, soft=.04, cell=.16, low='e8d4dc')
        for s in (-1, 1):
            M.box((s*.98, .2, .46), (.62, .8, .7), IVORY, MATT, soft=.04, cell=.16, low='e8d4dc')
            M.box((s*.98, .2, .83), (.72, .9, .07), GILT, GOLD)
            dome(M, s*.98, .2, .85, .3, 'rose')
            window(M, s*.98, -.21, .48, .24, .34)
            window(M, s*.48, -.235, .78, .2, .34)
            M.lathe((s*1.28, -.5, .1), [(.14, 0, IVORY), (.1, .06, IVORY), (.15, .24, 'a58bea'), (.17, .26, GILT)], 12, TILE)
            M.ball((s*1.28, -.5, .46), .17, MINT[1], LEAF, seg=10, low=MINT[0])
        M.box((0, .25, 1.14), (1.62, 1.07, .09), GILT, GOLD)
        M.lathe((0, .25, 1.15), [(.5, 0, IVORY), (.48, .3, IVORY), (.54, .34, GILT), (.54, .38, GILT)], 28, STONE)
        for i in range(9):
            a = -m.pi+i*m.pi/8
            M.box((.485*m.cos(a), .25+.485*m.sin(a), 1.32), (.1, .03, .18), 'ffcb78', LIGHT, (0, 0, a+m.pi/2), soft=.01)
        dome(M, 0, .25, 1.5, .47, 'violet', 32)
        # The porch
        for s in (-.42, -.2, .2, .42):
            M.lathe((s, -.42, .12), [(.06, 0, IVORY), (.045, .04, IVORY), (.04, .6, IVORY), (.065, .66, GILT), (.065, .69, GILT)], 10, STONE)
        M.box((0, -.38, .85), (1.1, .34, .08), IVORY, STONE)
        P = [(-.56, -.56, .89), (.56, -.56, .89), (0, -.56, 1.15), (-.56, -.2, .89), (.56, -.2, .89), (0, -.2, 1.15)]
        M.add([P[i] for i in (0, 1, 2)], [[0, 1, 2]], IVORY, MATT)
        M.add([P[i] for i in (0, 2, 5, 3)], [[0, 1, 2], [0, 2, 3]], ROOFS['violet'][1], TILE)
        M.add([P[i] for i in (1, 4, 5, 2)], [[0, 1, 2], [0, 2, 3]], ROOFS['violet'][1], TILE)
        M.star((0, -.58, .98), .09, GILT)
        M.box((0, -.23, .4), (.34, .06, .56), 'e0567c', TILE, soft=.06)
        M.box((0, -.215, .41), (.42, .05, .64), GILT, GOLD, soft=.06)
        for i in range(3):
            M.box((0, -.6-.12*i, .11-.035*i), (.8+.14*i, .16, .07), IVORY, STONE)
        for i in range(5):
            M.plate([(.19*m.cos(a), -1.0-i*.11+.06*m.sin(a)) for a in np.arange(10)*TAU/10], 0, .06, 'f3e4ea', STONE, .01)
        # A heart over the house: this is home
        for s in (-1, 1):
            tree(M, s*1.5, .75, 0, .9, BLOSSOM, 320)
            tree(M, s*1.62, -.35, 0, .6, GREEN if s < 0 else LILACS, 240)
            for i in range(4):
                bush(M, s*(.42+.3*i), -.82-.04*i, .03, .42, (BLOSSOM, GREEN, LILACS, MINT)[i], 60, ('ffffff', 'ff9fc0', 'ffe08a', 'ffb0c8')[i])
    return isle(draw)


def guard():
    """Vườn Hộ Vệ: a fort of leaves with a shield of light."""
    def draw(M):
        M.box((0, .2, .06), (2.5, 1.6, .12), 'b9a9c8', STONE, cell=.25)
        wall = 'd9cbe4'
        for s in (-1, 1):
            tower(M, s*1.05, -.2, .05, .34, 1.15, 'teal')
            tower(M, s*.75, .8, .05, .3, 1.5, 'violet')
            M.box((s*.62, -.25, .5), (.62, .3, .86), wall, STONE, soft=.03, cell=.16, low='a993bd')
            for i in range(3):
                M.box((s*(.42+.2*i), -.25, .99), (.12, .32, .16), wall, STONE, soft=.025)
            M.leaves([((s*.62, -.44, .22), (.3, .09, .2)), ((s*.85, -.44, .5), (.16, .08, .22))], 110, .1, GREEN)
            M.flower((s*.6, -.54, .3), 'ffd24a', .09, look=(0, -1, .2))
        M.box((0, .55, .7), (1.1, .7, 1.25), wall, STONE, soft=.04, cell=.18, low='a993bd')
        with M.place(0, .55, 1.3):
            roof(M, 1.1, .7, .62, 'teal', 5)
        # The gate
        M.box((0, -.28, .46), (.66, .26, .8), '9d84c4', STONE, soft=.05)
        M.box((0, -.4, .4), (.46, .08, .66), HONEY, WOOD, soft=.08)
        for i in range(4):
            M.box((-.165+.11*i, -.45, .4), (.012, .02, .6), '7a4a2a', WOOD, soft=.004)
        for h in (.2, .56):
            M.box((0, -.455, h), (.46, .02, .05), GILT, GOLD, soft=.006)
        # A great shield over the gate
        o = [(-.3, .28), (-.3, -.02), (-.2, -.24), (0, -.4), (.2, -.24), (.3, -.02), (.3, .28), (0, .36)]
        for k, y, c, s in ((1.0, -.5, GILT, GOLD), (.82, -.54, '37b8a8', LIGHT[:2]+(.55, 0))):
            P = [(x*k, y, 1.22+z*k) for x, z in o]+[(0, y-.1, 1.22)]
            M.add(P, [[8, i, (i+1) % 8] for i in range(8)], c, s)
            P = [(x*k, y+d, 1.22+z*k) for d in (0, .08) for x, z in o]
            M.add(P, [f for i in range(8) for f in ([i, i+8, (i+1) % 8+8], [i, (i+1) % 8+8, (i+1) % 8])], c, s)
        M.star((0, -.68, 1.22), .17, 'ffe7a8', LIGHT)
        # Two plants that keep watch
        for s in (-1, 1):
            with M.place(s*1.5, -.55, .02, .8):
                M.tube([(0, 0, 0), (.06*s, 0, .2), (0, -.02, .42)], [.05, .045, .04], '4fae5c', LEAF[:3]+(.2,), seg=7)
                for a in range(4):
                    b = a*TAU/4+.5
                    M.add([(0, 0, .03), (.16*m.cos(b-.4), .16*m.sin(b-.4), .12), (.34*m.cos(b), .34*m.sin(b), .1), (.16*m.cos(b+.4), .16*m.sin(b+.4), .12)], [[0, 1, 2], [0, 2, 3]], '5cc06a', LEAF)
                M.ball((0, -.02, .58), (.24, .22, .21), 'ffd24a' if s < 0 else 'ff8fb0', MATT, low='f08a4a' if s < 0 else 'd0508a', seg=16)
                for a in range(9):
                    b = a*TAU/9
                    M.ball((.25*m.cos(b), .05, .58+.23*m.sin(b)), (.09, .04, .09), 'ffb65c' if s < 0 else 'ffc4dc', LEAF, seg=7)
                for e in (-1, 1):
                    M.ball((e*.08, -.225, .6), (.03, .02, .045), '2b1c3d', GLASS, seg=8)
        tree(M, -1.45, .6, 0, .85, GREEN, 320)
        tree(M, 1.45, .6, 0, .85, MINT, 320)
    return isle(draw)


def cloud():
    """A heap of cloud with a flat foot: one skin over many puffs. Many of them close the sea off."""
    from skimage.measure import marching_cubes
    M = Model()
    at = [((0, 0, .45), .82), ((-.95, 0, .2), .62), ((1.0, 0, .24), .66), ((-1.7, 0, .0), .42), ((1.8, 0, .02), .44), ((.42, .1, 1.0), .5), ((-.5, .05, .95), .46)]
    for c, r in list(at):
        for _ in range(round(15*r)):
            d = unit(np.array((rnd.gauss(0, 1), -abs(rnd.gauss(0, .9)), rnd.gauss(.25, .8))))
            at.append((tuple(np.array(c)+d*r*rnd.uniform(.75, .92)), r*rnd.uniform(.26, .48)))
    c, r = np.array([q[0] for q in at]), np.array([q[1] for q in at])

    def skin(p, k=.035):
        v = p[:, None]-c[None]
        far = np.linalg.norm(v, axis=2)-r
        least = far.min(1, keepdims=True)
        w = np.exp(-(far-least)/k)
        return least[:, 0]-k*np.log(w.sum(1)), unit((np.exp(-(far-least)/.07)[..., None]*unit(v)).sum(1))
    lo, step = np.array((-2.7, -1.2, -.32)), .075
    k = np.array((72, 32, 29))
    g = np.stack(np.meshgrid(*(lo[i]+step*np.arange(k[i]) for i in range(3)), indexing='ij'), -1).reshape(-1, 3)
    field = np.maximum(skin(g)[0], -.16-g[:, 2]).reshape(k)
    p, f, _, _ = marching_cubes(field, 0, spacing=(step,)*3)
    p = p+lo
    n = skin(p)[1]
    n[p[:, 2] < -.13] = (0, 0, -1)
    face = np.cross(p[f[:, 1]]-p[f[:, 0]], p[f[:, 2]]-p[f[:, 0]])
    back = (face*n[f].sum(1)).sum(1) < 0
    f[back] = f[back][:, ::-1]
    M.add(p, f, 'ffffff', MATT, n)
    return M


def balloon():
    M = Model()
    k = 24
    a = np.arange(k+1)*TAU/k
    rows = [(.12, -.95), (.3, -.75), (.58, -.42), (.78, 0), (.74, .35), (.5, .66), (.22, .8), (0, .83)]
    P, C, N = [], [], []
    for i, (r, z) in enumerate(rows):
        dr = rows[min(i+1, 7)][0]-rows[max(i-1, 0)][0]
        dz = rows[min(i+1, 7)][1]-rows[max(i-1, 0)][1]
        puff = 1+.035*np.abs(np.sin(a*4))
        P.append(np.stack([r*puff*np.cos(a), r*puff*np.sin(a), np.full(k+1, z)], -1))
        N.append(np.stack([dz*np.cos(a), dz*np.sin(a), np.full(k+1, -dr)], -1))
        C.append(np.array([rgb(('ff9fc0', 'fff1dc', 'a58cf0', 'ffd07c')[(j//3) % 4]) for j in range(k+1)]))
    M.add(np.concatenate(P), sheet_up(8, k+1)[:, ::-1], np.concatenate(C), (.3, 0, 0, 0), np.concatenate(N))
    M.lathe((0, 0, -1.45), [(.12, 0, '8a5530'), (.17, .04, HONEY), (.19, .2, HONEY), (.21, .22, GILT), (.21, .25, GILT), (.15, .25, '6a4028'), (0, .1, '6a4028')], 14, WOOD)
    for i in range(4):
        b = i*TAU/4+.4
        M.tube([(.19*m.cos(b), .19*m.sin(b), -1.22), (.13*m.cos(b), .13*m.sin(b), -.93)], .008, 'f1dcb4', MATT, seg=4)
    M.star((0, -.8, 0), .2, GILT)
    return M


MODELS = {'lobby-plaza': (plaza, ((0, .8), (14, .4))), 'lobby-bay': (bay, ((0, .6), (40, .3))), 'lobby-ship': (ship, ((0, 1),)), 'isle-mystery': (mystery, ((0, 1), (26, .5))), 'isle-nest': (nest, ((0, 1), (26, .5))), 'isle-guard': (guard, ((0, 1), (26, .5))), 'cloud': (cloud, ((0, .35), (30, .16))), 'balloon': (balloon, ((0, 1),))}
if __name__ == '__main__':
    for name in sys.argv[1:] or MODELS:
        draw, steps = MODELS[name]
        bake.write(name, draw(), steps)
