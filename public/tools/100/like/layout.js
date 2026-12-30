// 짝 무리와 나라 조각이 놓일 자리를 셈한다. 화면 그리기와 무관해 node 에서도 돈다. 좌표는 z 가 위
// 카메라, 땅의 휨, 토막 크기, 무리의 첫 자리는 승인된 시안(stills/stills6.py)의 값이다. 한국과 말레이시아는 그 자리에 그대로 놓이고, 다른 조합은 겹치는 만큼만 비켜난다
import { GROUPS } from './pairs.js'
import { rings, slab, inside, edge } from './land.js'

const rad = Math.PI / 180, { min, max, hypot, cos, sin, sqrt, abs } = Math
export const STAGE = {
  wide: {
    W: 1440, H: 900, pitch: 41, dist: 43, look: [0, 0, -1], lens: 57.9, shift: [-0.17, -0.07], curve: [90, 22000, 0.85, 1.35], s: 0.37, thick: 0.55, gap: 9, tag: 15, size: { KOR: 5.4, MYS: 8.8 }, home: { kr: [795, 268], mate: [1165, 264] },
    lands: { x0: 676, x1: 1398, top: 146, foot: 331, gap: 26, w: 466, h: 180, mean: 232, label: 13, sub: 40 }, area: [396, 392, 1424, 886], wide: () => 1.12, rows: [['study', 'find', 'code'], ['write', 'life', 'work', 'data'], ['heart', 'etc']],
    spot: { study: [775, 482], find: [1020, 470], code: [1265, 484], write: [585, 668], life: [862, 672], work: [1090, 654], data: [1308, 670], heart: [985, 806], etc: [1205, 800] }
  },
  tall: {
    W: 390, H: 844, pitch: 48, dist: 26, look: [0, 3, 0], lens: 38, shift: [0, -0.03], curve: [190, 36000, 1, 0.95], s: 0.315, thick: 0.5, gap: 4, tag: 13, size: { KOR: 5.4, MYS: 7.2 }, home: { kr: [86, 306], mate: [274, 299] },
    lands: { x0: 12, x1: 382, top: 240, foot: 331, gap: 14, w: 217, h: 92, mean: 128, label: 13, sub: 20 }, area: [8, 368, 383, 699], wide: (id) => id === 'find' ? 1.22 : 1.1, rows: [['write', 'study'], ['find', 'code', 'life'], ['work', 'data', 'heart', 'etc']],
    spot: { write: [112, 424], study: [288, 420], find: [70, 527], code: [197, 525], life: [320, 528], work: [66, 628], data: [186, 627], heart: [281, 629], etc: [353, 629] }
  }
}

/* ---------- 땅과 카메라 ---------- */
export function drop(S, x, y) { const [c0, c1, c2, c3] = S.curve, d = hypot((x > 0 ? c2 : 1) * x, (y < 0 ? 0.8 : c3) * y); return d * d / c0 + d ** 4 / c1 }
export function slope(S, x, y) { const [c0, c1, c2, c3] = S.curve, a = x > 0 ? c2 : 1, b = y < 0 ? 0.8 : c3, d2 = (a * x) ** 2 + (b * y) ** 2, k = 2 / c0 + 4 * d2 / c1; return [k * a * a * x, k * b * b * y] }
export function project(S, x, y, z) { const m = max(S.W, S.H), F = S.lens / 36 * m, p = S.pitch * rad, dx = x - S.look[0], dy = y - S.look[1], dz = z - S.look[2], c = S.dist + dy * cos(p) - dz * sin(p), u = dy * sin(p) + dz * cos(p); return [S.W / 2 - S.shift[0] * m + F * dx / c, S.H / 2 + S.shift[1] * m - F * u / c] }
export function ground(S, px, py) {
  let x = 0, y = 0; const f = (a, b) => { const q = project(S, a, b, -drop(S, a, b)); return [q[0] - px, q[1] - py] }
  for (let i = 0; i < 60; i++) { const e = 1e-3, [a, b] = f(x, y); if (abs(a) + abs(b) < 1e-3) break; const [ax, ay] = f(x + e, y), [bx, by] = f(x, y + e), A = (ax - a) / e, B = (bx - a) / e, C = (ay - b) / e, D = (by - b) / e, det = A * D - B * C, dx = (a * D - B * b) / det, dy = (A * b - a * C) / det, k = min(1, 1.5 / max(1e-9, hypot(dx, dy))); x -= k * dx; y -= k * dy }
  return [x, y]
}
/** 땅보다 덜 기울인 앉음새. [x축, y축, z축] */
export function tilt(S, x, y) { const [a, b] = slope(S, x, y), l = hypot(a, b, 1), n = [a / l, b / l, 1 / l + 0.8], k = hypot(...n), [nx, ny, nz] = n.map((v) => v / k), q = 1 / (1 + nz); return [[1 - nx * nx * q, -nx * ny * q, -nx], [-nx * ny * q, 1 - ny * ny * q, -ny], [nx, ny, nz]] }
const apply = (B, [x, y, z], o) => [o[0] + B[0][0] * x + B[1][0] * y + B[2][0] * z, o[1] + B[0][1] * x + B[1][1] * y + B[2][1] * z, o[2] + B[0][2] * x + B[1][2] * y + B[2][2] * z]
const box0 = () => [1e9, 1e9, -1e9, -1e9], grow = (b, [x, y]) => { b[0] = min(b[0], x); b[1] = min(b[1], y); b[2] = max(b[2], x); b[3] = max(b[3], y); return b }, join = (a, b) => [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]
export const hits = (a, b, gx = 0, gy = 0) => a[0] < b[2] + gx && b[0] < a[2] + gx && a[1] < b[3] + gy && b[1] < a[3] + gy
/** 토막 하나가 화면에서 차지하는 네모 */
function face(S, s, t) { const B = tilt(S, t.x, t.y), c = cos(t.yaw), d = sin(t.yaw), b = box0(), o = [t.x, t.y, t.z]; for (const u of [-0.45, 0.45]) for (const v of [-0.45, 0.45]) for (const w of [0, 0.8]) grow(b, project(S, ...apply(B, [(u * c - v * d) * s, (u * d + v * c) * s, w * s], o))); return b }

/* ---------- 짝 무리. 파이썬 random 과 같은 수를 뽑아 시안의 모양이 그대로 나온다 ---------- */
function twister(seed) {
  const N = 624, M = new Uint32Array(N); let i = N; const init = (s) => { M[0] = s; for (let k = 1; k < N; k++) M[k] = Math.imul(1812433253, M[k - 1] ^ M[k - 1] >>> 30) + k }; init(19650218)
  let a = 1; for (let k = N; k; k--) { M[a] = (M[a] ^ Math.imul(M[a - 1] ^ M[a - 1] >>> 30, 1664525)) + seed; if (++a >= N) { M[0] = M[N - 1]; a = 1 } } for (let k = N - 1; k; k--) { M[a] = (M[a] ^ Math.imul(M[a - 1] ^ M[a - 1] >>> 30, 1566083941)) - a; if (++a >= N) { M[0] = M[N - 1]; a = 1 } } M[0] = 0x80000000
  const next = () => { if (i >= N) { for (let k = 0; k < N; k++) { const y = M[k] & 0x80000000 | M[(k + 1) % N] & 0x7fffffff; M[k] = M[(k + 397) % N] ^ y >>> 1 ^ (y & 1 ? 0x9908b0df : 0) } i = 0 } let y = M[i++]; y ^= y >>> 11; y ^= y << 7 & 0x9d2c5680; y ^= y << 15 & 0xefc60000; return (y ^ y >>> 18) >>> 0 }
  return () => ((next() >>> 5) * 67108864 + (next() >>> 6)) / 9007199254740992
}
const heaps = new Map(), GAP = 1.26, LOOSE = 0.25
export function huddle(n, seed, wide) {
  const key = [n, seed, wide].join(); if (heaps.has(key)) return heaps.get(key)
  const R = twister(seed), P = [], ends = (x, y, a) => { const c = cos(a), d = sin(a), o = new Float64Array(10); for (let k = 0; k < 5; k++) { o[k * 2] = x + (k / 4 - 0.5) * c; o[k * 2 + 1] = y + (k / 4 - 0.5) * d } return o }, add = (p) => P.push({ p, e: ends(...p) }); add([0, 0, (-60 + 120 * R()) * rad]); const far = 0.5 + 1.05 * sqrt(n)
  const free = (c) => { let e = null; for (const q of P) { if (hypot(q.p[0] - c[0], q.p[1] - c[1]) > GAP + 1) continue; e ??= ends(...c); for (let i = 0; i < 10; i += 2) for (let j = 0; j < 10; j += 2) if ((e[i] - q.e[j]) ** 2 + (e[i + 1] - q.e[j + 1]) ** 2 <= GAP * GAP) return false } return true }
  while (P.length < n) { let best = null, low = 1e9; for (let k = 0; k < 1500; k++) { const a = R() * 2 * Math.PI, d = far * sqrt(R()), c = [d * wide * cos(a), d / wide * sin(a), (-80 + 160 * R()) * rad], v = d + LOOSE * R(); if (v < low && free(c)) { low = v; best = c } } add(best) }
  const mx = P.reduce((s, q) => s + q.p[0], 0) / n, my = P.reduce((s, q) => s + q.p[1], 0) / n, out = P.map(({ p }) => [p[0] - mx, p[1] - my, p[2]]); heaps.set(key, out); return out
}
const jit = (i, k = 1) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v) }

/** 무리 하나를 화면 자리(px)에 놓는다 */
function cluster(S, s, g, n, px, py) {
  const [x, y] = ground(S, px, py), out = []; let b = box0()
  for (const [i, [u, v, a]] of huddle(n, 11 + 7 * g, S.wide(GROUPS[g].id)).entries()) for (const [who, t] of [['kr', -0.5], ['mate', 0.5]]) { const q = { who, g, pair: i, x: x + (u + t * cos(a)) * s, y: y + (v + t * sin(a)) * s, yaw: a + (jit(i * 2 + (t > 0), g + 3) * 18 - 9) * rad, dir: [cos(a) * 2 * t, sin(a) * 2 * t] }; q.z = -drop(S, q.x, q.y); b = join(b, face(S, s, q)); out.push(q) }
  return { out, b }
}

/* ---------- 나라 조각 ---------- */
const stand = new Map()
/** 나라 하나를 크기 w 로 눕힌다. 화면 상자(box)는 땅 자리 (px, py) 에 놓았을 때 값 */
function land(S, iso, w, px, py) {
  const key = [S.W, iso, w.toFixed(3), px.toFixed(1), py.toFixed(1)].join(); if (stand.has(key)) return stand.get(key)
  const R = rings(iso), all = R.flat().reduce(grow, box0()), ratio = (all[2] - all[0]) / (all[3] - all[1]), tall = iso === 'KOR' ? 1.2 : iso === 'MYS' ? 1.4 : 1.2 + 0.2 * min(1, max(0, ratio - 1)), b = min(0.09, S.thick * 0.3), [x, y] = ground(S, px, py), pos = [], nor = [], idx = [], isles = [], big = max(...R.map((r) => { const q = r.reduce(grow, box0()); return max(q[2] - q[0], q[3] - q[1]) })); let box = box0()
  for (const r of R) {
    let q = r.map(([u, v]) => [u * w, v * w]), e = q.reduce(grow, box0()); { const W = e[2] - e[0], H = e[3] - e[1], mx = (e[0] + e[2]) / 2, my = (e[1] + e[3]) / 2, a = max(1, 0.2 / W), c = max(1, 0.2 / H); if (a > 1 || c > 1) { q = q.map(([u, v]) => [mx + (u - mx) * a, my + (v - my) * c]); e = q.reduce(grow, box0()) } }      // 아주 작은 섬은 콩알만 하게라도 보이게
    const cx = (e[0] + e[2]) / 2, cy = (e[1] + e[3]) / 2, size = max(e[2] - e[0], e[3] - e[1]), th = min(S.thick, max(2.4 * b, 0.8 * min(e[2] - e[0], e[3] - e[1]))), m = slab(q.map(([u, v]) => [u - cx, v - cy]), th, b)
    const X = x + cx, Y = y + cy * tall * (size < 0.2 * big * w ? 0.88 : 1), B = tilt(S, X, Y); let o = [X, Y, -drop(S, X, Y)], low = 1e9, view = box0(); const from = pos.length / 3
    const P = []; for (let i = 0; i < m.pos.length; i += 3) { const p = apply(B, [m.pos[i], m.pos[i + 1] * tall, m.pos[i + 2]], o); P.push(p); low = min(low, p[2] + drop(S, p[0], p[1])) }
    const sink = 0.04 + low; o = [o[0], o[1], o[2] - sink]; for (const p of P) { p[2] -= sink; pos.push(...p); grow(view, project(S, ...p)) }
    for (let i = 0; i < m.nor.length; i += 3) { const n = [m.nor[i], m.nor[i + 1] / tall, m.nor[i + 2]], l = hypot(...n); nor.push(...apply(B, n.map((v) => v / l), [0, 0, 0])) }
    for (const i of m.idx) idx.push(from + i); box = join(box, view)
    isles.push({ top: m.top.map(([u, v]) => [u, v * tall]), B, o, th, box: view, size })
  }
  const main = isles[0].box, out = { iso, w, pos, nor, idx, isles, box, main }; if (stand.size > 60) stand.clear(); stand.set(key, out); return out
}
/** 나라 조각 윗면이 화면에 그려지는 모양(시안 좌표) */
export const roof = (S) => (I) => I.roof ??= I.top.map(([u, v]) => project(S, ...apply(I.B, [u, v, I.th], I.o)))
/** 짝 없는 토막 n 개를 윗면에 고루. 자리가 모자라면 조각 바로 옆 땅에 */
function rest(S, L, ids, who, room, other, taken) {
  const s = S.s, n = ids.length, all = []; if (!n) return []
  L.free ??= L.isles.flatMap((I, k) => { const e = I.top.reduce(grow, box0()), out = [], step = max(0.075, sqrt((e[2] - e[0]) * (e[3] - e[1]) / 900)); let c = 0; for (let v = e[1]; v < e[3]; v += step) for (let u = e[0]; u < e[2]; u += step, c++) { const a = u + jit(c, 1) * step, b = v + jit(c, 2) * step; if (!inside(I.top, a, b)) continue; const d = edge(I.top, a, b); if (d < 0.1) continue; const p = apply(I.B, [a, b, I.th], I.o); out.push({ x: p[0], y: p[1], z: p[2], d, k }) } return out })
  const pick = (F, gap, S0) => { const out = S0; if (!F.length) return out; const mx = F.reduce((a, f) => a + f.x, 0) / F.length, my = F.reduce((a, f) => a + f.y, 0) / F.length, D = F.map((f) => min(9, ...out.map((q) => hypot(f.x - q.x, f.y - q.y)))); while (out.length < n) { let bi = -1, bv = -1e9; F.forEach((f, i) => { if (D[i] < gap * s) return; const r = hypot(f.x - mx, f.y - my), v = out.length ? D[i] - (0.8 + 0.2 * jit(i, 7)) * r * 0.9 : -r; if (v > bv) { bv = v; bi = i } }); if (bi < 0) break; const f = F[bi]; out.push(f); F.forEach((q, i) => { D[i] = min(D[i], hypot(q.x - f.x, q.y - f.y)) }) } return out }
  /** 조각을 윗면에 고루 편다. 가까운 자리끼리 묶어 가운데로 옮기기를 되풀이한다 */
  const even = (F, gap, P) => {
    let C = P.map((p) => [p.x, p.y]); for (let k = 0; k < 14; k++) { const Q = C.map(() => [0, 0, 0]); for (const f of F) { let b = 0, m = 1e9; C.forEach((c, i) => { const d = (f.x - c[0]) ** 2 + (f.y - c[1]) ** 2; if (d < m) { m = d; b = i } }); Q[b][0] += f.x; Q[b][1] += f.y; Q[b][2]++ } C = C.map((c, i) => Q[i][2] ? [Q[i][0] / Q[i][2], Q[i][1] / Q[i][2]] : c) }
    const out = []; for (const [i, c] of C.entries()) { const a = jit(i, 23) * 6.28, x = c[0] + cos(a) * 0.1, y = c[1] + sin(a) * 0.1; let b = null, m = 1e9; for (const f of F) { const d = hypot(f.x - x, f.y - y); if (d < m && out.every((o) => hypot(o.x - f.x, o.y - f.y) > gap * s)) { m = d; b = f } } if (!b) return P; out.push(b) } return out
  }
  let P = []; for (const [e, gap] of [[0.28, 1.95], [0.25, 1.75], [0.21, 1.6], [0.17, 1.48], [0.13, 1.4]]) { const F = L.free.filter((f) => f.d > e); let T = pick(F, gap, []); if (T.length === n) T = even(F, gap, T); if (T.length > P.length) P = T; if (P.length === n) break }
  if (P.length < n) {      // 옆 땅. 조각과 닿지 않고, 이웃 나라와 이름 자리로 넘어가지 않는 곳
    const F = [], hull = L.isles.map((I) => I.pts ??= I.top.map(([u, v]) => apply(I.B, [u, v, 0], I.o))), W = L.isles.flatMap((I, k) => hull[k]).reduce(grow, box0()), alien = other.isles.map((I) => I.top.map(([u, v]) => apply(I.B, [u, v, 0], I.o))), lids = [...L.isles, ...other.isles].map(roof(S)), behind = (p) => { const b = face(S, s, { ...p, yaw: 0 }), X = [b[0], (b[0] + b[2]) / 2, b[2]], Y = [(b[1] + b[3]) / 2, b[3]]; return lids.some((h) => X.some((x) => Y.some((y) => inside(h, x, y)))) }      // 땅 뒤로 숨으면 세어지지 않는다
    for (let c = 0, y = W[1] - 1.4; y < W[3] + 1; y += 0.15) for (let x = W[0] - 2.4; x < W[2] + 2.4; x += 0.15, c++) { const p = { x: x + jit(c, 4) * 0.1, y: y + jit(c, 5) * 0.1 }; p.z = -drop(S, p.x, p.y); const [u, v] = project(S, p.x, p.y, p.z); if (u < room[0] + 9 || u > room[2] - 9 || v < room[1] || v > room[3] - 5) continue; let d = 1e9; for (const h of hull) { if (inside(h, p.x, p.y)) { d = 0; break } d = min(d, edge(h, p.x, p.y)) } if (d < 0.36) continue; if (alien.some((h) => inside(h, p.x, p.y) || edge(h, p.x, p.y) < 0.6)) continue; if (face(S, s, { ...p, yaw: 0 })[1] < room[1] - 8 || taken.some((q) => hypot(q.x - p.x, q.y - p.y) < 1.6 * s) || behind(p)) continue; p.d = d; F.push(p) }
    F.sort((a, b) => a.d - b.d); for (const f of F) { if (P.length === n) break; if (P.every((q) => q.d0 === undefined || hypot(f.x - q.x, f.y - q.y) > 1.5 * s)) { f.d0 = 1; P.push(f) } }
  }
  // 짝이 아주 적어 옆 땅까지 차면 나라 위 조각에 한 층씩 올린다. 100개는 꼭 다 보인다
  if (P.length < n) { const low = P.filter((p) => !p.d0), sure = low.length ? low : P; for (let k = 1; sure.length && P.length < n; k++) for (const p of sure) { if (P.length === n) break; P.push({ x: p.x, y: p.y, z: p.z + k * 0.82 * s, up: k }) } }
  P.forEach((p, i) => all.push({ who, g: ids[i], pair: -1, x: p.x, y: p.y, z: p.z, yaw: (jit(i, who === 'kr' ? 11 : 17) * 80 - 40) * rad, dir: [0, 0], off: p.d0 ? 1 : 0, up: p.up ?? 0 })); return all
}

/** 두 나라 조각의 크기와 자리. 한 줄에 나란히, 발을 맞춘다 */
function lands(S, M, lid) {
  const G = { ...S.lands }, who = { kr: M.a, mate: M.b }, L = {}, size = {}
  for (const w of ['kr', 'mate']) { const iso = who[w], [px, py] = S.home[w]; if (S.size[iso]) { size[w] = S.size[iso]; continue } let k = 6; for (let i = 0; i < 4; i++) { const b = land(S, iso, k, px, py).box, W = b[2] - b[0], H = b[3] - b[1]; k *= min(G.w / W, G.h / H, G.mean / sqrt(W * H)) } size[w] = k }
  const make = (w, dx = 0, dy = 0) => L[w] = land(S, who[w], size[w], S.home[w][0] + dx, S.home[w][1] + dy), wide = (w) => L[w].box[2] - L[w].box[0], total = G.x1 - G.x0 - G.gap; make('kr'); make('mate')
  for (let i = 0; i < 6 && wide('kr') + wide('mate') > total + 1; i++) { const a = wide('kr'), b = wide('mate'), over = a + b - total, lo = min(a, b), cut = abs(a - b) >= over ? [a > b ? over : 0, a > b ? 0 : over] : [a - total / 2, b - total / 2]; if (cut[0] > 0) size.kr *= (a - cut[0]) / a; if (cut[1] > 0) size.mate *= (b - cut[1]) / b; make('kr'); make('mate') }
  // 폰에서 머리글이 길어지면 그만큼 나라를 낮춘다
  for (const w of ['kr', 'mate']) for (let i = 0; i < 4; i++) { const b = who[w] === 'KOR' ? L[w].main : L[w].box, H = b[3] - b[1], room = G.foot + (who[w] === 'KOR' ? 12 : 0) - lid; if (H <= room + 0.5) break; size[w] *= room / H; make(w) }
  // 가운데를 시안 자리에 두고, 넘치거나 닿으면 옆으로 민다
  // 줄어든 한국은 시안의 왼쪽 아래 자리에 맞춘다
  const std = who.kr === 'KOR' ? land(S, 'KOR', S.size.KOR, ...S.home.kr) : null, a = L.kr.box, b = L.mate.box, fixed = (w) => S.size[who[w]] && size[w] === S.size[who[w]], ca = std ? std.box[0] - a[0] : (S.W > 600 ? 789 : 81) - (a[0] + a[2]) / 2, cb = fixed('mate') && who.mate === 'MYS' ? 0 : (S.W > 600 ? 1163 : 274) - (b[0] + b[2]) / 2; let da = ca, db = cb
  da = max(da, G.x0 - a[0]); db = min(db, G.x1 - b[2]); const near = () => a[2] + da + G.gap - (b[0] + db); if (near() > 0) { const r = min(near(), G.x1 - b[2] - db); db += max(0, r) } if (near() > 0) da -= near()
  const base = (w) => land(S, 'KOR', S.size.KOR, ...S.home.kr).main[3] - L[w].main[3], foot = (w) => who[w] === 'KOR' ? base(w) : who[w] === 'MYS' && fixed(w) ? 0 : G.foot - L[w].box[3]
  let fa = foot('kr'), fb = foot('mate'); for (let i = 0; i < 3; i++) { make('kr', da, fa); make('mate', db, fb); fa += foot('kr'); fb += foot('mate') }
  make('kr', da, fa); make('mate', db, fb); return L
}

/* ---------- 한 화면 ---------- */
/** M: match() 의 결과. wide(글, 크기, 굵기) 는 글 너비를 재는 함수, zoom 은 시안 1점이 화면 몇 px 인지, walls 는 비켜야 할 글 상자, top 은 머리글이 끝나는 높이(시안 좌표) */
export function arrange(M, mode, { measure, zoom = 1, tag, walls = [], top: lid = 0 }) {
  const S = STAGE[mode], T = (tag ?? S.tag * zoom) / zoom, L = lands(S, M, lid), G = S.lands, ids = (d) => d.flatMap((n, g) => Array(n).fill(g)), tokens = []
  const side = { kr: { iso: M.a, ids: ids(M.left) }, mate: { iso: M.b, ids: ids(M.right) } }, mid = (L.kr.box[2] + L.mate.box[0]) / 2, top = max(lid, G.top) + (mode === 'wide' ? 14 : 8), labels = {}
  const R = { kr: [G.x0 - (mode === 'wide' ? 20 : 4), top, mid, G.foot + 6], mate: [mid, top, G.x1 + (mode === 'wide' ? 20 : 4), G.foot + 6] }
  for (const w of ['kr', 'mate']) { const r = rest(S, L[w], side[w].ids, w, R[w], L[w === 'kr' ? 'mate' : 'kr'], [...tokens]); tokens.push(...r); side[w].box = r.reduce((b, t) => join(b, face(S, S.s, t)), L[w].box); side[w].off = r.filter((t) => t.off).length }
  // 이름은 조각 바로 아래 가운데. 두 이름이 서로 닿거나 섬을 덮지 않게
  const lw = {}, big = 16 / 15 * T, y = G.foot + G.label; const line = max(22, 1.32 * big); let lh = mode === 'wide' ? 20 + G.sub / 2 * T / 15 : line, stack = false
  let note = M.note; const name = () => {
    for (const w of ['kr', 'mate']) { const p = measure(side[w].name = M.names[w === 'kr' ? 0 : 1], big, 700), q = measure(`짝 없는 ${side[w].ids.length}개`, T, 600) + 4 + 0.72 * T, one = stack ? max(p, q) : p + 7 + q; lw[w] = max(one, mode === 'wide' ? measure(note[w], 14 / 15 * T, 500) : 0); const c = w === 'kr' ? (M.a === 'KOR' ? 797 : null) : null, m = L[w].main, cx = mode === 'wide' ? (c ?? (m[0] + m[2]) / 2) : (m[0] + m[2]) / 2; side[w].x = cx - one / 2 }
    if (M.a === 'KOR') side.kr.x = max(side.kr.x, mode === 'wide' ? 742 : 46); if (M.b === 'MYS' && mode === 'wide' && L.mate.w === 8.8) side.mate.x = 1096; if (M.b === 'MYS' && mode === 'tall' && L.mate.w === 7.2) side.mate.x = 222
    const e0 = mode === 'wide' ? 660 : 16, e1 = mode === 'wide' ? 1420 : 378; side.kr.x = max(e0, side.kr.x); side.mate.x = min(e1 - lw.mate, side.mate.x); // 이름보다 아래로 내려온 작은 섬(제주도)은 비켜 선다
    for (const w of ['kr', 'mate']) for (const I of L[w].isles) if (hits(I.box, [side[w].x, y + 2, side[w].x + lw[w], y + lh], 5, 0) && I !== L[w].isles[0]) side[w].x = min(I.box[2] + 6, e1 - lw[w])
    const over = side.kr.x + lw.kr + (mode === 'wide' ? 16 : 10) - side.mate.x; if (over > 0) { const r = min(over, e1 - lw.mate - side.mate.x); side.mate.x += r; side.kr.x = max(e0, side.kr.x - (over - r)) }
    return side.kr.x + lw.kr + 6 > side.mate.x || ['kr', 'mate'].some((w) => [...L.kr.isles.slice(1), ...L.mate.isles.slice(1)].some((I) => hits(I.box, [side[w].x, y + 2, side[w].x + lw[w], y + lh])))
  }
  if (name()) { if (mode === 'tall') { stack = true; lh = line + 1.32 * T } else note = M.short ?? note; name() }      // 이름이 서로 닿거나 섬을 덮으면 폰은 두 줄로, 가로는 내역을 짧게
  for (const w of ['kr', 'mate']) labels[w] = [side[w].x, y, side[w].x + lw[w], y + lh]

  const live = GROUPS.map((g, i) => ({ g: i, id: g.id, n: M.pair[i], name: g.name })).filter((c) => c.n), solid = [...walls, labels.kr, labels.mate, side.kr.box, side.mate.box], row = Object.fromEntries(S.rows.flatMap((r, i) => r.map((id) => [id, i]))); let done = null
  for (const shrink of [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65]) {
    const s = S.s * shrink, C = live.map((c) => ({ ...c, px: S.spot[c.id][0], py: S.spot[c.id][1], tw: measure(c.name, T, 600) + (mode === 'wide' ? 0.45 : 0.32) * T + measure(String(c.n), T, 700) }))
    const put = (c) => { const r = cluster(S, s, c.g, c.n, c.px, c.py); c.out = r.out; c.box = r.b; const m = (r.b[0] + r.b[2]) / 2; c.tag = [m - c.tw / 2, r.b[3] + S.gap * 0.9, m + c.tw / 2, r.b[3] + S.gap * 0.9 + 1.32 * T]; c.full = join(c.box, c.tag); c.at = [c.px, c.py] }, [ax, ay, bx, by] = S.area
    const gx = mode === 'wide' ? 12 : 7, gy = mode === 'wide' ? 5 : 1
    for (let turn = 0; turn < 4; turn++) {
      C.forEach(put); let hit = false
      for (let it = 0; it < 500; it++) {
        let moved = 0; const F = (c) => { const dx = c.px - c.at[0], dy = c.py - c.at[1]; return [c.full[0] + dx, c.full[1] + dy, c.full[2] + dx, c.full[3] + dy] }
        const push = (c, o, half) => { const f = F(c); if (!hits(f, o, gx, gy)) return null; const l = o[2] + gx - f[0], r = f[2] + gx - o[0], u = o[3] + gy - f[1], d = f[3] + gy - o[1]; return { x: l < r ? l : -r, y: u < d ? u : -d } }
        for (let i = 0; i < C.length; i++) {
          const c = C[i]
          for (const o of solid) { const p = push(c, o); if (!p) continue; moved++; if (abs(p.y) * 0.8 < abs(p.x)) c.py += p.y; else c.px += p.x }
          for (let j = i + 1; j < C.length; j++) { const q = C[j], p = push(c, F(q)); if (!p) continue; moved++; const same = row[c.id] === row[q.id]; if (same ? abs(p.x) < 6 * abs(p.y) : abs(p.x) < 0.35 * abs(p.y)) { c.px += p.x * 0.52; q.px -= p.x * 0.52 } else { c.py += p.y * 0.52; q.py -= p.y * 0.52 } }
          const f = F(c); if (f[0] < ax) { c.px += ax - f[0]; moved += f[0] < ax - 0.5 } if (f[2] > bx) { c.px += bx - f[2]; moved += f[2] > bx + 0.5 } if (f[1] < ay) { c.py += ay - f[1]; moved += f[1] < ay - 0.5 } if (f[3] > by) { c.py += by - f[3]; moved += f[3] > by + 0.5 }
        }
        if (!moved) break; hit = true
      }
      if (!hit) break
    }
    C.forEach(put); let bad = 0; C.forEach((c, i) => { for (const o of solid) if (hits(c.full, o)) bad++; for (const q of C.slice(i + 1)) if (hits(c.full, q.full)) bad++; if (c.full[0] < ax - 2 || c.full[2] > bx + 2 || c.full[3] > by + 2) bad++ })
    if (!done || bad < done.bad) done = { bad, C, s, shrink }; if (!bad) break
  }
  for (const c of done.C) tokens.push(...c.out)
  return { mode, S, M, L, side, labels, stack, note, tokens, clusters: done.C, s: done.s, shrink: done.shrink, bad: done.bad + abs(200 - tokens.length), solid }
}
