// 배치(layout.js)를 3D 로 그린다. 토막 200개와 나라 조각을 한 번에(BatchedMesh), 땅은 따로. 움직일 때만 그린다
import { WebGLRenderer, Scene, PerspectiveCamera, BatchedMesh, Mesh, BufferGeometry, BufferAttribute, MeshLambertMaterial, DirectionalLight, HemisphereLight, NeutralToneMapping, VSMShadowMap, Matrix4, Quaternion, Vector3, Color } from '../vendor/three.js'
import { STAGE, drop, slope, tilt, ground } from './layout.js'
import { bead } from './land.js'

export const COLOR = { kr: '#d57f63', mate: '#97a4c4', land: { kr: '#f9e0d6', mate: '#d4e0f4' }, soil: { wide: '#d2cfce', tall: '#d0cdcc' } }
const Z = new Vector3(0, 0, 1), mix = (a, b, t) => a + (b - a) * t, clamp = (t) => Math.min(1, Math.max(0, t)), ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, soft = (t) => t * t * (3 - 2 * t)
const TIME = { open: 380, leave: 260, join: 460, apart: 0.24 }      // 짝 풀기, 떠나기, 다시 붙기(ms), 벌어지는 거리(토막 한 변의 배수)
const ROOM = { n: 8, v: 4096, i: 21600 }      // 나라 조각 자리. 지금 것 둘과 떠나는 것 여섯까지. 가장 큰 조각이 점 3584, 색인 19920

const geometry = (g) => { const b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(new Float32Array(g.pos), 3)); b.setAttribute('normal', new BufferAttribute(new Float32Array(g.nor), 3)); b.setIndex(new BufferAttribute(g.pos.length / 3 > 65535 ? new Uint32Array(g.idx) : new Uint16Array(g.idx), 1)); return b }
function lights(scene) {
  scene.add(new HemisphereLight('#f7f7fa', '#ecdcd4', 2.1)); const sun = new DirectionalLight('#fffaf4', 3.2), rim = new DirectionalLight('#ffffff', 0.4)
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.blurSamples = 12; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; rim.position.set(6, 7.5, 5); scene.add(sun, sun.target, rim); return sun
}
const renderer = (canvas) => { const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); gl.toneMapping = NeutralToneMapping; return gl }

export function open(canvas) {
  const gl = renderer(canvas); gl.shadowMap.enabled = true; gl.shadowMap.type = VSMShadowMap; gl.shadowMap.autoUpdate = false; gl.info.autoReset = false
  const scene = new Scene(), camera = new PerspectiveCamera(), sun = lights(scene); camera.up.set(0, 0, 1); camera.matrixAutoUpdate = false
  const B = geometry(bead()), clay = new MeshLambertMaterial(), batch = new BatchedMesh(200 + ROOM.n, B.attributes.position.count + ROOM.n * ROOM.v, B.index.count + ROOM.n * ROOM.i, clay), id = batch.addGeometry(B), hue = { kr: new Color(COLOR.kr), mate: new Color(COLOR.mate) }
  batch.frustumCulled = batch.perObjectFrustumCulled = batch.sortObjects = false; batch.castShadow = batch.receiveShadow = true; scene.add(batch)
  const bits = ['kr', 'mate'].flatMap((who) => Array.from({ length: 100 }, (_, i) => { const n = batch.addInstance(id); batch.setColorAt(n, hue[who]); return { n, i, who, g: -1, x: 0, y: 0, h: 0, q: new Quaternion(), go: null } }))
  const skin = { kr: new Color(COLOR.land.kr), mate: new Color(COLOR.land.mate) }, slabs = [], rooms = []
  const hills = {}, S3 = new Vector3(), P3 = new Vector3(), Q0 = new Quaternion(), M = new Matrix4(); let S = STAGE.wide, mode = null, size = 0.37, cam = null, first = true, raf = 0, until = 0, onEnd = null, onFrame = null, shut = false

  function hill(m) {
    if (hills[m]) return hills[m]; const T = STAGE[m], nx = 88, ny = 88, x0 = -26, x1 = 26, y0 = -20, y1 = 14, P = [], N = [], I = []
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = mix(x0, x1, i / nx), y = mix(y0, y1, j / ny), [a, b] = slope(T, x, y), l = Math.hypot(a, b, 1); P.push(x, y, -drop(T, x, y)); N.push(a / l, b / l, 1 / l); if (i < nx && j < ny) { const q = j * (nx + 1) + i; I.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1) } }
    const h = new Mesh(geometry({ pos: P, nor: N, idx: I }), new MeshLambertMaterial({ color: COLOR.soil[m], dithering: true })); h.receiveShadow = true; h.frustumCulled = false; scene.add(h); return hills[m] = h
  }
  const turn = (x, y, yaw) => new Quaternion().setFromUnitVectors(Z, P3.set(...tilt(S, x, y)[2])).multiply(new Quaternion().setFromAxisAngle(Z, yaw))
  const put = (p) => batch.setMatrixAt(p.n, M.compose(P3.set(p.x, p.y, p.h - drop(S, p.x, p.y)), p.q, S3.setScalar(size)))

  /** 토막마다 새 자리를 정한다. 같은 주제끼리 먼저, 가까운 자리부터 */
  function assign(who, slots) {
    const mine = bits.filter((p) => p.who === who), out = new Map(), used = new Set()
    const greedy = (ok) => { const E = []; for (const p of mine) if (!out.has(p)) slots.forEach((t, k) => { if (!used.has(k) && ok(p, t)) E.push([(p.x - t.x) ** 2 + (p.y - t.y) ** 2, p, k]) }); E.sort((a, b) => a[0] - b[0]); for (const [, p, k] of E) if (!out.has(p) && !used.has(k)) { out.set(p, slots[k]); used.add(k) } }
    greedy((p, t) => p.g === t.g); greedy(() => true); return out
  }

  /** 새 배치로 옮긴다. still 이면 바로. 짝을 살짝 벌리고, 새 자리로 옮기고, 마지막에 함께 붙는다 */
  function to(L, still, done) {
    const t0 = performance.now(), same = mode === L.mode, was = size; mode = L.mode; S = L.S; for (const m in hills) hills[m].visible = m === mode; hill(mode).visible = true; if (!same) aim(); still ||= first || !same; first = false; size = L.s
    let travel = 0; const plan = []
    for (const who of ['kr', 'mate']) for (const [p, t] of assign(who, L.tokens.filter((t) => t.who === who))) {
      const h = t.z + drop(S, t.x, t.y), q = turn(t.x, t.y, t.yaw); p.g = t.g; const from = p.dir ?? [0, 0]; p.dir = t.dir
      if (still) { Object.assign(p, { x: t.x, y: t.y, h, go: null }); p.q.copy(q); continue }
      // 네모라 네 방향이 같다. 가장 적게 도는 쪽으로
      const quarter = new Quaternion().setFromAxisAngle(Z, Math.PI / 2); let best = q; for (let k = 0, r = q.clone(); k < 4; k++, r = r.clone().multiply(quarter)) if (Math.abs(r.dot(p.q)) > Math.abs(best.dot(p.q))) best = r
      const d = Math.hypot(t.x - p.x, t.y - p.y), wait = d > 0.4 ? p.i * 37 % 100 / 100 * 240 : 0, dur = d > 0.4 ? Math.min(1050, 620 + d * 60) : 620; travel = Math.max(travel, wait + dur)
      plan.push([p, { x: p.x, y: p.y, h: p.h, q: p.q.clone(), X: t.x, Y: t.y, H: h, Q: best, from, to: t.dir, wait, dur, d }])
    }
    const land0 = TIME.leave + travel; for (const [p, g] of plan) p.go = Object.assign(g, { t: t0, land: land0 })
    for (const who of ['kr', 'mate']) {
      const N = L.L[who], old = slabs.find((s) => s.who === who && !s.out), o = N.isles[0].o
      if (old && old.key === N && !still) continue
      const keep = old && old.iso === N.iso && !still, m = room(geometry(N), skin[who])
      const e = { who, iso: N.iso, key: N, m, o, w: N.w, go: still ? null : keep ? { t: t0 + 200, dur: 760, slide: [old.o[0] - o[0], old.o[1] - o[1], old.o[2] - o[2]], k: old.w / N.w } : { t: t0 + 520, dur: 680, rise: 1 } }
      if (old) { if (still || keep) kill(old); else { old.out = true; old.go = { t: t0 + 120, dur: 560, rise: -1 } } } slabs.push(e); seat(e, still ? 1 : 0)
    }
    if (still) for (const s of slabs.filter((s) => s.out)) kill(s); bits.forEach(put); onEnd = done; until = still ? 0 : t0 + land0 + TIME.join; if (still) { draw(); done?.() } else wake()
  }
  /** 나라 조각 하나를 빈 자리에 넣는다. 빈 자리가 없으면 가장 먼저 떠나던 것을 치운다 */
  function room(g, color) {
    if (rooms.length < ROOM.n && rooms.every((r) => r.busy)) { const k = batch.addGeometry(g, ROOM.v, ROOM.i); rooms.push({ k, n: batch.addInstance(k), position: new Vector3(), scale: 1, visible: true, busy: false }) } else if (rooms.every((r) => r.busy)) kill(slabs.find((s) => s.out))
    const r = rooms.find((r) => !r.busy); batch.setGeometryAt(r.k, g); batch.setColorAt(r.n, color); return Object.assign(r, { busy: true, visible: true, scale: 1 })
  }
  const lay = (r) => { batch.setVisibleAt(r.n, r.busy && r.visible); batch.setMatrixAt(r.n, M.compose(r.position, Q0, S3.setScalar(r.scale))) }
  const kill = (s) => { s.m.busy = false; lay(s.m); slabs.splice(slabs.indexOf(s), 1) }
  function seat(s, k) { const g = s.go, r = s.m; if (!g) { r.position.set(0, 0, 0); r.scale = 1; r.visible = true } else if (g.slide) { const e = 1 - ease(k), z = mix(1, g.k, e); r.scale = z; r.position.set(...s.o.map((v, i) => v + g.slide[i] * e - v * z)) } else { r.position.set(0, 0, -1.15 * (g.rise > 0 ? 1 - ease(k) : ease(k))); r.visible = r.position.z > -1.14 } lay(r) }

  function step(t) {
    for (const p of bits) {
      const g = p.go; if (!g) continue; const u = t - g.t, k = clamp((u - TIME.leave - g.wait) / g.dur), e = ease(k), a = soft(clamp(u / TIME.open)) * (1 - e) * TIME.apart * size, b = e * (1 - soft(clamp((u - g.land) / TIME.join))) * TIME.apart * size
      p.x = mix(g.x, g.X, e) + g.from[0] * a + g.to[0] * b; p.y = mix(g.y, g.Y, e) + g.from[1] * a + g.to[1] * b; p.h = mix(g.h, g.H, e) + (g.d > 0.4 ? Math.sin(Math.PI * e) * Math.min(1.15, 0.3 + 0.1 * g.d) : 0); p.q.copy(g.q).slerp(g.Q, e); if (u >= g.land + TIME.join) { p.go = null; p.x = g.X; p.y = g.Y; p.h = g.H; p.q.copy(g.Q) } put(p)
    }
    for (const s of [...slabs]) { const g = s.go; if (!g) continue; const k = clamp((t - g.t) / g.dur); seat(s, k); if (k >= 1) { if (s.out) kill(s); else { s.go = null; seat(s, 1) } } }
  }

  function aim() {
    if (!cam || !mode) return; const { w, H: h, s, ox, oy } = cam, p = S.pitch * Math.PI / 180, m = Math.max(S.W, S.H), f = S.lens / 36 * m * s, cx = ox + s * (S.W / 2 - S.shift[0] * m), cy = oy + s * (S.H / 2 + S.shift[1] * m), n = 6, r = 100
    camera.position.set(S.look[0], S.look[1] - Math.cos(p) * S.dist, S.look[2] + Math.sin(p) * S.dist); camera.updateMatrix(); camera.updateMatrixWorld(true); camera.lookAt(...S.look); camera.updateMatrix(); camera.updateMatrixWorld(true)
    camera.projectionMatrix.makePerspective(-cx * n / f, (w - cx) * n / f, cy * n / f, -(h - cy) * n / f, n, r); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    // 그림자 카메라는 조각이 놓일 수 있는 땅만 덮는다
    const [a, b, c, d] = mode === 'wide' ? [400, 175, 1440, 890] : [0, 262, 390, 704], C = [[a, b], [c, b], [a, d], [c, d], [(a + c) / 2, b], [(a + c) / 2, d]].map(([x, y]) => { const g = ground(S, x, y); return new Vector3(g[0], g[1], -drop(S, ...g)) }), mid = C.reduce((q, v) => q.add(v), new Vector3()).multiplyScalar(1 / C.length), o = sun.shadow.camera
    sun.target.position.copy(mid); sun.position.set(mid.x - 0.62 * 30, mid.y - 0.42 * 30, mid.z + 0.66 * 30); sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); o.position.copy(sun.position); o.up.set(0, 0, 1); o.lookAt(mid); o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), Q = C.map((v) => v.clone().applyMatrix4(inv)), g = 1.1
    Object.assign(o, { left: Math.min(...Q.map((v) => v.x)) - g, right: Math.max(...Q.map((v) => v.x)) + g, bottom: Math.min(...Q.map((v) => v.y)) - g, top: Math.max(...Q.map((v) => v.y)) + g, near: 6, far: 54 }); o.updateProjectionMatrix()
  }
  /** v { w, H, s, ox, oy }: 그림판 크기와, 시안 1점이 화면 몇 px 이고 어디서 시작하는지 */
  function fit(v, dpr) { cam = v; gl.setPixelRatio(Math.min(2, dpr)); gl.setSize(v.w, v.H, false); aim(); if (!first) draw() }

  const T = []; let last = 0
  function draw() { if (shut) return; gl.info.reset(); gl.shadowMap.needsUpdate = true; gl.render(scene, camera) }
  function frame() {
    raf = 0; if (document.hidden || shut) return; const now = performance.now(); if (last) { T.push(now - last); if (T.length > 240) T.shift() } last = now
    step(now); draw(); onFrame?.(T, performance.now() - now); if (now < until) wake(); else { last = 0; const f = onEnd; onEnd = null; f?.() }
  }
  const wake = () => { raf ||= requestAnimationFrame(frame) }, hide = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0 } else if (onEnd) wake() }, back = () => draw()
  document.addEventListener('visibilitychange', hide); canvas.addEventListener('webglcontextrestored', back)
  function close() { shut = true; cancelAnimationFrame(raf); raf = 0; onEnd = null; document.removeEventListener('visibilitychange', hide); canvas.removeEventListener('webglcontextrestored', back); for (const s of [...slabs]) kill(s); for (const h of Object.values(hills)) { h.geometry.dispose(); h.material.dispose() } batch.dispose(); clay.dispose(); sun.dispose(); gl.dispose(); gl.forceContextLoss() }
  /** 검사용. 토막 200개가 실제 카메라에서 차지하는 네모(px) */
  const seen = () => bits.map((p) => {
    const m = new Matrix4(), b = [1e9, 1e9, -1e9, -1e9]; batch.getMatrixAt(p.n, m)
    for (const x of [-0.45, 0.45]) for (const y of [-0.45, 0.45]) for (const z of [0, 0.8]) { P3.set(x, y, z).applyMatrix4(m).project(camera); const u = (P3.x + 1) / 2 * cam.w, v = (1 - P3.y) / 2 * cam.H; b[0] = Math.min(b[0], u); b[1] = Math.min(b[1], v); b[2] = Math.max(b[2], u); b[3] = Math.max(b[3], v) }
    return { who: p.who, g: p.g, x: p.x, y: p.y, b }
  })
  return { to, fit, close, seen, moving: () => raf !== 0, watch: (f) => { onFrame = f }, frames: T, bits, info: () => { const g = gl.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return { 그리기: gl.info.render.calls, 삼각형: gl.info.render.triangles, 기하: gl.info.memory.geometries, 조각: slabs.length, 화면: e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '' } } }
}

/** 색 안내에 쓰는 토막 그림. 화면과 같은 재질과 빛으로 투명한 바탕에 찍는다(tools/chips.mjs) */
export function chip(canvas, who, px) {
  const gl = renderer(canvas), scene = new Scene(), camera = new PerspectiveCamera(), sun = lights(scene), B = geometry(bead(8)), n = who.length, a = (n === 1 ? -10 : -14) * Math.PI / 180, half = (n - 1) / 2; sun.position.set(-0.62 * 30, -0.42 * 30, 0.66 * 30); sun.castShadow = false
  who.forEach((w, i) => { const m = new Mesh(B, new MeshLambertMaterial({ color: COLOR[w] })); m.position.set((i - half) * Math.cos(a), (i - half) * Math.sin(a), 0); m.rotation.z = a + (i ? 6 : -4) * Math.PI / 180; scene.add(m) })
  const p = 43 * Math.PI / 180; camera.up.set(0, 0, 1); camera.fov = 2 * Math.atan(0.67 / 30) * 180 / Math.PI; camera.aspect = n; camera.near = 5; camera.far = 60; camera.position.set(0, -Math.cos(p) * 30, 0.4 + Math.sin(p) * 30); camera.lookAt(0, 0, 0.4); camera.updateProjectionMatrix(); gl.setPixelRatio(1); gl.setSize(px * n, px, false); gl.render(scene, camera)
}
