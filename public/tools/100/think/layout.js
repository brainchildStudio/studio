// 「생각」의 자리. 답마다 한 무리, 나와 같은 답은 땅에 누운 큰 숫자 위로. 카메라와 자리의 값은 시안(stills/stills3.py)에서 옮겼다
// 무리의 자리는 미리 풀어 plan.json 에 둔다(tools/plan.mjs). 화면은 표를 읽어 세우기만 한다
import { project, facing, drop, TALL } from '../layout.js'
import { QUESTIONS } from './questions.js'
const { sin, cos, atan2, hypot, PI, max, min, abs, ceil, floor } = Math

export const STAGE = {
  wide: { W: 1440, H: 900, pitch: 41, dist: 43, look: [0, 0, -1], lens: 57.9, shift: [-0.17, 0.02], hill: [90, 22000, 0.85, 1.35], num: { h: 5.3, x: 0.2, y: -2.6 }, tag: { px: 15, line: 18, gap: 8, fat: 0.88 }, thick: 0.6 },
  tall: { W: 390, H: 844, pitch: 46, dist: 25, look: [0, 3.3, 0], lens: 36, shift: [0, 0.045], hill: [190, 60000, 1, 0.95], num: { h: 4.5, x: 0, y: -2.3 }, tag: { px: 13, line: 15.5, gap: 4, fat: 0.72 }, thick: 0.55 },
}
export const HEAD = 101      // 반올림한 합이 가장 큰 질문의 인형 수. 남는 인형은 크기 0 으로 숨는다
const OTHER = 8, noise = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const face = (px, py, x, y) => atan2(x - px, -(y - py)) * 180 / PI
export const groupsOf = (q) => QUESTIONS[q].n.map((n, i) => ({ id: idOf(q, i), i, n, name: nameOf(q, i) }))
/** 답이 7개인 질문도 「그 밖」은 늘 끝 */
export const idOf = (q, i) => i === QUESTIONS[q].options.length ? 'other' : 'a' + i
export const nameOf = (q, i) => QUESTIONS[q].options[i] ?? '그 밖'

/* ---------- 이름표 ---------- */
const wide = (t) => [...t].reduce((a, c) => a + (c === ' ' ? 0.24 : /\d/.test(c) ? 0.62 : c === ',' ? 0.26 : /[A-Z]/.test(c) ? 0.68 : 0.87), 0)
/** 이름을 한 줄이나 두 줄로. 두 줄이면 긴 쪽이 가장 짧아지는 띄어쓰기에서 나눈다. 수는 끝줄에 붙는다 */
export function lines(name, n, two) {
  const w = name.split(' '), end = ' ' + n; if (!two || w.length < 2 || name.length < 4) return [name]; let best = null
  for (let i = 1; i < w.length; i++) { const L = [w.slice(0, i).join(' '), w.slice(i).join(' ')], v = max(wide(L[0]), wide(L[1] + end)); if (!best || v < best[0]) best = [v, L] } return best[1]
}
const tagSize = (S, name, n, two, zoom) => { const L = lines(name, n, two), px = S.tag.px / zoom; return [max(...L.map((t, i) => wide(t) + (i === L.length - 1 ? wide(String(n)) + 0.4 : 0))) * px + 4 / zoom, L.length * S.tag.line / zoom] }

/* ---------- 무리의 모양. 답마다 모인 모습이 다르다(시안의 여덟 가지) ---------- */
const WAY = ['look', 'look', 'sit', 'pair', 'walk', 'cheer', 'ring', 'phone', 'each']
const POSE = { look: ['stand', 'stand2', 'phone', 'stand3', 'stand4'], sit: ['floor', 'floor2', 'floor3', 'stand5', 'floor4'], pair: ['stand', 'stand3', 'stand2', 'stand4'], walk: ['walk', 'walk2', 'walk4', 'walk3'], cheer: ['up', 'stand2', 'up2', 'stand4'], ring: ['stand', 'stand4', 'stand2', 'stand5'], phone: ['phone', 'stand3', 'phone2', 'stand'], each: ['stand', 'walk', 'stand3', 'phone', 'stand5', 'floor2', 'stand2', 'walk3'] }
/** n 곳을 가운데부터 촘촘히. 벌집처럼 놓고 조금씩 흩는다. asp 는 옆으로 퍼진 정도 */
function blob(n, gap, asp, rnd, loose = 0.13) { const P = [], m = ceil(Math.sqrt(n) * 1.6) + 3, ox = n % 2 ? 0 : 0.5; for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const x = (i + ox + (j & 1 ? 0.5 : 0)) * gap, y = j * gap * 0.88; P.push([x, y, hypot(x / asp, y * asp) + (i * 0.013 + j * 0.007)]) } return P.sort((a, b) => a[2] - b[2]).slice(0, n).map(([x, y]) => [x + (rnd() - 0.5) * 2 * loose * gap, y + (rnd() - 0.5) * 2 * loose * gap]) }
export const ASP = [0.86, 1.12, 1.42, 1.8]
const packs = new Map()
/** 한 무리의 사람들. 가운데가 0, 크기 1 일 때의 자리 */
export function pack(way, n, shape, seed) {
  const key = [way, n, shape, seed].join(); if (packs.has(key)) return packs.get(key)
  const rnd = noise(seed * 97 + n * 13 + 5), asp = ASP[shape], pose = POSE[way], out = [], put = (x, y, yaw, i) => out.push({ x, y, yaw, pose: pose[(i + seed) % pose.length] }), spin = (d) => (rnd() - 0.5) * 2 * d
  if ((way === 'ring' || way === 'phone') && n > 2 && n < 9) { const r = max(0.62, n * 0.86 / (2 * PI)), sq = min(1.25, max(0.8, asp)); for (let i = 0; i < n; i++) { const a = (i + 0.3) / n * 2 * PI, x = r * sq * cos(a), y = r * sin(a) / Math.sqrt(sq); put(x, y, face(x, y, 0, 0) + spin(14), i) } }
  else if (way === 'pair') { const B = blob(ceil(n / 2), 1.5, asp, rnd, 0.08); B.forEach(([x, y], k) => { const a = (rnd() - 0.5) * 1.1, dx = 0.36 * cos(a), dy = 0.36 * sin(a); if (n % 2 && k === B.length - 1) return put(x, y, spin(40), k * 2); put(x - dx, y - dy, face(x - dx, y - dy, x + dx, y + dy), k * 2); put(x + dx, y + dy, face(x + dx, y + dy, x - dx, y - dy), k * 2 + 1) }) }
  else if (way === 'walk') { const cols = min(n, max(1, Math.round(Math.sqrt(n) * asp * 1.05))), rows = ceil(n / cols); for (let i = 0; i < n; i++) { const r = floor(i / cols), k = r < rows - 1 ? cols : n - cols * (rows - 1), c = i % cols; put((c - (k - 1) / 2) * 0.95 + (r % 2 ? 0.2 : -0.1) + spin(0.08), ((rows - 1) / 2 - r) * 0.82 - (c - (k - 1) / 2) * 0.1 + spin(0.07), 64 + spin(8), i) } }
  else { const gap = way === 'sit' ? 0.98 : way === 'each' ? 0.98 : 0.86; blob(n, gap, asp, rnd, 0.13).forEach(([x, y], i) => put(x, y, way === 'each' ? spin(170) : way === 'sit' ? face(x, y, 0, -2.4) * 0.7 + spin(6) : way === 'ring' || way === 'phone' ? face(x, y, 0, 0) + spin(24) : way === 'cheer' ? spin(34) : 28 + spin(26), i)) }
  // 바닥에 앉은 사람은 다리가 길어 서로 한 걸음 띄운다
  if (way === 'sit') for (let t = 0; t < 30; t++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = out[i], b = out[j], dx = b.x - a.x, dy = b.y - a.y, d = hypot(dx, dy), k = max(0, 1.03 - d) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k }
  const X = out.map((p) => p.x), Y = out.map((p) => p.y), mx = (min(...X) + max(...X)) / 2, my = (min(...Y) + max(...Y)) / 2; for (const p of out) { p.x -= mx; p.y -= my }
  const r = { who: out, w: max(0.1, ...X.map((x) => x - mx)), d: max(0.1, ...Y.map((y) => y - my)), tall: max(...out.map((p) => TALL(p.pose))), low: out.some((p) => p.pose.startsWith('floor')) ? 0.42 : 0.14 }; packs.set(key, r); return r
}

/* ---------- 큰 숫자 ---------- */
let GEO = null, PLAN = null
export const learn = (meta, plan) => { GEO = meta; PLAN = plan }
export const digits = (n, h) => { let x = 0; const D = [...String(n)].map((d) => { const G = GEO.digit[d], o = { d, x: x + G.adv / 2, w: G.w }; x += G.adv; return o }); for (const o of D) o.x = (o.x - x / 2) * h; return D }
/** 숫자의 화면 네모. 위에 선 사람의 머리까지 */
function slab(S, n) {
  const { h, x, y } = S.num, z = -drop(S, x, y), up = n ? 1.12 : 0.1; return digits(n, h).map((d) => { const x0 = x + d.x - d.w * h / 2, x1 = x + d.x + d.w * h / 2, P = [[x0, y - h / 2, -0.3], [x1, y - h / 2, -0.3], [x0, y + h / 2, S.thick + up], [x1, y + h / 2, S.thick + up], [x0, y - h / 2, S.thick], [x1, y - h / 2, S.thick]].map(([a, b, c]) => project(S, a, b, c, z)); return [min(...P.map((p) => p[0])), min(...P.map((p) => p[1])), max(...P.map((p) => p[0])), max(...P.map((p) => p[1]))] })
}

/* ---------- 자리 풀기. tools/plan.mjs 에서만 부른다 ---------- */
const HOME = {
  wide: [null, [-5.9, 0.3], [-2.5, 4], [1.8, 4.2], [5.3, 2.6], [-6, -3.6], [5.9, -0.9], [5.9, -4.2], [0.3, -7.5]],
  tall: [null, [-2.7, 3.2], [2.9, 3.2], [-3.4, 6.7], [2.6, 6.6], [-4.1, 9.8], [0.1, 9.7], [4.2, 9.8], [0, 12.9]],
}
const spotOf = (mode, i, a) => HOME[mode][i === 0 ? a : i]      // 첫 답은 내 답이 비우고 간 자리로
// 글과 단추가 있는 왼쪽. 가로 화면에서만
const LEFT = (y) => y < 372 ? 606 : y < 520 ? 640 : y < 772 ? 424 : 640
const room = (mode) => mode === 'wide' ? [0, 1416, 92, 884] : [7, 383, 246, 697]
function outOf(mode, b) { const [L, R, T, B] = room(mode), l = mode === 'wide' ? max(LEFT(b[1]), LEFT((b[1] + b[3]) / 2), LEFT(b[3])) : L; return max(0, l - b[0]) + max(0, b[2] - R) + max(0, T - b[1]) + max(0, b[3] - B) }
const deep = (a, b, gx, gy) => { const x = min(a[2], b[2]) - max(a[0], b[0]) + gx, y = min(a[3], b[3]) - max(a[1], b[1]) + gy; return x > 0 && y > 0 ? min(x, y) : 0 }
/** 무리와 이름표가 화면에서 차지하는 네모 */
function box(S, p, u, x, y) {
  const w = p.w * u, d = p.d * u, e = 0.21 * u, [ax, ay, k] = project(S, x - w - e, y - d, 0), [bx, by] = project(S, x + w + e, y - d, 0), [cx, cy] = project(S, x - w - e, y + d, p.tall * 1.1 * u), [dx, dy] = project(S, x + w + e, y + d, p.tall * 1.1 * u)
  return [min(ax, cx), min(cy, dy), max(bx, dx), max(ay, by) + p.low * k * u * 0.7]
}
const tagBox = (S, b, [w, h], up, zoom) => { const x = (b[0] + b[2]) / 2, g = S.tag.gap / zoom; return up ? [x - w / 2, b[1] - g - h, x + w / 2, b[1] - g] : [x - w / 2, b[3] + g, x + w / 2, b[3] + g + h] }
export function solve(q, a, mode, tries = 5, salt = 0) {
  const S = STAGE[mode], tall = mode === 'tall', zoom = S.tag.fat, G = groupsOf(q).filter((g) => g.i !== a), hero = groupsOf(q)[a], N = slab(S, hero.n), rnd = noise(q * 31 + a * 7 + (tall ? 3 : 1) + salt * 1009); let fixed = [...N], best = null
  if (!tall) { const [w, h] = tagSize(S, hero.name, hero.n, false, zoom), b = [min(...N.map((r) => r[0])), 0, max(...N.map((r) => r[2])), max(...N.map((r) => r[3]))]; fixed = [...N, tagBox(S, b, [w, h], false, zoom)] }
  for (const u of [1, 0.95, 0.9, 0.86, 0.82, 0.78, 0.74, 0.7, 0.66, 0.62, 0.58]) {
    for (let t = 0; t < tries; t++) {
      const P = G.map((g) => { const [x, y] = spotOf(mode, g.i, a), i = g.id === 'other' ? OTHER : g.i; return { g, way: WAY[i], seed: i, x: x + (rnd() - 0.5) * t, y: y + (rnd() - 0.5) * t, hx: x, hy: y, k: g.id === 'other' ? 2 : 1, up: tall ? 0 : y > 1.5 ? 1 : 0, two: tall ? 1 : 0 } })
      const see = (o) => { o.b = box(S, pack(o.way, o.g.n, o.k, o.seed), u, o.x, o.y); o.t = tagBox(S, o.b, tagSize(S, o.g.name, o.g.n, o.two, zoom), o.up, zoom); o.off = outOf(mode, o.b) + outOf(mode, o.t) + max(0, 0.2 - facing(S, o.x, o.y)) * 200 }
      const gx = tall ? 7 : 14, gy = tall ? 4 : 9, one = (o) => { let c = o.off * 1.5; for (const f of fixed) c += deep(o.b, f, gx, gy) + deep(o.t, f, gx, gy); for (const p of P) if (p !== o) c += deep(o.b, p.b, gx, gy) + deep(o.t, p.b, gx, gy + 3) + deep(o.b, p.t, gx, gy + 3) + deep(o.t, p.t, gx, gy); return c }
      const soft = (o) => hypot(o.x - o.hx, o.y - o.hy) * (tall ? 0.35 : 0.8) + (tall ? o.two * 0.4 : o.two * 6) + abs(o.k - 1) * 0.3
      P.forEach(see); const steps = 26000; let clean = null
      for (let i = 0; i < steps; i++) {
        const T = 9 * (1 - i / steps) ** 2 + 0.05, o = P[floor(rnd() * P.length)], was = { x: o.x, y: o.y, k: o.k, up: o.up, two: o.two, b: o.b, t: o.t, off: o.off }, c0 = one(o) + soft(o), r = rnd(), far = 0.15 + 1.6 * (1 - i / steps)
        if (r < 0.8) { o.x += (rnd() - 0.5) * 2 * far; o.y += (rnd() - 0.5) * 2 * far } else if (r < 0.88) o.k = floor(rnd() * ASP.length); else if (r < 0.94) o.up ^= 1; else if (r < 0.97) o.two ^= 1; else { const p = P[floor(rnd() * P.length)]; if (p !== o) { const w = { x: p.x, y: p.y, b: p.b, t: p.t, off: p.off }, c1 = one(p) + soft(p) + c0; p.x = o.x; p.y = o.y; o.x = w.x; o.y = w.y; see(o); see(p); const d = one(o) + soft(o) + one(p) + soft(p) - c1; if (d > 0 && rnd() > Math.exp(-d / T)) { Object.assign(o, was); Object.assign(p, w) } } continue }
        see(o); const d = one(o) + soft(o) - c0; if (d > 0 && rnd() > Math.exp(-d / T)) Object.assign(o, was)
      }
      const bad = P.reduce((s, o) => s + one(o), 0), cost = bad * 100 + P.reduce((s, o) => s + soft(o), 0); if (!best || cost < best.cost) best = { cost, bad, u, P: P.map((o) => [o.g.i, +o.x.toFixed(2), +o.y.toFixed(2), o.k, o.up, o.two]) }
    }
    if (best.bad < 0.5) break
  }
  return best
}

/* ---------- 배치 ---------- */
const poseOn = ['stand', 'stand3', 'up', 'stand2', 'floor', 'stand4', 'phone', 'walk', 'stand5', 'up2'], gone = (i) => ({ g: 'none', pose: 'stand', fx: 0, fy: 3, fa: 0, x: 0, y: 0, z: 0, yaw: 0, u: 0 })
export const planKey = (q, a) => q + '-' + a
/** 답한 뒤. 고른 답 a 는 숫자 위, 나머지는 둘레. zoom 은 시안 1점이 화면 몇 점인지(이름표 크기를 정한다) */
export function arrange(q, a, mode, zoom = 1) {
  const S = STAGE[mode], G = groupsOf(q), hero = G[a], [u, , spots] = PLAN.spots[mode][planKey(q, a)], who = [], tags = [], heads = [], fat = max(S.tag.fat, zoom)
  const head = (x, y, z, t, k0, g, lift) => { const [px, py, k] = project(S, x, y, z, lift), [, ty] = project(S, x, y, z + t, lift); return [px - 0.2 * k * k0, ty, px + 0.2 * k * k0, py + 0.08 * k * k0, g] }
  for (const [i, x, y, k, up, two] of spots) {
    const g = G[i], w = i === QUESTIONS[q].options.length ? OTHER : i, p = pack(WAY[w], g.n, k, w), mine = []
    for (const m of p.who) { const fx = x + m.x * u, fy = y + m.y * u; who.push({ g: g.id, pose: m.pose, fx, fy, fa: 0, x: 0, y: 0, z: 0, yaw: m.yaw, u }); const h = head(fx, fy, 0, TALL(m.pose) * u, u, g.id); if (m.pose.startsWith('floor')) h[3] += 0.22 * project(S, fx, fy, 0)[2] * u; mine.push(h) }
    heads.push(...mine); const b = mine.length ? [min(...mine.map((h) => h[0])), min(...mine.map((h) => h[1])), max(...mine.map((h) => h[2])), max(...mine.map((h) => h[3]))] : box(S, p, u, x, y), t = tagBox(S, b, tagSize(S, g.name, g.n, two, fat), up, fat)
    // 이름이 놓일 폭 안에 선 사람만 보고 위아래를 정한다. 옆으로 튀어나온 한 사람 때문에 이름이 제 무리에서 멀어지지 않게
    const near = mine.filter((h) => h[2] > t[0] - 3 && h[0] < t[2] + 3), slip = near.length ? up ? min(...near.map((h) => h[1])) - b[1] : max(...near.map((h) => h[3])) - b[3] : 0; t[1] += slip; t[3] += slip
    tags.push({ id: g.id, i, n: g.n, text: lines(g.name, g.n, two), x: (t[0] + t[2]) / 2, y: (t[1] + t[3]) / 2, b: t, up })
  }
  aside(mode, tags, heads, slab(S, hero.n), fat)
  const { h, x, y } = S.num, z = -drop(S, x, y), [ru, ...R] = PLAN.seats[mode][hero.n]
  for (let i = 0; i < hero.n; i++) { const [dx, dy, sit] = R[i]; let pose = poseOn[i % poseOn.length]; if (pose === 'floor' && !sit) pose = 'stand2'; who.push({ g: hero.id, pose, fx: x, fy: y, fa: 0, x: dx, y: dy, z: S.thick, yaw: (i * 67 % 100) - 50, up: true, u: ru }); heads.push(head(x + dx, y + dy, S.thick, TALL(pose) * ru, ru, hero.id, z)) }
  const N = slab(S, 0).length && slab(S, hero.n), nb = [min(...N.map((r) => r[0])), min(...N.map((r) => r[1])), max(...N.map((r) => r[2])), max(...N.map((r) => r[3]))]
  if (mode === 'wide') { const t = tagBox(S, nb, tagSize(S, hero.name, hero.n, false, fat), false, fat); tags.push({ id: hero.id, i: a, n: hero.n, text: [hero.name], x: (t[0] + t[2]) / 2, y: (t[1] + t[3]) / 2, b: t, mine: true }) }
  while (who.length < HEAD) who.push(gone())
  return { mode, q, a, hero: hero.id, n: hero.n, u, num: { D: hero.n || !QUESTIONS[q].tiny?.includes(a) ? digits(hero.n, h) : [], x, y, h, lay: S.thick }, who, props: [], tags, heads, slab: N }
}

/** 이름이 남의 무리에 더 가까우면 제 무리 위에서 옆으로 조금 비키거나 두 줄로 접는다 */
function aside(mode, tags, heads, N, fat) {
  const gap = (a, b) => hypot(max(a[0] - b[2], b[0] - a[2], 0), max(a[1] - b[3], b[1] - a[3], 0)), far = (t, b, own) => min(99, ...heads.filter((h) => (h[4] === t.id) === own).map((h) => gap(b, h)))
  for (const t of tags) {
    const lack = (b) => far(t, b, true) + 2.5 - far(t, b, false); if (lack(t.b) <= 0) continue; const M = heads.filter((h) => h[4] === t.id), x0 = min(...M.map((h) => h[0])), x1 = max(...M.map((h) => h[2])); let best = [lack(t.b) * 3, t.b, t.text]
    const name = t.text.join(' '), [w, h] = tagSize(STAGE[mode], name, t.n, true, fat), cut = name.includes(' ') && name.length > 3 && t.text.length < 2 && t.b[2] - t.b[0] > w + 8, mid = (t.b[0] + t.b[2]) / 2, forms = [[t.b, t.text]]; if (cut) forms.push([[mid - w / 2, t.up ? t.b[3] - h : t.b[1], mid + w / 2, t.up ? t.b[3] : t.b[1] + h], lines(name, t.n, true)])
    for (const [at, text] of forms)     for (let dx = -60; dx <= 60; dx += 2) for (const dy of [0, -1.5, 1.5, -3, 3, -5, 5]) { const b = [at[0] + dx, at[1] + dy, at[2] + dx, at[3] + dy], cx = (b[0] + b[2]) / 2; if (cx < x0 || cx > x1 || outOf(mode, b) > 0 || M.some((h) => gap(b, h) < 1.5) || N.some((n) => gap(b, n) < 3) || tags.some((o) => o !== t && gap(b, o.b) < 5)) continue; const c = max(0, lack(b)) * 3 + abs(dx) * 0.05 + abs(dy) * 0.2 + (text === t.text ? 0 : 1.5); if (c < best[0]) best = [c, b, text] }
    const b = t.b = best[1]; t.text = best[2]; t.x = (b[0] + b[2]) / 2; t.y = (b[1] + b[3]) / 2
  }
}

/* ---------- 답하기 전. 모두가 섞여 선 한 무리 ---------- */
const crowds = {}
/** 화면의 이 네모 안에 n 명이 들어가는 가장 넉넉한 간격 */
const FIELD = { wide: { box: [676, 236, 1404, 800], u: 1, gap: [0.8, 1.9] }, tall: { box: [12, 252, 378, 382], u: 0.86, gap: [0.6, 1.4] } }
function field(mode, low) {
  const key = mode + low; if (crowds[key]) return crowds[key]; const S = STAGE[mode], { box: [L, T, R, B0], u, gap: [g0, g1] } = FIELD[mode], B = low || B0, cx = (L + R) / 2, cy = (T + B) / 2; let best = null
  for (let gap = g1; gap >= g0; gap -= 0.02) {
    const rnd = noise(41), P = []; for (let j = 0, y = -11; y < 17; y += gap * 0.88, j++) for (let i = -14; i < 15; i++) { const x = (i + (j & 1 ? 0.5 : 0)) * gap + (rnd() - 0.5) * 0.3 * gap, yy = y + (rnd() - 0.5) * 0.3 * gap, [px, py, k] = project(S, x, yy, 0), [, ty] = project(S, x, yy, 1.1 * u); if (px - 0.25 * k < L || px + 0.25 * k > R || ty < T || py + 0.1 * k > B || facing(S, x, yy) < 0.2) continue; const e = hypot((px - cx) / (R - L), (py - cy) / (B - T)); P.push([x, yy, e]) }
    if (P.length >= HEAD) { best = P; break }
  }
  best ??= []; const rnd = noise(7), kinds = ['stand', 'stand2', 'phone', 'stand3', 'stand4', 'walk', 'stand5', 'stand2', 'floor2', 'stand']
  return crowds[key] = best.sort((a, b) => a[2] - b[2]).slice(0, HEAD).map(([x, y], i) => ({ g: 'all', pose: mode === 'tall' && kinds[i % 10] === 'floor2' ? 'stand3' : kinds[i % 10], fx: x, fy: y, fa: 0, x: 0, y: 0, z: 0, yaw: (rnd() - 0.5) * 150, u }))
}
/** sum 명이 섞여 선다. low 는 무리가 내려와도 되는 끝(시안 좌표). mine(자리 번호의 모음)을 주면 그 사람들이 주황이 되어 손을 든다 */
export function crowd(sum, mode, mine, low) {
  const who = field(mode, low).map((w, i) => i >= sum ? { ...w, g: 'none', u: 0 } : mine?.has(i) ? { ...w, g: 'mine', pose: i % 2 ? 'up' : 'up2', yaw: w.yaw * 0.3 } : { ...w }), S = STAGE[mode]
  return { mode, hero: 'mine', n: mine?.size ?? 0, u: FIELD[mode].u, wave: mine ? 240 : undefined, num: { D: [], x: S.num.x, y: S.num.y, h: S.num.h, lay: S.thick }, who, props: [], tags: [] }
}
