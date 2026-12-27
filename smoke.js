import { JSDOM, VirtualConsole } from 'jsdom'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import { build, defaults, transforms } from './src/kit.js'
import { fit } from './src/camera.js'
import { raster } from './src/raster.js'
const kit = build()
const comparePicture = (pic, s) => {
  const d = transforms(kit, s),
    cam = fit(d, s, pic.width, pic.height)
  const raw = raster(d, s, cam).pixels
  let diff = 0
  for (let j = 0; j < raw.length; j++) if (raw[j] !== pic.pixels[j]) diff++
  assert(diff < raw.length * 0.0001, 'Source / bundle rendering mismatch in ' + diff + ' color channels')
  console.log(
    pic.width + ' × ' + pic.height + ' px, source / bundle pixel comparison, differing channels',
    diff,
  )
}

let failed = []
const domTest = (route, width = 1230, height = 711, offline = false) => {
  const vc = new VirtualConsole()
  vc.on('jsdomError', (e) => {
    console.error(e.message, e.detail?.stack?.slice(-550))
    failed.push(e.message)
  })
  const w = width > 840 ? width - 280 : width,
    h = height - (height <= 510 ? 134 : 206)
  let savedGLB, filename
  let frames = [],
    pic,
    draw = 0
  const dom = new JSDOM(fs.readFileSync(offline ? 'artifacts/viewer.html' : 'dist/index.html', 'utf8'), {
    runScripts: offline ? 'dangerously' : 'outside-only',
    url: 'https://example.invalid/' + route,
    virtualConsole: vc,
    beforeParse(win) {
      win.TextEncoder = TextEncoder
      win.URL.createObjectURL = (blob) => {
        savedGLB = blob
        return 'blob:mock'
      }
      win.URL.revokeObjectURL = () => {}
      win.HTMLAnchorElement.prototype.click = function () {
        if (this.download) filename = this.download
      }
      win.HTMLCanvasElement.prototype.getContext = function (type) {
        if (type === 'webgl2') return null
        return new Proxy(
          {
            createRadialGradient() {
              return { addColorStop() {} }
            },
            putImageData(image) {
              pic = image
              draw++
            },
          },
          { get: (t, key) => t[key] || (() => {}) },
        )
      }
      win.HTMLElement.prototype.getBoundingClientRect = function () {
        return { left: 0, top: 0, right: w, bottom: h, width: w, height: h }
      }
      win.HTMLElement.prototype.setPointerCapture = () => {}
      Object.defineProperty(win.HTMLElement.prototype, 'clientWidth', {
        get() {
          return w
        },
      })
      Object.defineProperty(win.HTMLElement.prototype, 'clientHeight', {
        get() {
          return h
        },
      })
      win.matchMedia = () => ({ matches: width <= 840, addEventListener() {} })
      win.HTMLDialogElement.prototype.showModal = function () {
        this.open = true
      }
      win.HTMLDialogElement.prototype.close = function () {
        this.open = false
      }
      win.ResizeObserver = class {
        observe() {}
      }
      win.requestAnimationFrame = (f) => frames.push(f)
      win.ImageData = class {
        constructor(pixels, width, height) {
          this.pixels = pixels
          this.width = width
          this.height = height
        }
      }
    },
  })
  const win = dom.window,
    doc = win.document
  if (!offline) win.eval(fs.readFileSync('dist/app.js', 'utf8'))
  const $ = (sel) => doc.querySelector(sel)
  const render = () => {
    for (let f of frames.splice(0)) f()
    assert.equal(failed.length, 0)
    assert(pic)
    assert(pic.pixels.some((b) => b !== 0))
  }
  const save = (name) =>
    fs.writeFileSync(
      'artifacts/' + name + '.png',
      PNG.sync.write({ width: pic.width, height: pic.height, data: Buffer.from(pic.pixels.buffer) }),
    )
  const click = (sel) => {
    assert($(sel), sel)
    $(sel).click()
  }
  const op = (key) => click('[data-do="' + key + '"]')
  const input = (sel, value) => {
    let e = $(sel)
    e.value = value
    e.dispatchEvent(new win.Event('input', { bubbles: true }))
    e.dispatchEvent(new win.Event('change', { bubbles: true }))
  }
  const count = () => +$('#visible').textContent
  const pointer = (type, x, y, id = 1) => {
    let e = new win.MouseEvent('pointer' + type, {
      clientX: x * w,
      clientY: y * h,
      bubbles: true,
      buttons: 1,
    })
    Object.defineProperty(e, 'pointerId', { value: id })
    $('#viewport').dispatchEvent(e)
  }
  render()
  if (route) {
    console.log('URL', route, 'rendered', count())
    if (route.includes('detail=decal')) {
      assert.equal(count(), 6)
      assert.equal($('#camera span').textContent, '盾面正视')
      assert($('#heading').classList.contains('macro'))
      assert($('#heading').textContent.includes('转印纸 A'))
      const state = { ...defaults(), marking: true, view: 'shield', yaw: 0, pitch: 0 }
      comparePicture(pic, state)
      click('#heading [data-demo="decals"]')
      render()
      comparePicture(pic, { ...state, decals: 'plain' })
      click('#heading [data-do="markView"]')
      assert(!$('#heading').classList.contains('macro'))
      assert(!new URLSearchParams(win.location.search).has('detail'))
    }
    if (route.includes('stowed')) assert.equal(count(), 8)
    if (route.includes('effects=spread')) {
      assert.equal(count(), 3)
      assert.equal($('#value').textContent, '85%')
    }
    if (route.includes('out=accessories')) {
      assert.equal(count(), 366)
      assert.equal($('#camera span').textContent, '自由视角')
    }
    if (route.includes('out=saber')) assert.equal(count(), 364)
    if (route.includes('hidden=head')) assert.equal(count(), 320)
    if (route.includes('section=2')) assert.equal(count(), 2)
    if (route.includes('only')) assert.equal(count(), 1)
    if (route.includes('view=body')) assert.equal(count(), 23)
    if (route.includes('step=8')) assert(count() > 16 && count() < 60)
    if (route.includes('guide=2')) assert.equal($('#annotation').hidden, false)
    if (route.includes('rear')) assert.equal($('#camera span').textContent, '后视')
    dom.window.close()
    return
  }
  comparePicture(pic, defaults())
  const hand = $('#tools [data-do="pan"]')
  assert(!hand.classList.contains('on'))
  assert.equal(hand.getAttribute('aria-pressed'), 'false')
  op('pan')
  assert(hand.classList.contains('on') && $('#viewport').classList.contains('pan'))
  assert.equal(hand.getAttribute('aria-pressed'), 'true')
  op('pan')
  assert(!hand.classList.contains('on') && !$('#viewport').classList.contains('pan'))
  op('finish')
  assert($('#tools [data-do="finish"]').classList.contains('on'))
  click('#heading')
  assert(!$('#tools [data-do="finish"]').classList.contains('on') && $('#popup').hidden)
  if (width <= 840) {
    op('panel')
    assert(doc.body.classList.contains('drawer'))
    op('panel')
    assert(!doc.body.classList.contains('drawer'))
    op('full')
    assert(doc.body.classList.contains('immersive'))
    op('full')
    assert(!doc.body.classList.contains('immersive'))
  }
  assert.equal(count(), 363)
  if (width === 1270) {
    op('export')
    assert.equal(savedGLB.type, 'model/gltf-binary')
    assert.equal(savedGLB.size, fs.statSync('artifacts/MS-07B.glb').size)
    assert(filename.endsWith('363pcs.glb'))
  }
  assert.equal(doc.querySelectorAll('.group').length, 14)
  if (width > 840) save('desktop-viewport')
  else save('narrow-viewport')
  const chestY = 0.5 - (4.9 * 0.913) / Math.max(19.75, (20.9 * h) / w)
  pointer('down', 0.5, chestY)
  pointer('up', 0.5, chestY)
  assert.equal($('#info').hidden, false)
  op('unpick')
  pointer('down', 0.3, 0.55)
  pointer('move', 0.47, 0.57)
  pointer('up', 0.47, 0.57)
  assert.equal($('#camera span').textContent, '自由视角')
  render()
  assert(new URLSearchParams(win.location.search).has('orbit'))
  op('fit')
  pointer('down', 0.3, 0.4)
  pointer('down', 0.7, 0.4, 2)
  pointer('move', 0.75, 0.4, 2)
  pointer('up', 0.75, 0.4, 2)
  pointer('up', 0.3, 0.4)
  render()
  assert(new URLSearchParams(win.location.search).has('framing'))
  op('reset')
  for (let n of [50, 100, 0]) {
    input('#explode', String(n))
    render()
    assert.equal($('#value').textContent, n + '%')
    if (n === 100 && width > 840) save('exploded')
  }
  input('#query', 'C-7')
  assert.equal(doc.querySelectorAll('.piece').length, 1)
  click('.pickName')
  assert.match($('#info').textContent, /天线/)
  click('#info [data-do="remove"]')
  assert.match($('#info').textContent, /装回/)
  click('#info [data-do="remove"]')
  op('only')
  render()
  assert.equal(count(), 1)
  op('export')
  assert(savedGLB.size > 2000 && savedGLB.size < 25000 && filename.endsWith('1pcs.glb'))
  op('only')
  click('#info [data-do="visible"]')
  render()
  assert.equal(count(), 362)
  op('show')
  op('unpick')
  input('#query', 'c11')
  assert.equal(doc.querySelectorAll('.piece').length, 13)
  input('#query', 'J3')
  assert.equal(doc.querySelectorAll('.piece').length, 4)
  input('#query', '不存在')
  assert($('.blank'))
  op('clear')
  click('[data-group="head"] [data-do="focus"]')
  render()
  assert.equal(count(), 43)
  op('spread')
  render()
  op('entireOut')
  render()
  op('mount')
  op('reset')
  click('[data-mode="wire"]')
  render()
  click('[data-mode="frame"]')
  render()
  assert(count() < 200)
  click('[data-mode="solid"]')
  op('gear')
  render()
  assert.equal(count(), 307)
  op('gear')
  op('motion')
  click('[data-id="a"]')
  render()
  assert.equal(count(), 310)
  click('[data-id="b"]')
  input('[data-control="rodLength"]', '20')
  render()
  assert.equal(count(), 339)
  op('sword')
  render()
  assert.equal(count(), 340)
  input('[data-control="head"]', '28')
  input('[data-control="body"]', '100')
  input('[data-control="arm-l"]', '45')
  render()
  op('finish')
  click('[data-id="metal"]')
  click('[data-id="plain"]')
  render()
  op('reset')
  click('[data-tab="workflow"]')
  for (let n = 0; n < 8; n++) {
    click('[data-phase="' + n + '"]')
    click('[data-demo]')
    render()
    assert(count() > 0)
  }
  click('[data-phase="0"]')
  for (let n = 1; n < 8; n++) {
    assert(!$('#heading [data-do="next"]').disabled)
    click('#heading [data-do="next"]')
    assert.equal(new URLSearchParams(win.location.search).get('guide'), String(n + 1))
  }
  assert($('#heading [data-do="next"]').disabled)
  op('fit')
  assert.equal(new URLSearchParams(win.location.search).get('angle'), 'iso')
  click('[data-phase="3"]')
  for (let n = 0; n < 4; n++) {
    click('[data-section="' + n + '"]')
    render()
    assert.equal(count(), n === 3 ? 7 : 2)
  }
  click('[data-tab="steps"]')
  for (let n = 1; n <= 14; n++) {
    click('[data-step="' + n + '"]')
    render()
    assert(count() > 0)
  }
  click('[data-step="12"]')
  render()
  assert.equal(count(), 6)
  op('stepView')
  render()
  assert(count() > 300)
  op('reset')
  input('#query', '转印 A')
  assert.equal(doc.querySelectorAll('.piece').length, 1)
  click('.piece [data-do="pick"]')
  render()
  assert($('#info .inkSource').textContent.includes('A · B · C'))
  assert($('#info .inkSource a').href.endsWith('#page=10'))
  click('#info .infoMark [data-do="markView"]')
  render()
  assert($('#heading').classList.contains('macro'))
  op('reset')
  input('#query', '贴纸 P')
  assert.equal(doc.querySelectorAll('.piece').length, 4)
  op('reset')
  click('[data-group="shield"] [data-do="focus"]')
  render()
  assert.equal(count(), 6)
  op('stow')
  render()
  assert.equal(count(), 8)
  op('stow')
  render()
  assert.equal(count(), 6)
  click('#heading [data-do="markView"]')
  render()
  const params = () => new URLSearchParams(win.location.search)
  const decalState = { ...defaults(), marking: true, view: 'shield', yaw: 0, pitch: 0 }
  assert.equal(params().get('detail'), 'decal')
  assert.equal(params().get('view'), 'shield')
  assert.equal($('#camera span').textContent, '盾面正视')
  save('decal-' + width)
  comparePicture(pic, decalState)
  pointer('down', 0.52, 0.5)
  pointer('up', 0.52, 0.5)
  render()
  assert.equal(params().get('part'), 'shield-b5')
  comparePicture(pic, decalState)
  op('unpick')
  pointer('down', 0.35, 0.35)
  pointer('move', 0.5, 0.55)
  pointer('up', 0.5, 0.55)
  render()
  assert.equal($('#camera span').textContent, '自由视角')
  op('fit')
  render()
  comparePicture(pic, decalState)
  op('finish')
  click('[data-id="photo"]')
  click('#heading [data-demo="decals"]')
  render()
  assert.equal(params().get('decals'), 'plain')
  assert($('#popup').hidden)
  assert($('#heading').textContent.includes('显示贴花'))
  click('#heading [data-demo="decals"]')
  render()
  assert.equal(params().get('decals'), 'photo')
  input('#explode', '50')
  render()
  assert(!params().has('detail'))
  assert.equal(params().get('explode'), '50')
  op('finish')
  click('#popup [data-do="markView"]')
  render()
  assert.equal(params().get('detail'), 'decal')
  assert(!params().has('explode'))
  click('#heading [data-do="markView"]')
  render()
  assert.equal(count(), 6)
  assert(!params().has('detail'))
  op('reset')
  op('help')
  assert.equal($('#help').open, true)
  assert(
    [...doc.querySelectorAll('#help a')].every(
      (a) => a.href.startsWith('https://') && !a.href.includes('undefined'),
    ),
  )
  op('dialogclose')
  assert.equal(failed.length, 0)
  console.log(width + ' px, ' + (offline ? 'offline' : 'site') + ' DOM, interactions OK. Raster draws:', draw)
  if (height < 500) {
    op('reset')
    for (let g of kit.modules) {
      let selector = '[data-group="' + g.key + '"] [data-do="focus"]'
      click(selector)
      render()
      let base = count()
      op('spread')
      render()
      assert.equal(count(), base)
      op('spread')
      op('entireOut')
      render()
      assert.equal(count(), g.extra ? 366 : g.key === 'saber' ? 364 : 363, g.key)
      assert(win.location.search.includes('out=' + g.key))
      click(selector)
      assert.match($('#heading').textContent, /装回分组/)
      op('entireOut')
      render()
      assert(!win.location.search.includes('out='))
      console.log('Detached and remounted', g.key, 'visible in close-up', base)
      op('mount')
      op('reset')
    }
  }
  win.close()
}
domTest('', 1270, 790)
domTest('', 390, 844, true)
domTest('', 812, 375, true)
for (let r of [
  '?part=head-c7&only=1',
  '?view=rear',
  '?effects=spread',
  '?out=accessories&orbit=0.88,0.17&framing=1.32,0.09,-0.07',
  '?out=saber',
  '?hidden=head',
  '?view=shield&stowed=1',
  '?view=shield&detail=decal',
  '?guide=7&detail=decal',
  '?guide=4&section=2',
  '?view=body&angle=side&motion=50',
  '?step=8',
  '?guide=2',
  '?decals=plain&engine=software',
])
  domTest(r, 770, 650)
