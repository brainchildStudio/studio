// 배치(layout.js)를 3D 로 그린다. 사람, 소품, 큰 숫자가 모두 한 번에 그려지고(BatchedMesh) 땅만 따로다.
// 움직일 때만 그린다. 좌표는 Blender 와 같이 z 가 위, 인형은 -y(보는 사람 쪽)를 본다.
import { WebGLRenderer, Scene, PerspectiveCamera, BatchedMesh, Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial, DirectionalLight, HemisphereLight, NeutralToneMapping, PCFShadowMap, Matrix4, Quaternion, Vector3, Color } from './vendor/three.js'
import { STAGE, drop, slope } from './layout.js'

const Z = new Vector3(0, 0, 1), X = new Vector3(1, 0, 0), V1 = new Vector3(1, 1, 1), rad = (d) => d * Math.PI / 180, turn = (axis, d) => new Quaternion().setFromAxisAngle(axis, rad(d))
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, clamp = (t) => Math.min(1, Math.max(0, t)), mix = (a, b, t) => a + (b - a) * t
const SIZE = Array.from({ length: 101 }, (_, i) => 0.86 + 0.24 * ((i * 61 + 17) % 100) / 100)      // 키는 사람마다 다르고 그 사람은 늘 같은 키

/** stages 는 카메라와 땅의 값, head 는 인형의 수. 「생각」(think/)은 제 카메라로 101명까지 쓴다. L.num.lay 가 있으면 숫자를 세우지 않고 그 두께로 땅에 눕힌다 */
export async function open(canvas, meta, bin, { stages = STAGE, head = 100 } = {}) {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  gl.toneMapping = NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.info.autoReset = false
  const scene = new Scene(), camera = new PerspectiveCamera(); camera.up.set(0, 0, 1); camera.matrixAutoUpdate = false
  scene.add(new HemisphereLight('#f7f7fa', '#ecdcd4', 2.1))      // 시안의 배경광 0.52 x π
  const sun = new DirectionalLight('#fffaf4', 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4.4; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03
  const rim = new DirectionalLight('#ffffff', 0.4); rim.position.set(6, 7.5, 5); scene.add(sun, sun.target, rim)

  /* ---------- 모양 ---------- */
  const [nv, ni] = meta.n, pos = new Int16Array(bin, 0, nv * 3), idx = new Uint16Array(bin, nv * 6, ni), nor = new Int8Array(bin, nv * 6 + ni * 2, nv * 3), col = new Uint8Array(bin, nv * 9 + ni * 2, nv * 3)
  const clay = new MeshLambertMaterial({ vertexColors: true }), batch = new BatchedMesh(640, nv, ni, clay), GID = {}
  batch.frustumCulled = batch.perObjectFrustumCulled = batch.sortObjects = false; batch.castShadow = batch.receiveShadow = true; scene.add(batch)
  const four = (src, from, n, T, w) => { const a = new T(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = src[(from + i) * 3]; a[i * 4 + 1] = src[(from + i) * 3 + 1]; a[i * 4 + 2] = src[(from + i) * 3 + 2]; a[i * 4 + 3] = w } return new BufferAttribute(a, 4, true) }
  for (const [name, g] of Object.entries(meta.geo)) { const b = new BufferGeometry(); b.setAttribute('position', four(pos, g.v[0], g.v[1], Int16Array, 32767)); b.setAttribute('normal', four(nor, g.v[0], g.v[1], Int8Array, 0)); b.setAttribute('color', four(col, g.v[0], g.v[1], Uint8Array, 255)); b.setIndex(new BufferAttribute(idx.slice(g.i[0], g.i[0] + g.i[1]), 1)); GID[name] = batch.addGeometry(b) }
  const CORAL = new Color(...meta.coral), WHITE = new Color(1, 1, 1), tint = new Color(), M = new Matrix4(), S3 = new Vector3(), K = meta.scale
  const born = (geo, color = WHITE) => { const i = batch.addInstance(GID[geo]); batch.setColorAt(i, color); batch.setMatrixAt(i, M.makeScale(0, 0, 0)); return i }

  /* ---------- 땅 ---------- */
  const SOIL = { wide: '#cdcbcb', tall: '#ccc9c9' }, hills = {}      // 시안 두 장의 땅 색을 재서 맞춘 값
  function hill(mode) {
    if (hills[mode]) return hills[mode]; const S = stages[mode], nx = 88, ny = 88, x0 = -26, x1 = 26, y0 = -20, y1 = 26, P = new Float32Array((nx + 1) * (ny + 1) * 3), N = new Float32Array(P.length), I = []
    for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k += 3) { const x = mix(x0, x1, i / nx), y = mix(y0, y1, j / ny), [a, b] = slope(S, x, y), l = Math.hypot(a, b, 1); P[k] = x; P[k + 1] = y; P[k + 2] = -drop(S, x, y); N[k] = a / l; N[k + 1] = b / l; N[k + 2] = 1 / l; if (i < nx && j < ny) { const q = j * (nx + 1) + i; I.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1) } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setIndex(I); const m = new Mesh(g, new MeshLambertMaterial({ color: SOIL[mode], dithering: true })); m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return hills[mode] = m
  }

  /* ---------- 자리 → 위치와 방향 ---------- */
  const tilt = (S, x, y) => { const [a, b] = slope(S, x, y), l = Math.hypot(a, b, 1), n = new Vector3(a / l, b / l, 1 / l + 0.8).normalize(); return new Quaternion().setFromUnitVectors(Z, n) }
  function seat(S, o) {
    const base = o.up ? new Quaternion() : tilt(S, o.fx, o.fy), fr = base.clone().multiply(turn(Z, o.fa)), p = new Vector3(o.x, o.y, o.z).applyQuaternion(fr); p.x += o.fx; p.y += o.fy; p.z -= drop(S, o.fx, o.fy)
    const q = fr.multiply(o.q ? turn(Z, o.q[0]).multiply(turn(X, o.q[1])).multiply(turn(Z, o.q[2])) : turn(Z, o.yaw)); return { x: p.x, y: p.y, h: p.z + drop(S, p.x, p.y), q }
  }

  /* ---------- 지금 서 있는 모습. 도중에 바뀌면 여기서 다시 출발한다 ---------- */
  const people = Array.from({ length: head }, (_, i) => ({ i, id: born('stand'), carry: -1, x: 0, y: 0, h: 0, q: new Quaternion(), u: 1, c: 0, pose: 'stand', group: null }))
  const props = new Map(), digits = []; let S = stages.wide, mode = 'wide', first = true, clockAt = 0, until = 0, raf = 0, cam = null, onEnd = null, onFrame = null, cur = null, shut = false

  function assign(L, who) {      // 자리마다 사람을 정한다. 묶음은 자료가 정하고, 그 안에서는 가까운 자리로 간다
    const out = Array(head), used = new Set()
    for (const g of new Set(who)) {
      const slots = L.who.map((w, k) => [w, k]).filter(([w]) => w.g === g), mine = people.filter((p) => who[p.i] === g), E = []
      for (const [w, k] of slots) { w.at ??= seat(S, w); for (const p of mine) E.push([Math.hypot(p.x - w.at.x, p.y - w.at.y) + (p.group === g ? 0 : 3) + (p.pose === w.pose ? 0 : 0.05), p.i, k]) }
      E.sort((a, b) => a[0] - b[0]); for (const [, p, k] of E) if (out[p] === undefined && !used.has(k)) { out[p] = k; used.add(k) }
    }
    return out
  }

  /** 새 배치로 옮긴다. who[사람] = 묶음 id, still 이면 바로. 사람마다 맡은 자리 번호를 돌려준다 */
  function to(L, who, still, done) {
    const t0 = performance.now(), same = mode === L.mode; mode = L.mode; S = stages[mode]; for (const m in hills) hills[m].visible = m === mode; hill(mode).visible = true; if (!same) aim()
    still ||= first || !same; first = false; const slot = assign(L, who); let end = 0, rise = 380
    const text = L.num.D.map((d) => d.d + d.x.toFixed(2)).join() + L.num.y.toFixed(1), swap = !still && cur !== text, was = digits.find((d) => !d.go || d.go.to), fell = was ? was.up * was.deep : 0, deep = L.num.lay ? L.num.lay * 1.1 : L.num.h * 1.12, low = L.num.lay ? 0 : 0.9
    for (const p of people) {
      const w = L.who[slot[p.i]], a = w.at, c = w.g === L.hero ? 1 : 0, d = Math.hypot(a.x - p.x, a.y - p.y), walk = d > 0.35 || Math.abs(a.h - p.h) > 0.5, move = walk || d > 0.01 || p.pose !== w.pose || Math.abs(a.h - p.h) > 0.01 || p.u !== w.u || p.c !== c || Math.abs(p.q.dot(a.q)) < 0.9999
      p.group = w.g; p.has = w.has ?? null; const fall = swap && p.on && p.h > 0.05, ride = swap && w.up; p.on = !!w.up
      if (still || (!move && !fall && !ride)) { Object.assign(p, { x: a.x, y: a.y, h: a.h, u: w.u, c, pose: w.pose, go: null }); p.q.copy(a.q); put(p); continue }
      const wait = fall ? 420 : walk || L.wave ? (p.i * 37 % 100) / 100 * (L.wave ?? 260) : 0, dur = walk ? Math.min(1700, 560 + d * 105) : 420
      p.go = { t: t0 + wait, flat: !!was?.lay, dur, walk, d, x: p.x, y: p.y, h: fall ? 0 : p.h, q: p.q.clone(), u: p.u, c: p.c, pose: p.pose, X: a.x, Y: a.y, H: ride ? 0 : a.h, Q: a.q, fall: fall ? { t: t0, h: p.h, d: fell } : null, ride: ride ? { h: a.h, d: deep, t: 0, low } : null, U: w.u, C: c, P: w.pose, W: turn(Z, Math.atan2(a.x - p.x, -(a.y - p.y)) * 180 / Math.PI) }; end = Math.max(end, wait + dur); if (ride) rise = Math.max(rise, wait + dur)
    }
    for (const p of people) if (p.go?.ride) p.go.ride.t = t0 + rise      // 숫자는 위에 앉을 사람이 온 다음에 그 사람을 태우고 올라온다
    // 소품: 가까이 옮기면 밀려가고, 멀면 줄어들었다가 사람들이 닿을 즈음 새 자리에서 자란다
    const keep = new Set(), late = Math.max(200, end * 0.52)
    for (const o of L.props) {
      const a = o.at ??= seat(S, o); keep.add(o.key); let q = props.get(o.key); if (!q) props.set(o.key, q = { id: born(o.geo), s: 0, x: a.x, y: a.y, h: a.h, q: a.q.clone(), u: o.u, sx: o.sx })
      const far = Math.hypot(q.x - a.x, q.y - a.y) > 0.02 || Math.abs(q.q.dot(a.q)) < 0.9999 || q.sx !== o.sx || Math.abs(q.u - o.u) > 1e-3 || Math.abs(q.h - a.h) > 0.01
      if (still) { Object.assign(q, { s: 1, x: a.x, y: a.y, h: a.h, u: o.u, sx: o.sx, go: null }); q.q.copy(a.q); putProp(q) } else if (far && q.s === 1 && !q.go && Math.hypot(q.x - a.x, q.y - a.y) < 3.2) { q.go = { slide: t0 + 120, x: q.x, y: q.y, h: q.h, q: q.q.clone(), u: q.u, sx: q.sx, a, U: o.u, SX: o.sx }; end = Math.max(end, 120 + 760) } else if (far || q.s < 1) { q.go = { out: q.s > 0 ? t0 : null, s: q.s, in: t0 + late, a, u: o.u, sx: o.sx, far }; end = Math.max(end, late + 420) } else q.go = null
    }
    for (const [k, q] of props) if (!keep.has(k)) { if (still) { batch.deleteInstance(q.id); props.delete(k) } else q.go = { out: t0, s: q.s, in: null }; end = Math.max(end, still ? 0 : 260) }
    // 큰 숫자: 땅속으로 내려가고 새 숫자가 올라온다
    if (cur !== text || still) {
      cur = text; for (const d of digits) d.go = { t: t0, dur: 420, from: d.up, to: 0 }
      if (still) { for (const d of digits) batch.deleteInstance(d.id); digits.length = 0 }
      for (const [i, d] of L.num.D.entries()) { const n = { id: born('n' + d.d, CORAL), x: L.num.x + d.x, y: L.num.y, z: -drop(S, L.num.x, L.num.y), s: L.num.h, lay: L.num.lay, thick: meta.geo['n' + d.d].hi[1] * 2, deep, up: still ? 1 : 0, go: still ? null : { t: t0 + rise, dur: 640, from: 0, to: 1 } }; digits.push(n); putDigit(n) }
      if (!still) end = Math.max(end, rise + 640)
    }
    onEnd = done; until = t0 + end; clockAt = t0; if (still) { draw(); done?.() } else wake(); return slot
  }

  function put(p) {
    S3.setScalar(SIZE[p.i] * p.u * K); M.compose(P3.set(p.x, p.y, p.h - drop(S, p.x, p.y)), p.q, S3); batch.setMatrixAt(p.id, M); batch.setGeometryIdAt(p.id, GID[p.pose]); batch.setColorAt(p.id, tint.lerpColors(WHITE, CORAL, p.c))
    if (p.has && !p.go) { if (p.carry < 0) { p.carry = born(p.has); M.compose(P3, p.q, S3) } batch.setGeometryIdAt(p.carry, GID[p.has]); batch.setVisibleAt(p.carry, true); batch.setMatrixAt(p.carry, M) } else if (p.carry >= 0) batch.setVisibleAt(p.carry, false)
  }
  const P3 = new Vector3()
  function putProp(q) { const s = q.u * K * Math.max(q.s, 1e-4); S3.set(s * q.sx, s, s); batch.setMatrixAt(q.id, M.compose(P3.set(q.x, q.y, q.h - drop(S, q.x, q.y)), q.q, S3)) }
  const NOTURN = new Quaternion(), LAID = turn(X, -90)
  function putDigit(d) { const z = d.z - (1 - d.up) * d.deep; if (d.lay) M.compose(P3.set(d.x, d.y - d.s / 2, z + d.lay / 2), LAID, S3.set(d.s * K, d.lay / d.thick * K, d.s * K)); else M.compose(P3.set(d.x, d.y, z), NOTURN, S3.setScalar(d.s * K)); batch.setMatrixAt(d.id, M); batch.setVisibleAt(d.id, d.up > 0.002) }

  function step(t) {
    for (const p of people) {
      const g = p.go; if (!g) continue; if (g.fall && t < g.t) { const k = clamp((t - g.fall.t) / 420); p.h = Math.max(0, g.fall.h - g.fall.d * k * k); if (p.h < 0.9 && !g.flat) p.pose = 'stand'; put(p); continue }
      const k = clamp((t - g.t) / g.dur), e = ease(k); p.x = mix(g.x, g.X, e); p.y = mix(g.y, g.Y, e); p.u = mix(g.u, g.U, e); p.c = mix(g.c, g.C, clamp((k - 0.2) / 0.5))
      if (g.walk) {      // 일어나서, 가는 쪽을 보고 걸어가, 자리에서 자세를 잡는다
        const up = clamp(k / 0.16), sit = clamp((k - 0.84) / 0.16), hop = Math.abs(Math.sin(e * g.d * 5)) * 0.045
        p.h = g.h * (1 - ease(clamp(k / 0.45))) + g.H * ease(clamp((k - 0.5) / 0.5)) + (k > 0 && k < 1 ? hop : 0); p.q.copy(g.q).slerp(g.W, ease(up)); if (sit > 0) p.q.slerp(g.Q, ease(sit)); p.pose = k < 0.09 ? g.pose : k > 0.92 ? g.P : Math.floor(e * g.d * 1.7 + p.i) % 2 ? 'walk' : 'walk2'
      } else { p.h = mix(g.h, g.H, e); p.q.copy(g.q).slerp(g.Q, e); p.pose = k < 0.5 ? g.pose : g.P }
      if (k >= 1) { p.q.copy(g.Q); if (g.ride) { const j = clamp((t - g.ride.t) / 640); p.h = Math.max(0, g.ride.h - g.ride.d * (1 - j) ** 3); p.pose = p.h < g.ride.low ? 'stand' : g.P; if (j >= 1) p.go = null } else { p.go = null; p.h = g.H } } put(p)
    }
    for (const [key, q] of props) {
      const g = q.go; if (!g) continue
      if (g.slide) { const k = clamp((t - g.slide) / 760), e = ease(k); q.x = mix(g.x, g.a.x, e); q.y = mix(g.y, g.a.y, e); q.h = mix(g.h, g.a.h, e); q.q.copy(g.q).slerp(g.a.q, e); q.u = mix(g.u, g.U, e); q.sx = mix(g.sx, g.SX, e); if (k >= 1) q.go = null }
      else if (g.in === null) { q.s = g.s * (1 - ease(clamp((t - g.out) / 260))); if (t - g.out >= 260) { batch.deleteInstance(q.id); props.delete(key); continue } }
      else if (t < g.in) q.s = g.far && g.out ? g.s * (1 - ease(clamp((t - g.out) / 260))) : g.s
      else { if (g.far && !g.set) { q.x = g.a.x; q.y = g.a.y; q.h = g.a.h; q.q.copy(g.a.q); q.u = g.u; q.sx = g.sx; q.s = 0; g.set = true; g.s = 0 } const k = clamp((t - g.in) / 420); q.s = mix(g.s, 1, 1 - (1 - k) ** 3); if (k >= 1) q.go = null }
      putProp(q)
    }
    for (let i = digits.length - 1; i >= 0; i--) { const d = digits[i], g = d.go; if (!g) continue; const k = clamp((t - g.t) / g.dur); d.up = mix(g.from, g.to, g.to ? 1 - (1 - k) ** 3 : k * k); if (k >= 1) { d.go = null; if (!g.to) { batch.deleteInstance(d.id); digits.splice(i, 1); continue } } putDigit(d) }
  }

  /* ---------- 카메라와 크기 ---------- */
  function aim() {
    if (!cam) return; const { w, H: h, s, ox, oy } = cam, p = rad(S.pitch), m = Math.max(S.W, S.H), f = S.lens / 36 * m * s, cx = ox + s * (S.W / 2 - S.shift[0] * m), cy = oy + s * (S.H / 2 + S.shift[1] * m), n = 6, r = 100
    camera.position.set(S.look[0], S.look[1] - Math.cos(p) * S.dist, S.look[2] + Math.sin(p) * S.dist); camera.updateMatrix(); camera.updateMatrixWorld(true); camera.lookAt(...S.look); camera.updateMatrix(); camera.updateMatrixWorld(true)
    camera.projectionMatrix.makePerspective(-cx * n / f, (w - cx) * n / f, cy * n / f, -(h - cy) * n / f, n, r); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    const mid = mode === 'wide' ? [0, -3.4, -1.5] : [0, 4.6, -1], half = mode === 'wide' ? 10.4 : 11.6, c = sun.shadow.camera; sun.target.position.set(...mid); sun.position.set(mid[0] - 0.62 * 30, mid[1] - 0.42 * 30, mid[2] + 0.66 * 30); Object.assign(c, { left: -half, right: half, top: half * 0.92, bottom: -half * 0.92, near: 8, far: 52 }); c.updateProjectionMatrix()
  }
  /** v { w, H } 그림판 크기, s 는 시안 1점의 크기, ox·oy 는 시안 왼쪽 위가 놓이는 곳 */
  function fit(v, dpr) { cam = v; gl.setPixelRatio(Math.min(2, dpr)); gl.setSize(v.w, v.H, false); aim(); if (!first) draw() }

  const T = []; let last = 0
  function draw() { if (shut) return; gl.info.reset(); gl.shadowMap.needsUpdate = true; gl.render(scene, camera) }
  function frame(t) {
    raf = 0; if (document.hidden || shut) return; const now = performance.now(); if (last) { T.push(now - last); if (T.length > 240) T.shift() } last = now
    step(now); draw(); const cpu = performance.now() - now; onFrame?.(T, cpu)
    if (now < until) wake(); else { last = 0; const f = onEnd; onEnd = null; f?.() }
  }
  const wake = () => { raf ||= requestAnimationFrame(frame) }, hide = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0 } else if (until) wake() }, back = () => draw()
  document.addEventListener('visibilitychange', hide); canvas.addEventListener('webglcontextrestored', back)
  /** 탭을 떠날 때. 그리기를 멈추고 그래픽 메모리와 WebGL 화면을 돌려준다 */
  function close() { shut = true; cancelAnimationFrame(raf); raf = 0; onEnd = onFrame = null; document.removeEventListener('visibilitychange', hide); canvas.removeEventListener('webglcontextrestored', back); for (const h of Object.values(hills)) { h.geometry.dispose(); h.material.dispose() } batch.dispose(); clay.dispose(); sun.dispose(); rim.dispose(); gl.dispose(); gl.forceContextLoss() }
  return { to, fit, close, moving: () => raf !== 0, watch: (f) => { onFrame = f }, frames: T, info: () => ({ 그리기: gl.info.render.calls, 삼각형: gl.info.render.triangles, 여러번그리기: gl.extensions.has('WEBGL_multi_draw'), 화면: (() => { const g = gl.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '' })() }), people: () => people.map((p) => ({ i: p.i, g: p.group, x: p.x, y: p.y, u: p.u, c: p.c, h: p.h })) }
}
