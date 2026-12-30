// 대화 무리가 놓일 자리를 셈한다. 화면 그리기와 무관해 node 에서도 돈다. 좌표는 z 가 위
// 카메라와 땅의 휨은 승인된 시안(stills/stills3.py 의 talk2, talkm)의 값이다. 1위 무리는 크게 한자리에, 나머지 여덟은 늘 같은 차례로 놓고 겹치는 만큼만 비킨다
import { GROUPS } from './topics.js'

const rad = Math.PI / 180, { min, max, hypot, cos, sin, sqrt } = Math
export const STAGE = {
  wide: {
    W: 1440, H: 900, pitch: 18, dist: 39, look: [0, 0, 1.6], lens: 57.9, shift: [-0.14, 0], curve: [60, 10000, 0.8, 1.35], tag: 15, gap: 22,
    loose: 1.12, deep: 1, big: { s: 0.66, wide: 1.3, turn: -40, at: [540, 668], w: 440, h: 236 }, rest: { s: 0.4, wide: 1.1 }, rows: { x: [774, 1414], y: [524, 846] }, area: [180, 500, 1440, 890],
    globe: { r: 7.62, at: [1062, 424], deep: 12.2, face: 36 }
  },
  tall: {
    W: 390, H: 844, pitch: 28, dist: 24, look: [0, 0, 1], lens: 48, shift: [0, 0.008], curve: [70, 9000, 1, 1.7], tag: 13, gap: 7,
    loose: 1.07, deep: 1.12, big: { s: 0.58, wide: 0.98 }, rest: { s: 0.31, wide: 1.06 }, rows: { x: [10, 380], y: [445, 700] }, area: [0, 436, 390, 704],
    globe: { r: 5.41, at: [195, 412], deep: 9.4, face: 50 }
  }
}

/* ---------- 땅과 카메라. like/layout.js 와 같은 식이다. 그 파일을 부르면 나라 모양 192KB 가 딸려 와서 따로 둔다 ---------- */
export function drop(S, x, y) { const [c0, c1, c2, c3] = S.curve, d = hypot((x > 0 ? c2 : 1) * x, (y < 0 ? 0.8 : c3) * y); return d * d / c0 + d ** 4 / c1 }
export function slope(S, x, y) { const [c0, c1, c2, c3] = S.curve, a = x > 0 ? c2 : 1, b = y < 0 ? 0.8 : c3, d2 = (a * x) ** 2 + (b * y) ** 2, k = 2 / c0 + 4 * d2 / c1; return [k * a * a * x, k * b * b * y] }
export const zoomOf = (S) => S.lens / 36 * max(S.W, S.H)
export function project(S, x, y, z) { const m = max(S.W, S.H), F = zoomOf(S), p = S.pitch * rad, dx = x - S.look[0], dy = y - S.look[1], dz = z - S.look[2], c = S.dist + dy * cos(p) - dz * sin(p), u = dy * sin(p) + dz * cos(p); return [S.W / 2 - S.shift[0] * m + F * dx / c, S.H / 2 + S.shift[1] * m - F * u / c] }
/** 화면 점에 깊이 y 로 놓이는 자리. 지구본의 가운데를 정할 때 쓴다 */
export function place(S, px, py, y) { const m = max(S.W, S.H), F = zoomOf(S), p = S.pitch * rad, a = (px - S.W / 2 + S.shift[0] * m) / F, b = (S.H / 2 + S.shift[1] * m - py) / F, dy = y - S.look[1], dz = (b * (S.dist + dy * cos(p)) - dy * sin(p)) / (cos(p) + b * sin(p)), c = S.dist + dy * cos(p) - dz * sin(p); return [S.look[0] + a * c, y, S.look[2] + dz] }
export function ground(S, px, py) {
  let x = 0, y = -4; const f = (a, b) => { const q = project(S, a, b, -drop(S, a, b)); return [q[0] - px, q[1] - py] }
  for (let i = 0; i < 60; i++) { const e = 1e-3, [a, b] = f(x, y); if (Math.abs(a) + Math.abs(b) < 1e-3) break; const [ax, ay] = f(x + e, y), [bx, by] = f(x, y + e), A = (ax - a) / e, B = (bx - a) / e, C = (ay - b) / e, D = (by - b) / e, det = A * D - B * C, dx = (a * D - B * b) / det, dy = (A * b - a * C) / det, k = min(1, 1.5 / max(1e-9, hypot(dx, dy))); x -= k * dx; y -= k * dy }
  return [x, y]
}
/** 땅보다 덜 기울인 앉음새. [x축, y축, z축] */
export function tilt(S, x, y) { const [a, b] = slope(S, x, y), l = hypot(a, b, 1), n = [a / l, b / l, 1 / l + 0.8], k = hypot(...n), [nx, ny, nz] = n.map((v) => v / k), q = 1 / (1 + nz); return [[1 - nx * nx * q, -nx * ny * q, -nx], [-nx * ny * q, 1 - ny * ny * q, -ny], [nx, ny, nz]] }
const box0 = () => [1e9, 1e9, -1e9, -1e9], grow = (b, x, y) => { if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y }
export const hits = (a, b, gx = 0, gy = 0) => a[0] < b[2] + gx && b[0] < a[2] + gx && a[1] < b[3] + gy && b[1] < a[3] + gy

/* ---------- 무리 모양. 가운데부터 채워 나가서 개수가 하나 줄면 맨 바깥 조각 하나만 빠진다 ---------- */
const heaps = {}
/** turn 은 길쭉한 쪽을 돌리는 각. 비탈에 놓인 무리가 화면에서 기울어 보이지 않게 한다 */
export function heap(wide, WIDE = 1.07, turn = 0) {
  const key = [wide, WIDE, turn].join('/'), tc = cos(turn * rad), ts = sin(turn * rad); if (heaps[key]) return heaps[key]; let q = 20261 + wide * 100 | 0; const R = () => { q = q + 0x6d2b79f5 | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  // 네모 둘이 닿는지. 어느 한 변의 방향에서라도 떨어져 보이면 안 닿은 것
  const apart = (p, x, y, a) => { const dx = x - p[0], dy = y - p[1], d = dx * dx + dy * dy; if (d > 2 * WIDE * WIDE) return true; if (d < WIDE * WIDE) return false; const r = WIDE / 2 * (1 + Math.abs(cos(a - p[2])) + Math.abs(sin(a - p[2]))); return [p[2], a].some((t) => { const c = cos(t), s = sin(t); return max(Math.abs(dx * c + dy * s), Math.abs(dy * c - dx * s)) >= r }) }
  const P = [[0, 0, 8 * rad]]
  while (P.length < 72) { let best = null, low = 1e9; const far = (0.9 + 0.68 * sqrt(P.length)) * WIDE / 1.07; for (let k = 0; k < 700; k++) { const a = R() * 2 * Math.PI, d = far * sqrt(R()), v = d + (WIDE > 1.1 ? 0.7 : 0.25) * R(), t = (R() * 84 - 42) * rad; if (v >= low) continue; const u = d * wide * cos(a), w = d / wide * sin(a), x = u * tc - w * ts, y = u * ts + w * tc; if (P.every((p) => apart(p, x, y, t))) { low = v; best = [x, y, t] } } if (best) P.push(best) }
  return heaps[key] = P
}

/** 무리 하나를 화면 자리(px)에 놓는다. b 는 조각들이 화면에서 차지하는 네모 */
function pile(S, s, wide, g, n, px, py, turn = 0) {
  const [X, Y] = ground(S, px, py), B = tilt(S, X, Y), fx = g % 2 ? -1 : 1, fy = g % 4 > 1 ? -1 : 1, out = [], b = box0()
  for (const [u, v, a] of heap(wide, S.loose, turn * fx * fy).slice(0, n)) {
    const x = X + u * fx * s, y = Y + v * fy * s * S.deep, t = { g, x, y, z: -drop(S, x, y), yaw: a * fx * fy, s }, c = cos(t.yaw) * s * 0.46, d = sin(t.yaw) * s * 0.46
    for (const [i, j] of [[c - d, d + c], [c + d, d - c], [-c - d, c - d], [d - c, -d - c]]) for (const h of [0, 0.8 * s]) grow(b, ...project(S, x + B[0][0] * i + B[1][0] * j + B[2][0] * h, y + B[0][1] * i + B[1][1] * j + B[2][1] * h, t.z + B[0][2] * i + B[1][2] * j + B[2][2] * h))
    out.push(t)
  }
  return { out, b }
}
/** 가운데 자리들을 되도록 지키면서 서로 gap 만큼 떨어뜨린다. 못 하면 null */
function spread(want, w, x0, x1, gap) {
  const n = want.length, c = [...want]; if (w.reduce((s, v) => s + v, 0) + gap * (n - 1) > x1 - x0) return null
  for (let k = 0; k < 60; k++) { for (let i = 0; i + 1 < n; i++) { const d = (w[i] + w[i + 1]) / 2 + gap - (c[i + 1] - c[i]); if (d > 0) { c[i] -= d / 2; c[i + 1] += d / 2 } } c[0] = max(c[0], x0 + w[0] / 2); c[n - 1] = min(c[n - 1], x1 - w[n - 1] / 2) }
  for (let i = 1; i < n; i++) c[i] = max(c[i], c[i - 1] + (w[i - 1] + w[i]) / 2 + gap); for (let i = n - 1, r = x1; i >= 0; i--) { c[i] = min(c[i], r - w[i] / 2); r = c[i] - w[i] / 2 - gap } return c
}

/** 주황 무리의 이름표 아랫줄. 색이 무슨 뜻인지 그 자리에서 알게 한다 */
export const MOST = '가장 많은 주제'
/** T 는 talk() 가 준 것. measure(글, 크기, 굵기) 는 글자 폭, zoom 은 시안 1점이 화면 몇 px 인지, tag 는 이름표 글자 크기(px) */
export function arrange(T, mode, { measure = (t, px) => [...t].reduce((a, c) => a + (c === ' ' ? 0.23 : c < 'a' ? 0.61 : 0.86), 0) * px, zoom = 1, tag } = {}) {
  const S = STAGE[mode], tall = mode === 'tall', px = (tag ?? S.tag * zoom) / zoom, line = px * 1.32, lift = 4, { x: [x0, x1], y: [y0, y1] } = S.rows
  const label = (g) => measure(GROUPS[g] + ' ' + T.dots[g], px, 700) + 0.45 * px, others = GROUPS.map((_, g) => g).filter((g) => g !== T.top), rowA = others.slice(0, 4).filter((g) => T.dots[g]), rowB = others.slice(4).filter((g) => T.dots[g])
  const even = (k, a, b) => Array.from({ length: k }, (_, i) => a + (b - a) * (i + 0.5) / k), clusters = []
  const put = (g, s, wide, x, y) => { const p = pile(S, s, wide, g, T.dots[g], x, y, g === T.top ? S.big.turn : 0), c = { g, name: GROUPS[g], n: T.dots[g], top: g === T.top, at: [x, y], s, tokens: p.out, box: p.b }, w = label(g), m = (p.b[0] + p.b[2]) / 2; c.tag = [m - w / 2, p.b[3] + lift, m + w / 2, p.b[3] + lift + line * (c.top ? 1.94 : 1)]; if (c.top) { const h = max(w, measure(MOST, px * 0.94, 500)) / 2; c.tag[0] = m - h; c.tag[2] = m + h } return c }
  const size = (g, s, wide, x, y) => { const c = put(g, s, wide, x, y); const l = x - min(c.box[0], c.tag[0]), r = max(c.box[2], c.tag[2]) - x; return { w: l + r, off: (l - r) / 2, up: y - c.box[1], dn: c.tag[3] - y } }

  for (let k = 1, gap = S.gap; k > 0.5; k -= 0.05) {
    clusters.length = 0; const s = S.rest.s * k, wide = S.rest.wide, R = tall ? [rowA, rowB.slice(0, 2), rowB.slice(2)] : [rowA, rowB], col = (i, w) => i ? x1 - w / 2 : x0 + w / 2, slot = R.map((row, i) => tall && i ? row.map((_, j) => col(j, 90)) : even(row.length, x0, x1)); if (k < 0.8) gap = S.gap * 0.6
    // 줄 높이를 먼저 재고 남는 틈을 나눈다. 가로는 두 줄, 폰은 뒤에 한 줄을 두고 1위의 양옆에 둘씩
    let ys = R.map((_, i) => y0 + (y1 - y0) * (i + 0.5) / R.length), D, free = 0
    for (let t = 0; t < 2; t++) { D = R.map((row, i) => row.map((g, j) => size(g, s, wide, slot[i][j], ys[i]))); const H = D.map((d) => [max(0, ...d.map((q) => q.up)), max(0, ...d.map((q) => q.dn))]); free = y1 - y0 - H.reduce((a, h) => a + h[0] + h[1], 0); let y = y0 + (tall ? 0 : free * 0.12); ys = H.map(([u, d]) => { const c = y + u; y += u + d + free * (tall ? 0.5 : 0.66); return c }) }
    if (free < 8) continue
    const X = R.map((_, i) => tall && i ? D[i].map((d, j) => col(j, d.w)) : spread(slot[i], D[i].map((d) => d.w), x0, x1, gap)); if (X.some((x) => !x)) continue
    R.forEach((row, i) => row.forEach((g, j) => clusters.push(put(g, s, wide, X[i][j] + D[i][j].off, ys[i]))))
    // 1위 무리는 남은 자리에 들어갈 만큼 크게
    const B = S.big; let at = B.at, room = [B.w, B.h]
    if (tall) { const side = clusters.filter((c) => rowB.includes(c.g)), top = max(y0, ...clusters.filter((c) => rowA.includes(c.g)).map((c) => c.tag[3])) + 9, l = max(x0, ...side.filter((c) => c.at[0] < 195).map((c) => max(c.box[2], c.tag[2]))), r = min(x1, ...side.filter((c) => c.at[0] > 195).map((c) => min(c.box[0], c.tag[0]))); at = [(l + r) / 2, (top + y1) / 2]; room = [r - l - 14, y1 - top] }
    let big; for (let z = B.s; z > 0.24; z -= 0.02) { big = put(T.top, z, B.wide, ...at); const [dx, dy] = [at[0] - (big.box[0] + big.box[2]) / 2, at[1] - (big.box[1] + big.tag[3]) / 2]; big = put(T.top, z, B.wide, at[0] + dx, at[1] + dy); if (max(big.box[2] - big.box[0], big.tag[2] - big.tag[0]) <= room[0] && big.tag[3] - big.box[1] <= room[1]) break }
    clusters.unshift(big); break
  }
  let bad = clusters.length ? 0 : 1; const B = clusters.flatMap((c) => [[c, c.box], [c, c.tag]]); for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (B[i][0] !== B[j][0] && hits(B[i][1], B[j][1])) bad++
  return { S, mode, clusters, tokens: clusters.flatMap((c) => c.tokens), bad }
}

/** 화면 가로 자리마다 언덕이 하늘과 만나는 높이. 지구본에서 언덕 뒤로 숨은 곳을 가린다 */
const skies = {}
export function sky(S, mode) {
  const Y = skies[mode] ??= (() => { const Y = Array(61).fill(1e9), at = (x) => Math.round(x / S.W * 60); for (let x = -26; x <= 26; x += 0.1) for (let y = -14; y <= 14; y += 0.25) { const [u, v] = project(S, x, y, -drop(S, x, y)), i = at(u); if (i >= 0 && i <= 60 && v < Y[i]) Y[i] = v } return Y })()
  return (px) => Y[max(0, min(60, Math.round(px / S.W * 60)))]
}
