"""The loading picture before Đảo Kỳ Bí, kept for reference. The game now uses
lobby_isles.py loading, so this one writes to art-source.
Blender 5.3.1. Run with blender -b -t 4 -P scripts/loading_island.py.
Set BLEND_OUT to save the editable scene in addition to the game artwork.
"""
import math as m
import os
from pathlib import Path
import random

import bpy
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rnd = random.Random(39)
materials = {}


def paint(obj, color):
    if color not in materials:
        mat = bpy.data.materials.new(color)
        shader = mat.node_tree.nodes.get("Principled BSDF")
        rgb = tuple((int(color[i:i+2], 16) / 255)**2.2 for i in (0, 2, 4)) + (1,)
        shader.inputs["Base Color"].default_value = rgb
        shader.inputs["Roughness"].default_value = .22 if color in (sun, gold) else .4
        mat.diffuse_color = rgb
        materials[color] = mat
    obj.data.materials.append(materials[color])
    for face in getattr(obj.data, "polygons", []):
        face.use_smooth = True
    return obj


def ball(name, p, scale, color):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, location=p)
    obj = bpy.context.object
    obj.name = name
    obj.scale = (scale,)*3 if isinstance(scale, (int, float)) else scale
    return paint(obj, color)


def ribbon(name, points, radius, color, caps=False):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    curve.bevel_resolution = 7
    curve.resolution_u = 14
    line = curve.splines.new('BEZIER')
    line.bezier_points.add(len(points)-1)
    for knot, point in zip(line.bezier_points, points):
        knot.co = point[:3]
        knot.radius = point[3] if len(point) > 3 else 1
        knot.handle_left_type = knot.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, curve)
    scene.collection.objects.link(obj)
    if caps:
        for p in (points[0], points[-1]):
            ball(name, p[:3], radius, color)
    return paint(obj, color)


def aim(obj, target):
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat("-Z", "Y").to_euler()


def star(x, y, z, radius):
    points = []
    for i in range(8):
        a = i*m.pi/4
        r = radius*(1 if i % 2 == 0 else .4)
        points.append((x + .81*r*m.cos(a), y + .26*r*m.sin(a), z + r*m.sin(a)))
    points.extend([(x, y-.37*radius, z), (x, y+.37*radius, z)])
    mesh = bpy.data.meshes.new("Star")
    mesh.from_pydata(points, [], [(8, i, (i+1)%8) for i in range(8)]
                     + [(9, (i+1)%8, i) for i in range(8)])
    obj = bpy.data.objects.new("Star", mesh)
    scene.collection.objects.link(obj)
    paint(obj, sun)
    bevel = obj.modifiers.new("Round edges", 'BEVEL')
    bevel.width, bevel.segments = .055*radius, 3


sun, gold, orange = 'ffce0b', 'ff9a05', 'e4530a'
leaves = ['97e724', '33c536', '04a965', 'c0f919']
for i in range(2):
    z = -.6 - i*.42
    ball("Earth", (0, 0, z), (1.82-i*.51, 1.44-i*.41, .59), 'a74922')
    for j in range(13):
        a = (j+.45*i)*2*m.pi/13
        ball("Cliff", ((1.48-i*.46)*m.cos(a), (1.15-i*.31)*m.sin(a), z),
             (.45, .42, rnd.uniform(.47, .73)), rnd.choice(['b25327','d4702a','ec8732','a44725']))
ball("Turf", (0, 0, -.12), (2.03, 1.59, .41), '81d717')
for j in range(22):
    a = j*2*m.pi/22
    ball("Turf", (1.71*m.cos(a), 1.32*m.sin(a), -.167), (.4, .35, rnd.uniform(.27, .44)),
         rnd.choice(['8cd411', 'a0e616', '83da1d']))
for j in range(9):
    a = (j-4)*.072
    ribbon("Falls", [(a, -.76, .18), (a+.06, -1.37, .097), (a+.15, -1.69, -.06),
                     (a+.17, -1.8, -.52), (a+.12, -1.83, -1.06)],
           .084, ['c1ffff','02d1ee','0f9fe9','86fcff','14eaff','07c5eb','15b5ff','54ecff','e0ffff'][j])
for j in range(17):
    ball("Spray", (.12+rnd.uniform(-.44,.44), -1.88+rnd.uniform(-.12,.1),
                   -1.02+rnd.uniform(-.11,.11)), rnd.uniform(.058,.156), 'c8fcff')
for side in (-1,1):
    for i in range(12):
        x, y = side*rnd.uniform(.96,1.61), rnd.uniform(-.58,.67)
        size = rnd.uniform(.17,.36)
        obj = ball("Shrub", (x,y,.24), (.155,.165,size), rnd.choice(leaves))
        obj.rotation_euler[1] = rnd.uniform(-1,1)
    for i in range(3):
        x, y = side*(.74+i*.382), -1.11+i*.23
        for j in range(5):
            a = j*2*m.pi/5
            ball("Petal", (x+.105*m.cos(a), y, .23+.108*m.sin(a)), .082,
                 ('ff65a9','fff6d9','ff5787')[i])
        ball("Pollen", (x,y-.065,.23), .078, sun)

for i in range(6):
    x, z = -1.01-.086*i+.005*i*i, .3+i*.18
    ball("Palm", (x, .03, z), (.151,.151,.17), ('b06126','df8628')[i%2])
for i in range(9):
    a = i*m.pi*2/9
    dx, dy = m.cos(a)*.81, m.sin(a)*.74
    h = .14 if i%2 else .37
    ribbon("Frond", [(-1.33,.03,1.28,.64), (-1.33+.48*dx,.03+.48*dy,1.34+h,1.07),
                     (-1.33+.85*dx,.03+.85*dy,1.27+h,.84), (-1.33+dx,.03+dy,1.05+h,.05)],
           .153, leaves[(i+1)%4])
for i in range(3):
    ball("Coconut", (-1.51+i*.165, -.18, 1.24-i%2*.112), .126, gold)

# The front of the candy follows a plane parallel to the camera.
hook = [(-.69,2.93),(-.46,3.23),(.13,3.36),(.71,3.18),(.9,2.79),
        (.71,2.4),(.2,2.09),(.08,1.82)]
for color, y, offset, r in [(orange,.15,-.178,.372),(gold,.05,-.081,.366),(sun,-.05,0,.322)]:
    ribbon("Mystery", [(x, (z-2.16)*.34+y, z+offset) for x,z in hook], r, color, True)
    ball("Dot", (.09,y-.36,.91+offset), (r*1.09,r,r*1.05), color)
ribbon("Glint", [(-.771,.005,3.041,.42),(-.6,.066,3.286,1),(-.25,.12,3.423,.25)], .061, 'fffde1')
star(.565, -.129, 3.34, .205)
for p in [(-1.65,.12,2.59,.255),(-1.31,.12,3.24,.152),(1.74,.06,2.07,.294),
          (1.41,.08,1.6,.12),(1.33,.21,3.36,.172),(-2.13,-.43,.33,.139)]:
    star(*p)
for side in (-1,1):
    for i in range(6):
        ball("Cloud", (side*(1.14+.237*i), .54, -1.3+.09*m.sin(i)), (.35,.33,.21+(.2 if i==3 else 0)), 'f4fcff')

bpy.ops.object.camera_add(location=(0,-15,6.1))
scene.camera = bpy.context.object
aim(scene.camera, (0,0,1))
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 5.97
scene.world = bpy.data.worlds.new('Sky')
scene.world.color = (.52,.68,.93)
for loc, power, size, rgb in [((-4,-5,8),610,4,(1,.93,.78)), ((4,-5,3),204,4,(.97,.92,1)),
                               ((2,3,5),950,3,(.99,1,.94))]:
    bpy.ops.object.light_add(type='AREA', location=loc)
    light = bpy.context.object
    light.data.energy, light.data.size, light.data.color = power,size,rgb
    aim(light, (0,0,1))
scene.render.engine = 'CYCLES'
scene.cycles.samples = 18
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.view_settings.view_transform = 'Standard'
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 768
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 95
if os.getenv('BLEND_OUT'):
    scene.render.filepath = '//loading-island.webp'
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(os.environ['BLEND_OUT']).resolve()), compress=True)
scene.render.filepath = str(Path(__file__).resolve().parents[1] / 'art-source/loading-island-old.webp')
bpy.ops.render.render(write_still=True)
