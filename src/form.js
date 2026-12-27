import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { T }
export const { sin, cos, PI, abs, sqrt, pow, atan2, hypot } = Math,
  TAU = 2 * PI
export const V = (a) => new T.Vector3(...a),
  X = [1, 0, 0],
  Y = [0, 1, 0],
  Z = [0, 0, 1],
  O = [0, 0, 0]
export const rad = (a) => (a * PI) / 180
export const at = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
export const range = (n) => Array.from({ length: n }, (_, i) => i)
export const add = (a, b) => a.map((x, i) => x + b[i]),
  mul = (a, s) => a.map((x) => x * s)
export const sub = (a, b) => add(a, mul(b, -1))
export const axis = (a, b) => V(sub(b, a)).normalize().toArray()
export const orth = (a, b) => V(a).cross(V(b)).normalize().toArray()
export const trans = (pos = O, rot = O, scale = [1, 1, 1]) =>
  new T.Matrix4().compose(
    V(pos),
    rot.isQuaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...rot)),
    V(scale),
  )
export const around = (p, axis, angle) =>
  trans(p)
    .multiply(new T.Matrix4().makeRotationAxis(V(axis).normalize(), angle))
    .multiply(trans(mul(p, -1)))
export const transform = (p, m) => V(p).applyMatrix4(m).toArray()
export const C = {
  blue: 0x2385e6,
  cobalt: 0x227bdf,
  trim: 0x1564bc,
  shadow: 0x0d376d,
  pale: 0x5caaff,
  navy: 0x1743ac,
  mid: 0x1954c4,
  edge: 0x112e70,
  deep: 0x102454,
  black: 0x202536,
  carbon: 0x292e39,
  inset: 0x0e1420,
  rubber: 0x323944,
  iron: 0x495568,
  steel: 0x6d7b8d,
  alu: 0xb8ccdb,
  pipe: 0x95a4b3,
  dark: 0x353f50,
  gun: 0x505968,
  silver: 0xddeefe,
  white: 0xf4fbff,
  gold: 0xffcf52,
  transfer: 0xfffefa,
  carrier: 0x254cac,
  yellow: 0xffce19,
  pink: 0xff367f,
  light: 0xffc3e4,
  orange: 0xff8b16,
  amber: 0xc64e05,
  glass: 0x728699,
  red: 0x993b57,
}
export const sid = (s) => (s > 0 ? '左' : '右'),
  hand = (s) => (s > 0 ? 'l' : 'r')
export const vec = (s, a) => [a[0] * s, a[1], a[2]]
export function put(p, col, geo, pos = O, rot = O, scale = [1, 1, 1], layer = 0) {
  const m = trans(pos, rot, scale)
  if (p.form) m.premultiply(p.form)
  geo.applyMatrix4(m)
  if (!geo.attributes.normal) geo.computeVertexNormals()
  const a = geo.attributes.position.array,
    b = geo.attributes.normal.array
  const k = col + '/' + (layer || p.ink || 0)
  const mesh = (p.surfaces[k] ??= {
    col,
    layer: layer || p.ink || 0,
    positions: [],
    normals: [],
    indices: [],
  })
  let start = mesh.positions.length / 3
  for (let i = 0; i < a.length; i++) {
    mesh.positions.push(a[i])
    mesh.normals.push(b[i])
  }
  const id = geo.index?.array,
    rev = m.determinant() < 0
  for (let i = 0; i < (id?.length || a.length / 3); i += 3) {
    const j = i + (rev ? 2 : 1),
      l = i + (rev ? 1 : 2)
    mesh.indices.push(start + (id ? id[i] : i), start + (id ? id[j] : j), start + (id ? id[l] : l))
  }
  return geo
}
export function local(p, pos, rot = O, scale = [1, 1, 1]) {
  const m = trans(pos, rot, scale)
  if (p.form) m.premultiply(p.form)
  return { ...p, form: m }
}
export const ink = (p, level = 1) => ({ ...p, ink: level })
export const box = (p, col, pos, size, r = 0, rot = O) =>
  put(
    p,
    col,
    r > 0
      ? new RoundedBoxGeometry(...size, 1, Math.min(r, Math.min(...size) * 0.49))
      : new T.BoxGeometry(...size),
    pos,
    rot,
  )
export function ball(p, col, pos, size, n = 20, rot = O) {
  return put(
    p,
    col,
    new T.SphereGeometry(1, n, Math.max(6, (n / 2) | 0)),
    pos,
    rot,
    typeof size == 'number' ? [size, size, size] : size,
  )
}
export const align = (d) => new T.Quaternion().setFromUnitVectors(V(Y), V(d).normalize())
export function cyl(p, col, pos, r, h, d = Y, rTop = r, n = 24) {
  return put(p, col, new T.CylinderGeometry(rTop, r, h, n), pos, align(d))
}
export function line(p, col, a, b, r, r2 = r, n = 12) {
  return cyl(p, col, at(a, b, 0.5), r, V(a).distanceTo(V(b)), axis(a, b), r2, n)
}
export function ring(p, col, pos, r, t, d = Z, n = 28) {
  return put(
    p,
    col,
    new T.TorusGeometry(r, t, 7, n),
    pos,
    new T.Quaternion().setFromUnitVectors(V(Z), V(d).normalize()),
  )
}
export function hole(p, pos, r, d = Z, col = C.gun, screw = false) {
  cyl(p, col, pos, r, 0.024, d, r * 0.89, 16)
  cyl(p, C.inset, add(pos, mul(d, 0.014)), r * 0.62, 0.013, d, r * 0.55, 16)
  if (screw) cyl(p, C.steel, add(pos, mul(d, 0.02)), r * 0.38, 0.012, d, r * 0.38, 6)
}
export function tube(p, col, points, r, segments = 30, n = 10) {
  const path = new T.CatmullRomCurve3(points.map(V))
  put(p, col, new T.TubeGeometry(path, segments, r, n, false))
  return path
}
function outline(points) {
  let s = new T.Shape()
  s.moveTo(...points[0])
  for (let a of points.slice(1)) s.lineTo(...a)
  s.closePath()
  return s
}
export function poly(p, col, points, depth, pos = O, rot = O, bevel = 0, holes = [], warp) {
  const shape = outline(points)
  shape.holes = holes.map((a) =>
    a.length == 3 && typeof a[0] == 'number'
      ? new T.Path().absarc(a[0], a[1], a[2], 0, TAU, false)
      : outline(a),
  )
  let geo = new T.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 22,
  })
  geo.translate(0, 0, -depth / 2)
  for (const axis of warp?.fold ? (warp.fold === true ? [1] : warp.fold) : []) {
    const a = geo.attributes.position,
      pts = []
    const point = (i) => [a.getX(i), a.getY(i), a.getZ(i)]
    for (let i = 0; i < a.count; i += 3) {
      const vs = [point(i), point(i + 1), point(i + 2)]
      if (!vs.some((q) => q[axis] > 0) || !vs.some((q) => q[axis] < 0)) {
        pts.push(...vs.flat())
        continue
      }
      for (const side of [-1, 1]) {
        const clipped = []
        for (let k = 0; k < 3; k++) {
          const b = vs[k],
            c = vs[(k + 1) % 3]
          if (side * b[axis] >= 0) clipped.push(b)
          if (b[axis] * c[axis] < 0) {
            const q = at(b, c, b[axis] / (b[axis] - c[axis]))
            q[axis] = 0
            clipped.push(q)
          }
        }
        for (let j = 1; j < clipped.length - 1; j++) pts.push(...clipped[0], ...clipped[j], ...clipped[j + 1])
      }
    }
    geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  }
  if (warp && warp.slope) {
    let pts = [],
      src = geo.attributes.position
    function divide(a, b, c, k) {
      if (!k) {
        pts.push(...a, ...b, ...c)
        return
      }
      let ab = at(a, b, 0.5),
        bc = at(b, c, 0.5),
        ca = at(c, a, 0.5)
      divide(a, ab, ca, k - 1)
      divide(ab, b, bc, k - 1)
      divide(ca, bc, c, k - 1)
      divide(ab, bc, ca, k - 1)
    }
    const pt = (i) => [src.getX(i), src.getY(i), src.getZ(i)]
    for (let i = 0; i < src.count; i += 3)
      divide(
        pt(i),
        pt(i + 1),
        pt(i + 2),
        i < geo.groups[0].count ||
          V(pt(i)).distanceTo(V(pt(i + 1))) > 0.52 ||
          V(pt(i)).distanceTo(V(pt(i + 2))) > 0.52 ||
          V(pt(i + 1)).distanceTo(V(pt(i + 2))) > 0.52
          ? 3
          : 1,
      )
    geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  }
  if (warp) {
    geo.computeVertexNormals()
    const a = geo.attributes.position
    for (let i = 0; i < a.count; i++) a.setXYZ(i, ...warp(a.getX(i), a.getY(i), a.getZ(i)))
    if (warp.slope) {
      const n = geo.attributes.normal
      for (let i = 0; i < n.count; i++) {
        const [ax, ay] = warp.slope(a.getX(i), a.getY(i))
        const v = V([n.getX(i) + ax * n.getZ(i), n.getY(i) + ay * n.getZ(i), n.getZ(i)]).normalize()
        n.setXYZ(i, v.x, v.y, v.z)
      }
    } else geo.computeVertexNormals()
  }
  return put(p, col, geo, pos, rot)
}
// Parametric surfaces. Position increases along u first, v second.
export function surface(p, col, nu, nv, fn, reverse = false, wrap = false, skipFace = null) {
  const g = new T.BufferGeometry(),
    a = [],
    idx = [],
    w = wrap ? nu : nu + 1
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i < w; i++) {
      a.push(...fn(i / nu, j / nv, i, j))
      if (j > 0 && i < nu && !skipFace?.(i, j - 1)) {
        let a = (j - 1) * w + i,
          b = (j - 1) * w + ((i + 1) % w),
          c = a + w,
          d = b + w
        if (reverse) idx.push(a, c, b, b, c, d)
        else idx.push(a, b, c, b, d, c)
      }
    }
  g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return put(p, col, g)
}
export const signed = (v, p = 1) => (abs(v) < 1e-12 ? 0 : Math.sign(v) * pow(abs(v), p))
// Each ring: y, half-width, half-depth, x, z, power. p=1 ellipse.
export function loft(
  p,
  col,
  rows,
  {
    n = 32,
    start = -PI,
    end = PI,
    cap = true,
    wall = 0,
    inside = col,
    modify,
    power = 1,
    close = true,
    creases = [],
  } = {},
) {
  const full = abs(end - start - TAU) < 0.0001
  function coord(u, j, w = 0) {
    const [y, xr, zr, x = 0, z = 0, k = power] = rows[j],
      a = start + (end - start) * u
    const shrink = Math.min(w, xr * 0.96, zr * 0.96)
    let q = [x + (xr - shrink) * signed(sin(a), k), y, z + (zr - shrink) * signed(cos(a), k)]
    return modify ? modify(q, a, j, u, w) : q
  }
  let h = rows.length - 1
  // Split normal streams only at real folds. All other rows share vertices.
  let startRow = 0
  for (const endRow of [...creases, h]) {
    if (endRow <= startRow || endRow > h) throw Error('剖面折线 ' + p.key)
    const nh = endRow - startRow
    surface(p, col, n, nh, (u, v, i, j) => coord(u, j + startRow), false, full)
    if (wall) surface(p, inside, n, nh, (u, v, i, j) => coord(u, j + startRow, wall), true, full)
    startRow = endRow
  }
  if (cap || wall)
    for (let j of [0, h]) {
      surface(
        p,
        col,
        n,
        1,
        (u, v) =>
          v ? (wall ? coord(u, j, wall) : [rows[j][3] || 0, rows[j][0], rows[j][4] || 0]) : coord(u, j),
        j == 0,
        full,
      )
    }
  if (wall && !full && close)
    for (let i of [0, 1]) surface(p, col, 1, h, (u, v, l, j) => coord(i, j, wall * u), !i)
}
export function sleeve(p, col, pos, outer, inner, len, dir = Y, n = 24) {
  const q = local(p, pos, align(dir))
  loft(
    q,
    col,
    [
      [-len / 2, outer, outer],
      [len / 2, outer, outer],
    ],
    { n, wall: outer - inner, inside: C.dark },
  )
}
export function band(p, col, path, r, steps = 12, n = 18) {
  const curve = new T.CatmullRomCurve3(path.map(V))
  const frames = curve.computeFrenetFrames(steps, false)
  surface(
    p,
    col,
    n,
    steps,
    (u, v, i, j) => {
      const rr = typeof r == 'function' ? r(v) : r
      return curve
        .getPointAt(v)
        .addScaledVector(frames.normals[j], cos(u * TAU) * rr)
        .addScaledVector(frames.binormals[j], sin(u * TAU) * rr)
        .toArray()
    },
    false,
    true,
  )
}
export function ribs(p, col, pos, size, num, axis = 1, gap = 0.5) {
  for (let i = 0; i < num; i++) {
    let a = [...pos],
      s = [...size]
    a[axis] += size[axis] * ((i + 0.5) / num - 0.5)
    s[axis] *= gap / num
    box(p, col, a, s)
  }
}
export function segmentChain(make, code, coreCode, points, n, r, dir, side, step) {
  const p = make('动力管芯', coreCode, dir, { side, step, inside: true })
  const path = tube(p, C.pipe, points, r * 0.653, n * 5, 18)
  // Each sleeve has its own bore, a narrow lead-in bevel and square lands.
  // Angle both ends to the path so adjacent ferrules follow tight bends.
  const frames = path.computeFrenetFrames(n * 100, false)
  for (let i = 0; i < n; i++) {
    const c = path.getPointAt((i + 0.5) / n).toArray()
    const q = make(
      '动力管套 ' + String(i + 1).padStart(2, '0'),
      code,
      add(dir, mul(sub(c, points[0]), 0.5)),
      {
        side,
        step,
        joint: '穿套于 ' + coreCode + '，第 ' + (i + 1) + ' / ' + n + ' 节',
      },
    )
    const t = step === 2 && i === 1 ? 10 : 5
    const profile = [
      [t, 0.9, C.cobalt],
      [t + 4, 0.979, C.blue],
      [t + 7, 1, C.blue],
      [50, 1, C.blue],
      [88, 1, C.blue],
      [91, 0.98, C.cobalt],
      [95, 0.919, C.trim],
      [95, 0.715, C.trim],
      [t, 0.715, C.cobalt],
    ]
    const rings = profile.map(([offset, radius, col]) => {
      const index = 100 * i + offset
      const center = path.getPointAt(index / (100 * n)),
        a = frames.normals[index],
        b = frames.binormals[index]
      return (u) =>
        center
          .clone()
          .addScaledVector(a, cos(u * TAU) * radius * r)
          .addScaledVector(b, sin(u * TAU) * radius * r)
          .toArray()
    })
    for (let k = 0; k < profile.length; k++)
      surface(q, profile[k][2], 24, 1, (u, v) => rings[(k + v) % rings.length](u), false, true)
  }
}
// Turned parts are described by a true radial cross-section. Each pair
// (radius, axial height) keeps a crisp boundary normal at shoulders and lips.
export function turned(p, pos, d, profile, n = 40, loop = true) {
  const q = local(p, pos, align(d))
  for (let i = 0; i < profile.length - (loop ? 0 : 1); i++) {
    const [r0, z0, col] = profile[i],
      [r1, z1] = profile[(i + 1) % profile.length]
    if (col == null) continue
    surface(
      q,
      col,
      n,
      1,
      (u, v) => {
        const r = v ? r1 : r0
        return [sin(u * TAU) * r, v ? z1 : z0, cos(u * TAU) * r]
      },
      false,
      true,
    )
  }
}
