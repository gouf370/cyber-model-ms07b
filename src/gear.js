import {
  T,
  V,
  PI,
  TAU,
  Y,
  Z,
  O,
  C,
  abs,
  sin,
  cos,
  axis,
  add,
  sub,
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
  turned,
  trans,
  transform,
} from './form.js'

import { sheet, label, zeon, service, portBand } from './print.js'
import { foreRot, wrist, palmKey } from './arms.js'
const arm = (s) => trans([s * 4.055, 12.71, 0.06], O, [s, 1, 1]).multiply(trans(O, foreRot))
// The A9 yoke is in forearm space. The facade has independent outward cant.
const shieldOrigin = transform([2.198, -1.19, 0.05], arm(1))
const shieldRot = new T.Quaternion()
  .setFromRotationMatrix(arm(1))
  .multiply(new T.Quaternion().setFromAxisAngle(V(Z), -0.162))
  .multiply(new T.Quaternion().setFromEuler(new T.Euler(0.027, 1.208, 0.055)))
const shieldFace = V(Z).applyQuaternion(shieldRot)
export const shieldAngle = [Math.atan2(shieldFace.x, shieldFace.z), Math.asin(shieldFace.y)]
const socket = 2.325,
  top = 4.076,
  bottom = -6.517
export function gear(api) {
  shield(api)
  saber(api)
  rod(api)
}
function shield(api) {
  const make = api.module({
    key: 'shield',
    name: '盾牌',
    side: '左',
    step: 12,
    pos: shieldOrigin,
    dir: [6.548, -0.08, 3.344],
    rot: shieldRot,
    angle: shieldAngle,
    gear: true,
    joint: '左臂肘盖下方，用 A9 扣住前臂，盾背可挂剑柄',
  })
  const part = (name, code, dir, inside = false) => make(name, code, dir, { arm: 1, inside })
  let p = part('环形观察口', 'C14', [0, 1.186, 1.004])
  // A recessed barrel and its retaining lip. The small dark lands inside the
  // opening are only on the inner wall. The aperture stays open all the way.
  const bezel = local(p, [0, socket, -0.126 * socket], [-Math.atan(0.126), 0, 0])
  turned(
    bezel,
    O,
    Z,
    [
      [0.49, -0.271, C.trim],
      [0.49, 0.023, C.cobalt],
      [0.575, 0.03, C.trim],
      [0.608, 0.052, C.cobalt],
      [0.608, 0.143, C.blue],
      [0.587, 0.174, C.blue],
      [0.55, 0.19, C.cobalt],
      [0.522, 0.19, C.trim],
      [0.512, 0.177, C.blue],
      [0.497, 0.177, C.blue],
      [0.478, 0.191, C.blue],
      [0.465, 0.191, C.cobalt],
      [0.432, 0.157, C.shadow],
      [0.425, 0.119, C.dark],
      [0.404, 0.112, C.iron],
      [0.387, 0.095, C.dark],
      [0.387, -0.2, C.carbon],
      [0.399, -0.271, C.shadow],
    ],
    72,
  )
  for (const i of range(12)) {
    const t = local(bezel, O, [0, 0, (i * TAU) / 12])
    poly(
      t,
      C.iron,
      [
        [0.398, 0.036],
        [0.377, 0.032],
        [0.375, -0.029],
        [0.397, -0.037],
      ],
      0.13,
      [0, 0, 0.028],
      O,
      0.0028,
    )
  }
  // The plan view on p.19 gives 0.55 and 0.45 of the maximum span at the
  // top and bottom. The two flanks have different radii of curvature.
  function edge(y) {
    const t = y > 0 ? y / top : y / bottom
    return 2.389 - (y > 0 ? 1.077 * (t + 0.645 * t * (1 - t)) : 1.322 * (t + 0.424 * t * (1 - t)))
  }
  const plane = (x, y, z) => [x, y, z - 0.188 * abs(x) - (y > 0 ? 0.126 * y : -0.097 * y)]
  plane.fold = [1, 0]
  p = part('浅蓝盾底板', 'C15', [0.395, 0, 0.72])
  const face = part('深蓝盾面', 'B5', [1.671, 0.083, 2.2])
  face.joint = '叠在 C15 正面，中央折脊对齐。转印贴 A 为两行白字与黄色徽记，B、C 分贴观察口两侧。'
  const border = (lo, hi, margin) => {
    let points = [[edge(lo) - margin - 0.079, lo]]
    for (let y of [
      ...range(22).map((i) => (lo + 0.075) * (1 - i / 22)),
      ...range(21).map((i) => ((hi - 0.073) * i) / 20),
    ])
      points.push([edge(y) - margin, y])
    points.push([edge(hi) - margin - 0.069, hi])
    return points
  }
  const both = (half) => [
    ...half,
    ...half
      .slice()
      .reverse()
      .map(([x, y]) => [-x, y]),
  ]
  // Use one sheet per plate, including one real through-hole in C15. The
  // crease is a split in the triangles, not a slit or two overlapping rims.
  poly(p, C.blue, both(border(bottom, top, 0)), 0.205, O, O, 0.014, [[0, socket, 0.536]], plane)
  const notch = range(49).map((i) => {
    const a = 0.389 - ((PI + 0.778) * i) / 48
    return [0.798 * cos(a), socket + 0.798 * sin(a)]
  })
  const rim = border(bottom + 0.408, top - 1.217, 0.291)
  const outline = [
    ...rim,
    [0.807, top - 1.217],
    [0.727, top - 1.309],
    ...notch,
    [-0.727, top - 1.309],
    [-0.807, top - 1.217],
    ...rim
      .slice()
      .reverse()
      .map(([x, y]) => [-x, y]),
  ]
  poly(face, C.navy, outline, 0.05, [0, 0, 0.135], O, 0.011, [], plane)

  const art = sheet(face, (x, y, z) => plane(x, y, 0.171 + z), { folds: [0, 1], precision: 11 })
  zeon(art, 0, -0.147, 1.907, C.transfer, C.yellow, true)
  for (let side of [-1, 1]) portBand(art, side, socket)
  art.finish()
  // Faint carrier rectangles visible in the marked build (Dalong 21).
  const film = sheet(face, (x, y, z) => plane(x, y, 0.171 + z), { level: 2, lift: 0.00071 })
  for (let side of [-1, 1]) film.rect(C.carrier, side * 1.795, 0.114, 0.396, 0.164)
  film.finish()
  // The shallow rear field of C15 has an interrupted rim and inset panels.
  // These are formed in the shield, not part of the removable grey carrier.
  const backs = [
    [
      [0.842, 2.713],
      [1.031, 2.713],
      [1.215, 2.079],
      [1.154, 1.986],
      [0.84, 2.129],
    ],
    [
      [1.237, 1.917],
      [1.339, 1.864],
      [1.789, 0.776],
      [1.686, 0.623],
      [1.563, 0.714],
    ],
    [
      [1.876, 0.537],
      [1.959, 0.48],
      [2.044, 0.037],
      [1.967, 0.012],
    ],
    [
      [1.934, -0.058],
      [2.029, -0.086],
      [1.913, -0.525],
      [1.825, -0.538],
    ],
    [
      [1.734, -0.617],
      [1.866, -0.701],
      [1.556, -1.891],
      [1.38, -1.96],
      [1.297, -1.832],
      [1.502, -0.793],
    ],
    [
      [1.436, -2.129],
      [1.509, -2.131],
      [1.261, -3.36],
      [1.185, -3.346],
    ],
    [
      [1.181, -3.57],
      [1.26, -3.577],
      [1.036, -4.718],
      [0.96, -4.699],
    ],
    [
      [0.581, -4.771],
      [0.941, -4.861],
      [0.805, -5.837],
      [0.517, -5.853],
      [0.384, -5.105],
    ],
  ]
  const vents = backs.flatMap((h) => [h, h.map(([x, y]) => [-x, y])])
  vents.push(
    both([
      [0.227, -5.132],
      [0.332, -5.967],
    ]),
  )
  const plate = border(bottom + 0.373, top - 1.218, 0.256)
  poly(
    p,
    C.cobalt,
    [
      ...plate,
      [0.867, top - 1.218],
      ...notch,
      [-0.867, top - 1.218],
      ...plate
        .slice()
        .reverse()
        .map(([x, y]) => [-x, y]),
    ],
    0.049,
    [0, 0, -0.134],
    O,
    0.009,
    vents,
    plane,
  )
  // A10: single carrier with a cut-through lower window and the PC9 seat.
  p = part('盾背框架', 'A10', [0, 0.183, -1.44], true)
  const backPivot = local(p, [0, socket, -0.126 * socket], [-Math.atan(0.126), 0, 0])
  turned(
    backPivot,
    O,
    Z,
    [
      [0.696, -0.503, C.gun],
      [0.737, -0.476, C.gun],
      [0.737, -0.271, C.dark],
      [0.432, -0.271, C.carbon],
      [0.404, -0.324, C.dark],
      [0.404, -0.391, C.iron],
      [0.447, -0.444, C.gun],
      [0.555, -0.444, C.dark],
      [0.57, -0.476, C.iron],
      [0.59, -0.491, C.gun],
      [0.661, -0.491, C.dark],
      [0.67, -0.503, C.gun],
    ],
    64,
  )
  const arc = (r, n) =>
    range(n + 1).map((i) => {
      const a = 0.4 + ((PI - 0.8) * i) / n
      return [r * cos(a), -r * sin(a)]
    })
  poly(backPivot, C.gun, [...arc(1.317, 44), ...arc(0.755, 44).reverse()], 0.159, [0, 0, -0.435], O, 0.019)
  const field = both([
    [0.938, 1.768],
    [1.267, 0.656],
    [1.501, 0.52],
    [1.638, -0.034],
    [1.484, -0.49],
    [1.272, -0.602],
    [1.066, -1.906],
    [1.182, -2.152],
    [0.962, -3.415],
    [0.849, -3.481],
    [0.887, -3.589],
    [0.741, -4.618],
    [0.494, -4.672],
    [0.353, -4.954],
  ])
  const window = both([
    [0.339, -1.413],
    [0.539, -1.899],
    [0.427, -3.032],
    [0.262, -3.236],
  ])
  poly(p, C.dark, field, 0.153, [0, 0, -0.231], O, 0.013, [[0, 0, 0.41], window], plane)
  const panel = (q, contour, col = C.gun, thick = 0.058, bevel = 0.014, holes = []) =>
    poly(q, col, contour, thick, [0, 0, -0.303 - thick / 2], O, bevel, holes, plane)
  panel(
    p,
    both([
      [0.217, -3.286],
      [0.469, -3.066],
      [0.634, -3.451],
      [0.376, -4.035],
    ]),
  )
  panel(
    p,
    both([
      [0.349, -4.099],
      [0.475, -4.649],
      [0.343, -4.911],
    ]),
  )
  function recess(parent, x, y, z, r = 0.101) {
    turned(
      parent,
      [x, y, z],
      [0, 0, -1],
      [
        [r * 1.05, -0.025, C.gun],
        [r * 1.05, 0.002, C.iron],
        [r * 0.9, 0.016, C.dark],
        [r * 0.79, 0.009, C.inset],
        [r * 0.79, -0.012, C.inset],
        [r * 0.67, -0.012, C.gun],
        [r * 0.67, 0.004, C.gun],
        [0.001, 0.004],
      ],
      24,
      false,
    )
  }
  for (let s of [-1, 1]) {
    const q = local(p, O, O, [s, 1, 1])
    recess(local(backPivot, O, O, [s, 1, 1]), 0.797, -0.561, -0.536, 0.113)
    panel(q, [
      [0.611, 0.865],
      [0.8, 1.547],
      [1.01, 1.549],
      [1.248, 0.632],
      [0.876, 0.483],
    ])
    panel(
      q,
      [
        [0.847, 0.417],
        [1.244, 0.574],
        [1.479, 0.479],
        [1.6, -0.032],
        [1.458, -0.437],
        [1.219, -0.555],
        [0.846, -0.382],
      ],
      C.gun,
      0.104,
    )
    panel(
      q,
      [
        [0.864, -0.444],
        [1.217, -0.631],
        [1.025, -1.861],
        [0.633, -1.997],
        [0.413, -1.368],
      ],
      C.gun,
      0.048,
    )
    panel(q, [
      [0.621, -2.083],
      [1.043, -1.951],
      [1.134, -2.167],
      [0.925, -3.365],
      [0.707, -3.414],
      [0.495, -3.016],
    ])
    panel(q, [
      [0.707, -3.49],
      [0.839, -3.539],
      [0.715, -4.572],
      [0.542, -4.601],
      [0.423, -4.056],
    ])
    for (const [x, y, t] of [
      [1.323, -0.015, 0.104],
      [0.87, -2.264, 0.058],
    ]) {
      const [px, py, pz] = plane(x, y, -0.318 - t)
      recess(local(q, [px, py, pz], [y < 0 ? 0.096 : -0.125, 0.186, 0]), 0, 0, 0)
    }
  }
  poly(
    p,
    C.gun,
    both([
      [0.525, 0.75],
      [0.837, 0.437],
      [0.837, -0.408],
      [0.46, -0.747],
    ]),
    0.254,
    [0, 0, -0.431],
    O,
    0.024,
    [[0, 0, 0.398]],
  )
  poly(
    p,
    C.iron,
    both([
      [0.431, 0.667],
      [0.731, 0.354],
      [0.731, -0.346],
      [0.42, -0.666],
    ]),
    0.065,
    [0, 0, -0.581],
    O,
    0.018,
    [[0, 0, 0.405]],
  )
  turned(
    p,
    O,
    [0, 0, -1],
    [
      [0.5, 0.607, C.dark],
      [0.5, 0.638, C.gun],
      [0.469, 0.664, C.gun],
      [0.41, 0.664, C.carbon],
      [0.394, 0.647, C.dark],
      [0.394, 0.61, C.gun],
    ],
    40,
  )
  // J and the short servicing label on the shield back.
  const inner = sheet(local(backPivot, [0, -0.994, -0.534], [0, PI, 0]))
  label(inner, 'MS-07B', 0, 0.05, 0.774, 0.081, C.transfer, { gap: 103, n: 3 })
  for (const k of [-1, 1]) service(inner, k * 0.521, 0.015, 0.18)
  inner.finish()
  const below = sheet(p, (x, y, z) => plane(-x, y, -0.32 - z), { folds: [0], flip: true })
  service(below, 0, -0.931, 0.337)
  below.finish()
  // A single key enters the matching pocket in A20. The peg does not wrap
  // around, or pass through, the grip.
  const latch = local(p, [0, -3.862, -0.8], [0.028, 0, 0])
  cyl(latch, C.dark, [0, 0, 0.034], 0.195, 0.271, Z, 0.185, 36)
  turned(
    latch,
    O,
    [0, 0, -1],
    [
      [0.204, 0.077, C.iron],
      [0.201, 0.11, C.gun],
      [0.17, 0.126, C.dark],
      [0.162, 0.103, C.gun],
      [0.009, 0.103],
    ],
    32,
    false,
  )
  box(latch, C.gun, [0, 0, -0.147], [0.082, 0.372, 0.119], 0.008)

  p = part('盾牌转轴胶套', 'PC9', [0, -0.289, -2.311], true)
  sleeve(p, C.rubber, [0, 0, -0.511], 0.388, 0.211, 0.641, Z)
  p = part('前臂夹具', 'A9', [0, -0.839, -2.911], true)
  cyl(p, C.iron, [0, 0, -0.701], 0.207, 0.566, Z)
  let clip = local(p, O)
  clip.form = trans(shieldOrigin, shieldRot).invert().multiply(arm(1))
  line(p, C.gun, [0, 0, -0.87], transform([0.964, -1.19, -0.108], clip.form), 0.174, 0.203)
  box(clip, C.dark, [0.902, -1.19, -0.109], [0.255, 0.48, 1.94], 0.014)
  box(clip, C.gun, [0.882, -1.19, -0.117], [0.305, 0.296, 1.84], 0.014)
  for (let t of [-1, 1]) {
    const z = t > 0 ? 0.943 : -1.069
    const arm = local(clip, [0.567, -1.19, z], t > 0 ? O : [-0.265, 0, 0])
    box(arm, C.gun, O, [0.934, 0.457, 0.169], 0.018)
    box(arm, C.dark, [-0.327, 0, -0.079 * t], [0.272, 0.414, 0.16], 0.019)
    box(arm, C.iron, [0.326, 0, 0.091 * t], [0.235, 0.342, 0.038], 0.009)
    box(arm, C.gun, [0.337, 0, 0.112 * t], [0.18, 0.184, 0.012], 0.005)
    for (let i of range(3)) box(arm, C.iron, [-0.154 + i * 0.186, -0.231, 0], [0.055, 0.029, 0.142], 0.004)
  }
}
function saber(api) {
  const m = arm(-1)
  let loc = transform(add(wrist, palmKey), m)
  const make = api.module({
    key: 'saber',
    name: '热能剑',
    en: 'HEAT SABER',
    step: 13,
    pos: loc,
    // The broad face of the guard follows the palm. Undo the mirrored X
    // before converting the wrist basis to a proper rotation.
    rot: new T.Quaternion().setFromRotationMatrix(
      m.clone().multiply(new T.Matrix4().makeBasis(V(Y), V(Z), V([-1, 0, 0]))),
    ),
    dir: [-4.5, 0.19, 5.15],
    angle: [1.34, 0.212],
    gear: true,
    joint: 'A12 装入 A19，收纳时仅把剑柄挂在盾背',
  })
  make.group.stored = trans(shieldOrigin, shieldRot).multiply(trans([0, -2.696, -1.109], [0.028, 0, 0]))
  let p = make('剑柄与尾环', 'A20', [0, -1.704, 0])
  // One ribbed moulding, with short end slots and two longer recesses.
  // The two locating keys on G12 and A10 enter opposite faces of the same slot.
  const edge = []
  for (let i of range(4)) {
    const y = -0.374 - 0.792 * i
    edge.push(
      [0.156, y + 0.226],
      [0.209, y + 0.198],
      [0.218, y + 0.174],
      [0.218, y - 0.17],
      [0.207, y - 0.19],
      [0.156, y - 0.215],
    )
  }
  const slots = [
    [-0.27, -0.477],
    [-0.824, -1.386],
    [-1.738, -2.285],
    [-2.641, -2.852],
  ]
  const windows = slots.map(([a, b]) => [
    [-0.074, a],
    [0.074, a],
    [0.076, a - 0.024],
    [0.076, b + 0.024],
    [0.073, b],
    [-0.073, b],
    [-0.076, b + 0.024],
    [-0.076, a - 0.024],
  ])
  const hilt = [...edge, ...edge.map(([x, y]) => [-x, y]).reverse()]
  poly(p, C.carbon, hilt, 0.348, O, O, 0.008, windows)
  for (const [a, b] of slots) box(p, C.inset, [0, (a + b) * 0.5, -0.027], [0.155, a - b, 0.207], 0.004)
  for (let t of [-1, 1]) {
    for (const i of range(3)) {
      const y = -0.77 - 0.792 * i
      box(p, C.dark, [t * 0.157, y, 0], [0.013, 0.324, 0.151], 0.004)
    }
    for (let i of range(4)) {
      const y = -0.374 - 0.792 * i
      box(p, C.dark, [t * 0.216, y, 0], [0.015, 0.329, 0.087], 0.006)
    }
  }
  const rear = [
    [-0.277, -2.925],
    [-0.277, -3.092],
    [-0.211, -3.214],
    [0.223, -3.214],
    [0.278, -3.146],
    [0.278, -2.979],
    [0.24, -2.914],
    [0.24, -2.828],
    [0.139, -2.819],
    [0.139, -2.901],
    [-0.217, -2.901],
  ]
  poly(p, C.dark, rear, 0.346, O, O, 0.009, [[0.116, -3.014, 0.063]])
  for (const side of [-1, 1]) cyl(p, C.inset, [0.116, -3.014, side * 0.115], 0.066, 0.009, Z, 0.066, 24)
  turned(
    p,
    [0, -3.394, 0],
    Z,
    [
      [0.337, -0.101, C.carbon],
      [0.347, -0.086, C.carbon],
      [0.347, 0.083, C.dark],
      [0.335, 0.104, C.dark],
      [0.248, 0.104, C.carbon],
      [0.233, 0.089, C.carbon],
      [0.233, -0.088, C.dark],
      [0.249, -0.101, C.carbon],
    ],
    48,
  )
  p = make('护手与剑座', 'A19', [0, 0.337, 0.935])
  // The guard has a shallow curve when sighted down either long edge.
  const guardLine = (u, v, width, height, depth) => [
    u * width,
    height - 0.057 * u * u,
    depth * v * (1 - 0.076 * u * u),
  ]
  const shape = [
    [-1, 0.89],
    [-0.986, 1],
    [0.986, 1],
    [1, 0.89],
    [1, -0.89],
    [0.986, -1],
    [-0.986, -1],
    [-1, -0.89],
    [-1, 0.89],
  ]
  const layers = [
    [-0.195, 0.62, 0.26],
    [-0.163, 0.638, 0.279],
    [-0.123, 0.638, 0.279],
    [-0.12, 0.709, 0.314],
    [-0.104, 0.723, 0.328],
    [0.108, 0.724, 0.328],
    [0.118, 0.711, 0.31],
    [0.122, 0.619, 0.272],
    [0.168, 0.612, 0.263],
  ]
  for (let i = 0; i < 8; i++) {
    const [x, z] = shape[i],
      [dx, dz] = shape[i + 1]
    const n = abs(dx - x) > 1 ? 20 : 1
    for (let j = 0; j < layers.length - 1; j++) {
      surface(p, [2, 6].includes(j) ? C.carbon : C.dark, n, 1, (u, v) => {
        const [y, w, d] = layers[j + v]
        return guardLine(x + (dx - x) * u, z + (dz - z) * u, w, y, d)
      })
    }
    if (i < 3)
      for (let j of [0, layers.length - 1]) {
        const [y, w, d] = layers[j]
        surface(
          p,
          C.dark,
          n,
          1,
          (u, v) => guardLine(x + (dx - x) * u, (z + (dz - z) * u) * (v * 2 - 1), w, y, d),
          j !== 0,
        )
      }
  }
  box(p, C.dark, [0, 0.203, 0], [0.502, 0.311, 0.389], 0.016)
  for (const t of [-1, 1]) {
    box(p, C.black, [0, 0.247, t * 0.194], [0.475, 0.018, 0.009], 0.002)
    box(p, C.gun, [t * 0.431, 0.037, 0.319], [0.112, 0.066, 0.007], 0.002, [0, t * 0.042, -t * 0.077])
  }
  poly(
    p,
    C.gun,
    [
      [-0.197, 0.213],
      [0.197, 0.213],
      [0.067, 1.841],
      [-0.064, 1.851],
    ],
    0.316,
    O,
    O,
    0.023,
  )
  p = make('透明橙剑刃', 'A12', [0, 2.113, 0], { joint: '带槽根部套在 A19 上，透明橙色塑料' })
  const pts = [
    [0.143, -0.556, 0.505],
    [1.992, -0.556, 0.505],
    [4.771, -0.663, 0.506],
    [6.739, -0.875, 0.531],
    [7.412, -1.005, 0.607],
    [8.139, -1.007, 0.721],
    [8.92, -0.886, 0.875],
    [9.694, -0.591, 1.109],
    [10.312, -0.113, 1.347],
    [10.922, 0.632, 1.615],
    [11.406, 1.548, 1.866],
    [11.513, 1.897, 1.923],
  ]
  const fn = (u, v, i, j, t = 1) => {
    let [y, a, b] = pts[j]
    return [a + (b - a) * u, y, t * (j == 11 ? 0.008 : u <= 0.25 ? 0.019 + 0.419 * u : 0.122 - 0.054 * u)]
  }
  for (let t of [-1, 1]) surface(p, C.orange, 4, pts.length - 1, (u, v, i, j) => fn(u, v, i, j, t), t < 0)
  for (let i of [0, 1]) surface(p, C.orange, 1, pts.length - 1, (u, v, k, j) => fn(i, v, k, j, 2 * u - 1), !i)
  for (let i of range(pts.length - 1)) line(p, 0xffb638, fn(0, 0, 0, i), fn(0, 0, 0, i + 1), 0.023, 0.021)
}

function rod(api) {
  let origin = transform([0, -2.607, 0.812], arm(-1))
  const make = api.module({
    key: 'rod',
    name: '热能鞭',
    en: 'HEAT ROD',
    step: 14,
    side: '右',
    gear: true,
    pos: origin,
    angle: [0.341, 0.231],
    dir: [-3.576, -0.911, 2.95],
    joint: 'I1 两端以球窝逐节相扣，最后接到 I6',
  })
  const pts = [
    origin,
    add(origin, [-0.543, -0.356, 0.012]),
    add(origin, [-0.761, -1.239, 0.16]),
    [-5.161, 8.463, 2.337],
    [-5.829, 6.77, 2.916],
    [-6.522, 4.352, 3.199],
    [-6.728, 1.467, 3.449],
    [-6.38, 0.43, 3.995],
    [-5.147, 0.218, 4.608],
    [-4.217, 0.217, 5.438],
    [-4.637, 0.212, 6.301],
    [-6.178, 0.213, 6.457],
    [-7.071, 0.377, 5.771],
    [-7.785, 1.426, 5.361],
    [-8.641, 2.537, 5.311],
  ]
  const path = new T.CatmullRomCurve3(pts.map((a) => V(sub(a, origin))))
  const offsets = (make.group.offsets = {})
  const atT = (i) => path.getPointAt(i / 48).toArray()
  const anchor = (i) => trans(atT(i), align(path.getTangentAt(i / 48).toArray()))
  const tipInv = anchor(44).invert()
  for (let i = 0; i <= 44; i++) offsets[i] = anchor(i).multiply(tipInv)
  for (let i = 0; i < 48; i++) {
    const b = atT(i),
      e = atT(i + 1),
      l = V(e).distanceTo(V(b)),
      tip = i >= 44
    const p = make(
      tip
        ? ['鞭尖根节', '鞭尖中节', '鞭尖前节', '鞭尖'][i - 44]
        : '柔性鞭节 ' + String(i + 1).padStart(2, '0'),
      tip ? 'I' + (54 - i) : 'I1',
      [-0.865 - 0.056 * i, -0.192 - 0.031 * i, 0.261 + 0.0015 * i * i],
      { seg: tip ? 0 : i + 1, tip, arm: -1, variant: 'b' },
    )
    const q = local(p, b, align(axis(b, e)))
    if (!tip) {
      // A conical lead-in, recessed socket and rounded outer shoulders.
      // I6 has a slightly larger ball and the exit bends away from the wrist.
      const start = i === 0 ? 0.068 : 0.019
      const seat = i === 0 ? 0.15 : 0.134
      turned(
        q,
        O,
        Y,
        [
          [0.157, start, C.pipe],
          [0.174, start + 0.014, C.pipe],
          [0.178, start + 0.034, C.pipe],
          [0.182, l - 0.105, C.pipe],
          [0.179, l - 0.09, C.pipe],
          [0.166, l - 0.075, C.pipe],
          [0.108, l - 0.075, C.steel],
          [0.108, l - 0.094, C.gun],
          [0.086, l - 0.112, C.gun],
          [0.087, seat + 0.012, C.gun],
          [0.077, seat + 0.004, C.gun],
          [0.112, seat - 0.033, C.steel],
          [0.136, start + 0.017, C.gun],
          [0.138, start, C.pipe],
        ],
        18,
      )
      cyl(q, C.gun, [0, (seat + l - 0.056) * 0.5, 0], 0.089, l - 0.056 - seat, Y, 0.088, 16)
      ball(q, C.steel, [0, l, 0], 0.119, 14)
    } else {
      const a = [0.182, 0.222, 0.228, 0.169, 0.026][i - 44],
        b = [0.182, 0.222, 0.228, 0.169, 0.026][i - 43]
      cyl(q, C.pipe, [0, 0.459 * l, 0], a, l * 0.944, Y, b, 20)
      if (i < 47) ball(q, C.steel, [0, l, 0], b * 0.772, 12)
      else ball(q, C.pipe, [0, 0.922 * l, 0], 0.034, 10)
    }
  }
}
export function extras(api) {
  const make = api.module({
    key: 'accessories',
    name: '支架接头与人形',
    en: 'EXTRAS',
    pos: O,
    dir: [7.5, 0.17, 2.6],
    angle: [0.35, 0.19],
    extra: true,
    step: 11,
    joint: '可选附件，另售展示底座未包含',
  })
  let p = make('支架转接件', 'E10', [0, -1.835, 0], { joint: '插入骨盆下方，外接另售支架', inside: true })
  box(p, C.dark, [0, 9.035, 0.015], [0.836, 0.247, 0.861], 0.046)
  sleeve(p, C.gun, [0, 8.734, 0.015], 0.275, 0.149, 0.478, Y, 8)
  for (let s of [-1, 1]) box(p, C.gun, [s * 0.242, 9.222, 0], [0.164, 0.319, 0.63], 0.036)
  for (let s of [-1, 1]) {
    p = make('站姿人形 ' + (s < 0 ? 'Ⅰ' : 'Ⅱ'), s < 0 ? 'C5' : 'C6', [s * 0.91, 0, 0.767], {
      display: true,
      step: 0,
      page: 9,
      print: 16,
      joint: '自选展示人形，第 16 页提示可按喜好摆放，造型作简化处理',
    })
    p = local(p, [s * 0.482, 0, 3.525], [0, -s * 0.45, 0])
    let c = C.blue
    for (let j of [-1, 1]) {
      box(p, c, [j * 0.127, 0.063, 0.043], [0.148, 0.114, 0.25], 0.04)
      line(p, c, [j * 0.126, 0.101, 0], [j * 0.099, 0.899, 0], 0.069, 0.104)
      line(p, c, [j * 0.191, 1.334, 0], [j * 0.257, 1.069, 0.052], 0.071, 0.053)
      line(p, c, [j * 0.257, 1.069, 0.052], [j * 0.211, 0.925, 0.154], 0.061, 0.045)
    }
    loft(
      p,
      c,
      [
        [0.783, 0.187, 0.135],
        [0.953, 0.19, 0.135],
        [1.078, 0.149, 0.112],
        [1.321, 0.216, 0.151],
        [1.409, 0.143, 0.117],
      ],
      { n: 14 },
    )
    cyl(p, c, [0, 1.424, 0], 0.067, 0.166)
    ball(p, c, [0, 1.568, 0], [0.124, 0.157, 0.139], 14)
  }
}
