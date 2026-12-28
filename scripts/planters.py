"""Blender 5.3.1 / bpy. One transparent sheet per terrace, styles across, ranks down."""
from math import cos, sin, pi
from pathlib import Path
from random import Random
import os
import bpy
import bmesh
from mathutils import Vector

output = Path(__file__).resolve().parents[1] / 'public' / 'art'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 10
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.quality = 86
scene.render.image_settings.color_mode = 'RGBA'
scene.render.resolution_x = scene.render.resolution_y = 4 * 184
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'Khronos PBR Neutral'
scene.world = bpy.data.worlds.new('Morning')
scene.world.color = (.69, .75, .89)

def aim(obj, xyz):
    obj.location = xyz
    obj.rotation_euler = (-Vector(xyz)).to_track_quat('-Z', 'Y').to_euler()

pitch, cell = .345, 2.16
bpy.ops.object.camera_add()
cam = scene.camera = bpy.context.object
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 4 * cell
aim(cam, (0, -20*cos(pitch), 20*sin(pitch)))
for pos, tint, power in [((-5,-6,9),(1,.87,.71),3.5), ((4,3,6),(1,.88,.77),4.2),
                         ((4,-4,2),(.71,.87,1),1.2)]:
    bpy.ops.object.light_add(type='SUN')
    lamp = bpy.context.object
    aim(lamp, pos)
    lamp.data.color = tint
    lamp.data.energy = power
    lamp.data.angle = .37

materials = {}
def color(key, hexcode=None):
    if key not in materials:
        mat = materials[key] = bpy.data.materials.new(key)
        bs = mat.node_tree.nodes['Principled BSDF']
        bs.inputs['Roughness'].default_value = .23 if key != 'soil' else .95
        bs.inputs['Metallic'].default_value = {'gold':.43,'silver':.35,'gilded':.12}.get(key,0)
    if hexcode:
        bs = materials[key].node_tree.nodes['Principled BSDF']
        bs.inputs['Base Color'].default_value = [pow(c/255, 2.2) for c in bytes.fromhex(hexcode)]+[1]
    return materials[key]

palette = [('ee7249','ffbc7d'), ('eb5483','ffb3c8'), ('e89222','ffcf65'),
           ('269eb9','79e1ed'), ('8751cc','c891ff')]
for key, value in {'clay':'ee7249','glaze':'ffbc7d','gold':'ffc243','milk':'fff1d1',
                   'soil':'42232a','rock':'885039','leaf':'39c293','bud':'b0ec52',
                   'eye':'341932','cheek':'ff647f','white':'ffffff','pink':'ff86bd',
                   'lilac':'8d5dda','silver':'dce8f6','gilded':'ffc02e','ice':'7fdcff','ruby':'ff3f78','sun':'ffe661'}.items():
    color(key,value)

meshes = {}
def mesh(name, maker):
    data = bpy.data.meshes.new(name)
    bm = bmesh.new()
    maker(bm)
    bm.to_mesh(data)
    bm.free()
    for face in data.polygons:
        face.use_smooth = True
    data.materials.append(color('milk'))
    meshes[name] = data

def lathe(name, profile):
    def build(bm):
        last = None
        for radius,z in profile:
            ring = [bm.verts.new((radius*cos(i*pi/32),radius*sin(i*pi/32),z)) for i in range(64)]
            if last:
                for i in range(64):
                    bm.faces.new([last[i-1], last[i], ring[i], ring[i-1]])
            last = ring
    mesh(name, build)

mesh('pearl', lambda bm:bmesh.ops.create_uvsphere(bm,u_segments=20,v_segments=12,radius=1))
lathe('bowl', [(.01,-.62),(.52,-.62),(.61,-.595),(.68,-.54),(.74,-.445),(.79,-.30),
               (.82,-.10),(.823,.04),(.802,.17),(.79,.36),(.734,.39),(.70,.20),(.02,.16)])
for name,r,z,w,h in [('lip',.811,.409,.102,.099),('foot',.603,-.608,.073,.063),
                     ('fillet',.797,.231,.027,.026),('edge',.863,.337,.026,.025)]:
    lathe(name,[(r+w*cos(j*pi/12),z+h*sin(j*pi/12)) for j in range(25)])

def part(shape, pos, mat, size=(1,1,1), tilt=0):
    obj = bpy.data.objects.new(shape, meshes[shape])
    scene.collection.objects.link(obj)
    obj.location = origin + Vector(pos)
    obj.scale = size
    obj.rotation_euler.y = tilt
    obj.material_slots[0].link = 'OBJECT'
    obj.material_slots[0].material = color(mat)

def bead(x,y,z,w,d,h,mat,tilt=0):
    part('pearl',(x,y,z),mat,(w,d,h),tilt)

def line(coords, thickness, mat):
    data = bpy.data.curves.new('Smile','CURVE')
    data.dimensions = '3D'
    data.bevel_depth = thickness
    data.bevel_resolution = 3
    stroke = data.splines.new('POLY')
    stroke.points.add(len(coords)-1)
    for pt,v in zip(stroke.points,coords):
        pt.co = (*v,1)
    data.materials.append(color(mat))
    obj = bpy.data.objects.new('Smile',data)
    obj.location = origin
    scene.collection.objects.link(obj)
    for end in (coords[0],coords[-1]):
        bead(*end,thickness,thickness,thickness,mat)

def posy(x,y,z,petal,r):
    for j in range(5):
        a = j*2*pi/5
        bead(x+r*.56*sin(a),y,z+r*.56*cos(a),r*.41,.048,r*.57,petal,a)
    bead(x,y-.047,z,.43*r,.049,.43*r,'gold')

def star(x,y,z,r,mat):
    for j in range(5):
        a = j*2*pi/5
        bead(x+r*.5*sin(a),y,z+r*.5*cos(a),r*.2,.045,r*.55,mat,a)
    bead(x,y-.02,z,r*.36,.05,r*.36,mat)

# Every rank changes the pot itself: silver bands with ice, golden ribs with
# rubies and stars, and last a pot all of gold with wings.
def vessel(style, rank):
    for shape,mat in [('bowl','gilded' if rank==3 else 'clay'),('lip',['milk','bud','pink','lilac'][style]),
                      ('foot',['glaze','silver','gold','gold'][rank]),('fillet',['glaze','silver','gold','gold'][rank])]:
        part(shape,(0,0,0),mat)
    if rank:
        part('edge',(0,0,0),'silver' if rank==1 else 'gold')
    bead(0,0,.35,.746,.746,.069,'soil')
    rng = Random(49)
    for j in range(15):
        a = j*2*pi/15
        r = rng.uniform(.30,.665)
        bead(r*sin(a),r*cos(a),.415-.052*r*r,.041,.059,.021,'rock' if j%3 else 'soil',a)
    # A soft inset face surrounded by the terrace's own glaze.
    bead(0,-.577,-.083,.632,.279,.395,'glaze')
    for side in (-1,1):
        x = side*.236
        if (style==1 and side==1) or style==2:
            line([(x+i*.018,-.842,-.049+.058*(1-(i/4)**2)) for i in range(-4,5)],.025,'eye')
        else:
            bead(x,-.836,-.01,.061,.035,.091,'eye')
            bead(x-.016,-.866,.024,.021,.012,.024,'white')
        bead(side*.383,-.792,-.123,.088,.031,.045,'cheek')
        if rank==3:
            for j in range(2):
                bead(side*(.856+j*.033),-.10,.018-j*.116,.096,.097,.183-j*.037,'milk',side*(.81+j*.33))
        if style==0:
            bead(side*.668,-.553,.136,.068,.067,.155,'leaf',side*.79)
            bead(side*.788,-.433,.083,.066,.057,.122,'bud',side*1.28)
        if style==1:
            bead(side*.628,-.506,.406,.144,.103,.219,'leaf',side*.79)
            bead(side*.65,-.586,.345,.067,.055,.156,'bud',side*1.02)
        if style==2:
            posy(side*.697,-.545,.218,'milk',.141)
        if style==3:
            for j in range(2):
                bead(side*.7,-.519,.134,.041,.053,.163-j*.041,'sun',j*pi/2)
    if style==0:
        posy(-.624,-.647,.244,'white',.132)
    line([(i*.014,-.856,-.134+.052*(i/6)**2) for i in range(-6,7)],.022,'eye')
    gem,band = ('ice','silver') if rank==1 else ('ruby','gold')
    if rank:
        # A belt of stones below the face.
        for j in range(-3,4):
            a = j*.29
            bead(.70*sin(a),-.70*cos(a),-.5,.07,.05,.07,band)
            bead(.715*sin(a),-.735*cos(a),-.5,.046,.045,.05,gem)
    if rank>=2:
        for a in (-1.02,1.02):
            line([(r*sin(a),-r*cos(a),z) for r,z in [(.70,-.53),(.775,-.42),(.825,-.28),(.85,-.08),(.85,.06),(.83,.2)]],.034,'gold')
        for x in (-.5,.5):
            star(x,-.80,.415,.17 if rank==2 else .2,'gold')
    if rank==3:
        star(0,-.90,.43,.3,'gold')
        bead(0,-.97,.43,.075,.04,.075,'ruby')

for rank in range(4):
    for style in range(4):
        y = (1.5-rank)*cell
        origin = Vector(((style-1.5)*cell,y*sin(pitch),y*cos(pitch)))
        vessel(style,rank)
for tier,(clay,glaze) in enumerate(palette):
    if os.getenv('TERRACE') not in (None,str(tier)):
        continue
    color('clay',clay)
    color('glaze',glaze)
    scene.render.filepath = str(output / f'planters-{tier}.webp')
    bpy.ops.render.render(write_still=True)
