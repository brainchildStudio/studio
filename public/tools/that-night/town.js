// 하늘 둘레의 동네. 미터로 지은 작은 동네를 마당에 누운 눈높이에서 별과 같은 투영으로 올려다본다.
// x 동, y 북, z 위. 화면은 위가 북, 왼쪽이 동. 그래서 아래쪽(남쪽) 집이 바로 서 보인다
const EYE = 1
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export const mix = (a, b, t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t)
export const css = (c, a = 1) => `rgb(${c.map((v) => Math.round(Math.max(0, Math.min(255, v)))).join(' ')} / ${a})`
export const smooth = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
const mul = (c, k) => c.map((v) => v * k)

/** 지붕과 마당 빛. 글자가 얹히므로 늘 어둡게 둔다 */
const GROUND = [[-18, '#13222e'], [-7, '#1d3039'], [0, '#274441'], [8, '#285241']].map(([a, c]) => [a, hex(c)])
export function ground(alt) {
  if (alt <= GROUND[0][0]) return GROUND[0][1]
  for (let i = 1; i < GROUND.length; i++) if (alt < GROUND[i][0]) return mix(GROUND[i - 1][1], GROUND[i][1], (alt - GROUND[i - 1][0]) / (GROUND[i][0] - GROUND[i - 1][0]))
  return GROUND.at(-1)[1]
}

/** 나무의 계절. 남반구는 반년 밀고, 더운 곳은 늘 푸르다 */
export function season(month, lat) {
  if (Math.abs(lat) < 23.5) return 'green'
  const m = lat < 0 ? (month + 5) % 12 + 1 : month
  return m === 4 ? 'bloom' : m >= 5 && m <= 9 ? 'green' : m === 10 || m === 11 ? 'fall' : 'bare'
}

/** view { w, h, cx, cy, R }, sun { x, y, alt }, min 그곳 시계의 분, far 지평선 빛, trees 계절 */
export function drawTown(c, view, { sun, min, far, trees }) {
  const { w, h, cx, cy, R } = view, alt = sun.alt
  const D = smooth(alt, -11, 2), lum = .62 + .38 * smooth(alt, -4, 14), dusk = smooth(alt, -7, 0) * (1 - smooth(alt, 6, 22)), dark = 1 - smooth(alt, -7, 1)
  const sl = Math.hypot(sun.x, sun.y) || 1, sd = [-sun.x / sl, -sun.y / sl]
  const night = hex('#13203a'), glows = []

  // ---------- 붓 ----------
  const P = (x, y, z) => { const dz = z - EYE, k = R / Math.max(.05, Math.hypot(x, y, dz) + dz); return [cx - x * k, cy - y * k] }
  /** 그 자리의 1미터가 몇 픽셀인지 */
  const px = (x, y, z) => { const dz = z - EYE, L = Math.hypot(x, y, dz), r = Math.hypot(x, y) / Math.max(.05, L + dz); return R * (1 + r * r) / 2 / L }
  const tone = (col, k = 1, n = null, haze = 0) => {
    const base = mul(typeof col === 'string' ? hex(col) : col, k)
    let day = mul(base, lum); if (n) day = mix(day, [255, 176, 112], dusk * Math.max(0, n[0] * sd[0] + n[1] * sd[1]) * .5)
    return mix(mix(mix(night, base, .26), day, D), far, haze)
  }
  const path = (pts, close = true) => {
    c.beginPath()
    for (let i = 0; i < pts.length - (close ? 0 : 1); i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.min(14, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / Math.hypot(...a) * 9)))
      for (let j = i ? 1 : 0; j <= n; j++) { const t = j / n, q = P(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t); c.lineTo(q[0], q[1]) }
    }
    if (close) c.closePath()
  }
  const fill = (pts, col, a = 1) => { path(pts); c.fillStyle = css(col, a); c.fill() }
  /** 옆 면과 실금이 보이지 않게 같은 색으로 가는 테를 한 번 두른다 */
  const face = (pts, col) => { fill(pts, col); c.strokeStyle = css(col); c.lineWidth = Math.max(.5, R / 700); c.stroke() }
  const line = (pts, col, m, a = 1, least = .5) => { path(pts, false); const p = pts[pts.length >> 1]; c.strokeStyle = css(col, a); c.lineWidth = Math.max(least * R / 210, m * px(...p)); c.stroke() }
  const ball = (x, y, z, r, col, a = 1) => { const p = P(x, y, z); c.beginPath(); c.arc(p[0], p[1], Math.max(.3, r * px(x, y, z)), 0, 7); c.fillStyle = css(col, a); c.fill() }
  const glow = (x, y, z, r, col, a) => { const p = P(x, y, z); glows.push([p[0], p[1], r * px(x, y, z), hex(col), a]) }
  const on = (s) => {
    const a = rnd(s), b = rnd(s + .37), k = rnd(s + .71), t = (min + 720) % 1440 // 한낮부터 센 분
    return alt < -1 - a * 5 && k < .88 && (t < 575 + b * 280 || t > 1050 + a * 120 || k < .05)
  }
  const LAMPS = ['#ffcb72', '#ffd98f', '#ffbd62', '#ffe6b4', '#ffd084']
  let seed = 1

  /** 네모 몸. deco(put, 폭, 방향 번호, 벽 방향) 로 벽을 꾸민다 */
  const box = ({ x, y, w: bw, d, h: bh, rot = 0, z = 0, col, haze = 0, deco }) => {
    const s = Math.sin(rot), k = Math.cos(rot), at = (u, v) => [x + u * k - v * s, y + u * s + v * k]
    const q = [at(-bw / 2, -d / 2), at(bw / 2, -d / 2), at(bw / 2, d / 2), at(-bw / 2, d / 2)]
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], base = seed; seed += 60
      if (n[0] * a[0] + n[1] * a[1] >= 0) continue
      const shade = .87 + .13 * (n[0] * .55 + n[1] * .83), put = (u, v) => [a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L, z + v]
      face([put(0, 0), put(L, 0), put(L, bh), put(0, bh)], tone(col, shade, n, haze)); let m = base
      deco?.({ put, L, n, shade, i, tone: (cc, kk = 1) => tone(cc, kk * shade, n, haze), seed: () => m++ })
    }
  }
  const rect = (o, u, v, ww, hh) => [o.put(u, v), o.put(u + ww, v), o.put(u + ww, v + hh), o.put(u, v + hh)]
  /** 창. 불이 켜지면 따뜻한 빛을 남긴다 */
  const win = (o, u, v, ww, hh, { frame = '#e9e4d6', bars = 1, sill = true, g = 1 } = {}) => {
    const s = o.seed(), lit = on(s)
    if (frame) face(rect(o, u - .09, v - .09, ww + .18, hh + .18), o.tone(frame, .95))
    if (lit) {
      const col = hex(LAMPS[Math.floor(rnd(s + .13) * LAMPS.length)]), cl = rnd(s + .57)
      fill(rect(o, u, v, ww, hh), mix(mix(col, [255, 244, 214], .18), o.tone('#7f9aa3'), D * .55))
      fill(rect(o, u, v + hh * .62, ww, hh * .38), hex('#fff1cc'), .3)
      if (cl < .45) fill(rect(o, cl < .2 ? u : u + ww * .62, v, ww * .38, hh), hex('#d98d3e'), .34)
      if (g) { const p = o.put(u + ww / 2, v + hh / 2); glow(...p, 2.1 * Math.max(ww, hh) * g, '#ffb450', .4 * dark) }
    } else fill(rect(o, u, v, ww, hh), mix(o.tone('#6f8c97', .9), far, .12 + .16 * D))
    for (let i = 1; i <= bars; i++) line([o.put(u + ww * i / (bars + 1), v), o.put(u + ww * i / (bars + 1), v + hh)], o.tone(frame ?? '#3b3b3b', lit ? .75 : .9), .05, 1, .25)
    if (sill) face(rect(o, u - .16, v - .2, ww + .32, .12), o.tone('#d6cdbb', .8))
  }
  /** 둥근 기둥. 물탱크, 굴뚝, 장독 */
  const drum = (x, y, r, z0, z1, col, r1 = r, n = 14) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, m = (a + b) / 2, nn = [Math.cos(m), Math.sin(m)]
      if (nn[0] * (x + nn[0] * r) + nn[1] * (y + nn[1] * r) >= 0) continue
      face([[x + r * Math.cos(a), y + r * Math.sin(a), z0], [x + r * Math.cos(b), y + r * Math.sin(b), z0], [x + r1 * Math.cos(b), y + r1 * Math.sin(b), z1], [x + r1 * Math.cos(a), y + r1 * Math.sin(a), z1]], tone(col, .82 + .2 * (nn[0] * .6 + nn[1] * .5), nn))
    }
  }
  /** 눈을 보고 선 납작한 그림. 고양이, 빨래, 풀 */
  const card = (x, y, z) => { const L = Math.hypot(x, y); return (u, v) => [x - y / L * u, y + x / L * u, z + v] }
  /** 박공지붕. 마룻대가 가로(rot 방향)로 간다 */
  const gable = ({ x, y, w: bw, d, z, up, rot = 0, col, over = .5, haze = 0, side = '#cfc3ab' }) => {
    const s = Math.sin(rot), k = Math.cos(rot), at = (u, v, zz) => [x + u * k - v * s, y + u * s + v * k, zz], W = bw / 2 + over, V = d / 2 + over
    fill([at(-W, -V, z), at(W, -V, z), at(W, V, z), at(-W, V, z)], tone(side, .5, null, haze))
    const cut = (pts, cc) => { const [a, b, e] = pts, u = b.map((v, i) => v - a[i]), v = e.map((t, i) => t - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const f = n[0] * -a[0] + n[1] * -a[1] + n[2] * (EYE - a[2]); if (f > 0) { const l = Math.hypot(n[0], n[1]) || 1; face(pts, tone(cc, .95 + .1 * n[1] / l, [n[0] / l, n[1] / l], haze)); return true } }
    cut([at(W - over, -V + over, z), at(W - over, V - over, z), at(W - over, 0, z + up)], side); cut([at(-W + over, V - over, z), at(-W + over, -V + over, z), at(-W + over, 0, z + up)], side)
    for (const [q, dir] of [[[at(-W, -V, z - .1), at(W, -V, z - .1), at(W, 0, z + up), at(-W, 0, z + up)], -1], [[at(W, V, z - .1), at(-W, V, z - .1), at(-W, 0, z + up), at(W, 0, z + up)], 1]]) if (cut(q, col) && !haze) {
      for (let i = 1; i < bw * 1.6; i++) { const u = -W + 2 * W * i / (bw * 1.6); line([at(u, dir * V, z - .1), at(u, 0, z + up)], tone(col, .72, null, haze), .05, .7, .25) }
    }
  }
  const wire = (a, b, sag, m = .035) => line(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t)] }), tone('#2a2c33'), m, .9, .55)
  /** 잎 뭉치 또는 빈 가지 */
  const LEAF = { green: ['#2f6a43', '#3f8350', '#5a9c5a'], fall: ['#a9502a', '#cf7430', '#e8a044'], bloom: ['#d98fa0', '#efb3bd', '#fbd9da'] }
  const tree = (x, y, H, r, s, kind = trees, fruit = null) => {
    const bark = tone('#6a4d3a')
    const limb = (p, dir, len, th, dep) => {
      const q = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len]; line([p, q], bark, th, 1, .3)
      if (dep) for (let i = 0; i < 3; i++) { const j = s * 9.7 + dep * 31 + i * 7.3 + q[0] * 3.1 + q[2]; const v = [dir[0] + (rnd(j) - .5) * 1.5, dir[1] + (rnd(j + 1) - .5) * 1.5, dir[2] * .8 + (rnd(j + 2) - .2) * .7], L = Math.hypot(...v); limb(q, v.map((t) => t / L), len * (.62 + rnd(j + 3) * .16), th * .55, dep - 1) }
    }
    limb([x, y, 0], [0, 0, 1], H * .42, H * .055, kind === 'bare' ? 4 : 1)
    if (kind !== 'bare') {
      const blobs = Array.from({ length: 46 }, (_, i) => { const a = rnd(s + i * 1.7) * 6.283, u = Math.sqrt(rnd(s + i * 2.9)), v = rnd(s + i * 4.1) * 2 - 1, k = Math.sqrt(1 - v * v * .8); return [x + Math.cos(a) * u * r * k, y + Math.sin(a) * u * r * k, H * .7 + v * r * .8, r * (.26 + rnd(s + i) * .16), v + rnd(s + i * 5) * .5] })
      LEAF[kind].forEach((col, l) => blobs.forEach((b) => { if (b[4] > [-9, -.25, .55][l]) ball(b[0], b[1], b[2] + l * r * .06, b[3] * [1.12, .86, .58][l], tone(col)) }))
    }
    if (fruit) for (let i = 0; i < 9; i++) ball(x + (rnd(s + i) - .5) * r * 1.7, y + (rnd(s + i * 3) - .5) * r * 1.7, H * .7 + (rnd(s + i * 5) - .5) * r * 1.3, .13, tone(fruit))
  }
  const pine = (x, y, H, s) => {
    line([[x, y, 0], [x, y, H * .9]], tone('#5a4334'), .22)
    for (let l = 0; l < 6; l++) { const z = H * (.3 + l * .125), r = H * .27 * (1 - l * .135), g = card(x, y, z), n = 7, pts = [g(0, H * .24)]; for (let i = 0; i <= n; i++) pts.push(g(r * (1 - 2 * i / n), i % 2 ? -.02 * H : -.055 * H - rnd(s + l + i) * .1)); face(pts, tone(['#2b5a45', '#336850'][l % 2])) }
  }

  // ---------- 땅과 먼 산 ----------
  c.lineJoin = 'round'; c.lineCap = 'round'
  const soil = ground(alt)
  const ring = (f, col) => { c.beginPath(); c.rect(0, 0, w, h); for (let i = 0; i <= 180; i++) { const a = i / 180 * 6.28318, r = R * Math.tan((90 - f(a * 57.2958)) * Math.PI / 360); c[i ? 'lineTo' : 'moveTo'](cx - Math.sin(a) * r, cy - Math.cos(a) * r) } c.closePath(); c.fillStyle = css(col); c.fill('evenodd') }
  const bump = (a, at, wide, high) => { const d = Math.abs((a - at + 540) % 360 - 180); return high * Math.exp(-((d / wide) ** 2)) }
  ring((a) => 4 + bump(a, 80, 26, 9.5) + bump(a, 318, 26, 5) + bump(a, 20, 16, 2) + .5 * Math.sin(a / 7) + .3 * Math.sin(a / 3.1), tone('#56796f', 1, null, .5))
  ring((a) => 2.3 + bump(a, 96, 26, 5) + bump(a, 285, 34, 3) + bump(a, 210, 24, 2) + .4 * Math.sin(a / 5 + 1) + .3 * Math.sin(a / 2.3), tone('#3f6a55', 1, null, .24))
  ring(() => .4, soil)

  // ---------- 집들 (먼 것부터) ----------
  const things = [], put = (d, f) => things.push([d, f])
  // 북쪽 아파트
  for (const [x, y, bw, hh, rot] of [[-30, 104, 21, 33, .12], [-3, 112, 19, 40, -.04], [25, 101, 20, 30, -.2]]) put(100 + hh / 10, () => {
    box({ x, y, w: bw, d: 11, h: hh, rot, col: '#e3d6c0', haze: .1, deco: (o) => {
      const n = Math.floor(hh / 2.9), m = Math.floor(o.L / 3)
      for (let f = 0; f < n; f++) for (let i = 0; i < m; i++) win(o, .7 + i * (o.L - .6) / m, .9 + f * 2.85, 2, 1.45, { frame: null, bars: 0, sill: false, g: .7 })
      for (let i = 1; i < m; i++) line([o.put(.3 + i * (o.L - .6) / m, 0), o.put(.3 + i * (o.L - .6) / m, hh)], o.tone('#c2b198'), .18, .8, .2)
    } })
    box({ x, y, w: 5, d: 5, h: 3.2, z: hh, rot, col: '#c9793f', haze: .1 })
  })
  // 동쪽 언덕 마을
  for (let r = 0; r < 3; r++) for (let i = 0; i < 8 + r; i++) {
    const a = (60 + r * 2 + i * (7.4 - r * .5) + rnd(r * 9 + i) * 2.5) / 57.2958, d = [48, 58, 70][r], z = [1.4, 5.4, 10][r] + rnd(i + r * 5) * 1.2 - Math.abs(i - 4) * .35 * r, bw = 4.4 + rnd(i * 3 + r) * 2.4, x = Math.sin(a) * d, y = Math.cos(a) * d, rot = -a + (rnd(i + r) - .5) * .7, k = Math.floor(rnd(i * 7 + r) * 4), hh = 2.6 + rnd(i * 2 + r) * 1.4
    put(d, () => {
      box({ x, y, w: bw, d: 4, h: hh, z, rot, col: ['#efe2c6', '#d9a679', '#c8d2c4', '#e7c78f'][k], haze: .14, deco: (o) => { for (let j = 0; j < Math.floor(o.L / 2.1); j++) win(o, .6 + j * 2, 1, 1.1, 1, { frame: null, bars: 0, sill: false, g: 1.1 }) } })
      gable({ x, y, w: bw, d: 4, z: z + hh, up: 1.5, rot, col: ['#4f7fa0', '#b5553c', '#5c6f74', '#3f7d6a'][(k + i) % 4], haze: .14, over: .35 })
    })
  }
  // 서쪽 붉은 벽돌 빌라, 옥상에 노란 물탱크
  put(21, () => {
    const v = { x: -20.5, y: 1.5, rot: .1 }
    box({ ...v, w: 9, d: 12.5, h: 8.7, col: '#b8603f', deco: (o) => {
      for (let f = 0; f < 3; f++) {
        face(rect(o, 0, f * 2.85 + 2.72, o.L, .2), o.tone('#e0cfb4'))
        for (let i = 0; i < Math.floor(o.L / 3); i++) win(o, .8 + i * 3, f * 2.85 + 1, 1.7, 1.25)
      }
      for (let i = 0; i < 22; i++) { const u = rnd(i * 3.3) * (o.L - .6), z = rnd(i * 7.1) * 8.2; line([o.put(u, z), o.put(u + .45, z)], o.tone('#8f452d'), .07, .8, .2) }
      face(rect(o, 0, 8.4, o.L, .75), o.tone('#d8c6a8'))
    } })
    box({ x: -21.5, y: 4, w: 4, d: 4, h: 2.5, z: 8.7, rot: .1, col: '#e6d9bd', deco: (o) => win(o, 1.1, .9, 1.4, 1) })
    drum(-19.6, -1.6, 1.05, 9.5, 11.3, '#f0b23c'); drum(-19.6, -1.6, 1.05, 11.3, 11.75, '#f7c65c', .3); for (const [a, b] of [[-.7, -.7], [.7, -.7], [.7, .7], [-.7, .7]]) line([[-19.6 + a, -1.6 + b, 8.7], [-19.6 + a, -1.6 + b, 9.5]], tone('#5b5f63'), .09)
    const m = [-20, 1.2]; line([[...m, 8.7], [...m, 12.4]], tone('#8a8f94'), .07); for (let i = 0; i < 4; i++) line([[m[0], m[1] - .75 + i * .1, 11 + i * .4], [m[0], m[1] + .75 - i * .1, 11 + i * .4]], tone('#8a8f94'), .05)
  })
  // 북동쪽 양옥, 파란 물탱크와 빨래
  put(16.5, () => {
    box({ x: 10.8, y: 12.4, w: 9.5, d: 7, h: 5.7, rot: -.72, col: '#ead9b4', deco: (o) => {
      for (let i = 0; i < Math.floor(o.L / 3); i++) { win(o, .9 + i * 3, 1, 1.6, 1.25, { frame: '#7a5a43' }); win(o, .9 + i * 3, 3.75, 1.6, 1.25, { frame: '#7a5a43' }) }
      face(rect(o, 0, 2.8, o.L, .26), o.tone('#c9a873')); face(rect(o, -.2, 5.5, o.L + .4, .3), o.tone('#c25b3c'))
      for (let i = 0; i <= 12; i++) line([o.put(o.L * i / 12, 5.8), o.put(o.L * i / 12, 6.6)], o.tone('#f4ead2'), .1); line([o.put(0, 6.6), o.put(o.L, 6.6)], o.tone('#f4ead2'), .12)
    } })
    drum(11.8, 13.6, 1.1, 6.6, 8.3, '#3f86b8'); drum(11.8, 13.6, 1.1, 8.3, 8.75, '#5fa0cb', .35)
    const a = [6.6, 12.6, 7.9], b = [10.6, 9.2, 7.9]; for (const q of [a, b]) line([[q[0], q[1], 5.7], q], tone('#8a8f94'), .07); wire(a, b, .18, .03)
    ;['#f3ead8', '#d8694a', '#f3ead8', '#6ea3b5', '#f0bf55'].forEach((col, i) => { const t = .14 + i * .17, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, dx = (b[0] - a[0]) * .055, dy = (b[1] - a[1]) * .055, z = 7.9 - .72 * t * (1 - t), l = [.95, .7, .95, .6, .75][i]; face([[x - dx, y - dy, z], [x + dx, y + dy, z], [x + dx * .92, y + dy * .92, z - l], [x - dx * .92, y - dy * .92, z - l]], tone(col)) })
  })
  // 북서쪽 파란 지붕 집
  put(15.5, () => {
    box({ x: -9.4, y: 13.2, w: 7.5, d: 5.4, h: 3, rot: .6, col: '#f0e6cf', deco: (o) => { for (let i = 0; i < Math.floor(o.L / 2.4); i++) win(o, .6 + i * 2.5, 1, 1.4, 1.15, { frame: '#4c7282' }) } })
    gable({ x: -9.4, y: 13.2, w: 7.5, d: 5.4, z: 3, up: 1.9, rot: .6, col: '#3f7fa3' })
  })
  // 북쪽 슬래브 집
  put(15, () => box({ x: 1, y: 15, w: 8.6, d: 5, h: 3.3, rot: .04, col: '#d7b98a', deco: (o) => { for (let i = 0; i < 3; i++) win(o, .8 + i * 2.7, 1, 1.6, 1.2, { frame: '#5e7a63' }); face(rect(o, -.15, 3.1, o.L + .3, .45), o.tone('#4d8067')) } }))
  // 남동쪽 주황 지붕 집과 굴뚝
  put(16, () => {
    box({ x: 13, y: -9.5, w: 7, d: 6, h: 3.1, rot: .92, col: '#f2e4c4', deco: (o) => { for (let i = 0; i < Math.floor(o.L / 2.3); i++) win(o, .7 + i * 2.4, 1, 1.3, 1.2, { frame: '#8c5a3e' }) } })
    drum(11.6, -10.8, .3, 3, 6.2, '#a5553b', .3, 8); gable({ x: 13, y: -9.5, w: 7, d: 6, z: 3.1, up: 2.3, rot: .92, col: '#c55f3b' })
  })
  put(13, () => tree(-9.2, 8.6, 6.6, 2.5, 3.3)); put(19, () => pine(17, -3.6, 8, 2)); put(20, () => pine(18.6, -1, 6.6, 5)); put(14.5, () => tree(-10.5, -9.5, 6, 2.2, 5.7, trees, trees === 'fall' || trees === 'bare' ? '#f0803a' : null))

  // 담
  const fence = (x0, y0, x1, y1, hh = 1.05) => put(Math.hypot((x0 + x1) / 2, (y0 + y1) / 2), () => {
    const L = Math.hypot(x1 - x0, y1 - y0), at = (u, z) => [x0 + (x1 - x0) * u / L, y0 + (y1 - y0) * u / L, z], n = [(y1 - y0) / L, -(x1 - x0) / L]
    face([at(0, 0), at(L, 0), at(L, hh), at(0, hh)], tone('#cdb48c', .9, n))
    for (let r = 0; r < 2; r++) for (let i = 0; i < L / 1.1; i++) if (rnd(i * 3 + r * 11 + x0) > .45) { const u = i * 1.1 + (r % 2) * .5; if (u + .7 < L) face([at(u, .15 + r * .5), at(u + .75, .15 + r * .5), at(u + .75, .5 + r * .5), at(u, .5 + r * .5)], tone('#b89a72', .9, n)) }
    face([at(-.1, hh), at(L + .1, hh), at(L + .1, hh + .26), at(-.1, hh + .26)], tone('#5d6f73', 1, n)); for (let i = 0; i < L / .42; i++) ball(...at(i * .42 + .2, hh + .07), .1, tone('#8b9da0', 1, n))
  })
  fence(-7.2, 8.6, 1.4, 9.4); fence(3.4, 9.4, 7.4, 7.6); fence(7.4, 7.6, 8, 0); fence(8, 0, 7.6, -7.4); fence(-7.8, -6.6, -8, 1); fence(-6, -9.6, -7.8, -6.6); fence(7.6, -7.4, 6, -9.6); fence(-8, 1, -7.2, 8.6)
  // 대문
  put(9.2, () => { face([[1.4, 9.4, 0], [3.56, 9.4, 0], [3.56, 9.4, 2.3], [1.4, 9.4, 2.3]], tone('#2f7d72')); line([[2.4, 9.4, .1], [2.4, 9.4, 2.2]], tone('#1f544d'), .06); for (const u of [1.6, 2.6]) face([[u, 9.4, .4], [u + .6, 9.4, .4], [u + .6, 9.4, 1.9], [u, 9.4, 1.9]], tone('#3f9486')); face([[1.1, 9.3, 2.3], [3.7, 9.3, 2.3], [3.5, 9.3, 2.75], [1.3, 9.3, 2.75]], tone('#c25b3c')) })

  // 남쪽 기와집. 화면 아래에 바로 선 이 집이 그림의 얼굴이다
  put(9.4, () => {
    const F = -9.4, W = 6, wall = (x0, x1, z0, z1, col, k = 1) => face([[x0, F, z0], [x1, F, z0], [x1, F, z1], [x0, F, z1]], tone(col, k, [0, 1]))
    wall(-W, W, 0, 2.75, '#efe3c8'); wall(-W, W, 0, .42, '#9a9384'); wall(-W, W, .42, .62, '#7a4f35')
    const bays = [-6, -3.6, -1.2, 1.2, 3.6, 6]
    bays.slice(0, 5).forEach((b, i) => {
      const s = 900 + i * 1.9, lit = i === 4 ? false : on(s) || (i === 2 && alt < -2 && (min > 960 || min < 90)), x0 = b + .28, x1 = b + 2.12, door = i === 1 || i === 2, z0 = door ? .66 : 1.12, z1 = 2.3
      wall(x0 - .12, x1 + .12, z0 - .06, z1 + .12, '#7a4f35')
      const paper = lit ? mix(hex(['#ffd68c', '#ffcf7d', '#ffdc98', '#ffc873'][i % 4]), tone('#f3e7c9'), D * .7) : tone('#d9ccb0', .92, [0, 1])
      fill([[x0, F, z0], [x1, F, z0], [x1, F, z1], [x0, F, z1]], paper)
      if (lit) { fill([[x0, F, z0 + (z1 - z0) * .45], [x1, F, z0 + (z1 - z0) * .45], [x1, F, z1], [x0, F, z1]], hex('#fff0c4'), .4); glow((x0 + x1) / 2, F, 1.6, 2.6, '#ffae48', .5 * dark) }
      const bar = tone('#7a4f35', lit ? 1.6 : 1)
      for (let k = 0; k <= 6; k++) line([[x0 + (x1 - x0) * k / 6, F, z0], [x0 + (x1 - x0) * k / 6, F, z1]], bar, k % 3 ? .035 : .08, .9, .25)
      for (const t of [.2, .5, .56, .85]) line([[x0, F, z0 + (z1 - z0) * t], [x1, F, z0 + (z1 - z0) * t]], bar, .035, .9, .25)
      if (i === 2 && lit) { const g = (u, v) => [.25 + u, F, z0 + v]; c.globalAlpha = .5 * dark; ball(...g(0, .95), .19, hex('#7a4420')); face([g(-.36, 0), g(.36, 0), g(.3, .6), g(.12, .78), g(-.12, .78), g(-.3, .6)], hex('#7a4420')); c.globalAlpha = 1 }
    })
    for (const b of bays) wall(b - .11, b + .11, .3, 2.75, '#6b432d')
    // 처마 밑, 서까래
    const eave = (t) => 2.72 + .5 * Math.abs(2 * t - 1) ** 3.2, EX = 7.1, EY = -8.1, n = 24, ex = (t) => -EX + 2 * EX * t
    face([...Array.from({ length: n + 1 }, (_, i) => [ex(i / n), EY, eave(i / n)]), [W, F, 2.85], [-W, F, 2.85]], tone('#5d3b28', .8))
    for (let i = 1; i < 30; i++) line([[ex(i / 30) * .86, F, 2.8], [ex(i / 30), EY + .05, eave(i / 30) - .02]], tone('#a06f48'), .1, 1, .25)
    // 기와
    const rx = (t) => -5.7 + 11.4 * t, rz = (t) => 4.75 + .42 * Math.abs(2 * t - 1) ** 2.6, RY = -12.2, roof = '#54666c'
    const mid = (t, k) => { const u = k, sag = -.32 * 4 * u * (1 - u) * .5; return [ex(t) + (rx(t) - ex(t)) * u, EY + (RY - EY) * u, eave(t) + .12 + (rz(t) - eave(t) - .12) * u + sag] }
    face([...Array.from({ length: n + 1 }, (_, i) => mid(i / n, 0)), ...Array.from({ length: 5 }, (_, i) => mid(1, (i + 1) / 5)), ...Array.from({ length: n + 1 }, (_, i) => mid(1 - i / n, 1)), ...Array.from({ length: 5 }, (_, i) => mid(0, 1 - (i + 1) / 5))], tone(roof, 1, [0, 1]))
    for (let i = 0; i <= 34; i++) { const t = i / 34, q = Array.from({ length: 6 }, (_, k) => mid(t, k / 5)); line(q, tone(roof, .66, [0, 1]), .13, 1, .3); line(q.map(([x, y, z]) => [x - .06, y, z + .03]), tone(roof, 1.32, [0, 1]), .05, .9, .2) }
    line(Array.from({ length: n + 1 }, (_, i) => mid(i / n, 0)), tone('#3f4e54'), .2); for (let i = 0; i <= 34; i++) ball(...mid(i / 34, 0), .115, tone('#93a5a8', 1, [0, 1]))
    line(Array.from({ length: n + 1 }, (_, i) => { const p = mid(i / n, 1); return [p[0], p[1], p[2] + .14] }), tone('#3f4e54'), .42); line(Array.from({ length: n + 1 }, (_, i) => { const p = mid(i / n, 1); return [p[0], p[1], p[2] + .22] }), tone('#8b9da0', 1, [0, 1]), .08)
    // 처마 등
    const lx = -1.2; line([[lx, EY - .3, 2.7], [lx, EY - .3, 2.35]], tone('#2a2c33'), .03, 1, .3); ball(lx, EY - .3, 2.2, .17, dark > .3 ? hex('#ffe3a4') : tone('#f3ead8')); if (dark > .05) glow(lx, EY - .3, 2.2, 1.9, '#ffb450', .7 * dark)
    // 장독대
    ;[[3.7, .5, .92], [4.6, .42, .74], [5.35, .55, 1.05], [6.15, .36, .6]].forEach(([x, r, hh], i) => { const y = -7.9 + (i % 2) * .35; drum(x, y, r * .72, 0, hh * .5, '#7c452e', r, 12); drum(x, y, r, hh * .5, hh * .85, '#8a4e34', r * .74, 12); drum(x, y, r * .8, hh * .85, hh, '#643624', r * .5, 12) })
  })
  // 전봇대와 전깃줄
  const A = [-7.4, -4.9], B = [8.8, 4.6], C = [-6.3, 11.2], top = (p, z, o = 0) => [p[0] + o, p[1] + o * .5, z]
  const pole = ([x, y], H, lamp) => put(Math.hypot(x, y) - .2, () => {
    drum(x, y, .17, 0, H, '#a8a093', .1, 8); const L = Math.hypot(x, y), t = card(x, y, 0)
    for (const z of [H - .5, H - 1.3]) line([t(-.95, z), t(.95, z)], tone('#7d7a74'), .13); for (const z of [H - .5, H - 1.3]) for (const u of [-.85, -.35, .35, .85]) ball(...t(u, z + .16), .1, tone('#e6ddcb'))
    if (lamp) {
      drum(x + .5, y + .35, .33, H - 3, H - 2.05, '#8f9a9a', .33, 9); const q = [x - x / L * 1.5, y - y / L * 1.5, H - 3.3]; line([[x, y, H - 3.7], [(x + q[0]) / 2, (y + q[1]) / 2, H - 3.2], q], tone('#7d7a74'), .09)
      ball(...q, .4, tone('#5b5f63')); ball(q[0], q[1], q[2] - .1, .2, dark > .2 ? hex('#ffc65c') : tone('#efe8d8')); if (dark > .02) glow(q[0], q[1], q[2] - .1, 3.4, '#ffbf66', .75 * dark)
    }
  })
  pole(A, 8.2, true); pole(B, 7.6, false); pole(C, 7.8, false)
  put(6, () => { for (const [z, o, s] of [[8, -.8, 1.1], [8, .8, .9], [7.2, .1, 1.3]]) wire(top(A, z - .15, o), top(C, z - .5, o), s) })
  put(7, () => { for (const [z, o, s] of [[7.4, -.7, .9], [6.6, .5, 1.2]]) wire(top(C, z, o), top(B, z - .2, o), s); wire(top(A, 7), [-22, -26, 7.5], .8); wire(top(B, 6.9), [30, -8, 7], .9); wire(top(B, 6.2, .4), [30, -9, 6.5], .8) })
  // 담 위의 고양이
  put(5, () => {
    const g = card(-6.85, -8.15, 1.3), col = tone('#3a2f2b', 1), pt = (u, v) => P(...g(u, v)); c.fillStyle = css(D > .4 ? tone('#c9793f') : col); c.beginPath()
    const s = [[-.34, 0], [-.4, .3], [-.24, .52], [-.02, .6], [.06, .74], [.1, .95], [.19, .84], [.31, .84], [.4, .95], [.43, .7], [.36, .55], [.26, .48], [.25, .2], [.28, 0]]; s.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](...pt(u, v))); c.closePath(); c.fill()
    c.strokeStyle = c.fillStyle; c.lineWidth = .1 * px(...g(0, 0)); c.stroke(); c.beginPath(); c.moveTo(...pt(-.32, .06)); c.quadraticCurveTo(...pt(-.75, -.05), ...pt(-.62, -.5)); c.stroke()
  })
  // 불빛 번짐은 그 집을 그린 바로 뒤에 얹는다. 앞에 선 것이 뒤의 빛을 가린다
  const shine = () => {
    if (dark > .02) {
      c.globalCompositeOperation = 'lighter'
      for (const [x, y, r, col, a] of glows) { if (r < 1 || a < .01) continue; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(col, a * .5)); g.addColorStop(.3, css(col, a * .2)); g.addColorStop(1, css(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r) }
      c.globalCompositeOperation = 'source-over'
    }
    glows.length = 0
  }
  for (const [, f] of things.sort((a, b) => b[0] - a[0])) { f(); shine() }
  if (dark > .02) {
    const floor = (x, y, r, a) => { const p = P(x, y, 0), k = r * px(x, y, 0); glows.push([p[0], p[1], k, hex('#ff9d45'), a * dark]) }
    if (min > 960 || min < 90) floor(-.2, -6.8, 3.6, .2); floor(-5.6, -4, 3.4, .22)
    shine()
  }
}
