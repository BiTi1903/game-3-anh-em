"""Bake the clouds over Tổ Ấm.

Each cloud is a small volume: heaps of soft balls, frayed by noise. Light walks
through it from the sun, from the open sky and from behind, and the picture keeps
the three apart, so the game can light one cloud for noon, dusk, storm or moon.

  python scripts/nest_clouds.py            (needs numpy and Pillow)

Writes public/art/nest-clouds.webp, two across and four down:
red = light of the sun, green = light of the sky, blue = the bright edge when the
sun stands behind, alpha = how thick. Order: three fair weather heaps, two summer
towers, two feathered sheets, one low bank.
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image

W, H, D = 384, 240, 150
OUT = Path(__file__).resolve().parents[1] / 'public' / 'art' / 'nest-clouds.webp'


def noise(rng, shape, cells):
    """Smooth noise from 0 to 1 with that many cells along each side."""
    grid = rng.random([c + 2 for c in cells], dtype=np.float32)
    for axis, (n, c) in enumerate(zip(shape, cells)):
        at = np.linspace(0, c, n, endpoint=False, dtype=np.float32) + rng.random(dtype=np.float32)
        i = at.astype(int)
        u = at - i
        u = u * u * (3 - 2 * u)
        side = [1, 1, 1]
        side[axis] = n
        u = u.reshape(side)
        grid = np.take(grid, i, axis) * (1 - u) + np.take(grid, i + 1, axis) * u
    return grid


def curls(rng, shape, first, octaves, billow=True):
    """Noise on noise. Folded at the middle it makes round lumps with sharp creases."""
    total, size, all_ = np.zeros(shape, np.float32), 1.0, 0.0
    for k in range(octaves):
        n = noise(rng, shape, [max(2, round(f * 2**k)) for f in first])
        total += size * (np.abs(n * 2 - 1) if billow else n)
        all_ += size
        size *= .5
    return total / all_


# Balls in units of the height of the picture: x to the right, y up, z to the eye.
def heap(rng, wide, tall, deep, base, peaks, levels=3):
    """Domes side by side, each filled from its foot to its crown, then budding."""
    balls = []
    for at, high, r in peaks:
        n = max(2, round(high * tall / (r * .62)))
        for i in range(n):
            u = i / (n - 1)
            for _ in range(3 if i < n - 1 else 1):
                size = r * (1.12 - .42 * u) * rng.uniform(.85, 1.1)
                side = 0 if i == n - 1 else rng.uniform(-.75, .75) * r
                balls.append((at * wide + side, base + u * max(.02, high * tall - r * .7), rng.uniform(-1, 1) * deep * (1 - .4 * u), size))
    parents = balls
    for level in range(1, levels):
        young = []
        for x, y, z, r in parents:
            for _ in range(6 if level == 1 else 4):
                a, b = rng.uniform(0, 2 * np.pi), rng.uniform(-.1, 1)
                f = np.sqrt(1 - b * b)
                young.append((x + np.cos(a) * f * r * .86, y + b * r * .86, z + np.sin(a) * f * r * .75, r * rng.uniform(.34, .54)))
        balls += young
        parents = young
    return balls


def volume(balls, base, flat=1.0):
    """How deep each spot lies in the nearest ball. `flat` presses the balls into cakes."""
    s = 1 / H
    out = np.full((H, W, D), -1, np.float32)
    ys, xs, zs = (H - np.arange(H)) * s, (np.arange(W) - W / 2) * s, (np.arange(D) - D / 2) * s
    for x, y, z, r in balls:
        R = r * 1.5
        i = np.where(np.abs(ys - y) < R / flat)[0]
        j = np.where(np.abs(xs - x) < R)[0]
        k = np.where(np.abs(zs - z) < R)[0]
        if not len(i) or not len(j) or not len(k):
            continue
        box = np.ix_(i, j, k)
        d = np.sqrt(((ys[i, None, None] - y) * flat)**2 + (xs[None, j, None] - x)**2 + (zs[None, None, k] - z)**2)
        out[box] = np.maximum(out[box], 1 - d / r)
    under = np.clip((ys - base) / .09, -1, 1)[:, None, None]
    return np.minimum(out, under * .95 + .12)


def walk(dens, dx, dz):
    """What lies above every spot along a slanted way down, one row at a time."""
    out = np.zeros_like(dens)
    row = np.zeros(dens.shape[1:], np.float32)

    def shift(a, d, axis):
        n = int(np.floor(d))
        u = d - n
        return np.roll(a, n, axis) * (1 - u) + np.roll(a, n + 1, axis) * u
    for y in range(1, dens.shape[0]):
        row = shift(shift(row + dens[y - 1], dx, 0), dz, 1)
        out[y] = row
    return out


def bake(seed, balls, base, fray, first, thick=1.0, flat=1.0, light=(1.0, -.85)):
    rng = np.random.default_rng(seed)
    field = volume(balls, base, flat)
    shape = field.shape
    lumps = curls(rng, shape, first, 5)
    wisps = curls(rng, shape, [f * 2.3 for f in first], 4, False)
    dens = np.clip((field + (.4 - lumps) * fray * 1.3 + (wisps - .5) * fray) * 4.6, 0, 1)
    # Nothing touches the border of the picture.
    xs = np.minimum(np.arange(W), np.arange(W)[::-1]) / (W * .09)
    ys = np.minimum(np.arange(H), np.arange(H)[::-1]) / (H * .07)
    dens *= np.clip(xs, 0, 1)[None, :, None] * np.clip(ys, 0, 1)[:, None, None]
    k = 7.5 * thick / H
    through = np.exp(-np.cumsum(dens[:, :, ::-1], 2) * k * 1.6)[:, :, ::-1]
    way = np.sqrt(1 + light[0]**2 + light[1]**2)
    sun = walk(dens, *light) * k * way
    sun = .62 * np.exp(-sun * 1.15) + .38 * np.exp(-sun * .3)
    sky = walk(dens, 0, 0) * k
    sky = .5 * np.exp(-sky * .7) + .5 * np.exp(-sky * .16)
    back = np.exp(-np.cumsum(dens, 2) * k * 1.1)
    part = dens * k * 1.6 * through
    whole = part.sum(2)
    alpha = 1 - np.exp(-np.cumsum(dens, 2)[:, :, -1] * k * 1.6)
    safe = np.maximum(whole, 1e-4)
    look = [(part * c).sum(2) / safe for c in (sun, sky, back)]
    # Colour runs on under the thin edge, so that no dark line shows there.
    solid = np.clip(alpha * 6, 0, 1)
    for n, c in enumerate(look):
        blur, weight = c * solid, solid.copy()
        for _ in range(5):
            blur = (np.roll(blur, 3, 0) + np.roll(blur, -3, 0) + np.roll(blur, 3, 1) + np.roll(blur, -3, 1) + blur) / 5
            weight = (np.roll(weight, 3, 0) + np.roll(weight, -3, 0) + np.roll(weight, 3, 1) + np.roll(weight, -3, 1) + weight) / 5
        look[n] = c * solid + blur / np.maximum(weight, 1e-3) * (1 - solid)
    return np.dstack(look + [np.clip((alpha - .01) / .99, 0, 1)])


def clouds():
    r = np.random.default_rng
    yield bake(1, heap(r(11), .62, .56, .13, .2, [(-.86, .34, .08), (-.5, .62, .13), (-.05, 1, .17), (.42, .74, .14), (.84, .36, .09)]), .16, .5, (6, 9, 4))
    yield bake(2, heap(r(23), .64, .5, .13, .24, [(-.8, .5, .1), (-.38, .95, .15), (.1, .7, .14), (.5, .5, .11), (.88, .28, .07)]), .2, .54, (6, 9, 4))
    yield bake(3, heap(r(31), .5, .5, .13, .24, [(-.85, .3, .07), (-.35, .7, .13), (.2, 1, .15), (.72, .45, .1)]), .2, .54, (6, 9, 4))
    yield bake(4, heap(r(42), .62, .8, .15, .12, [(-.85, .3, .1), (-.48, .62, .15), (-.02, 1, .19), (.4, .72, .16), (.82, .36, .11)]), .07, .46, (7, 11, 4))
    yield bake(5, heap(r(57), .64, .78, .15, .12, [(-.88, .34, .1), (-.5, .9, .16), (-.06, .66, .17), (.36, .98, .17), (.8, .5, .13)]), .07, .46, (7, 11, 4))
    # Sheets of feathers in slanted rows, thin enough for the sky to show.
    for seed, rows in ((6, 5), (7, 4)):
        g, balls = r(seed * 13), []
        for i in range(rows):
            y = .26 + .48 * i / (rows - 1)
            n = 17 - abs(i * 2 - rows + 1)
            for j in range(n):
                u = (j + .5) / n * 2 - 1
                size = (1 - u * u * .6) * g.uniform(.06, .1)
                balls.append((u * .7 + (y - .5) * .35 + g.uniform(-.03, .03), y + g.uniform(-.03, .03) + u * .07, g.uniform(-.1, .1), size))
        yield bake(seed, balls, -1, .95, (12, 10, 3), .62, 2.3)
    g = r(88)
    bank = [(u * .72, .34 + g.uniform(0, .16) * (1 - u * u), g.uniform(-.16, .16), g.uniform(.14, .22) * (1 - u * u * .55)) for u in np.linspace(-1, 1, 30)]
    yield bake(8, bank, .2, .8, (7, 7, 3), .7, 1.7)


if __name__ == '__main__':
    tiles = list(clouds())
    sheet = np.vstack([np.hstack(tiles[i:i + 2]) for i in range(0, 8, 2)])
    image = Image.fromarray((np.clip(sheet, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else OUT
    image.save(out, quality=82, alpha_quality=88, method=6, exact=True)
    print(out, image.size, out.stat().st_size)
