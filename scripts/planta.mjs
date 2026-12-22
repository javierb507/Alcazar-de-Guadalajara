import {readFileSync,writeFileSync} from 'node:fs'
import Papa from 'papaparse'
import {MeshBasicMaterial} from 'three'
import {palace} from '../src/palace.js'
import {section} from '../src/section.js'
const read=path=>Papa.parse(readFileSync(path,'utf8'),{header:true,skipEmptyLines:true}).data
const db=Object.fromEntries(read('datos/evidencias.csv').map(r=>[r.id,r]))
const m=new MeshBasicMaterial()
const building=palace(new Proxy({},{get:()=>m}),db)
const groups=building.children.map(g=>g.userData)
writeFileSync('entregas/Registro-XIV.json',JSON.stringify({...building.userData,grupos:groups},null,2))
const level=1.2
const parts=building.children.map(g=>{
 let d=''
 section(g,level,(...a)=>{d+='M'+a.map(n=>+n.toFixed(5)).join(' ')+'Z'})
 if(!d)return ''
 const id=g.userData.id
 return '<path id="'+id+'" d="'+d+'"><title>'+g.name+'</title></path>'
}).join('\n')
writeFileSync('entregas/Seccion-XIV.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="480mm" viewBox="0 0 420 480">
<title>Alcázar de Guadalajara · hipótesis de planta del siglo XIV</title>
<rect width="420" height="480" fill="#faf7ef"/>
<g fill="#273c35" font-family="Helvetica, sans-serif" font-size="4">
<text x="21" y="21" letter-spacing="1">AL-FARAY   /   SIGLO XIV</text>
<text x="20" y="38" font-family="Georgia,serif" font-size="11">Alcázar Real de Guadalajara</text>
<text x="21" y="49">Sección horizontal a 1,20 m sobre la cota local del patio · reconstrucción hipotética</text>
<path d="M20 56H400M20 416H400" stroke="#998665" stroke-width=".35"/>
<g transform="translate(207 241) scale(4)">
<rect x="-13.7" y="-13.7" width="27.4" height="27.4" fill="#d9dec9"/>
<path d="M-.95 -14h1.9v28h-1.9zM-14 -.95h28v1.9h-28z" fill="#faf7ef"/>
<rect x="-6.5" y="-8.5" width="13" height="17" fill="#e2cfae"/>
<rect x="-4.6" y="-6.6" width="9.2" height="13.2" fill="#75ada9"/>
<g fill="#273c35" stroke="#273c35" stroke-width=".017" stroke-linejoin="round">${parts}</g>
</g>
<text x="381" y="75" text-anchor="middle" font-size="6">N</text>
<path d="M381 80l-4 17 4-3 4 3Z"/>
<text x="21" y="430">Hipótesis basada en Navarro Palazón (2007), fig. 3. Ejes regularizados y norte aproximado.</text>
<text x="21" y="439">Muros cortados en verde oscuro. Patio, andenes y alberca en proyección esquemática.</text>
<text x="21" y="448">Se incluyen cinco tramos hipotéticos en la terraza del Alamín. El dibujo carece de validación topográfica.</text>
<text x="21" y="463">Escala 1∶250 en impresión al 100 % · 420 × 480 mm</text>
<path d="M300 457h80v4h-80Z" stroke="#273c35" stroke-width=".35" fill="none"/>
<path d="M300 457h20v4h-20ZM340 457h20v4h-20Z"/>
<text x="300" y="454">0</text><text x="339" y="454">10</text><text x="378" y="454">20 m</text>
</g></svg>`)
