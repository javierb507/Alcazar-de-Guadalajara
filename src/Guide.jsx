import React,{useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,Map,Footprints,Pause,Play,Scan,ChevronDown,BookOpen} from 'lucide-react'
import {stops} from './tour'
import {db} from './viewer'
import Papa from 'papaparse'
import rawSources from '../datos/fuentes.csv?raw'
import {narration,inventoryPage} from './narration'
import {TourAudio,trackFor,clock} from './TourAudio'

const sources=Papa.parse(rawSources,{header:true,skipEmptyLines:true}).data
const bibliography=Object.fromEntries(sources.map(row=>[row.id,row.url]))
bibliography.NP=__NAVARRO_PDF__

// Esquema en los mismos ejes locales de la maqueta. El triángulo sigue la mirada.
export function Locator({step}){
 const [expanded,setExpanded]=useState(false)
 const {eye:[x,,z],title}=stops[step]
 return <button className={'locator'+(expanded?' expanded':'')} aria-label="Plano de situación" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
  <span><Map/>Plano</span>
  <svg className="floor-plan" viewBox="-45 -51 90 101" role="img" aria-label={'Posición en el palacio · '+title}>
   <g stroke="#615647" strokeWidth="1.7" fill="#e1d6be" strokeLinejoin="round">
    <path d="M-31 31V-39H24L34 31H7V40H-6V31Z"/>
    <path d="M-32 -40H-21V-30H-32ZM-8 -42H5V-30H-8ZM18 -43H29V-32H18Z"/>
    <circle cx="-32" cy="32" r="3.2"/><circle cx="35" cy="32" r="3.4"/>
    <path d="M-27 27V-21H19L26 27Z" fill="#eee7d7"/>
    <path d="M-18 18V-21H19L24 18Z" fill="#faf6eb"/>
    <path d="M-14 14V-17H13L18 14Z" fill="#aec1a3" strokeDasharray="1 2"/>
    <path d="M-14 0H16M0 -17V14" stroke="#fdf9ea" strokeWidth="2.5"/>
    <rect x="-6.5" y="-8.5" width="13" height="17" rx=".8" fill="#5a9c9b" stroke="#fbf8eb"/>
   </g>
   <g transform={'translate('+x+' '+z+')'}>
    <path data-look="" d="M0 0L-7 -12Q0 -17 7 -12Z" fill="#bc4c1c" opacity=".8"/>
    <circle r="3.2" fill="#a43713" stroke="white" strokeWidth="1.4"/>
   </g>
  </svg>
 </button>
}

export function Guide({step,go,leave,reset,loaded,blocked}){
 const [playing,setPlaying]=useState(false)
 const [more,setMore]=useState(false)
 const stop=stops[step],last=step===stops.length-1
 const [active,setActive]=useState(false)
 const [continuous,setContinuous]=useState(true)
 const [reading,setReading]=useState(false)
 const [paragraph,setParagraph]=useState(0)
 const audioRef=useRef(null)
 const chapter=narration[stop.id]
 function markTime(seconds){
   const index=chapter.cues.findLastIndex(time=>time<=seconds)
   setParagraph(Math.max(0,index))
 }
 const refs=reading?chapter.refs:stop.refs
 const body=useRef()
 useEffect(()=>{
   const el=body.current
   el.scrollTop=more?el.querySelector('.read-evidence').offsetTop:0
 },[more,reading])
 useEffect(()=>{
   if(!reading||!active||more)return
   const el=body.current
   const current=el.querySelector('.spoken')
   if(current)el.scrollTop=paragraph===0?0:current.offsetTop-5
 },[paragraph,reading,active,more])
 useEffect(()=>{
   setMore(false)
   setParagraph(0)
   body.current.scrollTop=0
   if(last)setPlaying(false)
   if(!trackFor(stop.id))setActive(false)
 },[step])
 useEffect(()=>{
   if(!playing||active||blocked||!loaded||last)return
   const timeout=setTimeout(()=>go(step+1),18000)
   const pause=()=>setPlaying(false)
   document.addEventListener('visibilitychange',pause)
   return ()=>{clearTimeout(timeout);document.removeEventListener('visibilitychange',pause)}
 },[step,playing,active,blocked,loaded])
 function move(i){
   setPlaying(false)
   go(i)
 }
 useEffect(()=>{
   const key=e=>{
     if(blocked||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('select,input,audio'))return
     if(e.key==='Escape')leave()
     if(e.key==='ArrowRight'&&!last)move(step+1)
     if(e.key==='ArrowLeft'&&step>0)move(step-1)
   }
   window.addEventListener('keydown',key)
   return ()=>window.removeEventListener('keydown',key)
 })
 return <section className="guide" aria-label="Tour guiado del palacio">
  <div className="guide-head">
   <span>Siglo XIV · {step+1} de {stops.length}</span>
   <button onClick={leave} title="Continuar desde aquí"><Footprints/>Explorar libremente</button>
  </div>
  <div className="progress-stops">{stops.map((s,i)=><button type="button" key={s.id} aria-current={i===step?'step':undefined} title={s.title} aria-label={'Parada '+(i+1)+' · '+s.title} onClick={()=>move(i)}>{i+1}</button>)}</div>
  <div className="story-bar">
   <TourAudio {...{step,go,blocked,active,continuous,audioRef}} onTime={markTime} start={()=>{setPlaying(false);setActive(true)}} close={()=>setActive(false)}/>
   <button className="read-story" aria-pressed={reading} onClick={()=>{setPlaying(false);setMore(false);setReading(!reading)}}>
    <BookOpen/>{reading?'Resumen':trackFor(stop.id)?'Texto':'Leer el relato completo'}
   </button>
  </div>
  <div ref={body} className="guide-body">
   <div aria-live="polite" aria-atomic="true">
    <h1>{stop.title}</h1>
   </div>
   {reading?<article className="story" aria-label={'Relato · '+stop.title}>
    {chapter.paragraphs.map((text,i)=><p key={i} className={active&&paragraph===i?'spoken':undefined}>
     {active&&<button className="story-cue" aria-current={paragraph===i?'time':undefined}
      aria-label={'Ir al párrafo '+(i+1)+' · '+clock(chapter.cues[i])}
      onClick={()=>{audioRef.current.currentTime=chapter.cues[i];markTime(chapter.cues[i])}}>
      {clock(chapter.cues[i])}
     </button>}{text}
    </p>)}
    <div className="story-sources">
     <strong>Fuentes</strong>
     {chapter.sources.map(([id,page,label])=><a key={id+page} target="_blank" rel="noreferrer"
      href={bibliography[id]+(page?'#page='+page:'')}>{label} ↗</a>)}
    </div>
   </article>:<p>{stop.text}</p>}
   <div className="limits">{stop.limit}</div>
   <button className="read-evidence" aria-expanded={more} onClick={()=>{setPlaying(false);setMore(!more)}}><BookOpen/>{reading?'Fichas del relato ('+refs.length+')':'Fichas · '+refs.join(' · ')}<ChevronDown/></button>
   {more&&<div className="guide-refs">{refs.map(id=>{
     const row=db[id]
     return <article key={id}><a target="_blank" rel="noreferrer" href={import.meta.env.BASE_URL+'documentos/Inventario.pdf#page='+inventoryPage[id]}>{id} · {row.elemento} ↗</a><p>{row.evidencia}</p><small>{row.referencias} · {row.nivel} · Incertidumbre {row.incertidumbre}</small></article>
   })}<a href={import.meta.env.BASE_URL+'documentos/Inventario.pdf'} target="_blank" rel="noreferrer">Ver inventario completo ↗</a></div>}
  </div>
  <div className="guide-end">
   <div className="guide-action">
    <button onClick={()=>{setPlaying(false);reset()}}><Scan/>Reencuadrar</button>
    {!last&&(active?<label className="continue-tour"><input type="checkbox" checked={continuous} onChange={e=>setContinuous(e.target.checked)}/>Seguir al terminar</label>:
     <button aria-pressed={playing} onClick={()=>{setReading(false);setMore(false);setPlaying(!playing)}}>{playing?<Pause/>:<Play/>}{playing?'Pausar':'Automático'}</button>)}
   </div>
   <div className="guide-action advance">
    <button disabled={!step} onClick={()=>move(step-1)}><ArrowLeft/>Anterior</button>
    <button onClick={()=>last?leave():move(step+1)}>{last?'Terminar':'Siguiente'}<ArrowRight/></button>
   </div>
   <small>Cambios de vista sin simular el trayecto.</small>
  </div>
 </section>
}
