// 골목의 모양. 줄, 가게 100채, 길, 사람 자리, 불 꺼지는 차례를 계산만 한다(화면도 three 도 모른다).
// 가게 치수와 색은 승인된 정지 화면의 stills/street.py 에서 옮겼다. 좌표는 z 가 위, 가게 앞은 -y(보는 사람 쪽).
export const SCENES = {
  // rows: [앞면 y, 왼쪽 x, 오른쪽 x, 가게 수] 앞줄부터. W,H 는 시안 크기, 카메라 값도 시안의 것
  wide: { W: 1440, H: 900, rows: [[0, -11.0, 12.6, 12], [3.55, -13.0, 11.6, 13], [7.1, -9.4, 13.4, 12], [10.6, -10.0, 12.4, 12], [14.1, -6.4, 14.2, 11], [17.6, -6.6, 13.0, 11], [21.1, -3.6, 14.6, 10], [24.6, -3.6, 13.4, 10], [28.1, -1.0, 14.6, 9]],
    cx: 2, bow: 0.010, wave: 0.35, first: -1, core: [3.5, 11.5, 19.5, 21.5], rise: [35, 185], fall: 16, pitch: 38, dist: 74, look: [0, 13.0], lens: 57.4, shift: [-0.108, -0.008] },
  tall: { W: 390, H: 844, rows: [[0, -8.0, 7.6, 9], [3.55, -8.6, 7.6, 9], [7.1, -7.8, 8.8, 10], [10.6, -9.4, 8.0, 11], [14.1, -8.6, 9.8, 11], [17.6, -10.2, 8.8, 12], [21.1, -9.4, 10.6, 12], [24.6, -11.0, 9.6, 13], [28.1, -10.2, 11.2, 13]],
    cx: 0, bow: 0.006, wave: 0.3, first: -1, core: [0, 11, 17, 22], rise: [36, 185], fall: 14, pitch: 40, dist: 55, look: [0, 13.0], lens: 41.5, shift: [0, 0.018] },
}
export const MAN = 1.22                                       // 인형 키
const INK = { coral: '#d57f63', coral2: '#cf7a5e', coral3: '#db8a6e', body: '#fcfbfa', pale: '#d3d8e2', cream: '#f7ece0', mist: '#b4bccb', roofp: '#e6e8ed', ironl: '#9ba5ba', iron: '#8f99b0', steel: '#6f7990', shut: '#a3adbf', signoff: '#e3e6ec', road: '#e8e2df', lit: '#ffe8c6', sign: '#fff1dc' }
const rad = (d) => d * Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export function dice(seed) { let a = seed >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; f.in = (a, b) => lerp(a, b, f()); f.of = (l) => l[Math.floor(f() * l.length)]; return f }

/* ---------- 땅 ---------- */
export function ground(S, x, y) { const [y0, R] = S.rise, [cx, cy, rx, ry] = S.core, q = Math.max(0, Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * (rx + ry) / 2; return (y < y0 ? -((y0 - y) ** 2) / R : 0) - q * q / S.fall }
const line = (S, i, x) => S.rows[i][0] - S.bow * (x - S.cx) ** 2 + S.wave * Math.sin(0.33 * x + i * 0.9)

/** 줄 끝마다 되돌아 오르는 길 한 줄기의 가운데 선 */
function road(S, off = 1.02) {
  let P = [], side = S.first; const R = S.rows
  R.forEach(([, a, b], i) => {
    const s = side > 0 ? a : b, e = side > 0 ? b : a, from = P.length ? P.at(-1)[0] : s - side * 14, to = e + side * 0.9
    for (let k = 0; k < 60; k++) { const x = lerp(from, to, k / 59); P.push([x, line(S, i, x) - off - (i === 0 && (x - s) * side < 0 ? 0.02 * (s - x) ** 2 : 0)]) }
    if (R[i + 1]) { const y1 = line(S, i, to) - off, y2 = line(S, i + 1, to) - off, r = (y2 - y1) / 2; for (let k = 0; k < 24; k++) { const t = lerp(0.1, Math.PI - 0.1, k / 23); P.push([to + side * r * 0.95 * Math.sin(t), (y1 + y2) / 2 - r * Math.cos(t)]) } }
    side = -side
  })
  const [x0, y0] = P.at(-1); side = -side
  for (let k = 0; k < 14; k++) { const t = lerp(0.1, Math.PI / 2, k / 13); P.push([x0 + side * 2.2 * Math.sin(t), y0 + 2.2 * (1 - Math.cos(t))]) }
  for (let t = 1; t < 22; t++) { const [x, y] = P.at(-1); P.push([x + side * 0.02 * t * t, y + t]) }      // 언덕 너머로
  const Q = []; let left = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b); let t = left; for (; t < l; t += 0.16) Q.push([lerp(a, c, t / l), lerp(b, d, t / l)]); left = t - l }
  return Q.map((_, i) => { const o = [0, 0]; for (let k = -3; k <= 3; k++) { const q = Q[clamp(i + k, 0, Q.length - 1)]; o[0] += q[0] / 7; o[1] += q[1] / 7 } return o })
}

/* ---------- 가게 한 채. 조각마다 켜졌을 때와 꺼졌을 때의 색이 있다 ----------
   c 가운데, s 크기, ax·ay 기울기(도), b 모서리, on·off 색, em 빛나는 정도
   hide 'in': 꺼지면 벽 안으로 들어감(창틀, 받침) / 'up': 켜지면 위로 말려 올라감(셔터), top 은 말리는 높이 */
function shop(o, R) {
  const P = [], put = (c, s, on, off, x = {}) => P.push({ c, s, on, off, ...x }), { roof, face, aw, side, vent } = o.kind, { W, d, h } = o
  const wall = R.of(['coral', 'coral', 'coral2', 'coral3']), wallOff = R() < 0.24 ? 'pale' : 'body', topOff = R.of(['mist', 'mist', 'roofp', 'roofp', 'ironl']), top = 'coral2', bev = 0.05
  put([0, d / 2, (h - 0.6) / 2], [W, d, h + 0.6], wall, wallOff, { b: bev })
  if (roof === 'flat') { for (const y of [0.05, d - 0.05]) put([0, y, h + 0.04], [W + 0.06, 0.12, 0.2], wall, wallOff, { b: 0.03 }); for (const x of [-1, 1]) put([x * (W / 2 - 0.03), d / 2, h + 0.04], [0.12, d, 0.2], wall, wallOff, { b: 0.03 }) }
  else if (roof === 'slab') put([0, d / 2 - 0.04, h + 0.05], [W + 0.08, d + 0.16, 0.11], top, topOff, { b: 0.04 })
  else if (roof === 'gable') {
    const g = 0.36, a = Math.atan2(g, d / 2), L = Math.hypot(g, d / 2) + 0.14; for (const s of [-1, 1]) put([0, d / 2 + s * (L / 2 - 0.02) * Math.cos(a), h + g - (L / 2 - 0.02) * Math.sin(a) + 0.03], [W + 0.06, L, 0.09], top, topOff, { ax: -s * a * 180 / Math.PI, b: 0.035 })
    put([0, d / 2, h + g + 0.055], [W + 0.08, 0.13, 0.1], top, topOff, { b: 0.045 }); P.push({ prism: [W / 2 - 0.02, 0.02, d - 0.02, h - 0.05, h + g], on: wall, off: wallOff })
  } else { const u = W * 0.62, ux = -side * (W - u) / 2 * 0.9; put([0, d / 2 - 0.02, h + 0.03], [W + 0.05, d + 0.08, 0.09], wall, wallOff, { b: 0.035 }); put([ux, d * 0.66, h + 0.27], [u, d * 0.6, 0.5], wall, wallOff, { b: 0.05 }); put([ux, d * 0.66, h + 0.54], [u + 0.12, d * 0.6 + 0.14, 0.09], top, topOff, { b: 0.035 }); put([ux, d * 0.36 - 0.01, h + 0.29], [u * 0.62, 0.05, 0.22], 'lit', 'mist', { em: 0.7 }); put([ux, d * 0.36 - 0.035, h + 0.29], [0.04, 0.04, 0.22], 'cream', 'body') }
  // 앞면. 여는 자리마다 뒤에는 유리, 그 앞에 셔터
  const H = 1.26, F = W - 0.2, s = face === 'door' ? side : -side, dw = 0.54
  const op = face === 'slide' ? [[0, F, 0, H]] : [[s * (F / 2 - dw / 2), dw, 0, H], [-s * (dw / 2 + 0.05), F - dw - 0.1, face === 'door' ? 0.42 : 0.55, H]]
  op.forEach(([x, w, z0, z1], k) => {
    const zc = (z0 + z1) / 2, oh = z1 - z0, n = face === 'slide' ? Math.max(2, Math.round(w / 0.42)) : z0 === 0 ? 1 : 2, IN = { hide: 'in' }
    put([x, -0.005, zc], [w, 0.05, oh], 'lit', 'mist', { em: 0.7 })
    for (let q = 0; q <= n; q++) put([x + (q / n - 0.5) * (w - 0.045), -0.04, zc], [0.05, 0.05, oh], 'cream', 'mist', IN)
    put([x, -0.04, z1 - 0.02], [w, 0.05, 0.05], 'cream', 'mist', IN); put([x, -0.04, z0 + 0.03], [w, 0.05, 0.07], 'cream', 'mist', IN); if (z0 === 0) put([x, -0.035, 0.3], [w, 0.035, 0.035], 'cream', 'mist', IN)
    if (face === 'counter' && z0 > 0) put([x, -0.13, z0 - 0.02], [w + 0.06, 0.28, 0.07], 'cream', 'mist', { b: 0.025, hide: 'in' })
    const m = Math.max(4, Math.round(oh / 0.18)), st = oh / m, slat = wallOff === 'body' ? 'mist' : 'shut'; for (let q = 0; q < m; q++) put([x, -0.02, z0 + (q + 0.5) * st], [w, 0.07, st * 0.97], slat, slat, { b: 0.02, hide: 'up', top: z1 + 0.03 })
    put([x, -0.04, z0 + 0.03], [w + 0.02, 0.08, 0.06], 'ironl', 'ironl', { hide: 'up', top: z1 + 0.03 }); put([x, -0.03, z1 + 0.035], [w + 0.05, 0.1, 0.1], 'cream', 'ironl', { b: 0.02 })
  })
  put([0, -0.1, -0.12], [W - 0.1, 0.26, 0.3], 'road', 'road', { b: 0.03 })
  // 간판과 그릇. 그릇이 이 집이 식당이라는 표시다
  const low = roof === 'gable', sh = low ? 0.42 : 0.56, zs = low ? h - 0.24 : h - 0.06, r = low ? 0.19 : 0.25; put([0, -0.07, zs], [W * 0.96, 0.12, sh], 'sign', 'signoff', { b: 0.03, em: 0.35 }); P.push({ bowl: [o.bowlx * (W * 0.48 - r - 0.12), -0.13, zs + r * 0.3, r], sticks: !low && o.sticks, on: 'coral2', off: 'iron' })
  if (aw === 'stripe') { let n = Math.max(5, Math.round(W / 0.26)); n += 1 - n % 2; const sw = (W - 0.04) / n; for (let q = 0; q < n; q++) { const x = (q - (n - 1) / 2) * sw, c = q % 2 ? ['cream', 'body'] : ['coral2', 'ironl']; put([x, -0.23, 1.38], [sw * 0.985, 0.44, 0.045], ...c, { ax: 24 }); put([x, -0.43, 1.25], [sw * 0.985, 0.035, 0.1], ...c) } }
  else if (aw === 'plain') { put([0, -0.22, 1.385], [W - 0.02, 0.42, 0.05], 'coral2', 'ironl', { ax: 20, b: 0.018 }); put([0, -0.415, 1.28], [W - 0.02, 0.04, 0.1], 'coral2', 'ironl', { b: 0.018 }) }
  const vx = -side * W * 0.24
  if (vent === 'duct' && (roof === 'flat' || roof === 'slab')) P.push({ duct: [vx, d * 0.66, h, side], on: 'mist', off: 'mist' })
  else if (vent === 'fan' && (roof === 'flat' || roof === 'slab')) { put([vx, d * 0.66, h + 0.18], [0.44, 0.26, 0.3], 'mist', 'mist', { b: 0.035 }); P.push({ cyl: [vx - 0.06, d * 0.66 - 0.13, h + 0.19, 0.11, 0.02], front: 1, on: 'steel', off: 'steel' }) }
  return P
}

/* ---------- 카메라. 시안 좌표(W x H)로 옮긴다 ---------- */
export function eye(S) { const p = rad(S.pitch), z = ground(S, ...S.look), look = [S.look[0], S.look[1], z]; return { look, pos: [look[0], look[1] - Math.cos(p) * S.dist, z + Math.sin(p) * S.dist], f: S.lens / 36 * Math.max(S.W, S.H), cx: S.W / 2 - S.shift[0] * Math.max(S.W, S.H), cy: S.H / 2 + S.shift[1] * Math.max(S.W, S.H), s: Math.sin(p), c: Math.cos(p) } }
export function project(E, x, y, z) { const dx = x - E.pos[0], dy = y - E.pos[1], dz = z - E.pos[2], depth = dy * E.c - dz * E.s, up = dy * E.s + dz * E.c; return [E.cx + E.f * dx / depth, E.cy - E.f * up / depth] }

const local = (o, p) => { const x = p[0] - o.x, y = p[1] - o.y; return [x * o.cos + y * o.sin, -x * o.sin + y * o.cos, p[2] - o.z] }
export const world = (o, p) => [o.x + p[0] * o.cos - p[1] * o.sin, o.y + p[0] * o.sin + p[1] * o.cos, o.z + p[2]]
/** 점에서 카메라까지 다른 가게가 막는가. 가게는 몸통, 지붕, 이층 상자로 본다 */
export function blocked(shops, p, eyeAt, skip) {
  for (const o of shops) {
    if (o.i === skip || o.y > p[1] + 0.5 || p[1] - o.y > 9) continue; const a = local(o, p), b = local(o, eyeAt)
    for (const [x0, x1, y0, y1, z0, z1] of o.solid) { let t0 = 0, t1 = 1; const lo = [x0, y0, z0], hi = [x1, y1, z1]; for (let k = 0; k < 3 && t0 <= t1; k++) { const d = b[k] - a[k]; if (Math.abs(d) < 1e-9) { if (a[k] < lo[k] || a[k] > hi[k]) t1 = -1; continue } let u = (lo[k] - a[k]) / d, v = (hi[k] - a[k]) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v) } if (t0 <= t1) return true }
  } return false
}

const ROOF = ['flat', 'gable', 'slab', 'flat', 'up', 'slab', 'gable', 'flat', 'slab'], FACE = ['slide', 'door', 'counter', 'slide', 'door'], AW = ['stripe', 'plain', 'none', 'stripe', 'plain'], VENT = ['duct', 'fan', 'none', 'duct', 'none', 'none']
const made = {}
export function street(mode) {
  if (made[mode]) return made[mode]; const S = SCENES[mode], R = dice(15), shops = []; let last = null
  S.rows.forEach(([, a, b, n], r) => {
    const ws = Array.from({ length: n }, () => R.in(1.6, 2.3)), gaps = S.gaps?.[r] ?? [Math.floor(n * 0.3) + (r % 2), Math.floor(n * 0.72) - (r % 2)], gp = R.in(0.75, 1.0), k = (b - a - gp * 2) / ws.reduce((p, q) => p + q); let x = a      // 줄마다 샛길 둘
    ws.forEach((w, j) => {
      w *= k; if (gaps.includes(j)) x += gp; const xc = x + w / 2; x += w; let kind
      do kind = { roof: R.of(ROOF), face: R.of(FACE), aw: R.of(AW), side: R() < 0.5 ? -1 : 1, vent: R.of(VENT) }; while (last && (kind.roof === last.roof || kind.face === last.face && kind.aw === last.aw))
      if (r < S.rows.length - 1 && kind.roof === 'up') kind.roof = r % 2 ? 'flat' : 'slab'      // 뒷집을 가리지 않게 이층은 맨 뒷줄에만
      last = kind; const yc = line(S, r, xc) + R.in(-0.14, 0.14), yaw = Math.atan2(line(S, r, xc + 0.3) - line(S, r, xc - 0.3), 0.6) + rad(R.in(-1.2, 1.2)), c = Math.cos(yaw), s = Math.sin(yaw)
      const o = { i: shops.length, row: r, x: xc, y: yc, yaw, cos: c, sin: s, z: Math.max(...[-1, 0, 1].map((q) => ground(S, xc + q * w / 2 * c, yc + q * w / 2 * s - 0.1))) + 0.05, W: w - 0.1, d: R.in(1.1, 1.22), h: R.in(1.86, 2.02), kind, bowlx: R() < 0.5 ? 0 : R.of([-1, 1]), sticks: R() < 0.62 }
      const top = o.h + { flat: 0.14, slab: 0.11, gable: 0.42, up: 0.6 }[kind.roof]; o.solid = kind.roof === 'gable' ? [[-o.W / 2, o.W / 2, 0, o.d, -0.6, o.h + 0.1], [-o.W / 2, o.W / 2, o.d * 0.3, o.d * 0.7, o.h, top]] : [[-o.W / 2, o.W / 2, -0.12, o.d, -0.6, kind.roof === 'up' ? o.h + 0.08 : top]]; if (kind.roof === 'up') o.solid.push([-o.W / 2, o.W / 2, o.d * 0.36, o.d, o.h, top])
      o.parts = shop(o, dice(700 + o.i)); shops.push(o)
    })
  })
  const E = eye(S)
  /* 남는 차례. 0번이 끝까지 남는 집. 앞서 뽑은 집들에서 멀리 떨어진 집을 고르되 자로 잰 듯하지 않게 후보를 섞는다 */
  const D = dice(4), at = shops.map((o) => { const p = project(E, o.x, o.y, o.z + 1); return [p[0] / S.W * (mode === 'wide' ? 1.6 : 0.8), p[1] / S.H * 1.2] }), left = shops.map((o) => o.i), order = [left.splice(Math.floor(S.rows[0][3] * 0.62), 1)[0]]
  while (left.length) { let best = [-1]; for (let q = 0; q < Math.min(left.length, 9); q++) { const k = Math.floor(D() * left.length), v = Math.min(...order.map((j) => Math.hypot(at[j][0] - at[left[k]][0], at[j][1] - at[left[k]][1]))) * D.in(0.75, 1); if (v > best[0]) best = [v, k] } order.push(left.splice(best[1], 1)[0]) }
  const rank = Array(100); order.forEach((i, r) => { rank[i] = r })
  /* 사람과 식탁. 카메라에 온전히 보이는 자리에만 놓는다. 앞줄은 가리는 것이 없어 식탁이 많다 */
  const things = [], K = dice(33), see = (p) => { const [sx, sy] = project(E, ...p); return !blocked(shops, p, E.pos) && sx > (mode === 'wide' ? 420 : 14) && sx < S.W - 16 && sy < S.H - (mode === 'wide' ? 16 : 150) }
  const PLAN = ['table2', 'in', 'table1', 'table2', 'walk', 'table1', 'in', 'table2', 'stand']; let q = 0
  for (const o of shops) {
    if (o.row === 0 && o.i % 5 === 3) continue
    const man = (x, y, a, pose, sit = 0) => ({ shop: o.i, x, y, a, pose, sit, dir: x > 0 ? 1 : -1 }), sd = o.kind.side, seats = (x, y, l) => [{ shop: o.i, x, y, a: 0, pose: 'table', sit: 0, dir: 0 }, ...l.map((t, k) => man(x + 0.5 * MAN * Math.sin(rad(t)), y - 0.5 * MAN * Math.cos(rad(t)), rad(t + 180), ['sit4', 'sit', 'sit2'][(q + k) % 3], 0.25 * MAN))]
    const make = { table2: (x) => seats(x, -1.0, [-82, 82]), table1: (x) => seats(x, -1.0, [-80]), in: (x) => [man(x - 0.28, -0.85, rad(70), 'stand4'), man(x + 0.3, -0.9, rad(-62), 'stand2')], walk: (x) => [man(x, -0.95, rad(80 * sd), 'walk')], stand: (x) => [man(x, -0.8, rad(150), 'stand')] }
    const clear = (l) => l.every((m) => { const p = world(o, [m.x, m.y, 0]); return things.every((n) => Math.hypot(n.wx - p[0], n.wy - p[1]) > (m.pose === 'table' || n.pose === 'table' ? 0.98 : 0.62)) })
    let done = null; for (const t of [o.row ? PLAN[q % PLAN.length] : o.i % 4 === 1 ? 'in' : 'table2', 'table1', 'in', 'stand']) { for (const x of [-sd * 0.12, 0.3, -0.3, 0.55, -0.55]) { const l = make[t](x * o.W * 0.7); if (clear(l) && l.every((m) => [0.12, 0.5, 0.95].every((z) => [-0.16, 0.16].every((e) => { if (m.pose === 'table' && z > 0.5) return true; const p = world(o, [m.x + e, m.y, 0]); return see([p[0], p[1], ground(S, p[0], p[1]) + z * MAN]) })))) { done = l; break } } if (done) break }
    if (done && !(o.row && K() < 0.12)) { q++; for (const m of done) { const p = world(o, [m.x, m.y, 0]); m.wx = p[0]; m.wy = p[1] } things.push(...done) }
  }
  for (const m of things) { const o = shops[m.shop]; m.a += o.yaw; m.size = m.pose === 'table' ? MAN : MAN * K.in(0.94, 1.04) }
  return made[mode] = { S, E, mode, shops, order, rank, things, road: road(S) }
}

/* ---------- 조각을 점과 면으로 ---------- */
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92 }), LIN = Object.fromEntries(Object.entries(INK).map(([k, v]) => [k, lin(v)]))
export const color = (n) => LIN[n]
export function maker() {
  const G = { p: [], n: [], on: [], off: [], hide: [], id: [], I: [], mid: {} }      // mid 는 그늘을 구울 때 쓰는 조각의 가운데
  /** 볼록한 면 하나. 점마다 법선 */
  G.vert = (p, n, P, sid, hide) => { G.p.push(...p); G.n.push(...n); G.on.push(...LIN[P.on], P.em ?? 0); G.off.push(...LIN[P.off]); G.hide.push(...hide); G.id.push(sid); return G.id.length - 1 }
  return G
}
const turnX = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return ([x, y, z]) => [x, y * c - z * s, y * s + z * c] }, turnY = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return ([x, y, z]) => [x * c + z * s, y, -x * s + z * c] }
function cuboid(G, P, o, sid) {
  const [sx, sy, sz] = P.s.map((v) => v / 2), b = Math.min(P.b ?? 0, sx * 0.9, sy * 0.9, sz * 0.9), H = [sx, sy, sz], rx = P.ax ? turnX(P.ax) : (v) => v, V = [], at = (v) => { const q = rx(v); return [q[0] + P.c[0], q[1] + P.c[1], q[2] + P.c[2]] }
  const add = (v, n) => { const q = at(v), t = P.hide === 'in' ? [0, Math.max(0, 0.05 - q[1] + (q[1] + 0.2) * 0.1), 0, 1] : P.hide === 'up' ? [0, 0.14, P.top - q[2], -1] : [0, 0, 0, 0], w = world(o, q), m = rx(n), hx = -t[1] * o.sin, hy = t[1] * o.cos; return G.vert(w, [m[0] * o.cos - m[1] * o.sin, m[0] * o.sin + m[1] * o.cos, m[2]], P, sid, [hx, hy, t[2], t[3]]) }
  const id = {}, v0 = G.id.length                            // id[축][부호][u][v]
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) for (const u of [-1, 1]) for (const v of [-1, 1]) { const q = [0, 0, 0], n = [0, 0, 0], a1 = (a + 1) % 3, a2 = (a + 2) % 3; q[a] = s * H[a]; q[a1] = u * (H[a1] - b); q[a2] = v * (H[a2] - b); n[a] = s; const k = [0, 0, 0]; k[a] = s; k[a1] = u; k[a2] = v; id[a + ':' + k] = add(q, n) }
  const face = (l, dir) => { const p = l.map((i) => G.p.slice(i * 3, i * 3 + 3)), e = [0, 1, 2].map((k) => p[1][k] - p[0][k]), f = [0, 1, 2].map((k) => p[2][k] - p[0][k]), c = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], n = l.map((i) => G.n.slice(i * 3, i * 3 + 3)).reduce((A, B) => A.map((v, k) => v + B[k])), up = c[0] * n[0] + c[1] * n[1] + c[2] * n[2] > 0; const L = up ? l : [...l].reverse(); for (let k = 2; k < L.length; k++) G.I.push(L[0], L[k - 1], L[k]) }
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const a1 = (a + 1) % 3, a2 = (a + 2) % 3, k = (u, v) => { const q = [0, 0, 0]; q[a] = s; q[a1] = u; q[a2] = v; return id[a + ':' + q] }; face([k(-1, -1), k(1, -1), k(1, 1), k(-1, 1)]) }
  if (b) { for (let a = 0; a < 3; a++) for (const s of [-1, 1]) for (const t of [-1, 1]) { const a1 = (a + 1) % 3, a2 = (a + 2) % 3, k = (ax, w) => { const q = [0, 0, 0]; q[a] = w; q[a1] = s; q[a2] = t; return id[ax + ':' + q] }; face([k(a1, -1), k(a1, 1), k(a2, 1), k(a2, -1)]) } for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) face([0, 1, 2].map((a) => id[a + ':' + [x, y, z]])) }
  const m = world(o, P.c); for (let v = v0; v < G.id.length; v++) G.mid[v] = m
}
/** 면 목록(점들)을 평평한 면으로 */
function flat(G, polys, P, o, sid) { for (const l of polys) { const e = [0, 1, 2].map((k) => l[1][k] - l[0][k]), f = [0, 1, 2].map((k) => l[2][k] - l[0][k]); let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const q = Math.hypot(...n) || 1; n = n.map((v) => v / q); const w = [n[0] * o.cos - n[1] * o.sin, n[0] * o.sin + n[1] * o.cos, n[2]], v = l.map((p) => G.vert(world(o, p), w, P, sid, [0, 0, 0, 0])); for (let k = 2; k < v.length; k++) G.I.push(v[0], v[k - 1], v[k]) } }
/** 선을 따라가는 관 */
function pipe(G, pts, r, P, o, sid, seg = 10) { let prev = null; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...t), T = t.map((v) => v / l), U = [0, 1, 0], V = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]], ring = Array.from({ length: seg }, (_, k) => { const g = k / seg * Math.PI * 2, n = [0, 1, 2].map((j) => U[j] * Math.cos(g) + V[j] * Math.sin(g)), q = p.map((v, j) => v + n[j] * r); return G.vert(world(o, q), [n[0] * o.cos - n[1] * o.sin, n[0] * o.sin + n[1] * o.cos, n[2]], P, sid, [0, 0, 0, 0]) }); if (prev) for (let k = 0; k < seg; k++) { const m = (k + 1) % seg; G.I.push(prev[k], ring[k], ring[m], prev[k], ring[m], prev[m]) } prev = ring })
  const e = pts.at(-1), x = Math.sign(e[0] - pts.at(-2)[0]); flat(G, [Array.from({ length: seg }, (_, k) => { const g = -x * k / seg * Math.PI * 2; return [e[0], e[1] + r * Math.cos(g), e[2] - r * Math.sin(g)] })], P, o, sid) }
/** 눕히지 않은 원기둥. front 면 앞을 보는 원판 */
export function cyl(G, [x, y, z, r, h], P, o, sid, front, seg = 16) { const b = Math.min(0.02, h * 0.4), put = (cx, cy, t, n) => { const p = front ? [x + cx, y - t, z + cy] : [x + cx, y + cy, z + t], m = front ? [n[0], -n[2], n[1]] : n; return G.vert(world(o, p), [m[0] * o.cos - m[1] * o.sin, m[0] * o.sin + m[1] * o.cos, m[2]], P, sid, [0, 0, 0, 0]) }, rings = [[r, 0, 0], [r, h - b, 0], [r - b, h, 1]].map(([q, t, up]) => Array.from({ length: seg }, (_, k) => { const g = k / seg * Math.PI * 2; return put(q * Math.cos(g), q * Math.sin(g), t, up ? [0, 0, 1] : [Math.cos(g), Math.sin(g), 0]) })); const tri = (a, b, c) => front ? G.I.push(a, b, c) : G.I.push(a, b, c); for (let j = 0; j < 2; j++) for (let k = 0; k < seg; k++) { const m = (k + 1) % seg; tri(rings[j][k], rings[j][m], rings[j + 1][m]); tri(rings[j][k], rings[j + 1][m], rings[j + 1][k]) } for (let k = 2; k < seg; k++) tri(rings[2][0], rings[2][k - 1], rings[2][k]) }
function bowl(G, P, o, sid) {
  const [x, y, z, r] = P.bowl, n = 14, t = 0.07, arc = Array.from({ length: n + 1 }, (_, k) => { const a = Math.PI + Math.PI * k / n; return [x + r * Math.cos(a), z + r * 0.98 * Math.sin(a)] }), F = arc.map(([a, b]) => [a, y - t / 2, b]), B = arc.map(([a, b]) => [a, y + t / 2, b]); flat(G, [F, ...arc.slice(1).map((_, k) => [F[k], B[k], B[k + 1], F[k + 1]])], P, o, sid)
  cuboid(G, { ...P, c: [x, y - 0.01, z + r * 0.09], s: [r * 2.26, t + 0.03, r * 0.26], b: 0.012 }, o, sid); cuboid(G, { ...P, c: [x, y, z - r * 1.03], s: [r * 0.8, t, r * 0.2] }, o, sid)
  if (P.sticks) for (const k of [0, 1]) { const a = 32 + k * 9, L = 0.56, c = turnY(a)([0, 0, L / 2]), q = turnY(a), s = 0.021, at = (u, v, w) => { const e = q([u * s, 0, w * L / 2]); return [x - 0.02 + k * 0.06 + c[0] + e[0], y + v * s, z + 0.03 + c[2] + e[2]] }; flat(G, [[at(-1, -1, -1), at(1, -1, -1), at(1, -1, 1), at(-1, -1, 1)], [at(1, -1, -1), at(1, 1, -1), at(1, 1, 1), at(1, -1, 1)], [at(-1, 1, -1), at(-1, -1, -1), at(-1, -1, 1), at(-1, 1, 1)], [at(-1, -1, 1), at(1, -1, 1), at(1, 1, 1), at(-1, 1, 1)], [at(1, 1, -1), at(-1, 1, -1), at(-1, 1, 1), at(1, 1, 1)]], P, o, sid) }
}
export function build(st) {
  const G = maker()
  for (const o of st.shops) { o.v0 = G.id.length; for (const P of o.parts) {
    if (P.s) cuboid(G, P, o, o.i); else if (P.bowl) bowl(G, P, o, o.i); else if (P.cyl) cyl(G, P.cyl, P, o, o.i, true)
    else if (P.prism) { const [w, y0, y1, z, t] = P.prism, m = (y0 + y1) / 2; flat(G, [[[w, y0, z], [w, y1, z], [w, m, t]], [[-w, y1, z], [-w, y0, z], [-w, m, t]]], P, o, o.i) }
    else if (P.duct) { const [x, y, z, s] = P.duct, L = [[x, y, z - 0.05]]; for (let k = 0; k < 6; k++) { const a = k / 5 * Math.PI / 2; L.push([x + s * 0.16 * (1 - Math.cos(a)), y, z + 0.32 + 0.16 * Math.sin(a)]) } L.push([x + s * 0.4, y, z + 0.48]); pipe(G, L, 0.105, P, o, o.i); cyl(G, [x, y, z + 0.03, 0.17, 0.07], { ...P, on: 'steel', off: 'steel' }, o, o.i) }
  } o.v1 = G.id.length }
  return G
}
