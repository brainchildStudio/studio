// 지구본의 땅. 테두리를 읽어 공 위에 얇게 솟은 조각으로 세우고, 누른 곳이 어느 나라인지 찾는다. 화면 그리기와 무관해 node 에서도 돈다. 공의 반지름은 1
import { WORLD } from './globe.js'
import { LIST, nameOf } from './topics.js'

const rad = Math.PI / 180, { min, max, hypot, cos, sin, abs, sqrt } = Math, live = new Set(LIST)
/** 위도와 경도(도)를 공 위의 점으로. x 는 경도 0, z 는 북쪽 */
export const ball = (lo, la) => [cos(la * rad) * cos(lo * rad), cos(la * rad) * sin(lo * rad), sin(la * rad)]
const read = (t) => t.split('|').map((r) => { let x = 0, y = 0; return r.split(' ').map((p) => { const [a, b] = p.split(',').map(Number); return [(x += a) / 10, (y += b) / 10] }) })
const area = (r) => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2 }
const inside = (P, x, y) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) on = !on; return on }
const edge = (P, x, y, k) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ax = P[j][0], ay = P[j][1], dx = (P[i][0] - ax) * k, dy = P[i][1] - ay, ex = (x - ax) * k, ey = y - ay, t = min(1, max(0, (ex * dx + ey * dy) / (dx * dx + dy * dy || 1))); m = min(m, (ex - t * dx) ** 2 + (ey - t * dy) ** 2) } return sqrt(m) }

/** 나라마다 { iso, name, live, rings, at: 이름을 붙일 곳, r: 크기(도), deep: 이름 자리에서 테두리까지(도) } */
export const LANDS = WORLD.map(([iso, name, code]) => {
  const rings = read(code), big = rings[0], X = big.map((p) => p[0]), Y = big.map((p) => p[1]), x0 = min(...X), x1 = max(...X), y0 = min(...Y), y1 = max(...Y), k = cos((y0 + y1) / 2 * rad); let at = [(x0 + x1) / 2, (y0 + y1) / 2], far = -1
  // 테두리에서 가장 먼 안쪽 점. 가운데에 가까울수록 조금 낫게 친다
  for (let i = 1; i < 14; i++) for (let j = 1; j < 14; j++) { const x = x0 + (x1 - x0) * i / 14, y = y0 + (y1 - y0) * j / 14; if (!inside(big, x, y)) continue; const d = edge(big, x, y, cos(y * rad)) - 0.12 * hypot((x - at[0]) * k, y - at[1]); if (d > far) { far = d; at = [x, y] } }
  return { iso, name, live: live.has(iso), rings, at, r: max((x1 - x0) * k, y1 - y0), size: abs(area(big)) * k, deep: max(0, far) }
})
const byIso = Object.fromEntries(LANDS.filter((l) => l.iso).map((l) => [l.iso, l])), order = [...LANDS].sort((a, b) => a.size - b.size)
export const landOf = (iso) => byIso[iso]

/** 누른 곳의 나라. reach 는 손끝을 봐주는 거리(도). 땅을 바로 누르면 그 나라, 작은 나라 곁이면 가까운 쪽 */
export function pick(lo, la, reach) {
  const k = cos(la * rad), near = (l) => min(...[0, 360, -360].map((o) => hypot((lo + o - l.at[0]) * k, la - l.at[1])))
  const hit = order.find((l) => l.rings.some((r) => inside(r, lo, la) || inside(r, lo + 360, la) || inside(r, lo - 360, la))); let best = null, low = 1e9
  for (const l of LANDS) if (l.live && l.r < reach * 2.4) { const d = near(l); if (d < low && d < reach) { low = d; best = l } }
  // 곁의 작은 나라는 누른 땅보다 훨씬 작고 더 가까울 때만 이긴다. 말레이시아 끝의 싱가포르처럼
  return hit?.live && (!best || best === hit || low > reach * 0.45 || low > near(hit) || best.r > hit.r * 0.4) ? hit : best ?? hit ?? null
}

/* ---------- 조각 세우기 ---------- */
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
/** 귀 자르기(like/land.js 와 같은 셈) */
function fill(P) {
  const V = P.map((_, i) => i), out = []; let i = 0, miss = 0
  while (V.length > 3) {
    const n = V.length, a = V[(i + n - 1) % n], b = V[i % n], c = V[(i + 1) % n], A = P[a], B = P[b], C = P[c], k = cross(A, B, C); let ear = k > 1e-9 || miss > n
    if (ear && miss <= n) for (const v of V) { const q = P[v]; if (v !== a && v !== b && v !== c && cross(A, B, q) >= 0 && cross(B, C, q) >= 0 && cross(C, A, q) >= 0) { ear = false; break } }
    if (ear) { if (k > 1e-9) out.push([a, b, c]); V.splice(i % n, 1); miss = 0; i = (i % n + 1) % (n - 1) } else { i = (i + 1) % n; miss++ }
  }
  out.push(V); return out
}
const LONG = 7, GROOVE = 0.1, BEVEL = 0.3, SIDE = [[0, 0, 1, 0], [0.45, 0, 0.95, 0.3], [0.86, 0.45, 0.62, 0.78], [1, 1, 0.12, 1]]      // 옆면: 높이, 들인 정도, 바깥을 보는 정도, 위를 보는 정도
const long = (p, q) => hypot((p[0] - q[0]) * cos((p[1] + q[1]) / 2 * rad), p[1] - q[1])

/** 모든 땅을 한 덩어리로. dir 은 공 위의 자리, up 은 솟은 정도(0~1), of 는 나라마다 점이 시작하고 끝나는 곳 */
export function build() {
  const dir = [], up = [], nor = [], idx = [], of = []
  const add = (x, y, z, n) => { dir.push(...ball(x, y)); up.push(z); nor.push(...n); return up.length - 1 }
  for (const land of LANDS) {
    const from = up.length
    for (const raw of land.rings) {
      // 긴 변을 미리 끊어 두면 옆면과 윗면이 같은 점을 쓴다
      const R = raw.flatMap((p, i) => { const q = raw[(i + 1) % raw.length], n = Math.ceil(long(p, q) / LONG); return Array.from({ length: max(1, n) }, (_, j) => [p[0] + (q[0] - p[0]) * j / n, p[1] + (q[1] - p[1]) * j / n]) }), n = R.length, wide = min(1, sqrt(abs(area(raw)) * cos(raw[0][1] * rad)) / 2.4)
      const N = R.map((p, i) => { const a = R[(i + n - 1) % n], b = R[(i + 1) % n], k = max(0.1, cos(p[1] * rad)), x = b[1] - a[1], y = (a[0] - b[0]) * k, l = hypot(x, y) || 1; return [x / l, y / l, k] })
      const IN = (i, d) => [R[i][0] - N[i][0] * d / N[i][2], R[i][1] - N[i][1] * d], full = (GROOVE + BEVEL) * wide
      const c0 = R.map((p, i) => { let c = 1; for (; c > 0.15; c -= 0.17) { const q = IN(i, full * c); if (inside(R, ...q) && edge(R, ...q, N[i][2]) > full * c * 0.8) break } return max(0.1, c) }), c = c0.map((v, i) => v && min(...[-1, 0, 1].map((j) => c0[(i + j + n) % n] || 1)))
      const rows = SIDE.map(([z, t, o, u]) => R.map((_, i) => { const [x, y] = IN(i, (GROOVE + BEVEL * t) * wide * c[i]), lo = R[i][0] * rad, la = R[i][1] * rad, e = [-sin(lo), cos(lo), 0], m = [-sin(la) * cos(lo), -sin(la) * sin(lo), cos(la)], v = ball(...R[i]), q = [0, 1, 2].map((a) => (e[a] * N[i][0] + m[a] * N[i][1]) * o + v[a] * u), l = hypot(...q); return add(x, y, z, q.map((w) => w / l)) }))
      for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(rows[k][i], rows[k][j], rows[k + 1][j], rows[k][i], rows[k + 1][j], rows[k + 1][i]) }
      // 윗면. 공처럼 휘게 긴 변을 반씩 끊는다. 이웃한 세모가 같은 변을 같은 자리에서 끊어 틈이 없다
      const P = R.map((_, i) => IN(i, full * c[i])), I = P.map((p) => add(...p, 1, ball(...p))), cut = new Map()
      const half = (a, b) => { const k = a < b ? a * 1e5 + b : b * 1e5 + a; if (!cut.has(k)) { P.push([(P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2]); I.push(add(...P.at(-1), 1, ball(...P.at(-1)))); cut.set(k, P.length - 1) } return cut.get(k) }
      const lay = (a, b, d) => { const L = [long(P[a], P[b]), long(P[b], P[d]), long(P[d], P[a])], m = max(...L); if (m <= LONG * 1.15) return idx.push(I[a], I[b], I[d]); if (m === L[0]) { const h = half(a, b); lay(a, h, d); lay(h, b, d) } else if (m === L[1]) { const h = half(b, d); lay(b, h, a); lay(h, d, a) } else { const h = half(d, a); lay(d, h, b); lay(h, a, b) } }
      for (const t of fill(P.slice(0, n))) lay(...t)
    }
    of.push([from, up.length])
  }
  return { dir: new Float32Array(dir), up: new Float32Array(up), nor: new Float32Array(nor), idx: up.length > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), of }
}
export { nameOf }
