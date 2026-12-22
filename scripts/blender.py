"""Escena reproducible con bpy 4.5 en Python 3.11. Desde la raíz del proyecto."""
from pathlib import Path
import math, random, bpy
from mathutils import Vector
from math import sin, cos, pi
dest = Path('entregas').resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(dest/'Al-Faray-XIV.glb'))
scene=bpy.context.scene
scene.name='Alcázar de Guadalajara · siglo XIV · hipótesis'
scene.unit_settings.system='METRIC'
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.cycles.max_bounces=5
scene.render.threads_mode='FIXED'
scene.render.threads=5
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=96
scene.render.filepath='//Patio-Cycles.jpg'
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.world=bpy.data.worlds.new('Luz de cielo')
scene.world.use_nodes=True
world=scene.world.node_tree
sky=world.nodes.new('ShaderNodeTexSky')
sky.sky_type='NISHITA'
sky.sun_disc=False
sky.sun_elevation=.81
sky.sun_rotation=1.0
sky.altitude=620
sky.air_density=1
sky.dust_density=1.65
world.links.new(sky.outputs[0],world.nodes.get('Background').inputs[0])
world.nodes.get('Background').inputs['Strength'].default_value=.32
bpy.ops.object.light_add(type='SUN',location=(22,-12,28))
sun=bpy.context.object
sun.name='Sol · posición ilustrativa'
sun.rotation_euler=Vector((-.9,.53,-1.05)).to_track_quat('-Z','Y').to_euler()
sun.data.energy=6
sun.data.angle=.045
sun.data.color=(1,.856,.71)
def camera(title,loc,target,lens):
 bpy.ops.object.camera_add(location=loc)
 cam=bpy.context.object
 cam.name=title
 cam.data.lens=lens
 cam.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
 return cam
scene.camera=camera('Patio · hacia la qubba',(1.35,-13.1,1.71),(-.72,17.4,4.14),20.5)
camera('Conjunto · sureste',(75,-102,81),(2,-2.4,1.2),28)
camera('Acceso en acodo',(-23,-54,3.2),(1,-32,5.2),23)
water=bpy.data.materials['pool']
tree=water.node_tree
node=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
for link in list(node.inputs['Base Color'].links):tree.links.remove(link)
node.inputs['Base Color'].default_value=(.025,.106,.084,1)
node.inputs['Roughness'].default_value=.075
node.inputs['Metallic'].default_value=.34
node.inputs['IOR'].default_value=1.335
tex=tree.nodes.new('ShaderNodeTexNoise')
tex.inputs['Scale'].default_value=4.8
tex.inputs['Detail'].default_value=3
bump=tree.nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value=.23
bump.inputs['Distance'].default_value=.025
coords=tree.nodes.new('ShaderNodeTexCoord')
tree.links.new(coords.outputs['Object'],tex.inputs['Vector'])
tree.links.new(tex.outputs['Fac'],bump.inputs['Height'])
tree.links.new(bump.outputs[0],node.inputs['Normal'])
# El jardín se separa de las mallas con ficha arqueológica.
garden=bpy.data.collections.new('Jardín interpretativo · E5')
scene.collection.children.link(garden)
rng=random.Random(220)
u=rng.uniform
def surface(name,verts,faces,col):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces)
 mesh.update()
 ob=bpy.data.objects.new(name,mesh)
 garden.objects.link(ob)
 mat=bpy.data.materials.new(name)
 mat.use_nodes=True
 mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*col,1)
 ob.data.materials.append(mat)
 return ob
leaves=[([],[]) for _ in range(5)]
trunks,facets=[],[]
def branch(a,b,r):
 a,b=Vector(a),Vector(b)
 z=(b-a).normalized()
 x=z.orthogonal().normalized()
 y=z.cross(x)
 k=len(trunks)
 for p,th in ((a,r),(b,r*.53)):
  for j in range(8):
   t=j*pi/4
   trunks.append(p+(x*cos(t)+y*sin(t))*th)
 for i in range(8):
  j=(i+1)%8
  facets.append((k+i,k+j,k+j+8,k+i+8))
def shrub(loc,dims,n,leaf=.083,light=0):
 x,y,z=loc
 w,d,h=dims
 for i in range(n):
  a=u(0,2*pi)
  f=u(-1,1)
  t=u(.16,1)**.333
  r=t*(1-f*f)**.5
  c=Vector((x+w*r*cos(a),y+d*r*sin(a),z+h*t*f))
  length=leaf*u(.67,1.24)
  vec=Vector((cos(a),sin(a),u(-.82,1.17)))*length
  side=Vector((sin(a),-cos(a),u(-.7,.7)))*length*.33
  idx=rng.choice([0,0,1,1,2])+light
  v,faces=leaves[idx]
  k=len(v)
  v.extend([c-vec*.36,c+side,c+vec,c-side])
  faces.append((k,k+1,k+2,k+3))
for i in [-1,1]:
 for j in [-1,1]:
  x,y=i*10.6,j*10.65
  branch((x,y,-.23),(x+.11,y,2.1),.115)
  for n in range(15):
   a=n*2.4
   r=u(.34,1.67)
   end=(x+r*cos(a),y+r*sin(a),4.3-r*.78+u(-.29,.29))
   branch((x+.08,y,u(1,1.91)),end,.05)
   shrub(end,(.8,.85,.82),1650,.108,1)
  y=j*4.9
  branch((x,y,-.2),(x,y,4.8),.115)
  for n in range(12):
   r=.61-.037*n
   shrub((x,y,.9+n*.385),(r,r,.61),1100,.095)
  for n in range(92):
   a,b=u(1.47,13.07),u(1.55,13.1)
   if a<7.13 and b<9.21:continue
   r=u(.2,.62)
   shrub((i*a,j*b,r*.47-.12),(r,r,r*.75),385,.079,rng.choice([1,2]))
surface('Troncos',trunks,facets,(.091,.045,.02))
for n,((v,f),c) in enumerate(zip(leaves,[(.017,.051,.011),(.036,.073,.018),(.064,.12,.02),(.12,.17,.029),(.19,.24,.051)])):
 surface('Follaje '+str(n+1),v,f,c)
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(dest/'Al-Faray-XIV.blend'),compress=True)
print('Escena guardada',flush=True)
bpy.ops.render.render(write_still=True)
