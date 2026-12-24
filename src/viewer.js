import {firstPalace} from './firstPalace'
import {remains} from './remains'
import {computeMikkTSpaceTangents} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Reflector } from 'three/addons/objects/Reflector.js'
import Papa from 'papaparse'
import raw from '../datos/evidencias.csv?raw'
import {palace} from './palace'
import {section} from './section.js'
import {materials,outdoors,skyDome} from './world'

const rows=Papa.parse(raw,{header:true,skipEmptyLines:true}).data
export const db=Object.fromEntries(rows.map(r=>[r.id,r]))
export const levels={E1:'#1c877f',E2:'#528cca',E3:'#ae81c9',E4:'#e3ae47',E5:'#ca6754'}
const views={
 '1565':[[63,22,-165],[0,6,-18],30],
 air:[[75,81,102],[2,1.2,2.4],39],
 pool:[[1.6,1.67,12.7],[-.65,3.8,-19],57],
 gate:[[-23,3.2,54],[1,5.2,32],49],
 valley:[[79,16,22],[25,4,-3],53],
 plan:[[0,168,4.01],[0,0,4],39],
 walk:[[0,1.65,12],[0,1.65,-4],66]
}
const V=T.Vector3
export function createViewer(host,notify,initial,startView='air',startPhase='XIV'){
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 const canvas=renderer.domElement
 canvas.tabIndex=0
 canvas.ariaLabel='Maqueta tridimensional del Alcázar Real. Arrastra para girar y usa la rueda para acercar.'
 host.append(canvas)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.09,930)
 scene.fog=new T.FogExp2(0xead8b8,.00235)
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.localClippingEnabled=true
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.04
 const controls=new OrbitControls(camera,canvas)
 controls.maxPolarAngle=Math.PI*.499
 controls.minDistance=.5;controls.maxDistance=580
 controls.screenSpacePanning=false
 controls.zoomToCursor=true
 const light=new T.DirectionalLight(0xffedce,3.55)
 light.castShadow=true
 Object.assign(light.shadow.camera,{left:-65,right:65,bottom:-65,top:65,near:.5,far:240})
 light.shadow.camera.updateProjectionMatrix()
 light.shadow.mapSize.set(3072,3072)
 light.shadow.bias=-.00015;light.shadow.normalBias=.027
 const ambient=new T.HemisphereLight(0xe4efff,0xe3bd9d,1.21)
 scene.add(light,ambient,skyDome())
 const manager=new T.LoadingManager()
 let error=false,dirty=true,stopped=false,walk=false,mode='air',cut=23,paint=false,measuring=false
 manager.onError=()=>error=true
 manager.onLoad=()=>{refresh();notify({loaded:true,error})}
 const mats=materials(manager)
 let phase=startPhase
 function generate(opts){
   if(phase==='XIII')return firstPalace(mats,db)
   if(phase==='Restos')return remains(mats,db,true)
   return palace(mats,db,opts)
 }
 let building=generate(initial)
 notify({parts:building.children.map(g=>g.userData)})
 const environment=outdoors(mats)
 function vegetation(){
   for(const obj of environment.children)if(obj.isInstancedMesh)obj.visible=phase==='XIV'
 }
 vegetation()
 scene.add(building,environment)
 const water=new Reflector(new T.PlaneGeometry(9.2,13.2),{textureWidth:1024,textureHeight:1024,multisample:0})
 water.material.fragmentShader=water.material.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 p=vUv.xy/vUv.w;
 float u=sin(p.x*231.+sin(p.y*81.))*sin(p.y*593.+sin(p.x*125.)*4.);
 vec4 base=texture2D(tDiffuse,p+vec2(.00091,.002)*u);`).replace('blendOverlay( base.rgb, color )','mix(vec3(.024,.135,.119),base.rgb*vec3(.66,.83,.76),.42)')
 water.rotation.x=-Math.PI/2;water.position.y=.046;scene.add(water)
 const original=new WeakMap(),palette={}
 const sections=new T.Group();scene.add(sections)
 const capMat=new T.MeshBasicMaterial({color:'#ecce99',side:T.DoubleSide,toneMapped:false})
 function updateSections(){
   sections.children.forEach(c=>c.geometry.dispose())
   sections.clear()
   if(cut===23)return
   for(const g of building.children){
     const pts=[]
     section(g,cut,(x,z,a,b,c,d,e,f)=>pts.push(x,cut,z,a,cut,b,c,cut,d,x,cut,z,c,cut,d,e,cut,f))
     if(!pts.length)continue
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
     geo.computeVertexNormals()
     const m=new T.Mesh(geo,paint?palette[g.userData.nivel]:capMat)
     m.userData=g.userData
     sections.add(m)
   }
 }
 const slice=new T.Plane(new V(0,-1,0),cut)
 for(const [k,col] of Object.entries(levels))palette[k]=new T.MeshStandardMaterial({color:col,side:T.DoubleSide})
 function refresh(){dirty=true;renderer.shadowMap.needsUpdate=true}
 function display(){
   notify({parts:building.children.map(g=>g.userData)})
   building.traverse(m=>{
     if(!m.isMesh)return
     if(!original.has(m))original.set(m,m.material)
     m.material=paint?palette[m.parent.userData.nivel]:original.get(m)
     m.material.clippingPlanes=cut<23?[slice]:[]
     m.material.clipShadows=true
   })
   updateSections()
   water.visible=phase==='XIV'&&!paint
   refresh()
 }
 function sun(a){
   light.position.set(Math.sin(a)*82,77,Math.cos(a)*82)
   refresh()
 }
 sun(.93)
 function resize(){
   const w=host.clientWidth,h=host.clientHeight
   const prior=camera.aspect
   camera.aspect=w/h
   renderer.setSize(w,h)
   camera.updateProjectionMatrix();dirty=true
   if(ready&&['air','plan','1565'].includes(mode)&&(prior<1.21||camera.aspect<1.21)&&Math.abs(prior-camera.aspect)>.07)view(mode,true)
 }
 let ready=false
 resize()
 const observer=new ResizeObserver(resize);observer.observe(host)
 const pressed=new Set()
 let yaw=0,pitch=0,start=null,drag=null,journey=null
 function view(id,instant=false){
   const [pos,at,fov]=views[id]
   mode=id;walk=id==='walk'
   const to=new V(...pos),goal=new V(...at)
   const field=id==='1565'?2*Math.atan(Math.tan(Math.PI/12)*Math.max(1,1.35/camera.aspect))*180/Math.PI:fov
   if(['air','plan'].includes(id))to.sub(goal).multiplyScalar(Math.max(1,(id==='air'?1.09:.93)/camera.aspect)).add(goal)
   controls.enabled=!walk
   yaw=0;pitch=0
   journey={from:camera.position.clone(),to,origin:controls.target.clone(),goal,start:performance.now(),fov:field,old:camera.fov}
   if(instant||walk||matchMedia('(prefers-reduced-motion: reduce)').matches){
     camera.position.copy(to);controls.target.copy(goal);camera.fov=field;camera.updateProjectionMatrix();camera.lookAt(goal);journey=null
     if(!walk)controls.update()
   }
   pressed.clear()
   if(walk)canvas.focus()
   dirty=true
 }
 function pose(){
   const eye=journey?.to||camera.position
   const goal=journey?.goal||controls.target
   return [...eye.toArray(),...goal.toArray(),journey?.fov||camera.fov]
 }
 function place(values,guided=false){
   journey=null
   if(guided){
     walk=true;mode='tour';controls.enabled=false
     pressed.clear()
   }
   camera.position.fromArray(values)
   controls.target.fromArray(values,3)
   camera.fov=values[6]
   camera.updateProjectionMatrix()
   camera.lookAt(controls.target)
   if(walk){
     const angles=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ')
     yaw=angles.y;pitch=angles.x
   }else controls.update()
   dirty=true
 }
 function guide(stop){
   const fov=camera.aspect<.82?84:66
   place([...stop.eye,...stop.target,fov],true)
 }
 view(startView,true);ready=true
 const draw=new T.Group();scene.add(draw)
 let points=[]
 function reset(){
   draw.children.forEach(c=>{c.geometry.dispose();c.material.dispose()});draw.clear();points=[];notify({distance:null});dirty=true
 }
 const ray=new T.Raycaster()
 function pick(e){
   const b=canvas.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera)
   const hit=ray.intersectObjects([building,sections],true).find(h=>h.point.y<=cut+.0001)
   if(!measuring){notify({picked:hit?.object.userData.nivel?hit.object.userData:hit?.object.parent.userData||null});return}
   if(!hit)return
   if(points.length===2)reset()
   points.push(hit.point)
   const m=new T.Mesh(new T.SphereGeometry(Math.min(.27,hit.distance*.006),10,10),new T.MeshBasicMaterial({color:0xffe082,depthTest:false}))
   m.position.copy(hit.point);m.renderOrder=10;draw.add(m)
   if(points.length===2){
     const line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xffdf85,depthTest:false}))
     line.renderOrder=10;draw.add(line)
     notify({distance:[points[0].distanceTo(points[1]),Math.abs(points[1].y-points[0].y)]})
   }
   dirty=true
 }
 const events=new AbortController()
 const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal})
 controls.addEventListener('change',()=>dirty=true)
 controls.addEventListener('start',()=>journey=null)
 listen(canvas,'pointerdown',e=>{
   start=drag=[e.clientX,e.clientY]
   if(walk)canvas.setPointerCapture(e.pointerId)
 })
 listen(canvas,'pointermove',e=>{
   if(walk&&drag){
     yaw-=(e.clientX-drag[0])*.004
     pitch=T.MathUtils.clamp(pitch-(e.clientY-drag[1])*.004,-1.47,1.47)
     drag=[e.clientX,e.clientY];dirty=true
   }
 })
 listen(canvas,'pointerup',e=>{
   if(mode!=='tour'&&start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<4&&e.button===0)pick(e)
   start=drag=null
 })
 listen(window,'blur',()=>pressed.clear())
 listen(window,'keydown',e=>{if(mode==='walk'&&!document.querySelector('dialog[open]')&&!['INPUT','BUTTON','SELECT'].includes(e.target.tagName)){pressed.add(e.code);if(e.code.startsWith('Arrow'))e.preventDefault()}})
 listen(window,'keyup',e=>pressed.delete(e.code))

 let prev=performance.now(),frame
 function tick(now){
   if(stopped)return
   frame=requestAnimationFrame(tick)
   const dt=Math.min(.06,(now-prev)*.001);prev=now
   if(journey){
     const j=journey,t=T.MathUtils.smoothstep(now-j.start,0,820)
     camera.position.lerpVectors(j.from,j.to,t);controls.target.lerpVectors(j.origin,j.goal,t)
     camera.fov=T.MathUtils.lerp(j.old,j.fov,t);camera.updateProjectionMatrix()
     controls.update()
     if(t>=1)journey=null
     dirty=true
   }
   if(walk&&(pressed.size||dirty)){
     camera.rotation.set(pitch,yaw,0,'YXZ')
     const k=(...s)=>s.some(a=>pressed.has(a))?1:0
     const move=new V(k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),k('KeyE')-k('KeyQ'),k('KeyS','ArrowDown')-k('KeyW','ArrowUp'))
     move.applyAxisAngle(new V(0,1,0),yaw)
     camera.position.addScaledVector(move.normalize(),dt*(k('ShiftLeft')?9:3.2))
     camera.position.y=Math.max(.4,camera.position.y)
     controls.target.copy(camera.position).add(camera.getWorldDirection(new V()).multiplyScalar(5))
     dirty=true
   }
   if(mode==='1565'&&(dirty||host.parentNode.querySelector('[data-anchor]:not([style])'))){
     camera.updateMatrixWorld()
     for(const pin of host.parentNode.querySelectorAll('[data-anchor]')){
       const p=new V(...pin.dataset.anchor.split(',').map(Number)).project(camera)
       pin.hidden=p.z>1||p.z< -1||Math.abs(p.x)>.98||Math.abs(p.y)>.96
       pin.style.left=(p.x+1)*50+'%'
       pin.style.top=(1-p.y)*50+'%'
     }
   }
   if(!dirty)return
   scene.fog.density=.00235*Math.min(1,1.3*camera.aspect)
   dirty=false
   const dir=camera.getWorldDirection(new V())
   if(mode==='tour'){
     const arrow=host.parentNode.querySelector('[data-look]')
     arrow?.setAttribute('transform','rotate('+T.MathUtils.radToDeg(Math.atan2(dir.x,-dir.z))+')')
   }
   const compass=host.parentNode.querySelector('#needle')
   if(compass)compass.style.transform='rotate('+Math.atan2(-dir.x,-dir.z)+'rad)'
   water.visible=phase==='XIV'&&!paint&&camera.position.y<35
   renderer.render(scene,camera)
 }
 tick(performance.now())
 async function exportModel(){
   const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js')
   const Mikk=await import('three/addons/libs/mikktspace.module.js')
   await Mikk.ready
   const clone=building.clone()
   clone.children.forEach((g,i)=>g.children.forEach((m,j)=>m.material=original.get(building.children[i].children[j])||building.children[i].children[j].material))
   clone.traverse(m=>{
     if(!m.isMesh)return
     m.geometry=m.geometry.clone()
     if(m.material.normalMap)computeMikkTSpaceTangents(m.geometry,Mikk)
     if(!m.material.map)m.geometry.deleteAttribute('uv')
   })
   const binary=await new GLTFExporter().parseAsync(clone,{binary:true,maxTextureSize:1024})
   const url=URL.createObjectURL(new Blob([binary],{type:'model/gltf-binary'}))
   const a=document.createElement('a');a.href=url;a.download='Al-Faray-'+clone.userData.periodo+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 return {view,sun,exportModel,guide,pose,place,
   key:(k,v)=>v?pressed.add(k):pressed.delete(k),
   measure:v=>{measuring=v;reset();canvas.style.cursor=v?'crosshair':'grab'},
   evidence:v=>{paint=v;display()},
   clip:v=>{cut=v;slice.constant=v;display()},
   remodel:(opts,next=phase)=>{
     phase=next;vegetation()
     scene.remove(building);building.traverse(c=>c.geometry?.dispose())
     building=generate(opts);scene.add(building);display();reset()
   },
   dispose(){
    stopped=true;cancelAnimationFrame(frame);events.abort();controls.dispose();observer.disconnect()
    scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose?.()})
    for(const m of Object.values(mats)){m.map?.dispose();m.normalMap?.dispose();m.dispose()}
    water.dispose();renderer.dispose();canvas.remove()
   }}
}
