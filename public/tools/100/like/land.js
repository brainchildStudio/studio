// 나라 테두리를 도톰한 조각으로 세운다. 테두리 읽기, 안쪽으로 들이기, 윗면 채우기, 모서리 둥글리기
import { SHAPES } from './shapes.js'

const cache = {}
/** 섬마다 [[x, y], ...]. 가운데가 0, 큰 변이 1, y 는 위(북쪽) */
export const rings = (iso) => cache[iso] ??= SHAPES[iso].split('|').map((r) => { let x = 0, y = 0; return r.split(' ').map((p) => { const [a, b] = p.split(',').map(Number); return [(x += a) / 1000, (y += b) / 1000] }) })

export const inside = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on }
export const edge = (P, x, y) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], dx = P[i][0] - ax, dy = P[i][1] - ay, t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), d = (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2; if (d < m) m = d } return Math.sqrt(m) }
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

/** 귀 자르기. 시계 반대 방향 테두리를 세모로 채운다 */
function fill(P) {
  const V = P.map((_, i) => i), out = []; let i = 0, miss = 0
  while (V.length > 3) {
    const n = V.length, a = V[(i + n - 1) % n], b = V[i % n], c = V[(i + 1) % n], A = P[a], B = P[b], C = P[c], k = cross(A, B, C); let ear = k > 1e-9 || miss > n
    if (ear && miss <= n) { const x0 = Math.min(A[0], B[0], C[0]), x1 = Math.max(A[0], B[0], C[0]), y0 = Math.min(A[1], B[1], C[1]), y1 = Math.max(A[1], B[1], C[1]); for (const v of V) { const q = P[v]; if (v === a || v === b || v === c || q[0] < x0 || q[0] > x1 || q[1] < y0 || q[1] > y1) continue; if (cross(A, B, q) >= 0 && cross(B, C, q) >= 0 && cross(C, A, q) >= 0) { ear = false; break } } }
    if (ear) { if (k > 1e-9) out.push(a, b, c); V.splice(i % n, 1); miss = 0; i = (i % n + 1) % (n - 1) } else { i = (i + 1) % n; miss++ }
  }
  out.push(...V); return out
}

/** 테두리 하나를 두께 th, 모서리 b 인 조각으로. 바닥은 z = 0. top 은 평평한 윗면의 테두리 */
export function slab(R, th, b) {
  const n = R.length, N = R.map((_, i) => { const p = R[(i + n - 1) % n], q = R[(i + 1) % n], x = q[1] - p[1], y = p[0] - q[0], l = Math.hypot(x, y) || 1; return [x / l, y / l] })
  // 좁은 곳에서는 모서리를 덜 깎아야 윗면이 꼬이지 않는다
  const c0 = R.map((p, i) => { let k = 1; for (; k > 0.15; k -= 0.17) { const d = b * 0.6 * k, x = p[0] - N[i][0] * d, y = p[1] - N[i][1] * d; if (inside(R, x, y) && edge(R, x, y) > d * 0.93) break } return Math.max(0.1, k) })
  const c = c0.map((_, i) => { let m = 1; for (let j = -2; j <= 2; j++) m = Math.min(m, c0[(i + j + n) % n]); return m }), SEG = 5, ringsN = SEG + 2, pos = [], nor = [], idx = []
  const at = (i, off) => [R[i][0] + N[i][0] * off * c[i], R[i][1] + N[i][1] * off * c[i]], top = R.map((_, i) => at(i, -0.6 * b))
  for (let k = 0; k < ringsN; k++) { const f = k ? (k - 1) / SEG * Math.PI / 2 : 0, z = k ? th - b + b * Math.sin(f) : 0, off = b * (Math.cos(f) - 0.6); for (let i = 0; i < n; i++) { const [x, y] = at(i, off); pos.push(x, y, z); nor.push(N[i][0] * Math.cos(f), N[i][1] * Math.cos(f), Math.sin(f)) } }
  for (let k = 0; k + 1 < ringsN; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = k * n + i, d = k * n + j; idx.push(a, d, d + n, a, d + n, a + n) }
  const last = (ringsN - 1) * n; for (const v of fill(top)) idx.push(last + v); return { pos, nor, idx, top }
}

/** 모서리가 둥근 토막. 한 변 1, 높이 0.8, 둥글기 0.24, 바닥은 z = 0 (시안의 bead) */
export function bead(seg = 4) {
  const H = [0.5, 0.5, 0.4], r = 0.24, pos = [], nor = [], idx = []
  for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) {
    const u = (ax + 1) % 3, v = (ax + 2) % 3, line = (h) => { const L = []; for (let i = 0; i <= seg; i++) L.push([-(h - r), -Math.tan((1 - i / seg) * Math.PI / 4)]); for (let i = 0; i <= seg; i++) L.push([h - r, Math.tan(i / seg * Math.PI / 4)]); return L }, U = line(H[u]), V = line(H[v]), base = pos.length / 3, w = V.length
    for (const [cu, du] of U) for (const [cv, dv] of V) { const d = []; d[ax] = sg; d[u] = du; d[v] = dv; const l = Math.hypot(...d), p = []; p[ax] = sg * (H[ax] - r); p[u] = cu; p[v] = cv; for (let k = 0; k < 3; k++) { pos.push(p[k] + d[k] / l * r + (k === 2 ? 0.4 : 0)); nor.push(d[k] / l) } }
    for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j + 1 < w; j++) { const a = base + i * w + j, b = a + w; sg > 0 ? idx.push(a, b, b + 1, a, b + 1, a + 1) : idx.push(a, b + 1, b, a, a + 1, b + 1) }
  }
  return { pos, nor, idx }
}
