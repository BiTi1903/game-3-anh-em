"""The three floating islands that are the doors of the lobby: python3 scripts/kit/doors.py [names]

Đảo Kỳ Bí, Tổ Ấm and Vườn Hộ Vệ. Writes public/art/lobby-isle-<name>.webp. Needs bpy, numpy, meshoptimizer.
DRAFT=1 draws small and quickly, OUT=<folder> draws somewhere else.
The viewer stands at -y, x runs to the right, z up. The lawn lies at z = 0.
"""
import math as m
import os
import sys
from pathlib import Path

import numpy as np

from shapes import CLOTH, GLASS, LEAF, LIGHT, MATT, STONE, TAU, TILE, WOOD, mix, rgb, rnd, rng, sheet, smooth, unit
from studio import Stage, photograph, root

CREAM, IVORY, GILT, OAK, BARK = 'ffe9cb', 'fff6e8', 'ffcb45', 'b87038', '7c4a30'
GREEN, LIME, BLOSSOM, LILAC = ('2c7d3c', '5cb845', 'c6ec6a'), ('4a9a34', '8fd044', 'e2f78a'), ('e0588c', 'ff9cc2', 'ffe2ec'), ('7a52cf', 'b48df2', 'ead9ff')
ROSE, TEAL, CORAL, LEAVES, VIOLET = ('b02a52', 'f2647f', 'ffaaa6'), ('0d6f78', '25b3ad', '9df0dc'), ('b8401c', 'f57a3a', 'ffc06a'), ('2f8436', '66bf3c', 'c8ee62'), ('4a2f9e', '7d5ae0', 'c0a4ff')
AQUA, PINK = ('0a6fe0', '1fc4ff', '9df2ff'), ('9a22e8', 'ee5cff', 'ffb4fb')
GOLD = (.78, .62, .07, 0)


# ---- Shapes the kit does not have --------------------------------------------------------
def facets(M, p, f, c, s=STONE):
    """Every triangle flat, with a paint of its own."""
    p, f = np.asarray(p, float), np.asarray(f, int)
    q = p[f]
    n = unit(np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0]))
    c = np.asarray(c, float)
    c = c[f].reshape(-1, 3) if c.shape[0] == len(p) and c.ndim == 2 else np.repeat(c, 3, 0)
    M.add(q.reshape(-1, 3), np.arange(len(f)*3).reshape(-1, 3), c, s, np.repeat(n, 3, 0))


def shingles(M, surf, rows, many, tones, tip='round', lift=.05, drop=.55, s=TILE, closed=False):
    """Roof tiles over surf(u, t), t from the eave to the top. Each one is bent, has a thick lower edge and its own tint."""
    dark, mid, light = (rgb(t) for t in tones)
    x = np.linspace(-1, 1, 7)
    edge = (1-np.sqrt(np.clip(1-np.abs(x)**2.2, 0, 1)) if tip == 'round' else np.abs(x)**1.25)*drop
    bulge = 1-x*x*.8 if tip == 'round' else 1-np.abs(x)*.75
    for r in range(rows):
        n = many(r/rows)
        for j in range(n+(0 if closed else r % 2)):
            u = (j+.5+(r % 2)*(.5 if closed else -.5)+x*.515)/n
            if not closed:
                u = np.clip(u, 0, 1)
            low, high = (r-.12+edge)/rows, min(1, (r+1.35)/rows)
            at, up = [], []
            for k, (a, h) in enumerate(((0, -.3), (0, .8), (.14, 1.0), (.5, .72), (1, .2))):
                t = np.clip(low+(high-low)*a, -.2, 1)
                q = surf(u, t)
                e = 1e-3
                normal = unit(np.cross(surf(u+e, t)-surf(u-e, t), surf(u, np.minimum(t+e, 1))-surf(u, t-e)))
                normal = np.where(normal[:, 2:] < 0, -normal, normal)
                at.append(q+normal*(lift*h*(.55+.45*bulge))[:, None])
                up.append(normal)
            tint = mix(mid, light, rnd.uniform(0, .55))*rnd.uniform(.88, 1.06)
            paint = np.concatenate([np.tile(mix(dark, tint, v), (7, 1)) for v in (.35, .9, 1, .92, .3)])
            if tip == 'leaf':
                paint = paint*(1-.22*np.exp(-(np.tile(x, 5)/.14)**2))[:, None]
            f = sheet(5, 7)
            at = np.concatenate(at)
            if ((np.cross(at[f[:, 1]]-at[f[:, 0]], at[f[:, 2]]-at[f[:, 0]])*np.concatenate(up)[f[:, 0]]).sum()) < 0:
                f = f[:, ::-1]
            M.add(at, f, paint, s)


def gable(S, w, d, h, tones, rows=7, over=.16, sag=.13, bow=.06, trim=IVORY, wall=CREAM, wide=.2):
    """A steep roof along x with a sway in its back, white boards at both ends and the wall below them."""
    M, long, half = S.clay, w/2+over, d/2+over

    def high(t):
        return h*(t-sag*np.sin(m.pi*np.clip(t, 0, 1)))

    def side(s):
        return lambda u, t: np.stack([(np.asarray(u)*2-1)*long, s*half*(1-t)+0*u, high(t)+bow*(np.asarray(u)*2-1)**2], -1)
    for s in (-1, 1):
        shingles(M, side(s), rows, lambda t: max(3, round(long*2/wide)), tones)
        q = np.linspace(0, 1, 9)
        P = np.stack([side(s)(np.full(9, u), q)-(0, 0, .03) for u in (0, 1)]).reshape(-1, 3)
        M.add(P, sheet(2, 9), rgb(tones[0])*.5, MATT)
        for e in (0, 1):
            line = side(s)(np.full(9, float(e)), np.linspace(-.05, 1, 9))+((e*2-1)*.02, 0, .01)
            M.tube(line, [.055]*9, trim, TILE, seg=8, steps=2)
            M.ball(line[0], .062, GILT, GOLD, seg=10)
    for e in (-1, 1):
        t = np.linspace(.06, 1, 9)
        line = np.concatenate([np.stack([np.full(9, e*w/2), s*half*(1-t), high(t)-.03], -1)[::o] for s, o in ((-1, 1), (1, -1))])
        line = line[np.abs(line[:, 1]) <= d/2+.06]
        P = np.concatenate([[(e*w/2, 0, -.02)], line])
        k = len(line)
        f = np.array([[0, i, i+1] for i in range(1, k)])
        M.add(P, f if e > 0 else f[:, ::-1], wall, MATT, np.tile((e, 0, 0.), (k+1, 1)))
    for e in (-1, 1):
        M.ball((e*(long+.03), 0, h+bow-.03), .1, GILT, GOLD, seg=16)
    u = np.linspace(0, 1, 9)
    M.tube(np.stack([(u*2-1)*long, 0*u, h+bow*(u*2-1)**2+.03], -1), .06, tones[1], TILE, seg=8, steps=2)
    return lambda x: h+bow*(x/long)**2


def cone(S, r, h, tones, rows=7, tip='round', flare=.5, top=True, lift=.05, ring=None, drop=.55):
    """A pointed roof of tiles or of leaves, its eave swung outwards, with a golden knob."""
    M = S.clay

    def surf(u, t):
        a, t = np.asarray(u)*TAU, np.asarray(t)
        q = r*((1-t)*(1-flare*.5)+flare*.5*np.clip(1-t, 0, 2)**3)+.012
        return np.stack([q*np.cos(a), q*np.sin(a), h*t+0*a], -1)
    shingles(M, surf, rows, lambda t: max(5, round((ring or round(r*26))*(1-t*.86))), tones, tip, lift, drop, closed=True)
    z = np.linspace(0, 1, 7)
    M.lathe((0, 0, 0), [(r*((1-t)*(1-flare*.5)+flare*.5*(1-t)**3)*.97, h*t-.01, rgb(tones[0])*.6) for t in z], 24, MATT)
    if top:
        M.lathe((0, 0, h-.06), [(.05, 0, GILT), (.07, .04, GILT), (.03, .08, GILT), (.055, .14, GILT), (.05, .19, GILT), (.02, .25, GILT), (.0, .36, GILT)], 14, GOLD)


def slab(M, outline, back, front, c, s=MATT, bevel=.02, side=None, cells=1):
    """A plate that stands: outline in x and z, counter-clockwise for the viewer. front and back are measured towards them."""
    with M.place(0, 0, 0, 1, 0, m.pi/2):
        M.plate(outline, back, front, c, s, bevel, side, cells)


def arch(w, h, n=10, base=0., r=None):
    """An outline with a round head: w wide, h high."""
    r = w/2 if r is None else r
    a = np.linspace(0, m.pi, n)
    return [(-w/2, base), (w/2, base)]+[(w/2*m.cos(t), h-r+r*m.sin(t)) for t in a]


def window(S, x, y, z, w, h, turned=0., frame=IVORY, box=None, shutters=None):
    M = S.clay
    with M.place(x, y, z, 1, turned):
        slab(M, arch(w+.1, h+.07, base=-.05), -.02, .045, frame, WOOD, .02)
        slab(M, arch(w, h), 0, .05, 'ff9a2a', (.5, 0, .55, 0), .012)
        slab(M, arch(w*.72, h*.66, base=.02), 0, .053, 'ffc44e', (.5, 0, .75, 0), .01)
        M.box((0, -.058, h/2), (.024, .02, h*.98), frame, WOOD, soft=.006)
        M.box((0, -.058, h*.5), (w, .02, .024), frame, WOOD, soft=.006)
        M.box((0, -.06, -.05), (w+.16, .12, .05), frame, WOOD, soft=.015)
        for s in (-1, 1) if shutters else ():
            M.box((s*(w*.5+w*.27+.03), -.05, h*.44), (w*.48, .035, h*.9), shutters, WOOD, soft=.014)
            for i in range(4):
                M.box((s*(w*.5+w*.27+.03), -.072, h*(.14+.2*i)), (w*.36, .014, .022), rgb(shutters)*1.25, WOOD, soft=.005)
        if box:
            M.box((0, -.15, -.10), (w+.2, .15, .11), OAK, WOOD, soft=.02)
            M.leaves([((i*(w+.1)/4, -.16, -.02), (.07, .06, .05)) for i in (-2, -1, 0, 1, 2)], 90, .05, GREEN)
            for i in range(7):
                M.flower(((i-3)*(w+.14)/6, -.2+.02*(i % 2), .03+.03*(i % 2)), box[i % len(box)], .055, look=(0, -.8, .6))


def blocks(M, line, z, high, rows, long, tones, thick=.14, hole=None, seed=0):
    """A wall of single stones along points (x, y), which turns with it. hole(way along, height): no stone there."""
    q = np.array(line, float)
    step = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
    total, k = step[-1], max(1, round(step[-1]/long))
    tall = high/rows
    for r in range(rows):
        cuts = (np.arange(k+1)+(.5 if (r+seed) % 2 else 0))*total/k
        cuts = np.unique(np.clip(np.r_[0, cuts], 0, total))
        for a, b in zip(cuts[:-1], cuts[1:]):
            if b-a < .03 or hole and hole((a+b)/2, z+(r+.5)*tall):
                continue
            p, e = ([np.interp(v, step, q[:, i]) for i in (0, 1)] for v in (a, b))
            t = mix(tones[0], tones[1], rnd.random())*rnd.uniform(.9, 1.06)
            M.box(((p[0]+e[0])/2, (p[1]+e[1])/2, z+(r+.5)*tall), (np.hypot(e[0]-p[0], e[1]-p[1])*.975, thick*rnd.uniform(.95, 1.12), tall*.955), t, STONE, (0, 0, m.atan2(e[1]-p[1], e[0]-p[0])), soft=.026)


def round_tower(M, r, high, rows, long, tones, thick=.12):
    a = np.linspace(0, TAU, 41)
    M.lathe((0, 0, 0), [(r*.93, 0, rgb(tones[0])*.5), (r*.93, high, rgb(tones[0])*.5)], 24, MATT)
    blocks(M, np.stack([r*np.cos(a), r*np.sin(a)], -1), 0, high, rows, long, tones, thick)


def crown(M, blobs, tones, count=2600, size=.075):
    """A full head of leaves over round cores."""
    M.leaves(blobs, count, size, tones)


def tree(S, x, y, z, k, tones, count=2600, lean=0.):
    M = S.clay
    with M.place(x, y, z, k):
        M.tube([(0, 0, -.1), (.03, 0, .3), (lean*.6, .02, .62), (lean, 0, .95)], [.15, .1, .085, .06], BARK, WOOD, seg=9, tip='a5683f')
        for a in (.5, 2.6, 4.4):
            M.tube([(lean*.5, 0, .52), (lean+.3*m.cos(a), .25*m.sin(a), .95)], [.06, .03], '8a5636', WOOD, seg=6)
        for a in range(5):
            M.tube([(.05*m.cos(a*1.26), .05*m.sin(a*1.26), .06), (.24*m.cos(a*1.26), .24*m.sin(a*1.26), -.05)], [.07, .03], BARK, WOOD, seg=6)
        o = np.array((lean, 0, 0))
        crown(M, [(o+(0, 0, 1.42), (.5, .48, .42)), (o+(.42, -.05, 1.12), (.36, .36, .31)), (o+(-.43, -.02, 1.15), (.37, .36, .32)), (o+(.05, -.38, 1.12), (.37, .33, .31)), (o+(.03, .36, 1.2), (.37, .34, .33)), (o+(-.2, -.15, 1.66), (.28, .28, .24))], tones, count)


def bush(S, x, y, z, k, tones, petals=None, count=420):
    M = S.clay
    with M.place(x, y, z, k):
        crown(M, [((0, 0, .18), (.3, .26, .24)), ((.25, .02, .12), (.2, .19, .17)), ((-.24, 0, .13), (.21, .19, .18))], tones, count, .062)
        for _ in range(11 if petals else 0):
            a, h = rnd.uniform(-m.pi, 0), rnd.uniform(.15, 1.25)
            d = np.array((m.cos(a)*m.cos(h), m.sin(a)*m.cos(h), m.sin(h)))
            M.flower(np.array((d[0]*1.25, d[1], d[2]))*(.33, .29, .25)+(0, 0, .17), petals, .085, look=d)


def crystal(S, x, y, z, tall, r, tones, turned=(0, 0, 0), sides=6):
    from shapes import turn
    a = np.arange(sides)*TAU/sides+rnd.random()
    low, mid, high = (rgb(t) for t in tones)
    rows = [(.72, -.05), (1, .30), (.9, .70), (0.02, 1.0)]
    off = (rnd.uniform(-.25, .25)*r, rnd.uniform(-.25, .25)*r)
    p = np.concatenate([np.stack([r*q*np.cos(a)+off[0]*(h > .9), r*q*np.sin(a)+off[1]*(h > .9), np.full(sides, h*tall)], -1) for q, h in rows])@turn(*turned).T+(x, y, z)
    f = sheet(4, sides, True)
    shade = np.array([.72, 1.0, 1.18, .9, 1.06, .8, 1.12, .95])
    c = np.array([mix(mix(low, mid, min(1, k//(2*sides)/1.5)), high, .25+.5*(k//sides >= 2))*shade[i % sides % 8] for k, i in ((int(t.min()), int(t.min()) % sides) for t in f)])
    facets(S.gem, p, f, np.clip(c, 0, 1), (.94, 0, .26, 0))


def crystals(S, x, y, z, k, tones, count=5, way=(0, 0, 0)):
    with S.place(x, y, z, k):
        crystal(S, 0, 0, 0, .62, .13, tones, way)
        for i in range(count-1):
            a = i*TAU/(count-1)+.4
            crystal(S, .13*m.cos(a), .12*m.sin(a), 0, rnd.uniform(.26, .42), rnd.uniform(.06, .085), tones, (way[0]-.5*m.sin(a), way[1]+.5*m.cos(a), 0))


def lantern(S, x, y, z, k=1., side=1):
    """A bent post with a lamp."""
    M = S.clay
    with M.place(x, y, z, k):
        M.lathe((0, 0, 0), [(.11, 0, VIOLET[0]), (.11, .05, VIOLET[0]), (.06, .1, VIOLET[1]), (.035, .2, VIOLET[1]), (.03, .95, VIOLET[1])], 12, TILE)
        M.tube([(0, 0, .9), (0, 0, 1.12), (side*.1, 0, 1.24), (side*.24, 0, 1.2), (side*.25, 0, 1.08)], [.03, .03, .028, .024, .02], GILT, GOLD, seg=8)
        M.ball((side*.25, 0, .92), (.1, .1, .12), 'ffcf70', (.5, 0, .9, 0), seg=14)
        for h, r in ((1.04, .075), (.8, .06)):
            M.lathe((side*.25, 0, h), [(r, -.02, GILT), (r*1.25, 0, GILT), (r*.5, .05, GILT), (0, .06, GILT)], 12, GOLD)


def eyes(M, x, y, z, gap, r, smile=True, blush='ff8a9c', dark='2a1838'):
    """A face that looks at the viewer."""
    for s in (-1, 1):
        M.ball((x+s*gap, y, z), (r*.78, r*.4, r), dark, GLASS, seg=14)
        M.ball((x+s*gap-r*.24, y-r*.34, z+r*.38), (r*.27, r*.14, r*.3), 'ffffff', LIGHT[:2]+(.5, 0), seg=8)
        M.ball((x+s*gap+r*.25, y-r*.36, z-r*.35), (r*.14, r*.08, r*.15), 'ffffff', LIGHT[:2]+(.4, 0), seg=7)
        if blush:
            M.ball((x+s*gap*1.62, y+r*.12, z-r*.85), (r*.5, r*.2, r*.3), blush, MATT, seg=10)
    if smile:
        M.tube([(x-gap*.38, y-r*.1, z-r*.72), (x, y-r*.2, z-r*1.05), (x+gap*.38, y-r*.1, z-r*.72)], r*.13, dark, MATT, seg=6, steps=5)


# ---- The ground all three stand on -------------------------------------------------------
def island(S, rx=2.1, ry=1.65, deep=1.5, bare=lambda x, y: np.zeros_like(x, bool), gems=AQUA, tones=('3f9a3c', '7ccc48', 'd3f07a'), blades=15000, seed=3):
    """A lawn that hangs over its rim, above split violet rock with crystals in it."""
    M, R = S.clay, S.rock
    w = [rnd.uniform(0, TAU) for _ in range(6)]

    def edge(a):
        return 1+.045*np.sin(2*a+w[0])+.035*np.sin(3*a+w[1])+.022*np.sin(7*a+w[2])

    def drip(a):
        return .08+.07*np.maximum(0, np.sin(9*a+w[3]))**1.5+.06*np.maximum(0, np.sin(14*a+w[4]))**2
    seg = 220
    a = np.arange(seg+1)*TAU/seg
    dark, mid, light = (rgb(t) for t in tones)
    rows = [(t, .035*(1-t*t), 0) for t in (0.001, .2, .4, .6, .75, .88, .95)]+[(1.0, -.015, 0), (1.025, -.05, 0), (1.035, -.09, .25), (1.025, -.09, .7), (.985, -.09, 1), (.93, -.08, .9)]
    P = np.stack([np.stack([rx*t*edge(a)*np.cos(a), ry*t*edge(a)*np.sin(a), z-q*drip(a)], -1) for t, z, q in rows])
    C = np.stack([np.tile(mix(mid, dark, .15+.5*q+.15*(t > .9)), (seg+1, 1)) for t, z, q in rows])
    M.add(P.reshape(-1, 3), sheet(len(rows), seg+1)[:, ::-1], C.reshape(-1, 3), (.1, 0, 0, 0))
    # Blades: thick on the lawn, and a fringe that falls over the rim.
    b, r = rng.uniform(0, TAU, blades), np.sqrt(rng.uniform(0, 1.0, blades))
    x, y = rx*edge(b)*r*np.cos(b), ry*edge(b)*r*np.sin(b)
    keep = ~bare(x, y)
    M.grass(np.stack([x, y, .03*(1-r*r)-.02], -1)[keep], .07, (mix(dark, mid, .5), light), lean=.5, wide=.24)
    k = 3600
    b, q = rng.uniform(0, TAU, k), rng.uniform(0, 1, k)
    out = np.stack([np.cos(b)*ry, np.sin(b)*rx, 0*b], -1)
    out = unit(out)
    at = np.stack([rx*1.03*edge(b)*np.cos(b), ry*1.03*edge(b)*np.sin(b), -.03-q*drip(b)], -1)
    side = np.cross(out, (0, 0, 1))*(.018+.012*rng.random(k))[:, None]
    tip = at+out*(.05+.03*rng.random(k))[:, None]-np.array((0, 0, 1))*(.02+.045*rng.random(k))[:, None]
    F = np.arange(k*3).reshape(-1, 3)
    t = rng.random(k)
    M.add(np.stack([at-side, at+side, tip], 1).reshape(-1, 3), F, np.stack([mix(dark, mid, t)]*2+[mix(mid, light, t*.9)], 1).reshape(-1, 3), LEAF, np.repeat(unit(out+(0, 0, .6)), 3, 0))
    # The rock: a dark heart inside, and around it splinters that grow longer towards the middle.
    M.lathe((0, 0, -.1), [(rx*.8, 0, '4a3468'), (rx*.5, -deep*.3, '4a3468'), (rx*.2, -deep*.6, '3a2858'), (.02, -deep*.8, '3a2858')], 40, MATT, squash=ry/rx)

    def splinter(x, y, top, low, r, warm):
        n = rnd.randint(5, 7)
        v = np.arange(n)*TAU/n+rnd.random()
        p = []
        for h, q in ((0, .78), (.12, 1.02), (.46, .86), (.76, .5), (1, .1)):
            j = 1+rng.uniform(-.16, .16, n)
            p.append(np.stack([x*(1-h*.34)+r*q*j*np.cos(v), y*(1-h*.34)+r*q*j*np.sin(v), top+(low-top)*h+rng.uniform(-.05, .05, n)*(0 < h < 1)], -1))
        p = np.concatenate([*p, [[x, y, top+.02]], [[x*.62, y*.62, low-.06]]])
        f = np.concatenate([sheet(5, n, True)[:, ::-1], [[i, (i+1) % n, n*5] for i in range(n)], [[(i+1) % n+n*4, i+n*4, n*5+1] for i in range(n)]])
        q = p[f]
        face = unit(np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0]))
        deepness = np.clip(-(q[:, :, 2].mean(1))/deep, 0, 1)
        c = mix(mix('a07cd6', 'd894ae', warm), mix('5f3cb4', '8444a4', warm), deepness*1.15)*rng.uniform(.8, 1.14, len(f))[:, None]
        c = c*(1+.22*np.clip(face[:, 2], -.6, 1))[:, None]
        facets(R, p, f, np.clip(c, .01, 1), (.2, 0, 0, 0))
    for ring, many, top in ((.95, 30, -.07), (.80, 24, -.12), (.62, 18, -.25), (.42, 12, -.4), (.18, 6, -.5)):
        for i in range(many):
            g = (i+rnd.uniform(-.3, .3))*TAU/many
            low = -deep*(1-ring)**.62*rnd.uniform(.82, 1.1)-.42*rnd.uniform(.7, 1.25)
            splinter(rx*ring*m.cos(g)*edge(g), ry*ring*m.sin(g)*edge(g), top, low, rnd.uniform(.25, .38)*(1 if ring > .3 else .85), rnd.random()*.8)
    for g, h, k, tone in ((-2.25, -.62, 1.0, gems), (-1.05, -.50, .9, PINK if gems is AQUA else AQUA), (-1.62, -1.02, .8, gems), (-.55, -.42, .7, gems), (-2.75, -.36, .7, PINK if gems is AQUA else AQUA)):
        q = 1-.60*(-h/deep)
        crystals(S, rx*.86*q*m.cos(g), ry*.9*q*m.sin(g), h, k*.72, tone, 5, (1.9, 0, 0) if abs(m.cos(g)) < .6 else (1.7, .6*np.sign(m.cos(g)), 0))
    # Vines over the rim
    for g in np.r_[np.linspace(-m.pi+.05, -.05, 15)]:
        g += rnd.uniform(-.07, .07)
        long = rnd.uniform(.22, .62)
        o = np.array((rx*1.045*edge(g)*m.cos(g), ry*1.045*edge(g)*m.sin(g), -.06))
        line = [o+(m.cos(g)*.03*i, m.sin(g)*.03*i, 0)+np.array((.03*m.sin(i*1.7+g*5), 0, -long*i/5)) for i in range(6)]
        M.tube(line, [.013]*5+[.006], dark, LEAF[:3]+(0,), seg=5, steps=2)
        for i in range(round(long*26)):
            p = np.array([np.interp(i/(long*26)*5, range(6), [q[j] for q in line]) for j in range(3)])
            vine_leaf(M, p, (1 if i % 2 else -1)*.8+rnd.uniform(-.3, .3), .078*(1.15-.5*i/(long*26)), mix(mid, light, rnd.random()*.8))
    # Small stones in the grass
    for g in rng.uniform(-m.pi, 0, 12):
        r = rnd.uniform(.86, .97)
        x, y, k = rx*r*edge(g)*m.cos(g), ry*r*edge(g)*m.sin(g), rnd.uniform(.05, .1)
        if not bare(np.array([x]), np.array([y]))[0]:
            S.stone.ball((x, y, .01), (k*1.3, k, k*.75), mix('b9a6cc', 'e2d2dc', rnd.random()), STONE, (0, 0, rnd.uniform(0, 3)), low='8d7aa8', seg=9, square=.8)
    return edge


def vine_leaf(M, at, lean, k, c, look=(0, -1, .35)):
    z = unit(np.array(look, float)+rng.normal(size=3)*.25)
    x = unit(np.cross((0, 0, 1), z))
    y = np.cross(z, x)
    d, e = x*m.sin(lean)-y*m.cos(lean), x*m.cos(lean)+y*m.sin(lean)
    at = np.array(at)+z*.012
    p = [at, at+d*k*.45+e*k*.48, at+d*k*1.2, at+d*k*.45-e*k*.48, at+d*k*.5+z*k*.18]
    f = np.array([[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]])
    if np.cross(np.subtract(p[1], p[0]), np.subtract(p[4], p[0]))@z < 0:
        f = f[:, ::-1]
    M.add(p, f, np.stack([c*.7, c, c*1.12, c, c*.86]), LEAF, np.tile(z, (5, 1)))


def ivy(M, path, count, k, tones, spread=.1, look=(0, -1, .3)):
    """Leaves that climb along a path."""
    q = np.array(path, float)
    for _ in range(count):
        t = rnd.uniform(0, len(q)-1)
        i = min(int(t), len(q)-2)
        p = q[i]*(1-t+i)+q[i+1]*(t-i)+rng.normal(size=3)*(spread, spread*.25, spread)
        vine_leaf(M, p, rnd.uniform(-1.4, 1.4), k*rnd.uniform(.75, 1.25), mix(mix(tones[0], tones[1], rnd.random()), tones[2], rnd.random()**2*.8), look)


def meadow(M, edge, rx, ry, bare, count, colours, free=(), size=.085):
    for _ in range(count):
        g, r = rnd.uniform(-m.pi, .2), rnd.uniform(.45, .96)
        x, y = rx*r*edge(g)*m.cos(g), ry*r*edge(g)*m.sin(g)
        # No flower stands before a face.
        if not bare(np.array([x]), np.array([y]))[0] and not any(abs(x-u) < k and y < v for u, v, k in free):
            M.flower((x, y, .09), rnd.choice(colours), size*rnd.uniform(.8, 1.2), stem=.1, look=(0, -.7, .7))


def steps(M, x, y, wide, count, tones, rise=.07, deep=.16, z=0.):
    """Steps towards the viewer, the highest at the back."""
    for i in range(count):
        h = rise*(count-i)
        for j in range(4):
            M.box((x+(j-1.5)*(wide+.1*i)/4, y-deep*i, z+h/2), ((wide+.1*i)/4*.98, deep*1.12, h), mix(*tones, rnd.random()), STONE, soft=.022)


def flags(M, spots, tones, r=.15):
    """Flat stones of a path."""
    for i, (x, y, k) in enumerate(spots):
        a = np.sort(rng.uniform(-.25, .25, 9)+np.arange(9)*TAU/9)
        M.plate([(x+r*k*1.25*m.cos(t), y+r*k*.56*m.sin(t)) for t in a], -.02, .045+.012*(i % 2), mix(*tones, rnd.random()), STONE, .022)


def puff(M, x, y, z, k, seed=0):
    """A small cloud."""
    for dx, dz, r in ((0, .1, .30), (.3, .03, .22), (-.3, .04, .23), (.52, -.03, .14), (-.52, -.02, .15), (.14, .25, .2), (-.14, .22, .19)):
        M.ball((x+dx*k, y+rnd.uniform(-.06, .06)*k, z+dz*k), (r*k, r*k*.8, r*k*.9), 'ffffff', (.05, 0, .10, 0), seg=20, low='e3d2ff')


# ---- Đảo Kỳ Bí ---------------------------------------------------------------------------
def fish(M, at, k, tilt):
    """A clownfish in the middle of a leap."""
    n, v = 41, 20
    u = np.linspace(-1, 1, n)
    thick = np.sqrt(np.clip(1-u*u, 0, 1))**.85*(1-.45*np.maximum(u, 0)**1.6)
    b = np.arange(v+1)*TAU/v
    P = np.stack([np.tile(u[:, None]*.52, (1, v+1)), .24*thick[:, None]*np.cos(b), .34*thick[:, None]*np.sin(b)], -1)
    c = np.tile(rgb('ff6a10'), (n, 1))
    for lo, hi in ((-.44, -.24), (.20, .38), (.74, .82)):
        c[(u > lo) & (u < hi)] = rgb('ffffff')
        c[(np.abs(u-lo) < .035) | (np.abs(u-hi) < .035)] = rgb('3a1c2e')
    C = np.tile(c[:, None], (1, v+1, 1))*(1+.16*np.sin(b))[None, :, None]
    ct, st = m.cos(tilt), m.sin(tilt)
    T = np.array([[ct, 0, st], [0, 1, 0], [-st, 0, ct]])

    def put(p):
        return np.asarray(p, float)@T.T*k+np.array(at)
    M.add(put(P.reshape(-1, 3)), sheet(n, v+1), np.clip(C.reshape(-1, 3), 0, 1), (.8, 0, .05, 0))

    def fin(line, y=0., deep=.03):
        o = np.array(line)
        mid = o.mean(0)
        k_ = len(o)
        for s in (-1, 1):
            p = [(x, y+s*.004, z) for x, z in o]+[(mid[0], y+s*deep, mid[1])]
            f = np.array([[i, (i+1) % k_, k_] for i in range(k_)])
            M.add(put(p), f if s < 0 else f[:, ::-1], np.concatenate([np.tile(rgb('ffb054'), (k_, 1)), [rgb('ff7a1e')]]), (.6, 0, .05, 0))
    fin([(.45, .03), (.66, .25), (.86, .30), (.80, .05), (.80, -.05), (.86, -.30), (.66, -.25), (.45, -.03)])
    fin([(-.28, .26), (-.1, .47), (.12, .44), (.26, .34), (.42, .36), (.40, .16), (.1, .2)])
    fin([(-.05, -.28), (.1, -.47), (.3, -.38), (.32, -.18)])
    fin([(-.16, -.02), (.06, .12), (.17, .0), (.08, -.14)], -.235)
    e = put([(-.35, -.155, .09)])[0]
    M.ball(e, np.array((.088, .05, .092))*k, 'ffffff', GLASS, seg=14)
    M.ball(e+np.array((-.008, -.03, 0))*k, np.array((.06, .035, .066))*k, '20142e', GLASS, seg=12)
    M.ball(e+np.array((-.03, -.06, .03))*k, np.array((.022, .012, .022))*k, 'ffffff', LIGHT, seg=8)


def kitten(M, x, y, z, k, fur=('ff9d4a', 'ffc58a', 'fff3e0'), turned=0.):
    """A sitting Pet with large ears."""
    main, soft, white = fur
    with M.place(x, y, z, k, turned):
        M.ball((0, .02, .26), (.25, .23, .28), main, MATT, low=soft, seg=20)
        M.ball((0, -.13, .24), (.16, .13, .2), white, MATT, seg=16)
        M.ball((0, -.03, .72), (.36, .32, .31), main, MATT, seg=24)
        M.ball((0, -.2, .63), (.24, .17, .17), white, MATT, seg=18)
        for s in (-1, 1):
            M.lathe((s*.23, .0, .9), [(.14, 0, main), (.11, .14, main), (.02, .32, main)], 14, MATT, squash=.55, turned=(0, s*.28, 0))
            M.lathe((s*.235, -.045, .92), [(.085, 0, 'ff9fb4'), (.065, .1, 'ff9fb4'), (.01, .22, 'ff9fb4')], 12, MATT, squash=.5, turned=(0, s*.28, 0))
            M.ball((s*.13, -.16, .05), (.09, .12, .07), white, MATT, seg=12)
            M.ball((s*.2, -.1, .3), (.07, .08, .13), main, MATT, (.4, 0, 0), seg=12)
        M.tube([(.16, .15, .1), (.42, .16, .16), (.5, .1, .42), (.42, .05, .58)], [.07, .11, .12, .05], main, MATT, seg=12, tip=white)
        eyes(M, 0, -.335, .71, .135, .078)
        M.ball((0, -.375, .655), (.032, .02, .022), '5a2a3a', GLASS, seg=8)


def mystery():
    """A gate of stars between the garden, the Pets and the sea."""
    S = Stage()
    M, T = S.clay, S.stone
    rx, ry = 2.1, 1.62
    pool = (0.02, -1.0, .66, .36)

    def bare(x, y):
        return (np.hypot(x, (y-.45)*1.15) < 1.02) | (((x-pool[0])/(pool[2]+.06))**2+((y-pool[1])/(pool[3]+.06))**2 < 1) | (np.abs(x-pool[0]) < .30) & (y < pool[1]) | (np.abs(x+1.42) < .36) & (np.abs(y+.48) < .30)
    edge = island(S, rx, ry, 1.45, bare)
    stone = ('bda6dc', 'eadcf2')
    # A round floor of three steps with a golden star in it
    for r, h in ((1.06, .08), (.9, .17), (.74, .26)):
        a = np.linspace(0, TAU, 49)
        with T.place(0, .45):
            T.lathe((0, 0, 0), [(r*.96, h-.01, 'c9b6de'), (0, h-.01, 'dccdea')], 48, STONE)
            blocks(T, np.stack([(r-.07)*np.cos(a), (r-.07)*.9*np.sin(a)], -1), h-.085, .085, 1, .27, stone, .15)
    # The gate
    with S.place(0, .5, 1.42):
        R0, R1 = .92, 1.16
        n = 20
        for i in range(n):
            a0, a1 = (i+.04)*TAU/n, (i+.96)*TAU/n
            b = np.linspace(a0, a1, 5)
            out = R1+(.05 if i % 2 else 0)
            slab(T, [(out*m.cos(t), out*m.sin(t)) for t in b]+[(R0*m.cos(t), R0*m.sin(t)) for t in b[::-1]], -.15, .15+(.03 if i % 2 else 0), mix(*stone, rnd.random())*rnd.uniform(.92, 1.04), STONE, .025, cells=2)
        for r, y, k in ((.90, -.16, .052), (1.045, -.19, .026), (.90, .10, .05)):
            b = np.linspace(0, TAU, 49)
            M.tube(np.stack([r*np.cos(b), np.full(49, y), r*np.sin(b)], -1), k, GILT, GOLD, seg=10, steps=1)
        for i in range(24):
            b = (i+.5)*TAU/24
            M.ball((.975*m.cos(b), -.185, .975*m.sin(b)), .022, GILT, GOLD, seg=8)
        # Signs of light in the stones
        for i in range(0, n, 2):
            b = (i+.5)*TAU/n
            if abs(m.cos(b)) < .96 and m.sin(b) < .96:
                M.star((1.1*m.cos(b), -.165, 1.1*m.sin(b)), .05, '9ff0ff', (.3, 0, 1, 0), roll=b)
        # The whirl of stars
        nr, na = 90, 300
        r, a = np.meshgrid(np.linspace(0, 1, nr), np.arange(na+1)*TAU/na, indexing='ij')
        wind = a+5.2*r**.7
        arm = .5+.5*np.cos(2*wind)
        fine = .5+.5*np.cos(5*wind+6*r)
        c = mix('2a0f86', '6a2ff0', np.clip(arm*.9+.1*fine, 0, 1))
        c = c*(1-smooth(.55, 1, arm*.8+fine*.2)[..., None]*.9)+mix('ff5fd0', '39c8ff', smooth(.25, .85, r))*(smooth(.55, 1, arm*.8+fine*.2)*.9)[..., None]
        heart = np.exp(-(r/.20)**2)[..., None]
        c = c*(1-heart)+rgb('fff2ff')*heart
        rim = np.exp(-((1-r)/.07)**2)[..., None]*.75
        c = c*(1-rim)+rgb('7fe6ff')*rim
        P = np.stack([.9*r*np.cos(a), .10*(1-r)-.02, .9*r*np.sin(a)], -1)
        M.add(P.reshape(-1, 3), sheet(nr, na+1)[:, ::1], c.reshape(-1, 3), (.2, 0, .78, 0), np.tile((0, -1., 0), (P.size//3, 1)))
        for _ in range(46):
            t, q = rnd.uniform(0, TAU), rnd.uniform(.2, .84)
            M.star((q*m.cos(t), -.07, q*m.sin(t)), rnd.choice((.02, .028, .05)), 'ffffff', (.2, 0, 1, 0), thin=.3)
        # Four jewels on the ring, a great one on top
        for t, k in ((m.pi/2, 1.55), (0, .95), (m.pi, .95)):
            at = np.array((1.05*m.cos(t), -.2, 1.05*m.sin(t)+(.1 if k > 1 else 0)))
            M.star(at, .30*k, GILT, GOLD, thin=.42, deep=.3)
            M.star(at+(0, -.055*k, 0), .2*k, 'c98416', GOLD, thin=.5, deep=.22)
            jewel(S, at+(0, -.1*k, 0), .125*k)
        ivy(M, [(-1.18, -.16, -.75), (-1.22, -.16, -.2), (-1.12, -.16, .35)], 90, .1, GREEN, .07)
        ivy(M, [(1.18, -.16, -.8), (1.2, -.16, -.45)], 46, .1, GREEN, .07)
        ivy(M, [(-.62, -.16, 1.02), (-.3, -.17, 1.16)], 34, .09, GREEN, .05)
    # The garden: a bed of carrots, pumpkins and a windmill
    with S.place(-1.42, -.48, 0, 1, .16):
        for y in (-.24, .24):
            M.box((0, y, .08), (.78, .06, .17), OAK, WOOD, soft=.02)
        for s in (-1, 1):
            M.box((s*.38, 0, .08), (.06, .5, .17), OAK, WOOD, soft=.02)
        M.box((0, 0, .07), (.72, .44, .14), '6a3d38', MATT, soft=.02, cell=.1)
        for i in range(3):
            for j in range(2):
                carrot(M, -.24+.24*i, -.1+.2*j, .13, .9)
    pumpkin(M, -1.02, -.78, .0, .15)
    windmill(S, -1.62, .22, 0, .86)
    # The Pets: a house like a mushroom with ears, a kitten and an egg
    with S.place(1.5, .28, 0, .78, -.25):
        M.lathe((0, 0, 0), [(.46, -.02, 'f5d9d0'), (.5, .1, IVORY), (.46, .5, IVORY), (.42, .62, 'f2cdd6')], 28, MATT)
        M.lathe((0, 0, 0), [(.3, .5, 'c93d6c'), (.72, .46, 'd94c7c'), (.80, .56, 'ff7fa6'), (.74, .78, 'ff7fa6'), (.54, 1.02, 'ff9dbb'), (.26, 1.16, 'ffb6cc'), (.0, 1.2, 'ffb6cc')], 32, TILE, crease=-.2)
        for s in (-1, 1):
            M.lathe((s*.42, 0, .94), [(.2, 0, 'ff7fa6'), (.15, .18, 'ff7fa6'), (.02, .4, 'ff9dbb')], 16, TILE, squash=.6, turned=(0, s*.3, 0))
            M.lathe((s*.42, -.07, .96), [(.12, 0, 'ffd9e2'), (.09, .12, 'ffd9e2'), (.01, .27, 'ffd9e2')], 14, MATT, squash=.5, turned=(0, s*.3, 0))
        for x, z, r in ((-.34, .74, .1), (.3, .8, .085), (-.02, .98, .09), (.55, .66, .07), (-.58, .62, .06)):
            d = unit(np.array((x, -.62, z-.45)))
            M.ball((x, -m.sqrt(max(.01, .60-x*x-(z-.52)**2*1.5))*.96, z), (r, r*.5, r*.85), 'fff3f0', MATT, (-.5, 0, d[0]), seg=14)
        slab(M, arch(.36, .5), 0, .5, OAK, WOOD, .03)
        slab(M, arch(.28, .44), 0, .515, '4a2438', MATT, .03)
    kitten(M, 1.3, -.62, .02, .82, turned=-.1)
    with M.place(1.82, -.42, .02, .6):
        M.lathe((0, 0, 0), [(.28, 0, 'c98a4b'), (.34, .1, 'e0a964'), (.3, .16, 'c98a4b')], 18, WOOD)
        M.ball((0, 0, .36), (.24, .24, .32), 'bff2ea', TILE, seg=20, low='8fdcdc')
        for x, z in ((-.1, .42), (.08, .52), (.12, .3), (-.03, .28)):
            M.ball((x, -.215, z), (.045, .03, .05), 'ff9fb8', TILE, seg=10)
    # The sea: a pool with coral, a fish that leaps and a fall over the rim
    px, py, pa, pb = pool
    b = np.arange(40)*TAU/40
    rows = [np.stack([px+pa*q*np.cos(b), py+pb*q*np.sin(b), np.full(40, .035)], -1) for q in (1, .8, .55, .3, .02)]
    S.water.add(np.concatenate(rows), sheet(5, 40, True), np.concatenate([np.tile(rgb(c), (40, 1)) for c in ('a8f6f0', '3fd6e6', '1fb0e6', '1590dc', '1590dc')]), (.95, 0, .16, 0), np.tile((0, 0, 1.), (200, 1)))
    for i, g in enumerate(np.linspace(-1.12, 4.26, 21)):
        k = rnd.uniform(.07, .115)
        T.ball((px+(pa+.05)*m.cos(g), py+(pb+.05)*m.sin(g), .045), (k*1.25, k, k*.85), mix('cdbbe2', 'f3e6ee', rnd.random()), STONE, (0, 0, rnd.uniform(0, 3)), low='9a86b8', seg=10, square=.82)
    fall(S, px, py-pb*.72, .05, 1.32, .46, .36)
    for x, y, c, t in ((-.5, -.78, 'ff6f8e', 'ffd0d8'), (.56, -.82, 'ffa13f', 'ffe2a0')):
        for i in range(6):
            g = i*TAU/6
            M.tube([(px+x, y, .02), (px+x+.05*m.cos(g), y+.04*m.sin(g), .16), (px+x+.13*m.cos(g), y+.09*m.sin(g), .32+.05*(i % 2))], [.042, .036, .03], c, MATT, seg=8, tip=t)
            M.ball((px+x+.13*m.cos(g), y+.09*m.sin(g), .32+.05*(i % 2)), .034, t, MATT, seg=8)
    fish(M, (px+.02, py+.08, .56), .74, .5)
    for i in range(9):
        g = i*TAU/9
        S.water.ball((px+.24+.16*m.cos(g), py-.02+.1*m.sin(g), .09+.05*(i % 3)), (.02, .02, .045), 'e6fdff', (.95, 0, .3, 0), seg=8)
    M.ball((px+.25, py-.02, .035), (.2, .12, .025), 'f2ffff', (.6, 0, .3, 0), seg=16)
    crystals(S, -.66, -1.28, .0, .5, AQUA, 5)
    crystals(S, .78, -1.24, .0, .46, PINK, 5)
    for x, y, k, t, p in ((-1.86, -.02, .7, GREEN, None), (1.95, -.02, .6, LIME, 'ffffff'), (-.72, -.62, .5, LIME, 'ffe066'), (.72, -.55, .5, GREEN, 'ff8fb8')):
        bush(S, x, y, 0, k, t, p)
    tree(S, .98, 1.12, 0, .95, BLOSSOM, 3000)
    tree(S, -1.0, 1.15, 0, .9, LILAC, 2600)
    meadow(M, edge, rx, ry, bare, 46, ('ffffff', 'ffe066', 'ff9fc4', 'c9a6ff'), [(1.3, -.62, .3)])
    for s in (-1, 1):
        puff(M, s*1.62, -.75, -1.02, .74)
    return S


def jewel(S, at, r, tones=AQUA):
    """A cut stone that faces the viewer."""
    k = 8
    b = np.arange(k)*TAU/k+TAU/16
    p = np.concatenate([np.stack([q*r*np.cos(b), np.full(k, -y), q*r*np.sin(b)], -1) for q, y in ((1, 0), (.62, r*.5))]+[[(0, -r*.5, 0)]])+at
    f = np.concatenate([sheet(2, k, True), [[k+i, k+(i+1) % k, 2*k] for i in range(k)]])
    c = np.array([mix(tones[0], tones[2], .15+.7*(i*5 % 8)/8) for i in range(len(f))])
    facets(S.gem, p, f, c, (.95, 0, .26, 0))


def carrot(M, x, y, z, k):
    with M.place(x, y, z, k):
        M.lathe((0, 0, 0), [(.07, -.06, 'f0641c'), (.1, .02, 'ff8a2e'), (.07, .07, 'ff8a2e'), (.0, .085, 'd2601c')], 12, TILE)
        for i in range(6):
            g = i*TAU/6
            M.tube([(0, 0, .06), (.05*m.cos(g), .05*m.sin(g), .18), (.13*m.cos(g), .13*m.sin(g), .26)], [.016, .03, .012], '3f9a3c', LEAF, seg=6, tip='a8e05a')


def pumpkin(M, x, y, z, r, face=False):
    seg = 48
    rows = [(r*1.15*m.cos(h), r*.86*(m.sin(h)+1), mix('e0561a', 'ffa53c', (m.sin(h)+1)/2)) for h in np.linspace(-1.5, 1.5, 13)]
    M.lathe((x, y, z), rows, seg, (.6, 0, .03, 0), wave=lambda a, z_: -.13*np.abs(np.cos(a*4))**6, crease=-1)
    M.tube([(x, y, z+r*1.62), (x+r*.05, y, z+r*1.95), (x+r*.28, y-.02, z+r*2.15)], [r*.17, r*.13, r*.12], '4d8f35', WOOD, seg=8)
    for s in (-1, 1):
        vine_leaf(M, (x+s*r*.15, y-r*.3, z+r*1.72), s*1.2, r*.75, mix(GREEN[1], GREEN[2], .4), (0, -.5, .8))
    if face:
        eyes(M, x, y-r*1.1, z+r*.95, r*.36, r*.22)


def windmill(S, x, y, z, k):
    M = S.clay
    with S.place(x, y, z, k, .22):
        S.stone.lathe((0, 0, 0), [(.52, -.02, 'cbb9d8'), (.54, .12, 'e2d4e6'), (.47, .16, 'e2d4e6')], 24, STONE)
        M.lathe((0, 0, 0), [(.45, .12, IVORY), (.40, .6, IVORY), (.33, 1.2, IVORY), (.32, 1.3, CREAM)], 28, MATT)
        for h, r in ((.5, .425), (1.24, .345)):
            M.lathe((0, 0, h), [(r, -.035, OAK), (r+.02, 0, OAK), (r, .035, OAK)], 28, WOOD)
        slab(M, arch(.28, .42), .3, .47, OAK, WOOD, .02)
        slab(M, arch(.2, .36), .3, .485, '8a4a28', WOOD, .02)
        window(S, 0, -.36, .74, .15, .22)
        with S.place(0, 0, 1.26):
            cone(S, .46, .66, CORAL, 5, lift=.045, ring=13)
        M.lathe((0, -.3, 1.36), [(.06, 0, OAK), (.06, .26, OAK), (.09, .27, GILT), (.0, .36, GILT)], 14, WOOD, turned=(m.pi/2, 0, 0))
        for i in range(4):
            b = i*TAU/4+.35
            d, e = np.array((m.cos(b), 0, m.sin(b))), np.array((-m.sin(b), 0, m.cos(b)))
            o = np.array((0, -.58, 1.36))
            M.tube([o, o+d*.92], .028, OAK, WOOD, seg=6)
            M.add([o+d*.2+e*.02, o+d*.9+e*.02, o+d*.9+e*.26, o+d*.2+e*.2], [[0, 1, 2], [0, 2, 3]], 'fff4dc', CLOTH[:3]+(.3,), np.tile((0, -1., 0), (4, 1)))
            for t in (.2, .375, .55, .725, .9):
                M.tube([o+d*t, o+d*t+e*.27], .014, OAK, WOOD, seg=5)
            M.tube([o+d*.2+e*.25, o+d*.9+e*.27], .014, OAK, WOOD, seg=5)


def fall(S, x, y, z, drop, wide, out):
    """Water over the rim: bright threads that part and end in mist."""
    n, k = 30, 33
    t, q = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, k), indexing='ij')
    fore = out*np.minimum(1, t*4.5)**.8+.04*t
    down = np.maximum(0, t-.16)**1.25*1.24
    strand = np.sin(q*13+.7*np.sin(t*6))*.5+np.sin(q*29+t*3)*.3
    P = np.stack([x+q*wide*.5*(1+.16*t), y-fore-.05*(1-q*q)-.022*strand, z-drop*down-.01*t], -1)
    c = mix('36b8f4', 'd8fbff', np.clip(.35+.55*strand+.5*smooth(.55, 1, t)+.35*np.abs(q)**4, 0, 1))
    clear = np.clip(smooth(.72, 1.0, t+.12*strand)*1.05+.35*smooth(.9, 1, np.abs(q)), 0, 1)
    M = S.water
    size = M.size
    M.add(P.reshape(-1, 3), sheet(n, k), c.reshape(-1, 3), (.9, 0, .2, 0))
    M.s[-1][:, 3] = clear.ravel()
    assert M.size == size+n*k
    puff(S.clay, x, y-out-.06, z-drop*.97, .5)


# ---- Tổ Ấm -------------------------------------------------------------------------------
def heart(k=1., n=28):
    t = np.linspace(0, TAU, n, endpoint=False)
    return [(k*.0625*16*m.sin(v)**3*.5, k*.0625*(13*m.cos(v)-5*m.cos(2*v)-2*m.cos(3*v)-m.cos(4*v))*.5) for v in t][::-1]


def nest():
    """A warm house under a great rose roof, with a tower, flowers and a tree in bloom."""
    S = Stage()
    M, T = S.clay, S.stone
    rx, ry = 2.1, 1.62
    way = [(.10, -.78, 1.15), (.02, -1.02, 1.2), (-.06, -1.26, 1.25), (-.02, -1.48, 1.2)]

    def bare(x, y):
        path = np.zeros_like(x, bool)
        for px, py, k in way:
            path |= np.hypot((x-px)/1.3, y-py) < .17
        return path | (np.abs(x-.05) < 1.25) & (y > -.42) & (y < 1.1)
    edge = island(S, rx, ry, 1.4, bare, PINK)
    stone = ('d8c6dc', 'f6eaf0')
    wall = 'fff1da'
    # The foot of the house, of single stones
    blocks(T, [(-1.02, -.30), (1.02, -.30), (1.02, .98), (-1.02, .98), (-1.02, -.30)], 0, .17, 2, .2, stone, .12)
    M.box((0, .34, .08), (2.0, 1.24, .16), 'c6b2c8', STONE, soft=.02)
    # The long house, its ridge from side to side
    with S.place(0, .42, .16):
        M.box((0, 0, .5), (1.94, 1.02, 1.0), wall, MATT, soft=.03, cell=.14, low='f0d2c2')
        for x in (-.95, .95):
            M.box((x, -.5, .5), (.1, .1, 1.0), OAK, WOOD, soft=.02)
        M.box((0, -.515, .98), (1.94, .07, .09), OAK, WOOD, soft=.02)
        with S.place(0, 0, .98):
            gable(S, 1.94, 1.02, 1.12, ROSE, 7, .2, wall=wall)
    # The front of the house, its gable towards the viewer
    with S.place(.05, -.10, .16):
        M.box((0, .2, .58), (.98, .74, 1.16), wall, MATT, soft=.03, cell=.14, low='f0d2c2')
        for x in (-.47, .47):
            M.box((x, -.16, .58), (.09, .09, 1.16), OAK, WOOD, soft=.02)
        M.box((0, -.175, 1.14), (1.02, .07, .09), OAK, WOOD, soft=.02)
        with S.place(0, .26, 1.14, 1, m.pi/2):
            gable(S, .84, .98, .98, ROSE, 6, .17, wall=wall)
        # A heart of glass under the roof
        with S.place(0, -.16, 1.53):
            slab(M, heart(.50), 0, .05, GILT, GOLD, .02)
            slab(M, heart(.37), 0, .075, 'ff6f93', (.9, 0, .55, 0), .03, cells=3)
        for x in (-.32, .32):
            window(S, x, -.17, .76, .17, .28)
        # The door under its own small roof
        slab(M, arch(.44, .62), .1, .22, IVORY, WOOD, .03)
        slab(M, arch(.34, .56), .1, .245, TEAL[1], TILE, .025)
        for x in (-.085, 0, .085):
            M.box((x, -.245, .24), (.012, .012, .44), TEAL[0], WOOD, soft=.004)
        with S.place(0, -.25, .38):
            slab(M, heart(.17), 0, .02, 'ffd76a', (.5, 0, .7, 0), .012, cells=2)
        M.ball((.11, -.265, .25), .024, GILT, GOLD, seg=10)
        for s in (-1, 1):
            M.lathe((s*.31, -.42, 0), [(.06, 0, IVORY), (.045, .04, IVORY), (.035, .1, IVORY), (.035, .55, IVORY), (.06, .6, IVORY)], 12, WOOD)
        with S.place(0, -.27, .60, 1, m.pi/2):
            gable(S, .36, .62, .36, ROSE, 3, .08, sag=.08, bow=.0, wall=wall, wide=.15)
    steps(T, .05, -.52, .52, 2, stone, .085, .17)
    flags(T, way, stone, .2)
    # Windows of the long house
    for x in (-.70, .80):
        window(S, x, -.10, .44, .26, .42, shutters=TEAL[1], box=('ff6f8e', 'ffffff', 'ffd75e'))
    # The round tower with its own pointed roof
    with S.place(1.16, .06, 0):
        round_tower(T, .40, .30, 2, .21, stone)
        M.lathe((0, 0, 0), [(.385, .28, 'f0d2c2'), (.385, .5, wall), (.38, 1.72, wall), (.42, 1.78, OAK), (.42, 1.84, OAK), (.38, 1.86, OAK)], 32, MATT)
        M.lathe((0, 0, 1.0), [(.39, -.03, OAK), (.405, 0, OAK), (.39, .03, OAK)], 32, WOOD)
        for g in (-m.pi/2-.55, -m.pi/2+.55):
            window(S, .385*m.cos(g), .385*m.sin(g), 1.2, .17, .36, g+m.pi/2)
        window(S, .0, -.385, .46, .2, .36, box=('ffffff', 'ff9fc4'))
        with S.place(0, 0, 1.80):
            cone(S, .60, .96, TEAL, 7, lift=.05, ring=15)
        with S.place(0, 0, 2.97):
            slab(M, heart(.34), -.03, .03, GILT, GOLD, .015)
    # A chimney that breathes out hearts
    with S.place(-.62, .42, 1.95):
        blocks(T, [(-.13, -.13), (.13, -.13), (.13, .13), (-.13, .13), (-.13, -.13)], 0, .62, 4, .14, ('e0907e', 'f6bca4'), .08)
        T.box((0, 0, .65), (.36, .36, .08), IVORY, STONE, soft=.02)
    for x, z, k in ((-.60, 2.84, .22), (-.76, 3.10, .30)):
        with S.place(x, .4, z):
            slab(M, heart(k), -.05, .05, 'ffe6f0', (.2, 0, .32, 0), .04, cells=3)
    # Roses climb up the corner
    path = [(-.98, -.2, .1), (-.96, -.2, .7), (-.86, -.24, 1.1), (-.5, -.32, 1.2)]
    ivy(M, path, 120, .09, GREEN, .08)
    for _ in range(26):
        t = rnd.uniform(0, 3)
        i = min(int(t), 2)
        p = np.array(path[i])*(1-t+i)+np.array(path[i+1])*(t-i)+rng.normal(size=3)*(.08, .02, .08)
        rose(M, p+(0, -.07, 0), rnd.uniform(.05, .075), rnd.choice(('ff4f7e', 'ff86a8', 'ffd0de')))
    # The garden
    tree(S, -1.52, .42, 0, 1.28, BLOSSOM, 4600, .06)
    tree(S, 1.72, .86, 0, .9, LIME, 2400)
    for x, y, k, t, p in ((-.56, -.58, .62, GREEN, 'ff7f9f'), (.70, -.56, .60, LIME, 'ffffff'), (-.98, -.54, .6, BLOSSOM, 'ffffff'), (1.14, -.58, .55, LILAC, 'ffe38a'), (-1.84, -.16, .6, GREEN, 'ffe066'), (1.82, -.06, .6, GREEN, 'ff8fb8')):
        bush(S, x, y, 0, k, t, p)
    fence(M, edge, rx, ry, [(-2.72, -1.92), (-1.24, -.42)])
    lantern(S, -1.42, -.74, 0, .95, 1)
    # The post box, and the cat of the house
    with S.place(.56, -1.16, 0, 1, .0):
        M.box((0, 0, .17), (.06, .06, .36), IVORY, WOOD, soft=.015)
        M.lathe((0, .13, .42), [(.0, 0, 'f2647f'), (.11, 0, 'f2647f'), (.11, .28, 'f2647f'), (.085, .285, 'ffaaa6'), (0, .29, 'ffaaa6')], 20, TILE, turned=(m.pi/2, 0, 0))
        with S.place(0, -.165, .42):
            slab(M, heart(.12), 0, .02, 'fff6e8', MATT, .01)
        M.box((.13, -.02, .5), (.02, .03, .14), GILT, GOLD, soft=.006)
    kitten(M, 1.28, -.98, .02, .62, ('b9a6e8', 'd6caf6', 'ffffff'), -.2)
    meadow(M, edge, rx, ry, bare, 56, ('ffffff', 'ffe066', 'ff9fc4', 'ff7f9f'), [(1.28, -.9, .25)])
    for s in (-1, 1):
        puff(M, s*1.58, -.75, -1.0, .76)
    return S


def rose(M, at, r, c):
    M.ball(at, (r, r*.7, r), rgb(c)*.8, TILE, seg=10, low=rgb(c)*.55)
    for i in range(5):
        a = i*TAU/5+rnd.random()
        M.ball(np.array(at)+(r*.5*m.cos(a), -r*.35, r*.5*m.sin(a)), (r*.55, r*.4, r*.55), c, TILE, seg=8, low=rgb(c)*.7)
    M.ball(np.array(at)+(0, -r*.7, 0), r*.34, rgb(c)*.72, TILE, seg=8)


def fence(M, edge, rx, ry, parts, c=IVORY, r=.93, tall=.27, wood=WOOD):
    """White pickets along the rim, between two angles."""
    for g0, g1 in parts:
        n = round(abs(g1-g0)*rx/.125)
        g = np.linspace(g0, g1, n+1)
        p = np.stack([rx*r*edge(g)*np.cos(g), ry*r*edge(g)*np.sin(g)], -1)
        for h in (.10, .2):
            M.tube(np.column_stack([p, np.full(n+1, h)]), .02, c, wood, seg=6, steps=1)
        for i in range(n+1):
            d = p[min(i+1, n)]-p[max(i-1, 0)]
            with M.place(*p[i], 0, 1, m.atan2(d[1], d[0])):
                slab(M, [(-.036, 0), (.036, 0), (.036, tall-.05), (0, tall), (-.036, tall-.05)], -.016, .034, c, wood, .01)


# ---- Vườn Hộ Vệ --------------------------------------------------------------------------
def sunflower(M, x, y, z, k, turned=0.):
    """The plant that keeps watch."""
    with M.place(x, y, z, k, turned):
        M.tube([(0, .05, 0), (.05, .06, .3), (-.02, .06, .62), (0, .02, .84)], [.055, .05, .045, .05], '3f9a3c', LEAF[:3]+(0,), seg=10, tip='7ccc48')
        for s in (-1, 1):
            for h, q in ((.18, 1), (.42, .8)):
                at = np.array((0, .03, h))
                e = np.array((s*.34*q, -.05, .16*q))
                u = np.array((-e[2]*s, 0, e[0]*s))/np.linalg.norm(e)*.11*q
                M.add([at, at+e*.5+u, at+e, at+e*.5-u, at+e*.5+(0, -.02, 0)], [[0, 4, 1], [1, 4, 2], [2, 4, 3], [3, 4, 0]] if s < 0 else [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], mix(GREEN[1], GREEN[2], np.array((.0, .5, .8, .5, .2))), LEAF, np.tile((0, -1., .3), (5, 1)))
        with M.place(0, -.02, 1.0, 1, 0, -.1):
            for ring, n, c, r in ((.0, 15, 'ffae12', .46), (.035, 15, 'ffdc2e', .42)):
                for i in range(n):
                    b = (i+(.5 if ring else 0))*TAU/n
                    d, e = np.array((m.cos(b), 0, m.sin(b))), np.array((-m.sin(b), 0, m.cos(b)))
                    f = np.array((0, -1., 0))
                    o = d*.2-f*(.03-ring)
                    p = [o-e*.04, o+e*.04, o+d*(r-.2)*.6+e*.078+f*.03, o+d*(r-.2)+f*.0, o+d*(r-.2)*.6-e*.078+f*.03, o+d*(r-.2)*.5+f*.055]
                    M.add(p, [[0, 5, 1], [1, 5, 2], [2, 5, 3], [3, 5, 4], [4, 5, 0]], mix(rgb(c)*(1, .72, .6), c, np.array((0, 0, .8, 1, .8, .9))), LEAF, np.tile((0, -1., .2), (6, 1)))
            M.ball((0, -.03, 0), (.265, .12, .265), 'a85a24', MATT, seg=26, low='7a3a18')
            M.tube([(.265*m.cos(b), -.05, .265*m.sin(b)) for b in np.linspace(0, TAU, 25)], .026, '7a3a18', MATT, seg=8, steps=1)
            eyes(M, 0, -.14, .03, .095, .062, blush='ff8060')


def foe(M, x, y, z, k, turned=0.):
    """A small guest who would like to get in."""
    with M.place(x, y, z, k, turned):
        M.ball((0, 0, .32), (.38, .32, .36), '9a5cf0', (.5, 0, .04, 0), seg=26, low='5f2cc0')
        for s in (-1, 1):
            M.tube([(s*.17, 0, .6), (s*.26, 0, .76), (s*.2, 0, .9)], [.07, .05, .012], 'ffd88a', TILE, seg=10)
            M.ball((s*.2, -.1, .03), (.13, .16, .08), '6f38d0', MATT, seg=14)
            M.ball((s*.37, -.1, .34), (.09, .1, .14), '8a4ce6', MATT, seg=12)
            M.tube([(s*.25, -.27, .56), (s*.13, -.31, .5), (s*.06, -.315, .47)], [.022, .026, .018], '2f1458', MATT, seg=6)
            M.add([(s*.10-.03, -.35, .215), (s*.10+.03, -.35, .215), (s*.10, -.36, .15)], [[0, 2, 1]], 'ffffff', TILE, np.tile((0, -1., 0), (3, 1)))
        eyes(M, 0, -.29, .4, .13, .085, blush='ff7fc0')


def guard():
    """A fort of old stone under roofs of leaves. A golden shield hangs over its gate and sunflowers keep watch."""
    S = Stage()
    M, T = S.clay, S.stone
    rx, ry = 2.1, 1.62
    way = [(0, -.72, 1.2), (.05, -.94, 1.25), (-.03, -1.17, 1.3), (.02, -1.42, 1.3)]

    def bare(x, y):
        path = np.zeros_like(x, bool)
        for px, py, k in way:
            path |= np.hypot((x-px)/1.3, y-py) < .19
        return path | (np.abs(x) < 1.6) & (y > -.45) & (y < .9)
    edge = island(S, rx, ry, 1.4, bare, AQUA, ('2f8a36', '66bf3c', 'd0f06a'))
    stone = ('b3a2c4', 'eadfe6')
    # The great tree behind the wall
    with S.place(0, .78):
        M.tube([(0, 0, 0), (.05, 0, .8), (0, 0, 1.5)], [.28, .2, .18], BARK, WOOD, seg=12)
        crown(M, [((0, 0, 2.15), (.86, .6, .62)), ((-.72, 0, 1.78), (.58, .5, .48)), ((.72, 0, 1.78), (.58, .5, .48)), ((.34, -.1, 2.46), (.5, .42, .4)), ((-.36, -.1, 2.42), (.5, .42, .4))], LIME, 5200, .105)
    for s in (-1, 1):
        tree(S, s*1.72, .62, 0, .98, GREEN, 2600)
    # The wall with its gate
    gate = .44
    M.box((0, .1, .5), (1.7, .2, .96), rgb(stone[0])*.5, MATT, soft=.02)

    def hole(a, z):
        x = a-.95
        return abs(x) < gate-.02 and z < .62 or np.hypot(x, z-.58) < gate-.02
    blocks(T, [(-.95, 0), (.95, 0)], 0, 1.2, 7, .235, stone, .28, hole)
    for x in np.linspace(-.72, .72, 5):
        T.box((x, 0, 1.31), (.2, .3, .2), mix(*stone, rnd.random()), STONE, soft=.03)
    T.box((0, 0, 1.2), (1.9, .34, .06), stone[1], STONE, soft=.02)
    for i in range(9):
        g0, g1 = (i+.04)*m.pi/9, (i+.96)*m.pi/9
        b = np.linspace(g0, g1, 4)
        slab(T, [((gate+.13)*m.cos(t), .55+(gate+.13)*m.sin(t)) for t in b]+[((gate-.03)*m.cos(t), .55+(gate-.03)*m.sin(t)) for t in b[::-1]], -.1, .22+(.02 if i % 2 else 0), mix(*stone, rnd.uniform(.3, 1)), STONE, .02, cells=1)
    for s in (-1, 1):
        for i in range(3):
            T.box((s*(gate+.06), -.06, .09+.185*i), (.17, .32, .175), mix(*stone, rnd.uniform(.3, 1)), STONE, soft=.025)
    # Two leaves of oak with golden bands
    slab(M, arch(gate*2-.08, .96, base=.0), -.1, .10, '5d3322', WOOD, .02)
    for i in range(8):
        x = -.35+i*.1
        h = .54+m.sqrt(max(0, .40**2-x*x))
        M.box((x, -.11, h/2), (.092, .05, h), mix('a05a2c', 'd98c4a', rnd.random()), WOOD, soft=.014)
    for h in (.2, .62):
        M.box((0, -.145, h), (.78, .025, .06), GILT, GOLD, soft=.01)
        for i in range(7):
            M.ball((-.33+i*.11, -.16, h), .017, 'ffe08a', GOLD, seg=8)
    M.box((0, -.14, .46), (.02, .03, .9), '4a2818', WOOD, soft=.006)
    for s in (-1, 1):
        M.tube([(s*.1+.055*m.cos(b), -.17, .42+.055*m.sin(b)) for b in np.linspace(0, TAU, 13)], .014, GILT, GOLD, seg=8, steps=1)
    steps(T, 0, -.3, .9, 2, stone, .06, .17)
    flags(T, way, stone, .2)
    # The towers
    for s in (-1, 1):
        with S.place(s*1.16, .0):
            round_tower(T, .42, .16, 1, .25, stone, .2)
            round_tower(T, .36, 1.42, 8, .22, stone)
            with S.place(0, 0, 1.42):
                round_tower(T, .43, .15, 1, .2, (stone[1], 'fff4ec'), .15)
                for i in range(9):
                    b = i*TAU/9+.17
                    T.box((.43*m.cos(b), .43*m.sin(b), .22), (.15, .17, .17), mix(*stone, rnd.uniform(.4, 1)), STONE, (0, 0, b+m.pi/2), soft=.025)
                M.lathe((0, 0, 0), [(.3, .1, rgb(stone[0])*.6), (.3, .42, rgb(stone[0])*.6)], 18, MATT)
            with S.place(0, 0, 1.76):
                cone(S, .66, 1.0, LEAVES, 6, 'leaf', lift=.07, ring=12, drop=1.1)
            window(S, 0, -.37, .86, .17, .32, frame=stone[1])
            # A green banner
            with S.place(0, -.43, .68):
                o = [(-.14, 0), (-.14, -.44), (0, -.34), (.14, -.44), (.14, 0)][::1]
                slab(M, o[::1], -.01, .02, '1f9a5c', CLOTH[:3]+(0,), .012)
                slab(M, [(x*.74, z*.84-.015) for x, z in o], .0, .027, '34c47a', CLOTH[:3]+(0,), .01)
                M.box((0, -.02, .01), (.36, .05, .045), GILT, GOLD, soft=.012)
                sprout(M, 0, -.032, -.2, .15, GILT, GOLD)
    ivy(M, [(-.86, -.17, .05), (-.8, -.17, .6), (-.66, -.17, 1.1)], 90, .1, GREEN, .07)
    ivy(M, [(.84, -.17, .05), (.8, -.17, .7)], 60, .1, GREEN, .06)
    ivy(M, [(1.38, -.34, .05), (1.4, -.3, .7), (1.3, -.36, 1.2)], 60, .1, GREEN, .06)
    # The golden shield
    with S.place(0, -.26, 1.66, 1.42):
        o = np.array([(0, -.46), (.17, -.33), (.3, -.13), (.345, .1), (.33, .3), (.16, .31), (0, .385), (-.16, .31), (-.33, .3), (-.345, .1), (-.3, -.13), (-.17, -.33)])
        slab(M, o, -.03, .05, 'e8982a', GOLD, .03, cells=2)
        slab(M, o*.84, 0, .085, '1c8f5a', (.85, .3, .02, 0), .03, cells=3)
        slab(M, o*.62+(0, .005), 0, .105, '3fd08a', (.85, .2, .10, 0), .03, cells=3)
        sprout(M, 0, -.125, -.03, .42, 'ffe27a', GOLD)
        for x, z in o[[3, 4, 6, 8, 9, 0]]:
            M.ball((x*.93, -.06, z*.93), .027, 'ffe9a0', GOLD, seg=10)
    # Those who keep watch
    sunflower(M, -1.34, -.72, 0, .98, .12)
    sunflower(M, 1.48, -.66, 0, .80, -.14)
    pumpkin(M, -.70, -.98, .0, .26, True)
    pumpkin(M, -1.16, -1.06, .0, .13)
    for i, (x, y) in enumerate(((.62, -.72), (.84, -.86), (1.02, -.62))):
        carrot(M, x, y, .03, 1.15)
    foe(M, .98, -1.16, .0, .52, .25)
    for x, y, k, t, p in ((-1.74, -.3, .66, GREEN, None), (1.84, -.28, .62, LIME, None), (-.58, -.42, .44, LIME, 'ffffff'), (.60, -.40, .42, LIME, 'ffe066')):
        bush(S, x, y, 0, k, t, p)
    fence(M, edge, rx, ry, [(-2.9, -2.22), (-.72, -.30)], 'c4793c', tall=.3)
    meadow(M, edge, rx, ry, bare, 44, ('ffffff', 'ffe066', 'ff9fc4'), [(.98, -1.1, .28), (-.7, -.9, .33)])
    for s in (-1, 1):
        puff(M, s*1.58, -.75, -1.0, .76)
    return S


def sprout(M, x, y, z, k, c, s=GOLD):
    """Two leaves on a stem, the sign of the keepers."""
    M.tube([(x, y, z-k*.42), (x, y, z-.1*k), (x+.01, y, z+k*.1)], [k*.05, k*.05, k*.04], c, s, seg=8)
    for e in (-1, 1):
        t = np.linspace(0, 1, 9)
        wide = np.sin(t*m.pi)**.8*.19*k
        line = np.stack([x+e*k*.5*t, 0*t, z-k*.06+k*.5*t**.8], -1)
        d = unit(np.gradient(line, axis=0))
        n = np.stack([-d[:, 2], 0*t, d[:, 0]], -1)
        P = np.concatenate([line+n*wide[:, None]+(0, y, 0), line+(0, y-.05*k, 0), line-n*wide[:, None]+(0, y, 0)])
        f = sheet(3, 9)
        if np.cross(P[f[4, 1]]-P[f[4, 0]], P[f[4, 2]]-P[f[4, 0]])[1] > 0:
            f = f[:, ::-1]
        M.add(P, f, c, s)


DOORS = {'mystery': mystery, 'nest': nest, 'guard': guard}
if __name__ == '__main__':
    draft, out = os.getenv('DRAFT'), Path(os.getenv('OUT', root/'public/art'))
    for name in sys.argv[1:] or DOORS:
        photograph(DOORS[name](), out/f'lobby-isle-{name}.{"png" if draft else "webp"}', 640, (1, 24) if draft else (2, 64))
