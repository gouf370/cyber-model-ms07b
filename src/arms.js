import {
  T,
  V,
  PI,
  TAU,
  X,
  Y,
  Z,
  O,
  C,
  rad,
  abs,
  sin,
  cos,
  pow,
  at,
  axis,
  mul,
  add,
  sub,
  vec,
  hand,
  sid,
  range,
  align,
  local,
  ink,
  box,
  ball,
  cyl,
  line,
  ring,
  hole,
  poly,
  surface,
  loft,
  sleeve,
  ribs,
  turned,
  trans,
  around,
} from './form.js'

import { press, sheet, service, warning, label } from './print.js'
const curve = new T.CatmullRomCurve3(
  [
    [0.518, 1.179, 0],
    [0.95, 1.669, 0],
    [1.311, 2.264, 0],
    [1.387, 2.819, 0],
    [1.223, 3.311, 0],
    [0.856, 3.579, 0],
  ].map(V),
)
function horn(u, v, delta = 0) {
  let t = curve.getTangentAt(v),
    b = curve.getPointAt(v),
    ang = u * TAU,
    r = 0.526 * pow(Math.max(0, 1 - v), 0.684) + 0.015 + delta
  return [b.x + r * cos(ang) * t.y, b.y - r * cos(ang) * t.x, r * sin(ang)]
}

// The study geometry uses the same centerline, tangents and radii as the finished horn.
export function hornStudy(p, section) {
  const a = p.code === 'C1' ? 0.286 : 0,
    b = a ? 1 : 0.28
  const q = { ...p, surfaces: {} }
  const r = a ? 15 : 6,
    pts = (t) => curve.getPointAt(t).toArray()
  for (let i = 0; i < r; i++) {
    const t = a + ((b - a) * i) / r,
      u = a + ((b - a) * (i + 1)) / r
    line(q, C.gold, pts(t), pts(u), 0.018, 0.018, 9)
  }
  const hops = a ? 7 : 3
  for (let i = 0; i <= hops; i++) {
    const t = a + ((b - a) * i) / hops
    const marker = i === 0 || i === hops
    ball(q, marker ? C.gold : C.white, pts(t), marker ? 0.055 : 0.031, 12)
    if (section > 0 && t < 0.999) {
      for (let k of range(36)) {
        const A = horn(k / 36, t),
          B = horn((k + 1) / 36, t)
        line(q, marker ? C.gold : 0x6ed3ff, A, B, 0.009, 0.009, 6)
      }
      for (let j of [0, 0.25, 0.5, 0.75]) {
        const A = horn(j, t),
          B = horn(j, a + ((b - a) * (i + 1)) / hops)
        line(q, 0x5ba8e8, A, B, 0.005, 0.005, 5)
      }
    }
  }
  return q
}
export function shoulder(api, s) {
  const make = api.module({
    key: 'shoulder-' + hand(s),
    name: sid(s) + '肩甲',
    en: (s < 0 ? 'R' : 'L') + ' SHOULDER',
    pos: [s * 3.426, 15.704, 0.005],
    step: 8,
    side: sid(s),
    dir: [s * 4.027, 2.427, -0.15],
    angle: [s * 0.84, 0.14],
    joint: 'E20 内衬中心的 F3 套筒扣合肩球头',
  })
  const part = (name, code, dir, inside = false) =>
    local(make(name, code, vec(s, dir), { inside }), O, O, [s, 1, 1])
  let p = part('肩甲内衬', 'E20', [0.907, -0.588, 0], true)
  const base = (u, v, t = 0) => {
    let a = u * TAU,
      b = v * PI * 0.508
    let f = sin(a),
      z = cos(a),
      e = Math.max(0, -f)
    let rise = 1.725 * e ** 5
    let y = -0.867 + 0.421 * f - 0.141 * z * z + 0.394 * f * f + rise
    let k = 1 - Math.min(1, v * 6)
    const rad = cos(b) * (1 + 0.046 * k * k)
    return [
      (1.418 - t) * rad * f - 0.109 * sin(b) + 0.062 * k,
      y * (1 - v) ** 2.45 + (1.603 - t) * sin(b),
      (1.402 - t) * rad * z,
    ]
  }
  // Frame perforations are the open spaces between ribs and hoops.
  for (let v of [0.152, 0.452, 0.756])
    surface(p, C.gun, 44, 2, (u, w) => base(u, v + w * 0.064, 0.147), false, true)
  for (let k of range(10))
    surface(p, C.gun, 3, 12, (u, v) => base(k * 0.1 + 0.028 * u, 0.157 + 0.677 * v, 0.152))
  sleeve(p, C.iron, [0, 0.864, 0], 0.585, 0.292, 0.326, Y)
  for (let i of range(6)) {
    const q = local(p, O, [0, (TAU * i) / 6, 0])
    line(q, C.gun, [0, 0.843, 0.472], [0, 0.679, 1.021], 0.088)
    box(q, C.dark, [0, 0.703, 0.767], [0.206, 0.134, 0.447], 0.027, [0.25, 0, 0])
  }
  p = part('肩球套筒', 'F3', [0, -1.35, 0], true)
  sleeve(p, C.gun, [0, 0.485, 0], 0.367, 0.21, 0.595)
  sleeve(p, C.steel, [0, 0.787, 0], 0.45, 0.292, 0.139)
  for (let j of [-1, 1]) box(p, C.iron, [j * 0.229, 0.237, 0], [0.102, 0.284, 0.393], 0.034)
  p = part('弧面肩甲', 'C13', [1.215, 0.814, 0.114])
  // The outer skirt rolls into a narrow tooling edge. A distinct break at the
  // rim keeps the shoulder curved while leaving a hard line on the opening.
  const shoulderSteps = 96
  surface(p, C.blue, shoulderSteps, 36, (u, v) => base(u, 0.012 + 0.969 * v), false, true)
  surface(p, C.trim, shoulderSteps, 27, (u, v) => base(u, 0.012 + 0.969 * v, 0.102), true, true)
  surface(p, C.blue, shoulderSteps, 1, (u, v) => base(u, v * 0.012, 0.012 * (1 - v)), false, true)
  surface(p, C.blue, shoulderSteps, 1, (u, v) => base(u, 0, 0.012 + 0.077 * v), true, true)
  surface(p, C.cobalt, shoulderSteps, 1, (u, v) => base(u, 0.012 * v, 0.089 + 0.013 * v), true, true)
  surface(p, C.blue, shoulderSteps, 2, (u, v) => base(u, 0.981, 0.102 * v), false, true)
  for (const j of [-1, 1]) {
    const u0 = j > 0 ? 0.142 : 0.358
    const dir = [sin(u0 * TAU), 0.092, cos(u0 * TAU)]
    const point = base(u0, 0.211, -0.009)
    turned(
      p,
      point,
      dir,
      [
        [0.079, -0.021, C.cobalt],
        [0.079, 0.002, C.blue],
        [0.067, 0.013, C.trim],
        [0.061, 0.011, C.inset],
        [0.052, 0.001, C.steel],
        [0.041, 0.013, C.steel],
        [0.001, 0.013],
      ],
      24,
      false,
    )
    // G/H on both skirts. The longer segment follows the bottom of the
    // valley, with short baselines and the data block outside it.
    const U = (a) => (j > 0 ? a : 0.5 - a)
    for (const [a, b] of [
      [-0.102, -0.075],
      [-0.067, -0.02],
      [-0.012, 0.021],
    ]) {
      surface(
        ink(p),
        C.transfer,
        18,
        1,
        (u, v) => {
          const angle = a + u * (b - a)
          return base(U(angle), 0.034 + 0.015 * v, -0.006)
        },
        j < 0,
      )
    }
    for (let row of [0, 1, 2]) {
      for (let [a, b] of row === 0
        ? [[0.031, 0.054]]
        : [
            [0.029, 0.037],
            [0.038, 0.056],
          ])
        surface(
          ink(p),
          C.transfer,
          5,
          1,
          (u, v) => base(U(a + (b - a) * u), 0.043 + 0.0053 * row + 0.00245 * v, -0.006),
          j < 0,
        )
    }
    for (let row of [0, 1, 2])
      surface(
        ink(p, 2),
        C.transfer,
        8,
        1,
        (u, v) => base(U(0.09 + u * (row === 2 ? 0.018 : 0.027)), 0.056 + 0.007 * row + 0.003 * v, -0.006),
        j < 0,
      )
  }
  // Paired broad D chevrons, centered on the outside of the bell.
  for (let k of [0, 1]) {
    surface(ink(p), C.transfer, 32, 2, (u, v) =>
      base(0.201 + 0.098 * u, 0.173 + 0.078 * k + 0.056 * v - 0.061 * abs(2 * u - 1), -0.006),
    )
  }
  for (let j of [-1, 1]) {
    p = part(j > 0 ? '前肩锥' : '后肩锥', 'D3', [0.706, 0.091, j * 2.016])
    const q = local(p, [0.248, 0.211, j * 1.287], align([0.162, 0.061, j]))
    turned(
      q,
      O,
      Y,
      [
        [0.463, -0.12, C.cobalt],
        [0.503, 0.012, C.shadow],
        [0.502, 0.053, C.blue],
        [0.459, 0.233, C.cobalt],
        [0.45, 0.25, C.trim],
        [0.435, 0.263, C.shadow],
        [0.435, 0.278, C.cobalt],
        [0.448, 0.293, C.blue],
        [0.445, 0.312, C.blue],
        [0.035, 1.425, C.blue],
        [0.009, 1.447, C.blue],
        [0.001, 1.447, C.trim],
        [0.001, -0.12, C.cobalt],
      ],
      48,
    )
  }
  p = part('弯角基座', 'D2', [0.932, 1.462, 0])
  surface(p, C.blue, 48, 21, (u, v) => horn(u, v * 0.28), true, true)
  surface(p, C.trim, 48, 2, (u, v) => horn(u, 0.28 + v * 0.006, -0.009), true, true)
  surface(p, C.trim, 48, 1, (u, v) => horn(u, 0.099 + 0.007 * v, 0.003), true, true)
  let center = curve.getPointAt(0.282).toArray(),
    ax = curve.getTangentAt(0.282).toArray()
  cyl(p, C.trim, center, 0.433, 0.019, ax, 0.429, 48)
  cyl(p, C.blue, add(center, mul(ax, 0.126)), 0.274, 0.27, ax, 0.274, 36)
  p = part('弯角尖端', 'C1', [1.631, 2.724, 0])
  surface(p, C.blue, 48, 49, (u, v) => horn(u, 0.286 + 0.714 * v), true, true)
  sleeve(p, C.blue, add(center, mul(ax, 0.047)), 0.43, 0.294, 0.077, ax, 48)
  ball(p, C.blue, curve.getPointAt(1).toArray(), 0.015, 16)
  for (let i of range(3))
    surface(ink(p), C.transfer, 48, 2, (u, v) => horn(u, 0.522 + i * 0.024 + v * 0.0131, 0.0033), true, true)
}

// Flat bends between external armor panels. Only the narrow chamfer strips
// share the same direction. The open ends and the longitudinal joins have
// their own inward return, so the halves are meaningful in exploded view.
function armor(p, profile, rows, point, rev = false) {
  const last = rows.length - 1,
    n = profile.length - 1
  for (let i = 0; i < n; i++) {
    const path = (u, j, w) => point(...profile[i + u], rows[j], j, w)
    for (const w of [0, 0.077]) {
      // Smooth the long taper, while the edge bevels stay independently lit.
      for (const [lo, hi] of [
        [0, 1],
        [1, last - 1],
        [last - 1, last],
      ])
        surface(p, w ? C.trim : C.blue, 1, hi - lo, (u, v, i, j) => path(u, lo + j, w), rev !== !!w)
    }
    for (const j of [0, last]) surface(p, C.blue, 1, 1, (u, v) => path(u, j, v * 0.077), rev !== (j === 0))
  }
  for (const i of [0, n])
    surface(
      p,
      C.cobalt,
      1,
      last,
      (u, v, k, j) => point(...profile[i], rows[j], j, u * 0.077),
      rev !== (i === 0),
    )
}
function keepClear(art, x = 0, y = 0, w = 0.335) {
  art.rect(C.black, x, y, w, 0.218 * w)
  label(art, 'KEEP CLEAR', x, y + w * 0.06, w * 0.861, w * 0.119, C.transfer, {
    gap: 17,
    offset: 0.001,
    n: 2,
  })
  for (let j of [-1, 1]) {
    art.rect(C.transfer, x, y + j * w * 0.172, w * 0.832, w * 0.022)
    art.rect(C.transfer, x, y + j * w * 0.233, w * 0.75, w * 0.02)
  }
}

export const foreRot = [-0.255, 0.015, 0.156],
  wrist = [0, -2.563, 0]
export function arm(api, s) {
  const side = sid(s),
    step = s === 1 ? 10 : 9,
    armMat = trans(O, foreRot)
  const make = api.module({
    key: 'arm-' + hand(s),
    side,
    name: side + '臂与手掌',
    en: (s < 0 ? 'R' : 'L') + ' ARM',
    step,
    pos: [s * 4.055, 12.71, 0.06],
    dir: [s * 5.542, -0.137, 0.44],
    angle: [s * 0.781, 0.188],
    joint: '通过上臂内轴连接肘关节，腕球扣入 PC6',
    action: '屈肘',
  })
  const part = (name, code, dir, opt = {}, rot = O) =>
    local(local(make(name, code, vec(s, dir), opt), O, O, [s, 1, 1]), O, rot)
  const upper = (name, code, dir, opt) => part(name, code, dir, opt, [-0.019, 0, 0.212])
  const fore = (name, code, dir, opt) => part(name, code, dir, { arm: s, ...opt }, foreRot)
  let A = { inside: true, step: 8 },
    B = { inside: true, step: 8, print: 15 },
    I = { inside: true },
    L = { print: 16 }
  let p = upper('肩关节盒', 'G13', [0, 1.437, -0.334], A)
  box(p, C.dark, [0, 2.635, 0.022], [1.017, 0.98, 1.112], 0.199)
  cyl(p, C.gun, [0, 2.609, 0], 0.521, 1.532, Z)
  sleeve(p, C.steel, [0, 2.612, 0], 0.414, 0.283, 1.626, Z)
  p = upper('肩轴衬套', 'PC15', [-1.565, 0.801, 0.186], A)
  sleeve(p, C.rubber, [-0.437, 2.599, 0], 0.381, 0.214, 0.685, X)
  p = upper('肩甲球头', 'G34', [0, 1.776, 0.141], A)
  cyl(p, C.gun, [0, 3.176, 0], 0.135, 0.752)
  ball(p, C.steel, [0, 3.476, -0.023], 0.218)
  for (let j of [-1, 1]) {
    p = upper('肩轴侧盖', 'G' + (s < 0 ? (j > 0 ? 39 : 40) : j > 0 ? 35 : 36), [0.411, 1.178, j * 1.177], A)
    cyl(p, C.iron, [0, 2.605, 0.552 * j], 0.591, 0.177, Z)
    hole(p, [0, 2.606, j * 0.652], 0.375, [0, 0, j], C.dark, true)
    box(p, C.gun, [0, 2.23, j * 0.453], [0.825, 0.66, 0.291], 0.062)
    cyl(p, C.iron, [0, 1.989, 0], 0.404, 0.562)
  }
  p = upper('肘关节上座', 'F2', [-1.139, 0.443, 0.242], B)
  box(p, C.gun, [0, 1.018, 0], [0.683, 0.859, 0.803], 0.082)
  cyl(p, C.dark, [0, 0.58, 0], 0.398, 1.03, X)
  p = upper('肘关节活动杆', 'F4', [0.595, 0.42, -1.283], B)
  line(p, C.iron, [0, 0.626, 0.033], [0, 0.016, 0.045], 0.289)
  box(p, C.steel, [0, 0.302, 0.252], [0.251, 0.549, 0.166], 0.021)
  p = fore('肘关节下座', 'F5', [-0.807, 0.006, 0.704], B)
  cyl(p, C.gun, O, 0.462, 1.351, X)
  box(p, C.gun, [0, -0.506, 0], [0.764, 0.894, 0.78], 0.029)
  for (let t of [-1, 1]) {
    const q = local(p, [t * 0.344, 0, 0])
    turned(
      q,
      O,
      [t, 0, 0],
      [
        [0.456, -0.061, C.dark],
        [0.476, -0.034, C.gun],
        [0.476, 0.048, C.dark],
        [0.453, 0.065, C.iron],
        [0.377, 0.065, C.dark],
        [0.377, 0.036, C.dark],
        [0.23, 0.036, C.steel],
        [0.23, -0.06, C.gun],
      ],
      32,
    )
    box(p, C.dark, [t * 0.205, -0.522, 0.391], [0.313, 0.387, 0.042], 0.012)
    ribs(p, C.iron, [t * 0.205, -0.563, 0.423], [0.271, 0.233, 0.023], 3)
  }
  for (let j of [-1, 1]) {
    p = upper('双轴肘板', 'G' + (s < 0 ? (j == 1 ? 14 : 15) : j == 1 ? 17 : 16), [j * 1.54, 0.616, -0.287], B)
    for (let y of [0, 0.612]) {
      cyl(p, C.dark, [j * 0.308, y, 0], 0.354, 0.244, X)
      hole(p, [j * 0.447, y, 0], 0.227, [j, 0, 0], C.steel, true)
    }
    box(p, C.dark, [j * 0.313, 0.323, 0], [0.245, 0.62, 0.572], 0.091)
  }
  p = upper('上臂旋转接头', 'PC14', [0.633, 0.788, -0.808], I)
  sleeve(p, C.black, [0, 1.33, 0], 0.294, 0.157, 0.317)
  p = upper('上臂芯', 'E21', [0.313, 0.818, 0.779], I)
  box(p, C.iron, [0, 1.647, 0], [1.022, 0.835, 0.946], 0.091)
  ribs(p, C.dark, [0, 1.623, 0.471], [0.753, 0.693, 0.095], 4)
  for (let j of [-1, 1]) {
    cyl(p, C.dark, [j * 0.452, 1.647, 0], 0.31, 0.145, X)
    hole(p, [j * 0.557, 1.647, 0], 0.171, [j, 0, 0], C.iron, true)
  }
  p = fore('前臂骨架', 'F6', [0, -0.604, -0.433], I)
  box(p, C.gun, [0, -1.151, 0], [0.854, 1.877, 0.909], 0.101)
  for (let j of [-1, 1]) {
    box(p, C.iron, [j * 0.421, -1.089, 0], [0.232, 1.526, 0.744], 0.072)
    for (let k of range(4)) box(p, C.dark, [j * 0.516, -0.573 - k * 0.339, 0], [0.102, 0.138, 0.682], 0.017)
    line(p, C.steel, [j * 0.327, -1.843, 0.331], [j * 0.327, -0.552, 0.36], 0.057)
  }
  cyl(p, C.dark, [0, -2.066, 0.011], 0.44, 0.376)
  if (s < 0) {
    p = fore('热能鞭内支座', 'F1', [0.56, -0.771, 0.803], { ...I, variant: 'b' })
    box(p, C.gun, [0, -1.746, 0.54], [0.536, 0.757, 0.381], 0.049)
  }
  p = upper('肩部方甲', 'C2', [0.954, 1.586, 0.08], s == 1 ? L : {})
  for (let j of [-1, 1]) {
    box(p, C.cobalt, [0, 2.512, 0.691 * j], [1.612, 1.557, 0.207], 0.029)
    box(p, C.trim, [0, 1.817, 0.697 * j], [1.529, 0.129, 0.182], 0.011)
  }
  box(p, C.blue, [0.688, 2.507, 0], [0.235, 1.505, 1.323], 0.031)
  box(p, C.trim, [0.061, 1.844, 0], [1.438, 0.241, 1.498], 0.019)
  for (let j of [-1, 1]) {
    p = upper(j > 0 ? '上臂前甲' : '上臂后甲', j > 0 ? 'D8' : 'D9', [0.224, 0.631, j * 1.548])
    const q = local(p, O, [0, j > 0 ? 0 : PI, 0])
    const profile = [
      [-1, 0],
      [-1, 0.764],
      [-0.974, 0.824],
      [-0.839, 0.984],
      [-0.783, 1],
      [-0.612, 1],
      [-0.458, 1],
      [-0.295, 1],
      [0.295, 1],
      [0.458, 1],
      [0.612, 1],
      [0.783, 1],
      [0.839, 0.984],
      [0.974, 0.824],
      [1, 0.764],
      [1, 0],
    ]
    armor(
      q,
      profile,
      [
        [0.476, 0.668, 0.605],
        [0.511, 0.694, 0.633],
        [1.707, 0.704, 0.659],
        [1.754, 0.678, 0.635],
      ],
      (u, v, [y, x, z], i, w) => {
        const dip = abs(u) > 0.61 ? 0 : abs(u) > 0.45 ? 0.318 : 0.397
        return [u * (x - w), y + (i < 2 ? dip : 0), v * (z - w)]
      },
    )
    const warning = press(q, [0, 1.076, 0.647], [-0.021, 0, 0], 0.471, 0.23, { precision: 3 })
    keepClear(warning)
    warning.finish()
    // The photographed service labels have additional outlined dots below
    // the black name strip. Keep that finish on the optional sample layer.
    const serviceMark = press(q, [0, 1.076, 0.647], [-0.021, 0, 0], 0.428, 0.322, { level: 2 })
    const loop = (r) =>
      range(16).map((i) => [-0.118 + r * sin((TAU * i) / 16), -0.12 + r * cos((TAU * i) / 16)])
    serviceMark.shape(C.transfer, loop(0.026), [loop(0.016)])
    serviceMark.rect(C.transfer, 0.035, -0.116, 0.168, 0.008)
    serviceMark.finish()
    const info = press(p, [0.694, 1.263, j * 0.225], [0, PI / 2, 0], 0.297, 0.161)
    service(info, 0, 0, 0.27)
    info.finish()
    for (let l of [-1, 1]) {
      const seam = local(q, [l * 0.696, 1.12, 0.006])
      box(seam, C.trim, O, [0.013, 1.167, 0.012], 0.002)
      const holePos = [l * 0.694, 0.683, 0.307]
      turned(
        q,
        holePos,
        [l, 0, 0],
        [
          [0.049, -0.012, C.cobalt],
          [0.049, 0.004, C.blue],
          [0.041, 0.006, C.trim],
          [0.034, 0.002, C.cobalt],
          [0.002, 0.002],
        ],
        16,
        false,
      )
    }
  }
  p = fore('肘部圆盖', 'D4', [1.995, 0.158, -0.041])
  const axle = local(p, [0.697, 0, 0], [0, PI / 2, 0])
  turned(
    axle,
    O,
    Z,
    [
      [0.52, -0.229, C.cobalt],
      [0.551, -0.123, C.blue],
      [0.553, 0.119, C.blue],
      [0.543, 0.158, C.cobalt],
      [0.511, 0.182, C.blue],
      [0.495, 0.182, C.shadow],
      [0.49, 0.168, C.shadow],
      [0.444, 0.169, C.trim],
      [0.439, 0.114, C.cobalt],
      [0.438, -0.21, C.trim],
    ],
    56,
  )
  const cap = local(axle, O, [0, 0, 0.822])
  const slot = [
    [-0.419, 0.035],
    [0.42, 0.035],
    [0.42, -0.035],
    [-0.419, -0.035],
  ]
  poly(
    cap,
    C.blue,
    range(64).map((i) => [0.476 * sin((i * TAU) / 64), 0.476 * cos((i * TAU) / 64)]),
    0.077,
    [0, 0, 0.185],
    O,
    0.007,
    [slot],
  )
  box(cap, C.trim, [0, 0, 0.201], [0.86, 0.067, 0.029], 0.004)
  const elbow = sheet(local(cap, [0, 0, 0.23]))
  warning(elbow, 0, -0.115, 0.138, C.transfer, false)
  service(elbow, 0, -0.29, 0.231)
  elbow.finish()
  for (let j of [-1, 1]) {
    p = fore(
      j === 1 ? '前臂外甲' : '前臂内甲',
      j > 0 ? 'D13' : 'D12',
      [j * 1.811, -0.642, -0.178],
      s > 0 ? L : {},
    )
    const profile = [
      [-1, 0],
      [-1, 0.617],
      [-0.952, 0.758],
      [-0.72, 0.957],
      [-0.645, 0.992],
      [-0.542, 1],
      [-0.246, 1],
      [0.403, 1],
      [0.665, 0.983],
      [0.769, 0.921],
      [0.956, 0.706],
      [1, 0.614],
      [1, 0],
    ]
    armor(
      p,
      profile,
      [
        [-2.357, 0.511, 0.614, -0.035],
        [-2.308, 0.554, 0.652, -0.028],
        [-1.882, 0.581, 0.681, -0.063],
        [-1.219, 0.665, 0.757, -0.113],
        [-0.756, 0.746, 0.867, -0.161],
        [-0.16, 0.775, 0.927, -0.181],
        [0.232, 0.761, 0.857, -0.201],
        [0.268, 0.733, 0.823, -0.201],
      ],
      (u, v, [y, x, z, d], i, w) => {
        const edge = Math.min(1, Math.max(0, (-u + 0.011) * 1.79))
        const drop = i <= 4 ? 0 : i === 5 ? 0.475 : 0.922
        return [j * (x - w) * v, y - drop * edge, d - (z - w) * u]
      },
      j < 0,
    )
    if (j < 0) {
      turned(
        p,
        O,
        [-1, 0, 0],
        [
          [0.516, 0.583, C.trim],
          [0.525, 0.777, C.cobalt],
          [0.516, 0.857, C.blue],
          [0.491, 0.882, C.blue],
          [0.006, 0.882, C.cobalt],
          [0.006, 0.588, C.blue],
        ],
        40,
      )
    }
    // P is printed on the back, across the D12/D13 joint. Each half now
    // detaches with its own ink, independently of the optional D11 cap.
    const mark = press(p, [0, -0.071, -1.101], [0.092, PI, 0], 0.593, 0.388, {
      depth: 0.093,
      precision: 8,
      colors: [C.blue],
    })
    label(mark, '10', 0, 0.132, 0.413, 0.299, C.transfer, { gap: 14 })
    mark.finish()
    const hook = press(p, [j * 0.446, -0.321, -1.09], [0.144, PI, 0], 0.395, 0.354, {
      level: 0,
      depth: 0.153,
      flip: false,
    })
    hook.shape(
      C.shadow,
      [
        [0.053, 0.092],
        [-0.146, 0.092],
        [-0.146, -0.09],
        [0.053, -0.09],
        [0.053, -0.053],
        [-0.105, -0.053],
        [-0.105, 0.055],
        [0.053, 0.055],
      ].map(([x, y]) => [j * x, y]),
    )
    hook.finish()
    const lateral = press(p, [j * 0.719, -0.829, -0.014], [0, (j * PI) / 2, -j * 0.119], 0.728, 0.857, {
      depth: 0.197,
      level: 0,
      flip: false,
    })
    lateral.shape(C.trim, [
      [-0.088, 0.341],
      [-0.104, 0.335],
      [-0.113, -0.067],
      [-0.251, -0.193],
      [-0.264, -0.42],
      [-0.246, -0.424],
      [-0.23, -0.201],
      [-0.095, -0.082],
    ])
    lateral.finish()
    const item = press(p, [j * 0.706, -0.918, 0.036], [0, (j * PI) / 2, -j * 0.126], 0.441, 0.198, {
      depth: 0.16,
    })
    service(item, 0, 0, 0.268)
    item.finish()
  }
  p = fore('前臂腕甲', 'D14', [0.04, -0.692, 1.245], s > 0 ? L : {})
  const hood = [
    [-0.493, -2.274],
    [0.493, -2.274],
    [0.512, -1.55],
    [0.632, -0.834],
    [0.518, -0.683],
    [-0.518, -0.683],
    [-0.632, -0.834],
    [-0.512, -1.55],
  ]
  poly(p, C.blue, hood, 0.117, [0, 0, 0.623], [0.042, 0, 0], 0.014)
  for (let t of [-1, 1]) {
    const x = t * 0.404
    const dash = press(p, [x, -0.862, 0.66], [0.042, 0, 0], 0.293, 0.15)
    service(dash, 0, 0, 0.219)
    dash.finish()
    line(p, C.trim, [x, -1.27, 0.641], [x, -2.064, 0.606], 0.009, 0.009, 7)
  }

  p = fore('手腕胶套', 'PC6', [0.026, -1.467, 0.169], { ...I, ...(s > 0 ? L : {}) })
  sleeve(p, C.rubber, [0, -2.291, 0], 0.363, 0.228, 0.446)
  if (s < 0) {
    p = fore('热能鞭导槽', 'D10', [0, -0.39, 1.811], { variant: 'b' })
    loft(
      p,
      C.blue,
      [
        [-2.331, 0.364, 0.329, 0, 0.753],
        [-2.242, 0.371, 0.336, 0, 0.751],
        [-1.142, 0.3, 0.242, 0, 0.725],
        [-0.992, 0.278, 0.141, 0, 0.663],
        [-0.892, 0.199, 0.058, 0, 0.652],
      ],
      { power: 0.552, wall: 0.076, inside: C.trim, n: 32, creases: [1, 2, 3] },
    )
    cyl(p, C.shadow, [0, -2.276, 0.802], 0.246, 0.051)
    const end = press(p, [0, -2.104, 1.06], [0.126, 0, 0], 0.379, 0.226)
    label(end, 'CAUTION', 0, 0.054, 0.274, 0.044)
    for (let x of [-0.107, 0.107]) end.rect(C.yellow, x, -0.026, 0.046, 0.04)
    end.finish()
    for (let t of [-1, 1])
      box(p, C.trim, [t * 0.267, -1.922, 0.963], [0.031, 0.39, 0.024], 0.007, [0.1, t * 0.443, 0])
    p = fore('热能鞭接头', 'I6', [0, -1.645, 1.254], { variant: 'b', inside: true })
    turned(
      p,
      [0, -2.607, 0.812],
      Y,
      [
        [0.084, 0.068, C.gun],
        [0.083, 0.183, C.iron],
        [0.112, 0.207, C.gun],
        [0.118, 0.314, C.steel],
        [0.143, 0.337, C.steel],
        [0.141, 0.396, C.gun],
        [0.059, 0.396, C.gun],
        [0.059, 0.069, C.gun],
      ],
      28,
    )
    ball(p, C.steel, [0, -2.607, 0.812], 0.136)
  }
  p = fore('前臂封盖', 'D11', [0.081, -0.48, 1.644], s > 0 ? L : { variant: 'a', print: 18 })
  box(p, C.blue, [0, -1.684, 0.717], [0.638, 1.14, 0.102], 0.017)
  line(p, C.trim, [-0.223, -2.226, 0.777], [0.219, -2.226, 0.777], 0.01)
  const lid = press(p, [0, -1.876, 0.769], O, 0.337, 0.336)
  warning(lid, 0, 0.01, 0.171)
  service(lid, 0, 0.088, 0.252)
  lid.finish()

  const wristPart = (name, code, dir, opts = {}) =>
    local(fore(name, code, dir, { ...opts, ...(s > 0 && opts.variant !== 'a' ? L : {}) }), wrist)
  p = wristPart('腕部球头', 'G8', [0, -2.11, -0.165], I)
  ball(p, C.iron, O, 0.253)
  cyl(p, C.gun, [0, -0.158, 0], 0.155, 0.365)
  p = wristPart('腕部垫片', 'G24', [0, -1.27, -0.256], I)
  box(p, C.dark, [0, 0.056, 0], [0.672, 0.154, 0.672], 0.046)
  regularHand(wristPart, s)
  if (s === 1) fingerGun(wristPart)
}
// Wrist-local coordinates. The hilt's second notch meets the short key on
// the palm. The two finger pivots curl inward when the saber is on the shield.
export const palmKey = [-0.443, -0.828, 1.212]
function regularHand(make, s) {
  const opt = s === 1 ? { variant: 'a', print: 18 } : {}
  const wristFrame = trans(O, O, [s, 1, 1]).multiply(trans(O, foreRot)).multiply(trans(wrist))
  const build = (name, code, dir, inside = false, curl = null) => {
    const extra = { ...opt, inside }
    if (curl && s < 0)
      extra.grip = wristFrame.clone().multiply(curl.clone().invert()).multiply(wristFrame.clone().invert())
    const p = make(name, code, dir, extra)
    if (curl) p.form.multiply(curl)
    return p
  }
  const handPlate = (p, col, outline, depth, x, bevel = 0.012) =>
    poly(p, col, outline, depth, [x, 0, 0], [0, -PI / 2, 0], bevel)
  let p = build('手掌骨架', s > 0 ? 'G11' : 'G12', [0.019, -2.252, 0.242], true)
  handPlate(
    p,
    C.dark,
    [
      [-0.374, -0.193],
      [0.269, -0.193],
      [0.421, -0.323],
      [0.471, -0.621],
      [0.471, -0.901],
      [0.39, -0.99],
      [-0.405, -0.99],
      [-0.467, -0.912],
      [-0.467, -0.301],
    ],
    0.386,
    0.029,
    0.024,
  )
  for (const i of [-1, 0, 1]) {
    box(p, C.gun, [-0.156, -0.418, i * 0.304], [0.161, 0.318, 0.267], 0.022)
    box(p, C.iron, [0.208, -0.455, i * 0.285], [0.134, 0.314, 0.248], 0.011)
  }
  for (let a of [-1, 1])
    handPlate(
      p,
      C.gun,
      [
        [0.139, -0.658],
        [0.357, -0.658],
        [0.451, -0.745],
        [0.451, -0.851],
        [0.253, -0.851],
        [0.146, -0.748],
      ].map(([x, y]) => [x * a, y]),
      0.091,
      -0.163,
    )
  box(p, C.dark, [-0.18, -0.812, 0], [0.076, 0.184, 0.42], 0.006)
  box(p, C.gun, [-0.242, -0.828, 0.046], [0.085, 0.103, 0.31], 0.009)
  const stamp = sheet(local(p, [-0.238, -0.415, 0.01], [0, -PI / 2, 0]))
  service(stamp, 0, 0.022, 0.149)
  stamp.finish()
  p = build('手背护甲', s > 0 ? 'C4' : 'C3', [1.042, -2.272, 0.061])
  handPlate(
    p,
    C.cobalt,
    [
      [-0.461, -0.185],
      [0.382, -0.185],
      [0.486, -0.357],
      [0.496, -0.94],
      [0.431, -1.029],
      [-0.443, -1.029],
      [-0.509, -0.941],
      [-0.509, -0.311],
    ],
    0.178,
    0.296,
    0.027,
  )
  handPlate(
    p,
    C.blue,
    [
      [-0.403, -0.225],
      [0.347, -0.225],
      [0.458, -0.38],
      [0.458, -0.937],
      [0.412, -0.991],
      [-0.436, -0.991],
      [-0.47, -0.932],
      [-0.47, -0.348],
    ],
    0.108,
    0.393,
    0.019,
  )
  const handText = press(p, [0.466, -0.489, 0], [0, PI / 2, 0], 0.518, 0.172)
  service(handText, 0, 0, 0.384)
  handText.finish()
  hole(p, [0.46, -0.327, 0.252], 0.038, X, C.trim)
  const thumb = [-0.12, -0.437, 0.368]
  p = build('拇指', s > 0 ? 'G7' : 'G6', [-1.016, -1.869, 0.81], true, around(thumb, Z, 0.089))
  ball(p, C.gun, thumb, 0.145, 20)
  box(p, C.gun, [-0.321, -0.399, 0.449], [0.336, 0.222, 0.236], 0.035, [0, -0.268, -0.176])
  box(p, C.iron, [-0.567, -0.415, 0.505], [0.251, 0.222, 0.227], 0.029, [0, -0.077, 0.344])
  cyl(p, C.dark, [-0.66, -0.477, 0.514], 0.102, 0.213, Z, 0.108, 24)
  box(p, C.gun, [-0.729, -0.627, 0.527], [0.197, 0.294, 0.216], 0.025, [0.082, 0, -0.294])
  box(p, C.gun, [-0.772, -0.834, 0.54], [0.183, 0.181, 0.201], 0.026, [0.037, 0, -0.077])
  box(p, C.steel, [-0.864, -0.816, 0.536], [0.006, 0.081, 0.081], 0.002, [0, 0, -0.077])
  const curled = around([-0.067, -1.029, 0], Z, -0.269)
  const ends = curled.clone().multiply(around([-0.455, -1.18, 0], Z, -0.258))
  for (const k of [0, 1]) {
    p = build(
      k ? '三指根节' : '食指根节',
      s > 0 ? (k ? 'G9' : 'G2') : k ? 'G10' : 'G3',
      [0.195, -2.633, k ? -0.849 : 0.989],
      true,
      curled,
    )
    for (const i of k ? [1, 2, 3] : [0]) {
      const z = 0.351 - 0.234 * i
      ball(p, C.iron, [-0.067, -1.029, z], 0.112, 16)
      box(p, C.gun, [-0.246, -1.179, z], [0.375, 0.197, 0.215], 0.018, [0, 0, 0.055])
      box(p, C.dark, [-0.116, -1.105, z], [0.211, 0.176, 0.212], 0.022, [0, 0, 0.456])
      cyl(p, C.dark, [-0.438, -1.192, z], 0.099, 0.202, Z, 0.099, 20)
      for (const a of [-1, 1]) {
        const pos = [-0.439, -1.191, z + a * 0.101]
        cyl(p, C.iron, pos, 0.055, 0.009, Z, 0.055, 20)
        cyl(p, C.gun, add(pos, [0, 0, a * 0.005]), 0.031, 0.006, Z, 0.031, 16)
      }
      cyl(p, C.iron, [-0.23, -1.28, z], 0.042, 0.016, Y, 0.043, 20)
      const t = build(
        ['食指', '中指', '无名指', '小指'][i] + '末节',
        s > 0 ? 'G4' : 'G5',
        [-0.671, -3.17, 1.038 - i * 0.695],
        true,
        ends,
      )
      box(t, C.gun, [-0.573, -1.18, z], [0.228, 0.201, 0.21], 0.019, [0, 0, -0.031])
      for (const a of [-1, 1]) box(t, C.gun, [-0.469, -1.184, z + 0.071 * a], [0.125, 0.116, 0.052], 0.01)
      box(t, C.gun, [-0.708, -1.145, z], [0.173, 0.199, 0.211], 0.023, [0, 0, -0.631])
      const h = i === 0 ? 0.174 : i === 3 ? 0.229 : 0.289
      box(t, C.gun, [-0.752, -1.117 + h / 2, z], [0.177, h, 0.203], 0.027, [0, 0, -0.099])
      box(t, C.dark, [-0.842, -1.11 + h * 0.522, z], [0.012, h * 0.51, 0.111], 0.004, [0, 0, -0.099])
      box(t, C.steel, [-0.848, -1.11 + h * 0.666, z], [0.005, 0.018, 0.069], 0.002, [0, 0, -0.099])
    }
  }
}
function fingerGun(make) {
  const part = (name, code, dir) =>
    local(make(name, code, dir, { variant: 'b', print: 16 }), O, [-0.121, -0.29, 0.036])
  let p = part('指炮掌座', 'J6', [0, -1.811, 0.02])
  loft(
    p,
    C.blue,
    [
      [-1.163, 0.488, 0.931],
      [-0.827, 0.447, 0.872],
      [-0.344, 0.388, 0.646],
      [-0.141, 0.289, 0.477],
    ],
    { n: 36, power: 0.368, creases: [1, 2] },
  )
  for (let i of range(4)) cyl(p, C.trim, [0, -1.07, 0.68 - i * 0.452], 0.205, 0.321)
  p = part('指炮掌甲', 'J5', [1.077, -1.969, 0])
  loft(
    p,
    C.blue,
    [
      [-1.119, 0.539, 0.944],
      [-0.872, 0.524, 0.911],
      [-0.394, 0.464, 0.744],
      [-0.174, 0.36, 0.518],
    ],
    { n: 28, start: 0, end: PI, power: 0.356, wall: 0.095, creases: [1, 2] },
  )
  for (let i of range(4))
    line(p, C.cobalt, [0.406, -0.693, 0.536 - i * 0.355], [0.53, -1.15, 0.64 - i * 0.425], 0.016, 0.051)
  const palm = press(p, [0.493, -0.567, 0], [0, PI / 2, 0], 0.523, 0.181)
  service(palm, 0, 0, 0.371)
  palm.finish()
  for (let i = 0; i < 5; i++) {
    const thumb = i === 4,
      z = 0.679 - i * 0.45
    let from = thumb ? [-0.219, -0.695, 0.649] : [0, -1.109, z]
    let mid = thumb ? [-0.417, -1.076, 0.985] : [-0.038, -1.623, z * 1.097]
    let tip = thumb ? [-0.589, -1.538, 1.376] : [-0.357, -2.21 + 0.051 * i, z * 1.268 + 0.196]
    let t = thumb ? 1.857 : 1.175 - i * 0.743
    p = part(thumb ? '拇指炮根节' : '指炮根节 ' + (i + 1), thumb ? 'J2' : 'J3', [-0.19, -2.571, t])
    ball(p, C.cobalt, from, 0.164, 12)
    const a = axis(from, mid),
      l = V(sub(mid, from)).length()
    turned(
      p,
      from,
      a,
      [
        [0.149, 0.013, C.cobalt],
        [0.176, 0.052, C.blue],
        [0.179, 0.078, C.blue],
        [0.21, l * 0.84, C.cobalt],
        [0.204, l * 0.904, C.trim],
        [0.125, l * 0.905, C.cobalt],
        [0.125, 0.014, C.trim],
      ],
      32,
    )
    ball(p, C.trim, mid, 0.133, 14)
    p = part(thumb ? '拇指炮管' : '指炮炮管 ' + (i + 1), thumb ? 'J1' : 'J4', [-0.642, -3.149, t])
    let len = V(sub(tip, mid)).length(),
      q = local(p, mid, align(axis(mid, tip)))
    // Two nested blue tubes, open down to the shadow cup. Each of the
    // five bores follows its own finger axis rather than a common plane.
    turned(
      q,
      O,
      Y,
      [
        [0.162, 0.046, C.cobalt],
        [0.183, 0.062, C.blue],
        [0.192, 0.1, C.blue],
        [0.229, len - 0.085, C.blue],
        [0.232, len - 0.031, C.cobalt],
        [0.221, len - 0.012, C.blue],
        [0.208, len, C.blue],
        [0.18, len, C.cobalt],
        [0.168, len - 0.016, C.trim],
        [0.166, len - 0.143, C.shadow],
        [0.096, len - 0.156, C.trim],
        [0.096, 0.046, C.cobalt],
      ],
      36,
    )
    turned(
      q,
      O,
      Y,
      [
        [0.096, len - 0.16, C.cobalt],
        [0.102, len - 0.09, C.blue],
        [0.104, len - 0.078, C.blue],
        [0.089, len - 0.061, C.cobalt],
        [0.065, len - 0.061, C.trim],
        [0.055, len - 0.071, C.shadow],
        [0.055, len - 0.187, C.inset],
        [0.005, len - 0.187, C.shadow],
      ],
      28,
      false,
    )
    cyl(q, C.inset, [0, len - 0.188, 0], 0.064, 0.011, Y, 0.064, 24)
    const d = press(q, [0, len * 0.551, 0.211], [-0.08, 0, 0], 0.201, 0.158)
    warning(d, 0, 0.03, 0.097)
    d.finish()
  }
}
