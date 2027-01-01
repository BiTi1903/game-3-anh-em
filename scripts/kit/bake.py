"""Lights a model once with Cycles and writes it as a .kit file for Unity.

The light of the sun, of the sky and of every lamp, and what walls throw at each other, goes into the
paint of the corners. On the phone that costs nothing. What moves with the eye (gloss, mirrors, the
shadow of the player) is added by unity/Assets/Resources/Kit/Kit.shader.

A .kit file, little-endian:
  'KIT2', corners u32, steps u32, middle xyz f32, radius f32
  for each step of detail: reach f32, triangles of the solid part u32, triangles of the leaves u32 (x3 indices)
  corners: place 3 x f32, normal 4 x s8, light 4 x u8, surface 4 x u8   (24 bytes)
  indices u32 of every step, one after the other
Axes are those of the game: y is up, the viewer looks along -z. Light is kept as (c/4)^(1/2.2), and the
fourth number says how open the place is to the sky.
"""
import ctypes as C
import os
from pathlib import Path
import struct

import bpy
import meshoptimizer as mo
import numpy as np

# The package does not say what this call takes, and a fraction needs to be told.
_u, _f, _n = C.POINTER(C.c_uint), C.POINTER(C.c_float), C.c_size_t
mo.simplifier.lib.meshopt_simplifyWithAttributes.argtypes = [_u, _u, _n, _f, _n, _n, _f, _n, _f, _n, C.POINTER(C.c_ubyte), _n, C.c_float, C.c_uint, _f]
mo.simplifier.lib.meshopt_simplifyWithAttributes.restype = _n
root = Path(__file__).resolve().parents[2]
OUT = Path(os.getenv('OUT', root/'unity/Assets/Resources/Kit'))
SAMPLES = int(os.getenv('SAMPLES', 192))
# The hour of the lobby: a low warm sun from the left behind the viewer, a violet sky.
SUN = dict(way=(.52, .62, -.66), ink=(1, .78, .55), power=3.5, soft=.06)
SKY = dict(top=(.36, .42, .95), side=(1.0, .62, .78), ground=(.42, .30, .52), power=.95)


def scene(sun=SUN, sky=SKY):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples, s.cycles.use_denoising, s.cycles.max_bounces, s.cycles.diffuse_bounces = SAMPLES, False, 4, 3
    s.render.threads_mode = 'AUTO'
    light = bpy.data.lights.new('Sun', 'SUN')
    light.energy, light.color, light.angle = sun['power'], sun['ink'], sun['soft']
    o = bpy.data.objects.new('Sun', light)
    from mathutils import Vector
    o.rotation_euler = Vector(sun['way']).to_track_quat('-Z', 'Y').to_euler()
    s.collection.objects.link(o)
    w = s.world = bpy.data.worlds.new('Sky')
    w.use_nodes = True
    t = w.node_tree
    at, sep, ramp = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeSeparateXYZ'), t.nodes.new('ShaderNodeValToRGB')
    move = t.nodes.new('ShaderNodeMath')
    move.operation = 'MULTIPLY_ADD'
    move.inputs[1].default_value = move.inputs[2].default_value = .5
    t.links.new(at.outputs['Generated'], sep.inputs[0])
    t.links.new(sep.outputs['Z'], move.inputs[0])
    t.links.new(move.outputs[0], ramp.inputs[0])
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = .42, (*sky['ground'], 1)
    e[1].position, e[1].color = 1, (*sky['top'], 1)
    mid = e.new(.54)
    mid.color = (*sky['side'], 1)
    back = t.nodes['Background']
    t.links.new(ramp.outputs[0], back.inputs[0])
    back.inputs[1].default_value = sky['power']


def body(p, n, c, s, f):
    data = bpy.data.meshes.new('Body')
    data.vertices.add(len(p))
    data.vertices.foreach_set('co', p.astype('f4').ravel())
    data.loops.add(len(f)*3)
    data.loops.foreach_set('vertex_index', f.astype('i4').ravel())
    data.polygons.add(len(f))
    data.polygons.foreach_set('loop_start', np.arange(len(f), dtype='i4')*3)
    data.update(calc_edges=True)
    for name, v in (('Paint', np.column_stack([c, np.ones(len(c))])), ('Surf', s), ('Bake', np.zeros((len(c), 4)))):
        data.color_attributes.new(name, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', v.astype('f4').ravel())
    data.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    data.normals_split_custom_set_from_vertices(n.tolist())
    mat = bpy.data.materials.new('Body')
    mat.use_nodes = True
    t = mat.node_tree
    t.nodes.clear()
    paint, surf, sep = t.nodes.new('ShaderNodeAttribute'), t.nodes.new('ShaderNodeAttribute'), t.nodes.new('ShaderNodeSeparateColor')
    paint.attribute_name, surf.attribute_name = 'Paint', 'Surf'
    diff, glow, add, end, power = (t.nodes.new('ShaderNode'+k) for k in ('BsdfDiffuse', 'Emission', 'AddShader', 'OutputMaterial', 'Math'))
    power.operation = 'MULTIPLY'
    power.inputs[1].default_value = 2.4
    t.links.new(surf.outputs['Color'], sep.inputs[0])
    t.links.new(sep.outputs['Blue'], power.inputs[0])
    t.links.new(paint.outputs['Color'], diff.inputs['Color'])
    t.links.new(paint.outputs['Color'], glow.inputs['Color'])
    t.links.new(power.outputs[0], glow.inputs['Strength'])
    for i, k in enumerate((diff, glow)):
        t.links.new(k.outputs[0], add.inputs[i])
    t.links.new(add.outputs[0], end.inputs[0])
    data.materials.append(mat)
    o = bpy.data.objects.new('Body', data)
    bpy.context.scene.collection.objects.link(o)
    return o


def light(o, kind):
    data = o.data
    data.color_attributes.active_color = data.color_attributes['Bake']
    data.color_attributes.render_color_index = data.color_attributes.find('Bake')
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    extra = dict(pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT', 'COLOR'}) if kind == 'COMBINED' else {}
    bpy.ops.object.bake(type=kind, target='VERTEX_COLORS', **extra)
    v = np.zeros(len(data.vertices)*4, 'f4')
    data.color_attributes['Bake'].data.foreach_get('color', v)
    return v.reshape(-1, 4)[:, :3].astype(float)


def weld(p, n, c, s, b, f):
    """Corners that are alike in every way are one."""
    key = np.column_stack([np.round(p, 4), np.round(n, 2), np.round(c, 3), np.round(s, 2)])
    _, first, back = np.unique(key, axis=0, return_index=True, return_inverse=True)
    f = back.ravel()[f]
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    area = np.linalg.norm(np.cross(p[first][f[:, 1]]-p[first][f[:, 0]], p[first][f[:, 2]]-p[first][f[:, 0]]), axis=1)
    return p[first], n[first], c[first], s[first], b[first], f[area > 1e-9]


def fewer(f, p, n, c, share):
    """The same corners with fewer triangles."""
    if share >= 1 or not len(f):
        return f
    src, out = f.astype('u4').ravel().copy(), np.zeros(f.size, 'u4')
    like = np.column_stack([n, c]).astype('f4').copy()
    k = mo.simplify_with_attributes(out, src, p.astype('f4').copy(), like, np.array([.3]*3+[.8]*3, 'f4'), vertex_lock=np.zeros(len(p), 'u1'), target_index_count=int(f.size*share)//3*3, target_error=.08)
    return out[:k].reshape(-1, 3)


def write(name, model, steps=((0, 1),), sun=SUN, sky=SKY, ground=None):
    """steps: (how far away from, share of the triangles). ground: a model that only gives shade and colour."""
    p, n, c, s, b, f = weld(*model.done())
    scene(sun, sky)
    o = body(b, n, c, s, f)
    if ground:
        q = weld(*ground.done())
        body(q[4], *q[1:4], q[5])
    bpy.context.scene.world.light_settings.distance = float(np.ptp(p, axis=0).max())*.12
    lit, open_ = light(o, 'COMBINED'), light(o, 'AO')[:, 0]
    # A corner that lies inside another piece sees nothing. It takes some light from its neighbours.
    dark = open_ < .02
    if dark.any():
        total, many = np.zeros_like(lit), np.zeros(len(lit))
        for a, b in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)):
            good = ~dark[f[:, b]]
            np.add.at(total, f[good, a], lit[f[good, b]])
            np.add.at(many, f[good, a], 1)
        fix = dark & (many > 0)
        lit[fix] = total[fix]/many[fix][:, None]*.55
    q, m3 = p[:, [0, 2, 1]]*(1, 1, -1), n[:, [0, 2, 1]]*(1, 1, -1)
    leaf = (s[f, 3].max(1) > 0)
    parts, head = [], b''
    for reach, share in steps:
        for part in (f[~leaf], f[leaf]):
            part = fewer(part, q, m3, lit, share)
            if len(part):
                src, out = part.astype('u4').ravel().copy(), np.zeros(part.size, 'u4')
                mo.optimize_vertex_cache(out, src, len(src), len(q))
                part = out.reshape(-1, 3)
            parts.append(part)
        head += struct.pack('<fII', reach, len(parts[-2]), len(parts[-1]))
    mid = (q.min(0)+q.max(0))/2
    blob = np.zeros(len(q), dtype=[('p', '<f4', 3), ('n', 'i1', 4), ('c', 'u1', 4), ('s', 'u1', 4)])
    blob['p'], blob['n'][:, :3] = q, np.round(m3*127)
    blob['c'][:, :3] = np.round(np.clip(lit/4, 0, 1)**(1/2.2)*255)
    blob['c'][:, 3], blob['s'] = np.round(np.clip(open_, 0, 1)*255), np.round(np.clip(s, 0, 1)*255)
    OUT.mkdir(parents=True, exist_ok=True)
    with open(OUT/(name+'.kit'), 'wb') as w:
        w.write(b'KIT2'+struct.pack('<II4f', len(q), len(steps), *mid, float(np.linalg.norm(q-mid, axis=1).max()))+head+blob.tobytes())
        for part in parts:
            w.write(part.astype('<u4').tobytes())
    print(f'KIT {name}: {len(q)} corners, triangles {[len(parts[i])+len(parts[i+1]) for i in range(0, len(parts), 2)]}, {(OUT/(name+".kit")).stat().st_size/1024:.0f} KB')
