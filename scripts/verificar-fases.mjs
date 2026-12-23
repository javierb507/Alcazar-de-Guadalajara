import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import Papa from 'papaparse'
import {MeshBasicMaterial} from 'three'
import {firstPalace} from '../src/firstPalace.js'
import {palace} from '../src/palace.js'
import {remains,survey} from '../src/remains.js'
import {fits,toLocal} from '../src/registration.js'
import {section} from '../src/section.js'

const data=Papa.parse(readFileSync('datos/evidencias.csv','utf8'),{header:true,skipEmptyLines:true}).data
const db=Object.fromEntries(data.map(row=>[row.id,row]))
const mat=new MeshBasicMaterial()
const mats=new Proxy({},{get:()=>mat})
const early=firstPalace(mats,db),late=palace(mats,db),current=remains(mats,db,true)
const ids=new Set()
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-4,x+' ≠ '+y)
for(const root of [early,late,current]){
 const phase=root.userData.periodo
 let count=0
 for(const g of root.children){
   const u=g.userData
   assert.equal(u.periodo,phase)
   assert.ok(u.id.startsWith(u.conjunto)&&u.conjunto.startsWith(phase+'-'))
   assert.ok(!ids.has(u.id)&&u.fuentes.every(r=>r?.referencias)&&u.incertidumbre)
   assert.ok(g.children.length&&u.envolvente.every(x=>Number.isFinite(x)&&x>0))
   ids.add(u.id)
   section(g,1.2,(...v)=>{assert.ok(v.every(Number.isFinite));count++})
 }
 assert.ok(count>0)
 console.log(phase,root.children.length,'piezas con fuentes y sección válida')
}
const group=(root,id)=>root.children.find(g=>g.userData.id===id).userData
const north=group(early,'XIII-C01-norte')
assert.ok(north.centro[2]>group(late,'XIV-M04-base').centro[2])
assert.ok(group(early,'XIII-C08-acceso').nivel==='E5')
assert.ok(!early.children.some(g=>g.userData.nombre.includes('qubba')))
assert.equal(group(late,'XIV-N01-base').nivel,'E1')
assert.equal(group(late,'XIV-N01-remate').nivel,'E5')
near(group(late,'XIV-N01-base').envolvente[1],14)
near(group(current,'Restos-Norte-lienzo').envolvente[1],10)
near(group(current,'Restos-Norte-torre').envolvente[1],14)
const [a,b]=survey.ejeUTM
const len=Math.hypot(a[0]-b[0],a[1]-b[1])
const [w,,d]=group(current,'Restos-Norte-lienzo').envolvente
// La diagonal de la caja rotada crece con el giro. Verificar el espesor sobre su normal.
const [start,end]=[a,b].map(([e,n])=>toLocal([e-survey.center[0],survey.center[1]-n]))
const vertices=current.children[0].children[0].geometry.attributes.position
const offsets=Array.from({length:vertices.count},(_,i)=>(vertices.getX(i)*(end[1]-start[1])-vertices.getZ(i)*(end[0]-start[0]))/len)
near(Math.max(...offsets)-Math.min(...offsets),2.7)
assert.ok(w>0&&d>0)
const zone=JSON.parse(readFileSync('public/geo/zona.json'))
near(fits[0].angle,zone.angle)
fits[0].offset.forEach((v,i)=>near(v,zone.offset[i]))
near(fits[0].scale,1)
near(fits[1].scale,1.025349)
for(const fit of fits){
 for(const p of fit.points){
   near(Math.hypot(...p.delta),p.distance)
   assert.equal(p.role,['A','B'].includes(p.id)?'Ajuste':'Comprobación')
 }
}
fits[1].points.slice(0,2).forEach(p=>near(p.distance,0))
assert.deepEqual(fits.map(f=>f.points.slice(2).map(p=>p.distance.toFixed(2))),[['0.78','2.53'],['0.66','2.25']])
console.log('Encaje y medidas del sector verificados')
