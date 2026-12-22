import * as T from 'three'
import {origin,walls} from './walls.js'

// S02 aporta el eje. Todas las dimensiones del alzado son parámetros E5 en metros.
export const pilot=walls.find(w=>w.id==='S02')
export const dimensions={height:8,min:6,max:11,width:2.4}
export function localAxis(center){
  return pilot.points.map(([e,s])=>[origin[0]+e-center[0],center[1]-origin[1]+s])
}

const dist=([x,z],[a,b])=>Math.hypot(a-x,b-z)
const along=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t]
const lerp=(a,b,t)=>a+(b-a)*t
const unit=(a,b)=>[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)]

// Cada cara usa coordenadas locales en metros. Las texturas se comparten con el Alcázar.
export function makeRampart(center,height,mats,walk){
  const axis=localAxis(center)
  const group=new T.Group()
  group.name='Calnuevas · hipótesis XIV'
  group.userData={level:'E5',axis:'S02',ends:['S01','E01'],walk}
  const batches=new Map()
  function quad(mat,a,b,c,d,light=1,u=0,v=0){
    if(!batches.has(mat))batches.set(mat,{xyz:[],uv:[],rgb:[],index:[]})
    const {xyz,uv,rgb,index}=batches.get(mat)
    const base=xyz.length/3, tile=mats[mat].userData.tile
    const length=(p,q)=>Math.hypot(...p.map((x,i)=>q[i]-x))
    const w=length(a,b),h=length(a,d)
    for(const p of [a,b,c,d]){
      xyz.push(...p)
      rgb.push(light,light,light)
    }
    uv.push(u/tile,v/tile,(u+w)/tile,v/tile,(u+w)/tile,(v+h)/tile,u/tile,(v+h)/tile)
    index.push(base,base+1,base+2)
    if(c!==d)index.push(base,base+2,base+3)
  }
  // p(u,v,h) recorre la fachada, avanza hacia el exterior y asciende.
  function block(p,x0,x1,z0,z1,y0,y1,mat,light=1){
    const a=p(x0,z1,y0),b=p(x1,z1,y0),c=p(x1,z1,y1),d=p(x0,z1,y1)
    const e=p(x0,z0,y0),f=p(x1,z0,y0),g=p(x1,z0,y1),h=p(x0,z0,y1)
    quad(mat,a,b,c,d,light,x0,y0)
    quad(mat,f,e,h,g,light,x0,y0)
    quad(mat,e,a,d,h,light*.86,z0,y0)
    quad(mat,b,f,g,c,light*.86,z0,y0)
    quad(mat,d,c,g,h,light,x0,z0)
    quad(mat,e,f,b,a,light*.65)
  }
  function parapet(p,len,y,outer){
    block(p,0,len,outer-.56,outer,y,y+.72,'stone')
    block(p,0,len,outer-.6,outer+.04,y+.72,y+.83,'ashlar')
    const count=Math.max(1,Math.round(len/2.1))
    for(let i=0;i<count;i++){
      const x=len*(i+.5)/count,w=.27*len/count
      block(p,x-w,x+w,outer-.54,outer,y+.83,y+1.86,'stone',.91+.08*Math.sin(i*31))
      block(p,x-w-.035,x+w+.035,outer-.58,outer+.04,y+1.86,y+2,'ashlar')
    }
  }

  // Empalmes a inglete para mantener el ancho de la plataforma en los quiebros.
  const dirs=axis.slice(1).map((b,i)=>unit(axis[i],b))
  const normals=axis.map((_,i)=>{
    const a=dirs[i-1]||dirs[0], b=dirs[i]||dirs.at(-1)
    const k=1+a[0]*b[0]+a[1]*b[1]
    return [-(a[1]+b[1])/k,(a[0]+b[0])/k]
  })
  const half=dimensions.width/2
  for(let i=0;i<dirs.length;i++){
    const a=axis[i],b=axis[i+1],len=dist(a,b)
    const from=i===0?4:0,to=i===dirs.length-1?len-4:len
    const point=x=>along(a,b,x/len)
    const steps=Math.ceil((to-from)/5)
    let prev=height(...point(from))
    for(let j=0;j<steps;j++){
      const x0=lerp(from,to,j/steps),x1=lerp(from,to,(j+1)/steps)
      const next=height(...point(x1))
      const p=(u,v,h)=>{
        const x=x0+u,[e,s]=point(x),[nx,nz]=along(normals[i],normals[i+1],x/len)
        return [e+v*nx,lerp(prev,next,u/(x1-x0))+h,s+v*nz]
      }
      const span=x1-x0
      block(p,0,span,-half,half,-2,walk,'stone')
      block(p,0,span,-half-.09,half+.09,-2.1,.75,'ashlar',.76)
      for(const y of [walk*.47,walk-.52]){
        block(p,0,span,-half-.035,half+.035,y,y+.2,'brick')
      }
      block(p,0,span,-half-.05,half+.05,walk-.2,walk+.02,'ashlar')
      block(p,0,span,-half,-half+.3,walk,walk+.44,'stone')
      parapet(p,span,walk,half)
      prev=next
    }
  }

  function frame([x,z],[dx,dz]){
    const ground=height(x,z)
    return (u,v,h)=>[x+dx*u-dz*v,ground+h,z+dz*u+dx*v]
  }
  function loophole(p,x,y,z){
    block(p,x-.22,x+.22,z,z+.05,y,y+1.27,'ashlar',.8)
    block(p,x-.076,x+.076,z+.05,z+.065,y+.07,y+1.19,'dark')
    block(p,x-.3,x+.3,z,z+.1,y-.08,y+.05,'brick')
  }
  // Torre en proa. La cubierta se cierra con un abanico de triángulos.
  function prow(p,x,top){
    const plan=[[-4.3,-3.3],[-4.3,4.7],[0,8.5],[4.3,4.7],[4.3,-3.3]]
    for(let i=0;i<plan.length;i++){
      const a=plan[i],b=plan[(i+1)%plan.length],len=dist(a,b)
      const [dx,dz]=unit(a,b)
      const face=(u,v,y)=>p(x+a[0]+dx*u-dz*v,a[1]+dz*u+dx*v,y)
      quad('stone',face(0,0,-3),face(len,0,-3),face(len,0,top),face(0,0,top),1,0,i)
      const middle=p(x,1,top)
      quad('ashlar',face(0,0,top),face(len,0,top),middle,middle,.78)
      block(face,0,len,-.1,.1,-3,.82,'ashlar',.7)
      for(const y of [top-4.1,top-.58])block(face,0,len,-.08,.06,y,y+.24,'brick')
      for(const u of [0,len-.43])block(face,u,u+.43,-.1,.07,.82,top,'ashlar',.92)
      loophole(face,len/2,top-3,0)
      parapet(face,len,top,0)
    }
  }
  const market=frame(axis[0],dirs[0])
  prow(market,0,walk+4)
  // Bejanque, E01. El vano atraviesa el cuerpo cuadrangular. La rosca y el
  // intradós se generan por dovelas, sin tapar la abertura con una cara plana.
  const gate=frame(axis.at(-1),dirs.at(-1))
  const top=walk+2.3,r=1.85,spring=2.85,depth=3.45
  for(const [x0,x1] of [[-4.35,-r],[r,4.35]]){
    block(gate,x0,x1,-depth,depth,-3,top,'stone')
    block(gate,x0,x1,-depth-.12,depth+.12,-3,.8,'ashlar',.82)
    block(gate,x0,x1,-depth-.09,depth+.09,spring-.22,spring,'brick')
    loophole(gate,(x0+x1)/2,top-2.85,depth)
  }
  const arc=(angle,z,radius)=>gate(radius*Math.cos(angle),z,spring+radius*Math.sin(angle))
  for(let j=0;j<25;j++){
    const a=j*Math.PI/25,b=(j+1)*Math.PI/25
    quad('brick',arc(a,depth,r),arc(b,depth,r),arc(b,-depth,r),arc(a,-depth,r),.55)
    for(const z of [-depth,depth]){
      const high=t=>gate(r*Math.cos(t),z,top)
      quad('stone',arc(a,z,r),arc(b,z,r),high(b),high(a),1,r*Math.cos(a),r*Math.sin(a))
      const front=z*1.025
      quad('brick',arc(a,front,r),arc(b,front,r),arc(b,front,r+.43),arc(a,front,r+.43),j%2?.96:.74)
      for(const rim of [r,r+.43])quad('brick',arc(a,z,rim),arc(b,z,rim),arc(b,front,rim),arc(a,front,rim))
    }
  }
  block(gate,-4.36,4.36,-depth-.06,depth+.06,top-.42,top,'ashlar')
  parapet((u,v,y)=>gate(u-4.35,v,y),8.7,top,depth)
  parapet((u,v,y)=>gate(4.35-u,-v,y),8.7,top,depth)
  parapet((u,v,y)=>gate(-4.35-v,u-depth+.55,y),2*depth-1.1,top,0)
  prow(gate,8.6,walk+5)

  for(const [key,batch] of batches){
    const geo=new T.BufferGeometry()
    for(const [name,array,size] of [['position',batch.xyz,3],['uv',batch.uv,2],['color',batch.rgb,3]]){
      geo.setAttribute(name,new T.Float32BufferAttribute(array,size))
    }
    geo.setIndex(batch.index)
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,mats[key])
    mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh)
  }
  return group
}
