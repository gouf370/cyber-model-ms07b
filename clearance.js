// Mesh surface checks only. A contact may represent a pin, a fitted seam or an intersection.
import { MeshBVH } from 'three-mesh-bvh'
import { T as THREE } from './src/form.js'
import { defaults, build, transforms } from './src/kit.js'
import assert from 'node:assert/strict'
const kit = build()
const cache = new Map()
function bvh(p) {
  if (cache.has(p)) return cache.get(p)
  const g = new THREE.BufferGeometry()
  const vertices = [],
    index = []
  for (const m of p.surfaces) {
    if (m.layer) continue
    let o = vertices.length / 3
    for (let v of m.positions) vertices.push(v)
    for (let i of m.indices) index.push(o + i)
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  g.setIndex(index)
  const tree = new MeshBVH(g, { maxLeafTris: 8 })
  g.boundsTree = tree
  cache.set(p, tree)
  return tree
}
function describe(a, b) {
  const fromB = a.w.clone().invert().multiply(b.w)
  const box = new THREE.Box3()
  const line = new THREE.Line3()
  bvh(a.p).bvhcast(bvh(b.p), fromB, {
    intersectsTriangles: (ta, tb) => {
      if (ta.intersectsTriangle(tb, line, true)) {
        box.expandByPoint(line.start)
        box.expandByPoint(line.end)
      }
      return false
    },
  })
  return [box.min, box.max]
    .map((v) =>
      v
        .toArray()
        .map((x) => x.toFixed(2))
        .join(','),
    )
    .join(' / ')
}
function contacts(a, b) {
  if (!a.p.box.clone().applyMatrix4(a.w).intersectsBox(b.p.box.clone().applyMatrix4(b.w))) return false
  const fromB = a.w.clone().invert().multiply(b.w)
  return bvh(a.p).intersectsGeometry(bvh(b.p).geometry, fromB)
}
function sample(scope, left, right, motion) {
  const counts = {},
    total = motion.length
  for (let [i, opts] of motion.entries()) {
    const d = transforms(kit, { ...defaults(), ...opts })
    const A = d.filter((a) => left(a.p)),
      B = d.filter((a) => right(a.p))
    assert(A.length > 0 && B.length > 0)
    for (let a of A)
      for (let b of B)
        if (a.p !== b.p && contacts(a, b)) {
          let pair = a.p.code + ' × ' + b.p.code
          if (process.argv.includes('--detail') && [0, 10, 20].includes(i) && !counts[pair]?.includes(i))
            console.log(pair, i, describe(a, b))
          ;(counts[pair] ??= []).push(i)
        }
  }
  console.log(
    scope,
    total,
    'samples',
    Object.entries(counts)
      .map(([k, arr]) => k + ' [' + arr[0] + '–' + arr.at(-1) + ']')
      .join(', ') || 'no surface contacts',
  )
  return counts
}
const poses = (fn) => Array.from({ length: 21 }, (_, i) => fn(i / 20))
const hits = sample(
  'hatch',
  (p) => p.hatch,
  (p) => p.group === 'body' && !p.hatch,
  poses((u) => ({ actions: { body: u * 100 } })),
)
assert.deepEqual(hits, {})
const neck = sample(
  'head',
  (p) => p.group === 'head' && !p.inside,
  (p) => p.group === 'body' && !p.inside,
  poses((u) => ({ actions: { head: -28 + u * 56 } })),
)
assert.deepEqual(neck, {})
const fore = sample(
  'shield',
  (p) => p.group === 'shield',
  (p) => p.group === 'arm-l' || p.group === 'shoulder-l' || p.group === 'leg-l',
  poses((u) => ({ actions: { 'arm-l': 75 * u } })),
)
assert.deepEqual(fore, {})
const stored = sample(
  'holster',
  (p) => p.group === 'saber',
  (p) => p.group === 'shield',
  [{}],
)
assert.deepEqual(stored, {})
const held = sample(
  'saber',
  (p) => p.group === 'saber',
  (p) => p.group === 'arm-r' || p.group === 'rod' || p.group === 'shoulder-r' || p.group === 'leg-r',
  poses((u) => ({ actions: { 'arm-r': 75 * u }, sword: true })),
)
assert.deepEqual(held, {})
const lash = sample(
  'rod',
  (p) => p.group === 'rod',
  (p) => p.group === 'arm-r' || p.group === 'leg-r',
  poses((u) => ({ actions: { 'arm-r': 75 * u } })),
)

assert.deepEqual(lash, {})
const lengths = sample(
  'rod lengths',
  (p) => p.group === 'rod' && p.tip,
  (p) => ['saber', 'arm-r', 'leg-r'].includes(p.group),
  Array.from({ length: 44 }, (_, i) => ({ rodLength: i + 1, sword: true })),
)
assert.deepEqual(lengths, {})
