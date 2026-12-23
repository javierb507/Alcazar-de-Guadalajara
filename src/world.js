import * as T from 'three'

export function materials(manager){
 const out={},loader=new T.TextureLoader(manager)
 function tex(name,color=false){
   const t=loader.load(import.meta.env.BASE_URL + 'maps/' + name+'.jpg')
   if(color){t.colorSpace=T.SRGBColorSpace;t.userData.mimeType='image/jpeg'}
   t.wrapS=t.wrapT=T.RepeatWrapping
   t.anisotropy=6
   return t
 }
 function mat(id,color,tile=1,map,normal=0){
   const m=out[id]=new T.MeshStandardMaterial({color,roughness:.89,vertexColors:true,side:T.DoubleSide})
   m.userData.tile=tile;m.name=id
   if(map)m.map=tex(map,true)
   if(normal){
    m.normalMap=tex(map+'_n')
    m.normalScale.setScalar(normal)
   }
   return m
 }
 mat('stone','#fffcf1',4.4,'medieval_wall_02',.85)
 mat('earth','#e0c599',5.1,'medieval_wall_01',.3)
 mat('lime','#fff9ec',4.5,'plastered_wall_02')
 mat('cap','#e1cbab',2.2,'plastered_wall_02')
 mat('ashlar','#f8e6ce',3.3,'sandstone_blocks_05',.61)
 mat('brick','#f4bf95',2,'medieval_red_brick',.55)
 mat('tile','#bfb49e',3.35,'clay_roof_tiles_02',.85)
 mat('wood','#9a6d4c',2.4,'medieval_wood',.66)
 mat('ridge','#a4512e')
 mat('floor','#fff8ef',2.45,'terracotta_floor_tiles',.28)
 mat('iron','#302b24');mat('dark','#261e17')
 mat('grass','#aeb45d',3,'leafy_grass')
 mat('pool','#357f79').roughness=.14
 mat('land','#eaeff4',20,'aerial_grass_rock',.48)
 mat('soil','#ecd3b1',18,'dirt_aerial_02')
 mat('fabric','#6acbc1',4.4,'medieval_wall_02').emissive.set(0x205855)
 mat('modern','#609afe')
 mat('missing','#ff883d')
 return out
}
export function outdoors(mats){
 const group=new T.Group()
 let seed=942
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const ease=T.MathUtils.smoothstep
 function height(x,z){
   const dist=Math.max(Math.abs(x)-34,Math.abs(z)-44)
   const roll= Math.sin(.035*x+z*.016)*5+3*Math.sin(z*.09)+Math.sin(z*.21+x*.18)*.77
   const outer=ease(dist,23,200)
   const side=x-32-.137*z
   const valley=ease(side,-6,10)*(1-ease(side,24,76))
   return -.26-10*valley+ease(dist,4,50)*roll+outer*(14+12*Math.sin(z*.026+x*.014)+6*Math.sin(x*.054))+
     ease(dist,1,16)*(.075*Math.sin(.82*x+.19*z)+.115*Math.sin(z*.62))+ease(dist,90,430)*38
 }
 const ground=new T.PlaneGeometry(840,840,380,380).rotateX(-Math.PI/2)
 const {position:p,uv}=ground.attributes
 const colors=[]
 for(let i=0;i<p.count;i++){
   let x=p.getX(i),z=p.getZ(i)
   const compact=v=>v*.19+v*Math.abs(v)*.81/420
   x=compact(x);z=compact(z)
   const y=height(x,z)
   p.setXYZ(i,x,y,z)
   uv.setXY(i,x/29,z/29)
   const open=Math.max(Math.abs(x)-32,Math.abs(z)-39)
   const v=.88+.16*Math.sin(.167*x+z*.23)+.1*Math.sin(.34*x-.65*z)+rnd()*.085
   const sun=ease(open,0,9)
   colors.push(v*(1.3+.32*sun),v*(1.15+.18*sun),v*(.96+.05*sun))
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals()
 // Mezcla de tierra y herbazal sin repetir un patrón a escala de paisaje.
 mats.land.onBeforeCompile=shader=>{
   shader.uniforms.dry={value:mats.soil.map}
   shader.fragmentShader='uniform sampler2D dry;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 p = vMapUv*29.;
    float d=max(abs(p.x)-33.,abs(p.y)-37.);
    float lane=abs(p.x+41.+sin(p.y*.062)*1.8);
    float gate=length((p-vec2(-10.,35.))*vec2(.45,1.));
    float path=min(min(lane,gate),abs(p.y-49.+sin(p.x*.095)*2.));
    vec3 soil=texture2D(dry,vMapUv*1.5).rgb;
    vec3 grass=texture2D(map,vMapUv).rgb;
    float patchValue=texture2D(dry,vMapUv*.33).r;
    float a=smoothstep(.08,.57,patchValue+.12*sin(p.x*.11+p.y*.23));
    a=max(a,1.-smoothstep(1.,5.,d));
    a=max(a,1.-smoothstep(2.,6.,path+grass.r*3.));
    diffuseColor.rgb*=mix(grass*vec3(.75,.74,.7),soil*vec3(1.,1.,.96),a);
   `)
 }
 const land=new T.Mesh(ground,mats.land)
 land.receiveShadow=true;group.add(land)
 // Siluetas de follaje generadas con ramillas y hojas, recortadas por alfa.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 for(let j=0;j<124;j++){
   const a=rnd()*Math.PI*2,r=Math.sqrt(rnd())*104
   const x=128+Math.cos(a)*r,y=128+Math.sin(a)*r
   for(let i=0;i<9;i++){
    const g=130+rnd()*116
    ctx.fillStyle='rgb('+g+','+g+','+g+')'
    ctx.beginPath();ctx.ellipse(x+rnd()*27-14,y+rnd()*27-14,rnd()*4.4+1.6,2.1,rnd()*3,0,7);ctx.fill()
   }
 }
 const leaves=new T.CanvasTexture(canvas)
 const leafMat=new T.MeshLambertMaterial({map:leaves,alphaTest:.47,side:T.DoubleSide})
 const treeBark=new T.MeshLambertMaterial({color:0x58402c})
 const clouds=[],branches=[],flowers=[]
 const dummy=new T.Object3D()
 function inst(arr,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
   dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix()
   arr.push([dummy.matrix.clone(),new T.Color(c)])
 }
 function foliage(x,y,z,r,h,color,detail){
   for(let j=0;j<detail;j++){
     const a=rnd()*Math.PI*2,b=rnd()*2-1
     const f=Math.sqrt(1-b*b)*r
     const tint=new T.Color(color).multiplyScalar((.81+.35*b)*(.8+rnd()*.47))
     inst(clouds,x+Math.cos(a)*f*.54,y+b*h*.48,z+Math.sin(a)*f*.54,r*1.42,h*1.5,1,tint,rnd()*6,(rnd()-.5)*1.55)
   }
 }
 function tree(x,z,sz,y,slim=false,garden=false){
    const c=slim?0x43582b:[0x73803c,0x697739,0x788148,0x555f2a,0x455b2c][Math.floor(rnd()*5)]
    inst(branches,x,y+sz*.29,z,sz*.026,sz*.6,sz*.026,0xffffff)
    if(slim){for(let j=0;j<5;j++)foliage(x,y+sz*(.26+j*.158),z,sz*(.158-j*.019),sz*.194,c,11)}
    else {
     const dense=Math.hypot(x,z)<105
     for(let i=0;i<(dense?6:2);i++){
       const a=i*2.39,b=i===0?0:sz*(.14+rnd()*.14)
       const h=sz*(.83-b/sz*.74+rnd()*.12)
       const dx=Math.cos(a)*b,dz=Math.sin(a)*b
       if(dense)inst(branches,x+dx*.49,y+h*.68,z+dz*.49,sz*.014,h*.65,sz*.014,0xffffff,-a,0,-Math.atan2(b,h*.58))
       foliage(x+dx,y+h,z+dz,sz*(dense?.266:.42),sz*.24,c,dense?12:6)
     }
    }
 }
 for(let i=0;i<870;i++){
   const x=rnd()*540-270,z=rnd()*540-270
   if(Math.abs(x)<44&&Math.abs(z)<56)continue
   if(Math.abs(x+41)<5||Math.abs(z-49)<5)continue
   tree(x,z,3+rnd()*9,height(x,z),rnd()<.13)
 }
 for(let i=0;i<100;i++){
   const a=rnd()*6.28,rad=57+rnd()*41
   const x=Math.cos(a)*rad,z=Math.sin(a)*rad
   if(Math.abs(x+41)<4||Math.abs(z-49)<5||Math.abs(x)<45&&Math.abs(z)<54)continue
   tree(x,z,3+rnd()*6,height(x,z),rnd()<.2)
 }
 for(let i=0;i<760;i++){
    const x=rnd()*210-105,z=rnd()*210-105
    if(Math.abs(x)<39&&Math.abs(z)<46||Math.abs(x+41)<3||Math.abs(z-49)<4)continue
    const s=.24+rnd()**2*1.4
    foliage(x,height(x,z)+s*.28,z,s,s*.62,0x85803a,5)
 }
 for(const i of [-1,1])for(const j of [-1,1]){
    tree(i*10.6,j*10.65,4.8,-.25,false,true)
    tree(i*10.6,j*4.9,5.2,-.25,true,true)
    for(let n=0;n<65;n++){
      const x=1.6+rnd()*11.26,z=1.68+rnd()*11.22
      if(x<7.2&&z<9.21)continue
      const size=.18+rnd()*.57
      const shade=[0x697731,0x657040,0x7f8738,0x355425][n%4]
      foliage(i*x,size*.45-.15,j*z,.36+size,size,shade,10)
      if(n%4===0){
        for(let q=0;q<7;q++){
          inst(flowers,i*x+rnd()*.52-.26,size*(.85+rnd()*.32)-.14,j*z+rnd()*.52-.26,.052,.04,.05,n%8?0xd89a46:0xf9eac3)
        }
      }
    }
 }
 for(const [list,geo,mat] of [[flowers,new T.IcosahedronGeometry(1),new T.MeshLambertMaterial()],[clouds,new T.PlaneGeometry(),leafMat],[branches,new T.CylinderGeometry(.6,1,1,6),treeBark]]){
    const mesh=new T.InstancedMesh(geo,mat,list.length)
    list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
    mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh)
 }
 return group
}

export function skyDome(){
 return new T.Mesh(new T.SphereGeometry(680,32,18),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 dir;
   void main(){
    float h=clamp(normalize(dir).y,0.,1.);
    vec3 sky=mix(vec3(.94,.84,.71),vec3(.17,.43,.75),pow(h,.55));
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 }))
}
