import { T, V, PI, C, box, trans } from './form.js'
import { bounds } from './kit.js'
export const angles = {
  front: [0, 0],
  rear: [PI, 0],
  side: [PI / 2, 0],
  right: [-PI / 2, 0],
  top: [0, 1.57],
  bottom: [0, -1.57],
  iso: [0.38, 0.125],
}
export function fit(draws, s, W, H, force) {
  const yaw = s.yaw,
    pitch = s.pitch
  const a = new T.Matrix4().makeRotationX(pitch).multiply(new T.Matrix4().makeRotationY(-yaw))
  let b = new T.Box3()
  const full =
    s.view === 'all' &&
    !s.only &&
    !s.progress &&
    !s.explosion &&
    !s.sword &&
    !s.out.size &&
    !s.spread.size &&
    !s.kitExtras
  // In the transfer study the work plane belongs to B5. Remove the
  // forearm's roll so the printed baseline is horizontal. Subsequent orbit,
  // zoom and pan stay relative to that plane, including when the elbow moves.
  const sign = s.marking && s.view === 'shield' && !s.stowed && draws.find(({ p }) => p.key === 'shield-b5')
  let fixed = force || s.camera
  if (sign && !fixed) {
    const center = V([0, -1.246, 0.043]).applyMatrix4(sign.w)
    a.multiply(new T.Matrix4().extractRotation(sign.w).invert())
    fixed = { center: center.toArray(), size: [2.425, 3.093, 0.5] }
  }
  if (fixed) {
    b.setFromCenterAndSize(V(fixed.center), V(fixed.size))
  } else if (full && s.angle !== 'top' && s.angle !== 'bottom') {
    b.setFromCenterAndSize(V([0, 9.72, 0]), V([20.9, 19.75, 18]))
  } else {
    b = bounds(draws)
    if (b.isEmpty()) b.setFromCenterAndSize(V([0, 9, 0]), V([12, 18, 10]))
  }
  const center = b.getCenter(new T.Vector3()),
    dims = b.getSize(new T.Vector3())
  let k = W / H
  let size = Math.max(dims.y, dims.x / k)
  if (!fixed && full && s.angle !== 'top' && s.angle !== 'bottom') {
    // Keep a stable turntable center and allow for the rod passing below the feet in oblique views.
    const o = center.clone().applyMatrix4(a),
      b = new T.Box3(),
      mat = new T.Matrix4()
    let rX = s.equipment ? 0.5 * dims.x : 8.56,
      rY = 0.5 * dims.y
    for (const { p, w } of draws) {
      b.copy(p.box).applyMatrix4(mat.multiplyMatrices(a, w))
      rX = Math.max(rX, (b.max.x - o.x) * 0.945, (o.x - b.min.x) * 0.945)
      rY = Math.max(rY, (b.max.y - o.y) * 0.945, (o.y - b.min.y) * 0.945)
    }
    size = 2 * Math.max(rY, rX / k)
  }
  if (!fixed && (!full || s.angle === 'top' || s.angle === 'bottom')) {
    const pb = new T.Box3()
    for (const { p, w } of draws) pb.union(p.box.clone().applyMatrix4(a.clone().multiply(w)))
    if (!pb.isEmpty()) {
      const d = pb.getSize(new T.Vector3())
      size = Math.max(d.y, d.x / k, 0.1)
      center.copy(pb.getCenter(new T.Vector3()).applyMatrix4(a.clone().invert()))
    }
  }
  let scale = (H / size) * s.zoom * (s.fill || 0.913)
  a.multiply(trans(center.clone().negate().toArray()))
  const gutter = sign && k > 1.04 && k < 1.71 ? 0.051 : 0
  return { mat: a, scale, cx: W * (0.5 + gutter + s.dx), cy: H * (0.5 + s.dy), W, H, center }
}
export function project(c, v) {
  let a = V(v).applyMatrix4(c.mat)
  return [c.cx + c.scale * a.x, c.cy - c.scale * a.y, a.z]
}
export const layer = (s) => (s.decals === 'plain' ? 0 : s.decals === 'photo' ? 2 : 1)
export const opacity = (c) => (c === C.glass ? 0.115 : c === C.orange ? 0.83 : 1)
