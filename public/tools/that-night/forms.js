// 저장 그림의 여섯 형태. 쟁반은 draw.js 의 drawPoster 그대로고, 나머지는 하늘 자리가 뚫린 배경 그림 뒤에 같은 drawSky 로 하늘을 그린다
import { FONT, POSTER, spot, lay, sink, wrap, sheet, mix, css, skyColors, planetSeen, drawSky, drawPoster, picture, MOON, SUN } from './draw.js'

/** 렌더가 내보낸 행렬(u, v, 1)을 그림 화소 자리로 보내는 3x3 에서, draw.js 가 쓰는 반지름 176칸 판으로. u 는 한 칸의 화소 */
function board([a, b, c]) {
  const P = [a, b, c].map(([x, y, z]) => [x, y, 0, z]), e = spot({ P }, 1, 0), w = spot({ P }, -1, 0), u = Math.hypot(e[0] - w[0], e[1] - w[1]) / 352
  return lay({ R: 176, u, P: [P[0].map((v) => v / u), P[1].map((v) => v / u), P[2]] })
}
const round = (x, y, r) => board([[r, 0, x], [0, r, y], [0, 0, 1]])
/** 물 위의 하늘. 비스듬히 내려다본 판을 (x, y) 에 s 배로 놓는다 */
const water = (x, y, s) => board([[600 * s, -.05436929 * x, x], [0, 508.8287 * s - .05436929 * y, y], [0, -.05436929, 1]])

// name 은 파일 이름, ink 와 soft 는 글과 날짜의 색. 배경은 고를 때 받는다. 크기마다 구도가 달라 따로 구웠고, 조각배만 배 한 조각을 두 크기에 함께 쓴다
export const FORMS = {
  tray: { name: '쟁반' },
  cup: { name: '찻잔', ink: '#221d19', soft: '#332d28', src: (k) => [`cup-${k}`], phone: board([[338, -20.655, 482], [0, 219.07, 930], [0, -.0428525, 1]]), insta: board([[372, -20.312, 474], [0, 261.614, 545], [0, -.0428525, 1]]) },
  boat: { name: '조각배', src: () => ['boat'], phone: water(540, 985, .88), insta: water(540, 520, .88) },
  window: { name: '둥근 창', ink: '#1d1e22', soft: '#525257', src: (k) => [`window-${k}`], phone: board([[353.883, 0, 571.692], [0, 353.883, 849.442], [0, 0, 1]]), insta: board([[342.524, 0, 570.675], [0, 342.524, 495.262], [0, 0, 1]]) },
  frame: { name: '액자', ink: '#1f1d1c', soft: '#6a6461', src: (k) => [`frame-${k}`], phone: round(540, 780.034, 321.814), insta: round(540, 519.256, 336.224), paper: { phone: [133, 369, 815, 1233], insta: [114, 89, 851, 1131] } },
  stage: { name: '검은 무대', ink: '#f4f1ea', soft: '#a3a4ad', src: (k) => [`stage-${k}`, `stage-${k}-glow`], phone: board([[348.174, 6.404, 549.545], [31.521, 383.734, 879.605], [.0601171, .0116014, 1]]), insta: board([[345.304, 6.497, 557.571], [10.106, 375.584, 519.609], [.0601171, .0116014, 1]]), floor: { phone: board([[339.394, -6.242, 549.607], [30.726, -374.057, 1691.569], [.058601, -.0113088, 1]]), insta: board([[336.596, -6.333, 557.633], [9.851, -366.112, 1322.935], [.058601, -.0113088, 1]]) } },
}

const got = {}
const one = (name) => (got[name] ??= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete got[name]; no(Error('배경 그림 없음')) }; i.src = new URL(`./form-${name}.webp`, import.meta.url).href }))
/** 그 형태와 크기에 쓸 그림들. 한 번 받은 것은 다시 받지 않는다 */
export const load = (form, kind) => (form === 'tray' ? picture('phone') : Promise.all(FORMS[form].src(kind).map(one)))

/** 글 한 줄과 날짜를 아래 끝(base)에서 위로 쌓는다. 두 줄에 들 때까지 줄이고, 그래도 넘치면 세 줄 */
function words(c, { text, date, where }, { x, base, max, fs, sub, ink, soft }) {
  const big = text || date, small = text ? `${date} ${where}` : where, set = (w, f, t) => { c.font = `${w} ${f}px ${FONT}`; c.letterSpacing = `${t}px` }; c.textAlign = 'left'; c.textBaseline = 'alphabetic'
  let f = text ? fs : Math.round(fs * 1.16), lines; const fit = () => { set(700, f, -f * .035); lines = wrap(c, big, max); return lines.length <= 2 }; while (!fit() && f > fs * .74) f -= 2
  const lh = Math.round(f * 1.3), top = base - sub * 1.75 - (lines.length - 1) * lh; c.fillStyle = ink; lines.forEach((l, i) => c.fillText(l, x, top + i * lh))
  set(500, sub, -.6); while (c.measureText(small).width > max && sub > 20) set(500, --sub, -.6); c.fillStyle = soft; c.fillText(small, x + 2, base); return { lines, top: top - f * .8 }
}

const skyOn = (c, t, sky, scale) => { c.save(); c.scale(t.u, t.u); drawSky(c, t, sky, { s: 1, res: t.u * scale }); c.restore() }

// 배 조각을 놓을 때 배 한가운데에서 왼쪽 위까지의 거리와 크기
const HULL = [-217, -100, 476, 231]
/** 배가 놓일 자리 [x, y, 크기]. 세로로 넉넉히 떨어져 있어 해와 달이 한꺼번에 다 막지 못한다 */
const BERTH = { phone: [[640, 1345, 1], [345, 1335, 1], [690, 1005, .95], [370, 1000, .95], [690, 680, .9], [385, 680, .9]], insta: [[690, 850, .85], [330, 850, .85], [720, 520, .85], [330, 520, .85], [700, 200, .85], [360, 200, .85]] }
/** 해와 달을 가리지 않는 첫 자리. 되도록 눈에 보이는 행성도 피한다. 하늘이 같으면 늘 같은 자리 */
export function berth(kind, sky) {
  const t = FORMS.boat[kind], { sun, moon } = sky, at = (o, r) => [...sink(t, o).map((v) => v * t.u), r * t.u]
  const big = [sun.alt > -4 && at(sun, t.R * SUN), moon.alt > -2 && at(moon, t.R * MOON)].filter(Boolean), small = sky.planets.filter((p) => planetSeen(p, sky)).map((p) => at(p, 6))
  const free = (L) => ([x, y, s]) => { const [l, o, w, h] = HULL.map((v) => v * s); return L.every(([X, Y, r]) => Math.hypot(Math.max(0, x + l - X, X - x - l - w), Math.max(0, y + o - Y, Y - y - o - h)) > r + 6) }
  const ok = BERTH[kind].filter(free(big)); return ok.find(free(small)) ?? ok[0] ?? BERTH[kind][0]
}

const DRAW = {
  boat(c, t, sky, [img], { w, h, kind, scale }) {
    const far = skyColors(sky.sun.alt)[1], L = far[0] * .3 + far[1] * .59 + far[2] * .11, night = L < 140, cv = sheet(w * scale, h * scale), o = cv.getContext('2d'), [x, y, s] = berth(kind, sky)
    // 해 질 녘에는 가까운 물이 더 깊은 빛이다. 흰 글이 그 위에서 읽힌다
    const deep = night ? mix(far, [34, 48, 92], Math.max(0, Math.min(.55, (L - 80) / 80))) : far, sea = c.createLinearGradient(0, h * .16, 0, h - (kind === 'phone' ? 414 : 292)); sea.addColorStop(0, css(far)); sea.addColorStop(.35, css(mix(far, deep, .15))); sea.addColorStop(1, css(deep)); c.fillStyle = sea; c.fillRect(0, 0, w, h)
    o.scale(scale, scale); skyOn(o, t, sky, scale); o.globalCompositeOperation = 'destination-in'; o.scale(t.u, t.u); o.transform(...t.oval) // 지평선 둘레는 물빛으로 풀린다
    const g = o.createRadialGradient(0, 0, 0, 0, 0, 1.03); g.addColorStop(0, '#000'); g.addColorStop(.84, '#000'); g.addColorStop(1, 'transparent'); o.fillStyle = g; o.fillRect(-9, -9, 18, 18)
    c.drawImage(cv, 0, 0, w, h); c.drawImage(img, x + HULL[0] * s, y + HULL[1] * s, HULL[2] * s, HULL[3] * s)
    return night ? { ink: '#f5f3ee', soft: css(mix(deep, [255, 255, 255], .74)) } : { ink: '#1a1f2c', soft: css(mix(far, [16, 22, 40], .72 + .18 * Math.max(0, 1 - (L - 140) / 50))) }
  },
  frame(c, t, sky, [img], { w, h, kind, scale }) {
    const [x, y, W, H] = FORMS.frame.paper[kind]; c.fillStyle = '#f5f3ef'; c.fillRect(x - 8, y - 8, W + 16, H + 16); c.save(); c.scale(t.u, t.u); c.beginPath(); c.ellipse(t.oval[4], t.oval[5], 176, 176, 0, 0, 7); c.clip(); c.scale(1 / t.u, 1 / t.u); skyOn(c, t, sky, scale); c.restore()
    c.drawImage(img, 0, 0, w, h); return { x: x + W * .105, base: y + H - W * .12, max: W * .79, fs: 64, sub: 34 }
  },
  stage(c, t, sky, [img, glow], { w, h, kind, scale }) {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h); skyOn(c, t, sky, scale); c.drawImage(img, 0, 0, w, h)
    // 바닥에 비친 하늘. 뒤집힌 자리에 작게 그려 흐린 뒤, 비치는 세기만큼만 더한다
    const f = FORMS.stage.floor[kind], a = sheet(w / 4, h / 4), o = a.getContext('2d'), b = sheet(w / 16, h / 16), q = b.getContext('2d'); o.scale(.25, .25); skyOn(o, f, sky, .25); o.setTransform(1, 0, 0, 1, 0, 0)
    q.imageSmoothingQuality = o.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, b.width, b.height); o.globalAlpha = .7; o.drawImage(b, 0, 0, a.width, a.height); o.globalAlpha = 1; o.globalCompositeOperation = 'destination-in'; o.drawImage(glow, 0, 0, a.width, a.height)
    c.globalCompositeOperation = 'lighter'; c.drawImage(a, 0, 0, w, h); c.globalCompositeOperation = 'source-over'
    const y = h - (kind === 'phone' ? 214 : 92), g = c.createLinearGradient(0, y - 330, 0, y - 110); g.addColorStop(0, 'rgb(0 0 0 / 0)'); g.addColorStop(1, 'rgb(0 0 0 / .68)'); c.fillStyle = g; c.fillRect(0, y - 330, w, h) // 글 뒤는 가라앉힌다
  },
}
/** 저장 그림 한 장. img 는 load() 가 준 것, 나머지는 drawPoster 와 같다 */
export function drawForm(cv, form, kind, sky, { img, scale = 1, ...text }) {
  if (form === 'tray') return drawPoster(cv, kind, sky, { img, scale, ...text })
  const F = FORMS[form], [w, h] = POSTER[kind], phone = kind === 'phone', c = cv.getContext('2d'), t = F[kind], x = phone ? 124 : 80; cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); c.scale(scale, scale); c.imageSmoothingQuality = 'high'
  let more; if (DRAW[form]) more = DRAW[form](c, t, sky, img, { w, h, kind, scale }); else { skyOn(c, t, sky, scale); c.drawImage(img[0], 0, 0, w, h) }
  return words(c, text, { x, base: h - (phone ? 214 : 92), max: w - x * 2, fs: phone ? 68 : 66, sub: 36, ink: F.ink, soft: F.soft, ...more })
}
