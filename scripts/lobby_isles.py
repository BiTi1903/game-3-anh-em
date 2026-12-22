"""The floating islands of the lobby: garden, pets, aquarium and the one you stand on.

Run with Blender 5.3.1, or with Python and the bpy package:
  python3 scripts/lobby_isles.py [garden pets reef hero]
SIZE sets the width in pixels, OUT the output folder.
"""
import math as m
import os
from pathlib import Path
import random
import sys

import bpy
from mathutils import Vector

names = [a for a in sys.argv[1:] if a in ('garden', 'pets', 'reef', 'hero')] or ['garden', 'pets', 'reef', 'hero']
size = int(os.getenv('SIZE', 480))
out = Path(os.getenv('OUT', Path(__file__).resolve().parents[1] / 'public/art'))
rnd = random.Random(7)
materials = {}


def paint(obj, color, rough=.42):
    if color not in materials:
        mat = bpy.data.materials.new(color)
        shader = mat.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = tuple((int(color[i:i+2], 16)/255)**2.2 for i in (0, 2, 4)) + (1,)
        shader.inputs["Roughness"].default_value = rough
        materials[color] = mat
    obj.data.materials.append(materials[color])
    for face in getattr(obj.data, "polygons", []):
        face.use_smooth = True
    return obj


def ball(p, scale, color, turn=(0, 0, 0), rough=.42):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=p, rotation=turn)
    obj = bpy.context.object
    obj.scale = (scale,)*3 if isinstance(scale, (int, float)) else scale
    return paint(obj, color, rough)


def cone(p, bottom, top, depth, color, turn=(0, 0, 0), bevel=.05):
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=bottom, radius2=top, depth=depth, location=p, rotation=turn)
    obj = bpy.context.object
    paint(obj, color)
    mod = obj.modifiers.new('Round', 'BEVEL')
    mod.width, mod.segments, mod.limit_method = bevel, 4, 'ANGLE'
    return obj


def box(p, scale, color, turn=(0, 0, 0), bevel=.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=turn)
    obj = bpy.context.object
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    paint(obj, color)
    mod = obj.modifiers.new('Round', 'BEVEL')
    mod.width, mod.segments = bevel, 4
    return obj


def ribbon(points, radius, color):
    curve = bpy.data.curves.new('Ribbon', 'CURVE')
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution = '3D', radius, 6
    line = curve.splines.new('BEZIER')
    line.bezier_points.add(len(points)-1)
    for knot, point in zip(line.bezier_points, points):
        knot.co = point[:3]
        knot.radius = point[3] if len(point) > 3 else 1
        knot.handle_left_type = knot.handle_right_type = 'AUTO'
    curve.use_fill_caps = True
    obj = bpy.data.objects.new('Ribbon', curve)
    bpy.context.scene.collection.objects.link(obj)
    return paint(obj, color)


def flower(x, y, z, color, r=.075):
    for j in range(5):
        a = j*2*m.pi/5
        ball((x+r*1.25*m.cos(a), y, z+r*1.25*m.sin(a)), r, color)
    ball((x, y-.06, z), r*.95, 'ffce0b')


def ground(turf, rim, soil):
    """The same floating base under every destination."""
    for i in range(3):
        z = -.5-i*.36
        ball((0, 0, z), (1.95-i*.55, 1.5-i*.42, .5), soil[0])
        for j in range(15):
            a = (j+.5*i)*2*m.pi/15
            ball(((1.68-i*.55)*m.cos(a), (1.27-i*.4)*m.sin(a), z), (.42, .4, rnd.uniform(.4, .62)), rnd.choice(soil))
    ball((0, 0, -.12), (2.1, 1.66, .36), turf)
    for j in range(26):
        a = j*2*m.pi/26
        ball((1.92*m.cos(a), 1.5*m.sin(a), -.17), (.33, .3, rnd.uniform(.25, .4)), rnd.choice(rim))
    for side in (-1, 1):
        for i in range(5):
            ball((side*(1.05+.24*i), .5, -1.12+.1*m.sin(i*1.7)), (.33, .3, .2+(.14 if i == 2 else 0)), 'f4fcff')


def garden():
    ground('8fdc2c', ['8cd411', 'a0e616', '7ccf1f'], ['a74922', 'b25327', 'd4702a', 'c4602a'])
    # Windmill
    cone((-.72, .62, .92), .56, .42, 1.5, 'fff3d6')
    cone((-.72, .62, 2.0), .68, .06, .78, 'f0503c', bevel=.08)
    ball((-.72, .62, 2.42), .1, 'ffce0b')
    box((-.72, .1, .5), (.32, .16, .6), '9a4e2a', bevel=.12)
    ball((-.72, .12, 1.18), (.15, .06, .15), '5fc8f0')
    for i in range(4):
        a = m.pi/4+i*m.pi/2+.2
        c = Vector((m.cos(a), 0, m.sin(a)))
        box(Vector((-.72, -.08, 1.62))+c*.5, (.92, .06, .1), 'b9713c', (0, -a, 0), .03)
        side = Vector((-m.sin(a), 0, m.cos(a)))
        box(Vector((-.72, -.1, 1.62))+c*.6+side*.13, (.66, .05, .24), 'fffdf2', (0, -a, 0), .025)
    ball((-.72, -.13, 1.62), .14, 'ffb21c')
    # Beds of carrots and strawberries
    for row, y in enumerate((.28, -.32, -.92)):
        shift = .62-row*.13
        width = 1.3+row*.28
        ball((shift, y, .2), (width*.62, .25, .17), '8a4a2b')
        for i in range(3+row):
            x = shift+(i-(2+row)/2)*.42
            if row == 1:
                for d in (-1, 0, 1):
                    ball((x+d*.09, y, .5), (.12, .1, .13), '37b54a')
                ball((x-.08, y-.2, .4), (.1, .1, .125), 'ff3f55')
                ball((x+.11, y-.18, .43), (.09, .09, .115), 'ff3f55')
            else:
                cone((x, y, .4), .05, .15, .32, 'ff8a1e', bevel=.05)
                for d in (-1, 0, 1):
                    ball((x+d*.075, y, .7), (.055, .055, .19), '33c536', (0, d*.45, 0))
    # Fence and flowers
    for i in range(4):
        a = m.pi*(1.09+.085*i)
        x, y = 1.72*m.cos(a), 1.36*m.sin(a)
        box((x, y, .3), (.13, .1, .54), 'fffaf0', bevel=.05)
    ribbon([(1.72*m.cos(m.pi*(1.07+.05*i)), 1.36*m.sin(m.pi*(1.07+.05*i))-.05, .34) for i in range(7)], .045, 'fffaf0')
    flower(-.62, -1.32, .24, 'ff8fc0')
    flower(-.25, -1.42, .2, 'fff6d9')
    for x, y, s in ((1.45, .62, .42), (1.18, .92, .5), (1.62, .3, .3)):
        for i in range(4):
            ball((x+rnd.uniform(-.1, .1), y, .3+i*.2), s*(1-.17*i), ('33c536', '5fd337', '29b04a')[i % 3])


def pets():
    ground('ffb7d3', ['ff9cc4', 'ffc4dc', 'ff8db8'], ['8456b8', '9868cc', '7547a8', 'a97ad8'])
    # Heart-topped pet house
    cone((.78, .72, .72), .66, .6, 1.2, 'fff5e6')
    cone((.78, .72, 1.6), .86, .08, .85, '8f62e6', bevel=.09)
    ball((.78, .14, .56), (.27, .16, .38), '7a4a8e')
    ball((.68, .62, 2.12), (.15, .1, .15), 'ff5c8d')
    ball((.88, .62, 2.12), (.15, .1, .15), 'ff5c8d')
    ball((.78, .62, 2.0), (.15, .1, .15), 'ff5c8d')
    # Nest
    for i in range(20):
        a = i*2*m.pi/20
        ball((-.42+.78*m.cos(a), -.42+.6*m.sin(a), .27+.06*(i % 2)), (.25, .12, .12), ('d99440', 'efb45c', 'c47f30')[i % 3],
             (0, rnd.uniform(-.3, .3), a+m.pi/2))
    # Hatchling sitting in the lower half of its egg
    ball((-.42, -.42, .62), (.62, .55, .55), 'fff4dc')
    for i in range(13):
        a = i*2*m.pi/13
        cone((-.42+.56*m.cos(a), -.42+.5*m.sin(a), .95), .15, .01, .28, 'fff4dc', bevel=.01)
    for x, z, r in ((-.72, .58, .1), (-.34, .46, .12), (-.03, .68, .085)):
        ball((x, -.42-.55*m.sqrt(max(0, 1-((x+.42)/.62)**2-((z-.62)/.55)**2)), z), (r, .03, r), 'ff8fb4')
    ball((-.42, -.4, 1.42), (.68, .58, .6), '4fd6b4')
    for s in (-1, 1):
        ball((-.42+s*.5, -.34, 1.93), (.15, .1, .27), '4fd6b4', (0, s*.5, 0))
        ball((-.42+s*.5, -.42, 1.93), (.08, .06, .18), 'ffb3c9', (0, s*.5, 0))
        cone((-.42+s*.17, -.36, 2.08), .09, .02, .26, 'ffd84a', (0, s*.2, 0), .02)
        ball((-.42+s*.27, -.92, 1.43), (.095, .05, .13), '2b2350', rough=.15)
        ball((-.42+s*.27-.03, -.965, 1.48), .035, 'ffffff')
        ball((-.42+s*.44, -.83, 1.25), (.1, .05, .065), 'ff8fa8')
        ball((-.42+s*.42, -.86, .98), (.13, .12, .11), '4fd6b4')
    ribbon([(-.52, -.965, 1.27, .8), (-.42, -.985, 1.215), (-.32, -.965, 1.27, .8)], .024, '2b2350')
    ball((-.42, -.86, 1.24), (.26, .12, .16), 'b8f5df')
    # Bone, flowers and candy trees
    for s in (-1, 1):
        for d in (-1, 1):
            ball((1.05+s*.2, -.92+s*.05, .24+d*.07), .1, 'fffaf0')
    ribbon([(.86, -.97, .24), (1.24, -.87, .24)], .07, 'fffaf0')
    flower(.45, -1.32, .2, 'fff6d9')
    flower(-1.5, -.7, .24, 'a77bff')
    for x, y, h, c in ((-1.42, .52, .95, 'ff82b0'), (-1.0, .92, 1.25, 'ffa3c8')):
        cone((x, y, h/2), .08, .07, h, 'fff0f6')
        for i in range(3):
            ball((x, y, h+i*.2), .4-.09*i, (c, 'ff97bf')[i % 2])


def reef():
    ground('ffe2a0', ['ffd27a', 'ffe9b5', 'ffc963'], ['158a94', '1ea3a6', '0f7488', '2cb5b0'])
    ball((0, -.12, .06), (1.6, 1.2, .2), '18b9ea', rough=.08)
    ball((.02, -.16, .1), (1.3, .93, .19), '46d8f7', rough=.08)
    for r, z in ((.6, .29), (.42, .31)):
        ribbon([(.1+r*m.cos(i*m.pi/8), -.38+r*.62*m.sin(i*m.pi/8), z) for i in range(17)], .035, 'e4feff')
    # Leaping clownfish
    p, tilt = Vector((.12, -.4, 1.3)), .42
    c, s = m.cos(tilt), m.sin(tilt)

    def at(x, y, z):
        return p+Vector((c*x+s*z, y, -s*x+c*z))
    ball(p, (.78, .4, .54), 'ff7a1c', (0, tilt, 0), .25)
    for x, w, r in ((-.3, .1, .955), (.17, .12, .99), (.62, .06, .66)):
        ball(at(x, 0, 0), (w, .4*r+.03, .54*r+.03), 'fffdf6', (0, tilt, 0), .25)
    for z, r in ((.3, .5), (-.3, -.5)):
        ball(at(.98, 0, z), (.34, .08, .19), 'ff9430', (0, tilt+r, 0))
    ball(at(.06, 0, .56), (.34, .07, .2), 'ff9430', (0, tilt, 0))
    ball(at(.02, -.42, -.12), (.21, .06, .14), 'ffa64d', (0, tilt+.5, 0))
    ball(at(-.5, -.27, .12), (.12, .08, .14), 'ffffff')
    ball(at(-.53, -.33, .12), (.075, .05, .095), '1d2140', rough=.15)
    ball(at(-.56, -.375, .16), .026, 'ffffff')
    ribbon([at(-.72, -.13, -.1), at(-.64, -.24, -.16), at(-.54, -.31, -.13)], .022, '7a2a10')
    for x, z, r in ((-.42, .5, .1), (.5, .46, .09), (.82, .78, .065), (-.62, .86, .06), (.28, .4, .08), (-.12, .42, .07)):
        ball((x, -.62, z), r, 'bff5ff', rough=.1)
    # Coral, shell and starfish
    for x, y, h, col in ((-1.32, .5, 1.05, 'ff6f91'), (-1.62, .1, .7, 'ff8fab'), (1.28, .62, 1.0, 'a77bff')):
        for d in (-1, 0, 1):
            ribbon([(x, y, .05, 1.2), (x+d*.13, y, h*.45), (x+d*.3, y-.03, h-(.18 if d else 0), .8)], .1, col)
            ball((x+d*.3, y-.03, h-(.18 if d else 0)), .1, col)
    for i in range(5):
        a = m.pi*(i+.5)/5
        ball((1.42+.17*m.cos(a), -.72, .2+.2*m.sin(a)), (.085, .08, .24), 'ffd9e6', (0, m.pi/2-a, 0))
    ball((1.42, -.86, .24), .1, 'fffdf8', rough=.1)
    for i in range(5):
        a = m.pi/2+i*2*m.pi/5
        ball((-1.18+.13*m.cos(a), -1.04, .22+.13*m.sin(a)), (.15, .06, .075), 'ff9d2e', (0, -a, 0))
    for i in range(5):
        ball((-.72+.02*i, 1.02, .2+i*.2), (.13, .13, .13), ('b06126', 'df8628')[i % 2])
    for i in range(7):
        a = i*2*m.pi/7
        dx, dy = m.cos(a)*.62, m.sin(a)*.5
        ribbon([(-.63, 1.02, 1.18, .6), (-.63+.55*dx, 1.02+.55*dy, 1.42, 1), (-.63+dx, 1.02+dy, 1.1, .1)], .11, ('33c536', '6fdd3a')[i % 2])


def hero():
    ground('8fdc2c', ['8cd411', 'a0e616', '7ccf1f'], ['a74922', 'b25327', 'd4702a', 'c4602a'])
    ball((0, -.1, .2), (1.2, .85, .06), 'fbe3ad')
    for s in (-1, 1):
        for x, y, r in ((1.62, .5, .3), (1.38, .8, .36), (1.78, .16, .22)):
            for i in range(3):
                ball((s*(x+rnd.uniform(-.06, .06)), y, .24+i*.17), r*(1-.2*i), ('33c536', '5fd337', '29b04a')[i])
        flower(s*1.5, -.82, .24, 'ff8fc0')
        flower(s*1.2, -1.12, .22, 'fff6d9')
        flower(s*1.76, -.45, .24, 'fff6d9' if s < 0 else 'ffb0d2')


for name in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    materials.clear()
    scene = bpy.context.scene
    {'garden': garden, 'pets': pets, 'reef': reef, 'hero': hero}[name]()
    bpy.ops.object.camera_add(location=(0, -15, 7.3))
    cam = scene.camera = bpy.context.object
    target = Vector((0, 0, -.42 if name == 'hero' else .36))
    cam.rotation_euler = (target-cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam.data.type, cam.data.ortho_scale = 'ORTHO', 4.7
    scene.world = bpy.data.worlds.new('Sky')
    scene.world.color = (.52, .68, .93)
    for loc, power, width, rgb in [((-4, -5, 8), 560, 4, (1, .93, .78)), ((4, -5, 3), 190, 4, (.97, .92, 1)),
                                   ((2, 3, 5), 800, 3, (.99, 1, .94))]:
        bpy.ops.object.light_add(type='AREA', location=loc)
        light = bpy.context.object
        light.data.energy, light.data.size, light.data.color = power, width, rgb
        light.rotation_euler = (target-light.location).to_track_quat('-Z', 'Y').to_euler()
    scene.render.engine = 'CYCLES'
    scene.cycles.samples, scene.cycles.use_denoising, scene.cycles.max_bounces = 24, True, 4
    scene.view_settings.view_transform = 'Standard'
    scene.render.film_transparent = True
    scene.render.resolution_x, scene.render.resolution_y = size, round(size*(.6 if name == 'hero' else .96))
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.render.image_settings.quality = 90
    scene.render.filepath = str(out / f'isle-{name}.webp')
    bpy.ops.render.render(write_still=True)
