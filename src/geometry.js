import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// La unidad interna es el metro. Cada frente tiene un eje X propio.
export function builder(materials, data, phase='XIV') {
  const root=new T.Group()
  let basis=new T.Matrix4(), current, seed=573
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function local(x,z,a,fn) {
    const prev=basis
    basis=prev.clone().multiply(new T.Matrix4().makeRotationY(-a).setPosition(x,0,z))
    fn()
    basis=prev
  }
  function line(a,b,fn) {
    const dx=b[0]-a[0],dz=b[1]-a[1]
    local((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(dz,dx),()=>fn(Math.hypot(dx,dz)))
  }
  function part(id,name,level,refs,note,fn) {
    const group=new T.Group(), prev=current
    const conjunto=phase+'-'+id.split('-')[0]
    id=phase+'-'+id
    group.name=id+' · '+name
    group.userData={id,conjunto,nombre:name,periodo:phase,incertidumbre:level==='E1'?'Media · solo las magnitudes citadas':level==='E2'?'Media en planta, alta en volumen':'Alta',nivel:level,criterio:note,
      fuentes:refs.split(' ').map(k=>data[k]),estado:'Provisional',unidades:'m'}
    current=new Map()
    fn()
    for(const [key,items] of current) {
      const geo=mergeGeometries(items)
      geo.pieces=items.map(g=>g.attributes.position.count)
      geo.computeBoundingBox()
      const m=new T.Mesh(geo,materials[key])
      m.name=id+'_'+key
      m.castShadow=m.receiveShadow=true
      group.add(m)
      items.forEach(g=>g.dispose())
    }
    group.userData.materiales_visuales=Array.from(current.keys())
    group.userData.tipo=name.split(' ')[0]
    group.userData.incertidumbre_volumetrica='Alta. Restitución de trabajo sin levantamiento de contraste.'
    const box=new T.Box3().setFromObject(group)
    group.userData.centro=box.getCenter(new T.Vector3()).toArray()
    group.userData.envolvente=box.getSize(new T.Vector3()).toArray()
    root.add(group)
    current=prev
  }
  // Coordenadas de textura en espacio local, con variación de tono por pieza.
  function add(key,shape,x,y,z,angle=0,mode='flat',tint=1) {
    const g=shape.index?shape.toNonIndexed():shape
    g.rotateX(angle)
    const {position:p,normal:n,uv}=g.attributes
    const scale=materials[key].userData.tile||3
    const c=new Float32Array(p.count*3)
    const offset=rand(),val=(.91+rand()*.09)*tint
    for(let i=0;i<p.count;i++){
      const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i)
      const side=Math.abs(n.getX(i))>.65,top=Math.abs(n.getY(i))>.65
      if(mode==='round'&&!top)uv.setXY(i,uv.getX(i)*6, Y/scale)
      else if(mode==='roof')uv.setXY(i,X/scale+offset,(-Z+Y*.35)/scale)
      else uv.setXY(i,(side?Z+z:X+x)/scale+offset,(top?-Z-z:Y+y)/scale)
      const a=Math.min(1,val)*(.73+.27*T.MathUtils.smoothstep(y+Y,-.5,2.4))
      c.set([a,a,a],i*3)
    }
    g.setAttribute('color',new T.BufferAttribute(c,3))
    g.translate(x,y,z).applyMatrix4(basis)
    if(!current.has(key))current.set(key,[])
    current.get(key).push(g)
  }
  const box=(key,x,y,z,w,h,d,shade=1)=>add(key,new T.BoxGeometry(w,h,d),x,y+h/2,z,0,'flat',shade)
  const cyl=(k,x,y,z,r,h,seg=24,rt=r)=>add(k,new T.CylinderGeometry(rt,r,h,seg),x,y+h/2,z,0,'round')
  function beam(k,a,b,w,depth=w) {
    const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),dir.clone().normalize())
    add(k,new T.BoxGeometry(dir.length(),w,depth).applyQuaternion(q),...a.map((v,i)=>(v+b[i])/2))
  }
  function face(k,pts,mode) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(2*pts.length),2))
    if(pts.length===4)g.setIndex([0,1,2,0,2,3])
    g.computeVertexNormals()
    add(k,g,0,0,0,0,mode)
  }
  function prism(k,points,d,x,y,z) {
    const s=new T.Shape(points.map(p=>new T.Vector2(...p)))
    add(k,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),x,y,z-d/2)
  }
  // Intradós perforado, con rosca diferenciada en cada cara.
  function arch(k,x,y,z,w,spring,cap,d,trim='brick',rise=w*.5,band=.23) {
    const arc=(r,i)=>[Math.cos(i*Math.PI/24)*(w/2+r),Math.sin(i*Math.PI/24)*(rise+r)]
    const points=Array.from({length:25},(_,i)=>arc(0,i))
    prism(k,[...points,[-w/2,cap-spring],[w/2,cap-spring]],d,x,y+spring,z)
    if(!trim)return
    for(const s of [-1,1]){
      const zz=z+s*(d/2+.03)
      prism(trim,[...points,...points.map((_,i)=>arc(band,24-i))],.075,x,y+spring,zz)
      if(w>1.8)prism('lime',[...points.map((_,i)=>arc(band, i)),...points.map((_,i)=>arc(band+.06,24-i))],.045,x,y+spring,zz+s*.036)
    }
  }
  function portal(k,x,z,y,w,h,d,top,trim='brick',door=false) {
    const rise=w*.47
    arch(k,x,y,z,w,h-rise,top-y,d,trim,rise,.29)
    for(const i of [-1,1]){
      box(trim,x+i*(w/2+.15),y,z,.3,h-rise,d+.13)
      box('ashlar',x+i*(w/2+.16),y+h-rise-.18,z,.46,.18,d+.24)
    }
    if(door){
      box('wood',x,y,z,w,h,.14,.56)
      for(const s of [-1,1]){
        for(let l=.44;l<h-.6;l+=.97)box('iron',x,y+l,z+s*.08,w,.085,.05)
        for(const a of [-1,1])box('wood',x+a*.07,y,z+s*.08,.1,h-.1,.08)
      }
    }
  }
  return {root,part,local,line,add,box,cyl,beam,face,arch,portal,rand}
}
