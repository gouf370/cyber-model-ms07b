// Exact local orthographic cameras, independent of a part's changing bounds.
// node proof.js [label] [model directory] [comma-separated shot names] [scale]
import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'
import { T, V } from './src/form.js'
import { raster } from './src/raster.js'
import { fit } from './src/camera.js'
const [label = 'revised', folder = '.', filter = '', s = '1'] = process.argv.slice(2)
const { build, defaults, transforms } = await import(path.resolve(folder, 'src/kit.js'))
const kit = build()
const dest = 'artifacts/proofs/' + label + '/'
fs.mkdirSync(dest, { recursive: true })
const cameras = {
  chestQ: ['body', [0, 0.881, 1.617], 1.25, 0.033, 0.581, 870, 677],
  chestF: ['body', [-1.276, 0.296, 1.508], 1.234, -0.61, 0.191, 750, 615],
  chestI: ['body', [1.276, 0.296, 1.508], 1.234, 0.61, 0.191, 750, 615],
  numberP: ['arm-l', [0.034, -0.274, -1.03], 2.364, Math.PI - 0.147, 0.049, 828, 720],
  badgeD: ['shoulder-l', [1.665, 0.32, -0.133], 2.749, 1.567, 0.223, 766, 635],
  serialJ: ['shield', [0, 1.184, -0.665], 2.448, Math.PI, 0.042, 866, 531],
  makeplate: ['body', [0, 1.358, -1.35], 0.965, Math.PI, 0, 830, 477],
  sponsor: ['body', [0, 0.86, 1.53], 2.074, 0, 0.13, 756, 790],
  saddle: ['pack', [0, -0.04, -0.82], 3.45, Math.PI, 0.071, 884, 753],
  gun: ['arm-l', [0.25, -3.5, 1.041], 2.81, 0.491, -0.991, 841, 734],
  palm: ['arm-r', [-0.16, -3.168, 0.772], 2.085, 0.955, -0.297, 820, 695],
  normal: ['arm-r', [-0.16, -3.21, 0.708], 2.171, -0.973, 0.041, 820, 702],
  blade: ['all', [-4.03, 9.485, 1.116], 2.541, 1.217, -0.279, 925, 696, { sword: true }],
  cowl: ['leg-l', [0, 6.96, 0.52], 3.323, -0.423, 0.12, 761, 585],
  radiator: ['leg-l', [1.05, 3.723, 0.12], 3.963, 1.185, 0.17, 792, 767],
  hold: ['all', [-4.075, 9.54, 1.07], 3.439, 0.858, -0.317, 750, 780, { sword: true }],
  grip: ['all', [-4.075, 9.54, 1.07], 3.77, -0.909, 0.12, 754, 686, { sword: true }],
  connect: ['all', [-4.44, 9.955, 1.504], 3.058, -0.51, -0.531, 889, 760],
  hilt: ['saber', [0, -1.327, 0], 5.485, 0.476, 0.201, 519, 866, { sword: true }],
  sign: ['shield', [0, -1.24, 0], 2.94, 0, 0, 825, 864],
  fold: ['shield', [0, -1.12, 0], 3.41, 0.756, -0.31, 712, 746],
  bezel: ['shield', [0, 2.32, -0.16], 2.86, 0.38, 0.25, 790, 623],
  shield: ['shield', [0, -1.21, 0], 11.66, 0, 0, 510, 1066],
  bare: ['shield', [0, -1.21, 0], 11.66, 0.42, 0.14, 510, 1066, { decals: 'plain' }],
  lining: ['shield', [0, -1.21, 0], 11.66, Math.PI, 0.02, 510, 1066],
  stored: ['shield', [0, -1.21, 0], 11.66, Math.PI + 0.35, 0.13, 564, 1066, { stowed: true }],
  pack: ['pack', [0, 0.1, -0.16], 4.2, Math.PI + 0.435, 0.24, 674, 690],
  face: ['head', [0, 0.03, 0.6], 4.27, 0.46, 0.155, 910, 711],
  eye: ['head', [0, -0.12, 1.03], 3.75, 0, 0.04, 891, 587],
  helmet: ['head', [0, 0.41, 0.4], 4.54, -0.74, 0.28, 852, 838],
  neck: ['all', [0, 15.69, 0.6], 7.25, 0.432, 0.207, 928, 796, { equipment: false }],
  bust: ['body', [0, 0.02, 0.5], 6.5, 0.26, 0.097, 865, 584],
  upper: ['all', [0, 14.81, 0.7], 13.08, 0.116, 0.05, 1160, 780, { equipment: false }],
  back: ['all', [0, 14.37, -0.58], 13.08, Math.PI + 0.1, 0.13, 1160, 850, { equipment: false }],
  shoulder: ['shoulder-l', [0.49, 1.22, 0], 5.71, 1.07, 0.19, 739, 790],
  arm: ['arm-l', [0, -1.18, 0], 7.25, Math.PI + 0.35, 0, 465, 925],
  elbow: ['arm-r', [0, -0.37, 0], 5.38, -1.07, 0.12, 603, 808],
  hand: ['arm-l', [0, -3.44, 0.99], 4.5, 0.896, -0.679, 818, 700],
  hip: ['waist', [0, 0.42, 0.15], 6.1, 0.434, 0.16, 857, 605],
  knee: ['leg-l', [0, 6.15, 0], 7.47, 0.396, 0.132, 526, 879],
  calf: ['leg-l', [0, 4.31, 0], 6.66, 1.478, 0.159, 740, 843],
  heel: ['leg-r', [0, 4.41, 0], 8.57, Math.PI - 0.5, 0.173, 623, 886],
  sole: ['leg-l', [0, 0.31, 0.411], 5.91, 0, -Math.PI / 2, 566, 891],
  ankle: ['leg-l', [0, 2.03, 0.333], 5.189, 0.03, 0.158, 804, 677],
  lower: ['all', [0, 4.898, 0], 12.941, 0.361, 0.052, 965, 812, { equipment: false }],
  boot: ['leg-l', [0, 1.7, 0.34], 5.86, 0.475, 0.212, 806, 653],
}
for (const [name, [view, center, extent, yaw, pitch, w, h, opts = {}]] of Object.entries(cameras)) {
  if (filter && !filter.split(',').includes(name)) continue
  const state = { ...defaults(), view, yaw, pitch, fill: 1, ...opts },
    draws = transforms(kit, state).filter(
      ({ p }) => name !== 'sole' || ['A14', 'A15', 'A18', 'D18', 'D19'].includes(p.code),
    )
  const inv = view === 'all' ? new T.Matrix4() : kit.groups[view].mat.clone().invert()
  for (const draw of draws) draw.w.premultiply(inv)
  const W = Math.round(w * Number(s)),
    H = Math.round(h * Number(s))
  const camera = fit(draws, state, W, H, {
    center,
    size: [(extent * w) / Math.max(w, h), (extent * h) / Math.max(w, h), 10],
  })
  const r = raster(draws, state, camera)
  fs.writeFileSync(
    dest + name + '.png',
    PNG.sync.write({ width: W, height: H, data: Buffer.from(r.pixels.buffer) }),
  )
}
console.log(
  label,
  kit.list.flatMap((p) => p.surfaces).reduce((t, m) => t + m.indices.length / 3, 0),
  'triangles',
)
