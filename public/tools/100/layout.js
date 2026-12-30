// 100명을 땅 위에 세우는 규칙. 그림 도구를 쓰지 않아서 node 에서도 그대로 돌려 셀 수 있다.
// 자리는 바닥 좌표(x 오른쪽, y 뒤쪽), 화면 자리는 시안 크기(가로 1440x900, 폰 390x844)의 점이다.
const { sin, cos, atan2, hypot, PI, max, min, abs, round, ceil, floor, sqrt } = Math, rad = (d) => d * PI / 180

/* ---------- 카메라와 땅: 시안의 값 ---------- */
export const STAGE = {
  wide: { W: 1440, H: 900, pitch: 29, dist: 42.5, look: [0, 0, -1], lens: 57.9, shift: [-0.158, 0.012], hill: [60, 10000, 0.8, 1.35], num: { h: 4.2, x: -0.25, y: 3.2 }, tag: { px: 15, line: 18, gap: 10, far: 16 }, near: { gap: 0.5, see: 0.55, slack: 0.08 } },
  tall: { W: 390, H: 844, pitch: 46, dist: 26, look: [0, 3.9, 0], lens: 36, shift: [0, 0.045], hill: [150, 26000, 1, 0.95], num: { h: 3, x: 0.2, y: 2.4 }, tag: { px: 13, line: 16, gap: 4, far: 8 }, near: { gap: 0.32, see: 1.15, slack: 0.06 } },
}
export const drop = (S, x, y) => { const [a, b, kx, ky] = S.hill, d = hypot((x > 0 ? kx : 1) * x, (y < 0 ? 0.8 : ky) * y); return d * d / a + d ** 4 / b }
export const slope = (S, x, y, e = 0.02) => [(drop(S, x + e, y) - drop(S, x - e, y)) / (2 * e), (drop(S, x, y + e) - drop(S, x, y - e)) / (2 * e)]
/** 바닥 위 z 만큼 높은 점이 시안 크기 화면의 어디에 찍히는지 [x, y, 1칸이 몇 점인지] */
export function project(S, x, y, z, lift = -drop(S, x, y)) {
  const p = rad(S.pitch), F = S.lens / 36 * max(S.W, S.H), M = max(S.W, S.H), dy = y - S.look[1] + cos(p) * S.dist, dz = z + lift - S.look[2] - sin(p) * S.dist, k = F / (dy * cos(p) - dz * sin(p))
  return [S.W / 2 - S.shift[0] * M + (x - S.look[0]) * k, S.H / 2 + S.shift[1] * M - (dy * sin(p) + dz * cos(p)) * k, k]
}
/** 땅이 카메라 쪽을 보는 정도. 0 이면 언덕 너머 */
export function facing(S, x, y) { const [a, b] = slope(S, x, y), p = rad(S.pitch); return (-b * cos(p) + sin(p)) / hypot(a, b, 1) }

/* ---------- 자세 ---------- */
const VAR = { stand: ['stand', 'stand2', 'stand4', 'stand3', 'stand5'], walk: ['walk', 'walk2', 'walk4', 'walk3'], hold: ['hold', 'hold2'], up: ['up', 'up2'], phone: ['phone', 'phone2'], sit: ['sit', 'sit2', 'sit3', 'sit4'], floor: ['floor', 'floor2', 'floor4', 'floor3', 'floor5'], lie: ['lie', 'lie2'] }
export const TALL = (pose) => pose.startsWith('floor') ? 0.66 : pose.startsWith('sit') ? 0.7 : pose.startsWith('lie') ? 0.25 : 1.02
const face = (px, py, x, y) => atan2(x - px, -(y - py)) * 180 / PI
const noise = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
/** n 을 cap 이하로 고르게 나눈다. 6명씩이면 13 → 5, 4, 4 */
const split = (n, cap) => { const m = ceil(n / cap); return Array.from({ length: m }, (_, i) => floor(n / m) + (i < n % m ? 1 : 0)) }

class Kit {
  constructor(used, seed) { this.who = []; this.props = []; this.used = used; this.R = noise(seed) }
  turn(p) { if (!VAR[p]) return p; const v = VAR[p], i = this.used[p] ?? 0; this.used[p] = i + 1; return v[(i + floor(i / v.length)) % v.length] }
  // f 는 한 소품에 딸린 것들이 함께 쓰는 자리. 없으면 저마다 땅에 선다
  add(pose, x, y, yaw = 0, z = 0, f = null, q = null) { this.who.push({ pose: this.turn(pose), x, y, z: z + (f && !q ? 0.05 : 0), yaw, f, q }); return this.who.at(-1) }
  prop(geo, x = 0, y = 0, yaw = 0, f = null, o = {}) { this.props.push({ geo, x, y, z: o.z ?? (f ? 0 : -0.05), yaw, f, sx: o.sx ?? 1 }) }
}

/* ---------- 묶음마다 한 벌(소품 하나와 거기 딸린 사람들). 자리와 각도는 stills2.py 의 g_* ---------- */
const F = (x, y, yaw = 0) => ({ x, y, yaw })
const UNIT = {
  sleep: { cap: 2, w: 1.5, d: 2.05, put(g, n, x, y, i, cols) {
    const c = cols === 3 && i < 3 ? (i - 1) * 1.75 : 0, f = F(cols === 3 ? x - (i % 3 - 1) * 1.5 + (i % 3 - 1) * 1.75 : x, y, cols === 3 ? -5.2 * (i % 3 - 1) : 0); g.prop('bed', 0, 0, 0, f, { z: 0 })
    const L = [[[-0.3, 6, 0], [0.31, -5, 55]], [[-0.32, -7, -50], [0.3, 5, 10]], [[-0.3, 4, 40], [0.32, -8, -12]]][i % 3]
    for (const [px, a, roll] of n === 1 ? [L[i % 2]] : L) g.add('lie', px, -0.36, 0, 0.42, f, [a, -79, roll])
  } },
  eat: { cap: 6, w: 2.85, d: 2.6, put(g, n, x, y) {
    const f = F(x, y); g.prop('table', 0, 0, 0, f)
    for (let i = 0; i < n; i++) { const a = rad(n === 6 ? [-24, 24, 68, 112, 156, 204][i] : n === 1 ? 200 : 200 + i * (n < 4 ? 140 / (n - 1) * -1 : 360 / n)), u = cos(a), v = sin(a); g.prop('stool', u * 1.1, v * 1.1, 0, f); g.add('sit', u * 1.1, v * 1.1, a * 180 / PI - 90, 0.3, f); g.prop('bowl', u * 0.46, v * 0.46, 0, f) }
  } },
  work: { cap: 5, w: 3.75, d: 2.1, put(g, n, x, y, i, cols) {
    const f = F(x, y, cols === 1 ? -5 : 0), X = n === 5 ? [-1.3, -0.72, 0.04, 0.68, 1.26] : Array.from({ length: n }, (_, k) => (k - (n - 1) / 2) * 0.68); g.prop('desk', 0, 0, 0, f, { sx: n === 5 ? 1 : (n * 0.68 + 0.3) / 3.3 })
    X.forEach((px, k) => { if (n === 5 && k === 3) return void g.add('hold', px + 0.02, 0.46, -18, 0, f); g.add('sit', px, 0.26, [8, -14, 5, 0, 16][k], 0.33, f); g.prop('cube', px, 0.28, k * 7, f); g.prop('laptop', px, -0.3, [6, -4, 0, 0, 12][k], f) })
    if (n === 5) g.prop('mug', 0.42, -0.3, 0, f)
  } },
  study: { cap: 5, big: 6, w: 2.95, d: 2.2, put(g, n, x, y) {
    const f = F(x, y); g.prop('book', 0, 0, 0, f)
    const P = { 1: [[0.6, 0.3, -8]], 2: [[-0.6, 0.36, 14], [0.62, 0.3, -12]], 3: [[-0.92, 0.38, 14], [-0.3, 0.28, 20], [0.66, 0.36, -10]], 6: [[-0.98, 0.5, 14], [-0.34, 0.46, 10], [0.34, 0.5, -6], [0.98, 0.46, -18], [-0.62, -0.36, 20], [0.66, -0.36, -20]] }[n] ?? [[-0.95, 0.42, 14], [-0.38, 0.3, 24], [0.3, 0.48, -6], [0.98, 0.34, -18], [1.66, -0.35, -40]].slice(0, n)
    for (const [px, py, a] of P) g.add('floor', px, py, a, abs(px) < 1.3 ? 0.17 : 0, f)
  } },
  home: { cap: 10, w: 5, d: 3.1, put(g, n, x, y) {
    g.prop('washer', x + 0.1, y + 0.75)
    for (const [px, py, p, a] of [[0.35, -0.75, 'stand', -6], [-0.72, -0.95, 'hold', 14], [1.1, -0.35, 'hold', -24], [-1.0, 0.95, 'hold', 35], [1.25, 0.9, 'up', -35], [-1.2, -0.15, 'stand4', 40], [1.95, 0.6, 'hold', -30], [-1.7, 0.75, 'stand', 25], [-2.05, -0.3, 'hold', 35], [1.65, -0.95, 'stand', -34]].slice(0, n)) { const w = g.add(p, x + px, y + py, a); if (p === 'hold') w.has = 'basket' }
  } },
  wash: { cap: 11, w: 5.6, d: 3.5, put(g, n, x, y) {
    const tub = n > 2, P = [[-1.4, 0, 'stand4', -30], [-2.6, 0.2, 'stand4', 50], [-0.42, 0, 0, 14], [0.44, 0, 0, -18], [-2.35, -0.85, 'hold', 24], [-0.6, -0.85, 'hold', 18], [-1.5, -1.15, 'stand2', -12], [0.25, -1.3, 'up', 6], [1.15, -0.95, 'stand4', -20], [1.85, -0.35, 'hold', -38], [1.95, 0.75, 'stand', -50]]
    g.prop('vanity', x - 1.75, y + 0.7, 12); const f = F(x + 0.35, y + 0.35); if (tub) g.prop('tub', 0, 0, 0, f)
    for (const [px, py, p, a] of P.slice(0, n)) if (p) { const w = g.add(p, x + px, y + py, a); if (p === 'hold') w.has = 'towel' } else g.add('floor', px, 0.07, a, 0.2, f)
  } },
  meet: { cap: 9, w: 4.4, d: 3.4, put(g, n, x, y) {
    const f = F(x + 0.1, y + 0.75), s = min(3, n); g.prop('sofa', 0, 0, 0, f)
    for (const [px, a] of [[-0.58, 16], [0.66, -24], [0.02, 22]].slice(0, s)) g.add('sit', px, -0.09, a, 0.33, f)
    split(n - s, n - s === 4 ? 4 : 3).forEach((k, i, all) => { const cx = all.length === 1 ? 0 : [-1.2, 1.2][i], cy = [-0.75, -0.85][i]; for (const [px, py, p] of [[[-0.5, 0.12, 'stand4'], [0.42, 0.3, 'stand'], [0.12, -0.55, 'up'], [-0.35, 0.8, 'stand']], [[-0.45, 0.2, 'up'], [0.5, 0.12, 'stand'], [-0.05, -0.55, 'stand4']]][i].slice(0, k)) g.add(p, x + cx + px, y + cy + py, face(px, py, 0, 0) * 0.8) })
  } },
}
const grid = (m, cols, w, d) => Array.from({ length: m }, (_, i) => { const r = floor(i / cols), rows = ceil(m / cols), k = r < rows - 1 ? cols : m - cols * (rows - 1); return [(i % cols - (k - 1) / 2) * w, ((rows - 1) / 2 - r) * d] })

function units(g, id, n, cols, big) {
  const U = UNIT[id], S = split(n, big && U.big || U.cap), narrow = id === 'work' && S[0] < 5 ? S[0] * 0.68 + 0.75 : U.w
  grid(S.length, cols, narrow, U.d).forEach(([x, y], i) => U.put(g, S[i], x + (id === 'eat' && S.length > cols && floor(i / cols) % 2 ? 0.35 : 0), y, i, S.length <= cols ? cols : 0))
}
/**
 * 「이동」이 주인공일 때. 굽은 길 하나를 여럿이 저마다 걷는다. 앞쪽 사람은 오른쪽으로, 뒤쪽 일부는 맞은편에서 온다.
 * 자리는 그때까지 선 사람들에게서 가장 먼 곳을 하나씩 고르되 바라는 거리를 사람마다 달리해서, 줄이 생기지 않고 한 명씩 세어진다
 */
const ROAD = { wide: { span: [13.4, 12, 10.6], fall: -0.1, wave: 0.5, a: 0.66, b: 1.35, room: 0.92, wide: 0.75 }, tall: { span: [8.6, 7.8, 7], fall: -0.2, wave: 0.55, a: 0.78, b: 1.12, room: 1, wide: 1.15 } }
function stream(g, n, mode, cols, u) {
  const { span, fall, wave, a, b, room, wide } = ROAD[mode], L = span[cols - 1] / u, k = 2 * PI / L, half = max(wide, n * a * b * room / L / 2), mid = (x) => fall * x + wave * sin(k * x * 0.95 + 0.5), P = []
  for (let i = 0; i < n; i++) {
    const want = 0.8 + g.R() * 0.45; let best = null
    for (let t = 0; t < 90; t++) { const x = (g.R() - 0.5) * L, v = g.R() * 2 - 1, y = mid(x) + v * half * (0.82 + 0.18 * cos(k * x)), d = P.reduce((m, q) => min(m, hypot((x - q.x) / a, (y - q.y) / b)), 9), e = abs(d - want * 1.12) + (d < 0.8 ? 5 : 0) + g.R() * 0.12; if (!best || e < best.e) best = { x, y, v, e } }
    P.push(best)
  }
  for (const { x, y, v } of P) { const s = atan2(fall + wave * k * 0.95 * cos(k * x * 0.95 + 0.5), 1) * 180 / PI, back = v > 0.25 && g.R() < 0.62, turn = (g.R() - 0.5) * 40; g.add('walk', x, y, back ? max(-86, -66 - s * 0.7 + turn) : min(86, 62 + s * 0.7 + turn)) }
}
function walkers(g, n, cols, wide = 1) {
  if (n <= 7) return [[-0.15, 0.1], [-0.95, 0.95], [0.25, -0.85], [0.8, 0.75], [-1.35, -0.6], [1.4, -0.2], [-1.5, 0.55]].slice(0, n).forEach(([x, y], i) => g.add('walk', x, y, [50, 58, 66, 44, 74, 70, 64][i]))
  grid(n, cols, 1.05 * wide, 0.98 * wide).forEach(([x, y], i) => g.add('walk', x + (floor(i / cols) % 2 ? 0.26 : -0.26) + (g.R() - 0.5) * 0.22, y + (g.R() - 0.5) * 0.24, 44 + g.R() * 30))
}
/** 텔레비전 앞에 둘러앉은 자리. 뒷줄은 앞줄 사이로 엇갈린다 */
function around(n, tv, rings, sq = 1) {
  const P = []
  for (const [i, [r, m, s0, s1]] of rings.entries()) { const k = min(m, n - P.length); for (let j = 0; j < k; j++) { const a = rad(90 + s0 + (s1 - s0) * (k < m ? (j + 0.5) / k : (j + (i % 2 ? 0 : 0.25)) / (m - 0.6))); P.push([tv[0] + r * sin(a) * sq, tv[1] - r * cos(a) * 0.95]) } if (P.length >= n) break }
  return P
}
function lounge(g, n) {
  if (n < 3) return [[0, 0], [0.8, 0.25]].slice(0, n).forEach(([x, y], i) => g.add('floor', x, y, 20 - i * 40))
  const tv = [-1.6, 0]; g.prop('tv', ...tv, 58); const rings = [[1.5, 3], [2.4, 4], [3.3, 5], [4.2, 7], [5.1, 8], [6, 9]].map(([r, m]) => [r, m, -36, 36])
  around(n, tv, rings).forEach(([x, y], i) => i < max(3, n * 0.72) ? g.add('floor', x, y, face(x, y, ...tv) * 0.72 + (g.R() - 0.5) * 26) : g.add(i % 3 === 1 ? 'phone' : 'stand', x, y, face(x, y, ...tv) * 0.5 + (g.R() - 0.5) * 30)); apart(g)
}
const LOUNGE = {      // 주인공일 때. 시안 두 장의 자리 그대로
  wide: { tv: [-4.0, -0.9, 80], big: 1, rings: [[1.55, 3, -34, 34], [2.4, 5, -44, 44], [3.3, 6, -42, 42], [4.2, 8, -44, 42]], lie: [1, 9],
    loose: [[1.15, 1.3, 'stand', 14], [2.35, 1.5, 'phone', -10], [-3.9, 1.55, 'walk', 50], [3.0, 1.75, 'stand', -20], [-3.2, 1.9, 'stand', 30], [2.75, 0.75, 'up', -35], [-2.55, 1.45, 'phone', 15], [3.65, 1.4, 'phone', 10], [-1.95, 1.9, 'stand', 12], [2.35, -0.15, 'stand', -30], [3.5, 0.65, 'stand', -40], [-1.35, 1.35, 'stand', 5], [3.15, -0.2, 'phone', -5], [4.15, 0.9, 'stand', -60], [-3.45, 0.85, 'up', 20], [3.95, -0.25, 'walk', 40], [4.3, 1.95, 'phone', -25],
      [1.6, -1.1, 'stand', -20], [2.6, -1.2, 'phone', -28], [3.6, -1.15, 'stand', -36], [1.75, -2.1, 'up', -18], [2.75, -2.2, 'stand', -30], [3.75, -2.1, 'phone', -20], [5.1, 1.5, 'stand', -40], [5.0, 0.3, 'phone', -46], [4.7, -1.1, 'stand', -40], [1.9, -3.1, 'phone', -14], [2.9, -3.2, 'stand', -22], [3.9, -3.1, 'up', -30], [5.2, 2.4, 'stand', -34], [4.8, -2.4, 'stand', -34]] },
  tall: { tv: [-3.1, -1.35, 76], big: 0.92, rings: [[1.5, 3, -36, 36], [2.4, 5, -46, 46], [3.35, 6, -46, 44], [4.3, 8, -46, 36]], lie: [1, 9],
    loose: [[0.3, 1.45, 'stand', 10], [2.5, 1.9, 'phone', -20], [-3.5, 1.9, 'stand', 30], [3.1, 1.2, 'stand', -35], [-2.9, 1.2, 'phone', 15], [1.35, 1.2, 'stand', -14], [-2.35, 1.95, 'walk', 40], [3.75, 1.95, 'stand', -20], [-2.0, 1.0, 'stand', 8], [2.2, 0.95, 'up', -12], [-1.35, 1.55, 'stand', -10], [3.9, 0.9, 'walk', -50], [-3.9, 0.9, 'up', 25], [3.0, 0.2, 'phone', -5], [-0.5, 1.1, 'phone', 6], [3.75, -0.1, 'stand', -40], [-3.2, 0.2, 'phone', 20],
      [2.1, -0.7, 'stand', -30], [3.2, -0.9, 'stand', -20], [2.4, -1.7, 'phone', -30], [3.5, -1.9, 'up', -24], [2.0, -2.7, 'stand', -30], [3.0, -2.8, 'phone', -20], [2.3, -3.7, 'stand', -24], [3.3, -3.8, 'stand', -30], [-3.6, -3.2, 'stand', 30], [-2.9, -4.1, 'phone', 24], [-3.7, -4.5, 'stand', 30], [2.7, -4.7, 'up', -20], [-2.0, -4.9, 'stand', 10], [1.7, -4.9, 'stand', -12]] },
}
function living(g, n, mode) {
  const L = LOUNGE[mode], s = min(22, round(n * 0.57)); g.prop('tv', L.tv[0], L.tv[1], L.tv[2])
  around(s, L.tv, L.rings, 1.02).forEach(([x, y], i) => { x += (g.R() - 0.5) * 0.1; y += (g.R() - 0.5) * 0.1; const yw = face(x, y, ...L.tv); L.lie.includes(i) && s > 9 ? g.add('lie', x + 0.1, y, 0, 0.13, null, [yw + 78, -90, -80]) : g.add('floor', x, y, yw * 0.72 + (g.R() - 0.5) * 28) })
  for (const [x, y, p, a] of L.loose.slice(0, n - s)) g.add(p, x, y, a)
  apart(g)
}
/** 바닥에 있는 사람들끼리 닿아 있으면 조금씩 벌린다 */
function apart(g) {
  const R = (w) => w.q ? 0.5 : w.pose.startsWith('floor') ? 0.32 : 0.21, C = (w) => { const [a, b] = w.q ? turnXY(0, 0.42, w.q[0]) : w.pose.startsWith('floor') ? turnXY(0, -0.17, w.yaw) : [0, 0]; return [w.x + a, w.y + b] }
  for (let t = 0; t < 60; t++) for (const [i, a] of g.who.entries()) for (const b of g.who.slice(i + 1)) { const [ax, ay] = C(a), [bx, by] = C(b), dx = bx - ax, dy = by - ay, d = hypot(dx, dy) || 0.01, o = R(a) + R(b) - d; if (o > 0) { const m = o * 0.3 / d; a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m } }
  untangle(g)
}
/** 위에서 본 인형의 테두리(shapes.json 의 hull). 누운 사람은 긴 네모 */
const LAID = [[-0.13, -0.05], [0.13, -0.05], [0.13, 1.02], [-0.13, 1.02]]
const print = (w) => (w.q ? LAID : GEO.hull[w.pose]).map(([a, b]) => { const [x, y] = turnXY(a, b, w.q ? w.q[0] : w.yaw); return [w.x + x, w.y + y] })
/** 두 테두리가 가장 얕게 겹친 깊이와, B 를 밀어낼 방향 */
function dig(A, B) {
  let d = 9e9, ux = 0, uy = 0
  for (const P of [A, B]) for (let i = 0; i < P.length; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % P.length], l = hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / l, ny = (x0 - x1) / l; let a0 = 9e9, a1 = -9e9, b0 = 9e9, b1 = -9e9; for (const [x, y] of A) { const v = x * nx + y * ny; a0 = min(a0, v); a1 = max(a1, v) } for (const [x, y] of B) { const v = x * nx + y * ny; b0 = min(b0, v); b1 = max(b1, v) } const p = a1 - b0, q = b1 - a0; if (min(p, q) <= 0) return null; if (p < d) { d = p; ux = nx; uy = ny } if (q < d) { d = q; ux = -nx; uy = -ny } }
  return [d, ux, uy]
}
function untangle(g) {
  for (let t = 0; t < 40; t++) { let any = false; const F = g.who.map(print); for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = g.who[i], b = g.who[j]; if (abs(a.x - b.x) > 1.6 || abs(a.y - b.y) > 1.6) continue; const h = dig(F[i], F[j]); if (!h || h[0] < 0.015) continue; any = true; const m = h[0] * 0.55 + 0.01; a.x -= h[1] * m; a.y -= h[2] * m; b.x += h[1] * m; b.y += h[2] * m; F[i] = print(a); F[j] = print(b) } if (!any) break }
}
const count = (id, n, big) => id === 'move' ? n : split(n, big && UNIT[id].big || UNIT[id].cap).length
const pitch = (id) => id === 'move' ? [1.05, 0.98] : [UNIT[id].w, UNIT[id].d]

/* ---------- 겹침을 재는 상자 ---------- */
let GEO = null
/** shapes.json 을 한 번 넘겨준다. 소품 크기와 인형 발자국을 여기서 읽는다 */
export const learn = (meta) => { GEO = meta }
const turnXY = (x, y, a) => { const c = cos(rad(a)), s = sin(rad(a)); return [x * c - y * s, x * s + y * c] }
export const spotOf = (o) => { if (!o.f) return [o.x, o.y, o.yaw]; const [x, y] = turnXY(o.x, o.y, o.f.yaw); return [o.f.x + x, o.f.y + y, o.f.yaw + o.yaw] }
function boxes(g) {
  const B = []
  for (const w of g.who) { const [x, y, a] = spotOf(w); if (w.q && w.f) { B.push([x - 0.25, x + 0.25, y - 0.4, y + 0.6, 0.55]); continue } const low = w.pose.startsWith('floor'), [fx, fy] = low ? turnXY(0, -0.16, a) : [0, 0], r = w.q ? 0.42 : low ? 0.3 : 0.22; B.push([x + fx - r, x + fx + r, y + fy - r, y + fy + r, w.z + TALL(w.pose)]) }
  for (const p of g.props) { const G = GEO.geo[p.geo], [x, y, a] = spotOf(p); let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9; for (const u of [G.lo[0] * p.sx, G.hi[0] * p.sx]) for (const v of [G.lo[1], G.hi[1]]) { const [q, r] = turnXY(u, v, a); x0 = min(x0, x + q); x1 = max(x1, x + q); y0 = min(y0, y + r); y1 = max(y1, y + r) } B.push([x0, x1, y0, y1, G.hi[2] + p.z]) }
  return B
}
const bound = (B) => B.reduce((a, b) => [min(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), max(a[3], b[3])], [9e9, -9e9, 9e9, -9e9])
function make(id, n, { used, mode, hero, cols, u = 1 }) {
  const g = new Kit(used, id.charCodeAt(0) * 7 + n); g.id = id
  if (id === 'fun') hero ? living(g, n, mode) : lounge(g, n); else if (id === 'move') hero ? stream(g, n, mode, cols, u) : walkers(g, n, cols); else units(g, id, n, cols, hero)
  const b = bound(boxes(g)); if (hero && id === 'fun') { g.mid = [0, 0] } else { g.mid = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2]; const [mx, my] = g.mid; for (const o of [...g.who, ...g.props]) { const t = o.f ?? o; if (!t.moved) { t.x -= mx; t.y -= my; if (o.f) t.moved = 1 } } }
  g.box = boxes(g); g.b = bound(g.box); return g
}

/* ---------- 이름표 ---------- */
export const NAME = { sleep: '잠', wash: '씻고 챙기기', eat: '먹고 마시기', move: '이동', work: '일', study: '공부', home: '집안일과 돌봄', meet: '어울리기', fun: '놀고 쉬기' }
const wide = (t) => [...t].reduce((a, c) => a + (c === ' ' ? 0.24 : /\d/.test(c) ? 0.62 : 0.87), 0)
/** 폰에서는 8명 이상만 이름을 적고 나머지는 흰 숫자로 줄인다(시안과 같음) */
export const short = (mode, n) => mode === 'tall' && n < 8
const tagSize = (S, mode, id, n, k) => short(mode, n) ? [26 / k, 26 / k] : [((wide(NAME[id]) + wide(String(n))) * S.tag.px + 7) / k, S.tag.line / k]

/* ---------- 풀기 ---------- */
// 시안에서 묶음이 서 있던 자리와 이름표를 위(t)에 둘지 앞(b)에 둘지. 주인공이 아닌 「놀고 쉬기」는 주인공이 비운 자리로 간다
const HOME = {
  wide: { meet: [5.2, -0.4, 9, 't'], home: [-6.3, -3.4, 10], wash: [-1.2, -4.8, 11], eat: [2.45, -4.3, 6], move: [6.05, -4.9, 7], work: [-5.4, -8.4, 5], sleep: [-0.5, -9.3, 6], study: [4.1, -8.9, 5] },
  tall: { eat: [-3.55, 5.0, 6], study: [3.55, 4.9, 5], home: [-3.9, 9.3, 10], meet: [0.15, 9.7, 9], wash: [4.35, 9.3, 11], work: [-4.7, 13.9, 5, 't'], sleep: [0.2, 13.8, 6, 't'], move: [4.9, 13.8, 7, 't'] },
}
const MID = {}
function home(mode, id) { const k = mode + id; if (!MID[k]) { const [x, y, n, side = 'b'] = HOME[mode][id], g = make(id, n, { used: {}, mode, cols: id === 'sleep' ? 3 : 1 }); MID[k] = [x + g.mid[0], y + g.mid[1], side] } return MID[k] }
const digits = (n, h) => { let x = 0; const D = [...String(n)].map((d) => { const G = GEO.digit[d], o = { d, x: x + G.adv / 2, w: G.w, seat: G.seat }; x += G.adv; return o }); for (const o of D) o.x = (o.x - x / 2) * h; return D }

/** 바닥에서 앞으로 한 칸 나올 때 화면에서 몇 점 내려오나. 땅이 기운 만큼 앞쪽이 크다 */
const rise = (S, x, y) => max(4, project(S, x, y - 0.5, 0)[1] - project(S, x, y + 0.5, 0)[1])
/** 화면 안에 있어야 하는 자리. 가로는 왼쪽 글을, 폰은 위아래 글을 비켜 간다 */
const LEFT = (y) => y < 346 ? 612 : y < 500 ? 436 : y < 775 ? 418 : 330
function outside(S, mode, x0, x1, y0, y1, h) {
  let dx = 0, dy = 0; const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2
  const [ax, ay, k] = project(S, x0, ym, 0), [bx] = project(S, x1, ym, 0), [, ty] = project(S, xm, y1, h), [, by] = project(S, xm, y0, 0)
  const [L, R, T, B] = mode === 'wide' ? [max(LEFT(ay), LEFT(ty)), 1412, 88, 890] : [10, 380, 252, 700]
  if (ax < L) dx = (L - ax) / k; else if (bx > R) dx = (R - bx) / k
  const v = max(rise(S, xm, by > B ? y0 : y1), k * 0.4); if (by > B) dy = (by - B) / v; else if (ty < T) dy = -(T - ty) / v
  if (facing(S, xm, y1) < (mode === 'wide' ? 0.13 : 0.16)) dy = min(dy, -0.2); return [dx, dy]
}

/* 풀이는 붐비는 칸에서 몇 초가 걸려서 미리 풀어 plan.json 에 둔다(tools/plan.mjs). 화면은 표에서 자리만 읽고 아래 규칙으로 세운다 */
let PLAN = {}
export const usePlan = (p) => { PLAN = p; memo.clear() }
const memo = new Map(), ALL = ['sleep', 'wash', 'eat', 'move', 'work', 'study', 'home', 'meet', 'fun']
export const planKey = (counts) => ALL.map((k) => counts[k] ?? 0).join()
const facts = (counts) => { const ids = ALL.filter((k) => counts[k]), hero = ids.reduce((a, b) => counts[b] > counts[a] ? b : a), n = counts[hero], sit = hero === 'sleep' ? 0 : String(n).length; return { ids, hero, n, sit, inn: n - sit } }
/**
 * 한 시각의 배치. counts { sleep: 6, … }, mode 'wide' | 'tall', zoom 은 시안 1점이 화면 몇 점인지(이름표가 땅에서 차지하는 너비를 정한다).
 * 돌려주는 것: hero, u(모두에게 똑같이 곱하는 크기), num, who[], props[], tags[]
 */
export function arrange(counts, mode, zoom = 1) {
  const pk = planKey(counts), key = mode + zoom.toFixed(2) + pk; if (memo.has(key)) return memo.get(key)
  const S = STAGE[mode], P = PLAN[mode]?.[pk] ?? solve(counts, mode), r = scene0(S, mode, counts, P[0], P[1], P[2]); r.bad = P[3]; r.G.forEach((o, i) => { o.x = P[4][i * 2]; o.y = P[4][i * 2 + 1] })
  const out = finish(S, mode, counts, r, zoom); if (memo.size > 60) memo.delete(memo.keys().next().value); memo.set(key, out); return out
}
/** 큰 숫자가 뒤에 선 남의 무리를 화면에서 얼마나 가리나. 가려진 사람과 소품마다 가려진 몫 */
function veil(L) {
  const N = L.heads.filter((q) => q[4] === 'num'), out = []; for (const q of L.heads) { if (q[4] === 'num' || q[4].startsWith(L.hero) || q[5] < L.num.y) continue; let s = 0; for (const n of N) s += max(0, min(q[2], n[2]) - max(q[0], n[0])) * max(0, min(q[3], n[3]) - max(q[1], n[1])); s /= (q[2] - q[0]) * (q[3] - q[1]); if (s > 0.12) out.push(s) } return out
}
/** 다 세운 뒤 화면에서 얼마나 헷갈리는지. 이름표가 남의 무리에 붙은 것, 무리끼리 겹쳐 보이는 것 */
function muddle(L, strict) {
  let m = 0; for (const t of L.tags) if (t.id !== L.hero || t.dot) m += (t.own >= t.other ? 20 : max(0, t.own + 4 - t.other) * (strict ? 3 : 0.4)) + (t.side ?? 0) * 0.3 + max(0, t.own - t.near) * 0.5
  for (const v of veil(L)) m += strict ? 6 + 16 * v : 1 + 5 * v
  const H = L.heads.map((q) => [q, q[4] === 'num' ? L.hero : ALL.find((i) => q[4].startsWith(i))]).filter((h) => h[1] !== L.hero), A = (b) => (b[2] - b[0]) * (b[3] - b[1])
  for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) { if (H[i][1] === H[j][1]) continue; const a = H[i][0], b = H[j][0], w = min(a[2], b[2]) - max(a[0], b[0]), h = min(a[3], b[3]) - max(a[1], b[1]); if (w > 0 && h > 0 && w * h > 0.15 * min(A(a), A(b))) m += 0.6 }
  return m
}
/** 크기마다 여러 모양을 풀어 보고, 아무도 겹치지 않는 것 가운데 덜 헷갈리고 제자리에서 덜 밀리고 크게 보이는 것을 고른다 */
export function solve(counts, mode, ease = 1, strict = false) {
  const S = STAGE[mode], { hero, inn } = facts(counts), P = pitch(hero === 'fun' ? 'move' : hero), m = hero === 'fun' ? 1 : count(hero, inn, true), SMALL = mode === 'wide' ? 40 : 55; let best = null, got = null
  for (const u of [1, 0.96, 0.92, 0.88, 0.84, 0.8, 0.76, 0.72, 0.68, 0.64, 0.6, 0.56, ...(strict ? [0.53, 0.5] : [])]) {
    if (got && got.cost <= (1 - u) * SMALL) break
    const wmax = (mode === 'wide' ? 13.6 : 9.2) / u, dmax = (mode === 'wide' ? 11 : 12) / u, C = []
    if (hero === 'fun') { C.push(1); if (mode === 'tall') C.push(2) } else if (hero === 'move') C.push(1, 2, 3); else { for (let c = 1; c <= m; c++) if (c * P[0] <= wmax && ceil(m / c) * P[1] <= dmax) C.push(c); const want = mode === 'wide' ? 2.1 : 1.1, off = (c) => abs(Math.log(c * P[0] / (ceil(m / c) * P[1]) / want)); C.sort((a, b) => off(a) - off(b)); C.length = min(C.length, 4) }
    C.forEach((cols, ci) => { for (const lean of strict ? [1, 2.4, 0.45, 1.6, 0.7] : [1, 2.4, 0.45]) for (const [air, hide] of ease < 1 ? [[ease, 0.5]] : strict ? [[1, 1.7], [1, 1.4], [1, 1.1], [0.7, 1.9], [0.7, 1.4]] : mode === 'tall' ? [[2.4, 1.1], [1, 1.1], [1, 0.8], [1, 0.5]] : [[2.4, 0.5], [1, 0.5]]) { const r = settle(S, mode, counts, cols, lean, u, air, hide); if (r.bad >= 0.02) { if (!best || r.bad < best.bad) best = r; continue } let cost = (1 - u) * SMALL + r.moved * 0.35 + ci * 0.6; if (got && cost >= got.cost) continue; cost += muddle(finish(S, mode, counts, r, 1), strict); if (!got || cost < got.cost) got = { ...r, cost } } })
  }
  // air 는 무리 사이를 얼마나 넉넉히 벌려 볼지
  if (got) best = got; else if (strict) return null; else if (ease === 1) return solve(counts, mode, 0.5)      // 자리가 모자란 칸만 사이를 좁힌다
  // 큰 숫자가 남을 가리거나 이름표가 누구 것인지 흐릿하면, 조금 작아지더라도 그것부터 없앤 것을 다시 찾는다
  if (mode === 'tall' && ease === 1 && !strict && got) { const L = finish(S, mode, counts, got, 1); if (veil(L).length || L.tags.some((t) => t.other < t.own + 3)) { const v = solve(counts, mode, 1, true); if (v) return v } }
  const q = (v) => round(v * 100) / 100; return [best.u, best.cols, best.lean, best.bad < 0.02 ? 0 : q(best.bad), best.G.flatMap((o) => [q(o.x), q(o.y)])]
}

/** 묶음을 한 벌씩 만들어 처음 자리에 놓는다 */
function scene0(S, mode, counts, u, cols, lean) {
  const { ids, hero, n, sit, inn } = facts(counts), used = {}, H = make(hero, inn, { used, mode, hero: true, cols, u }), flat = 1 / Math.tan(rad(S.pitch)), h = S.num.h
  let hx = 0, hy, ny = S.num.y; const [, , b2, b3] = H.b
  if (mode === 'wide') hero === 'fun' ? (hx = -0.35 * u, hy = 0.9 + 1.9 * (1 - u)) : (hy = 2.6 - b3 * u)
  else if (hero === 'fun') cols > 1 ? (hy = b2 * (1 - u), ny -= (b3 - b2) * (1 - u)) : (hy = -(1 - u) * 0.6); else { const front = -4.05; ny = max(front + (b3 - b2) * u + 0.6, 0.6); hy = (front + ny - 0.6) / 2 - (b2 + b3) / 2 * u }
  const G = [{ g: H, x: hx, y: hy, fix: true, side: 'n' }]
  if (hero !== 'fun') for (const step of [0, 0.4, 0.8, 1.2, 1.6, 2, -0.4, -0.8]) { G[0].x = step; if (!H.box.some((b) => outside(S, mode, step + b[0] * u, step + b[1] * u, hy + b[2] * u, hy + b[3] * u, b[4] * u)[0])) break }
  const asp = mode === 'wide' ? 1.7 : 1.25, back = mode === 'tall' ? ny - S.num.y : 0
  for (const id of Object.keys(HOME[mode]).concat('fun')) {
    if (id === hero || !counts[id]) continue
    const [x, y, side] = home(mode, id === 'fun' ? hero : id), k = counts[id], m = id === 'fun' ? 1 : count(id, k), [w, d] = id === 'fun' ? [1, 1] : pitch(id)
    let c = 1, e = 9e9; for (let q = 1; q <= m; q++) { const v = abs(Math.log(q * w / (ceil(m / q) * d) / (asp * lean))); if (v < e - 1e-9) { e = v; c = q } }
    if (id === 'sleep' && k <= 6 && k > 4 && lean === 1) c = 3
    const oy = y + back * (y > 8 ? 0.35 : 1); G.push({ g: make(id, k, { used, mode, cols: c }), x, y: oy, side, n: k, ox: x, oy })
  }
  return { u, cols, lean, G, hero, n, sit, D: digits(n, h), nx: S.num.x, ny, flat, h, ids }
}
/** 해가 비추는 쪽. 높이 1 이 바닥에 드리우는 그림자의 길이(scene.js 의 sun 과 같은 방향) */
const SHADE = [0.62 / 0.66, 0.42 / 0.66]
function settle(S, mode, counts, cols, lean, u, air, hide = 0.5) {
  const r = scene0(S, mode, counts, u, cols, lean), { G, hero, D, nx, ny, flat, h } = r
  // 상자: 왼, 오른, 앞, 몸이 가리는 뒤, 머리까지 가리는 뒤, 뒤, 키. 이름표는 따로
  for (const o of G) {
    o.B = o.g.box.map((b) => [b[0] * u, b[1] * u, b[2] * u, b[3] * u + b[4] * u * flat * S.near.see, b[3] * u + b[4] * u * flat * 0.95, b[3] * u, b[4] * u]); o.b = o.g.b.map((v) => v * u); o.top = max(...o.B.map((b) => b[4]))
    if (!o.fix) { const k = project(S, o.x, o.y, 0)[2], [tw, th] = tagSize(S, mode, o.g.id, o.n, k); const v = max(rise(S, o.x, o.y + o.b[2]), k * sin(rad(S.pitch)) * 0.8); o.tw = tw; o.tv = th * k / v; o.gap = S.tag.gap / v; o.far = [S.tag.far * min(1, air) / k, S.tag.far * min(1, air) / v] }
  }
  const all = [...G, { B: D.map((d) => [d.x - d.w * h / 2, d.x + d.w * h / 2, -0.25, 0.25 + h * flat * hide, 0.25 + h * flat * max(hide, 0.97), 0.25, h]), x: nx, y: ny, fix: true, b: [D[0].x - D[0].w * h / 2, D.at(-1).x + D.at(-1).w * h / 2, -0.25, 0.25], top: h * flat + 0.3 }]
  if (mode === 'tall') { const o = all.at(-1); for (const d of D) for (const z of [0.25, 0.5, 0.75, 1]) o.B.push([d.x - d.w * h / 2 + z * h * SHADE[0], d.x + d.w * h / 2 + z * h * SHADE[0], (z - 0.25) * h * SHADE[1], z * h * SHADE[1], z * h * SHADE[1], z * h * SHADE[1], 0]); o.b[1] += h * SHADE[0]; o.top = max(o.top, h * SHADE[1]) }      // 숫자 그림자가 드리우는 바닥도 비운다
  const tag = (o) => o.side === 't' ? [-o.tw / 2, o.tw / 2, o.top + o.gap * 0.6, o.top + o.gap * 0.6 + o.tv] : [-o.tw / 2, o.tw / 2, o.b[2] - o.gap - o.tv, o.b[2] - o.gap]
  for (const o of all) { o.t = o.tw ? tag(o) : null; o.r = [min(o.b[0], o.t?.[0] ?? 9e9), max(o.b[1], o.t?.[1] ?? -9e9), min(o.b[2], o.t?.[2] ?? 9e9), max(o.top, o.t?.[3] ?? -9e9)] }
  let R, L, U, V, hit                                     // B 를 얼마나 밀어야 A 와 떨어지나. 가장 깊이 겹친 만큼
  const put = (a, a3, b, b3, mx, my, dx, dy) => { const r = a[1] + mx - b[0] - dx; if (r <= 0) return; const l = b[1] + dx + mx - a[0]; if (l <= 0) return; const p = a3 + my - b[2] - dy; if (p <= 0) return; const v = b3 + dy + my - a[2]; if (v <= 0) return; hit = true; if (r > R) R = r; if (l > L) L = l; if (p > U) U = p; if (v > V) V = v }
  const gap = S.near.gap * air * u, slack = S.near.slack * u; let bad = 0
  for (let it = 0; it < 300; it++) {
    bad = 0; const soft = it < 220 ? 0.62 : 1
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const A = all[i], B = all[j]; if (A.fix && B.fix) continue
      const dx = B.x - A.x, dy = B.y - A.y, gx = max(gap, A.far?.[0] ?? 0, B.far?.[0] ?? 0), gy = max(gap, A.far?.[1] ?? 0, B.far?.[1] ?? 0); if (dx + B.r[0] > A.r[1] + gx || dx + B.r[1] + gx < A.r[0] || dy + B.r[2] > A.r[3] + gy || dy + B.r[3] + gy < A.r[2]) continue
      R = L = U = V = 0; hit = false
      for (const a of A.B) for (const b of B.B) put(a, a[3], b, b[3], gap, gap * 0.6, dx, dy)
      if (B.t) for (const a of A.B) put(a, a[4], B.t, B.t[3], ...B.far, dx, dy)
      if (A.t) for (const b of B.B) put(A.t, A.t[3], b, b[4], ...A.far, dx, dy)
      if (A.t && B.t) put(A.t, A.t[3], B.t, B.t[3], 0.22, 0.12, dx, dy)
      if (!hit) continue; const px = dx >= 1e-3 * (j - i) ? R : -L, py = dy >= 0 ? U : -V, useX = abs(px) * (mode === 'wide' ? 0.9 : 0.8) < abs(py), over = min(abs(px), abs(py)) - slack; if (over <= 0) continue; bad += over
      const mx = (useX ? px : 0) * soft, my = (useX ? 0 : py) * soft; if (A.fix) { B.x += mx; B.y += my } else if (B.fix) { A.x -= mx; A.y -= my } else { A.x -= mx / 2; A.y -= my / 2; B.x += mx / 2; B.y += my / 2 }
    }
    for (const o of G) { if (o.fix) continue; let dx = 0, dy = 0; const see = (x0, x1, y0, y1, h) => { const [p, q] = outside(S, mode, o.x + x0, o.x + x1, o.y + y0, o.y + y1, h); if (abs(p) > abs(dx)) dx = p; if (abs(q) > abs(dy)) dy = q }; for (const b of o.B) see(b[0], b[1], b[2], b[5], b[6]); see(...o.t, 0); o.x += dx; o.y += dy; bad += max(0, abs(dx) - 0.06) + max(0, abs(dy) - 0.06) }
    if (bad < 0.02 || (it === 130 && bad > 5)) break
    if (it % 60 === 59) for (const o of G) if (!o.fix) { o.x += 0.8 * sin(it * 7 + o.ox * 3); o.y += 0.8 * cos(it * 5 + o.oy) }      // 서로 막혔을 때 살짝 흔든다. 늘 같은 결과
  }
  const H = G[0]; if (hero !== 'fun' || u < 1) for (const b of H.B) { const [p, q] = outside(S, mode, H.x + b[0], H.x + b[1], H.y + b[2], H.y + b[5], b[6]); bad += max(0, abs(p) - 0.1) + max(0, abs(q) - 0.1) }
  return { ...r, bad, moved: G.reduce((a, o) => a + (o.fix ? 0 : hypot(o.x - o.ox, o.y - o.oy)), 0) }
}

function finish(S, mode, counts, r, zoom) {
  const { u, G, D, nx, ny, hero, n, sit, h } = r, who = [], props = []
  for (const o of G) {
    const id = o.g.id, f = (q) => q.f ? { fx: o.x + q.f.x * u, fy: o.y + q.f.y * u, fa: q.f.yaw, x: q.x * u, y: q.y * u } : { fx: o.x + q.x * u, fy: o.y + q.y * u, fa: 0, x: 0, y: 0 }
    for (const w of o.g.who) who.push({ g: id, pose: w.pose, ...f(w), z: w.z * u - (w.f ? 0.05 * u : 0), yaw: w.yaw, q: w.q, has: w.has, u })
    o.g.props.forEach((p, i) => props.push({ key: id + p.geo + o.g.props.slice(0, i).filter((q) => q.geo === p.geo).length, geo: p.geo, ...f(p), z: p.z * u - (p.f ? 0.05 * u : 0), yaw: p.yaw, sx: p.sx, u }))
  }
  for (let i = 0; i < sit; i++) { const d = D[i], [a, b] = d.seat, x = d.d === '4' ? b - 0.12 : (a + b) / 2; who.push({ g: hero, pose: ['sit', 'sit3'][i % 2], fx: nx, fy: ny, fa: 0, x: d.x + x * h, y: -0.06, z: h, yaw: [10, -14][i % 2], up: true, u: 1 }) }
  // 이름표: 마지막에는 실제 화면 자리로 다시 재서, 머리나 다른 이름표에 닿으면 가까운 다른 자리로 옮긴다
  const lean = (p, x, y) => { const [a, b] = slope(S, p.fx, p.fy), l = hypot(a, b, 1), z = 1 / l + 0.8; return -drop(S, p.fx, p.fy) - (a / l * x + b / l * y) / z }
  const heads = [...who.map((w) => { const [x, y] = turnXY(w.x, w.y, w.fa), [px, py, k] = project(S, w.fx + x, w.fy + y, w.z), [, ty] = project(S, w.fx + x, w.fy + y, w.z + TALL(w.pose) * w.u), low = w.q || w.pose.startsWith('floor') ? 0.32 : 0.2; return [px - low * k * w.u, ty, px + low * k * w.u, py + (w.pose.startsWith('floor') ? 0.3 : 0.08) * k * w.u, w.g, w.fy + y] }),
    ...props.filter((p) => !['bowl', 'mug', 'laptop', 'cube'].includes(p.geo)).map((p) => { const [x, y] = turnXY(p.x, p.y, p.fa), M = GEO.geo[p.geo], a = p.yaw + p.fa; let b = [9e9, 9e9, -9e9, -9e9]; for (const i of [M.lo[0] * p.sx, M.hi[0] * p.sx]) for (const j of [M.lo[1], M.hi[1]]) for (const z of [0, M.hi[2]]) { const [q, w] = turnXY(i * u, j * u, a), [X, Y] = project(S, p.fx + x + q, p.fy + y + w, p.z + z * u, lean(p, x + q, y + w)); b = [min(b[0], X), min(b[1], Y), max(b[2], X), max(b[3], Y)] } return [...b, p.key, p.fy + y] }),
    ...D.map((d) => { const [x0, y0] = project(S, nx + d.x - d.w * h / 2, ny, h), [x1, y1] = project(S, nx + d.x + d.w * h / 2, ny, 0); return [x0, y0, x1, y1, 'num'] })]
  const hit = (a, b, p = 0) => max(0, min(a[2], b[2] + p) - max(a[0], b[0] - p)) * max(0, min(a[3], b[3] + p) - max(a[1], b[1] - p)), T = []
  const zone = mode === 'wide' ? (b) => b[0] > LEFT(b[1]) - 20 && b[2] < 1432 && b[3] < 894 && b[1] > 84 : (b) => b[0] > 6 && b[2] < 384 && b[1] > 248 && b[3] < 706
  // 이름표는 남의 무리보다 자기 무리에 뚜렷이 가까워야 한다
  const far = (b, q) => hypot(max(b[0] - q[2], q[0] - b[2], 0), max(b[1] - q[3], q[1] - b[3], 0)), room = mode === 'wide' ? 8 : 6
  const close = S.tag.gap + 2, ask = (id, k, dot, C, near) => { const [w, t] = tagSize(S, mode, id, k, zoom), P = []; for (const [ax, cy, away] of C) { const cx = mode === 'tall' ? min(383 - w / 2, max(7 + w / 2, ax)) : min(1430 - w / 2, ax), b = [cx - w / 2, cy - t / 2, cx + w / 2, cy + t / 2], cover = (near?.all ?? heads).reduce((a, q) => a + hit(b, q, 3) + hit(b, q) * 9, 0) + (zone(b) ? 0 : 400); const side = near ? max(0, near.x[0] - cx, cx - near.x[1]) : 0; let own = 0, other = 99; if (near && cover < 60) { own = 99; for (const q of near.mine) own = min(own, far(b, q)); for (const q of near.not) other = min(other, far(b, q)) } P.push({ b, x: cx, y: cy, own, other, side, cost: cover * 4 + away + max(0, own + room - other) * 5 + (other <= own ? 40 : 0) + own * 0.8 + max(0, own - close) * 5 + side * 2 }) } P.sort((a, b) => a.cost - b.cost); T.push({ id, n: k, dot, P: P.slice(0, 320), at: P[0] }) }
  if (mode === 'wide') { const [x0, y0] = project(S, nx + max(...D.map((d) => d.x + d.w * h / 2)), ny, h), [, y1] = project(S, nx, ny, 0), [w] = tagSize(S, mode, hero, n, zoom); ask(hero, n, false, [0.64, 0.5, 0.35, 0.2, 0.05].map((f, i) => [x0 + 36 + w / 2, y0 + (y1 - y0) * f, i])) }
  for (const o of G.slice(1)) {
    const mine = heads.filter((q) => String(q[4]).startsWith(o.g.id)), b = [min(...mine.map((q) => q[0])), min(...mine.map((q) => q[1])), max(...mine.map((q) => q[2])), max(...mine.map((q) => q[3]))], dot = short(mode, o.n), [w, t] = tagSize(S, mode, o.g.id, o.n, zoom), cx = (b[0] + b[2]) / 2, g = S.tag.gap / zoom, C = [], up = o.side === 't'
    for (let d = -84; d <= 84; d += 7) { for (let e = -36; e <= 30; e += 3) C.push([cx + d, b[3] + g + e + t / 2, abs(d) * 0.5 + abs(e) * 1.2 + (up ? 26 : 0)]); for (let e = 0; e <= 24; e += 3) C.push([cx + d, b[1] - g * 0.7 - e - t / 2, abs(d) * 0.5 + e * 1.2 + (up ? 0 : 26)]) }
    for (const f of [0.5, 0.3, 0.7, 0.9, 0.1]) for (const m of [0, 6, 14]) C.push([b[2] + 6 + m + w / 2, b[1] + (b[3] - b[1]) * f, 34 + m], [b[0] - 6 - m - w / 2, b[1] + (b[3] - b[1]) * f, 34 + m])
    const all = heads.filter((q) => q[2] > b[0] - w - 60 && q[0] < b[2] + w + 60 && q[3] > b[1] - 90 && q[1] < b[3] + 90), own = new Set(mine); ask(o.g.id, o.n, dot, C, { x: [b[0], b[2]], all, mine, not: all.filter((q) => !own.has(q)) })
  }
  for (let k = 0; k < 4; k++) for (const t of T) { let c = 9e9; for (const p of t.P) { if (p.cost >= c) break; const v = p.cost + T.reduce((a, q) => q === t ? a : a + hit(p.b, q.at.b, 12) * 2 + hit(p.b, q.at.b, 4) * 30, 0); if (v < c) { c = v; t.at = p } } }
  const tags = T.map((t) => ({ id: t.id, n: t.n, dot: t.dot, x: t.at.x, y: t.at.y, b: t.at.b, own: t.at.own, other: t.at.other, side: t.at.side, near: close }))
  return { mode, hero, n, u, bad: r.bad, num: { D, x: nx, y: ny, h }, who, props, tags, heads }
}
