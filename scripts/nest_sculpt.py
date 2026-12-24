"""Sculpt the animals of the treasure shelves in Tổ Ấm.

Every animal is a soft union of round shapes. The surface comes from marching
cubes, Blender takes the triangles down, and normals and shade are read from the
shapes themselves, so a small mesh still looks smooth.

  python scripts/nest_sculpt.py            (needs bpy==5.3.1 and scikit-image)

Writes public/art/nest-sculpt.bin (full) and nest-sculpt-low.bin (weak phones).
Each vertex keeps the number of its part. The game gives the parts their colours.
"""
import json, math, struct, sys
from pathlib import Path
import bpy, numpy as np
from skimage.measure import marching_cubes

HERE = Path(__file__).resolve().parent.parent / 'public' / 'art'


class Clay:
    def __init__(self):
        self.shapes, self.mirror = [], False

    def ball(self, at, r, part=0, k=.05, turn=0, roll=0, cut=False):
        r = (r, r, r) if np.isscalar(r) else r
        self.shapes.append(('ball', np.array(at, float), np.array(r, float), part, k, turn, roll, cut))
        return self

    def limb(self, a, b, r1, r2, part=0, k=.05):
        self.shapes.append(('limb', np.array(a, float), np.array(b, float), part, k, r1, r2, False))
        return self

    def path(self, points, radii, part=0, k=.03, steps=8):
        """A bent limb through all points, with a radius at each of them."""
        p = np.array(points, float); n = len(p)
        pad = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); line, rad = [], []
        for i in range(n - 1):
            a, b, c, d = pad[i], pad[i + 1], pad[i + 2], pad[i + 3]
            for t in np.linspace(0, 1, steps, endpoint=False):
                line.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
                rad.append(radii[i] + (radii[i + 1] - radii[i]) * t)
        line.append(p[-1]); rad.append(radii[-1])
        for i in range(len(line) - 1):
            self.limb(line[i], line[i + 1], rad[i], rad[i + 1], part, k if i in (0, len(line) - 2) else .012)
        return self

    def both(self, fn):
        """Draw a shape on the left, then again on the right."""
        fn(1); fn(-1); return self

    @staticmethod
    def one(s, p):
        if s[0] == 'ball':
            _, at, r, _, _, turn, roll, _ = s; q = p - at
            if turn:
                c, n = math.cos(turn), math.sin(turn); q = np.stack([q[:, 0], q[:, 1] * c - q[:, 2] * n, q[:, 1] * n + q[:, 2] * c], 1)
            if roll:
                c, n = math.cos(roll), math.sin(roll); q = np.stack([q[:, 0] * c - q[:, 1] * n, q[:, 0] * n + q[:, 1] * c, q[:, 2]], 1)
            a = np.linalg.norm(q / r, axis=1); b = np.linalg.norm(q / (r * r), axis=1)
            return a * (a - 1) / np.maximum(b, 1e-9)
        _, a, b, _, _, r1, r2, _ = s; ab = b - a; l = max(1e-9, ab @ ab)
        t = np.clip((p - a) @ ab / l, 0, 1)
        return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (r1 + (r2 - r1) * t)

    def field(self, p, near=None):
        d = np.full(len(p), 9.)
        for i, s in enumerate(self.shapes):
            k = s[4]
            if near is not None:
                lo, hi = near[i]; use = np.all((p > lo) & (p < hi), 1)
                if not use.any(): continue
            else: use = slice(None)
            e, was = self.one(s, p[use]), d[use]
            if s[7]:
                h = np.clip(.5 - .5 * (was + e) / k, 0, 1); d[use] = was + (-e - was) * h + k * h * (1 - h)
            else:
                h = np.clip(.5 + .5 * (e - was) / k, 0, 1); d[use] = e + (was - e) * h - k * h * (1 - h)
        return d

    def boxes(self, grow):
        out = []
        for s in self.shapes:
            if s[0] == 'ball': r = s[2].max(); lo, hi = s[1] - r, s[1] + r
            else: r = max(s[5], s[6]); lo, hi = np.minimum(s[1], s[2]) - r, np.maximum(s[1], s[2]) + r
            out.append((lo - grow - s[4], hi + grow + s[4]))
        return out

    def parts(self, p):
        best, who = np.full(len(p), 9.), np.zeros(len(p), int)
        for s in self.shapes:
            if s[7]: continue
            e = self.one(s, p); q = e < best; best[q] = e[q]; who[q] = s[3]
        return who

    def mesh(self, step, faces):
        solid = [b for b, s in zip(self.boxes(0), self.shapes) if not s[7]]
        lo, hi = np.min([b[0] for b in solid], 0) - step * 2, np.max([b[1] for b in solid], 0) + step * 2
        lo[1] = max(lo[1], -.02)
        n = np.ceil((hi - lo) / step).astype(int) + 1
        g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * step for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
        near, vol = self.boxes(step * 4), np.empty(len(g))
        for i in range(0, len(g), 400000): vol[i:i + 400000] = self.field(g[i:i + 400000], near)
        v, f, _, _ = marching_cubes(vol.reshape(n), 0, spacing=(step,) * 3); v += lo; f = f[:, ::-1]
        data = bpy.data.meshes.new('clay'); data.from_pydata(v.tolist(), [], f.tolist()); data.update()
        thing = bpy.data.objects.new('clay', data); bpy.context.collection.objects.link(thing)
        m = thing.modifiers.new('less', 'DECIMATE'); m.ratio = min(1, faces / len(f))
        got = thing.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); got.calc_loop_triangles()
        v = np.array([q.co for q in got.vertices]); f = np.array([t.vertices for t in got.loop_triangles])
        bpy.data.objects.remove(thing, do_unlink=True)
        e = .004; normal = np.stack([self.field(v + d) - self.field(v - d) for d in np.eye(3) * e], 1)
        normal /= np.maximum(1e-9, np.linalg.norm(normal, axis=1, keepdims=True))
        # Faces must look the way the shapes do.
        flat = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); back = (flat * normal[f].mean(1)).sum(1) < 0
        f[back] = f[back][:, ::-1]
        shade = np.zeros(len(v))
        for i, h in enumerate([.02, .05, .09, .15]): shade += np.clip(h - self.field(v + normal * h), 0, None) * (.62 ** i) / h
        return v, normal, self.parts(v), np.clip(1 - shade * .42, .35, 1), f


def rabbit():
    c = Clay()                                     # 0 fur, 1 inner ear and belly
    c.ball((0, .26, 0), (.2, .25, .18)).ball((0, .24, .08), (.13, .18, .12), 1, .03).ball((0, .60, .03), (.17, .155, .16), 0, .05).ball((0, .56, .15), (.085, .06, .06), 1, .03)
    def side(s):
        c.path([(s * .06, .70, 0), (s * .1, .88, -.03), (s * .13, 1.04, -.02)], [.045, .055, .028], 0, .04)
        c.path([(s * .068, .74, .038), (s * .104, .88, .018), (s * .13, .99, .012)], [.018, .03, .014], 1, .012)
        c.limb((s * .15, .42, .04), (s * .12, .36, .24), .062, .05, 0, .04); c.ball((s * .13, .06, .1), (.075, .06, .13), 0, .04); c.ball((s * .14, .16, .0), (.1, .13, .14), 0, .06)
        c.ball((s * .1, .555, .1), .055, 0, .04)
    c.both(side); return c.ball((0, .16, -.2), .075, 1, .02)


def dolphin():
    c = Clay()                                     # 0 back, 1 belly. It leaps along +z.
    c.path([(0, -.02, -.62), (0, .2, -.36), (0, .33, 0), (0, .24, .36), (0, .06, .56)], [.035, .1, .17, .145, .1], 0, .05)
    c.path([(0, .11, -.3), (0, .22, 0), (0, .15, .34), (0, .0, .54)], [.05, .125, .115, .07], 1, .04)
    c.limb((0, .03, .6), (0, -.09, .75), .06, .036, 1, .06); c.limb((0, .05, .6), (0, -.06, .74), .05, .03, 0, .04)
    c.path([(0, .46, .02), (0, .6, -.06), (0, .66, -.16)], [.06, .035, .012], 0, .05)
    def side(s):
        c.path([(s * .13, .17, .2), (s * .28, .06, .12), (s * .36, -.02, .0)], [.055, .04, .014], 0, .04)
        c.path([(0, -.04, -.62), (s * .14, -.12, -.74), (s * .25, -.13, -.82)], [.04, .042, .014], 0, .04)
    c.both(side); return c


def seahorse():
    c = Clay()                                     # 0 body, 1 belly, 2 fins. It looks to +z.
    c.path([(0, 1.36, .02), (0, 1.18, -.07), (0, .92, .02), (0, .62, .06), (0, .38, -.06), (0, .2, -.12), (0, .09, .0), (0, .16, .1), (0, .23, .04)], [.13, .1, .165, .15, .095, .065, .05, .04, .024], 0, .04)
    c.path([(0, 1.08, .06), (0, .9, .12), (0, .66, .14), (0, .46, .04)], [.07, .105, .095, .05], 1, .03)
    c.path([(0, 1.36, .08), (0, 1.31, .26), (0, 1.27, .36)], [.09, .042, .05], 0, .04)
    for i in range(5): c.ball((0, 1.5 - i * .085, -.02 - .05 * i + .01 * i * i), (.018, .055, .05), 2, .02)
    c.ball((0, .84, -.18), (.016, .15, .11), 2, .02)
    c.both(lambda s: c.ball((s * .13, 1.24, -.05), (.018, .07, .065), 2, .02)); return c


def horse():
    c = Clay()                                     # 0 coat, 1 mane and tail, 2 hooves. It gallops to +z.
    c.ball((0, .98, .0), (.2, .21, .40), 0, .05).ball((0, 1.0, .27), (.185, .21, .2), 0, .06).ball((0, 1.0, -.28), (.2, .21, .2), 0, .06)
    c.path([(0, 1.06, .34), (0, 1.3, .5), (0, 1.5, .56)], [.165, .115, .095], 0, .06)
    c.path([(0, 1.53, .55), (0, 1.46, .72), (0, 1.38, .84)], [.12, .088, .07], 0, .05).ball((0, 1.36, .85), (.07, .06, .06), 0, .03)
    c.path([(0, 1.7, .6), (0, 1.66, .42), (0, 1.46, .32), (0, 1.24, .2), (0, 1.12, .1)], [.045, .075, .075, .07, .035], 1, .03)
    c.path([(0, 1.69, .56), (.03, 1.6, .68)], [.045, .02], 1, .03)
    c.path([(0, 1.1, -.44), (0, 1.16, -.62), (0, .98, -.78), (0, .72, -.8), (0, .56, -.9)], [.05, .075, .1, .08, .02], 1, .03)
    def side(s):
        c.path([(s * .055, 1.62, .5), (s * .075, 1.74, .5)], [.04, .014], 0, .03)
        c.path([(s * .11, .86, .3), (s * .12, .7, .54), (s * .12, .46, .46)] if s > 0 else [(s * .11, .86, .3), (s * .12, .62, .42), (s * .12, .36, .5)], [.105, .066, .05], 0, .05)
        c.path([(s * .12, .9, -.3), (s * .13, .62, -.36), (s * .13, .36, -.56)] if s > 0 else [(s * .12, .9, -.3), (s * .13, .6, -.22), (s * .13, .34, -.3)], [.14, .075, .05], 0, .05)
        h, b = ((s * .12, .40, .44), (s * .13, .28, -.62)) if s > 0 else ((s * .12, .28, .52), (s * .13, .25, -.33))
        c.limb(h, (h[0], h[1] - .07, h[2] - .02), .055, .066, 2, .012); c.limb(b, (b[0], b[1] - .07, b[2] - .01), .055, .066, 2, .012)
    c.both(side); return c


def swan():
    c = Clay()                                     # 0 body, 1 beak
    c.ball((0, .3, -.02), (.25, .22, .42), 0, .06).path([(0, .3, -.36), (0, .4, -.52), (0, .52, -.62)], [.15, .09, .015], 0, .06)
    c.path([(0, .36, .3), (0, .6, .46), (0, .86, .36), (0, 1.06, .32), (0, 1.12, .44)], [.14, .075, .058, .06, .075], 0, .07)
    c.path([(0, 1.1, .5), (0, 1.03, .62)], [.036, .014], 1, .012)
    def side(s):
        c.ball((s * .2, .42, -.1), (.075, .2, .36), 0, .03, .22)
        for i in range(4): c.path([(s * .23, .52 - i * .07, .08 - i * .05), (s * (.27 + .012 * i), .6 - i * .1, -.3), (s * (.2 + .02 * i), .72 - i * .15, -.6 + i * .02)], [.05, .055, .012], 0, .014, 5)
    c.both(side); return c


def bear():
    c = Clay()                                     # 0 fur, 1 muzzle and paws, 2 scarf
    c.ball((0, .36, 0), (.3, .35, .27)).ball((0, .33, .12), (.2, .24, .18), 1, .04).ball((0, .86, .03), (.25, .22, .215), 0, .04).ball((0, .8, .2), (.11, .085, .085), 1, .03)
    c.path([(.2, .67, .06), (.0, .64, .2), (-.2, .67, .06), (0, .69, -.17), (.2, .67, .06)], [.062, .066, .062, .06, .062], 2, .012, 7)
    c.path([(.09, .62, .2), (.13, .5, .27), (.12, .36, .31)], [.05, .055, .05], 2, .012)
    def side(s):
        c.ball((s * .18, 1.05, 0), (.075, .075, .05), 0, .03).ball((s * .18, 1.05, .035), (.042, .042, .03), 1, .01)
        c.path([(s * .25, .56, .05), (s * .33, .4, .15), (s * .24, .28, .28)], [.1, .1, .095], 0, .04)
        c.ball((s * .2, .11, .22), (.12, .11, .2), 0, .04).ball((s * .2, .12, .4), (.075, .075, .035), 1, .012)
    c.both(side); return c


def whelp():
    c = Clay()                                     # 0 skin, 1 belly, 2 horns and ridge. A baby dragon, sitting.
    c.ball((0, .3, 0), (.2, .28, .19)).ball((0, .28, .09), (.13, .22, .13), 1, .03)
    c.path([(0, .5, .02), (0, .66, .05)], [.12, .11], 0, .05).ball((0, .76, .08), (.18, .16, .17), 0, .05).ball((0, .7, .23), (.105, .075, .09), 0, .05).ball((0, .655, .22), (.085, .045, .08), 1, .03)
    c.path([(0, .14, -.14), (.1, .08, -.36), (.32, .07, -.4), (.46, .1, -.24), (.46, .2, -.12)], [.13, .095, .07, .045, .02], 0, .05)
    for i, (y, z, r) in enumerate([(.92, -.0, .05), (.82, -.08, .05), (.62, -.1, .05), (.48, -.17, .055), (.32, -.2, .055)]): c.ball((0, y, z), (.018, r * 1.3, r), 2, .02)
    def side(s):
        c.path([(s * .09, .87, .02), (s * .14, 1.0, -.05), (s * .13, 1.1, -.12)], [.04, .028, .01], 2, .02)
        c.ball((s * .185, .78, .0), (.07, .035, .05), 0, .03, 0, s * .5)
        c.path([(s * .16, .42, .08), (s * .2, .32, .2), (s * .13, .28, .28)], [.055, .048, .045], 0, .04)
        c.ball((s * .15, .11, .04), (.1, .12, .14), 0, .05).ball((s * .16, .05, .17), (.07, .05, .11), 0, .03)
    c.both(side); return c


def loong():
    """The long dragon of Thăng Long, coiled up into the clouds."""
    c = Clay()                                     # 0 scales, 1 belly, 2 mane and ridge, 3 horns and claws
    line = [(-1.25, .5, -.3), (-.95, .34, .12), (-.42, .5, .3), (.12, .92, .12), (.62, 1.1, -.28), (.5, 1.46, -.5), (-.1, 1.62, -.34), (-.42, 1.96, .02), (-.06, 2.3, .24), (.42, 2.36, .3)]
    size = [.03, .1, .16, .19, .19, .18, .175, .165, .15, .14]
    c.path(line, size, 0, .04, 9)
    c.path([(x, y - .07, z + .035) for x, y, z in line], [s * .8 for s in size], 1, .02, 9)
    p, r = np.array(line), size
    for i in range(1, len(p) - 1):
        for t in (0, .33, .66):
            c.ball(p[i] + (p[i + 1] - p[i]) * t + (0, r[i] * .98, -.02), (.035, .085, .06), 2, .02)
    h = np.array([.62, 2.4, .42])
    c.ball(h, (.2, .165, .18), 0, .06).ball(h + (.2, -.05, .1), (.17, .085, .12), 0, .06).ball(h + (.32, -.015, .16), (.075, .055, .075), 0, .04).ball(h + (.17, -.15, .09), (.15, .038, .09), 1, .02)
    c.ball(h + (.24, -.105, .12), (.15, .028, .1), 1, .01, cut=True)
    for j, (dx, dy, dz) in enumerate([(-.3, .12, .16), (-.38, -.02, -.1), (-.3, .2, -.16), (-.36, -.12, .1), (-.22, -.24, -.06), (-.28, .3, .0)]): c.path([h + (-.1, 0, 0), h + np.array([dx, dy, dz]) * .75, h + np.array([dx * 1.5, dy + .06, dz * 1.2])], [.075, .055, .012], 2, .03, 5)
    for s in (1, -1):
        q = np.array([-.3, 0, .55]) * s * .5
        c.path([h + (-.02, .12, 0) + q * .35, h + (-.16, .3, 0) + q * .5, h + (-.3, .36, .0) + q * .6, h + (-.36, .5, 0) + q * .6], [.034, .03, .024, .01], 3, .02, 5)
        c.path([h + (.34, -.02, .16) + q * .18, h + (.5, .06, .2) + q * .8, h + (.46, -.12, .2) + q * 1.5, h + (.6, -.2, .24) + q * 1.7], [.016, .015, .012, .006], 2, .01, 6)
    def leg(at, knee, foot):
        c.path([at, knee, foot], [.1, .065, .045], 0, .05)
        f = np.array(foot)
        for a in (-.8, 0, .8): c.path([f, f + (math.sin(a) * .1, -.03, math.cos(a) * .1), f + (math.sin(a) * .15, -.1, math.cos(a) * .15)], [.032, .024, .008], 3, .01, 3)
    leg((-.42, .5, .3), (-.5, .3, .56), (-.3, .16, .6)); leg((.5, 1.06, -.15), (.78, .86, .08), (.62, .7, .24)); leg((-.4, 1.86, .02), (-.7, 1.7, .2), (-.62, 1.5, .38)); leg((.1, 2.28, .3), (.0, 2.06, .56), (.22, 1.94, .66))
    return c


def bird():
    c = Clay()                                     # 0 body, 1 breast, 2 beak and legs. Peacock and phoenix share it.
    c.ball((0, .62, -.02), (.17, .19, .28), 0, .05, .3).ball((0, .6, .14), (.13, .16, .14), 1, .04)
    c.path([(0, .68, .14), (0, .92, .24), (0, 1.12, .2), (0, 1.22, .24)], [.115, .068, .056, .08], 1, .05).ball((0, 1.24, .25), (.075, .072, .08), 1, .03)
    c.path([(0, 1.235, .31), (0, 1.2, .4)], [.026, .008], 2, .01).path([(0, .56, -.22), (0, .56, -.42)], [.11, .05], 0, .05)
    def side(s):
        c.ball((s * .15, .66, -.06), (.05, .13, .25), 0, .02, .3); c.path([(s * .07, .46, .0), (s * .075, .24, .04), (s * .075, .04, .0)], [.05, .02, .018], 2, .03)
        for a in (-.5, 0, .5): c.limb((s * .075, .03, .0), (s * .075 + math.sin(a) * .1, .015, math.cos(a) * .1), .016, .01, 2, .01)
    c.both(side); return c


ANIMALS = dict(rabbit=(rabbit, .014, 2000), dolphin=(dolphin, .015, 1500), seahorse=(seahorse, .014, 1900), horse=(horse, .017, 2600), swan=(swan, .014, 2000), bear=(bear, .016, 2100), whelp=(whelp, .014, 2500), loong=(loong, .02, 6500), bird=(bird, .013, 1700))


def pack(meshes):
    """A line of JSON that says where each mesh is, then the numbers."""
    head, body = {}, b''
    for name, (v, n, part, shade, f) in meshes.items():
        top = float(np.abs(v).max()); data = bytearray()
        q = np.zeros(len(v), dtype=[('p', '<i2', 3), ('n', 'i1', 3), ('k', 'u1'), ('s', 'u1'), ('_', 'u1')])
        q['p'] = np.round(v / top * 32767); q['n'] = np.round(n * 127); q['k'] = part; q['s'] = np.round(shade * 255)
        data += q.tobytes() + f.astype('<u2').tobytes()
        if len(data) % 4: data += b'\0' * (4 - len(data) % 4)
        head[name] = [len(body), len(v), len(f) * 3, round(top, 5)]; body += bytes(data)
    text = json.dumps(head, separators=(',', ':')).encode(); text += b' ' * (-(len(text) + 4) % 4)
    return struct.pack('<I', len(text)) + text + body


if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    full, low = {}, {}
    for name, (make, step, faces) in ANIMALS.items():
        clay = make(); full[name] = clay.mesh(step, faces); low[name] = clay.mesh(step * 1.5, faces * .36)
        print(name, len(full[name][4]), len(low[name][4]), flush=True)
    for file, set_ in (('nest-sculpt.bin', full), ('nest-sculpt-low.bin', low)):
        (HERE / file).write_bytes(pack(set_)); print(file, (HERE / file).stat().st_size // 1024, 'KB')
