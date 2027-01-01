"""Shapes of the native models: every corner has a place, a normal, a paint and a surface.

Blender axes here (z is up). `surf` is what the light of the game adds later:
(gloss, metal, glow, sway), each 0 to 1. What is baked into the corners is in bake.py.
"""
import math as m
import random

import numpy as np

rnd = random.Random(11)
rng = np.random.default_rng(11)
TAU = 2*m.pi
# Kinds of surface.
MATT, STONE, WOOD, TILE, GOLD, GLASS = (.05, 0, 0, 0), (.16, 0, 0, 0), (.22, 0, 0, 0), (.62, 0, 0, 0), (.85, 1, 0, 0), (.95, 0, 0, 0)
LIGHT, LEAF, CLOTH = (.3, 0, 1, 0), (.12, 0, 0, .5), (.1, 0, 0, 1)


def rgb(c):
    """'rrggbb' to linear light."""
    return np.array([(int(c[i:i+2], 16)/255)**2.2 for i in (0, 2, 4)]) if isinstance(c, str) else np.asarray(c, float)


def mix(a, b, t):
    t = np.clip(np.asarray(t, float), 0, 1)[..., None]
    return rgb(a)*(1-t)+rgb(b)*t


def smooth(a, b, x):
    t = np.clip((np.asarray(x, float)-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


def unit(v):
    return v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def turn(x=0., y=0., z=0.):
    cx, sx, cy, sy, cz, sz = m.cos(x), m.sin(x), m.cos(y), m.sin(y), m.cos(z), m.sin(z)
    return (np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])@np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])@np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]))


def sheet(rows, cols, closed=False):
    """Triangles between neighbouring rows of a rows x cols list of corners."""
    i, j = np.meshgrid(np.arange(rows-1), np.arange(cols if closed else cols-1), indexing='ij')
    k = (j+1) % cols
    a, b, c, d = i*cols+j, i*cols+k, (i+1)*cols+k, (i+1)*cols+j
    return np.concatenate([np.stack([a, b, c], -1).reshape(-1, 3), np.stack([a, c, d], -1).reshape(-1, 3)])


class Model:
    def __init__(self):
        self.p, self.n, self.c, self.s, self.b, self.f, self.size = [], [], [], [], [], [], 0
        self.at, self.by = [np.eye(3)], [np.zeros(3)]

    # A frame of its own for a part: with model.place(...): everything is drawn there.
    def place(self, x=0., y=0., z=0., size=1., turned=0., tilt=0.):
        model = self

        class Frame:
            def __enter__(self):
                a, b = model.at[-1], model.by[-1]
                model.at.append(a@turn(tilt, 0, turned)*size)
                model.by.append(a@np.array((x, y, z), float)+b)

            def __exit__(self, *_):
                model.at.pop()
                model.by.pop()
        return Frame()

    def add(self, p, f, c, s=MATT, n=None, lie=None):
        # lie: where the corners are while the light is baked. A leaf lies flat on its crown then, grass on its
        # lawn, or half of them would turn their dark side to the sun.
        p, f = np.asarray(p, float).reshape(-1, 3), np.asarray(f, int).reshape(-1, 3)
        if n is None:
            n = np.zeros_like(p)
            face = np.cross(p[f[:, 1]]-p[f[:, 0]], p[f[:, 2]]-p[f[:, 0]])
            for k in range(3):
                np.add.at(n, f[:, k], face)
        a, b = self.at[-1], self.by[-1]
        self.p.append(p@a.T+b)
        self.b.append(self.p[-1] if lie is None else np.asarray(lie, float).reshape(-1, 3)@a.T+b)
        self.n.append(unit(np.asarray(n, float).reshape(-1, 3)@a.T))
        self.c.append(np.broadcast_to(rgb(c), p.shape).copy())
        self.s.append(np.broadcast_to(np.asarray(s, float), (len(p), 4)).copy())
        self.f.append(f+self.size)
        self.size += len(p)

    def done(self):
        return (np.concatenate(x) for x in (self.p, self.n, self.c, self.s, self.b, self.f))

    # ---- Solids ------------------------------------------------------------------------
    def box(self, at, size, c, s=MATT, turned=(0, 0, 0), soft=.02, cell=None, low=None):
        """A box whose edges are round. Large ones get more corners (`cell`), so that shade has somewhere to lie."""
        h = np.array(size, float)/2
        r = min(soft, h.min()*.95)
        T, at = turn(*turned), np.array(at, float)
        P, N, F, k = [], [], [], 0
        for ax in range(3):
            u, v = (ax+1) % 3, (ax+2) % 3
            nu = 1 if not cell else max(1, round(2*h[u]/cell))
            nv = 1 if not cell else max(1, round(2*h[v]/cell))
            for sg in (-1, 1):
                a, b = np.meshgrid(np.linspace(-1, 1, nu+1), np.linspace(-1, 1, nv+1), indexing='ij')
                q = np.zeros((a.size, 3))
                q[:, u], q[:, v], q[:, ax] = a.ravel()*(h[u]-r), b.ravel()*(h[v]-r), sg*h[ax]
                g = sheet(nu+1, nv+1)
                P.append(q)
                nn = np.zeros_like(q)
                nn[:, ax] = sg
                N.append(nn)
                F.append((g if sg < 0 else g[:, ::-1])[:, ::-1]+k)
                k += len(q)
        # The round edges: between two faces runs a strip of its own, corner to corner.
        for ax in range(3):
            u, v = (ax+1) % 3, (ax+2) % 3
            na = 1 if not cell else max(1, round(2*h[ax]/cell))
            line = np.linspace(-1, 1, na+1)*(h[ax]-r)
            for su in (-1, 1):
                for sv in (-1, 1):
                    q, nn = np.zeros((2*(na+1), 3)), np.zeros((2*(na+1), 3))
                    q[:, ax] = np.tile(line, 2)
                    q[:na+1, u], q[:na+1, v], nn[:na+1, u] = su*h[u], sv*(h[v]-r), su
                    q[na+1:, u], q[na+1:, v], nn[na+1:, v] = su*(h[u]-r), sv*h[v], sv
                    g = sheet(2, na+1)
                    P.append(q)
                    N.append(nn)
                    F.append((g[:, ::-1] if su*sv > 0 else g)+k)
                    k += len(q)
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    sg = np.array((sx, sy, sz), float)
                    q = np.stack([sg*(h-r)+np.eye(3)[i]*sg*r for i in range(3)])
                    P.append(q)
                    N.append(np.eye(3)*sg)
                    F.append(np.array([[0, 1, 2]] if sx*sy*sz > 0 else [[0, 2, 1]])+k)
                    k += 3
        P, N, F = np.concatenate(P), np.concatenate(N), np.concatenate(F)
        # Whatever way a strip was wound, its front is where its normals point.
        face = np.cross(P[F[:, 1]]-P[F[:, 0]], P[F[:, 2]]-P[F[:, 0]])
        back = (face*N[F].sum(1)).sum(1) < 0
        F[back] = F[back][:, ::-1]
        paint = rgb(c) if low is None else mix(low, c, smooth(-h[2], h[2], P[:, 2]))
        self.add(P@T.T+at, F, paint, s, N@T.T)

    def lathe(self, at, rows, seg=24, s=MATT, wave=None, squash=1., turned=(0, 0, 0), crease=.55):
        """Spins (radius, height, colour) around the z axis. Sharp bends of the line stay sharp."""
        T, at = turn(*turned), np.array(at, float)
        line = [(r, z, rgb(c)) for r, z, c in rows]
        # Cut the line where it bends, so that both sides keep their own normals.
        runs, run = [], [0]
        for i in range(1, len(line)):
            run.append(i)
            if i < len(line)-1:
                a = np.array((line[i][0]-line[i-1][0], line[i][1]-line[i-1][1]))
                b = np.array((line[i+1][0]-line[i][0], line[i+1][1]-line[i][1]))
                if np.linalg.norm(a)*np.linalg.norm(b) > 0 and a@b/np.linalg.norm(a)/np.linalg.norm(b) < crease:
                    runs.append(run)
                    run = [i]
        runs.append(run)
        ang = np.arange(seg+1)*TAU/seg
        for run in runs:
            P, N, C = [], [], []
            pts = np.array([(line[i][0], line[i][1]) for i in run])
            d = np.gradient(pts, axis=0) if len(run) > 1 else np.array([[0, 1.]])
            for i, (dr, dz) in zip(run, d):
                r, z, c = line[i]
                rr = r*(1 if wave is None else 1+wave(ang, z))
                P.append(np.stack([rr*np.cos(ang), rr*np.sin(ang)*squash, np.full(seg+1, z)], -1))
                N.append(np.stack([dz*np.cos(ang), dz*np.sin(ang)/squash, np.full(seg+1, -dr)], -1))
                C.append(np.broadcast_to(c, (seg+1, 3)))
            self.add(np.concatenate(P)@T.T+at, sheet(len(run), seg+1), np.concatenate(C), s, np.concatenate(N)@T.T)

    def ball(self, at, size, c, s=MATT, turned=(0, 0, 0), low=None, seg=14, square=1.):
        size, T = np.broadcast_to(np.asarray(size, float), 3), turn(*turned)
        rows = max(5, seg//2+1)
        a, b = np.meshgrid(np.linspace(-m.pi/2, m.pi/2, rows), np.arange(seg+1)*TAU/seg, indexing='ij')

        def pw(x, e):
            return np.sign(x)*np.abs(x)**e
        q = np.stack([pw(np.cos(a), square)*pw(np.cos(b), square), pw(np.cos(a), square)*pw(np.sin(b), square), pw(np.sin(a), square)], -1).reshape(-1, 3)
        n = unit(np.stack([pw(np.cos(a), 2-square)*pw(np.cos(b), 2-square), pw(np.cos(a), 2-square)*pw(np.sin(b), 2-square), pw(np.sin(a), 2-square)], -1).reshape(-1, 3)/size)
        p = (q*size)@T.T
        paint = rgb(c) if low is None else mix(low, c, smooth(-1, .6, p[:, 2]/max(1e-6, np.abs(p[:, 2]).max())))
        self.add(p+np.array(at), sheet(rows, seg+1), paint, s, n@T.T)

    def tube(self, points, radius, c, s=MATT, seg=7, steps=4, tip=None):
        """A bent pipe through the points."""
        q = np.array(points, float)
        rad = np.broadcast_to(np.asarray(radius, float), (len(q),))
        t = np.linspace(0, len(q)-1, (len(q)-1)*steps+1) if len(q) > 2 else np.arange(len(q), dtype=float)
        path, width = [], []
        for v in t:
            i = min(int(v), len(q)-2)
            u = v-i
            p0, p1, p2, p3 = (q[min(max(k, 0), len(q)-1)] for k in (i-1, i, i+1, i+2))
            path.append(.5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3))
            width.append(rad[i]*(1-u)+rad[i+1]*u)
        path = np.array(path)
        ahead = unit(np.gradient(path, axis=0))
        side = unit(np.cross(ahead, (.03, .06, 1) if np.abs(ahead[:, 2]).max() < .95 else (1, .05, .02)))
        up = np.cross(side, ahead)
        a = np.arange(seg+1)*TAU/seg
        n = side[:, None]*np.cos(a)[None, :, None]+up[:, None]*np.sin(a)[None, :, None]
        p = path[:, None]+np.array(width)[:, None, None]*n
        f = sheet(len(path), seg+1)
        flat = p.reshape(-1, 3)
        if (np.cross(flat[f[0, 1]]-flat[f[0, 0]], flat[f[0, 2]]-flat[f[0, 0]])@n.reshape(-1, 3)[f[0, 0]]) < 0:
            f = f[:, ::-1]
        paint = np.repeat(mix(c, c if tip is None else tip, t/t[-1])[:, None], seg+1, 1).reshape(-1, 3)
        self.add(flat, f, paint, s, n.reshape(-1, 3))

    def plate(self, outline, low, high, c, s=MATT, bevel=.02, side=None, cells=0):
        """A flat piece with any outline (counter-clockwise), a round rim and its top at `high`."""
        o = np.array(outline, float)
        k = len(o)
        mid = o.mean(0)
        prev, nxt = np.roll(o, 1, 0), np.roll(o, -1, 0)
        out = unit(unit(np.stack([(o-prev)[:, 1], -(o-prev)[:, 0]], -1))+unit(np.stack([(nxt-o)[:, 1], -(nxt-o)[:, 0]], -1)))
        inner = o-out*bevel
        rings = [inner]
        for i in range(cells):
            rings.append(mid+(inner-mid)*(1-(i+1)/(cells+1)))
        top = [np.column_stack([r, np.full(k, high)]) for r in rings]+[np.array([[*mid, high]])]
        P, F = np.concatenate(top), []
        for r in range(len(rings)-1):
            a, b = np.arange(k)+r*k, (np.arange(k)+1) % k+r*k
            F += [np.stack([a, b, b+k], -1), np.stack([a, b+k, a+k], -1)]
        last = (len(rings)-1)*k
        F.append(np.stack([np.arange(k)+last, (np.arange(k)+1) % k+last, np.full(k, len(P)-1)], -1))
        self.add(P, np.concatenate(F), c, s, np.tile((0, 0, 1.), (len(P), 1)))
        n3 = np.column_stack([out, np.zeros(k)])
        rim = np.concatenate([np.column_stack([inner, np.full(k, high)]), np.column_stack([o, np.full(k, high-bevel)]), np.column_stack([o, np.full(k, low)])])
        g = sheet(3, k, True)[:, ::-1]
        self.add(rim, g, c if side is None else np.concatenate([np.broadcast_to(rgb(c), (k, 3)), np.broadcast_to(rgb(side), (2*k, 3))]), s, np.concatenate([np.tile((0, 0, 1.), (k, 1)), n3, n3]))

    def leaves(self, blobs, count, size, tones, s=LEAF, core=True):
        """A crown: a few round masses under a coat of leaves, which are lit as one body."""
        dark, mid, light = tones
        whole = np.mean([b[0] for b in blobs], 0)
        area = np.array([np.mean(np.broadcast_to(b[1], 3))**2 for b in blobs])
        for (at, r), share in zip(blobs, area/area.sum()):
            at, r = np.array(at, float), np.broadcast_to(np.asarray(r, float), 3)
            if core:
                self.ball(at, r*.9, mix(dark, mid, .8), s, seg=12, low=mix(dark, mid, .25))
            k = int(count*share)
            d = unit(rng.normal(size=(k, 3)))
            p = at+d*r*rng.uniform(.88, 1.07, (k, 1))
            keep = np.ones(k, bool)
            for other, q in blobs:
                if not np.allclose(other, at):
                    keep &= np.linalg.norm((p-np.array(other))/np.broadcast_to(np.asarray(q, float), 3), axis=1) > .84
            p, d = p[keep], d[keep]
            k = len(p)
            look = unit(d*.8+unit(p-whole)*.5)
            tilt = unit(d+rng.normal(size=(k, 3))*.38)
            along = unit(np.cross(tilt, rng.normal(size=(k, 3))))
            across = np.cross(along, tilt)
            z = size*rng.uniform(.7, 1.3, (k, 1))
            q = np.stack([p-along*z*.62, p+across*z*.42+tilt*z*.1, p+along*z*.66, p-across*z*.42+tilt*z*.1], 1)
            f = np.array([[0, 1, 2], [0, 2, 3]])[None]+np.arange(k)[:, None, None]*4
            face = np.cross(q[:, 1]-q[:, 0], q[:, 2]-q[:, 0])
            f[(face*look).sum(1) < 0] = f[(face*look).sum(1) < 0][:, :, ::-1]
            flat = q-look[:, None]*((q-p[:, None])*look[:, None]).sum(2, keepdims=True)
            tone = np.clip(look[:, 2]*.42+.45+rng.normal(size=k)*.13, 0, 1)
            paint = mix(dark, mid, tone*2)*(tone < .5)[:, None]+mix(mid, light, tone*2-1)*(tone >= .5)[:, None]
            self.add(q.reshape(-1, 3), f.reshape(-1, 3), np.repeat(paint, 4, 0)*np.tile([[.9], [1], [1.08], [1]], (k, 1)), s, np.repeat(look, 4, 0), flat.reshape(-1, 3))

    def grass(self, points, tall, tones, lean=.4, wide=.13, normal=(0, 0, 1)):
        k = len(points)
        tall = np.broadcast_to(np.asarray(tall, float), (k,))*rng.uniform(.6, 1.3, k)
        a, b = rng.uniform(0, TAU, k), rng.uniform(0, TAU, k)
        way = np.stack([np.cos(a), np.sin(a), 0*a], -1)*(lean*tall*rng.uniform(.3, 1, k))[:, None]
        side = np.stack([np.cos(b), np.sin(b), 0*b], -1)*(tall*wide)[:, None]
        p = np.asarray(points, float)
        q = np.stack([p-side, p+side, p+way+np.array((0, 0, 1))*tall[:, None]], 1)
        flat = np.stack([p-side*.3, p+side*.3, p+np.cross((0, 0, 1), side)*.5], 1)+(0, 0, .03)
        t = rng.uniform(0, 1, k)
        low, high = mix(tones[0], tones[1], t*.5), mix(tones[0], tones[1], .6+t*.5)
        f = np.arange(k*3).reshape(-1, 3)
        s = np.tile(np.array([[.05, 0, 0, 0], [.05, 0, 0, 0], [.05, 0, 0, .6]]), (k, 1))
        self.add(q.reshape(-1, 3), f, np.stack([low, low, high], 1).reshape(-1, 3), s, np.tile(normal, (k*3, 1)), flat.reshape(-1, 3))

    def flower(self, at, c, size=.07, heart='ffcf4a', petals=5, look=(0, -.6, .8), stem=None):
        z = unit(np.array(look, float))
        x = unit(np.cross(z, (.3, .1, 1)))
        y = np.cross(z, x)
        at = np.array(at, float)
        if stem:
            self.tube([at-np.array((0, 0, stem)), at], size*.1, '4f9a4a', LEAF, seg=3)
        for i in range(petals):
            a = i*TAU/petals+rnd.random()
            d, e = x*m.cos(a)+y*m.sin(a), y*m.cos(a)-x*m.sin(a)
            q = [at, at+d*size*.6+e*size*.36+z*size*.16, at+d*size*1.05+z*size*.08, at+d*size*.6-e*size*.36+z*size*.16]
            self.add(q, [[0, 2, 1], [0, 3, 2]], mix(rgb(c)*.7, c, np.array((0, .8, 1, .8))), LEAF, np.tile(unit(z+d*.3), (4, 1)))
        self.ball(at+z*size*.1, size*.24, heart, MATT, seg=6)

    def star(self, at, size, c, s=GOLD, facing=(0, -1, 0), rays=4, thin=.34, deep=.26, roll=0.):
        """The four-pointed star of the islands."""
        z = unit(np.array(facing, float))
        x = unit(np.cross((0, 0, 1) if abs(z[2]) < .9 else (0, 1, 0), z))
        y = np.cross(z, x)
        at = np.array(at, float)
        k = rays*2
        rim = [at+(x*m.sin(i*TAU/k+roll)+y*m.cos(i*TAU/k+roll))*size*(1 if i % 2 == 0 else thin) for i in range(k)]
        for sg in (1, -1):
            for i in range(k):
                a, b, t = rim[i], rim[(i+1) % k], at+z*size*deep*sg
                self.add([a, b, t], [[0, 2, 1]] if sg > 0 else [[0, 1, 2]], c, s)
