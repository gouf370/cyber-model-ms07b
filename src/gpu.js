import { T, C } from './form.js'
import { opacity, layer } from './camera.js'
// This orthographic pass uses the same studio directions as the software renderer.
const vertex = `#version 300 es
precision highp float;
in vec3 position;
in vec3 normal;
uniform mat4 model;
uniform vec4 screen;
out vec3 N;
void main(){
  vec4 p=model*vec4(position,1.);
  gl_Position=vec4(p.xy*screen.xy+screen.zw,-p.z*.0125,1.);
  N=mat3(model)*normal;
}`
const fragment = `#version 300 es
precision highp float;
in vec3 N;
uniform vec4 base;
uniform vec4 param;
uniform int wire;
out vec4 outColor;
void main(){
 if(wire==1){outColor=vec4(.052,.12,.20,1.);return;}
 if(wire==2){outColor=param.z>0.?vec4(1.,.74,.22,1.):vec4(.423,.766,.992,1.);return;}
 vec3 n=normalize(N);
 if(n.z<0.)n=-n;
 float c=cos(param.w),s=sin(param.w);
 float u=n.x*c+n.y*s,v=n.y*c-n.x*s,z=n.z;
 float d=max(0.,-u*.53+v*.69+z*.492),f=max(0.,u*.82+v*.235+z*.52);
 float rim=(1.-z)*(1.-z);
 float exposure=.489+.594*d+.11*v+.249*f;
 if(param.y==1.)exposure=.35+d*.57+f*.32+v*.096+.22*pow(.5+.5*cos(v*10.),4.);
 float l1=max(0.,-u*.31+v*.405+z*.86);
 float l2=max(0.,u*.78+v*.286+z*.556);
 float l3=max(0.,v*.854-u*.436+z*.284);
 float spec=param.x*(26.*pow(l1,18.)+104.*pow(l1,119.)+57.*pow(l2,63.)+107.*pow(l3,41.)+24.*pow(l2,7.))/255.;
 float glint=(.40+.6*max(-.5,v))*rim*param.x;
 if(param.y==2.){exposure=1.28;spec+=.115;}
 else if(param.y==3.) exposure+=.19;
 else if(param.y==4.) exposure=.343+.705*exposure;
 vec3 tint=base.rgb*exposure+spec*vec3(1.,1.04,1.08)+glint*vec3(.27,.412,.604)+vec3(.0,.018,.05)*f;
 if(param.z>0.)tint=mix(tint,vec3(1.,.714,.207),.52+.33*rim);
 outColor=vec4(tint,base.a);
}`
const screenVS = `#version 300 es
void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(2.*q-1.,0.,1.);}`
const screenFS = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D tex;
uniform sampler2D dep;
uniform float scale;
uniform int fast;
out vec4 frag;
float depth(vec2 p){return (0.5-texture(dep,p).x)*160.;}
void main(){
 vec2 resolution=vec2(textureSize(tex,0));
 vec2 uv=gl_FragCoord.xy/resolution;
 vec4 t=texture(tex,uv);
 if(t.a<=.001||fast>0){frag=t;return;}
 float z=depth(uv),occ=0.;
 vec2 a=vec2(.979,.205);
 for(int i=0;i<6;i++){
  float r=max(1.6/scale,.056);
  for(int j=0;j<3;j++){
   vec2 delta=a*r*scale/resolution;
   float m=depth(uv+delta)-z,g=depth(uv-delta)-z;
   if(abs(m)>r*8.)m=0.;
   if(abs(g)>r*8.)g=0.;
   occ+=clamp((m+g)/r*.72-.07,0.,1.);
   r*=2.62;
  }
  a=mat2(.866,.5,-.5,.866)*a;
 }
 frag=vec4(t.rgb*max(.44,1.-.041*occ),t.a);
}`
export function gpu(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    preserveDrawingBuffer: true,
  })
  if (!gl) return null
  const program = (vs, fs) => {
    const p = gl.createProgram()
    for (const [kind, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const shader = gl.createShader(kind)
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(p, shader)
    }
    gl.bindAttribLocation(p, 0, 'position')
    gl.bindAttribLocation(p, 1, 'normal')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    return p
  }
  const scene = program(vertex, fragment),
    filter = program(screenVS, screenFS)
  const locations = (prog, keys) =>
    Object.fromEntries(keys.split(' ').map((k) => [k, gl.getUniformLocation(prog, k)]))
  const pass = locations(scene, 'model screen base param wire'),
    post = locations(filter, 'tex dep scale fast')
  const fbo = gl.createFramebuffer(),
    tex = gl.createTexture(),
    dep = gl.createTexture()
  let width = 0,
    height = 0
  function target(w, h) {
    if (w === width && h === height) return
    width = w
    height = h
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    for (const t of [tex, dep]) {
      gl.bindTexture(gl.TEXTURE_2D, t)
      const depth = t === dep
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        depth ? gl.DEPTH_COMPONENT24 : gl.RGBA8,
        w,
        h,
        0,
        depth ? gl.DEPTH_COMPONENT : gl.RGBA,
        depth ? gl.UNSIGNED_INT : gl.UNSIGNED_BYTE,
        null,
      )
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        depth ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        t,
        0,
      )
    }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Framebuffer')
  }
  const meshes = new WeakMap()
  function buffer(a, kind = gl.ARRAY_BUFFER) {
    let b = gl.createBuffer()
    gl.bindBuffer(kind, b)
    gl.bufferData(kind, a, gl.STATIC_DRAW)
    return b
  }
  function upload(m) {
    let v = gl.createVertexArray()
    gl.bindVertexArray(v)
    for (let i of [0, 1]) {
      buffer(i ? m.normals : m.positions)
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0)
    }
    let mesh = { v, index: buffer(m.indices, gl.ELEMENT_ARRAY_BUFFER) }
    gl.bindVertexArray(null)
    meshes.set(m, mesh)
    return mesh
  }
  return function draw(draws, s, c, fast = false) {
    const { W, H, scale, cx, cy } = c,
      wire = s.mode === 'wire',
      level = layer(s)
    target(W, H)
    gl.viewport(0, 0, W, H)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.disable(gl.BLEND)
    gl.enable(gl.DEPTH_TEST)
    gl.depthFunc(gl.LEQUAL)
    gl.depthMask(true)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(scene)
    gl.uniform4f(pass.screen, (scale * 2) / W, (scale * 2) / H, (cx * 2) / W - 1, 1 - (cy * 2) / H)
    const deferred = []
    function render(p, m, w, lines) {
      const b = meshes.get(m) || upload(m),
        col = m.col,
        pigment = col === C.transfer || col === C.yellow,
        metal = s.finish === 'metal' && !pigment
      let shine = pigment ? 0.214 : metal ? 1.64 : [C.alu, C.steel, C.gold, C.gun].includes(col) ? 1.17 : 0.88
      let special = pigment ? 4 : col === C.pink || col === C.light ? 2 : col === C.orange ? 3 : metal ? 1 : 0
      gl.uniform4f(pass.base, (col >> 16) / 255, ((col >> 8) & 255) / 255, (col & 255) / 255, opacity(col))
      gl.uniform4f(
        pass.param,
        shine * (col === C.inset ? 0.18 : col === C.glass ? 2.5 : 1),
        special,
        +(p.key === s.part && !s.only && !s.marking),
        (s.light * Math.PI) / 180,
      )
      gl.uniformMatrix4fv(pass.model, false, w.elements)
      gl.bindVertexArray(b.v)
      if (lines && !b.wire) {
        let I = m.indices,
          E = new Uint32Array(I.length * 2)
        for (let i = 0; i < I.length; i += 3)
          E.set([I[i], I[i + 1], I[i + 1], I[i + 2], I[i + 2], I[i]], i * 2)
        b.wire = buffer(E, gl.ELEMENT_ARRAY_BUFFER)
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lines ? b.wire : b.index)
      gl.drawElements(lines ? gl.LINES : gl.TRIANGLES, m.indices.length * (lines ? 2 : 1), gl.UNSIGNED_INT, 0)
    }
    gl.uniform1i(pass.wire, wire ? 1 : 0)
    if (wire) {
      gl.enable(gl.POLYGON_OFFSET_FILL)
      gl.polygonOffset(1, 1)
    }
    for (const { p, w } of draws) {
      let matrix = c.mat.clone().multiply(w)
      for (let m of p.surfaces)
        if (m.layer <= level) {
          if (wire || opacity(m.col) < 1) deferred.push([p, m, matrix, wire])
          if (wire || opacity(m.col) === 1) render(p, m, matrix, false)
        }
    }
    gl.disable(gl.POLYGON_OFFSET_FILL)
    if (wire) gl.uniform1i(pass.wire, 2)
    else {
      gl.enable(gl.BLEND)
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    }
    for (const x of deferred) render(...x)
    gl.bindVertexArray(null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.disable(gl.BLEND)
    gl.disable(gl.DEPTH_TEST)
    gl.useProgram(filter)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.uniform1i(post.tex, 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, dep)
    gl.uniform1i(post.dep, 1)
    gl.uniform1f(post.scale, scale)
    gl.uniform1i(post.fast, fast || wire ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
export function pick(draws, s, c, x, y) {
  const ray = new T.Ray(
    new T.Vector3((x - c.cx) / c.scale, (c.cy - y) / c.scale, 65),
    new T.Vector3(0, 0, -1),
  )
  const a = new T.Vector3(),
    b = a.clone(),
    d = a.clone(),
    tmp = a.clone()
  let near = 1e5,
    hit = null
  for (let { p, w } of draws) {
    const local = ray.clone().applyMatrix4(c.mat.clone().multiply(w).invert())
    if (!local.intersectsBox(p.box)) continue
    for (let m of p.surfaces)
      if (m.layer <= layer(s)) {
        const pos = m.positions,
          I = m.indices
        for (let i = 0; i < I.length; i += 3) {
          a.fromArray(pos, I[i] * 3)
          b.fromArray(pos, I[i + 1] * 3)
          d.fromArray(pos, I[i + 2] * 3)
          if (local.intersectTriangle(a, b, d, false, tmp)) {
            let dist = local.origin.distanceTo(tmp)
            if (dist < near) {
              near = dist
              hit = p
            }
          }
        }
      }
  }
  return hit
}
