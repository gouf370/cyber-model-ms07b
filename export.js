import assert from 'node:assert/strict'
import fs from 'node:fs'
import { build, defaults, transforms } from './src/kit.js'
import { exportModel } from './src/glb.js'
import { T } from './src/form.js'
import { validateBytes } from 'gltf-validator'
const kit = build()
fs.mkdirSync('artifacts', { recursive: true })
for (const [name, extra] of Object.entries({
  'MS-07B': {},
  'MS-07A': { variant: 'a', explosion: 100, decals: 'plain' },
  shield: { view: 'shield', stowed: true },
  elbow: {
    sword: true,
    decals: 'photo',
    rodLength: 27,
    actions: { head: 18, body: 100, 'arm-l': 75, 'arm-r': 55 },
  },
  study: { construction: 1, view: 'shoulder-l' },
  antenna: { part: 'head-c7', only: true },
})) {
  const state = { ...defaults(), ...extra }
  const { bytes, parts, groups } = exportModel(kit, state)
  const doc = JSON.parse(
    new TextDecoder().decode(bytes.subarray(20, 20 + new DataView(bytes.buffer).getUint32(12, true))),
  )
  const draws = transforms(kit, state)
  assert.equal(parts, draws.length)
  const worldMatrix = (n) =>
    new T.Matrix4().compose(
      new T.Vector3(...n.translation),
      new T.Quaternion(...(n.rotation || [0, 0, 0, 1])),
      new T.Vector3(1, 1, 1),
    )
  for (let gi of doc.scenes[0].nodes) {
    const parent = doc.nodes[gi]
    for (let ni of parent.children) {
      const child = doc.nodes[ni]
      const { p, w } = draws.find(({ p }) => p.key === child.extras.key)
      const real = new T.Vector3(...p.center).applyMatrix4(w).multiplyScalar(0.01)
      const observed = new T.Vector3().applyMatrix4(worldMatrix(child)).applyMatrix4(worldMatrix(parent))
      assert(real.distanceTo(observed) < 0.000001, p.key)
    }
  }
  const result = await validateBytes(bytes, { uri: name + '.glb', maxIssues: 8 })
  console.log(name, {
    parts,
    groups,
    bytes: bytes.length,
    triangles: result.info.totalTriangleCount,
    errors: result.issues.numErrors,
    warnings: result.issues.numWarnings,
    info: result.issues.numInfos,
  })
  if (result.issues.numErrors || result.issues.numWarnings) console.log(result.issues.messages.slice(0, 2))
  assert.equal(result.issues.numErrors, 0)
  assert.equal(result.issues.numWarnings, 0)
  if (name === 'MS-07B') fs.writeFileSync('artifacts/MS-07B.glb', bytes)
}
