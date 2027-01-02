"""The animals that swim through the sky of Tổ Ấm: the pink dolphin, the whale and the ray.

  python3 scripts/kit/sea.py [dolphin whale ray]

Dolphin and whale have a spine that the page bends along their way, see public/native-beasts.js: front, back
and the number of joints stand there too.
"""
import sys

import numpy as np

from beast import GOLD, LIGHT, SKIN, TAU, Beast, Bone, curve, field, ink, mix, soft, unit
from herd import eye, lock


def dolphin():
    b = Beast('dolphin')
    b.spine(1.1, -2.3, 12, .05)
    at = {'finL': (.38, -.20, .55), 'finR': (-.38, -.20, .55)}
    for k, v in at.items():
        b.joint(k, v)
    B = Bone
    # Round and short, a high brow, a smiling beak. The whole underside is one soft line.
    body = [B((0, .10, .95), (0, .06, .30), .56, .60, 0, .25), B((0, .06, .30), (0, .05, -.35), .60, .52, 0, .02), B((0, .05, -.35), (0, .07, -1.1), .52, .30, 0, .02), B((0, .07, -1.1), (0, .10, -1.85), .30, .10, 0, .02, (1.05, 1, 1)),
            B((0, .17, 1.12), (0, .17, 1.14), .48, None, 0, .12), B((0, -.10, 1.50), (0, -.085, 1.80), .205, .150, 0, .16, (1.28, .92, 1)), B((.20, -.06, 1.22), (.20, -.06, 1.24), .25, None, 0, .18)]
    rose, deep, pearl, lilac = 'ff93c6', 'f064b0', 'fff0f4', 'c79bff'

    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
        # The back ends in a soft wave: low at the cheek, high behind the flipper, low again at the tail.
        line = y+.13*np.sin(z*2.1+.5)+.06
        up = soft(-.09, .10, line)
        c = mix(rose, deep, soft(.12, .62, y)*.9)
        c = mix(c, lilac, soft(-.9, -2.0, z)*.85)
        c = mix(pearl, c, np.maximum(up, soft(-1.35, -1.9, z)))
        c = mix(c, pearl, soft(1.38, 1.60, z)*soft(.16, -.02, y)*.9)
        c = mix(c, 'ff6ea8', .7*np.exp(-(((x-.40)/.10)**2+((y+.10)/.085)**2+((z-1.16)/.14)**2)))
        return c
    b.flesh(body, .050, paint, lambda p, n: np.column_stack([np.full(len(p), .62), p[:, 0]*0, .04+p[:, 0]*0, .55*soft(.05, .4, p[:, 1])*soft(1.3, .9, p[:, 2])]), hold=b.along)
    eye(b, body, (.44, .12, 1.18), .150, (.95, .02, .30), 'ff5cae', joint=b.along, lash='5b1d55')
    # The smile runs along the beak and up into the cheek. It is rose, not dark: seen from below it must not look like a streak.
    way = []
    for x, y, z in [(0, -.115, 1.97), (.13, -.125, 1.91), (.225, -.145, 1.72), (.275, -.155, 1.50), (.335, -.10, 1.36), (.385, -.02, 1.31)]:
        q = np.array([x, y, z], float)
        for _ in range(8):
            q = q-b._slope(body, q[None])[0]*(field(body, q[None])[0]-.002)
        way.append(q)
    b.tube(way, lambda t: .013*(1-.5*t), 'c8488f', SKIN, b.along, 26, 5, mirror=True, solid=False)
    # A star on the brow, pearls along the side.
    b.spot((0, .62, 1.22), .115, 'ffe28a', (.85, .4, .55, 0), body, 30, hold=b.along, mirror=False, shape=lambda a: .74+.30*np.cos((a-np.pi/2)*5))
    for i, (z, y, r) in enumerate([(.72, .30, .030), (.50, .36, .042), (.26, .38, .034), (.03, .37, .044), (-.20, .35, .032), (-.42, .34, .040), (-.64, .31, .028), (-.85, .29, .034), (.38, .22, .024), (-.08, .22, .026), (-.52, .19, .022)]):
        b.spot((.5, y, z), r, 'fff4d2', (.7, 0, .7, 0), body, 12, hold=b.along)
    tip = lambda u, w, s: mix(mix(deep, rose, np.clip(u*1.2, 0, 1)), 'd9b8ff', soft(.35, 1, w))
    shine = lambda u, w, s: np.stack([u*0+.6, u*0, .05+.28*soft(.45, 1, w)*soft(.2, 1, u), u*0], 1)
    b.sheet(lambda u, w: np.stack([u*0, .50+.60*w, .28-.86*w**1.3-u*(.80*(1-w)**.72*(1+.25*w)+.015)], 1), 11, 15, tip, shine, b.along, lambda u, w: .095*np.sin(np.pi*np.clip(u, 0, 1)**.7)*np.sqrt(np.clip(1-w**3, 0, 1)))
    fin = {'finL': 1}
    b.sheet(lambda u, w: np.stack([.30+.84*w-.10*w*w, -.20-.24*w-.22*w*w, .72-.14*w-.70*w*w-u*(.50*(1-w*w)**.75*(1+.12*w)+.012)], 1), 11, 15, tip, shine, {'finL': lambda u, w, s: soft(.05, .35, w), 's2': lambda u, w, s: 1-soft(.05, .35, w)}, lambda u, w: .085*np.sin(np.pi*np.clip(u, 0, 1)**.7)*np.sqrt(np.clip(1-w**3, 0, 1)), mirror=True)
    b.sheet(lambda u, w: np.stack([1.02*w, .095+.02*w+.10*w*w, -1.58-.58*w**1.7-u*((.28+.58*w**.7*(1-w))*(1-w**4)**.7+.015)], 1), 11, 17, tip, shine, b.along, lambda u, w: .075*np.sin(np.pi*np.clip(u, 0, 1)**.7)*np.sqrt(np.clip(1-w**3, 0, 1))+.002, mirror=True)
    # Ribbons of silk trail from the flukes.
    for i, (x, l, c) in enumerate([(.22, 1.1, ['f783c6', 'ffb3dc', 'ffe3f2']), (.50, 1.45, ['c08cff', 'd9b2ff', 'f4e6ff']), (.80, 1.15, ['ff9fd0', 'ffc9e4', 'fff3fa'])]):
        z = -1.95-.28*x
        lock(b, [(x, .11, z+.22), (x*1.02, .12, z-.10), (x*1.10, .15+.04*i, z-.35*l), (x*1.05, .05, z-.70*l), (x*1.16, .13, z-1.0*l)], .085, c, b.along, .25, .5, (0, 1, 0), .22, 14, 6, mirror=True, gloss=.6)
    b.write(steps=(.85, .34, .11))


def whale():
    b = Beast('whale')
    b.spine(1.6, -4.4, 13, .05)
    for side, s in (('L', 1), ('R', -1)):
        b.joint('fin'+side, (s*1.10, -.55, .95))
    B = Bone
    body = [B((0, .08, 1.85), (0, .06, 1.1), .98, 1.26, 0, .4), B((0, .06, 1.1), (0, .06, .1), 1.26, 1.34, 0, .05, (1.05, 1, 1)), B((0, .06, .1), (0, .06, -1.1), 1.34, 1.02, 0, .05, (1.03, 1, 1)), B((0, .06, -1.1), (0, .10, -2.4), 1.02, .54, 0, .05), B((0, .10, -2.4), (0, .14, -3.9), .54, .17, 0, .04, (1, .95, 1)),
            B((0, -.34, 1.95), (0, -.44, 1.05), .84, 1.05, 0, .22, (1.08, 1, 1)), B((0, 1.02, -1.0), (0, 1.38, -1.55), .28, .07, 0, .3, (.55, 1, 1))]
    top, mid, low, cream = '2a2f9e', '3f74e8', '63c8fb', 'fff3e6'
    seam = lambda z: -.20+.16*soft(.2, 2.0, z)*0-.16*soft(-.5, -3.2, z)*-1.6

    def paint(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
        h = soft(-.5, 1.25, y+.10*np.sin(z*1.3))
        c = mix(low, mid, soft(.10, .5, h))
        c = mix(c, top, soft(.45, .95, h))
        c = mix(c, '8a5cf0', soft(-1.6, -3.9, z)*.75)
        # The belly: cream, with long soft folds.
        under = soft(seam(z)+.06, seam(z)-.07, y)*soft(-3.0, -2.3, z)
        a = np.arctan2(x, -(y-.35))
        fold = (.5+.5*np.cos(a*17))**5*soft(2.75, 2.45, z)*soft(-1.8, -.9, z)
        c = mix(c, mix(cream, 'b9a3ea', fold*.85), under)
        c = mix(c, 'ff8fb8', .75*np.exp(-(((x-1.16)/.20)**2+((y+.20)/.16)**2+((z-1.38)/.24)**2)))
        return c

    def surf(p, n):
        y, z = p[:, 1], p[:, 2]
        return np.column_stack([np.full(len(p), .55), y*0, .05+.05*soft(-.2, -.5, y), .95*soft(.0, .5, y)])
    b.flesh(body, .068, paint, surf, hold=b.along)
    eye(b, body, (1.10, .12, 1.72), .275, (.93, .02, .38), '4fd8ff', joint=b.along, lash='191245')
    way = []
    for x, y, z in [(0, -.22, 2.95), (.40, -.24, 2.80), (.78, -.28, 2.45), (1.02, -.30, 2.05), (1.14, -.20, 1.80), (1.20, -.05, 1.66+.0)]:
        q = np.array([x, y, z], float)
        for _ in range(8):
            q = q-b._slope(body, q[None])[0]*(field(body, q[None])[0]-.003)
        way.append(q)
    b.tube(way[:5], lambda t: .028*(1-.5*t), '4a3aa8', SKIN, b.along, 30, 6, mirror=True, solid=False)
    # Lamps in a wave along the side, and a small constellation on the back joined by threads of light.
    for i in range(11):
        z = 1.05-.36*i
        b.spot((1.4, .24+.10*np.sin(i*1.1)+.03*i*.5, z), .062 if i % 2 else .040, 'bff6ff', (.7, 0, .9, 0), body, 12, hold=b.along)
    stars = [(.50, 1.05, .75), (.62, 1.0, .25), (.35, 1.2, -.15), (.66, .95, -.55), (.45, 1.0, -1.0), (.75, .85, .95)]
    pts = []
    for q in stars:
        b.spot(q, .085, 'fff0b8', (.8, 0, .95, 0), body, 20, hold=b.along, shape=lambda a: .62+.42*np.abs(np.cos(a*2))**3)
        q = np.array(q, float)
        for _ in range(6):
            q = q-b._slope(body, q[None])[0]*(field(body, q[None])[0]-.004)
        pts.append(q)
    for i, j in ((5, 0), (0, 1), (1, 2), (2, 3), (3, 4)):
        line = []
        for t in np.linspace(0, 1, 5):
            q = pts[i]*(1-t)+pts[j]*t
            for _ in range(5):
                q = q-b._slope(body, q[None])[0]*(field(body, q[None])[0]-.004)
            line.append(q)
        b.tube(line, .010, 'a8e9ff', (.6, 0, .8, 0), b.along, 8, 5, mirror=True, solid=False)
    # Crystals grow on the back around the blowhole.
    dice = np.random.default_rng(6)
    for i, (x, z, h, r, c) in enumerate([(0, .45, .62, .13, '8df0ff'), (.17, .30, .44, .10, 'c9a2ff'), (-.16, .33, .40, .10, 'ff9fd6'), (.10, .62, .34, .085, 'b9f6ff'), (-.12, .60, .30, .08, 'd4b4ff'), (.02, .14, .36, .09, 'ffb8dd'), (.28, .50, .22, .07, '8df0ff'), (-.28, .48, .24, .07, 'a9e8ff')]):
        q = np.array([x, 1.4, z])
        for _ in range(6):
            q = q-b._slope(body, q[None])[0]*field(body, q[None])[0]
        o = unit(b._slope(body, q[None])[0]+np.array([x*1.2, .1, (z-.4)*.9]))
        b.tube([q-o*.08, q+o*h*.72, q+o*h], lambda t, r=r: r*np.where(t < .7, .82+.26*t, np.maximum(0, (1-t)/.3)), lambda t, c=c: mix(c, 'ffffff', t*.55), lambda t: np.stack([t*0+.95, t*0, .22+.42*t, t*0], 1), b.along, 9, 6, solid=False)
    tip = lambda u, w, s: np.where((s > 0)[:, None], mix(mix(mid, top, .4), 'a884ff', soft(.4, 1, w)), mix('d9ecff', 'b9a0ff', soft(.3, 1, w)))
    shine = lambda u, w, s: np.stack([u*0+.55, u*0, .05+.30*soft(.5, 1, w), .5*(s > 0)], 1)
    thick = lambda a: lambda u, w: a*np.sin(np.pi*np.clip(u, 0, 1)**.6)*np.sqrt(np.clip(1-w**3, 0, 1))*(1-.5*w)+.002
    b.sheet(lambda u, w: np.stack([.95+2.0*w-.2*w*w, -.55-.50*w-.30*w*w, 1.35-1.15*w**1.7-u*(1.05*(1-w**3.4)**.6*(1-.42*w))], 1), 13, 24, tip, shine, {'finL': lambda u, w, s: soft(.02, .30, w), 's1': lambda u, w, s: 1-soft(.02, .30, w)}, thick(.18), mirror=True)
    b.sheet(lambda u, w: np.stack([2.1*w, .14+.16*w*w, -3.60-.2*w-.62*w**2.2-u*((.98*(1-w**2.2)**.75+.02)*(.82+.25*w))], 1), 13, 24, tip, shine, b.along, thick(.13), mirror=True)
    for i, (x, l, c) in enumerate([(.45, 1.6, ['5b7cf5', '8fb6ff', 'd8f2ff']), (1.0, 2.1, ['8a63f2', 'b795ff', 'ecdcff']), (1.55, 1.6, ['4fa8f8', '9fdcff', 'eafaff'])]):
        z = -4.25-.35*x
        lock(b, [(x, .18, z+.45), (x*1.02, .20, z-.15), (x*1.10, .28+.05*i, z-.35*l), (x*1.04, .08, z-.70*l), (x*1.14, .24, z-1.0*l)], .17, c, b.along, .25, .6, (0, 1, 0), .2, 16, 6, mirror=True, gloss=.6)
    b.write(steps=(.85, .34, .11))


def ray():
    b = Beast('ray')
    b.joint('body', (0, 0, 0))
    for i in range(1, 5):
        b.twin(f'wing{i}', (.95*i-.45, .02, .2-.25*i), 'body' if i == 1 else f'wing{i-1}')
    for i in range(1, 6):
        b.joint(f'tail{i}', (0, .03+.10*(i-1), -1.7-1.0*(i-1)), 'body' if i == 1 else f'tail{i-1}')
    B = Bone

    def mid(u, w):
        lead = 1.75-.35*np.exp(-(((w-.12)/.07)**2))-2.75*w**1.75
        chord = (4.15-1.5*np.sin(np.pi*w)-.35*w)*(1-w**2.6)**.95+.01
        return np.stack([4.45*w, .26*w*w-.12*np.sin(np.pi*w), lead-chord*u], 1)

    def held(p):
        x, z = np.abs(p[:, 0]), p[:, 2]
        w = np.zeros((len(p), 64))
        s = np.clip((x-.25)/.95, 0, 3.9999)
        k = s.astype(int)
        names = [['body']+[f'wing{i}{c}' for i in range(1, 5)] for c in 'LR']
        for c, on in ((0, p[:, 0] >= 0), (1, p[:, 0] < 0)):
            for i in range(4):
                q = on & (k == i)
                w[q, b.index[names[c][i]]] += 1-soft(0, 1, s[q] % 1)
                w[q, b.index[names[c][i+1]]] += soft(0, 1, s[q] % 1)
        t = np.clip((-1.4-z)/1.0, 0, 4.9999)*(x < .6)
        q, r = (t > 0), np.floor(t).astype(int)
        w[q] = 0
        for i in range(5):
            o = q & (r == i)
            w[o, b.index['body' if i == 0 else f'tail{i}']] += 1-t[o] % 1
            w[o, b.index[f'tail{i+1}']] += t[o] % 1
        return w
    deep, blue, cyan, rose = '1f2a8c', '3566e6', '5fe0f6', 'd58cff'
    fat = lambda u, w: (.50*np.exp(-((w/.2)**2))+.17*(1-w)**1.2+.004)*np.sin(np.pi*np.clip(u, 0, 1)**.62)

    def paint(u, w, s):
        edge = np.maximum(soft(.80, 1, u), soft(.10, 0, u))
        over = mix(mix(deep, blue, soft(.0, .55, w)), rose, soft(.55, 1, w))
        over = mix(over, cyan, np.maximum(edge*.9, .35*(.5+.5*np.cos(u*19+w*7))**4*soft(.05, .3, w)))
        under = mix(mix('fdf2ff', 'bfe6ff', soft(.1, .6, w)), 'caa4ff', np.maximum(soft(.6, 1, w), edge))
        return np.where((s > 0)[:, None], over, under)
    b.sheet(mid, 30, 44, paint, lambda u, w, s: np.stack([u*0+.55, u*0, .05+.45*np.maximum(soft(.86, 1, u), soft(.06, 0, u))*soft(.03, .15, w), .9*(s > 0)*soft(1, .5, w)], 1), held, fat, mirror=True)
    # A soft body lies over the seam of the wings.
    body = [B((0, .10, 1.25), (0, .12, .1), .36, .40, 0, .2, (1.25, .8, 1)), B((0, .12, .1), (0, .06, -1.5), .40, .17, 0, .2, (1.1, .8, 1)), B((.44, .15, 1.10), (.44, .15, 1.14), .24, None, 0, .16)]
    b.flesh(body, .055, lambda p, n: mix(mix('caa4ff', cyan, soft(-.10, .02, p[:, 1])), mix(deep, blue, .45), soft(.02, .20, p[:, 1])), lambda p, n: np.column_stack([p[:, 0]*0+.55, p[:, 0]*0, p[:, 0]*0+.03, .9*soft(.1, .3, p[:, 1])]), hold=held)
    eye(b, body, (.64, .20, 1.24), .135, (.80, .30, .52), '5ff0ff', 'body', '141040')
    # The rolled fins beside the mouth.
    b.sheet(lambda u, w: np.stack([.50+.10*np.sin(w*3)-.24*w*w+(u-.5)*.24*(1-.7*w)*np.sin(1.9*w*w), .06+.06*w+(u-.5)*.24*(1-.7*w)*np.cos(1.9*w*w), 1.20+1.1*np.sin(np.minimum(1.5, w*1.35))-.23*w*w], 1), 9, 13, lambda u, w, s: mix(blue, cyan, w), SKIN, {'body': 1}, .05, True)
    b.tube([(0, .05, -1.55), (0, .08, -2.6), (0, .24, -4.1), (0, .55, -5.8)], lambda t: .135*(1-t)**.8+.012, lambda t: mix(blue, rose, t), (.5, 0, .1, .4), held, 30, 9)
    for i in range(3):
        a = i*TAU/3+np.pi/2
        o = np.array([np.cos(a), np.sin(a), 0])
        lock(b, [(0, .46, -5.35), np.array([0, .55, -5.7])+o*.10, np.array([0, .72, -6.3])+o*.24, np.array([0, .86, -7.0])+o*.22, np.array([0, 1.05, -7.7])+o*.34], .105, [rose, 'ffb7ea', 'fff0c8'], {'tail5': 1}, .6, 1., o, .4, 13, 7)
    # Lamps on the back: two rows that run out into the wings.
    for i in range(10):
        w = np.array([.13+.075*i])
        u = np.array([.34+.10*np.sin(i*1.9)])
        q = mid(u, w)[0]+np.array([0, fat(u, w)[0]+.004, 0])
        b.ball(q, (.085 if i % 3 == 0 else .05)*np.array([1, .35, 1]), 'fff0b8' if i % 3 == 0 else 'bff6ff', (.7, 0, .9, 0), held, 5, True)
    def pose(u):
        t = u*TAU
        out = {'body': dict(move=(0, -.22*np.sin(t-.3), 0), x=.05*np.sin(t+.9))}
        for i in range(1, 5):
            a = (.16+.10*i)*np.sin(t-.55*i)+.05
            out[f'wing{i}L'], out[f'wing{i}R'] = dict(z=a), dict(z=-a)
        for i in range(1, 6):
            out[f'tail{i}'] = dict(y=.13*np.sin(t-i*.8), x=-.07*np.sin(t-i*.9))
        return out
    b.write(pose, 32, (.85, .34, .11))


ALL = dict(dolphin=dolphin, whale=whale, ray=ray)
if __name__ == '__main__':
    for name in sys.argv[1:] or ALL:
        ALL[name]()
