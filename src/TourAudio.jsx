import React,{useEffect,useRef,useState} from 'react'
import {Headphones,Pause,Play,RotateCcw,X} from 'lucide-react'
import {stops} from './tour'
import './tourAudio.css'

// El empaquetador solo incluye los capítulos con grabación. El texto sigue
// disponible aunque el navegador no pueda reproducir un archivo.
const tracks=import.meta.glob('./audio/*.mp3',{eager:true,query:'?url',import:'default'})
export const trackFor=id=>tracks['./audio/'+id+'.mp3']
export const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')

export function TourAudio({step,go,blocked,active,start,close,continuous,audioRef:ref,onTime}){
 const resume=useRef(false)
 const [playing,setPlaying]=useState(false)
 const [elapsed,setElapsed]=useState(0)
 const [length,setLength]=useState(0)
 const [rate,setRate]=useState(1)
 const [error,setError]=useState('')
 const stop=stops[step]
 const url=trackFor(stop.id)

 function pause(){
   resume.current=false
   ref.current.pause()
   setPlaying(false)
 }
 function play(){
   const audio=ref.current
   setError('')
   resume.current=true
   audio.playbackRate=rate
   audio.play().catch(e=>{
     if(e.name==='AbortError'||!resume.current)return
     pause()
     setError(e.name==='NotAllowedError'?'Pulsa reproducir para seguir.':'Audio no disponible. Puedes leer el relato.')
   })
 }
 function reset(){
   pause()
   ref.current.currentTime=0
   setElapsed(0)
   setError('')
   close()
 }
 useEffect(()=>{
   const audio=ref.current
   const hidden=()=>{if(document.hidden)pause()}
   document.addEventListener('visibilitychange',hidden)
   return ()=>{
     document.removeEventListener('visibilitychange',hidden)
     resume.current=false
     audio.pause()
     audio.removeAttribute('src')
     audio.load()
   }
 },[])
 useEffect(()=>{
   if(blocked)pause()
 },[blocked])
 useEffect(()=>{
   const audio=ref.current
   setElapsed(0);setLength(0);setPlaying(false);setError('')
   if(!url){
     audio.removeAttribute('src')
     audio.load()
     resume.current=false
     return
   }
   audio.src=url
   audio.load()
   if(active&&resume.current&&!blocked)play()
 },[url])
 function ended(){
   setPlaying(false)
   if(active&&continuous&&step+1<stops.length&&trackFor(stops[step+1].id)&&!document.hidden&&!blocked){
     resume.current=true
     go(step+1)
   }else resume.current=false
 }
 return <div className="narrator" hidden={!url}>
   <audio ref={ref} preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
    onTimeUpdate={e=>{setElapsed(e.currentTarget.currentTime);onTime(e.currentTarget.currentTime)}}
    onDurationChange={e=>setLength(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)}
    onEnded={ended} onError={()=>{if(url){pause();setError('Audio no disponible. Puedes leer el relato.')}}}/>
   {active?<div className="narrator-controls">
    <button className="voice-play" aria-label={playing?'Pausar narración':'Reproducir narración'} onClick={playing?pause:play}>{playing?<Pause/>:<Play/>}</button>
    <button aria-label="Volver al inicio del audio" onClick={()=>{ref.current.currentTime=0}}><RotateCcw/></button>
    <div className="voice-track">
     <input type="range" min="0" max={length||1} step=".1" value={Math.min(elapsed,length||1)} disabled={!length}
       aria-label="Posición de la narración" aria-valuetext={clock(elapsed)+' de '+clock(length)}
       onChange={e=>{ref.current.currentTime=+e.target.value;setElapsed(+e.target.value)}}/>
     <div><span>{clock(elapsed)}</span><span>{clock(length)}</span></div>
    </div>
    <select aria-label="Velocidad de narración" value={rate} onChange={e=>{ref.current.playbackRate=+e.target.value;setRate(+e.target.value)}}>
     {[.8,1,1.25,1.5].map(n=><option key={n} value={n}>{n.toLocaleString('es')}×</option>)}
    </select>
    <button aria-label="Cerrar audioguía" onClick={reset}><X/></button>
   </div>:<button className="voice-start" onClick={()=>{start();play()}}><Headphones/>Escuchar audioguía {length>0&&<span>{clock(length)}</span>}</button>}
   {error&&<small role="status">{error}</small>}
 </div>
}
