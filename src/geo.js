import * as T from 'three'
import proj4 from 'proj4'
import {MapControls} from 'three/addons/controls/MapControls.js'
import {materials} from './world'
import {palace} from './palace'
import {origin} from './walls'

const V = T.Vector3
const utm = proj4('+proj=utm +zone=30 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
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
  const coords = [-data.radius,...axis.slice(1).reverse().map(x=>-x),...axis,data.radius]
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
  for (let i=0;i<indices.length;i+=3) {
    const v=indices[i]
    if (Math.abs(positions.getX(v))<95 && Math.abs(positions.getZ(v))<95) {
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
    uniforms:{region:{value:null},detail:{value:null},town:{value:false},roof:{value:isRoof},street:{value:false},contours:{value:false}},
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
      uniform bool roof,street,contours,town;
      varying vec3 local;
      varying vec3 n;
      void main(){
        vec2 p = vec2(local.x,-local.z);
        vec3 wide = texture2D(region,p/5100.+.5).rgb;
        vec2 q = town ? p-vec2(315.,-315.) : p;
        float radius = town ? 900. : 500.;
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
  scene.add(sun,new T.HemisphereLight(0xf1f6ff,0xd3c2a8,1.52))
  const abort = new AbortController()
  const textures = new Set()
  const loader = new T.TextureLoader()
  let disposed=false, frame, map, data, height, buildings, palaceGroup, outlines, surfaces
  let view=initial
  let planar=false, shadowReady=false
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
    marker.hidden=view.mode==='walls' || distance<395 || Math.abs(pos.x)>.93 || Math.abs(pos.y)>.9 || pos.z>1
    marker.style.left=(pos.x+1)*50+'%'
    marker.style.top=(1-pos.y)*50+'%'
  }

  function render() {
    frame=null
    if (disposed || !map) return
    const t=controls.target
    const next = new V(clamp(t.x,-2030,2030),0,clamp(t.z,-2030,2030))
    next.y=height(next.x,next.z)
    camera.position.add(next.clone().sub(t))
    t.copy(next)
    camera.updateMatrixWorld()
    const distance=camera.position.distanceTo(t)
    updateLabels(distance)
    const width=host.clientWidth, h=host.clientHeight
    function draw(isPalace, start, end) {
      if (start>=end) return
      palaceGroup.visible=isPalace
      map.grade(isPalace)
      map.shadow.visible=isPalace
      if (isPalace && !shadowReady) {
        renderer.shadowMap.needsUpdate=true
        shadowReady=true
      }
      outlines.visible=!isPalace && view.traces && distance<570
      buildings.visible=view.buildings && !planar
      renderer.setScissor(start,0,end-start,h)
      renderer.render(scene,camera)
    }
    const cut = Math.round(width*(view.mode==='compare'?view.split:view.mode==='then'?0:100)/100)
    renderer.setScissorTest(true)
    draw(false,0,cut)
    draw(true,cut,width)
    renderer.setScissorTest(false)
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
  function fly(id){
    if (!map) return
    const [x,z,d,bearing,tilt]=locations[id]
    const town=view.mode==='walls'
    const mobile=host.clientWidth<=720
    const fit=Math.max(1,(town ? .99 : .83)/camera.aspect)
    const distance=Math.min(controls.maxDistance,d*fit)
    // Reservar sitio para la leyenda, dejando intacta la cámara al cambiar de siglo.
    const metres=distance*2*Math.tan(rad(camera.fov/2))/host.clientHeight
    const dx=town && !mobile ? 104*metres : 0
    const shift=host.clientHeight>=650 && camera.aspect<.68 ? -90 : -12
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
    const town=mode==='walls'
    const [far,close]=await Promise.all([sheet(style+'2550'),sheet(style+(town?'casco':'500'))])
    if(disposed || view.street!==street || (view.mode==='walls')!==town)return
    for(const {uniforms} of surfaces){
      uniforms.region.value=far
      uniforms.detail.value=close
      uniforms.town.value=town
      uniforms.street.value=street
    }
    invalidate()
  }
  function frameMode(){
    planar=view.mode==='walls'
    controls.enableRotate=!planar
    controls.maxDistance=planar?4100:2650
    report({planar})
    fly(planar?'walls':'site')
  }
  function update(options) {
    const switchMode=(options.mode==='walls')!==(view.mode==='walls')
    const change=switchMode || options.street!==view.street
    view=options
    if(!surfaces)return
    surfaces[0].uniforms.contours.value=options.contours
    if(change) loadSheets(view).catch(()=>{if(!disposed) report({error:true})})
    if(!map)return
    if(switchMode)frameMode()
    invalidate()
  }
  async function init(){
    const manager=new T.LoadingManager()
    const loaded=new Promise((resolve,reject)=>{
      manager.onLoad=resolve
      manager.onError=reject
    })
    const mats=materials(manager)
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
    height=elevation(data,grid)
    if (!surfaces[0].uniforms.region.value) await loadSheets(view)
    if (disposed) return
    map=terrain(data,height,surfaces[0])
    buildings=city(data,parts,surfaces[1])
    outlines=drawnRemains(data,height)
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
    north(){
      const target=controls.target
      setPose(target.x,target.z,controls.getDistance(),0,T.MathUtils.radToDeg(controls.getPolarAngle()))
    },
    dispose(){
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
