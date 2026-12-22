import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {gates,localAxis,makeRampart,pilot,dimensions} from '../src/rampart.js'
import {walls} from '../src/walls.js'

const {center}=JSON.parse(readFileSync(new URL('../public/geo/zona.json',import.meta.url)))
const axis=localAxis(center)
assert.deepEqual(pilot.points[0],walls.find(w=>w.id==='S01').points[0])
assert.deepEqual(pilot.points.at(-1),walls.find(w=>w.id==='E01').points[0])
const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
mat.userData.tile=2
const mats={stone:mat,ashlar:mat,brick:mat,dark:mat}
const [x,z]=axis.at(-1),[a,b]=axis.at(-2)
const tangent=new T.Vector3(x-a,0,z-b).normalize()
const outward=new T.Vector3(-tangent.z,0,tangent.x)
const height=(u,v)=>(u-x)*.01+(v-z)*.03

for(const h of [dimensions.min,dimensions.height,dimensions.max]){
  const group=makeRampart(center,height,mats,h)
  assert.equal(group.userData.level,'E5')
  assert.ok(group.children.length<=6)
  for(const {geometry} of group.children){
    for(const attr of Object.values(geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
    assert.ok(geometry.index.array.every(i=>i<geometry.attributes.position.count))
  }
  function hits(dx,y){
    const from=new T.Vector3(x,y,z).addScaledVector(outward,10).addScaledVector(tangent,dx)
    return new T.Raycaster(from,outward.clone().negate(),0,20).intersectObject(group).length
  }
  assert.equal(hits(0,2),0,'El vano debe quedar abierto')
  assert.ok(hits(0,5) && hits(-3,2) && hits(3,2),'El vano debe quedar enmarcado')
  assert.ok(hits(-15,h-1) && !hits(-15,h+3),'El lienzo debe seguir la altura del adarve')
  const box=new T.Box3().setFromObject(group)
  assert.ok(box.min.x<axis[0][0] && box.max.x>x)
  for(const {geometry} of group.children)geometry.dispose()
}
console.log('Calnuevas · extremos, vano de Bejanque y tres alturas verificados')

// Comprobar los accesos por dentro y por fuera, con el nivel del suelo local.
const access=gates(center)
const full=makeRampart(center,height,mats,dimensions.height,true)
const limited=makeRampart(center,height,mats,dimensions.height,false)
assert.deepEqual(full.userData.lines.slice().sort(),['E02','E05','E06','O02','O03','S02'])
assert.deepEqual(limited.userData.lines,['S02'])
for(const id of full.userData.lines){
  const item=walls.find(w=>w.id===id)
  assert.ok(item.type==='Lienzo' && item.range[0]<=14 && item.range[1]>=14)
}
function blocked(model,id,u,v,du,dv,y=1.5){
  const {point:[x,z],dir:[dx,dz]}=access[id]
  const origin=new T.Vector3(x+dx*u-dz*v,height(x,z)+y,z+dz*u+dx*v)
  const ray=new T.Vector3(dx*du-dz*dv,0,dz*du+dx*dv)
  return new T.Raycaster(origin,ray.clone().normalize(),0,ray.length()).intersectObject(model).length>0
}
for(const [id,side] of [['market',-1],['feria',1]]){
  assert.ok(!blocked(full,id,side*9,3.29,-side*9,0),id+' · acceso lateral')
  assert.ok(!blocked(full,id,0,3.29,0,-10),id+' · giro y salida')
  assert.ok(blocked(full,id,0,12,0,-10),id+' · proa cerrada')
}
for(const [id,u] of [['postigo',6.85],['madrid',0],['bejanque',0]]){
  assert.ok(!blocked(full,id,u,6,0,-12),id+' · paso abierto')
  assert.ok(blocked(full,id,u,6,0,-12,6),id+' · fábrica sobre el arco')
}
assert.ok(blocked(full,'postigo',0,8,0,-16),'Torre cuadrada junto al Postigo')
assert.ok(!blocked(limited,'madrid',0,8,0,-16,6),'Ocultar Alcallería')
console.log('Recinto · seis trazas, cinco accesos y filtro de hipótesis verificados')
