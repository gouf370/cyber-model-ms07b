// Fixed orthographic studies used for reference comparison. No external photos are included.
import fs from 'node:fs'
import { image, kit } from './render.js'
const root = 'artifacts/plates/'
fs.mkdirSync(root, { recursive: true })
const write = (name, opts, w = 890, h = 844) => image(opts, w, h, root + name + '.png')
for (let [name, angle] of [
  ['front', 'front'],
  ['side', 'side'],
  ['rear', 'rear'],
  ['overview', 'iso'],
]) {
  write(
    name,
    { angle, equipment: false, decals: 'plain', camera: { center: [0, 9.72, 0], size: [13, 19.75, 10] } },
    816,
    1140,
  )
  write('kit-' + name, { angle }, 602, 725)
}
write('chest-open', { view: 'body', angle: 'front', actions: { body: 100 } }, 458, 388)
write('hero', { yaw: 0.421, pitch: 0.136, dx: 0.047 }, 1512, 1792)
write('exploded', { explosion: 100, yaw: 0.443, pitch: 0.163 }, 2280, 2085)
write('transfer-A', { view: 'shield', marking: true, yaw: 0, pitch: 0 }, 1520, 1628)
write('transfer-A-fold', { view: 'shield', marking: true, yaw: 0.776, pitch: 0.17, light: 35 }, 926, 1048)
write('transfer-A-plain', { view: 'shield', marking: true, yaw: 0, pitch: 0, decals: 'plain' }, 842, 889)
write('frame', { mode: 'frame', equipment: false, decals: 'plain', yaw: 0.488, pitch: 0.096 }, 850, 1140)
write('hand', { view: 'arm-l', yaw: 1.24, pitch: -0.72, zoom: 1.62, dy: -0.233 }, 925, 839)
write('eye', { view: 'head', decals: 'photo', yaw: 0.619, pitch: 0.114 }, 1096, 957)
write('eye-open', { view: 'head', explosion: 74, yaw: 0.53, pitch: 0.157 }, 1096, 957)
for (let k of [0, 50, 100]) {
  write('cabin-' + k, { view: 'body', actions: { body: k }, yaw: 0.32, pitch: -0.119 })
  write(
    'shield-' + k,
    { view: 'shield', yaw: kit.groups.shield.angle[0] + 0.52, pitch: 0.312, explosion: k },
    648,
    853,
  )
  write(
    'pose-' + k,
    {
      actions: { body: k, 'arm-l': k * 0.75, 'arm-r': k * 0.75, head: k * 0.28 },
      sword: true,
      yaw: -0.65,
      pitch: 0.12,
    },
    819,
    829,
  )
}
write(
  'stored',
  { view: 'shield', stowed: true, yaw: kit.groups.shield.angle[0] + Math.PI, pitch: 0.086 },
  581,
  1028,
)
write('shield', { view: 'shield', yaw: kit.groups.shield.angle[0], pitch: 0.085 }, 581, 1028)
write('saber', { view: 'saber', yaw: 1.335, pitch: 0.22 }, 1246, 710)
for (let id = 0; id < 4; id++)
  write(
    'study-' + id,
    { view: 'shoulder-l', construction: id, yaw: 0.426, pitch: 0.143, decals: id < 3 ? 'plain' : 'guide' },
    568,
    696,
  )
for (let [k, w, h] of [
  ['head', 520, 460],
  ['body', 458, 388],
  ['leg-l', 310, 554],
]) {
  for (let a of ['front', 'side']) write(k + '-' + a, { view: k, angle: a }, w, h)
}
