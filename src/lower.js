import {
  PI,
  TAU,
  at,
  turned,
  signed,
  X,
  Z,
  O,
  C,
  abs,
  sin,
  cos,
  pow,
  vec,
  hand,
  sid,
  range,
  local,
  box,
  ball,
  cyl,
  line,
  hole,
  poly,
  surface,
  loft,
  sleeve,
  ribs,
  segmentChain,
  around,
} from './form.js'

import { press, service, warning, label, crest } from './print.js'

export function waist(api) {
  const make = api.module({
    key: 'waist',
    name: '腰部与裙甲',
    en: 'WAIST',
    step: 6,
    pos: [0, 10.82, 0],
    dir: [0, -0.84, 0.14],
    joint: '上接腰球头，下接左右髋座，侧裙由球头固定',
  })
  const I = { inside: true }
  let p = make('骨盆前框', 'E6', [0, 0.1, 1.35], I)
  box(p, C.iron, [0, -0.23, 0.39], [1.76, 1.977, 0.78], 0.153)
  box(p, C.gun, [0, -0.69, 0.932], [1.11, 1.37, 0.315], 0.088)
  ribs(p, C.rubber, [0, -0.79, 1.094], [0.723, 0.865, 0.07], 6)
  p = make('骨盆后框', 'E7', [0, 0, -1.19], I)
  box(p, C.gun, [0, -0.254, -0.39], [1.795, 1.911, 0.8], 0.117)
  cyl(p, C.dark, [0, 0.706, 0], 0.72, 0.416)
  loft(
    p,
    C.edge,
    [
      [0.853, 1.638, 1.203],
      [1.333, 1.567, 1.18],
      [1.751, 1.379, 1.02],
    ],
    { power: 0.731, wall: 0.149 },
  )
  cyl(p, C.steel, [0, 0.99, 0], 0.293, 0.602)
  ball(p, C.iron, [0, 1.249, 0], 0.348)
  p = make('髋轴胶套', 'PC7', [1.2, -0.76, 0], I)
  sleeve(p, C.black, [0, -0.661, 0.013], 0.467, 0.299, 2.12, X)
  p = make('前中甲固定芯', 'E18', [0, 0.22, 1.87], I)
  box(p, C.gun, [0, -0.341, 1.027], [0.815, 1.641, 0.527], 0.053)
  p = make('裆部护盖', 'B7', [0, -1.17, 1.53])
  loft(
    p,
    C.navy,
    [
      [-1.821, 0.43, 0.935, 0, 0.132],
      [-1.572, 0.518, 1.225, 0, 0.131],
      [-0.557, 0.5, 1.355, 0, 0.132],
    ],
    { power: 0.31 },
  )
  p = make('管路支座', 'E5', [0, 0.855, 1.114], I)
  box(p, C.iron, [0, 0.56, 1.241], [1.608, 0.842, 0.595], 0.149)
  cyl(p, C.dark, [0, 0.655, 1.617], 0.243, 1.466, X)
  for (let s of [-1, 1]) {
    p = make('前腰管扣', 'D1', [s * 1.26, 0.7, 1.238], { side: sid(s) })
    cyl(p, C.blue, [s * 0.655, 0.673, 1.807], 0.278, 0.364, [s, 0.31, 0.47])
  }
  p = make('前裙上缘', 'B9', [0, 1.76, 0.866])
  for (let s of [-1, 1]) {
    const q = local(p, O, O, [s, 1, 1])
    poly(
      q,
      C.navy,
      [
        [0.129, 1.649],
        [0.591, 1.973],
        [1.147, 1.678],
        [1.041, 1.186],
        [0.621, 0.772],
        [0.268, 1.043],
      ],
      0.234,
      [0, 0, 1.47],
      [0.257, 0, 0],
      0.038,
    )
  }
  p = make('前裙中央甲', 'B6', [0, -0.632, 2.571])
  loft(
    p,
    C.navy,
    [
      [-1.494, 0.347, 0.454, 0, 1.417],
      [-1.298, 0.496, 0.541, 0, 1.504],
      [0.15, 0.544, 0.476, 0, 1.611],
      [0.631, 0.57, 0.422, 0, 1.616],
      [1.351, 0.36, 0.247, 0, 1.414],
      [1.561, 0.315, 0.173, 0, 1.244],
    ],
    { power: 0.193, creases: [1, 3], n: 40 },
  )
  box(p, C.edge, [0, -1.224, 2.047], [0.454, 0.192, 0.041], 0.008)
  box(p, C.mid, [0, -1.224, 2.066], [0.402, 0.148, 0.041], 0.008)
  p = make('前裙横梁', 'E4', [0, 1.81, 0.025], I)
  box(p, C.dark, [0, 0.799, 0.538], [1.466, 0.434, 0.78], 0.052)
  for (let s of [-1, 1]) {
    p = make('前裙球头', s < 0 ? 'E12' : 'E13', [s * 1.455, 1.73, 0], { ...I, side: sid(s) })
    cyl(p, C.steel, [s * 0.882, 0.827, 0.68], 0.165, 0.696, X)
    ball(p, C.iron, [s * 1.167, 0.827, 0.701], 0.227)
  }
  p = make('后裙甲衬板', 'E16', [0, -0.1, -1.559], I)
  box(p, C.iron, [0, 0.056, -1.169], [1.977, 2.003, 0.31], 0.062, [0.227, 0, 0])
  ribs(p, C.dark, [0, 0.051, -0.95], [1.689, 1.377, 0.04], 6)
  p = make('后裙锁定轴', 'E19', [0, 0.97, -1.747], I)
  box(p, C.rubber, [0, 0.235, -1.53], [0.348, 1.213, 0.314], 0.041)
  p = make('后裙双球头', 'E17', [0, 1.527, -0.604], I)
  cyl(p, C.gun, [0, 0.689, -0.725], 0.129, 2.264, X)
  for (let s of [-1, 1]) ball(p, C.steel, [s * 1.078, 0.686, -0.717], 0.238)
  p = make('后裙中央甲', 'B10', [0, -0.538, -2.044])
  loft(
    p,
    C.navy,
    [
      [-1.465, 1.384, 0.353, 0, -1.52],
      [-1.377, 1.381, 0.359, 0, -1.519],
      [0.256, 1.144, 0.31, 0, -1.322],
      [1.537, 1.049, 0.26, 0, -1.185],
    ],
    {
      power: 0.329,
      n: 42,
      creases: [1],
      wall: 0.115,
      modify: ([x, y, z], a, j) => [x, y + (j < 2 ? abs(x) * 0.312 : 0), z + 0.087 * x * x],
    },
  )
  box(p, C.edge, [0, 0.318, -1.648], [0.707, 1.708, 0.233], 0.075, [0.133, 0, 0])
  hole(p, [0, -0.697, -1.798], 0.143, [0, 0.116, -1], C.deep)
  for (const side of [-1, 1]) {
    const rear = press(p, [side * 0.998, -0.976, -1.724], [-0.116, PI, 0.27 * side], 0.41, 0.24, {
      depth: 0.125,
    })
    service(rear, 0, 0.031, 0.234)
    rear.finish()
  }
  p = make('后裙检修盖', 'B8', [0, 0.387, -2.643])
  box(p, C.navy, [0, 0.401, -1.712], [0.569, 1.438, 0.193], 0.038, [0.135, 0, 0])
  box(p, C.deep, [0, 0.432, -1.821], [0.092, 0.556, 0.028], 0.002, [0.135, 0, 0])
  for (let s of [-1, 1]) {
    let side = sid(s)
    p = make('侧裙支臂', s > 0 ? 'E14' : 'E15', [s * 1.284, 0.443, -0.884], { side, inside: true })
    let q = local(p, O, O, [s, 1, 1])
    cyl(q, C.gun, [1.196, 0.679, -0.15], 0.246, 1.874, Z)
    box(q, C.iron, [1.504, 0.344, -0.094], [0.714, 0.608, 1.473], 0.114)
    for (let i of [-1, 1]) box(q, C.dark, [1.68, -0.061, 0.62 * i], [0.46, 1.433, 0.19], 0.068, [0, 0, 0.34])
    p = make('侧裙弧甲', s > 0 ? 'B2' : 'B1', [s * 2.011, 0.022, -0.28], { side })
    q = local(p, O, O, [s, 1, 1])
    const rows = [
      [-1.113, 2.76, 1.864],
      [-1.049, 2.819, 1.902],
      [-0.664, 2.698, 1.897],
      [0.144, 2.411, 1.738],
      [0.779, 2.087, 1.479],
      [1.357, 1.995, 1.358],
      [1.567, 1.935, 1.337],
    ]
    loft(q, C.navy, rows, {
      start: 0.921,
      end: 2.564,
      wall: 0.12,
      n: 32,
      inside: C.edge,
      modify: ([x, y, z], a, j, u) => [x, y - 0.21 * cos(a) ** 4 - 0.089 * (1 - u), z],
    })
    const groove = press(q, [2.523, -0.253, 0.012], [0, PI / 2, 0.394], 0.294, 1.558, {
      level: 0,
      depth: 0.198,
    })
    groove.rect(C.edge, 0, 0.017, 0.018, 1.437)
    groove.finish()
    hole(q, [2.248, 0.441, 0], 0.113, [1, 0.352, 0], C.edge)
    for (let d of [1, -1]) {
      const side = press(q, [2.368, -0.864, d * 0.979], [-0.18, d > 0 ? 0.909 : 2.192, 0.119], 0.413, 0.218, {
        depth: 0.18,
      })
      service(side, 0, 0.011, 0.266)
      side.finish()
    }
    const latch = press(q, [2.26, 0.423, 0.211], [0, PI / 2, 0.389], 0.362, 0.129, { depth: 0.22 })
    service(latch, 0, 0, 0.249)
    latch.finish()
    p = make('前裙活动甲', s > 0 ? 'B4' : 'B3', [s * 1.448, -0.826, 1.88], { side })
    q = local(p, O, O, [s, 1, 1])
    poly(
      q,
      C.navy,
      [
        [0.701, -1.173],
        [0.912, -1.328],
        [2.186, -0.971],
        [2.14, -0.658],
        [1.845, 0.129],
        [1.533, 0.826],
        [1.215, 1.311],
        [0.733, 0.942],
        [0.891, 0.136],
        [0.669, -0.419],
      ],
      0.203,
      [0, 0, 1.617],
      O,
      0.017,
      [],
      (x, y, z) => [x, y, z - 0.303 * (x - 0.76) - 0.142 * y],
    )
    const tag = press(q, [1.716, -0.877, 1.569], [-0.14, 0.291, 0.23], 0.445, 0.205)
    service(tag, 0, 0, 0.291)
    tag.finish()
    const slit = press(q, [1.996, -0.748, 1.463], [-0.14, 0.291, -0.892], 0.32, 0.142, {
      level: 0,
      flip: false,
    })
    slit.shape(C.deep, [
      [-0.093, -0.021],
      [0.093, -0.026],
      [0.12, 0],
      [0.091, 0.025],
      [-0.093, 0.026],
      [-0.114, 0],
    ])
    slit.finish()
    const pts = [
      [0.591, 0.699, 1.816],
      [1.117, 0.915, 1.991],
      [1.794, 1.347, 1.647],
      [2.238, 1.767, 1.173],
      [2.346, 1.859, 0.526],
      [2.346, 1.881, -0.602],
      [2.113, 2.558, -1.513],
      [1.574, 3.191, -1.826],
    ].map((a) => vec(s, a))
    segmentChain(
      make,
      s > 0 ? 'C19' : 'C20',
      s > 0 ? 'I2' : 'I3',
      pts,
      15,
      0.246,
      [s * 1.231, 1.21, 0.176],
      side,
      7,
    )
  }
}

export function leg(api, s) {
  const make = api.module({
    key: 'leg-' + hand(s),
    name: sid(s) + '腿',
    side: sid(s),
    en: (s < 0 ? 'R' : 'L') + ' LEG',
    step: s === 1 ? 5 : 4,
    pos: [s * 3.08, 0, -0.02],
    rot: [0, s * 0.324, 0],
    dir: [s * 2.58, -4.99, 0],
    angle: [s * 0.51, 0.127],
    joint: '髋关节插入骨盆，足踝与小腿通过球头连接',
  })
  let p
  const part = (name, code, dir, opts = {}) =>
    (p = local(make(name, code, vec(s, dir), opts), O, O, [s, 1, 1]))
  const I = { inside: true },
    A = { ...I, step: 3 },
    B = { step: 3 }
  part('脚底轴架', 'H22', [0, -1.121, 0.346], A)
  box(p, C.gun, [0, 0.49, 0.024], [1.29, 0.69, 2.742], 0.135)
  box(p, C.iron, [0, 0.34, 1.572], [1.673, 0.414, 0.773], 0.081)
  cyl(p, C.rubber, [0, 0.627, 0.612], 0.384, 2.453, X)
  part('脚掌连接座', 'H29', [0, 0.259, 1.172], A)
  box(p, C.iron, [0, 0.945, -0.05], [1.573, 0.436, 1.896], 0.156)
  sleeve(p, C.gun, [0, 1.143, 0.001], 0.662, 0.402, 0.43)
  part('脚踝胶套', 'PC5', [0, 0.583, -1.163], A)
  sleeve(p, C.black, [0, 1.172, 0.001], 0.418, 0.274, 0.438)
  for (let j of [-1, 1]) {
    part(
      '脚掌连杆',
      s < 0 ? (j === 1 ? 'H25' : 'H26') : j === 1 ? 'H27' : 'H28',
      [j * 1.391, -0.372, 0.74],
      A,
    )
    line(p, C.iron, [j * 1.023, 0.644, 0.61], [j * 0.769, 0.521, 1.739], 0.161)
    cyl(p, C.dark, [j * 0.879, 0.619, 1.716], 0.177, 0.481, X)
    hole(p, [j * 1.151, 0.62, 0.619], 0.243, [j, 0, 0], C.gun, true)
  }
  part('脚掌定位销', s < 0 ? 'G32' : 'G33', [0.713, -0.865, 1.389], A)
  cyl(p, C.steel, [0, 0.608, 1.645], 0.139, 1.53, X)
  // Two separate dark sole blocks and a recessed tread pattern.
  for (let front of [true, false]) {
    let a = front ? 1 : -1,
      z = front ? 1.785 : -0.735
    part(front ? '前掌鞋底' : '后跟鞋底', front ? 'A14' : 'A18', [0, -1.31, 1.592 * a], B)
    const rows = front
      ? [
          [0.041, 1.511, 1.278, 0, 1.801],
          [0.112, 1.563, 1.325, 0, 1.801],
          [0.359, 1.518, 1.284, 0, 1.795],
          [0.745, 1.459, 1.236, 0, 1.78],
          [0.826, 1.402, 1.164, 0, 1.765],
        ]
      : [
          [0.046, 1.342, 1.067, 0, -0.647],
          [0.106, 1.4, 1.104, 0, -0.643],
          [0.344, 1.434, 1.129, 0, -0.63],
          [0.936, 1.383, 1.097, 0, -0.592],
          [1.262, 1.291, 1.008, 0, -0.533],
        ]
    loft(p, C.carbon, rows, {
      power: 0.45,
      n: 56,
      creases: [1, 3],
      modify: ([x, y, z], ang, i) => [
        x * (front ? 1 - 0.136 * (z - 1.9) : 1 + 0.071 * (z + 0.71)),
        y + (i > 2 && front ? (0.3 * (2.831 - z)) / 2 : 0),
        z,
      ],
    })
    const sole = local(p, O, [PI / 2, 0, 0])
    const heel = [
      [-0.417, -0.79],
      [0.417, -0.79],
      [0.417, -1.116],
      [-0.417, -1.116],
    ]
    function grip(q, shape, lug) {
      const [x, y] = shape.reduce(([x, y], [u, v]) => [x + u / shape.length, y + v / shape.length], [0, 0])
      const outline = (k) => shape.map(([u, v]) => [x + k * (u - x), y + k * (v - y)])
      poly(q, C.inset, outline(1.048), 0.024, [0, 0, -0.037], O, 0.004)
      poly(q, C.rubber, outline(0.934), 0.017, [0, 0, -0.019], O, 0.007, lug ? [[...lug, 0.108]] : [])
      if (lug) {
        turned(
          q,
          [...lug, -0.028],
          Z,
          [
            [0.091, -0.009, C.inset],
            [0.087, 0.009, C.dark],
            [0.067, 0.017, C.rubber],
            [0.002, 0.017],
          ],
          20,
          false,
        )
      }
    }
    for (let j of [-1, 1]) {
      let q = local(sole, O, O, [j, 1, 1])
      if (front) {
        grip(
          q,
          [
            [0.494, 1.514],
            [0.582, 2.186],
            [1.021, 2.355],
            [1.197, 1.727],
            [0.737, 1.389],
          ],
          [0.837, 1.961],
        )
        grip(
          q,
          [
            [0.715, 1.323],
            [1.21, 1.658],
            [1.293, 0.722],
            [0.802, 0.717],
          ],
          [1.053, 1.082],
        )
        for (let k of range(3)) {
          const x = 1.485 - 0.084 * k
          const y = 0.726 + k * 0.537
          poly(
            q,
            C.inset,
            [
              [x, y],
              [x - 0.129, y],
              [x - 0.206, y + 0.415],
              [x - 0.07, y + 0.429],
            ],
            0.018,
            [0, 0, -0.038],
            O,
            0.005,
          )
        }
      } else {
        grip(
          q,
          [
            [0.532, -0.75],
            [0.653, -0.532],
            [0.696, 0.138],
            [1.102, 0.147],
            [1.186, -0.096],
            [1.113, -0.787],
            [0.902, -1.132],
            [0.529, -1.194],
          ],
          [0.846, -0.782],
        )
        for (const [x, y, angle] of [
          [1.294, -0.213, -0.119],
          [1.222, -0.767, -0.207],
          [0.788, -1.351, -1.114],
          [0.263, -1.536, -1.525],
        ])
          box(q, C.inset, [x, y, -0.039], [0.121, 0.424, 0.023], 0.009, [0, 0, angle])
      }
    }
    if (front) {
      const step = [
        [-0.447, 2.263],
        [-0.37, 2.376],
        [0.37, 2.376],
        [0.447, 2.263],
        [0.337, 1.542],
        [-0.337, 1.542],
      ]
      grip(sole, step)
      for (let i of range(3))
        box(sole, C.dark, [0, 1.717 + 0.214 * i, -0.01], [0.621 + 0.047 * i, 0.031, 0.013], 0.003)
      poly(
        sole,
        C.black,
        [
          [-0.523, 0.538],
          [0.523, 0.538],
          [0.463, 1.243],
          [0.391, 1.325],
          [-0.391, 1.325],
          [-0.463, 1.243],
        ],
        0.024,
        [0, 0, -0.037],
        O,
        0.01,
      )
    } else {
      grip(sole, heel)
      poly(
        sole,
        C.inset,
        [
          [-0.51, 0.402],
          [0.51, 0.402],
          [0.51, -0.56],
          [0.426, -0.694],
          [-0.426, -0.694],
          [-0.51, -0.56],
        ],
        0.021,
        [0, 0, -0.039],
        O,
        0.008,
      )
    }
    box(sole, C.gun, [0, front ? 0.865 : -0.105, -0.025], [0.842, front ? 0.644 : 1.01, 0.022], 0.009)
    box(sole, C.dark, [0, front ? 0.859 : -0.102, -0.017], [0.097, front ? 0.615 : 1.01, 0.022], 0.007)
    if (!front) {
      const rear = press(p, [0, 0.37, -1.743], [0, PI, 0], 0.374, 0.247, { depth: 0.124 })
      service(rear, 0, 0.086, 0.21)
      warning(rear, 0, 0.029, 0.158)
      rear.finish()
      for (const j of [-1, 1]) {
        const edge = press(p, [j * 1.404, 0.447, -0.833], [0, (j * PI) / 2, 0], 0.512, 0.225)
        service(edge, 0, 0.021, 0.282)
        edge.rect(C.yellow, 0, -0.05, 0.263, 0.019)
        edge.finish()
      }
    }
  }
  part('鞋尖防滑片', 'A15', [0, -1.803, 2.06], B)
  const cap = local(p, O, [PI / 2, 0, 0])
  poly(
    cap,
    C.black,
    [
      [-1.08, 2.476],
      [-1.025, 2.659],
      [-0.822, 2.868],
      [-0.489, 2.987],
      [0, 3.027],
      [0.489, 2.987],
      [0.822, 2.868],
      [1.025, 2.659],
      [1.08, 2.476],
      [0.515, 2.349],
      [0.415, 2.479],
      [-0.415, 2.479],
      [-0.515, 2.349],
    ],
    0.039,
    [0, 0, -0.035],
    O,
    0.01,
  )

  part('脚尖甲', 'D18', [0, -0.071, 2.531], B)
  // U-shaped opening around D15. The front edge stays low in the center
  // and climbs towards the ankle on both sides.
  const toe = (u, j, w = 0) => {
    const a = TAU * u,
      f = signed(sin(a), 0.54),
      k = signed(cos(a), 0.54)
    const z = 1.758 + (1.218 - w) * k,
      x = (1.439 - w) * f * (1 - 0.129 * (z - 1.9))
    const endX = (1.177 - w) * f * (1 - 0.055 * k)
    const front = Math.max(0, cos(a))
    const endY = 1.871 - 0.501 * front ** 0.625 - 0.173 * Math.max(0, -k)
    const endZ = 1.379 + (0.858 + 0.195 * front - w) * k
    const start = [x, 0.85 + 0.151 * (2.848 - z), z]
    const end = [endX, endY, endZ]
    const v = [0, 0.041, 0.412, 0.738, 0.978, 1][j]
    const pt = at(start, end, v)
    const r = (j === 0 ? -0.012 : j === 5 ? -0.02 : 0) + 0.073 * sin(PI * v)
    pt[0] += r * f
    pt[2] += r * k
    return pt
  }
  for (let w of [0, 0.088])
    for (const [a, b] of [
      [0, 1],
      [1, 4],
      [4, 5],
    ])
      surface(p, w ? C.trim : C.blue, 64, b - a, (u, v, i, j) => toe(u, a + j, w), !!w, true)
  for (let i of [0, 5]) surface(p, i ? C.cobalt : C.trim, 64, 1, (u, v) => toe(u, i, v * 0.088), !i, true)
  for (let j of [-1, 1]) {
    const place = toe(j * 0.202, 2)
    turned(
      p,
      place,
      [j, 0.412, 0.183],
      [
        [0.062, -0.026, C.cobalt],
        [0.058, 0.009, C.blue],
        [0.05, 0.014, C.trim],
        [0.04, 0.007, C.edge],
        [0.033, 0.007, C.cobalt],
        [0.002, 0.008],
      ],
      24,
      false,
    )
    const note = press(p, toe(j * 0.083, 2), [-0.77, j * 0.439, 0], 0.195, 0.101)
    service(note, 0, 0, 0.147)
    note.finish()
  }

  part('脚跟上甲', 'D19', [0, 0.29, -1.697], B)
  loft(
    p,
    C.cobalt,
    [
      [1.12, 1.365, 1.157, 0, -0.457],
      [1.333, 1.311, 1.117, 0, -0.405],
      [1.917, 0.976, 0.854, 0, -0.252],
    ],
    { power: 0.521, wall: 0.083, n: 40, creases: [1] },
  )
  part('脚踝活塞', 'H8', [-0.617, 0.273, -1.559], A)
  line(p, C.steel, [0, 0.891, -1.148], [0, 2.59, -0.721], 0.132)
  part('脚踝枢轴', 'H14', [0.955, 0.112, 0.713], A)
  ball(p, C.gun, [0, 1.26, 0], 0.394)
  cyl(p, C.iron, [0, 1.834, -0.026], 0.326, 1.105)
  cyl(p, C.gun, [0, 2.277, -0.057], 0.465, 1.467, X)
  for (let j of [-1, 1]) hole(p, [j * 0.734, 2.277, -0.057], 0.268, [j, 0, 0], C.steel, true)
  part('脚面连杆', s === 1 ? 'H10' : 'H9', [-1.126, 0.181, 0.911], A)
  cyl(p, C.gun, [0, 1.83, 0.721], 0.238, 0.93, X)
  line(p, C.iron, [0, 2.189, -0.143], [0, 1.83, 0.722], 0.231)
  part('前踝液压杆', 'H7', [0, 0.698, 1.526], A)
  line(p, C.alu, [0, 1.887, 0.741], [0, 0.971, 1.29], 0.097)
  part('脚踝后支座', s === 1 ? 'G31' : 'G30', [0.646, 0.649, -1.112], A)
  cyl(p, C.dark, [0, 2.147, -0.727], 0.238, 0.951, X)
  line(p, C.gun, [0, 2.183, -0.691], [0, 1.503, -0.988], 0.203)
  part('脚背隆起甲', 'D15', [0.023, 0.581, 2.698])
  loft(
    p,
    C.blue,
    [
      [1.241, 0.967, 0.715, 0, 1.602],
      [1.472, 0.978, 0.682, 0, 1.58],
      [1.936, 0.842, 0.621, 0, 1.437],
      [2.581, 0.749, 0.487, 0, 1.026],
      [3.34, 0.598, 0.396, 0, 0.796],
    ],
    { power: 0.653, n: 48, creases: [1, 2] },
  )
  const instep = press(p, [0, 1.756, 2.154], [-0.419, 0, 0], 1.107, 0.267, { depth: 0.119 })
  service(instep, 0, 0, 0.321)
  for (const side of [-1, 1]) {
    const x = side * 0.399
    const corners = [
      [x - 0.091, 0.069],
      [x + 0.092, 0.069],
      [x + 0.092, -0.077],
      [x + 0.009, -0.077],
      [x + 0.009, -0.056],
      [x + 0.068, -0.056],
      [x + 0.068, 0.046],
      [x - 0.069, 0.046],
      [x - 0.069, -0.068],
      [x - 0.091, -0.068],
    ]
    instep.shape(C.shadow, corners)
  }
  instep.finish()
  const arrow = press(p, [0, 2.665, 1.481], [-0.53, 0, 0], 0.309, 0.286, { depth: 0.11 })
  arrow.rect(C.yellow, 0, 0.092, 0.211, 0.022)
  warning(arrow, 0, 0.054, 0.195, C.yellow, false)
  arrow.finish()
  // Knee pivot and shin hydraulics.
  part('胫骨主梁', 'H19', [0, 0.21, -1.203], A)
  box(p, C.gun, [-0.271, 4.299, -0.019], [1.046, 4.049, 1.123], 0.115, [0, 0, 0.117])
  cyl(p, C.dark, [-0.475, 6.078, 0], 0.639, 1.394, X)
  for (let j of [-1, 1]) {
    hole(p, [j * 0.702 - 0.468, 6.078, 0], 0.432, [j, 0, 0], C.iron, true)
    line(p, C.steel, [j * 0.333, 2.558, -0.42], [-0.393 + j * 0.333, 4.731, -0.538], 0.081)
  }
  part('护膝支臂', 'F9', [0.285, 0.173, 1.498], A)
  cyl(p, C.iron, [-0.436, 5.614, 0.697], 0.309, 1.227, X)
  line(p, C.iron, [-0.436, 5.62, 0.643], [-0.46, 6.325, 1.089], 0.262)
  part('后腿格栅', 'F15', [0, 0.391, -1.845], A)
  box(p, C.gun, [-0.311, 4.421, -0.795], [1.318, 1.75, 0.52], 0.109, [0.251, 0, 0.089])
  ribs(local(p, [-0.286, 4.376, -1.022], [0.251, 0, 0.089]), C.inset, O, [1.139, 1.455, 0.066], 6)
  part('膝关节缸体', 'G29', [-0.821, 0.752, -0.819], A)
  line(p, C.iron, [-0.49, 6.061, -0.71], [-0.661, 7.032, -0.718], 0.165)
  part('膝关节活塞', 'H13', [0.861, 0.917, -0.795], A)
  line(p, C.alu, [-0.608, 6.86, -0.705], [-0.824, 7.773, -0.48], 0.099)
  for (let j of [-1, 1]) {
    part('膝关节侧板', j === 1 ? 'F8' : 'F7', [j * 1.5, 0.077, 0.178], A)
    let q = local(p, [-0.504 + j * 0.429, 6.467, -0.044], [0, PI / 2, 0])
    poly(
      q,
      C.dark,
      [
        [-0.732, -0.329],
        [-0.461, -0.685],
        [0.622, -0.554],
        [0.812, 0.153],
        [0.54, 0.819],
        [-0.037, 0.974],
        [-0.712, 0.447],
      ],
      0.281,
      O,
      O,
      0.038,
    )
    for (let y of [-0.257, 0.374]) hole(q, [0, y, 0.172 * j], 0.284, [0, 0, j], C.iron, true)
    for (let i of range(4)) box(q, C.iron, [0.776 - 0.033 * i, -0.083 + i * 0.147, 0], [0.172, 0.092, 0.391])
  }
  part('大腿主轴', 'F13', [0.096, 1.155, -0.167], A)
  cyl(p, C.gun, [-0.69, 6.899, -0.18], 0.572, 1.547, X)
  line(p, C.iron, [-0.699, 6.883, -0.178], [-1.486, 9.508, -0.488], 0.626)
  part('股骨稳定板', 'F16', [-1.241, 0.691, -0.843], A)
  let q = local(p, [-1.086, 8.341, -0.249], [0.058, 0, 0.367])
  box(q, C.gun, [0, 0.053, -0.353], [1.262, 2.175, 0.682], 0.128)
  ribs(q, C.dark, [0, 0.164, -0.669], [1.012, 1.834, 0.094], 6)
  part('股骨侧撑', 'F17', [1.282, 0.513, -0.88], A)
  q = local(p, [-1.091, 8.342, -0.219], [0.058, 0, 0.367])
  for (let j of [-1, 1]) box(q, C.iron, [j * 0.643, 0, 0], [0.224, 1.631, 0.804], 0.068)
  part('大腿框架', 'F14', [0.129, 0.421, 1.478], A)
  q = local(p, [-1.127, 8.504, -0.267], [0.079, 0, 0.337])
  for (let i of range(5)) {
    const r = 0.668 + 0.189 * sin(0.73 * i)
    sleeve(q, C.iron, [0, i * 0.457 - 0.882, 0], r, r - 0.131, 0.278)
  }
  for (let j of [-1, 1]) box(q, C.dark, [j * 0.358, 0.014, 0.485], [0.205, 1.992, 0.248], 0.068)
  part('股骨胶套', 'PC4', [0, 1.987, 0.661], A)
  sleeve(p, C.black, [-1.485, 9.483, -0.441], 0.57, 0.311, 0.357)
  for (let j of [-1, 1]) {
    part('髋关节半壳', s > 0 ? (j < 0 ? 'H3' : 'H4') : j < 0 ? 'H5' : 'H6', [j * 1.267, 1.029, -0.048], I)
    q = local(p, [-1.455, 9.971, -0.502], [0, 0, PI / 2])
    loft(
      q,
      C.gun,
      [
        [0.01, 0.718, 0.718],
        [0.24, 0.673, 0.673],
        [0.47, 0.541, 0.541],
        [0.627, 0.356, 0.356],
        [0.704, 0.125, 0.125],
      ].map(([y, r]) => [y * j, r, r]),
      { wall: 0.109 },
    )
    sleeve(q, C.iron, [0, j * 0.574, 0], 0.46, 0.32, 0.157)
  }
  part('髋部软胶套', s > 0 ? 'PC13' : 'PC12', [0, 2.339, -0.164], I)
  sleeve(p, C.black, [-1.455, 9.971, -0.502], 0.337, 0.207, 0.975, X)
  part('髋部连接销', s > 0 ? 'H11' : 'H12', [-1.339, 1.732, 0.593], I)
  line(p, C.steel, [-1.35, 9.971, -0.502], [-2.511, 10.165, -0.807], 0.212)
  ball(p, C.iron, [-2.422, 10.166, -0.82], 0.279)
  for (let j of [-1, 1]) {
    part('小腿内架', j == 1 ? 'F12' : 'F11', [j * 1.179, 0.239, -0.393], I)
    q = local(p, [-0.226, 3.936, 0], [0, 0, 0.097])
    for (let i of range(4))
      loft(
        q,
        C.iron,
        [
          [-1.274 + i * 0.714, 1.009, 1.009],
          [-0.862 + i * 0.714, 0.945, 0.939],
        ],
        { n: 12, start: (j * PI) / 2 - 1.544, end: (j * PI) / 2 + 1.544, power: 0.639, wall: 0.148 },
      )
    box(q, C.gun, [j * 0.794, -0.088, 0], [0.247, 2.976, 0.785], 0.056)
    for (let i of range(3)) hole(q, [j * 0.942, -1.012 + i * 0.941, 0], 0.166, [j, 0, 0], C.iron, true)
  }
  part('髋部侧盖', 'D7', [1.246, 1.644, 0])
  cyl(p, C.cobalt, [-0.809, 10.011, -0.518], 0.54, 0.16, X, 0.404)
  part('护膝活动扣', 'F10', [0.052, 0.997, 1.829], I)
  box(p, C.gun, [-0.481, 6.342, 1.031], [0.688, 1.253, 0.462], 0.128)
  // Separately moulded front and rear thigh panels.
  for (let j of [-1, 1]) {
    part(j > 0 ? '大腿前甲' : '大腿后甲', j > 0 ? 'D5' : 'D6', [0.088, 0.639, j * 2.107])
    // D5 contains two sets of three molded slots. Remove faces in a local
    // grid, return the walls to the inside and terminate in a shadow well.
    // They are visible even with the dry transfers disabled.
    const rows = [
      [6.622, 0.924, 0.916, -0.641, -0.068],
      [6.71, 0.946, 0.967, -0.669, -0.086],
      [6.813, 0.958, 0.987, -0.692, -0.092],
      [7.294, 1.021, 1.099, -0.882, -0.12],
      [7.954, 1.146, 1.178, -1.118, -0.203],
      [8.203, 1.193, 1.205, -1.202, -0.234],
      [8.348, 1.219, 1.221, -1.247, -0.252],
      [8.421, 1.22, 1.219, -1.268, -0.265],
      [8.537, 1.21, 1.177, -1.287, -0.28],
      [9.615, 0.975, 1.009, -1.406, -0.476],
      [9.916, 0.935, 0.942, -1.495, -0.502],
    ]
    const sections = [
      0, 0.043, 0.107, 0.165, 0.222, 0.257, 0.308, 0.354, 0.405, 0.451, 0.502, 0.56, 0.633, 0.707, 0.767,
      0.825, 0.879, 0.919, 0.953, 0.98, 0.995, 1,
    ]
    for (let side of [-1, 1]) {
      const point = (a, k, w = 0) => {
        const [y, x, z, xc, zc] = rows[k]
        const u = sections[a]
        const tz = Math.pow(Math.max(0, 1 - u ** 2.783), 1 / 2.783)
        const rise = (k === 0 ? 0.179 : k === 1 ? 0.121 : k === 2 ? 0.051 : 0) * u ** 1.29
        const ridge = j === 1 ? 0.123 * (1 - u) ** 1.46 : 0
        return [xc + side * (x - w) * u, y + rise, zc + j * ((z - w) * tz + ridge)]
      }
      const n = sections.length - 1,
        back = j * side < 0
      for (const [l, h] of [
        [0, 1],
        [1, 6],
        [6, 7],
        [7, 10],
      ])
        for (let w of [0, 0.09])
          surface(
            p,
            w ? C.trim : C.blue,
            n,
            h - l,
            (u, v, a, k) => point(a, l + k, w),
            back !== !!w,
            false,
            (a, k) => j > 0 && l + k === 4 && [5, 7, 9].includes(a),
          )
      for (let k of [0, 10])
        surface(p, C.cobalt, n, 1, (u, v, i) => point(i, k, v * 0.09), back !== (k === 0))
      surface(p, C.cobalt, 1, 10, (u, v, i, k) => point(n, k, u * 0.09), back)
      if (j > 0)
        for (let a of [5, 7, 9]) {
          for (let t of [0, 1]) {
            surface(p, t ? C.cobalt : C.trim, 1, 1, (u, v) => point(a + t, 4 + v, 0.09 * u), back !== !!t)
            surface(p, t ? C.trim : C.cobalt, 1, 1, (u, v) => point(a + u, 4 + t, 0.09 * v), back !== !!t)
          }
          surface(p, C.shadow, 1, 1, (u, v) => point(a + u, 4 + v, 0.09), back)
        }
    }
    if (j > 0) {
      const edge = press(p, [-0.43, 7.913, 0.895], [-0.092, 0.337, 0.299], 0.442, 0.273, { depth: 0.17 })
      service(edge, 0, 0.009, 0.301)
      edge.finish()
      const inner = press(p, [-1.719, 7.64, 0.882], [-0.071, -0.343, 0.287], 0.393, 0.172, { depth: 0.18 })
      service(inner, 0, 0, 0.252)
      inner.finish()
    } else {
      const pad = press(p, [-0.9, 7.185, -1.211], [0.22, PI, -0.307], 0.5, 0.218)
      label(pad, 'CAUTION', 0, 0.055, 0.32, 0.054)
      pad.rect(C.black, 0, -0.047, 0.32, 0.06)
      pad.finish()
    }
  }
  legArmor(part, s)
}

function legArmor(part, s) {
  const shellRows = [
    [1.337, 1.581, 1.806, -0.036, -0.036],
    [1.427, 1.602, 1.831, -0.034, -0.028],
    [2.341, 1.527, 1.676, -0.128, 0.032],
    [2.615, 1.504, 1.637, -0.166, 0.071],
    [3.721, 1.336, 1.406, -0.219, 0.06],
    [5.069, 1.014, 1.213, -0.311, -0.027],
    [5.495, 1.101, 1.274, -0.335, -0.047],
    [6.278, 1.318, 1.399, -0.384, -0.059],
    [6.398, 1.311, 1.39, -0.392, -0.06],
  ]
  // The front opening exposes the blue instep above the toe.
  const shin = ([x, y, z], a, i, u) => {
    let f = Math.max(0, cos(a))
    let rise = Math.min(1, pow(f, 4) * 1.56) * 1.803
    if (i < 4) y += [1, 0.987, 0.486, 0.373][i] * rise
    if (i === 4) y += 0.407 * rise
    if (i === 5) y += 0.088 * rise
    return [
      x,
      y,
      z +
        0.208 * f * f +
        0.04 * Math.max(0, 1 - abs(a / 1.021)) +
        Math.max(0, 1 - abs(y - 5.123) * 0.73) * f ** 2 * 0.172,
    ]
  }
  let p = part('胫部正甲', 'D16', [0, -0.09, 2.356])
  loft(p, C.blue, shellRows, {
    start: -1.021,
    end: 1.021,
    n: 54,
    creases: [1, 5, 7],
    wall: 0.095,
    power: 0.78,
    modify: shin,
    inside: C.trim,
  })
  for (let j of [-1, 1]) {
    let q = local(p, O, O, [j, 1, 1])
    hole(q, [1.265 - j * 0.207, 2.647, 1.154], 0.058, [0.62, 0, 0.75], C.trim, true)
    hole(q, [0.874 - j * 0.333, 5.769, 0.957], 0.048, [0.62, 0, 0.75], C.trim)
  }
  p = part('小腿后上甲', 'D17', [0, 1.061, -1.601])
  loft(
    p,
    C.blue,
    [
      [5.191, 1.102, 1.231, -0.325, -0.031],
      [5.509, 1.124, 1.283, -0.338, -0.045],
      [6.268, 1.327, 1.407, -0.388, -0.055],
      [6.398, 1.314, 1.395, -0.393, -0.061],
    ],
    {
      start: 1.012,
      end: TAU - 1.012,
      n: 62,
      creases: [2],
      wall: 0.102,
      inside: C.trim,
      power: 0.768,
      modify: ([x, y, z], a, j) => [
        x,
        y - (j / 3) * 0.663 * Math.min(1, Math.max(0, (-cos(a) - 0.654) * 4)),
        z + Math.max(0, cos(a)) ** 2 * 0.188,
      ],
    },
  )
  for (let j of [-1, 1]) {
    p = part((j > 0 ? '外' : '内') + '侧小腿甲', j === s ? 'D22' : 'D21', [j * 2.172, -0.421, -0.725])
    let q = local(p, O, O, [j, 1, 1])
    const start = j == 1 ? 1.03 : PI + 0.008,
      end = j == 1 ? PI - 0.008 : TAU - 1.03
    loft(
      p,
      C.blue,
      [
        [2.274, 1.529, 1.674, -0.118, 0.035],
        [2.393, 1.517, 1.659, -0.133, 0.048],
        [3.741, 1.339, 1.413, -0.228, 0.06],
        [5.086, 1.02, 1.226, -0.313, -0.024],
        [5.469, 1.104, 1.274, -0.336, -0.046],
      ],
      {
        start,
        end,
        n: 32,
        creases: [1, 3],
        wall: 0.091,
        inside: C.trim,
        power: 0.761,
        modify: ([x, y, z], a, i) => [
          x,
          y - (i < 2 ? 0.192 * Math.max(0, cos(a)) : 0),
          z + 0.209 * Math.max(0, cos(a)) ** 2,
        ],
      },
    )
    // The two lower-leg scoops taper into D21/D22, including a rounded
    // undercut, a distinct return edge and the short slot above the outlet.
    q = local(p, O, O, [j, 1, 1])
    const hull = (y, z, extra = 0) => {
      const [x0, x1, x2, x3] = [
        [2.274, 1.529, 1.674, -0.118, 0.035],
        [3.741, 1.339, 1.413, -0.228, 0.06],
        [5.086, 1.02, 1.226, -0.313, -0.024],
        [5.469, 1.104, 1.274, -0.336, -0.046],
      ]
      const [a, b] = y <= x1[0] ? [x0, x1] : y <= x2[0] ? [x1, x2] : [x2, x3]
      const r = at(a, b, (y - a[0]) / (b[0] - a[0]))
      const x = r[1] * Math.max(0, 1 - abs((z - r[4]) / r[2]) ** 2.628) ** (1 / 2.628)
      return [x + j * r[3] + extra, y, z]
    }
    const vent = (u, v, t = 0) => {
      let f = u * 2 - 1
      const k = Math.max(0, (abs(f) - 0.653) / 0.347)
      const low = 2.54 + 0.209 * (1 - k ** 1.46)
      const y = low + v * (4.982 - low - 0.064 * f * f)
      const z = -0.273 + 0.039 * v + f * (0.652 - 0.278 * v)
      const depth = (0.457 * (1 - v) ** 0.91 + 0.083) * (1 - 0.362 * f * f) - t
      return hull(y, z, depth)
    }
    surface(q, C.blue, 24, 22, (u, v) => vent(u, v), true)
    surface(q, C.cobalt, 24, 1, (u, v) => vent(u, 0, 0.069 * v))
    for (let b of [0, 1]) {
      surface(
        q,
        C.cobalt,
        1,
        22,
        (u, v) => {
          const [x, y, z] = vent(b, v),
            d = b ? 1 : -1
          const target = hull(y, z + d * 0.093, -0.01)
          return at([x, y, z], target, u)
        },
        !!b,
      )
      surface(
        q,
        C.shadow,
        1,
        22,
        (u, v) => {
          const [, y, z] = vent(b, v)
          return hull(y, z + (b ? 1 : -1) * (0.093 + u * 0.017), 0.0085)
        },
        !!b,
      )
    }
    surface(q, C.cobalt, 24, 1, (u, v) => vent(u, 1, v * 0.103), true)
    surface(q, C.shadow, 24, 1, (u, v) => vent(u, Math.min(0.008, v * 0.009), 0.059 + v * 0.354))
    surface(
      q,
      C.inset,
      24,
      1,
      (u, v) => {
        const [x, y, z] = vent(u, 0, 0.074)
        return [x, y - v * 0.118 * (1 - abs(u * 2 - 1) ** 6), z]
      },
      true,
    )
    const slot = press(q, vent(0.5, 0.073), [0, PI / 2, 0], 0.43, 0.14, {
      level: 0,
      depth: 0.09,
      colors: [C.blue],
    })
    slot.shape(C.inset, [
      [-0.183, 0.023],
      [0.184, 0.023],
      [0.184, -0.023],
      [-0.183, -0.023],
    ])
    slot.finish()
    const data = press(q, vent(0.5, 0.223), [0, PI / 2, 0], 0.444, 0.511, { depth: 0.178, colors: [C.blue] })
    label(data, 'CAUTION', 0, 0.151, 0.288, 0.041)
    service(data, 0, 0.045, 0.302)
    warning(data, 0, -0.025, 0.18, C.transfer, false)
    data.finish()
    for (let [y, z] of [
      [5.071, -0.724],
      [4.937, 0.28],
      [3.183, 0.585],
      [2.581, -1.055],
    ]) {
      const [x] = hull(y, z, 0.009)
      const axis = [1, 0.174, z * 0.469]
      turned(
        q,
        [x, y, z],
        axis,
        [
          [0.058, -0.018, C.cobalt],
          [0.058, 0.004, C.blue],
          [0.052, 0.009, C.shadow],
          [0.047, 0.005, C.inset],
          [0.033, 0.005, C.trim],
          [0.028, 0.01, C.cobalt],
          [0.001, 0.01],
        ],
        20,
        false,
      )
      const info = press(q, hull(y - 0.146, z), [0, PI / 2, 0], 0.31, 0.165, {
        depth: 0.126,
        colors: [C.blue],
      })
      service(info, 0, 0, 0.207)
      info.finish()
    }
  }

  p = part('后踝喇叭甲', 'D23', [0, -0.651, -2.17])
  loft(
    p,
    C.blue,
    [
      [0.612, 1.688, 2.249, -0.012, -0.113],
      [0.718, 1.675, 2.23, -0.024, -0.108],
      [1.361, 1.603, 1.995, -0.07, -0.063],
      [2.248, 1.532, 1.668, -0.126, 0.032],
    ],
    {
      start: 1.031,
      end: TAU - 1.031,
      n: 64,
      creases: [1],
      power: 0.692,
      wall: 0.099,
      inside: C.trim,
      modify: ([x, y, z], a, i) => [
        x,
        y + (1 - i / 3) * 0.561 * (1 + cos(a)),
        z + 0.196 * Math.max(0, cos(a)) ** 2,
      ],
    },
  )
  p = part('膝盖外甲', 'D20', [0, 1.237, 2.276])
  // D20 and A16 meet along the same arched seam. Form the two faces of
  // the V separately so the crest is defined even under grazing light.
  const center = (y) => -0.249 - (y - 4.8) * 0.117
  const join = (d) => 6.183 - 1.199 * d ** 1.47
  const shell = (u, v, t = 0) => {
    const f = 2 * u - 1,
      d = abs(f)
    const top = 8.119 - 1.032 * d ** 1.69
    const y = join(d) + (top - join(d)) * v
    const w = 0.747 + 0.098 * sin(v * PI) + 0.044 * v
    const z = 1.813 - 0.392 * d ** 1.239 - 0.262 * v ** 2 - 0.062 * (1 - v) ** 2 + 0.047 * (1 - d) - t
    return [center(y) + w * f, y, z]
  }
  function fairing(part, fn, col, shade, depth) {
    for (const a of [0, 1]) {
      surface(part, col, 22, 17, (u, v) => fn((u + a) * 0.5, v))
      surface(part, shade, 16, 9, (u, v) => fn((u + a) * 0.5, v, depth), true)
    }
    for (let j of [0, 1]) {
      const h = j ? -1 : 1
      const edge = (u, v) => at(fn(u, j + (1 - v) * h * 0.012, -0.0016), fn(u, j, 0.015), v)
      surface(part, col, 44, 1, edge, !j)
      surface(part, shade, 44, 1, (u, v) => fn(u, j, 0.013 + v * (depth - 0.013)), !j)
      surface(part, shade, 1, 17, (u, v) => fn(j, v, u * depth), !!j)
    }
  }
  fairing(p, shell, C.blue, C.cobalt, 0.132)
  for (let j of [-1, 1]) {
    const a = shell(0.5 + 0.431 * j, 0.646, -0.002)
    turned(
      p,
      a,
      [j * 0.573, 0.149, 0.806],
      [
        [0.046, -0.025, C.cobalt],
        [0.046, 0.004, C.trim],
        [0.036, 0.004, C.shadow],
        [0.031, 0.002, C.cobalt],
        [0.002, 0.002],
      ],
      18,
      false,
    )
    const micro = press(p, shell(0.5 + 0.381 * j, 0.569), [0, j * 0.602, 0], 0.286, 0.101, { depth: 0.092 })
    service(micro, 0, 0, 0.183)
    micro.finish()
  }
  p = part('膝下黑色嵌片', 'A16', [0, -0.866, 2.528])
  const insert = (u, v, t = 0) => {
    const f = 2 * u - 1,
      d = abs(f)
    const y = (3.894 + 1.036 * d ** 1.32) * (1 - v) + (join(d) - 0.036) * v
    const z = 1.914 - 0.396 * d ** 1.226 - 0.107 * v + 0.074 * sin(v * PI) - t
    return [center(y) + f * (0.728 + 0.016 * sin(PI * v)), y, z]
  }
  fairing(p, insert, C.black, C.inset, 0.108)
  const tab = press(p, insert(0.5, 0.861), [0.145, 0, 0], 0.305, 0.217, { colors: [C.black] })
  warning(tab, 0, 0.046, 0.114)
  tab.finish()
}
