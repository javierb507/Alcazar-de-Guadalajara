import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BookOpen,Download,SlidersHorizontal,Layers3,Ruler,Maximize2,Minimize2,Orbit,Footprints,DoorOpen,Waves,Mountain,Map,RotateCcw,X,ArrowUpRight,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Sun,Box} from 'lucide-react'
import {createViewer,levels} from './viewer'
import {defaults} from './palace'
import './style.css'
import {Panorama} from './Panorama'
import MapView from './MapView'
import {Navigation} from './Navigation'
import {Guide,Locator} from './Guide'
import {stops} from './tour'
import {readRoute,linkFor} from './routes'
import './navigation.css'

const views=[['air','Aérea',Orbit],['pool','Patio',Waves],['gate','Acceso',DoorOpen],['valley','Alamín',Mountain],['plan','Planta',Map],['1565','1565',BookOpen],['walk','Explorar',Footprints]]
const labels={E1:'Resto medido',E2:'Registro arqueológico',E3:'Fuente histórica',E4:'Paralelo arquitectónico',E5:'Conjetura'}
function Mark(){return <svg viewBox="0 0 42 46" width="38" height="42" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 42V7h5v5h5V7h5v5h6V7h5v5h5V7h5v35H3ZM3 17h36M7 42V22h28v20M12 42V32Q12 25 21 21Q30 25 30 32V42M16 42V32Q16 28 21 26Q26 28 26 32V42"/></svg>}
function Tag({id}){return <span className="tag"><i style={{background:levels[id]}}/>{id} · {labels[id]}</span>}
function App(){
 const [route,setRoute]=useState(()=>readRoute(location.hash))
 const [modal,setModal]=useState(null)
 const current=useRef(),saved=useRef({})
 const snapshot=()=>current.current?.()||route
 function remember(){
   const state=snapshot()
   saved.current[state.page]=state
   return state
 }
 function navigate(next,replace=false){
   const prev=remember()
   if(!replace)history.replaceState(null,'',linkFor(prev))
   history[replace?'replaceState':'pushState'](null,'',linkFor(next))
   setRoute(next)
 }
 function visit(page){
   if(route.page===page)return
   const next=saved.current[page]||readRoute('#'+page)
   navigate({...next,params:route.page==='tour'?next.params:snapshot().params})
 }
 useEffect(()=>{
   function onHash(){
     remember()
     setModal(null)
     setRoute(readRoute(location.hash))
   }
   window.addEventListener('hashchange',onHash)
   return ()=>window.removeEventListener('hashchange',onHash)
 })
 const model=['maqueta','tour'].includes(route.page)
 return <main className={route.page==='tour'?'tour-page':''}>
   <Navigation brand={<Mark/>} page={route.page} {...{visit,navigate,snapshot,modal,setModal}}/>
   {model?<Model {...{route,navigate,current}} blocked={!!modal}/>:<MapView key={JSON.stringify(route.params)} {...{route,current,visit}}/>}
 </main>
}
function Model({route,navigate,current,blocked}){
 const mount=useRef(),api=useRef()
 const guided=route.page==='tour'
 const initial=route.params||defaults
 const config=guided?readRoute('#maqueta').model:route.model
 const [state,set]=useState({...config,panel:route.panel||'',params:initial})
 const patch=updates=>set(s=>({...s,...updates}))
 const {phase,view,panel,paint,measuring,cut,sun,params,picked,distance}=state
 function changePhase(next){
   api.current?.remodel(params,next)
   patch({phase:next,picked:null,panel:''})
   if(view==='1565'&&next!=='XIV'){
     api.current?.view('plan')
     patch({view:'plan'})
   }
 }
 function select(id){
   if(id==='1565'){
     if(phase!=='XIV')changePhase('XIV')
     if(paint)action('paint','evidence',false)
     if(cut!==23)action('cut','clip',23)
   }
   api.current?.view(id)
   patch({view:id,panel:'',picked:null})
 }
 useEffect(()=>{
   try{api.current=createViewer(mount.current,patch,initial,view,phase)}catch(e){console.error(e);patch({fatal:true})}
   const esc=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open],.tour-page')){api.current?.measure(false);patch({picked:null,panel:'',measuring:false});if(api.current&&document.activeElement?.tagName==='CANVAS')select('air')}}
   const full=()=>patch({full:!!document.fullscreenElement})
   window.addEventListener('keydown',esc);document.addEventListener('fullscreenchange',full)
   return ()=>{api.current?.dispose();window.removeEventListener('keydown',esc);document.removeEventListener('fullscreenchange',full)}
 },[])
 function resetGuide(){api.current?.guide(stops[route.step])}
 function leave(){
   const next=readRoute('#maqueta?view=walk')
   next.cam=api.current?.pose()
   navigate(next)
 }
 useEffect(()=>{
   const v=api.current
   if(!v)return
   const next={...config,params:initial,panel:route.panel||'',distance:null}
   if(phase!==next.phase||params!==initial)v.remodel(initial,next.phase)
   v.measure(next.measuring)
   v.evidence(next.paint)
   v.clip(next.cut)
   v.sun(next.sun)
   if(guided)resetGuide()
   else{
     v.view(next.view,true)
     if(route.cam)v.place(route.cam)
   }
   set(s=>({...s,...next,activeRoute:route,pin:route.pin||4,picked:s.parts?.find(g=>g.id===route.part)}))
 },[route])
 current.current=()=>guided?route:{page:'maqueta',params,model:{phase,view,cut,paint,measuring,sun},panel,pin:view==='1565'?state.pin:undefined,part:picked?.id,cam:api.current?.pose()}
 useEffect(()=>{
   if(!guided&&state.activeRoute===route)history.replaceState(null,'',linkFor({...current.current(),cam:route.cam?api.current?.pose():null}))
 },[phase,view,paint,measuring,cut,sun,params,picked,panel,guided,state.pin,state.activeRoute])
 const open=id=>patch({panel:panel===id?'':id,picked:null})
 const action=(key,fn,v)=>{patch({[key]:v,picked:null});api.current?.[fn](v)}
 const exportFile=async()=>{patch({saving:true});try{await api.current.exportModel()}catch(e){console.error(e);patch({failed:true})}finally{patch({saving:false})}}
 function range(name,key,start,end,step){
   let val=key==='cut'?cut:key==='sun'?sun:params[key]
   return <label key={key}>{name}<output>{key==='sun'?Math.round(val*180/Math.PI)+'°':key==='cut'&&cut===23?'Completo':Number(val).toLocaleString('es')+' m'}</output>
   <input type="range" min={start} max={end} step={step} value={val} onChange={e=>{
    let n=+e.target.value
    if(key==='cut'||key==='sun')action(key,key==='cut'?'clip':'sun',n)
    else action('params','remodel',{...params,[key]:n})
   }}/></label>
 }
 return <div className={'model-space'+(guided?' guided':'')}>
  <section className="stage">
   <div ref={mount} className="scene"/>
   {!guided&&<>
   <div className="model-actions">
    <button aria-label="Fuentes"  onClick={()=>open('sources')}><BookOpen/><span>Fuentes</span></button>
    <button className="export" aria-label="Exportar GLB" disabled={!state.loaded||state.saving} onClick={exportFile}><Download/><span>{state.saving?'Exportando…':'Exportar GLB'}</span></button>
  </div>
   <div className="phase"><select aria-label="Fase histórica" value={phase} onChange={e=>changePhase(e.target.value)}>
    <option disabled>Andalusí · en estudio</option>
    <option value="XIII">Finales del XIII</option>
    <option value="XIV">Siglo XIV</option>
    <option disabled>Siglo XV · en estudio</option>
    <option value="Restos">Restos contemporáneos</option>
   </select><h1>{phase==='Restos'?'Sector norte':'Palacio real'}</h1>
   <p>{phase==='XIII'?'Primera planta · alturas simbólicas':phase==='XIV'?'Reconstrucción hipotética':'Planta de 2024 · cotas de Navarro'}</p></div>
   <div className="tools">
   {[[SlidersHorizontal,'Ajustar modelo',panel==='settings',()=>open('settings')],[Layers3,'Evidencias',paint,()=>action('paint','evidence',!paint)],[Ruler,'Medir',measuring,()=>action('measuring','measure',!measuring)],[RotateCcw,'Restablecer',false,()=>{select('air');action('params','remodel',defaults);action('cut','clip',23);action('paint','evidence',false);action('sun','sun',.93);action('measuring','measure',false)}],[state.full?Minimize2:Maximize2,'Pantalla completa',state.full,()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()]].map(([Icon,text,on,fn])=><button key={text} aria-label={text} className={on?'on':''} onClick={fn}><Icon/><b>{text}</b></button>)}</div>
   {paint&&<div className="legend"><strong>Evidencia por pieza</strong><select aria-label="Consultar pieza" value={picked?.id||''} onChange={e=>patch({panel:'',picked:state.parts.find(g=>g.id===e.target.value)})}><option value="">Consultar pieza…</option>{state.parts?.map(g=><option key={g.id} value={g.id}>{g.nombre} · {g.nivel}</option>)}</select>{Object.keys(labels).map(id=><Tag key={id} id={id}/>)}<small>El color se refiere al dato de partida. Consulta las hipótesis de cada pieza.</small></div>}
   <div className="compass"><div id="needle"><em>N</em><svg width="26" height="32" viewBox="0 0 26 32"><path fill="currentColor" d="M13 1L20 30L13 24L6 30Z"/><path fill="#ba773b" d="M13 1V24L6 30Z"/></svg></div></div>
   {view==='1565'&&!paint&&!panel&&!picked&&<Panorama active={state.pin||4} setActive={pin=>patch({pin})} reset={()=>select('1565')}/>}
   <nav className="model-nav">{views.map(([id,text,Icon])=><button key={id} className={view===id?'active':''} onClick={()=>select(id)}><Icon/>{text}</button>)}</nav>
   {(panel||picked)&&<aside>
     <button className="close" aria-label="Cerrar" onClick={()=>patch({panel:'',picked:null})}><X/></button>
     {picked?<><Tag id={picked.nivel}/><h2>{picked.nombre}</h2><small>{picked.id} · Conjunto {picked.conjunto}</small><p>{picked.criterio}</p><small>Incertidumbre · {picked.incertidumbre}</small><h4>Inventario de evidencias</h4>
      {picked.fuentes.map(r=><details key={r.id}><summary>{r.id} · {r.elemento}</summary><p>{r.evidencia}</p><p>{r.dimensiones_publicadas}</p><p>{r.alternativas_y_limites}</p><small>{r.referencias} · Incertidumbre {r.incertidumbre}</small></details>)}<a href={import.meta.env.BASE_URL + 'documentos/Inventario.pdf'} target="_blank">Inventario completo <ArrowUpRight/></a></>:
     panel==='settings'?<><h2>Ajustar modelo</h2><h4><Sun/>Iluminación y sección</h4>{range('Azimut visual','sun',-3.14,3.14,.01)}{range('Corte horizontal','cut',.4,23,.1)}
     <button className="compare-plans" onClick={()=>{action('cut','clip',1.2);select('plan')}}>Comparar plantas a 1,20 m</button>
     {phase==='XIV'?<><h4><Box/>Hipótesis del Alamín</h4>
     <label className="variant"><input type="checkbox" checked={params.prolongar} onChange={e=>action('params','remodel',{...params,prolongar:e.target.checked})}/>Prolongar la terraza al norte</label>
     <small>{params.prolongar?'4 tramos documentados y 5 hipotéticos':'Solo los 4 tramos documentados al sur'} · E05</small>
     <h4>Dimensiones hipotéticas</h4>{range('Torre de los Infantes','torre',15,21,.1)}{range('Altura de galería','galeria',4.4,5.2,.05)}{range('Pendiente · altura de cumbrera','cubierta',1.8,3.4,.1)}
     <p>Rangos de exploración visual, sin validación arqueológica. El GLB conserva las dimensiones elegidas y la arquitectura completa.</p></>:<p>{phase==='XIII'?'Alturas de dibujo. Para comparar, elige Planta y corta ambas fases a 1,20 m.':'El origen vertical de la maqueta es el arranque convencional del sector. Consulta el mapa para situarlo sobre el relieve.'}</p>}
     </>:<><h2>Fuentes y método</h2><p>La figura 2 propone un recinto anterior a la ampliación del norte. La figura 3 incorpora la qubba y las tres torres. Prueba Planta con un corte a 1,20 m y cambia de fase. Los restos combinan la ortofoto de julio de 2024 con medidas publicadas en 2007. El origen local está en el centro de la alberca. Una unidad equivale a un metro.</p>
      <a target="_blank" href={__NAVARRO_PDF__+'#page=25'}>Primer recinto · figura 2 <ArrowUpRight/></a>
      <a target="_blank" href={__NAVARRO_PDF__+'#page=26'}>Planta · figura 3 <ArrowUpRight/></a>
      <a target="_blank" href={__NAVARRO_PDF__+'#page=31'}>Alzados · figuras 9 y 10 <ArrowUpRight/></a>
      <a target="_blank" href={import.meta.env.BASE_URL + 'documentos/Inventario.pdf'}>Inventario · 73 fichas <ArrowUpRight/></a>
      <p>El trazado es aproximado. Se ensayan los alzados perdidos, cubiertas, decoración, vegetación y acabados. El paisaje ilustra la caída hacia el Alamín, sin reconstruir la ciudad ni el relieve histórico.</p>
      <p>Selecciona un elemento para consultar su evidencia. En Explorar, arrastra para mirar, usa WASD para moverte y Q/E para bajar o subir. La cámara atraviesa los muros.</p><small>Materiales de Poly Haven · CC0</small><a target="_blank" href={import.meta.env.BASE_URL + 'creditos.txt'}>Créditos de las texturas <ArrowUpRight/></a></>}
   </aside>}
   {view==='walk'&&<div className="pad">{[['KeyA',ArrowLeft],['KeyW',ArrowUp],['KeyS',ArrowDown],['KeyD',ArrowRight]].map(([k,I])=><button key={k} aria-label={k} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);api.current.key(k,true)}} onLostPointerCapture={()=>api.current.key(k,false)}><I/></button>)}</div>}
   <div className="tips">{state.failed?'Error al exportar':state.error?'Falta alguna textura':measuring?distance?'Distancia '+distance[0].toFixed(2)+' m  ·  Altura '+distance[1].toFixed(2)+' m':'Selecciona dos puntos del edificio':view==='walk'?'WASD · Mover   /   Q E · Altura   /   Arrastrar · Mirar':cut<23?'Sección a '+cut.toFixed(1)+' m':''}</div>
   </>}
   {guided&&<><Locator step={route.step}/><div className="guide-hint"><Orbit/>Arrastra para mirar</div></>}
   {!state.loaded&&<div className="loading"><Mark/>{state.fatal?'No se ha podido iniciar WebGL 2':'Preparando el Alcázar…'}</div>}
  </section>
  {guided&&<Guide {...{blocked,leave}} loaded={state.loaded} step={route.step} reset={resetGuide} go={step=>navigate({...route,step},true)}/>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
