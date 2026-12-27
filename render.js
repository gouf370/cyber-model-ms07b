import { build, transforms, defaults } from './src/kit.js'
import { fit, angles } from './src/camera.js'
import { raster } from './src/raster.js'
import fs from 'node:fs'
import { PNG } from 'pngjs'
export const kit = build()
export function image(state = {}, W = 800, H = 900, file = 'artifacts/view.png') {
  const s = Object.assign(defaults(), state)
  if (state.angle && angles[state.angle]) [s.yaw, s.pitch] = angles[state.angle]
  const draws = transforms(kit, s)
  const c = fit(draws, s, W, H)
  let r = raster(draws, s, c)
  fs.writeFileSync(file, PNG.sync.write({ width: W, height: H, data: Buffer.from(r.pixels.buffer) }))
}
if (process.argv[1]?.endsWith('/render.js')) {
  console.log(
    kit.list.length,
    kit.list.flatMap((p) => p.surfaces).reduce((a, m) => a + m.indices.length / 3, 0),
  )
  const [view = 'all', ang = 'iso', width = '700', height = '800', extra = '{}'] = process.argv.slice(2)
  for (let angle of ang.split(','))
    image({ view, angle, ...JSON.parse(extra) }, +width, +height, 'artifacts/' + view + '-' + angle + '.png')
}
