import {survey} from './remains'
import {Alignment} from './Alignment'
import React,{useEffect,useRef,useState} from 'react'
import {ArrowLeft,BrickWall,Building2,Castle,ChevronDown,ChevronUp,ChevronLeft,ChevronRight,Columns2,Compass,Info,Landmark,Layers3,LocateFixed,Map,MapPin,Minus,Mountain,Plus,Satellite,Waves,X} from 'lucide-react'
import {startMap} from './geo'
import WallLayer from './WallLayer'
import {dimensions} from './rampart'
import {references} from './walls'
import './map.css'

const modes=[['now','Restos',Landmark],['compare','Comparar',Columns2],['overlay','Superponer',Layers3],['then','Siglo XIV',Castle],['walls','Murallas',BrickWall]]
const sectors=[['walls','Recinto',BrickWall],['south','Frente sur',Landmark],['east','Alamín',Mountain],['west','San Antonio',Castle],['north','Alcázar',LocateFixed]]
const places=[['site','Alcázar',LocateFixed],['center','Casco histórico',Building2],['valley','Alamín',Mountain],['river','Henares',Waves]]

const ringViews=[['ring','Recinto',BrickWall],['market','Mercado',Landmark],['bejanque','Bejanque',Castle],['postigo','Alamín',Castle],['madrid','Alcallería',Landmark],['feria','Álvar Fáñez',Castle]]
const ringStops=[
  ...ringViews,['royal','Alcázar Real'],['east','Barranco del Alamín'],['bernardas','Las Bernardas'],
  ['west','Ronda de San Antonio'],['corner','Cubo de Santo Domingo'],['walkway','Calnuevas'],['front','Frente sur completo']
]
const readings={
  ring:['La cerca de Guadalajara','Los trazos discontinuos indican recorridos propuestos. Los huecos en las Bernardas y ante el Alcázar señalan enlaces sin localizar.',['plan','general','access']],
  market:['Puerta del Mercado','Se ensaya un acceso en recodo dentro de la torre en proa. La apertura más directa que aparece en planos posteriores corresponde a la reforma del XVI.',['gate','marketTurn','reform']],
  bejanque:['Puerta de Bejanque','El arco conservado y la foto de 1884 orientan la relación entre el cuerpo cuadrangular y la torre pentagonal. Su alzado medieval es aproximado.',['gates','trench']],
  postigo:['Postigo del Alamín','El portillo queda junto a una torre cuadrada sobre el barranco. La guía describe más de 20 m en la fachada exterior conservada. El desnivel y el paso medievales requieren levantamiento.',['access','alaminTower','plan']],
  feria:['Puerta de Álvar Fáñez','La guía propone una entrada lateral en recodo. También se ha planteado un paso junto a la torre. Aquí se ensaya la primera lectura. La guía fecha en 1617 la apertura de otra puerta más arriba. Se omite en esta fase.',['feriaGate','gates','access']],
  madrid:['Puerta de la Alcallería','En la calle Madrid se identificó un encuentro de muralla y torreón sur. La apertura documentada en 1550 es posterior. El arco y su posición para el XIV son conjeturales.',['campus','access','court']],
  royal:['Alcázar Real','Se integra la maqueta del palacio del siglo XIV. La conexión con la cerca queda abierta. Se excluye el cierre exterior propuesto para el XV.',['court','view','plan']],
  east:['Barranco del Alamín','El lienzo sigue el borde del barranco de forma aproximada. Los restos dispersos no fijan todos los quiebros.',['plan','general']],
  bernardas:['Las Bernardas','Quedan separados los extremos de Doctor Creus y Bejanque hasta identificar la esquina del torreón de San Bernardo.',['general','trench']],
  corner:['Cubo de Santo Domingo','Se documentó un cubo de algo más de cinco metros de diámetro junto al cambio de dirección. Se propone un diámetro de 5,3 m en el quiebro occidental. La altura, el remate y la posición exacta siguen abiertos.',['corner','masonry','topo']],
  west:['Ronda de San Antonio','La ronda y el borde de la terraza orientan la traza occidental entre el Infantado y Santo Domingo.',['plan','general','topo']],
  walkway:['Calnuevas','La traza sigue la ronda medieval hacia Bejanque. El foso discurría más al sur, por La Mina.',['trench','topo']],
  front:['Frente sur','El trazado une los sectores de Mercado y Bejanque siguiendo Calnuevas, antes de las reformas de la Carrera.',['trench','topo','gate']]
}

function RingControls({options,change,panel,setPanel,go,stop}){
  const {walk,showWall,proposals}=options
  const [fold,setFold]=useState(false)
  const [title]=readings[stop]
  return <>
    <div hidden className="ring-overview">
      <svg aria-hidden="true">
        {(proposals?['E02','E06','E05','O02','O03','S02']:['S02']).map(id=><path key={id} data-line={id}/>)}
      </svg>
      {ringViews.slice(1).map(([id,name])=>(id!=='madrid'||proposals)&&
        <button key={id} data-gate={id} aria-label={'Ver '+name} onClick={()=>go(id)}>{name}</button>)}
    </div>
    <aside className={'wall-controls pilot-controls'+(panel?' secondary':'')}>
      <button className="wall-heading" aria-expanded={!fold} onClick={()=>setFold(!fold)}>
        {stop==='ring'?'Murallas de la ciudad':title}{fold?<ChevronDown/>:<ChevronUp/>}
      </button>
      {!fold&&<>
        <small>Siglo XIV · Alzado hipotético E5</small>
        <select aria-label="Recorrer el recinto" value={stop} onChange={e=>go(e.target.value)}>
          {ringStops.map(([id,name])=><option key={id} value={id} disabled={!proposals && ['madrid','west','east','bernardas','corner'].includes(id)}>{name}</option>)}
        </select>
        <label className="wall-check"><input type="checkbox" checked={proposals} disabled={!showWall} onChange={e=>change({proposals:e.target.checked})}/>Trazas dudosas y Alcallería</label>
        <label className="wall-opacity">Altura del adarve
          <input type="range" min={dimensions.min} max={dimensions.max} step=".5" value={walk} disabled={!showWall} onChange={e=>change({walk:+e.target.value})}/>
          <span>{walk.toLocaleString('es')} m</span>
        </label>
        <div className="geo-modes">
          <button aria-pressed={showWall} onClick={()=>change({showWall:true})}><BrickWall/>Muralla</button>
          <button aria-pressed={!showWall} onClick={()=>change({showWall:false})}>Ciudad actual</button>
        </div>
        <div className="ring-links">
          <button className="back-traces" onClick={()=>location.hash='murallas'}><ArrowLeft/>Por siglos</button>
          <button onClick={()=>setPanel('pilot')}><Info/>Fuentes</button>
        </div>
      </>}
    </aside>
  </>
}

function RingInfo({close,stop}){
  const [title,description,sources]=readings[stop]
  return <aside className="geo-info wall-info">
    <button className="close" aria-label="Cerrar ficha" onClick={close}><X/></button>
    <small>Guadalajara · Siglo XIV</small>
    <h2>{title}</h2>
    <p>{description}</p>
    <p>La posición de las torres conservadas y la traza de Calnuevas orientan el dibujo. Al desactivar los trazados conjeturales se ocultan los lienzos de posición incierta y la propuesta de la Alcallería.</p>
    <p>Los volúmenes son hipótesis E5 sobre el relieve actual. Se generaliza a la cerca el ancho aproximado de 2,5 m descrito en el estudio de Santo Domingo. El adarve inicial de 8 m, los giros y los remates son hipótesis.</p>
    <h4>Referencias de este sector</h4>
    {[...new Set([...sources,'masonry'])].map(id=>{
      const [name,date,url,page]=references[id]
      return <a key={id} href={url+'#page='+page} target="_blank" rel="noreferrer"><span>{name}<br/><small>{date}</small></span></a>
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
    <p>La ortofoto del Alcázar es de julio de 2024, con 25 cm por píxel. Las líneas doradas siguen manualmente tramos visibles, incluidas cubiertas modernas. En Capas puedes consultar el sector norte con las dimensiones publicadas por Navarro. Falta un levantamiento actual.</p>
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
  const [options,setOptions]=useState({mode:startPilot?'rampart':startWalls?'walls':'compare',split:50,fit:0,mix:50,sector:false,street:startWalls,buildings:!startPilot,walk:dimensions.height,showWall:true,proposals:true,previous:{street:true,buildings:true},traces:true,contours:false,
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
  useEffect(()=>{api.current?.update({...options,inspect:panel==='sector',control:panel==='control'&&!pilot&&!walls})},[options,panel])
  useEffect(()=>{
    if(status.ready&&location.hash==='#sector')inspect(true)
  },[status.ready])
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
  function inspect(patio){
    change({sector:true,mode:'now',street:false,buildings:false})
    setPanel('sector')
    api.current?.inspect(patio)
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
      {mode==='overlay'&&<label className="opacity-control">
        <span>Palacio del XIV <b>{options.mix} %</b></span>
        <input aria-label="Opacidad del palacio" type="range" min="0" max="100" step="1" value={options.mix} onChange={e=>change({mix:+e.target.value})}/>
      </label>}
      {pilot?<RingControls {...{options,change,panel,setPanel,go}} stop={status.ringView||'ring'}/>:walls?<WallLayer {...{overlay,options,change,panel,setPanel,api}}/>:<div className="geo-key">
        {mode!=='then'&&<div>{traces&&!options.sector&&<i/>}{street?'Calles':options.sector?'Sector · jul 2024':'PNOA · jul 2024'}</div>}
        {mode!=='now'&&<div>XIV · ajuste {options.fit?"propuesto":"inicial"}</div>}
      </div>}
      <div className="tools">
        {tool('Capas',<Layers3/>,()=>setPanel(panel==='layers'?'':'layers'),panel==='layers')}
        {tool('Orientar al norte',<Compass className="geo-north"/>,()=>api.current.north())}
        {tool(status.planar?'Vista 3D':'Vista cenital',status.planar?'3D':'2D',()=>{if(panel==='control')setPanel('');api.current.togglePlane()})}
        {tool('Acercar',<Plus/>,()=>api.current.zoom(.72))}
        {tool('Alejar',<Minus/>,()=>api.current.zoom(1.38))}
      </div>
      {panel==='control'&&!pilot&&!walls&&<Alignment index={options.fit} change={change} close={()=>setPanel('')}/>}
      {panel==='sector'&&!walls&&!pilot&&<>
        <svg className="fit-markers" aria-hidden="true">
          {['height','width'].map((key,i)=><g key={key} data-dimension={key}><path stroke="white" strokeWidth="2"/><text textAnchor="middle">{i?'2,70':'10'} m</text></g>)}
        </svg><aside className="geo-info fit-panel">
        <button className="close" aria-label="Cerrar sector" onClick={()=>setPanel('')}><X/></button>
        <h2>Sector norte</h2>
        <div className="geo-modes"><button onClick={()=>inspect(true)}>Desde el patio</button><button onClick={()=>inspect(false)}>Alamín</button></div>
        <p>Turquesa · fábrica conservada según Navarro. Azul · contorno de cubierta moderna. Naranja discontinuo · sin cota.</p>
        <details open><summary>Contrastar medidas</summary>
          <p>Espesor × altura del lienzo<br/>N02 · 2,70 × 10 m<br/>Modelo · {survey.espesor.toFixed(2)} × {survey.altura} m</p>
          <small>N05 · más de 14 m. Solo se dibuja el mínimo. Se reutilizan las medidas publicadas, sin validación independiente.</small>
          <a target="_blank" href={__NAVARRO_PDF__+'#page=9'}>Medidas originales · pp. 591–592 ↗</a>
        </details>
        <details><summary>Registro y precisión</summary>
         {[survey.crs,survey.planta,survey.alzado,survey.referencia,survey.precision].map(t=><p key={t}>{t}</p>)}
         <small>Los símbolos de planta siguen el relieve. Consulta el alzado anterior a las rampas en Trallero y Trallero, fig. 11 (R06).</small>
        </details>
        <button className="study-action" onClick={()=>{change({sector:false});setPanel('')}}>Ocultar sector</button>
      </aside></>}
      {panel==='layers'&&<aside className="geo-info layers">
        <button className="close" aria-label="Cerrar capas" onClick={()=>setPanel('')}><X/></button>
        <h2>Capas</h2>
        {!pilot&&!walls&&<button className="study-action" onClick={()=>{change({mode:'now',street:false,sector:false});setPanel('control')}}><LocateFixed/>Puntos de control</button>}
        <div className="geo-modes">
          <button aria-pressed={!street} onClick={()=>change({street:false})}><Satellite/>Ortofoto</button>
          <button aria-pressed={street} onClick={()=>change({street:true})}><Map/>Calles</button>
        </div>
        {!walls&&!pilot&&<>
          <label><input type="checkbox" checked={options.sector} disabled={mode==='then'} onChange={e=>change({sector:e.target.checked})}/>Sector norte 3D · cotas publicadas</label>
          <button className="study-action" onClick={()=>inspect(true)}>Inspeccionar sector</button>
        </>}
        <label><input type="checkbox" checked={buildings} disabled={status.planar} onChange={e=>change({buildings:e.target.checked})}/>Edificios en 3D</label>
        {!pilot&&<label><input type="checkbox" checked={traces} disabled={mode==='then'} onChange={e=>change({traces:e.target.checked})}/>Trazado de restos visibles</label>}
        <label><input type="checkbox" checked={options.contours} onChange={e=>change({contours:e.target.checked})}/>Curvas de nivel cada 5 m</label>
        <small>Los volúmenes urbanos usan alturas estimadas. {pilot?'Los edificios actuales pueden ocultar la muralla.':'El trazado se aprecia al acercarse al Alcázar en la vista de restos.'}</small>
      </aside>}
      {(panel==='pilot'||(pilot&&panel==='info'))&&<RingInfo stop={status.ringView||'ring'} close={()=>setPanel('')}/>}
      {!pilot&&panel==='info'&&<GeoInfo close={()=>setPanel('')}/>}
      <nav className={pilot?'ring-nav':''} aria-label="Encuadres del mapa">{(pilot?ringViews:walls?sectors:places).map(([id,name,Icon])=><button disabled={pilot&&id==='madrid'&&!options.proposals} aria-pressed={pilot?status.ringView===id:undefined} key={id} onClick={()=>go(id)}><Icon/>{name}</button>)}</nav>
      {options.contours&&<div className="geo-contours">Curvas · 5 m</div>}
      <div className="geo-scale"/>
      <footer><span className="geo-pos"/><span>© IGN · PNOA · MDT05 · D. G. del Catastro</span></footer>
      {(!status.ready||status.error)&&<div className="loading">{status.error?<><p>Error al cargar el mapa</p><button onClick={()=>location.reload()}>Reintentar</button></>:'Cargando Guadalajara…'}</div>}
    </section>
  </main>
}
