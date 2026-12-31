// 그릇과 음식. 상호에 음식이 적힌 곳은 그 음식, 나머지는 업종마다 하나다(look.js 의 NAMED, DISH). 같은 음식끼리 다른 것은 담긴 양과 김뿐이다
// 음식의 점마다 그릇 속 자리(anchor)를 적어 두고, 담긴 양은 그리는 쪽에서 높이와 너비로 바꾼다. 양이 바뀌어도 모양을 새로 짜지 않는다
import { Pile, MAT, mix, rng } from './geo.js'
import { Color } from './vendor/three.js'
const { matte, glaze, clay, steel, soup, wet } = MAT, TAU = Math.PI * 2
export const R = 16.5, H = R * 0.72, FLOOR = R * 0.12 // 그릇 반지름, 높이, 바닥(m)
export const WARE = { bibim: 'black', sashimi: 'navy', jajang: 'white', pasta: 'white', meat: 'brass', rice: 'steel', noodle: 'white', beefnoodle: 'white', cold: 'steel', seafood: 'white', stew: 'black', jeon: 'white' }
/** 젓가락으로 들면 길게 늘어지는 면. [밝은 가닥, 어두운 가닥] */
export const HANG = { jajang: ['#e9c27c', '#7b4a24'], pasta: ['#f5d283', '#edc168'], noodle: ['#fff4d8', '#f4e0b0'], beefnoodle: ['#f8e6b8', '#e8c98a'], cold: ['#a98a63', '#86694a'] }
/** 더미의 높이. [낮을 때, 넘칠 때 더해지는 높이] */
export const HEAP = { bibim: [1.2, 4.2], sashimi: [1.2, 4.6], jajang: [1.4, 4.6], pasta: [1.6, 5.4], meat: [1.6, 4.8], rice: [1.6, 8], noodle: [1.2, 5], beefnoodle: [1.2, 4.2], cold: [2, 5.4], seafood: [1.3, 4.4], stew: [0.6, 2], jeon: [0.9, 3] }
export const BOWL = `const float R=${R.toFixed(2)}, H=${H.toFixed(3)}, FLOOR=${FLOOR.toFixed(3)};
float wide(float f){ return (.3+.61*pow(max(.015,f),.6))*.99*R; } float topAt(float f){ return mix(FLOOR+.5,H-R*.07,max(.015,f)); } float overAt(float f){ return max(0.,f-.42)/.58*1.5; }`
export const topAt = (f) => mix(FLOOR + 0.5, H - R * 0.07, Math.max(0.015, f))

export function ware(w) {
  const g = new Pile(), black = w === 'black', metal = w === 'steel' || w === 'brass', m = metal ? steel : black ? clay : glaze
  const [C, inC] = { white: ['#f7f6f1', '#fbfaf6'], navy: ['#f4f5f4', '#f7f7f5'], black: ['#2b2320', '#3a2f2a'], steel: ['#8b9294', '#aeb6b8'], brass: ['#d9a441', '#d8a748'] }[w]
  const ri = (t) => R * (0.3 + 0.61 * Math.pow(t, 0.6)), ro = (t) => R * (0.47 + 0.53 * Math.pow(t, 0.46)), prof = [[R * 0.42, 0, 0, 0.5]]
  for (const t of [0, 0.18, 0.42, 0.62, 0.64, 0.9, 0.93, 1]) if (w === 'navy' || ![0.18, 0.62, 0.64, 0.93].includes(t)) prof.push([ro(t), mix(R * 0.09, H - R * 0.04, t), w === 'navy' && t > 0.63 && t < 0.92 ? '#234a86' : 0, mix(0.62, 1, Math.min(1, t * 1.6))])
  const lip = black ? 0.075 : 0.045, out = black ? 0.033 : 0; prof.push([R * (1 + out), H + R * lip * 0.4], [R * 0.965, H + R * lip], [R * 0.915, H + R * lip * 0.2])
  for (const t of [1, 0.75, 0.45, 0.18, 0]) prof.push([ri(t) * 0.995, mix(FLOOR, H - R * 0.06, t), inC, mix(0.6, 0.97, t)]); prof.push([0.001, FLOOR - 0.1, inC, 0.6])
  g.lathe(0, 0, 0, prof, 30, C, m)
  if (black) for (const s of [0, Math.PI]) g.blob(Math.cos(s) * R * 1.04, H * 0.82, Math.sin(s) * R * 1.04, R * 0.12, R * 0.09, R * 0.3, C, m, { u: 8, w: 5 })
  return g.build()
}

/** 담긴 너비의 비율 k(0..1)만큼 자리가 났을 때 나타나는 조각 */
const need = (u) => Math.max(0.004, Math.pow(Math.max(0, Math.sqrt(0.09 + 0.74 * u) - 0.3) / 0.61, 1 / 0.6))
const spot = (r, rad, p = 0.5) => { const a = r() * TAU, d = rad * Math.pow(r(), p); return [Math.cos(a) * d, Math.sin(a) * d] }
/** 음식 표면. 가운데가 솟은 둥근 판 */
function skin(g, color, m, { edge = 0.8, lift = 1, seg = 28, rad = 1 } = {}) {
  const K = lift ? [0, 0.3, 0.55, 0.78, 0.92, 1] : [0, 0.6, 0.9, 1], id = K.map((k) => Array.from({ length: seg + 1 }, (_, s) => { const t = s / seg * TAU; g.a = [Math.cos(t) * k * rad, Math.sin(t) * k * rad, lift, -1]; const c = lin(color).map((q) => q * mix(edge, 1, Math.min(1, (1 - k) * 3.2))); return g.v(0, 0, 0, 0, 1, 0, c, m) }))
  for (let i = 0; i < K.length - 1; i++) for (let s = 0; s < seg; s++) { if (i) g.tri(id[i][s], id[i][s + 1], id[i + 1][s + 1]); g.tri(id[i][s], id[i + 1][s + 1], id[i + 1][s]) }
}
const lin = (h) => { const c = new Color(h); return [c.r, c.g, c.b] }
/** 국수 한 가닥. 그릇 안을 휘감는다 */
function strand(g, r, col, u, rad, th) {
  const [cx, cz] = spot(r, 0.34), R0 = mix(0.2, 0.55, r()), a0 = r() * TAU, L = mix(2.8, 5.4, r()), sq = mix(0.65, 1.2, r()), n = 11, P = [], A = [], h = mix(0.45, 1, u)
  for (let i = 0; i <= n; i++) { const a = a0 + L * i / n; let x = cx + Math.cos(a) * R0, z = cz + Math.sin(a) * R0 * sq; const d = Math.hypot(x, z); if (d > rad) { x *= rad / d; z *= rad / d } P.push([x * R * 0.7, Math.sin(a * 2.3 + a0) * 0.5, z * R * 0.7]); A.push([x, z, h, need(u * 0.55)]) }
  g.tube(P, th, col, wet, 4, A)
}

/** 송송 썬 파 */
const scallion = (g, r, n, rad, up = 0.2) => { for (let i = 0; i < n; i++) { const [a, b] = spot(r, rad), q = 0.8 + r() * 0.4; g.a = [a, b, 1, need(i / n * 0.8)]; g.lathe(0, up, 0, [[q, 0], [q, 0.6], [q * 0.45, 0.6], [q * 0.4, 0.1]], 6, r() > 0.45 ? '#4f9a35' : '#9ccb62', wet) } }
const beef = (g, i, x, z, s, c1, c2) => { g.a = [x, z, 1, need(i * 0.14)]; g.blob(0, 1.3, 0, s, s * 0.24, s * 0.62, c1, wet, { u: 12, w: 5, bump: 0.05, seed: i * 5, yaw: 0.9 - i * 0.35, roll: 0.2 }); g.blob(0, 1.3 + s * 0.14, 0, s * 0.72, s * 0.15, s * 0.15, c2, wet, { u: 8, w: 4, yaw: 0.9 - i * 0.35, roll: 0.2 }) }
/** 낙지 다리. 가운데서 뻗어 나가 끝이 말리고, 말린 안쪽에 빨판이 줄지어 있다. put(x, z) 는 그릇 속 자리와 덧자리를 돌려준다 */
function leg(g, x, z, a, turn, len, th, col, put, { n = 13, rise = 2.4, curl = 3.4 } = {}) {
  const P = [], line = [], thin = (t) => th * (1 - 0.68 * t); for (let i = 0; i <= n; i++) { const t = i / n, h = a + turn * (0.5 * t + curl * t ** 3), [A, o] = put(x, z), y = 1.2 + Math.sin(t * 3.1) * 1.1 + t * t * rise; P.push([A, o, y, h, thin(t)]); line.push(A ? [x * 9, y, z * 9] : [o[0], y + o[1], o[2]]); x += Math.cos(h) * len / n; z += Math.sin(h) * len / n }
  g.tube(line, thin, col, glaze, 6, P[0][0] && P.map(([A, , y]) => [...A, y]))
  for (let i = 1; i < n; i++) { const [A, o, y, h, q] = P[i], s = Math.sign(turn), k = q * 0.62; if (A) g.a = A; g.blob(o[0] - Math.sin(h) * s * k, y + o[1] + q * 0.72, o[2] + Math.cos(h) * s * k, q * 0.36, q * 0.36, q * 0.36, '#fff0e2', wet, { u: 6, w: 3 }) }
}
/** 애호박전. 노란 달걀옷 안에 초록 테두리 */
const patty = (g, s, y = 0) => g.lathe(0, y, 0, [[s * 0.96, 0, '#c98a24'], [s, 0.5, '#e9ab2c'], [s * 0.86, 1.05, '#f6cf52'], [s * 0.74, 1.15, '#f3c948'], [s * 0.72, 1.18, '#4f9130'], [s * 0.62, 1.2, '#8fbe4e'], [s * 0.54, 1.2, '#e6edaf'], [0.001, 1.25, '#eef0bd']], 16, '#f6cf52', wet)

const COOK = {
  noodle(g, r) {
    skin(g, '#f3e8cc', soup, { edge: 0.9, lift: 0 }); for (let i = 0; i < 22; i++) strand(g, r, i % 3 ? '#fff4d8' : '#efdcab', i / 22, 0.86, 0.72)
    for (let i = 0; i < 4; i++) { const a = 2.15 + i * 0.42; beef(g, i, Math.cos(a) * 0.52, Math.sin(a) * 0.52, 3.9, '#8a4b32', '#c98d72') } scallion(g, r, 12, 0.6, 0.6)
  },
  beefnoodle(g, r) {
    skin(g, '#8d3f16', soup, { edge: 0.8, lift: 0 }); for (let i = 0; i < 16; i++) strand(g, r, i % 3 ? '#f8e6b8' : '#efd699', i / 16, 0.8, 0.72)
    for (let i = 0; i < 4; i++) { const a = 2.5 + i * 0.62; beef(g, i, Math.cos(a) * 0.42, Math.sin(a) * 0.42, 4.6, '#5e2c1a', '#96563a') }
    for (let i = 0; i < 3; i++) { const a = -0.75 + i * 0.5; g.a = [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 1, need(0.05 + i * 0.12)]; g.blob(0, 1.4, 0, 3.9, 0.6, 1.9, i % 2 ? '#3f8f2e' : '#2f7a28', wet, { u: 9, w: 4, bump: 0.12, seed: i, yaw: -a, roll: 0.15 }); g.blob(-2.6 * Math.cos(a), 1.5, -2.6 * Math.sin(a), 2.2, 0.8, 0.9, '#dfeec0', wet, { u: 7, w: 4, yaw: -a }) } scallion(g, r, 10, 0.7, 0.8)
  },
  cold(g, r) {
    skin(g, '#dcd3b4', soup, { edge: 0.92, lift: 0 }); for (let i = 0; i < 20; i++) strand(g, r, i % 3 ? '#a98a63' : '#8a6c4a', i / 20, 0.64, 0.72)
    for (let i = 0; i < 12; i++) { const t = 3.3 + (i % 6) * 0.17; g.a = [Math.cos(t) * 0.4, Math.sin(t) * 0.4, 1, need(i / 12 * 0.6)]; g.strip(0, 0.9 + (i > 5 ? 0.8 : 0), 0, 6.4, 0.95, 0.8, -t + 0.3, i % 2 ? '#6fae3e' : '#d2e7a4', wet) }
    g.a = [0.2, 0.26, 1, 0.02]; g.blob(0, 1.6, 0, 4, 1.9, 3.2, '#fdfcf6', wet, { u: 14, w: 4, half: true, yaw: 0.3 }); g.blob(0, 2.3, 0, 2, 1.45, 1.9, '#f2a51c', glaze, { u: 10, w: 4, half: true })
    for (const [i, t] of [0.35, 1.9, 2.55].entries()) { g.a = [Math.cos(t) * 0.8, Math.sin(t) * 0.8, 0, need(0.1 + i * 0.14)]; g.box(0, 0.6, 0, 3.3, 2.4, 3, t * 3, '#e9f4f8', glaze, { tilt: 0.2, roll: 0.15 }) }
  },
  seafood(g, r) {
    skin(g, '#8f1606', soup, { edge: 0.8, lift: 0.4 })
    for (let i = 0; i < 18; i++) { const [a, b] = spot(r, 0.88, 0.35); g.a = [a, b, 0.5, need(i / 18)]; g.strip(0, 0.2, 0, 5, 1.3, 0.8, r() * 6, ['#f6e6bd', '#4f9a35', '#8cc152'][i % 3], wet, (r() - 0.5) * 0.4) }
    for (let i = 0; i < 6; i++) { const a = (i * 5 % 6) / 6 * TAU + 0.5 + (i % 2) * 0.25; leg(g, Math.cos(a) * 0.12, Math.sin(a) * 0.12, a, i % 3 ? 1 : -1, i % 2 ? 1.2 : 1.45, 1.85, i % 2 ? '#e2593a' : '#ee7350', (x, z) => { const d = Math.hypot(x, z), q = d > 0.84 ? 0.84 / d : 1; return [[x * q, z * q, 0.8, need(i / 6 * 0.4)], [0, 0, 0]] }, { curl: 4.4 }) }
  },
  stew(g, r) {
    skin(g, '#d3270c', soup, { edge: 0.74, lift: 0.5 })
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.5, d = i % 2 ? 0.62 : 0.36; g.a = [Math.cos(a) * d, Math.sin(a) * d, 1, need(i / 5 * 0.6)]; g.box(0, 0.7, 0, 5, 2.8, 4.4, a + 0.4, '#fff6e2', wet, { tilt: r() * 0.3 - 0.15 }) }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.15, d = i % 2 ? 0.3 : 0.7; g.a = [Math.cos(a) * d, Math.sin(a) * d, 1, need(0.05 + i / 7 * 0.6)]; g.lathe(0, 0.2, 0, [[2.1, 0, '#b8402a'], [2.15, 0.9, '#b8402a'], [1.9, 1.15, '#ec8f78'], [0.001, 1.2, '#f2a08a']], 10, '#ec8f78', wet) } scallion(g, r, 14, 0.85, 0.7)
  },
  jeon(g, r) {
    skin(g, '#eab23a', wet, { edge: 0.62, lift: 0.5 }); for (let i = 0; i < 16; i++) { const v = (i % 8 + 0.5) / 4 - 1, w = Math.sqrt(1 - v * v) * 0.5; g.a = [(i < 8 ? -w : w) * 0.9, v * 0.86, 0.5, need(i / 16 * 0.7)]; g.strip(0, 0.25, 0, 7.6, 1.15, 0.45, (r() - 0.5) * 0.24, i % 3 ? '#4d9433' : '#93bf55', wet) }
    for (let i = 0; i < 6; i++) { const [a, b] = spot(r, 0.75); g.a = [a, b, 0.5, need(i / 6)]; g.strip(0, 0.5, 0, 2.6, 1, 0.4, r() * 6, '#cf3216', wet) }
    for (let i = 0; i < 5; i++) { const a = 0.3 + i * 0.62; g.a = [Math.cos(a) * 0.56, Math.sin(a) * 0.5, 1, need(i / 5 * 0.55)]; patty(g, 4.1, 0.5 + (i % 2) * 0.7) }
  },
  bibim(g, r) {
    skin(g, '#fbf8ee', wet, { edge: 0.72 }); const cols = ['#e8772a', '#3f8a2f', '#f3e6b4', '#6b4128', '#d63a1c', '#9cc653'], N = 21
    for (let s = 0; s < 6; s++) for (let i = 0; i < N; i++) { const a = (s + 0.07 + r() * 0.86) / 6 * TAU, d = mix(0.34, 0.9, Math.sqrt((i + r()) / N)); g.a = [Math.cos(a) * d, Math.sin(a) * d, 1, need((i * 7 % N) / N * 0.9)]; g.strip(0, 0.1 + r() * 0.7, 0, mix(3.2, 4.8, r()), 1.05, 0.95, -a + (r() - 0.5) * 1.1, cols[s], wet, (r() - 0.5) * 0.5) }
    g.a = [0, 0, 1, 0.012]; g.blob(0, 0.9, 0, 4.7, 1.7, 3.9, '#fdfcf6', wet, { u: 14, w: 4, half: true, low: 0.9 }); g.blob(0, 1.9, 0, 2.3, 1.7, 2.3, '#f2a51c', glaze, { u: 12, w: 4, half: true })
  },
  sashimi(g, r) {
    skin(g, '#fbfaf5', wet, { edge: 0.72 }); grains(g, r, 110, 0.95)
    for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 8 * 2 - 1, red = i % 4 < 2, x = u * 0.66, w = R * 0.52, o = need(Math.abs(u) * 0.62); g.a = [x, -0.08, 1, o]; g.blob(0, 1.2, 0, w * 0.29, 1, w * 0.8, red ? '#c4262e' : '#f47f45', wet, { u: 12, w: 5, bump: 0.04, seed: i, yaw: 0.18, roll: 0.42 }); for (const q of [-0.42, 0, 0.42]) { g.a = [x, -0.08, 1, o]; g.strip(q * 0.9, 1.95 + q * 0.1, q * w, w * 0.42, 0.55, 0.35, 0.5, red ? '#e0716a' : '#ffd0ac', wet, 0.42) } }
    g.a = [0.5, 0.56, 1, 0.12]; g.blob(0, 0.9, 0, 1.9, 1.5, 1.7, '#a9c653', matte, { u: 9, w: 5, bump: 0.1 })
  },
  jajang(g, r) {
    skin(g, '#3a1b0d', soup, { edge: 0.8, lift: 0 }); for (let i = 0; i < 20; i++) strand(g, r, i % 3 ? '#f0cd82' : '#e3b866', i / 20, 0.9, 0.7)
    for (let i = 0; i < 5; i++) { const a = i / 4 * TAU, k = i === 4 ? 0 : 0.27; g.a = [Math.cos(a) * k, Math.sin(a) * k, 1, 0.02]; g.blob(0, 0.5, 0, R * 0.25, 2, R * 0.24, '#38180b', glaze, { u: 12, w: 4, bump: 0.12, f: 4, seed: i, half: true }) }
    for (let i = 0; i < 16; i++) { g.a = [(r() - 0.5) * 0.36, (r() - 0.5) * 0.3, 1, need(i / 16 * 0.5)]; g.strip(0, 2.3 + r() * 1.2, 0, 5.6, 0.85, 0.75, 0.5 + r() * 0.7, i % 4 ? '#86bd4d' : '#d3e8a4', wet, (r() - 0.5) * 0.4) }
  },
  pasta(g, r) {
    skin(g, '#edc168', wet, { edge: 0.7, lift: 0.4, rad: 0.92 }); for (let i = 0; i < 21; i++) strand(g, r, i % 3 ? '#f5d283' : '#edc168', i / 21, 0.88, 0.72)
    g.a = [0, 0, 1, 0.015]; g.blob(0, 0.3, 0, R * 0.32, 2.2, R * 0.3, '#cf3a1a', wet, { u: 16, w: 5, bump: 0.16, f: 5, half: true }); for (let i = 0; i < 3; i++) { const a = i * 2.1; g.blob(Math.cos(a) * 1.8, 2.7, Math.sin(a) * 1.8, 2.1, 0.45, 1.25, '#3f9136', wet, { u: 8, w: 4, yaw: -a, roll: 0.3 }) }
  },
  meat(g, r) {
    skin(g, '#3d2115', wet, { edge: 0.7 }); for (let i = 0; i < 24; i++) { const [a, b] = spot(r, 0.76); g.a = [a, b, 1, need(i / 24)]; g.blob(0, 0.6, 0, 3.8, 0.85, 2.3, ['#8f4a26', '#a8592f', '#75371b'][i % 3], wet, { u: 10, w: 5, bump: 0.16, seed: i, yaw: r() * 6, roll: r() * 0.7 - 0.35 }) }
    for (let i = 0; i < 9; i++) { const [a, b] = spot(r, 0.6); g.a = [a, b, 1, need(i / 9)]; g.strip(0, 1.5, 0, 4.4, 1, 0.9, r() * 3, i % 3 ? '#e07b28' : '#58a03a', wet, 0.2) }
  },
  rice(g, r) {
    skin(g, '#fbfaf5', wet, { edge: 0.7 }); grains(g, r, 210, 0.95)
    for (let i = 0; i < 16; i++) { const [a, b] = spot(r, 0.3); g.a = [a, b, 1, need(i / 16)]; g.strip(0, 0.5, 0, 1, 0.75, 0.4, r() * 6, '#2a2320', wet) }
  },
}
function grains(g, r, n, rad) { for (let i = 0; i < n; i++) { const [a, b] = spot(r, rad); g.a = [a, b, 1, need(i / n)]; g.strip(0, -0.15, 0, 2.3, 0.95, 0.68, r() * TAU, i % 6 ? '#fffefa' : '#f1ede0', wet, (r() - 0.5) * 0.5) } }
export function food(type) { const g = new Pile(); g.A = []; COOK[type](g, rng(977)); return g.build() }

/** 젓가락. 끝이 (0,0,0) 이고 dir 쪽으로 뻗는다 */
export function sticks(dir, len) {
  const g = new Pile(), N = Math.hypot(...dir), d = dir.map((q) => q / N), sl = Math.hypot(d[0], d[2]), s = [-d[2] / sl, 0, d[0] / sl], at = (t, o) => [0, 1, 2].map((k) => d[k] * t + s[k] * o)
  for (const q of [-1, 1]) { g.tube(Array.from({ length: 7 }, (_, i) => at(mix(-R * 0.5, len, i / 6), q * mix(1.15, 6.2, i / 6))), (t) => mix(0.8, 1.8, t), '#c9281a', glaze, 10); g.tube([0, 1].map((i) => at(mix(len * 0.9, len + 0.05, i), q * mix(5.6, 6.2, i))), (t) => mix(1.78, 1.9, t), '#f0c34a', glaze, 10) }
  return g.build()
}
/** 앞으로 a 만큼 기울여 마무리한다 */
const lean = (g, a, up = 0) => { const c = Math.cos(a), q = Math.sin(a); for (const A of [g.P, g.N]) for (let i = 0; i < A.length; i += 3) { const y = A[i + 1], z = A[i + 2]; A[i + 1] = y * c - z * q + (A === g.P ? up : 0); A[i + 2] = y * q + z * c } return g.build() }
/** 젓가락에 집힌 한 입. 국수는 아래로 1 만큼 늘어지고 나머지는 덩이다 */
export function bite(type) {
  const g = new Pile(), r = rng(9)
  if (HANG[type]) { const L = 26; for (let i = 0; i < 13; i++) { const a = r() * TAU, o = mix(-3.2, 3.2, (i + r()) / 13), w = mix(1.6, 5, r()), P = Array.from({ length: 13 }, (_, k) => { const s = k < 6 ? -1 : k > 6 ? 1 : 0, t = 1 - Math.abs(k - 6) / 6, q = 1 - (1 - t) ** 1.7; return [mix(Math.cos(a) * w * (s || 1), o * 0.55, q), k === 6 ? 1.7 : mix(-L, 0.4, t ** 0.9), mix(Math.sin(a) * w + s * 1.5, s * 1.7, q)] }); g.tube(P, 0.62, HANG[type][i % 3 ? 0 : 1], wet, 5) }
    for (let i = 1; i < g.P.length; i += 3) { g.P[i] /= L; g.N[i] *= L } return g.build() } // 길이를 1 로 줄여 두고, 드는 만큼 늘려 쓴다
  if (type === 'sashimi') { g.blob(0, -1.4, 0, 6.6, 1.3, 3.1, '#f47f45', wet, { u: 14, w: 7, bump: 0.05, roll: 0.25 }); for (const q of [-3, -1, 1, 3]) g.strip(q, -0.35 + q * 0.24, 0, 0.6, 4, 0.5, 0.1, '#ffd0ac', wet) ; return g.build() }
  if (type === 'seafood') { for (const [a, t, l, th, c, x, up] of [[1.75, 1, 18, 2.3, '#e2593a', -1, 0], [1.35, -1, 14, 2, '#ee7350', 1.4, -1.6]]) leg(g, 0, 0, a, t, l, th, c, (p, q) => [null, [p + x, up, q - 1.5]]); return lean(g, Math.PI / 2) }
  if (type === 'stew') { g.box(0, -1.8, 0, 6, 4.2, 5.2, 0.5, '#fff6e2', wet, { roll: 0.12 }); g.blob(0.6, -3.5, 0, 3.4, 1, 3.1, '#d3401c', wet, { u: 10, w: 5 }); return g.build() }
  if (type === 'jeon') { patty(g, 5.6, -0.6); return lean(g, 0.75, -2.4) }
  if (type === 'meat') { g.blob(0, -1.2, 0, 5.6, 1.4, 3.4, '#8f4a26', wet, { u: 14, w: 7, bump: 0.16, roll: 0.2 }); return g.build() }
  g.blob(0, -2, 0, 4.4, 3, 3.7, '#fbf8ee', wet, { u: 14, w: 8, bump: 0.12, f: 5 }); for (let i = 0; i < 60; i++) { const a = r() * TAU, b = r() * 2 - 1, q = Math.sqrt(1 - b * b); g.strip(Math.cos(a) * q * 4.3, -2.2 + b * 2.9, Math.sin(a) * q * 3.6, 2.1, 0.9, 0.7, r() * TAU, '#fffefa', wet, (r() - 0.5)) }
  if (type === 'bibim') { const cols = ['#e8772a', '#3f8a2f', '#f3e6b4', '#6b4128', '#d63a1c']; for (let i = 0; i < 20; i++) { const a = r() * TAU, b = r() * 1.5 - 0.6, q = Math.sqrt(Math.max(0, 1 - b * b)); g.strip(Math.cos(a) * q * 4.5, -1.9 + b * 3, Math.sin(a) * q * 3.8, 4.4, 1.1, 1, r() * TAU, cols[i % 5], wet, (r() - 0.5) * 1.4) } }
  return g.build()
}
