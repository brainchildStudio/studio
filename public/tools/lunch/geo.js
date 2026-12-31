// 손으로 짠 모양 도구. 정지 화면의 것을 가볍게 고쳤다. 모든 조각을 한 덩어리(위치, 법선, 색, 재질값)로 모은다. y 가 위, x 동쪽, z 남쪽
import { BufferGeometry, BufferAttribute, Color } from './vendor/three.js'
const cache = new Map(), lin = (c) => { if (Array.isArray(c)) return c; if (!cache.has(c)) { const k = new Color(c); cache.set(c, [k.r, k.g, k.b]) } return cache.get(c) }
export const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
export const mix = (a, b, t) => a + (b - a) * t
// 재질값: [윤기, 금속, 점박이, 출렁임]
export const MAT = { matte: [0.12, 0, 0, 0], mela: [0.55, 0, 1, 0], glaze: [1, 0, 0, 0], clay: [0.5, 0, 0, 0], steel: [1, 1, 0, 0], soup: [1, 0, 0, 1], wet: [0.75, 0, 0, 0], sheet: [0.8, 0.7, 2, 0] }

export class Pile {
  constructor() { this.A = null; this.a = [0, 0, 0, 0]; this.P = []; this.N = []; this.C = []; this.M = []; this.I = []; this.n = 0 }
  v(x, y, z, a, b, c, col, m) { this.P.push(x, y, z); this.N.push(a, b, c); this.C.push(col[0], col[1], col[2]); this.M.push(m[0], m[1], m[2], m[3]); if (this.A) this.A.push(...this.a); return this.n++ }
  tri(a, b, c) { this.I.push(a, b, c) }
  build() { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(this.N), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(this.C), 3)); g.setAttribute('mat', new BufferAttribute(new Float32Array(this.M), 4)); if (this.A) g.setAttribute('anchor', new BufferAttribute(new Float32Array(this.A), 4)); g.setIndex(new BufferAttribute(new Uint32Array(this.I), 1)); return g }

  /** 돌려 깎은 그릇. prof 는 [r, y, 색?, 밝기?] 의 목록이고 바깥 아래에서 안쪽 바닥으로 돈다 */
  lathe(cx, cy, cz, prof, seg, color, m) {
    const base = lin(color), n = prof.length, rows = []
    for (let i = 0; i < n; i++) { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1, nr = dy / l, ny = -dr / l, c = prof[i][2] ? lin(prof[i][2]) : base, k = prof[i][3] ?? 1, col = c.map((q) => q * k), row = []
      for (let s = 0; s <= seg; s++) { const t = s / seg * Math.PI * 2, C = Math.cos(t), S = Math.sin(t); row.push(this.v(cx + C * prof[i][0], cy + prof[i][1], cz + S * prof[i][0], C * nr, ny, S * nr, col, m)) } rows.push(row) }
    for (let i = 0; i < n - 1; i++) for (let s = 0; s < seg; s++) { const a = rows[i][s], b = rows[i][s + 1], c = rows[i + 1][s + 1], d = rows[i + 1][s]; this.tri(a, d, b); this.tri(b, d, c) }
  }
  disc(cx, y, cz, r, color, m, seg = 40, dome = 0, edge = 1) {
    const c = lin(color), e = c.map((q) => q * edge), R = [0, 0.35, 0.7, 0.92, 1], rows = R.map((k) => Array.from({ length: seg + 1 }, (_, s) => { const t = s / seg * Math.PI * 2; return this.v(cx + Math.cos(t) * r * k, y + dome * (1 - k * k), cz + Math.sin(t) * r * k, Math.cos(t) * k * dome * 2 / r, 1, Math.sin(t) * k * dome * 2 / r, k > 0.9 ? e : c, m) }))
    for (let i = 0; i < 4; i++) for (let s = 0; s < seg; s++) { this.tri(rows[i][s], rows[i][s + 1], rows[i + 1][s + 1]); this.tri(rows[i][s], rows[i + 1][s + 1], rows[i + 1][s]) }
  }
  /** 울퉁불퉁한 덩이. half 면 윗부분만 */
  blob(cx, cy, cz, rx, ry, rz, color, m, { u = 10, w = 7, bump = 0, f = 3, seed = 0, yaw = 0, tilt = 0, roll = 0, half = false, low = 1 } = {}) {
    const c = lin(color), rows = [], cY = Math.cos(yaw), sY = Math.sin(yaw), cT = Math.cos(tilt), sT = Math.sin(tilt), cR = Math.cos(roll), sR = Math.sin(roll)
    const spin = (x, y, z) => { let a = x * cR - y * sR, b = x * sR + y * cR; const d = b * cT - z * sT, e = b * sT + z * cT; return [a * cY + e * sY, d, -a * sY + e * cY] }
    for (let j = 0; j <= w; j++) { const ph = j / w * Math.PI * (half ? 0.5 : 1), row = []; for (let i = 0; i <= u; i++) { const t = (i % u) / u * Math.PI * 2, x = Math.sin(ph) * Math.cos(t), y = Math.cos(ph), z = Math.sin(ph) * Math.sin(t), b = 1 + bump * (Math.sin(x * f + seed) * Math.cos(z * f * 1.3 + seed * 2) + 0.6 * Math.sin(y * f * 1.7 + z * f + seed * 3)), p = spin(x * rx * b, y * ry * b, z * rz * b), q = spin(x / rx, y / ry, z / rz), l = Math.hypot(...q), k = mix(low, 1, (y + 1) / 2)
      row.push(this.v(cx + p[0], cy + p[1], cz + p[2], q[0] / l, q[1] / l, q[2] / l, [c[0] * k, c[1] * k, c[2] * k], m)) } rows.push(row) }
    for (let j = 0; j < w; j++) for (let i = 0; i < u; i++) { if (j) this.tri(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1]); if (half || j < w - 1) this.tri(rows[j][i], rows[j + 1][i + 1], rows[j + 1][i]) } // 꼭대기와 바닥에서 한 점으로 모이는 쪽은 넓이가 없어 뺀다
  }
  box(cx, cy, cz, sx, sy, sz, yaw, color, m, { tilt = 0, roll = 0 } = {}) {
    const c = lin(color), cY = Math.cos(yaw), sY = Math.sin(yaw), cT = Math.cos(tilt), sT = Math.sin(tilt), cR = Math.cos(roll), sR = Math.sin(roll), spin = (x, y, z) => { const a = x * cR - y * sR, b = x * sR + y * cR, d = b * cT - z * sT, e = b * sT + z * cT; return [a * cY + e * sY, d, -a * sY + e * cY] }
    for (const [n, u, w] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]]) {
      const N = spin(...n), id = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = spin(...[0, 1, 2].map((k) => (n[k] + u[k] * a + w[k] * b) * [sx, sy, sz][k] / 2)); return this.v(cx + p[0], cy + p[1], cz + p[2], ...N, c, m) }); this.tri(id[0], id[1], id[2]); this.tri(id[0], id[2], id[3]) }
  }
  /** 채 썬 조각. 아래로 가는 면은 만들지 않는다(삼각형 6개) */
  strip(x, y, z, len, w, h, yaw, color, m, roll = 0) {
    const c = lin(color), C = Math.cos(yaw), S = Math.sin(yaw), t = Math.sin(roll) * len / 2, L = len / 2, at = (a, b, e) => [x + a * C + e * S, y + b + (a > 0 ? t : -t), z - a * S + e * C], N = (a, b, e) => [a * C + e * S, b, -a * S + e * C]
    for (const s of [-1, 1]) { const n = N(0, 0.64, 0.77 * s), q = [at(-L, 0, w / 2 * s), at(L, 0, w / 2 * s), at(L, h, 0), at(-L, h, 0)].map((p) => this.v(...p, ...n, c, m)); s > 0 ? (this.tri(q[0], q[1], q[2]), this.tri(q[0], q[2], q[3])) : (this.tri(q[0], q[2], q[1]), this.tri(q[0], q[3], q[2]))
      const e = [at(L * s, 0, -w / 2 * s), at(L * s, 0, w / 2 * s), at(L * s, h, 0)].map((p) => this.v(...p, ...N(s, 0.2, 0), c, m)); this.tri(e[0], e[2], e[1]) }
  }
  /** 국수, 젓가락. path 는 점 목록, r 은 굵기(수 또는 함수) */
  tube(path, r, color, m, seg = 6, anc = null) {
    const c = lin(color), n = path.length, rows = []; let ref = [0.13, 0.97, 0.21]
    for (let i = 0; i < n; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], T = nor(sub(b, a)); let X = cross(T, ref); X = nor(Math.hypot(...X) < 1e-3 ? cross(T, [1, 0, 0]) : X); const Y = cross(X, T); ref = Y; const R = typeof r === 'function' ? r(i / (n - 1)) : r, row = [], o = anc ? [0, anc[i][4] || 0, 0] : path[i]; if (anc) this.a = anc[i].slice(0, 4)
      for (let s = 0; s <= seg; s++) { const t = s / seg * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), q = [0, 1, 2].map((k) => X[k] * C + Y[k] * S); row.push(this.v(o[0] + q[0] * R, o[1] + q[1] * R, o[2] + q[2] * R, ...q, c, m)) } rows.push(row) }
    for (let i = 0; i < n - 1; i++) for (let s = 0; s < seg; s++) { this.tri(rows[i][s], rows[i + 1][s], rows[i][s + 1]); this.tri(rows[i][s + 1], rows[i + 1][s], rows[i + 1][s + 1]) }
    if (!anc) for (const [i, sg] of [[0, -1], [n - 1, 1]]) { const T = nor(sub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)])).map((q) => q * sg), o = this.v(...path[i], ...T, c, m), k = rows[i].map((id) => this.v(this.P[id * 3], this.P[id * 3 + 1], this.P[id * 3 + 2], ...T, c, m)); for (let s = 0; s < seg; s++) sg > 0 ? this.tri(o, k[s + 1], k[s]) : this.tri(o, k[s], k[s + 1]) }
  }
  /** 바닥에 깐 면 */
  flat(poly, y, color, m) { const p = tidy(poly); if (p.length < 3) return; const c = lin(color), id = p.map(([x, z]) => this.v(x, y, z, 0, 1, 0, c, m)); for (const t of ears(p)) this.tri(id[t[0]], id[t[2]], id[t[1]]) }
  /** 모서리를 굴린 기둥. 건물과 쟁반 */
  slab(poly, y0, y1, color, m, { bevel = 1.4, foot = 0.72, top = null, soft = 0, arc = 2, steps = 2 } = {}) {
    const p = tidy(soft ? fillet(tidy(poly), soft, arc) : poly); if (p.length < 3) return; const c = lin(color), f = c.map((q) => q * foot), tc = top ? lin(top) : c; let b = Math.min(bevel, (y1 - y0) * 0.5), q = inset(p, b)
    if (area(q) < area(p) * 0.35 || !simple(q)) { b = 0.35; q = inset(p, b) } const n = p.length
    if (soft) return this.soft(p, y0, y1, b, c, f, tc, m, steps)
    for (let i = 0; i < n; i++) { const a = p[i], d = p[(i + 1) % n], a2 = q[i], d2 = q[(i + 1) % n], ex = d[0] - a[0], ez = d[1] - a[1], l = Math.hypot(ex, ez) || 1, nx = ez / l, nz = -ex / l, h = Math.SQRT1_2
      const s0 = this.v(a[0], y0, a[1], nx, 0, nz, f, m), s1 = this.v(d[0], y0, d[1], nx, 0, nz, f, m), s2 = this.v(d[0], y1 - b, d[1], nx, 0, nz, c, m), s3 = this.v(a[0], y1 - b, a[1], nx, 0, nz, c, m); this.tri(s0, s2, s1); this.tri(s0, s3, s2)
      const am = [mix(a[0], a2[0], 0.3), mix(a[1], a2[1], 0.3)], dm = [mix(d[0], d2[0], 0.3), mix(d[1], d2[1], 0.3)], b0 = this.v(am[0], y1 - b * 0.3, am[1], nx * h, h, nz * h, c, m), b1 = this.v(dm[0], y1 - b * 0.3, dm[1], nx * h, h, nz * h, c, m); this.tri(s3, b1, s2); this.tri(s3, b0, b1)
      const t0 = this.v(a2[0], y1, a2[1], 0, 1, 0, tc, m), t1 = this.v(d2[0], y1, d2[1], 0, 1, 0, tc, m); this.tri(b0, t1, b1); this.tri(b0, t0, t1) }
    const id = q.map(([x, z]) => this.v(x, y1, z, 0, 1, 0, tc, m)); for (const t of ears(q)) this.tri(id[t[0]], id[t[2]], id[t[1]])
  }
  /** 눌러 찍은 쇠판처럼 모서리 법선이 이어진 기둥 */
  soft(p, y0, y1, b, c, f, tc, m, S) {
    const n = p.length, E = p.map((a, i) => { const d = p[(i + 1) % n], l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1; return [(d[1] - a[1]) / l, -(d[0] - a[0]) / l] }), rings = Array.from({ length: S + 1 }, (_, k) => inset(p, Math.max(1e-4, b * (1 - Math.cos(k / S * Math.PI / 2)))))
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, N = [i, j].map((q) => { const a = E[(q + n - 1) % n], d = E[q], dot = a[0] * d[0] + a[1] * d[1]; if (dot < 0.6) return E[i]; const l = Math.hypot(a[0] + d[0], a[1] + d[1]); return [(a[0] + d[0]) / l, (a[1] + d[1]) / l] }), low = [i, j].map((q, k) => this.v(p[q][0], y0, p[q][1], N[k][0], 0, N[k][1], f, m)); let prev = low
      for (let k = 0; k <= S; k++) { const t = k / S * Math.PI / 2, C = Math.cos(t), s = Math.sin(t), row = [i, j].map((q, e) => this.v(rings[k][q][0], y1 - b + b * s, rings[k][q][1], N[e][0] * C, s, N[e][1] * C, k === S ? tc : c, m)); this.tri(prev[0], row[1], prev[1]); this.tri(prev[0], row[0], row[1]); prev = row } }
    const q = rings[S], id = q.map(([x, z]) => this.v(x, y1, z, 0, 1, 0, tc, m)); for (const t of ears(q)) this.tri(id[t[0]], id[t[2]], id[t[1]])
  }
  /** 길. 이어진 띠 */
  ribbon(line, w, y, color, m) { for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue; const nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2, c = lin(color), q = [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]].map(([x, z]) => this.v(x, y, z, 0, 1, 0, c, m)); this.tri(q[0], q[1], q[2]); this.tri(q[0], q[2], q[3]) } for (const a of line) this.puck(a[0], a[1], w / 2, y, color, m) }
  puck(x, z, r, y, color, m, seg = 14) { const c = lin(color), o = this.v(x, y, z, 0, 1, 0, c, m), k = Array.from({ length: seg }, (_, s) => this.v(x + Math.cos(s / seg * 6.28318) * r, y, z + Math.sin(s / seg * 6.28318) * r, 0, 1, 0, c, m)); for (let s = 0; s < seg; s++) this.tri(o, k[(s + 1) % seg], k[s]) }
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nor = (a) => { const l = Math.hypot(...a) || 1; return a.map((q) => q / l) }
const sarea = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1] } return s / 2 }
/** 모서리를 둥글게 */
const fillet = (p, r, n) => p.flatMap((b, i) => { const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), k = Math.min(r, lu * 0.42, lv * 0.42), s = [b[0] + u[0] / lu * k, b[1] + u[1] / lu * k], e = [b[0] + v[0] / lv * k, b[1] + v[1] / lv * k]; if (k < 0.5) return [b]; return Array.from({ length: n + 1 }, (_, j) => { const t = j / n, w = 1 - t; return [w * w * s[0] + 2 * w * t * b[0] + t * t * e[0], w * w * s[1] + 2 * w * t * b[1] + t * t * e[1]] }) })
export const area = (p) => Math.abs(sarea(p))
/** 겹친 점과 한 줄 위의 점을 덜고 도는 방향을 맞춘다 */
export function tidy(p) { p = p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.25 }); let go = true; while (go && p.length > 3) { go = false; for (let i = 0; i < p.length; i++) { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length], k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(k) < 0.06 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1])) { p.splice(i, 1); go = true; break } } } return sarea(p) < 0 ? p.reverse() : p }
export function inset(p, d) { const n = p.length; return p.map((b, i) => { const a = p[(i + n - 1) % n], c = p[(i + 1) % n], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv], k = Math.max(0.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [b[0] + (n1[0] + n2[0]) * d / k, b[1] + (n1[1] + n2[1]) * d / k] }) }
const hit = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0 }
const simple = (p) => { for (let i = 0; i < p.length; i++) for (let j = i + 2; j < p.length; j++) if (!(i === 0 && j === p.length - 1) && hit(p[i], p[i + 1], p[j], p[(j + 1) % p.length])) return false; return true }
function ears(p) { const n = p.length, L = Array.from({ length: n }, (_, i) => i), out = [], o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guard = 0
  while (L.length > 3 && guard++ < 4 * n) { let cut = false; for (let i = 0; i < L.length; i++) { const a = L[(i + L.length - 1) % L.length], b = L[i], c = L[(i + 1) % L.length]; if (o(p[a], p[b], p[c]) <= 1e-9) continue; if (L.some((q) => q !== a && q !== b && q !== c && o(p[a], p[b], p[q]) >= 0 && o(p[b], p[c], p[q]) >= 0 && o(p[c], p[a], p[q]) >= 0)) continue; out.push([a, b, c]); L.splice(i, 1); cut = true; break } if (!cut) L.splice(0, 1) } if (L.length === 3) out.push(L); return out }
export const inside = (x, y, p) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k }
/** 점들을 감싸는 둥근 테두리(쟁반) */
export function hull(pts, r) { const Q = pts.flatMap(([x, y]) => Array.from({ length: 28 }, (_, i) => [x + Math.cos(i / 28 * 6.28318) * r, y + Math.sin(i / 28 * 6.28318) * r])).sort((a, b) => a[0] - b[0] || a[1] - b[1]), o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), half = (L) => { const s = []; for (const p of L) { while (s.length > 1 && o(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p) } s.pop(); return s }; return [...half(Q), ...half(Q.slice().reverse())] }
