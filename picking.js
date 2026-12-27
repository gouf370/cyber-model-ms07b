import assert from 'node:assert/strict'
import { build, defaults, transforms } from './src/kit.js'
import { fit, angles } from './src/camera.js'
import { raster } from './src/raster.js'
import { pick } from './src/gpu.js'
const kit = build(),
  w = 112,
  h = 112
let miss = []
for (let p of kit.list) {
  const s = Object.assign(defaults(), {
    part: p.key,
    only: true,
    variant: p.variant || 'b',
    view: p.group,
    decals: 'photo',
  })
  ;[s.yaw, s.pitch] = kit.groups[p.group].angle
  const d = transforms(kit, s),
    c = fit(d, s, w, h)
  const { ids } = raster(d, s, c, true)
  let best = -1,
    ix = 1
  for (let i = w + 1; i < w * (h - 1) - 1; i++) {
    if (ids[i] !== p.index + 1) continue
    let r = Math.min(i % w, w - (i % w) - 1, Math.floor(i / w), h - 1 - Math.floor(i / w)),
      j = 0
    for (; j < r; j++) if (!ids[i + j] || !ids[i - j] || !ids[i - w * j] || !ids[i + w * j]) break
    if (j > best) {
      best = j
      ix = i
    }
  }
  if (best < 0 || pick(d, s, c, ix % w, Math.floor(ix / w))?.key !== p.key) miss.push(p.key)
}
console.log(kit.list.length, 'isolated picking samples, missed', miss)
assert.deepEqual(miss, [])
for (let [name, state] of Object.entries({
  body: { view: 'body' },
  head: { view: 'head' },
  rear: { angle: 'rear', yaw: Math.PI, pitch: 0 },
  arms: { view: 'arm-l' },
  dupes: { view: 'rod' },
  exploded: { explosion: 85 },
  stow: { view: 'shield', stowed: true, yaw: kit.groups.shield.angle[0] + Math.PI, pitch: 0.09 },
})) {
  const s = Object.assign(defaults(), state)
  const d = transforms(kit, s),
    c = fit(d, s, 440, 400)
  const { ids } = raster(d, s, c, true)
  let different = [],
    n = 0
  for (let j = 12; j < 399; j += 22)
    for (let i = 12; i < 439; i += 22) {
      let k = j * 440 + i,
        id = ids[k]
      if (id && ids[k - 1] === id && ids[k + 1] === id && ids[k - 440] === id && ids[k + 440] === id) {
        let p = pick(d, s, c, i, j),
          expect = kit.list[id - 1]
        n++
        if (p?.key !== expect.key) different.push([p?.key, expect.key])
      }
    }
  console.log(name, n, 'interior hit points, different', JSON.stringify(different.slice(0, 8)))
  assert(n > 0)
  assert.deepEqual(different, [])
}
