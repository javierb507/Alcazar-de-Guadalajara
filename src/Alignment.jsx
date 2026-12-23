import React from 'react'
import {fits} from './registration'
import {X} from 'lucide-react'

export function Alignment({index,change,close}){
 const fit=fits[index]
 const report=JSON.stringify({active:fit.name,adjustments:fits},null,2)
 return <>
  <svg className="fit-markers" aria-hidden="true">
   <defs><marker id="arrow" orient="auto" markerWidth="5" markerHeight="5" refX="4" refY="2.5"><path d="M0 0 L5 2.5 L0 5Z" fill="white"/></marker></defs>
   {fit.points.map(p=><g key={p.id} data-control={p.id}>
    <circle r="5" fill={p.role==='Ajuste'?'#43d7dc':'#ffc04a'} stroke="black"/>
    <line stroke="white" strokeWidth="2" markerEnd="url(#arrow)"/>
    <text textAnchor={p.id==="B"?"end":"start"} x={p.id==="B"?-9:9} y="-10">{p.id} · {p.distance.toFixed(2)} m</text>
   </g>)}
  </svg>
  <aside className="geo-info fit-panel">
   <button className="close" aria-label="Cerrar ajuste" onClick={close}><X/></button>
   <h2>Puntos de control</h2>
   <div className="geo-modes">{fits.map((f,i)=><button key={i} aria-pressed={i===index} onClick={()=>change({fit:i})}>{f.name}</button>)}</div>
   <p>Escala XY ×{fit.scale.toFixed(6)} · giro {(fit.angle*180/Math.PI).toFixed(3)}°</p>
   <small>Cian A–B · ajuste. Oro C–D · comprobación. Flechas del modelo a la ortofoto, ampliadas ×5. Distancias reales en planta.</small>
   {fit.points.map(p=><details key={p.id}><summary>{p.id} · {p.name} · {p.distance.toFixed(2)} m</summary>
    <p>{p.role} · {p.ref} · Navarro fig. 3 · XIV<br/>{p.source} · julio de 2024</p>
    <small>{fit.crs} · E, N (m)<br/>Foto {p.observedUTM.map(x=>x.toFixed(2)).join(', ')}<br/>Modelo {p.modelUTM.map(x=>x.toFixed(2)).join(', ')}<br/>Δ {p.delta.map(x=>x.toFixed(2)).join(', ')}</small>
   </details>)}
   <a download="ajustes-ETRS89.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(report)}>Descargar ambos ajustes · JSON</a>
  </aside>
 </>
}
