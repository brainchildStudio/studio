// 고무판에 판 사람 100명과 그 자리. 한 사람의 칸은 80 x 108, 발바닥은 y=106.
// 얼굴은 모두 같은 종이색이고, 콧날에서 갈라 한쪽에 분홍 판을 한 번 더 찍은 것이 그늘이다. 피부색을 나타내지 않는다.
import { IDS } from './data.js'
import { crowd, DAYS, AGES } from './engine.js'
const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const P = (pts, fill, extra = '') => `<path d="M${pts.map((p) => p.map((n) => +n.toFixed(1)).join(' ')).join('L')}Z" fill="${fill}" ${extra}/>`
const L = (pts, c, w, extra = '') => `<path d="M${pts.map((p) => p.map((n) => +n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`
let uid = 0

// 얼굴 윤곽 여섯 가지. 가운데 (0,0), 대략 48 x 50
const HEADS = [
  [[-14, -25], [12, -25], [23, -13], [24, 7], [15, 23], [-1, 27], [-16, 22], [-24, 6], [-23, -14]],
  [[-22, -24], [21, -25], [24, -8], [23, 18], [13, 25], [-14, 25], [-23, 17], [-24, -8]],
  [[-13, -27], [12, -27], [20, -16], [20, 12], [11, 28], [-9, 29], [-20, 13], [-20, -16]],
  [[-13, -24], [12, -25], [21, -12], [26, 10], [19, 24], [-18, 24], [-26, 10], [-21, -12]],
  [[-20, -24], [19, -25], [26, -10], [20, 10], [3, 29], [-4, 29], [-20, 10], [-26, -10]],
  [[-16, -22], [15, -23], [26, -10], [27, 8], [17, 21], [-17, 21], [-27, 7], [-26, -10]],
]

// 밥, 국수, 주먹밥, 국 마시기, 젓가락 반찬, 컵, 빵. 밥때 그림이라 컵과 빵은 드물게
const MEAL = [0, 1, 2, 3, 4, 0, 5, 2, 1, 6]
export function person(i) {
  const r = rng(i * 7919 + 17), pick = (a) => a[Math.floor(r() * a.length)]
  return {
    i, head: (i * 5 + Math.floor(i / 6)) % 6, hair: (i * 7 + Math.floor(i / 14) * 3) % 14, side: r() < 0.5 ? 1 : -1, old: r() < 0.17,
    eye: Math.floor(r() * 4), glasses: r() < 0.2, beard: r() < 0.16, pat: Math.floor(r() * 8), tone: Math.floor(r() * 3), wide: 21 + r() * 8, tall: r() * 10,
    bottom: Math.floor(r() * 3), v: Math.floor(r() * 3), eat: MEAL[(i * 7 + Math.floor(i / 10) * 3) % 10], nose: 6 + r() * 6, tilt: (r() - 0.5) * 9, seed: r(),
  }
}

function hairBack(p, c) {
  const h = p.hair, f = c.hair
  if (h === 0) return P([[-29, -8], [-22, -30], [0, -36], [22, -31], [29, -8], [31, 22], [-31, 23]], f)
  if (h === 6) return P([[-27, -10], [-16, -32], [14, -33], [28, -10], [33, 38], [-33, 39]], f)
  if (h === 5) return P([[-24, -20], [-34, -30], [-43, -18], [-38, -5], [-25, -8]], f) + P([[24, -20], [34, -31], [43, -18], [38, -5], [25, -8]], f)
  if (h === 8) return P([[-23, -14], [-42, -10], [-39, 20], [-30, 8]], f) + P([[23, -14], [42, -11], [40, 19], [30, 8]], f)
  if (h === 4) return P([[-11, -28], [-13, -42], [0, -49], [13, -42], [10, -28]], f)
  if (h === 7) { let s = []; for (let a = 0; a < 22; a++) { const t = Math.PI * (0.86 + (a / 21) * 1.28), q = a % 2 ? 40 : 33; s.push([Math.cos(t) * q, Math.sin(t) * q * 0.94 + 1]) } return P(s, f) }
  return ''
}
function hairFront(p, c) {
  const s = p.side, f = c.hair, m = (a) => a.map(([x, y]) => [x * s, y])
  switch (p.hair) {
    case 0: return P([[-27, -6], [-22, -29], [0, -35], [22, -30], [27, -6], [18, -11], [-18, -10]], f)
    case 1: return P(m([[-26, 0], [-25, -22], [-8, -34], [18, -31], [27, -16], [26, -2], [21, -13], [-6, -14], [-20, -10]]), f)
    case 2: return P([[-25, -2], [-33, -20], [-21, -22], [-23, -38], [-7, -31], [1, -43], [9, -31], [23, -37], [21, -22], [33, -19], [25, -2], [19, -14], [-19, -14]], f)
    case 3: return P(m([[-25, 6], [-27, -16], [-16, -33], [14, -33], [28, -18], [26, 0], [20, -8], [6, -21], [-14, -7]]), f)
    case 4: return P([[-26, -4], [-20, -27], [0, -31], [20, -27], [26, -4], [14, -17], [0, -20], [-14, -17]], f)
    case 5: return P([[-26, -4], [-21, -27], [0, -31], [21, -27], [26, -4], [17, -12], [2, -24], [-2, -24], [-17, -12]], f)
    case 6: return P(m([[-28, 14], [-25, -18], [-10, -32], [14, -32], [27, -16], [29, 14], [22, -2], [8, -22], [-12, -8], [-21, 4]]), f)
    case 7: return P([[-27, 0], [-26, -18], [-12, -30], [12, -30], [26, -18], [27, 0], [20, -11], [12, -8], [5, -14], [-3, -9], [-11, -13], [-19, -8]], f)
    case 8: return P([[-26, -4], [-22, -26], [0, -31], [22, -26], [26, -4], [20, -9], [-20, -9]], f)
    case 9: return P([[-29, 10], [-29, -8], [-21, -14], [-21, 4]], f) + P([[29, 10], [29, -8], [21, -14], [21, 4]], f) // 옆머리만
    case 10: return P(m([[-27, -9], [-24, -29], [-4, -36], [20, -30], [26, -13], [44, -10], [44, -3], [-27, -4]]), c.hat) // 챙모자
    case 11: return P([[-27, -6], [-25, -24], [-8, -36], [9, -36], [25, -24], [27, -6]], c.hat) + P([[-29, -13], [29, -14], [29, -4], [-29, -3]], f) + P([[-6, -35], [-5, -45], [6, -45], [7, -35]], f) // 털모자
    case 12: return P(m([[-24, -8], [-23, -22], [-12, -28], [-16, -40], [4, -36], [22, -42], [26, -22], [25, -6], [19, -15], [-18, -14]]), f)
    default: return P([[-25, -5], [-21, -23], [-10, -29], [10, -29], [21, -24], [25, -6], [21, -15], [-21, -14]], f)
  }
}

/** 머리. mode: awake 반쪽, lit 온 얼굴 밝음, dark 잠듦, back 뒷모습 */
function head(p, c, mode, mouth) {
  const H = HEADS[p.head], id = 'h' + uid++, s = p.side, clip = P(H, '#000')
  const dead = mode === 'dark'
  if (mode === 'back') {
    let o = hairBack(p, c) + P(H, c.hair) + (p.hair === 9 ? P(H, c.skin) : '') + hairFront(p, c)
    const g = c.groove
    if (p.hair === 9) o += L([[-21, 6], [21, 6]], c.hair, 9)
    else if (p.hair === 10 || p.hair === 11) o += L([[-20, 6], [20, 5]], g, 2.5)
    else o += [-12, 0, 12].map((x) => L([[x * 0.5, -20], [x, -4], [x * 1.1, 12 + (x ? 0 : 5)]], g, 2.4)).join('')
    return o
  }
  // 콧날: 이마에서 내려와 밝은 쪽으로 나왔다가 턱으로 돌아간다
  const split = [[0, -40], [0, -6], [s * p.nose, 7], [s * 1, 9], [s * 1, 40], [-s * 60, 40], [-s * 60, -40]]
  const eye = (x) => {
    if (dead) return `<path d="M${x - 7} 1Q${x} 11 ${x + 7} 1" fill="none" stroke="currentColor" stroke-width="4"/>`
    if (mouth === 'yum') return L([[x - 6, 0], [x, 4], [x + 6, 0]], 'currentColor', 3.4)
    if (p.eye === 0) return `<circle cx="${x}" cy="0" r="4.1" fill="currentColor"/>`
    if (p.eye === 1) return P([[x - 7, 0], [x, -5], [x + 7, 0], [x, 4.5]], 'currentColor')
    if (p.eye === 2) return P([[x - 3.4, -6], [x + 3.4, -6], [x + 3.4, 5], [x - 3.4, 5]], 'currentColor')
    return `<circle cx="${x}" cy="1" r="3.9" fill="currentColor"/>` + L([[x - 7, -7], [x + 6, -8]], 'currentColor', 3)
  }
  let m
  if (dead) m = p.v === 0 ? P([[-4, 15], [4, 15], [3, 21], [-3, 21]], 'currentColor') : L([[-5, 17], [5, 17]], 'currentColor', 4)
  else if (mouth === 'open') m = P([[-6, 12], [7, 12], [5, 20], [-4, 20]], 'currentColor')
  else if (mouth === 'yum') m = L([[-8, 13], [-3, 18], [4, 18], [9, 13]], 'currentColor', 3.4)
  else m = [L([[-7, 15], [7, 15]], 'currentColor', 3.4), L([[-8, 13], [0, 17], [8, 13]], 'currentColor', 3.4), L([[-4, 16], [6, 14]], 'currentColor', 3.4)][p.v]
  let f = eye(-12) + eye(12) + m
  if (p.glasses && !dead) f += `<circle cx="-12" cy="0" r="9" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="0" r="9" fill="none" stroke="currentColor" stroke-width="2.6"/>`
  const beard = p.beard && p.hair !== 0 && p.hair !== 6 && p.hair !== 8 ? `<g clip-path="url(#${id})">${P([[-30, 8], [-14, 9], [-9, 11], [9, 11], [14, 9], [30, 8], [30, 40], [-30, 40]], c.hair)}</g>` + (dead ? '' : L([[-6, 17], [6, 17]], c.skin, 3.4)) : ''
  return `<clipPath id="${id}">${clip}</clipPath>` + hairBack(p, c) + P(H, dead ? c.face : c.skin)
    + (dead ? '' : `<g clip-path="url(#${id})">${P(split, c.shade)}</g>`) + (c.plain ? '' : `<g color="${dead ? c.eye : c.ink}">${f}</g>`)
    + beard + hairFront(p, c)
}

function pattern(p, c, w, y0) {
  const k = c.trim
  switch (p.pat) {
    case 0: return [0, 1, 2].map((n) => L([[-w - 6, y0 + 14 + n * 10], [w + 6, y0 + 13 + n * 10]], k, 3.6)).join('')
    case 1: return [[-12, 14], [4, 12], [14, 22], [-4, 23], [-14, 32], [8, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y0 + y}" r="3" fill="${k}"/>`).join('')
    case 2: return P([[-10, y0 - 2], [10, y0 - 2], [0, y0 + 16]], k)
    case 3: return L([[0, y0 + 2], [0, y0 + 40]], k, 3) + [12, 22, 32].map((y) => `<circle cx="6" cy="${y0 + y}" r="2.2" fill="${k}"/>`).join('')
    case 4: return L([[-12, y0], [-10, y0 + 14], [10, y0 + 14], [12, y0]], k, 4.4) + P([[-12, y0 + 13], [12, y0 + 13], [13, y0 + 27], [-13, y0 + 27]], k)
    case 5: return [-14, -5, 4, 13].map((x) => L([[x, y0], [x + 1, y0 + 40]], k, 2.8)).join('')
    case 6: return P([[-12, y0 - 2], [-1, y0 + 9], [-10, y0 + 15]], k) + P([[12, y0 - 2], [1, y0 + 9], [10, y0 + 15]], k)
    default: return L([[-9, y0 + 1], [0, y0 + 7], [9, y0 + 1]], k, 4)
  }
}
const arm = (pts, c) => L(pts, c.groove, 13.5) + L(pts, c.cloth, 9.5) + hand(pts.at(-1), c)
const hand = ([x, y], c) => P([[x - 5.5, y - 3], [x, y - 6], [x + 5.5, y - 2.5], [x + 5, y + 4], [x - 1, y + 6], [x - 5.5, y + 3]], c.skin, `stroke="${c.groove}" stroke-width="1.6"`)

export function draw(p, act, c, { flip = false, mode } = {}) {
  const at = (x, y, t, s) => `<g transform="translate(${x} ${y})${t ? ` rotate(${t.toFixed(1)})` : ''}${s ? ` scale(${s})` : ''}">`
  if (p.old) c.hair = c.grey
  if (act === 'sleep') return sleeper(p.hair === 10 || p.hair === 11 ? { ...p, hair: 13 } : p, c, at)
  const w = p.wide, top = 58 + p.tall * 0.5, hy = top - 26, mir = flip ? 'transform="translate(80 0) scale(-1 1)"' : ''
  const walk = act === 'move', v = p.v
  // 다리와 발
  const lx = walk ? 9 : 0, pant = p.bottom === 1 ? c.cloth : c.leg
  let legs = P([[24 - lx, 84], [39, 84], [36 - lx, 107], [21 - lx * 1.6, 107]], pant) + P([[41, 84], [56 + lx, 84], [59 + lx * 1.6, 107], [44 + lx, 107]], pant)
  if (p.bottom === 1) legs += P([[17 - lx, 102], [36 - lx, 101], [36 - lx, 108], [17 - lx, 108]], c.ink) + P([[44 + lx, 101], [63 + lx, 102], [63 + lx, 108], [44 + lx, 108]], c.ink)
  const hem = p.bottom === 2 ? w + 5 : w - 1, by = p.bottom === 2 ? 99 : 93
  const torso = [[40 - w + 7, top - 2], [40 + w - 7, top - 3], [40 + w, top + 8], [40 + hem, by], [40 - hem, by + 1], [40 - w, top + 8]]
  const id = 't' + uid++
  let body = P(torso, c.cloth) + `<clipPath id="${id}">${P(torso, '#000')}</clipPath><g clip-path="url(#${id})">${at(40, 0)}${pattern(p, c, w, top)}</g></g>`
  const L0 = 40 - w + 3, R0 = 40 + w - 3, sh = top + 8, A = c.accent, K = c.ink, W = c.white
  if (mode === 'back') return `<g ${mir}>${legs}${body}${L([[L0, sh], [L0 - 5, 90]], c.groove, 12.5)}${L([[L0, sh], [L0 - 5, 90]], c.cloth, 9)}${L([[R0, sh], [R0 + 5, 90]], c.groove, 12.5)}${L([[R0, sh], [R0 + 5, 90]], c.cloth, 9)}${at(40, hy, p.tilt)}${head(p, c, 'back')}</g></g>`
  let front = '', back = '', mouth = '', over = ''
  if (act === 'eat') {
    const e = p.eat, out = `stroke="${K}" stroke-width="2.4"`, rice = c.rice
    mouth = e === 1 || e === 6 ? 'yum' : e === 3 ? '' : 'open'
    const bowl = P([[14, 78], [46, 78], [42, 92], [35, 97], [24, 97], [17, 92]], W, out) + P([[17, 78], [22, 70], [30, 67], [39, 70], [43, 78]], e === 4 ? A : rice, out) + L([[18, 86], [42, 86]], c.hot, 3.6)
    const left = arm([[L0, sh], [L0 - 5, 84], [17, 91]], c)
    if (e === 5) { // 컵
      front = arm([[L0, sh], [L0 - 5, 88], [24, 92]], c) + arm([[R0, sh], [R0 + 10, 82], [55, 64]], c)
      over = P([[31, 46], [54, 46], [51, 70], [34, 70]], A, out) + L([[33, 57], [53, 57]], W, 4)
    } else if (e === 1) { // 국수
      front = left + arm([[R0, sh], [R0 + 9, 80], [59, 68]], c) + bowl
      over = L([[64, 74], [38, 53]], K, 3) + L([[67, 69], [41, 49]], K, 3) + [34, 39, 44].map((x) => L([[x, 52], [x - 2, 74]], rice, 4)).join('')
    } else if (e === 2) { // 주먹밥을 두 손으로
      front = arm([[L0, sh], [L0 - 10, 80], [25, 68]], c) + arm([[R0, sh], [R0 + 10, 80], [55, 68]], c)
      over = P([[40, 44], [58, 70], [54, 75], [26, 75], [22, 70]], W, out) + P([[33, 62], [47, 62], [48, 75], [32, 75]], K) + hand([24, 71], c) + hand([56, 71], c)
    } else if (e === 3) { // 그릇째 들이켜기
      front = arm([[L0, sh], [L0 - 11, 74], [15, 54]], c) + arm([[R0, sh], [R0 + 11, 74], [65, 54]], c)
      over = P([[14, 40], [66, 40], [60, 55], [49, 62], [49, 68], [31, 68], [31, 62], [20, 55]], A, out) + L([[31, 62], [49, 62]], K, 2.4) + hand([16, 54], c) + hand([64, 54], c)
    } else if (e === 4) { // 반찬을 집어 드는 젓가락
      front = left + bowl + arm([[R0, sh], [R0 + 14, 66], [72, 44]], c)
      over = L([[76, 40], [52, 56]], K, 3) + L([[72, 36], [50, 51]], K, 3) + P([[43, 49], [53, 47], [56, 58], [46, 61]], c.hot, out)
    } else if (e === 6) { // 빵 한 입
      front = arm([[L0, sh], [L0 - 5, 88], [22, 94]], c) + arm([[R0, sh], [R0 + 11, 78], [62, 62]], c)
      over = P([[45, 44], [66, 38], [74, 46], [70, 62], [50, 66], [51, 59], [46, 56], [49, 50]], A, out) + L([[56, 48], [58, 56]], K, 2.4) + L([[63, 46], [65, 54]], K, 2.4)
    } else { // 숟가락
      front = left + bowl + arm([[R0, sh], [R0 + 11, 78], [66, 60]], c)
      over = L([[70, 66], [54, 50]], K, 3.6) + `<ellipse cx="51" cy="${hy + 17}" rx="7.5" ry="5" fill="${rice}" stroke="${K}" stroke-width="2.2" transform="translate(51 ${hy + 17}) rotate(38) translate(-51 ${-hy - 17})"/>`
    }
  } else if (act === 'work') {
    if (v === 2) { front = arm([[L0, sh], [L0 - 4, 82], [24, 86]], c) + arm([[R0, sh], [R0 + 11, 74], [66, 48]], c) + P([[62, 28], [70, 26], [73, 50], [65, 52]], K, `stroke="${W}" stroke-width="2"`) + P([[12, 74], [32, 72], [34, 96], [14, 98]], W, `stroke="${K}" stroke-width="2"`) + L([[17, 81], [28, 80]], K, 2) + L([[17, 87], [28, 86]], K, 2) }
    else front = arm([[L0, sh], [L0 - 4, 84], [24, 90]], c) + arm([[R0, sh], [R0 + 4, 84], [56, 90]], c) + P([[17, 70], [63, 70], [66, 97], [14, 97]], W, `stroke="${K}" stroke-width="2.6"`) + `<circle cx="40" cy="83" r="4" fill="${K}"/>`
  } else if (act === 'study') {
    front = arm([[L0, sh], [L0 - 5, 80], [16, 84]], c) + arm([[R0, sh], [R0 + 5, 80], [64, 84]], c) + P([[12, 70], [40, 75], [68, 70], [68, 92], [40, 98], [12, 92]], A, `stroke="${K}" stroke-width="2.4"`) + L([[40, 75], [40, 98]], K, 2.4) + L([[19, 79], [33, 82]], K, 2.2) + L([[47, 82], [61, 79]], K, 2.2)
  } else if (act === 'move') {
    if (v === 0) front = arm([[L0, sh], [L0 - 9, 76], [6, 88]], c) + arm([[R0, sh], [R0 + 8, 74], [73, 82]], c) + P([[64, 86], [82, 86], [83, 104], [63, 104]], A, `stroke="${K}" stroke-width="2.2"`) + L([[68, 86], [69, 80], [77, 80], [78, 86]], K, 2.4)
    else if (v === 1) { back = P([[10, 60], [70, 60], [73, 92], [7, 92]], A); front = L([[30, top], [28, 86]], A, 6) + L([[50, top], [52, 86]], A, 6) + arm([[L0, sh], [L0 - 9, 76], [2, 70]], c) + arm([[R0, sh], [R0 + 8, 80], [75, 88]], c) }
    else front = arm([[L0, sh], [L0 - 9, 76], [4, 86]], c) + L([[73, -2], [73, 12]], K, 3) + `<circle cx="73" cy="18" r="6" fill="none" stroke="${A}" stroke-width="4"/>` + arm([[R0, sh], [R0 + 11, 54], [73, 26]], c)
  } else if (act === 'home') {
    if (v === 0) front = P([[26, 70], [54, 70], [58, 97], [22, 97]], W) + L([[26, 70], [30, top]], W, 3) + L([[54, 70], [50, top]], W, 3) + L([[70, 28], [73, 108]], K, 3.4) + P([[63, 92], [80, 91], [84, 108], [60, 108]], A) + arm([[L0, sh], [L0 - 6, 82], [26, 86]], c) + arm([[R0, sh], [R0 + 9, 80], [71, 66]], c)
    else if (v === 1) front = arm([[L0, sh], [L0 - 7, 80], [12, 86]], c) + arm([[R0, sh], [R0 + 7, 80], [68, 86]], c) + P([[14, 80], [22, 67], [34, 72], [44, 64], [58, 70], [66, 80]], A, `stroke="${K}" stroke-width="2.2"`) + P([[10, 80], [70, 80], [65, 99], [15, 99]], W, `stroke="${K}" stroke-width="2.4"`) + L([[24, 83], [26, 97]], K, 2) + L([[40, 83], [40, 97]], K, 2) + L([[56, 83], [54, 97]], K, 2)
    else front = `<circle cx="27" cy="72" r="12.5" fill="${c.skin}" stroke="${K}" stroke-width="2.4"/>` + P([[16, 67], [19, 60], [27, 56], [36, 60], [39, 68], [31, 64], [27, 66], [23, 63]], c.hair) + `<circle cx="20" cy="76" r="2.6" fill="${c.shade}"/><circle cx="34" cy="76" r="2.6" fill="${c.shade}"/>` + L([[24, 77], [27, 79], [30, 77]], K, 1.8) + P([[16, 80], [38, 78], [48, 96], [22, 100]], A, `stroke="${K}" stroke-width="2.2"`) + `<circle cx="23" cy="71" r="1.5" fill="${K}"/><circle cx="31" cy="71" r="1.5" fill="${K}"/>` + arm([[R0, sh], [R0 + 3, 88], [36, 92]], c) + arm([[L0, sh], [L0 - 5, 82], [20, 94]], c)
  } else if (act === 'wash') {
    if (v !== 1) { front = arm([[L0, sh], [L0 - 4, 82], [18, 92]], c) + arm([[R0, sh], [R0 + 11, 76], [66, 52]], c); over = L([[70, 54], [46, 50]], A, 4) + [[40, 52, 5], [34, 56, 3.6], [45, 57, 3.6]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${W}" stroke="${K}" stroke-width="1.4"/>`).join('') }
    else { front = arm([[L0, sh], [L0 - 10, 50], [16, 18]], c) + arm([[R0, sh], [R0 + 10, 50], [64, 18]], c); over = [[24, 12, 9], [38, 5, 11], [53, 11, 9], [32, 17, 7], [46, 17, 7]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${W}" stroke="${K}" stroke-width="1.8"/>`).join('') }
  } else if (act === 'meet') {
    mouth = 'yum'
    front = arm([[L0, sh], [L0 - 9, 78], [6, 90]], c) + arm([[R0, sh], [R0 + 12, 52], [73, 24]], c) + (v ? P([[66, 4], [82, 4], [80, 22], [68, 22]], A, `stroke="${K}" stroke-width="2.2"`) : '')
  } else { // 놀고 쉬기
    if (v === 0) front = arm([[L0, sh], [L0 - 5, 82], [30, 84]], c) + arm([[R0, sh], [R0 + 5, 84], [50, 86]], c) + P([[31, 66], [49, 66], [49, 92], [31, 92]], K, `stroke="${W}" stroke-width="2.4"`) + P([[35, 71], [45, 71], [45, 84], [35, 84]], A)
    else if (v === 1) { front = arm([[L0, sh], [L0 - 7, 80], [14, 86]], c) + arm([[R0, sh], [R0 + 7, 80], [66, 86]], c) + P([[12, 76], [68, 76], [72, 94], [62, 97], [54, 90], [26, 90], [18, 97], [8, 94]], W, `stroke="${K}" stroke-width="2.4"`) + L([[18, 84], [28, 84]], K, 3) + L([[23, 79], [23, 89]], K, 3) + `<circle cx="58" cy="83" r="3.4" fill="${A}" stroke="${K}" stroke-width="1.6"/>` }
    else { front = arm([[L0, sh], [L0 - 9, 78], [10, 90]], c) + arm([[R0, sh], [R0 + 9, 78], [70, 90]], c); over = L([[13, hy], [16, hy - 24], [40, hy - 36], [64, hy - 24], [67, hy]], A, 5) + P([[7, hy - 8], [18, hy - 8], [18, hy + 11], [7, hy + 11]], A) + P([[62, hy - 8], [73, hy - 8], [73, hy + 11], [62, hy + 11]], A) }
  }
  return `<g ${mir}>${back}${legs}${body}${at(40, hy, p.tilt)}${head(p, c, 'awake', mouth)}</g>${front}${over}</g>`
}

// 이불을 덮고 누운 사람. 온 얼굴이 잉크에 잠기고 감은 눈만 남는다
function sleeper(p, c, at) {
  if (p.seed < 0.88) { // 반듯이 누워 이불을 턱까지 덮은 사람
    const id = 'q' + uid++, k = c.trim, d = (p.nose - 9) * 1.2, B = [[5, 74 + d], [75, 74 - d], [79, 107], [1, 107]]
    const pats = [
      [14, 27, 40, 53, 66].map((x) => L([[x, 70], [x, 110]], k, 4)).join(''), [92, 101].map((y) => L([[0, y + d / 2], [80, y - d / 2]], k, 3.6)).join(''),
      [[13, 93], [27, 99], [40, 92], [54, 99], [67, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${k}"/>`).join(''),
      [8, 28, 48, 68].map((x) => L([[x - 8, 110], [x + 8, 80]], k, 4)).join(''), L([[40, 74], [40, 110]], k, 4) + L([[0, 96], [80, 96]], k, 4),
    ][p.pat % 5]
    const paw = p.v === 1 ? hand([18, 80], c) + hand([62, 80], c) : p.v === 2 ? hand([57, 79], c) : ''
    return `<g>${P([[7, 42], [73, 40], [77, 72], [3, 74]], c.pillow)}${at(40, 53, p.tilt * 3.4, 0.94)}${head(p, c, 'dark')}</g>${P(B, c.blanket)}<clipPath id="${id}">${P(B, '#000')}</clipPath><g clip-path="url(#${id})">${pats}${L([[-4, 78 + d], [84, 78 - d]], c.fold, 9)}</g>${paw}</g>`
  }
  const flip = p.side < 0 ? 'transform="translate(80 0) scale(-1 1)"' : '', v = Math.floor(p.seed * 5), q = c.blanket, k = c.trim, id = 'b' + uid++
  const B = [
    [[42, 74], [52, 62], [66, 58], [82, 74], [85, 107], [34, 107]],
    [[42, 70], [54, 72], [65, 52], [76, 70], [86, 88], [86, 107], [34, 107]],
    [[41, 68], [58, 60], [84, 70], [86, 107], [34, 107]],
    [[42, 72], [50, 56], [63, 60], [74, 78], [86, 82], [85, 107], [34, 107]],
    [[42, 76], [58, 66], [74, 56], [86, 74], [86, 107], [34, 107]],
  ][v]
  const pats = [
    [44, 56, 68].map((x) => L([[x, 56], [x + 3, 110]], k, 4)).join(''),
    [80, 90, 100].map((y) => L([[28, y + 2], [88, y - 2]], k, 3.4)).join(''),
    [[44, 82], [58, 76], [72, 84], [50, 96], [66, 97], [79, 97]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${k}"/>`).join(''),
    L([[36, 60], [42, 110]], k, 9), [46, 62, 78].map((x) => L([[x - 14, 110], [x + 10, 56]], k, 3)).join(''),
  ][p.pat % 5]
  const foot = p.pat > 5 ? P([[78, 98], [86, 94], [90, 100], [86, 107], [78, 107]], c.ink) : ''
  return `<g ${flip}>${P([[-8, 94], [-2, 86], [40, 88], [44, 107], [-8, 107]], c.pillow)}${foot}${at(21, 77, -66 + p.tilt * 2, 0.98)}${head(p, c, 'dark')}</g>${P(B, q)}<clipPath id="${id}">${P(B, '#000')}</clipPath><g clip-path="url(#${id})">${pats}</g></g>`
}

/* ---------- 색 ---------- */
const K = '#0d3a2b', RED = '#cc200c', SUN = '#ffd22e', PINK = '#ffa9b8', W = '#ffffff'
export const isNight = (h) => h >= 22 || h < 6
export const phase = (h) => isNight(h) ? 'night' : h < 10 ? 'morning' : h < 17 ? 'day' : 'evening'
/** 시각마다 종이 빛깔: 짙은 숲, 물기 어린 아침 풀빛, 한낮 노랑, 저녁 분홍. 한 시간씩 이어진다 */
export const PAPER = ['#06281d', '#06281d', '#06281d', '#06281d', '#082e21', '#0c3828', '#a3d9c5', '#b2e0cf', '#c1e6d2', '#d9eab6', '#efe58c', '#fbdf66', '#ffdb4f', '#ffdb4f', '#ffdb55', '#ffd96c', '#fed48a', '#fdcba6', '#fbc0b8', '#fabcc5', '#f8b4c0', '#f7aebb', '#0c3828', '#082e21']
const CLOTH = { morning: [[RED, W], [RED, SUN], [W, RED]], day: [[RED, W], [W, RED], [RED, PINK]], evening: [[RED, W], [RED, SUN], [W, RED]], night: [[RED, W], [W, RED], [RED, PINK]] }
function inks(p, kind, ph) {
  const night = ph === 'night'
  if (kind !== 'ink') { const k = night ? '#cdeedd' : ph === 'morning' ? '#1d7a58' : RED; return { ink: k, hair: k, grey: k, hat: k, cloth: k, trim: 'cut', leg: k, accent: k, white: W, hot: 'cut', rice: W, skin: W, shade: 'none', face: W, eye: k, groove: 'cut', blanket: k, fold: W, pillow: W, plain: 1 } }
  const [cloth, trim] = CLOTH[ph][p.tone], accent = night || ph === 'day' ? PINK : SUN
  return { ink: K, hair: K, grey: '#8db5a3', hat: accent, cloth, trim, leg: K, accent, white: W, hot: RED, rice: night || ph === 'day' ? W : SUN, skin: W, shade: PINK, groove: night ? SUN : 'cut', eye: K, face: PINK, blanket: cloth, fold: cloth === W ? RED : W, pillow: W,
    ...(night ? { bed: { hair: '#0f4733', grey: '#7fa896', hat: '#0f4733', face: '#c38d97', eye: '#06281d', ink: '#06281d', groove: '#06281d', skin: '#c38d97', blanket: '#1c6146', trim: '#2f7a59', fold: '#3f9b72', pillow: '#0d3f2e' } } : {}) }
}

/* ---------- 찍기: 위 그림 글을 캔버스에 옮기고 잉크 자국을 낸다. 한 번 찍은 사람은 다시 쓰므로 움직일 때 필터가 없다 ---------- */
const ATTR = /([\w-]+)="([^"]*)"/g
function press(x, src) {
  const clips = {}, stack = [{ color: K }]; let inClip = null
  for (const m of src.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
    const [, close, tag, rest, self] = m
    if (close) { if (tag === 'clipPath') inClip = null; else { stack.pop(); x.restore() } continue }
    const a = {}; for (const [, k, v] of rest.matchAll(ATTR)) a[k] = v
    if (tag === 'clipPath') { inClip = a.id; continue }
    if (inClip) { clips[inClip] = new Path2D(a.d); continue }
    const move = () => { for (const [, f, v] of (a.transform ?? '').matchAll(/(\w+)\(([^)]*)\)/g)) { const n = v.trim().split(/[ ,]+/).map(Number); f === 'translate' ? x.translate(n[0], n[1] ?? 0) : f === 'rotate' ? x.rotate(n[0] * Math.PI / 180) : x.scale(n[0], n[1] ?? n[0]) } }
    if (tag === 'g') { x.save(); move(); if (a['clip-path']) x.clip(clips[a['clip-path'].slice(5, -1)]); stack.push({ color: a.color ?? stack.at(-1).color }); if (self) { stack.pop(); x.restore() } continue }
    let d; if (tag === 'path') d = new Path2D(a.d); else { d = new Path2D(); d.ellipse(+a.cx, +a.cy, +(a.r ?? a.rx), +(a.r ?? a.ry), 0, 0, 7) }
    const put = (c, fn) => { if (!c || c === 'none') return; if (c === 'currentColor') c = stack.at(-1).color; if (c === 'cut') { x.globalCompositeOperation = 'destination-out'; c = '#000' } fn(c); x.globalCompositeOperation = 'source-over' }
    if (a.transform) { x.save(); move() }
    put(a.fill, (c) => { x.fillStyle = c; x.fill(d) }); put(a.stroke, (c) => { x.strokeStyle = c; x.lineWidth = +a['stroke-width']; x.lineJoin = 'round'; x.stroke(d) })
    if (a.transform) x.restore()
  }
}
let dust
/** 잉크가 덜 묻은 자국. 숫자와 사람이 같은 것을 쓴다. mask 면 자국만 뚫린 판 */
export function grain(mask) {
  if (mask) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 256; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = 'destination-out'; x.drawImage(grain(), 0, 0); return c }
  if (dust) return dust
  const c = document.createElement('canvas'), x = c.getContext('2d'), r = rng(7); c.width = c.height = 256
  for (let i = 0; i < 520; i++) { const s = .5 + r() ** 3 * 1.9, a = r() * 256, b = r() * 256; x.globalAlpha = .45 + r() * .5; x.beginPath(); for (let k = 0; k < 5; k++) { const t = k / 5 * 6.3 + r(), q = s * (.6 + r() * .7); x.lineTo(a + Math.cos(t) * q * 1.3, b + Math.sin(t) * q) } x.fill() }
  return dust = c
}
export const BOX = { x: -16, y: -26, w: 112, h: 138 }
const folk = Array.from({ length: 100 }, (_, i) => person(i))
/** i 번 사람을 k 배로 찍은 캔버스. kind: ink 여러 잉크, pale 한 잉크, back 뒷모습 */
export function stamp(i, act, kind, ph, k) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), p = folk[i], set = inks(p, kind, ph), bed = act === 'sleep' && set.bed; c.width = Math.ceil(BOX.w * k); c.height = Math.ceil(BOX.h * k)
  x.scale(k, k); x.translate(-BOX.x, -BOX.y)
  if (kind === 'ink' && ph === 'night' && !bed) { const q = (p.seed - .5) * 5; press(x, P([[-5 + q, -17], [84, -19 - q], [86 - q, 110], [-4, 109 + q / 2]], SUN)) }
  press(x, draw(p, act, bed ? { ...set, ...bed } : set, { flip: p.side < 0 && kind === 'ink', mode: kind === 'back' ? 'back' : undefined }))
  if (kind === 'ink') { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; const z = Math.max(1, k * .8), g = grain(); x.scale(z, z); x.drawImage(g, -(i * 53 % 100), -(i * 31 % 80)) }
  return c
}

/* ---------- 자리 ---------- */
export const allKeys = () => Object.keys(DAYS).flatMap((d) => Object.keys(AGES).map((a) => d + a))
// 0~99번이 앉는 차례. 고루 섞되, 새벽에도 깨어 있는 94~99번은 서로 떨어뜨린다
const ORDER = Array.from({ length: 100 }, (_, i) => i).sort((a, b) => Math.sin(a * 127.1 + 3) * 43758 % 1 - Math.sin(b * 127.1 + 3) * 43758 % 1)
;[13, 27, 41, 65, 78, 92].forEach((k, j) => { const a = ORDER.indexOf(94 + j); [ORDER[a], ORDER[k]] = [ORDER[k], ORDER[a]] })
const wob = (i, n) => Math.sin(i * 12.9 + n * 78.2)
/** n 명을 W x H 안에 줄지어 세운다. 되도록 크게. at[k] = 발끝 { x, y } */
function rows(W, H, n, { cap = 9, tight = 72, tall = 86, side = 6 } = {}) {
  let best; for (let cols = 1; cols <= Math.min(n, 25); cols++) { const r = Math.ceil(n / cols), cw = (W - side * 2) / cols, s = Math.min(cap, cw / tight, (H - 6) / (tall * (r - 1) + 122)); if (!best || s > best.s + 1e-6) best = { cols, r, cw, s } }
  const { cols, r, s } = best, cw = Math.min(best.cw, s * 104), top = 116 * s, step = r > 1 ? Math.min((H - 6 - top) / (r - 1), s * 122) : 0, y0 = H - 6 - step * (r - 1)
  return { s, cw, at: Array.from({ length: n }, (_, k) => { const a = Math.floor(k / cols), m = a === r - 1 ? n - a * cols : cols; return { x: W / 2 + (k % cols - (m - 1) / 2) * cw, y: y0 + a * step } }) }
}
/** 모두 보기: 늘 같은 자리. seat[i] = { x, y }, big 세는 사람 크기, small 나머지. 넓은 화면은 스무 명씩 다섯 줄을 엇갈려 세운다 */
export function plan(W, H, wide = false) {
  const seat = Array(100); let big, small, cw
  if (wide) {
    cw = (W - 12) / 20; const free = H - 10; big = Math.min(cw * 2 / 104, free / 700, 1.25); small = Math.max(.36, big * .8)
    const step = (free - 118 * big) / 4.5
    ORDER.forEach((i, k) => { const c = k % 20, r = Math.floor(k / 20); seat[i] = { x: Math.max(40 * big, Math.min(W - 40 * big, 6 + (c + .5) * cw + wob(i, 1) * cw * .06)), y: 4 + 118 * big + (r + (c % 2) * .5) * step } })
  } else {
    const L = rows(W, H, 100); cw = L.cw; big = L.s; small = Math.max(.36, big * .86)
    ORDER.forEach((i, k) => { seat[i] = { x: L.at[k].x + wob(i, 1) * cw * .04, y: L.at[k].y - 2 + wob(i, 2) * 2 } })
  }
  return { W, H, seat, big, small, bed: Math.min(big, (wide ? cw * 2 : cw) / 80), cw }
}
/** 고르기: 고른 사람들은 앞으로 크게, 나머지는 뒤로 물러나 돌아선다. see = 조작판에 가리지 않는 높이. 낮은 화면에서는 고른 사람들이 위에 선다 */
export function gather(L, group, see = L.H) {
  const { W } = L, on = ORDER.filter((i) => group.has(i)), off = ORDER.filter((i) => !group.has(i)), seat = Array(100)
  if (!on.length) return { ...L, front: L.big, back: L.small }
  const b = Math.max(.36, Math.min(.56, W / 1500)), cols = Math.floor((W - 8) / (b * 80)), n = Math.ceil(off.length / cols), low = see < 400, under = low ? Math.min(L.H * .55, Math.max(L.H - see, b * 112 + 9 + (n - 1) * b * 32)) : 0
  const step = Math.min(b * 60, low ? (under - b * 112 - 9) / Math.max(1, n - 1) : 99), deep = n ? b * 112 + (n - 1) * step : 0, y0 = low ? 0 : Math.max(0, deep - b * 44), F = rows(W, (low ? Math.min(see, L.H - under) : see) - y0, on.length, { cap: Math.min(1.5, W / 330), tight: 78, tall: 98 })
  on.forEach((i, k) => { seat[i] = { x: F.at[k].x, y: y0 + F.at[k].y } })
  const cw = W >= 700 ? Math.min((W - 8) / cols, b * 100) : (W - 8) / cols, top = low ? L.H - under + 6 : 2
  off.forEach((i, k) => { const r = Math.floor(k / cols), m = r === n - 1 ? off.length - r * cols : cols; seat[i] = { x: W / 2 + (k % cols - (m - 1) / 2) * cw, y: top + b * 112 + r * step } })
  return { ...L, seat, front: F.s, back: b }
}
/** 얼굴이 놓이는 네모. 서로 가리지 않는지 보는 데 쓴다 */
export const face = ({ x, y }, s) => ({ x: x - 23 * s, y: y - 96 * s, w: 46 * s, h: 44 * s })
export const seats = (key) => crowd(key[0], key.slice(1))
