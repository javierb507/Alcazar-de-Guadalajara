import React,{useState,useEffect,useRef} from 'react'
import {Map,Castle,BrickWall,Box,Route,Share2,LayoutGrid,X,Copy,Check,ArrowUpRight} from 'lucide-react'
import {stops} from './tour'
import {linkFor,readRoute} from './routes'

const tabs=[['maqueta','Palacio',Castle],['mapa','Mapa 3D',Map],['murallas','Murallas',BrickWall],['murallas-3d','Recinto 3D',Box]]
const groups=[
 ['Palacio y fases', [['Vista aérea','maqueta'],['Finales del XIII','xiii'],['Comparar plantas','maqueta?view=plan&cut=1.2'],['Restos actuales','restos'],['Dibujo de 1565','1565'],['Exploración libre','maqueta?view=walk']]],
 ['Mapa y ciudad', [['Comparar con la ciudad','mapa'],['Superponer','mapa?mode=overlay'],['Sector norte','sector'],['Puntos de control','mapa?mode=now&panel=control'],['Murallas por siglos','murallas'],['Recinto y puertas en 3D','murallas-3d']]],
 ['Herramientas', [['Ajustar modelo y corte','maqueta?panel=settings'],['Evidencias por pieza','maqueta?paint=1'],['Medir distancias','maqueta?measuring=1'],['Fuentes del palacio','maqueta?panel=sources'],['Capas del mapa','mapa?panel=layers'],['Fuentes del mapa','mapa?panel=info']]]
]
function Share({snapshot}){
 const [copied,setCopied]=useState(false)
 const [failed,setFailed]=useState(false)
 const input=useRef()
 const url=new URL(linkFor(snapshot),location.href).href
 const tour=snapshot.page==='tour'
 const title=tour?'Al-Faray · '+stops[snapshot.step].title:'Al-Faray · Alcázar Real de Guadalajara'
 async function copy(){
   try{
     await navigator.clipboard.writeText(url)
     setCopied(true);setFailed(false)
   }catch{
     input.current.select()
     setFailed(true)
   }
 }
 return <>
  <h2 id="modal-title">{tour?'Compartir parada':'Compartir vista'}</h2>
  <p>{tour?'El enlace abre «'+stops[snapshot.step].title+'» y permite continuar el tour desde ahí.':'El enlace conserva el encuadre y los ajustes de esta vista.'}</p>
  <input ref={input} aria-label="Enlace a la vista" readOnly value={url} onFocus={e=>e.target.select()}/>
  <div className="share-buttons">
   <button onClick={copy} className="solid">{copied?<Check/>:<Copy/>}{copied?'Copiado':'Copiar enlace'}</button>
   {navigator.share&&<button onClick={async()=>{try{await navigator.share({title,url})}catch(e){if(e.name!=='AbortError')setFailed(true)}}}><Share2/>Enviar…</button>}
  </div>
  <span role="status">{failed?'Selecciona y copia el enlace del campo.':copied?'Enlace copiado al portapapeles.':''}</span>
 </>
}
export function Navigation({brand,page,visit,navigate,snapshot,modal,setModal}){
 const dialog=useRef()
 useEffect(()=>{
   if(modal)dialog.current.showModal()
   else dialog.current.close()
 },[modal])
 function jump(path){
   setModal(null)
   navigate(readRoute(path))
 }
 return <>
  <header className="mast">
   <div className="identity">{brand}<div>AL-FARAY<small>Guadalajara</small></div></div>
   <div role="group" aria-label="Vistas" className="destinations">
    {tabs.map(([id,text,Icon])=><button key={id} aria-pressed={page===id} onClick={()=>visit(id)}><Icon/>{text}</button>)}
   </div>
   <div className="utilities">
    <button aria-label="Índice de funciones" aria-haspopup="dialog" title="Índice de funciones" onClick={()=>setModal('index')}><LayoutGrid/><span>Índice</span></button>
    <button aria-label="Compartir" title="Compartir" aria-haspopup="dialog" onClick={()=>setModal(snapshot())}><Share2/><span>Compartir</span></button>
    <button className="start-tour" aria-pressed={page==='tour'} onClick={()=>jump('#tour')}><Route/>Tour guiado</button>
   </div>
  </header>
  <dialog ref={dialog} className={modal==='index'?'catalog':'share-sheet'} aria-labelledby="modal-title" onCancel={()=>setModal(null)} onClick={e=>{if(e.target===dialog.current)setModal(null)}}>
   <div className="sheet">
    <button className="close" aria-label="Cerrar ventana" onClick={()=>setModal(null)}><X/></button>
    {modal==='index'?<>
      <h2 id="modal-title">Explorar el Alcázar</h2>
      <div className="catalog-grid">{groups.map(([group,items])=><section key={group}><h3>{group}</h3>
        {items.map(([name,path])=><button key={name} onClick={()=>jump('#'+path)}>{name}<ArrowUpRight/></button>)}
      </section>)}</div>
      <h3>Tour guiado · siglo XIV</h3>
      <div className="itinerary">{stops.map((stop,i)=><button onClick={()=>jump('#tour/'+stop.id)} key={stop.id}><b>{i+1}</b>{stop.title}</button>)}</div>
    </>:modal&&<Share snapshot={modal}/>}
   </div>
  </dialog>
 </>
}
