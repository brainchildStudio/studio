// 배치(layout.js)와 지구본(earth.js)을 3D 로 그린다. 조각 100개는 한 번에(BatchedMesh), 땅과 바다와 나라들은 하나씩이라 모두 네 번에 그린다. 움직일 때만 그린다
import { WebGLRenderer, Scene, PerspectiveCamera, BatchedMesh, Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial, DirectionalLight, HemisphereLight, NeutralToneMapping, VSMShadowMap, Matrix4, Quaternion, Vector3, Color } from '../vendor/three.js'
import { STAGE, drop, slope, tilt, ground, place, project, zoomOf } from './layout.js'
import { LANDS, ball, build } from './earth.js'
import { bead } from './bead.js'

export const COLOR = { most: '#d57f63', rest: '#97a4c4', sea: '#bcc4d1', live: '#f8f8f8', dull: '#d9dadf', here: '#4b5268', soil: { wide: '#d2cfce', tall: '#d0cdcc' } }
const HIGH = { live: 0.016, dull: 0.008, here: 0.034 }, rad = Math.PI / 180
const Z = new Vector3(0, 0, 1), mix = (a, b, t) => a + (b - a) * t, clamp = (t) => Math.min(1, Math.max(0, t)), ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, soft = (t) => t * t * (3 - 2 * t)

const geometry = (g) => { const b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(g.pos instanceof Float32Array ? g.pos : new Float32Array(g.pos), 3)); b.setAttribute('normal', new BufferAttribute(g.nor instanceof Float32Array ? g.nor : new Float32Array(g.nor), 3)); b.setIndex(new BufferAttribute(ArrayBuffer.isView(g.idx) ? g.idx : new Uint16Array(g.idx), 1)); return b }
function sphere(nx = 120, ny = 60) { const pos = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { pos.push(...ball(i / nx * 360, j / ny * 180 - 90)); if (i < nx && j < ny) { const q = j * (nx + 1) + i; idx.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1) } } return { pos, nor: pos, idx } }

export function open(canvas) {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); gl.toneMapping = NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = VSMShadowMap; gl.shadowMap.autoUpdate = false; gl.info.autoReset = false
  // 빛은 「닮은 나라」와 같다
  const scene = new Scene(), camera = new PerspectiveCamera(), sun = new DirectionalLight('#fffaf4', 3.2), rim = new DirectionalLight('#ffffff', 0.4); scene.add(new HemisphereLight('#f7f7fa', '#ecdcd4', 2.1), sun, sun.target, rim); rim.position.set(6, 7.5, 5); camera.up.set(0, 0, 1); camera.matrixAutoUpdate = false
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.blurSamples = 12; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03
  const B = geometry(bead()), clay = new MeshLambertMaterial(), batch = new BatchedMesh(100, B.attributes.position.count, B.index.count, clay), id = batch.addGeometry(B), hue = { most: new Color(COLOR.most), rest: new Color(COLOR.rest) }
  batch.frustumCulled = batch.perObjectFrustumCulled = batch.sortObjects = false; batch.castShadow = batch.receiveShadow = true; scene.add(batch)
  const bits = Array.from({ length: 100 }, (_, i) => ({ n: batch.addInstance(id), i, g: -1, x: 0, y: 0, h: 0, s: 0, q: new Quaternion(), c: new Color(COLOR.rest), go: null }))

  /* 지구본 */
  const G = build(), earth = geometry({ pos: new Float32Array(G.dir.length), nor: G.nor, idx: G.idx }), P = earth.attributes.position, skin = new BufferAttribute(new Float32Array(G.dir.length), 3), tone = { live: new Color(COLOR.live), dull: new Color(COLOR.dull), here: new Color(COLOR.here) }, C3 = new Color(); earth.setAttribute('color', skin)
  const land = new Mesh(earth, new MeshLambertMaterial({ vertexColors: true })), sea = new Mesh(geometry(sphere()), new MeshLambertMaterial({ color: COLOR.sea })), base = LANDS.map((l) => l.live ? 'live' : 'dull'), lit = LANDS.map(() => 0); for (const m of [sea, land]) { m.matrixAutoUpdate = false; m.frustumCulled = false; scene.add(m) }
  /** 나라 하나를 칠한다. k 는 고른 정도(0~1) */
  function paint(i, k, part = true) { const [a, b] = G.of[i], h = mix(HIGH[base[i]], HIGH.here, k); C3.copy(tone[base[i]]).lerp(tone.here, k); lit[i] = k; for (let v = a; v < b; v++) { const r = 1 + h * G.up[v]; P.setXYZ(v, G.dir[v * 3] * r, G.dir[v * 3 + 1] * r, G.dir[v * 3 + 2] * r); skin.setXYZ(v, C3.r, C3.g, C3.b) } for (const q of [P, skin]) { if (part) q.addUpdateRange(a * 3, (b - a) * 3); q.needsUpdate = true } }
  LANDS.forEach((_, i) => paint(i, 0, false)); for (const q of [P, skin]) q.onUpload(() => q.clearUpdateRanges())

  const hills = {}, S3 = new Vector3(), P3 = new Vector3(), M = new Matrix4(), R3 = new Matrix4(); let S = STAGE.wide, mode = null, cam = null, first = true, raf = 0, until = 0, onEnd = null, onFrame = null, onSpin = null, shut = false, dirty = true
  const eye = { lo: 128, la: 36, go: null }, marks = new Map(); let globe = { c: [0, 0, 0], r: 1 }, here = -1, dawn = 0

  function hill(m) {
    if (hills[m]) return hills[m]; const T = STAGE[m], nx = 88, ny = 88, x0 = -26, x1 = 26, y0 = -20, y1 = 14, pos = [], nor = [], idx = []
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = mix(x0, x1, i / nx), y = mix(y0, y1, j / ny), [a, b] = slope(T, x, y), l = Math.hypot(a, b, 1); pos.push(x, y, -drop(T, x, y)); nor.push(a / l, b / l, 1 / l); if (i < nx && j < ny) { const q = j * (nx + 1) + i; idx.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1) } }
    const h = new Mesh(geometry({ pos, nor, idx }), new MeshLambertMaterial({ color: COLOR.soil[m], dithering: true })); h.receiveShadow = true; h.frustumCulled = false; scene.add(h); return hills[m] = h
  }

  /* ---------- 조각 ---------- */
  const turn = (x, y, yaw) => new Quaternion().setFromUnitVectors(Z, P3.set(...tilt(S, x, y)[2])).multiply(new Quaternion().setFromAxisAngle(Z, yaw))
  const put = (p) => { batch.setMatrixAt(p.n, M.compose(P3.set(p.x, p.y, p.h - drop(S, p.x, p.y)), p.q, S3.setScalar(Math.max(1e-4, p.s)))); batch.setColorAt(p.n, p.c) }
  /** 조각마다 새 자리를 정한다. 같은 주제끼리 먼저, 가까운 자리부터 */
  function assign(slots) {
    const out = new Map(), used = new Set(), greedy = (ok) => { const E = []; for (const p of bits) if (!out.has(p)) slots.forEach((t, k) => { if (!used.has(k) && ok(p, t)) E.push([(p.x - t.x) ** 2 + (p.y - t.y) ** 2, p, k]) }); E.sort((a, b) => a[0] - b[0]); for (const [, p, k] of E) if (!out.has(p) && !used.has(k)) { out.set(p, slots[k]); used.add(k) } }
    greedy((p, t) => p.g === t.g); greedy(() => true); return out
  }
  /** 새 배치로 옮긴다. still 이면 바로. L 이 null 이면 자료가 없는 달이라 조각을 거둔다 */
  function to(L, m, still, done) {
    const t0 = performance.now(), same = mode === m; mode = m; S = STAGE[m]; for (const k in hills) hills[k].visible = k === m; hill(m).visible = true; if (!same) aim(); still ||= first || !same; first = false; dirty = true; let end = 0
    if (!L) for (const p of bits) { p.go = still ? null : { t: t0 + p.i * 37 % 100 * 1.6, dur: 420, x: p.x, y: p.y, X: p.x, Y: p.y, h: p.h, H: p.h, q: p.q.clone(), Q: p.q, s: p.s, S: 0, c: p.c.clone(), C: p.c.clone(), d: 0 }; if (still) p.s = 0; end = 600 }
    else for (const [p, t] of assign(L.tokens)) {
      const q = turn(t.x, t.y, t.yaw), C = hue[t.g === L.clusters[0].g ? 'most' : 'rest']; p.g = t.g
      if (still) { Object.assign(p, { x: t.x, y: t.y, h: 0, s: t.s, go: null }); p.q.copy(q); p.c.copy(C); continue }
      if (p.s < 0.01) { p.x = t.x; p.y = t.y; p.h = 0; p.q.copy(q); p.c.copy(C) }
      // 네모라 네 방향이 같다. 가장 적게 도는 쪽으로
      const quarter = new Quaternion().setFromAxisAngle(Z, Math.PI / 2); let best = q; for (let k = 0, r = q.clone(); k < 4; k++, r = r.clone().multiply(quarter)) if (Math.abs(r.dot(p.q)) > Math.abs(best.dot(p.q))) best = r
      const d = Math.hypot(t.x - p.x, t.y - p.y), wait = d > 0.4 ? p.i * 37 % 100 / 100 * 240 : 0, dur = d > 0.4 ? Math.min(1050, 620 + d * 60) : 520; end = Math.max(end, wait + dur)
      p.go = { t: t0 + wait, dur, x: p.x, y: p.y, h: p.h, X: t.x, Y: t.y, H: 0, q: p.q.clone(), Q: best, s: p.s, S: t.s, c: p.c.clone(), C, d }
    }
    bits.forEach(put); onEnd = done; until = still ? 0 : t0 + end; if (still) { draw(); onEnd = null; done?.() } else wake()
  }
  function step(t) {
    for (const p of bits) {
      const g = p.go; if (!g) continue; const k = clamp((t - g.t) / g.dur), e = ease(k)
      p.x = mix(g.x, g.X, e); p.y = mix(g.y, g.Y, e); p.s = mix(g.s, g.S, e); p.h = mix(g.h, g.H, e) + (g.d > 0.4 ? Math.sin(Math.PI * e) * Math.min(1.15, 0.3 + 0.1 * g.d) : 0); p.q.copy(g.q).slerp(g.Q, e); p.c.copy(g.c).lerp(g.C, e); if (k >= 1) p.go = null; put(p); dirty = true
    }
    if (eye.go) { const g = eye.go, e = ease(clamp((t - g.t) / g.dur)); eye.lo = mix(g.lo, g.LO, e); eye.la = mix(g.la, g.LA, e); if (e >= 1) eye.go = null; spin() }
    for (const [i, g] of marks) { const k = clamp((t - g.t) / g.dur); paint(i, mix(g.a, g.b, soft(k))); if (k >= 1) marks.delete(i) }
  }

  /* ---------- 지구본 돌리기 ---------- */
  /** 보는 곳(eye)이 앞으로 오고 북쪽이 위로 가게 */
  function spin() {
    const f = ball(eye.lo, eye.la), n = [-Math.sin(eye.la * rad) * Math.cos(eye.lo * rad), -Math.sin(eye.la * rad) * Math.sin(eye.lo * rad), Math.cos(eye.la * rad)], e = S.globe.face * rad, a = Math.atan2(globe.c[0], S.dist + globe.c[1]), F = [-Math.sin(a) * Math.cos(e), -Math.cos(a) * Math.cos(e), Math.sin(e)], U = [Math.sin(a) * Math.sin(e), Math.cos(a) * Math.sin(e), Math.cos(e)], x = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], A = [f, n, x(f, n)], D = [F, U, x(F, U)], r = globe.r, m = (i, j) => (D[0][i] * A[0][j] + D[1][i] * A[1][j] + D[2][i] * A[2][j]) * r
    R3.set(m(0, 0), m(0, 1), m(0, 2), globe.c[0], m(1, 0), m(1, 1), m(1, 2), globe.c[1], m(2, 0), m(2, 1), m(2, 2), globe.c[2], 0, 0, 0, 1); for (const q of [land, sea]) { q.matrix.copy(R3); q.matrixWorldNeedsUpdate = true } onSpin?.()
  }
  const norm = (d) => ((d + 180) % 360 + 360) % 360 - 180
  /** 그 자리가 앞에 오게 돌린다 */
  function face(lo, la, still) { const t = performance.now(), d = norm(lo - eye.lo), far = Math.hypot(d * Math.cos(la * rad), la - eye.la); if (still || far < 0.01) { eye.lo = lo; eye.la = la; eye.go = null; spin(); if (!first) draw(); return } const dur = Math.min(1400, 520 + far * 9); eye.go = { t, dur, lo: eye.lo, la: eye.la, LO: eye.lo + d, LA: la }; dawn = Math.max(dawn, t + dur); wake() }
  /** 손가락을 따라 돌린다. 화면 px 로 */
  function drag(dx, dy) { const r = zoomOf(S) * globe.r / S.dist * cam.s; eye.go = null; eye.lo = norm(eye.lo - dx / r / rad / Math.max(0.5, Math.cos(eye.la * rad))); eye.la = Math.min(66, Math.max(-42, eye.la + dy / r / rad)); spin(); dawn = Math.max(dawn, performance.now() + 30); wake() }
  function mark(i, still) { if (i === here) return; const t = performance.now(), dur = 420; for (const [k, b] of [[here, 0], [i, 1]]) if (k >= 0) { if (still) { marks.delete(k); paint(k, b) } else marks.set(k, { t, dur, a: lit[k], b }) } here = i; if (still) { if (!first) draw() } else { dawn = Math.max(dawn, t + dur); wake() } }
  /** 공 위의 자리가 시안 좌표로 어디인지. facing 은 카메라를 보는 정도(0 이면 가장자리) */
  function spot(lo, la, h = 0.02) { const v = P3.set(...ball(lo, la)).multiplyScalar(1 + h).applyMatrix4(R3), p = S.pitch * rad, d = [S.look[0] - v.x, S.look[1] - Math.cos(p) * S.dist - v.y, S.look[2] + Math.sin(p) * S.dist - v.z], n = [v.x - globe.c[0], v.y - globe.c[1], v.z - globe.c[2]], l = Math.hypot(...d) * Math.hypot(...n), [x, y] = project(S, v.x, v.y, v.z); return { x, y, facing: (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / l } }
  /** 시안 좌표의 한 점이 가리키는 위도와 경도. 지구본 밖이면 null */
  function under(px, py) { const m = Math.max(S.W, S.H), F = zoomOf(S), p = S.pitch * rad, a = (px - S.W / 2 + S.shift[0] * m) / F, b = (S.H / 2 + S.shift[1] * m - py) / F, d = [a, Math.cos(p) + b * Math.sin(p), b * Math.cos(p) - Math.sin(p)], o = [S.look[0] - globe.c[0], S.look[1] - Math.cos(p) * S.dist - globe.c[1], S.look[2] + Math.sin(p) * S.dist - globe.c[2]], A = d.reduce((s, v) => s + v * v, 0), H = d.reduce((s, v, i) => s + v * o[i], 0), q = H * H - A * (o.reduce((s, v) => s + v * v, 0) - globe.r ** 2); if (q < 0) return null; const t = (-H - Math.sqrt(q)) / A, v = P3.set(...o.map((c, i) => c + d[i] * t + globe.c[i])).applyMatrix4(M.copy(R3).invert()); return [Math.atan2(v.y, v.x) / rad, Math.asin(Math.max(-1, Math.min(1, v.z / v.length()))) / rad] }

  /* ---------- 카메라 ---------- */
  function aim() {
    if (!cam || !mode) return; const { w, H: h, s, ox, oy } = cam, p = S.pitch * rad, m = Math.max(S.W, S.H), f = zoomOf(S) * s, cx = ox + s * (S.W / 2 - S.shift[0] * m), cy = oy + s * (S.H / 2 + S.shift[1] * m), n = 6, r = 100
    camera.position.set(S.look[0], S.look[1] - Math.cos(p) * S.dist, S.look[2] + Math.sin(p) * S.dist); camera.updateMatrix(); camera.updateMatrixWorld(true); camera.lookAt(...S.look); camera.updateMatrix(); camera.updateMatrixWorld(true)
    camera.projectionMatrix.makePerspective(-cx * n / f, (w - cx) * n / f, cy * n / f, -(h - cy) * n / f, n, r); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    const g0 = S.globe; globe = { r: g0.r, c: place(S, ...g0.at, g0.deep) }; spin(); dirty = true
    // 그림자 카메라는 조각이 놓일 수 있는 땅만 덮는다
    const [a, b, c, d] = S.area, C = [[a, b + 60 * S.H / 900], [c, b + 60 * S.H / 900], [a, d], [c, d], [(a + c) / 2, b + 8], [(a + c) / 2, d]].map(([x, y]) => { const g = ground(S, x, y); return new Vector3(g[0], g[1], -drop(S, ...g)) }), mid = C.reduce((q, v) => q.add(v), new Vector3()).multiplyScalar(1 / C.length), o = sun.shadow.camera
    sun.target.position.copy(mid); sun.position.set(mid.x - 0.62 * 30, mid.y - 0.42 * 30, mid.z + 0.66 * 30); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); o.position.copy(sun.position); o.up.set(0, 0, 1); o.lookAt(mid); o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), Q = C.map((v) => v.clone().applyMatrix4(inv)), g = 1.4
    Object.assign(o, { left: Math.min(...Q.map((v) => v.x)) - g, right: Math.max(...Q.map((v) => v.x)) + g, bottom: Math.min(...Q.map((v) => v.y)) - g, top: Math.max(...Q.map((v) => v.y)) + g, near: 6, far: 54 }); o.updateProjectionMatrix()
  }
  function fit(v, dpr) { cam = v; gl.setPixelRatio(Math.min(2, dpr)); gl.setSize(v.w, v.H, false); if (mode !== v.mode) { mode = v.mode; S = STAGE[mode]; for (const k in hills) hills[k].visible = k === mode; hill(mode).visible = true } aim(); if (!first) draw() }

  /* ---------- 그리기 ---------- */
  const T = []; let last = 0
  // 지구본만 돌 때는 그림자를 다시 만들지 않는다
  function draw() { if (shut) return; gl.info.reset(); if (dirty) { gl.shadowMap.needsUpdate = true; dirty = false } gl.render(scene, camera) }
  function frame() {
    raf = 0; if (document.hidden || shut) return; const now = performance.now(); if (last) { T.push(now - last); if (T.length > 240) T.shift() } last = now
    step(now); draw(); onFrame?.(T, performance.now() - now); if (now >= until && onEnd) { const f = onEnd; onEnd = null; f() } if (now < until || now < dawn) wake(); else last = 0
  }
  const wake = () => { raf ||= requestAnimationFrame(frame) }, hide = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0 } else wake() }, back = () => { dirty = true; draw() }
  document.addEventListener('visibilitychange', hide); canvas.addEventListener('webglcontextrestored', back)
  function close() { shut = true; cancelAnimationFrame(raf); raf = 0; onEnd = onSpin = null; document.removeEventListener('visibilitychange', hide); canvas.removeEventListener('webglcontextrestored', back); for (const h of [...Object.values(hills), land, sea]) { h.geometry.dispose(); h.material.dispose() } batch.dispose(); B.dispose(); clay.dispose(); sun.dispose(); gl.dispose(); gl.forceContextLoss() }
  /** 검사용. 조각 100개가 실제 카메라에서 차지하는 네모(px)와 바닥의 네 귀 */
  const seen = () => bits.filter((p) => p.s > 0.01).map((p) => {
    const m = new Matrix4(), b = [1e9, 1e9, -1e9, -1e9], foot = []; batch.getMatrixAt(p.n, m)
    for (const [x, y] of [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]]) { P3.set(x, y, 0).applyMatrix4(m); foot.push([P3.x, P3.y]); for (const z of [0, 0.8]) { P3.set(x, y, z).applyMatrix4(m).project(camera); const u = (P3.x + 1) / 2 * cam.w, v = (1 - P3.y) / 2 * cam.H; b[0] = Math.min(b[0], u); b[1] = Math.min(b[1], v); b[2] = Math.max(b[2], u); b[3] = Math.max(b[3], v) } }
    return { g: p.g, x: p.x, y: p.y, b, foot, most: p.c.getHexString() === hue.most.getHexString() }
  })
  return { to, fit, close, face, drag, mark, spot, under, seen, eye, get here() { return LANDS[here]?.iso }, get stage() { return S }, get radius() { return zoomOf(S) * globe.r / Math.hypot(S.dist + globe.c[1], globe.c[2]) }, spun: (f) => { onSpin = f }, moving: () => raf !== 0, watch: (f) => { onFrame = f }, frames: T, info: () => { const g = gl.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return { 그리기: gl.info.render.calls, 삼각형: gl.info.render.triangles, 기하: gl.info.memory.geometries, 화면: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '' } } }
}
