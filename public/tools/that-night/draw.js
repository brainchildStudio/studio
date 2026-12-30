// 하늘 쟁반과 저장 그림을 그린다. 화면과 그림 파일이 같은 함수를 쓴다. 셈은 engine.js 의 sky() 값 그대로
// 쟁반 그림(tray-*.webp)은 안쪽이 뚫려 있다. 그 뒤에 캔버스 하늘을 놓으면 지는 달이 테두리 뒤로 넘어가고, 앉은 사람의 그늘이 하늘에 진다
import { STARS, CONSTELLATIONS } from './data.js'
import { limit, letters } from './engine.js'
export const FONT = '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif'
export const PAGE = '#ece6e4', INK = '#1c1a1d', SOFT = '#645e60', GOLD = '#ffdf94'

const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export const css = (c, a = 1) => `rgb(${c.map((v) => Math.round(v)).join(' ')} / ${+a.toFixed(3)})`
const smooth = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// ---------- 쟁반 ----------
// size, P, rim(북 동 남 서), people 은 렌더가 내보낸 값. 단위는 그림의 칸(size). P 는 [u, v, 1 - u*u - v*v, 1] 을 화면 자리로 보내는 3x4 행렬이다
export const TRAY = {
  phone: {
    src: './tray-phone.webp', size: [640, 640], R: 176, P: [[166.311570, -46.070222, 18.351010, 320], [16.255620, 144.186744, 42.977165, 195], [-.015929359, -.037754294, .029416144, 1]],
    rim: [[353.4, 43.2], [143.5, 171.2], [282, 360.8], [502.8, 211.7]], people: [[139, 226, 176, 286], [168, 265, 202, 323]],
  },
  wide: {
    src: './tray-wide.webp', size: [1500, 880], R: 292, P: [[271.639590, -86.594029, 38.361611, 800], [26.547788, 238.219322, 72.081888, 350], [-.015929359, -.037754294, .029416144, 1]],
    rim: [[855.3, 90.5], [505.5, 310.6], [736.9, 617.5], [1101.4, 377.7]], people: [[501, 405, 560, 500], [545, 466, 598, 558]],
  },
}
/** engine 의 x, y(가운데가 머리 위, 반지름 1이 지평선)가 쟁반 안쪽 면에 앉는 자리 */
export const spot = ({ P: [a, b, c] }, x, y) => { const w = 1 - x * x - y * y, d = c[0] * x + c[1] * y + c[2] * w + 1; return [(a[0] * x + a[1] * y + a[2] * w + a[3]) / d, (b[0] * x + b[1] * y + b[2] * w + b[3]) / d] }
/** P 만 있는 자리에 하늘빛을 칠할 때 쓰는 네모(box)와 타원(oval, flat)을 더한다 */
export function lay(t) {
  const at = (r) => Array.from({ length: 96 }, (_, i) => spot(t, r * Math.cos(i * Math.PI / 48), r * Math.sin(i * Math.PI / 48)))
  const q = at(1.05), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x = Math.floor(Math.min(...xs)), y = Math.floor(Math.min(...ys))
  t.box = [x, y, Math.ceil(Math.max(...xs)) - x, Math.ceil(Math.max(...ys)) - y]
  // 지평선 둘레를 원에서 타원으로 옮기는 변환. 하늘빛처럼 매끈한 것은 이걸로 넉넉하다
  const [e, s, w, n] = [[1, 0], [0, 1], [-1, 0], [0, -1]].map((p) => spot(t, ...p)), O = [0, 1].map((i) => (e[i] + s[i] + w[i] + n[i]) / 4), U = [0, 1].map((i) => (e[i] - w[i]) / 2), V = [0, 1].map((i) => (s[i] - n[i]) / 2), det = U[0] * V[1] - U[1] * V[0]
  t.oval = [...U, ...V, ...O]; t.flat = (X, Y) => { const p = X - O[0], q2 = Y - O[1]; return [(p * V[1] - q2 * V[0]) / det, (q2 * U[0] - p * U[1]) / det] }; return t
}
Object.values(TRAY).forEach(lay)
/** 쟁반 안쪽인지. 여유는 단위 원의 비율 */
export const inside = (t, X, Y, r = 1) => Math.hypot(...t.flat(X, Y)) <= r

// ---------- 하늘빛 ----------
// 해 높이마다 [머리 위, 지평선, 해 쪽 지평선, 해 쪽 빛의 세기]. 도자기에 칠한 빛이라 한낮도 눈부시지 않게 눌렀다
const SKY = [
  [-20, '#1f2b59', '#161f45', '#161f45', 0], [-15, '#212f60', '#1c2850', '#3d3d63', .3], [-10, '#29407a', '#38476f', '#8f6072', .6], [-6, '#38598f', '#6c7899', '#d98a72', .8],
  [-2, '#5080b2', '#a3b1c2', '#efb088', .85], [2, '#5f97c8', '#b6cbd6', '#f6cf9f', .75], [9, '#639fd1', '#aacfe2', '#f7e6c6', .5], [30, '#5d9cd0', '#9dc8e2', '#e4f1f6', .25],
].map(([a, ...c]) => [a, ...c.slice(0, 3).map(hex), c[3]])
export function skyColors(alt) {
  if (alt <= SKY[0][0]) return SKY[0].slice(1)
  const i = SKY.findIndex((s) => s[0] > alt); if (i < 0) return SKY.at(-1).slice(1)
  const [a, b] = [SKY[i - 1], SKY[i]], t = (alt - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((k) => mix(a[k], b[k], t)).concat(a[4] + (b[4] - a[4]) * t)
}
/** 시간 막대의 그 시각 색. 쟁반 가운데 빛과 같다 */
export const barColor = (alt) => { const [z, f] = skyColors(alt); return css(mix(z, f, .3)) }

const BV = [[-.3, '#aac6ff'], [0, '#dbe6ff'], [.4, '#fffaf0'], [.8, '#ffe8c2'], [1.2, '#ffcf96'], [1.8, '#ffab70']].map(([b, c]) => [b, hex(c)])
const starColor = (bv) => { const i = BV.findIndex((s) => s[0] > bv); return i < 0 ? BV.at(-1)[1] : i ? mix(BV[i - 1][1], BV[i][1], (bv - BV[i - 1][0]) / (BV[i][0] - BV[i - 1][0])) : BV[0][1] }
const size = (mag) => .36 + .185 * Math.max(0, 6 - mag) ** 1.27
const COLOR = STARS.map((s) => css(starColor(s[3]))), SIZE = STARS.map((s) => size(s[2])), PLANET = { 수성: '#d9cdbd', 금성: '#fffdf2', 화성: '#e0805c', 목성: '#f3dcb4', 토성: '#e8cf94' }

export const sheet = (w, h = w) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) })
/** 왼쪽 위에서 빛을 받은 작은 공. 색마다 한 번만 만든다 */
const balls = {}
const ball = (col) => {
  if (balls[col]) return balls[col]
  const cv = sheet(64), c = cv.getContext('2d'), v = col[0] === '#' ? hex(col) : col.match(/[\d.]+/g).slice(0, 3).map(Number), g = c.createRadialGradient(23, 21, 0, 32, 32, 32)
  g.addColorStop(0, css(mix(v, [255, 255, 255], .55))); g.addColorStop(.5, css(v)); g.addColorStop(1, css(v.map((q) => q * .7))); c.fillStyle = g; c.beginPath(); c.arc(32, 32, 31.5, 0, 7); c.fill(); return (balls[col] = cv)
}

/** 해는 그늘 없이 가장자리까지 밝다 */
const suns = {}
const sunBall = (t) => {
  if (suns[t]) return suns[t]
  const cv = sheet(128), c = cv.getContext('2d'), v = mix(hex('#ff9d5c'), hex('#ffe9a8'), t / 12), g = c.createRadialGradient(54, 50, 0, 64, 64, 64); const lift = .25 + t / 27; g.addColorStop(0, css(mix(v, [255, 246, 226], lift))); g.addColorStop(.6, css(mix(v, [255, 246, 226], lift * .5))); g.addColorStop(1, css(v)); c.fillStyle = g; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); return (suns[t] = cv)
}

/** 달과 해의 화면 반지름 비율. 실제보다 크게 그린다 */
export const MOON = .096, SUN = .075
/** 행성의 화면 반지름. 단위는 쟁반 그림의 칸 */
export const planetSize = (p, k) => 3 * k * (1 + Math.max(0, 1.4 - p.mag) * .24)
/** 별과 선의 굵기. 쟁반이 작아지면 덜 줄여서 별이 사라지지 않게 한다. s 는 한 칸의 화면 px */
export const thick = (t, s) => .92 * (t.R * s / 176) ** .72 / s

const unit = ({ az, alt }) => { const a = az * Math.PI / 180, h = alt * Math.PI / 180; return [Math.cos(h) * Math.sin(a), Math.cos(h) * Math.cos(a), Math.sin(h)] }
/** 달에서 해를 바라본 화면 방향. 밝은 쪽이 이쪽을 본다. 쟁반이 기울어 있어 두 점을 모두 쟁반 위에 놓고 잰다 */
export function sunward(t, moon, sun) {
  const m = unit(moon), s = unit(sun), d = m[0] * s[0] + m[1] * s[1] + m[2] * s[2], q = m.map((v, i) => v + (s[i] - d * v) * .01), L = Math.hypot(...q), to = (v) => spot(t, -v[0] / (1 + v[2]), -v[1] / (1 + v[2])), a = to(m), b = to(q.map((v) => v / L))
  return Math.atan2(b[1] - a[1], b[0] - a[0])
}

// 달은 위상이 조금 달라질 때만 다시 빚는다. 밝은 쪽이 +x
const PITS = [[.48, -.48, .26], [.78, .14, .17], [.31, .55, .2], [-.52, -.1, .26], [-.27, .68, .16], [-.5, -.62, .17]]
const moons = new Map()
function moonBall(px, lit, wane, dim) {
  const N = Math.max(24, Math.min(420, Math.ceil(px / 12) * 12)), e = Math.round(lit * 200) / 200, n = Math.round(dim * 10) / 10, key = [N, e, wane, n].join(); if (moons.has(key)) return moons.get(key)
  const cv = sheet(N), c = cv.getContext('2d'), I = c.createImageData(N, N), D = I.data, Lz = 2 * e - 1, Lx = Math.sqrt(1 - Lz * Lz), sg = wane ? -1 : 1, h = N / 2
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5 - h) / (h - .75), y = (j + .5 - h) / (h - .75), r2 = x * x + y * y, edge = Math.min(1, Math.max(0, (1 - Math.sqrt(r2)) * (h - .75) + .5)); if (!edge) continue
    const z = Math.sqrt(Math.max(0, 1 - r2)); let nx = x, ny = y, pit = 0
    for (const [a, b, q] of PITS) { const dx = x - a * sg, dy = y - b * sg, t = Math.hypot(dx, dy) / q; if (t < 1) { const g = Math.sin(Math.PI * t) * .07; nx -= dx / q * g; ny -= dy / q * g; pit = Math.max(pit, (1 - t * t) * .09) } }
    const l = nx * Lx + z * Lz, b = smooth(l, -.05, .2), up = .84 + .16 * smooth(l, 0, .8) - pit + (-x * .02 - y * .03), dark = [56, 70, 112], a = b + (1 - b) * n, k = (j * N + i) * 4
    for (let q = 0; q < 3; q++) D[k + q] = Math.min(255, ([250, 241, 220][q] * up * b + dark[q] * (1 - b) * n) / (a || 1)); D[k + 3] = 255 * edge * a
  }
  c.putImageData(I, 0, 0); if (moons.size > 24) moons.clear(); moons.set(key, cv); return cv
}

/** 눈에 보이는지. 해가 떠 있으면 행성은 안 보인다고 본다 */
export const planetSeen = (p, sky) => p.alt > 0 && sky.sun.alt < -.83 && p.mag <= limit(sky.sun.alt)

// 바탕 빛은 해가 조금 움직일 때만 다시 칠한다. 깊은 밤에는 한 번 칠한 것을 그대로 쓴다
const washes = new WeakMap()
function wash(t, sky, s) {
  const { sun } = sky, q = Math.max(-20, Math.round(sun.alt * 4) / 4), [zen, far, low, amt] = skyColors(q), p = t.flat(...spot(t, sun.x, sun.y)), L = Math.max(1, Math.hypot(...p)), at = amt ? p.map((v) => Math.round(v / L * 50) / 50) : [0, 0], [, , w, h] = t.box, z = Math.min(1, s) * .75, key = [q, at, z].join()
  const was = washes.get(t); if (was?.key === key) return was.cv
  const cv = was?.cv ?? sheet(1), c = cv.getContext('2d'), W = Math.round(w * z), H = Math.round(h * z); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H }
  c.setTransform(z, 0, 0, z, -t.box[0] * z, -t.box[1] * z); c.transform(...t.oval)
  const o = t.flat(...spot(t, 0, 0)), fill = (g) => { c.fillStyle = g; c.fillRect(-1.2, -1.2, 2.4, 2.4) }; let g = c.createRadialGradient(...o, 0, 0, 0, 1.02)
  g.addColorStop(0, css(zen)); g.addColorStop(.45, css(mix(zen, far, .22))); g.addColorStop(1, css(far)); fill(g)
  if (amt > .02) for (const [r, col, a] of [[1.5, low, amt], [.7, mix(low, [255, 236, 200], .5), amt * .6 * (1 - smooth(q, 4, 16)) * smooth(q, -14, -5)]]) { g = c.createRadialGradient(...at, 0, ...at, r); g.addColorStop(0, css(col, a)); g.addColorStop(.4, css(col, a * .52)); g.addColorStop(.72, css(col, a * .14)); g.addColorStop(1, css(col, 0)); fill(g) }
  washes.set(t, { cv, key }); return cv
}

/** 크게 그린 해와 달은 가운데가 지평선 아래여도 반쯤 솟아 보인다. 지고 나면 1.5도 안에 테두리 뒤로 다 내려가게 바깥으로 민다 */
export const sink = (t, o) => { const k = o.alt < 0 ? 1 + .12 * Math.min(1, -o.alt / 1.5) : 1; return spot(t, o.x * k, o.y * k) }

/** 하늘을 그린다. c 는 이미 쟁반 그림의 칸 단위로 맞춰져 있다. s 는 한 칸의 화면 px, res 는 한 칸의 캔버스 px */
export function drawSky(c, t, sky, { pick = null, s = 1, res = s } = {}) {
  const { sun, moon } = sky, alt = sun.alt, k = thick(t, s), lim = limit(alt), ghost = .55 * smooth(alt, -7, -2), dim = 1 - smooth(alt, -10, -3), at = (x, y) => spot(t, x, y)
  c.save(); c.drawImage(wash(t, sky, s), ...t.box)
  // 별자리 선
  c.lineCap = c.lineJoin = 'round'
  const lines = (i) => { c.beginPath(); for (const l of sky.cons[i].lines) for (let j = 1; j < l.length; j++) { const [p, o] = [l[j - 1], l[j]]; if (Math.max(Math.hypot(...p), Math.hypot(...o)) > 1.2) continue; c.moveTo(...at(...p)); c.lineTo(...at(...o)) } c.stroke() }
  CONSTELLATIONS.forEach((q, i) => {
    if (q.rank > 2 || pick?.con === i) return
    c.strokeStyle = css(ghost && !dim ? [255, 255, 255] : [200, 214, 240], Math.max((q.rank === 1 ? .3 : .16) * dim, ghost * (q.rank === 1 ? .5 : .3))); c.lineWidth = .85 * k; lines(i)
  })
  if (pick?.con != null) { c.strokeStyle = GOLD; c.lineWidth = 1.7 * k; lines(pick.con) }
  // 별
  for (let i = 0; i < STARS.length; i++) {
    const m = STARS[i][2]; if (m > lim && m > 3.4) break
    const x = sky.stars[2 * i], y = sky.stars[2 * i + 1], r2 = x * x + y * y; if (r2 > 1.04) continue
    const a = Math.max(Math.min(1, (lim - m) / 1.5 + .16), m < 3.4 ? ghost : 0) * (1 - .5 * Math.max(0, (Math.sqrt(r2) - .7) / .3)); if (a <= .02) continue
    const [X, Y] = at(x, y), r = SIZE[i] * k; c.globalAlpha = a
    if (m < 2.2 && dim) c.drawImage(ball(COLOR[i]), X - r, Y - r, 2 * r, 2 * r)
    else { c.fillStyle = dim ? COLOR[i] : '#fff'; if (r * res < 1.1) c.fillRect(X - r * .88, Y - r * .88, r * 1.76, r * 1.76); else { c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill() } }
  }
  for (const p of sky.planets) {
    if (p.alt < -1) continue
    const a = planetSeen(p, sky) ? 1 : ghost ? .6 : 0; if (!a) continue
    const [X, Y] = at(p.x, p.y), r = planetSize(p, k); c.globalAlpha = a; c.drawImage(ball(PLANET[p.name]), X - r, Y - r, 2 * r, 2 * r)
  }
  c.globalAlpha = 1
  if (alt > -4) {
    const [X, Y] = sink(t, sun), r = t.R * SUN, col = mix(hex('#ffae6b'), hex('#fff3cf'), smooth(alt, -1, 14)), g = c.createRadialGradient(X, Y, r * .9, X, Y, r * 3.4)
    g.addColorStop(0, css(col, .5)); g.addColorStop(.35, css(col, .16)); g.addColorStop(1, css(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(X, Y, r * 3.4, 0, 7); c.fill(); c.drawImage(sunBall(Math.round(smooth(alt, -1, 14) * 12)), X - r, Y - r, 2 * r, 2 * r)
  }
  if (moon.alt > -2) { const [X, Y] = sink(t, moon), r = t.R * MOON; c.save(); c.translate(X, Y); c.rotate(sunward(t, moon, sun)); c.drawImage(moonBall(2 * r * res, moon.lit, moon.phase > 180, dim), -r, -r, 2 * r, 2 * r); c.restore() }
  if (pick?.at) { const [X, Y] = at(...pick.at(sky)); c.strokeStyle = GOLD; c.lineWidth = 1.7 * k; c.beginPath(); c.arc(X, Y, Math.max(8 * k, (pick.r ? pick.r(sky, k) : 0) + 5 * k), 0, 7); c.stroke() }
  c.restore()
}

// ---------- 쟁반 그림 ----------
const pics = {}
/** 쟁반 그림을 부른다. 폰 것은 저장 그림에도 쓴다 */
export const picture = (name) => (pics[name] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete pics[name]; no(Error('쟁반 그림 없음')) }; i.src = new URL(TRAY[name].src, import.meta.url).href }))
/** 그 자리가 앉은 사람에 가렸는지 */
let probe = null
export function covered(t, img, X, Y) {
  if (!img?.naturalWidth || !t.people.some(([a, b, c, d]) => X > a && X < c && Y > b && Y < d)) return false
  probe ??= sheet(1).getContext('2d', { willReadFrequently: true }); const z = img.naturalWidth / t.size[0]
  probe.clearRect(0, 0, 1, 1); probe.drawImage(img, Math.round(X * z), Math.round(Y * z), 1, 1, 0, 0, 1, 1); return probe.getImageData(0, 0, 1, 1).data[3] > 235
}

// ---------- 저장 그림 ----------
/** 낱말로 접고, 한 줄보다 긴 낱말만 글자에서 자른다. 줄 수가 같은 가장 좁은 폭을 골라 고르게 한다 */
export function wrap(c, text, max) {
  const fold = (W) => {
    const out = []; let cur = ''
    for (const word of text.split(' ')) {
      const t = cur ? cur + ' ' + word : word; if (c.measureText(t).width <= W) { cur = t; continue }
      if (cur) out.push(cur); cur = ''
      for (const ch of letters(word)) { if (cur && c.measureText(cur + ch).width > W) { out.push(cur); cur = '' } cur += ch }
    }
    return cur ? [...out, cur] : out
  }
  const n = fold(max).length; let hi = max, lo = Math.max(max / Math.max(1, n) * .8, ...text.split(' ').map((s) => c.measureText(s).width).filter((x) => x <= max)) // 한 줄에 들어가는 낱말은 자르지 않음
  for (let i = 0; i < 9 && n > 1; i++) { const m = (lo + hi) / 2; if (fold(m).length > n) lo = m; else hi = m }
  return fold(hi)
}
export const POSTER = { phone: [1080, 1920], insta: [1080, 1350] }
/** text 한 줄(없으면 날짜가 큰 글자), date 「1987년 7월 1일」, where 「저녁 9시, 서울」, img 는 picture('phone') */
export function drawPoster(cv, kind, sky, { text, date, where, img, scale = 1 }) {
  const [w, h] = POSTER[kind], c = cv.getContext('2d'), phone = kind === 'phone', t = TRAY.phone, pad = phone ? 124 : 80; cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); c.scale(scale, scale)
  const fs = text ? (phone ? 72 : 68) : phone ? 96 : 92, lh = Math.round(fs * 1.3), big = `700 ${fs}px ${FONT}`, small = `500 ${phone ? 38 : 36}px ${FONT}`, tight = (v) => { c.letterSpacing = `${v}px` }
  c.font = big; tight(-fs * .035); const lines = wrap(c, text || date, w - pad * 2), sub = text ? `${date} ${where}` : where, tall = lines.length * lh
  // 아이폰 잠금화면은 폰 배경의 양옆을 97칸쯤 잘라 내서 글을 그 안쪽에 둔다. 위쪽은 시계 자리로 비우고 글을 쟁반 아래에, 인스타는 화면처럼 글을 위에 놓는다. 쟁반은 그림의 34칸부터 385칸까지다
  const gap = 66, top = phone ? h - 196 - gap - tall : 72, y0 = phone ? 470 : top + tall + gap + 40, room = (phone ? top - 40 : h - 54) - y0, u = Math.min(phone ? 2.62 : 2.6, room / 351), x = w / 2 - 320 * u, y = y0 + (room - 351 * u) * (phone ? .6 : .5) - 34 * u
  c.fillStyle = PAGE; c.fillRect(0, 0, w, h); c.save(); c.translate(x, y); c.scale(u, u); drawSky(c, t, sky, { s: 1, res: u * scale }); c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, ...t.size); c.restore()
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = INK; c.font = big; tight(-fs * .035); lines.forEach((l, i) => c.fillText(l, pad, top + lh * i + fs * .95))
  c.fillStyle = SOFT; c.font = small; tight(-.6); c.fillText(sub, pad + 2, top + tall + 44)
  return { lines, top, u, x, y }
}
