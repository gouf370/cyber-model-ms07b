import { T, TAU, cos, sin, PI } from './form.js'
import { fit, project } from './camera.js'
import { transforms } from './kit.js'
import { raster } from './raster.js'
import { gpu, pick } from './gpu.js'
const $ = (id) => document.getElementById(id)
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
function floor(ctx, c, s, annotate) {
  const { scale: k, W, H } = c
  ctx.clearRect(0, 0, W, H)
  let full =
    s.view === 'all' && !s.only && !s.explosion && !s.progress && !s.out.size && !s.spread.size && !annotate
  if (!full || s.pitch < 0.013 || s.pitch > 1.5) return
  const [x, y] = project(c, [0, 0, 0])
  const radius = k * 8.7
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, sin(s.pitch))
  const r = k * 13
  const a = ctx.createRadialGradient(0, 0, 0.06 * r, 0, 0, r)
  a.addColorStop(0, '#354c6c46')
  a.addColorStop(0.6, '#2b405729')
  a.addColorStop(1, '#25334400')
  ctx.fillStyle = a
  ctx.fillRect(-r, -r, r * 2, r * 2)
  function circ(r, start, end, color, width) {
    ctx.beginPath()
    ctx.arc(0, 0, r, start, end)
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke()
  }
  let w = k * 0.025
  circ(radius, 0, TAU, '#95b7dc58', w * 1.35)
  circ(radius * 0.958, 0, TAU, '#95b7dc41', w)
  circ(radius * 0.685, 0, TAU, '#95b7dc38', w)
  for (let i = 0; i < 120; i++) {
    let angle = (i * TAU) / 120
    const major = i % 10 === 0
    let x = cos(angle) * radius,
      y = sin(angle) * radius,
      f = major ? 0.925 : 0.98
    ctx.beginPath()
    ctx.moveTo(x * f, y * f)
    ctx.lineTo(x * (major ? 1.048 : 1.01), y * (major ? 1.048 : 1.01))
    ctx.strokeStyle = major ? '#b8d5fa72' : '#b4d9f542'
    ctx.lineWidth = major ? w * 1.75 : w
    ctx.stroke()
  }
  for (let i = 0; i < 4; i++) circ(radius, (i * PI) / 2 + 0.06, (i * PI) / 2 + 0.29, '#d4e5fc81', w * 2.15)
  ctx.rotate(-s.yaw)
  for (let q of [-1, 1]) {
    ctx.save()
    ctx.translate(q * 3.09 * k, 0.35 * k)
    ctx.rotate(-q * 0.303)
    ctx.scale(1, 1.644)
    const sh = ctx.createRadialGradient(0, 0, 0.3 * k, 0, 0, 2.34 * k)
    sh.addColorStop(0, '#020612f4')
    sh.addColorStop(0.45, '#010408bd')
    sh.addColorStop(1, '#01040700')
    ctx.fillStyle = sh
    ctx.fillRect(-3 * k, -3 * k, 6 * k, 6 * k)
    ctx.restore()
  }
  ctx.restore()
}
function annotation(ctx, c, s, show) {
  if (!show) return
  const k = c.W / $('viewport').clientWidth
  ctx.save()
  ctx.font = '500 ' + 13 * k + 'px "Chakra", monospace'
  ctx.textBaseline = 'middle'
  const [x, y] = project(c, [0, 0, 0])
  const [, top] = project(c, [0, 19.4, 0])
  const step = c.scale
  const left = x - 6.32 * step
  ctx.lineWidth = k
  ctx.strokeStyle = '#f9bd58ca'
  ctx.fillStyle = '#ffc25b'
  ctx.beginPath()
  ctx.moveTo(left, top)
  ctx.lineTo(left, y)
  for (let h of [0, 6.47, 10.11, 12.71, 15.4, 17.79, 19.4]) {
    const cy = y - h * step
    ctx.moveTo(left - 5 * k, cy)
    ctx.lineTo(left + 5 * k, cy)
  }
  ctx.stroke()
  ctx.setLineDash([4 * k, 5 * k])
  ctx.strokeStyle = '#b2d8ff66'
  ctx.textAlign = 'left'
  for (let [h, label, w] of [
    [19.4, '天线尖', 0],
    [17.79, '头顶', 0],
    [15.4, '肩轴', 3.46],
    [12.71, '肘轴', 4.06],
    [10.11, '髋轴', 1.48],
    [6.47, '膝轴', 2.57],
    [1.87, '踝轴', 3.09],
    [0, '足底', 3.16],
  ]) {
    const cy = y - step * h
    ctx.beginPath()
    ctx.moveTo(left, cy)
    ctx.lineTo(x - w * step, cy)
    ctx.moveTo(x + w * step, cy)
    ctx.lineTo(x + 5.66 * step, cy)
    ctx.stroke()
    ctx.fillStyle = '#ffb848'
    ctx.beginPath()
    ctx.arc(x + w * step, cy, 2.9 * k, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#d6e3f2'
    ctx.fillText(label, x + 5.91 * step, cy)
  }
  ctx.restore()
}
function axes(c) {
  let lines = '',
    points = ''
  const center = 43
  let dirs = [
    [1, 0, 0, 'X', '#ef7279', 'side'],
    [0, 1, 0, 'Y', '#80dbad', 'top'],
    [0, 0, 1, 'Z', '#75aeff', 'front'],
  ]
  dirs = dirs
    .map(([x, y, z, t, col, a]) => {
      const q = new T.Vector3(x, y, z).transformDirection(c.mat)
      return { x: q.x * 29, y: -q.y * 29, z: q.z, t, col, a }
    })
    .sort((a, b) => a.z - b.z)
  for (let { x, y, t, col, a } of dirs) {
    lines +=
      '<path d="M' +
      (center - x) +
      ' ' +
      (center - y) +
      'L43 43" stroke="' +
      col +
      '" opacity=".43"/><circle cx="' +
      (43 - x) +
      '" cy="' +
      (43 - y) +
      '" r="3" fill="' +
      col +
      '" opacity=".43"/><path d="M43 43L' +
      (43 + x) +
      ' ' +
      (43 + y) +
      '" stroke="' +
      col +
      '" stroke-width="1.6"/>'
    points +=
      '<g transform="translate(' +
      (43 + x) +
      ' ' +
      (43 + y) +
      ')" data-angle="' +
      a +
      '"><circle r="9" fill="' +
      col +
      '"/><text y="3.6" fill="#101522">' +
      t +
      '</text></g>'
  }
  $('axis').innerHTML = lines + '<circle cx="43" cy="43" r="3" fill="#dde5f4"/>' + points
}
export function stage(kit, s, onSelect, onNav, options) {
  let canvas = $('object'),
    box = $('viewport'),
    ground = $('ground'),
    ctx = ground.getContext('2d')
  let current = [],
    camera = null,
    renderer,
    canvas2,
    software = options.software,
    busy = false
  function fallback() {
    if (!canvas2) {
      let el = canvas.cloneNode()
      canvas.replaceWith(el)
      canvas = el
      canvas2 = canvas.getContext('2d')
    }
    software = true
  }
  try {
    if (!software) renderer = gpu(canvas)
  } catch (e) {
    console.warn(e.message)
  }
  if (!renderer) fallback()
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    fallback()
    paint()
  })
  let raf = 0,
    idle = 0,
    fast = false
  function paint(quick = false) {
    let w = box.clientWidth,
      h = box.clientHeight
    if (!w || !h) return
    // Keep fine serifs and panel recesses legible after CSS downsampling.
    const close = s.marking || s.only || s.view !== 'all' || s.zoom > 1.6
    const factor = quick ? (software ? 0.69 : 1) : software ? (close ? 2.18 : 1.75) : close ? 2.8 : 2.32
    const limit = quick ? 1050000 : software ? 3450000 : 4420000
    let dpi = Math.min(factor, Math.sqrt(limit / (w * h)), 4050 / Math.max(w, h))
    if (s.mode === 'wire') dpi = Math.min(1.22, dpi)
    let W = Math.round(w * dpi),
      H = Math.round(h * dpi)
    for (let el of [canvas, ground]) {
      if (el.width !== W) el.width = W
      if (el.height !== H) el.height = H
    }
    current = transforms(kit, s)
    camera = fit(current, s, W, H)
    $('empty').hidden = !!current.length
    floor(ctx, camera, s, options.measure())
    if (!software) {
      try {
        renderer(current, s, camera, quick)
      } catch (e) {
        console.warn(e.message)
        fallback()
        canvas.width = W
        canvas.height = H
      }
    }
    if (software) {
      const { pixels } = raster(current, s, camera, quick)
      canvas2.putImageData(new ImageData(pixels, W, H), 0, 0)
    }
    let notes = $('annotation')
    if (options.measure()) {
      notes.width = W
      notes.height = H
      annotation(notes.getContext('2d'), camera, s, true)
    }
    notes.hidden = !options.measure()
    axes(camera)
    $('engine').textContent = software ? '软件渲染' : 'WebGL 2'
    $('visible').textContent = current.length
    if (!quick) options.settled?.()
  }
  function draw(quicker = false) {
    fast = quicker
    clearTimeout(idle)
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0
        paint(fast)
      })
    if (quicker) idle = setTimeout(() => draw(false), 165)
  }
  function zoom(f, px = 0, py = 0) {
    const before = s.zoom
    s.zoom = clamp(s.zoom * f, 0.26, 8)
    s.dx = px + ((s.dx - px) * s.zoom) / before
    s.dy = py + ((s.dy - py) * s.zoom) / before
    draw(true)
  }
  const active = new Map()
  const pts = (e) => [e.clientX, e.clientY]
  let start = 0,
    drag = false,
    two = false
  function distance() {
    let [[x, y], [a, b]] = [...active.values()]
    return Math.hypot(x - a, y - b)
  }
  box.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,a,input,aside')) return
    box.setPointerCapture(e.pointerId)
    active.set(e.pointerId, pts(e))
    if (active.size === 1) {
      start = pts(e)
      drag = false
      two = false
    } else {
      drag = true
      two = true
    }
    box.classList.add('grab')
  })
  box.addEventListener('pointermove', (e) => {
    if (!active.has(e.pointerId)) return
    const [px, py] = active.get(e.pointerId)
    const dx = e.clientX - px,
      dy = e.clientY - py
    if (!drag && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 4) return
    drag = true
    if (active.size > 1) {
      let prev = distance()
      active.set(e.pointerId, pts(e))
      zoom(distance() / Math.max(1, prev))
      s.dx += (dx / box.clientWidth) * 0.5
      s.dy += (dy / box.clientHeight) * 0.5
      return
    }
    active.set(e.pointerId, pts(e))
    if (e.buttons !== 1 || e.shiftKey || s.pan) {
      s.dx += dx / box.clientWidth
      s.dy += dy / box.clientHeight
    } else if (!two) {
      s.yaw -= dx * 0.009
      s.pitch = clamp(s.pitch + dy * 0.009, -PI * 0.499, PI * 0.499)
      s.angle = 'custom'
      onNav()
    }
    draw(true)
  })
  function up(e) {
    if (!active.delete(e.pointerId)) return
    if (!active.size) box.classList.remove('grab')
    if (e.type === 'pointerup' && !drag && !two && camera) {
      const r = box.getBoundingClientRect()
      const hit = pick(
        current,
        s,
        camera,
        ((e.clientX - r.left) / r.width) * camera.W,
        ((e.clientY - r.top) / r.height) * camera.H,
      )
      onSelect(hit)
    }
    draw()
  }
  for (let name of ['pointerup', 'pointercancel', 'lostpointercapture']) box.addEventListener(name, up)
  box.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      let r = box.getBoundingClientRect()
      zoom(
        Math.exp(-clamp(e.deltaY, -200, 200) * 0.00146),
        (e.clientX - r.left) / r.width - 0.5,
        (e.clientY - r.top) / r.height - 0.5,
      )
    },
    { passive: false },
  )
  box.addEventListener('contextmenu', (e) => e.preventDefault())
  new ResizeObserver(() => draw()).observe(box)
  return { draw, zoom, paint, engine: () => (software ? 'software' : 'webgl') }
}
