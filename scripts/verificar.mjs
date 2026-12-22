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
assert.ok(groups.length>=19)
assert.ok(groups.every(g=>g.extras.fuentes.length&&g.extras.fuentes.every(r=>r?.referencias&&r.incertidumbre)))
assert.equal(report.issues.numErrors,0)
