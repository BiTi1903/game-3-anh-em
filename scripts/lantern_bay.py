"""The harbour of the lantern stars: what lies behind the login page, the lobby and the fitting room.

One little world of honey wood, jade tiles and warm windows, seen at two hours.
  python3 scripts/lantern_bay.py [dawn harbour quay dais studio]
dawn is the login page (app/twilight.webp), harbour the lobby (art/lobby-sky.webp), quay the floor of
the lobby (art/lobby-terrace.webp), dais the floor of the login page (art/podium.webp) and studio the
fitting room (art/atelier.webp). Needs bpy 5.3.1, numpy and Pillow. SCALE, SAMPLES and OUT as in lobby_isles.py.
"""
import sys
from pathlib import Path

# The shapes, the paints and the piles of lobby_isles.py, without the pictures it draws.
here = Path(__file__).resolve().parent
wanted, sys.argv[1:] = sys.argv[1:], []
exec(compile((here / 'lobby_isles.py').read_text(encoding='utf8').split('\nFRAMES = {')[0], 'lobby_isles.py', 'exec'), globals())
from PIL import Image

INK, PAPER, JADE, HONEY, RED = '192841', 'fff4dc', '11675f', 'c98a4b', 'b7423a'
GOLD = 'e2ab55'
TILES = {'jade': ('0c4f4c', '1b8a7c', '6fd0b8'), 'red': ('8e2f2c', 'c9533f', 'f59a72'), 'night': ('2a2560', '4b46a0', '8f8be0')}
WOOD = '8a5530', 'c98a4b', 'e9b877'
out_root = Path(os.getenv('OUT', here.parent / 'public'))


# ---- Small things of the harbour ---------------------------------------------------
def gold_star(at, size, pile=None, turn=0., tilt=0.):
    """The mark of the islands: a thick star with four rays, facing the viewer."""
    ring_ = [(m.cos(k*m.pi/4+turn)*(1 if k % 2 == 0 else .36), m.sin(k*m.pi/4+turn)*(1 if k % 2 == 0 else .36)) for k in range(8)]
    pts = [(x*size, 0, z*size) for x, z in ring_]+[(0, -.28*size, 0), (0, .28*size, 0)]
    (pile or metal).add(turned(np.array(pts), (tilt, 0, 0))+np.array(at), [[8, k, (k+1) % 8] for k in range(8)]+[[9, (k+1) % 8, k] for k in range(8)], GOLD if pile is None else 'ffd98a')


def lantern(x, y, z, size=1., light=True, hang=0.):
    """A round paper lantern under a jade cap."""
    k = size
    if hang:
        tube(metal, [(x, y, z+.2*k), (x, y, z+.2*k+hang)], .012*k, GOLD, seg=5)
    ball(glow, (x, y, z), (.16*k, .16*k, .17*k), 'ffbe62', low='ff9a4a', seg=18)
    for s, r in ((1, .11), (-1, .09)):
        lathe(shiny, (x, y, z+s*.15*k), [(r*k, -.02*k, JADE), (r*k*1.15, .02*k, '1b8a7c'), (.02*k, .07*k*(s > 0)+.02*k, JADE)], seg=14)
    ball(metal, (x, y, z-.22*k), (.02*k, .02*k, .06*k), GOLD, seg=8)
    if light:
        bpy.ops.object.light_add(type='POINT', location=(x, y-.25*k, z))
        d = bpy.context.object.data
        d.energy, d.color, d.shadow_soft_size = 9*k*k*LAMP, (1, .6, .26), .15*k


def lamp_post(x, y, z, size=1., side=1, light=True):
    k = size
    lathe(wood, (x, y, z), [(.1*k, 0, WOOD[0]), (.1*k, .1*k, WOOD[1]), (.055*k, .14*k, WOOD[1]), (.045*k, 1.5*k, WOOD[2]), (.07*k, 1.54*k, GOLD), (.01, 1.62*k, GOLD)], seg=12)
    tube(wood, [(x, y, z+1.3*k), (x+side*.16*k, y, z+1.5*k), (x+side*.36*k, y, z+1.46*k)], .03*k, WOOD[1])
    lantern(x+side*.34*k, y, z+1.14*k, k*.95, light, .14*k)


def roof(x, y, z, wide, deep, tall, tone, turn=0., over=.18, rows=7):
    """A gable of fat round tiles with honey boards at both ends."""
    dark, mid, light = TILES[tone]
    c, s = m.cos(turn), m.sin(turn)

    def at(u, v, h):
        return x+u*c-v*s, y+u*s+v*c, z+h
    half = deep/2+over
    long = wide/2+over
    for side in (-1, 1):
        for r in range(rows):
            t0, t1 = r/rows, (r+1.25)/rows
            n = max(4, round(long*2/(tall*.34)))
            for j in range(n):
                u = -long+(j+.5)*2*long/n+(.5*(r % 2)-.25)*2*long/n*.5
                # The slope swings out at its foot.
                v, h = half*(1-(t0+t1)/2*.97), tall*((t0+t1)/2)**1.12
                lean = m.atan2(tall, half)
                ball(shiny, at(u, side*v, h), (long/n*1.14, half/rows*.86, .05*tall/rows*9), mix(mid, light, rnd.uniform(0, .55)), (side*-lean, 0, turn), low=dark, square=.72, seg=14)
    for e in (-1, 1):
        for side in (-1, 1):
            tube(wood, [at(e*long, side*half*1.03, -.03), at(e*long, side*half*.5, tall*.47), at(e*long, 0, tall*1.07)], .05*tall, WOOD[1], seg=8)
        gold_star(at(e*long, 0, tall*1.2), .16*tall)
    tube(shiny, [at(-long, 0, tall*1.05), at(0, 0, tall*1.02), at(long, 0, tall*1.05)], .075*tall, mid, seg=10)


def window(x, y, z, w, h, turn=0.):
    c, s = m.cos(turn), m.sin(turn)
    ball(wood, (x, y, z), (w*.62, .05, h*.6), WOOD[1], (0, 0, turn), square=.5, seg=24)
    ball(glow, (x+s*.03, y-c*.03, z), (w*.5, .04, h*.48), 'ffcf7c', (0, 0, turn), low='ffb257', square=.5, seg=24)
    for dx, dz, sx, sz in ((0, 0, .018, h*.5), (0, 0, w*.5, .018)):
        box(wood, (x+dx+s*.07, y-c*.07, z+dz), (sx*2, .03, sz*2), WOOD[1], (0, 0, turn))


def cottage(x, y, z, size, tone, turn=0., tall=1., chimney=True):
    """A plump little house: cream plaster, honey beams, a fat roof and light inside."""
    k = size
    c, s = m.cos(turn), m.sin(turn)

    def at(u, v, h):
        return x+(u*c-v*s)*k, y+(u*s+v*c)*k, z+h*k
    w, d, h = 1.25, 1., .85*tall
    box(stone, at(0, 0, .06), (w*1.1*k, d*1.1*k, .16*k), 'b9a98f', (0, 0, turn))
    box(solid, at(0, 0, h/2+.06), (w*k, d*k, h*k), 'fff2dc', (0, 0, turn), soft=.14)
    # The gable under the roof
    for v in (-d/2, d/2):
        a, b, e = np.array(at(-w/2, v, h)), np.array(at(w/2, v, h)), np.array(at(0, v, h+.05))
        solid.add([a, b, e], [[0, 1, 2], [0, 2, 1]], 'fff2dc')
    for u in (-w/2, w/2):
        for v in (-d/2, d/2):
            box(wood, at(u, v, h/2+.05), (.11*k, .11*k, h*k), WOOD[1], (0, 0, turn))
    box(wood, at(0, -d/2, h*.98), (w*k, .1*k, .09*k), WOOD[1], (0, 0, turn))
    for side in (-1, 1):
        points = np.array([at(side*w/2, -d/2, h), at(side*w/2, d/2, h), at(side*w/2, 0, h+.72)])
        solid.add(points, [[0, 1, 2], [0, 2, 1]], 'fff2dc')
    roof(*at(0, 0, h*.98), w*k, d*k, .78*k, tone, turn)
    # Door, windows and a lantern
    ball(wood, at(-.25, -d/2, .32), (.17*k, .05*k, .33*k), WOOD[0], (0, 0, turn), square=.55)
    ball(wood, at(-.25, -d/2-.02, .31), (.13*k, .05*k, .28*k), '1b8a7c', (0, 0, turn), square=.55)
    ball(metal, at(-.17, -d/2-.07, .3), .02*k, GOLD, seg=8)
    window(*at(.27, -d/2-.01, .46), .28*k, .32*k, turn)
    if tall > 1.3:
        for u in (-.28, .27):
            window(*at(u, -d/2-.01, h-.28), .26*k, .3*k, turn)
    for side in (-1, 1):
        window(*at(side*(w/2+.01), .05, .48), .26*k, .3*k, turn+side*m.pi/2)
    lantern(*at(.02, -d/2-.16, .6), .52*k, False, .12*k)
    for i in range(7):
        flower(petals, at(.12+i*.05, -d/2-.14, .22+rnd.uniform(0, .05)), ('ff8f7a', 'fff1c4', 'ffc4d4')[i % 3], .045*k)
    if chimney:
        box(stone, at(.38, .15, h+.68), (.17*k, .17*k, .5*k), 'd9c7ae', (0, 0, turn))
        box(stone, at(.38, .15, h+.94), (.23*k, .23*k, .07*k), 'b9a98f', (0, 0, turn))


def lighthouse(x, y, z, k=1.):
    """Cream with two jade bands, a honey gallery and a light that burns into the day."""
    def at(a, b, c):
        return x+a*k, y+b*k, z+c*k
    lathe(stone, (x, y, z), [(r*k, h*k, c) for r, h, c in ((1.0, -.3, '9c8d78'), (1.0, .12, 'c9b9a0'), (.9, .18, 'd9c9b0'), (.86, .3, 'd9c9b0'))], seg=48)
    lathe(solid, (x, y, z), [(r*k, h*k, c) for r, h, c in (
        (.78, .25, PAPER), (.7, 1.0, PAPER), (.69, 1.01, '1b8a7c'), (.655, 1.5, '1b8a7c'), (.65, 1.51, 'fffaf0'), (.575, 2.5, 'fffaf0'), (.57, 2.51, '1b8a7c'), (.54, 2.95, '1b8a7c'), (.535, 2.96, 'fffaf0'), (.5, 3.55, 'fffaf0'), (.56, 3.66, 'ffe9c8'), (.72, 3.76, 'ffe9c8'))], seg=56)
    lathe(wood, (x, y, z), [(r*k, h*k, WOOD[1]) for r, h in ((.5, 3.74), (.84, 3.76), (.86, 3.82), (.84, 3.88), (.4, 3.88))], seg=48)
    for i in range(14):
        a = i*2*m.pi/14
        lathe(wood, at(.77*m.cos(a), .77*m.sin(a), 3.86), [(.022*k, 0, WOOD[2]), (.034*k, .14*k, WOOD[2]), (.02*k, .3*k, WOOD[2])], seg=8)
    for h, r in ((4.16, .035), (4.02, .018)):
        a = np.linspace(0, 2*m.pi, 25)
        tube(wood, np.stack([x+.77*k*np.cos(a), y+.77*k*np.sin(a), np.full(25, z+h*k)], -1), r*k, WOOD[1], seg=8)
    lathe(glow, (x, y, z), [(.01, 3.9*k, 'ffe7a8'), (.34*k, 3.9*k, 'ffd684'), (.36*k, 4.2*k, 'fff1c4'), (.34*k, 4.58*k, 'ffd684'), (.01, 4.58*k, 'ffd684')], seg=28)
    for i in range(8):
        a = i*m.pi/4+.2
        tube(metal, [at(.4*m.cos(a), .4*m.sin(a), 3.88), at(.4*m.cos(a), .4*m.sin(a), 4.62)], .024*k, GOLD, seg=6)
    lathe(shiny, (x, y, z), [(r*k, h*k, c) for r, h, c in ((.4, 4.58, JADE), (.66, 4.56, JADE), (.68, 4.62, '1b8a7c'), (.5, 4.84, '23a08e'), (.26, 5.1, '3dbba4'), (.1, 5.34, '6fd0b8'), (.02, 5.4, '6fd0b8'))], seg=40)
    ball(metal, at(0, 0, 5.42), .08*k, GOLD, seg=14)
    gold_star(at(0, 0, 5.74), .3*k, glow)
    for h, a in ((.62, -1.5), (2.0, -1.35), (3.25, -1.6)):
        r = .78-.083*h
        ball(wood, at(r*m.cos(a), r*m.sin(a), h), (.14*k, .07*k, .2*k), WOOD[1], (0, 0, a+m.pi/2), square=.6)
        ball(glow, at((r+.03)*m.cos(a), (r+.03)*m.sin(a), h), (.1*k, .06*k, .155*k), 'ffcf7c', (0, 0, a+m.pi/2), square=.6)


def sea_isle(x, y, rx, ry, high=.5, trees=(), turn=0, tufts=1500):
    """A green island with a warm cliff and a white line of foam."""
    def draw():
        island(('2f7f4c', '62b35a', 'c2e072'), ('c58f6b', '7d5a62', 'f0c79a'), rx, ry, high*1.9, tufts, False)
        for at, size, tones in trees:
            tree(at, size, tones, '8a5a38', int(1500*size))
    placed(draw, (x, y, high), 1)
    a = np.arange(90)*2*m.pi/90
    wave = 1+.05*np.sin(a*3+x)+.03*np.sin(a*7)
    rows = [np.stack([x+rx*r*wave*np.cos(a), y+ry*r*wave*np.sin(a), np.full(90, h)], -1) for r, h in ((.9, .03), (1.03, .035), (1.1, .008))]
    fluff.add(np.concatenate(rows), grid(3, 90), 'ffffff')
    for i in range(int(18*rx)):
        b = rnd.uniform(0, 2*m.pi)
        s = rnd.uniform(.08, .24)
        ball(rock, (x+rx*1.0*m.cos(b), y+ry*1.0*m.sin(b), .03), (s*1.3, s, s*.8), mix('9a7b78', 'e5c3a4', rnd.random()), (0, 0, rnd.uniform(0, 3)), square=.8, seg=10)


def boat(x, y, k=1., turn=0., sail='fff4dc'):
    """A round little sailing boat with a star on its sail."""
    c, s = m.cos(turn), m.sin(turn)

    def at(u, v, h):
        return x+(u*c-v*s)*k, y+(u*s+v*c)*k, h*k
    u = np.linspace(-1, 1, 17)
    rows, tones = [], []
    for t in np.linspace(0, m.pi, 13):
        wide = .34*np.sqrt(np.clip(1-np.abs(u)**2.6, 0, 1))+.01
        rows.append(np.array([at(p, -w*m.cos(t), .32+.14*abs(p)**2.2-.34*m.sin(t)*(1-abs(p)**3*.8)) for p, w in zip(u, wide)]))
        tones.append(mix(WOOD[1], WOOD[0], np.full(17, m.sin(t))))
    sheet = np.concatenate(rows)
    wood.add(sheet, grid(13, 17, False), np.concatenate(tones))
    box(wood, at(0, 0, .26), (1.5*k, .5*k, .05*k), WOOD[2], (0, 0, turn))
    tube(wood, [at(.1, 0, .2), at(.1, 0, 2.3)], .035*k, WOOD[1])
    for side, far, low, top in ((1, .78, .5, 2.15), (-1, .62, .55, 1.9)):
        grid_ = []
        n = 12
        for i in range(n):
            t = i/(n-1)
            for j in range(n):
                q = j/(n-1)*(1-t)
                grid_.append(at(.1+side*(.05+q*far), -.24*m.sin(m.pi*min(1, q*1.1+.08))*(1-t*.6), low+(top-low)*t))
        solid.add(grid_, grid(n, n, False)[:, ::-side], sail if side > 0 else 'f6c9a0')
    gold_star(at(.36, -.27, 1.05), .17*k)
    lantern(*at(-.82, 0, .74), .42*k, False, .1*k)
    a = np.linspace(0, 2*m.pi, 40, endpoint=False)
    fluff.add(np.concatenate([np.array([at(r*1.06*m.cos(b), r*.42*m.sin(b), h) for b in a]) for r, h in ((.9, .02), (1.1, .015))]), grid(2, 40), 'ffffff')


def hazed(draw, k, tone):
    """What is far away takes the colour of the air."""
    before = [len(pile.c) for pile in PILES]
    draw()
    for pile, n in zip(PILES, before):
        pile.c[n:] = [c+(rgb(tone)-c)*k for c in pile.c[n:]]


def pier(x0, y0, x1, y1, wide, z=.3):
    """Planks on round posts, with a rope between the tops."""
    way = np.array((x1-x0, y1-y0))
    long = np.linalg.norm(way)
    way /= long
    side = np.array((-way[1], way[0]))
    turn = m.atan2(way[1], way[0])
    n = int(long/.24)
    for i in range(n):
        p = np.array((x0, y0))+way*(i+.5)*long/n
        box(wood, (*p, z), (.215, wide*rnd.uniform(.97, 1.03), .07), mix(WOOD[1], WOOD[2], rnd.random()), (0, 0, turn), soft=.12)
    for s in (-1, 1):
        last = None
        for i in range(int(long/1.25)+1):
            p = np.array((x0, y0))+way*i*1.25+side*s*wide*.5
            lathe(wood, (*p, -.3), [(.075, 0, WOOD[0]), (.075, .98, WOOD[1]), (.1, 1.0, GOLD), (.1, 1.05, GOLD), (.01, 1.1, GOLD)], seg=12)
            if last is not None:
                mid = (p+last)/2
                tube(wood, [(*last, .66), (*mid, .5), (*p, .66)], .022, 'f1dcb4', seg=6)
            last = p


def flags(a, b, sag, n=9):
    """A line of small paper pennants and lights between two points."""
    a, b = np.array(a, float), np.array(b, float)
    pts = [a+(b-a)*t-np.array((0, 0, sag*4*t*(1-t))) for t in np.linspace(0, 1, n*2+1)]
    tube(wood, pts, .012, 'f1dcb4', seg=5)
    for i, p in enumerate(pts[1:-1]):
        if i % 2:
            ball(glow, p-np.array((0, 0, .05)), .035, 'ffd27a', seg=8)
        else:
            q = p+np.array([(-.09, 0, 0), (.09, 0, 0), (0, -.02, -.2)])
            solid.add(q, [[0, 1, 2], [0, 2, 1]], (RED, 'ffc968', '1b8a7c', 'fff4dc')[i//2 % 4])


# ---- The sky and the sea ----------------------------------------------------------
def heaven(stops, sun_at, sun_tone, stars_=0):
    """The sky as a picture all around, so that the sea mirrors it. sun_at: turn and height in degrees."""
    H_, W_ = 1024, 2048
    v = (.5-(np.arange(H_)+.5)/H_)*180
    u = ((np.arange(W_)+.5)/W_-.5)*360
    at = [s[0] for s in stops]
    sky = np.stack([np.interp(v, at, [rgb(s[1])[k] for s in stops]) for k in range(3)], -1)[:, None].repeat(W_, 1)
    far = np.hypot((u[None]-sun_at[0])*.72, (v[:, None]-sun_at[1]))
    for reach, power in ((46, .42), (20, .5), (8, .55)):
        sky = sky+(rgb(sun_tone)-sky)*(np.exp(-(far/reach)**2)*power)[..., None]
    sky = sky+np.exp(-(far/2.6)**4)[..., None]*rgb('fff3cf')*.9
    for _ in range(stars_):
        y, x = int(rng.uniform(0, H_*.4)), int(rng.uniform(0, W_))
        r = 1 if rng.random() < .8 else 2
        sky[y:y+r, x:x+r] += rng.uniform(.25, .9)*(1-y/(H_*.45))
    image = bpy.data.images.new('Heaven', W_, H_, float_buffer=True)
    image.colorspace_settings.name = 'Linear Rec.709'
    image.pixels.foreach_set(np.concatenate([sky[::-1], np.ones((H_, W_, 1))], -1).astype(np.float32).ravel())
    return image


def backdrop(size, stops, puffs, air_, heaps, sun_at, sun_tone, horizon, stars_=0):
    """The clouds behind everything, painted like the sky of lobby_sky.py and hung up at the
    horizon. heaps: middle, foot, width and height of each cloud as parts of the picture, and haze."""
    code = (here / 'lobby_sky.py').read_text(encoding='utf8').split('\nGOLD = ')[0]
    w, h = size
    brush = {'__file__': str(here / 'lobby_sky.py'), '__name__': 'brush'}
    exec(compile(code, 'lobby_sky.py', 'exec'), brush)
    brush.update(W=w, H=h, HAZE=stops[-1][1], rng=np.random.default_rng(11), puff=puffs, air=air_)
    brush['yy'], brush['xx'] = np.mgrid[0:h, 0:w].astype(float)
    brush['warp_x'], brush['warp_y'] = brush['field'](34, 3), brush['field'](34, 3)
    yy, xx = brush['yy'], brush['xx']
    rgb8 = brush['rgb']
    sky = brush['ramp'](yy/h, stops)
    veil = np.clip(brush['field'](90, 5)*.22+.3, 0, 1)*brush['smooth'](.95, .2, yy/h)
    sky += (rgb8(puffs[2][1])-sky)*(veil*.3)[..., None]
    far = np.hypot((xx/w-sun_at[0])*w/h, yy/h-sun_at[1])
    for reach, power in ((.55, .5), (.22, .5), (.09, .6)):
        sky += (rgb8(sun_tone)-sky)*(np.exp(-(far/reach)**2)*power)[..., None]
    sky += (rgb8('fffbe8')-sky)*brush['smooth'](.045, .036, far)[..., None]
    brush['sky'] = sky
    if stars_:
        brush['stars'](stars_, .6)
    for cx, base, wide, tall, haze in heaps:
        brush['cloud'](cx*w, base*h, wide*w, tall*h, haze)
    sky = brush['sky']
    path = Path(bpy.app.tempdir) / 'backdrop.png'
    Image.fromarray((np.clip(sky, 0, 1)*255+np.random.default_rng(3).uniform(0, 1, (h, w, 1))).clip(0, 255).astype(np.uint8)).save(path)
    eye, target, angle = VIEWS[name][3]
    eye, ahead = np.array(eye, float), np.array(target, float)-np.array(eye, float)
    far_, tall = 320, 2*m.tan(m.radians(angle/2))*320
    wide = tall*VIEWS[name][0]/VIEWS[name][1]*1.5
    high = wide*h/w
    # The foot of the picture lies a little under the horizon.
    low = eye[2]-horizon*high
    data = bpy.data.meshes.new('Backdrop')
    data.from_pydata([(-wide/2, far_, low), (wide/2, far_, low), (wide/2, far_, low+high), (-wide/2, far_, low+high)], [], [(0, 1, 2, 3)])
    for loop, at in zip(data.uv_layers.new().data, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop.uv = at
    mat = bpy.data.materials.new('Backdrop')
    n, l = mat.node_tree.nodes, mat.node_tree.links
    shader = n.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (0, 0, 0, 1)
    shader.inputs['Specular IOR Level'].default_value = 0
    picture = n.new('ShaderNodeTexImage')
    picture.image = bpy.data.images.load(str(path))
    l.new(picture.outputs[0], shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value = 1
    data.materials.append(mat)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('Backdrop', data))


def sea(near, mid, far, ripple=.1):
    """One wide sheet of water. Its colour turns with the distance, its waves get smaller."""
    size = 400
    data = bpy.data.meshes.new('Sea')
    data.from_pydata([(-size, -40, 0), (size, -40, 0), (size, size, 0), (-size, size, 0)], [], [(0, 1, 2, 3)])
    mat = bpy.data.materials.new('Sea')
    n, l = mat.node_tree.nodes, mat.node_tree.links
    shader = n.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .14
    shader.inputs['Specular IOR Level'].default_value = .6
    place = n.new('ShaderNodeTexCoord')
    split = n.new('ShaderNodeSeparateXYZ')
    l.new(place.outputs['Object'], split.inputs[0])
    reach = n.new('ShaderNodeMapRange')
    reach.inputs['From Min'].default_value, reach.inputs['From Max'].default_value = -6, 46
    l.new(split.outputs['Y'], reach.inputs['Value'])
    ramp_ = n.new('ShaderNodeValToRGB')
    ramp_.color_ramp.elements.new(.35)
    for e, c in zip(ramp_.color_ramp.elements, (near, mid, far)):
        e.color = (*rgb(c), 1)
    l.new(reach.outputs[0], ramp_.inputs[0])
    l.new(ramp_.outputs[0], shader.inputs['Base Color'])
    wave = n.new('ShaderNodeTexNoise')
    stretch = n.new('ShaderNodeMapping')
    stretch.inputs['Scale'].default_value = (.55, 1.5, 1)
    l.new(place.outputs['Object'], stretch.inputs[0])
    l.new(stretch.outputs[0], wave.inputs['Vector'])
    wave.inputs['Scale'].default_value, wave.inputs['Detail'].default_value = 1.5, 3
    bump = n.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value, bump.inputs['Distance'].default_value = ripple*3, .2
    l.new(wave.outputs[0], bump.inputs['Height'])
    l.new(bump.outputs[0], shader.inputs['Normal'])
    data.materials.append(mat)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('Sea', data))


PINE = '1f6b52', '3d9a6a', 'a4dc86'


# ---- The pictures ---------------------------------------------------------------------
def dawn():
    """Before the sun is up: the lighthouse still burns, a pier waits with its lanterns."""
    sea('0b4a58', '35589a', 'e79a92', .07)
    backdrop((2400, 1000), [(0, '1e1a52'), (.25, '352f7e'), (.48, '6a4fa8'), (.66, 'b56bb0'), (.8, 'f08f9c'), (.9, 'ffb98e'), (1, 'ffd3a0')],
             [(0, '57408f'), (.3, '8a5bab'), (.52, 'd17fae'), (.75, 'ffb3a0'), (1, 'ffe6bf')], 'b06fae',
             [(.2, .34, .11, .09, .35), (.66, .22, .12, .08, .4), (.86, .46, .15, .11, .25), (.42, .5, .1, .06, .45), (.05, .56, .13, .1, .3)]
             + [(k/11+rnd.uniform(-.03, .03), .93+rnd.uniform(-.02, .02), .17, rnd.uniform(.13, .25), .25) for k in range(12)]
             + [(k/9+rnd.uniform(-.03, .03), .985, .2, rnd.uniform(.09, .16), .05) for k in range(10)], (.33, .86), 'ffe0a6', .06, 900)
    sea_isle(-2.6, 22, 4.3, 2.5, 1.3, [((-3.2, .1, 0), 1.6, PINK), ((3.1, .5, 0), 1.35, PINE), ((-1.6, 1.3, 0), 1.5, PINE)], tufts=4600)
    lighthouse(-2.8, 22.6, 1.3, 1.5)
    cottage(-4.6, 21.5, 1.32, 1.25, 'red', .15, 1.4)
    cottage(-.7, 21.1, 1.3, 1.05, 'jade', -.2)
    for k in range(7):
        ball(solid, (-1.9+.28*k, 20.6-.24*k, 1.33-.17*k), (.34, .16, .07), 'f0dcc0', low='b99a80', square=.6, seg=14)

    def east():
        sea_isle(10.5, 31, 5.6, 2.7, 1.7, [((-3.7, .3, 0), 2.1, PINE), ((3.9, .4, 0), 2.0, PINK), ((.4, 1.3, 0), 2.2, PINE)], tufts=3600)
        cottage(8.9, 30, 1.75, 1.6, 'night', .1, 1.5)
        cottage(11.6, 30.1, 1.75, 1.35, 'red', -.1, 1.4)
        cottage(13.3, 30, 1.75, 1.0, 'jade', -.25)
        flags((9.2, 28.9, 3.6), (12.8, 28.9, 3.4), .4)

    def west():
        sea_isle(-16, 40, 5.4, 2.4, 2.2, [((-2.6, .3, 0), 2.6, PINK), ((2.6, .3, 0), 2.3, PINE)], tufts=2600)
        cottage(-16, 39, 2.25, 1.9, 'jade', .2, 1.5)
    hazed(east, .12, 'b87aa8')
    hazed(west, .34, 'd58fa8')
    boat(3.4, 17, 1.25, .35)
    boat(-9.6, 27, 1.25, -.3, 'ffd9b0')
    pier(7.6, 7.0, 3.4, 14.6, 1.7)
    for x, y, s in ((6.0, 8.0, -1), (4.1, 11.6, -1), (4.3, 14.6, 1)):
        lamp_post(x, y, .3, 1.15, s)
    for s in (-1, 1):
        for i in range(10):
            x, y = s*rnd.uniform(2.2, 3.7), 1+rnd.uniform(-.3, .9)
            bloom(x, y, 3.1+rnd.uniform(-.5, .1)+.16*(abs(x)-2.2), rnd.uniform(.2, .34), (AZURE, LILAC, CORAL)[i % 3], 120)
        leaves(leaf, [((s*3.1, 1.9, 2.75), (1.1, .4, .6))], 2600, .17, FERN)


def harbour():
    """The sun is up. Islands in three depths around the lighthouse of the lantern star."""
    sea('0a8f95', '2f9fd6', 'ffc9b4', .09)
    backdrop((2800, 1260), [(0, '2f55cc'), (.3, '4f84ea'), (.52, '86aaf6'), (.7, 'cbb6f2'), (.83, 'ffd0d2'), (.93, 'ffe3bf'), (1, 'fff0d0')],
             [(0, '93a2e0'), (.3, 'bdb6ee'), (.52, 'f0cde6'), (.75, 'ffe9dd'), (1, 'fffdf4')], 'c9bdf0',
             [(.33, .3, .09, .07, .25), (.62, .2, .1, .07, .25), (.8, .42, .13, .11, .15), (.2, .5, .13, .1, .2), (.06, .28, .12, .1, .2), (.94, .22, .12, .09, .2), (.45, .48, .07, .04, .4)]
             + [(k/10+rnd.uniform(-.03, .03), .92+rnd.uniform(-.02, .02), .18, rnd.uniform(.16, .3)*(1 if abs(k-5) > 1 else .5), .2) for k in range(11)]
             + [(k/8+rnd.uniform(-.03, .03), .985, .21, rnd.uniform(.1, .18), 0) for k in range(9)], (.5, .64), 'fff0c4', .06, 120)
    sea_isle(0, 34, 7.0, 3.2, 1.8, [((-5.3, .2, 0), 2.2, PINK), ((5.4, .2, 0), 2.1, PINE), ((-3.4, 1.5, 0), 2.3, PINE), ((3.6, 1.6, 0), 2.5, PINK)], tufts=6000)
    lighthouse(0, 34.6, 1.8, 1.95)
    for x, y, k, tone, turn, tall in ((-2.85, 33.2, 1.65, 'red', .12, 1.5), (2.95, 33.1, 1.6, 'jade', -.12, 1.5), (-5.0, 32.6, 1.2, 'night', .2, 1), (4.9, 32.5, 1.2, 'red', -.2, 1), (-1.3, 31.9, 1.05, 'jade', .05, 1), (1.35, 31.8, 1.05, 'night', -.05, 1)):
        cottage(x, y, 1.82, k, tone, turn, tall)
    flags((-5.0, 31.4, 4.3), (-1.2, 31.1, 4.5), .5)
    flags((1.2, 31.1, 4.5), (5.0, 31.4, 4.3), .5)
    for k in range(6):
        ball(solid, (.1*m.sin(k), 31.3-.22*k, 1.84-.2*k), (.62, .2, .08), 'fff0d8', low='c9ab8c', square=.6, seg=14)
    pier(0, 29.9, 0, 25.5, 1.7)
    for s in (-1, 1):
        lamp_post(s*1.0, 26, .3, 1.5, s, False)

        def near():
            sea_isle(s*14.5, 43, 6.4, 2.9, 2.4, [((-4, .3, 0), 2.6, PINK), ((3.7, .3, 0), 2.7, PINE), ((0, 1.2, 0), 2.9, PINK if s > 0 else PINE)], tufts=3200)
            cottage(s*14.5-1.8, 42, 2.45, 2.0, 'jade' if s > 0 else 'red', .1, 1.5)
            cottage(s*14.5+1.6, 41.9, 2.45, 1.7, 'night', -.1)

        def edge():
            sea_isle(s*25, 35, 6, 2.6, 1.9, [((-3, .3, 0), 2.8, PINE), ((3, .3, 0), 2.5, PINK)], tufts=3200)
            cottage(s*25, 34, 1.95, 1.9, 'red' if s > 0 else 'jade', -.1*s, 1.5)

        def deep():
            sea_isle(s*7.5, 66, 5, 2.2, 2.4, [((-2.4, .3, 0), 2.6, PINE), ((2.4, .3, 0), 2.8, PINK)], tufts=1200)
            lathe(solid, (s*7.5, 66, 2.4), [(.9, 0, PAPER), (.75, 4.5, PAPER), (1.15, 4.6, '1b8a7c'), (.03, 7, '6fd0b8')], seg=24)
        hazed(near, .2, 'e9cbe6')
        hazed(edge, .08, 'e9cbe6')
        hazed(deep, .5, 'f0d2e6')
    boat(-6.2, 22, 1.5, .25)
    boat(6.4, 25, 1.45, -.35, 'ffd9b0')
    boat(13.4, 27, 1.5, .4)
    boat(-15, 26, 1.5, -.2, 'ffe6ea')


def round_floor(z=0., steps=True):
    """Where the player stands: jade and cream glaze in a frame of honey wood, with the star in it."""
    lathe(paving, (0, 0, z), [(2.58, -.4, 'cdbb9c'), (2.58, .04, 'fff4dc'), (.01, .04, 'fff4dc')], seg=160)
    ring(2.46, 2.64, z-.02, z+.1, WOOD[1], wood)
    ring(2.42, 2.47, z, z+.105, GOLD)
    for i in range(20):
        a = i*m.pi/10
        slab(paving, 1.9, 2.42, a+.008, a+m.pi/10-.008, z, z+.085, mix('f3dfbd', 'fffaf0', rnd.random()), seg=12)
    ring(1.84, 1.9, z, z+.1, GOLD)
    ring(1.42, 1.84, z, z+.08, JADE, enamel)
    for i in range(12):
        a = i*m.pi/6
        c, r = np.array((1.63*m.cos(a), 1.63*m.sin(a), z+.083)), .17 if i % 3 == 0 else .1
        corners = [c+np.array((r*k*m.cos(b+a), r*k*m.sin(b+a), 0)) for b, k in ((j*m.pi/4, 1 if j % 2 == 0 else .32) for j in range(8))]
        (glow if i % 3 == 0 else metal).add([*corners, c+np.array((0, 0, .008))], [[8, j, (j+1) % 8] for j in range(8)], 'ffe3a0' if i % 3 == 0 else GOLD)
    ring(1.36, 1.42, z, z+.1, GOLD)
    ring(.01, 1.36, z, z+.082, 'fdf0d8', paving)
    star(4, .92, .34, z+.084, .014, ('1b8a7c', '6fd0b8'), enamel, m.pi/4)
    star(4, 1.3, .3, z+.088, .022, ('d99a3e', 'ffe3a0'), metal, m.pi/2)
    ring(.15, .2, z, z+.118, GOLD)
    ball(glow, (0, 0, z+.1), (.14, .14, .025), 'ffe9b8', seg=32)
    if steps:
        for r, top, n in ((3.02, -.03, 34), (3.42, -.16, 40)):
            ring(r-.05, r, z-.4, z+top-.03, WOOD[1], wood)
            ring(r-.05, r+.012, z+top-.03, z+top+.014, GOLD)
            for i in range(n):
                a = i*2*m.pi/n
                slab(wood, r-.42, r-.05, a+.006, a+2*m.pi/n-.006, z-.4, z+top, mix(WOOD[1], WOOD[2], rnd.random()), seg=6)


def quay():
    """A round wooden quay over the water. One picture width is 16 units, the floor is at the origin."""
    round_floor()
    lathe(water, (0, 0, 0), [(4.3, -.33, '0f7f86'), (4.0, -.33, '24b0ac'), (3.65, -.33, '6fdccb'), (3.4, -.33, 'd6fff2')], seg=160)
    ring(4.24, 4.4, -.5, -.19, WOOD[0], wood)
    for a in (.5, .95, 2.3, 2.72, 3.6, 5.0, 5.75, 4.3):
        x, y = 3.85*m.cos(a), 3.85*m.sin(a)
        for dx, dy, r in ((.17, .05, .17), (-.18, -.04, .14)):
            ball(solid, (x+dx, y+dy, -.315), (r, r, .012), '3f9f74', low='2a7a5c', seg=20)
        for k, (n, out_, up) in enumerate(((8, .13, .05), (7, .09, .1), (5, .045, .13))):
            for j in range(n):
                b = j*2*m.pi/n+k*.4
                ball(petals, (x+out_*m.cos(b), y+out_*m.sin(b), -.29+up), (.075, .035, .05), mix('ff9d86', 'fff1dc', k/2.4), (0, -.5-.3*k, b), seg=10)
        ball(glow, (x, y, -.16), .03, 'ffd070', seg=8)
    # Planks that run around the plaza, a beam after every third ring
    radii = [4.4, 4.95, 5.5, 6.05, 6.2, 6.8, 7.4, 8.0, 8.15, 8.8, 9.5, 10.2, 10.4, 11.3, 12.2, 13.2]
    for r0, r1 in zip(radii, radii[1:]):
        if r1-r0 < .25:
            high = m.asin(min(1, 4.5/r1))
            ring(r0, r1, -.5, -.19, WOOD[0], wood, 220, (-m.pi-high, high))
            continue
        n = int(2*m.pi*r0/1.7)
        for i in range(n):
            a = (i+.5*(int(r0*10) % 2)+.31)*2*m.pi/n
            mid = (r0+r1)/2
            if mid*m.sin(a) > 4.8 or abs(mid*m.cos(a)) > 9.4:
                continue
            slab(wood, r0+.012, r1-.012, a+.014/r0, a+2*m.pi/n-.014/r0, -.5, -.21, mix(mix(WOOD[1], WOOD[2], rnd.random()), 'f6d9a8', rnd.uniform(0, .5)), seg=8)

    def far(x):
        return 4.75-.02*x*x
    posts = [(x, far(x)) for x in (-8.4, -6.6, -4.8, -3.0, 3.0, 4.8, 6.6, 8.4)]
    for i, (x, y) in enumerate(posts):
        lathe(wood, (x, y, -.2), [(.2, 0, WOOD[0]), (.2, .12, WOOD[1]), (.13, .2, WOOD[1]), (.12, .86, WOOD[2]), (.18, .92, GOLD), (.18, .98, GOLD), (.02, 1.04, GOLD)], seg=18)
        lantern(x, y, 1.14, 1.5)
    for (x, y), (x2, y2) in zip(posts, posts[1:]):
        if x == -3.0:
            continue
        turn, mid = m.atan2(y2-y, x2-x), ((x+x2)/2, (y+y2)/2)
        for z, t in ((.52, .13), (-.1, .1)):
            box(wood, (*mid, z), (abs(x2-x)-.2, .13, t), WOOD[2] if z > 0 else WOOD[1], (0, 0, turn), soft=.1)
        for k in range(5):
            t = (k+1)/6
            lathe(wood, (x+(x2-x)*t, y+(y2-y)*t, -.1), [(.03, 0, WOOD[1]), (.065, .2, WOOD[2]), (.03, .4, WOOD[1]), (.05, .6, WOOD[2])], seg=10)
        gold_star((mid[0], mid[1]-.1, .24), .17)
        for k in range(24):
            t = k/23
            flower(petals, (x+.2+(x2-x-.4)*t, y+(y2-y)*t-.16, .58-.3*m.sin(m.pi*t)+rnd.uniform(-.05, .05)), rnd.choice(('ff9d86', 'ffe0c4', 'ffc4d4', 'ffffff', 'ffd27a')), rnd.uniform(.07, .11), 'ffd46a')
        p = np.linspace((x+.2, y-.12, .56), (x2-.2, y2-.12, .56), 170)
        p[:, 2] -= .3*np.sin(np.linspace(0, m.pi, 170))-rng.normal(size=170)*.04
        blades(grass, p, .14, (FERN[0], FERN[2]), 1.3, .3, up=(0, -.6, .8))
    box(wood, (0, far(0)+.1, -.24), (5.7, .4, .1), WOOD[2], soft=.08)
    for s in (-1, 1):
        for x, y, r, tones in ((3.5, 3.8, .32, AZURE), (4.05, 3.9, .36, CORAL), (4.7, 3.75, .3, LILAC), (5.35, 3.6, .4, AZURE), (6.1, 3.45, .34, CORAL), (6.85, 3.2, .42, LILAC), (7.6, 2.9, .44, AZURE), (8.2, 2.3, .4, CORAL), (5.0, 3.1, .22, CORAL)):
            # Clay pots and boxes of wood carry them
            lathe(shiny, (s*x, y, -.2), [(r*.62, 0, '0c4f4c'), (r*.86, .2, '1b8a7c'), (r*.94, .3, '23a08e'), (r*.84, .32, '0c4f4c')], seg=22)
            bloom(s*x, y, r*.75+.1, r, tones, int(90+130*r))
        # A small boat that lies on the quay, coils of rope, barrels
        for bx, by, k in ((5.9, 1.7, 1.), (6.6, 1.95, .9), (7.6, .9, 1.05)):
            lathe(wood, (s*bx, by, -.2), [(.2*k, 0, WOOD[0]), (.27*k, .2*k, WOOD[1]), (.29*k, .32*k, WOOD[2]), (.27*k, .44*k, WOOD[1]), (.21*k, .64*k, WOOD[0]), (.01, .64*k, WOOD[2])], seg=24)
            for h in (.13, .5):
                lathe(metal, (s*bx, by, -.2+h*k), [(.255*k, -.03*k, GOLD), (.275*k, 0, GOLD), (.255*k, .03*k, GOLD)], seg=24)
            for j in range(9):
                flower(petals, (s*bx+rnd.uniform(-.16, .16)*k, by+rnd.uniform(-.1, .1)*k, -.2+(.7+rnd.uniform(0, .1))*k), rnd.choice(('ff9d86', 'ffffff', 'ffd27a')), .09*k)
        lamp_post(s*5.1, -1.3, -.2, .8, -s)
        flowers((s*2.35, 3.35, -.2), 'ffffff', 8, .22, .24, .08)
        for _ in range(22):
            ball(petals, (s*rnd.uniform(4.6, 8.4), rnd.uniform(-6, 2.5), -.2), (.05, .03, .008), rnd.choice(('ffc4b4', 'ffe9d6')), (0, 0, rnd.uniform(0, 3)), seg=8)


def dais():
    """The floor of the three friends on the login page."""
    round_floor(steps=False)
    ring(2.98, 3.05, -.42, -.13, WOOD[1], wood)
    ring(2.98, 3.065, -.13, -.085, GOLD)
    for i in range(36):
        a = i*m.pi/18
        slab(wood, 2.62, 2.98, a+.006, a+m.pi/18-.006, -.42, -.1, mix(WOOD[1], WOOD[2], rnd.random()), seg=6)
    for s in (-1, 1):
        for x, y, r, tones in ((2.86, -.75, .26, CORAL), (3.1, -.25, .32, AZURE), (2.55, -1.25, .2, LILAC), (3.3, .3, .24, CORAL)):
            bloom(s*x, y, -.12, r, tones, 110)
        flowers((s*2.25, -1.85, -.35), 'ffffff', 7, .14, .2, .07)
        lamp_post(s*2.95, .75, -.3, .7, -s)


def studio():
    """The fitting room: plain plaster that lies about no colour, a wooden stage and one round window."""
    round_floor()
    ring(3.42, 13, -.6, -.36, 'd8c8b0', paving)
    for i in range(44):
        for r0, r1 in ((3.5, 4.6), (4.6, 5.8), (5.8, 7.2)):
            a = (i+.5*(r0 == 4.6))*m.pi/22
            slab(wood, r0+.01, r1-.01, a+.003, a+m.pi/22-.003, -.5, -.3, mix('b98a5c', 'd9b184', rnd.random()), seg=5)
    y = 3.7
    box(stone, (0, y+.6, 4), (18, .3, 9.6), 'e9e0d2', soft=.03)
    # Low wooden panels, a rail of gold over them
    for k in range(-6, 7):
        box(wood, (k*1.02, y+.35, .62), (.94, .12, 1.55), mix('c79a68', 'd6ae7c', rnd.random()), soft=.05)
    box(wood, (0, y+.3, 1.48), (16, .2, .12), WOOD[1], soft=.06)
    box(metal, (0, y+.22, 1.57), (16, .1, .04), GOLD, soft=.06)
    # The round window on the sea, high enough to stand around a head like a halo
    R, zc = 2.2, 4.25
    a = np.linspace(0, 2*m.pi, 72, endpoint=False)
    view = bpy.data.meshes.new('View')
    points = [(0, y+.38, zc)]+[(R*m.cos(b), y+.38, zc+R*m.sin(b)) for b in a]
    view.from_pydata(points, [], [(0, i+1, (i+1) % 72+1) for i in range(72)])
    uv = view.uv_layers.new().data
    for loop in view.loops:
        px, _, pz = points[loop.vertex_index]
        uv[loop.index].uv = (.5+px/R*.19, .5+(pz-zc)/R*.38)
    mat = bpy.data.materials.new('View')
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    picture = nodes.new('ShaderNodeTexImage')
    # Out of focus, like all that is far behind whoever tries something on.
    from PIL import ImageFilter
    path = Path(bpy.app.tempdir) / 'view.png'
    Image.open(out_root / 'art/lobby-sky.webp').convert('RGB').filter(ImageFilter.GaussianBlur(7*scale)).save(path)
    picture.image = bpy.data.images.load(str(path))
    shader = nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (0, 0, 0, 1)
    shader.inputs['Specular IOR Level'].default_value = 0
    soft = nodes.new('ShaderNodeMix')
    soft.data_type = 'RGBA'
    soft.inputs[0].default_value = .2
    soft.inputs[7].default_value = (*rgb('fff0dc'), 1)
    links.new(picture.outputs['Color'], soft.inputs[6])
    links.new(soft.outputs[2], shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value = .9
    view.materials.append(mat)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new('View', view))
    hoop = np.stack([R*np.cos(np.append(a, a[:1])), np.full(73, y+.3), zc+R*np.sin(np.append(a, a[:1]))], -1)[::2]
    tube(wood, hoop, .17, WOOD[1], seg=14)
    tube(metal, (hoop-np.array((0, .12, zc)))*np.array((.93, 1, .93))+np.array((0, 0, zc)), .035, GOLD, seg=8)
    gold_star((0, y+.1, zc+R+.1), .36)
    # Linen at the sides, in folds, tied with jade
    for s in (-1, 1):
        rows, tone = [], []
        folds = np.linspace(0, 1, 150)
        for t in np.linspace(0, 1, 50):
            z = 7.7-7.95*t
            pull = m.exp(-((z-2.1)/1.1)**2)
            inside, outside = 2.95+.5*pull, 4.9-.25*pull
            wave = np.sin(folds*40+1.2*np.sin(t*3))*(.12-.06*pull)+np.sin(folds*15+2)*.06
            rows.append(np.stack([s*(inside+(outside-inside)*folds), y-.05+wave, np.full(150, z)], -1))
            tone.append(mix('b7a78f', 'fdf4e4', smooth(-.17, .17, -wave)*.9+.1))
        sheet = grid(50, 150, False)
        velvet.add(np.concatenate(rows), sheet if s < 0 else sheet[:, ::-1], np.concatenate(tone))
        tube(shiny, [(s*3.4, y-.28, 2.1), (s*3.95, y-.4, 1.98), (s*4.6, y-.26, 2.15)], .08, '1b8a7c', seg=12)
        gold_star((s*3.95, y-.52, 1.98), .15)
        lantern(s*2.72, y-.35, 6.25, 1.7, True, 1.2)
        # A dummy's stool, a plant in a glazed pot
        x = s*3.25
        lathe(shiny, (x, 2.0, -.3), [(.24, 0, '0c4f4c'), (.36, .3, '1b8a7c'), (.38, .55, '23a08e'), (.3, .72, '1b8a7c'), (.34, .78, '6fd0b8'), (.26, .78, '0c4f4c')], seg=36)
        leaves(leaf, [((x, 2.0, .95), (.5, .36, .42)), ((x+s*.1, 2.05, 1.35), (.34, .28, .32))], 1900, .15, PINE)
        for j in range(8):
            flower(petals, (x+rnd.uniform(-.4, .4), 1.66, .8+rnd.uniform(0, .6)), ('fff4dc', 'ff9d86')[j % 2], .1)
    tube(wood, [(-5, y-.1, 7.72), (0, y-.1, 7.72), (5, y-.1, 7.72)], .1, WOOD[1], seg=10)


# name: width, height, file, and how the camera looks
VIEWS = {
    'dawn': (1536, 1024, 'app/twilight.webp', ((0, 0, 5.5), (0, 21, 4.5), 34)),
    'harbour': (2048, 1024, 'art/lobby-sky.webp', ((0, -4, 6.5), (0, 34, 7.6), 32)),
    'quay': (2560, 1024, 'art/lobby-terrace.webp', (16, 22, (0, 0, 0))),
    'dais': (900, 380, 'art/podium.webp', (7.2, 20, (0, 0, .02))),
    'studio': (1280, 1280, 'art/atelier.webp', (8.2, 12, (0, 0, 3.2))),
}
LAMP = 1
for name in [w for w in wanted if w in VIEWS] or VIEWS:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rnd.seed(7)
    rng = np.random.default_rng(7)
    LAMP = {'dawn': 5, 'harbour': 1, 'studio': 1.6}.get(name, 1.4)
    lawn, grass, leaf, petals = Pile(.9), Pile(.85), Pile(.8), Pile(.6)
    pile_inner, rock, solid, wood = Pile(.95), Pile(.9, True), Pile(.6), Pile(.5, gloss=.15)
    shiny, fluff, glow, paving = Pile(.22, gloss=.5), Pile(.9, soft=.25), Pile(.5, glow=1.15), Pile(.3, gloss=.25)
    water, glass, shine = Pile(.08, glow=.25, gloss=.6), Pile(.1, gloss=.4, alpha=.3), Pile(.2, True, .5, alpha=.45)
    rift, gem = Pile(1, glow=.62), Pile(.16, True, .28, gloss=.6)
    metal, enamel, stone = Pile(.36, gloss=.3, metal=.5), Pile(.2, gloss=.6), Pile(.6, gloss=.1)
    rune, velvet = Pile(.5, glow=2.4), Pile(.85)
    PILES = metal, enamel, stone, rune, velvet, lawn, grass, leaf, petals, pile_inner, rock, solid, wood, shiny, fluff, glow, paving, water, glass, shine, rift, gem
    globals()[name]()
    for pile in PILES:
        pile.build()
    wide, high, file, look = VIEWS[name]
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new('Sky')
    nodes, links = scene.world.node_tree.nodes, scene.world.node_tree.links
    open_air = name in ('dawn', 'harbour')
    if open_air:
        eye, target, angle = look
        bpy.ops.object.camera_add(location=eye)
        cam = scene.camera = bpy.context.object
        cam.rotation_euler = (Vector(target)-Vector(eye)).to_track_quat('-Z', 'Y').to_euler()
        cam.data.type, cam.data.clip_end = 'PERSP', 900
        cam.data.sensor_fit, cam.data.angle = 'VERTICAL', m.radians(angle)
        picture = nodes.new('ShaderNodeTexEnvironment')
        # The picture is laid out so that its middle is straight ahead.
        turn = nodes.new('ShaderNodeMapping')
        place = nodes.new('ShaderNodeTexCoord')
        turn.inputs['Rotation'].default_value = (0, 0, -m.pi/2)
        links.new(place.outputs['Generated'], turn.inputs[0])
        links.new(turn.outputs[0], picture.inputs[0])
        if name == 'dawn':
            picture.image = heaven([(-90, '0e3b4a'), (-2, 'e79a86'), (0, 'ffc59a'), (4, 'ffae94'), (9, 'e287a4'), (15, '9a6cc0'), (24, '4a449c'), (40, '2a2560'), (90, '191746')], (-13, 1.5), 'ffe0a6', 2600)
        else:
            picture.image = heaven([(-90, '1a7f8a'), (-2, 'ffe2c4'), (0, 'fff0d4'), (4, 'ffdcc8'), (9, 'f2c6e0'), (16, 'b6b3f0'), (26, '7f9cec'), (45, '5b7fe0'), (90, '4a5fc8')], (0, 7), 'fff1c8', 300)
        links.new(picture.outputs[0], nodes['Background'].inputs[0])
        nodes['Background'].inputs[1].default_value = .8 if name == 'harbour' else 1
        SUN = np.array((-.5, -.55, .68)) if name == 'harbour' else np.array((-.75, .2, .5))
        SUN = SUN/np.linalg.norm(SUN)
        sun(*((2.7, (1, .84, .62), .06) if name == 'harbour' else (2.6, (1, .62, .46), .12)))
        # The same light again from the front, faint, so that no wall is black.
        SUN = np.array((.3, -.8, .4))/np.linalg.norm((.3, -.8, .4))
        sun(.45 if name == 'harbour' else .75, (.8, .84, 1), .5)
    else:
        units, angle, target = look
        tilt = m.radians(angle)
        bpy.ops.object.camera_add(location=Vector(target)+Vector((0, -m.cos(tilt), m.sin(tilt)))*40)
        cam = scene.camera = bpy.context.object
        cam.rotation_euler = (Vector(target)-cam.location).to_track_quat('-Z', 'Y').to_euler()
        cam.data.type, cam.data.ortho_scale, cam.data.clip_end = 'ORTHO', units, 200
        if name == 'quay':
            cam.data.shift_y = (.625-.5)*high/wide
        nodes['Background'].inputs[0].default_value = (1, .95, .88, 1) if name == 'studio' else (.78, .84, 1, 1)
        nodes['Background'].inputs[1].default_value = .55 if name == 'studio' else .7
        sun(2.1 if name == 'studio' else 2.5, (1, .93, .84) if name == 'studio' else (1, .85, .66), .25 if name == 'studio' else .1)
    scene.render.engine = 'CYCLES'
    scene.cycles.samples, scene.cycles.use_denoising, scene.cycles.max_bounces = samples, True, 5
    scene.view_settings.view_transform = 'Standard'
    scene.render.film_transparent = not open_air
    scene.render.resolution_x, scene.render.resolution_y = round(wide*scale), round(high*scale)
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGB' if open_air or name == 'studio' else 'RGBA'
    scene.render.image_settings.quality = 82 if open_air else 78
    (out_root / file).parent.mkdir(parents=True, exist_ok=True)
    scene.render.filepath = str(out_root / file)
    bpy.ops.render.render(write_still=True)
