import { transferInfo } from './transfers.js'
import { T, X, Y, O, rad, mul, hand, around, trans } from './form.js'

import { head } from './head.js'
import { body, pack } from './torso.js'
import { waist, leg } from './lower.js'
import { arm, shoulder, hornStudy } from './arms.js'
import { gear, extras } from './gear.js'

export const steps = [
  null,
  ['胸部与背包', '把驾驶舱嵌入灰色胸架，扣合深蓝外甲。背包两只喷口朝下。', 'body', 7],
  ['头部', '先装独眼与透明罩，再合拢头盔。左右动力管各穿 13 节，最后插入天线。', 'head', 8],
  ['脚掌与腿部内架', '两腿共用这套结构。脚掌分前后，先装连杆和脚踝，再把膝轴夹在两片骨架之间。', 'leg-r', 9],
  ['右腿', '右髋使用 H5、H6 和 PC12。装上大腿甲和胫甲，黑色 A16 嵌在膝盖下方。', 'leg-r', 12],
  ['左腿', '换用 H3、H4 和 PC13。确认小腿两侧 D21 与 D22 的朝向。', 'leg-l', 12],
  ['腰部', '连接髋轴与各片裙甲，检查后裙甲内侧 E17 双球头的方向。', 'waist', 13],
  ['上下身合体', '两腿插入髋部，再接上胸部。左腰管 I2 串 C19，右腰管 I3 串 C20，各用 15 节。', 'waist', 13],
  [
    '肩甲与手臂骨架',
    '弯角分 C1 和 D2 两段，前后各装一根 D3。左右肩关节和肘轴使用不同的 G 板件。',
    'shoulder-r',
    14,
  ],
  ['右臂', '套上前臂护甲和普通手。B 型装入 I6 热能鞭接头，A 型用 D11 封盖。', 'arm-r', 15],
  ['左臂', 'B 型的拇指用 J1、J2，其余四指均用 J3 和 J4。A 型在此改装普通手。', 'arm-l', 15],
  ['安装双臂', '把两侧肩关节分别插入胸部。使用另售支架时可在骨盆下方装 E10。', 'all', 16],
  ['盾牌', '将 C14 嵌进上部圆孔，装入 A10 内衬和 PC9，再通过 A9 卡在左前臂。', 'shield', 17],
  ['热能剑', 'A19 与 A20 组成剑柄。可取下透明刃 A12，把剑柄挂在盾背。', 'saber', 17],
  ['热能鞭', '从 I7 至 I10 组成鞭尖，再逐一连接 I1。长度可自定，最后接入右腕。仅适用于 B 型。', 'rod', 17],
]
export const defaults = () => ({
  view: 'all',
  part: '',
  only: false,
  angle: 'iso',
  yaw: 0.38,
  pitch: 0.125,
  zoom: 1,
  dx: 0,
  dy: 0,
  pan: false,
  explosion: 0,
  mode: 'solid',
  finish: 'plastic',
  decals: 'guide',
  equipment: true,
  variant: 'b',
  sword: false,
  kitExtras: false,
  stowed: false,
  marking: false,
  rodLength: 44,
  hidden: new Set(),
  out: new Set(),
  spread: new Set(),
  actions: { head: 0, body: 0, 'arm-l': 0, 'arm-r': 0 },
  step: 0,
  progress: false,
  localStep: false,
  construction: -1,
  light: 0,
})
export function build() {
  const list = [],
    modules = [],
    byKey = {},
    groups = {}
  function create(d) {
    let g = { angle: [0.49, 0.18], pos: O, rot: O, parts: [], ...d }
    g.mat = trans(g.pos, g.rot)
    if (groups[g.key]) throw Error(g.key)
    modules.push(g)
    groups[g.key] = g
    const make = (name, code, dir, other = {}) => {
      let step = other.step || g.step,
        print = other.print || (step === 7 ? 14 : 0) || steps[step]?.[3] || 0
      let page = other.page || (print ? 1 + Math.floor(print / 2) : 0)
      let base = g.key + '-' + (code || 'other').toLowerCase(),
        key = base,
        i = 1
      while (byKey[key]) key = base + '-' + ++i
      let p = {
        key,
        name,
        code,
        group: g.key,
        dir,
        step,
        page,
        print,
        index: list.length,
        side: g.side || '',
        surfaces: {},
        joint: g.joint || '组内定位，接口形状为示意',
        ...other,
      }
      list.push(p)
      g.parts.push(p)
      byKey[p.key] = p
      return p
    }
    make.group = g
    return make
  }
  const api = { module: create }
  head(api)
  body(api)
  pack(api)
  waist(api)
  for (let s of [-1, 1]) {
    shoulder(api, s)
    arm(api, s)
  }
  for (let s of [-1, 1]) leg(api, s)
  gear(api)
  extras(api)
  function prepare(p) {
    p.box = new T.Box3()
    p.surfaces = Object.values(p.surfaces)
    p.transfer = p.surfaces.some((m) => m.layer === 1) ? transferInfo(p.code) : null
    for (let m of p.surfaces) {
      m.positions = new Float32Array(m.positions)
      m.normals = new Float32Array(m.normals)
      m.indices = new Uint32Array(m.indices)
      p.box.union(new T.Box3().setFromArray(m.positions))
    }
    p.center = p.box.getCenter(new T.Vector3()).toArray()
  }
  for (const p of list) prepare(p)
  const construction = {}
  for (const code of ['C1', 'D2']) {
    const p = groups['shoulder-l'].parts.find((p) => p.code === code)
    construction[code] = [0, 1].map((n) => {
      const sketch = hornStudy(p, n)
      prepare(sketch)
      sketch.box.union(p.box)
      return sketch
    })
  }
  return { list, modules, byKey, groups, construction }
}
export const elbowBase = (s) => [s * 4.055, 12.71, 0.06]
export function fits(p, s) {
  if (p.variant && p.variant !== s.variant) return false
  if (p.group === 'rod' && (s.variant !== 'b' || (p.seg && p.seg > s.rodLength))) return false
  if (
    p.group === 'saber' &&
    p.code === 'A12' &&
    !s.sword &&
    s.view !== 'saber' &&
    !s.out.has('saber') &&
    s.part !== p.key &&
    s.step !== 13
  )
    return false
  return true
}
export function active(p, s, kit) {
  const g = kit.groups[p.group]
  if (!fits(p, s)) return false
  if (s.only && s.part) return p.key === s.part
  if (s.hidden.has(g.key) || s.hidden.has(p.key)) return false
  const shieldHilt = p.group === 'saber' && p.code !== 'A12' && !s.sword
  if (shieldHilt && s.view === 'all' && s.hidden.has('shield') && !s.out.has('saber')) return false
  const shoulder = s.localStep && [9, 10].includes(s.step) && p.group === 'shoulder-' + s.view.slice(-1)
  if (s.view !== 'all' && s.view !== p.group && !shoulder && !(s.view === 'shield' && s.stowed && shieldHilt))
    return false
  if (g.gear && s.view === 'all' && !s.equipment) return false
  if (
    g.extra &&
    s.view === 'all' &&
    !s.kitExtras &&
    !s.out.has(g.key) &&
    !(s.step === 11 && p.code === 'E10')
  )
    return false
  if (s.construction >= 0 && s.construction < 3 && !['C1', 'D2'].includes(p.code)) return false
  if (s.mode === 'frame' && !p.inside) return false
  if (s.step && s.progress) {
    if ((!p.step || p.step > s.step) && !(s.view === 'shield' && s.stowed && shieldHilt)) return false
    if (s.localStep && s.step === 3 && p.step !== 3) return false
    if (s.localStep && s.step === 8 && p.step !== 8) return false
  }
  return true
}
export function transforms(kit, s) {
  const draws = [],
    h = s.actions.head || 0
  const rod = kit.groups.rod
  let cut = rod?.offsets?.[s.rodLength]
  let packSaber =
    !s.sword && s.view !== 'saber' && (!s.out.has('saber') || s.view === 'shield') && s.step !== 13
  for (const g of kit.modules) {
    let m = g.mat.clone()
    if (g.key === 'head') m.multiply(around([0, 0, -0.03], Y, rad(h)))
    if (g.key === 'saber' && packSaber) m = g.stored.clone()
    for (const p of g.parts) {
      if (!active(p, s, kit)) continue
      let w = m.clone()
      if (g.extra && (s.view === 'accessories' || s.out.has(g.key)) && !s.only) {
        w.premultiply(trans(p.code === 'E10' ? [0, -8.04, 3.56] : [p.code === 'C5' ? -0.485 : 0.485, 0, 0]))
      }
      if (p.eye) w.multiply(around(O, Y, rad(h * 0.55)))
      if (p.hatch) w.multiply(around([0, -0.26, 0.34], X, rad((-48 * (s.actions.body || 0)) / 100)))
      if (p.tip && cut) w.multiply(cut)
      if (p.grip && s.sword) w.multiply(p.grip)
      const arm = p.arm || (g.key === 'saber' ? (packSaber ? 1 : -1) : 0)
      if (arm) w.premultiply(around(elbowBase(arm), X, -rad(s.actions['arm-' + hand(arm)] || 0)))
      let main = s.view === 'all' && !s.only
      let amt = s.explosion / 100
      let spread = (s.spread.has(g.key) ? 1 : 0) + (main ? Math.max(0, amt - 0.55) * 1.55 : amt)
      if (s.only) spread = 0
      if (g.key === 'saber' && s.view === 'shield' && s.stowed && spread)
        w.multiply(trans([0, 0, -3.51 * spread]))
      if (s.out.has(p.key) && !s.only) spread += 1.45
      if (spread) w.multiply(trans(mul(p.dir, spread)))
      if (main) {
        const hanger = g.key === 'saber' && packSaber && !s.out.has(g.key) && kit.groups.shield
        let dist =
          Math.min(1, amt * 1.81) + 0.35 * Math.max(0, amt - 0.55) + (s.out.has((hanger || g).key) ? 1 : 0)
        if (dist) w.premultiply(trans(mul((hanger || g).dir, dist)))
        if (hanger && spread) w.multiply(trans([0, -0.45 * spread, -2.426 * spread]))
        // Removing an arm carries its attached load unless that load was detached first.
        if (g.gear && arm && !s.out.has((hanger || g).key) && !s.out.has(g.key)) {
          const carrier = 'arm-' + hand(arm)
          if (s.out.has(carrier)) w.premultiply(trans(kit.groups[carrier].dir))
        }
      }
      const sketch =
        !s.only && s.construction >= 0 && s.construction < 2 && kit.construction[p.code]?.[s.construction]
      draws.push({ p: sketch || p, w })
    }
  }
  return draws
}
export function bounds(draws) {
  const b = new T.Box3()
  for (let { p, w } of draws) b.union(p.box.clone().applyMatrix4(w))
  return b
}
