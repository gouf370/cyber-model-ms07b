// Dry transfers are ink films. Tessellate the counters, then trim each
// triangle at the panel boundaries. No fonts, bitmaps or decal shaders required.
import { T, V, C, O, TAU, ink, local, at, put, range, cos, sin } from './form.js'

const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
function clip(loop, distance) {
  const out = []
  for (let i = 0; i < loop.length; i++) {
    const a = loop[i],
      b = loop[(i + 1) % loop.length]
    const u = distance(a),
      v = distance(b)
    if (u >= 0) out.push(a)
    if (u * v < 0) out.push(at(a, b, u / (u - v)))
  }
  return out
}
function split(loop, axis) {
  if (!loop.some((p) => p[axis] > 0) || !loop.some((p) => p[axis] < 0)) return [loop]
  return [1, -1].map((k) => clip(loop, (p) => k * p[axis]))
}

// The artwork uses absolute path coordinates with y down. Each command is
// explicit. Subpaths following the silhouette are holes, including the O.
function path(d, precision) {
  const tokens = d.match(/[MLCQZ]|-?(?:\d*\.)?\d+/g)
  let loops = [],
    pts,
    i = 0
  const read = () => [Number(tokens[i++]), Number(tokens[i++])]
  while (i < tokens.length) {
    const op = tokens[i++]
    if (op === 'M') {
      pts = [read()]
      loops.push(pts)
    } else if (op === 'L') pts.push(read())
    else if (op === 'C' || op === 'Q') {
      const chain = [pts.at(-1), read(), read()]
      if (op === 'C') chain.push(read())
      for (let j = 1; j <= precision; j++) {
        let points = chain
        while (points.length > 1) points = points.slice(1).map((b, k) => at(points[k], b, j / precision))
        pts.push(points[0])
      }
    } else if (op !== 'Z') throw Error('路径指令 ' + op)
  }
  return loops
}
const artCache = new Map()
function tessellate(loops) {
  const vec = loops.map((loop) => loop.map(([x, y]) => new T.Vector2(x, y)))
  const faces = T.ShapeUtils.triangulateShape(vec[0], vec.slice(1))
  const flat = vec.flat().map((p) => p.toArray())
  return faces.map((tri) => tri.map((i) => flat[i]))
}
function artwork(d, n) {
  const k = n + ' ' + d
  if (!artCache.has(k)) artCache.set(k, tessellate(path(d, n)))
  return artCache.get(k)
}

export function sheet(p, map = (x, y, z) => [x, y, z], options = {}) {
  const { folds = [], facets = null, lift = 0.0018, level = 1, precision = 7, flip = false } = options
  const drawings = new Map()
  function fill(col, tris, fn = (x, y) => [x, y], offset = 0) {
    const raw = drawings.get(col) || []
    drawings.set(col, raw)
    for (let tri of tris) {
      let q = tri.map((a) => fn(...a))
      if (flip) q = q.map(([x, y]) => [-x, y])
      if (cross(...q) < 0) q.reverse()
      function emit(poly, surface) {
        if (poly.length < 3) return
        const vs = poly.map(([x, y]) => surface(x, y, lift + offset))
        for (let k = 2; k < vs.length; k++) {
          if (cross(poly[0], poly[k - 1], poly[k]) < 1e-10) continue
          raw.push(...vs[0], ...vs[k - 1], ...vs[k])
        }
      }
      if (facets) {
        let x0 = Infinity,
          x1 = -Infinity,
          y0 = Infinity,
          y1 = -Infinity
        for (let [x, y] of q) {
          x0 = Math.min(x, x0)
          x1 = Math.max(x, x1)
          y0 = Math.min(y, y0)
          y1 = Math.max(y, y1)
        }
        for (const f of facets) {
          if (f.x1 < x0 || f.x0 > x1 || f.y1 < y0 || f.y0 > y1) continue
          let poly = q
          for (let k = 0; k < 3 && poly.length; k++)
            poly = clip(poly, (a) => cross(f.pts[k], f.pts[(k + 1) % 3], a))
          emit(poly, f.point)
        }
      } else {
        let all = [q]
        for (const axis of folds) all = all.flatMap((loop) => split(loop, axis))
        for (const poly of all) emit(poly, map)
      }
    }
  }
  return {
    draw: (col, d, x, y, sx, sy = sx, offset = 0, n = precision) =>
      fill(col, artwork(d, n), (a, b) => [x + a * sx, y - b * sy], offset),
    shape: (col, loop, holes = [], offset = 0) => fill(col, tessellate([loop, ...holes]), undefined, offset),
    rect: (col, x, y, w, h, offset = 0) =>
      fill(
        col,
        [
          [
            [-1, -1],
            [1, -1],
            [1, 1],
          ],
          [
            [-1, -1],
            [1, 1],
            [-1, 1],
          ],
        ],
        (a, b) => [x + a * w * 0.5, y + b * h * 0.5],
        offset,
      ),
    finish() {
      let count = 0
      for (const [col, verts] of drawings)
        if (verts.length) {
          const geom = new T.BufferGeometry()
          geom.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
          put(ink(p, level), col, geom)
          count += verts.length / 9
        }
      return count
    },
  }
}

// Project onto the actual triangles of the parent shell, in its local
// marking frame. Keeping the facet boundaries prevents sinking at grazes.
export function press(p, pos, rot = O, width = 0.5, height = 0.32, options = {}) {
  const q = local(p, pos, rot),
    m = q.form.clone().invert(),
    mirrored = m.determinant() < 0
  const { depth = 0.105, colors = null, level = 1, precision = 3, flip = mirrored } = options
  const facets = []
  for (const data of Object.values(p.surfaces)) {
    if (data.layer || (colors && !colors.includes(data.col))) continue
    const { indices, positions } = data,
      vertices = new Array(positions.length / 3)
    const v = new T.Vector3()
    function get(i) {
      return (vertices[i] ??= v
        .fromArray(positions, i * 3)
        .applyMatrix4(m)
        .toArray())
    }
    for (let i = 0; i < indices.length; i += 3) {
      let a = get(indices[i]),
        b = get(indices[i + 1]),
        c = get(indices[i + 2])
      if (mirrored) [b, c] = [c, b]
      const x0 = Math.min(a[0], b[0], c[0]),
        x1 = Math.max(a[0], b[0], c[0]),
        y0 = Math.min(a[1], b[1], c[1]),
        y1 = Math.max(a[1], b[1], c[1])
      if (
        x0 > width / 2 ||
        x1 < -width / 2 ||
        y0 > height / 2 ||
        y1 < -height / 2 ||
        Math.min(a[2], b[2], c[2]) > depth ||
        Math.max(a[2], b[2], c[2]) < -depth
      )
        continue
      let det = cross(a, b, c)
      if (det < 1e-9) continue
      const dx = ((b[2] - a[2]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[2] - a[2])) / det
      const dy = ((c[2] - a[2]) * (b[0] - a[0]) - (c[0] - a[0]) * (b[2] - a[2])) / det
      if (dx * dx + dy * dy > 3.0) continue
      const dz = a[2] - dx * a[0] - dy * a[1]
      if (Math.abs(dz) > depth + Math.abs(dx) * width * 0.5 + Math.abs(dy) * height * 0.5) continue
      facets.push({ x0, x1, y0, y1, pts: [a, b, c], point: (x, y, z) => [x, y, dz + dx * x + dy * y + z] })
    }
  }
  return sheet(q, undefined, { facets, flip, level, precision })
}

// Letterforms redrawn against transfer A. The generous counters, wide N,
// pointed Z and bracketed serifs are especially visible on the blue field.
// Units are hundredths of a capital height. The small line has its own spacing.
const roman = {
  Z: [
    98,
    'M4 0 L98 0 L98 4 L35 93 L53 93 C76 93 84 88 91 63 L97 63 L95 100 L0 100 L0 96 L63 7 L44 7 C24 7 16 10 9 36 L3 36 Z',
  ],
  E: [
    101,
    'M0 0 L96 0 L98 32 L92 32 C87 13 81 7 61 7 L47 7 L47 45 L51 45 C65 45 69 41 72 27 L77 27 L77 71 L72 71 C69 56 64 52 51 52 L47 52 L47 87 Q47 93 56 93 L65 93 C82 93 88 86 95 62 L101 62 L98 100 L0 100 L0 95 C14 94 16 92 16 82 L16 18 C16 8 14 6 0 5 Z',
  ],
  O: [
    118,
    'M59 -2 C95 -2 118 18 118 50 C118 82 95 102 59 102 C23 102 0 82 0 50 C0 18 23 -2 59 -2 Z M59 4 C39 4 33 22 33 50 C33 78 39 96 59 96 C79 96 85 78 85 50 C85 22 79 4 59 4 Z',
  ],
  N: [
    126,
    'M0 0 L44 0 L99 61 L99 24 C99 9 96 6 81 5 L81 0 L126 0 L126 5 C112 6 109 9 109 24 L109 101 L101 101 L27 22 L27 75 C27 90 31 94 46 95 L46 100 L0 100 L0 95 C13 94 17 90 17 75 L17 16 Q12 6 0 5 Z',
  ],
  P: [
    97,
    'M0 0 L52 0 C83 0 97 9 97 27 C97 46 81 56 53 56 L44 56 L44 82 C44 93 48 94 61 95 L61 100 L0 100 L0 95 Q14 95 14 84 L14 16 Q14 6 0 5 Z M44 7 L44 49 L50 49 C62 49 67 41 67 27 C67 13 61 7 50 7 Z',
  ],
  R: [
    108,
    'M0 0 L53 0 C81 0 96 7 96 26 C96 39 86 47 70 50 L94 85 Q100 95 108 95 L108 100 L70 100 L44 54 L44 82 C44 93 47 94 57 95 L57 100 L0 100 L0 95 Q14 95 14 84 L14 16 Q14 6 0 5 Z M44 7 L44 47 L49 47 C61 47 65 39 65 26 C65 11 59 7 49 7 Z',
  ],
  I: [
    60,
    'M0 0 L60 0 L60 5 Q45 5 45 16 L45 84 Q45 95 60 95 L60 100 L0 100 L0 95 Q15 95 15 84 L15 16 Q15 5 0 5 Z',
  ],
  C: [
    99,
    'M98 0 L98 36 L92 36 C86 16 75 5 60 5 C40 5 33 23 33 51 C33 80 41 95 61 95 C75 95 87 84 93 65 L99 65 L99 100 L94 100 Q89 93 83 96 Q74 102 55 102 C21 102 0 82 0 51 C0 19 22 -2 55 -2 Q72 -2 83 4 Q89 8 93 0 Z',
  ],
  A: [
    108,
    'M0 100 L0 95 Q10 94 17 78 L51 -2 L58 -2 L96 86 Q99 95 108 95 L108 100 L54 100 L54 95 Q68 95 64 85 L58 70 L28 70 L23 84 Q19 95 35 95 L35 100 Z M31 62 L55 62 L43 32 Z',
  ],
  L: [
    95,
    'M0 0 L63 0 L63 5 Q45 5 45 17 L45 84 Q45 93 55 93 L59 93 C78 93 84 78 89 60 L95 60 L92 100 L0 100 L0 95 Q15 95 15 84 L15 16 Q15 5 0 5 Z',
  ],
  T: [
    104,
    'M2 0 L102 0 L104 34 L98 34 Q92 7 67 7 L67 82 Q67 95 84 95 L84 100 L20 100 L20 95 Q37 95 37 82 L37 7 Q12 7 6 34 L0 34 Z',
  ],
  Y: [
    111,
    'M0 0 L58 0 L58 5 Q43 5 49 15 L69 48 L85 19 Q93 5 76 5 L76 0 L111 0 L111 5 Q102 5 95 17 L71 57 L71 83 Q71 95 87 95 L87 100 L24 100 L24 95 Q41 95 41 83 L41 60 L11 12 Q8 5 0 5 Z',
  ],
  F: [
    95,
    'M0 0 L93 0 L95 33 L89 33 C84 13 76 7 58 7 L45 7 L45 46 L50 46 Q67 46 69 27 L75 27 L75 72 L69 72 Q67 53 50 53 L45 53 L45 83 Q45 95 63 95 L63 100 L0 100 L0 95 Q15 95 15 83 L15 16 Q15 5 0 5 Z',
  ],
  ' ': [42, null],
}
// Condensed machine lettering of L, P and the small data labels.
const sans = {
  Z: [66, 'M1 0 L66 0 L66 16 L28 81 L66 81 L66 100 L0 100 L0 84 L38 19 L1 19 Z'],
  0: [
    67,
    'M0 26 Q0 -1 33 -1 Q67 -1 67 26 L67 74 Q67 101 33 101 Q0 101 0 74 Z M23 25 L23 75 Q23 83 33 83 Q44 83 44 75 L44 25 Q44 17 33 17 Q23 17 23 25 Z',
  ],
  1: [47, 'M0 14 Q18 13 22 0 L47 0 L47 100 L22 100 L22 32 L0 32 Z'],
  7: [65, 'M0 0 L65 0 L65 18 Q36 63 36 100 L11 100 Q16 58 40 20 L0 20 Z'],
  B: [
    70,
    'M0 0 L36 0 Q68 0 68 25 Q68 44 54 48 Q70 52 70 73 Q70 100 40 100 L0 100 Z M23 17 L23 40 L32 40 Q45 40 45 28 Q45 17 32 17 Z M23 57 L23 83 L34 83 Q47 83 47 70 Q47 57 34 57 Z',
  ],
  M: [88, 'M0 100 L0 0 L31 0 L44 63 L57 0 L88 0 L88 100 L68 100 L68 29 L54 100 L34 100 L20 29 L20 100 Z'],
  S: [
    65,
    'M63 31 L42 31 Q42 16 33 16 Q23 16 23 25 C23 40 65 42 65 70 Q65 101 32 101 Q0 101 0 69 L22 69 Q22 84 33 84 Q43 84 43 74 C43 58 1 57 1 28 Q1 -1 33 -1 Q63 -1 63 31 Z',
  ],
  '-': [35, 'M0 41 L35 41 L35 59 L0 59 Z'],
  G: [
    70,
    'M69 34 L47 34 Q47 16 35 16 Q23 16 23 31 L23 69 Q23 84 35 84 Q47 84 47 65 L35 65 L35 49 L69 49 L69 100 L54 100 L51 93 Q46 101 29 101 Q0 101 0 67 L0 32 Q0 -1 34 -1 Q69 -1 69 34 Z',
  ],
  U: [68, 'M0 0 L23 0 L23 72 Q23 84 34 84 Q45 84 45 72 L45 0 L68 0 L68 72 Q68 101 34 101 Q0 101 0 72 Z'],
  F: [57, 'M0 0 L57 0 L57 19 L23 19 L23 42 L51 42 L51 61 L23 61 L23 100 L0 100 Z'],
  A: [76, 'M0 100 L23 0 L53 0 L76 100 L52 100 L49 81 L27 81 L23 100 Z M30 63 L46 63 L38 18 Z'],
  T: [62, 'M0 0 L62 0 L62 19 L42 19 L42 100 L20 100 L20 19 L0 19 Z'],
  I: [22, 'M0 0 L22 0 L22 100 L0 100 Z'],
  N: [71, 'M0 100 L0 0 L25 0 L51 65 L51 0 L71 0 L71 100 L46 100 L20 35 L20 100 Z'],
  C: [
    68,
    'M68 34 L46 34 Q46 16 35 16 Q23 16 23 31 L23 69 Q23 84 35 84 Q46 84 46 66 L68 66 Q68 101 34 101 Q0 101 0 68 L0 32 Q0 -1 34 -1 Q68 -1 68 34 Z',
  ],
  E: [57, 'M0 0 L57 0 L57 18 L22 18 L22 40 L51 40 L51 58 L22 58 L22 82 L57 82 L57 100 L0 100 Z'],
  L: [55, 'M0 0 L22 0 L22 81 L55 81 L55 100 L0 100 Z'],
  K: [74, 'M0 100 L0 0 L22 0 L22 41 L47 0 L72 0 L45 42 L74 100 L48 100 L30 60 L22 72 L22 100 Z'],
  P: [
    66,
    'M0 100 L0 0 L35 0 Q66 0 66 31 Q66 62 35 62 L23 62 L23 100 Z M23 18 L23 45 L31 45 Q43 45 43 31 Q43 18 31 18 Z',
  ],
  R: [
    70,
    'M0 100 L0 0 L35 0 Q66 0 66 29 Q66 49 52 54 L70 100 L46 100 L31 60 L23 60 L23 100 Z M23 18 L23 43 L31 43 Q43 43 43 30 Q43 18 31 18 Z',
  ],
  ' ': [32, null],
}
sans.O = sans['0']
export function label(
  art,
  text,
  x,
  top,
  w,
  h,
  col = C.transfer,
  { serif = false, gap = 10, offset = 0, n } = {},
) {
  const font = serif ? roman : sans
  const glyphs = [...text].map((ch) => font[ch])
  const span = glyphs.reduce((t, [width]) => t + width + gap, -gap)
  let cursor = x - w * 0.5
  for (const [width, d] of glyphs) {
    if (d) art.draw(col, d, cursor, top, w / span, h / 100, offset, n)
    cursor += (w * (width + gap)) / span
  }
}

// The two opposed lobes and lance are one print, with four transparent
// counters. Coordinates describe the right half only. The axial split
// coincides with the shield ridge and avoids an overlap at the lance.
const lance =
  'M0 0 L17 130 C96 132 160 161 211 205 L343 78 L253 250 ' +
  'Q301 317 308 399 L428 349 L268 559 ' +
  'C211 637 143 690 21 707 L21 730 Q159 718 284 610 ' +
  'C214 712 130 804 20 785 L19 849 L87 807 L0 1000 Z ' +
  'M20 178 Q111 195 164 251 Q59 325 30 452 L42 352 Z ' +
  'M24 516 Q104 377 196 316 C257 444 192 600 23 664 ' +
  'L24 620 L174 439 Q103 493 24 516 Z'
export function crest(art, x, top, w, h, col = C.yellow, offset = 0) {
  for (const s of [-1, 1]) art.draw(col, lance, x, top, (s * w) / 856, h / 1000, offset)
}
export function zeon(art, x, y, w, col = C.transfer, crestInk = C.yellow, large = false) {
  label(art, 'PRINCIPALITY OF', x, y, w * 0.894, w * 0.058, col, { serif: true, gap: 6, n: large ? 5 : 2 })
  label(art, 'ZEON', x, y - w * 0.124, w, w * 0.211, col, { serif: true, gap: 11, n: large ? 14 : 5 })
  crest(art, x, y - w * 0.302, w * 0.752, w * 0.854, crestInk, 0.00085)
}
// Compact line groups on B/C, the shoulders and individual servicing labels.
// The microprint is represented by line lengths only where photos cannot
// resolve the wording. The gaps do not stand in for legible headings.
export function service(art, x, y, w, col = C.transfer, offset = 0, variant = 0) {
  const rows =
    variant === 1
      ? [
          [0.13, 0.96],
          [0, 0.32, 0.38, 1],
          [0.04, 0.6, 0.66, 0.93],
        ]
      : variant === 2
        ? [
            [0, 0.65, 0.73, 1],
            [0.13, 0.49, 0.56, 1],
            [0, 0.2, 0.23, 0.86],
          ]
        : [
            [0, 0.47, 0.53, 1],
            [0.04, 0.21, 0.27, 0.98],
            [0, 0.76, 0.82, 1],
          ]
  for (let [i, row] of rows.entries())
    for (let k = 0; k < row.length; k += 2) {
      const a = row[k],
        b = row[k + 1]
      art.rect(
        col,
        x + ((a + b - 1) * w) / 2,
        y + (1 - i) * w * 0.102,
        (b - a) * w,
        (i === 0 ? 0.052 : 0.037) * w,
        offset,
      )
    }
}
export function warning(art, x, y, w, col = C.transfer, outline = true, offset = 0) {
  const hw = w * 0.5
  const outer = [
    [x - hw, y],
    [x + hw, y],
    [x, y - w * 0.78],
  ]
  const holes = outline
    ? [
        [
          [x - hw * 0.73, y - w * 0.072],
          [x + hw * 0.73, y - w * 0.072],
          [x, y - w * 0.64],
        ],
      ]
    : []
  art.shape(col, outer, holes, offset)
}
export function caution(art, x, y, w, col = C.transfer) {
  label(art, 'CAUTION', x, y, w, w * 0.16, col, { gap: 21, n: 2 })
  warning(art, x, y - w * 0.31, w * 0.83, col)
}
export function portBand(art, side, socket) {
  const polar = (a, r) => [side * cos(a) * r, socket + sin(a) * r]
  const arc = (r) => range(51).map((i) => polar(-0.864 + (1.279 * i) / 50, r))
  art.shape(C.transfer, [...arc(0.842), ...arc(0.915).reverse()])
  service(art, side * 0.985, socket - 0.691, 0.349, C.transfer, 0, side < 0 ? 2 : 0)
  service(art, side * 1.795, 0.114, 0.291, C.transfer, 0, side < 0 ? 1 : 2)
}
