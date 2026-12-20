"""Original aquarium collection. Rebuild with blender -b --factory-startup -P scripts/reef.py."""
from pathlib import Path
from math import sin
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from blender_mesh import sculpt, meshes

# Belly, back and cheek profiles run from narrow tail root to upper lip.
# Export in the sculptor's vertical coordinate system. The game rotates
# the fish nose forward at load time, before binding the swimming skeleton.
profiles = [
    (.29,.202, .012,[.17,.19,.35,.70,.95,1,.91,.70,.42,.16]),  # clown
    (.42,.145,-.036,[.13,.22,.43,.79,1,.98,.83,.51,.25,.09]),
    (.46,.133,-.018,[.11,.14,.29,.62,.96,1,.85,.57,.30,.11]),
    (.22,.185,-.025,[.22,.31,.56,.78,.94,1,.90,.64,.36,.17]),
    (.28,.157, .042,[.15,.23,.42,.64,.88,1,.94,.73,.36,.11]),
    (.19,.155, .023,[.23,.34,.55,.71,.88,.96,1,.84,.49,.12]),
    (.45,.185, .016,[.21,.25,.44,.78,.98,1,.95,.73,.49,.21]),
    (.27,.148, .021,[.17,.35,.46,.62,.92,1,.89,.60,.32,.10]),
    (.41,.388,-.023,[.13,.21,.60,.90,.99,1,.95,.81,.57,.25]),
    (.123,.405, .012,[.14,.31,.48,.68,.90,1,.95,.86,.58,.32]),
    (.17,.148,-.021,[.25,.33,.51,.67,.89,.98,1,.84,.54,.23]),
    (.192,.184,.056,[.23,.43,.61,.80,.94,1,.95,.83,.64,.32]),
    (.305,.275,-.117,[.12,.21,.39,.58,.84,.98,1,.94,.74,.42]),
    (.183,.141,.058,[.19,.34,.48,.64,.85,.97,1,.93,.68,.29]),
    (.286,.182,.045,[.18,.28,.52,.79,.95,1,.90,.66,.48,.24]),
    (.305,.246,-.057,[.14,.23,.43,.64,.83,.98,1,.93,.71,.27]), # ice narwhal
    (.32,.195,-.012,[.13,.24,.47,.78,.95,1,.87,.76,.52,.32]),  # lionfish
    (.192,.157,.017,[.11,.17,.36,.53,.85,.99,1,.67,.33,.13]), # swordfish
    (.392,.249,.027,[.21,.29,.46,.75,.99,1,.96,.72,.42,.23]), # emerald emperor
    (.225,.171,.057,[.18,.37,.57,.71,.76,.96,1,.91,.71,.39])  # star dragon
]
for n,(h,w,lip,radii) in enumerate(profiles):
    # Full rib cage and jaw in both LODs. Rays retain their low wing root.
    if n not in (8,9):
        w *= 1.38 if n not in (12,15,18) else 1.17
        h *= 1.16 if h < .3 else 1.06
    rows=[]
    for j,(x,r) in enumerate(zip([-.62,-.52,-.39,-.235,-.07,.075,.213,.348,.475,.555],radii)):
        bend = sin((x+.61)*3.14)*(.057 if n in (11,13,19) else .021)
        back = -(bend+lip*max(0,(x-.34)/.22))
        # Sculpt a distinct forehead, shoulder and tail saddle on each species.
        crown = [.032,.14,.21,.06,.024,.03,.18,.12,-.034,-.02,.01,.052,.081,.092,.127,.10,.11,.03,.22,.094][n]
        ridge = max(0, 1-abs(j-5)/2.5)*crown
        waist = (1-.18*max(0, 1-abs(j-2)/1.8)) if n in (1,2,6,8,12) else 1
        # Wide cheek under the eye, raised lip and a tapered caudal peduncle.
        cheek=max(0,1-abs(j-7)/2.7)
        tail=max(0,1-abs(j-1)/1.8)
        rows.append((back-ridge*h*.56+.012*cheek,x,0,h*r*waist*(1+ridge+.09*cheek-.13*tail),
                     w*r**.83*waist*(1+.145*cheek-.17*tail),0))
        if j:
            prev=rows[-2]
            mid=tuple((a+b)*.5 for a,b in zip(prev,rows[-1]))
            rows.insert(-1,mid)
    rows.append((-lip,.592,0,.013,.022,0))
    sculpt('fish'+str(n),rows,12,1)
    sculpt('small'+str(n),rows[::2]+[rows[-1]],9,0)

# Sail, sickle, fan, and silk tail lobes. Their roots pivot independently.
pieces={
 'plume':[(0,0,0,.046,.022,0),(-.02,.24,.01,.147,.043,.09),(.037,.521,.06,.198,.027,.16),(.134,.725,.022,.103,.016,-.06),(.069,.963,-.047,.009,.006,-.47)],
 'horn':[(0,0,0,.16,.14,0),(.01,.154,0,.212,.121,.15),(.09,.34,0,.119,.071,.21),(.043,.656,0,.012,.016,.36)],
 'fluke':[(0,0,0,.047,.026,0),(-.058,.154,0,.232,.05,-.19),(-.018,.426,.019,.26,.036,.08),(.091,.661,.061,.17,.024,.29),(.232,.858,.012,.011,.009,.13)],
 'sail':[(0,0,0,.16,.052,0),(.04,.14,0,.25,.042,.08),(.21,.31,0,.12,.024,.12),(.45,.58,.02,.017,.007,.25)],
 'ribbon':[(0,0,0,.045,.038,0),(.04,.19,.02,.081,.027,.08),(.144,.4,.05,.1,.032,.36),(.21,.63,.018,.058,.017,-.25),(.128,.87,-.04,.009,.006,-.06)],
 'fan':[(0,0,0,.04,.042,0),(-.018,.12,0,.085,.045,.25),(-.015,.25,.014,.155,.02,.14),(.024,.41,0,.156,.015,.11),(.093,.47,0,.012,.007,0)],
 'blade':[(0,0,0,.025,.038,0),(-.083,.25,0,.076,.039,.36),(.062,.54,.043,.069,.023,-.82),(.16,.71,.016,.055,.028,-.53),(.118,.94,.013,.005,.008,.52)],
 'branch':[(0,0,0,.072,.066,0),(-.04,.19,.05,.057,.069,.3),(.013,.32,.017,.062,.054,-.5),(.085,.38,0,.04,.039,0),(.09,.54,-.02,.052,.049,.24),(.06,.61,0,.012,.014,0)],
 'shell':[(0,0,0,.025,.015,0),(0,.14,-.048,.042,.037,.04),(0,.38,-.068,.079,.052,.02),(0,.51,.017,.084,.036,.02),(0,.57,.029,.022,.014,.08)],
 'arch':[(0,0,0,.17,.16,0),(-.022,.16,-.008,.14,.15,.29),(.046,.5,.01,.113,.137,-.19),(.18,.67,.018,.128,.1,.64),(.36,.71,.014,.07,.117,0)],
 'gem':[(0,0,0,.105,.121,0),(-.01,.58,.008,.117,.116,.03),(.026,.83,.009,.01,.01,0)]
}
for key,rows in pieces.items():
    if key in ('fan','ribbon','plume','fluke','shell','blade','sail','branch'):
        # Curved leading edge and a broad ribbon catching the rim light.
        rows=[(x+.095*y*y,y,z+.075*sin(y*4),rx*(1+.19*sin(y*3)),rz,twist-.24*y)
              for x,y,z,rx,rz,twist in rows]
    sculpt(key,rows,8,0 if key=='gem' else 1)
    sculpt(key+'L',rows,6,0)
out=Path(__file__).resolve().parents[1]/'public'/'reef-data.js'
with out.open('w') as file:
    file.write('// Generated in Blender by scripts/reef.py. Positions and triangle indices, signed 16-bit LE.\nexport const reefData={\n')
    for name,(pts,idx) in meshes.items():
        file.write(" %s:['%s','%s'],\n" % (name,pts,idx))
    file.write('};\n')
