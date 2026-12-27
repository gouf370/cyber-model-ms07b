import { C } from './form.js'
import { opacity, layer } from './camera.js'
const { min, max, floor, ceil, sqrt, pow, abs, round } = Math
const lut = new Map()
function colorMap(col, metal, light) {
  const pigment = col === C.transfer || col === C.yellow
  if (pigment) metal = false
  const key = col + '/' + metal + '/' + light
  if (lut.has(key)) return lut.get(key)
  if (lut.size > 140) lut.clear()
  const table = new Uint32Array(129 * 129)
  const r = col >> 16,
    g = (col >> 8) & 255,
    b = col & 255
  let reflective = [C.alu, C.steel, C.gun, C.gold].includes(col)
  let shine = pigment ? 0.214 : metal ? 1.6 : reflective ? 1.14 : 0.85
  const shineT = shine * (col === C.inset ? 0.25 : col === C.glass ? 2.7 : 1)
  const ang = (light * Math.PI) / 180,
    cl = Math.cos(ang),
    sl = Math.sin(ang)
  for (let i = 0; i <= 128; i++)
    for (let j = 0; j <= 128; j++) {
      let x = (i - 64) / 64,
        y = (j - 64) / 64,
        z = sqrt(max(0, 1 - x * x - y * y))
      const u = x * cl + y * sl,
        v = y * cl - x * sl
      let d = max(0, -u * 0.53 + v * 0.69 + z * 0.492)
      let f = max(0, u * 0.82 + v * 0.235 + z * 0.52)
      let rim = pow(max(0, 1 - z), 2)
      let exposure = 0.502 + d * 0.578 + v * 0.112 + f * 0.253
      if (metal)
        exposure = 0.35 + d * 0.57 + f * 0.32 + v * 0.096 + 0.22 * pow(0.5 + 0.5 * Math.cos(v * 10), 4)
      let l1 = max(0, -u * 0.31 + v * 0.405 + z * 0.86)
      let l2 = max(0, u * 0.78 + v * 0.286 + z * 0.556)
      let l3 = max(0, v * 0.854 - u * 0.436 + z * 0.284)
      let spec =
        shineT *
        (26 * pow(l1, 18) + 91 * pow(l1, 119) + 58 * pow(l2, 63) + 107 * pow(l3, 41) + 24 * pow(l2, 7))
      let glint = (0.4 + 0.6 * max(-0.5, v)) * rim * shineT
      if (col === C.pink || col === C.light) {
        exposure = 1.2
        spec += 24
      }
      if (col === C.orange) exposure += 0.18
      if (pigment) exposure = 0.343 + 0.705 * exposure
      const R = min(255, r * exposure + spec + glint * 69),
        G = min(255, g * exposure + spec * 1.04 + glint * 105 + 5 * f),
        B = min(255, b * exposure + spec * 1.08 + glint * 154 + 12 * f)
      table[i + j * 129] = 0xff000000 | ((B | 0) << 16) | ((G | 0) << 8) | R | 0
    }
  lut.set(key, table)
  return table
}
function shadeAO(depth, color, W, H, scale) {
  const rays = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0.7, 0.7],
    [0.7, -0.7],
    [-0.7, 0.7],
    [-0.7, -0.7],
  ]
  const r1 = max(2, round(scale * 0.074)),
    r2 = max(4, round(scale * 0.216)),
    r3 = max(6, round(scale * 0.474))
  const offsets = [r1, r2, r3].map((r) => rays.map(([x, y]) => round(x * r) + W * round(y * r)))
  const radii = [r1 / scale, r2 / scale, r3 / scale]
  for (let i = 0; i < W * H; i++) {
    const z = depth[i]
    if (z < -500) continue
    let ao = 0
    for (let j = 0; j < 3; j++) {
      let vs = offsets[j],
        r = radii[j]
      for (let k = 0; k < 8; k += 2) {
        let a = depth[i + vs[k]] - z,
          b = depth[i + vs[k + 1]] - z
        if (!(a > -r * 7 && a < r * 7)) a = 0
        if (!(b > -r * 7 && b < r * 7)) b = 0
        let d = (a + b) / r
        if (d > 0.08) ao += min(1, d * 0.73)
      }
    }
    if (ao > 0) {
      let v = color[i],
        t = max(0.48, 1 - ao * 0.052)
      color[i] =
        (v & 0xff000000) |
        (((v & 255) * t) | 0) |
        ((((v >> 8) & 255) * t) << 8) |
        ((((v >> 16) & 255) * t) << 16)
    }
  }
}
// Orthographic triangle rasterizer used by the offline renderer and the no-WebGL viewer.
export function raster(draws, s, c, fast = false) {
  const { W, H, cx, cy, scale } = c,
    N = W * H
  const pixels = new Uint8ClampedArray(N * 4),
    color = new Uint32Array(pixels.buffer)
  const zbuf = new Float32Array(N).fill(-1e4),
    ids = new Uint16Array(N),
    glass = []
  const level = layer(s),
    wire = s.mode === 'wire'
  let tmp = new Float32Array(30000)
  function mesh(m, p, a, op) {
    const A = m.positions,
      B = m.normals,
      I = m.indices
    const lit = colorMap(m.col, s.finish === 'metal', s.light || 0)
    const selected = s.part === p.key && !s.only && !s.marking
    if (tmp.length < A.length * 2) tmp = new Float32Array(A.length * 2)
    for (let h = 0, j = 0; h < A.length; h += 3, j += 6) {
      let x = A[h],
        y = A[h + 1],
        z = A[h + 2]
      tmp[j] = (a[0] * x + a[4] * y + a[8] * z + a[12]) * scale + cx
      tmp[j + 1] = cy - (a[1] * x + a[5] * y + a[9] * z + a[13]) * scale
      tmp[j + 2] = a[2] * x + a[6] * y + a[10] * z + a[14]
      x = B[h]
      y = B[h + 1]
      z = B[h + 2]
      tmp[j + 3] = a[0] * x + a[4] * y + a[8] * z
      tmp[j + 4] = a[1] * x + a[5] * y + a[9] * z
      tmp[j + 5] = a[2] * x + a[6] * y + a[10] * z
    }
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 6,
        b = I[i + 1] * 6,
        d = I[i + 2] * 6
      let x = tmp[a],
        y = tmp[a + 1],
        x1 = tmp[b],
        y1 = tmp[b + 1],
        x2 = tmp[d],
        y2 = tmp[d + 1]
      let x0 = max(0, ceil(min(x, x1, x2))),
        y0 = max(0, ceil(min(y, y1, y2))),
        xn = min(W - 1, floor(max(x, x1, x2))),
        yn = min(H - 1, floor(max(y, y1, y2)))
      if (x0 > xn || y0 > yn) continue
      x1 -= x
      y1 -= y
      x2 -= x
      y2 -= y
      let det = x1 * y2 - x2 * y1
      if (abs(det) < 1e-7) continue
      const uX = y2 / det,
        uY = -x2 / det,
        vX = -y1 / det,
        vY = x1 / det
      const du = 0.44 * (abs(uX) + abs(uY)),
        dv = 0.44 * (abs(vX) + abs(vY)),
        dt = 0.44 * (abs(uX + vX) + abs(uY + vY))
      for (let j = y0; j <= yn; j++) {
        let u = (x0 - x) * uX + (j - y) * uY,
          v = (x0 - x) * vX + (j - y) * vY
        for (let k = x0 + j * W, end = xn + j * W; k <= end; k++, u += uX, v += vX) {
          let t = 1 - u - v
          if (u < -0.000001 || v < -0.000001 || t < -0.000001) continue
          let z = t * tmp[a + 2] + u * tmp[b + 2] + v * tmp[d + 2]
          if (z < zbuf[k]) continue
          let nx = t * tmp[a + 3] + u * tmp[b + 3] + v * tmp[d + 3],
            ny = t * tmp[a + 4] + u * tmp[b + 4] + v * tmp[d + 4],
            nz = t * tmp[a + 5] + u * tmp[b + 5] + v * tmp[d + 5]
          let q = (nz < 0 ? -64 : 64) / sqrt(nx * nx + ny * ny + nz * nz + 0.000001)
          let col = lit[round(nx * q + 64) + round(ny * q + 64) * 129]
          if (wire) col = u < du || v < dv || t < dt ? 0xfff8be70 : 0xff3d2410
          if (selected && !wire)
            col =
              0xff000000 |
              ((col & 255) * 0.48 + 132) |
              ((((col >> 8) & 255) * 0.48 + 83) << 8) |
              ((((col >> 16) & 255) * 0.48 + 14) << 16)
          if (op < 1 && color[k] && !wire) {
            let b = color[k],
              a = 1 - op
            col =
              0xff000000 |
              ((col & 255) * op + (b & 255) * a) |
              ((((col >> 8) & 255) * op + ((b >> 8) & 255) * a) << 8) |
              ((((col >> 16) & 255) * op + ((b >> 16) & 255) * a) << 16)
          } else if (op < 1 && !wire) col = (col & 0xffffff) | ((max(0.47, op) * 255) << 24)
          zbuf[k] = z
          color[k] = col
          ids[k] = p.index + 1
        }
      }
    }
  }
  for (let { p, w } of draws) {
    let a = c.mat.clone().multiply(w).elements
    for (let m of p.surfaces)
      if (m.layer <= level) {
        const o = opacity(m.col)
        if (o < 1) glass.push([m, p, a, o])
        else mesh(m, p, a, 1)
      }
  }
  if (!fast && !wire) shadeAO(zbuf, color, W, H, scale)
  for (let entry of glass) mesh(...entry)
  return { pixels, ids, zbuf }
}
