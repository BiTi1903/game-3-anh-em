"""Photographs models of shapes.py in Cycles, for the pictures of the lobby. Nothing here runs in the game.

A Stage holds one Model for each kind of material, so a wall can be rough and a gem clear. Every corner
still brings its own paint and surface (gloss, metal, glow, sway).
"""
from contextlib import contextmanager
import math as m
import os

import bpy
from mathutils import Vector
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

from shapes import Model, unit
from bake import root

KINDS = 'clay', 'stone', 'rock', 'gem', 'water'


class Stage:
    def __init__(self):
        for k in KINDS:
            setattr(self, k, Model())

    @contextmanager
    def place(self, *at, **how):
        frames = [getattr(self, k).place(*at, **how) for k in KINDS]
        for f in frames:
            f.__enter__()
        yield self
        for f in frames:
            f.__exit__()


def material(kind):
    mat = bpy.data.materials.new(kind)
    mat.use_nodes = True
    t = mat.node_tree
    t.nodes.clear()

    def node(k, **v):
        n = t.nodes.new('ShaderNode'+k)
        for key, value in v.items():
            if key in n.inputs:
                n.inputs[key].default_value = value
            else:
                setattr(n, key, value)
        return n

    def wire(a, b):
        t.links.new(a, b)
    paint, surf, sep = node('Attribute', attribute_name='Paint'), node('Attribute', attribute_name='Surf'), node('SeparateColor')
    wire(surf.outputs['Color'], sep.inputs[0])
    gloss, metal, glow, sway = *sep.outputs, surf.outputs['Alpha']
    place = node('TexCoord').outputs['Object']
    body, end = node('BsdfPrincipled'), node('OutputMaterial')

    def math(op, a, b, c=None):
        n = node('Math', operation=op)
        for i, v in enumerate((a, b, c)):
            if v is not None:
                wire(v, n.inputs[i]) if hasattr(v, 'links') else setattr(n.inputs[i], 'default_value', v)
        return n.outputs[0]

    def noise(scale, detail=3, way=place):
        n = node('TexNoise', Scale=scale, Detail=detail)
        wire(way, n.inputs['Vector'])
        return n.outputs[0]
    # A little unevenness in every paint, more on stone.
    wide = {'clay': .10, 'stone': .30, 'rock': .42}.get(kind, 0)
    if wide:
        tone = node('MixRGB', blend_type='MULTIPLY', Fac=1)
        grey = node('CombineColor')
        v = math('MULTIPLY_ADD', noise(5 if kind != 'rock' else 3.4, 5), wide*2, 1-wide)
        for i in range(3):
            wire(v, grey.inputs[i])
        wire(paint.outputs['Color'], tone.inputs[1])
        wire(grey.outputs[0], tone.inputs[2])
        color = tone.outputs[0]
    else:
        color = paint.outputs['Color']
    wire(color, body.inputs['Base Color'])
    wire(color, body.inputs['Emission Color'])
    wire(metal, body.inputs['Metallic'])
    wire(math('MULTIPLY', glow, 2.1), body.inputs['Emission Strength'])
    wire(math('MULTIPLY_ADD', gloss, -.72, .84), body.inputs['Roughness'])
    if kind in ('stone', 'rock'):
        # Worn edges catch the light, the faces are a little rough.
        worn, rough = node('Bevel', samples=4, Radius=.03 if kind == 'rock' else .016), node('Bump', Strength=.34, Distance=.05)
        wire(math('ADD', noise(7, 6), noise(24, 3)), rough.inputs['Height'])
        wire(worn.outputs[0], rough.inputs['Normal'])
        wire(rough.outputs[0], body.inputs['Normal'])
    if kind == 'water':
        ripple = node('Bump', Strength=.5, Distance=.03)
        wire(noise(6, 2), ripple.inputs['Height'])
        wire(ripple.outputs[0], body.inputs['Normal'])
    if kind == 'gem':
        body.inputs['Coat Weight'].default_value = 1
        body.inputs['Coat Roughness'].default_value = .04
    out = body.outputs[0]
    if kind == 'clay':
        # Light falls through leaves.
        through, both = node('BsdfTranslucent'), node('MixShader')
        wire(color, through.inputs['Color'])
        wire(math('MULTIPLY', sway, .7), both.inputs[0])
        wire(out, both.inputs[1])
        wire(through.outputs[0], both.inputs[2])
        out = both.outputs[0]
        body.inputs['Subsurface Radius'].default_value = (.12, .06, .04)
        body.inputs['Subsurface Weight'].default_value = .12
    if kind == 'water':
        # The fourth number says how clear it is, so that a fall can run out into mist.
        clear, both = node('BsdfTransparent'), node('MixShader')
        wire(sway, both.inputs[0])
        wire(out, both.inputs[1])
        wire(clear.outputs[0], both.inputs[2])
        out = both.outputs[0]
    wire(out, end.inputs[0])
    return mat


def build(kind, model):
    p, n, c, s, _, f = model.done()
    # The front of a triangle is where its corners look.
    face = np.cross(p[f[:, 1]]-p[f[:, 0]], p[f[:, 2]]-p[f[:, 0]])
    back = (face*n[f].sum(1)).sum(1) < 0
    f[back] = f[back][:, ::-1]
    data = bpy.data.meshes.new(kind)
    data.vertices.add(len(p))
    data.vertices.foreach_set('co', p.astype('f4').ravel())
    data.loops.add(len(f)*3)
    data.loops.foreach_set('vertex_index', f.astype('i4').ravel())
    data.polygons.add(len(f))
    data.polygons.foreach_set('loop_start', np.arange(len(f), dtype='i4')*3)
    data.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    data.update(calc_edges=True)
    for name, v in (('Paint', np.column_stack([np.clip(c, 0, 1), np.ones(len(c))])), ('Surf', s)):
        data.color_attributes.new(name, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', v.astype('f4').ravel())
    data.normals_split_custom_set_from_vertices(n.tolist())
    data.materials.append(material(kind))
    o = bpy.data.objects.new(kind, data)
    bpy.context.scene.collection.objects.link(o)
    return p


def lamp(way, ink, power, soft):
    light = bpy.data.lights.new('Sun', 'SUN')
    light.energy, light.color, light.angle = power, ink, soft
    o = bpy.data.objects.new('Sun', light)
    o.rotation_euler = Vector(way).to_track_quat('Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)


def air():
    """The evening of the lobby: violet above, rose at the horizon, lilac thrown up from the clouds below."""
    w = bpy.context.scene.world = bpy.data.worlds.new('Sky')
    w.use_nodes = True
    t = w.node_tree
    at, sep, ramp, move = (t.nodes.new('ShaderNode'+k) for k in ('TexCoord', 'SeparateXYZ', 'ValToRGB', 'Math'))
    move.operation = 'MULTIPLY_ADD'
    move.inputs[1].default_value = move.inputs[2].default_value = .5
    t.links.new(at.outputs['Generated'], sep.inputs[0])
    t.links.new(sep.outputs['Z'], move.inputs[0])
    t.links.new(move.outputs[0], ramp.inputs[0])
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = .2, (.50, .40, .92, 1)
    e[1].position, e[1].color = 1, (.50, .62, 1, 1)
    e.new(.52).color = (1, .74, .86, 1)
    t.links.new(ramp.outputs[0], t.nodes['Background'].inputs[0])
    t.nodes['Background'].inputs[1].default_value = .92


def photograph(stage, file, size, quality, eye=17., lens=19.):
    """A square picture that the model fills from rim to rim. quality: (pixels drawn for one, samples)."""
    grain, samples = quality
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces, s.cycles.diffuse_bounces, s.cycles.transparent_max_bounces = samples, True, 6, 3, 12
    s.cycles.sample_clamp_indirect = 4
    s.render.film_transparent = True
    s.render.resolution_x = s.render.resolution_y = size*grain
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    s.view_settings.exposure = .1
    lamp((-.62, -.60, .80), (1, .86, .66), 4.3, .05)
    lamp((.75, .70, .55), (.72, .74, 1), 3.2, .2)
    lamp((.30, -.75, -.60), (.80, .66, 1), 2.2, .5)
    air()
    p = np.concatenate([build(k, getattr(stage, k)) for k in KINDS if getattr(stage, k).size])
    low, high = p.min(0), p.max(0)
    mid, far = (low+high)/2, 15.
    cam = bpy.data.cameras.new('Eye')
    o = bpy.data.objects.new('Eye', cam)
    s.collection.objects.link(o)
    s.camera = o
    e = m.radians(eye)
    look = Vector((0, -m.cos(e), m.sin(e)))
    o.location = Vector(mid)+look*far
    o.rotation_euler = look.to_track_quat('Z', 'Y').to_euler()
    bpy.context.view_layer.update()
    q = np.column_stack([p, np.ones(len(p))])@np.array(o.matrix_world.inverted()).T
    x, y = q[:, 0]/-q[:, 2], q[:, 1]/-q[:, 2]
    wide = max(np.ptp(x), np.ptp(y))*1.02
    cam.sensor_width, cam.lens = 36, 36/wide
    cam.shift_x = (x.max()+x.min())/2/wide
    # What is lower than it is wide stands on the lower edge.
    cam.shift_y = (y.min()+wide/2*.99)/wide if np.ptp(y) < np.ptp(x) else (y.max()+y.min())/2/wide
    raw = f'/tmp/{os.getpid()}.png'
    s.render.filepath = raw
    bpy.ops.render.render(write_still=True)
    photo = Image.open(raw).convert('RGBA')
    photo.load()
    # Once more with every light out: what still shines gets a halo.
    for light in [q for q in s.objects if q.type == 'LIGHT']:
        light.hide_render = True
    s.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    s.cycles.samples, s.cycles.max_bounces, s.view_settings.view_transform = 12, 0, 'Standard'
    s.render.resolution_percentage = 50
    bpy.ops.render.render(write_still=True)
    shine = np.asarray(Image.open(raw).convert('RGBA'), float)[..., :3]/255
    os.remove(raw)
    halo = np.zeros_like(shine)
    for part, much in ((.006, .30), (.018, .34), (.045, .30)):
        r = size*grain*.5*part*2
        halo += np.stack([np.asarray(Image.fromarray((shine[..., k]*255).astype('u1')).filter(ImageFilter.GaussianBlur(r)), float)/255 for k in range(3)], -1)*much
    halo = np.stack([np.asarray(Image.fromarray((np.clip(halo[..., k], 0, 1)*255).astype('u1')).resize(photo.size, Image.BICUBIC), float)/255 for k in range(3)], -1)
    d = np.asarray(photo, float)/255
    a = d[..., 3:]
    full = 1-(1-d[..., :3]*a)*(1-halo*.45)
    alpha = np.maximum(a, np.minimum(1, halo.max(-1, keepdims=True)*.45))
    rgb = np.where(alpha > 0, full/np.maximum(alpha, 1e-4), 0)
    out = Image.fromarray((np.clip(np.concatenate([rgb*alpha, alpha], -1), 0, 1)*255+.5).astype('u1'), 'RGBa').resize((size, size), Image.LANCZOS).convert('RGBA')
    # Small on a phone: a little more colour and depth.
    clear = out.getchannel('A')
    out = ImageEnhance.Contrast(ImageEnhance.Color(out.convert('RGB')).enhance(1.16)).enhance(1.07).convert('RGBA')
    out.putalpha(clear)
    out.save(file, quality=86, method=6, alpha_quality=90) if str(file).endswith('webp') else out.save(file)
    print('PICTURE', file, f'{os.path.getsize(file)/1024:.0f} KB')


__all__ = ['Stage', 'photograph', 'root', 'unit']
