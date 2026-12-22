import React,{useEffect,useRef,useState} from 'react'
import {ArrowLeft,BrickWall,Building2,Castle,ChevronLeft,ChevronRight,Columns2,Compass,Info,Landmark,Layers3,LocateFixed,Map,MapPin,Minus,Mountain,Plus,Satellite,Waves,X} from 'lucide-react'
import {startMap} from './geo'
import WallLayer from './WallLayer'
import {dimensions} from './rampart'
import {references} from './walls'
import './map.css'

const frontViews=[['bejanque','Bejanque',Castle],['walkway','Calnuevas',BrickWall],['market','Mercado',Landmark],['front','Tramo completo',Map]]
const modes=[['now','Restos',Landmark],['compare','Comparar',Columns2],['then','Siglo XIV',Castle],['walls','Murallas',BrickWall]]
const sectors=[['walls','Recinto',BrickWall],['south','Frente sur',Landmark],['east','Alamín',Mountain],['west','San Antonio',Castle],['north','Alcázar',LocateFixed]]
const places=[['site','Alcázar',LocateFixed],['center','Casco histórico',Building2],['valley','Alamín',Mountain],['river','Henares',Waves]]

function RampartControls({options,change,panel,setPanel}){
  const {walk,showWall}=options
  return <aside className={'wall-controls pilot-controls'+(panel?' secondary':'')}>
    <button className="back-traces" onClick={()=>location.hash='murallas'}><ArrowLeft/>Mapa por siglos</button>
    <h2>Frente de Calnuevas</h2>
    <small>Siglo XIV · Alzado hipotético E5</small>
    <label className="wall-opacity">Altura del adarve
      <input type="range" min={dimensions.min} max={dimensions.max} step=".5" value={walk} disabled={!showWall} onChange={e=>change({walk:+e.target.value})}/>
      <span>{walk.toLocaleString('es')} m</span>
    </label>
    <div className="geo-modes">
      <button aria-pressed={showWall} onClick={()=>change({showWall:true})}><BrickWall/>Muralla</button>
      <button aria-pressed={!showWall} onClick={()=>change({showWall:false})}>Ciudad actual</button>
    </div>
    <button className="pilot-info" onClick={()=>setPanel('pilot')}><Info/>Cómo se reconstruyó</button>
  </aside>
}

function PilotInfo({close}){
  return <aside className="geo-info wall-info">
    <button className="close" aria-label="Cerrar ficha" onClick={close}><X/></button>
    <small>S01 · S02 · E01</small>
    <h2>La cerca del siglo XIV</h2>
    <p>La maqueta sigue el recorrido aproximado de Calnuevas sobre el terreno actual. El arco y los dos cuerpos de Bejanque se inspiran en la descripción y la fotografía de 1884. En Mercado solo se sugiere el volumen de la torre en proa.</p>
    <p>El adarve es el paso de ronda. Su altura inicial de 8 m, el ancho de 2,4 m del muro, los remates y la disposición de los accesos son hipótesis visuales E5. Puedes cambiar la altura para estudiar la silueta.</p>
    <p>En Capas puedes superponer los edificios actuales. Al coincidir con la traza histórica pueden ocultar parte de la muralla.</p>
    <h4>Referencias</h4>
    {['gates','gate','topo'].map(id=>{
      const [name,,url,page]=references[id]
      return <a key={id} href={url+'#page='+page} target="_blank" rel="noreferrer">{name}</a>
    })}
  </aside>
}

function GeoInfo({close}){
  return <aside className="geo-info">
    <button className="close" aria-label="Cerrar información" onClick={close}><X/></button>
    <h2>Guadalajara en relieve</h2>
    <p>Arrastra para recorrer el mapa y gira con el botón derecho o con dos dedos. Usa la rueda o pellizca para acercarte. La barra vertical compara el mismo lugar desde la misma cámara.</p>
    <h4>Murallas de la ciudad</h4>
    <p>Selecciona un siglo y pulsa una línea o una puerta para consultar su ficha. Al comparar dos épocas, los colores indican en cuál aparece cada elemento. Un tramo puede faltar por incertidumbre documental. Los siglos incluyen los cambios ocurridos durante ese intervalo.</p>
    <p>Las líneas siguen el terreno actual y permanecen visibles sobre las cubiertas. Son orientativas. Los puntos señalan lugares y sectores, sin reproducir el volumen de los muros. Los trazos discontinuos son hipótesis y los punteados indican el foso documentado.</p>
    <h4>Ciudad y restos visibles</h4>
    <p>La ortofoto del Alcázar es de julio de 2024, con 25 cm por píxel. Las líneas doradas siguen manualmente tramos visibles, incluidas cubiertas modernas. Las alturas de los restos siguen pendientes de medición.</p>
    <p>El MDT del IGN tiene una malla de 5 m. El pie muestra las coordenadas geográficas del centro y su cota aproximada. Pasa el puntero por las coordenadas para ver ETRS89 / UTM 30N. El área abarca 5,1 × 5,1 km.</p>
    <p>Los edificios se dibujan hasta 1,55 km con plantas catastrales de agosto de 2026. Se estiman 3,1 m por planta y cubiertas planas. Usa la vista cenital para ver las calles y cubiertas en la imagen original.</p>
    <h4>Encaje de la hipótesis del siglo XIV</h4>
    <p>El modelo gira 48° hacia el oeste respecto al norte de la cuadrícula. Se ajusta a los centros de los dos cubos del frente meridional, manteniendo su escala. La distancia entre ellos es de 69,1 m en la ortofoto y 67,4 m en la maqueta.</p>
    <p>En dos puntos de comprobación, el desfase visual ronda 0,8 m en el bastión y 2,5 m en la torre del barranco. La cubierta y la perspectiva aérea limitan la precisión. La cota del patio de 674 m y la nivelación bajo el palacio son aproximadas.</p>
    <a target="_blank" rel="noreferrer" href="https://pnoa.ign.es/web/portal/pnoa-imagen/ortofotos-pnoa-maxima-actualidad">Ortofotos PNOA · IGN</a>
    <a target="_blank" rel="noreferrer" href="https://servicios.idee.es/wcs-inspire/mdt?service=WCS&request=GetCapabilities">Modelo del terreno · IGN</a>
    <a target="_blank" rel="noreferrer" href="https://www.catastro.hacienda.gob.es/webinspire/">Edificios · Dirección General del Catastro</a>
    <a target="_blank" rel="noreferrer" href={__NAVARRO_PDF__+'#page=26'}>Planta de Navarro Palazón · fig. 3</a>
  </aside>
}

export default function MapView({params,brand}){
  const mount=useRef(null)
  const api=useRef(null)
  const overlay=useRef(null)
  const startPilot=location.hash==='#murallas-3d'
  const startWalls=location.hash==='#murallas'
  const [status,setStatus]=useState({})
  const [panel,setPanel]=useState('')
  const [options,setOptions]=useState({mode:startPilot?'rampart':startWalls?'walls':'compare',split:50,street:startWalls,buildings:!startPilot,walk:dimensions.height,showWall:true,previous:{street:true,buildings:true},traces:true,contours:false,
    first:14,second:0,guesses:true,alternative:'both',opacity:100})
  const {mode,split,street,buildings,traces}=options
  const pilot=mode==='rampart'
  const walls=mode==='walls'
  const change=values=>setOptions(old=>({...old,...values}))
  useEffect(()=>{
    try{
      api.current=startMap(mount.current,params,values=>setStatus(s=>({...s,...values})),overlay,options)
    }catch(error){console.error(error);setStatus({error:true})}
    const esc=e=>{if(e.key==='Escape')setPanel('')}
    const route=()=>{
      setPanel('')
      setOptions(old=>{
        if(location.hash==='#murallas-3d')return {...old,mode:'rampart',showWall:true,street:false,buildings:false,
          previous:{street:old.street,buildings:old.buildings}}
        const restored=old.mode==='rampart'?{...old,...old.previous}:old
        if(location.hash==='#murallas')return {...restored,mode:'walls',street:old.mode==='rampart'?restored.street:true}
        return ['walls','rampart'].includes(old.mode)?{...restored,mode:'compare',street:false}:old
      })
    }
    window.addEventListener('hashchange',route)
    window.addEventListener('keydown',esc)
    return ()=>{
      window.removeEventListener('keydown',esc)
      window.removeEventListener('hashchange',route)
      api.current?.dispose()
    }
  },[params])
  useEffect(()=>{api.current?.update(options)},[options])
  function switchMode(id){
    if(mode===id)return
    setPanel('')
    if(id==='walls')location.hash='murallas'
    else{
      if(walls||pilot)location.hash='mapa'
      change(walls||pilot?{mode:id,street:false,buildings:pilot?(options.previous?.buildings??true):buildings}:{mode:id})
    }
  }
  function go(id){
    api.current?.fly(id)
    setPanel('')
  }
  function tool(name,icon,action,active=false){
    return <button aria-label={name} title={name} className={active?'on':''} onClick={action}>{icon}</button>
  }
  return <main className={walls||pilot?'geo is-walls':'geo'}>
    <header>
      <button aria-label="Maqueta" className="back-model" onClick={()=>location.hash='maqueta'}><ArrowLeft/><span>Maqueta</span></button>
      <div className="brand">{brand} AL-FARAY</div>
      <div className="title">Guadalajara</div>
      <div className="sep"/>
      <div className="geo-modes">{modes.map(([id,text,Icon])=>
        <button key={id} aria-pressed={mode===id || (pilot&&id==='walls')} onClick={()=>switchMode(id)}><Icon/>{text}</button>)}</div>
      {tool('Información del mapa',<Info/>,()=>setPanel(panel==='info'?'':'info'),panel==='info')}
    </header>
    <section className="stage" style={{'--cut':split+'%'}}>
      <div ref={mount} className="scene"/>
      <button hidden className="geo-marker" onClick={()=>go('site')}><MapPin/>Alcázar Real</button>
      {mode==='compare'&&<>
        <div className="geo-divider"><span><ChevronLeft/><ChevronRight/></span></div>
        <input aria-label="Posición de comparación" className="geo-split" type="range" min="0" max="100" step=".1" value={split} onChange={e=>change({split:+e.target.value})}/>
      </>}
      {pilot?<RampartControls {...{options,change,panel,setPanel}}/>:walls?<WallLayer {...{overlay,options,change,panel,setPanel,api}}/>:<div className="geo-key">
        {mode!=='then'&&<div>{traces&&<i/>}Restos · 2024</div>}
        {mode!=='now'&&<div>Hipótesis · siglo XIV</div>}
      </div>}
      <div className="tools">
        {tool('Capas',<Layers3/>,()=>setPanel(panel==='layers'?'':'layers'),panel==='layers')}
        {tool('Orientar al norte',<Compass className="geo-north"/>,()=>api.current.north())}
        {tool(status.planar?'Vista 3D':'Vista cenital',status.planar?'3D':'2D',()=>api.current.togglePlane())}
        {tool('Acercar',<Plus/>,()=>api.current.zoom(.72))}
        {tool('Alejar',<Minus/>,()=>api.current.zoom(1.38))}
      </div>
      {panel==='layers'&&<aside className="geo-info layers">
        <button className="close" aria-label="Cerrar capas" onClick={()=>setPanel('')}><X/></button>
        <h2>Capas</h2>
        <div className="geo-modes">
          <button aria-pressed={!street} onClick={()=>change({street:false})}><Satellite/>Ortofoto</button>
          <button aria-pressed={street} onClick={()=>change({street:true})}><Map/>Calles</button>
        </div>
        <label><input type="checkbox" checked={buildings} disabled={status.planar} onChange={e=>change({buildings:e.target.checked})}/>Edificios en 3D</label>
        {!pilot&&<label><input type="checkbox" checked={traces} disabled={mode==='then'} onChange={e=>change({traces:e.target.checked})}/>Trazado de restos visibles</label>}
        <label><input type="checkbox" checked={options.contours} onChange={e=>change({contours:e.target.checked})}/>Curvas de nivel cada 5 m</label>
        <small>Los volúmenes urbanos usan alturas estimadas. {pilot?'Los edificios actuales pueden ocultar la muralla.':'El trazado se aprecia al acercarse al Alcázar en la vista de restos.'}</small>
      </aside>}
      {(panel==='pilot'||(pilot&&panel==='info'))&&<PilotInfo close={()=>setPanel('')}/>}
      {!pilot&&panel==='info'&&<GeoInfo close={()=>setPanel('')}/>}
      <nav aria-label="Encuadres del mapa">{(pilot?frontViews:walls?sectors:places).map(([id,name,Icon])=><button key={id} onClick={()=>go(id)}><Icon/>{name}</button>)}</nav>
      {options.contours&&<div className="geo-contours">Curvas · 5 m</div>}
      <div className="geo-scale"/>
      <footer><span className="geo-pos"/><span>© IGN · PNOA · MDT05 · D. G. del Catastro</span></footer>
      {(!status.ready||status.error)&&<div className="loading">{status.error?<><p>Error al cargar el mapa</p><button onClick={()=>location.reload()}>Reintentar</button></>:'Cargando Guadalajara…'}</div>}
    </section>
  </main>
}
