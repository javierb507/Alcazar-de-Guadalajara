import assert from 'node:assert/strict'
import {origin,walls,references,visibleWalls,centuries} from '../src/walls.js'
import {readFileSync} from 'node:fs'

const {center}=JSON.parse(readFileSync(new URL('../public/geo/zona.json',import.meta.url)))
const palace=walls.find(w=>w.id==='N02').points[0]
assert.deepEqual([origin[0]+palace[0],origin[1]-palace[1]],center)
assert.equal(walls.length,new Set(walls.map(w=>w.id)).size)
for(const item of walls){
  for(const key of ['name','phase','type','status','level','uncertainty'])assert.ok(item[key],item.id)
  assert.ok(item.range[0]>=9 && item.range[1]<=21 && item.range[0]<=item.range[1])
  assert.ok(item.refs.length)
  for(const id of item.refs){
    const [title,date,url,page]=references[id]
    assert.ok(title && date && new URL(url).protocol==='https:' && page>0,id)
  }
  assert.ok(item.label ? item.points.length===1 : item.points.length>=2)
  assert.ok(item.points.every(pt=>pt.length===2 && pt.every(n=>n>=0 && n<=1800)))
}
const view=(first,second=0,guesses=true,alternative='both')=>
  Object.fromEntries(visibleWalls({first,second,guesses,alternative}).map(w=>[w.id,w]))
for(let n=9;n<9+centuries.length;n++)assert.ok(Object.keys(view(n)).length)
assert.deepEqual(Object.keys(view(9)),['A07'])
assert.deepEqual(Object.keys(view(10,0,true,'east')),['A08'])
assert.ok(!view(14,0,false).O03)
assert.ok(!view(14).N03 && view(15).N03)
const south=view(14,17)
assert.equal(south.S01.change,'changed')
assert.equal(south.S02.change,'lost')
assert.equal(south.S04.change,'lost')
assert.equal(south.S05.change,'added')
assert.equal(south.E01.change,'same')
assert.equal(view(17,14).S05.change,'lost')
assert.ok(!view(21).S01 && view(21).E01 && view(21).O01 && view(21).E04)
console.log(walls.length,'fichas verificadas y',centuries.length,'épocas con datos')
