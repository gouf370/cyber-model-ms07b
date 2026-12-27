import {
  PI,
  TAU,
  X,
  Y,
  O,
  C,
  abs,
  sin,
  cos,
  sqrt,
  add,
  sid,
  range,
  local,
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
  ribs,
  around,
} from './form.js'

import { sheet, press, zeon, crest, service, caution, label } from './print.js'

export function body(api) {
  const make = api.module({
    key: 'body',
    name: '胸部',
    en: 'TORSO',
    step: 1,
    pos: [0, 14.15, 0],
    dir: [0, 1.65, 0.1],
    joint: '胸部框架与肩轴卡接，底部连接腰部球头',
    action: '驾驶舱盖',
  })
  const I = { inside: true }
  let p = make('腹部前框', 'E32', [-0.8, -1.25, 0.47], I)
  box(p, C.gun, [-0.53, -1.39, 0], [1.07, 1.09, 1.84], 0.123)
  ribs(p, C.iron, [-0.56, -1.53, 0.94], [0.84, 0.64, 0.072], 4)
  p = make('腹部后框', 'E33', [0.75, -1.25, -0.49], I)
  box(p, C.gun, [0.55, -1.39, 0], [1.06, 1.09, 1.84], 0.123)
  ribs(p, C.iron, [0.56, -1.53, 0.94], [0.84, 0.64, 0.072], 4)
  p = make('腰椎托座', 'E31', [0, -2.08, 0], I)
  box(p, C.dark, [0, -1.88, 0], [1.54, 0.37, 1.25], 0.093)
  p = make('腰部胶套', 'PC8', [0, -2.71, 0], I)
  sleeve(p, C.black, [0, -2.06, 0], 0.46, 0.275, 0.48)
  p = make('胸部后框', 'E27', [0, 0.02, -1.33], I)
  box(p, C.gun, [0, 0.48, -0.79], [3.28, 2.15, 0.94], 0.12)
  box(p, C.dark, [0, 0.65, -1.28], [2.51, 1.61, 0.14], 0.06)
  for (let s of [-1, 1]) {
    let q = local(p, [s * 0.43, 0.746, -1.38], [0, 0, -s * 0.41])
    ribs(q, C.inset, O, [0.675, 0.958, 0.046], 8, 0, 0.63)
    for (let y of [-0.12, 0.46, 1.04]) box(p, C.black, [s * 1.03, y, -1.35], [0.161, 0.395, 0.136])
  }
  const manufacturer = press(p, [0, 1.358, -1.35], [0, PI, 0], 0.71, 0.22)
  // Transfer R is visible with the backpack removed. Its wide sans face
  // and yellow lozenge differ from the large shield transfer.
  label(manufacturer, 'ZEONIC', 0.056, 0.073, 0.481, 0.082, C.transfer, { gap: 9, n: 4 })
  manufacturer.shape(C.yellow, [
    [-0.316, 0.043],
    [-0.281, 0.073],
    [-0.253, 0.049],
    [-0.251, -0.019],
    [-0.286, -0.059],
    [-0.316, -0.018],
  ])
  for (const y of [0.061, 0.006])
    manufacturer.shape(C.transfer, [
      [-0.242, y - 0.012],
      [-0.208, y + 0.012],
      [-0.196, y - 0.008],
      [-0.23, y - 0.033],
    ])
  for (let t of [-1, 1]) {
    manufacturer.rect(C.transfer, 0.045 + t * 0.09, -0.037, 0.169, 0.01)
    manufacturer.rect(C.transfer, 0.045 + t * 0.076, -0.061, 0.139, 0.009)
  }
  manufacturer.finish()
  for (let s of [-1, 1]) {
    p = make('背包固定扣', s < 0 ? 'PC10' : 'PC11', [s * 1.5, 0, -2.05], { ...I, side: sid(s) })
    box(p, C.rubber, [s * 1.18, 0.46, -1.23], [0.36, 0.86, 0.41], 0.04)
  }
  p = make('胸腔前框', 'E28', [0, 0.35, 0.79], I)
  for (let s of [-1, 1]) {
    let q = local(p, O, O, [s, 1, 1])
    box(q, C.gun, [1.127, 0.02, 0.34], [0.596, 1.91, 0.866], 0.12)
    ribs(q, C.dark, [1.08, -0.49, 1.16], [0.362, 0.793, 0.067], 4)
    box(q, C.iron, [0.855, -0.405, 1.064], [0.132, 1.253, 0.481], 0.049)
    cyl(q, C.steel, [0.761, -0.26, 0.34], 0.092, 0.335, X)
    cyl(q, C.iron, [0.812, -0.26, 0.34], 0.158, 0.144, X)
  }
  poly(
    p,
    C.iron,
    [
      [-0.642, 0.676],
      [-0.887, 0.568],
      [-0.706, 0.785],
      [-0.323, 1.35],
      [-0.052, 1.466],
      [0.285, 1.197],
      [0.274, 0.65],
    ],
    1.814,
    O,
    [0, PI / 2, 0],
    0.034,
  )
  box(p, C.inset, [0, -0.171, -0.23], [1.84, 1.93, 0.31], 0.037)
  box(p, C.dark, [0, -1.03, 0.612], [1.72, 0.35, 1.732], 0.071)
  p = make('座舱与仪表台', 'E30', [0, -0.214, 1.77], I)
  box(p, C.rubber, [0, -0.582, 0.34], [0.93, 0.229, 0.86], 0.084)
  box(p, C.black, [0, -0.24, 0.051], [0.92, 0.972, 0.24], 0.071, [-0.15, 0, 0])
  box(p, C.dark, [0, -1.242, 1.051], [1.691, 0.42, 0.481], 0.054)
  box(p, C.gun, [0, -1.246, 1.284], [0.85, 0.349, 0.036], 0.022)
  ribs(p, C.black, [0, -1.251, 1.312], [0.584, 0.239, 0.025], 4)
  box(p, C.iron, [0, -0.813, 1.156], [1.13, 0.556, 0.35], 0.071, [-0.28, 0, 0])
  box(p, C.dark, [0, -0.81, 1.361], [0.79, 0.34, 0.046], 0.026, [-0.28, 0, 0])
  for (let s of [-1, 1]) {
    box(p, C.iron, [s * 0.61, -0.571, 0.78], [0.198, 0.302, 1.06], 0.055)
    line(p, C.steel, [s * 0.48, -0.42, 0.73], [s * 0.33, -0.18, 0.589], 0.041)
    for (let i of range(5))
      box(p, i == 3 ? C.orange : C.black, [s * 0.618, -0.418, 0.56 + i * 0.117], [0.122, 0.028, 0.056])
  }
  p = make('坐姿驾驶员', 'C10', [0, 0.8, 2.28], I)
  ball(p, C.blue, [0, 0.144, 0.294], [0.162, 0.186, 0.179], 14)
  ball(p, C.cobalt, [0, 0.101, 0.402], [0.154, 0.102, 0.109], 14)
  box(p, C.blue, [0, 0.189, 0.453], [0.241, 0.036, 0.087], 0.016)
  for (let side of [-1, 1]) cyl(p, C.cobalt, [side * 0.148, 0.133, 0.289], 0.076, 0.057, X)
  box(p, C.cobalt, [0, -0.203, 0.33], [0.422, 0.486, 0.29], 0.094)
  for (let s of [-1, 1]) {
    line(p, C.blue, [s * 0.2, -0.064, 0.334], [s * 0.25, -0.278, 0.462], 0.094, 0.077)
    line(p, C.cobalt, [s * 0.25, -0.278, 0.462], [s * 0.33, -0.183, 0.596], 0.081, 0.068)
    line(p, C.blue, [s * 0.132, -0.411, 0.388], [s * 0.153, -0.4, 0.82], 0.114, 0.094)
    line(p, C.cobalt, [s * 0.153, -0.4, 0.82], [s * 0.15, -0.745, 0.96], 0.099, 0.071)
  }
  for (let s of [-1, 1]) {
    let side = { side: sid(s), inside: true }
    p = make('肩部伸缩轴', s == 1 ? 'E23' : 'E22', [s * 2.05, 0.59, 0.03], side)
    cyl(p, C.iron, [s * 2.08, 0.91, 0], 0.29, 1.57, X)
    cyl(p, C.steel, [s * 2.451, 0.91, 0], 0.194, 0.65, X)
    ball(p, C.gun, [s * 2.72, 0.91, 0], 0.238)
    cyl(p, C.dark, [s * 1.861, 0.91, 0], 0.533, 0.437, X)
    sleeve(p, C.steel, [s * 2.054, 0.91, 0], 0.416, 0.32, 0.13, X)
    p = make('肩轴摇臂', s == 1 ? 'E25' : 'E24', [s * 1.61, 0.16, -0.94], side)
    box(p, C.gun, [s * 1.651, 0.55, 0], [0.53, 0.68, 1.62], 0.064)
    ribs(p, C.dark, [s * 1.919, 0.59, 0.02], [0.034, 0.39, 1.32], 3)
    p = make('肩轴连杆', 'E26', [s * 2.03, 0.66, 0.95], side)
    cyl(p, C.iron, [s * 1.63, 0.69, 0.44], 0.142, 1.032)
    ring(p, C.black, [s * 1.63, 1.158, 0.44], 0.142, 0.02, Y)
  }
  p = make('锁骨与颈环', 'E29', [0, 1.64, -0.17], I)
  sleeve(p, C.iron, [0, 1.66, 0.14], 1.001, 0.785, 0.33, Y, 36)
  sleeve(p, C.dark, [0, 1.813, 0.14], 0.841, 0.573, 0.213, Y)
  cyl(p, C.black, [0, 1.856, 0.14], 0.627, 0.13)
  cyl(p, C.steel, [0, 1.965, 0.14], 0.188, 0.39)
  for (let s of [-1, 1]) box(p, C.gun, [s * 1.26, 1.39, -0.02], [0.605, 0.148, 1.432], 0.055)
  // The B12 lower chest curves around the cockpit. Leave the center open.
  p = make('下胸围甲', 'B12', [0, -1.63, 0.83])
  loft(
    p,
    C.navy,
    [
      [-1.95, 1.24, 1.08],
      [-1.84, 1.32, 1.135],
      [-1.28, 1.61, 1.27],
      [-0.37, 1.907, 1.506],
      [-0.12, 1.975, 1.57],
    ],
    {
      start: 0.731,
      end: TAU - 0.731,
      wall: 0.135,
      n: 48,
      power: 0.69,
      inside: C.edge,
      modify: ([x, y, z], a, j, u) => {
        if (abs(a - PI) > 2) x *= 1 - 0.96 * Math.max(0, (-y - 0.61) / 1.21) * (abs(a - PI) - 2) * 2
        return [x, y, z]
      },
    },
  )
  for (let s of [-1, 1]) {
    let q = local(p, O, O, [s, 1, 1])
    poly(
      q,
      C.navy,
      [
        [0, -1.88],
        [0.77, -1.82],
        [1.48, -1.14],
        [1.82, -0.19],
        [1.306, -0.14],
        [1.245, -0.874],
        [0.716, -1.345],
        [0, -1.625],
      ],
      0.197,
      [0, 0, 1.382],
      O,
      0.023,
      [],
      (x, y, z) => [x, y, z + 0.214 - 0.135 * x * x + 0.209 * (y + 1.31)],
    )
  }
  for (let s of [-1, 1]) {
    let q = local(p, O, O, [s, 1, 1])
    poly(
      q,
      C.navy,
      [
        [0.01, -1.41],
        [0.64, -1.687],
        [1.422, -1.45],
        [1.439, -0.032],
        [0.26, -0.125],
      ],
      0.129,
      [1.296, 0, 0],
      [0, -PI / 2, 0],
      0.015,
    )
  }
  const win = [
    [0.156, -0.54],
    [0.221, -0.498],
    [0.647, -0.588],
    [0.92, -0.726],
    [0.853, -0.921],
    [0.287, -1.213],
    [0.165, -1.161],
  ]
  const hatch = [
    [-1.228, -0.429],
    [-1.098, 0.157],
    [-0.68, 0.35],
    [-0.29, 0.47],
    [0, 0.512],
    [0.29, 0.47],
    [0.68, 0.35],
    [1.098, 0.157],
    [1.228, -0.429],
    [1.139, -0.796],
    [0.91, -1.031],
    [0.36, -1.392],
    [0, -1.49],
    [-0.36, -1.392],
    [-0.91, -1.031],
    [-1.139, -0.796],
  ]
  // B11 and A13 follow concentric cylindrical sections about the hinge.
  const radius = (x) => 1.729 - 0.27 * x * x
  const depth = (x, y) => sqrt(Math.max(0.01, radius(x) ** 2 - (y + 0.26) ** 2))
  const curve = (x, y, z) => [x, y, z + 0.34 + depth(x, y)]
  curve.slope = (x, y) => [(0.54 * x * radius(x)) / depth(x, y), (y + 0.26) / depth(x, y)]
  p = make('双窗驾驶舱盖', 'B11', [0, 0.23, 2.657], { hatch: true, joint: '与 A13 同轴上翻，缩入 A17 下方' })
  poly(p, C.navy, hatch, 0.12, O, O, 0.013, [win, win.map(([x, y]) => [-x, y])], curve)
  for (let s of [-1, 1]) {
    sleeve(p, C.edge, [s * 0.679, -0.26, 0.34], 0.159, 0.099, 0.105, X, 26)
    box(p, C.edge, [s * 0.679, -0.26, 1.169], [0.104, 0.15, 1.465], 0.022)
  }
  p = make('透明橙舷窗', 'A13', [0, -0.18, 2.047], { hatch: true, joint: 'B11 内侧，一体双窗透明件' })
  for (let s of [-1, 1]) {
    let q = local(p, O, O, [s, 1, 1])
    poly(
      q,
      C.orange,
      win.map(([x, y]) => [(x - 0.51) * 1.092 + 0.51, (y + 0.83) * 1.08 - 0.83]),
      0.078,
      [0, 0, -0.023],
      O,
      0.012,
      [],
      curve,
    )
    poly(q, C.amber, win, 0.019, [0, 0, -0.095], O, 0.008, [], curve)
    // A shadow rebate around each clear orange window. Both lips remain
    // concentric with the cover as it pivots below A17.
    const aperture = (t) => win.map(([x, y]) => [(x - 0.511) * t + 0.511, (y + 0.821) * t - 0.821])
    poly(q, C.edge, aperture(1.026), 0.014, [0, 0, 0.036], O, 0.004, [aperture(0.888)], curve)
    poly(q, C.amber, aperture(0.902), 0.006, [0, 0, 0.033], O, 0, [aperture(0.843)], curve)
    line(q, C.orange, [0.227, -0.763, 1.819], [0.109, -0.741, 1.85], 0.043, 0.043)
  }
  box(p, C.amber, [0, -0.74, 1.86], [0.305, 0.096, 0.06], 0.019)
  // Black arched cover and its three-dimensional return lip.
  p = make('弧形胸甲', 'A17', [0, 1.13, 1.94])
  function breast(u, v, thick = 0) {
    let f = u * 2 - 1
    return [
      f * (1.483 - 0.3 * v * v),
      0.51 - 0.531 * f * f + v * (1.262 + 0.512 * f * f),
      2.115 - 0.474 * f * f - 0.977 * v * v - 0.037 * v - thick + 0.046 * (1 - abs(f)) ** 1.34,
    ]
  }
  for (let k of [0, 1]) surface(p, C.carbon, 22, 20, (u, v) => breast((k + u) * 0.5, v))
  // A separate return along the lower edge reads as a lip over the hatch.
  surface(p, C.black, 44, 1, (u, v) => {
    const [x, y, z] = breast(u, v * 0.031)
    return [x, y, z + 0.002]
  })
  function breastWrap(t) {
    return (u, v) => breast(u, v, t)
  }
  surface(p, C.black, 32, 12, breastWrap(0.101), true)
  for (let j of [0, 1]) {
    surface(p, C.black, 32, 1, (u, v) => breast(u, j, 0.1 * v), !j)
    surface(p, C.black, 1, 12, (u, v) => breast(j, v, 0.1 * u), !j)
  }
  for (let s of [-1, 1]) {
    for (let v of [0.295, 0.518]) {
      const pos = breast(0.5 + s * 0.447, v)
      const q = local(p, pos, [-0.48 * v, s * 0.559, -s * 0.311])
      const channel = (x, y) => [
        [-x, y],
        [x, y],
        [x + 0.019, 0],
        [x, -y],
        [-x, -y],
        [-x - 0.019, 0],
      ]
      const a = press(q, O, O, 0.32, 0.107, { colors: [C.carbon], level: 0 })
      a.shape(C.inset, channel(0.105, 0.021))
      a.shape(
        C.gun,
        [
          [-0.112, -0.008],
          [0.12, -0.008],
          [0.101, -0.018],
          [-0.108, -0.018],
        ],
        [],
        0.001,
      )
      a.finish()
    }
    const data = press(p, breast(0.5 + s * 0.389, 0.136), [-0.209, s * 0.562, -s * 0.29], 0.537, 0.26, {
      colors: [C.carbon],
    })
    if (s < 0) {
      label(data, 'GOUF', 0, 0.088, 0.29, 0.097, C.transfer, { gap: 15 })
      label(data, 'MS-07B', 0, -0.032, 0.302, 0.06, C.transfer, { gap: 18 })
    } else {
      service(data, 0, 0.076, 0.271)
      label(data, 'RAMBA RAL', 0, -0.014, 0.367, 0.068)
    }
    data.finish()
  }
  const qMark = press(p, breast(0.5, 0.469), [-0.663, 0, 0], 0.58, 0.679, {
    colors: [C.carbon],
    precision: 5,
  })
  zeon(qMark, 0, 0.253, 0.458)
  qMark.finish()
  for (let s of [-1, 1]) {
    p = make('胸部侧甲', s === 1 ? 'B14' : 'B13', [s * 1.86, 0.17, 0.38], { side: sid(s) })
    let q = local(p, O, O, [s, 1, 1])
    const front = (u, v) => {
      let [x, y, z] = breast(1, v)
      return [x + 0.029 + (2.22 - 0.354 * v - x - 0.029) * u, y + 0.064 * u, z - (0.395 - 0.201 * v) * u]
    }
    surface(q, C.navy, 9, 20, front)
    surface(
      q,
      C.mid,
      6,
      1,
      (u, v) => {
        let [x, y, z] = front(u, 0)
        return [x - 0.04 * v, y - 0.52 * v, z - 0.263 * v]
      },
      true,
    )
    surface(q, C.edge, 1, 14, (u, v) => {
      let [x, y, z] = front(0, v)
      return [x - 0.05 * u, y, z - 0.31 * u]
    })
    poly(
      q,
      C.navy,
      [
        [-1.24, 0.102],
        [-0.68, 1.76],
        [0.83, 1.744],
        [1.275, 1.18],
        [1.292, 0.013],
        [0.81, -0.462],
        [-0.965, -0.462],
      ],
      0.266,
      [1.99, 0, 0],
      [0, PI / 2, 0],
      0.016,
      [
        ...range(5).map((i) => {
          const x = (i - 2) * 0.151
          return [
            [x - 0.049, 0.088],
            [x + 0.049, 0.088],
            [x + 0.049, -0.226],
            [x - 0.049, -0.226],
          ]
        }),
        [-0.862, -0.115, 0.086],
        [0.861, -0.115, 0.086],
        [
          [-0.858, 0.608],
          [-0.394, 1.479],
          [0.587, 1.457],
          [0.922, 0.965],
          [0.826, 0.245],
          [-0.602, 0.226],
        ],
      ],
      (x, y, z) => [x, y, z - 0.163 * y],
    )
    surface(q, C.navy, 1, 14, (u, v) => {
      let [x, y, z] = front(1, v)
      return [x * (1 - u) + u * (2.157 - 0.163 * y), y, z * (1 - u) + u * (0.983 - 0.27 * v)]
    })
    box(q, C.navy, [1.576, 1.698, -0.121], [0.635, 0.173, 1.45], 0.02)
    box(q, C.navy, [1.639, 0.643, -1.107], [0.52, 2.152, 0.403], 0.047, [0, 0, 0.106])
    box(q, C.navy, [1.813, -0.177, 0.826], [0.617, 0.541, 0.637], 0.052)
    // Five separate, deep vents. They are open on the outer side and
    // terminate on the dark blue step inside the side plate.
    for (const i of range(5))
      box(q, C.deep, [2.094, -0.073, 0.151 * (i - 2)], [0.041, 0.339, 0.111], 0.006, [0, 0, 0.162])
    for (const z of [-0.861, 0.862])
      turned(
        q,
        [2.138, -0.115, z],
        [1, 0.163, 0],
        [
          [0.076, -0.058, C.edge],
          [0.076, 0.016, C.mid],
          [0.055, 0.016, C.deep],
          [0.055, 0.01, C.edge],
          [0.001, 0.01],
        ],
        20,
        false,
      )
    // Plastics carry this shallow vertical slot even without markings.
    const slot = local(q, front(0.76, 0.492), [-0.302, 0.51, 0.14])
    poly(
      slot,
      C.edge,
      [
        [-0.027, 0.122],
        [0, 0.151],
        [0.027, 0.129],
        [0.027, -0.139],
        [-0.027, -0.139],
      ],
      0.026,
      O,
      O,
      0.003,
    )
    const data = press(q, front(0.559, 0.094), [-0.117, 0.518, 0.012], 0.398, 0.181, { colors: [C.navy] })
    service(data, 0, 0, 0.318)
    data.finish()
  }
}

export function pack(api) {
  const make = api.module({
    key: 'pack',
    name: '背包',
    en: 'BACKPACK',
    step: 1,
    pos: [0, 14.19, -2.035],
    dir: [0, 2, -5.1],
    angle: [PI - 0.6, 0.09],
    joint: 'A7 对准背框两个软胶扣，喷口朝下',
  })
  let p = make('推进器内框', 'A7', [0, 0.44, 1.22], { inside: true })
  box(p, C.dark, [0, 0.518, 0.09], [2.39, 2.05, 0.918], 0.16)
  for (let s of [-1, 1]) {
    box(p, C.iron, [s * 1.08, 0.53, 0.552], [0.351, 0.83, 0.546], 0.043)
    box(p, C.gun, [s * 0.591, -0.466, 0.11], [1.096, 0.818, 1.089], 0.11)
    cyl(p, C.black, [s * 0.78, -0.831, -0.031], 0.401, 0.39)
    ribs(p, C.steel, [s * 0.637, 0.756, -0.435], [0.616, 1.01, 0.151], 8)
    for (let i of [-1, 1])
      line(p, C.iron, [s * 0.643 + i * 0.371, -0.481, -0.52], [s * 0.643 + i * 0.37, 1.446, -0.52], 0.062)
    p = make('动力管插座', s > 0 ? 'A3' : 'A4', [s * 1.22, 0.32, 0.042], { inside: true, side: sid(s) })
    cyl(p, C.dark, [s * 1.23, -0.172, 0.21], 0.478, 0.334, X)
    cyl(p, C.iron, [s * 1.45, -0.172, 0.21], 0.443, 0.204, X, 0.365)
    sleeve(p, C.gun, [s * 1.55, -0.172, 0.21], 0.317, 0.183, 0.19, X)
    for (let i of range(8)) {
      const a = (i * PI) / 4
      box(
        p,
        C.rubber,
        [s * 1.473, -0.172 + 0.375 * cos(a), 0.21 + 0.375 * sin(a)],
        [0.144, 0.048, 0.041],
        0,
        [a, 0, 0],
      )
    }
    p = make('推进喷口', 'A8', [s * 0.76, -1.88, -0.764], { inside: true, print: 8, side: sid(s) })
    let q = local(p, [s * 0.817, -1.218, -0.301], [0.313, 0, 0])
    loft(
      q,
      C.iron,
      [
        [-0.324, 0.415, 0.415],
        [-0.309, 0.441, 0.441],
        [-0.251, 0.441, 0.441],
        [-0.239, 0.424, 0.424],
        [-0.069, 0.345, 0.345],
        [0.119, 0.291, 0.291],
        [0.239, 0.26, 0.26],
        [0.284, 0.249, 0.249],
      ],
      { wall: 0.049, inside: C.dark, n: 48, creases: [1, 2, 3] },
    )
    cyl(q, C.inset, [0, 0.168, 0], 0.232, 0.071)
    turned(
      q,
      O,
      [0, -1, 0],
      [
        [0.175, -0.162, C.iron],
        [0.17, -0.096, C.steel],
        [0.137, -0.077, C.gun],
        [0.122, -0.079, C.dark],
        [0.106, -0.14, C.inset],
        [0.002, -0.141],
      ],
      36,
      false,
    )
    for (let i of range(2)) ring(q, C.gun, [0, -0.094 - i * 0.077, 0], 0.307 + i * 0.033, 0.01, Y, 48)
    p = make.group.parts[0]
  }
  p = make('顶部横梁', 'A11', [0, 1.374, 0.271], { inside: true })
  box(p, C.iron, [0, 1.446, 0.214], [2.326, 0.38, 0.69], 0.084)
  for (let s of [-1, 1]) cyl(p, C.dark, [s * 0.598, 1.51, 0.001], 0.31, 0.838, X)
  p = make('背包上罩', 'A2', [0, 1.16, -1.115], { print: 8 })
  // Vary curvature only on the upper return. The lower nameplate is flat.
  const shell = [
    [0.13, 1.338, 0.746, 0, -0.132],
    [0.154, 1.364, 0.756, 0, -0.14],
    [0.224, 1.365, 0.756, 0, -0.13],
    [1.232, 1.341, 0.669, 0, -0.049],
    [1.377, 1.334, 0.669, 0, -0.022],
    [1.494, 1.322, 0.646, 0, 0.004],
    [1.589, 1.314, 0.619, 0, 0.048],
    [1.676, 1.3, 0.577, 0, 0.109],
    [1.75, 1.282, 0.513, 0, 0.179],
    [1.791, 1.27, 0.454, 0, 0.249],
    [1.819, 1.213, 0.372, 0, 0.33],
  ]
  loft(p, C.gun, shell, {
    start: PI / 2 - 0.384,
    end: 1.5 * PI + 0.384,
    n: 56,
    power: 0.169,
    wall: 0.092,
    creases: [1, 2],
  })
  const depthAt = (y) => {
    const i = Math.max(
      1,
      shell.findIndex((r) => r[0] >= y),
    )
    const [a, b] = [shell[i - 1], shell[i]]
    const t = (y - a[0]) / (b[0] - a[0])
    return (a[4] - a[2]) * (1 - t) + (b[4] - b[2]) * t
  }
  const back = (x, y, d) => [x, y, depthAt(y) - d]
  box(p, C.gun, [0, 1.771, 0.301], [2.397, 0.089, 0.662], 0.018)
  turned(
    p,
    back(0, 1.059, 0.001),
    [0, 0.164, -1],
    [
      [0.115, -0.025, C.gun],
      [0.115, 0.002, C.dark],
      [0.098, 0.008, C.inset],
      [0.082, 0.006, C.inset],
      [0.079, -0.003, C.iron],
      [0.071, 0.006, C.gun],
      [0.002, 0.006],
    ],
    32,
    false,
  )
  for (let s of [-1, 1]) {
    const x = s * 0.711
    const cap = (u, v, lift) => back(x + (u - 0.5) * 0.653, 1.244 + v * 0.47, lift)
    surface(p, C.dark, 3, 12, (u, v) => cap(u, v, 0.01), true)
    surface(p, C.gun, 4, 12, (u, v) => cap(0.027 + u * 0.946, 0.034 + v * 0.943, 0.024), true)
    for (let k of [0, 1]) {
      surface(p, C.iron, 1, 12, (u, v) => cap(k ? 0.973 : 0.027, 0.034 + v * 0.943, 0.009 + u * 0.015), !!k)
      surface(p, C.gun, 5, 1, (u, v) => cap(0.027 + 0.946 * u, k ? 0.977 : 0.034, 0.009 + v * 0.015), !k)
    }
    const tab = press(p, back(x, 1.503, 0.024), [0.491, PI, 0], 0.402, 0.17, { colors: [C.gun], depth: 0.04 })
    service(tab, 0, 0, 0.319)
    tab.finish()
    const topText = press(p, back(s * 1.036, 1.049, 0), [0.167, PI, 0], 0.45, 0.212)
    service(topText, 0, 0, 0.312)
    topText.finish()
    const seal = press(p, back(s * 1.144, 1.15, 0), [0.167, PI, 0], 0.12, 0.116, { level: 2 })
    seal.shape(
      C.transfer,
      range(12).map((i) => [0.025 * sin((i * TAU) / 12), 0.025 * cos((i * TAU) / 12)]),
    )
    seal.finish()
    const side = press(p, [s * 1.353, 0.465, -0.146], [0, (s * PI) / 2, 0], 0.651, 0.232)
    service(side, 0, 0.045, 0.423)
    for (const i of range(9)) {
      const x = (i - 4) * 0.044
      side.shape(C.yellow, [
        [x - 0.014, -0.081],
        [x + 0.008, -0.081],
        [x + 0.029, -0.035],
        [x + 0.007, -0.035],
      ])
    }
    side.finish()
  }
  const serial = press(p, back(0, 0.453, 0), [0.165, PI, 0], 1.65, 0.482, { colors: [C.gun], precision: 4 })
  label(serial, 'MS-07B', 0, 0.128, 1.194, 0.121, C.transfer, { gap: 137 })
  label(serial, 'PRINCIPALITY OF ZEON', 0, -0.066, 1.558, 0.081, C.transfer, { serif: true, gap: 7 })
  serial.finish()
  p = make('背包下罩', 'A1', [0, -1.12, -1.234], { print: 8 })
  const arch = [
    [-1.324, 0.094],
    [-0.438, 0.094],
    [-0.375, 0.162],
    [0.375, 0.162],
    [0.438, 0.094],
    [1.324, 0.094],
    [1.344, -0.383],
    [1.246, -0.447],
    [0.346, -0.447],
    [0.268, -0.33],
    [0.202, -0.325],
    [-0.202, -0.325],
    [-0.268, -0.33],
    [-0.346, -0.447],
    [-1.246, -0.447],
    [-1.344, -0.383],
  ]
  poly(p, C.gun, arch, 0.812, [0, 0, -0.461], O, 0.012, [], (x, y, z) => [x, y, z + 0.055 * y])
  const mark = press(p, [0, -0.101, -0.878], [0.055, PI, 0], 0.451, 0.433, { precision: 6 })
  crest(mark, 0, 0.197, 0.327, 0.376, C.transfer)
  mark.finish()
  for (let s of [-1, 1]) {
    let q = local(p, [s * 0.803, -0.796, -0.194], [0.319, 0, 0])
    loft(
      q,
      C.gun,
      [
        [-0.715, 0.509, 0.559],
        [-0.685, 0.532, 0.584],
        [-0.641, 0.538, 0.593],
        [0.337, 0.553, 0.627],
        [0.69, 0.546, 0.637],
      ],
      { n: 40, power: 0.158, wall: 0.07, inside: C.dark, creases: [1, 2] },
    )
    const groove = local(q, [-s * 0.225, -0.11, -0.618], [0.042, 0, 0])
    box(groove, C.dark, O, [0.044, 0.319, 0.02], 0.006)
    box(groove, C.inset, [0, 0, -0.009], [0.018, 0.295, 0.009], 0.001)
    const bottomText = press(q, [s * 0.173, -0.208, -0.611], [0.034, PI, 0], 0.365, 0.365)
    caution(bottomText, 0, 0.108, 0.281)
    bottomText.finish()
  }
}
