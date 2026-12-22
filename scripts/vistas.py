"""Verifica la escena y genera dos perspectivas suplementarias del patio."""
import bpy
from pathlib import Path
from mathutils import Vector
dest=Path("entregas").resolve()
bpy.ops.wm.open_mainfile(filepath=str(dest/"Al-Faray-XIV.blend"))
sc=bpy.context.scene
print("Grupos con evidencia",sum('nivel' in o for o in sc.objects))
print("Texturas integradas",sum(bool(i.packed_file) for i in bpy.data.images))
assert all(i.packed_file for i in bpy.data.images if i.source=='FILE')
for name,eye,aim,focal in [('Galería',(-16.24,-10,1.62),(-11.1,7,2.76),20),('Crucero',(-12.2,0,1.67),(7.5,10,3.8),22)]:
 bpy.ops.object.camera_add(location=eye)
 cam=bpy.context.object
 cam.name=name
 cam.data.lens=focal
 cam.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
 sc.camera=cam
 sc.render.filepath=str(dest/(name+'.jpg'))
 bpy.ops.render.render(write_still=True)
