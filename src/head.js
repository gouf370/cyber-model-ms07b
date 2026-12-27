import {
  PI,
  TAU,
  X,
  Z,
  O,
  C,
  abs,
  sin,
  cos,
  vec,
  sid,
  range,
  local,
  ink,
  box,
  ball,
  cyl,
  line,
  hole,
  poly,
  surface,
  loft,
  sleeve,
  turned,
  ribs,
  segmentChain,
} from './form.js'

import { press, sheet, warning, label, service } from './print.js'

export function head(api) {
  const make = api.module({
    key: 'head',
    name: '头部',
    en: 'HEAD',
    pos: [0, 16.74, 0.24],
    dir: [0, 5, 0.45],
    step: 2,
    angle: [0.4, 0.22],
    joint: '颈部插销与 PC1，转头时齿轮带动独眼',
    action: '头部转向',
  })
  const inner = { inside: true }
  let p = make('下颌前框', 'E1', [0, -1.2, 1], inner)
  loft(
    p,
    C.dark,
    [
      [-0.87, 0.75, 0.77],
      [-0.79, 0.86, 0.91],
      [-0.53, 0.92, 0.99],
      [-0.43, 0.9, 1],
    ],
    { start: -1.68, end: 1.68, wall: 0.14 },
  )
  ribs(p, C.iron, [0, -0.72, 0.84], [0.89, 0.25, 0.11], 3)
  p = make('后颈齿轮座', 'E2', [0, -1.35, -0.9], inner)
  loft(
    p,
    C.gun,
    [
      [-0.9, 0.68, 0.68],
      [-0.75, 0.84, 0.83],
      [-0.43, 0.9, 0.98],
    ],
    { start: 1.68, end: TAU - 1.68, wall: 0.16 },
  )
  cyl(p, C.rubber, [0, -0.76, 0], 0.65, 0.12)
  p = make('颈部软胶套', 'PC1', [0, -2, 0], inner)
  sleeve(p, C.black, [0, -0.875, 0], 0.43, 0.205, 0.38)
  p = make('联动齿轮', 'E3', [0, 1.3, -0.4], inner)
  cyl(p, C.iron, [0, -0.34, 0], 0.43, 0.2)
  cyl(p, C.steel, [0, -0.48, 0], 0.18, 1.28)
  for (let i of range(14))
    box(local(p, O, [0, (i * TAU) / 14, 0]), C.gun, [0, -0.34, 0.44], [0.108, 0.16, 0.13], 0.014)
  p = make('独眼下托架', 'E8', [0, -0.62, 1.9], inner)
  cyl(p, C.dark, [0, -0.31, 0], 0.94, 0.125)
  sleeve(p, C.iron, [0, -0.22, 0], 0.92, 0.7, 0.095)
  for (let i of range(29))
    box(local(p, O, [0, (i * TAU) / 29, 0]), C.gun, [0, -0.168, 0.82], [0.022, 0.018, 0.17])
  const nose = [0, -0.597, 1.587],
    noseAngle = [0.6, 0, 0]
  const duct = local(p, nose, noseAngle)
  box(duct, C.gun, [0, 0.018, -0.153], [0.524, 0.216, 0.875], 0.014)
  box(duct, C.dark, [0, 0.022, 0.275], [0.561, 0.237, 0.15], 0.012)
  box(duct, C.inset, [0, 0.022, 0.352], [0.527, 0.209, 0.012], 0.007)
  box(duct, C.gun, [0, 0.026, 0.36], [0.48, 0.136, 0.007], 0.003)
  for (let y of [-0.016, 0.055]) box(duct, C.dark, [0, y, 0.365], [0.465, 0.007, 0.005])
  for (let s of [-1, 1])
    for (let i of range(5))
      box(duct, C.iron, [0.125 * s, 0.137, -0.034 - 0.064 * i], [0.194, 0.051, 0.046], 0.004)
  p = make('独眼旋转架', 'E11', [0.7, 0.33, 1.5], { ...inner, eye: true })
  cyl(p, C.black, [0, 0.05, 0], 0.66, 0.56)
  cyl(p, C.dark, [0, 0.06, 0.72], 0.315, 0.29, Z)
  cyl(p, C.inset, [0, 0.06, 0.87], 0.278, 0.07, Z)
  for (let i of [-1, 1]) box(p, C.gun, [i * 0.28, 0.05, 0.61], [0.11, 0.42, 0.27], 0.03)
  p = make('独眼镜片', 'A6', [0, 0.4, 2.25], {
    eye: true,
    inside: true,
    joint: 'E11 前端，透明镜片上贴粉色标记 え',
  })
  turned(
    p,
    [0, 0, 0.929],
    Z,
    [
      [0.246, -0.071, C.iron],
      [0.268, -0.046, C.steel],
      [0.267, 0.002, C.alu],
      [0.246, 0.029, C.steel],
      [0.226, 0.029, C.carbon],
      [0.218, 0.021, C.iron],
      [0.218, -0.04, C.alu],
      [0.001, -0.04],
    ],
    48,
    false,
  )
  ball(p, C.glass, [0, 0.001, 0.958], [0.225, 0.225, 0.061], 40)
  ball(ink(p), C.pink, [0, 0.001, 0.929], [0.209, 0.209, 0.081], 40)
  ball(ink(p), C.light, [-0.083, 0.031, 1.001], [0.024, 0.03, 0.008], 16)
  p = make('传感器透明罩', 'A5', [0, 0.16, 1.36], inner)
  loft(
    p,
    C.glass,
    [
      [-0.219, 1.001, 1.075],
      [0.12, 1.002, 1.075],
      [0.41, 0.97, 1.045],
    ],
    { start: -1.3, end: 1.3, cap: false, n: 60 },
  )
  p = make('颅顶内构', 'E9', [0, 1.91, 0], inner)
  loft(
    p,
    C.gun,
    [
      [0.3, 0.95, 0.99],
      [0.46, 0.87, 0.94],
      [0.65, 0.68, 0.78],
      [0.79, 0.4, 0.48],
      [0.82, 0.2, 0.21],
    ],
    { wall: 0.09 },
  )
  cyl(p, C.steel, [0, 0.825, 0], 0.225, 0.06)
  for (let i of range(12)) {
    let q = local(p, O, [0, (i * PI) / 6, 0])
    box(q, C.dark, [0, 0.67, 0.66], [0.045, 0.064, 0.53], 0, [0.6, 0, 0])
    box(q, C.iron, [0, 0.47, 0.858], [0.18, 0.09, 0.12], 0.012)
  }
  // On C8 the forward edge of the helmet projects beyond the eye. Its
  // dipped underside and the upper break line are separate sections.
  p = make('头盔前甲', 'C8', [0, 0.75, 1.14])
  const seam = 1.655,
    cut = 0.887
  const dome = [
    [0.177, 1.044, 1.115],
    [0.195, 1.055, 1.127],
    [0.228, 1.057, 1.129],
    [0.249, 1.055, 1.126],
    [0.326, 1.046, 1.115],
    [0.405, 1.026, 1.098],
    [0.489, 0.99, 1.065],
    [0.576, 0.944, 1.024],
    [0.662, 0.89, 0.972],
    [0.737, 0.826, 0.91],
    [0.812, 0.744, 0.834],
    [0.879, 0.653, 0.747],
    [0.939, 0.55, 0.634],
    [0.983, 0.446, 0.531],
    [1.021, 0.334, 0.4],
    [1.043, 0.225, 0.278],
    [1.053, 0.113, 0.145],
    [1.057, 0.011, 0.012],
  ]
  const brow = (a) => Math.max(0, 1 - abs(a) / 0.967)
  loft(p, C.blue, dome, {
    n: 64,
    start: -seam,
    end: seam,
    wall: 0.073,
    inside: C.trim,
    creases: [1, 2, 3],
    modify: ([x, y, z], a, j) => {
      const v = brow(a),
        peak = Math.max(0, 1 - abs(a) / 0.474)
      const fall = Math.max(0, 1 - Math.max(0, y - 0.245) / 0.584)
      return [
        x,
        y - ([0.127, 0.122, 0.019, 0.012][j] || 0) * peak ** 0.77,
        z + (0.183 * v + 0.065 * v ** 2) * fall - (j === 0 ? 0.047 : j === 1 ? 0.019 : 0) * v,
      ]
    },
  })
  // The black lip is under the leading edge. Its central triangular overhang
  // makes the visor narrow at the center without hiding the turning lens.
  surface(p, C.shadow, 44, 1, (u, v) => {
    let a = cut * (2 * u - 1),
      d = Math.max(0, 1 - abs(a) / 0.474)
    return [
      (1.019 - v * 0.039) * sin(a),
      0.172 - 0.127 * d ** 0.77 + v * 0.007,
      (1.079 - 0.033 * v) * cos(a) + 0.136 * brow(a) + 0.065 * brow(a) ** 2,
    ]
  })
  for (let s of [-1, 1]) {
    const q = local(p, O, O, [s, 1, 1])
    // Solid tapered posts bordering the glass, with a small flat facet at
    // each corner instead of a round rod running up the visor.
    loft(
      q,
      C.blue,
      [
        [-0.633, 0.956, 1.041],
        [-0.443, 1.021, 1.111],
        [-0.375, 1.039, 1.12],
        [-0.199, 1.053, 1.127],
        [-0.162, 1.054, 1.126],
        [0.139, 1.054, 1.123],
        [0.195, 1.055, 1.127],
      ],
      {
        start: cut,
        end: seam,
        n: 20,
        wall: 0.131,
        inside: C.trim,
        creases: [2, 3, 4, 5],
        modify: ([x, y, z], a, j, u, w) => {
          let t = Math.max(0, 1 - u / 0.31)
          return [
            x - (0.012 + (j === 3 || j === 6 ? 0.036 : 0)) * t,
            y,
            z - 0.056 * t + 0.042 * Math.max(0, 1 - u / 0.73),
          ]
        },
      },
    )
    loft(
      q,
      C.blue,
      [
        [-0.705, 0.895, 1.037],
        [-0.585, 0.973, 1.085],
        [-0.412, 1.032, 1.145],
        [-0.386, 1.047, 1.167],
        [-0.366, 1.062, 1.178],
        [-0.215, 1.064, 1.148],
        [-0.191, 1.046, 1.128],
      ],
      {
        start: 0,
        end: cut,
        n: 26,
        wall: 0.088,
        inside: C.trim,
        creases: [2, 3, 4, 5],
        modify: ([x, y, z], a, j) => {
          const taper = Math.max(0, 1 - a / 0.918)
          return [
            x,
            y + (j < 2 ? 0.089 * a : 0),
            z + taper * [0.387, 0.424, 0.494, 0.491, 0.441, 0.283, 0.234][j],
          ]
        },
      },
    )
    // Vertical gills along the lower blue jaw (Dalong 30, 11).
    const groove = (a, j, w) => [
      (j ? 1.04 : 0.948) * sin(a),
      j ? -0.401 : -0.642,
      (j ? 1.15 : 1.072) * cos(a) + Math.max(0, 1 - a / 0.918) * (j ? 0.49 : 0.409) + w,
    ]
    for (const a of [0.464, 0.702, 0.942, 1.179, 1.414]) {
      const lo = groove(a, 0, 0),
        hi = groove(a, 1, 0)
      line(q, C.shadow, lo, hi, 0.008, 0.011, 6)
    }
    surface(q, C.trim, 32, 1, (u, v) => {
      let a = 0.432 + u * (seam - 0.432)
      return [
        (1.044 - 0.004 * v) * sin(a),
        -0.394 - v * 0.016,
        (1.154 - 0.009 * v) * cos(a) + Math.max(0, 1 - a / 0.918) * 0.49,
      ]
    })
  }
  for (const s of [-1, 1]) {
    const art = press(p, [0.592 * s, 0.303, 0.997], [-0.194, 0.733 * s, 0], 0.36, 0.144, { level: 1 })
    for (let x of [-0.128, -0.078])
      art.shape(C.transfer, [
        [x, 0.017],
        [x + 0.02, 0.017],
        [x + 0.052, 0.075],
        [x + 0.032, 0.075],
      ])
    for (let i of [0, 1]) {
      art.rect(C.transfer, -0.077, -0.013 - i * 0.026, 0.12, 0.011)
      art.rect(C.transfer, 0.067, -0.013 - i * 0.026, 0.135, 0.011)
    }
    art.finish()
  }
  p = make('头盔后甲', 'C9', [0, 0.75, -1.37])
  const rear = [
    [-0.697, 0.914, 0.943],
    [-0.67, 0.94, 0.976],
    [-0.567, 0.994, 1.042],
    [-0.414, 1.019, 1.094],
    [-0.391, 1.024, 1.101],
    [-0.373, 1.039, 1.118],
    [-0.341, 1.046, 1.125],
    [0.045, 1.057, 1.132],
  ]
  loft(p, C.blue, [...rear, ...dome], {
    n: 60,
    start: seam + 0.013,
    end: TAU - seam - 0.013,
    wall: 0.071,
    inside: C.trim,
    creases: [1, 4, 5],
  })
  loft(
    p,
    C.trim,
    [
      [-0.402, 1.026, 1.106],
      [-0.381, 1.028, 1.105],
    ],
    { n: 60, start: seam + 0.012, end: TAU - seam - 0.012, cap: false },
  )
  for (let s of [-1, 1]) {
    const q = local(p, O, O, [s, 1, 1])
    for (let a of [1.912, 2.186, 2.459, 2.732, 2.994])
      line(
        q,
        C.shadow,
        [0.952 * sin(a), -0.668, 0.987 * cos(a)],
        [1.029 * sin(a), -0.4, 1.112 * cos(a)],
        0.009,
        0.011,
        7,
      )
    turned(
      q,
      [0.983, 0.217, -0.401],
      [0.94, 0.11, -0.331],
      [
        [0.071, -0.033, C.trim],
        [0.071, -0.002, C.blue],
        [0.062, 0.007, C.shadow],
        [0.052, 0.005, C.inset],
        [0.05, -0.005, C.cobalt],
        [0.041, 0.001, C.cobalt],
        [0.001, 0.001],
      ],
      28,
      false,
    )
  }
  // The mouth is an open, chamfered rectangular shell. The smaller dark
  // throat is on E8, recessed behind the blue perimeter.
  p = make('口鼻整流罩', 'C17', [0, -0.6, 2.53], {
    joint: '先插入 C18，再沿 E8 前端导管套入。凹入式进气道留在 E8 上',
  })
  let q = local(p, nose, noseAngle)
  const rim = (x, y, k) => [
    [-x + k, y],
    [x - k, y],
    [x, y - k],
    [x, -y + k],
    [x - k, -y],
    [-x + k, -y],
    [-x, -y + k],
    [-x, y - k],
  ]
  poly(
    q,
    C.blue,
    rim(0.398, 0.214, 0.024),
    0.779,
    [0, 0, 0.0595],
    O,
    0.011,
    [rim(0.308, 0.136, 0.015)],
    (x, y, z) => [x * (1 + 0.071 * (0.39 - z)), y + 0.02 * (0.39 - z), z],
  )
  // Stepped panel break on the top, including the two small registry tabs.
  for (let s of [-1, 1]) {
    const t = local(q, O, O, [s, 1, 1])
    const path = [
      [0, -0.148],
      [0.185, -0.148],
      [0.222, -0.183],
      [0.393, -0.183],
    ].map(([x, z]) => [x, 0.226 + 0.02 * (0.45 - z), z])
    for (let k = 1; k < path.length; k++) line(t, C.trim, path[k - 1], path[k], 0.0047, 0.0047, 6)
  }
  const art = press(q, [0, 0.232, 0.132], [-PI / 2 - 0.02, 0, 0], 0.44, 0.545)
  warning(art, 0, 0.202, 0.222)
  label(art, 'CAUTION', 0, -0.011, 0.243, 0.042, C.transfer, { gap: 21, n: 3 })
  service(art, 0, -0.134, 0.33)
  art.finish()
  p = make('鼻侧管座', 'C18', [0, -1.3, 2.55])
  cyl(p, C.cobalt, [0, -0.512, 1.545], 0.158, 1.113, X)
  for (let s of [-1, 1])
    turned(
      p,
      [s * 0.381, -0.512, 1.545],
      [s, 0, 0],
      [
        [0.222, -0.026, C.cobalt],
        [0.229, 0.051, C.blue],
        [0.222, 0.091, C.blue],
        [0.209, 0.107, C.cobalt],
        [0.185, 0.107, C.trim],
        [0.175, 0.102, C.shadow],
        [0.169, 0.112, C.cobalt],
        [0.147, 0.112, C.trim],
        [0.144, -0.026, C.blue],
      ],
      36,
    )
  p = make('后脑管接头', 'C16', [0, 0.06, -1.92])
  turned(
    p,
    [0, 0.024, -1.115],
    [0, 0, -1],
    [
      [0.342, -0.215, C.cobalt],
      [0.367, -0.047, C.cobalt],
      [0.367, 0.143, C.blue],
      [0.344, 0.173, C.blue],
      [0.31, 0.173, C.trim],
      [0.302, 0.148, C.shadow],
      [0.265, 0.148, C.blue],
      [0.264, 0.163, C.blue],
      [0.002, 0.163],
    ],
    48,
    false,
  )
  poly(
    p,
    C.blue,
    range(44).map((i) => [0.264 * sin((i * TAU) / 44), 0.264 * cos((i * TAU) / 44)]),
    0.046,
    [0, 0.024, -1.283],
    O,
    0.005,
    [rim(0.044, 0.153, 0.011)],
  )
  box(p, C.shadow, [0, 0.024, -1.285], [0.088, 0.304, 0.009])
  cyl(p, C.cobalt, [0, 0.024, -1.116], 0.196, 0.884, X, 0.196, 32)

  for (let s of [-1, 1]) {
    const points = [
      [0.456, -0.512, 1.545],
      [0.936, -0.511, 1.537],
      [1.263, -0.346, 1.205],
      [1.34, -0.087, 0.43],
      [1.304, 0.136, -0.27],
      [1.067, 0.156, -0.774],
      [0.75, 0.085, -1.037],
      [0.32, 0.04, -1.115],
    ].map((a) => vec(s, a))
    segmentChain(
      make,
      s == 1 ? 'C11' : 'C12',
      s == 1 ? 'I5' : 'I4',
      points,
      13,
      0.195,
      [s * 1.2, -0.5, 0.2],
      sid(s),
      2,
    )
  }
  p = make('指挥官天线', 'C7', [0, 2.23, 1.19])
  q = local(p, O, [0, -PI / 2, 0])
  const fin = [
    [1.316, 0.244],
    [0.145, 2.615],
    [0.117, 2.646],
    [0.06, 2.641],
    [0.047, 2.59],
    [0.105, 1.396],
    [0.128, 1.35],
    [0.548, 1.024],
    [0.537, 0.941],
    [0.478, 0.91],
    [0.774, 0.66],
  ]
  poly(q, C.blue, fin, 0.066, O, O, 0.009)
  for (let s of [-1, 1]) {
    let a = local(q, O, O, [1, 1, s])
    poly(
      a,
      C.cobalt,
      [
        [1.293, 0.258],
        [0.14, 2.576],
        [0.204, 2.334],
        [1.106, 0.489],
      ],
      0.004,
      [0, 0, 0.042],
    )
    const band = sheet(a, (x, y, z) => [x, y, 0.046 + z])
    for (let y of [1.561, 1.638]) {
      const left = 0.105 - 0.044 * (y - 1.396),
        right = (1.429 - 0.4939 * y - 0.117 * left) / (1 - 0.4939 * 0.237)
      band.shape(C.transfer, [
        [left, y],
        [left - 0.002, y + 0.033],
        [right - 0.02, y + 0.033 - 0.237 * (right - 0.02 - left)],
        [right, y - 0.237 * (right - left)],
      ])
    }
    band.finish()
  }
}
