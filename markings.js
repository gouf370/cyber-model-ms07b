// The front digitization should survive plate folds, material changes and
// rotations of the forearm. These checks use the very same triangles as GLB.
import assert from 'node:assert/strict'
import { build, defaults, transforms } from './src/kit.js'
import { C, V, T } from './src/form.js'
import { fit, project } from './src/camera.js'
import { raster } from './src/raster.js'
import { exportModel } from './src/glb.js'
import { pick } from './src/gpu.js'
const kit = build(),
  face = kit.byKey['shield-b5']
const decals = face.surfaces.filter((m) => m.layer > 0)
assert.deepEqual(new Set(decals.map((m) => m.col)), new Set([C.yellow, C.transfer, C.carrier]))
const points = [],
  crest = [],
  letters = []
let faces = 0
for (const { positions: P, normals: N, indices: I, col } of decals) {
  const bias = col === C.yellow ? 0.00265 : col === C.carrier ? 0.00071 : 0.0018
  for (let i = 0; i < I.length; i += 3) {
    const tri = []
    for (let k = 0; k < 3; k++) {
      const index = I[i + k] * 3,
        [x, y, z] = P.subarray(index, index + 3)
      assert(
        Math.abs(z + 0.188 * Math.abs(x) + (y > 0 ? 0.126 * y : -0.097 * y) - 0.171 - bias) < 1e-6,
        'B5 film spacing',
      )
      assert(N[index + 2] > 0.951, 'B5 front normal')
      tri.push([x, y, z])
      if (y < -0.02) {
        points.push([x, y, z])
        if (col === C.yellow) crest.push([x, y, z])
        else letters.push([x, y, z])
      }
    }
    for (let k = 0; k < 2; k++)
      assert(!tri.some((p) => p[k] < -1e-7) || !tri.some((p) => p[k] > 1e-7), 'triangle straddles crease')
    faces++
  }
}
const box = (pts) => new T.Box3().setFromPoints(pts.map(V))
const cap = box(letters),
  emblem = box(crest)
assert(Math.abs(cap.min.x + cap.max.x) < 1e-6)
assert(Math.abs(emblem.min.x + emblem.max.x) < 1e-6)
assert(Math.abs(cap.max.x * 2 - 1.907) < 0.001)
assert(Math.abs(emblem.max.x / cap.max.x - 0.752) < 0.002)
assert(emblem.max.y > cap.min.y && emblem.max.y < cap.min.y + 0.095)
const state = { ...defaults(), view: 'shield', marking: true, yaw: 0, pitch: 0 }
function frame(W, H, opts = {}) {
  const s = { ...state, ...opts },
    d = transforms(kit, s),
    b = d.find((e) => e.p === face)
  const c = fit(d, s, W, H),
    world = (p) => V(p).applyMatrix4(b.w).toArray()
  const pixel = (xyz) => project(c, world(xyz))
  const v = box(points.map(pixel))
  assert(
    v.min.x > W * 0.038 && v.max.x < W * 0.962 && v.min.y > H * 0.055 && v.max.y < H * 0.945,
    'cropped study',
  )
  assert(Math.abs(pixel([-1, -0.5, 0])[1] - pixel([1, -0.5, 0])[1]) < 1e-5)
  const [x, y] = pixel([0.21, -0.816, 0])
  assert.equal(pick(d, s, c, x, y).key, face.key)
  return raster(d, s, c, true)
}
// Segment the two inks in a front render and measure the actual visible
// contours. Ignore tiny raster fragments, never rely on a text string alone.
function components(mask, w, h) {
  const boxes = []
  const queue = new Int32Array(mask.length)
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    let n = 1,
      head = 0,
      left = w,
      right = 0,
      top = h,
      bottom = 0
    queue[0] = i
    mask[i] = 0
    while (head < n) {
      let k = queue[head++],
        x = k % w,
        y = (k / w) | 0
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
      for (let v of [k - w, k + w, k - 1, k + 1])
        if (mask[v]) {
          queue[n++] = v
          mask[v] = 0
        }
    }
    if (n > 56) boxes.push({ left, right, top, bottom, n })
  }
  return boxes
}
const w = 1690,
  h = 1740,
  front = frame(w, h)
const classify = (f) =>
  Uint8Array.from(
    front.ids,
    (_, j) => +f(front.pixels[4 * j], front.pixels[4 * j + 1], front.pixels[4 * j + 2]),
  )
const white = components(
  classify((r, g, b) => r > 174 && g > 174 && b > 170),
  w,
  h,
)
const holes = components(
  classify((r, g, b) => !(r > 150 && g > 113 && b < 99)),
  w,
  h,
).filter((b) => b.left > 0 && b.right < w - 1 && b.top > 0 && b.bottom < h - 1)
const small = white.filter((b) => b.bottom - b.top < 80)
const large = white.filter((b) => b.bottom - b.top > 120)
assert.equal(small.length, 'PRINCIPALITYOF'.length, 'small inscription')
assert.equal(large.length, 4, 'ZEON')
assert.equal(holes.length, 4, 'negative spaces in the crest')
const plain = frame(425, 600, { decals: 'plain' }),
  signed = frame(425, 600)
assert(!plain.pixels.some((c, i) => i % 4 === 0 && c > 130))
assert(signed.pixels.some((c, i) => i % 4 === 0 && c > 190))
for (const [W, H] of [
  [1270, 700],
  [390, 580],
  [812, 241],
])
  for (const t of [0, 37.5, 75]) {
    const a = frame(W, H, { actions: { 'arm-l': t } })
    assert(a.pixels.some((x, k) => k % 4 === 0 && x > 183))
  }
for (const mode of ['plain', 'guide', 'photo']) {
  const s = { ...state, part: face.key, only: true, decals: mode }
  const { bytes } = exportModel(kit, s)
  const doc = JSON.parse(
    new TextDecoder().decode(bytes.subarray(20, 20 + new DataView(bytes.buffer).getUint32(12, true))),
  )
  const inks = doc.materials.filter((m) => m.name.startsWith('marking / '))
  assert.equal(inks.length, { plain: 0, guide: 2, photo: 3 }[mode])
  assert(inks.every((m) => m.pbrMetallicRoughness.metallicFactor === 0))
  const info = doc.nodes.find((n) => n.extras?.key === face.key).extras
  assert.equal(info.transfer, mode === 'plain' ? undefined : 'A / B / C')
  assert.equal(info.markingPage, mode === 'plain' ? undefined : 19)
}
for (const key of [
  'arm-r-d12',
  'arm-r-d13',
  'arm-l-d12',
  'arm-l-d13',
  'shield-a10',
  'body-a17',
  'pack-a1',
  'pack-a2',
  'head-c17',
])
  assert(
    kit.byKey[key].surfaces.some((m) => m.layer === 1),
    key,
  )
assert(!kit.byKey['leg-l-d5'].surfaces.some((m) => m.layer === 1 && m.col === C.shadow))
console.log(
  'B5',
  faces,
  'triangles /',
  small.length,
  'upper letters /',
  large.length,
  'lower letters /',
  holes.length,
  'crest openings. Plain, guide and photo GLB OK.',
)
