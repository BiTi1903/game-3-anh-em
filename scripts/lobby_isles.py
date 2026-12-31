"""The lobby scenery: the floating islands and the terrace you stand on.

Everything shares one sun, one camera angle and one set of helpers, so the
pictures belong together. The sky is painted by lobby_sky.py. Run with Python and the bpy package, or Blender 5.3.1:
  python3 scripts/lobby_isles.py [garden pets reef mystery loading terrace podium atelier gate mark0 ... mark7]
podium is the floor of the login page, atelier the fitting room.
mystery is Đảo Kỳ Bí, the three islands in one. loading is the island of the
loading screen. gate is the way into Vườn Hộ Vệ, mark0-7 the sights its bosses give back.
SCALE multiplies the size in pixels, SAMPLES the quality, OUT is the folder.
"""
import math as m
import os
from pathlib import Path
import random
import sys

import bpy
import numpy as np
from mathutils import Euler, Vector, noise

ALL = ('garden', 'pets', 'reef', 'mystery', 'loading', 'terrace', 'podium', 'atelier', 'gate', *(f'mark{i}' for i in range(8)))
names = [a for a in sys.argv[1:] if a in ALL] or ALL
scale = float(os.getenv('SCALE', 1))
samples = int(os.getenv('SAMPLES', 48))
out = Path(os.getenv('OUT', Path(__file__).resolve().parents[1] / 'public/art'))
rnd = random.Random(7)
rng = np.random.default_rng(7)
SUN = np.array((-.46, -.52, .72))
SUN = SUN/np.linalg.norm(SUN)


def rgb(color):
    """'rrggbb' to linear light."""
    if not isinstance(color, str):
        return np.asarray(color, float)
    return np.array([(int(color[i:i+2], 16)/255)**2.2 for i in (0, 2, 4)])


def mix(a, b, t):
    t = np.clip(np.asarray(t, float), 0, 1)[..., None]
    return rgb(a)*(1-t)+rgb(b)*t


def smooth(a, b, x):
    t = np.clip((np.asarray(x, float)-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


class Pile:
    """Collects shapes and hands them to Blender as one mesh per material."""

    def __init__(self, rough=.75, flat=False, glow=0, soft=0, gloss=0, alpha=1, metal=0):
        self.settings, self.metal = (rough, flat, glow, soft, gloss, alpha), metal
        self.v, self.f, self.c, self.n, self.size = [], [], [], [], 0

    def add(self, verts, faces, colors, normals=None):
        verts = np.asarray(verts, float).reshape(-1, 3)
        colors = np.broadcast_to(rgb(colors), verts.shape)
        self.v.append(verts)
        self.c.append(colors)
        self.f.extend(np.asarray(faces)+self.size if not isinstance(faces, list) else [[i+self.size for i in f] for f in faces])
        if normals is not None:
            self.n.append(np.asarray(normals, float).reshape(-1, 3))
        self.size += len(verts)

    def build(self):
        if not self.v:
            return
        rough, flat, glow, soft, gloss, alpha = self.settings
        data = bpy.data.meshes.new('Pile')
        data.from_pydata(np.concatenate(self.v).tolist(), [], [list(map(int, f)) for f in self.f])
        layer = data.color_attributes.new('Paint', 'FLOAT_COLOR', 'POINT')
        paint = np.concatenate(self.c)
        layer.data.foreach_set('color', np.concatenate([paint, np.ones((len(paint), 1))], 1).ravel())
        data.polygons.foreach_set('use_smooth', [not flat]*len(data.polygons))
        if self.n:
            normals = np.concatenate(self.n)
            data.normals_split_custom_set_from_vertices((normals/np.linalg.norm(normals, axis=1, keepdims=True)).tolist())
        mat = bpy.data.materials.new('Paint')
        nodes, links = mat.node_tree.nodes, mat.node_tree.links
        shader = nodes.get('Principled BSDF')
        attribute = nodes.new('ShaderNodeAttribute')
        attribute.attribute_name = 'Paint'
        links.new(attribute.outputs['Color'], shader.inputs['Base Color'])
        shader.inputs['Roughness'].default_value = rough
        shader.inputs['Specular IOR Level'].default_value = .5 if gloss else .15
        shader.inputs['Coat Weight'].default_value = gloss
        if alpha < 1:
            shader.inputs['Alpha'].default_value = alpha
        shader.inputs['Metallic'].default_value = self.metal
        if soft:
            shader.inputs['Subsurface Weight'].default_value = soft
            shader.inputs['Subsurface Radius'].default_value = (.3, .3, .3)
        if glow:
            links.new(attribute.outputs['Color'], shader.inputs['Emission Color'])
            shader.inputs['Emission Strength'].default_value = glow
        data.materials.append(mat)
        obj = bpy.data.objects.new('Pile', data)
        bpy.context.scene.collection.objects.link(obj)


def grid(rows, columns, closed=True):
    """Quads between neighbouring rows of a rows x columns sheet."""
    i, j = np.meshgrid(np.arange(rows-1), np.arange(columns if closed else columns-1), indexing='ij')
    k = (j+1) % columns
    return np.stack([i*columns+j, i*columns+k, (i+1)*columns+k, (i+1)*columns+j], -1).reshape(-1, 4)


def turned(points, turn):
    return points if not any(turn) else points@np.array(Euler(turn).to_matrix()).T


def ball(pile, at, size, color, turn=(0, 0, 0), low=None, square=1, seg=24):
    """An ellipsoid. low tints its underside, square < 1 turns it into a soft box."""
    size = np.array((size,)*3 if isinstance(size, (int, float)) else size, float)
    rows = seg//2+1
    a, b = np.meshgrid(np.linspace(-m.pi/2, m.pi/2, rows), np.arange(seg)*2*m.pi/seg, indexing='ij')

    def power(x):
        return np.sign(x)*np.abs(x)**square
    unit = np.stack([power(np.cos(a))*power(np.cos(b)), power(np.cos(a))*power(np.sin(b)), power(np.sin(a))], -1).reshape(-1, 3)
    points = turned(unit*size, turn)
    paint = rgb(color) if low is None else mix(low, color, smooth(-1, .5, points[:, 2]/max(1e-6, np.abs(points[:, 2]).max())))
    pile.add(points+np.array(at), grid(rows, seg), paint)


def box(pile, at, size, color, turn=(0, 0, 0), soft=.18):
    ball(pile, at, np.array(size)/2*1.02, color, turn, square=soft, seg=32)


def lathe(pile, at, profile, seg=40, squash=1, turn=(0, 0, 0), wave=None):
    """Spins (radius, height, colour) points around the z axis."""
    a = np.arange(seg)*2*m.pi/seg
    rings, paint = [], []
    for r, z, color in profile:
        rr = r*(1 if wave is None else 1+wave(a, z))
        rings.append(np.stack([rr*np.cos(a), rr*np.sin(a)*squash, np.full(seg, z)], -1))
        paint.append(np.broadcast_to(rgb(color), (seg, 3)))
    pile.add(turned(np.concatenate(rings), turn)+np.array(at), grid(len(profile), seg), np.concatenate(paint))


def tube(pile, points, radius, color, tip=None, seg=10):
    """A bent pipe through the points. Radii may be given for each point."""
    points = np.array(points, float)
    radii = np.broadcast_to(np.asarray(radius, float), (len(points),))
    steps = np.linspace(0, len(points)-1, (len(points)-1)*6+1)
    path, width = [], []
    for s in steps:
        i = min(int(s), len(points)-2)
        t = s-i
        p0, p1, p2, p3 = (points[min(max(k, 0), len(points)-1)] for k in (i-1, i, i+1, i+2))
        path.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
        width.append(radii[i]*(1-t)+radii[i+1]*t)
    path = np.array(path)
    ahead = np.gradient(path, axis=0)
    ahead /= np.linalg.norm(ahead, axis=1, keepdims=True)+1e-9
    side = np.cross(ahead, (0, 1, .02))
    side /= np.linalg.norm(side, axis=1, keepdims=True)+1e-9
    up = np.cross(side, ahead)
    a = np.arange(seg)*2*m.pi/seg
    rings = path[:, None]+np.array(width)[:, None, None]*(side[:, None]*np.cos(a)[None, :, None]+up[:, None]*np.sin(a)[None, :, None])
    paint = np.repeat(mix(color, color if tip is None else tip, steps/steps[-1])[:, None], seg, 1)
    faces = [list(map(int, f)) for f in grid(len(path), seg)]+[list(range(seg)), list(range((len(path)-1)*seg, len(path)*seg))]
    pile.add(rings, faces, paint.reshape(-1, 3))


def leaves(pile, blobs, count, size, colors, long=1.25):
    """Foliage: small leaves over the outside of a few balls, shaded like the whole crown."""
    dark, mid, light = colors
    middle = np.mean([b[0] for b in blobs], 0)
    area = np.array([np.mean(np.broadcast_to(b[1], 3))**2 for b in blobs])
    for (at, radius), share in zip(blobs, area/area.sum()):
        at, radius = np.array(at, float), np.broadcast_to(np.asarray(radius, float), 3)
        ball(pile_inner, at, radius*.9, rgb(dark)*.9)
        n = int(count*share)
        d = rng.normal(size=(n, 3))
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        p = at+d*radius*rng.uniform(.9, 1.08, (n, 1))
        keep = np.ones(n, bool)
        for other, r in blobs:
            if other is not None and not np.allclose(other, at):
                keep &= np.linalg.norm((p-np.array(other))/np.broadcast_to(r, 3), axis=1) > .86
        p, d = p[keep], d[keep]
        n = len(p)
        whole = p-middle
        whole /= np.linalg.norm(whole, axis=1, keepdims=True)+1e-9
        shade = d*.75+whole*.45
        shade /= np.linalg.norm(shade, axis=1, keepdims=True)
        tilt = d+rng.normal(size=(n, 3))*.42
        tilt /= np.linalg.norm(tilt, axis=1, keepdims=True)
        along = np.cross(tilt, rng.normal(size=(n, 3)))
        along /= np.linalg.norm(along, axis=1, keepdims=True)
        across = np.cross(along, tilt)
        s = size*rng.uniform(.7, 1.25, (n, 1))
        corners = np.stack([p-along*s*long*.5, p+across*s*.5-along*s*.12, p+across*s*.42+along*s*long*.25, p+along*s*long*.5,
                            p-across*s*.42+along*s*long*.25, p-across*s*.5-along*s*.12], 1)
        # A face turned away from its shading normal renders black.
        looks = np.cross(corners[:, 1]-corners[:, 0], corners[:, 5]-corners[:, 0])
        away = (looks*shade).sum(1) < 0
        corners[away] = corners[away][:, ::-1]
        lit = (shade@SUN)*.5+.5+rng.normal(size=n)*.09
        paint = mix(dark, mid, smooth(.2, .62, lit))
        paint = paint*(1-smooth(.6, 1.02, lit)[:, None])+rgb(light)*smooth(.6, 1.02, lit)[:, None]
        pile.add(corners.reshape(-1, 3), np.arange(n*6).reshape(-1, 6), np.repeat(paint, 6, 0), np.repeat(shade, 6, 0))


def blades(pile, points, tall, colors, lean=.35, wide=.16, up=(0, -.25, 1)):
    """Grass. Every blade is one bent leaf that is lit like the ground under it."""
    dark, light = colors
    n = len(points)
    tall = np.broadcast_to(np.asarray(tall, float), (n,))*rng.uniform(.6, 1.25, n)
    a = rng.uniform(0, 2*m.pi, n)
    lean = rng.uniform(.2, 1, n)*lean*tall
    way = np.stack([np.cos(a), np.sin(a), np.zeros(n)], -1)
    face = rng.uniform(-.6, .6, n)
    side = np.stack([np.cos(face), np.sin(face), np.zeros(n)], -1)*(tall*wide)[:, None]
    top = np.array((0, 0, 1))
    half = points+way*(lean*.35)[:, None]+top*(tall*.6)[:, None]
    tip = points+way*lean[:, None]+top*tall[:, None]
    corners = np.stack([points-side, points+side, half+side*.8, tip, half-side*.8], 1)
    tone = rng.uniform(0, 1, n)
    base, end = mix(dark, light, tone*.4), mix(dark, light, .55+tone*.6)
    paint = np.stack([base, base, (base+end)/2, end, (base+end)/2], 1)
    pile.add(corners.reshape(-1, 3), np.arange(n*5).reshape(-1, 5), paint.reshape(-1, 3), np.broadcast_to(up, (n*5, 3)))


def flower(pile, at, color, size=.1, heart='ffc928', petals=5):
    """Faces the camera, so it still reads as a flower a few pixels wide."""
    at = np.array(at, float)
    right, over = np.array((1., 0, 0)), np.array((0, .5, .87))
    spin = rnd.uniform(0, 6)
    for j in range(petals):
        a = spin+j*2*m.pi/petals
        c = at+(right*m.cos(a)+over*m.sin(a))*size*.72
        ball(pile, c, (size*.52, size*.3, size*.5), color, low=rgb(color)*.8, seg=10)
    ball(pile, at+np.array((0, -.3, .15))*size, size*.4, heart, seg=10)


def flowers(at, color, count=6, spread=.28, tall=.2, size=.085):
    """A small clump with its own leaves."""
    x, y, z = at
    spots = [(x+rnd.gauss(0, spread), y+rnd.gauss(0, spread*.5)) for _ in range(count)]
    base = np.array([(px+rnd.gauss(0, .05), py+rnd.gauss(0, .04), z) for px, py in spots for _ in range(9)])
    blades(grass, base, tall*.95, ('2f7a2c', '79bb3b'), .7, .2)
    for i, (px, py) in enumerate(spots):
        flower(petals, (px, py-.02, z+tall*rnd.uniform(.85, 1.3)), color if i % 4 else mix(color, 'ffffff', .45), size*rnd.uniform(.85, 1.15))


def tree(at, size, colors, trunk='8a5a38', count=2600, lean=0, blobs=None):
    x, y, z = at
    tube(wood, [(x, y, z-.05), (x+lean*.3, y, z+.4*size), (x+lean, y, z+.85*size)], [.13*size, .09*size, .07*size], trunk, rgb(trunk)*.8)
    crown = blobs or [((0, 0, 1.25), .52), ((-.42, .05, 1.02), .38), ((.43, 0, 1.05), .4), ((.08, -.22, .98), .4), ((-.1, .1, 1.62), .36)]
    leaves(leaf, [((x+lean+a*size, y+b*size, z+c*size), r*size) for (a, b, c), r in crown], count*2, .095*size, colors)


GREEN = '23692f', '4f9f35', 'b5d94c'
PINK = 'c65a86', 'f193b4', 'ffdbe4'


def island(turf, soil, rx=2.02, ry=1.5, deep=1.75, tufts=5200, vines=True, bare=lambda x, y: np.zeros_like(x, bool)):
    """The floating base: a lawn that hangs over its edge and layered rock below."""
    phase = rnd.uniform(0, 6)

    def edge(a):
        return 1+.045*np.sin(3*a+phase)+.03*np.sin(5*a+phase*2)+.016*np.sin(11*a)
    seg = 120
    a = np.arange(seg)*2*m.pi/seg
    dark, mid, light = turf
    rings, paint = [], []
    for t in np.linspace(0, 1, 26):
        x, y = rx*edge(a)*t*np.cos(a), ry*edge(a)*t*np.sin(a)
        rings.append(np.stack([x, y, .05*(1-t*t)+0*x], -1))
        patch = np.array([noise.noise((px*1.3, py*1.7, phase)) for px, py in zip(x, y)])
        paint.append(mix(mid, light, .35+patch*.7-.15*y/ry))
    for r, z in ((1.025, -.03), (1.04, -.09), (1.035, -.16)):
        rings.append(np.stack([rx*edge(a)*r*np.cos(a), ry*edge(a)*r*np.sin(a), np.full(seg, z)], -1))
        paint.append(np.broadcast_to(mix(light, mid, -z*7), (seg, 3)))
    drip = .25+.1*np.sin(a*9+phase)+.07*np.sin(a*17+1)
    rings.append(np.stack([rx*edge(a)*1.0*np.cos(a), ry*edge(a)*1.0*np.sin(a), -drip], -1))
    paint.append(np.broadcast_to(rgb(dark), (seg, 3)))
    lawn.add(np.concatenate(rings), grid(len(rings), seg), np.concatenate(paint))

    # Rock: few corners and flat faces, so it looks chiselled next to the soft lawn.
    seg, rows = 30, 8
    points = np.zeros((rows+1, seg, 3))
    for i in range(rows+1):
        t = i/rows
        for j in range(seg):
            a = (j+.5*(i % 2))*2*m.pi/seg
            r = (.98*(1-t)**.8+.015)*edge(a)*(1+(.045 if i % 2 else -.03)+rnd.uniform(-.045, .045))
            fall = t*(1+.2*m.sin(a*3+phase)*m.sin(m.pi*t))
            points[i, j] = rx*r*m.cos(a), ry*r*m.sin(a), -.1-deep*fall+rnd.uniform(-.05, .05)*(t < 1)
    corners = points.reshape(-1, 3)[grid(rows+1, seg)]
    tint = [mix(soil[0], soil[1], i/rows+rnd.uniform(-.2, .2)) if i % 3 != 1 else mix(soil[0], soil[2], rnd.uniform(.5, 1)) for i in range(rows) for _ in range(seg)]
    rock.add(corners.reshape(-1, 3), np.arange(len(corners)*4).reshape(-1, 4), np.repeat(np.array(tint).reshape(-1, 3), 4, 0))
    if vines:
        for a in np.linspace(m.pi*1.08, m.pi*1.92, 8)+np.array([rnd.uniform(-.12, .12) for _ in range(8)]):
            x, y, long = rx*.99*m.cos(a), ry*.99*m.sin(a), rnd.uniform(.3, .75)
            n = int(long*130)
            t = rng.uniform(0, 1, n)
            spot = np.column_stack([x+rng.normal(size=n)*.05*(1.2-t)+.04*np.sin(t*5+a), np.full(n, y-.03)+.1*t, -.16-long*t])
            blades(grass, spot, .09, (dark, light), 1.2, .3)

    # Tufts over the lawn and hanging over the front edge.
    p = rng.uniform(-1, 1, (tufts*2, 2))
    angle = np.arctan2(p[:, 1], p[:, 0])
    p = p[np.hypot(p[:, 0], p[:, 1]) < edge(angle)*1.0]*np.array((rx, ry))
    p = p[~bare(p[:, 0], p[:, 1])]
    blades(grass, np.column_stack([p, np.full(len(p), .02)]), .1, (mix(mid, light, .1), mix(mid, light, .8)), .6, .22)
    a = rng.uniform(0, 2*m.pi, 1500)
    rim = np.stack([rx*edge(a)*1.03*np.cos(a), ry*edge(a)*1.03*np.sin(a), rng.uniform(-.12, 0, len(a))], -1)
    blades(grass, rim, .14, (mid, light), 1.1, .2)


def post(x, y, z=0., tall=.42):
    box(wood, (x, y, z+tall/2), (.1, .07, tall), 'fff6e6')
    ball(wood, (x, y, z+tall), (.058, .042, .06), 'fff6e6', seg=12)


def fence(points, z=0., tall=.42):
    for x, y in points:
        post(x, y, z, tall)
    for (x, y), (x2, y2) in zip(points, points[1:]):
        for h in (.4, .72):
            tube(wood, [(x, y-.03, z+tall*h), (x2, y2-.03, z+tall*h)], .026, 'f6e8d0')


def windmill(x, y, size=1.):
    def at(dx, dy, dz):
        return x+dx*size, y+dy*size, dz*size
    lathe(solid, at(0, 0, 0), [(r*size, z*size, c) for r, z, c in (
        (.6, 0, 'b9a68c'), (.6, .14, 'd6c6aa'), (.55, .17, 'e9dabc'), (.53, .2, 'fff3da'), (.47, .85, 'fff3da'),
        (.465, .86, 'a8683c'), (.475, .93, 'a8683c'), (.465, .94, 'fff3da'), (.4, 1.5, 'fff7e6'), (.4, 1.52, 'e8d3ac'))])
    # Shingled cap, one overlapping ring of tiles after another
    lathe(solid, at(0, 0, 0), [(.42*size, 1.48*size, '8e3524'), (.55*size, 1.5*size, 'b8452d'), (.05*size, 2.28*size, 'd65a37')])
    for row in range(8):
        t = row/8
        r, z = .56*(1-t)+.06*t, 1.53+.74*t
        count = max(6, int(24*(1-t*.8)))
        for j in range(count):
            a = (j+.5*(row % 2))*2*m.pi/count
            tone = mix('c94c30', 'f07b4c', rnd.uniform(0, 1))
            ball(solid, at(r*m.cos(a), r*m.sin(a), z), (r*size*3.3/count, .026*size, .085*size), tone, (.5, 0, a-m.pi/2), square=.6, seg=12)
    ball(solid, at(0, 0, 2.34), .07*size, 'ffc935', seg=16)
    # Door and window
    ball(solid, at(0, -.5, .33), (.17*size, .08*size, .3*size), '7b4526', square=.55)
    ball(solid, at(0, -.52, .33), (.135*size, .085*size, .265*size), 'a5623a', square=.55)
    ball(solid, at(.07, -.61, .32), .02*size, 'ffd75c', seg=8)
    ball(solid, at(0, -.44, 1.12), (.13*size, .06*size, .13*size), 'a8683c')
    ball(shiny, at(0, -.455, 1.12), (.095*size, .06*size, .095*size), '6fc8ea')
    # Sails
    hub = np.array(at(0, -.56, 1.5))
    for i in range(4):
        a = m.pi/4+i*m.pi/2+.22
        way, side = np.array((m.cos(a), 0, m.sin(a))), np.array((-m.sin(a), 0, m.cos(a)))
        tube(wood, [hub, hub+way*.98*size], .032*size, '9a6138')
        for k in range(5):
            c = hub+way*size*(.3+k*.155)
            tube(wood, [c, c+side*.27*size], .016*size, 'b98050', seg=6)
        box(solid, hub+way*size*.63+side*size*.15+np.array((0, .02, 0)), (.7*size, .02*size, .25*size), 'fffaf0', (0, -a, 0), .12)
        tube(wood, [hub+way*size*.28+side*.27*size, hub+way*size*.96+side*.27*size], .02*size, 'b98050', seg=6)
    ball(solid, hub+np.array((0, -.03, 0)), .085*size, 'ffb52e', seg=16)


def bed(x, y, wide, crop):
    """One raised row in its wooden frame."""
    box(wood, (x, y, .08), (wide+.12, .4, .17), 'b9814f')
    box(solid, (x, y, .13), (wide, .3, .16), '7a4a2c', soft=.3)
    count = max(2, round(wide/.27))
    for i in range(count):
        px = x-wide/2+(i+.5)*wide/count
        if crop == 'cabbage':
            for ring, (r, tone) in enumerate(((.15, '5fae4a'), (.115, '8fcf5d'), (.075, 'd3eda0'))):
                for j in range(7):
                    a = j*2*m.pi/7+ring*.4
                    ball(solid, (px+r*.55*m.cos(a), y+r*.5*m.sin(a)-.02*ring, .25+ring*.03), (r*.62, r*.55, r*.7), tone, seg=12)
        elif crop == 'carrot':
            ball(shiny, (px, y-.02, .24), (.075, .075, .1), 'ff8a2b', seg=14)
            base = np.repeat([(px, y, .3)], 16, 0)
            blades(grass, base+rng.normal(size=(16, 3))*.015, .25, ('2f8a2f', '86cf45'), .75, .13)
        else:
            leaves(leaf, [((px, y, .3), (.14, .12, .12))], 110, .1, GREEN)
            for d in (-1, 1):
                ball(shiny, (px+d*.07, y-.13, .25+.03*d), (.05, .045, .062), 'ef3b46', low='c42236', seg=12)


def garden():
    def bare(x, y):
        return (np.hypot((x+.72), (y-.42)) < .6) | ((np.abs(x-.66) < .9) & (y < .75) & (y > -.98))
    island(('3b7d2f', '6fb23a', 'a9d64a'), ('9a6644', '6f4a45', 'c08a5c'), bare=bare)
    windmill(-.78, .42)
    for (x, y, wide, crop) in ((.72, .5, 1.25, 'cabbage'), (.66, -.08, 1.42, 'carrot'), (.58, -.68, 1.55, 'berry')):
        bed(x, y, wide, crop)
    tree((1.5, .88, 0), .72, GREEN, count=2000)
    for x, y, z in ((1.22, .5, .76), (1.6, .46, .92), (1.42, .42, 1.12), (1.78, .55, .72)):
        ball(shiny, (x, y, z), .06, 'f04a3c', seg=14)
    fence([(1.72*m.cos(a), 1.24*m.sin(a)) for a in np.linspace(m.pi*1.03, m.pi*1.3, 5)], tall=.36)
    for i in range(5):
        ball(solid, (-.72+.07*i, -.32-.21*i, .035), (.15, .1, .035), 'e6d8bd', low='b9a98c', seg=16)
    flowers((-.05, -1.22, .02), 'ff7fa3', 5, .16)
    flowers((-1.5, .1, .02), 'ffd23f', 5, .13)
    flowers((1.52, -.5, .02), 'ffffff', 5, .13)


def pet(at, size, fur, light, dark):
    """A round friend that looks at the player."""
    x, y, z = at

    def ball_at(p, s, *rest, **more):
        ball(fluff, (x+p[0]*size, y+p[1]*size, z+p[2]*size), tuple(k*size for k in s), *rest, **more)
    ball_at((0, .05, .3), (.36, .32, .33), fur, low=dark)
    ball_at((0, -.17, .26), (.22, .15, .22), light)
    ball_at((0, 0, .82), (.5, .43, .43), fur, low=mix(fur, dark, .4))
    for s in (-1, 1):
        ball_at((s*.33, .05, 1.2), (.15, .1, .24), fur, (0, s*.38, 0))
        ball_at((s*.335, -.03, 1.19), (.085, .05, .16), light, (0, s*.38, 0))
        ball_at((s*.2, -.27, .05), (.13, .17, .09), fur)
        ball_at((s*.3, -.2, .42), (.09, .1, .15), fur, (0, -s*.5, 0))
        ball_at((s*.34, -.34, .72), (.085, .04, .05), 'ff9fae')
    ball_at((0, -.36, .73), (.2, .11, .13), light)
    ball_at((0, -.47, .78), (.045, .03, .032), '6b3a3a')
    for s in (-1, 1):
        ball(shiny, (x+s*.205*size, y-.385*size, z+.87*size), (.078*size, .04*size, .105*size), '2a1c2e')
        ball(solid, (x+(s*.205-.025)*size, y-.425*size, z+.91*size), .028*size, 'ffffff', seg=10)
    tube(solid, [(x-.06*size, y-.465*size, z+.71*size), (x, y-.475*size, z+.68*size), (x+.06*size, y-.465*size, z+.71*size)], .012*size, '6b3a3a', seg=6)


def pets():
    def bare(x, y):
        return (np.hypot(x-.72, y-.5) < .7) | (np.hypot(x+.42, (y+.45)*1.2) < .72)
    island(('4a8f4b', '86c65a', 'c8e26a'), ('a2707f', '6d5585', 'cf9a94'), bare=bare)
    # A little house with ears
    lathe(solid, (.74, .5, 0), [(.7, 0, 'd9b48c'), (.7, .1, 'f0d2a8'), (.655, .13, 'fff1dc'), (.63, .62, 'fff6e8'), (.6, .72, 'f2dcc0')])
    lathe(solid, (.74, .5, 0), [(.78, .66, 'd65f7f'), (.82, .7, 'ee7f98'), (.8, .8, 'f58ea4'), (.7, 1.06, 'f99fb1'), (.5, 1.3, 'fbaebd'), (.25, 1.43, 'ffbdc9'), (.01, 1.47, 'ffc6d0')])
    for s in (-1, 1):
        lathe(solid, (.74+s*.42, .42, 1.06), [(.26, 0, 'f58ea4'), (.21, .2, 'f993a8'), (.1, .4, 'fba7b7'), (.01, .47, 'ffb9c6')], turn=(0, s*.32, 0), squash=.6)
        lathe(solid, (.74+s*.43, .28, 1.09), [(.16, 0, 'ffe1e2'), (.12, .16, 'ffe1e2'), (.01, .32, 'ffeceb')], turn=(0, s*.32, 0), squash=.45)
    ball(solid, (.74, -.1, .33), (.27, .1, .36), 'c98a56', square=.75)
    ball(solid, (.74, -.13, .31), (.215, .1, .31), '6f4434', square=.8)
    for dx, dz, r in ((0, 0, .075), (-.1, .085, .038), (-.035, .125, .04), (.035, .125, .04), (.1, .085, .038)):
        ball(solid, (.74+dx, -.31, .9+dz), (r*1.1, .06, r), 'fffaf2', seg=14)
    # Nest with an egg and a friend
    for i in range(150):
        a = rnd.uniform(0, 2*m.pi)
        r, h = rnd.uniform(.5, .66), rnd.uniform(.04, .24)
        c, s = m.cos(a), m.sin(a)
        p = np.array((-.45+r*c, -.42+r*s*.8, h))
        d = np.array((-s, c*.8, rnd.uniform(-.25, .25)))*.2
        tube(wood, [p-d, p+np.array((c, s, 0))*.04, p+d], .022, mix('a8703a', 'f0c679', rnd.random()), seg=5)
    ball(solid, (-.45, -.42, .1), (.56, .45, .1), 'c98f4f')
    lathe(shiny, (-.74, -.38, .12), [(.02, 0, 'fff2d8'), (.17, .04, 'fff2d8'), (.27, .18, 'fff6e4'), (.27, .32, 'fffaf0'), (.19, .52, 'fffaf0'), (.09, .62, 'ffffff'), (.01, .65, 'ffffff')], turn=(0, -.16, 0))
    for dx, dz, r in ((-.1, .3, .06), (.06, .2, .05), (.05, .45, .045), (-.12, .5, .035)):
        ball(shiny, (-.78+dx, -.62+.18*abs(dz-.3), .12+dz), (r, .04, r), '7cc8c9', seg=14)
    pet((-.2, -.5, .13), .82, 'ffb45e', 'fff1d8', 'e07f3a')
    tree((-1.3, .62, 0), .95, PINK, '8b5a4a', 3000)
    tree((1.66, .5, 0), .5, PINK, '8b5a4a', 1200)
    lathe(shiny, (.9, -.92, .17), [(.01, -.15, 'ff6d6d'), (.1, -.12, 'ff6d6d'), (.15, -.04, 'ff6d6d'), (.152, -.03, 'fff6e4'), (.152, .03, 'fff6e4'), (.15, .04, '46b5c4'), (.1, .12, '46b5c4'), (.01, .15, '46b5c4')], turn=(.3, .5, 0))
    flowers((1.45, -.5, .02), 'ffffff', 6, .14)
    flowers((-1.42, -.42, .02), 'c79bff', 6, .13)
    flowers((.3, -1.2, .02), 'ff86ab', 5, .13)


def palm(x, y, tall, lean):
    top = (x+lean, y, tall)
    tube(wood, [(x, y, -.05), (x+lean*.25, y, tall*.45), top], [.12, .085, .065], 'a8754a', 'c99a68')
    for i in range(1, 9):
        t = i/9
        ball(wood, (x+lean*t*t, y, tall*t), (.115-.045*t, .115-.045*t, .022), '8a5c3a', seg=14)
    for i in range(9):
        a = i*2*m.pi/9+.2
        way = np.array((m.cos(a), m.sin(a)*.8, 0))
        side = np.array((-m.sin(a), m.cos(a), 0))
        for k in range(15):
            t = k/14
            c = np.array(top)+way*.88*t+np.array((0, 0, .28*m.sin(t*2.6)-.42*t*t))
            for s in (-1, 1):
                long = .27*m.sin(m.pi*(.12+.8*t))+.05
                end = c+side*s*long+way*.12+np.array((0, 0, -.1))
                w = way*.05
                tone = mix('2f8f3c', 'a5dc4f', .2+.6*t+rnd.uniform(-.15, .2))
                leaf.add([c-w, c+w, end][::s], [[0, 1, 2]], tone, np.tile(np.array((s*side[0]*.3, s*side[1]*.3-.2, 1)), (3, 1)))
    for dx, dy in ((-.08, -.09), (.09, -.07), (0, .08)):
        ball(solid, (top[0]+dx, top[1]+dy, tall-.08), .075, '9a6236', seg=14)


def coral(x, y, size, color, tip):
    for i in range(7):
        a = -1.05+i*.35+rnd.uniform(-.08, .08)
        long = size*rnd.uniform(.7, 1.05)*(1-.22*abs(a))
        mid = (x+m.sin(a)*long*.4, y+rnd.uniform(-.08, .08), long*.55)
        end = (x+m.sin(a)*long*.75, y+rnd.uniform(-.1, .1), long*m.cos(a*.5))
        tube(solid, [(x, y, 0), mid, end], [.075*size, .06*size, .05*size], color, tip)
        ball(solid, end, .062*size, tip, seg=12)
        fork = (mid[0]+m.sin(a+.6)*long*.28, mid[1]-.03, mid[2]+long*.28)
        tube(solid, [mid, fork], [.05*size, .042*size], color, tip)
        ball(solid, fork, .05*size, tip, seg=12)


def reef():
    sand = 'd8a765', 'f3d08f', 'ffedc0'
    island(sand, ('4a9a9b', '2e6480', '8ecdbb'), tufts=0, vines=False)
    # Lagoon with a pale shallow rim and foam
    seg = 96
    a = np.arange(seg)*2*m.pi/seg
    shore = 1+.05*np.sin(3*a+1)+.03*np.sin(5*a)
    rings, paint = [], []
    for t in np.linspace(0, 1, 30):
        x, y = 1.5*shore*t*np.cos(a), 1.06*shore*t*np.sin(a)-.12
        rings.append(np.stack([x, y, .1+.012*np.sin(x*9+y*5)*np.sin(y*11-x*3)], -1))
        ripple = np.array([abs(noise.noise((px*2.6, py*3.4, 3))) for px, py in zip(x, y)])
        paint.append(mix(mix('0f9fc0', '35cbd6', t*1.1), 'd5fbf4', np.clip(smooth(.09, .0, ripple)*.5+smooth(.88, 1, t)*.75, 0, 1)))
    water.add(np.concatenate(rings), grid(30, seg), np.concatenate(paint))
    foam = [(1.52*(1+.05*m.sin(3*b+1)+.03*m.sin(5*b))*m.cos(b), 1.08*(1+.05*m.sin(3*b+1)+.03*m.sin(5*b))*m.sin(b)-.12, .1) for b in np.linspace(0, 2*m.pi, 60)]
    tube(solid, foam, .035, 'ffffff')
    # Clownfish leaping over a ring of splashes
    p, tilt = np.array((.02, -.42, 1.08)), .5
    c, s = m.cos(tilt), m.sin(tilt)

    def at(x, y, z):
        return p+np.array((c*x+s*z, y, -s*x+c*z))*.92
    seg, rows = 40, 48
    b = np.arange(seg)*2*m.pi/seg
    body, paint = [], []
    for t in np.linspace(-1, 1, rows):
        thick = max(0, 1-abs(t)**2.3)**.62*(1-.18*t)
        ring = np.stack([np.full(seg, t*.72), .27*thick*np.cos(b), .46*thick*np.sin(b)], -1)
        body.append(np.array([at(*q) for q in ring]))
        x = t*.72+.035*np.cos(b*2)
        white = np.maximum.reduce([smooth(.075, .045, np.abs(x-k)) for k in (-.3, .12, .5)])
        line = np.maximum.reduce([smooth(.115, .085, np.abs(x-k)) for k in (-.3, .12, .5)])
        tone = mix('ff7a1f', 'ffa23d', np.sin(b)*.4+.3)
        tone = tone*(1-line[:, None])+rgb('3b2430')*line[:, None]
        paint.append(tone*(1-white[:, None])+rgb('fffaf2')*white[:, None])
    shiny.add(np.concatenate(body), grid(rows, seg), np.concatenate(paint))
    for x, z, sx, sz, r in ((.9, .15, .25, .17, .5), (.9, -.15, .25, .17, -.5), (-.02, .47, .33, .15, .1), (.12, -.44, .18, .11, -.5)):
        ball(shiny, at(x, 0, z), (sx*.92, .035, sz*.92), 'ff9a35', (0, tilt-r, 0), low='e9641b')
    ball(shiny, at(.02, -.27, -.1), (.17, .04, .11), 'ffb458', (0, tilt+.5, .3))
    ball(solid, at(-.46, -.17, .1), (.1, .07, .115), 'ffffff')
    ball(shiny, at(-.48, -.225, .1), (.062, .04, .078), '1c1b30')
    ball(solid, at(-.5, -.262, .135), .021, 'ffffff', seg=8)
    tube(solid, [at(-.66, -.07, -.09), at(-.58, -.13, -.15), at(-.49, -.17, -.12)], .014, '8a2f12', seg=6)
    for i in range(12):
        b = i*2*m.pi/12
        r = rnd.uniform(.26, .4)
        x, y = .42+r*m.cos(b), -.34+r*.6*m.sin(b)
        lathe(water, (x, y, .08), [(.05, 0, 'd8fbf8'), (.035, .12, 'c8f6f6'), (.004, rnd.uniform(.24, .36), 'ffffff')], seg=10, turn=(-m.sin(b)*.5, m.cos(b)*.5, 0))
        ball(water, (x+m.cos(b)*.12, y-.05, rnd.uniform(.35, .7)), rnd.uniform(.022, .045), 'e8ffff', seg=10)
    ball(water, (.42, -.34, .1), (.36, .22, .035), 'f2ffff')
    # Giant clam with its pearl
    for k in range(9):
        a = m.pi*(k+.5)/9
        ball(shiny, (-.92+.33*m.cos(a), .62, .2+.4*m.sin(a)), (.085, .08, .34), mix('ff9db4', 'ffd5da', k % 2), (0, m.pi/2-a, 0), low='e97795')
    ball(shiny, (-.92, .45, .15), (.42, .26, .1), 'ffc3cd', low='e97795')
    ball(shiny, (-.92, .36, .3), .14, 'fffaf4', low='e8d8e8')
    palm(1.0, .72, 1.6, .2)
    coral(-1.62, .12, .8, 'ef5f6c', 'ffb1a4')
    coral(1.62, -.08, .72, '8a6be0', 'd3c0ff')
    coral(-.36, 1.04, .75, 'f59a3c', 'ffdc96')
    for x, y, s in ((1.3, -.78, .17), (1.5, -.62, .1), (-1.36, -.72, .14)):
        ball(rock, (x, y, .08), (s*1.2, s, s*.8), 'b9b2a6', seg=8)
    for i in range(5):
        a = m.pi/2+i*2*m.pi/5
        ball(solid, (-.95+.085*m.cos(a), -1.2+.05*m.sin(a), .1+.07*m.sin(a)), (.095, .04, .045), 'ff8f4a', (0, -a, 0), seg=14)


GOLD = 'ffc65c'
MARBLE = 'cfc0e6', 'fff3ea'
CORAL = 'b8486f', 'ff93b0', 'ffdce0'
LILAC = '5c4bb4', '9c8af0', 'dcd2ff'
AZURE = '3f62c4', '7fa8f6', 'd3e6ff'
FERN = '1f5a4a', '3f8f5c', 'a5cf72'


def lavender(x, y, count=16, spread=.34, z=0.):
    for _ in range(count):
        px, py = x+rnd.gauss(0, spread), y+rnd.gauss(0, spread*.45)
        tall = rnd.uniform(.34, .56)
        tube(wood, [(px, py, z), (px+rnd.uniform(-.05, .05), py, z+tall)], .01, '5d9a45', seg=5)
        for k in range(7):
            ball(petals, (px+rnd.uniform(-.02, .02), py-.01, z+tall-.2+k*.045), (.034-.003*k, .034, .03), mix('8a6be0', 'c9b0ff', k/6), seg=8)
    blades(grass, np.array([(x+rnd.gauss(0, spread), y+rnd.gauss(0, spread*.45), z) for _ in range(count*9)]), .3, ('2f7a55', '7dbd6c'), .5, .1)


def slab(pile, inner, outer, a0, a1, low, top, tone, bevel=.02, seg=8):
    """One curved paving stone with a soft edge."""
    steps = np.linspace(a0, a1, seg)
    sheet = [np.stack([r*np.cos(steps), r*np.sin(steps), np.full(seg, z)], -1) for r, z in (
        (inner, low), (inner, top-bevel*.6), (inner+bevel, top), (outer-bevel, top), (outer, top-bevel*.6), (outer, low))]
    faces = [list(map(int, f)) for f in grid(6, seg, False)]+[[k*seg for k in range(6)], [k*seg+seg-1 for k in range(6)]]
    pile.add(np.concatenate(sheet), faces, tone)


def ring(inner, outer, low, top, color, pile=None, seg=160, part=None):
    """A band around the plaza, gold unless told otherwise. part draws it only between two angles."""
    if part:
        slab(pile or metal, inner, outer, *part, low, top, color, .01, seg)
        return
    lathe(pile or metal, (0, 0, 0), [(outer, low, color), (outer, top-.01, color), (outer-.012, top, color), (inner+.012, top, color), (inner, top-.01, color), (inner, low, color)], seg=seg)


def bloom(x, y, z, r, tones, count=150):
    """A hydrangea: a ball of small flowers with a few leaves under it."""
    d = rng.normal(size=(count, 3))
    d[:, 1] = -np.abs(d[:, 1])*.9+.25*d[:, 1]
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    ball(petals, (x, y, z), r*.9, tones[0], seg=16)
    for n in d:
        lit = float(np.clip(n@SUN*.5+.5+rnd.uniform(-.12, .12), 0, 1))
        tone = mix(tones[0], tones[1], min(1, lit*1.7)) if lit < .58 else mix(tones[1], tones[2], (lit-.58)*2.4)
        flower(petals, np.array((x, y, z))+n*r, tone, r*.2, rgb(tones[2]), 4)
    a = rng.uniform(0, 2*m.pi, 26)
    blades(grass, np.stack([x+r*.8*np.cos(a), y+r*.5*np.sin(a), np.full(26, z-r*.75)], -1), r*.95, (FERN[0], FERN[1]), 1.1, .3)


def lamp(x, y, z, size=1.):
    """A lantern of gold and glass."""
    k = size
    lathe(metal, (x, y, z), [(.1*k, 0, GOLD), (.1*k, .03*k, GOLD), (.13*k, .05*k, GOLD), (.13*k, .08*k, GOLD), (.01, .08*k, GOLD)], seg=6)
    ball(glow, (x, y, z+.22*k), (.075*k, .075*k, .115*k), 'ffc46a', seg=16)
    for i in range(6):
        a = i*m.pi/3
        tube(metal, [(x+.12*k*m.cos(a), y+.12*k*m.sin(a), z+.07*k), (x+.12*k*m.cos(a), y+.12*k*m.sin(a), z+.38*k)], .011*k, GOLD, seg=6)
    lathe(metal, (x, y, z+.38*k), [(.16*k, 0, GOLD), (.15*k, .03*k, GOLD), (.09*k, .1*k, GOLD), (.03*k, .15*k, GOLD), (.035*k, .19*k, GOLD), (.004, .27*k, GOLD)], seg=6)
    bpy.ops.object.light_add(type='POINT', location=(x, y-.2, z+.22*k))
    bpy.context.object.data.energy, bpy.context.object.data.color, bpy.context.object.data.shadow_soft_size = 16*k*k, (1, .62, .26), .15


def star(points, long, short, z, tall, colors, pile, turn=0.):
    """An inlaid star, each ray cut along its middle."""
    for i in range(points):
        a = turn+i*2*m.pi/points
        tip = np.array((long*m.cos(a), long*m.sin(a), z))
        top = np.array((0, 0, z+tall))
        for s, tone in ((-1, colors[0]), (1, colors[1])):
            b = a+s*m.pi/points
            side = np.array((short*m.cos(b), short*m.sin(b), z))
            pile.add([top, tip, side] if s > 0 else [top, side, tip], [[0, 1, 2]], tone)


def dais(z=0., steps=True):
    """The round floor the players stand on: marble, gold and a star of lapis."""
    lathe(paving, (0, 0, z), [(2.58, -.4, MARBLE[0]), (2.58, .05, MARBLE[1]), (.01, .05, MARBLE[1])], seg=160)
    ring(2.5, 2.62, z-.02, z+.105, GOLD)
    for i in range(24):
        a = i*m.pi/12
        slab(paving, 1.93, 2.49, a+.008, a+m.pi/12-.008, z, z+.095, mix('e7d9f2', 'fff8f0', rnd.random()), seg=12)
    ring(1.87, 1.93, z, z+.1, GOLD)
    ring(1.45, 1.87, z, z+.085, '2b2f8f', enamel)
    for i in range(16):
        a = i*m.pi/8
        c, r = np.array((1.66*m.cos(a), 1.66*m.sin(a), z+.088)), .1 if i % 2 else .16
        corners = [c+np.array((r*k*m.cos(b+a), r*k*m.sin(b+a), 0)) for b, k in ((j*m.pi/4, 1 if j % 2 == 0 else .3) for j in range(8))]
        (rune if i % 2 == 0 else metal).add([*corners, c+np.array((0, 0, .006))], [[8, j, (j+1) % 8] for j in range(8)], '86f4ff' if i % 2 == 0 else GOLD)
    ring(1.39, 1.45, z, z+.1, GOLD)
    ring(.01, 1.39, z, z+.088, 'f7ecf6', paving)
    star(8, 1.02, .3, z+.09, .012, ('5aa7e8', 'b9e6ff'), enamel, m.pi/8)
    star(4, 1.34, .32, z+.094, .02, ('e39a2e', 'ffe28f'), metal, m.pi/2)
    ring(.17, .22, z, z+.12, GOLD)
    ball(rune, (0, 0, z+.1), (.17, .17, .03), 'b8fbff', seg=32)
    if steps:
        for r, top in ((3.0, -.03), (3.38, -.16)):
            ring(r-.05, r, z-.4, z+top+.012, GOLD)
            for i in range(32):
                a = i*m.pi/16
                slab(paving, r-.5, r-.05, a+.005, a+m.pi/16-.005, z-.4, z+top, mix('ded0ec', 'fff5ee', rnd.random()), seg=8)


def terrace():
    """A marble terrace above the clouds at sunset, with the round floor the players stand on.
    One picture width is 16 units. The floor is centred on the origin."""
    dais()
    # A ring of shining water with lotus on it
    lathe(water, (0, 0, 0), [(4.2, -.31, '2c7fd0'), (3.95, -.31, '48b4e6'), (3.6, -.31, '7fe3f2'), (3.38, -.31, 'b9fbff')], seg=160)
    ring(4.18, 4.3, -.5, -.2, GOLD)
    for i in range(70):
        a, r = rnd.uniform(0, 2*m.pi), rnd.uniform(3.5, 4.1)
        ball(rune, (r*m.cos(a), r*m.sin(a), -.3), (.035*rnd.uniform(.5, 1.3), .02, .006), 'd9ffff', seg=8)
    for a in (.42, .9, 2.35, 2.75, 3.55, 5.0, 5.75, 4.35):
        x, y = 3.8*m.cos(a), 3.8*m.sin(a)
        for dx, dy, r in ((.17, .05, .17), (-.18, -.04, .14)):
            ball(solid, (x+dx, y+dy, -.295), (r, r, .012), '3f9f74', low='2a7a5c', seg=20)
        for k, (n, out_, up) in enumerate(((8, .13, .05), (7, .09, .1), (5, .045, .13))):
            for j in range(n):
                b = j*2*m.pi/n+k*.4
                ball(petals, (x+out_*m.cos(b), y+out_*m.sin(b), -.27+up), (.075, .035, .05), mix('ff8fc0', 'ffeef6', k/2.4), (0, -.5-.3*k, b), seg=10)
        ball(glow, (x, y, -.14), .03, 'ffd070', seg=8)

    # Marble floor in rings around the plaza, a gold line after every second one
    radii = [4.3, 5.1, 5.9, 6.0, 6.95, 7.9, 8.0, 9.1, 10.3, 10.4, 11.8, 13.2]
    for r0, r1 in zip(radii, radii[1:]):
        if r1-r0 < .2:
            high = m.asin(min(1, 4.5/r1))
            ring(r0, r1, -.5, -.205, GOLD, seg=220, part=(-m.pi-high, high))
            continue
        n = int(2*m.pi*r0/1.25)
        for i in range(n):
            a = (i+.5*(int(r0*10) % 2))*2*m.pi/n
            mid = (r0+r1)/2
            if mid*m.sin(a) > 4.8 or abs(mid*m.cos(a)) > 9.4:
                continue
            slab(paving, r0+.006, r1-.006, a+.012/r0, a+2*m.pi/n-.012/r0, -.5, -.21, mix('c9b8e4', 'fff1ea', rnd.uniform(.1, 1)), seg=8)

    def far(x):
        return 4.75-.02*x*x
    # Balustrade: pillars with lanterns, turned balusters between them
    pillars = [(x, far(x)) for x in (-8.4, -6.6, -4.8, -3.0, 3.0, 4.8, 6.6, 8.4)]
    for x, y in pillars:
        box(stone, (x, y, .22), (.42, .42, .86), 'fdf0ec')
        box(stone, (x, y, -.16), (.54, .54, .14), 'efe0ee')
        box(metal, (x, y, .665), (.5, .5, .04), GOLD, soft=.12)
        box(stone, (x, y, .72), (.52, .52, .07), 'fff6f0')
        lamp(x, y, .76, 1.35)
    spans = list(zip(pillars, pillars[1:]))
    for (x, y), (x2, y2) in spans:
        # The middle stays open: steps that lead out to the clouds, between two curved walls
        if x == -3.0:
            continue
        for z, w, h in ((-.18, .3, .1), (.56, .32, .1)):
            points = np.linspace((x+.2, y), (x2-.2, y2), 2)
            mid = points.mean(0)
            box(stone, (*mid, z), (abs(x2-x)-.3, w, h), 'fff4ee', (0, 0, m.atan2(y2-y, x2-x)), soft=.1)
        box(metal, (*mid, .62), (abs(x2-x)-.3, .2, .025), GOLD, (0, 0, m.atan2(y2-y, x2-x)), soft=.1)
        for k in range(6):
            t = (k+.9)/6.8
            lathe(stone, (x+(x2-x)*t, y+(y2-y)*t, -.12), [(.075, 0, 'f0e2f0'), (.05, .06, 'f6eaf2'), (.085, .22, 'fff6f0'), (.04, .45, 'f6eaf2'), (.07, .55, 'fff6f0'), (.07, .64, 'fff6f0')], seg=16)
    box(stone, (0, far(0)+.1, -.24), (5.7, .5, .1), 'fff1ec', soft=.08)
    box(metal, (0, far(0)-.13, -.18), (5.7, .05, .03), GOLD, soft=.08)
    # Garlands of flowers over the balustrade
    for (x, y), (x2, y2) in spans:
        if x == -3.0:
            continue
        for k in range(26):
            t = k/25
            z = .62-.34*m.sin(m.pi*t)
            at = (x+.2+(x2-x-.4)*t, y+(y2-y)*t-.2, z+rnd.uniform(-.05, .05))
            flower(petals, at, rnd.choice(('ff9ec4', 'ffd9e8', 'c9a6ff', 'ffffff', 'ffb3a0')), rnd.uniform(.07, .11), 'ffd46a')
        p = np.linspace((x+.2, y-.16, .6), (x2-.2, y2-.16, .6), 180)
        p[:, 2] -= .34*np.sin(np.linspace(0, m.pi, 180))-rng.normal(size=180)*.04
        blades(grass, p, .14, (FERN[0], FERN[2]), 1.3, .3, up=(0, -.6, .8))

    # Beds of flowers: low at the plaza, tall towards the sides
    for s in (-1, 1):
        for x, y, r, tones in ((3.35, 3.75, .3, AZURE), (3.85, 3.95, .36, LILAC), (4.45, 3.75, .3, CORAL), (5.1, 3.7, .4, AZURE), (5.7, 3.45, .32, LILAC), (6.35, 3.35, .42, CORAL),
                               (7.05, 3.0, .4, LILAC), (7.75, 2.75, .46, AZURE), (7.3, 2.3, .3, CORAL), (8.2, 2.1, .4, LILAC), (5.35, 3.05, .24, CORAL), (6.7, 2.55, .26, AZURE)):
            bloom(s*x, y, r*.75-.2, r, tones, int(90+130*r))
        lavender(s*4.6, 3.35, 14, .24, -.2)
        lavender(s*6.1, 2.9, 14, .3, -.2)
        lavender(s*7.9, 1.6, 14, .3, -.2)
        crystals(s*2.72, 3.55, -.2, .95, AMETHYST if s < 0 else AQUA, 6)
        crystals(s*5.0, 2.35, -.2, .6, AQUA if s < 0 else AMETHYST, 5)
        crystals(s*8.1, .6, -.2, .8, AMETHYST if s < 0 else AQUA, 6)
        for x, y in ((4.95, -1.5), (6.9, .9)):
            box(stone, (s*x, y, 0), (.36, .36, .42), 'fff1ec')
            box(metal, (s*x, y, .23), (.42, .42, .04), GOLD, soft=.12)
            lamp(s*x, y, .25, 1.15)
            flowers((s*(x+.02), y-.24, -.2), 'ffd9e8', 7, .22, .2, .075)
        flowers((s*2.35, 3.2, -.2), 'ffffff', 8, .22, .24, .08)
        flowers((s*5.6, .6, -.2), 'ffffff', 7, .25, .22, .08)
        # Petals the wind left on the floor
        for _ in range(26):
            ball(petals, (s*rnd.uniform(4.4, 8.4), rnd.uniform(-6, 2.5), -.2), (.05, .03, .008), rnd.choice(('ffb3cf', 'ffe3ec')), (0, 0, rnd.uniform(0, 3)), seg=8)


def podium():
    """The round floor alone, for the three friends of the login page."""
    dais(steps=False)
    ring(2.95, 3.02, -.42, -.09, GOLD)
    for i in range(32):
        a = i*m.pi/16
        slab(paving, 2.5, 2.95, a+.005, a+m.pi/16-.005, -.42, -.1, mix('ded0ec', 'fff5ee', rnd.random()), seg=8)
    for s in (-1, 1):
        for x, y, r, tones in ((2.86, -.75, .26, LILAC), (3.1, -.25, .32, AZURE), (2.55, -1.25, .2, CORAL), (3.3, .3, .24, CORAL)):
            bloom(s*x, y, -.12, r, tones, 110)
        flowers((s*2.25, -1.85, -.35), 'ffffff', 7, .14, .2, .07)
        crystals(s*2.75, .95, -.25, .75, AMETHYST if s < 0 else AQUA, 5)


def atelier():
    """The fitting room: a round stage in front of an arched window, velvet at the sides."""
    dais(0)
    ring(3.38, 13, -.6, -.36, 'b58ab0', shiny)
    for i in range(30):
        a = i*m.pi/15
        slab(shiny, 3.4, 6.5, a+.004, a+m.pi/15-.004, -.5, -.3, mix('d7a9c4', 'f6d9df', .2+.6*(i % 2)), seg=8)
    y = 3.6
    # Wall with tall panels
    box(stone, (0, y+.5, 4), (16, .3, 9.4), 'f6d6df', soft=.03)
    for x in (-4.6, 4.6):
        for z, h in ((3.6, 6.2),):
            for dx, dz, w, t in ((-1.05, 0, .05, h), (1.05, 0, .05, h), (0, h/2, 2.15, .05), (0, -h/2, 2.15, .05)):
                box(metal, (x+dx, y+.28, z+dz), (w, .06, t), GOLD, soft=.2)
    box(stone, (0, y+.25, -.05), (16, .3, .5), 'fff0f0', soft=.06)
    box(metal, (0, y+.2, .24), (16, .16, .06), GOLD, soft=.06)
    # The arched window with an evening sky behind its panes
    R, spring = 2.35, 3.7
    view = bpy.data.meshes.new('View')
    view.from_pydata([(-R, y+.3, .2), (R, y+.3, .2), (R, y+.3, 6.1), (-R, y+.3, 6.1)], [], [(0, 1, 2, 3)])
    # The sky of the lobby, with the castle in the middle of the window
    u = .26
    for loop, at in zip(view.uv_layers.new().data, ((.5-u/2, .2), (.5+u/2, .2), (.5+u/2, .2+u*2*5.9/4.7), (.5-u/2, .2+u*2*5.9/4.7))):
        loop.uv = at
    mat = bpy.data.materials.new('View')
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    picture = nodes.new('ShaderNodeTexImage')
    picture.image = bpy.data.images.load(str(Path(__file__).resolve().parents[1] / 'public/art/lobby-sky.webp'))
    shader = nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (0, 0, 0, 1)
    shader.inputs['Specular IOR Level'].default_value = 0
    links.new(picture.outputs['Color'], shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value = .95
    view.materials.append(mat)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('View', view))
    # The wall around the arch hides the corners of the picture
    k = np.linspace(0, m.pi, 60)
    corner = np.concatenate([np.stack([np.cos(k)*R, np.full(60, y+.2), spring+np.sin(k)*R], -1), np.stack([np.sign(np.cos(k))*np.minimum(4, np.abs(np.cos(k))*8), np.full(60, y+.2), np.full(60, 6.6)], -1)])
    stone.add(corner, grid(2, 60, False), 'f6d6df')
    frame = [(m.cos(k)*R, spring+m.sin(k)*R) for k in np.linspace(0, m.pi, 30)]
    tube(metal, [(-R, y+.18, .2)]+[(x, y+.18, z) for x, z in frame[::-1]]+[(R, y+.18, .2)], .11, GOLD, seg=14)
    for x in (-.78, .78):
        tube(metal, [(x, y+.2, .2), (x, y+.2, 3), (x, y+.2, spring+m.sqrt(R*R-x*x))], .035, GOLD, seg=8)
    for z in (1.9, spring):
        tube(metal, [(-R, y+.2, z), (0, y+.2, z), (R, y+.2, z)], .035, GOLD, seg=8)
    for k in range(1, 6):
        b = k*m.pi/6
        tube(metal, [(.62*m.cos(b), y+.2, spring+.62*m.sin(b)), (1.5*m.cos(b), y+.2, spring+1.5*m.sin(b)), (R*m.cos(b), y+.2, spring+R*m.sin(b))], .028, GOLD, seg=8)
    tube(metal, [(.62*m.cos(b), y+.2, spring+.62*m.sin(b)) for b in np.linspace(0, m.pi, 14)], .028, GOLD, seg=8)
    # Velvet curtains, gathered by a gold cord
    for s in (-1, 1):
        rows, tone = [], []
        folds = np.linspace(0, 1, 160)
        for t in np.linspace(0, 1, 60):
            z = 7.6-7.75*t
            pull = m.exp(-((z-1.9)/1.15)**2)
            inside = 2.0+.9*pull-.45*max(0, (z-4)/3.6)
            outside = 4.0-.35*pull
            wave = np.sin(folds*34+1.2*np.sin(t*3))*(.13-.06*pull)+np.sin(folds*13+2)*.07
            rows.append(np.stack([s*(inside+(outside-inside)*folds), y-.28+wave, np.full(160, z)], -1))
            tone.append(mix('6b1f4f', 'e0588f', smooth(-.17, .17, -wave)*.9+.1))
        sheet = grid(60, 160, False)
        velvet.add(np.concatenate(rows), sheet if s < 0 else sheet[:, ::-1], np.concatenate(tone))
        tube(metal, [(s*2.85, y-.52, 1.9), (s*3.25, y-.62, 1.78), (s*3.7, y-.5, 1.95)], .07, GOLD, seg=12)
        for k in range(3):
            ball(metal, (s*(2.95+.1*k), y-.64, 1.6-.16*k), (.07-.012*k, .07, .1), GOLD, seg=16)
        # Flowers in a gold vase
        x = s*3.05
        lathe(metal, (x, 1.7, -.3), [(.26, 0, GOLD), (.26, .05, GOLD), (.1, .14, GOLD), (.12, .24, GOLD), (.3, .55, GOLD), (.24, .72, GOLD), (.3, .8, GOLD), (.2, .8, GOLD)], seg=40)
        for dx, dy, dz, r, tones in ((0, -.1, .95, .3, CORAL), (-.28, 0, .85, .22, LILAC), (.28, 0, .85, .24, AZURE), (.05, .1, 1.3, .24, LILAC), (-.18, .05, 1.2, .2, CORAL)):
            bloom(x+dx, 1.7+dy, dz-.3, r, tones, 130)
        leaves(leaf, [((x, 1.85, .5), (.52, .3, .3))], 1300, .13, FERN)
        flowers((x, 1.5, .45), 'ffffff', 9, .3, .3, .085)
        # Wall lights
        lamp(s*4.55, y-.05, 2.6, 1.6)
    # A swag over the top and the chandelier
    for k in range(5):
        x0 = -4+k*1.6
        rows, tone = [], []
        u = np.linspace(0, 1, 40)
        for t in np.linspace(0, 1, 26):
            sag = np.sin(u*m.pi)*(.25+.75*t)
            wave = m.sin(t*26)*.05
            rows.append(np.stack([x0+1.6*u, np.full(40, y-.62+wave), 7.4-sag*1.05-.05*t], -1))
            tone.append(np.broadcast_to(mix('7a2458', 'ee6c9d', .5-wave*9), (40, 3)))
        velvet.add(np.concatenate(rows), grid(26, 40, False)[:, ::-1], np.concatenate(tone))


def cone(at, radius, tall, low, top, seg=32):
    lathe(solid, at, [(0, 0, low), (radius, 0, low), (radius*.94, .03, low), (.02, tall, top), (0, tall, top)], seg=seg)


def vortex(at, radius):
    """The torn sky inside the ring: spiral arms around a bright heart."""
    rows, seg = 56, 180
    r, a = np.meshgrid(np.linspace(.001, 1, rows), np.arange(seg)*2*m.pi/seg, indexing='ij')
    points = np.stack([at[0]+r*radius*np.cos(a), np.full(r.shape, at[1]), at[2]+r*radius*np.sin(a)], -1)
    paint = mix('1a0b4d', '6d2ad8', smooth(1, .4, r))
    for turns, twist, color, weight in ((3, 9, 'f25cd0', .9), (2, -5, '37c8ff', .55)):
        arm = smooth(.5, 1, np.sin(turns*a+twist*r))*smooth(.1, .45, r)*weight
        paint = paint*(1-arm[..., None])+rgb(color)*arm[..., None]
    for low, high, color in ((.45, .04, 'bdf6ff'), (.84, 1, '57e6ff')):
        near = smooth(low, high, r)[..., None]
        paint = paint*(1-near)+rgb(color)*near
    rift.add(points.reshape(-1, 3), grid(rows, seg), paint.reshape(-1, 3), np.broadcast_to((0., -1, 0), (rows*seg, 3)))


def eyes(x, y, z, gap, size, iris='2b1c3d', lid=None, tilt=.45):
    for s in (-1, 1):
        ball(solid, (x+s*gap, y, z), (size, size*.55, size*1.12), 'fffdf5', seg=20)
        ball(shiny, (x+s*gap-s*size*.12, y-size*.45, z-size*.08), (size*.6, size*.3, size*.72), iris, seg=16)
        ball(glow, (x+s*gap-s*size*.12-size*.22, y-size*.74, z+size*.22), size*.19, 'ffffff', seg=8)
        if lid:
            # A brow that drops toward the nose: this one is up to no good.
            ball(solid, (x+s*gap, y-size*.5, z+size*.92), (size*1.3, size*.55, size*.42), lid, (0, -s*tilt, 0), seg=16)


def foe(at, r, light, mid, dark, fangs=True):
    """A round monster of the garden game, leaning out of the gate."""
    x, y, z = at
    ball(fluff, (x, y, z-r*.14), (r*1.04, r*.86, r*.86), mid, low=dark, seg=40)
    ball(fluff, (x, y+r*.04, z+r*.18), (r*.82, r*.74, r*.86), mid, seg=40)
    ball(fluff, (x, y-r*.62, z-r*.46), (r*.6, r*.3, r*.42), light)
    eyes(x, y-r*.74, z+r*.24, r*.34, r*.25, lid=dark)
    ball(solid, (x, y-r*.86, z-r*.24), (r*.34, r*.13, r*.19), '4a1030', square=.8, seg=20)
    if fangs:
        for s in (-1, 1):
            lathe(solid, (x+s*r*.17, y-r*.99, z-r*.12), [(r*.07, 0, 'ffffff'), (r*.045, -r*.09, 'ffffff'), (.004, -r*.17, 'ffffff')], seg=10)
    for s in (-1, 1):
        ball(fluff, (x+s*r*1.0, y-r*.32, z-r*.34), (r*.2, r*.18, r*.34), mid, (0, -s*.6, 0), low=dark)


def horns(at, r):
    x, y, z = at
    for s in (-1, 1):
        tube(shiny, [(x+s*r*.42, y, z+r*.78), (x+s*r*.66, y-r*.05, z+r*1.14), (x+s*r*.64, y-r*.1, z+r*1.42)], [r*.17, r*.1, r*.015], 'e9c98a', 'fff6da')


def dart(at, turn):
    """A baby carrot on its way to the gate."""
    x, y, z = at
    way = np.array((m.cos(turn), .25, m.sin(turn)))
    tip, tail = np.array(at)+way*.19, np.array(at)-way*.12
    tube(shiny, [tail, np.array(at), tip], [.07, .055, .008], 'ff8a1f', 'ffb347')
    for lift in (-.08, 0, .08):
        tube(solid, [tail, tail-way*.13+np.array((0, 0, lift))], [.028, .006], '57a83a', seg=6)
    for k in (1, 2, 3):
        ball(glow, tuple(np.array(at)-way*(.2+.09*k)), .028-.006*k, 'ffe7a0', seg=8)


def gate():
    """A gate torn open in the sky: monsters lean out, the garden and a pet hold them off."""
    # Stone dais on a tuft of lawn
    ball(solid, (0, .05, -.1), (1.66, 1.1, .16), '8fc258', low='b9a17a', square=.62, seg=48)
    lathe(solid, (0, .12, 0), [(1.08, -.02, '6f6794'), (1.08, .1, '9088bd'), (.98, .13, 'b4aee0'), (0, .13, 'a39cd0')], seg=14, squash=.62)
    centre, radius = (0, .34, 1.17), .93
    vortex((0, .42, 1.17), radius-.04)
    # The ring: chiselled blocks with a crystal in every other seam
    count = 16
    for i in range(count):
        a = (i+.5)*2*m.pi/count
        x, z = centre[0]+radius*m.cos(a), centre[2]+radius*m.sin(a)
        box(solid, (x, centre[1], z), (.37, .34, .25), mix('4a4478', '7a72ae', rnd.random()), (0, m.pi/2-a, 0), soft=.22)
        box(solid, (x, centre[1]-.15, z), (.2, .08, .11), 'a9a2dc', (0, m.pi/2-a, 0), soft=.3)
        if i % 2 == 0:
            b = i*2*m.pi/count
            cx, cz = centre[0]+(radius+.02)*m.cos(b), centre[2]+(radius+.02)*m.sin(b)
            ball(glow, (cx, centre[1]-.21, cz), (.055, .05, .1), '6ff4ff', (0, m.pi/2-b, 0), square=.9, seg=8)
    # Crown crystals
    for dx, dz, high, color in ((0, 0, .26, 'ff7be0'), (-.2, -.05, .17, '6ff4ff'), (.2, -.05, .17, '6ff4ff')):
        lathe(glow, (dx, centre[1]-.05, centre[2]+radius+.07+dz), [(.004, -.05, color), (.075, .05, color), (.05, high*.7, color), (.004, high, 'ffffff')], seg=6, turn=(0, dx*1.3, 0))
    # Stars inside and pieces of stone drifting around
    for _ in range(26):
        a, r = rnd.uniform(0, 2*m.pi), rnd.uniform(.25, .8)*radius
        ball(glow, (r*m.cos(a), .36, centre[2]+r*m.sin(a)), rnd.uniform(.008, .022), 'ffffff', seg=8)
    for x, z, r in ((-1.42, 1.72, .12), (-1.2, 2.06, .07), (1.4, 1.62, .13), (1.22, 2.02, .07), (1.56, 1.16, .065), (-1.55, 1.25, .06)):
        ball(rock, (x, .3, z), (r, r*.8, r*1.15), '7a72ae', (rnd.random(), rnd.random(), 0), seg=8)
        ball(glow, (x, .3-r*.8, z), r*.28, '6ff4ff', seg=8)
    # Monsters: the big one in the middle, two friends behind its shoulders
    foe((.02, .1, .95), .46, 'efe0ff', 'a57be0', '6f48b0')
    horns((.02, .1, .95), .46)
    foe((-.47, .27, 1.55), .24, 'ecffc4', '86c94a', '478a2b', fangs=False)
    foe((.5, .27, 1.5), .23, 'ffe0b8', 'ee6b32', '8f2c17')
    for i in range(7):
        a = -.5+i*.67
        lathe(shiny, (.5+.19*m.cos(a), .3, 1.53+.19*m.sin(a)), [(.07, 0, 'ff8a2b'), (.035, .09, 'ffc23d'), (.004, .17, 'ffe98a')], seg=8, turn=(0, m.pi/2-a, 0))
    # Defenders. A pumpkin wall and a sunflower on the left ...
    for j in range(10):
        a = j*2*m.pi/10
        ball(shiny, (-1.0+.19*m.cos(a), -.55+.16*m.sin(a), .33), (.21, .2, .3), 'f7913a', low='c4551c')
    tube(wood, [(-1.0, -.55, .57), (-.98, -.55, .7), (-.9, -.56, .76)], [.05, .035, .025], '5f8a35')
    eyes(-1.0, -.9, .4, .12, .08)
    tube(solid, [(-1.08, -.945, .26), (-1.0, -.955, .215), (-.92, -.945, .26)], .016, '5b2140', seg=6)
    for s in (-1, 1):
        ball(solid, (-1.0+s*.23, -.89, .28), (.05, .02, .03), 'ff8f8f', seg=10)
    tube(wood, [(-1.38, -.1, 0), (-1.42, -.12, .45), (-1.36, -.16, .84)], .04, '4f9f35')
    for s, h in ((-1, .34), (1, .5)):
        ball(solid, (-1.4+s*.15, -.14, h), (.17, .06, .075), '5cae3c', (0, -s*.5, 0))
    for i in range(12):
        a = i*m.pi/6
        ball(solid, (-1.36+.25*m.cos(a), -.19, .93+.25*m.sin(a)), (.12, .035, .058), 'ffc928', (0, -a, 0), low='f0991c')
    ball(solid, (-1.36, -.22, .93), (.2, .09, .2), '8a5326', low='6a3a18')
    eyes(-1.36, -.31, .96, .065, .045)
    tube(solid, [(-1.41, -.325, .87), (-1.36, -.33, .845), (-1.31, -.325, .87)], .01, '3d1c0c', seg=6)
    # ... a pet and a carrot on the right
    pet((1.06, -.56, .03), .66, 'ffb45e', 'fff1d8', 'e07f3a')
    # A red band round the head: this pet has come to fight.
    band = [(1.06+.333*m.cos(a), -.56+.29*m.sin(a), .758) for a in np.linspace(m.pi*.92, m.pi*2.08, 9)]
    tube(shiny, band, .034, 'e83a4f', seg=8)
    for lift in (.06, -.05):
        tube(shiny, [(1.39, -.55, .76), (1.5, -.56, .76+lift), (1.56, -.56, .72+lift*1.6)], [.03, .024, .008], 'e83a4f', seg=6)
    lathe(shiny, (.62, -.92, 0), [(.004, 0, 'e8710f'), (.07, .1, 'f5821d'), (.14, .34, 'ff9a2e'), (.13, .43, 'ffab45'), (.004, .47, 'ffb456')], seg=20)
    for dx, dz in ((-.12, .2), (0, .26), (.12, .2)):
        tube(solid, [(.62, -.92, .44), (.62+dx*.5, -.92, .44+dz*.7), (.62+dx, -.92, .44+dz)], [.025, .03, .008], '4f9f35', '8fd14f', seg=8)
    eyes(.62, -1.06, .31, .055, .042)
    tube(solid, [(.585, -1.08, .22), (.62, -1.085, .2), (.655, -1.08, .22)], .009, '5b2140', seg=6)
    dart((-.6, -.55, .86), .5)
    dart((-.4, -.75, .46), .5)
    flowers((-.42, -.92, .03), 'ff86ab', 5, .1, .13, .07)
    flowers((1.45, -.3, .03), 'ffffff', 5, .1, .15, .07)
    flowers((.12, -1.0, .03), 'ffd23f', 4, .12, .1, .06)
    # The gate lights what stands around it.
    for at, color, power in (((0, -.35, 1.2), (.55, .3, 1), 14), ((0, .1, 2.15), (1, .45, .85), 5)):
        bpy.ops.object.light_add(type='POINT', location=at)
        lamp = bpy.context.object
        lamp.data.energy, lamp.data.color, lamp.data.shadow_soft_size = power, color, .3


def base(low='d8c49a', top='f4e6c4'):
    ball(solid, (0, 0, -.06), (1.0, .72, .13), top, low=low, square=.7, seg=40)
    blades(grass, np.column_stack([rng.normal(0, .55, 700), rng.normal(0, .34, 700)-.08, np.full(700, .02)]), .1, ('5a9c34', 'a9d24c'), .7, .2)


def mark0():
    base()
    windmill(0, .05, .88)


def mark1():
    base()
    for i in range(3):
        r, z = .62-.13*i, .06+.62*i
        box(solid, (0, 0, z+.2), (r*1.25, r*1.0, .42), 'fff3ec', soft=.08)
        for x in (-1, -.34, .34, 1):
            tube(wood, [(x*r*.6, -r*.52, z), (x*r*.6, -r*.52, z+.42)], .035, 'd4668f')
        lathe(solid, (0, 0, z+.4), [(r*1.25, .06, '8f2f58'), (r*1.3, .02, 'b0456f'), (r*.75, .16, 'c9588a'), (r*.45, .3, 'e07aa6'), (0, .3, 'e07aa6')], seg=4, turn=(0, 0, m.pi/4))
    ball(shiny, (0, 0, 2.12), (.06, .06, .16), 'ffd34d')
    tree((.72, -.1, 0), .5, PINK, count=900)


def mark2():
    base()
    for j in range(10):
        a = j*2*m.pi/10
        ball(shiny, (.34*m.cos(a), .3*m.sin(a), .62), (.42, .4, .6), 'f7913a', low='c4551c')
    tube(wood, [(0, 0, 1.15), (.03, 0, 1.36), (.18, 0, 1.52)], [.1, .07, .05], '5f8a35')
    ball(wood, (0, -.62, .34), (.2, .12, .34), '7a3d1a', square=.6)
    for s in (-1, 1):
        ball(glow, (s*.42, -.52, .72), (.12, .08, .14), 'ffd97a')
        ball(shiny, (s*.8, -.35, .16), (.2, .18, .17), 'f7a03a', low='c4551c')


def mark3():
    base('8db4cc', 'e6f5fc')
    for x, y, r, tall in ((-.1, .1, .82, 1.75), (.5, -.05, .5, 1.0), (-.62, -.1, .42, .78)):
        lathe(rock, (x, y, 0), [(r, 0, '7fa6c4'), (r*.72, tall*.35, '8fb6d2'), (r*.42, tall*.62, 'a9cbe2'), (r*.44, tall*.62, 'ffffff'), (r*.2, tall*.84, 'ffffff'), (.01, tall, 'ffffff')], seg=9, wave=lambda a, z: .1*np.sin(a*3+z*4))
    ball(solid, (.1, -.55, .2), .22, 'ffffff', low='cfe6f3')
    ball(solid, (.1, -.57, .5), .15, 'ffffff', low='cfe6f3')
    tube(solid, [(.1, -.7, .5), (.1, -.82, .48)], [.03, .008], 'ff8a2b')


def mark4():
    base('6a5aa8', 'c9bcf0')
    lathe(solid, (0, 0, 0), [(.42, 0, '4b3f94'), (.33, .3, '6a5bc0'), (.3, 1.25, '7a6bd0'), (.42, 1.32, '8f7be0'), (.42, 1.42, '8f7be0'), (.3, 1.42, '5a4bb0')])
    cone((0, 0, 1.42), .5, .72, '3b2f8c', '6d5fd0')
    for x, z in ((0, .45), (-.12, .95), (.14, .95)):
        ball(glow, (x, -.31, z), (.07, .05, .11), 'ffe28a')
    ball(glow, (0, 0, 2.2), .12, 'ffe27a')
    ball(glow, (.62, -.1, 1.72), .2, 'fff1c0')


def mark5():
    base('d8b878', 'f7e6b4')
    for x, y, r in ((-.6, -.2, .22), (.58, -.3, .2), (.35, -.5, .13), (-.3, -.5, .15)):
        ball(rock, (x, y, .1), (r*1.2, r, r*.8), 'b8a48c', seg=9)
    lathe(solid, (0, 0, 0), [(.44-.045*i-.02*k, .28*i+.28*k, ('ffffff', 'f0604c')[i % 2]) for i in range(5) for k in (0, 1)])
    lathe(solid, (0, 0, 1.4), [(.34, 0, '3f6f8c'), (.34, .07, '3f6f8c'), (.2, .07, '3f6f8c')])
    ball(glow, (0, 0, 1.6), (.17, .17, .2), 'ffe08a')
    for i in range(6):
        a = i*m.pi/3
        tube(wood, [(.2*m.cos(a), .2*m.sin(a), 1.45), (.2*m.cos(a), .2*m.sin(a), 1.82)], .018, '3f6f8c')
    cone((0, 0, 1.8), .32, .32, 'c23c2c', 'f0604c')
    leaves(leaf, [((.75, .1, .2), .22)], 260, .1, GREEN)


def mark6():
    base('5a3a36', 'a8867a')
    lathe(rock, (0, .05, 0), [(.95, 0, '5e3438'), (.66, .45, '6f4144'), (.42, .95, '83504c'), (.31, 1.3, '9a6257'), (.24, 1.3, 'ffb03d'), (0, 1.2, 'ffd34d')], seg=13, wave=lambda a, z: .07*np.sin(a*5+z*3))
    ball(glow, (0, .05, 1.27), (.25, .24, .07), 'ffa02e')
    for a, long in ((-1.75, .95), (-1.2, .6), (-2.3, .5)):
        tube(glow, [((.27+t*.62*long)*m.cos(a), .05+(.27+t*.62*long)*m.sin(a), 1.28-t*1.1*long) for t in (0, .35, .7, 1)], [.08, .07, .08, .1], 'ff8a2b')
    for x, z, r in ((0, 1.6, .16), (.14, 1.85, .22), (-.04, 2.12, .26)):
        ball(fluff, (x, .1, z), r, 'f3dcd8', low='c79a98')


def mark7():
    for x, y, z, r in ((-.7, 0, .02, .36), (-.25, -.25, 0, .42), (.3, -.22, .0, .44), (.75, 0, .02, .34), (0, .2, .05, .5)):
        ball(fluff, (x, y, z), (r, r*.8, r*.62), 'ffffff', low='bcc8f4')
    box(solid, (0, .1, .55), (1.0, .5, .7), 'f7efff', soft=.08)
    for x, tall, r in ((-.52, 1.15, .19), (.52, 1.15, .19), (0, 1.55, .24)):
        lathe(solid, (x, .1, .15), [(r, 0, 'e6daf7'), (r, tall, 'fffaff'), (r*1.15, tall, 'fffaff'), (r*1.15, tall+.06, 'fffaff')])
        cone((x, .1, .2+tall), r*1.35, .5, 'e76fae', 'ffa9d4')
        ball(shiny, (x, .1, .74+tall), .05, 'ffd34d', seg=12)
        ball(solid, (x, .1-r, tall-.1), (.06, .04, .1), '8a78d0')
    ball(wood, (0, -.14, .42), (.15, .06, .25), 'a06a9c', square=.6)


def sun(strength, color, soft):
    bpy.ops.object.light_add(type='SUN')
    lamp = bpy.context.object
    lamp.data.energy, lamp.data.color, lamp.data.angle = strength, color, soft
    lamp.rotation_euler = Vector(-SUN).to_track_quat('-Z', 'Y').to_euler()


# name: width, height, picture width in units, camera height angle, point in the middle
def placed(draw, at, size):
    """Draws a whole island smaller and somewhere else in the same picture."""
    before = [len(pile.v) for pile in PILES]
    draw()
    for pile, n in zip(PILES, before):
        pile.v[n:] = [v*size+np.array(at) for v in pile.v[n:]]


def crystal(at, tall, r, colors, turn=(0, 0, 0), sides=6):
    """A cut stone. Every face has its own tone, so it sparkles at any size."""
    low, high = colors
    rings = []
    for k, z in ((.62, 0), (1, .22), (.86, .72), (.02, 1)):
        a = (np.arange(sides)+.5)*2*m.pi/sides
        rings.append(np.stack([r*k*np.cos(a), r*k*np.sin(a), np.full(sides, z*tall)], -1))
    points = turned(np.concatenate(rings), turn)+np.array(at)
    corners = points[grid(4, sides)]
    paint = []
    for i in range(3):
        for j in range(sides):
            tone = np.clip(i/2*.55+rnd.uniform(-.1, .5), 0, 1)
            paint.append(mix(low, high, tone))
    gem.add(corners.reshape(-1, 3), np.arange(len(corners)*4).reshape(-1, 4), np.repeat(np.array(paint), 4, 0))


def crystals(x, y, z, size, colors, count=6):
    crystal((x, y, z-.05), size, size*.2, colors, (0, rnd.uniform(-.08, .08), 0))
    for i in range(count):
        a = i*2*m.pi/count+rnd.uniform(-.2, .2)
        k = rnd.uniform(.38, .68)
        crystal((x+m.cos(a)*size*.22, y+m.sin(a)*size*.17, z-.05), size*k, size*.12, colors, (-m.sin(a)*.42, m.cos(a)*.42, a))


def cloud(x, y, z, wide, tall, count=26):
    """A soft heap of puffs with a flat foot."""
    for i in range(count):
        u = rnd.gauss(0, .42)
        u = max(-1, min(1, u))
        heap = 1-abs(u)**1.6
        level = rnd.uniform(0, 1)*heap
        r = tall*(.2+.26*heap)*rnd.uniform(.8, 1.15)
        ball(fluff, (x+u*wide*.5, y+rnd.uniform(-.16, .16)*wide*.4, z+level*tall*.62), (r*1.12, r, r*.92), 'ffffff', low='c9b8ee', seg=20)


def sparkle(at, size, color='ffe38a'):
    """A four-pointed star that faces the camera."""
    at = np.array(at, float)
    right, over = np.array((1., 0, 0)), np.array((0, .38, .92))
    ring = []
    for j in range(8):
        a = j*m.pi/4
        ring.append(at+(right*m.cos(a)*.8+over*m.sin(a))*size*(1 if j % 2 == 0 else .3))
    points = [*ring, at+np.array((0, -.3, .1))*size, at+np.array((0, .3, -.1))*size]
    glow.add(points, [[8, i, (i+1) % 8] for i in range(8)]+[[9, (i+1) % 8, i] for i in range(8)], color)


AMETHYST = '6d35d8', 'f0b8ff'
AQUA = '1c86e0', 'b6fbff'


def mystery():
    """Đảo Kỳ Bí: Đảo Mây, Đảo Pet and Đảo San Hô float around one great crystal."""
    placed(pets, (0, 1.55, .98), .56)
    placed(garden, (-1.17, -.35, -.36), .56)
    placed(reef, (1.17, -.35, -.36), .56)
    # The crystal hangs in the middle, in front of the island behind it
    crystal((0, -.62, -.66), 1.3, .36, AMETHYST)
    crystal((0, -.62, -.6), -.78, .33, AMETHYST)
    for dx, dz, k, tone in ((-.36, -.84, .56, AQUA), (.38, -.8, .62, AQUA), (-.2, -1.36, .3, AMETHYST), (.24, -1.42, .26, AQUA)):
        crystal((dx, -.7, dz), k, k*.27, tone, (0, dx*1.1, 0))
    # A trail of lights winds behind the islands
    for b in np.linspace(.12, 2*m.pi-.12, 44):
        r = .017+.012*m.sin(b*5)**2
        ball(glow, (1.98*m.cos(b), 2.6, .5+1.12*m.sin(b)+.2*m.cos(b*2)), r, mix('ffd98a', 'ffc6f1', .5+.5*m.sin(b*2)), seg=8)
    for x, z, r, tone in ((-1.96, 1.5, .16, 'ffe38a'), (1.86, 1.7, .19, 'ffe38a'), (-1.16, 1.98, .1, 'ffc6f1'), (1.24, 1.2, .1, 'b6fbff'), (-.42, .42, .1, 'ffe38a'), (.4, .56, .08, 'b6fbff'), (0, -1.62, .11, 'ffc6f1'), (-2.12, .1, .08, 'b6fbff'), (2.12, .5, .08, 'ffc6f1')):
        sparkle((x, -1.6, z), r, tone)
    for x, z, w, t in ((-1.3, -1.46, 1.5, .44), (1.32, -1.46, 1.5, .44), (0, -1.86, 1.4, .38)):
        cloud(x, -.35, z, w, t, 24)


def peak(x, y, tall, r, colors, snow=.62):
    """A chiselled mountain with a pale top."""
    seg, rows, phase = 16, 9, rnd.uniform(0, 6)
    points = np.zeros((rows+1, seg, 3))
    for i in range(rows+1):
        t = i/rows
        for j in range(seg):
            a = (j+.5*(i % 2))*2*m.pi/seg
            k = r*((1-t)**.82*(1+.2*m.sin(a*3+phase)*(1-t))+.012)*rnd.uniform(.9, 1.1)
            points[i, j] = x+k*m.cos(a), y+k*m.sin(a)*.8, tall*t*(1+.06*m.sin(a*2+phase)*(t < 1))+rnd.uniform(-.03, .03)
    corners = points.reshape(-1, 3)[grid(rows+1, seg)]
    dark, mid, light = colors
    tint = []
    for i in range(rows):
        for j in range(seg):
            h = (i+.5)/rows+.09*m.sin(j*2.1+phase)
            tint.append(mix('f3e6ff', 'ffffff', rnd.random()) if h > snow else mix(mix(dark, mid, i/rows*1.3), light, rnd.uniform(0, .35)))
    rock.add(corners.reshape(-1, 3), np.arange(len(corners)*4).reshape(-1, 4), np.repeat(np.array(tint).reshape(-1, 3), 4, 0))


def falls(path, wide, seed=0):
    """Running water along the path, with foam in long streaks."""
    path = np.array(path, float)
    steps = np.linspace(0, len(path)-1, 90)
    i = np.minimum(steps.astype(int), len(path)-2)
    t = (steps-i)[:, None]
    p0, p1, p2, p3 = (path[np.clip(i+k, 0, len(path)-1)] for k in (-1, 0, 1, 2))
    line = .5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3)
    wide = np.interp(steps, np.arange(len(path)), np.broadcast_to(np.asarray(wide, float), (len(path),)))
    across = 25
    u = np.linspace(-1, 1, across)
    sheet, paint = [], []
    for k, (c, w) in enumerate(zip(line, wide)):
        ripple = .02*np.sin(u*9+k*.3+seed)+.012*np.sin(u*17-k*.5)
        bulge = .05*(1-u*u)
        sheet.append(np.stack([c[0]+u*w/2, np.full(across, c[1])-ripple-bulge, np.full(across, c[2])+ripple*.6+bulge*.6], -1))
        streak = np.array([noise.noise((x*w*7+seed, k*.02, seed))+.5*noise.noise((x*w*16, k*.03, seed+3)) for x in u])
        foam = np.clip(smooth(.0, .5, streak)*.8+smooth(.78, 1, np.abs(u))*.9+smooth(70, 90, k)*.35, 0, 1)
        paint.append(mix(mix('1494d6', '4fd3ee', .5+.5*np.sin(u*3+seed)), 'f4ffff', foam))
    water.add(np.concatenate(sheet), grid(len(line), across, False), np.concatenate(paint))


def chest(x, y, size, turn=.0):
    def at(dx, dy, dz):
        c, s = m.cos(turn), m.sin(turn)
        return x+(dx*c-dy*s)*size, y+(dx*s+dy*c)*size, dz*size
    spin = (0, 0, turn)
    box(solid, at(0, 0, .2), (.86*size, .52*size, .4*size), '9a5a2e', spin, .16)
    for dx in (-.34, 0, .34):
        box(shiny, at(dx, 0, .2), (.09*size, .56*size, .43*size), 'ffc93f', spin, .16)
    box(shiny, at(0, 0, .4), (.9*size, .56*size, .07*size), 'ffc93f', spin, .16)
    # The lid is open and the gold shines out
    ball(solid, at(0, .28, .66), (.45*size, .13*size, .29*size), 'a8642f', (-.32, 0, turn), square=.5)
    for dx in (-.34, 0, .34):
        ball(shiny, at(dx, .27, .66), (.05*size, .15*size, .31*size), 'ffc93f', (-.32, 0, turn), square=.55)
    ball(glow, at(0, .02, .43), (.38*size, .21*size, .12*size), 'ffd65c')
    for _ in range(26):
        dx, dy = rnd.uniform(-.34, .34), rnd.uniform(-.17, .17)
        ball(shiny, at(dx, dy, .5+.08*(1-abs(dx)/.34)+rnd.uniform(-.02, .05)), (.075*size, .075*size, .02*size), mix('ffb52e', 'ffe98a', rnd.random()), (rnd.uniform(-.7, .7), rnd.uniform(-.7, .7), 0), seg=14)
    ball(shiny, at(0, -.28, .33), (.075*size, .04*size, .09*size), 'fff0b0', seg=16)


def loading():
    """The island of the loading screen: a snowy peak, a cave of light and a waterfall."""
    def bare(x, y):
        return (np.hypot(x-.12, (y-.55)) < .95) | (np.abs(x+.1+.12*np.sin(y*3)) < .34) & (y < .4)
    island(('3a8a4a', '6cc05a', 'c6ea68'), ('8a6fae', '4b3a7c', 'c79ad6'), 2.15, 1.55, 2.05, 6200, bare=bare)
    stone = '5d4a94', '8f79c4', 'c9b3ea'
    peak(.12, .72, 2.55, .98, stone)
    peak(-.72, .95, 1.55, .66, stone, .74)
    peak(.95, .92, 1.75, .68, stone, .7)
    peak(1.5, 1.0, .95, .42, stone, 2)
    # A ledge holds the spring of the waterfall
    for x, z, k in ((-.52, 1.4, .2), (-.1, 1.44, .19), (-.3, 1.5, .17), (-.56, .82, .15), (-.03, .8, .16), (-.55, .38, .17), (-.04, .36, .15)):
        ball(rock, (x, .1, z), (k, k*.9, k*.85), mix('7d69b2', 'cbb8ea', rnd.random()), (0, 0, rnd.random()*3), seg=8)
    # The cave: a stone arch with a sky of stars behind it
    seg = 40
    a = np.arange(seg)*2*m.pi/seg
    rings, paint = [], []
    for t in np.linspace(0, 1, 14):
        rings.append(np.stack([.86+.33*t*np.cos(a), np.full(seg, .02), .43+.43*t*np.sin(a)], -1))
        swirl = .5+.5*np.sin(a*2+t*7)
        paint.append(mix(mix('fff3ff', 'c46bff', t*1.5), mix('4a23b8', 'ff8fe0', swirl), smooth(.25, 1, np.full(seg, t))))
    rift.add(np.concatenate(rings), grid(14, seg)[:, ::-1], np.concatenate(paint))
    for i in range(13):
        b = -.32+i*(m.pi+.64)/12
        ball(rock, (.86+.41*m.cos(b), -.02, .43+.5*m.sin(b)), (.13, .14, .12), mix('a894d4', 'e6daf8', rnd.random()), (0, -b, 0), square=.7, seg=10)
    # From the peak to the pool, over the lawn and off the edge
    falls([(-.3, .2, 1.46), (-.3, -.02, 1.38), (-.3, -.1, 1.1), (-.3, -.14, .7), (-.3, -.16, .14)], (.2, .24, .28, .33, .42), 1)
    seg = 60
    a = np.arange(seg)*2*m.pi/seg
    pool, paint = [], []
    for t in np.linspace(0, 1, 16):
        pool.append(np.stack([-.24+.62*t*np.cos(a), -.42+.36*t*np.sin(a), np.full(seg, .1)+.01*np.sin(t*20+a*3)], -1))
        paint.append(mix(mix('1a9fd8', '55dbe8', np.full(seg, t)), 'f2ffff', smooth(.86, 1, np.full(seg, t))*.9))
    water.add(np.concatenate(pool), grid(16, seg), np.concatenate(paint))
    falls([(-.2, -.7, .13), (-.12, -1.1, .11), (-.12, -1.56, .07), (-.12, -1.72, -.3), (-.12, -1.76, -1.0), (-.12, -1.78, -1.75)], (.5, .5, .56, .6, .64, .74), 4)
    for _ in range(46):
        b = rnd.gauss(0, .3)
        ball(fluff, (-.12+b, -1.82+rnd.uniform(-.1, .1), -1.78+rnd.uniform(-.12, .2)*(1-abs(b))), rnd.uniform(.07, .17), 'ffffff', low='cfe6ff', seg=14)
    for _ in range(16):
        ball(fluff, (-.3+rnd.gauss(0, .13), -.2+rnd.uniform(-.08, .05), .13+rnd.uniform(0, .1)), rnd.uniform(.03, .075), 'ffffff', seg=12)
    for b in np.linspace(.25, 5.9, 15):
        s = rnd.uniform(.055, .115)
        ball(rock, (-.24+.68*m.cos(b), -.42+.41*m.sin(b), .08), (s*1.25, s, s*.8), mix('9d8bc6', 'ded2f2', rnd.random()), seg=8)
    # Life around it
    tree((-1.42, .35, 0), 1.0, PINK, '7c4e54', 3200, .1)
    tree((1.78, .5, 0), .5, PINK, '7c4e54', 1200)
    for (x, y, wide) in ((-1.75, -.55, .16), (1.62, -.45, .2)):
        blades(grass, np.column_stack([rng.normal(x, wide, 60), rng.normal(y, wide*.4, 60), np.zeros(60)]), .34, ('2f8a4a', 'b4e45a'), .5, .14)
    crystals(-1.72, -.28, 0, .62, AMETHYST, 5)
    crystals(1.72, .02, 0, .7, AQUA, 6)
    crystals(-.98, .22, 0, .4, AQUA, 4)
    chest(-1.16, -.74, .72, .2)
    for i in range(4):
        ball(solid, (.84+.05*m.sin(i*2), -.14-.16*i, .035), (.16, .09, .035), 'efe4fb', low='a593c8', seg=16)
    for x, y in ((.36, -.06), (1.36, -.08)):
        lathe(solid, (x, y, 0), [(.075, 0, '8d7bb8'), (.075, .06, 'cdbfe8'), (.03, .09, '6b4a86'), (.026, .5, '6b4a86')], seg=16)
        ball(glow, (x, y, .58), (.06, .06, .08), 'ffd98a', seg=16)
        lathe(solid, (x, y, .64), [(.1, 0, '5a3b9a'), (.02, .11, '8a63d0'), (.005, .14, '8a63d0')], seg=16)
    flowers((.55, -1.2, .02), 'ff86c8', 8, .2)
    flowers((-1.72, -.52, .02), 'ffffff', 5, .1)
    flowers((1.15, -.98, .02), 'ffd23f', 6, .15)
    flowers((1.6, -.55, .02), 'c79bff', 7, .16)
    flowers((-.62, -1.28, .02), 'c79bff', 5, .12)
    for x, z, w, t, y in ((-1.62, -1.32, 1.6, .56, .3), (1.68, -1.2, 1.55, .54, .3), (-1.0, -1.95, 1.2, .34, -.3), (1.05, -1.9, 1.25, .36, -.3)):
        cloud(x, y, z, w, t, 30)
    # Two small islets keep it company
    for x, y, z, k in ((-2.12, .6, 1.52, .2), (2.14, .6, 1.42, .22)):
        placed(lambda: (island(('3a8a4a', '6cc05a', 'c6ea68'), ('8a6fae', '4b3a7c', 'c79ad6'), deep=2.1, tufts=1500, vines=False), crystals(0, 0, 0, 2.2, AMETHYST if x < 0 else AQUA, 6)), (x, y, z), k)
    for x, y, z, r, tone in ((-1.2, -1, 2.3, .13, 'ffe38a'), (1.35, -1, 2.46, .17, 'ffe38a'), (-2.2, -1, .75, .1, 'ffc6f1'), (2.28, -1, .5, .1, 'b6fbff'), (-.62, -1, 2.62, .09, 'b6fbff'), (-.98, -1.3, .62, .1, 'fff3b8'), (-1.36, -1.3, .5, .08, 'fff3b8')):
        sparkle((x, y, z), r, tone)


FRAMES = {
    'garden': (512, 512, 4.55, 23, (0, 0, .28)),
    'pets': (512, 512, 4.55, 23, (0, 0, .14)),
    'reef': (512, 512, 4.55, 23, (0, 0, .28)),
    'mystery': (720, 720, 4.9, 17, (0, 0, .28)),
    'loading': (960, 960, 5.5, 19, (0, 0, .13)),
    'gate': (480, 375, 3.6, 20, (0, 0, 1.0)),
    **{f'mark{i}': (200, 200, 2.75, 18, (0, 0, .98)) for i in range(8)},
    'terrace': (2560, 1024, 16, 22, (0, 0, 0)),
    'podium': (900, 380, 7.2, 20, (0, 0, .02)),
    'atelier': (1280, 1280, 8.2, 12, (0, 0, 3.2)),
}
# These three stand in the last light of the day.
EVENING = 'terrace', 'podium', 'atelier'

for name in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rnd.seed(7)
    rng = np.random.default_rng(7)
    lawn, grass, leaf, petals = Pile(.9), Pile(.85), Pile(.8), Pile(.6)
    pile_inner, rock, solid, wood = Pile(.95), Pile(.9, True), Pile(.6), Pile(.75)
    shiny, fluff, glow, paving = Pile(.3, gloss=.35), Pile(.8, soft=.15), Pile(.5, glow=1.4), Pile(.7)
    water, glass, shine = Pile(.12, gloss=.5), Pile(.1, gloss=.4, alpha=.3), Pile(.2, True, .5, alpha=.45)
    rift = Pile(1, glow=.62)
    gem = Pile(.16, True, .28, gloss=.6)
    evening = name in EVENING
    if evening:
        paving, glow, water = Pile(.22, gloss=.25), Pile(.5, glow=3.2), Pile(.08, glow=.35, gloss=.6)
    metal, enamel, stone = Pile(.3, gloss=.35, metal=.45), Pile(.2, gloss=.6), Pile(.45, gloss=.15)
    rune, velvet = Pile(.5, glow=2.4), Pile(.7)
    PILES = metal, enamel, stone, rune, velvet, lawn, grass, leaf, petals, pile_inner, rock, solid, wood, shiny, fluff, glow, paving, water, glass, shine, rift, gem
    globals()[name]()
    for pile in PILES:
        pile.build()
    wide, high, units, angle, target = FRAMES[name]
    scene = bpy.context.scene
    tilt = m.radians(angle)
    bpy.ops.object.camera_add(location=Vector(target)+Vector((0, -m.cos(tilt), m.sin(tilt)))*40)
    cam = scene.camera = bpy.context.object
    cam.rotation_euler = (Vector(target)-cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam.data.type, cam.data.ortho_scale, cam.data.clip_end = 'ORTHO', units, 200
    if name == 'terrace':
        # The plaza sits at 62% of the height: lanterns above, plain floor below.
        cam.data.shift_y = (.625-.5)*high/wide
    scene.world = bpy.data.worlds.new('Sky')
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.72, .6, 1, 1) if evening else (.62, .78, 1, 1)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value = .62 if evening else .75
    sun(*((2.5, (1, .74, .52), .1) if evening else (2.7, (1, .9, .74), .12)))
    scene.render.engine = 'CYCLES'
    scene.cycles.samples, scene.cycles.use_denoising, scene.cycles.max_bounces = samples, True, 4
    scene.view_settings.view_transform = 'Standard'
    scene.render.film_transparent = True
    scene.render.resolution_x, scene.render.resolution_y = round(wide*scale), round(high*scale)
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.quality = 74 if name == 'terrace' else 82 if evening else 74
    scene.render.filepath = str(out / ('lobby-terrace.webp' if name == 'terrace' else f'{name}.webp' if evening else f'guard-{name}.webp' if name[:4] in ('gate', 'mark') else 'loading-island.webp' if name == 'loading' else f'isle-{name}.webp'))
    bpy.ops.render.render(write_still=True)
