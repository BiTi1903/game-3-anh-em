"""Run with Blender 5.3.1 (or its bpy module). No external textures needed.
Bake the map and nursery, leaving the live island to the game renderer.
"""
import bpy as B
from math import pi, sin, cos
from mathutils import Vector
from pathlib import Path
import random

output = Path(__file__).resolve().parents[1] / 'public' / 'art'
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene
s.render.engine='CYCLES'
s.cycles.samples=9
s.cycles.max_bounces=4
s.cycles.use_denoising=True
s.render.film_transparent=True
s.render.image_settings.file_format='WEBP'
s.render.image_settings.quality=94
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='Khronos PBR Neutral'
s.world=B.data.worlds.new("Skylight")
s.world.color=(.73,.80,.99)
s.render.resolution_percentage=100
B.ops.object.camera_add()
cam=s.camera=B.context.object
cam.data.type='ORTHO'
def look(obj,target):
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
for x,y,z,power,col in [(-4,-5,8,580,(1,.88,.7)),(3,4,5,670,(1,.91,.83)),(5,-4,2,220,(.66,.92,1))]:
    B.ops.object.light_add(type='AREA',location=(x,y,z))
    obj=B.context.object
    obj.data.energy=power
    obj.data.size=5
    obj.data.color=col
    look(obj,(0,0,0))
templates={}
mats={}
def shape(k,pos,scale,paint,rot=(0,0,0)):
    if paint not in mats:
        a=mats[paint]=B.data.materials.new(paint)
        a.diffuse_color=[(int(paint[j:j+2],16)/255)**2.2 for j in (0,2,4)]+[1]
        bsdf=a.node_tree.nodes.get('Principled BSDF') if a.node_tree else None
        if not bsdf:
            a.use_nodes=True
            bsdf=a.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value=a.diffuse_color
        bsdf.inputs['Roughness'].default_value=.45
    if k not in templates:
        if k=='orb':B.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=16)
        elif k=='ring':B.ops.mesh.primitive_torus_add(major_radius=1,minor_radius=.095,major_segments=44,minor_segments=10)
        elif k=='box':B.ops.mesh.primitive_cube_add()
        elif k=='gem':B.ops.mesh.primitive_ico_sphere_add(subdivisions=1)
        else:B.ops.mesh.primitive_cone_add(vertices=40,radius1=1,radius2=k,depth=2)
        src=B.context.object
        for f in src.data.polygons:
            f.use_smooth=k in ('orb','ring') or (k not in ('box','gem') and len(f.vertices)<=4)
        src.data.materials.append(mats[paint])
        templates[k]=src.data
        B.data.objects.remove(src,do_unlink=True)
    o=B.data.objects.new(str(k),templates[k])
    s.collection.objects.link(o)
    o.location=pos
    o.rotation_euler=rot
    o.scale=scale
    o.material_slots[0].link='OBJECT'
    o.material_slots[0].material=mats[paint]
    if k not in ('orb','gem','ring'):
        mod=o.modifiers.new('Soft edge','BEVEL')
        mod.width=.105
        mod.segments=3
    return o

def blob(x,y,z,r,col,ratio=1):
    return shape('orb',(x,y,z),(r,r,r*ratio),col)
def bake(name,w,h,size,z,angle=.48):
    s.render.resolution_x=w
    s.render.resolution_y=h
    s.render.filepath=str(output/(name+'.webp'))
    cam.data.ortho_scale=size
    cam.location=(0,-18*cos(angle),18*sin(angle)+z)
    look(cam,(0,0,z))
    B.ops.render.render(write_still=True)
    for o in list(s.objects):
        if o.type=='MESH':B.data.objects.remove(o,do_unlink=True)

cream='fff1bd'
gold='ffaf32'
leaf='31ac65'
teal='13867e'
pink='ff6794'
night='41339a'
brown='923f33'
themes=[
 ('99d950','3bb05b','985538','69c33d','f34e47'),
 ('ffe5a2','16bcae','147e97','20ab73','ff6f68'),
 ('ffb63d','dc6637','913836','f0472d','ad3548'),
 ('a698f6','7361ce','423780','8169e9','4143bb'),
 ('ffaece','ee759e','b85f8a','ff689a','e3456d'),
 ('dbffff','59c5ee','397dbc','2db8ca','3875d8')]
def flower(x,y,z,r,color):
    for j in range(5):
        a=j*1.257
        blob(x+cos(a)*r*.74,y+sin(a)*r*.42,z+sin(a)*r*.6,r*.57,color)
    blob(x,y-r*.48,z+r*.2,r*.54,gold)
def tree(x,y,z,r,i):
    shape(.64,(x,y,z+r*.55),(r*.15,r*.16,r*.63),brown)
    for j in range(3):
        a=j*2.09
        if i in (3,5):
            shape(.02,(x,y,z+r*(.65+j*.37)),(r*(.82-.12*j),r*(.82-.12*j),r*.64),[themes[i][3],themes[i][1],themes[i][0]][j])
        elif i==1:
            for d in (-1,1):
                shape('orb',(x+d*.32*r,y+.18*r*j,z+r*(1.3-.12*j)),(.52*r,.13*r,.14*r),leaf,(0,d*(.35*j-.25),.45*j))
                blob(x+.14*d*r,y-.1*r,z+r*.97,r*.155,brown)
        else:
            blob(x+cos(a)*r*.35,y+sin(a)*r*.24,z+r*(1+.19*j),r*(.56-.03*j),[themes[i][3],themes[i][3],themes[i][0]][j],1.07)
def base(i,wide=False):
    random.seed(i+1)
    top,edge,rock,_,roof=themes[i]
    ry=1.02 if wide else 2.05
    shape(1.32,(0,0,-.32),(1.99,ry*.73,.42),rock)
    shape(.97,(0,0,.05),(2.69,ry,.18),edge)
    shape(.98,(0,0,.23),(2.61,ry*.96,.11),top)
    for j in range(25):
        a=pi*(j+.5)/25
        x=2.49*cos(a)
        y=-ry*.91*sin(a)
        r=random.uniform(.13,.24)
        blob(x,y,.105,r,edge,1.1)
        if j%3==0:
            for k in range(3 if not wide else 2):
                blob(x+.04*k,y-.04,-.07-k*.145,.119-k*.02,edge)
        if j%2==0:
            flower(x,y-.12,.235,.084,random.choice([cream,pink,'ffcc59']))
    for side in [-1,1]:
        for j in range(4):
            x=side*(1.65+j*.16)
            tree(x,(.53-j*.18)*ry,.28,(.34 if wide else .82)*(1-.13*j),i)
            blob(x,-.28,.36,.22,edge)
    if wide:return
    for x in [-1,1]:
        for j in range(3):
            blob(x*(1.7-.13*j),-1.36,.28,.22,edge)
            flower(x*(1.7-.13*j),-1.42,.48,.13,[pink,cream,gold][j])
    for j in range(6):
        shape('orb',(.17*sin(j),-1.43+.31*j,.342),(.26,.135,.032),cream)
    if i==1:
        for x in (-.62,.62):
            for j in range(6):
                shape('orb',(x+.16*(j-2.5),-.19,.46),(.044,.23,.78),'ff8a74' if j%2 else cream,(0,(j-2.5)*.32,0))
        blob(0,-.4,.84,.49,'fff5f4')
    else:
        for k in ([-1,1,0] if i==3 else [0]):
            x=k*.76
            height=1.28 if not k else .75
            r=.81 if not k else .44
            shape(.91,(x,.48,.27+height*.5),(r,r,height*.5),cream)
            shape(.09,(x,.48,.68+height),(r*1.27,r*1.27,.56),roof)
            shape('ring',(x,.48,.29+height),(r*1.13,r*1.13,.59),gold)
            blob(x,.48,1.24+height,.105,gold)
            shape('orb',(x,.48-r,.55),(.24 if not k else .13,.09,.41),brown)
            for sign in (-1,1):
                blob(x+sign*r*.62,.48-r*.72,.32+height*.64,r*.14,teal)
        if i==0:
            for j in range(4):
                a=j*pi/2+.5
                shape('box',(.55*sin(a),-.47,1.42+.55*cos(a)),(.13,.07,.54),cream,(0,a,0))
            blob(0,-.55,1.42,.175,gold)
        if i==2:
            for j in range(8):
                a=j*pi/4
                blob(.33*cos(a),-.74,.58+.33*sin(a),.22,'ff791d')
        if i==3:
            shape('ring',(0,.72,1.55),(1.22,1.22,.34),gold,(pi/2,0,0))
for i in range(4):
    base(i)
    bake('haven-'+str(i),512,448,5.94,.64,.49)
for i,k in enumerate([0,4,2,5,3]):
    base(k,True)
    bake('grove-'+str(i),768,316,5.82,.125,.31)

def sprig(x,y,z,r,count=3,color=leaf):
    for i in range(count):
        a=(i-(count-1)*.5)*.62
        shape('orb',(x+r*.75*sin(a),y-.11*(i%2),z+r*.45*cos(a)),(r*.26,r*.17,r*.62),color,(0,a*1.45,0))
def crop(i):
    if i==0:
        shape(4.1,(0,0,-.29),(.086,.086,.64),'ff7c24',(0,.27,0))
        blob(.166,0,.29,.349,'ff7c24',.68)
        sprig(.16,.06,.42,.49,3)
        for j in range(3):
            shape('orb',(.14-j*.13,-.29+j*.062,.15-j*.22),(.097,.022,.029),'da5415',(0,.24,0))
    elif i in (1,12):
        paint='f32742' if i==1 else 'c63fbc'
        shape(2.6,(0,0,-.18),(.223,.223,.49),paint)
        blob(0,0,.32,.58,paint,.69)
        blob(0,0,-.62,.23,paint,.84)
        for j in range(7):
            a=2*pi*j/7
            shape('orb',(.32*sin(a),.32*cos(a),.62),(.15,.36,.079),leaf if i==1 else '5df4e9',(.43,0,-a))
        for j in range(4):
            for n in range(9):
                a=n*.698+j*.32
                r=.57-.079*j
                shape('orb',(r*cos(a),r*sin(a),.27-.225*j),(.04,.04,.065),cream)
        sprig(0,0,.68,.21)
    elif i in (2,7,9):
        col=['ff8716','ff303a','ff8e7b'][(2,7,9).index(i)]
        count=9 if i==2 else 3
        for n in range(count):
            a=n*2*pi/count
            blob(.34*cos(a),.34*sin(a),-.11,.41 if i==2 else .48,col,1.27)
        shape(.9,(0,0,.5),(.087,.087,.21),brown,(0,.29,0))
        sprig(.26,.05,.63,.31,2)
    elif i in (3,6):
        if i==3:
            for j in range(7):
                for n in range(9):
                    a=n*pi/4.5
                    r=.29-j**3*.00038
                    blob(r*sin(a),r*cos(a),-.56+.21*j,.132,gold if (n+j)%3 else 'ffdf55')
        else:
            shape(.83,(0,.01,-.15),(.05,.05,.76),'cf7e2b')
            for j in range(6):
                for side in (-1,1):
                    shape('orb',(.14*side,0,-.28+j*.18),(.115,.13,.21),gold if j%2 else 'ffd043',(0,side*.69,0))
        for d in (-1,1):
            shape('orb',(d*.34,-.28,-.41),(.19,.1,.62),leaf,(0,d*.47,0))
    elif i in (4,10):
        sprig(0,.15,.59,.39)
        for j in range(4):
            for k in range(4-j):
                x=(k-(3-j)*.5)*.387
                blob(x,-.08*sin(j*5+k),.36-j*.34,.26,'9b45de' if i==4 else '5550da')
                blob(x-.04,-.28,.44-j*.34,.046,'ffbaff' if i==4 else 'ace5ff')
    elif i==5 or i==14:
        blob(0,0,-.12,.57,'ff3681' if i==5 else 'fc5723',1.22)
        for j in range(3):
            for k in range(6):
                a=k*pi/3+j*.44
                r=.53-abs(j-1)*.115
                shape(.08,(r*sin(a),r*cos(a),-.42+j*.415),(.138,.145,.224),leaf if i==5 else gold,(-.68,0,-a))
        sprig(0,0,.57,.35)
    elif i==8:
        blob(0,0,0,.43,'813516')
        for j in range(12):
            a=j*pi/6
            shape('orb',(.58*sin(a),.02,.58*cos(a)),(.145,.144,.295),gold if j%2 else 'ffdc48',(0,a,0))
            blob(.27*sin(a),-.337,.27*cos(a),.045,'ad5623')
    else:
        for j in range(3):
            for n in range(8):
                a=n*pi/4+j*.3
                r=.52-.13*j
                shape('orb',(r*sin(a),r*cos(a),-.22+j*.19),(.206,.45,.19),('fff3e6' if j else 'ffb6ce') if i==11 else ('b9fbff' if j else '7971ff'),(.42+.4*j,0,-a))
        blob(0,0,.39,.208,gold)
for i in range(15):
    crop(i)
    bake('fruit-'+str(i),180,180,2.12,0,.37 if i in (11,13) else .165)
for i,col in enumerate(['ee704d','f383b0','f0a039','50bdeb','9275da']):
    shape(1.32,(0,0,-.1),(.585,.585,.51),col)
    shape('ring',(0,0,.41),(.767,.767,.9),cream)
    shape('ring',(0,0,-.48),(.625,.625,.57),gold)
    shape(1,(0,0,.395),(.735,.735,.022),'582a26')
    flower(0,-.72,-.04,.16,cream)
    for side in [-1,1]:
        shape('orb',(side*.29,-.65,-.06),(.079,.07,.164),'ffdb69',(0,side*.75,0))
    bake('ceramic-'+str(i),176,176,2.04,0,.33)
