// Static glTF 2.0. Each visible injection-molded part becomes a node with its own local origin.
// Convert centimeter modeling units to meters before writing both points and translations.
import { C, T, trans } from './form.js'
import { transforms } from './kit.js'
import { layer, opacity } from './camera.js'
export function exportModel(kit, s) {
  const visible = transforms(kit, s)
  if (!visible.length) return null
  const level = layer(s)
  const stateName = 'MS-07' + s.variant.toUpperCase() + ' Gouf Ver.2.0'
  const doc = {
    asset: {
      version: '2.0',
      generator: 'KIT LAB / 840',
      extras: {
        reference: 'https://manual.bandai-hobby.net/menus/detail/840',
        grade: 'MG',
        scale: '1/100',
        note: 'Visual approximation. Not designed for fabrication.',
      },
    },
    scene: 0,
    scenes: [{ name: stateName, nodes: [] }],
    nodes: [],
    meshes: [],
    buffers: [{ byteLength: 0 }],
    bufferViews: [],
    accessors: [],
    materials: [],
  }
  const chunks = [],
    mats = new Map()
  const linear = (x) => (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))
  function material(col, mark) {
    const name = Object.entries(C).find(([, v]) => col === v)?.[0] || col.toString(16)
    const id = (mark ? 'marking / ' : '') + name
    if (mats.has(id)) return mats.get(id)
    const rgb = [col >> 16, (col >> 8) & 255, col & 255].map((x) => linear(x / 255))
    const translucent = opacity(col) < 1
    const metal = [C.gold, C.alu, C.steel].includes(col)
    const alpha = col === C.glass ? 0.185 : opacity(col)
    const m = {
      name: id,
      doubleSided: true,
      pbrMetallicRoughness: {
        baseColorFactor: [...rgb, alpha],
        metallicFactor: translucent ? 0 : metal ? 0.58 : mark ? 0 : s.finish === 'metal' ? 0.46 : 0.055,
        roughnessFactor: translucent ? 0.17 : mark ? 0.46 : s.finish === 'metal' ? 0.27 : 0.385,
      },
    }
    if (translucent) m.alphaMode = 'BLEND'
    if (col === C.light || col === C.pink) m.emissiveFactor = rgb.map((x) => x * 0.396)
    const idx = doc.materials.push(m) - 1
    mats.set(id, idx)
    return idx
  }
  function accessor(array, attributes = {}) {
    const index = array instanceof Uint32Array
    const buf = doc.buffers[0]
    const view =
      doc.bufferViews.push({
        buffer: 0,
        byteOffset: buf.byteLength,
        byteLength: array.byteLength,
        target: index ? 34963 : 34962,
      }) - 1
    chunks.push(new Uint8Array(array.buffer, array.byteOffset, array.byteLength))
    buf.byteLength += array.byteLength
    return (
      doc.accessors.push({
        bufferView: view,
        componentType: index ? 5125 : 5126,
        count: index ? array.length : array.length / 3,
        type: index ? 'SCALAR' : 'VEC3',
        ...attributes,
      }) - 1
    )
  }
  function primitive(m, center) {
    const remap = new Int32Array(m.positions.length / 3).fill(-1)
    const points = [],
      indices = [],
      normals = []
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3(),
      n = new T.Vector3()
    const triangles = m.indices
    for (let j = 0; j < triangles.length; j += 3) {
      a.fromArray(m.positions, triangles[j] * 3)
      b.fromArray(m.positions, triangles[j + 1] * 3)
      c.fromArray(m.positions, triangles[j + 2] * 3)
      b.sub(a).cross(c.sub(a))
      if (b.lengthSq() < 1e-20) continue
      for (let k = 0; k < 3; k++) {
        const idx = triangles[j + k]
        if (remap[idx] === -1) {
          remap[idx] = points.length / 3
          for (let t = 0; t < 3; t++) points.push((m.positions[idx * 3 + t] - center[t]) * 0.01)
          n.fromArray(m.normals, idx * 3)
          if (n.lengthSq() < 1e-16) n.copy(b)
          n.normalize()
          normals.push(n.x, n.y, n.z)
        }
        indices.push(remap[idx])
      }
    }
    if (!indices.length) return null
    const pos = new Float32Array(points),
      bounds = new T.Box3().setFromArray(pos)
    return {
      attributes: {
        POSITION: accessor(pos, { min: bounds.min.toArray(), max: bounds.max.toArray() }),
        NORMAL: accessor(new Float32Array(normals)),
      },
      indices: accessor(new Uint32Array(indices)),
      material: material(m.col, m.layer > 0),
    }
  }
  function pose(matrix) {
    const pos = new T.Vector3(),
      q = new T.Quaternion(),
      scale = new T.Vector3()
    matrix.decompose(pos, q, scale)
    const trs = { translation: pos.multiplyScalar(0.01).toArray() }
    if (Math.abs(q.w) < 0.999999999999) trs.rotation = q.normalize().toArray()
    return trs
  }
  for (let group of kit.modules) {
    const children = visible.filter((x) => x.p.group === group.key)
    if (!children.length) continue
    const parent = group.mat,
      inv = parent.clone().invert()
    const root = { name: group.name + ' / ' + group.key, ...pose(parent), children: [] }
    doc.scenes[0].nodes.push(doc.nodes.push(root) - 1)
    for (let { p, w } of children) {
      const primitives = p.surfaces
        .filter((m) => m.layer <= level)
        .map((m) => primitive(m, p.center))
        .filter(Boolean)
      if (!primitives.length) continue
      const model = inv.clone().multiply(w).multiply(trans(p.center))
      const mesh = doc.meshes.push({ name: p.key, primitives }) - 1
      const node = {
        name: p.code + ' · ' + p.side + p.name + ' [' + p.key + ']',
        mesh,
        ...pose(model),
        extras: {
          key: p.key,
          runner: p.code,
          manualPage: p.print,
          assemblyStep: p.step,
          interface: p.joint,
          ...(level && p.transfer
            ? { transfer: p.transfer.ids.join(' / '), markingPage: 19, inscription: p.transfer.subject }
            : {}),
        },
      }
      root.children.push(doc.nodes.push(node) - 1)
    }
  }
  const json = new TextEncoder().encode(JSON.stringify(doc))
  const jsonLength = (json.length + 3) & ~3,
    binLength = doc.buffers[0].byteLength
  const bytes = new Uint8Array(28 + jsonLength + binLength),
    view = new DataView(bytes.buffer)
  const write = (i, n) => view.setUint32(i, n, true)
  write(0, 0x46546c67)
  write(4, 2)
  write(8, bytes.length)
  write(12, jsonLength)
  write(16, 0x4e4f534a)
  bytes.set(json, 20)
  bytes.fill(32, 20 + json.length, 20 + jsonLength)
  write(20 + jsonLength, binLength)
  write(24 + jsonLength, 0x004e4942)
  let offset = jsonLength + 28
  for (let chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.length
  }
  return { bytes, parts: doc.meshes.length, groups: doc.scenes[0].nodes.length }
}
