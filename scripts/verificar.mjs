import fs from 'node:fs'
import validator from 'gltf-validator'
import assert from 'node:assert/strict'
const raw=fs.readFileSync(process.argv[2]||'entregas/Al-Faray-XIV.glb')
const report=await validator.validateBytes(new Uint8Array(raw),{maxIssues:20})
console.log(JSON.stringify(report.issues).slice(0,1250), report.info)
const gltf=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)))
const groups=gltf.nodes.filter(n=>n.extras?.nivel)
console.log(groups.length,'grupos',gltf.meshes.length,'mallas',gltf.images.length,'mapas')
assert.equal(new Set(groups.map(g=>g.extras.id)).size,groups.length)
const phase=gltf.nodes.find(n=>n.extras?.periodo&&!n.extras.nivel)?.extras.periodo
assert.ok(groups.length>=({XIII:10,XIV:35,Restos:5})[phase])
assert.ok(groups.every(({extras:g})=>g.periodo===phase&&g.incertidumbre&&g.id.startsWith(g.conjunto)))
if(phase==='XIV'){
 const tower=groups.filter(g=>g.extras.conjunto==='XIV-N01')
 assert.ok(tower.some(g=>g.extras.id==='XIV-N01-base'&&g.extras.nivel==='E1'))
 assert.ok(tower.some(g=>g.extras.id==='XIV-N01-remate'&&g.extras.nivel==='E5'))
}
assert.ok(groups.every(g=>g.extras.fuentes.length&&g.extras.fuentes.every(r=>r?.referencias&&r.incertidumbre)))
assert.equal(report.issues.numErrors,0)
