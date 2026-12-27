import assert from 'node:assert/strict'
import { build, defaults, transforms, steps } from './src/kit.js'
import { T, V, rad } from './src/form.js'
import { fit, angles, project } from './src/camera.js'
import { pick } from './src/gpu.js'
import fs from 'node:fs'
const kit = build(),
  s = defaults()
const skip = {
  G: [1, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 37, 38, 41, 42],
  H: [1, 2, 15, 16, 17, 18, 20, 21, 23, 24],
  PC: [2, 3],
}
const max = { A: 20, B: 14, C: 20, D: 23, E: 33, F: 17, G: 42, H: 29, I: 10, J: 6, PC: 15 }
let cnt = {},
  t = 0
for (let p of kit.list) {
  assert.ok(p.key && kit.byKey[p.key] === p)
  assert.ok((p.step && steps[p.step]) || p.display)
  assert.equal(p.page, Math.floor(p.print / 2) + 1)
  assert(p.dir.length === 3 && p.dir.every(Number.isFinite) && !p.box.isEmpty())
  assert(p.surfaces.length)
  for (const m of p.surfaces) {
    assert(m.positions.every(Number.isFinite) && m.normals.every(Number.isFinite))
    assert(m.indices.every((i) => i < m.positions.length / 3))
    assert(m.indices.length > 0 && m.indices.length % 3 === 0)
    t += m.indices.length / 3
  }
  cnt[p.code] = (cnt[p.code] || 0) + 1
}
let counts = {
  A8: 2,
  A14: 2,
  A15: 2,
  A16: 2,
  A18: 2,
  C1: 2,
  C2: 2,
  C13: 2,
  C11: 13,
  C12: 13,
  C19: 15,
  C20: 15,
  D3: 4,
  D10: 1,
  E20: 2,
  E21: 2,
  E26: 2,
  F1: 1,
  G4: 4,
  G5: 4,
  G8: 2,
  G13: 2,
  G24: 2,
  G29: 2,
  G34: 2,
  H7: 2,
  H8: 2,
  H13: 2,
  H14: 2,
  H19: 2,
  H22: 2,
  H29: 2,
  I1: 44,
  J3: 4,
  J4: 4,
  PC4: 2,
  PC5: 2,
  PC6: 2,
  PC14: 2,
  PC15: 2,
}
const expected = {}
for (let [board, n] of Object.entries(max))
  for (let i = 1; i <= n; i++) {
    if (skip[board]?.includes(i)) continue
    const key = board + i
    expected[key] = counts[key] || (['D', 'F'].includes(board) ? 2 : 1)
  }
assert.deepEqual(cnt, expected)
let base = transforms(kit, s)
assert.equal(base.length, 363)
// A partially specified joint pose must keep unspecified joints at rest.
for (const actions of [{ 'arm-r': 53 }, { head: 27 }, {}]) {
  const pose = transforms(kit, { ...s, actions })
  for (const t of pose) assert(t.w.elements.every(Number.isFinite), t.p.key)
}
assert.equal(kit.list.length, 377)
assert.equal(kit.modules.length, 14)
assert.equal(kit.byKey['shield-b5'].transfer.ids.join(''), 'ABC')
assert.equal(kit.list.filter((p) => p.transfer?.ids.includes('P')).length, 4)
const indexed = (d) => Object.fromEntries(d.map((a) => [a.p.key, a.w]))
let root = indexed(base)
for (const p of kit.list) {
  const state = { ...s, part: p.key, only: true, variant: p.variant || 'b' }
  const d = transforms(kit, state)
  assert.equal(d.length, 1, p.key)
  assert.equal(d[0].p, p)
}
for (let i = 1; i <= 14; i++) assert(transforms(kit, { ...s, progress: true, step: i }).length > 0)
for (let i = 0; i <= 100; i++) {
  let state = { ...s, actions: { body: i, head: i * 0.36, 'arm-l': i * 0.82, 'arm-r': i * 0.82 } }
  const d = transforms(kit, state)
  const m = indexed(d)
  for (let { w, p } of d) {
    assert(w.elements.every(Number.isFinite) && Math.abs(w.determinant() - 1) < 1e-5)
    if (p.arm) {
      const pivot = V([p.arm * 4.055, 12.71, 0.06])
      assert(
        pivot.clone().applyMatrix4(root[p.key].clone().invert()).applyMatrix4(w).distanceTo(pivot) < 1e-6,
      )
    }
    if (p.hatch) {
      const pivot = V([0, 13.89, 0.34])
      assert(
        pivot.clone().applyMatrix4(root[p.key].clone().invert()).applyMatrix4(w).distanceTo(pivot) < 1e-6,
      )
    }
  }
  assert(m['body-a13'].equals(m['body-b11']))
}
for (let n = 1; n <= 44; n++) {
  const d = transforms(kit, { ...s, rodLength: n, view: 'rod' })
  assert.equal(d.length, n + 4)
}
for (let explosion of [0, 50, 100])
  for (let g of ['all', ...kit.modules.map((m) => m.key)]) {
    const state = { ...s, explosion, view: g },
      d = transforms(kit, state)
    assert(d.length > 0)
    for (let angle of Object.values(angles)) {
      const c = fit(d, { ...state, yaw: angle[0], pitch: angle[1] }, 1024, 788)
      assert(Number.isFinite(c.scale) && c.scale > 0)
    }
  }
let count = 0
for (const [width, height] of [
  [1330, 846],
  [364, 461],
])
  for (let y = 0; y < 24; y++)
    for (let k = -6; k <= 6; k++) {
      const c = fit(
        base,
        { ...s, angle: 'custom', yaw: (y * Math.PI) / 12, pitch: (k * Math.PI) / 12 },
        width,
        height,
      )
      for (let { p, w } of base) {
        const b = p.box.clone().applyMatrix4(c.mat.clone().multiply(w))
        assert(Math.max(b.max.y, -b.min.y) * c.scale <= height * 0.5, p.key)
        assert(Math.max(b.max.x, -b.min.x) * c.scale <= width * 0.5, p.key)
      }
      count++
    }
console.log(count, 'camera samples OK')
for (let n = 0; n <= 3; n++) {
  let d = transforms(kit, { ...s, view: 'shoulder-l', construction: n })
  assert.equal(d.length, n === 3 ? 7 : 2)
  assert.ok(d.every((t) => t.p.surfaces.length > 0))
}
const hidden = transforms(kit, { ...s, hidden: new Set(['shield']) })
assert(!hidden.some(({ p }) => p.group === 'saber'))
const stored = transforms(kit, { ...s, view: 'shield', stowed: true })
assert.equal(stored.length, 8)
assert(!stored.some(({ p }) => p.code === 'A12'))
assert(kit.list.filter((p) => p.surfaces.some((m) => m.layer === 2)).length >= 5)
const a = transforms(kit, { ...s, variant: 'a' })
assert(!a.some(({ p }) => /^J|^I1$|^D10$|^F1$/.test(p.code)))
assert(a.some(({ p }) => p.code === 'C4'))
assert.deepEqual(indexed(transforms(kit, defaults())), root)
let c = fit(base, s, 1200, 850)
for (let [x, y, z] of [
  [0, 16.74, 1.26],
  [0, 14.99, 2.14],
  [3.6, 16.67, 1.1],
  [0, 11.41, 2],
]) {
  let [px, py] = project(c, [x, y, z])
  assert(pick(base, s, c, px, py))
}
console.log(
  'OK',
  kit.modules.length,
  'groups /',
  kit.list.length,
  'selectable parts /',
  Object.keys(cnt).length,
  'runner codes /',
  t,
  'triangles / A',
  a.length,
  'B',
  base.length,
)
if (process.argv.includes('--write')) {
  fs.writeFileSync(
    'docs/parts.json',
    JSON.stringify(
      kit.list.map((p) => {
        const { key, group, side, name, code, dir, step, page, print, joint, variant, inside } = p
        const move = p.hatch
          ? '舱盖 0–48°'
          : p.eye
            ? '颈部 ±28°，独眼相对转角为其 55%'
            : group === 'head'
              ? '颈部 ±28°'
              : p.arm
                ? '肘部 0–75°'
                : group === 'saber'
                  ? '收纳随左臂，持剑随右臂，0–75°'
                  : undefined
        const markings = [...new Set(p.surfaces.map((m) => m.layer))]
          .sort()
          .filter(Boolean)
          .map((n) =>
            n === 1
              ? p.transfer
                ? '印刷页 19 · 转印 ' + p.transfer.display + ' · ' + p.transfer.subject
                : code === 'A6'
                  ? '独眼标记 え'
                  : '印刷页 19 · 记号贴纸示意'
              : 'Dalong m120 贴标示例',
          )
        return {
          key,
          group,
          side,
          name,
          code,
          qty: 1,
          step,
          page,
          print,
          reference: 'https://manual.bandai-hobby.net/pdf/840.pdf#page=' + page,
          dir,
          joint,
          variant,
          inside,
          estimatedMotion: move,
          markings,
          ...(p.transfer
            ? { transfer: p.transfer.ids, markingPage: 19, inscription: p.transfer.subject }
            : {}),
        }
      }),
      null,
      2,
    ),
  )
}
