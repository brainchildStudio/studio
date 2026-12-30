// 골목(street.js)을 3D 로 그린다. 가게 100채는 한 메시, 사람과 식탁은 BatchedMesh, 땅은 따로.
// 가게마다 켜진 정도 k(1 영업 중, 0 문 닫음) 하나가 색, 빛, 셔터, 사람을 모두 정한다. 움직일 때만 그린다.
import { WebGLRenderer, Scene, PerspectiveCamera, BatchedMesh, Mesh, BufferGeometry, BufferAttribute, DataTexture, MeshLambertMaterial, MeshDepthMaterial, DirectionalLight, HemisphereLight, NeutralToneMapping, PCFShadowMap, RedFormat, LinearFilter, Matrix4, Quaternion, Vector3, Vector4, Color } from './vendor/three.js'
import { street, build, eye, ground, world, maker, cyl, color } from './street.js'

const Z = new Vector3(0, 0, 1), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }, ease = (t) => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
const ON = 850, LEAVE = 1500, SPREAD = 600                    // 불이 바뀌는 시간, 사람이 떠나는 시간, 여러 집이 바뀔 때 나눠 시작하는 폭(ms)
/** gzip 이면 풀고, 이미 풀려 왔으면 그대로 */
export async function unpack(buf) { const h = new Uint8Array(buf, 0, 2); return h[0] === 31 && h[1] === 139 ? new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : buf }

export async function open(canvas, load) {
  const gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  gl.toneMapping = NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.info.autoReset = false
  const scene = new Scene(), camera = new PerspectiveCamera(); camera.up.set(0, 0, 1); camera.matrixAutoUpdate = false
  scene.add(new HemisphereLight('#f6f7fc', '#e8dcd6', 2.0)); const rim = new DirectionalLight('#ffffff', 0.4); rim.position.set(6, 7.5, 5)
  const sun = new DirectionalLight('#fffaf4', 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3.6; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; scene.add(sun, sun.target, rim)

  /* ---------- 가게. 켜진 색과 꺼진 색을 함께 싣고 k 로 섞는다 ---------- */
  const lit = { value: Array.from({ length: 25 }, () => new Vector4(1, 1, 1, 1)) }
  const HEAD = 'attribute vec4 aHide; attribute float aId; uniform vec4 uLit[25];\nfloat litOf() { int i = int(aId + .5); return uLit[i / 4][i % 4]; }\n'
  const MOVE = `#include <begin_vertex>
    float k_ = litOf(), h_ = aHide.w > .5 ? 1. - smoothstep(.1, .8, k_) : aHide.w < -.5 ? smoothstep(.1, .85, k_) : 0.;
    transformed.z += aHide.z * 2.4 * h_; transformed.xy += aHide.xy * 2.4 * (aHide.w < 0. ? smoothstep(.86, 1., h_) : h_);`
  const clay = new MeshLambertMaterial(), shade = new MeshDepthMaterial()
  clay.onBeforeCompile = (s) => {
    s.uniforms.uLit = lit; s.vertexShader = HEAD + 'attribute vec4 aOn, aOff; varying vec4 vTint;\n' + s.vertexShader.replace('#include <begin_vertex>', MOVE + `
    float c_ = smoothstep(0., .75, k_); vec3 on_ = aOn.rgb * aOn.rgb, off_ = aOff.rgb * aOff.rgb; vTint = vec4(mix(off_, on_, c_) * mix(mix(.5, 1., smoothstep(0., .8, aOff.a)), 1., aOn.a), aOn.a * smoothstep(.4, 1., k_));`)
    s.fragmentShader = 'varying vec4 vTint;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = vTint.rgb;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(1., .72, .39) * vTint.a;')
  }
  shade.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec4 aHide;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xy += aHide.xy * 2.4;') }      // 셔터 살과 창틀은 그림자를 만들지 않는다(얼룩 방지)

  /* ---------- 땅. 길과 집 밑 그늘은 그림 한 장, 켜진 집 앞의 따뜻한 빛은 k 가 바뀔 때마다 다시 칠한다 ---------- */
  const X0 = -30, Y0 = -14, SIZE = 64, SN = 512, GN = 192
  function soil(st) {
    const st0 = new Uint8Array(SN * SN * 4), put = SN / SIZE, R = new Float32Array(SN * SN).fill(9), shadow = new Float32Array(SN * SN)
    for (const [x, y] of st.road) { const r = 1.7, a = Math.floor((x - r - X0) * put), b = Math.ceil((x + r - X0) * put), c = Math.floor((y - r - Y0) * put), d = Math.ceil((y + r - Y0) * put); for (let j = Math.max(0, c); j <= Math.min(SN - 1, d); j++) for (let i = Math.max(0, a); i <= Math.min(SN - 1, b); i++) { const q = Math.hypot((i + 0.5) / put + X0 - x, (j + 0.5) / put + Y0 - y); if (q < R[j * SN + i]) R[j * SN + i] = q } }
    for (const o of st.shops) { const r = 2.6; for (let j = Math.max(0, Math.floor((o.y - r - Y0) * put)); j < (o.y + r + 1 - Y0) * put && j < SN; j++) for (let i = Math.max(0, Math.floor((o.x - r - X0) * put)); i < (o.x + r - X0) * put && i < SN; i++) { const dx = (i + 0.5) / put + X0 - o.x, dy = (j + 0.5) / put + Y0 - o.y, u = Math.abs(dx * o.cos + dy * o.sin) - o.W / 2, v = Math.abs(-dx * o.sin + dy * o.cos - o.d / 2) - o.d / 2, q = Math.hypot(Math.max(0, u), Math.max(0, v)); shadow[j * SN + i] += 0.62 * Math.exp(-q / 0.34) } }
    for (let i = 0; i < SN * SN; i++) { st0[i * 4] = clamp(0.5 + (0.875 - R[i]) * 0.6) * 255; st0[i * 4 + 1] = (1 - Math.exp(-shadow[i])) * 255; st0[i * 4 + 3] = 255 }
    const tex = (a, n, f) => { const t = new DataTexture(a, n, n, f); t.magFilter = t.minFilter = LinearFilter; t.needsUpdate = true; return t }
    const map = tex(st0, SN), glow = tex(new Uint8Array(GN * GN), GN, RedFormat); glow.unpackAlignment = 1
    // 집집마다 앞마당에 드는 빛
    const beams = st.shops.map((o) => { const L = [], g = GN / SIZE, [cx, cy] = world(o, [0, -0.55, 0]), r = 2.8; for (let j = Math.max(0, Math.floor((cy - r - Y0) * g)); j < Math.min(GN, (cy + r - Y0) * g); j++) for (let i = Math.max(0, Math.floor((cx - r - X0) * g)); i < Math.min(GN, (cx + r - X0) * g); i++) { const dx = (i + 0.5) / g + X0 - cx, dy = (j + 0.5) / g + Y0 - cy, u = dx * o.cos + dy * o.sin, v = -dx * o.sin + dy * o.cos, w = Math.exp(-((u / (o.W * 0.62)) ** 2) - (v / 0.85) ** 2); if (w > 0.01) L.push(j * GN + i, w) } return L }), sum = new Float32Array(GN * GN)
    const paint = (k) => { sum.fill(0); beams.forEach((L, i) => { const a = smooth(0.35, 1, k[i]); if (a) for (let q = 0; q < L.length; q += 2) sum[L[q]] += L[q + 1] * a }); const D = glow.image.data; for (let i = 0; i < D.length; i++) D[i] = 255 * (1 - Math.exp(-sum[i])); glow.needsUpdate = true }
    const S = st.S, NX = 120, NY = 120, P = new Float32Array((NX + 1) * (NY + 1) * 3), N = new Float32Array(P.length), I = [], e = 0.02
    for (let j = 0, q = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, q += 3) { const x = X0 + i / NX * SIZE, y = Y0 + j / NY * SIZE, a = -(ground(S, x + e, y) - ground(S, x - e, y)) / e / 2, b = -(ground(S, x, y + e) - ground(S, x, y - e)) / e / 2, l = Math.hypot(a, b, 1); P.set([x, y, ground(S, x, y)], q); N.set([a / l, b / l, 1 / l], q); if (i < NX && j < NY) { const v = j * (NX + 1) + i; I.push(v, v + 1, v + NX + 2, v, v + NX + 2, v + NX + 1) } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('normal', new BufferAttribute(N, 3)); g.setIndex(I)
    const m = new MeshLambertMaterial({ color: SOIL, dithering: true }); m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uMap: { value: map }, uGlow: { value: glow } }); s.vertexShader = 'varying vec2 vAt;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvAt = (position.xy - vec2(${X0}., ${Y0}.)) / ${SIZE}.;`)
      s.fragmentShader = 'varying vec2 vAt; uniform sampler2D uMap, uGlow; float glow_;\n' + s.fragmentShader.replace('#include <color_fragment>', `vec4 m_ = texture2D(uMap, vAt); glow_ = texture2D(uGlow, vAt).r; float w_ = max(fwidth(m_.r), .02);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${color('road').map((v) => (v * 0.9).toFixed(4))}), smoothstep(.5 - w_, .5 + w_, m_.r) * .8) * (1. - .42 * m_.g); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, .86, .7), glow_ * .9);`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(.26, .10, .035) * glow_;')
    }
    const mesh = new Mesh(g, m); mesh.receiveShadow = true; mesh.frustumCulled = false; return { mesh, paint }
  }
  const SOIL = new Color('#d4cecb')

  /* ---------- 사람과 식탁 ---------- */
  const doll = await unpack(await load('dolls.bin')), info = JSON.parse(new TextDecoder().decode(new Uint8Array(doll, 0, 1024))), { nv, ni } = info
  const Q = { p: new Int16Array(doll, 1024, nv * 3), i: new Uint16Array(doll, 1024 + nv * 6, ni), n: new Int8Array(doll, 1024 + nv * 6 + ni * 2, nv * 3), c: new Uint8Array(doll, 1024 + nv * 9 + ni * 2, nv) }
  const HEADC = [0.93, 0.9, 0.87], WEAR = new Color('#8492b0').toArray(), GEO = {}
  for (const [name, [v, n, i, k]] of Object.entries(info.geo)) { const p = new Float32Array(n * 3), m = new Float32Array(n * 3), c = new Float32Array(n * 4); for (let q = 0; q < n; q++) { for (let a = 0; a < 3; a++) { p[q * 3 + a] = Q.p[(v + q) * 3 + a] / 32767 * info.scale; m[q * 3 + a] = Q.n[(v + q) * 3 + a] / 127 } const t = Q.c[v + q], s = (t & 127) / 127, b = t === 0 ? [0.02, 0.02, 0.03] : (t & 128 ? HEADC : WEAR).map((x) => x * s); c.set([...b, 1], q * 4) } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(m, 3)); g.setAttribute('color', new BufferAttribute(c, 4)); g.setIndex(new BufferAttribute(Q.i.slice(i, i + k), 1)); GEO[name] = g }
  { const G = maker(), o = { x: 0, y: 0, z: 0, cos: 1, sin: 0 }, put = (l, c) => cyl(G, l, { on: c, off: c }, o, 0, false, 20), bits = [[[0, 0, 0, 0.17, 0.04], 'steel'], [[0, 0, 0.03, 0.05, 0.4], 'steel'], [[0, 0, 0.42, 0.31, 0.055], 'cream']]; for (const a of [0, 2.1, 4.1]) bits.push([[0.17 * Math.sin(a), 0.17 * Math.cos(a), 0.475, 0.085, 0.05], a ? 'body' : 'coral2']); for (const s of [-1, 1]) bits.push([[s * 0.5 * Math.sin(1.41), -0.5 * Math.cos(1.41), 0, 0.14, 0.25], 'iron']); for (const [l, c] of bits) put(l, c)
    const n = G.id.length, c = new Float32Array(n * 4), g = new BufferGeometry(); for (let i = 0; i < n; i++) c.set([G.on[i * 4], G.on[i * 4 + 1], G.on[i * 4 + 2], 1], i * 4); g.setAttribute('position', new BufferAttribute(new Float32Array(G.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(G.n), 3)); g.setAttribute('color', new BufferAttribute(c, 4)); g.setIndex(new BufferAttribute(new Uint16Array(G.I), 1)); GEO.table = g }
  const count = Object.values(GEO).reduce((a, g) => [a[0] + g.attributes.position.count, a[1] + g.index.count], [0, 0]), folk = new MeshLambertMaterial({ vertexColors: true, transparent: true, shadowSide: 2 }), batch = new BatchedMesh(130, ...count, folk), GID = Object.fromEntries(Object.entries(GEO).map(([k, g]) => [k, batch.addGeometry(g)]))
  batch.frustumCulled = batch.perObjectFrustumCulled = batch.sortObjects = false; batch.castShadow = batch.receiveShadow = true; scene.add(batch)
  // 떠나는 사람의 그림자도 몸과 같이 옅어진다. 그림자 지도에 점을 성기게 찍어 옅게 만든다
  const veil = batch.customDepthMaterial = new MeshDepthMaterial(); veil.side = 2
  veil.onBeforeCompile = (s) => {
    s.vertexShader = 'varying float vSee;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_BATCHING_COLOR\nvSee = getBatchingColor(getIndirectIndex(gl_DrawID)).a;\n#else\nvSee = 1.;\n#endif')
    s.fragmentShader = 'varying float vSee;\n' + s.fragmentShader.replace('void main() {', 'void main() {\nif (vSee * vSee < fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard;')
  }
  const slots = Array.from({ length: 130 }, () => { const i = batch.addInstance(GID.stand); batch.setVisibleAt(i, false); return i }), M4 = new Matrix4(), P3 = new Vector3(), S3 = new Vector3(), QA = new Quaternion(), V4 = new Vector4(), near = (a, b, t) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return a + d * t }
  /** f 1 이면 제자리, 0 으로 가면서 일어나 길을 따라 걸어가고 옅어진다 */
  function person(id, m, f) {
    const S = st.S; if (f <= 0.001) return batch.setVisibleAt(id, false); batch.setVisibleAt(id, true); let x = m.wx, y = m.wy, a = m.a, pose = m.pose, up = m.sit, see = 1
    if (pose === 'table') see = smooth(0.12, 0.6, f)
    else if (f < 1) { const go = 1 - f, t = smooth(0.05, 0.3, go), run = smooth(0.12, 1, go) * 1.9, o = st.shops[m.shop]; x += m.dir * run * o.cos; y += m.dir * run * o.sin - 0.25 * smooth(0.1, 0.4, go); a = near(m.a, o.yaw + m.dir * Math.PI / 2, t); up = m.sit * (1 - t); see = smooth(0.06, 0.5, f); if (go > 0.14) pose = Math.floor(run * 3.2) % 2 ? 'walk' : 'walk2' }
    batch.setGeometryIdAt(id, GID[pose]); batch.setMatrixAt(id, M4.compose(P3.set(x, y, ground(S, x, y) + up), QA.setFromAxisAngle(Z, a), S3.setScalar(m.size))); batch.setColorAt(id, V4.set(1, 1, 1, see))
  }

  /* ---------- 화면(가로, 폰)마다 골목이 다르다. 처음 볼 때 만든다 ---------- */
  const made = {}; let st = null, cur = null, cam = null, first = true, raf = 0, last = 0, until = 0, onFrame = null
  const k = new Float32Array(100).fill(1), f = new Float32Array(100).fill(1), go = Array(100).fill(null); let want = 100
  async function make(mode) {
    if (made[mode]) return made[mode]; const s = street(mode), ao = new Uint8Array(await unpack(await load(`ao-${mode}.bin`))), G = build(s), n = G.id.length; if (ao.length !== n) console.warn('ao 를 다시 구워야 함: node tools/ao.mjs')
    const g = new BufferGeometry(), N = new Int8Array(n * 4), on = new Uint8Array(n * 4), off = new Uint8Array(n * 4), H = new Int16Array(n * 4), root = (v) => Math.round(Math.sqrt(v) * 255)
    for (let i = 0; i < n; i++) { for (let a = 0; a < 3; a++) { N[i * 4 + a] = Math.round(G.n[i * 3 + a] * 127); on[i * 4 + a] = root(G.on[i * 4 + a]); off[i * 4 + a] = root(G.off[i * 3 + a]); H[i * 4 + a] = Math.round(clamp(G.hide[i * 4 + a] / 2.4, -1) * 32767) } on[i * 4 + 3] = Math.round(G.on[i * 4 + 3] * 255); off[i * 4 + 3] = ao[i] ?? 255; H[i * 4 + 3] = G.hide[i * 4 + 3] * 32767 }
    g.setAttribute('position', new BufferAttribute(new Float32Array(G.p), 3)); g.setAttribute('normal', new BufferAttribute(N, 4, true)); g.setAttribute('aOn', new BufferAttribute(on, 4, true)); g.setAttribute('aOff', new BufferAttribute(off, 4, true)); g.setAttribute('aHide', new BufferAttribute(H, 4, true)); g.setAttribute('aId', new BufferAttribute(new Float32Array(G.id), 1)); g.setIndex(new BufferAttribute(new Uint32Array(G.I), 1))
    const shops = new Mesh(g, clay); shops.customDepthMaterial = shade; shops.castShadow = shops.receiveShadow = true; shops.frustumCulled = false; const earth = soil(s); scene.add(shops, earth.mesh); return made[mode] = { st: s, shops, earth }
  }
  function apply() {
    for (let i = 0; i < 100; i++) lit.value[i >> 2].setComponent(i & 3, k[i]); cur.earth.paint(k)
    slots.forEach((id, q) => { const m = st.things[q]; if (m) person(id, m, f[m.shop]); else batch.setVisibleAt(id, false) })
  }

  /* ---------- 카메라와 크기 ---------- */
  function aim() {
    const { w, h, s, ox, oy } = cam, E = eye(st.S), fl = E.f * s, cx = ox + s * E.cx, cy = oy + s * E.cy, n = 8, r = 190
    camera.position.set(...E.pos); camera.updateMatrix(); camera.updateMatrixWorld(true); camera.lookAt(...E.look); camera.updateMatrix(); camera.updateMatrixWorld(true)
    camera.projectionMatrix.makePerspective(-cx * n / fl, (w - cx) * n / fl, cy * n / fl, -(h - cy) * n / fl, n, r); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    const mid = [st.S.cx - (st.mode === 'wide' ? 0.6 : 0.4), 14, ground(st.S, st.S.cx, 14)], half = st.mode === 'wide' ? 20.5 : 18, c = sun.shadow.camera; sun.target.position.set(...mid); sun.position.set(mid[0] - 0.62 * 45, mid[1] - 0.42 * 45, mid[2] + 0.66 * 45); Object.assign(c, { left: -half, right: half, top: half * 0.86, bottom: -half, near: 8, far: 82 }); c.updateProjectionMatrix()
  }
  /** v { mode, w, h } 화면, s 는 시안 1점의 크기, ox·oy 는 시안 왼쪽 위가 놓이는 곳 */
  async function fit(v, dpr) { const m = await make(v.mode); for (const q in made) made[q].shops.visible = made[q].earth.mesh.visible = made[q] === m; cam = v; const same = cur === m; cur = m; st = m.st; gl.setPixelRatio(Math.min(2, dpr)); gl.setSize(v.w, v.h, false); aim(); if (!same) snap(want); draw() }

  /* ---------- 바꾸기. 남는 차례는 늘 같아서 같은 수면 늘 같은 집이 켜져 있다 ---------- */
  const lights = (i, n) => st.rank[i] < n
  function snap(n) { for (let i = 0; i < 100; i++) { k[i] = f[i] = lights(i, n) ? 1 : 0; go[i] = null } apply() }
  function to(n, still) {
    want = n; if (!cur) return; if (still || first) { first = false; snap(n); until = 0; return draw() }
    const t = performance.now(), L = []; for (let i = 0; i < 100; i++) { const to = lights(i, n) ? 1 : 0, now = go[i] ? go[i].to : k[i]; if (to !== now) L.push(i) } if (!L.length) return
    L.sort((a, b) => (st.rank[b] - st.rank[a]) * (lights(L[0], n) ? -1 : 1)); const gap = Math.min(70, SPREAD / L.length); L.forEach((i, q) => { const b = lights(i, n) ? 1 : 0; go[i] = { t: t + q * gap, k: k[i], f: f[i], to: b, dk: Math.max(320, ON * Math.abs(b - k[i])), df: Math.max(450, LEAVE * Math.abs(b - f[i])) }; until = Math.max(until, go[i].t + Math.max(go[i].dk, go[i].df)) }); wake()
  }
  function step(t) { for (let i = 0; i < 100; i++) { const g = go[i]; if (!g || t < g.t) continue; const a = clamp((t - g.t) / g.dk), b = clamp((t - g.t) / g.df); k[i] = mix(g.k, g.to, ease(a)); f[i] = mix(g.f, g.to, b); if (a === 1 && b === 1) go[i] = null } apply() }

  const T = []
  function draw() { gl.info.reset(); gl.shadowMap.needsUpdate = true; gl.render(scene, camera) }
  function frame() { raf = 0; if (document.hidden) return; const now = performance.now(); if (last) { T.push(now - last); if (T.length > 240) T.shift() } last = now; step(now); draw(); onFrame?.(T, performance.now() - now); if (now < until) wake(); else last = 0 }
  const wake = () => { raf ||= requestAnimationFrame(frame) }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0 } else if (until) wake() })
  canvas.addEventListener('webglcontextrestored', () => { if (cur) draw() })
  return { to, fit, moving: () => raf !== 0, watch: (g) => { onFrame = g }, state: () => ({ k: [...k], f: [...f], rank: st.rank, 영업: [...k].filter((x) => x === 1).length, 문닫음: [...k].filter((x) => x === 0).length, 사람: slots.map((id, q) => st.things[q] && batch.getVisibleAt(id) ? st.things[q].shop : -1).filter((i) => i >= 0) }), info: () => ({ 그리기: gl.info.render.calls, 삼각형: gl.info.render.triangles, 화면: (() => { const g = gl.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '' })() }) }
}
