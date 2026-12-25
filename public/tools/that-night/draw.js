// 하늘과 저장 그림을 그린다. 화면과 그림 파일이 같은 함수를 쓴다. 셈은 engine.js 의 sky() 값 그대로
import { STARS, CONSTELLATIONS } from './data.js'
import { limit, letters } from './engine.js'
import { drawTown, ground, hex, mix, css, smooth } from './town.js'
export { ground, css }
export const FONT = '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", sans-serif'

// ---------- 하늘빛 ----------
// 해 높이마다 [머리 위, 지평선, 해 쪽 지평선, 해 쪽 빛의 세기]
const SKY = [
  [-20, '#07142a', '#17324f', '#17324f', 0], [-15, '#0a1c3a', '#1d3d5f', '#3b5069', .25], [-10, '#112c54', '#2b5177', '#a9604a', .7], [-6, '#1c4273', '#48718f', '#e07c48', .92],
  [-2, '#2d609a', '#7f9fb0', '#f6a154', .95], [2, '#4180bb', '#a9c4cb', '#ffcb86', .85], [9, '#3f8acb', '#b7d8e2', '#fff0c8', .55], [30, '#2f7fc9', '#a4d3ea', '#f4fbff', .3],
].map(([a, ...c]) => [a, ...c.slice(0, 3).map(hex), c[3]])
export function skyColors(alt) {
  if (alt <= SKY[0][0]) return SKY[0].slice(1)
  const i = SKY.findIndex((s) => s[0] > alt); if (i < 0) return SKY.at(-1).slice(1)
  const [a, b] = [SKY[i - 1], SKY[i]], t = (alt - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((k) => mix(a[k], b[k], t)).concat(a[4] + (b[4] - a[4]) * t)
}
/** 시간 막대의 그 시각 색 */
export function barColor(alt) { const [z, f, g, a] = skyColors(alt); return css(mix(mix(z, f, .35), g, a * .6 * (1 - smooth(alt, 4, 20)))) }

const BV = [[-.3, '#aac6ff'], [0, '#dbe6ff'], [.4, '#fffaf0'], [.8, '#ffe8c2'], [1.2, '#ffcf96'], [1.8, '#ffab70']].map(([b, c]) => [b, hex(c)])
const starColor = (bv) => { const i = BV.findIndex((s) => s[0] > bv); return css(i < 0 ? BV.at(-1)[1] : i ? mix(BV[i - 1][1], BV[i][1], (bv - BV[i - 1][0]) / (BV[i][0] - BV[i - 1][0])) : BV[0][1]) }
const COLOR = STARS.map((s) => starColor(s[3])), PLANET = { 수성: '#eadfce', 금성: '#fffce9', 화성: '#ff9563', 목성: '#ffedcf', 토성: '#f6dc9c' }
const size = (mag) => .42 + .19 * Math.max(0, 6 - mag) ** 1.27

/** 달과 해의 화면 반지름 비율. 실제보다 크게 그린다 */
export const MOON = .062
const unit = ({ az, alt }) => { const a = az * Math.PI / 180, h = alt * Math.PI / 180; return [Math.cos(h) * Math.sin(a), Math.cos(h) * Math.cos(a), Math.sin(h)] }
/** 달에서 해를 바라본 화면 방향. 밝은 쪽이 이쪽을 본다 */
function sunward(moon, sun) {
  const m = unit(moon), s = unit(sun), d = m[0] * s[0] + m[1] * s[1] + m[2] * s[2], q = m.map((v, i) => v + (s[i] - d * v) * .01), L = Math.hypot(...q), to = (v) => [-v[0] / (1 + v[2]), -v[1] / (1 + v[2])], a = to(m), b = to(q.map((v) => v / L))
  return Math.atan2(b[1] - a[1], b[0] - a[0])
}

export function drawSky(c, view, sky, pick) {
  const { w, h, cx, cy, R } = view, { sun, moon } = sky, alt = sun.alt, [zen, far, low, amt] = skyColors(alt), k = (R / 210) ** .72
  const at = (o) => [cx + o.x * R, cy + o.y * R]
  c.save(); c.beginPath(); c.arc(cx, cy, R * 1.03, 0, 7); c.clip()
  let g = c.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, css(zen)); g.addColorStop(.5, css(mix(zen, far, .3))); g.addColorStop(1, css(far)); c.fillStyle = g; c.fillRect(0, 0, w, h)
  const L = Math.hypot(sun.x, sun.y) || 1, wash = (d, r, col, a) => { const x = cx + sun.x / L * R * d, y = cy + sun.y / L * R * d, q = c.createRadialGradient(x, y, 0, x, y, R * r); q.addColorStop(0, css(col, a)); q.addColorStop(.4, css(col, a * .55)); q.addColorStop(.72, css(col, a * .14)); q.addColorStop(1, css(col, 0)); c.fillStyle = q; c.fillRect(0, 0, w, h) }
  if (amt > .02) { const d = Math.min(1, L); wash(d, 1.5, low, amt); if (alt < 8) wash(d, .75, mix(low, [255, 226, 160], .45), amt * .7) }
  // 밤 동네 불빛이 지평선에 옅게 비친다
  const N = 1 - smooth(alt, -16, -6); if (N) { g = c.createRadialGradient(cx, cy, R * .55, cx, cy, R); g.addColorStop(0, css([190, 130, 90], 0)); g.addColorStop(1, css([190, 130, 90], .2 * N)); c.fillStyle = g; c.fillRect(0, 0, w, h) }

  const lim = limit(alt), ghost = .5 * smooth(alt, -7, -2), dim = 1 - smooth(alt, -10, -3)
  // 별자리 선
  c.lineCap = 'round'
  CONSTELLATIONS.forEach((q, i) => {
    const sel = pick?.con === i, a = sel ? .95 : Math.max((q.rank === 1 ? .26 : .15) * dim, ghost * .36); if (!sel && q.rank > 2) return
    c.beginPath(); for (const l of sky.cons[i].lines) for (let j = 1; j < l.length; j++) { const [p, o] = [l[j - 1], l[j]]; if (Math.max(Math.hypot(...p), Math.hypot(...o)) > 1.25) continue; c.moveTo(cx + p[0] * R, cy + p[1] * R); c.lineTo(cx + o[0] * R, cy + o[1] * R) }
    c.strokeStyle = sel ? css([255, 214, 130], a) : css([214, 230, 250], a); c.lineWidth = (sel ? 1.8 : .8) * k; c.stroke()
  })
  // 별
  for (let i = 0; i < STARS.length; i++) {
    const m = STARS[i][2]; if (m > lim && m > 3.4) break
    const x = sky.stars[2 * i], y = sky.stars[2 * i + 1], r2 = x * x + y * y; if (r2 > 1.05) continue
    const a = Math.max(Math.min(1, (lim - m) / 1.4 + .12), m < 3.4 ? ghost : 0) * (1 - .45 * smooth(r2, .6, 1.05)); if (a <= .02) continue
    const X = cx + x * R, Y = cy + y * R, r = size(m) * k; c.fillStyle = COLOR[i]; c.globalAlpha = a
    if (m < 1.6 && a > .5) { c.globalAlpha = a * .13; c.beginPath(); c.arc(X, Y, r * 2.7, 0, 7); c.fill(); c.globalAlpha = a }
    if (r < .85 * k) c.fillRect(X - r * .88, Y - r * .88, r * 1.76, r * 1.76); else { c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill() }
  }
  c.globalAlpha = 1
  for (const p of sky.planets) {
    if (p.alt < -1) continue
    const seen = planetSeen(p, sky), a = seen ? 1 : ghost ? .55 : 0; if (!a) continue
    const [X, Y] = at(p), r = Math.max(1.9, size(p.mag) * 1.05) * k, col = hex(PLANET[p.name])
    if (seen) { g = c.createRadialGradient(X, Y, 0, X, Y, r * 4.5); g.addColorStop(0, css(col, .5)); g.addColorStop(1, css(col, 0)); c.fillStyle = g; c.fillRect(X - r * 5, Y - r * 5, r * 10, r * 10) }
    c.fillStyle = css(col, a); c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill()
  }
  if (alt > -3) {
    const [X, Y] = at(sun), r = R * .05, col = mix(hex('#ff9a4a'), hex('#fffbe6'), smooth(alt, -1, 16))
    g = c.createRadialGradient(X, Y, r * .8, X, Y, r * 6); g.addColorStop(0, css(col, .75)); g.addColorStop(.25, css(col, .28)); g.addColorStop(1, css(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(X, Y, r * 6, 0, 7); c.fill()
    c.fillStyle = css(mix(col, [255, 255, 240], .35)); c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill()
  }
  if (moon.alt > -4) drawMoon(c, ...at(moon), R * MOON, moon.lit, sunward(moon, sun), dim, mix(zen, far, .5))
  if (pick?.at) { const [x, y] = pick.at(sky), r = Math.max(9 * k, (pick.r ?? 0) * R + 6 * k); c.strokeStyle = css([255, 214, 130]); c.lineWidth = 1.8 * k; c.beginPath(); c.arc(cx + x * R, cy + y * R, r, 0, 7); c.stroke() }
  c.restore()
}
/** 눈에 보이는지. 해가 떠 있으면 행성은 안 보인다고 본다 */
export const planetSeen = (p, sky) => p.alt > 0 && sky.sun.alt < -.83 && p.mag <= limit(sky.sun.alt)

function drawMoon(c, x, y, r, lit, dir, dim, back) {
  c.save(); c.translate(x, y); c.rotate(dir)
  if (dim) { const g = c.createRadialGradient(0, 0, r * .9, 0, 0, r * 4.6); g.addColorStop(0, css([255, 240, 205], .34 * dim * (.25 + .75 * lit))); g.addColorStop(1, css([255, 240, 205], 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 4.6, 0, 7); c.fill() }
  if (dim > .1) { c.fillStyle = css(mix(back, [150, 165, 185], .22), dim); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill() }
  // 밝은 쪽은 +x. 반원과, 폭이 lit 을 따르는 타원 경계
  const e = (1 - 2 * lit) * r
  c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); c.ellipse(0, 0, Math.abs(e), r, 0, Math.PI / 2, -Math.PI / 2, e > 0); c.closePath(); c.clip()
  c.fillStyle = css([255, 246, 220], .82 + .18 * dim); c.fillRect(-r, -r, 2 * r, 2 * r); c.rotate(-dir - .3)
  c.fillStyle = css([196, 184, 160], .5); for (const [a, b, q] of [[-.32, -.34, .3], [.2, -.42, .22], [.42, -.08, .2], [-.52, .12, .26], [-.1, .02, .17], [.1, .5, .09]]) { c.beginPath(); c.arc(a * r, b * r, q * r, 0, 7); c.fill() }
  c.restore()
}

// ---------- 동네는 빛이 달라질 때만 다시 그린다 ----------
let town = null, townKey = ''
/** scale 은 캔버스 픽셀 비율. 이미 c 에 곱해져 있다 */
export function drawScene(c, view, sky, { min, trees, scale = 1, pick = null, cache = true, moving = false }) {
  const { w, h } = view, fine = moving ? 1 : 2, wait = moving ? 12 : 4, q = Math.max(-19, Math.min(40, Math.round(sky.sun.alt * fine) / fine)), low = q > -9 && q < 24, step = Math.floor(min / wait) * wait, az = Math.round(sky.sun.az / 6) * 6, A = az * Math.PI / 180
  drawSky(c, view, sky, pick)
  const key = [w, h, view.cx, view.cy, view.R, scale, q, step, trees, low && az].join(), cv = cache ? (town ??= document.createElement('canvas')) : document.createElement('canvas')
  if (!cache || key !== townKey) {
    cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); const t = cv.getContext('2d'); t.scale(scale, scale)
    drawTown(t, view, { sun: { x: -Math.sin(A), y: -Math.cos(A), alt: q }, min: step, far: skyColors(q)[1], trees }); if (cache) townKey = key
  }
  // 마당 끝을 매끈한 원으로 자른다
  c.save(); c.beginPath(); c.arc(view.cx, view.cy, view.R * 1.1, 0, 7); c.clip(); c.drawImage(cv, 0, 0, w, h); c.restore(); return cv
}
/** 그 자리가 지붕이나 나무에 가렸는지 */
let probe = null
export function hidden(view, x, y, scale) {
  if (!town) return false
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }); const X = Math.round((view.cx + x * view.R) * scale), Y = Math.round((view.cy + y * view.R) * scale); 
  probe.clearRect(0, 0, 1, 1); probe.drawImage(town, -X, -Y); return probe.getImageData(0, 0, 1, 1).data[3] > 128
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
  const n = fold(max).length; let lo = max / Math.max(1, n) * .8, hi = max
  for (let i = 0; i < 9 && n > 1; i++) { const m = (lo + hi) / 2; if (fold(m).length > n) lo = m; else hi = m }
  return fold(hi)
}
export const POSTER = { phone: [1080, 1920], insta: [1080, 1350] }
/** text 한 줄(없으면 날짜가 큰 글자), date 「1987년 7월 1일」, where 「저녁 9시, 서울」 */
export function drawPoster(cv, kind, sky, { text, date, where, min, trees, scale = 1 }) {
  const [w, h] = POSTER[kind], c = cv.getContext('2d'), phone = kind === 'phone', pad = 84; cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); c.scale(scale, scale)
  const fs = text ? (phone ? 66 : 58) : phone ? 88 : 80, lh = Math.round(fs * 1.32), big = `760 ${fs}px ${FONT}`, small = `560 ${phone ? 36 : 34}px ${FONT}`
  c.font = big; c.letterSpacing = `${-fs * .035}px`; const lines = wrap(c, text || date, w - pad * 2), sub = text ? `${date} ${where}` : where
  const foot = phone ? 210 : 64, top = h - foot - 24 - lines.length * lh - (phone ? 40 : 26)
  // 글자 자리를 뺀 나머지에 하늘을 놓는다. 폰 배경은 위쪽 시계 자리를 비운다
  const R = phone ? 575 : Math.min(468, (top - 66) / 2.2), view = { w, h, cx: w / 2, cy: phone ? Math.min(870, top - R * 1.2) : top - 26 - R * 1.1, R }
  c.fillStyle = css(ground(sky.sun.alt)); c.fillRect(0, 0, w, h)
  drawScene(c, view, sky, { min, trees, scale, cache: false })
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff6df'; c.font = big; c.letterSpacing = `${-fs * .035}px`
  lines.forEach((l, i) => c.fillText(l, w / 2, top + lh * (i + .8)))
  c.font = small; c.letterSpacing = '-0.6px'; c.fillStyle = '#e3dcc6'; c.fillText(sub, w / 2, h - foot)
  return { lines, view, top, widths: lines.map((l) => { c.font = big; return c.measureText(l).width }) }
}
