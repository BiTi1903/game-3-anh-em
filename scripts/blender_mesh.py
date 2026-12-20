"""Common editable loft cages and Blender mesh export."""
import base64
import math
import struct

import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
meshes = {}


def pack(values):
    return base64.b64encode(struct.pack("<%dh" % len(values), *values)).decode()


def sculpt(name, rows, segments=8, depth=1):
    vertices, faces = [], []
    for row, (x, y, z, rx, rz, twist) in enumerate(rows):
        for i in range(segments):
            a = math.tau * i / segments
            dx = rx * math.sin(a)
            dz = rz * math.cos(a)
            vertices.append((x + dx * math.cos(twist) + dz * math.sin(twist), y,
                             z + dz * math.cos(twist) - dx * math.sin(twist)))
            if row:
                j, k = (row-1)*segments + i, (row-1)*segments + (i+1) % segments
                faces.append((j, k, k+segments, j+segments))
    faces.append(tuple(reversed(range(segments))))
    faces.append(tuple(range(len(vertices)-segments, len(vertices))))
    cage = bpy.data.meshes.new(name)
    cage.from_pydata(vertices, [], faces)
    obj = bpy.data.objects.new(name, cage)
    bpy.context.collection.objects.link(obj)
    sub = obj.modifiers.new("Polish", 'SUBSURF')
    sub.levels = sub.render_levels = depth
    bpy.context.view_layer.update()
    model = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    model.calc_loop_triangles()
    coords = [round(axis * 24000) for v in model.vertices for axis in v.co]
    faces = [i for t in model.loop_triangles for i in t.vertices]
    meshes[name] = pack(coords), pack(faces)
