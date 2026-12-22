import * as T from 'three'
import {origin,walls} from './walls.js'

// La planta reutiliza las fichas del mapa por siglos. Todas las dimensiones del alzado son parámetros E5 en metros.
export const pilot=walls.find(w=>w.id==='S02')
export const dimensions={height:8,min:6,max:11,width:2.5}
export function localAxis(center,id='S02'){
  return walls.find(item=>item.id===id).points.map(([e,s])=>[origin[0]+e-center[0],center[1]-origin[1]+s])
}

const dist=([x,z],[a,b])=>Math.hypot(a-x,b-z)
const along=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t]
const lerp=(a,b,t)=>a+(b-a)*t
const unit=(a,b)=>[(b[0]-a[0])/dist(a,b),(b[1]-a[1])/dist(a,b)]

// Tangente en sentido antihorario en la hoja. La normal derecha apunta al exterior.
// Las orientaciones son propuestas de encaje sobre la traza, no azimuts medidos.
export function gates(center){
  const south=localAxis(center)
  const at=id=>localAxis(center,id)[0]
  return {
    bejanque:{point:at('E01'),dir:unit(south.at(-2),south.at(-1))},
    market:{point:at('S01'),dir:unit(south[0],south[1])},
    feria:{point:at('O01'),dir:unit([0,0],[1,5])},
    postigo:{point:at('E04'),dir:unit([0,0],[-68,-74])},
    madrid:{point:at('N01'),dir:unit([0,0],[-7,7])}
  }
}
function offset({point:[x,z],dir:[dx,dz]},u){
  return [x+dx*u,z+dz*u]
}

export function routes(center){
  const {feria,market,postigo,madrid,bejanque}=gates(center)
  const line=id=>localAxis(center,id)
  // Los tramos cortos de encuentro también son conjeturales. Sin cierre
  // automático en las Bernardas o ante el palacio ni uso del recinto XV (N03).
  return {
    S02:line('S02'),
    E02:[offset(bejanque,12.5),...line('E02').slice(1)],
    E06:[...line('E06').reverse(),offset(postigo,-4)],
    E05:[offset(postigo,9.3),...line('E05').reverse().slice(1)],
    O02:[offset(madrid,10.6),...line('O02'),offset(feria,-4)],
    O03:[offset(feria,4),...line('O03').slice(0,-1),offset(market,-4)]
  }
}

// Cada cara usa coordenadas locales en metros. Las texturas se comparten con el Alcázar.
export function makeRampart(center,height,mats,walk,proposals=true){
  const access=gates(center)
  const lines=routes(center)
  const group=new T.Group()
  group.name='Cerca urbana de Guadalajara · hipótesis XIV'
  group.userData={level:'E5',walk,proposals,lines:proposals?Object.keys(lines):['S02']}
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
  function curtain(axis,pilotLine){
    const dirs=axis.slice(1).map((b,i)=>unit(axis[i],b))
    const normals=axis.map((_,i)=>{
      const a=dirs[i-1]||dirs[0], b=dirs[i]||dirs.at(-1)
      const k=1+a[0]*b[0]+a[1]*b[1]
      return [-(a[1]+b[1])/k,(a[0]+b[0])/k]
    })
    const half=dimensions.width/2
    for(let i=0;i<dirs.length;i++){
      const a=axis[i],b=axis[i+1],len=dist(a,b)
      const from=pilotLine && i===0?4:0,to=pilotLine && i===dirs.length-1?len-4:len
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
        block(p,0,span,-half,half,-4,walk,'stone')
        block(p,0,span,-half-.09,half+.09,-4.1,.75,'ashlar',.76)
        for(const y of [walk*.47,walk-.52]){
          block(p,0,span,-half-.035,half+.035,y,y+.2,'brick')
        }
        block(p,0,span,-half-.05,half+.05,walk-.2,walk+.02,'ashlar')
        block(p,0,span,-half,-half+.3,walk,walk+.44,'stone')
        parapet(p,span,walk,half)
        prev=next
      }
    }

  }
  for(const id of group.userData.lines)curtain(lines[id],id==='S02')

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
  // Dovelas, intradós y enjutas. El pasaje permanece abierto en toda su profundidad.
  function arch(p,half,depth,r,spring,top){
    for(const [x0,x1] of [[-half,-r],[r,half]]){
      block(p,x0,x1,-depth,depth,-6,top,'stone')
      block(p,x0,x1,-depth-.09,depth+.09,-6,.68,'ashlar',.8)
      block(p,x0,x1,-depth-.08,depth+.08,spring-.2,spring,'brick')
    }
    const arc=(angle,z,radius)=>p(radius*Math.cos(angle),z,spring+radius*Math.sin(angle))
    for(let j=0;j<25;j++){
      const a=j*Math.PI/25,b=(j+1)*Math.PI/25
      quad('brick',arc(a,depth,r),arc(b,depth,r),arc(b,-depth,r),arc(a,-depth,r),.55)
      for(const z of [-depth,depth]){
        const high=t=>p(r*Math.cos(t),z,top)
        quad('stone',arc(a,z,r),arc(b,z,r),high(b),high(a),1,r*Math.cos(a),r*Math.sin(a))
        const front=z+Math.sign(z)*.09
        quad('brick',arc(a,front,r),arc(b,front,r),arc(b,front,r+.39),arc(a,front,r+.39),j%2?.96:.74)
        for(const rim of [r,r+.39])quad('brick',arc(a,z,rim),arc(b,z,rim),arc(b,front,rim),arc(a,front,rim))
      }
    }
    block(p,-half,half,-depth-.05,depth+.05,top-.24,top,'ashlar')
  }

  function square(p,half,top){
    block(p,-half,half,-half,half,-8,top,'stone')
    block(p,-half-.14,half+.14,-half-.14,half+.14,-8,.75,'ashlar',.82)
    for(const sign of [-1,1]){
      const facade=(u,v,h)=>p(sign*(u-half),sign*(half+v),h)
      const side=(u,v,h)=>p(sign*(half+v),sign*(half-u),h)
      for(const face of [facade,side]){
        for(const x of [.24,2*half-.24])block(face,x-.24,x+.24,-.05,.08,.75,top,'ashlar')
        for(const y of [top-4.4,top-.55])block(face,0,2*half,0,.1,y,y+.24,'brick')
        for(const x of [half*.51,half*1.49])loophole(face,x,top-3.1,0)
        loophole(face,half,top-7.3,0)
        parapet(face,2*half,top,0)
      }
    }
  }

  // Torre en proa con entrada lateral, cámara y salida hacia la villa.
  // El sentido del giro y las luces de los arcos son hipótesis gráficas.
  function bentGate(p,side,top){
    const rear=(u,v,h)=>p(u,-3+v,h)
    arch(rear,4.3,.52,1.58,2.4,top)
    const lateral=(u,v,h)=>p(side*(3.86+v),3.29+u,h)
    arch(lateral,2.08,.46,1.36,2.4,top)
    block(p,side*3.85-.45,side*3.85+.45,-2.55,1.27,-6,top,'stone')
    block(p,-side*3.85-.45,-side*3.85+.45,-2.55,5.37,-6,top,'stone')
    block(p,-3.45,3.45,-2.55,5.37,top-4.2,top,'stone')
    const plan=[[-4.3,-3.52],[-4.3,5.37],[0,9.15],[4.3,5.37],[4.3,-3.52]]
    for(let i=0;i<plan.length;i++){
      const a=plan[i],b=plan[(i+1)%plan.length],len=dist(a,b)
      const [dx,dz]=unit(a,b)
      const face=(u,v,h)=>p(a[0]+dx*u-dz*v,a[1]+dz*u+dx*v,h)
      if(i===1||i===2){
        block(face,0,len,-.85,0,-6,top,'stone')
        block(face,0,len,-.9,.12,-6,.75,'ashlar',.82)
      }
      const mid=p(0,1,top)
      quad('ashlar',face(0,0,top),face(len,0,top),mid,mid,.85)
      for(const y of [top-4.05,top-.48])block(face,0,len,-.09,.12,y,y+.21,'brick')
      for(const x of [0,len-.43])block(face,x,x+.43,-.14,.11,-6,top,'ashlar',.93)
      loophole(face,len/2,top-3.1,.04)
      parapet(face,len,top,0)
    }
  }

  const here=({point,dir})=>frame(point,dir)
  const shifted=(p,x)=>(u,v,y)=>p(u+x,v,y)
  const bejanque=here(access.bejanque)
  arch(bejanque,4.35,3.45,1.85,2.85,walk+2.3)
  for(const sign of [-1,1]){
    loophole(bejanque,sign*3.1,walk-.55,3.45)
    parapet((u,v,h)=>bejanque(sign*(u-4.35),sign*v,h),8.7,walk+2.3,3.45)
  }
  parapet((u,v,h)=>bejanque(-4.35-v,u-2.9,h),5.8,walk+2.3,0)
  prow(bejanque,8.6,walk+5)

  bentGate(here(access.market),-1,walk+4)
  bentGate(here(access.feria),1,walk+3.4)

  // El Postigo se abre JUNTO a la torre cuadrada, no dentro de ella.
  const alamin=here(access.postigo)
  square(alamin,4.35,walk+7.6)
  arch(shifted(alamin,6.85),2.65,1.25,1.3,2.35,walk)
  parapet(shifted(alamin,4.2),5.3,walk,1.25)

  if(proposals){
    // Cubo de Santo Domingo. Láminas 3 y 4 de Pradillo y Martínez.
    // Se aproxima el diámetro y se ensaya su posición en el quiebro de O03.
    const corner=frame(lines.O03.at(-2),[1,0])
    const top=walk+1.6
    const n=24, radius=2.65
    for(let i=0;i<n;i++){
      const angle=(i+.5)*2*Math.PI/n
      const dx=Math.cos(angle),dz=Math.sin(angle)
      const len=2*radius*Math.sin(Math.PI/n)
      const face=(u,v,h)=>{
        const r=radius*Math.cos(Math.PI/n)+v
        return corner(dx*r+dz*(u-len/2),dz*r-dx*(u-len/2),h)
      }
      const mid=corner(0,0,top)
      quad('stone',face(0,0,-4),face(len,0,-4),face(len,0,top),face(0,0,top),1,i*len)
      quad('ashlar',face(0,0,top),face(len,0,top),mid,mid)
      for(const y of [top-3.3,top-.4])block(face,0,len,-.05,.05,y,y+.18,'brick')
      block(face,0,len,-.4,0,top,top+.73,'stone')
      if(i%3!==0)block(face,0,len,-.4,0,top+.73,top+1.75,'stone')
    }

    // Solo se representa un flanco. La excavación no restituye el vano del XIV.
    const north=here(access.madrid)
    arch(north,4.55,1.55,1.7,2.65,walk+.5)
    parapet(shifted(north,-4.55),9.1,walk+.5,1.55)
    square(shifted(north,7.6),3.4,walk+3.2)
  }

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
