"""Export the three new companion rigs' editable surfaces using Blender 5.3.1.
Run PYTHONPATH=<bpy installation> python3.13 scripts/mythic_pets.py, or
blender -b --factory-startup --python scripts/mythic_pets.py.
Cages use game coordinates (Y up, +Z facing the viewer).
"""
from pathlib import Path
import sys
import bpy

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'scripts'))
from blender_mesh import meshes, sculpt

# Each section is (x, height, depth, horizontal radius, depth radius, twist).
cages = {
    'jade': [(0,-.14,.028,.037,.052,0),(0,-.105,.038,.125,.135,0),
             (0,-.05,.018,.172,.16,0),(0,.052,0,.164,.157,0),
             (0,.132,-.01,.113,.117,0),(0,.157,-.02,.033,.048,0)],
    'tide': [(0,-.126,0,.07,.072,0),(0,-.072,.02,.167,.158,0),
             (0,-.012,0,.217,.188,0),(0,.071,-.012,.183,.154,0),
             (0,.141,-.032,.071,.096,0),(0,.142,-.037,.026,.043,0)],
    'lynx': [(0,-.135,.022,.059,.065,0),(0,-.082,.014,.165,.139,0),
             (0,-.014,0,.211,.17,0),(0,.078,0,.186,.155,0),
             (0,.156,-.006,.094,.12,0),(0,.166,-.012,.038,.04,0)],
    'mane': [(0,-.015,0,.02,.025,0),(.01,.041,0,.054,.032,.24),
             (.046,.114,-.013,.069,.033,.44),(.088,.189,-.025,.041,.019,.9),
             (.07,.254,-.04,.004,.004,1.25)],
    'ribbon': [(0,0,0,.014,.014,0),(.062,.089,-.02,.068,.024,.18),
               (.146,.137,-.042,.066,.022,.67),(.194,.235,-.082,.047,.018,1.18),
               (.164,.334,-.076,.006,.005,1.54)],
    'horn': [(0,0,0,.043,.045,0),(.015,.057,.009,.041,.032,.3),
             (.01,.113,-.016,.031,.026,.6),(-.009,.157,.003,.016,.014,.9),
             (0,.218,.015,.002,.003,1.2)],
    'tuft': [(0,0,0,.081,.06,0),(.012,.064,.013,.077,.057,0),
             (.032,.132,.016,.044,.039,0),(.047,.177,.001,.022,.015,.2),
             (.081,.24,-.017,.002,.002,.7)],
    'quill': [(0,0,0,.017,.017,0),(.034,.062,.03,.066,.052,.16),
              (.077,.154,.04,.092,.068,.2),(.142,.256,-.018,.067,.053,.5),
              (.165,.312,-.075,.031,.03,1),(.149,.393,-.085,.004,.008,1.5)]
}
for name, rows in cages.items():
    for small in (True, False):
        sculpt(name + ('L' if small else ''), rows, 6 if small else 10, 1)
path = root / 'public/mythic-data.js'
with path.open('w') as out:
    out.write('// Blender '+bpy.app.version_string+' · scripts/mythic_pets.py\nexport const mythicData={\n')
    for name, (points, triangles) in meshes.items():
        out.write(f" {name}:['{points}','{triangles}'],\n")
    out.write('};\n')
print(bpy.app.version_string, len(meshes), 'surfaces', path.stat().st_size, 'bytes')
