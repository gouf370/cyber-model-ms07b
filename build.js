import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { build } from 'esbuild'
import { PNG } from 'pngjs'
import { kit } from './render.js'
import { defaults, transforms } from './src/kit.js'
import { fit } from './src/camera.js'
import { raster } from './src/raster.js'
const offline = process.argv.includes('--offline'),
  quick = process.argv.includes('--quick')
if (!quick) execFileSync('node', ['verify.js', '--write'], { stdio: 'inherit' })
fs.mkdirSync('dist/thumbs', { recursive: true })
fs.mkdirSync('artifacts', { recursive: true })
const atlas = {}
for (let g of kit.modules) {
  const name = 'thumbs/' + g.key + '.png'
  if (!quick || !fs.existsSync('dist/' + name)) {
    let [yaw, pitch] = g.angle
    if (g.key === 'saber') {
      yaw = 1.34
      pitch = 0.34
    }
    const s = { ...defaults(), view: g.key, yaw, pitch, fill: 0.971 }
    const d = transforms(kit, s)
    if (g.extra) d.splice(0, 1)
    const W = 216,
      H = 216,
      c = fit(d, s, W, H)
    const { pixels } = raster(d, s, c)
    const data = PNG.sync.write({ width: W, height: H, data: Buffer.from(pixels.buffer) })
    fs.writeFileSync('dist/' + name, data)
  }
  atlas[g.key] = offline ? 'data:image/png;base64,' + fs.readFileSync('dist/' + name, 'base64') : name
}
if (process.argv.includes('--thumbs')) process.exit(0)
const bundle = await build({
  entryPoints: ['src/app.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: 'es2020',
  define: { __THUMBS__: JSON.stringify(atlas) },
})
const script = bundle.outputFiles[0].text
let css = ['base', 'style'].map((f) => fs.readFileSync('src/' + f + '.css', 'utf8')).join('\n'),
  html = fs.readFileSync('src/template.html', 'utf8')
const font = 'node_modules/@fontsource/chakra-petch/'
const licenses = [font + 'LICENSE', 'node_modules/three/LICENSE', 'node_modules/lucide/LICENSE']
  .map((f) => fs.readFileSync(f, 'utf8'))
  .join('\n\n')
for (let token of [
  '#viewport canvas{',
  '#rows{',
  '#sidebar{',
  '#heading{',
  '#progressbar{',
  '#popup{',
  '@font-face',
  '@media(max-width:680px)',
  '@media(max-height:510px)',
])
  if (!css.includes(token)) throw Error('Missing CSS ' + token)
if (offline) {
  css = css.replace(
    'kit.woff2',
    'data:font/woff2;base64,' + fs.readFileSync(font + 'files/chakra-petch-latin-700-normal.woff2', 'base64'),
  )
  html = html
    .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
    .replace(
      '<script src="app.js"></script>',
      () => '<script>' + script.replaceAll('</script', '<\\/script') + '</script>',
    )
  fs.writeFileSync(
    'artifacts/viewer.html',
    html.replace(
      '</body>',
      () => '<script type="text/plain" id="third-party-licenses">' + licenses + '</script></body>',
    ),
  )
} else {
  fs.copyFileSync(font + 'files/chakra-petch-latin-700-normal.woff2', 'dist/kit.woff2')
  fs.writeFileSync('dist/licenses.txt', licenses)
  fs.writeFileSync('dist/style.css', css)
  fs.writeFileSync('dist/index.html', html)
  fs.writeFileSync('dist/app.js', script)
}
console.log('Built', offline ? 'offline' : 'site', script.length)
