// 식판의 바닥. 큰길은 칸막이로 남고 길 사이 땅은 눌려 칸이 된다. 모서리는 여러 길까지의 거리를 부드럽게 이어 둥글린다
// 높이는 1.25m 칸으로 한 번 재서 표면의 기울기(그림)와 성긴 그물(모양)을 함께 만든다
import { MAT } from './geo.js'
import { PRESS, PAL } from './look.js'
import { Color } from './vendor/three.js'
const HALF = { primary: 11, secondary: 7, tertiary: 5, residential: 3 }, K = 3.2, WALL = 7, C = 1.25, ROUND = 42

/** 식판 틀. 카메라에 맞춰 돌린 네모이고 u 는 화면 오른쪽, v 는 화면 위쪽 */
export function frame(rect, az) {
  const [u0, u1, v0, v1] = rect, c = Math.cos(az), s = Math.sin(az), hu = (u1 - u0) / 2, hv = (v1 - v0) / 2, mu = (u0 + u1) / 2, mv = (v0 + v1) / 2
  const uv = (x, z) => [x * c - z * s, -x * s - z * c], xz = (u, v) => [u * c - v * s, -u * s - v * c]
  /** 테두리에서 안쪽으로 얼마나 들어왔나 */
  const deepIn = (u, v) => { const a = Math.abs(u - mu) - hu + ROUND, b = Math.abs(v - mv) - hv + ROUND; return ROUND - Math.hypot(Math.max(a, 0), Math.max(b, 0)) - Math.min(Math.max(a, b), 0) }
  return { rect, uv, xz, deepIn, inside: (x, z) => deepIn(...uv(x, z)), c, s, mid: [mu, mv], half: [hu, hv] }
}

export function field(g, data, F) {
  const [u0, u1, v0, v1] = F.rect, W = Math.ceil((u1 - u0) / C) + 1, H = Math.ceil((v1 - v0) / C) + 1, S = new Float32Array(W * H), D = new Float32Array(W * H).fill(1e9)
  for (const r of data.roads) { const w = HALF[r.k]; if (!w) continue; const P = r.p.map(([x, y]) => F.uv(x, -y)), far = w + 17, lo = [W, H], hi = [-1, -1]
    for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], X = bx - ax, Y = by - ay, q = X * X + Y * Y || 1
      const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - far - u0) / C)), i1 = Math.min(W - 1, Math.ceil((Math.max(ax, bx) + far - u0) / C)), j0 = Math.max(0, Math.floor((Math.min(ay, by) - far - v0) / C)), j1 = Math.min(H - 1, Math.ceil((Math.max(ay, by) + far - v0) / C)); if (i1 < i0 || j1 < j0) continue
      lo[0] = Math.min(lo[0], i0); lo[1] = Math.min(lo[1], j0); hi[0] = Math.max(hi[0], i1); hi[1] = Math.max(hi[1], j1)
      for (let j = j0; j <= j1; j++) { const y = v0 + j * C - ay; for (let i = i0; i <= i1; i++) { const x = u0 + i * C - ax, t = Math.max(0, Math.min(1, (x * X + y * Y) / q)), dx = x - X * t, dy = y - Y * t, d = dx * dx + dy * dy, k = j * W + i; if (d < D[k]) D[k] = d } } }
    for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0]; i <= hi[0]; i++) { const k = j * W + i, d = D[k]; if (d < far * far) S[k] += Math.exp(-(Math.sqrt(d) - w) / K); D[k] = 1e9 } }
  const Y = new Float32Array(W * H), tex = new Uint8Array(W * H * 4)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, e = F.deepIn(u0 + i * C, v0 + j * C), s = S[k] + Math.exp(-(e - 20) / K), t = Math.max(0, Math.min(1, -K * Math.log(s) / WALL)); Y[k] = -PRESS * t * t * (3 - 2 * t) }
  const y = (i, j) => Y[Math.max(0, Math.min(H - 1, j)) * W + Math.max(0, Math.min(W - 1, i))]
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = (j * W + i) * 4, a = -(y(i + 1, j) - y(i - 1, j)) / (2 * C), b = -(y(i, j + 1) - y(i, j - 1)) / (2 * C); tex[k] = 128 + Math.max(-1, Math.min(1, a / 2)) * 127; tex[k + 1] = 128 + Math.max(-1, Math.min(1, b / 2)) * 127; tex[k + 2] = -y(i, j) / PRESS * 255; tex[k + 3] = 255 }
  const at = (x, z) => { const [u, v] = F.uv(x, z), a = (u - u0) / C, b = (v - v0) / C, i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j; return (y(i, j) * (1 - p) + y(i + 1, j) * p) * (1 - q) + (y(i, j + 1) * (1 - p) + y(i + 1, j + 1) * p) * q }

  /* 그물: 평평한 곳은 20m 한 칸, 눌린 모서리는 2.5m 까지 쪼갠다 */
  const col = (() => { const c = new Color(PAL.sheet); return [c.r, c.g, c.b] })(), ids = new Map(), flag = [MAT.sheet[0], MAT.sheet[1], 2, 1]
  const node = (i, j) => { const k = j * W + i; if (!ids.has(k)) { const [x, z] = F.xz(u0 + i * C, v0 + j * C); ids.set(k, g.v(x, y(i, j), z, 0, 1, 0, col, flag)) } return ids.get(k) }
  const leaf = [], cell = (i, j, n) => { if (i >= W - 1 || j >= H - 1) return; const e = F.deepIn(u0 + (i + n / 2) * C, v0 + (j + n / 2) * C); if (e < -n * C) return
    let off = 0; const A = y(i, j), B = y(i + n, j), Q = y(i + n, j + n), E = y(i, j + n); for (let b = 0; b <= n; b++) for (let a = 0; a <= n; a++) { const s = a / n, t = b / n, q = t < s ? A + (B - A) * s + (Q - B) * t : A + (Q - E) * s + (E - A) * t; off = Math.max(off, Math.abs(y(i + a, j + b) - q)) }
    if (n > 2 && (off > (n > 4 ? 0.6 : 1.7) || i + n > W - 1 || j + n > H - 1 || e < n * C + 12)) { const h = n / 2; for (const [a, b] of [[0, 0], [h, 0], [0, h], [h, h]]) cell(i + a, j + b, h); return }
    if (e < 10 || i + n > W - 1 || j + n > H - 1) return; leaf.push([i, j, n]); node(i, j); node(i + n, j); node(i + n, j + n); node(i, j + n) }
  for (let j = 0; j < H; j += 16) for (let i = 0; i < W; i += 16) cell(i, j, 16)
  /* 크기가 다른 칸이 만나는 변은 작은 칸의 꼭짓점까지 이어 실틈을 없앤다 */
  for (const [i, j, n] of leaf) { const P = [], e = (a, b) => { const q = ids.get(b * W + a); if (q !== undefined) P.push(q) }; for (let k = 0; k < n; k++) e(i + k, j); for (let k = 0; k < n; k++) e(i + n, j + k); for (let k = 0; k < n; k++) e(i + n - k, j + n); for (let k = 0; k < n; k++) e(i, j + n - k)
    if (P.length === 4) { g.tri(P[0], P[1], P[2]); g.tri(P[0], P[2], P[3]); continue } const m = node(i + n / 2, j + n / 2); P.forEach((a, k) => g.tri(m, a, P[(k + 1) % P.length])) }
  /* 말아 올린 테두리 */
  const [hu, hv] = F.half, [mu, mv] = F.mid, prof = [[16, 0.03, 0, 1], [13, 0.05, 0, 1], ...Array.from({ length: 7 }, (_, k) => { const t = k / 6 * Math.PI; return [6.5 + 6.5 * Math.cos(t), 0.05 + 5 * Math.sin(t), Math.cos(t), Math.sin(t)] }), [0, -PRESS - 3, -1, 0]], rim = [], plain = [MAT.sheet[0], MAT.sheet[1], 2, 0]
  for (const [cx, cy, t0] of [[hu - ROUND, hv - ROUND, 0], [-hu + ROUND, hv - ROUND, 1], [-hu + ROUND, -hv + ROUND, 2], [hu - ROUND, -hv + ROUND, 3]]) for (let k = 0; k <= 8; k++) { const t = (t0 + k / 8) * Math.PI / 2, a = Math.cos(t), b = Math.sin(t); rim.push(prof.map(([e, h, n, up]) => { const [x, z] = F.xz(mu + cx + a * (ROUND - e), mv + cy + b * (ROUND - e)), [nx, nz] = F.xz(-a * n, -b * n), l = Math.hypot(nx, up, nz) || 1; return g.v(x, h, z, nx / l, up / l, nz / l, col, plain) })) }
  for (let i = 0; i < rim.length; i++) { const A = rim[i], B = rim[(i + 1) % rim.length]; for (let k = 0; k < prof.length - 1; k++) { g.tri(A[k], A[k + 1], B[k + 1]); g.tri(A[k], B[k + 1], B[k]) } }
  return { at, tex, W, H, size: [(W - 1) * C, (H - 1) * C] }
}
