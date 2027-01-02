"""The golden dragon that crosses the sky of Tổ Ấm by day.

  python3 scripts/kit/dragon.py

All that lies in front of z=0 is the head and stays stiff. Behind it 23 units of body follow the spine that the page
bends. Jaw and legs hang on joints of their own: see `spines` in public/native-beasts.js.
"""
import numpy as np

from beast import DARK, GOLD, HORN, LIGHT, SKIN, TAU, Beast, Bone, curve, field, mix, normals, soft, unit
from herd import eye, lock

LONG, HINGE = 22., (0, -.16, .86)
FIRE = [['8f1028', 'd92a22', 'ff7a24', 'ffd257'], ['a81a3c', 'f0452a', 'ffa032', 'ffe796'], ['7a1458', 'd23058', 'ff6a3c', 'ffc45a']]
JADE, SILK = ['0c6d78', '21bfa6', 'b6ffdc'], ['ffb02a', 'ffd76a', 'fff6cf']


def girth(u):
    u = np.asarray(u, float)
    return np.where(u < .1, .66+.28*soft(0, .1, u), np.where(u < .42, .94+.10*np.sin(np.clip((u-.1)/.32, 0, 1)*np.pi), .94*np.maximum(0, 1-soft(.42, 1, u))**.8+.08))


def dragon():
    b = Beast('dragon')
    b.big = 2.
    b.spine(0, -23, 24, 0)
    b.joint('jaw', HINGE)
    hips = {'front': (.58, -.18, -4.9), 'back': (.52, -.16, -12.3)}
    for k, (x, y, z) in hips.items():
        b.joint(k+'L', (x, y, z))
        b.joint(k+'R', (-x, y, z))
    B = Bone
    dice = np.random.default_rng(12)
    gold, amber, cream, pale = 'ffb52e', 'ee7420', 'fff0c9', 'ffdc8c'

    # ---- Body: one tube, scales above, broad plates below.
    plates, around = 62, 30
    w = np.sort(np.concatenate([(np.arange(plates)+k)/plates for k in (.0, .82, .97)]))
    at = LONG*w
    u = np.linspace(-1, 1, around+1)[:-1]
    W, U = np.meshgrid(w, u, indexing='ij')
    belly = soft(.62, .70, np.abs(U))
    lift = 1+belly*.085*np.tile([.0, 1., .25], plates)[:, None]
    r, a = girth(W)*lift*(1-.05*(1-belly)), U*np.pi
    p = np.stack([np.sin(a)*r, np.cos(a)*r*1.05, -W*LONG], -1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(len(w)-1), np.arange(around), indexing='ij')
    e = (j+1) % around
    f = np.concatenate([np.stack([i*around+j, i*around+e, (i+1)*around+e], -1).reshape(-1, 3), np.stack([i*around+j, (i+1)*around+e, (i+1)*around+j], -1).reshape(-1, 3)])
    n = normals(p, f)
    if np.sum(n[:, :2]*p[:, :2]) < 0:
        f, n = f[:, ::-1], -n
    bl, pl = belly.ravel(), np.tile([.0, 1., .2], plates).repeat(around)
    c = mix(mix('a84a14', '8c2a1c', soft(.5, 1, W.ravel())), mix(mix('e79a4c', cream, pl), 'ffb98a', soft(.6, 1, W.ravel())), bl)
    b.add(p, n, f, c, np.stack([.35+.2*bl, bl*0, .05*bl, bl*0], 1), b.along(p))
    for k in range(44):
        z0, z1 = k/44*LONG, (k+1)/44*LONG
        b.solid.append(B((0, 0, -z0), (0, 0, -z1), float(girth(k/44)), float(girth((k+1)/44))))

    # Shields of gold, each lies over the next one behind it.
    z, row, parts = .05, 0, []
    while z < LONG-.5:
        q = z/LONG
        g = float(girth(q))
        step, many = .40*g+.03, 13
        for k in range(many+row % 2):
            v = (k-(many-1+row % 2)/2)/(many)*1.38
            if abs(v) > .70:
                continue
            parts.append((z, v, g, step, row, dice.random()))
        z += step
        row += 1
    shape = np.array([(0, -.30, .10), (-.50, -.42, -.02), (0, -.62, -.03), (.50, -.42, -.02), (-.56, .10, .015), (.56, .10, .015), (-.34, .48, .045), (.34, .48, .045), (0, .74, .075), (0, .18, .125)])
    tris = np.array([(0, 1, 2), (0, 2, 3), (0, 4, 1), (0, 3, 5), (0, 9, 4), (0, 5, 9), (4, 9, 6), (5, 7, 9), (6, 9, 8), (7, 8, 9)])
    P, N, F, C, H = [], [], [], [], []
    for z, v, g, step, row, luck in parts:
        across, long = .315*g, step*1.18
        side, t, up = shape[:, 0]*across, shape[:, 1]*long, shape[:, 2]*g*.95
        ang = v*np.pi+side/g
        zz = z+t
        rr = girth(np.clip(zz/LONG, 0, 1))*.955+up
        o = np.stack([np.sin(ang)*rr, np.cos(ang)*rr*1.05, -zz], 1)
        m = normals(o, tris)
        out = np.stack([np.sin(ang), np.cos(ang), ang*0], 1)
        t2 = tris if np.sum(m*out) > 0 else tris[:, ::-1]
        m = m if np.sum(m*out) > 0 else -m
        back = soft(.45, .05, abs(v))
        tail = float(soft(.55, 1, z/LONG))
        base = mix(mix(gold, amber, back*.55+.25*(luck-.5)), 'ff5a3a', tail*.7)
        tip = mix(mix('ffe27c', 'ffc24a', back), 'ffb060', tail*.6)
        k = soft(-.45, .70, shape[:, 1])
        col = mix(mix('b04a12', base, soft(.0, .5, k)), tip, soft(.55, 1, k))
        F.append(t2+10*len(P))
        P.append(o), N.append(unit(m*.75+out*.25)), C.append(col), H.append(np.repeat(b.along([[0, 0, -z]]), 10, 0))
    P, N, C, H = (np.concatenate(x) for x in (P, N, C, H))
    b.add(P, N, np.concatenate(F), C, (.74, .50, .05, 0), H)

    # ---- Head: round, with a snub nose, large eyes and a wide smile.
    B = Bone
    skull = [B((0, .10, -.25), (0, .34, .55), .70, .98, 0, .35), B((0, .40, .70), (0, .40, 1.05), 1.02, .96, 0, .3, (1.08, 1, 1)), B((.55, .02, 1.05), (.52, .02, 1.35), .48, .42, 0, .25),
             B((0, .20, 1.55), (0, .14, 2.45), .66, .52, 0, .35, (1.12, .72, 1)), B((.26, .36, 2.66), (.24, .38, 2.56), .20, .17, 0, .16), B((0, .50, 1.9), (0, .40, 2.5), .16, .14, 0, .2),
             B((.42, 1.02, 1.42), (.86, 1.02, 1.08), .17, .17, 0, .16), B((.40, 1.10, .62), (.46, 1.30, .50), .26, .20, 0, .2), B((.30, .36, 2.86), (.32, .40, 2.80), .085, .07, 0, .06, cut=True)]
    def face(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
        c = mix(gold, amber, soft(.55, 1.35, y)*.75)
        c = mix(c, pale, soft(1.5, 2.3, z)*soft(.55, .1, y)*.9)
        c = mix(c, cream, np.exp(-(((x-.5)/.42)**2+((y+.02)/.30)**2+((z-1.45)/.5)**2))*.8)
        c = mix(c, 'ff6f5a', .75*np.exp(-(((x-.84)/.20)**2+((y-.0)/.16)**2+((z-1.50)/.24)**2)))
        c = mix(c, '9c2436', soft(-.45, -.75, n[:, 1])*soft(.95, 1.2, z)*soft(-.0, -.14, y)*soft(.56, .44, x))
        return mix(c, '7a2a14', soft(.16, .07, np.sqrt((x-.31)**2+(y-.37)**2+(z-2.84)**2)))
    stiff = b.along
    b.flesh(skull, .070, face, lambda p, n: np.column_stack([p[:, 0]*0+.58, p[:, 0]*0+.10, p[:, 0]*0+.05, p[:, 0]*0]), hold=stiff)
    eye(b, skull, (.80, .58, 1.52), .34, (.80, .06, .60), '27d98c', joint=stiff, lash='5c1420')
    for x, y, z, l in ((.50, 1.18, 1.52, .9), (.68, 1.20, 1.32, 1.05), (.86, 1.14, 1.08, 1.1)):
        lock(b, [(x*.85, y-.08, z+.10), (x*1.05, y+.10, z-.02), (x*1.28, y+.26*l, z-.34*l), (x*1.34, y+.52*l, z-.78*l)], .15, FIRE[1], stiff, .25, .3, (1, .5, .2), .45, 12, 8, mirror=True)
    # Two fangs and the seam of the lips.
    b.tube([(.40, -.22, 2.36), (.415, -.40, 2.40), (.39, -.60, 2.34)], lambda t: .075*(1-t)**.8+.004, 'fffaf0', (.85, 0, .12, 0), stiff, 8, 8, mirror=True, solid=False)
    for i in range(5):
        b.tube([(.50+.012*i, -.20, 2.08-.20*i), (.505+.012*i, -.34, 2.08-.20*i)], lambda t: .052*(1-t)+.003, 'fffaf0', (.85, 0, .12, 0), stiff, 5, 6, mirror=True, solid=False)

    # ---- Jaw with a tongue, turning at its hinge.
    jaw = [B((.34, -.18, .90), (.28, -.44, 1.5), .24, .26, 0, .2), B((0, -.46, 1.3), (0, -.42, 2.18), .40, .33, 0, .2, (1.35, .62, 1)), B((0, -.50, 2.22), (0, -.50, 2.30), .22, None, 0, .16)]
    hang = lambda p: b.on(len(p), {'jaw': 1})
    b.flesh(jaw, .070, lambda p, n: mix(mix(pale, cream, soft(-.3, -.6, p[:, 1])), '9c2436', soft(.45, .8, n[:, 1])*soft(.46, .36, np.abs(p[:, 0]))), (.5, .05, .05, 0), hold=hang)
    b.tube([(0, -.28, 1.0), (0, -.20, 1.5), (0, -.20, 2.0), (0, -.10, 2.42), (0, .0, 2.55)], lambda t: .26*(1-t**3)**.5*(.8+.2*t)+.01, lambda t: mix('d8405e', 'ff9aa8', t), (.8, 0, .1, 0), {'jaw': 1}, 14, 10, .32, solid=False)
    b.tube([(.36, -.24, 2.22), (.375, -.10, 2.25), (.35, .04, 2.20)], lambda t: .062*(1-t)**.8+.004, 'fffaf0', (.85, 0, .12, 0), {'jaw': 1}, 7, 7, mirror=True, solid=False)
    for i in range(4):
        b.tube([(.42+.01*i, -.26, 1.96-.19*i), (.425+.01*i, -.13, 1.96-.19*i)], lambda t: .046*(1-t)+.003, 'fffaf0', (.85, 0, .12, 0), {'jaw': 1}, 5, 6, mirror=True, solid=False)
    for i in range(9):
        s = i/8*2-1
        l = 1.35-.4*s*s+.18*dice.random()
        lock(b, [(s*.28, -.52, 2.18-.25*abs(s)), (s*.42, -.66-.30*l, 2.18), (s*.50, -.62-.78*l, 1.80), (s*.34, -.50-1.05*l, 1.15)], .15, FIRE[i % 2], {'jaw': 1}, .25, 1, (0, .3, 1), .45, 14, 8)
    for i in range(4):
        lock(b, [(.46, -.38, 1.45-.22*i), (.72, -.62, 1.28-.25*i), (.86, -.98-.06*i, .80-.28*i), (.72, -1.08-.10*i, .05-.3*i)], .15, FIRE[(i+1) % 2], {'jaw': 1}, .25, .9, (1, 0, .3), .42, 13, 8, mirror=True)

    # ---- Antlers of ivory and gold, ears like fins of jade.
    bone = lambda t: mix(mix('f0b050', 'ffe6ae', soft(0, .3, t)), 'fffdf2', soft(.4, 1, t))
    shine = lambda t: np.stack([t*0+.75, .35*(1-t), .10+.45*t, t*0], 1)
    for line, r in (([(.44, 1.18, .55), (.60, 1.70, .24), (.98, 2.20, -.25), (1.22, 2.90, -.62), (1.02, 3.55, -1.20)], .19), ([(.68, 1.84, .12), (1.08, 2.08, .42), (1.38, 2.58, .50)], .125), ([(1.04, 2.30, -.34), (1.52, 2.50, -.48), (1.88, 3.02, -.74)], .115), ([(1.20, 2.85, -.60), (1.10, 3.25, -.40), (1.22, 3.64, -.26)], .09)):
        b.tube(line, lambda t, r=r: r*(1-t)**.55*(1+.05*np.sin(t*60))+.02, bone, shine, stiff, 26, 10, mirror=True)
    for i in range(5):
        s = i/4
        lock(b, [(.84+.02*i, .66-.10*s, .42-.07*i), (1.34, 1.02-.40*s, .12-.07*i), (1.82-.03*i, 1.24-.72*s, -.38-.10*i), (2.08-.16*i, 1.40-1.0*s, -1.02-.06*i)], .24, JADE, stiff, .30, .5, (.3, .5, .8), .24, 14, 8, mirror=True, gloss=.6)

    # ---- The mane: rings of flame around the back of the head, longer and longer.
    for ring, (many, r, l, z, wide) in enumerate([(19, .92, 1.1, .32, .195), (20, .96, 1.5, -.02, .215), (19, .88, 1.9, -.38, .23), (16, .80, 2.2, -.80, .24)]):
        for i in range(many):
            t = (i+.5*(ring % 2)+.25)/many*TAU
            s, c = np.sin(t), np.cos(t)
            o, q = np.array([s, c, 0]), l*(.82+.36*dice.random())*(1-.22*(c < -.5))
            at = np.array([0, .24-.05*ring, z])+o*r*(1, .96, 1)
            lock(b, [at-o*.30+(0, 0, .15), at+o*q*.20+(0, 0, .02), at+o*q*.44+(0, 0, -.42*q), at+o*q*.42+(0, .06, -.86*q), at+o*q*.60+(s*.05, .22, -1.28*q)], wide, FIRE[(ring+i) % 3], stiff, .28, .9, (o[0], o[1], .25), .42, 15, 8)
    # Whiskers of silk run back beside the body, a short pair stands over the nose.
    b.tube([(.42, .18, 2.62), (.95, .02, 2.80), (1.55, -.10, 2.20), (1.95, -.05, 1.0), (1.85, .20, -.6), (2.15, .10, -2.4), (1.9, .55, -4.2), (2.25, .85, -5.6)], lambda t: .085*(1-t)**.6+.006, lambda t: mix(mix(SILK[0], SILK[1], t*2), SILK[2], t*2-1), lambda t: np.stack([t*0+.6, t*0, .15+.5*t, t*0], 1), stiff, 46, 7, mirror=True, solid=False, flutter=lambda t: t)
    b.tube([(.30, .50, 2.58), (.62, .86, 2.72), (.98, 1.18, 2.42), (1.18, 1.34, 1.90)], lambda t: .05*(1-t)**.6+.005, SILK[1], (.6, 0, .35, 0), stiff, 16, 6, mirror=True, solid=False, flutter=lambda t: t*.5)

    # ---- Crest along the back, plume at the end of the tail.
    for i in range(46):
        q = (i+.9)/46*.97
        z, g = -q*LONG, float(girth(q))*1.05
        h = (1.25+.3*np.sin(i*2.4))*(1-q*.5)*(.75+.25*min(1, q*9))
        lock(b, [(0, g*.80, z+.22), (0, g+h*.34, z-.05), (0, g+h*.70, z-.45*h), (0, g+h*.86, z-1.15*h)], .26*(1-q*.35), FIRE[i % 2], lambda p, z=z: np.repeat(b.along([[0, 0, z]]), len(p), 0), .25, .5, (1, 0, 0), .40, 10, 8)
    for i in range(24):
        a, d = i*2.4, np.sqrt((i+.5)/24)
        x, y = np.sin(a)*d, np.cos(a)*d
        l = 4.3-1.5*d+.6*np.sin(i*5.1)
        lock(b, [(x*.05, y*.05, -LONG+.5), (x*.70, y*.66, -LONG-.26*l), (x*1.38, y*1.20+.1, -LONG-.64*l), (x*1.15, y*.95+.45, -LONG-l)], .30, FIRE[i % 3], b.along, .30, 1., (x+.01, y+.2, .2), .38, 13, 8)

    # ---- Legs: short and round, four toes with claws, fire at the elbow.
    for name, way, line in (('front', 1, [(.55, -.20, 0), (.98, -.66, -.42), (1.20, -1.28, .10)]), ('back', -1, [(.50, -.16, 0), (.95, -.62, .46), (1.12, -1.28, -.12)])):
        base = np.array([0, 0, hips[name][2]])
        h, k, s = [np.array(q)+base for q in line]
        toes = []
        foot = s+(0, -.10, .18*way)
        for t in (-1.2, -.4, .4, 1.2):
            toes.append((foot+(t*.17, .02, .22*way), foot+(t*.25, -.08, (.50-.06*t*t)*way)))
        bones = [B(h, k, .46, .36, 0, .25), B(k, s, .33, .22, 0, .18), B(s, foot, .24, .25, 0, .15), *[B(x, y, .135, .115, 0, .07) for x, y in toes], B(s+(0, 0, -.05*way), s+(-.02, -.12, -.32*way), .13, .10, 0, .08)]
        hold = lambda p, base=h, name=name: b.along(p)*(1-soft(.25, .85, np.linalg.norm(np.abs(p)*(1, 0, 0)+p*(0, 1, 1)-base, axis=1)))[:, None]+b.on(len(p), {name+'L': (p[:, 0] > 0)*soft(.25, .85, np.linalg.norm(p-base, axis=1)), name+'R': (p[:, 0] <= 0)*soft(.25, .85, np.linalg.norm(p*(-1, 1, 1)-base, axis=1))})
        b.flesh(bones, .065, lambda p, n: mix(mix(gold, amber, soft(.1, 1, n[:, 1])*.6), pale, soft(-.95, -1.35, p[:, 1])*.9), (.62, .30, .05, 0), hold=hold)
        only = {name+'L': 1}
        for (x, y), t in zip(toes, (-1.2, -.4, .4, 1.2)):
            b.tube([y+(0, .03, .06*way), y+(t*.02, -.03, .22*way), y+(t*.03, -.20, .32*way)], lambda t: .085*(1-t)**.7+.004, lambda t: mix('f0c98a', 'fffdf4', t), (.85, 0, .1, 0), only, 8, 8, mirror=True, solid=False)
        for i in range(6):
            q, l = i/5-.5, 1.35+.4*dice.random()
            lock(b, [k+(-.08, .05+q*.3, .05), k+(.12+q*.1, .18+q*.62, -.40*l), k+(.20+q*.2, .36+q*1.05, -.82*l), k+(.10, .74+q*1.1, -1.25*l)], .20, FIRE[i % 2], only, .28, .7, (1, .2, 0), .38, 12, 8, mirror=True)
    # The pearl of wishes in the right front claw.
    pearl = np.array([-1.20, -1.28, -4.9])+(0, -.56, .42)
    b.ball(pearl, .36, lambda p, d: mix('7df0dc', 'f6fffb', soft(-.3, .9, d[:, 1])), (.95, 0, .65, .0), 'frontR', 12)
    for i in range(6):
        a = i/6*TAU
        x, y = np.sin(a)*.28, np.cos(a)*.28
        lock(b, [pearl+(x, y, -.14), pearl+(x*1.6, y*1.6, -.42), pearl+(x*1.3, y*1.3+.14, -.80), pearl+(x*.9, y*.9+.32, -1.25)], .16, JADE, {'frontR': 1}, .5, .6, (x, y, .05), .4, 11, 7)
    b.write(steps=(.9, .36, .12))


if __name__ == '__main__':
    dragon()
