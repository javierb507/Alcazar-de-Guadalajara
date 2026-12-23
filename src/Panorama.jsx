import React,{useState} from 'react'
import {RotateCcw,BookOpen} from 'lucide-react'

// Numeración de Navarro, fig. 7. Puntos locales en la hipótesis del XIV.
const readings=[
  [4,'Torre de los Infantes',[24,17,-42],'El cuerpo alto de la izquierda se asocia a la torre del barranco. La identificación es discutible. El alzado conservado supera 14 m, pero la silueta no fija su remate.','W01 · N05'],
  [3,'Qubba central',[-1.5,13,-42],'El cuerpo axial emerge en el centro. La sala excavada apoya su posición. La cubierta ceremonial y su altura son propuestas por analogía.','W01 · N06–N08'],
  [2,'Torre de acceso',[-26.5,13,-40],'Navarro sitúa la puerta al oeste, a la derecha de la vista. Se interpretan dos cuerpos y almenas. Otra lectura identifica la puerta de la Alcallería.','W01 · W02 · N04'],
  [1,'Acceso oculto',[-26.5,3,-40],'San Antolín, en primer plano en el dibujo, ocultaría el arco inferior. Se deja visible en la maqueta para señalar su posición. La supuesta ladronera sigue en duda.','W02 · N04'],
  [5,'Vano del Alamín',[26,4,-25],'El dibujante destaca el mirador de la alhanía oriental. Los demás huecos apenas se leen. Su omisión no demuestra que estuvieran cerrados.','W03 · N11 · E02']
]
const source='https://commons.wikimedia.org/wiki/File:Anthonis_van_den_Wijngaerde_(1565)_Guadalajara.png'
export function Panorama({reset}){
 const [active,setActive]=useState(4)
 const [more,setMore]=useState(false)
 const [,name,,note,refs]=readings.find(r=>r[0]===active)
 return <>
   {readings.map(([id,text,point])=><button key={id} className={'view-pin'+(id===active?' chosen':'')} data-anchor={point.join(',')} aria-label={text} onClick={()=>{setActive(id);setMore(false)}}>{id}</button>)}
   <aside className="view-study">
    <div className="study-row"><b>Wyngaerde · 1565</b><button title="Recuperar encuadre" aria-label="Recuperar encuadre" onClick={reset}><RotateCcw/></button><button aria-pressed={more} title="Ficha del encuadre" aria-label="Ficha del encuadre" onClick={()=>setMore(!more)}><BookOpen/></button></div>
    <a className="drawing" href={source} target="_blank" rel="noreferrer"><img src={import.meta.env.BASE_URL+'geo/wyngaerde-1565.png'} alt="Panorámica de Guadalajara desde el Henares, 1565. Abrir la reproducción completa"/><i/></a>
    {more?<><p>Encuadre de ensayo en metros respecto al centro de la alberca. Cámara (63, 22, −165) hacia (0, 6, −18), campo vertical de 30°. En pantallas estrechas se amplía el campo vertical. X apunta al Alamín, Y hacia arriba y Z hacia la entrada sur.</p>
    <p>La vista de 1565 permite cotejar los solapes del norte. La perspectiva compuesta y el relieve ilustrativo impiden medir alturas o recuperar una estación exacta. La maqueta del XIV excluye la barrera, la puerta SO y la posible cava atribuidas al XV (X01–X04). Quedan ocultas o fuera de campo desde este frente.</p>
    <a target="_blank" href={source}>Dibujo · Wikimedia Commons · PDM 1.0 ↗</a>
    <small>Anton van den Wyngaerde. Reproducción sin modificar, con localizador superpuesto. Biblioteca Nacional de Austria según Pradillo, pp. 40–41.</small></>:<>
    <div className="study-row">{readings.map(([id,label])=><button key={id} title={label} aria-pressed={id===active} onClick={()=>setActive(id)}>{id}</button>)}</div>
    <strong>{name}</strong><p>{note}</p><small>{refs} · interpretación</small></>}
    <a target="_blank" href={__NAVARRO_PDF__+'#page=30'}>Numeración del dibujo · fig. 7 ↗</a>
   </aside>
 </>
}
