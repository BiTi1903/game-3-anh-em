"""Building blocks of the halls behind the finest outfits (halls.py), and the writer of their files.

Blender axes: z is up, the viewer stands at -y. One unit is half a player, who stands at 0,0,0.
A hall has parts. Each part is drawn in one go and may move by itself (hall-looks.js says how).
"""
from contextlib import redirect_stdout
import gzip
import io
import json
import math as m
import os
from pathlib import Path
import struct

import meshoptimizer as mo
import numpy as np

import bake
from lobby import GILT, ROCK, SOIL, lantern, rocks, tree
from shapes import CLOTH, GLASS, GOLD, LEAF, LIGHT, MATT, STONE, TAU, TILE, WOOD, Model, mix, rgb, rnd, rng, sheet, smooth, turn, unit

# A floor this smooth shows what stands on it. Water runs over an edge, a veil lets light through.
POLISH, SATIN, RUN, FLAME = (1, 0, 0, 0), (.45, 0, 0, 0), (.9, .5, .25, 0), (.2, 0, 1, .35)
CACHE = Path(os.getenv('CACHE', '/tmp/halls-cache'))
ART = Path(__file__).resolve().parents[2]/'public'/'art'


class Hall(dict):
    def __missing__(self, name):
        self[name] = Model()
        return self[name]


def noise(p, seed=0):
    """Smooth noise from 0 to 1 at places n x 3."""
    p = np.asarray(p, float)+seed*17.3
    i = np.floor(p)
    f = p-i
    f = f*f*(3-2*f)

    def h(q):
        v = np.sin(q@np.array((127.1, 311.7, 74.7)))*43758.5453
        return v-np.floor(v)
    o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (f[..., 0] if a else 1-f[..., 0])*(f[..., 1] if b else 1-f[..., 1])*(f[..., 2] if c else 1-f[..., 2])
                o = o+w*h(i+(a, b, c))
    return o


def fbm(p, seed=0, rows=4):
    p = np.asarray(p, float)
    return sum(noise(p*2**k, seed+k)*.5**(k+1) for k in range(rows))/(1-.5**rows)


# ---- Floors ---------------------------------------------------------------------------
def tile(M, outline, z, c, s=POLISH, bevel=.02, drop=.03):
    """A flat stone: its top and a narrow slope into the joint. Counter-clockwise."""
    o = np.array(outline, float)
    k, mid = len(o), o.mean(0)
    d = o-mid
    inner = mid+d*(1-bevel/np.maximum(.05, np.linalg.norm(d, axis=1, keepdims=True)))
    n = np.zeros((k, 3))
    n[:, :2], n[:, 2] = unit(d)*.75, .66
    a, b = np.arange(k), (np.arange(k)+1) % k
    M.add(np.vstack([np.column_stack([inner, np.full(k, z)]), [[*mid, z]]]), np.stack([a, b, np.full(k, k)], -1), c, s, np.tile((0, 0, 1.), (k+1, 1)))
    M.add(np.vstack([np.column_stack([inner, np.full(k, z)]), np.column_stack([o, np.full(k, z-drop)])]), np.vstack([np.stack([a, a+k, b+k], -1), np.stack([a, b+k, b], -1)]), rgb(c)*.8, SATIN, np.vstack([n, n]))


def paving(M, r0, r1, rows, tones, z=0., joint='6b6480', s=POLISH, size=.75, back=1.):
    """Rings of stones around the player. back: how far round they go, 1 is all the way."""
    M.lathe((0, 0, z-.03), [(r1, 0, joint), (r0, 0, joint), (0, 0, joint)], 48, MATT)
    for r in range(rows):
        a0, a1 = r0+(r1-r0)*(r/rows)**1.15, r0+(r1-r0)*((r+1)/rows)**1.15
        n = max(8, round(TAU*(a0+a1)/2/(size*(1+.10*r))/2)*2)
        for i in range(n):
            b0, b1 = (i+.5*(r % 2))*TAU/n, (i+1+.5*(r % 2))*TAU/n
            if back < 1 and abs(m.remainder((b0+b1)/2-m.pi/2, TAU)) > m.pi*back:
                continue
            bs = np.linspace(b0, b1, 4)
            o = [((a1-.008)*m.cos(b), (a1-.008)*m.sin(b)) for b in bs]+[((a0+.008)*m.cos(b), (a0+.008)*m.sin(b)) for b in bs[::-1]]
            tile(M, o, z+rnd.uniform(-.003, .003), mix(*tones, rnd.random())*rnd.uniform(.94, 1.05), s)


def chequer(M, half, deep, tones, z=0., size=1., s=POLISH, near=-5.):
    """Square stones turned by a quarter, in two colours."""
    M.add([(-half, near, z-.03), (half, near, z-.03), (half, deep, z-.03), (-half, deep, z-.03)], [[0, 1, 2], [0, 2, 3]], rgb(tones[1])*.4, MATT)
    r, n = size*.7071, int((half+deep)/size)+4
    for i in range(-n, n):
        for j in range(-n, n):
            x, y = (i-j)*r, (i+j)*r
            if abs(x) < half and near < y < deep:
                tile(M, [(x+r, y), (x, y+r), (x-r, y), (x, y-r)], z, rgb(tones[i % 2 ^ j % 2])*rnd.uniform(.93, 1.05), s)


def dais(M, r=1.55, h=.16, top=('f6ecff', 'dccdf2'), side='fff6e6', trim=GILT, gem='8fd8ff', heart=None, star=8):
    """The round stand of the player: its top lies at 0, the hall at -h."""
    M.lathe((0, 0, 0), [(r*1.20, -h-.02, side), (r*1.19, -h*.55, side), (r*1.17, -h*.5, trim), (r*1.15, -h*.42, trim), (r*1.10, -h*.42, side), (r*1.08, -.012, side), (r*1.05, 0, side), (r*.985, 0, side)], 72, STONE)
    M.lathe((0, 0, 0), [(r*.985, .0, trim), (r*.975, .014, trim), (r*.945, .014, trim), (r*.935, 0, trim)], 72, GOLD)
    paving(M, r*.56, r*.935, 2, top, 0, rgb(trim)*.8, size=.42)
    M.lathe((0, 0, 0), [(r*.565, 0, trim), (r*.555, .012, trim), (r*.53, .012, trim), (r*.52, 0, trim)], 64, GOLD)
    M.lathe((0, 0, 0), [(r*.52, .0, heart or top[1]), (0, 0, heart or top[1])], 48, POLISH)
    for i in range(star*2):
        a, long = i*TAU/star/2, r*(.5 if i % 2 == 0 else .3)
        for s in (-1, 1):
            q = a+s*TAU/star/4
            o = [(0, 0), (long*m.cos(a), long*m.sin(a)), (r*.13*m.cos(q), r*.13*m.sin(q))]
            M.add([(*p, .006+.012*(k == 0)) for k, p in enumerate(o if s > 0 else [o[0], o[2], o[1]])], [[0, 1, 2]], mix(trim, 'fff3cf', .5 if s > 0 else 0), GOLD)
    for i in range(16):
        a = (i+.5)*TAU/16
        M.ball((r*1.135*m.cos(a), r*1.135*m.sin(a), -h*.2), (.035, .035, .05), gem, (.95, 0, .55, 0), seg=8)


# ---- Stone and wood ---------------------------------------------------------------------
def column(M, x, y, z, h, r, c, trim=GILT, low=None, flutes=12, s=STONE, cap=1., foot=None):
    low = low or rgb(c)*.82
    foot = foot or c
    M.lathe((x, y, z), [(r*1.5, 0, foot), (r*1.5, r*.35, foot), (r*1.3, r*.45, trim), (r*1.3, r*.6, trim), (r*1.12, r*.75, foot), (r*1.05, r*.95, foot)], 20, s)
    # The flutes are cut into the shape, so the light finds them.
    seg, t = flutes*4, np.linspace(0, 1, 9)
    a = np.arange(seg+1)*TAU/seg
    cut = 1-.10*np.abs(np.sin(a*flutes/2))**.6
    rr = r*(1-.14*t)
    P = np.stack([np.outer(rr, cut*np.cos(a))+x, np.outer(rr, cut*np.sin(a))+y, np.repeat((z+r*.95+t*(h-r*2.2))[:, None], seg+1, 1)], -1).reshape(-1, 3)
    M.add(P, sheet(9, seg+1), np.repeat(mix(low, c, smooth(0, .5, t)), seg+1, 0), s)
    k = z+h-r*1.3
    M.lathe((x, y, k), [(r*.86, 0, trim), (r*1.0, r*.1, trim), (r*1.0, r*.2, trim), (r*.9, r*.3, c), (r*1.1*cap, r*.7, c), (r*1.42*cap, r*1.0, trim), (r*1.5*cap, r*1.15, trim), (r*1.5*cap, r*1.3, c), (0, r*1.3, c)], 20, s)


def band(M, outer, inner, front, back, c, s=STONE, edge=None, closed=False):
    """A flat frame between two lines (x, z), as thick as from `front` to `back`: arches, rings, tracery."""
    A, B = np.array(outer, float), np.array(inner, float)
    k = len(A)
    at = lambda q, y: np.column_stack([q[:, 0], np.full(k, y), q[:, 1]])
    strip = sheet(2, k, closed)

    def side(p, q, want, paint):
        P = np.vstack([p, q])
        f = strip
        face = np.cross(P[f[:, 1]]-P[f[:, 0]], P[f[:, 2]]-P[f[:, 0]])
        if (face*want(P[f].mean(1))).sum() < 0:
            f = f[:, ::-1]
        M.add(P, f, paint, s)
    mid = (A+B)/2
    way = (A-B).mean(0)*0

    def out(sign):
        def fn(c3):
            i = np.argmin(((c3[:, None, [0, 2]]-mid[None])**2).sum(-1), 1)
            d = (A-B)[i]
            return sign*np.column_stack([d[:, 0], 0*d[:, 0], d[:, 1]])+(way[0], 0, way[1])
        return fn
    side(at(A, front), at(B, front), lambda q: np.tile((0, -1., 0), (len(q), 1)), c)
    side(at(A, back), at(B, back), lambda q: np.tile((0, 1., 0), (len(q), 1)), c)
    side(at(A, front), at(A, back), out(1), edge if edge is not None else c)
    side(at(B, front), at(B, back), out(-1), edge if edge is not None else c)


def bow(w, h, kind='round', n=14, foot=0.):
    """The line of an opening w wide and h high, from its left foot to its right one."""
    r = w/2
    if kind == 'round':
        a = np.linspace(m.pi, 0, n)
        top = [(r*m.cos(t), h-r+r*m.sin(t)) for t in a]
    else:
        # Two arcs that meet in a point
        R = w*(.95 if kind == 'sharp' else .78)
        e = m.acos(1-r/R)
        rise = R*m.sin(e)
        left = [(-r+R-R*m.cos(t), h-rise+R*m.sin(t)) for t in np.linspace(0, e, n//2+1)]
        top = left+[(-p, q) for p, q in left[-2::-1]]
    return [(-r, foot)]+top+[(r, foot)]


def arch(M, x, y, z, w, h, t, d, c, s=STONE, kind='round', turned=0., trim=None, size=1.):
    with M.place(x, y, z, size, turned):
        a = np.array(bow(w, h, kind))
        o = np.array(bow(w+2*t, h+t*(1 if kind == 'round' else 1.25), kind))
        band(M, o, a, -d/2, d/2, c, s)
        if trim:
            i = np.array(bow(w+t*.5, h+t*.25, kind))
            band(M, i, a*(1, 1), -d/2-.04, -d/2+.02, trim, GOLD)


def wall_arch(M, x, y, z, w, h, ow, oh, d, c, s=STONE, kind='round', turned=0., trim=None, size=1., n=18, foot=0.):
    """A piece of wall with an arched opening in it."""
    a = np.array(bow(ow, oh, kind, n, foot))
    k = len(a)
    path = np.array([(-w/2, 0), (-w/2, h), (w/2, h), (w/2, 0)], float)
    far = np.array([0, h, h+w, 2*h+w])
    at = np.linspace(0, far[-1], k)
    for q in far[1:3]:
        at[np.argmin(np.abs(at-q))] = q
    o = np.stack([np.interp(at, far, path[:, i]) for i in (0, 1)], -1)
    with M.place(x, y, z, size, turned):
        band(M, o, a, -d/2, d/2, c, s)
        if trim:
            b = np.array(bow(ow+.16, oh+.08, kind, n, foot))
            band(M, b, a*(.985, 1), -d/2-.05, -d/2+.02, trim, GOLD)
        if foot:
            M.box((0, 0, foot/2), (ow, d, foot), c, s)


def cliff(M, x0, x1, y, h, tones, cuts=(), seed=3, nx=90, nz=26, top=('5fae6a', 'a8dc86'), deep=7.):
    """A wall of rock that looks at the viewer, with a green back. cuts: (x, width) where water runs."""
    x, t = np.meshgrid(np.linspace(x0, x1, nx), np.concatenate([np.linspace(0, 1, nz), np.linspace(1.03, 1.5, 8)]))
    z = h*np.minimum(t, 1)*(1+.16*np.sin(x*.55+seed)+.10*np.sin(x*1.3))
    q = np.stack([x*.55, z*.34, 0*x+seed], -1)
    rock = 1.9*fbm(q, seed)+.8*np.abs(2*fbm(q*2.7, seed+5)-1)+.16*np.floor(z*1.25+2*fbm(q, seed+2))
    gap = sum(np.exp(-((x-cx)/(w*.62))**4) for cx, w in cuts) if cuts else 0*x
    yy = y-rock+1.5*gap+.9*np.minimum(t, 1)+deep*np.maximum(0, t-1)*2
    z = z+.35*fbm(q*2, seed+7)*(t > 1)-.25*gap*(t >= .98)
    c = mix(tones[0], tones[1], smooth(.3, .9, fbm(q*1.7, seed+1)))*(.75+.35*np.minimum(t, 1))[..., None]
    moss = smooth(.52, .7, fbm(q*2.2, seed+8))*smooth(.25, .8, t)
    c = c*(1-moss[..., None]*.7)+rgb(tones[2])*moss[..., None]*.7
    g = smooth(.94, 1.0, t)[..., None]
    c = c*(1-g)+mix(*top, fbm(q*3, seed+4))*g
    f = sheet(nz+8, nx)
    P = np.stack([x, yy, z], -1).reshape(-1, 3)
    if np.cross(P[f[:, 1]]-P[f[:, 0]], P[f[:, 2]]-P[f[:, 0]])[:, 1].sum() > 0:
        f = f[:, ::-1]
    M.add(P, f, c.reshape(-1, 3), MATT)


def ring(M, at, r, wide, deep, c, s=GOLD, turned=(0, 0, 0), seg=72):
    """A flat hoop, lying unless turned."""
    M.lathe(at, [(r-wide/2, -deep/2, c), (r+wide/2, -deep/2, c), (r+wide/2, deep/2, c), (r-wide/2, deep/2, c), (r-wide/2, -deep/2, c)], seg, s, turned=turned)


def rail(M, points, h=.62, c='fff6e6', trim=GILT, top='8fb8ff', gap=.24, posts=4, s=STONE, z=0., knob=None):
    """A balustrade along points (x, y): posts, turned balusters and a hand rail."""
    p = np.array(points, float)
    step = np.linalg.norm(np.diff(p, axis=0), axis=1)
    far = np.concatenate([[0], np.cumsum(step)])
    n = max(2, round(far[-1]/gap))
    at = np.stack([np.interp(np.linspace(0, far[-1], n+1), far, p[:, i]) for i in (0, 1)], -1)
    for i, (x, y) in enumerate(at):
        if i % posts == 0 or i == n:
            w = .13
            M.box((x, y, z+h*.55), (w*2, w*2, h*1.1), c, s, soft=.025, low=rgb(c)*.78)
            M.box((x, y, z+h*1.12), (w*2.6, w*2.6, .07), trim, GOLD, soft=.02)
            (knob or (lambda M, x, y, z: M.ball((x, y, z+.13), .115, top, (.95, 0, .35, 0), seg=12)))(M, x, y, z+h*1.15)
        else:
            M.lathe((x, y, z), [(.055, 0, c), (.06, h*.1, c), (.03, h*.2, c), (.065, h*.42, c), (.03, h*.75, c), (.055, h*.86, c)], 8, s)
    for lo, hi, w in ((0, h*.1, .10), (h*.84, h*.98, .11)):
        line = np.column_stack([at, np.full(len(at), z+(lo+hi)/2)])
        M.tube(line, [w*.72]*len(line), c, s, seg=6, steps=1)


def stairs(M, x, y, z, w, n, c, rise=.16, run=.34, trim=GILT, runner=None, s=STONE):
    """Steps that go up and away from the viewer. Gives where they end."""
    for i in range(n):
        M.box((x, y+run*(i+.5), z+rise*(i+.5)-rise*.5), (w, run*1.02, rise*2), c, s, soft=.02, cell=.5, low=rgb(c)*.7)
        M.box((x, y+run*i, z+rise*(i+1)-.018), (w*.995, .035, .04), trim, GOLD, soft=.01)
        if runner:
            M.box((x, y+run*(i+.5)-.008, z+rise*(i+.5)+.008-rise*.5), (w*.45, run*1.03, rise*2), runner, CLOTH[:3]+(0,), soft=.02, cell=.4)
    return y+run*n, z+rise*n


# ---- Roofs of the east -----------------------------------------------------------------
def eaves(M, w, d, h, tone, over=.45, lift=.35, trim=GILT, ribs=None, ridge=.35):
    """A roof with turned-up corners, standing at 0. tone: dark, middle, light."""
    dark, mid, light = (rgb(t) for t in tone)
    W, D = w/2+over, d/2+over
    L = max(.02, (w-d)/2*.9+ridge*w*.2)
    rows, per = 9, 24
    edge = []
    for (x0, y0), (x1, y1) in (((-1, -1), (1, -1)), ((1, -1), (1, 1)), ((1, 1), (-1, 1)), ((-1, 1), (-1, -1))):
        for i in range(per):
            t = i/per
            edge.append((x0+(x1-x0)*t, y0+(y1-y0)*t, abs(2*t-1)))
    e = np.array(edge)
    k = len(e)
    P, C = [], []
    for r in range(rows):
        t = r/(rows-1)
        bend = t**.8
        x = e[:, 0]*(W*(1-bend)+L*bend)
        y = e[:, 1]*(D*(1-bend)+.05*bend)
        z = h*(t**1.55)+lift*(1-t)**2.2*e[:, 2]**3
        wave = .035*np.cos(np.where(np.arange(k)//per % 2 == 0, x, y)*TAU/.26)*(1-t*.4)
        P.append(np.column_stack([x, y, z+wave+.04]))
        C.append(mix(mid, light, smooth(.2, 1, t)*.55+.35*(wave/.035*.5+.5)-.1)*(.82+.18*t))
    f = sheet(rows, k, True)
    M.add(np.vstack(P), f, np.vstack(C), TILE)
    rim = P[0]
    under = np.vstack([rim-(0, 0, .0), rim*(.995, .995, 1)-(0, 0, .11)])
    M.add(under, sheet(2, k, True)[:, ::-1], trim, GOLD)
    M.add(np.vstack([rim-(0, 0, .11), np.column_stack([e[:, 0]*w*.45, e[:, 1]*d*.45, np.full(k, .04)])]), sheet(2, k, True)[:, ::-1], rgb(dark)*.8, WOOD)
    for c in range(4):
        i = c*per
        line = [p[i]+(0, 0, .05) for p in P]
        M.tube([line[0], line[2], line[4], line[6], line[8]], [.06, .06, .055, .05, .05], trim, GOLD, seg=6, steps=3)
        out = unit(np.array((rim[i][0], rim[i][1], 0)))
        M.tube([rim[i]+(0, 0, .02), rim[i]+out*.14+(0, 0, .10), rim[i]+out*.20+(0, 0, .26)], [.06, .045, .012], trim, GOLD, seg=6)
    M.tube([(-L-.08, 0, h+.18), (-L*.6, 0, h+.09), (0, 0, h+.07), (L*.6, 0, h+.09), (L+.08, 0, h+.18)], .07, trim, GOLD, seg=7)
    return h


def pagoda(M, x, y, z, w, floors, tone, wall='b8332a', k=1., turned=0., deep=1., glow='ffc46b', trim=GILT, post=None):
    with M.place(x, y, z, k, turned):
        up, size = 0, w
        M.box((0, 0, .12), (w+.9, w*deep+.9, .26), 'e9dccb', STONE, soft=.04, cell=.5)
        M.box((0, 0, .30), (w+.5, w*deep+.5, .16), 'fff3df', STONE, soft=.04, cell=.5)
        up = .36
        for f in range(floors):
            h, d = 1.05 if f == 0 else .8, size*deep
            M.box((0, 0, up+h/2), (size*.82, d*.82, h), mix(wall, 'ffb070', .1), WOOD, soft=.02, cell=.35, low=rgb(wall)*.6)
            n = 4 if size > 1.6 else 3
            for i in range(n):
                u = (i/(n-1)-.5)*size*.95
                for v in (-1, 1):
                    M.lathe((u, v*d*.475, up), [(.085, 0, trim), (.085, .06, trim), (.06, .08, post or wall), (.06, h-.08, post or wall), (.085, h-.05, trim), (.085, h, trim)], 10, WOOD)
            for v in (-1,):
                for i in range(n-1):
                    u = ((i+.5)/(n-1)-.5)*size*.95
                    wide = size*.95/(n-1)*.62
                    M.box((u, v*d*.415, up+h*.47), (wide, .03, h*.62), glow, LIGHT, soft=.01)
                    for q in (-.25, 0, .25):
                        M.box((u+q*wide, v*d*.43, up+h*.47), (.02, .02, h*.62), wall, WOOD, soft=.004)
                    M.box((u, v*d*.43, up+h*.47), (wide, .02, .025), wall, WOOD, soft=.004)
            up += h
            with M.place(0, 0, up-.04):
                eaves(M, size, d, .62 if f < floors-1 else .95, tone, .42, .34, trim)
            up += .42
            size *= .76
        M.lathe((0, 0, up+.45), [(.1, 0, trim), (.16, .08, trim), (.07, .16, trim), (.12, .28, trim), (.05, .38, trim), (.01, .75, trim)], 12, GOLD)


def torii(M, x, y, z, w, h, c='d8435f', dark='3a2350', trim=GILT, k=1., turned=0.):
    with M.place(x, y, z, k, turned):
        for s in (-1, 1):
            M.lathe((s*w/2, 0, 0), [(.30, 0, dark), (.30, .35, dark), (.22, .42, trim), (.22, .48, trim), (.2, .5, c), (.17, h*.9, c)], 20, TILE)
        for lift, wide, tall, d, col, srf in ((h*.97, w*1.52, .26, .42, c, TILE), (h*1.04, w*1.62, .13, .56, dark, TILE), (h*1.085, w*1.63, .05, .60, trim, GOLD)):
            t = np.linspace(-1, 1, 25)
            up = lift+.34*np.abs(t)**2.6*h/4
            band(M, np.column_stack([t*wide/2, up+tall/2]), np.column_stack([t*wide/2*.985, up-tall/2]), -d/2, d/2, col, srf)
        M.box((0, 0, h*.76), (w*1.22, .2, .22), c, TILE, soft=.03, cell=.3)
        M.box((0, 0, h*.87), (.34, .16, h*.2), dark, TILE, soft=.03)
        M.box((0, -.09, h*.87), (.22, .03, h*.14), trim, GOLD, soft=.02)


def stone_lantern(M, x, y, z, k=1., c='d9d2e6', glow='ffd28a', trim=None):
    with M.place(x, y, z, k):
        M.lathe((0, 0, 0), [(.30, 0, c), (.30, .1, c), (.16, .2, c), (.11, .3, c), (.10, .75, c), (.2, .88, c), (.3, .94, c), (.3, 1.02, c), (.16, 1.03, c)], 6, STONE)
        M.lathe((0, 0, 1.03), [(.17, 0, glow), (.19, .15, glow), (.17, .3, glow)], 6, LIGHT)
        for i in range(6):
            a = i*TAU/6
            M.tube([(.2*m.cos(a), .2*m.sin(a), 1.02), (.2*m.cos(a), .2*m.sin(a), 1.34)], .022, c, STONE, seg=4)
        M.lathe((0, 0, 1.33), [(.46, -.02, rgb(c)*.9), (.44, .05, c), (.2, .2, c), (.08, .3, c), (.1, .36, trim or c), (.0, .5, trim or c)], 6, STONE)


# ---- Nature -----------------------------------------------------------------------------
def mount(M, x, y, z, r, h, tones, seed=0, seg=64, rows=18, snow=None, rough=.5, sharp=1.25, squash=1.):
    """A mountain: dark foot, light ridges, snow above the line if asked."""
    a, t = np.meshgrid(np.arange(seg+1)*TAU/seg, np.linspace(0, 1, rows), indexing='xy')
    a[:, -1] = a[:, 0]
    rr = t
    q = np.stack([np.cos(a)*rr*2.1, np.sin(a)*rr*2.1, np.full_like(a, seed)], -1)
    ridge = 1-np.abs(2*fbm(q*1.3, seed)-1)*1.35
    up = (1-rr)**sharp*(1+rough*(ridge-.55)*np.minimum(1, rr*3)*1.4)+.06*(fbm(q*4, seed+3)-.5)*np.minimum(1, rr*4)*(rr < 1)
    P = np.stack([x+r*rr*np.cos(a)*(1+.16*np.sin(a*3+seed)), y+r*squash*rr*np.sin(a), z+h*np.maximum(up, -.02)], -1)
    f = sheet(rows, seg+1)
    flat = P.reshape(-1, 3)
    if np.cross(flat[f[:, 1]]-flat[f[:, 0]], flat[f[:, 2]]-flat[f[:, 0]])[:, 2].sum() < 0:
        f = f[:, ::-1]
    lift = np.clip(up, 0, 1)
    c = mix(tones[0], tones[1], smooth(.0, .5, lift+.35*(ridge-.5)))
    c = c*(1-smooth(.45, 1, lift)[..., None])+rgb(tones[2])*smooth(.45, 1, lift)[..., None]
    if snow:
        k = smooth(snow[1]-.08, snow[1]+.10, lift+.28*(fbm(q*3, seed+9)-.5)+.12*(ridge-.5))[..., None]
        c = c*(1-k)+rgb(snow[0])*k
    M.add(flat, f, c.reshape(-1, 3), MATT)


def land(M, x0, x1, y0, y1, height, paint, nx=70, ny=40, s=MATT):
    """Ground as high as height(x, y)."""
    # Finer near the middle, where the platform throws its shade
    def steps(a, b, n):
        if not a < 0 < b:
            return np.linspace(a, b, n)
        u = np.linspace(-1, 1, n)
        return u*(.38+.62*u*u)*np.where(u < 0, -a, b)
    x, y = np.meshgrid(steps(x0, x1, nx), steps(y0, y1, ny))
    z = height(x, y)
    M.add(np.stack([x, y, z], -1).reshape(-1, 3), sheet(ny, nx), paint(x, y, z).reshape(-1, 3), s)


def crystal(M, x, y, z, r, h, c, tilt=0., way=0., s=(1, 0, .28, 0), tip='ffffff', n=6):
    """A six-sided stone with a point, bright at the tip."""
    T = turn(0, tilt, way)
    a = np.arange(n)*TAU/n+.3
    for i in range(n):
        b0, b1 = a[i], a[(i+1) % n]
        q = [(r*.72*m.cos(b0), r*.72*m.sin(b0), -.1*h), (r*.72*m.cos(b1), r*.72*m.sin(b1), -.1*h), (r*m.cos(b1), r*m.sin(b1), h*.70), (r*m.cos(b0), r*m.sin(b0), h*.70), (0, 0, h)]
        col = np.array([rgb(c)*.55, rgb(c)*.55, mix(c, tip, .25), mix(c, tip, .25), mix(c, tip, .8)])*(.86+.28*((i*7) % 3)/2)
        M.add(np.array(q[:4])@T.T+(x, y, z), [[0, 1, 2], [0, 2, 3]], np.clip(col[:4], 0, 1), s)
        M.add(np.array([q[3], q[2], q[4]])@T.T+(x, y, z), [[0, 1, 2]], np.clip(col[[3, 2, 4]]*1.1, 0, 1), s)


def cluster(M, x, y, z, k, c, n=7, s=(1, 0, .28, 0), tip='ffffff', c2=None):
    crystal(M, x, y, z, .20*k, 1.5*k, c, .06, rnd.uniform(0, 6), s, tip)
    for i in range(n):
        a, t = i*TAU/n+rnd.uniform(-.3, .3), rnd.uniform(.25, .75)
        crystal(M, x+.2*k*m.cos(a), y+.2*k*m.sin(a), z, rnd.uniform(.09, .15)*k, rnd.uniform(.55, 1.1)*k, c2 if c2 and i % 2 else c, t, a, s, tip)


def puff_mesh(share=.16):
    """One heap of cloud, kept between runs: finding its skin takes a while."""
    from lobby import cloud
    at = CACHE/f'cloud-{share}.npz'
    if not at.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        p, n, c, s, b, f = bake.weld(*cloud().done())
        f = bake.fewer(f, p, n, c, share)
        used, back = np.unique(f, return_inverse=True)
        np.savez(at, p=p[used], n=n[used], f=back.reshape(-1, 3))
    d = np.load(at)
    return d['p'], d['n'], d['f']


def cloud(M, x, y, z, k=1., turned=0., c='ffffff', low=None, tall=1., s=MATT, share=.07):
    p, n, f = puff_mesh(share)
    T = turn(0, 0, turned)
    size = np.array((k, k, k*tall))
    paint = rgb(c) if low is None else mix(low, c, smooth(-.15, 1.2, p[:, 2]))
    M.add((p*size)@T.T+(x, y, z), f, paint, s, unit(n/size)@T.T)


def pine(M, x, y, z, k, tones=('1f4a46', '3a7d68', '86c49a'), snow=None, tiers=9, s=LEAF):
    """A fir: rings of hanging boughs."""
    with M.place(x, y, z, k, rnd.uniform(0, 6)):
        M.lathe((0, 0, 0), [(.11, 0, '5a3b3a'), (.07, 1.0, '7a5548'), (.02, 2.6, '7a5548')], 7, WOOD)
        for t in range(tiers):
            u = t/(tiers-1)
            r, h, n = .95*(1-u)**.85+.13, .42+2.15*u, max(7, 21-2*t)
            for i in range(n):
                a = (i+.5*(t % 2))*TAU/n+rnd.uniform(-.1, .1)
                d, e = np.array((m.cos(a), m.sin(a), 0)), np.array((-m.sin(a), m.cos(a), 0))
                w = r*TAU/n*.72
                P = [(0, 0, h+.34), d*r*.5+e*w*.5+(0, 0, h+.18), d*r*.5-e*w*.5+(0, 0, h+.18), d*r+e*w*.28+(0, 0, h-.10), d*r-e*w*.28+(0, 0, h-.10), d*r*1.12+(0, 0, h-.16), d*r*.55+(0, 0, h+.27)]
                col = [mix(tones[1], tones[2], .5*u)]+[rgb(tones[1])]*2+[mix(tones[0], tones[1], .6)]*2+[rgb(tones[2])]+[mix(tones[1], tones[2], .6)]
                if snow:
                    col[0], col[5], col[6] = rgb(snow), mix(tones[2], snow, .5), rgb(snow)
                M.add(P, [[0, 2, 6], [0, 6, 1], [6, 2, 4], [6, 4, 5], [6, 5, 3], [6, 3, 1]], np.array(col), s, np.tile(unit(d*.55+np.array((0, 0, .9))), (7, 1)))


def sheet_fall(M, x, y, z, w, drop, out=.5, c=('7cc8ee', 'eefaff'), rows=18, cols=15, bend=0., foam=True):
    """A broad fall of water towards the viewer, from its lip at z."""
    P, C = [], []
    for i in range(rows):
        t = i/(rows-1)
        for q in np.linspace(-1, 1, cols):
            P.append((x+q*w/2*(1+.10*t), y-out*min(1, t*3)**.5-bend*(1-q*q)-.05*m.sin(q*23)-.03*m.sin(q*57), z-drop*max(0, t-.05)**1.2+(.10*(1-t*8) if t < .12 else 0)))
            C.append(mix(c[0], c[1], .30+.4*abs(m.sin(q*9.1))*(1-t*.3)+.5*t**3))
    f = sheet(rows, cols)[:, ::-1]
    M.add(P, f, np.array(C), RUN)
    for i in range(int(w*6) if foam else 0):
        u = rnd.uniform(-.55, .55)*w
        M.ball((x+u, y-out-rnd.uniform(0, .5), z-drop+rnd.uniform(-.05, .15)), rnd.uniform(.14, .36), 'f4fcff', MATT, seg=8, low='bfe4f6')


def curtain(M, x0, x1, y, z0, z1, c, folds=7, deep=.16, tie=None, trim=GILT, sway=.25, rows=12, pull=0.):
    """Velvet that hangs in folds. tie: how high it is gathered, pull: how far to the side."""
    n = folds*6+1
    P, C = [], []
    for i in range(rows):
        t = i/(rows-1)
        z = z1+(z0-z1)*t
        g = 0 if tie is None else m.exp(-((z-tie)/((z1-z0)*.16))**2)
        for j in range(n):
            u = j/(n-1)
            x = x0+(x1-x0)*u
            if tie is not None:
                x = x0+(x-x0)*(1-g*.62)
                x = x0+(x-x0)*(1-pull*smooth(0, 1, 1-abs(t-.3)) if pull else 1)
            f = m.cos(u*folds*TAU)
            P.append((x, y+deep*f*(1-.5*g), z))
            C.append(rgb(c)*(.62+.42*(.5-.5*f))*(1-.25*g))
    A = np.array(P)
    f = sheet(rows, n)
    face = np.cross(A[f[:, 1]]-A[f[:, 0]], A[f[:, 2]]-A[f[:, 0]])
    M.add(A, f if face[:, 1].sum() < 0 else f[:, ::-1], np.array(C), (.34, 0, 0, sway))
    M.tube([A[(rows-1)*n+j]+(0, -.02, .05) for j in range(0, n, 2)], .05, trim, GOLD, seg=5, steps=1)
    if tie is not None:
        xs = [p[0] for p in P if abs(p[2]-tie) < (z1-z0)/rows*.6]
        M.tube([(min(xs)-.05, y-.1, tie), ((min(xs)+max(xs))/2, y-.34, tie-.06), (max(xs)+.05, y-.1, tie)], .07, trim, GOLD, seg=7)


def chandelier(M, x, y, z, k=1., c='bfe6ff', trim=GILT, glow='ffe2a8', rope=5.):
    with M.place(x, y, z, k):
        M.tube([(0, 0, .4), (0, 0, rope)], .025, trim, GOLD, seg=5)
        M.lathe((0, 0, 0), [(.0, -.75, trim), (.10, -.62, trim), (.05, -.5, trim), (.2, -.28, c), (.08, -.05, trim), (.12, .1, trim), (.05, .3, trim), (.1, .42, trim)], 14, GOLD)
        for r, h, n in ((1.05, 0., 12), (.62, .42, 8)):
            ring(M, (0, 0, h-.10), r, .05, .07, trim, seg=36)
            for i in range(n):
                a = i*TAU/n
                d = np.array((m.cos(a), m.sin(a), 0))
                M.tube([(0, 0, h-.05), d*r*.5+(0, 0, h-.34), d*r+(0, 0, h-.10)], .025, trim, GOLD, seg=5)
                M.lathe(tuple(d*r+(0, 0, h-.08)), [(.07, 0, trim), (.08, .04, trim), (.035, .05, 'fff4dc'), (.035, .2, 'fff4dc')], 7, GOLD)
                M.ball(d*r+(0, 0, h+.20), (.045, .045, .10), glow, LIGHT, seg=7)
                for q in range(3):
                    M.ball(d*r+(0, 0, h-.20-.11*q), (.035, .035, .05), c, (1, 0, .35, 0), seg=6)
            for i in range(n):
                a0, a1 = i*TAU/n, (i+1)*TAU/n
                for q in np.linspace(.15, .85, 5):
                    a = a0+(a1-a0)*q
                    M.ball((r*m.cos(a), r*m.sin(a), h-.14-.20*(1-(2*q-1)**2)), .028, c, (1, 0, .35, 0), seg=5)


def moon(M, x, y, z, r, c='fff6dc', dark='d9c8b8', s=(.1, 0, .85, 0), seed=2, seg=48):
    """A full moon with its seas."""
    rows = seg//2+1
    a, b = np.meshgrid(np.linspace(-m.pi/2, m.pi/2, rows), np.arange(seg+1)*TAU/seg, indexing='ij')
    n = np.stack([np.cos(a)*np.cos(b), np.cos(a)*np.sin(b), np.sin(a)], -1).reshape(-1, 3)
    k = smooth(.48, .66, fbm(n*1.9+3, seed))*.75+.25*smooth(.5, .7, fbm(n*5, seed+4))
    M.add(n*r+(x, y, z), sheet(rows, seg+1), mix(c, dark, k), s, n)


def planet(M, x, y, z, r, tones, tilt=.4, belt=None, seed=1, s=(.35, 0, .12, 0)):
    seg, rows = 48, 25
    a, b = np.meshgrid(np.linspace(-m.pi/2, m.pi/2, rows), np.arange(seg+1)*TAU/seg, indexing='ij')
    n = np.stack([np.cos(a)*np.cos(b), np.cos(a)*np.sin(b), np.sin(a)], -1).reshape(-1, 3)
    w = n[:, 2]*3.2+1.1*(fbm(n*2.2, seed)-.5)
    t = .5+.5*np.sin(w*3.1)
    T = turn(0, tilt, 0)
    M.add((n*r)@T.T+(x, y, z), sheet(rows, seg+1), mix(tones[0], tones[1], t)*(1-.5*smooth(.6, 1, fbm(n*4, seed+2)))[:, None]+rgb(tones[2])*(.5*smooth(.6, 1, fbm(n*4, seed+2)))[:, None], s, n@T.T)
    if belt:
        for i, c in enumerate(belt):
            r0 = r*(1.42+.26*i)
            M.lathe((x, y, z), [(r0, 0, c), (r0+r*.20, .004, c)], 72, (.5, 0, .3, 0), turned=(.12, tilt, 0))
            M.lathe((x, y, z), [(r0+r*.20, -.004, c), (r0, -.008, c)], 72, (.5, 0, .3, 0), turned=(.12, tilt, 0))


def brazier(M, x, y, z, k=1., c='5a2f3a', fire=('ff5a1e', 'ffd45a')):
    with M.place(x, y, z, k):
        M.lathe((0, 0, 0), [(.34, 0, c), (.34, .08, c), (.16, .2, GILT), (.1, .35, c), (.09, .8, c), (.14, .9, GILT), (.38, 1.12, c), (.42, 1.2, GILT), (.42, 1.25, GILT), (.3, 1.22, fire[0])], 16, TILE)
        for i in range(7):
            a, r = i*TAU/6, .18 if i < 6 else 0
            h = .5 if i < 6 else .85
            M.lathe((r*m.cos(a), r*m.sin(a), 1.16), [(.13, 0, fire[0]), (.17, h*.25, mix(*fire, .35)), (.10, h*.62, mix(*fire, .75)), (.0, h, fire[1])], 8, FLAME, wave=lambda q, z_: .1*np.sin(q*3+z_*9))


def banner(M, x, y, z, w, h, c, trim=GILT, mark=None, sway=.8):
    """A long flag that hangs from a bar, with a point below."""
    rows, cols = 12, 7
    P, C = [], []
    for i in range(rows):
        t = i/(rows-1)
        for j in range(cols):
            u = j/(cols-1)*2-1
            P.append((x+u*w/2, y+.05*m.sin(t*7+u*2), z-h*t*(1+.16*(1-abs(u))*t)))
            C.append(rgb(trim) if abs(u) > .8 else rgb(c)*(1-.25*t))
    M.add(P, sheet(rows, cols)[:, ::-1], np.array(C), (.3, 0, 0, sway))
    M.add(np.array(P)+(0, .02, 0), sheet(rows, cols), np.array(C), (.3, 0, 0, sway))
    M.tube([(x-w*.62, y, z+.03), (x+w*.62, y, z+.03)], .045, trim, GOLD, seg=7)
    for s in (-1, 1):
        M.ball((x+s*w*.64, y, z+.03), .08, trim, GOLD, seg=8)
    if mark:
        M.star((x, y-.06, z-h*.42), w*.32, mark, GOLD, rays=8)


# ---- Animals in stone, from the herd of Tổ Ấm ---------------------------------------------
def animal(name):
    """The corners of one of the sculpted animals: place (y up, nose to +z), normal, paint, surface, faces."""
    at = CACHE/(name+'.npz')
    if not at.exists():
        import beast
        import dragon
        import herd
        import sea
        CACHE.mkdir(parents=True, exist_ok=True)

        def keep(self, pose=None, count=32, steps=(), shut=.1):
            p, n, c, s, top, v, fl, shade, f = self.done()
            key = np.column_stack([np.round(p, 4), np.round(n, 2), np.round(c, 2), np.round(s, 2)])
            _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True)
            np.savez(at, p=p[first], n=n[first], c=c[first], s=s[first], f=back.ravel()[f])
        was, beast.Beast.write = beast.Beast.write, keep
        try:
            dragon.dragon() if name == 'dragon' else (herd.ALL | sea.ALL)[name]()
        finally:
            beast.Beast.write = was
    d = np.load(at)
    return tuple(d[k] for k in 'pncsf')


def statue(M, name, x, y, z, k, turned=0., c=None, s=None, share=.2, bend=None, glow=0., gold=None):
    """One of them at (x, y, z), its nose towards the viewer. bend: takes places along the spine elsewhere."""
    p, n, col, srf, f = animal(name)
    f = bake.fewer(f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])], p, n, col, share)
    used, back = np.unique(f, return_inverse=True)
    p, n, col, srf, f = p[used], n[used], col[used], srf[used], back.reshape(-1, 3)
    if bend:
        p, n = bend(p, n)
    else:
        p, n = p[:, [0, 2, 1]]*(1, -1, 1), n[:, [0, 2, 1]]*(1, -1, 1)
    T = turn(0, 0, turned)
    lin = np.clip(col, 0, 1)**2.2
    if c is not None:
        bright = (lin@np.array((.3, .55, .15)))[:, None]
        tone = rgb(c)*(.35+1.1*np.sqrt(np.clip(bright, 0, 1)))
        keep = ((srf[:, 1] > .5) | (srf[:, 2] > .25))[:, None] & (gold is not None)
        lin = np.where(keep, rgb(gold) if gold is not None else 0, tone)
    surf = np.column_stack([srf[:, :3], np.zeros(len(srf))]) if s is None else np.tile(s, (len(p), 1)).astype(float)
    surf[:, 2] = np.maximum(surf[:, 2], glow)
    face = np.cross(p[f[:, 1]]-p[f[:, 0]], p[f[:, 2]]-p[f[:, 0]])
    back = (face*n[f].sum(1)).sum(1) < 0
    f[back] = f[back][:, ::-1]
    M.add(p*k@T.T+(x, y, z), f, np.clip(lin, 0, 1), surf, n@T.T)


def coil(points, long=23., lift=(0, 0, 1)):
    """Lays the straight dragon along a line through the points (x, y, z), its head at the first one."""
    from beast import curve
    q, way = curve(points, 400)
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))])
    way = unit(way)

    def bend(p, n):
        # The spine runs from z = 0 at the neck to -long. What lies before the neck goes straight on.
        d = np.clip(-p[:, 2]/long, 0, 1)*far[-1]
        at = np.stack([np.interp(d, far, q[:, i]) for i in range(3)], -1)
        ahead = -unit(np.stack([np.interp(d, far, way[:, i]) for i in range(3)], -1))
        side = unit(np.cross(ahead, np.array(lift, float)))
        up = np.cross(side, ahead)
        over = (p[:, 2]-np.clip(p[:, 2], -long, 0))[:, None]
        k = far[-1]/long
        place = at+(-side*p[:, :1]+up*p[:, 1:2]+ahead*over)*k
        return place, unit(-side*n[:, :1]+up*n[:, 1:2]+ahead*n[:, 2:])
    return bend


# ---- The file ---------------------------------------------------------------------------
def _words(v):
    v = np.asarray(v, 'i8').ravel()
    d = np.diff(v, prepend=0).astype('i2').astype('i4')
    z = ((d << 1) ^ (d >> 15)) & 65535
    return bytes((z & 255).astype('u1'))+bytes((z >> 8).astype('u1'))


def _bytes(v):
    return np.diff(np.asarray(v, 'u1').astype('i2').ravel(), prepend=0).astype('u1').tobytes()


def save(name, hall, sun, sky, samples=128, share=None, alone=()):
    """Lights all parts together and writes public/art/hall-<name>.bin. alone: parts that throw no shade."""
    bake.SAMPLES = samples
    bake.scene(sun, sky)
    share = share or {}
    parts, bodies = {}, {}
    with redirect_stdout(io.StringIO()):
        for key, M in hall.items():
            if not M.size:
                continue
            p, n, c, s, b, f = bake.weld(*M.done())
            f = bake.fewer(f, p, n, c, share.get(key, 1))
            used, back = np.unique(f, return_inverse=True)
            parts[key] = [p[used], n[used], s[used], back.reshape(-1, 3)]
            bodies[key] = bake.body(b[used], n[used], c[used], s[used], parts[key][3])
            if key in alone:
                for way in ('shadow', 'diffuse', 'glossy', 'transmission'):
                    setattr(bodies[key], 'visible_'+way, False)
        import bpy
        bpy.context.scene.world.light_settings.distance = 2.2
        for key, (p, n, s, f) in parts.items():
            lit, open_ = bake.light(bodies[key], 'COMBINED'), bake.light(bodies[key], 'AO')[:, 0]
            dark = open_ < .02
            if dark.any():
                total, many = np.zeros_like(lit), np.zeros(len(lit))
                for a, b in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)):
                    good = ~dark[f[:, b]]
                    np.add.at(total, f[good, a], lit[f[good, b]])
                    np.add.at(many, f[good, a], 1)
                fix = dark & (many > 0)
                lit[fix] = total[fix]/many[fix][:, None]*.55
            parts[key] += [lit, open_]
    head, body = [], b''
    for key, (p, n, s, f, lit, open_) in parts.items():
        q, m3 = p[:, [0, 2, 1]]*(1, 1, -1), n[:, [0, 2, 1]]*(1, 1, -1)
        loose = s[f, 3].max(1) > 0
        # A part has at most 65,536 corners, so that its triangles need only two bytes a corner.
        lists = []
        for both, tri in ((0, f[~loose]), (1, f[loose])):
            if not len(tri):
                continue
            src, out = tri.astype('u4').ravel().copy(), np.zeros(tri.size, 'u4')
            mo.optimize_vertex_cache(out, src, len(src), len(q))
            tri = out.reshape(-1, 3)
            while len(tri):
                seen = np.zeros(len(q), bool)
                first = np.zeros(len(tri), int)
                flat = tri.ravel()
                _, i = np.unique(flat, return_index=True)
                new = np.zeros(len(flat), int)
                new[i] = 1
                many = np.cumsum(new)[2::3]
                cut = int(np.searchsorted(many, 65530, 'right'))
                lists.append((both, tri[:cut]))
                tri = tri[cut:]
                del seen, first
        for both, tri in lists:
            flat = tri.ravel()
            _, i = np.unique(flat, return_index=True)
            kept = flat[np.sort(i)]
            new = np.full(len(q), -1)
            new[kept] = np.arange(len(kept))
            at = q[kept]
            low, size = at.min(0), float(np.ptp(at, axis=0).max())
            head.append(dict(part=key, corners=len(kept), faces=len(tri), both=both, low=[round(float(v), 4) for v in low], size=round(size, 4)))
            grid = np.round((at-low)/size*65535)
            body += b''.join(_words(grid[:, a]) for a in range(3))
            body += b''.join(_bytes(np.round(m3[kept][:, a]*127).astype('i1').view('u1')) for a in range(3))
            body += b''.join(_bytes(np.round(np.clip(lit[kept][:, a]/4, 0, 1)**(1/2.2)*255)) for a in range(3))
            body += _bytes(np.round(np.clip(open_[kept], 0, 1)*255))
            body += b''.join(_bytes(np.round(np.clip(s[kept][:, a], 0, 1)*255)) for a in range(4))
            body += _words(new[flat])
    text = json.dumps(head, separators=(',', ':')).encode()
    data = gzip.compress(b'HAL1'+struct.pack('<I', len(text))+text+body, 9, mtime=0)
    (ART/f'hall-{name}.bin').write_bytes(data)
    print(f"HALL {name}: {sum(h['corners'] for h in head)} corners, {sum(h['faces'] for h in head)} triangles in {len(head)} draws, {len(data)/1024:.0f} KB", flush=True)
