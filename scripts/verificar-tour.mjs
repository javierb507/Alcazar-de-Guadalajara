import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import Papa from 'papaparse'
import {inventoryPage,narration} from '../src/narration.js'
import {stops} from '../src/tour.js'
import {linkFor,readRoute} from '../src/routes.js'

const data=Papa.parse(readFileSync('datos/evidencias.csv','utf8'),{header:true,skipEmptyLines:true}).data
const sources=Papa.parse(readFileSync('datos/fuentes.csv','utf8'),{header:true,skipEmptyLines:true}).data
assert.equal(stops.length,7)
assert.deepEqual(Object.keys(narration),stops.map(s=>s.id))
assert.equal(new Set(stops.map(s=>s.id)).size,stops.length)
for(const [i,s] of stops.entries()){
  const chapter=narration[s.id]
  assert.equal(chapter.cues.length,chapter.paragraphs.length,s.id)
  assert.equal(chapter.cues[0],0,s.id)
  assert.ok(chapter.cues.every((t,i,all)=>Number.isFinite(t)&&(!i||t>all[i-1])),s.id)
  const audio=readFileSync('src/audio/'+s.id+'.mp3')
  assert.ok(audio.length>0&&audio.toString('ascii',0,3)==='ID3',s.id)
  assert.ok(chapter.sources.length&&chapter.paragraphs.length&&chapter.paragraphs.every(p=>p.trim()))
  for(const [id,page,label] of chapter.sources){
    const row=sources.find(r=>r.id===id)
    assert.ok(row?.url.startsWith('https://')&&label,id)
    assert.ok(Number.isInteger(page)&&page>=0&&page<=Number(row.paginas_pdf),id)
  }
  assert.ok(s.refs.every(id=>chapter.refs.includes(id)),s.id)
  for(const id of chapter.refs){
    assert.ok(data.some(r=>r.id===id&&r.referencias&&r.evidencia),id)
    assert.ok(Number.isInteger(inventoryPage[id])&&inventoryPage[id]>0,id)
  }
  assert.equal(s.eye[1],1.65)
  assert.ok(s.title&&s.text&&s.limit&&s.refs.length)
  assert.equal(readRoute('#tour/'+s.id).step,i)
  assert.equal(linkFor({page:'tour',step:i}),'#tour/'+s.id)
}

for(const hash of [
  '#tour','#maqueta','#1565','#1565?pin=3','#restos','#sector','#xiii','#murallas','#murallas-3d','#mapa',
  '#maqueta?view=walk&cam=1,1.65,5,0,3,-2,66',
  '#xiii?cut=1.2&paint=1&part=XIII-C08-acceso',
  '#mapa?mode=overlay&mix=35&sector=1&fit=1&cam=0,0,180,0,0.001,1',
  '#mapa?mode=compare&split=15.4&street=1&contours=1',
  '#murallas?first=14&second=17&opacity=30&panel=S01',
  '#murallas-3d?stop=bejanque&walk=9.5&proposals=0'
]){
  const state=readRoute(hash)
  assert.deepEqual(readRoute(linkFor(state)),state,hash)
}
assert.equal(readRoute('#tour/desconocida').step,0)
assert.equal(readRoute('#mapa?mode=otro&mix=450').options.mix,50)
assert.equal(readRoute('#mapa?cam=1,2,NaN,4,0,0').cam,null)
assert.equal(readRoute('#murallas?first=0').options.first,14)
assert.equal(readRoute('#maqueta?torre=999999').params.torre,19.5)
console.log('Tour, relatos, fichas, enlaces y parámetros verificados')
