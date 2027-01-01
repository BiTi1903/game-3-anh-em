"""Builds the animals of the Unity app: bodies without a seam, sculpted hair, a skeleton and its run.

Axes are those of the game: y is up, the nose points to +z, the feet stand at 0. A body is a list of
round bones that melt into each other. Its skin is found on a grid, pulled onto the exact shape and painted
by functions of the place. Nothing is lit here: an animal turns and bends, so its light is made
while it is drawn, see unity/Assets/Resources/Kit/BeastCore.hlsl.

A .beast file, little-endian:
  'BST1', corners u32, steps u32, bones u32, frames u32, middle xyz f32, radius f32
  for each step of detail: triangles u32 (x3 indices)
  corners: place 3 x f32, normal 3 x s8 and flutter s8, paint 3 x u8 and openness u8, surface 4 x u8, bones 4 x u8, weights 4 x u8   (32 bytes)
  indices u32 of every step, one after the other
  frames x bones x 12 f32: how each bone is turned and moved away from its rest, three rows of four
Paint is sRGB. Surface: gloss, metal, glow, and how much of the night sky shines through.
"""
import ctypes as C
import math as m
import os
from pathlib import Path
import struct

import meshoptimizer as mo
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes

_u, _f, _n = C.POINTER(C.c_uint), C.POINTER(C.c_float), C.c_size_t
mo.simplifier.lib.meshopt_simplifyWithAttributes.argtypes = [_u, _u, _n, _f, _n, _n, _f, _n, _f, _n, C.POINTER(C.c_ubyte), _n, C.c_float, C.c_uint, _f]
mo.simplifier.lib.meshopt_simplifyWithAttributes.restype = _n
OUT = Path(os.getenv('OUT', Path(__file__).resolve().parents[2]/'unity/Assets/Resources/Kit'))
FINE = float(os.getenv('FINE', 1))
TAU = 2*m.pi
# Kinds of surface.
SKIN, FUR, GOLD, GEM, HORN, LIGHT, DARK = (.34, 0, 0, 0), (.22, 0, 0, 0), (.86, 1, 0, 0), (.95, 0, .35, 0), (.7, 0, .55, 0), (.4, 0, 1, 0), (.9, 0, 0, 0)


def ink(c):
    return np.array([int(c[i:i+2], 16)/255 for i in (0, 2, 4)]) if isinstance(c, str) else np.asarray(c, float)


def mix(a, b, t):
    a, b = ink(a), ink(b)
    t = np.clip(np.asarray(t, float), 0, 1)
    return a*(1-t[..., None])+b*t[..., None]


def soft(a, b, x):
    t = np.clip((np.asarray(x, float)-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


def unit(v):
    return v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def curve(points, n):
    """n places on a smooth line through the points, and the way of the line there."""
    p = np.asarray(points, float)
    p = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]])
    t = np.linspace(0, len(p)-3-1e-9, n)
    i, f = t.astype(int), (t % 1)[:, None]
    a, b, c, d = p[i], p[i+1], p[i+2], p[i+3]
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f**2+(3*b-a-3*c+d)*f**3), unit(.5*((c-a)+2*(2*a-5*b+4*c-d)*f+3*(3*b-a-3*c+d)*f**2))


class Bone:
    """A rounded bone from a to b. bone: the joint it hangs on. k: how far it melts, flat: (x, y, z) squeeze."""
    def __init__(self, a, b, r, s=None, bone=0, k=.1, flat=(1, 1, 1), cut=False, both=True):
        self.flat = np.asarray(flat, float)
        self.a, self.b = np.asarray(a, float), np.asarray(b, float)
        self.r, self.s, self.bone, self.k, self.cut, self.both = r, r if s is None else s, bone, k, cut, both

    def away(self, p):
        q = (p-self.a)/self.flat
        d = (self.b-self.a)/self.flat
        t = np.clip((q@d)/max(d@d, 1e-9), 0, 1) if d@d > 1e-9 else np.zeros(len(q))
        return (np.linalg.norm(q-d*t[:, None], axis=1)-self.r-(self.s-self.r)*t)*self.flat.min()


def field(bones, p):
    """Distance to the skin. The right half is mirrored, as in all animals."""
    q = p.copy()
    q[:, 0] = np.abs(q[:, 0])
    d = np.full(len(p), 9., 'f8')
    for b in bones:
        e = b.away(q)
        if b.cut:
            h = np.maximum(b.k-np.abs(d+e), 0)/b.k
            d = np.maximum(d, -e)+h*h*b.k*.25
        else:
            h = np.maximum(b.k-np.abs(d-e), 0)/b.k
            d = np.minimum(d, e)-h*h*b.k*.25
    return d


def skin(bones, cell):
    """Corners, normals and triangles of the skin."""
    lo, hi = np.full(3, 9.), np.full(3, -9.)
    for b in bones:
        if not b.cut:
            r = max(b.r, b.s)*b.flat+cell*3+.05
            lo, hi = np.minimum(lo, np.minimum(b.a, b.b)-r), np.maximum(hi, np.maximum(b.a, b.b)+r)
    lo[0] = -hi[0]
    step = 4
    n = (np.ceil((hi-lo)/cell/step).astype(int))*step
    axis = [lo[i]+cell*np.arange(n[i]+1) for i in range(3)]
    grid = np.full(n+1, 9., 'f4')
    # Only blocks that the skin passes through are looked at closely.
    mid = np.stack(np.meshgrid(*[lo[i]+cell*(np.arange(0, n[i], step)+step/2) for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
    far = field(bones, mid).reshape(n//step)
    o = np.arange(step+1)
    for i, j, k in np.argwhere(np.abs(far) < cell*step*1.3+.03):
        a, b, c = i*step+o, j*step+o, k*step+o
        grid[np.ix_(a, b, c)] = np.nan
    todo = np.argwhere(np.isnan(grid))
    for s in range(0, len(todo), 400000):
        t = todo[s:s+400000]
        grid[tuple(t.T)] = field(bones, lo+t*cell)
    inside = np.repeat(np.repeat(np.repeat(far < 0, step, 0), step, 1), step, 2)
    sub = grid[:-1, :-1, :-1]
    sub[(sub == 9) & inside] = -9
    p, f, _, _ = marching_cubes(grid, 0, allow_degenerate=False)
    p = lo+p*cell
    e = .004

    def slope(p):
        g = np.stack([field(bones, p+np.eye(3)[i]*e)-field(bones, p-np.eye(3)[i]*e) for i in range(3)], 1)
        return unit(g)
    for _ in range(2):
        p = p-slope(p)*np.clip(field(bones, p), -.04, .04)[:, None]
    nor = slope(p)
    a = np.cross(p[f[:, 1]]-p[f[:, 0]], p[f[:, 2]]-p[f[:, 0]])
    if np.sum(a*nor[f[:, 0]]) < 0:
        f = f[:, ::-1]
    return p, nor, f.astype(int)


def holds(bones, p, soften=.06):
    """Which joints a corner hangs on: bones close by, each as much as it is near."""
    many = max(b.bone for b in bones)+1
    w = np.zeros((len(p), many))
    for mirror in (1, -1):
        q = p*(mirror, 1, 1)
        on = p[:, 0]*mirror >= 0
        for b in bones:
            if not b.cut:
                j = b.bone if mirror > 0 or not isinstance(b.bone, Pair) else b.bone.other
                v = np.exp(-np.maximum(b.away(q), -.02)/soften)*on
                if j >= w.shape[1]:
                    w = np.hstack([w, np.zeros((len(p), j+1-w.shape[1]))])
                w[:, int(j)] = np.maximum(w[:, int(j)], v)
    return w


class Pair(int):
    """A joint of the left side (+x) that has a twin on the right."""
    def __new__(cls, left, right):
        o = int.__new__(cls, left)
        o.other = right
        return o


class Beast:
    def __init__(self, name):
        self.name, self.parts, self.solid = name, [], []
        self.joints, self.parent, self.index = [], [], {}
        # How much larger than a stag it is: the shade in its folds goes by that.
        self.big = 1.

    # ---- Skeleton
    def joint(self, name, at, parent=None):
        self.index[name] = len(self.joints)
        self.joints.append(np.asarray(at, float))
        self.parent.append(-1 if parent is None else self.index[parent])

    def twin(self, name, at, parent):
        x, y, z = at
        for side, s in (('L', 1), ('R', -1)):
            self.joint(name+side, (s*x, y, z), parent if parent in self.index else parent+side)

    def j(self, name):
        return self.index[name] if name in self.index else Pair(self.index[name+'L'], self.index[name+'R'])

    def spine(self, front, back, count, y=0.):
        """Joints s0, s1 ... from the nose to the tail. The page bends them along the way: see public/native-beasts.js."""
        self.line = np.linspace(front, back, count)
        for i, z in enumerate(self.line):
            self.joint(f's{i}', (0, y, z))

    def along(self, p):
        """Weights of corners that only follow the spine."""
        i = np.clip((self.line[0]-np.asarray(p)[:, 2])/(self.line[0]-self.line[1]), 0, len(self.line)-1.0001)
        w, k = np.zeros((len(p), 64)), i.astype(int)
        w[np.arange(len(p)), k], w[np.arange(len(p)), k+1] = 1-i % 1, i % 1
        return w

    # ---- Parts
    def add(self, p, n, f, paint, surf, w, flutter=0., open_=None):
        k = len(p)
        surf = np.broadcast_to(np.asarray(surf, float), (k, 4))
        full = np.zeros((k, 64))
        full[:, :w.shape[1]] = w
        self.parts.append([p, n, np.broadcast_to(np.asarray(ink(paint) if isinstance(paint, str) else paint, float), (k, 3)), surf, full, np.broadcast_to(np.asarray(flutter, float), (k,)), f, open_])

    def flesh(self, bones, cell, paint, surf=SKIN, soften=.06, hold=None):
        """paint and surf: functions of (place, normal), or one value for all. hold(place): its weights, if not by what is near."""
        p, n, f = skin(bones, cell/FINE)
        self.solid += bones
        self.add(p, n, f, paint(p, n) if callable(paint) else paint, surf(p, n) if callable(surf) else surf, hold(p) if hold else holds(bones, p, soften))

    def on(self, k, joints, p=None):
        """Weights for k corners: {joint: number or list}, or a function of their places."""
        if callable(joints):
            return joints(p)
        w = np.zeros((k, 64))
        for name, v in joints.items():
            w[:, self.index[name]] += v
        return w

    def tube(self, points, wide, paint, surf, joints, n=18, s=10, flat=1., out=(0, 1, 0), ridge=0., flutter=0., shape=None, mirror=False, solid=True, twist=0.):
        """A lock, a horn or a ring: a smooth line with a thickness. wide(t), paint(t), surf(t) and the values
        of joints may be functions of how far along it is. out: where its flat side looks."""
        at, way = curve(points, n)
        t = np.linspace(0, 1, n)
        v = lambda x: x(t) if callable(x) else np.full(n, float(x))
        r = np.maximum(v(wide), .0015)
        o = np.broadcast_to(np.asarray(out, float), (n, 3))
        side = unit(np.cross(way, o))
        o = unit(np.cross(side, way))
        a = np.arange(s)/s*TAU+np.pi/2
        turned = a[None]+(twist*t)[:, None]
        c, d = np.cos(turned), np.sin(turned)
        k = 1+ridge*np.cos(a*2)[None]**2*np.sign(ridge) if ridge else 1
        x, y = c*r[:, None]*k, d*(r*v(flat))[:, None]*k
        if shape:
            x, y = shape(x, y, t[:, None], a[None])
        p = at[:, None]+side[:, None]*x[..., None]+o[:, None]*y[..., None]
        p = np.concatenate([p.reshape(-1, 3), at[:1]-way[:1]*r[0]*.5, at[-1:]+way[-1:]*r[-1]*.5])
        i, j = np.meshgrid(np.arange(n-1), np.arange(s), indexing='ij')
        e = (j+1) % s
        A, B, D, E = i*s+j, i*s+e, (i+1)*s+e, (i+1)*s+j
        f = np.concatenate([np.stack([A, B, D], -1).reshape(-1, 3), np.stack([A, D, E], -1).reshape(-1, 3)])
        j = np.arange(s)
        e = (j+1) % s
        f = np.concatenate([f, np.stack([np.full(s, n*s), e, j], -1), np.stack([np.full(s, n*s+1), (n-1)*s+j, (n-1)*s+e], -1)])
        T = np.concatenate([np.repeat(t, s), [0, 1]])
        nor = normals(p, f)
        if np.sum(nor[:n*s]*(p[:n*s]-np.repeat(at, s, 0))) < 0:
            f, nor = f[:, ::-1], -nor
        for sign in (1, -1) if mirror else (1,):
            q, m2, g = (p, nor, f) if sign > 0 else (p*(-1, 1, 1), nor*(-1, 1, 1), f[:, ::-1])
            names = joints if sign > 0 or callable(joints) else {k[:-1]+'R' if k.endswith('L') else k: w for k, w in joints.items()}
            hold = self.on(len(q), names, q) if callable(names) else self.on(len(q), {k: w(T) if callable(w) else w for k, w in names.items()})
            self.add(q, m2, g, paint(T) if callable(paint) else paint, surf(T) if callable(surf) else surf, hold, flutter(T) if callable(flutter) else flutter)
            if solid:
                l = at*(sign, 1, 1)
                for i in range(0, n-2, 2):
                    b = Bone(l[i], l[min(n-1, i+2)], float(r[i])*.8, float(r[min(n-1, i+2)])*.8)
                    b.both = False
                    self.solid.append(b)

    def ball(self, at, size, paint, surf, joint, n=10, mirror=False, out=None, up=(0, 1, 0), rings=None, flutter=0.):
        """An egg. out: the way its own z looks. rings: [(how far from the pole 0..1, paint, surface)] for an eye."""
        z = unit(np.asarray(out if out is not None else (0, 0, 1), float))
        x = unit(np.cross(np.asarray(up, float), z))
        y = np.cross(z, x)
        s = n*2
        if rings:
            edge = [0.]+[v for r in rings for v in (r[0], r[0])][:-1]
            # Two corners on every edge, so that each ring has a clean colour.
            ring = [(edge[i], i//2) for i in range(len(edge))]
            more = []
            for i, (r, *_) in enumerate(rings):
                a = rings[i-1][0] if i else 0.
                k = max(2, int(round((r-a)*n))+1)
                more += [(a+(r-a)*q/(k-1), i) for q in range(k)]
            ring = more
        else:
            ring = [(q/n, 0) for q in range(n+1)]
        th = np.array([r for r, _ in ring])*m.pi
        ph = np.arange(s)/s*TAU
        d = np.stack([np.sin(th)[:, None]*np.cos(ph), np.sin(th)[:, None]*np.sin(ph), np.repeat(np.cos(th)[:, None], s, 1)], -1).reshape(-1, 3)
        size = np.broadcast_to(np.asarray(size, float), (3,))
        p = np.asarray(at, float)+d*size@np.stack([x, y, z])
        nor = unit(d/size)@np.stack([x, y, z])
        k = len(ring)
        i, j = np.meshgrid(np.arange(k-1), np.arange(s), indexing='ij')
        e = (j+1) % s
        A, B, D, E = i*s+j, i*s+e, (i+1)*s+e, (i+1)*s+j
        f = np.concatenate([np.stack([A, D, B], -1).reshape(-1, 3), np.stack([A, E, D], -1).reshape(-1, 3)])
        area = np.linalg.norm(np.cross(p[f[:, 1]]-p[f[:, 0]], p[f[:, 2]]-p[f[:, 0]]), axis=1)
        f = f[area > 1e-10]
        if rings:
            paint = np.repeat(np.array([ink(rings[q][1]) for _, q in ring]), s, 0)
            surf = np.repeat(np.array([rings[q][2] for _, q in ring], float), s, 0)
        elif callable(paint):
            paint = paint(p, d)
        for sign in (1, -1) if mirror else (1,):
            g = f if sign > 0 else f[:, ::-1]
            q = p*(sign, 1, 1)
            hold = joint(q) if callable(joint) else self.on(len(p), {joint if sign > 0 or not joint.endswith('L') else joint[:-1]+'R': 1})
            self.add(q, nor*(sign, 1, 1), g, paint, surf, hold, flutter, open_=1.)

    def sheet(self, fn, nu, nw, paint, surf, joints, thick=.03, mirror=False, flutter=0.):
        """A fin or an ear: fn(u, w) gives its middle; it is thick in the middle and sharp at the edge."""
        u, w = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nw), indexing='ij')
        mid = fn(u.ravel(), w.ravel()).reshape(nu, nw, 3)
        du, dw = np.gradient(mid, axis=0), np.gradient(mid, axis=1)
        n = unit(np.cross(dw, du))
        h = (thick(u, w) if callable(thick) else thick*np.sin(np.pi*np.clip(u, 0, 1)**.7)*np.sqrt(np.clip(1-w**3, 0, 1)))[..., None]
        p = np.concatenate([(mid+n*h).reshape(-1, 3), (mid-n*h).reshape(-1, 3)])
        if mirror:  # both halves meet in the middle without a slit
            p[np.abs(np.tile(mid.reshape(-1, 3)[:, 0], 2)) < 1e-6, 0] = 0
        i, j = np.meshgrid(np.arange(nu-1), np.arange(nw-1), indexing='ij')
        A, B, D, E = i*nw+j, i*nw+j+1, (i+1)*nw+j+1, (i+1)*nw+j
        top = np.concatenate([np.stack([A, D, B], -1).reshape(-1, 3), np.stack([A, E, D], -1).reshape(-1, 3)])
        f = np.concatenate([top, top[:, ::-1]+nu*nw])
        g = np.cross(p[top[:, 1]]-p[top[:, 0]], p[top[:, 2]]-p[top[:, 0]])
        if np.sum(g*n.reshape(-1, 3)[top[:, 0]]) < 0:
            f = f[:, ::-1]
        nor = normals(p, f)
        U, W, S = np.tile(u.ravel(), 2), np.tile(w.ravel(), 2), np.repeat([1., -1.], nu*nw)
        v = lambda x: x(U, W, S) if callable(x) else x
        for sign in (1, -1) if mirror else (1,):
            names = joints if sign > 0 or callable(joints) else {k[:-1]+'R' if k.endswith('L') else k: q for k, q in joints.items()}
            q = p*(sign, 1, 1)
            hold = names(q) if callable(names) else self.on(len(p), {k: v(x) for k, x in names.items()})
            self.add(q, nor*(sign, 1, 1), f if sign > 0 else f[:, ::-1], v(paint), v(surf), hold, v(flutter))

    def spot(self, at, r, paint, surf, bones, n=14, soften=.06, lift=.004, mirror=True, hold=None, shape=None):
        """A mark with a clean edge that lies on the skin. at: a place near it. shape(angle): how far its edge is there."""
        at = np.asarray(at, float)
        for _ in range(6):
            g = self._slope(bones, at[None])[0]
            at = at-g*field(bones, at[None])[0]
        g = self._slope(bones, at[None])[0]
        x = unit(np.cross((0, 1, 0) if abs(g[1]) < .9 else (0, 0, 1), g))
        y = np.cross(g, x)
        a = np.arange(n)/n*TAU
        edge = r*(shape(a) if shape else np.ones(n))
        p = np.concatenate([at[None], *[at+k*edge[:, None]*(np.cos(a)[:, None]*x+np.sin(a)[:, None]*y) for k in (.55, 1)]])
        for _ in range(3):
            nor = self._slope(bones, p)
            p = p-nor*(field(bones, p)-lift)[:, None]
        nor = self._slope(bones, p)
        i, e = np.arange(n), (np.arange(n)+1) % n
        f = np.concatenate([np.stack([i*0, 1+i, 1+e], 1), np.stack([1+i, 1+n+i, 1+n+e], 1), np.stack([1+i, 1+n+e, 1+e], 1)])
        w = holds(bones, p, soften) if hold is None else hold(p)
        for sign in (1, -1) if mirror else (1,):
            self.add(p*(sign, 1, 1), nor*(sign, 1, 1), f if sign > 0 else f[:, ::-1], paint, surf, w if sign > 0 or hold is not None else self.other(w))

    @staticmethod
    def _slope(bones, p, e=.004):
        return unit(np.stack([field(bones, p+np.eye(3)[i]*e)-field(bones, p-np.eye(3)[i]*e) for i in range(3)], 1))

    def other(self, w):
        """The weights of the same corner on the right side."""
        v = w.copy()
        for name, i in self.index.items():
            if name.endswith('L') and i < w.shape[1]:
                k = self.index[name[:-1]+'R']
                if k >= v.shape[1]:
                    v = np.hstack([v, np.zeros((len(v), k+1-v.shape[1]))])
                v[:, k], v[:, i] = w[:, i], 0
        return v

    # ---- All together
    def done(self, soften=3):
        size = np.cumsum([0]+[len(q[0]) for q in self.parts])
        p, n, c, s, w, fl = (np.concatenate([q[i] for q in self.parts]) for i in range(6))
        f = np.concatenate([q[6]+a for q, a in zip(self.parts, size)])
        given = np.concatenate([np.full(len(q[0]), np.nan if q[7] is None else q[7]) for q in self.parts])
        shade = self.shade(p, n)
        shade = np.where(np.isnan(given), shade, np.maximum(shade, given))
        # Four joints are enough for a corner, and they always make one.
        top = np.argsort(-w, 1)[:, :4]
        v = np.take_along_axis(w, top, 1)
        v[v < v[:, :1]*.04] = 0
        v /= np.maximum(v.sum(1, keepdims=True), 1e-9)
        return p, n, c, s, top, v, fl, shade, f

    def shade(self, p, n):
        """How open a corner is: what of the animal lies in front of it, near and further off."""
        big = self.big
        lo, hi, cell = p.min(0)-.5, p.max(0)+.5, .035*big
        k = np.ceil((hi-lo)/cell).astype(int)+1
        fill = np.zeros(k, 'f4')
        for b in self.solid:
            for sign in (1, -1) if getattr(b, 'both', True) else (1,):
                if b.cut:
                    continue
                r = max(b.r, b.s)*b.flat+cell
                a, e = (np.minimum(b.a, b.b)-r), (np.maximum(b.a, b.b)+r)
                if sign < 0:
                    a[0], e[0] = -e[0], -a[0]
                i0, i1 = np.maximum(((a-lo)/cell).astype(int), 0), np.minimum(((e-lo)/cell).astype(int)+2, k)
                if np.any(i1 <= i0):
                    continue
                g = np.stack(np.meshgrid(*[lo[i]+cell*np.arange(i0[i], i1[i]) for i in range(3)], indexing='ij'), -1)
                d = b.away((g*(sign, 1, 1)).reshape(-1, 3)).reshape(g.shape[:3])
                box = fill[i0[0]:i1[0], i0[1]:i1[1], i0[2]:i1[2]]
                np.maximum(box, np.clip(.5-d/cell, 0, 1), out=box)
        shut = np.zeros(len(p))
        for far, wide, much in ((.07, .03, .35), (.16, .07, .4), (.34, .15, .45)):
            blur = gaussian_filter(fill, wide*big/cell)
            shut += much*np.maximum(0, map_coordinates(blur, ((p+n*far*big-lo)/cell).T, order=1)-.10)*1.25
        return np.clip(1-shut, .12, 1)

    # ---- The run
    def frames(self, pose, count=32):
        """pose(u): {joint: dict(x=, y=, z= turns, move=(x, y, z), size=)}, u from 0 to 1 and round again."""
        out = np.zeros((count, len(self.joints), 3, 4))
        for i in range(count):
            q, world = pose(i/count), []
            names = list(self.index)
            for j, at in enumerate(self.joints):
                o = q.get(names[j], {})
                local = np.eye(4)
                local[:3, :3] = turn(o.get('x', 0), o.get('y', 0), o.get('z', 0))*np.broadcast_to(np.asarray(o.get('size', 1.), float), (3,))
                up = self.parent[j]
                local[:3, 3] = at-(self.joints[up] if up >= 0 else 0)+np.asarray(o.get('move', (0, 0, 0)), float)
                world.append(world[up]@local if up >= 0 else local)
                rest = np.eye(4)
                rest[:3, 3] = -at
                out[i, j] = (world[j]@rest)[:3]
        return out

    def write(self, pose=None, count=32, steps=(.62, .25, .08), shut=.1):
        p, n, c, s, top, v, fl, shade, f = self.done()
        key = np.column_stack([np.round(p, 4), np.round(n, 2), np.round(c, 2), np.round(s, 2)])
        _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True)
        f = back.ravel()[f]
        f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
        p, n, c, s, top, v, fl, shade = (x[first] for x in (p, n, c, s, top, v, fl, shade))
        lists, was = [], f
        for share in steps:
            g = was if share == 1 else fewer(f, p, n, c, share, shut)
            src, out = g.astype('u4').ravel().copy(), np.zeros(g.size, 'u4')
            mo.optimize_vertex_cache(out, src, len(src), len(p))
            lists.append(out.reshape(-1, 3))
        # Corners in the order in which the first step asks for them.
        order = np.concatenate([x.ravel() for x in lists])
        _, i = np.unique(order, return_index=True)
        kept = order[np.sort(i)]
        new = np.full(len(p), -1)
        new[kept] = np.arange(len(kept))
        lists = [new[x] for x in lists]
        p, n, c, s, top, v, fl, shade = (x[kept] for x in (p, n, c, s, top, v, fl, shade))
        run = self.frames(pose, count) if pose else np.zeros((0, len(self.joints), 3, 4))
        blob = np.zeros(len(p), dtype=[('p', '<f4', 3), ('n', 'i1', 4), ('c', 'u1', 4), ('s', 'u1', 4), ('j', 'u1', 4), ('w', 'u1', 4)])
        blob['p'], blob['n'][:, :3], blob['n'][:, 3] = p, np.round(n*127), np.round(np.clip(fl, 0, 1)*127)
        blob['c'][:, :3], blob['c'][:, 3] = np.round(np.clip(c, 0, 1)*255), np.round(shade*255)
        blob['s'], blob['j'] = np.round(np.clip(s, 0, 1)*255), top
        k = np.round(v*255).astype(int)
        k[:, 0] += 255-k.sum(1)
        blob['w'] = k
        mid = (p.min(0)+p.max(0))/2
        OUT.mkdir(parents=True, exist_ok=True)
        with open(OUT/(self.name+'.beast'), 'wb') as w:
            w.write(b'BST1'+struct.pack('<4I4f', len(p), len(steps), len(self.joints), len(run), *mid, float(np.linalg.norm(p-mid, axis=1).max())*1.25))
            w.write(struct.pack(f'<{len(steps)}I', *[len(x) for x in lists])+blob.tobytes())
            for x in lists:
                w.write(x.astype('<u4').tobytes())
            w.write(run.astype('<f4').tobytes())
        print(f'BEAST {self.name}: {len(p)} corners, {len(self.joints)} joints, triangles {[len(x) for x in lists]}, {(OUT/(self.name+".beast")).stat().st_size/1024:.0f} KB')


def turn(x=0., y=0., z=0.):
    cx, sx, cy, sy, cz, sz = m.cos(x), m.sin(x), m.cos(y), m.sin(y), m.cos(z), m.sin(z)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])@np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])@np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])


def normals(p, f):
    n = np.zeros_like(p)
    face = np.cross(p[f[:, 1]]-p[f[:, 0]], p[f[:, 2]]-p[f[:, 0]])
    for k in range(3):
        np.add.at(n, f[:, k], face)
    return unit(n)


def fewer(f, p, n, c, share, shut):
    src, out = f.astype('u4').ravel().copy(), np.zeros(f.size, 'u4')
    like = np.column_stack([n, c]).astype('f4').copy()
    k = mo.simplify_with_attributes(out, src, p.astype('f4').copy(), like, np.array([.25]*3+[.6]*3, 'f4'), vertex_lock=np.zeros(len(p), 'u1'), target_index_count=int(f.size*share)//3*3, target_error=shut)
    return out[:k].reshape(-1, 3)
