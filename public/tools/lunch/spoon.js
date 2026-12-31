// 시간을 미는 숟가락. 처음에 한 번 그려 그림으로 남기고, 밀 때는 그 그림만 옮긴다
import { WebGLRenderer, Scene, PerspectiveCamera, Mesh, DirectionalLight, HemisphereLight, NeutralToneMapping, PCFShadowMap, Vector3, DataTexture, RGBAFormat } from './vendor/three.js'
import { Pile, MAT, mix, rng } from './geo.js'
import { skin } from './skin.js'
import { LO, HI, PAL } from './look.js'
const { wet } = MAT
/** w×h 화소 그림의 가운데 높이에 숟가락을 둔다. x 는 밥이 담긴 곳의 가운데 */
export function spoon(canvas, w, h, dpr, x, a, b) {
  const tmp = document.createElement('canvas'), gl = new WebGLRenderer({ canvas: tmp, antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.toneMapping = NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap; gl.setPixelRatio(dpr); gl.setSize(w, h, false)
  const scene = new Scene(), D = 4000, cam = new PerspectiveCamera(2 * Math.atan(h / 2 / D) * 180 / Math.PI, w / h, 100, 9000), S = new Vector3(-0.42, 0.8, -0.44).normalize(), v = (value) => ({ value }), one = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, RGBAFormat); one.needsUpdate = true
  const uni = { uSun: v(S), uLo: v(new Vector3(...LO)), uHi: v(new Vector3(...HI)), uRect: v({ x: 0, y: 0, z: 1, w: 1 }), uTurn: v({ x: 1, y: 0 }), uShade: v(one), uStickA: v({ x: 0, y: 0, z: 0, w: 0 }), uStickB: v(new Vector3()) }; cam.position.set(0, D * 0.93, D * 0.367); cam.lookAt(0, 0, 0)
  const sun = new DirectionalLight('#fff3dc', 2.6); sun.position.copy(S).multiplyScalar(900); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -w / 2, right: w / 2, top: 200, bottom: -200, near: 100, far: 2000 }); sun.shadow.radius = 4; scene.add(sun, new HemisphereLight('#ffffff', PAL.table, 0.9))
  const g = new Pile(), X = x - w / 2, Z = 0, seg = 44, rings = 12, rim = [], M = MAT.steel, tin = [0.62, 0.66, 0.67], wide = (t) => { const c = Math.cos(t), s = Math.sin(t); return [c * a * (c < 0 ? 1.12 : 1), s * b * (c < 0 ? 1 - 0.16 * c * c : 1)] }
  for (let j = 0; j <= rings; j++) { const k = j / rings; rim.push(Array.from({ length: seg + 1 }, (_, i) => { const [p, q] = wide(i / seg * 6.28318), y = b * 0.62 * (k ** 2.3), sl = b * 0.62 * 2.3 * k ** 1.3, nx = -Math.cos(i / seg * 6.28318) * sl / a, nz = -Math.sin(i / seg * 6.28318) * sl / b, l = Math.hypot(nx, 1, nz); return g.v(X + p * k, y + 4, Z + q * k, nx / l, 1 / l, nz / l, tin, M) })) }
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { g.tri(rim[j][i], rim[j][i + 1], rim[j + 1][i + 1]); g.tri(rim[j][i], rim[j + 1][i + 1], rim[j + 1][i]) }
  g.tube(Array.from({ length: seg + 3 }, (_, i) => { const [p, q] = wide(i / seg * 6.28318); return [X + p, b * 0.62 + 4, Z + q] }), b * 0.055, '#d6dcdd', M, 10)
  /* 자루: 납작하고 가운데가 도톰한 쇠자루. 화면 왼쪽 밖까지 간다 */
  const x1 = X - a * 1.04, x0 = -w / 2 - 60, n = 40, rows = []; for (let i = 0; i <= n; i++) { const t = i / n, p = mix(x1, x0, t * t), k = (x1 - p) / 340, hw = mix(b * 0.2, b * 0.24, Math.min(1, k * 3)) + b * 0.16 * Math.max(0, 1 - k * 14), y = b * 0.62 + 4 + b * 0.16 * Math.min(1, k * 9); rows.push(Array.from({ length: 9 }, (_, e) => { const u = e / 8 * 2 - 1; return g.v(p, y + Math.cos(u * 1.45) * b * 0.13, Z + u * hw, 0, Math.cos(u * 1.35), Math.sin(u * 1.35), tin, M) })) }
  for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { g.tri(rows[i][k], rows[i + 1][k + 1], rows[i][k + 1]); g.tri(rows[i][k], rows[i + 1][k], rows[i + 1][k + 1]) }
  /* 밥 한 술 */
  const r = rng(4), rx = a * 0.8, rz = b * 0.76, hh = b * 0.72, y0 = b * 0.42 + 4, gs = b * 0.115; g.blob(X, y0, Z, rx, hh, rz, '#fbfaf4', wet, { u: 40, w: 14, bump: 0.03, f: 9, half: true, low: 0.8 })
  for (let i = 0; i < 260; i++) { const t = r() * 6.283, d = Math.sqrt(r()) * 0.98, q = Math.sqrt(1 - d * d); g.blob(X + Math.cos(t) * d * rx, y0 + hh * q, Z + Math.sin(t) * d * rz, gs * 1.25, gs * 0.55, gs * 0.55, i % 5 ? '#fffefa' : '#f1eee2', wet, { u: 8, w: 5, yaw: r() * 6.283, roll: r() - 0.5 }) }
  for (let i = 0; i < 9; i++) g.blob(X + (r() - 0.5) * rx, y0 + hh * 0.98, Z + (r() - 0.5) * rz * 0.9, gs * 0.55, gs * 0.35, gs * 0.38, '#2b2320', wet, { u: 6, w: 4 })
  const m = new Mesh(g.build(), skin(uni, 'thing')); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); gl.render(scene, cam)
  canvas.width = tmp.width; canvas.height = tmp.height; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; canvas.getContext('2d').drawImage(tmp, 0, 0); gl.dispose(); gl.forceContextLoss()
}
