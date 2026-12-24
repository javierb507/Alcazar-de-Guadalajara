import {remains,survey} from './remains'
import {fits} from './registration'
import * as T from 'three'
import proj4 from 'proj4'
import {MapControls} from 'three/addons/controls/MapControls.js'
import {materials} from './world'
import {palace} from './palace'
import {origin} from './walls'
import {makeRampart,gates,routes} from './rampart'

const V = T.Vector3
const utm = proj4('+proj=utm +zone=30 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
const townMode=mode=>mode==='walls'||mode==='rampart'
const locations = {
  walls: [300,398,1650,0,32],
  south: [470,687,761,0,38],
  east: [600,342,814,0,38],
  west: [-14,290,910,0,38],
  north: [-65,-75,735,0,38],
  site: [0, 0, 228, 39, 38],
  center: [20, 155, 890, 25, 43],
  valley: [85, -75, 531, 118, 56],
  river: [-330, -205, 1820, -36, 41]
}
const rad = T.MathUtils.degToRad
const clamp = T.MathUtils.clamp

async function load(url, signal) {
  const response = await fetch(import.meta.env.BASE_URL + 'geo/' + url, {signal})
  if (!response.ok) throw new Error(url)
  if (url.endsWith('.json')) return response.json()
  return new Int16Array(await response.arrayBuffer())
}

// El eje Z de la escena apunta al sur. El fichero empieza por la esquina NO.
function elevation(data, heights) {
  const count = data.radius * 2 / data.step + 1
  const index = x => clamp((data.radius+x)/data.step, 0, count-1.00001)
  return (x,z) => {
    const col = index(x), row = index(z)
    const i = Math.floor(row)*count + Math.floor(col)
    const interpolate = k => T.MathUtils.lerp(heights[k], heights[k+1], col%1)
    return T.MathUtils.lerp(interpolate(i), interpolate(i+count), row%1)/10
  }
}

function terrain(data, height, surface) {
  // La malla pasa de 5 a 15 m en la periferia, con vértices compartidos.
  const axis = []
  for (let x=0; x<data.radius; x+=x<510?5:15) axis.push(x)
  // El casco se extiende hacia el SE. Mantener allí la resolución del MDT.
  const positive=[]
  for(let x=0;x<data.radius;x+=x<870?5:15)positive.push(x)
  const coords = [-data.radius,...axis.slice(1).reverse().map(x=>-x),...positive,data.radius]
  const vertices = [], indices = [], footprint = [], contours = []
  const cos = Math.cos(data.angle), sin = Math.sin(data.angle)
  for (const [row,z] of coords.entries()) {
    for (const [col,x] of coords.entries()) {
      const i = row*coords.length+col
      const h = height(x,z)
      vertices.push(x,h,z)
      // Contornos suavizados para evitar que las mesetas del MDT entero se tiñan enteras.
      const neighbors = height(x-5,z)+height(x+5,z)+height(x,z-5)+height(x,z+5)
      contours.push((4*h+neighbors)/8)
      const dx=x-data.offset[0], dz=z-data.offset[1]
      const u=dx*cos-dz*sin, v=dx*sin+dz*cos
      if (u>-34 && u<31+.15*v && v>-42 && v<34 || Math.abs(u)<9 && v>=34 && v<=42) {
        footprint.push([i,h])
      }
      if (!row || !col) continue
      const above = i-coords.length
      indices.push(above-1,i-1,above,above,i-1,i)
    }
  }
  const geo = new T.BufferGeometry()
  const positions = new T.Float32BufferAttribute(vertices,3)
  geo.setAttribute('position',positions)
  geo.setAttribute('elevation',new T.Float32BufferAttribute(contours,1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo,surface)
  let graded = false
  function grade(active) {
    if (active===graded) return
    graded=active
    for (const [i,h] of footprint) positions.setY(i,active?-.32:h)
    positions.needsUpdate=true
  }
  const shadowGeometry = new T.BufferGeometry()
  shadowGeometry.setAttribute('position',positions)
  shadowGeometry.setAttribute('normal',geo.getAttribute('normal'))
  const localFaces = []
  const nearFront=(x,z)=>x> -150 && x<900 && z> -90 && z<850
  for (let i=0;i<indices.length;i+=3) {
    const v=indices[i]
    if ((Math.abs(positions.getX(v))<95 && Math.abs(positions.getZ(v))<95) || nearFront(positions.getX(v),positions.getZ(v))) {
      localFaces.push(v,indices[i+1],indices[i+2])
    }
  }
  shadowGeometry.setIndex(localFaces)
  const shadow = new T.Mesh(shadowGeometry,new T.ShadowMaterial({
    opacity:.33,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }))
  shadow.receiveShadow=true
  return {mesh,grade,shadow}
}

function city(data, packed, surface) {
  const geometry = new T.BufferGeometry()
  const xyz = Float32Array.from(packed, v=>v/10)
  geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
  geometry.setAttribute('elevation',new T.Float32BufferAttribute(new Float32Array(xyz.length/3),1))
  geometry.computeVertexNormals()
  geometry.addGroup(0,data.roofVertices,0)
  geometry.addGroup(data.roofVertices, xyz.length/3-data.roofVertices,1)
  const facade = new T.MeshLambertMaterial({color:0xe5d6bd,side:T.DoubleSide,flatShading:true})
  return new T.Mesh(geometry,[surface,facade])
}

function basemap(isRoof=false) {
  // Cada píxel se muestrea en las mismas coordenadas UTM en suelo y cubiertas.
  return new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{region:{value:null},detail:{value:null},town:{value:false},ringSheet:{value:false},roof:{value:isRoof},street:{value:false},contours:{value:false}},
    vertexShader:`
      attribute float elevation;
      varying float ground;
      varying vec3 local;
      varying vec3 n;
      void main(){
        local = position;
        ground = elevation;
        n = normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader:`
      varying float ground;
      uniform sampler2D region,detail;
      uniform bool roof,street,contours,town,ringSheet;
      varying vec3 local;
      varying vec3 n;
      void main(){
        vec2 p = vec2(local.x,-local.z);
        vec3 wide = texture2D(region,p/5100.+.5).rgb;
        vec2 q = ringSheet ? p-vec2(370.,-415.) : town ? p-vec2(315.,-315.) : p;
        float radius = ringSheet ? 512. : town ? 900. : 500.;
        vec3 nearColor = texture2D(detail,q/(2.*radius)+.5).rgb;
        float edge = max(abs(q.x),abs(q.y));
        float mixFactor = smoothstep(radius-(street?1.:27.),radius,edge);
        vec3 color=mix(nearColor,wide,mixFactor);
        float shade = dot(normalize(n),normalize(vec3(-.6,.68,.38)));
        if(roof){
          color = street ? vec3(.79,.66,.48) : color*1.12;
        }else{
          color *= clamp(1.+(shade-.68)*.58,.5,1.26);
        }
        if(contours && !roof) {
          float h = ground + 674.;
          float slope = fwidth(h);
          float spacing = max(slope,.001);
          float line = abs(mod(h+2.5,5.) - 2.5)/spacing;
          float major = abs(mod(h+12.5,25.) - 12.5)/spacing;
          float ink = (1.-smoothstep(.2,1.3,line))*(1.-smoothstep(.6,2.,spacing));
          ink = max(ink,(1.-smoothstep(.45,1.65,major))*(1.-smoothstep(3.,7.,spacing)));
          vec3 relief = mix(vec3(.18,.42,.33),vec3(.92,.8,.55),smoothstep(625.,704.,h));
          color=mix(color,relief*(.65+.54*shade),.48);
          color=mix(color,vec3(.12,.06,.02),ink*.8*smoothstep(0.,.003,slope));
        }
        float mist = smoothstep(850.,5100.,distance(cameraPosition,local));
        gl_FragColor=vec4(mix(color,vec3(.69,.77,.82),town?0.:mist*.69),1.);
        #include <colorspace_fragment>
      }`
  })
}

function drawnRemains(data, height) {
  const group = new T.Group()
  const outer = new T.MeshBasicMaterial({color:0x492c0d,depthTest:false})
  const inner = new T.MeshBasicMaterial({color:0xffdb77,depthTest:false})
  for (const line of data.traces) {
    const path = new T.CurvePath()
    for (let i=1;i<line.length;i++) {
      const [x,z] = line[i-1], [endX,endZ] = line[i]
      const point = (a,b) => new V(a,height(a,b)+.25,b)
      path.add(new T.LineCurve3(point(x,z),point(endX,endZ)))
    }
    for (const [radius,material,order] of [[.42,outer,4],[.245,inner,5]]) {
      const tube = new T.Mesh(new T.TubeGeometry(path,Math.ceil(path.getLength()*3),radius,6),material)
      tube.renderOrder=order
      group.add(tube)
    }
  }
  return group
}

export function startMap(host, params, report, overlay, initial) {
  const renderer = new T.WebGLRenderer({antialias:true,alpha:false})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.55))
  renderer.setClearColor(0xcfdde3)
  const canvas = renderer.domElement
  canvas.ariaLabel='Mapa del Alcázar. Arrastra para desplazar y gira con el botón derecho.'
  host.append(canvas)
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(42,1,.75,7800)
  const controls = new MapControls(camera,canvas)
  controls.minDistance=42
  controls.maxDistance=2650
  controls.maxPolarAngle=rad(66)
  controls.screenSpacePanning=false
  controls.zoomToCursor=true
  const sun = new T.DirectionalLight(0xffeed9,2.38)
  sun.position.set(-80,112,64)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80,near:1,far:300})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.045
  sun.shadow.bias=-.0002
  scene.add(sun.target,sun,new T.HemisphereLight(0xf1f6ff,0xd3c2a8,1.52))
  const abort = new AbortController()
  const textures = new Set()
  const loader = new T.TextureLoader()
  let disposed=false, frame, map, data, height, buildings, palaceGroup, outlines, surfaces
  let sector, rampart, mats, access, paths
  let view=initial
  let planar=false, shadowReady=false,controlReady=false
  const scope=host.parentElement
  const needle=scope.querySelector('.geo-north')
  const coordinates=scope.querySelector('.geo-pos')
  const scale=scope.querySelector('.geo-scale')
  const marker=scope.querySelector('.geo-marker')

  function updateLabels(distance) {
    const {x,z} = controls.target
    const north = controls.getAzimuthalAngle()
    needle.style.transform='rotate('+(north-Math.PI/4)+'rad)'
    const metresPerPixel=distance*2*Math.tan(rad(camera.fov/2))/host.clientHeight
    const step=[1,2,5,10,20,50,100,200,500,1000].filter(v=>v<=metresPerPixel*110).pop() || 1
    scale.style.width=(step/metresPerPixel)+'px'
    scale.textContent=step+' m'
    const east = data.center[0]+x, northing = data.center[1]-z
    const [lon,lat] = utm.forward([east,northing])
    coordinates.textContent=lat.toFixed(5)+'° N  '+Math.abs(lon).toFixed(5)+'° O  ·  ≈ '+Math.round(data.datum+height(x,z))+' m'
    coordinates.title='Centro · ETRS89 / UTM 30N · '+Math.round(east)+' E  '+Math.round(northing)+' N'
    const pos = new V(data.offset[0],19,data.offset[1]).project(camera)
    marker.hidden=view.control || townMode(view.mode) || distance<395 || Math.abs(pos.x)>.93 || Math.abs(pos.y)>.9 || pos.z>1
    marker.style.left=(pos.x+1)*50+'%'
    marker.style.top=(1-pos.y)*50+'%'
  }

  function projectRing(distance,width,h){
    const overview=scope.querySelector('.ring-overview')
    if(!overview)return
    overview.hidden=distance<380 || !view.showWall
    if(overview.hidden)return
    const point=new V()
    function project([x,z]){
      point.set(x,height(x,z)+view.walk,z).project(camera)
      if(point.z< -1 || point.z>1)return null
      return [(1+point.x)*width/2,(1-point.y)*h/2]
    }
    for(const path of overview.querySelectorAll('[data-line]')){
      let line='',move=true
      for(const xy of paths[path.dataset.line]){
        const p=project(xy)
        if(p)line+=(move?'M':'L')+p[0].toFixed(1)+' '+p[1].toFixed(1)
        move=!p
      }
      path.setAttribute('d',line)
    }
    for(const tag of overview.querySelectorAll('[data-gate]')){
      const p=project(access[tag.dataset.gate].point)
      tag.hidden=!p || p[0]<0 || p[0]>width || p[1]<0 || p[1]>h
      if(p){
        tag.style.left=p[0]+'px'
        tag.style.top=p[1]+'px'
      }
    }
  }

  // Componer dos vistas completas evita transparentar también las caras ocultas del palacio.
  let buffer,quad
  const screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  function blend(draw,width){
    const size=renderer.getDrawingBufferSize(new T.Vector2())
    if(!buffer){
      buffer=new T.WebGLRenderTarget(size.x,size.y,{colorSpace:T.SRGBColorSpace})
      quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
        transparent:true,depthTest:false,depthWrite:false,toneMapped:false,map:buffer.texture
      }))
    }
    buffer.setSize(size.x,size.y)
    renderer.setRenderTarget(buffer)
    draw(false,0,width)
    renderer.setRenderTarget(null)
    draw(true,0,width)
    quad.material.opacity=1-view.mix/100
    renderer.autoClear=false
    renderer.render(quad,screen)
    renderer.autoClear=true
  }
  function render() {
    frame=null
    if (disposed || !map) return
    const t=controls.target
    const next = new V(clamp(t.x,-2030,2030),0,clamp(t.z,-2030,2030))
    next.y=height(next.x,next.z)+(view.mode==='rampart' && !planar ? 5 : 0)
    camera.position.add(next.clone().sub(t))
    t.copy(next)
    camera.updateMatrixWorld()
    const distance=camera.position.distanceTo(t)
    updateLabels(distance)
    const width=host.clientWidth, h=host.clientHeight
    const fit=fits[townMode(view.mode)?0:view.fit]
    if(palaceGroup.scale.x!==fit.scale){
      palaceGroup.scale.set(fit.scale,1,fit.scale)
      palaceGroup.position.set(fit.offset[0],0,fit.offset[1])
      shadowReady=false
    }
    if(view.inspect){
      for(const tag of scope.querySelectorAll('[data-dimension]')){
        const [start,end]=survey.ejeUTM.map(([e,n])=>new V(e-data.center[0],-4,data.center[1]-n))
        const normal=end.clone().sub(start).normalize().applyAxisAngle(new V(0,1,0),Math.PI/2)
        const top=start.clone().setY(-4+survey.altura)
        const pts=tag.dataset.dimension==='height'?[start,top]:[-1,1].map(sign=>top.clone().addScaledVector(normal,sign*survey.espesor/2))
        const [a,b]=pts.map(v=>v.project(camera)).map(v=>[(v.x+1)*width/2,(1-v.y)*h/2])
        tag.querySelector('path').setAttribute('d','M'+a+'L'+b)
        tag.querySelector('text').setAttribute('transform','translate('+((a[0]+b[0])/2)+' '+((a[1]+b[1])/2-9)+')')
      }
    }
    if(view.control){
      const project=([x,z])=>new V(x,0,z).project(camera)
      for(const point of fit.points){
        const g=scope.querySelector('[data-control="'+point.id+'"]')
        if(!g)continue
        const a=project(point.model),b=project(point.observed)
        g.setAttribute('transform','translate('+((a.x+1)*width/2)+' '+((1-a.y)*h/2)+')')
        const line=g.querySelector('line')
        line.setAttribute('x2',(b.x-a.x)*width*2.5)
        line.setAttribute('y2',(a.y-b.y)*h*2.5)
        line.style.display=point.distance<.001?'none':''
      }
    }
    const showRampart=view.mode==='rampart' && view.showWall
    if(showRampart && (rampart?.userData.walk!==view.walk || rampart.userData.proposals!==view.proposals)){
      if(rampart){
        scene.remove(rampart)
        for(const mesh of rampart.children)mesh.geometry.dispose()
      }
      rampart=makeRampart(data.center,height,mats,view.walk,view.proposals)
      scene.add(rampart)
      shadowReady=false
    }
    if(rampart)rampart.visible=showRampart
    function draw(isPalace, start, end) {
      if (start>=end) return
      palaceGroup.visible=isPalace || showRampart
      map.grade(palaceGroup.visible)
      map.shadow.visible=isPalace || showRampart
      if (map.shadow.visible && !shadowReady) {
        renderer.shadowMap.needsUpdate=true
        shadowReady=true
      }
      sector.visible=view.sector&&!townMode(view.mode)&&!isPalace&&distance<570
      outlines.visible=!sector.visible && view.mode!=='rampart' && !isPalace && view.traces && distance<570
      buildings.visible=view.buildings && !planar
      renderer.setScissor(start,0,end-start,h)
      renderer.render(scene,camera)
    }
    if(view.mode==='overlay'){
      if(view.mix===0||view.mix===100)draw(view.mix===100,0,width)
      else blend(draw,width)
    }else{
      const cut = Math.round(width*(view.mode==='compare'?view.split:view.mode==='then'?0:100)/100)
      renderer.setScissorTest(true)
      draw(false,0,cut)
      draw(true,cut,width)
      renderer.setScissorTest(false)
    }
    if(view.mode==='rampart')projectRing(distance,width,h)
    if(view.mode==='walls' && overlay.current){
      const point=new V()
      overlay.current((e,s)=>{
        const x=origin[0]+e-data.center[0],z=data.center[1]-origin[1]+s
        point.set(x,height(x,z)+.3,z).project(camera)
        if(point.z>1 || point.z< -1)return null
        return [(1+point.x)*width/2,(1-point.y)*h/2]
      },width,h)
    }
  }
  function invalidate(){
    if (!frame && !disposed) frame=requestAnimationFrame(render)
  }
  function resize(){
    camera.aspect=host.clientWidth/host.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(host.clientWidth,host.clientHeight)
    invalidate()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  resize()
  controls.addEventListener('change',invalidate)

  function setPose(x,z,distance,bearing,tilt) {
    const target=new V(x,height(x,z),z)
    controls.target.copy(target)
    camera.position.setFromSphericalCoords(distance,rad(tilt),rad(bearing)).add(target)
    controls.update()
    invalidate()
  }
  function frontView(id){
    const mobile=camera.aspect<1
    const axis=paths.S02
    const [x,z]=access[id]?.point || {
      ring:[310,440],walkway:axis[2],front:axis[3],royal:[0,0],
      corner:paths.O03.at(-2),east:paths.E05[4],west:paths.O03[4],bernardas:paths.E02.at(-1)
    }[id]
    const [dx,dz,d,bearing,tilt]={
      bejanque:mobile?[4,0,57,17,68]:[-5,4,50,17,70],
      market:[0,1,51,-42,70],
      feria:[-2,1,53,-28,69],
      postigo:[-1,-3,61,126,69],
      madrid:[-2,2,54,-151,67],
      walkway:[6,-4,63,73,65],
      front:[-15,0,385,31,44],
      royal:[0,0,200,31,54],
      east:[0,0,208,156,56],
      west:[0,0,205,-73,56],
      corner:[0,0,67,-28,63],
      bernardas:[-12,-19,236,96,49],
      ring:[0,0,1560,0,39]
    }[id]
    const overview=id==='ring'
    const fit=Math.max(1,(overview?1.06:id==='front'?1.52:.85)/camera.aspect)
    const distance=Math.min(4100,d*fit)
    const metres=distance*2*Math.tan(rad(camera.fov/2))/host.clientHeight
    const offsetX=overview && !mobile ? -106*metres : 0
    const offsetZ=overview && mobile ? -94*metres : 0
    setPose(x+dx+offsetX,z+dz+offsetZ,distance,planar?0:bearing,planar?.001:tilt)
    report({ringView:id})
  }
  function fly(id){
    if (!map) return
    if(view.mode==='rampart')return frontView(id)
    const [x,z,d,bearing,tilt]=locations[id]
    const town=view.mode==='walls'
    const mobile=host.clientWidth<=720
    const fit=Math.max(1,(town ? .99 : .83)/camera.aspect)
    const distance=Math.min(controls.maxDistance,d*fit)
    // Reservar sitio para la leyenda, dejando intacta la cámara al cambiar de siglo.
    const metres=distance*2*Math.tan(rad(camera.fov/2))/host.clientHeight
    const dx=town && !mobile ? 104*metres : 0
    const shift=host.clientHeight>=650 && camera.aspect<.68 ? -107 : -12
    const dz=town ? (mobile ? shift : 27)*metres : 0
    setPose(x-dx,z+dz,distance,planar?0:bearing,planar?.001:tilt)
  }
  function focus(points){
    const east=points.map(([e])=>origin[0]+e-data.center[0])
    const south=points.map(([,s])=>data.center[1]-origin[1]+s)
    const center=values=>(Math.min(...values)+Math.max(...values))/2
    const extent=values=>Math.max(...values)-Math.min(...values)
    const d=Math.max(270,2*extent(south),2*extent(east)/camera.aspect)
    setPose(center(east),center(south),d,0,planar?.001:35)
  }
  function togglePlane(){
    planar=!planar
    controls.enableRotate=!planar
    const t=controls.target
    setPose(t.x,t.z,controls.getDistance(),planar?0:39,planar?.001:40)
    report({planar})
  }
  function zoom(factor){
    const t=controls.target
    camera.position.sub(t).multiplyScalar(factor).add(t)
    controls.update()
  }
  const sheets=new Map()
  function sheet(key){
    if (!sheets.has(key)) {
      sheets.set(key,loader.loadAsync(import.meta.env.BASE_URL+'geo/'+key+'.jpg').then(texture=>{
        texture.colorSpace=T.SRGBColorSpace
        texture.anisotropy=4
        if(disposed) texture.dispose()
        else textures.add(texture)
        return texture
      }))
    }
    return sheets.get(key)
  }
  async function loadSheets({street,mode}){
    const style=street?'plano-':'foto-'
    const town=townMode(mode)
    const ringSheet=mode==='rampart' && !street
    const detail=ringSheet?'recinto':town?'casco':'500'
    const [far,close]=await Promise.all([sheet(style+'2550'),sheet(style+detail)])
    if(disposed || view.street!==street || townMode(view.mode)!==town || (view.mode==='rampart')!==(mode==='rampart'))return
    for(const {uniforms} of surfaces){
      uniforms.region.value=far
      uniforms.detail.value=close
      uniforms.ringSheet.value=ringSheet
      uniforms.town.value=town
      uniforms.street.value=street
    }
    invalidate()
  }
  function frameMode(){
    const pilot=view.mode==='rampart'
    const radius=pilot?830:80
    sun.intensity=pilot?3.15:2.38
    if(pilot){
      sun.target.position.set(320,12,370)
      sun.position.set(1160,990,410).add(sun.target.position)
    }else{
      sun.target.position.set(0,0,0)
      sun.position.set(-80,112,64)
    }
    Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:pilot?2600:300})
    sun.shadow.camera.updateProjectionMatrix()
    shadowReady=false
    controls.maxPolarAngle=rad(pilot?76:66)
    controls.minDistance=pilot?15:42
    planar=view.mode==='walls'
    controls.enableRotate=!planar
    controls.maxDistance=pilot||planar?4100:2650
    report({planar})
    fly(pilot?'ring':planar?'walls':'site')
  }
  function update(options) {
    const switchMode=options.mode!==view.mode && (townMode(options.mode)||townMode(view.mode))
    const change=switchMode || options.street!==view.street
    const startControl=options.control&&!controlReady
    view=options
    if(!surfaces)return
    surfaces[0].uniforms.contours.value=options.contours
    if(change) loadSheets(view).catch(()=>{if(!disposed) report({error:true})})
    if(!map)return
    if(switchMode)frameMode()
    controlReady=options.control
    if(startControl){
      planar=true
      controls.enableRotate=false
      report({planar})
      const narrow=host.clientWidth<850
      const span=Math.max(138,(narrow?164:182)/camera.aspect)
      setPose(narrow?0:span*.23,narrow?span*.14:0,span/(2*Math.tan(rad(camera.fov/2))),0,.001)
    }
    invalidate()
  }
  async function init(){
    const manager=new T.LoadingManager()
    const loaded=new Promise((resolve,reject)=>{
      manager.onLoad=resolve
      manager.onError=reject
    })
    mats=materials(manager)
    for (const material of Object.values(mats)) {
      if(material.map) textures.add(material.map)
      if(material.normalMap) textures.add(material.normalMap)
    }
    surfaces=[basemap(),basemap(true)]
    const [meta,grid,parts]=await Promise.all([
      load('zona.json',abort.signal),load('mdt.bin',abort.signal),
      load('ciudad.bin',abort.signal),loadSheets(view),loaded
    ])
    if (disposed) return
    data=meta
    access=gates(data.center)
    paths=routes(data.center)
    height=elevation(data,grid)
    if (!surfaces[0].uniforms.region.value) await loadSheets(view)
    if (disposed) return
    map=terrain(data,height,surfaces[0])
    buildings=city(data,parts,surfaces[1])
    outlines=drawnRemains(data,height)
    sector=remains(mats,{})
    for(const g of sector.children.slice(2)){
      for(const m of g.children){
        const p=m.geometry.attributes.position
        for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+height(p.getX(i),p.getZ(i))+.45)
        m.geometry.computeBoundingSphere()
        m.geometry.computeBoundingBox()
        m.renderOrder=6
        m.material.depthTest=true
      }
    }
    scene.add(sector)
    palaceGroup=palace(mats,{},params)
    palaceGroup.position.set(data.offset[0],0,data.offset[1])
    palaceGroup.rotation.y=data.angle
    scene.add(map.mesh,map.shadow,buildings,outlines,palaceGroup)
    frameMode()
    render()
    report({ready:true})
  }
  init().catch(error=>{
    if (!disposed) {console.error(error);report({error:true})}
  })
  return {fly,focus,togglePlane,zoom,update,
    pose(){
      const t=controls.target
      return [t.x,t.z,controls.getDistance(),T.MathUtils.radToDeg(controls.getAzimuthalAngle()),T.MathUtils.radToDeg(controls.getPolarAngle()),Number(planar)]
    },
    place([x,z,d,bearing,tilt,top]){
      planar=top===1
      controls.enableRotate=!planar
      report({planar})
      setPose(x,z,d,bearing,planar?.001:tilt)
    },
    inspect(fromPatio){
      planar=false
      controls.enableRotate=true
      report({planar})
      const narrow=host.clientWidth<850
      const angle=fromPatio?25:184
      const d=(narrow?62:64)*Math.max(1,.7/camera.aspect)
      const shift=narrow?0:d*.14
      setPose(-14+shift*Math.cos(rad(angle)),-40-shift*Math.sin(rad(angle)),d,angle,63)
    },
    north(){
      const target=controls.target
      setPose(target.x,target.z,controls.getDistance(),0,T.MathUtils.radToDeg(controls.getPolarAngle()))
    },
    dispose(){
      buffer?.dispose();quad?.geometry.dispose();quad?.material.dispose()
      disposed=true
      abort.abort()
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.dispose()
      scene.traverse(obj=>{
        obj.geometry?.dispose()
        if(obj.material) for(const mat of [obj.material].flat()) mat.dispose()
      })
      for (const texture of textures) texture.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }
}
