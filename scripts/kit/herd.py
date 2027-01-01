"""The herd that runs on the river of light in Tổ Ấm: stag, unicorn, fox with three tails, lion.

  python3 scripts/kit/herd.py [stag unicorn fox lion]
"""
import sys

import numpy as np

from beast import DARK, FUR, GEM, GOLD, HORN, LIGHT, SKIN, TAU, Beast, Bone, curve, field, ink, mix, soft, unit

# The order of the steps of a run: how late each leg is, in turns.
GALLOP = dict(frontL=.0, frontR=.10, backL=.50, backR=.60)


def legs(b, x, front, back, r):
    """Joints of four legs. front, back: [along, up] of hip, knee, ankle, sole."""
    for name, line, up in (('front', front, 'chest'), ('back', back, 'hips')):
        b.twin(name, (x, line[0][1], line[0][0]), up)
        b.twin(name+'Knee', (x, line[1][1], line[1][0]), name)
        b.twin(name+'Foot', (x, line[2][1], line[2][0]), name+'Knee')


def leg(b, name, x, line, r, k=.1, top=None):
    a, c, d, e = [(x, y, z) for z, y in line]
    return [Bone((x*.82, a[1], a[2]), c, r[0], r[1], b.j(name), k*1.7, top or (.8, 1, 1)), Bone(c, d, r[1]*.96, r[2], b.j(name+'Knee'), k*.6),
            Bone(d, (x, e[1]+.03, e[2]), r[2]*1.06, r[3], b.j(name+'Foot'), k*.5)]


def eye(b, body, at, size, look, iris, joint='head', lash='1b1038', light='f6ffff', wink=True):
    """A large eye with a clean iris, two lights and a dark line above, set on the skin. It hangs on a joint of its own."""
    at, look = np.asarray(at, float), unit(np.asarray(look, float))
    for _ in range(8):
        g = b._slope(body, at[None])[0]
        at = at-g*field(body, at[None])[0]
    look = unit(look+g*.9)
    at = at-look*size*.17
    if callable(joint):
        # It sits on a stiff head: all of it goes with one place of the spine.
        hang = lambda p: np.repeat(joint(at[None]), len(p), 0)
    else:
        b.twin('eye', at, joint)
        hang = None
    side = unit(np.cross((0, 1, 0), look))
    up = np.cross(look, side)
    b.ball(at, (size*.86, size*1.12, size*.38), None, None, hang or 'eyeL', 9, True, look, rings=[(.21, '0c0722', DARK), (.27, mix(iris, '0c0722', .45), (.95, 0, .2, 0)), (.345, iris, (.95, 0, .4, 0)), (.372, '2a1a4a', DARK), (.6, light, (.8, 0, .25, 0))])
    for x, y, s in ((-.27, .42, .21), (.26, -.36, .115)):
        q = at+side*x*size*.86+up*y*size*1.12+look*size*.38*np.sqrt(max(0, 1-x*x-y*y))*.96
        b.ball(q, (size*s, size*s*1.15, size*.06), 'ffffff', (.9, 0, 1, 0), hang or 'eyeL', 5, True, unit(look+side*x*.5+up*y*.5))
    arc = [at+side*np.cos(a)*size*.93+up*np.sin(a)*size*1.18+look*size*(.16+.10*np.sin(a)) for a in np.linspace(.15, 2.75, 7)]
    if wink:
        o = at+side*size*.80+up*size*.52+look*size*.20
        b.tube([o-side*size*.1, o+side*size*.22+up*size*.10, o+side*size*.46+up*size*.34], lambda t: size*.085*(1-t)+.002, lash, SKIN, hang or {'eyeL': 1}, 7, 6, mirror=True, solid=False)
    b.tube(arc, lambda t: size*.115*np.sin(np.pi*np.clip(t*.9+.08, 0, 1))**.6, lash, SKIN, hang or {'eyeL': 1}, 14, 6, mirror=True, solid=False)


def lock(b, points, wide, colors, joints, glow=0., loose=.7, out=(0, 1, 0), flat=.5, n=14, s=8, mirror=False, root=.42, sky=0., gloss=.30, twist=0.):
    """A lock of sculpted hair: thick near its root, pointed at the end, with a ridge along the middle."""
    w = lambda t: wide*(root+(1-root)*soft(0, .32, t))*np.clip(1-t, 0, 1)**.85*(1+.55*np.sin(np.pi*t))
    k = np.linspace(0, 1, len(colors))
    c = np.array([ink(x) for x in colors])
    b.tube(points, w, lambda t: np.stack([np.interp(t, k, c[:, i]) for i in range(3)], 1), lambda t: np.stack([np.full_like(t, gloss), t*0, glow*soft(.25, 1, t), sky*(1-t)], 1), joints, n, s, flat, out, .22, lambda t: loose*t*t, mirror=mirror, twist=twist)


def gallop(stride=1., bound=1., neck=.13, fold=1., joints=()):
    """The run. Legs swing from the hip and fold, the back bends, neck and head rock against it."""
    def pose(u):
        t = u*TAU
        out = {'body': dict(x=.085*bound*np.sin(t+.6), move=(0, .16*bound*max(-.35, np.sin(t+4.4)), 0)), 'chest': dict(x=-.10*bound*np.sin(t+1.1)), 'hips': dict(x=.12*bound*np.sin(t+1.1)),
               'neck': dict(x=-neck*np.sin(t+2.4)+.02), 'head': dict(x=neck*.8*np.sin(t+2.2)+.02)}
        for name, late in GALLOP.items():
            a, back = t+late*TAU, name.startswith('back')
            up = max(0., np.sin(a+1.9))
            side = name[-1]
            leg = name[:-1]
            out[name] = dict(x=-stride*((.72 if back else .80)*np.sin(a)+(.08 if back else -.06)))
            out[leg+'Knee'+side] = dict(x=fold*up*(-.95 if back else 1.35))
            out[leg+'Foot'+side] = dict(x=fold*(up*.95-.25*max(0., np.sin(a-1.4))))
        for name, (a, x, y, late) in dict(joints).items():
            out[name] = dict(x=x*np.sin(a*t-late), y=y*np.sin(a*t*1-late-.8))
        # A short blink once in a while would repeat with every stride, so lids stay open here.
        return out
    return pose


def necklace(b, body, mid, axis, joints, gem='7df3ff', r=.030):
    """A gold ring that lies on the skin around the neck, with a drop of light in front. axis: the way through the ring."""
    mid, axis = np.asarray(mid, float), unit(np.asarray(axis, float))
    x = np.array([1., 0, 0])
    y = unit(np.cross(x, axis))
    pts = []
    for a in np.linspace(0, TAU, 25):
        d, t = x*np.sin(a)+y*np.cos(a), .02
        for _ in range(40):
            t -= min(0, v) if (v := field(body, (mid+d*t)[None])[0]-r*.35) < 0 else 0
            t += .004 if v < 0 else 0
        pts.append(mid+d*t)
    b.tube(pts, r, 'ffc548', GOLD, joints, 50, 8, solid=False)
    low = max(pts, key=lambda q: q[2])
    f = unit(np.array([0, -.25, 1.]))
    b.ball(low+f*.02, (.085, .095, .05), 'ffc548', GOLD, next(iter(joints)), 7, out=f)
    b.ball(low+f*.055, (.055, .066, .05), gem, (.95, 0, .6, 0), next(iter(joints)), 7, out=f)


def stag():
    b = Beast('stag')
    b.joint('body', (0, 1.28, -.1))
    b.joint('chest', (0, 1.30, .22), 'body')
    b.joint('hips', (0, 1.30, -.38), 'body')
    b.joint('neck', (0, 1.44, .56), 'chest')
    b.joint('head', (0, 2.06, .84), 'neck')
    front, back = [[.50, 1.26], [.56, .78], [.50, .38], [.53, .12]], [[-.56, 1.26], [-.46, .82], [-.70, .42], [-.64, .12]]
    legs(b, .165, front, back, None)
    b.joint('tail', (0, 1.50, -.80), 'hips')
    b.twin('ear', (.20, 2.34, .78), 'head')
    b.joint('ruff', (0, 1.62, .84), 'neck')
    B, j = Bone, b.j
    body = [B((0, 1.28, .46), (0, 1.27, .05), .345, .315, j('chest'), .2, (.86, 1, 1)), B((0, 1.27, .05), (0, 1.32, -.42), .31, .30, j('body'), .06, (.88, 1, 1)), B((0, 1.32, -.42), (0, 1.33, -.62), .315, .27, j('hips'), .06, (.92, 1, 1)),
            B((0, 1.40, .55), (0, 1.94, .80), .245, .175, j('neck'), .2, (.84, 1, 1)),
            # The head: a round skull, full cheeks and a short soft muzzle.
            B((0, 2.20, .86), (0, 2.17, .96), .315, .30, j('head'), .12), B((.11, 2.08, 1.02), (.09, 2.06, 1.10), .19, .17, j('head'), .12), B((0, 2.04, 1.14), (0, 2.00, 1.34), .165, .125, j('head'), .11, (1.06, .92, 1)),
            B((0, 2.43, .98), (0, 2.46, .86), .10, .10, j('head'), .16),
            *leg(b, 'front', .165, front, (.185, .105, .072, .078)), *leg(b, 'back', .165, back, (.235, .125, .074, .08), top=(.78, 1, 1)),
            B((0, 1.50, -.82), (0, 1.58, -.95), .10, .06, j('tail'), .1)]
    top, mid, low, cream = '2536a8', '3f86ea', '86dcf7', 'fff1dc'

    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
        head = soft(1.86, 2.02, y)*soft(.55, .75, z)
        h = soft(1.98, 2.50, y)*head+(1-head)*(soft(.55, 1.72, y)*.8+.2*soft(-.4, .8, n[:, 1]))
        c = mix(low, mid, soft(.05, .5, h))
        c = mix(c, top, soft(.45, 1.0, h))
        # Pale belly, chest, throat, muzzle and the inner side of the legs.
        under = soft(.10, -.55, n[:, 1])*soft(.95, 1.15, y)*soft(.5, .2, x/.34*.5)*(1-head)
        c = mix(c, cream, np.maximum(under*.95, soft(.35, .8, n[:, 2])*soft(.60, .78, z)*(1-head)*.9))
        c = mix(c, cream, head*soft(1.10, 1.22, z+.12*(2.1-y)-.35*np.maximum(0, y-2.12)))
        # A blaze up the brow, dark stockings, a rosy cheek.
        c = mix(c, 'dffaff', head*soft(.075, .04, x)*soft(1.02, 1.10, z+.25*(y-2.1))*soft(2.1, 2.2, y)*.7)
        c = mix(c, '2a2f9a', soft(.66, .36, y)*.75)
        c = mix(c, 'ff9ec4', .6*np.exp(-(((x-.235)/.07)**2+((y-2.045)/.055)**2+((z-1.10)/.09)**2)))
        return c

    def surf(p, n):
        y, z, x = p[:, 1], p[:, 2], np.abs(p[:, 0])
        s = np.tile(np.array(SKIN), (len(p), 1))
        s[:, 3] = .85*soft(1.25, 1.65, y)*(1-soft(1.86, 2.0, y)*soft(1.0, 1.15, z))
        return s
    b.flesh(body, .030, paint, surf)
    # Star marks in three rows along the back, like those of a fawn.
    for z, y, r in [(.44, 1.50, .040), (.25, 1.54, .050), (.05, 1.53, .042), (-.15, 1.56, .052), (-.35, 1.57, .046), (-.55, 1.54, .052), (.34, 1.40, .034), (.15, 1.41, .044), (-.06, 1.42, .036), (-.26, 1.43, .046), (-.47, 1.42, .042), (-.66, 1.38, .036), (-.38, 1.30, .032), (-.57, 1.27, .036)]:
        b.spot((.26, y, z), r, 'd8f8ff', (.5, 0, .75, 0), body, shape=lambda a: 1+.10*np.cos(a*2))
    eye(b, body, (.225, 2.20, 1.08), .134, (.72, .05, .69), '35c9f5')
    # Nose, a hint of a smile.
    b.ball((0, 2.055, 1.455), (.058, .042, .035), '1c1440', DARK, 'head', 7)
    b.tube([(0, 2.0, 1.462), (0, 1.965, 1.448), (.05, 1.93, 1.425), (.105, 1.945, 1.375)], lambda t: .0105*(1-.5*t), '5b3a78', SKIN, {'head': 1}, 10, 5, mirror=True, solid=False)
    ears(b, (.19, 2.34, .80), (.46, .17, -.16), (0, .1, 1), .125, .10, (mid, top), ('ffd9ea', 'ff9ec4'), .75)
    # Antlers: smooth branches of starlight, gold at the root, with a bud of light on every point.
    way = [(.085, 2.42, .84), (.20, 2.66, .70), (.46, 2.90, .58), (.62, 3.20, .62), (.56, 3.52, .78)]
    light = lambda t: mix(mix('ffcf6a', '58d2f8', soft(0, .22, t)), 'd6b4ff', soft(.35, 1, t))
    horn = lambda t: np.stack([np.full_like(t, .7), .6*soft(.25, 0, t), .10+.35*soft(.1, .6, t), t*0], 1)
    b.tube(way, lambda t: .062*(1-.62*t), light, horn, {'head': 1}, 26, 9, mirror=True)
    for pts, r in [([(.13, 2.55, .76), (.17, 2.70, .96), (.14, 2.92, 1.10)], .040), ([(.40, 2.86, .60), (.50, 2.96, .82), (.47, 3.16, .96)], .038), ([(.58, 3.06, .59), (.80, 3.18, .62), (.92, 3.40, .68)], .036), ([(.62, 3.24, .63), (.74, 3.42, .48), (.76, 3.64, .44)], .032), ([(.34, 2.79, .63), (.38, 2.92, .42), (.50, 3.10, .30)], .030)]:
        b.tube(pts, lambda t, r=r: r*(1-.6*t), lambda t: mix('6fdcfb', 'e2c4ff', t), (.7, 0, .42, 0), {'head': 1}, 10, 7, mirror=True)
        b.ball(np.array(pts[-1])+(0, .035, 0), (.040, .060, .040), 'fff0b4', LIGHT, 'head', 5, mirror=True)
    b.ball((.56, 3.57, .79), (.055, .08, .055), 'fff0b4', LIGHT, 'head', 6, mirror=True)
    # A moon on the brow, a gold collar.
    b.ball((0, 2.39, 1.185), (.052, .066, .03), 'bff8ff', (.95, 0, .9, 0), 'head', 6, out=(0, .35, 1))
    # The ruff: cream locks that hang from throat and chest, each row over the next, the tips turned out.
    dice = np.random.default_rng(3)
    for row, (y, z, r, l, k) in enumerate([(1.48, .60, .27, .42, 12), (1.60, .64, .25, .42, 11), (1.72, .685, .22, .42, 10), (1.86, .74, .185, .40, 9)]):
        for i in range(k):
            a = ((i+.5*(row % 2))/(k-1)-.5-.03*(row % 2))*2.7
            s, c = np.sin(a), np.cos(a)
            o, q = np.array([s, 0, c]), l*(.88+.3*dice.random())*(.74+.26*c)
            at = np.array([s*r, y, z+c*r*.85])
            h = .25*row
            lock(b, [at-o*.07+(0, .10, 0), at+o*.04+(0, -q*.10, 0), at+o*.085+(s*.02, -q*.42, 0), at+o*.095+(s*.04, -q*.75, .01), at+o*.13+(s*.07, -q*1.08, .03)], .078, ['f0ddd2', 'fff6ec', 'eef6fb', 'a9e0f8'], {'chest': lambda t, h=h: (1-h)*(1-.3*t), 'neck': lambda t, h=h: h*(1-.3*t), 'ruff': lambda t: .3*t}, .12, .35, o, .42, root=.55)
    # A mane that lies along the nape and lifts at its tips.
    for side in (-1, 0, 1):
        for i in range(9):
            u = (i+.5*(side == 0))/9
            at = np.array([side*.075, 2.42-.80*u, .74-.33*u-.08*np.sin(np.pi*u)])
            l = .34+.10*dice.random()
            lock(b, [at+(-side*.03, -.03, .08), at+(side*.05, .035, -.05), at+(side*.085, -.03-.3*l, -.10-.35*l), at+(side*.12, -.02-.62*l, -.10-.78*l), at+(side*.14, .04-.72*l, -.12-1.15*l)], .115, ['2a3cb4', '3b7fe8', '6fd6fb', 'b7f4ff'], {'neck': lambda t, u=u: np.full_like(t, soft(.05, .4, u)), 'head': lambda t, u=u: np.full_like(t, 1-soft(.05, .4, u))}, .45, .5, (side*.6, .5, -.7), .5, sky=.5)
    for i, (x, y, w) in enumerate([(0, .20, .13), (-.09, .12, .10), (.09, .12, .10), (-.05, .02, .09), (.05, .02, .09), (0, -.04, .09)]):
        lock(b, [(x*.5, 1.50, -.80), (x, 1.62+y*.5, -.98), (x*1.5, 1.68+y, -1.14), (x*1.9, 1.66+y*1.8, -1.32)], w*1.15, ['f6e6da', 'fff6ec', '9fdcf6'], {'tail': 1}, .4, .6, (0, 1, -.3))
    hooves(b, .165, front, back, .098)
    b.write(gallop(joints={'tail': (1, .28, .2, 1), 'earL': (1, .1, .22, 2), 'earR': (1, .1, -.22, 2), 'ruff': (1, .10, .05, 2.6)}))


def ears(b, root, axis, face, wide, deep, back, inner, tall=1.):
    """Leaves rolled into cups."""
    root, axis = np.asarray(root, float), np.asarray(axis, float)
    fr = unit(np.asarray(face, float)-unit(axis)*np.dot(unit(axis), face))
    hi = unit(np.cross(fr, axis))

    def fn(u, w):
        r = np.sin(np.pi*np.clip(w*(1-tall*.24)+tall*.24, 0, 1))**.9
        return root+axis*w[:, None]+hi*((u-.5)*2*wide*r)[:, None]-fr*(deep*(1-(2*u-1)**2)*np.sin(np.pi*np.clip(w*.85+.15, 0, 1)))[:, None]
    b.sheet(fn, 11, 12, lambda u, w, s: np.where((s > 0)[:, None], mix(inner[0], inner[1], np.sin(np.pi*u)*(1-w)), mix(back[0], back[1], w)), SKIN, {'earL': 1}, .024, True)


def unicorn():
    b = Beast('unicorn')
    b.joint('body', (0, 1.28, -.1))
    b.joint('chest', (0, 1.30, .22), 'body')
    b.joint('hips', (0, 1.30, -.38), 'body')
    b.joint('neck', (0, 1.46, .56), 'chest')
    b.joint('head', (0, 2.08, .84), 'neck')
    front, back = [[.52, 1.26], [.60, .78], [.53, .38], [.56, .13]], [[-.58, 1.26], [-.46, .82], [-.73, .42], [-.66, .13]]
    legs(b, .185, front, back, None)
    b.joint('tail', (0, 1.52, -.84), 'hips')
    b.joint('tail2', (0, 1.45, -1.30), 'tail')
    b.twin('ear', (.14, 2.48, .80), 'head')
    b.joint('mane', (0, 2.1, .50), 'neck')
    b.joint('mane2', (0, 1.75, .15), 'mane')
    B, j = Bone, b.j
    body = [B((0, 1.28, .46), (0, 1.27, .05), .375, .35, j('chest'), .2, (.9, 1, 1)), B((0, 1.27, .05), (0, 1.31, -.42), .345, .34, j('body'), .06, (.94, 1, 1)), B((0, 1.32, -.44), (0, 1.33, -.64), .35, .30, j('hips'), .06, (.96, 1, 1)),
            B((0, 1.42, .55), (0, 1.97, .82), .275, .20, j('neck'), .2, (.78, 1, 1)), B((0, 1.62, .42), (0, 2.14, .66), .16, .13, j('neck'), .14, (.6, 1, 1)),
            B((0, 2.23, .88), (0, 2.18, 1.00), .315, .295, j('head'), .12, (.96, 1, 1)), B((.10, 2.10, 1.06), (.08, 2.07, 1.14), .19, .17, j('head'), .12), B((0, 2.05, 1.18), (0, 1.97, 1.42), .185, .155, j('head'), .12, (1.0, .98, 1)),
            B((0, 1.95, 1.47), (0, 1.94, 1.50), .145, .14, j('head'), .07, (1.1, .86, .9)),
            B((.062, 1.99, 1.635), (.062, 1.99, 1.64), .018, None, j('head'), .03, cut=True),
            *leg(b, 'front', .185, front, (.205, .12, .086, .10)), *leg(b, 'back', .185, back, (.265, .145, .088, .10), top=(.8, 1, 1)),
            B((0, 1.52, -.86), (0, 1.56, -.98), .11, .08, j('tail'), .1)]
    white, rose, lilac, deep = 'fdeaf6', 'f6b3e4', 'b994ff', '7a5cf0'

    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
        head = soft(1.86, 2.02, y)*soft(.60, .80, z)
        c = mix(white, rose, soft(1.0, .35, y)*.85)
        c = mix(c, lilac, soft(.62, .26, y)*.9)
        c = mix(c, 'cfc4ff', soft(1.35, 1.75, y)*(1-head)*.55*soft(-.2, .6, n[:, 1]))
        c = mix(c, 'ffd0e6', head*soft(1.28, 1.46, z))
        c = mix(c, 'ff8fc0', .75*np.exp(-(((x-.24)/.07)**2+((y-2.06)/.055)**2+((z-1.14)/.09)**2)))
        return c
    b.flesh(body, .031, paint, lambda p, n: np.column_stack([np.full(len(p), .46), p[:, 0]*0, .05+.10*soft(.6, .3, p[:, 1]), .30*soft(1.0, 1.5, p[:, 1])*(1-soft(1.9, 2.05, p[:, 1]))]))
    eye(b, body, (.235, 2.225, 1.09), .150, (.74, .05, .67), 'a05cff', lash='3a1c66')
    b.tube([(0, 1.905, 1.632), (.06, 1.895, 1.60), (.13, 1.925, 1.50)], lambda t: .010*(1-.6*t), 'b0589c', SKIN, {'head': 1}, 10, 5, mirror=True, solid=False)
    ears(b, (.13, 2.46, .84), (.10, .36, -.02), (.45, 0, 1), .085, .08, (white, lilac), ('ffb9dc', 'ff86bd'))
    # The horn: gold, wound, with a light at its point.
    b.tube([(0, 2.46, 1.06), (0, 2.84, 1.26), (0, 3.32, 1.50)], lambda t: .092*(1-.95*t), lambda t: mix('ffb93c', 'fff6cf', t), lambda t: np.stack([t*0+.85, .9-.5*t, .10+.5*t**2, t*0], 1), {'head': 1}, 46, 12, shape=lambda x, y, t, a: (x*(1+.20*np.cos(2*a+t*34)), y*(1+.20*np.cos(2*a+t*34))))
    b.tube([(np.sin(a)*.10, 2.475+np.cos(a)*.04, 1.06+np.cos(a)*-.085) for a in np.linspace(0, TAU, 11)], .024, 'ffcf62', GOLD, {'head': 1}, 22, 7, solid=False)
    # A band of gold with a stone over the chest.
    necklace(b, body, (0, 1.58, .58), (0, .80, .60), {'neck': .6, 'chest': .4}, 'ff6fc0')
    # A small heart of stars on the haunch.
    b.spot((.33, 1.36, -.56), .10, 'ffd56a', (.8, .7, .25, 0), body, 24, shape=lambda a: .80+.28*np.cos(a*5))
    # The mane: long locks in three colours that stream from nape and brow.
    dice = np.random.default_rng(8)
    hair = [['8a4cf0', 'b673ff', 'e39bff', 'ffd3f6'], ['ff5fae', 'ff8cc6', 'ffb6dd', 'ffe6f2'], ['3fb4ff', '72d2ff', 'a8ecff', 'e9fdff'], ['ff9a7a', 'ffbd93', 'ffdcae', 'fff3d6']]
    hold = lambda u: {'head': lambda t: np.full_like(t, 1-soft(.05, .35, u)), 'neck': lambda t: np.full_like(t, soft(.05, .35, u))*(1-soft(.25, .6, t)), 'mane': lambda t: 1.1*soft(.2, .6, t)*(1-soft(.6, 1, t)), 'mane2': lambda t: 1.1*soft(.55, 1, t)}
    for layer in range(3):
        for i in range(11):
            u = (i+.33*layer)/10.6
            side = (layer-1)*1.
            at = np.array([side*.055, 2.50-.86*u, .86-.42*u-.06*np.sin(np.pi*u)])
            l = .78+.34*dice.random()+.30*np.sin(np.pi*u)
            s = side*.16+.10*(dice.random()-.5)
            lock(b, [at+(-side*.03, -.05, .09), at+(s*.25, .085, -.06), at+(s*.8, .05-.05*l, -.38*l), at+(s*1.5, -.16*l+.05, -.72*l), at+(s*1.7, -.13*l+.10, -1.04*l), at+(s*1.9, .02*l, -1.34*l)], .125, hair[(i+layer*2) % 4], hold(u), .22, .95, (side*.5, .8, -.25), .42, 20, sky=.25, gloss=.5)
    for i, (x, l) in enumerate([(-.10, .46), (.02, .54), (.12, .44), (-.02, .36)]):
        lock(b, [(x*.2, 2.50, .94), (x*.9, 2.60, 1.06), (x*1.7+.04, 2.52, 1.20), (x*2.1+.07, 2.52-l*.55, 1.24), (x*2.3+.13, 2.50-l*.8, 1.20)], .085, hair[i % 4], {'head': 1}, .2, .35, (0, .5, .8), .5, 14, gloss=.5)
    # The tail: a long river of the same hair.
    for i in range(17):
        a = i*2.4
        r = .30*np.sqrt((i+.5)/17)
        x, y, l = np.cos(a)*r, np.sin(a)*r, 1.25+.5*dice.random()
        lock(b, [(x*.15, 1.52+y*.15, -.84), (x*.6, 1.64+y*.5, -1.06), (x*1.1, 1.56+y*.9, -.95-.42*l), (x*1.3, 1.30+y*1.2, -.98-.72*l), (x*1.5, 1.22+y*1.5, -1.0-1.02*l), (x*1.5, 1.36+y*1.7, -1.0-1.28*l)], .155, hair[i % 4], {'tail': lambda t: 1-soft(.25, .7, t), 'tail2': lambda t: soft(.25, .7, t)}, .22, 1., (x+.01, y+.3, 0), .5, 20, sky=.25, gloss=.5)
    hooves(b, .185, front, back, .118, tall=.17)
    # Feathers of hair over the hooves.
    for name, line in (('front', front), ('back', back)):
        z = line[3][0]
        for i in range(7):
            a = (i/6-.5)*3.6+np.pi
            s, c = np.sin(a), np.cos(a)
            lock(b, [(.185+s*.05, .36, z+c*.05), (.185+s*.12, .27, z+c*.12), (.185+s*.165, .15, z+c*.17), (.185+s*.20, .09, z+c*.24)], .062, ['e6b6f4', 'ffd9f1', 'ffffff'], {name+'FootL': 1}, .15, .3, (s, .2, c), .5, 9, 7, mirror=True)
    b.write(gallop(joints={'tail': (1, .20, .16, 1), 'tail2': (1, .24, .22, 2.1), 'mane': (1, .13, .10, 1.2), 'mane2': (1, .20, .16, 2.2), 'earL': (1, .12, .12, 2), 'earR': (1, .12, -.12, 2)}))


def fox():
    b = Beast('fox')
    b.joint('body', (0, .84, -.05))
    b.joint('chest', (0, .86, .18), 'body')
    b.joint('hips', (0, .86, -.28), 'body')
    b.joint('neck', (0, 1.00, .40), 'chest')
    b.joint('head', (0, 1.28, .60), 'neck')
    front, back = [[.34, .84], [.40, .54], [.34, .27], [.37, .08]], [[-.38, .84], [-.28, .55], [-.48, .28], [-.42, .08]]
    legs(b, .125, front, back, None)
    b.twin('ear', (.17, 1.58, .58), 'head')
    for i in range(3):
        x = (i-1)*.10
        b.joint(f'tail{i}', (x, .96, -.52), 'hips')
        b.joint(f'tip{i}', ((i-1)*.42, 1.22+.16*(i == 1), -1.05), f'tail{i}')
    B, j = Bone, b.j
    body = [B((0, .85, .32), (0, .84, .05), .245, .225, j('chest'), .15, (.9, 1, 1)), B((0, .84, .05), (0, .87, -.30), .22, .215, j('body'), .06, (.92, 1, 1)), B((0, .87, -.30), (0, .88, -.42), .22, .19, j('hips'), .05),
            B((0, .98, .38), (0, 1.20, .54), .20, .17, j('neck'), .14),
            # A wide head with full cheeks and a small nose.
            B((0, 1.36, .62), (0, 1.33, .70), .285, .275, j('head'), .1, (1.08, .98, 1)), B((.16, 1.25, .68), (.20, 1.22, .66), .17, .10, j('head'), .12), B((0, 1.24, .86), (0, 1.215, 1.06), .125, .062, j('head'), .10, (1.05, .9, 1)),
            *leg(b, 'front', .125, front, (.125, .082, .062, .070), .07), *leg(b, 'back', .125, back, (.165, .095, .062, .070), .07, top=(.85, 1, 1))]
    for name, line in (('front', front), ('back', back)):
        z = line[3][0]
        body += [B((.125, .075, z), (.125, .068, z+.075), .078, .072, j(name+'Foot'), .05, (1, .9, 1)), *[B((.125+i*.045, .052, z+.125-.015*abs(i)), (.125+i*.045, .050, z+.145-.015*abs(i)), .034, .032, j(name+'Foot'), .018) for i in (-1, 0, 1)]]
    jade, deep, pale, cream = '35d6b0', '0f8f97', '9ff5d2', 'fff4e2'

    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
        head = soft(1.06, 1.16, y)*soft(.36, .50, z)
        c = mix(jade, deep, soft(.92, 1.10, y)*(1-head)*.45)
        c = mix(c, '12657f', soft(.52, .26, y))
        c = mix(c, cream, soft(.05, -.55, n[:, 1])*soft(.64, .74, y)*(1-head)*.95)
        c = mix(c, cream, soft(.3, .8, n[:, 2])*soft(.42, .5, z)*(1-head))
        # A white mask over cheeks and muzzle, rising to the brows.
        face = soft(1.335, 1.265, y-.16*np.maximum(0, x-.10)/.2)*soft(.62, .74, z+.25*x)
        c = mix(c, cream, head*np.maximum(face, soft(.90, .98, z)))
        c = mix(c, 'd9ffe9', head*soft(.05, .02, np.abs(x-.075))*soft(1.46, 1.50, y)*soft(1.60, 1.54, y)*.9)
        c = mix(c, 'ff9db0', .6*np.exp(-(((x-.245)/.06)**2+((y-1.235)/.045)**2+((z-.80)/.08)**2)))
        return c
    b.flesh(body, .0235, paint, lambda p, n: np.column_stack([np.full(len(p), .32), p[:, 0]*0, .35*soft(.30, .1, p[:, 1]), .35*soft(.86, 1.06, p[:, 1])*(1-soft(1.10, 1.2, p[:, 1])*soft(.3, .5, p[:, 2]))]), .045)
    eye(b, body, (.165, 1.355, .88), .112, (.55, .02, .83), 'ffb52e', lash='0b3a4a')
    b.ball((0, 1.245, 1.118), (.040, .030, .026), '1a1230', DARK, 'head', 7)
    b.tube([(0, 1.215, 1.120), (0, 1.185, 1.108), (.035, 1.165, 1.085), (.075, 1.18, 1.03)], lambda t: .008*(1-.5*t), '35586a', SKIN, {'head': 1}, 10, 5, mirror=True, solid=False)
    ears(b, (.155, 1.52, .58), (.15, .44, -.06), (.35, 0, 1), .135, .09, (jade, '0d6f86'), ('ffe9dc', 'ff9db0'))
    for x, h in ((.16, .20), (.20, .26), (.135, .14)):
        lock(b, [(x-.02, 1.52, .62), (x, 1.58, .66), (x+.02, 1.58+h*.6, .655), (x+.05, 1.58+h, .63)], .036, [cream, 'ffffff'], {'earL': 1}, 0, .2, (.3, 0, 1), .5, 8, 6, mirror=True)
    # A flame on the brow.
    b.ball((0, 1.525, .895), (.030, .050, .018), 'ffd15c', (.9, 0, .9, 0), 'head', 6, out=(0, .45, 1))
    dice = np.random.default_rng(5)
    # Cheeks of fur, and a bib.
    for i, (y, l, d) in enumerate([(1.27, .24, -.25), (1.21, .27, -.45), (1.15, .22, -.75)]):
        lock(b, [(.17, y+.02, .68), (.27, y+.01, .68), (.27+l*.55, y+d*l*.5, .62), (.25+l, y+d*l*1.1, .56)], .070, [cream, 'ffffff', 'c9fff0'], {'head': 1}, .1, .3, (0, .4, 1), .5, 10, mirror=True)
    for row, (y, z, r, l, k) in enumerate([(.98, .40, .185, .27, 9), (1.08, .43, .165, .27, 8), (1.17, .47, .14, .25, 7)]):
        for i in range(k):
            a = ((i+.5*(row % 2))/(k-1)-.5-.03*(row % 2))*2.9
            s, c = np.sin(a), np.cos(a)
            o, q, h = np.array([s, 0, c]), l*(.85+.3*dice.random())*(.74+.26*c), .4*row
            at = np.array([s*r, y, z+c*r*.85])
            lock(b, [at-o*.05+(0, .07, 0), at+o*.03+(0, -q*.1, 0), at+o*.06+(0, -q*.45, 0), at+o*.07+(s*.03, -q*.78, .01), at+o*.10+(s*.05, -q*1.08, .02)], .060, ['f2e2d2', 'fff8ee', 'e6fff4', '9ff0d8'], {'chest': 1-h, 'neck': h}, .12, .3, o, .42, root=.55)
    # Three tails: a full body of fur each, with layers of locks and a tip that burns.
    for t3 in range(3):
        s = t3-1
        line = [(s*.05, .93, -.48), (s*.16, .98+.05*(s == 0), -.78), (s*.36, 1.12+.10*(s == 0), -1.08), (s*.58, 1.42+.22*(s == 0), -1.30), (s*.74, 1.80+.30*(s == 0), -1.34)]
        at, way = curve(line, 40)
        fat = lambda t: .235*np.clip(.28+1.5*t, 0, 1)*np.clip((1.02-t)*2.3, 0, 1)**.62+.004
        hold = {f'tail{t3}': lambda t: 1-soft(.3, .75, t), f'tip{t3}': lambda t: soft(.3, .75, t)}
        color = lambda t: mix(mix(mix('17a79c', '3fe0b6', soft(0, .5, t)), 'eefff4', soft(.50, .78, t)), 'ffd76a', soft(.86, 1, t))
        burn = lambda t: .06+.55*soft(.62, 1, t)
        b.tube(line, lambda t: fat(t)*.90, color, lambda t: np.stack([t*0+.25, t*0, burn(t), .4*soft(.6, .2, t)], 1), hold, 24, 14)
        for i in range(44):
            u = .02+.84*(i/43)
            k = int(u*39)
            a, o0 = i*2.4, way[k]
            x = unit(np.cross((0, 0, 1) if abs(o0[1]) > .8 else (0, 1, 0), o0))
            o = x*np.cos(a)+np.cross(o0, x)*np.sin(a)
            l = .30+.16*dice.random()
            # Each lock follows the tail and only its tip leaves it.
            pts = []
            for q, out in ((-.03, .70), (.10, 1.0), (.42, 1.07), (.78, 1.12), (1.08, 1.22)):
                v = min(1, u+l*q*.62)
                f = v*39
                c = at[int(f)]+(at[min(39, int(f)+1)]-at[int(f)])*(f % 1)+way[-1]*max(0, u+l*q*.62-1)*1.3
                pts.append(c+o*fat(v)*out)
            g = lambda t, u=u, l=l: np.clip(u+l*.62*t, 0, 1)
            lock(b, pts, .074, [color(np.array([v]))[0]*k2 for v, k2 in ((u, .90), (min(1, u+l*.3), 1), (min(1, u+l*.62), 1.04))], {n: (lambda t, f=f, g=g: f(g(t))) for n, f in hold.items()}, float(burn(np.array([min(1, u+.2)]))[0]), .5, o, .5, 11, 7, sky=.2, root=.6)
    run = {'earL': (1, .14, .10, 2), 'earR': (1, .14, -.10, 2)}
    for i in range(3):
        run[f'tail{i}'], run[f'tip{i}'] = (1, .16, .14, 1.2+i*.9), (1, .22, .24, 2.3+i*.9)
    b.write(gallop(1.02, .7, .11, joints=run))


def lion():
    b = Beast('lion')
    b.joint('body', (0, 1.04, -.08))
    b.joint('chest', (0, 1.06, .22), 'body')
    b.joint('hips', (0, 1.04, -.36), 'body')
    b.joint('neck', (0, 1.20, .48), 'chest')
    b.joint('head', (0, 1.52, .74), 'neck')
    front, back = [[.42, 1.02], [.50, .64], [.43, .33], [.46, .10]], [[-.50, 1.02], [-.38, .66], [-.62, .34], [-.55, .10]]
    legs(b, .195, front, back, None)
    b.joint('tail', (0, 1.16, -.74), 'hips')
    b.joint('tail2', (0, 1.14, -1.14), 'tail')
    b.joint('tail3', (0, 1.28, -1.52), 'tail2')
    b.twin('ear', (.25, 1.92, .78), 'head')
    b.twin('mane', (.34, 1.60, .58), 'head')
    b.joint('crest', (0, 1.98, .60), 'head')
    b.joint('beard', (0, 1.22, .72), 'head')
    B, j = Bone, b.j
    body = [B((0, 1.05, .40), (0, 1.04, .05), .345, .315, j('chest'), .18, (.94, 1, 1)), B((0, 1.04, .05), (0, 1.06, -.38), .31, .295, j('body'), .06, (.94, 1, 1)), B((0, 1.06, -.38), (0, 1.06, -.58), .30, .26, j('hips'), .06),
            B((0, 1.18, .46), (0, 1.44, .66), .29, .25, j('neck'), .18),
            B((0, 1.64, .80), (0, 1.60, .92), .335, .315, j('head'), .1, (1.06, .98, 1)), B((.10, 1.47, 1.14), (.085, 1.46, 1.19), .125, .115, j('head'), .07), B((0, 1.55, 1.10), (0, 1.54, 1.20), .115, .085, j('head'), .07), B((0, 1.38, 1.06), (0, 1.37, 1.12), .11, .09, j('head'), .07), B((.20, 1.50, .98), (.19, 1.48, 1.0), .15, .14, j('head'), .1),
            B((.27, 1.90, .80), (.28, 1.93, .79), .105, .10, j('ear'), .05, (1, 1, .55)), B((.285, 1.92, .865), (.285, 1.92, .87), .062, None, j('ear'), .03, cut=True),
            *leg(b, 'front', .195, front, (.195, .135, .108, .115)), *leg(b, 'back', .195, back, (.255, .15, .100, .112), top=(.82, 1, 1)),
            B((0, 1.16, -.72), (0, 1.13, -1.0), .085, .062, j('tail'), .08), B((0, 1.13, -1.0), (0, 1.14, -1.22), .062, .056, j('tail2'), .04), B((0, 1.14, -1.22), (0, 1.30, -1.54), .056, .05, j('tail3'), .04)]
    for name, line in (('front', front), ('back', back)):
        z = line[3][0]
        body += [B((.195, .115, z), (.195, .105, z+.11), .128, .118, j(name+'Foot'), .06, (1, .88, 1)), *[B((.195+i*.072, .078, z+.19-.025*abs(i)), (.195+i*.072, .076, z+.215-.025*abs(i)), .055, .052, j(name+'Foot'), .022) for i in (-1, 0, 1)]]
    gold, amber, cream = 'ffbf52', 'f58a2c', 'fff0d2'

    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
        head = soft(1.30, 1.42, y)*soft(.62, .78, z)
        c = mix(gold, amber, soft(.95, 1.32, y)*(1-head)*.85)
        c = mix(c, 'ffdb8a', soft(1.0, .62, y)*.6)
        c = mix(c, cream, soft(.05, -.6, n[:, 1])*soft(.78, .9, y)*(1-head))
        c = mix(c, cream, soft(.24, .10, y)*.85)
        c = mix(c, cream, head*np.maximum(soft(1.05, 1.14, z)*soft(1.62, 1.53, y), soft(1.45, 1.38, y)))
        c = mix(c, cream, head*np.exp(-(((x-.13)/.075)**2+((y-1.80)/.05)**2))*.8)
        c = mix(c, 'ffb0a0', soft(1.86, 1.90, y)*soft(.22, .25, x)*soft(.80, .83, z)*soft(.36, .32, x))
        c = mix(c, 'ff8f7a', .55*np.exp(-(((x-.27)/.07)**2+((y-1.52)/.055)**2+((z-1.08)/.10)**2)))
        return c
    b.flesh(body, .030, paint, lambda p, n: np.column_stack([np.full(len(p), .34), p[:, 0]*0, .03+p[:, 0]*0, .55*soft(1.08, 1.28, p[:, 1])*(1-soft(1.3, 1.4, p[:, 1]))]))
    eye(b, body, (.155, 1.665, 1.18), .122, (.42, .02, .9), 'ffb020', lash='5a1f1c')
    b.ball((0, 1.575, 1.292), (.072, .048, .035), '7a2440', DARK, 'head', 7)
    b.tube([(0, 1.535, 1.318), (0, 1.475, 1.325), (.06, 1.425, 1.315), (.135, 1.445, 1.27)], lambda t: .0115*(1-.5*t), '8a3a34', SKIN, {'head': 1}, 12, 5, mirror=True, solid=False)
    for i in range(3):
        b.spot((.135+.03*(i % 2), 1.47-.03*i+.03, 1.27), .011, 'c9793f', SKIN, body, 7)
    # The mane: wreaths of flame around the face, each longer and further back, red at the root and bright at the tips.
    dice = np.random.default_rng(4)
    fire = [['d8392e', 'f4672c', 'ffa53a', 'ffe08a'], ['b3265a', 'e0455a', 'ff8a4a', 'ffd27a'], ['a82a6e', 'de4a6c', 'ff8258', 'ffc86e'], ['8c2f8e', 'cc4488', 'ff7468', 'ffbe74'], ['6b32a0', 'ae4196', 'f0648a', 'ffb27a']]
    for ring, (many, r, l, z, back, wide) in enumerate([(17, .29, .28, .88, .03, .125), (18, .34, .36, .76, .07, .15), (18, .35, .42, .62, .13, .165), (17, .33, .44, .47, .20, .175), (14, .27, .42, .33, .27, .175)]):
        for i in range(many):
            a = (i+.5*(ring % 2))/many*TAU
            s, c = np.sin(a), np.cos(a)
            o, q = np.array([s, c, 0]), l*(.88+.28*dice.random())*(1.12 if c < -.2 else 1)
            at = np.array([0, 1.60-.05*ring, z])+o*r*(1, .98, 1)
            low = np.array([0, -.10*q*(1 if c < .3 else 0), 0])
            hold = {'head': lambda t: 1-.75*soft(.25, 1, t), 'maneL' if s > .35 else 'maneR' if s < -.35 else 'crest' if c > 0 else 'beard': lambda t: .75*soft(.25, 1, t)}
            lock(b, [at-o*.10+(0, 0, .05), at+o*q*.22+(0, 0, .06), at+o*q*.62+low+(0, 0, -back*.35), at+o*q*.88+low*1.6+(0, 0, -back*1.0), at+o*q*1.0+low*1.5+(s*.04, .05, -back*1.75)], wide, fire[ring], hold, .30, .6, (o[0]*.35, o[1]*.35, 1), .6, 13, root=.62)
    # A bib of flame down the chest.
    for row, (y, z, r, l, k) in enumerate([(1.10, .50, .28, .36, 9), (1.24, .56, .25, .38, 8)]):
        for i in range(k):
            a = (i/(k-1)-.5)*2.4
            s, c = np.sin(a), np.cos(a)
            o, q = np.array([s, 0, c]), l*(.85+.3*dice.random())
            at = np.array([s*r, y, z+c*r*.85])
            lock(b, [at-o*.07+(0, .08, 0), at+o*.05+(0, -q*.1, 0), at+o*.10+(0, -q*.45, 0), at+o*.10+(s*.03, -q*.8, .0), at+o*.15+(s*.06, -q*1.1, .02)], .10, fire[1-row], {'chest': 1}, .2, .4, o, .42, root=.5)
    for i in range(13):
        a = i*2.4
        r = .13*np.sqrt((i+.5)/13)
        x, y = np.cos(a)*r, np.sin(a)*r
        lock(b, [(x*.3, 1.26+y*.3, -1.48), (x*1.2, 1.38+y, -1.58), (x*1.4, 1.56+y*1.3, -1.72), (x*.9, 1.76+y*1.5, -1.80-.08*(i % 3))], .10, fire[i % 2], {'tail3': 1}, .4, .6, (x+.01, y, -.2), .6, 11)
    # A crown of gold with three stones.
    ring = lambda a, up=0., wide=1.: np.array([np.sin(a)*.20*wide, 2.005+up-.055*np.cos(a), .87+np.cos(a)*.17*wide+up*.25])
    b.tube([ring(a) for a in np.linspace(0, TAU, 13)], .033, 'ffc94d', GOLD, {'head': 1}, 30, 8, solid=False)
    for i in range(7):
        a, h = i*TAU/7, .24 if i % 7 == 0 else .18
        b.tube([ring(a, -.01), ring(a, h*.55, 1.07), ring(a, h, 1.14)], lambda t: .052*(1-t)**.8+.006, 'ffc94d', GOLD, {'head': 1}, 8, 7, .55, (np.sin(a), 0, np.cos(a)), solid=False)
        b.ball(ring(a, h+.015, 1.15), .028, ['ff5b7f', '7df3ff', 'fff0b4'][i % 3], (.95, 0, .8, 0), 'head', 5)
    b.ball(ring(0, .035, 1.16), (.034, .042, .022), 'ff4f7a', (.95, 0, .7, 0), 'head', 6)
    b.write(gallop(.94, .9, .11, .9, joints={'tail': (1, .16, .14, 1), 'tail2': (1, .2, .2, 1.9), 'tail3': (1, .26, .24, 2.8), 'maneL': (1, .07, .09, 2), 'maneR': (1, .07, -.09, 2), 'crest': (1, .11, .0, 2.2), 'beard': (1, .10, .0, 2.6), 'earL': (1, .1, .05, 2), 'earR': (1, .1, -.05, 2)}))


def hooves(b, x, front, back, r, paint=('ffcf62', 'fff0b8'), tall=.17):
    for name, line in (('front', front), ('back', back)):
        z, y = line[3]
        b.tube([(x, tall+.012, z), (x, tall*.5, z+.012), (x, .012, z+.03)], lambda t: r*(.82+.26*t), lambda t: mix(paint[1], paint[0], t), GOLD, {name+'FootL': 1}, 9, 16, mirror=True)
        b.tube([(x+np.sin(a)*r*.86, tall+.02, z+np.cos(a)*r*.86) for a in np.linspace(0, TAU, 9)], .022, 'fff3c9', GOLD, {name+'FootL': 1}, 18, 6, mirror=True, solid=False)

ALL = dict(stag=stag, unicorn=unicorn, fox=fox, lion=lion)
if __name__ == '__main__':
    for name in sys.argv[1:] or ALL:
        ALL[name]()
