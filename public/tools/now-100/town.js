// 동네 단면. 자리 셈(plan, seats)은 화면 없이도 돌고, 그리기(house, person)는 캔버스에 그린다.
// 사람 크기의 단위: 발밑 가운데가 (0, 0), 너비 11, 키 18. 여기에 s 를 곱한다.
import { crowd, hours, GROUPS } from './engine.js'

export const HUE = { sleep: '#41679a', wash: '#93d6d4', eat: '#ef8a45', move: '#b8b6a8', work: '#2b8c8a', study: '#f3c847', home: '#b7628c', meet: '#a9c967', fun: '#c9493a' }
export const UNIT = { w: 11, h: 18.4 }
const INK = '#112b38', DAYS = [1, 2, 3]
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return `#${p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('')}` }
const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 }

/* ---------- 자리 ---------- */
const most = (key, id) => Math.max(...hours(+key[0], key.slice(1), id))
const labelW = (id, fs) => Math.max(46, GROUPS[id].name.length * fs * .9 + fs * 1.5 + 21)
// 층마다 [방, 줄 수, 칸 수]. 폰은 한 채, 넓은 화면은 세 채로 짓는다
const PHONE = [
  [[['work', 'study'], 3, 26], [['fun'], 2, 27], [['eat', 'meet'], 2, 26], [['home', 'wash'], 2, 26], [['move'], 1, 30]],
  [[['work', 'study'], 4, 21], [['fun'], 3, 20], [['eat', 'meet'], 3, 20], [['home', 'wash'], 3, 20], [['move'], 2, 15]],
]

function floor(L, key, b, [ids, rows, base], x, w, top) {
  const { rh, slab, fs } = L, need = ids.map((id) => Math.ceil(most(key, id) / rows)), sum = (v) => v.reduce((a, n) => a + n, 0), least = Math.max(base, sum(need))
  // 이름이 들어갈 너비를 먼저 지키고, 좁아서 안 되면 사람 자리만 지킨다. 어떤 폭에서도 멈추지 않는다
  const fit = L.W < 350 ? [.93, 0] : [1, .93, 0]; let C = least; const at = () => ids.map((id, i) => Math.max(need[i], Math.ceil(Math.max(44, labelW(id, fs) * fit[0]) / (w / C))))
  while (sum(at()) > C) if (++C > 60) { C = least; if (fit.length > 1) fit.shift(); else break }
  const cols = at(); let left = C - sum(cols)
  while (left-- > 0) { const i = ids.length > 1 && cols[1] / need[1] < cols[0] / need[0] ? 1 : 0; cols[i]++ }
  const p = w / C; let cx = x
  ids.forEach((id, i) => {
    const r = { id, b, x: cx, y: top, w: cols[i] * p, h: slab + rows * rh, slab, rows, cols: cols[i], p, rh, slots: [] }
    for (let k = 0; k < rows; k++) for (let c = 0; c < cols[i]; c++) r.slots.push({ x: cx + (c + .5) * p, y: top + slab + (k + 1) * rh - 1.5, c, k, b })
    // 띄엄띄엄 앉다가 붐비면 사이를 채운다. 어울리기는 둘씩 마주 본다
    const rank = (s, n) => id === 'meet' ? (((s.c >> 1) + s.k) % 2) * 10 + hash(s.k * 50 + (s.c >> 1) + 7) : ((s.c + s.k) % 2) * 10 + hash(n * 7 + id.charCodeAt(0))
    r.order = r.slots.map((s, n) => [rank(s, n), n]).sort((a, z) => a[0] - z[0] || a[1] - z[1]).map((v) => v[1])
    L.rooms.push(r); cx += cols[i] * p
  })
  L.pitch = Math.min(L.pitch, p); return top + slab + rows * rh
}
function beds(L, b, cols, x, w, bh, top) {
  const rows = 100 / cols, p = w / cols, r = { id: 'sleep', b, x, y: top, w, h: L.slab + rows * bh, slab: L.slab, rows, cols, p, rh: bh, slots: [], order: [] }
  for (let k = 0; k < rows; k++) for (let c = 0; c < cols; c++) r.slots.push({ x: x + (c + .5) * p, y: top + L.slab + (k + 1) * bh, c, k, b })
  L.rooms.push(r); return top + r.h
}

/** 화면 크기와 요일·나이대에 맞춘 집. { rooms, ladders, street, s, … } */
export function plan(W, H, key, wide) {
  const make = (kind) => {
    const L = { W, H, wide, key, rooms: [], ladders: [], homes: [], pitch: 99, slab: wide ? 25 : W < 350 ? 15 : 17, fs: wide ? 15 : W < 350 ? 12.5 : 13 }
    if (!wide) {
      const thin = W < 350, x = thin ? 3 : 5, lad = thin ? 10 : 14, w = W - x * 2 - lad, F = PHONE[kind], n = F.reduce((a, f) => a + f[1], 0), roof = thin ? 13 : 17, foot = H < 400 ? 11 : 8, room = H - roof - 6 * L.slab - foot
      const pitch = w / Math.max(...F.map((f) => f[2])); L.rh = Math.min(room / (n + 4 * .74), pitch * 2.1); const bh = Math.min(L.rh * .92, (room - n * L.rh) / 4)
      let y = H - foot - 6 * L.slab - n * L.rh - 4 * bh; const top = y
      y = beds(L, 0, 25, x, w, bh, y); for (const f of F.slice(0, -1)) y = floor(L, key, 0, f, x, w, y)
      L.homes.push({ x, w: w + lad, top, bottom: y, roof }); L.ladders.push({ x: x + w + lad / 2, w: lad, top, bottom: y }); y = floor(L, key, 0, F.at(-1), 0, W, y); L.street = y - 1.5
      L.s = Math.min(L.pitch / UNIT.w, (L.rh - 2) / UNIT.h)
    } else {
      const lad = 26, gap = W * .04, side = W * .03, pw = (W - lad * 3 - gap * 2 - side * 2) / 48, slab = L.slab
      L.rh = Math.min(pw * 1.66, (H - 64 - 5 * slab) / 11); const rh = L.rh, ground = H - 6 - slab - rh, bh = Math.min(rh * .8, pw * 1.12)
      const put = (b, x, w, floors, roof) => { let y = ground - floors.reduce((a, f) => a + slab + f[1] * (f[0][0] === 'sleep' ? bh : rh), 0); const top = y; for (const f of floors) y = f[0][0] === 'sleep' ? beds(L, b, 10, x, w, bh, y) : floor(L, key, b, f, x, w, y); L.homes.push({ x, w: w + lad, top, bottom: y, roof }); L.ladders.push({ x: x + w + lad / 2, w: lad, top, bottom: y }) }
      let x = side
      put(0, x, pw * 17, [[['work', 'study'], 5, 17]], 24); x += pw * 17 + lad + gap
      put(1, x, pw * 18, [[['fun'], 3, 18], [['eat', 'meet'], 3, 18], [['home', 'wash'], 3, 18]], 52); x += pw * 18 + lad + gap
      put(2, x, pw * 13, [[['sleep'], 10, 10]], 34)
      floor(L, key, -1, [['move'], 1, 34], 0, W, ground); L.street = ground + slab + rh - 1.5
      L.s = Math.min(L.pitch / UNIT.w, (rh - 3) / UNIT.h)
    }
    L.look = looks(key.slice(1)); return L
  }
  if (wide) return make()
  const [a, b] = [make(0), make(1)]; return b.s > a.s ? b : a
}

/** 하루 동안 100명의 자리 [시간][사람] = { g, n }. 같은 묶음에 남는 사람은 자리를 지킨다 */
export function seats(L) {
  const C = crowd(+L.key[0], L.key.slice(1)), room = Object.fromEntries(L.rooms.map((r) => [r.id, r])), out = Array(24); let prev = null
  for (let t = 0; t < 24; t++) {
    const h = (3 + t) % 24, now = Array(100).fill(null), used = Object.fromEntries(L.rooms.map((r) => [r.id, new Set()]))
    for (let i = 0; i < 100; i++) { const g = C[h][i]; if (g === 'sleep') now[i] = { g, n: (i * 37 + 11) % 100 }; else if (prev?.[i].g === g) { now[i] = prev[i]; used[g].add(prev[i].n) } }
    for (let i = 0; i < 100; i++) if (!now[i]) { const g = C[h][i], n = room[g].order.find((v) => !used[g].has(v)); if (n === undefined) throw Error(`자리가 모자라요 ${L.key} ${h}시 ${g}`); used[g].add(n); now[i] = { g, n } }
    out[h] = prev = now
  }
  return out
}
export const allKeys = () => DAYS.flatMap((d) => ['00', '10', '20', '30', '40', '50', '60'].map((a) => d + a))
/** 사람 하나가 차지하는 네모 */
export const box = (L, r, slot) => r.id === 'sleep' ? { x: slot.x - r.p / 2 + 1, y: slot.y - r.rh + 1, w: r.p - 2, h: r.rh - 2 } : { x: slot.x - UNIT.w / 2 * L.s, y: slot.y - UNIT.h * L.s, w: UNIT.w * L.s, h: UNIT.h * L.s }

/** 걸어가는 길. 옆 사다리로 나가 층을 옮기고, 다른 집은 길로 건너간다 */
export function route(L, a, b) {
  if (Math.abs(a.y - b.y) < 1 && a.b === b.b) return [a, b]
  const la = L.ladders[a.b], lb = L.ladders[b.b], pts = [a]
  if (a.b === b.b) pts.push({ x: la.x, y: a.y }, { x: la.x, y: b.y }); else { if (la) pts.push({ x: la.x, y: a.y }, { x: la.x, y: L.street }); if (lb) pts.push({ x: lb.x, y: L.street }, { x: lb.x, y: b.y }) }
  pts.push(b); return pts
}

/* ---------- 사람 ---------- */
// 나이대마다 [키, 키 차이, 머리 모양들, 머리 색들]. 전체는 나이대를 섞고, 고른 나이대는 그 나이만 나온다
const TYPES = {
  10: [.76, .2, ['short', 'pony', 'bob', 'crop', 'long', 'cap'], ['#1d1a22', '#2b2026']],
  20: [.92, .08, ['short', 'long', 'bun', 'bob', 'crop', 'pony', 'cap', 'curl'], ['#1d1a22', '#6b3f28', '#2b2026', '#9a6236']],
  30: [.92, .08, ['short', 'bob', 'long', 'crop', 'bun', 'pony'], ['#1d1a22', '#2b2026', '#55331f']],
  40: [.92, .08, ['short', 'bob', 'crop', 'curl', 'bun', 'long'], ['#1d1a22', '#2b2026', '#4a3026']],
  50: [.9, .08, ['crop', 'curl', 'short', 'bob', 'bald', 'curl'], ['#33302f', '#4d4844', '#2b2026']],
  60: [.84, .1, ['curl', 'bald', 'crop', 'bun', 'curl', 'hat', 'short'], ['#e4e6e4', '#b9bdbd', '#d3d6d4', '#8d9294']],
}
const TOPS = ['#e0573d', '#f2b63c', '#2a7a82', '#ffffff', '#1f4257', '#6faabf', '#d57f8c', '#6c8d4a'], BOTTOMS = ['#1b3442', '#3b5d72', '#6b5646', '#1b3442', '#8b7a66'], SKIN = ['#f9cfa9', '#eebb8f', '#ffdcc0']
const MIXED = [[10, 12], [20, 14], [30, 15], [40, 17], [50, 18], [60, 24]].flatMap(([a, n]) => Array(n).fill(a))
const looks = (key) => Array.from({ length: 100 }, (_, i) => {
  const age = +key || MIXED[(i * 41 + 17) % 100], [t, dt, hairs, tints] = TYPES[age], of = (list, n) => list[hash(i * 13 + n) * list.length | 0], hair = of(hairs, 3), lady = ['long', 'bob', 'pony', 'bun', 'curl'].includes(hair)
  return { age, hair, tint: of(tints, 5), t: t + hash(i + 401) * dt, w: age === 10 ? .84 : .9 + hash(i + 77) ** 1.5 * .42, skin: of(SKIN, 91), top: TOPS[(i * 5 + (i / 8 | 0)) % TOPS.length], low: of(BOTTOMS, 57), cut: lady && hash(i + 11) > .42 ? 'skirt' : hash(i + 19) > .76 ? 'coat' : 'pants', v: hash(i + 29) * 6 | 0, dir: hash(i + 71) > .5 ? 1 : -1 }
})
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke() }
const block = (c, col, x, y, w, h, r = 0) => { c.fillStyle = col; c.beginPath(); r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill() }
const dot = (c, col, x, y, r) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
const poly = (c, col, ...p) => { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill() }

/** 머리. 머리 모양이 실루엣을 가른다. 모자는 밖에서만(out) 쓴다 */
function head(c, k, x, y, d, r = 2.75, out) {
  const q = r / 2.75, h = !out && (k.hair === 'cap' || k.hair === 'hat') ? 'crop' : k.hair, t = k.tint
  if (h === 'long') block(c, t, x - 3.1 * q - d * .5 * q, y - 1.4 * q, 6 * q, 6.6 * q, 2 * q)
  else if (h === 'bob') block(c, t, x - 3.4 * q - d * .3 * q, y - 1.8 * q, 6.6 * q, 4.6 * q, 1.7 * q)
  else if (h === 'pony') line(c, t, 1.9 * q, x - d * 2 * q, y - 1.4 * q, x - d * 4 * q, y - .4 * q, x - d * 3.8 * q, y + 3 * q)
  else if (h === 'bun') dot(c, t, x - d * 1.3 * q, y - 3.1 * q, 1.6 * q)
  else if (h === 'curl') for (const [a, b] of [[-2.4, .8], [-2.3, -1.3], [-.6, -2.5], [1.5, -2]]) dot(c, t, x + a * d * q, y + b * q, 1.7 * q)
  if (h === 'bald') { dot(c, t, x - d * 1.3 * q, y + .7 * q, 2 * q); dot(c, k.skin, x + d * .3 * q, y - .1 * q, 2.6 * q); return }
  dot(c, t, x, y, r * (h === 'crop' ? .96 : 1.04)); dot(c, k.skin, x + d * .8 * q, y + .75 * q, r * (h === 'crop' ? .84 : .78))
  if (h === 'cap') { block(c, k.top === '#ffffff' ? '#e0573d' : '#f2b63c', x - 2.9 * q, y - 2.9 * q, 5.8 * q, 2.7 * q, [2.6 * q, 2.6 * q, 0, 0]); block(c, '#1f4257', d > 0 ? x : x - 4.2 * q, y - .9 * q, 4.2 * q, .9 * q, .4 * q) }
  else if (h === 'hat') { block(c, '#6b5646', x - 2.3 * q, y - 3.3 * q, 4.6 * q, 2.6 * q, 1.2 * q); block(c, '#6b5646', x - 4 * q, y - 1.3 * q, 8 * q, 1 * q, .5 * q) }
}
/** 앉은 몸. 방석 높이는 같고 윗몸 길이만 사람마다 다르다. 어깨 높이를 돌려준다 */
function torso(c, k, x, hip) { const h = 6.3 * k.t, w = 4.6 * k.w; block(c, k.top, x - w / 2, hip - h, w, h + .8, 1.9); return hip - h }

/** 하는 일이 몸짓으로 읽히게. k 는 생김새, pose 는 묶음 이름이나 'walk' */
export function person(c, k, pose, x, y, s, slot, phase = 0, dir) {
  const { skin, top, low, v } = k, side = slot.c % 2 ? -1 : 1, d = ['meet', 'work', 'study'].includes(pose) ? side : dir ?? k.dir
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'
  if (pose === 'work' || pose === 'study') {
    // 옆모습으로 의자에 앉아 책상을 본다. 이웃한 둘은 책상을 맞댄다
    line(c, low, 2, -d * 1.6, -5.3, d * 1.3, -5.3, d * 1.5, -.9); const sh = torso(c, k, -d * 1.6, -5), lean = pose === 'study' ? 1.1 : .5
    desk(c, pose, d, '#1f4257', pose === 'work' ? '#ffffff' : '#ffffff', v)
    head(c, k, d * (lean - 1.6), sh - 2.4 + (pose === 'study' && v ? .7 : 0), d)
    if (pose === 'work' && v === 1) { line(c, skin, 1.4, -d * 1.2, sh + 1.4, d * 1.4, sh + .8, d * .4, sh - 1.6); block(c, INK, d * .5 - .5, sh - 3.4, 1, 2.4, .3) }
    else if (pose === 'study' && !v) line(c, skin, 1.5, -d * 1.4, sh + 1.2, d * 1.2, sh - 1.2, d * 1.4, Math.max(-17.2, sh - 5))
    else line(c, skin, 1.4, -d * 1.4, sh + 1.6, d * .4, sh + 3.8, d * 2.8, -8)
  } else if (pose === 'eat') {
    line(c, low, 1.9, -1.3, -4, -1.3, -.9); line(c, low, 1.9, 1.3, -4, 1.3, -.9); const sh = torso(c, k, 0, -5.4); head(c, k, .3 * d, sh - 2.4, d)
    block(c, '#a5552a', -5.5, -6.9, 11, 1.5); poly(c, '#ffffff', d * 1.2 - 2, -8.7, d * 1.2 + 2, -8.7, d * 1.2 + 1.2, -6.9, d * 1.2 - 1.2, -6.9)
    if (v < 4) line(c, skin, 1.4, d * 1.7, sh + 1.6, d * 4, sh + 2.6, d * 2.7, sh - .9); else { line(c, skin, 1.4, -d * 1.7, sh + 1.6, -d * 4, sh + 2.2, -d * 2.6, sh - .6); block(c, '#e0573d', -d * 2.7 - .9, sh - 2.2, 1.8, 2, .3) }
  } else if (pose === 'fun') {
    // 기대어 다리를 뻗고 쉰다: 책, 폰, 게임, 기지개
    line(c, low, 2.1, -d * 1, -4.9, d * 2.4, -5, d * 4.1, -1); const sh = torso(c, k, -d * 1.6, -4.4); head(c, k, -d * 1.7, sh - 2.3, d)
    if (!v) { line(c, skin, 1.4, -d * 3, sh + 1.2, -d * 4.6, sh - 3.6); line(c, skin, 1.4, 0, sh + 1.2, d * 2.2, sh - 3.8) }
    else if (v < 3) { line(c, skin, 1.4, -d * 1, sh + 2, d * 2.2, -7.6); poly(c, '#ffffff', d * 1.2, -9.6, d * 4.6, -10.6, d * 4.8, -7.6, d * 1.4, -6.8) }
    else if (v < 5) { line(c, skin, 1.4, -d * 1, sh + 2, d * 2.4, -8.2); block(c, INK, d * 2.9 - .7, -11, 1.4, 3.1, .3) }
    else { line(c, skin, 1.4, -d * 1, sh + 2, d * 2.2, -7.4); block(c, '#1f4257', d * 2.6 - 1.7, -8.6, 3.4, 1.9, .9) }
  } else {
    const walk = pose === 'walk' || pose === 'move', leg = 5.7 * k.t, a = walk ? (pose === 'walk' ? Math.sin(phase) : (v % 2 ? .9 : -.8)) : .45, up = pose === 'walk' ? Math.abs(Math.cos(phase)) * .4 : 0, hip = -leg - .5 - up, w = 4.7 * k.w, sh = hip - 6.2 * k.t, old = k.age === 60
    const shin = k.cut === 'skirt' ? skin : low, f = a * (old ? 1.9 : 2.7); line(c, shin, 1.9, 0, hip, f, -.9); line(c, shin, 1.9, 0, hip, -f, -.9)
    if (walk) line(c, skin, 1.4, 0, sh + 1.4, -a * 2.9 * d, sh + 4.6)
    if (walk && (k.age === 10 || v === 0)) block(c, k.top === '#f2b63c' ? '#e0573d' : '#f2b63c', -d * 2.6 - 1.6, sh + .3, 3.2, 4.8, 1.3)
    if (k.cut === 'skirt') poly(c, low === '#1b3442' ? top : low, -w * .4, hip - 1.6, w * .4, hip - 1.6, w * .72, hip + leg * .56, -w * .72, hip + leg * .56)
    block(c, top, -w / 2, sh, w, 6.2 * k.t + (k.cut === 'coat' ? leg * .5 : .6), 1.9); head(c, k, .35 * d, sh - 2.4, d, 2.75, walk || pose === 'meet')
    if (walk) { line(c, skin, 1.4, .2 * d, sh + 1.5, a * 3.1 * d, sh + 4.5); if (old && v < 3) line(c, '#6b5646', .9, d * 3.4, sh + 4.4, d * 4, -.8); else if (v === 3) block(c, '#ffffff', a * 3.1 * d - 1.5, sh + 4.6, 3, 2.7, .5) }
    else if (pose === 'wash') {
      if (v < 3) { line(c, skin, 1.4, -1.8, sh + 1.2, -4.4, sh - .6, -2.4, sh - 3.4); line(c, skin, 1.4, 1.8, sh + 1.2, 4.4, sh - .6, 2.4, sh - 3.4); for (const [p, q, r] of [[-3.9, -4.4, .8], [-1.2, -5.2, 1], [3.6, -3.9, 1.1]]) dot(c, '#ffffff', p, sh + q, r) }
      else if (v < 5) { line(c, skin, 1.4, d * 1.4, sh + 1.4, d * 4.2, sh + 1.6, d * 3, sh - 1.4); line(c, '#e0573d', .9, d * 4.6, sh - 1.5, d * 2.2, sh - 1.5) }
      else { line(c, skin, 1.4, -d * 1.4, sh + 1.3, -d * 4.3, sh, -d * 3.9, sh - 2.2); block(c, '#1f4257', -d * 4 - 1.3, sh - 3.4, 2.6, 1.6, .6) }
    } else if (pose === 'meet') { line(c, skin, 1.4, -d * 1.6, sh + 1.4, -d * 2.9, sh + 4.6); if (v < 3) line(c, skin, 1.4, d * 1.6, sh + 1.4, d * 4, sh + 1.6, d * 4.4, sh - 1.4); else { line(c, skin, 1.4, d * 1.4, sh + 1.6, d * 3.8, sh + 1.6); block(c, '#f2b63c', d * 3.9 - .9, sh - 1, 1.8, 2.6, .4) } }
    else if (v < 2) { line(c, '#6b5646', .9, d * 4.4, sh - .4, d * 3.4, -2.2); poly(c, '#f2b63c', d * 3.4 - .8, -2.9, d * 3.4 + .8, -2.9, d * 3.4 + 1.8, -.5, d * 3.4 - 1.8, -.5); line(c, skin, 1.4, -d, sh + 1.6, d * 3.8, sh + 4); line(c, skin, 1.4, d, sh + 1.4, d * 4.2, sh + 1.8) }
    else if (v < 4) { block(c, '#ffffff', d * 2.4 - 2.6, sh + 2, 5.2, 3.6, .9); dot(c, '#6faabf', d * 2.4 - .8, sh + 2, 1.3); dot(c, '#d57f8c', d * 2.4 + 1, sh + 2, 1.2); line(c, skin, 1.4, -d, sh + 1.8, d * 2, sh + 5) }
    else if (v === 4) { line(c, skin, 1.4, d * 1.2, sh + 1.6, d * 3, sh + 3.6); line(c, INK, 1.2, d * 2.8, sh + 3.4, d * 5, sh + 3.4); block(c, INK, d * 4 - 1.4, sh + 2.6, 2.8, 1.3, .5) }
    else { block(c, '#ffffff', d * 1.6 - 1.7, sh + 1.6, 3.4, 4.2, 1.6); dot(c, skin, d * 2.4, sh + 1.4, 1.6); line(c, skin, 1.4, -d * 1.2, sh + 1.8, d * .8, sh + 5, d * 3, sh + 4.4) }
  }
  c.restore()
}
/** 책상 하나와 의자. 빈자리에도 놓인다 */
function desk(c, pose, d, dark, light, v = 0) {
  line(c, dark, .9, -d * 4.3, -9, -d * 4, -4.2, d * .2, -4.2); line(c, dark, .9, -d * 1.8, -4, -d * 1.8, -.6)
  block(c, dark, d > 0 ? 1.7 : -5.5, -7.4, 3.8, 1.1); block(c, dark, d * 4.7 - .5, -7, 1, 6.6)
  if (pose === 'work') { block(c, dark, d * 4.4 - .6, -12.4, 1.2, 4.6, .3); block(c, light, d * 3.7 - .3, -12, .6, 3.8) } else { poly(c, light, d * 1.8, -8.4, d * 3.4, -7.7, d * 5.2, -8.6, d * 5.2, -7.4, d * 1.8, -7.4); if (v % 3 === 2) block(c, '#e0573d', d * 4.5 - .9, -10.4, 1.8, 1.9) }
}
/** 누운 머리 자리. 칸이 세로로 길어도 칸 너비를 넘지 않고 바닥에 붙는다 */
export function pillow(q) { const h = Math.min(q.h, q.w * .85), r = Math.min(h * .27, q.w * .2); return { h, r, x: q.x + q.w * .24, y: q.y + q.h - h * .44 } }
const QUILT = ['#6f9db4', '#4d7f9b', '#a9c6d0', '#dfe9e8', '#e2a08c', '#e9c274', '#7fa58d', '#5b8ba8']
function sleeper(c, k, i, q) {
  const { h, r, x, y } = pillow(q), left = x + r * .55, right = q.x + q.w * (.8 + (k.t - .76) * .6), foot = q.y + q.h - h * .1, up = y - r * .72
  block(c, '#f4f7f5', q.x + q.w * .06, y - r * .7, r * 2.4, r * 1.9, r * .6); head(c, k, x, y - r * .05, 1, r * .86)
  c.fillStyle = QUILT[i * 5 % 8]; c.beginPath(); c.moveTo(left, foot); c.lineTo(left, up + r * .7); c.quadraticCurveTo(left + r * .3, up, left + r * 1.3, up); c.quadraticCurveTo((left + right) / 2 + r, up + r * .7, right - r * .7, up + r * .45); c.quadraticCurveTo(right, up + r * .5, right, foot); c.fill()
}

/* ---------- 집 ---------- */
export const isNight = (h) => h < 6 || h >= 19
// 낮에는 흰 집에 옅은 방 빛깔, 밤에는 집이 어둠에 잠기고 사람이 있는 방만 등불 빛깔
const DAY = { body: '#ffffff', inset: '#f1f6f4', dim: '#e3ecea', rail: '#c3d2cf', roof: '#e0573d', cap: '#b9402b', leaf: '#6f9f63', trunk: '#8b7a66', walk: '#e6ece6', road: '#cbd6d1', mark: '#ffffff', far: 'rgba(255,255,255,.5)', metal: '#7d959b' }
const NIGHT = { body: '#1f3c4b', inset: '#152f3d', dim: '#234352', rail: '#3b5f70', roof: '#7d3d35', cap: '#5f2e2b', leaf: '#2d5a52', trunk: '#3a4a4b', walk: '#2a4857', road: '#19333f', mark: '#3d5c69', far: 'rgba(8,24,34,.42)', metal: '#5b7f8d' }
const wallOf = (id, night) => night ? mix(HUE[id], '#ffdf9c', .66) : mix(HUE[id], '#ffffff', .7)

/** 방의 물건. 이름을 가려도 무슨 방인지 알 수 있게 몇 개만 크게. 좌표는 사람 크기 단위, 바닥이 0 */
function furnish(c, id, kind, B, top, a, b, lt, night, lit) {
  const mid = B / 2, glow = lit ? (night ? '#fff6dc' : '#ffffff') : a, frame = (x, y, w, h) => { block(c, b, x, y, w, h, .6); block(c, glow, x + .8, y + .8, w - 1.6, h - 1.6) }
  const plant = (x, z = 1) => { block(c, b, x - 1.6 * z, -3.4 * z, 3.2 * z, 3.4 * z, .5); for (const [p, q] of [[-2.4, -8], [0, -10], [2.4, -7.6]]) line(c, lit ? '#6f9f63' : a, 1.9 * z, x, -3 * z, x + p * z, q * z) }
  const shelf = (x, w, y) => { block(c, b, x, y, w, .9); for (let i = 0, p = x + .8; p < x + w - 2; i++) { const t = 1.5 + hash(i + x * 7) * .9, h = 2.6 + hash(i * 3 + x) * 1.6; block(c, i % 4 === 1 ? glow : a, p, y - h, t, h); p += t + .35 } }
  if (id === 'work') {
    if (kind === 0) { frame(mid - 12, top + 1.2, 24, 7.4); if (lit) line(c, HUE.fun, 1, mid - 9, top + 6.4, mid - 4, top + 4.6, mid + 1, top + 5.6, mid + 8, top + 2.8) }
    else if (kind === 1) { shelf(mid - 11, 22, top + 6); shelf(mid - 11, 22, top + 11) } else { frame(mid - 13, top + 1.2, 26, 9); block(c, b, mid - .5, top + 1.2, 1, 9); for (let i = 1; i < 4; i++) block(c, a, mid - 12, top + 1.2 + i * 1.6, 24, .5); plant(2.5, .9) }
  } else if (id === 'study') {
    if (kind === 1) { block(c, b, mid - 13, top + 1, 26, 9, .6); block(c, lit ? '#2f6a5c' : a, mid - 12, top + 1.9, 24, 7.2); if (lit) { line(c, '#ffffff', .8, mid - 9, top + 4.4, mid - 1, top + 4.4); line(c, '#ffffff', .8, mid - 9, top + 6.8, mid + 5, top + 6.8) } }
    else { const w = Math.min(26, B - 4), x = mid - w / 2; block(c, a, x - 1, top + 1, 1, -top - 1); block(c, a, x + w, top + 1, 1, -top - 1); for (let y = top + 5.6; y < -5; y += 5.2) shelf(x, w, y) }
  } else if (id === 'eat') {
    if (kind === 0) { shelf(mid - 9, 18, top + 5.4) } else if (kind === 1) { frame(mid - 6, top + 2, 12, 6.6); if (lit) dot(c, HUE.study, mid, top + 5.4, 2) } else { block(c, a, mid - 9, top + 2, 18, 5.8, .6); for (let i = 0; i < 3; i++) block(c, glow, mid - 7.6 + i * 5.3, top + 3, 4.2, 3.8) }
    for (const x of B > 34 ? [B * .16, B * .84] : [B * .5]) { line(c, b, .6, x, top, x, top + 2.6); poly(c, lit ? HUE.eat : b, x - 1, top + 2.4, x + 1, top + 2.4, x + 3.4, top + 5.4, x - 3.4, top + 5.4); if (lit) block(c, glow, x - 2, top + 5.4, 4, .9, .4) }
    block(c, lit ? '#a5552a' : b, 1, -6.9, B - 2, 1.5, .6); for (const x of [3, B - 4.2]) block(c, lit ? '#a5552a' : b, x, -5.6, 1.2, 5.6); for (let x = 7; x < B - 5; x += 9) block(c, glow, x, -7.6, 3.6, .7, .3)
  } else if (id === 'fun') {
    if (kind === 0) { const w = Math.min(20, B * .5); block(c, lit ? '#1f4257' : b, mid - w / 2, top + 1.6, w, 9.4, .8); if (lit) { block(c, '#8fd0dd', mid - w / 2 + 1, top + 2.6, w - 2, 7.4); poly(c, '#ffffff', mid - 1.6, top + 4, mid + 2, top + 6.2, mid - 1.6, top + 8.4) } }
    else if (kind === 1) { line(c, b, .9, B - 6, 0, B - 6, -14); poly(c, lit ? HUE.study : b, B - 7.6, -17, B - 4.4, -17, B - 2.8, -12.6, B - 9.2, -12.6); frame(mid - 10, top + 2, 8, 6); frame(mid - .5, top + 2, 6, 6) } else { plant(5.5, 1.35); shelf(mid - 4, 16, top + 6.4) }
    const w = Math.min(B - 4, 40), x = kind === 1 ? 2 : (B - w) / 2; block(c, a, x + 1, -9.4, w - 2, 7, 2.4); block(c, b, x, -5, w, 3.8, 1.6); block(c, b, x, -7.8, 3, 6, 1.4); block(c, b, x + w - 3, -7.8, 3, 6, 1.4)
  } else if (id === 'home') {
    if (kind === 0) { block(c, a, 2, top + 1.2, B * .3, 5); block(c, b, 2, -7.6, B * .56, 1.2); block(c, a, 2.6, -6.4, B * .56 - 1.2, 6.4); poly(c, b, B * .4, top + 1.2, B * .5, top + 1.2, B * .58, top + 5, B * .32, top + 5); block(c, lit ? '#1f4257' : b, B * .38, -10.2, 7, 2.6, .8); block(c, b, B - 14, -15.6, 11, 15.6, 1.2); block(c, glow, B - 13, -14.6, 9, 5, .6); block(c, glow, B - 13, -8.8, 9, 7.6, .6) }
    else if (kind === 1) { for (const x of [3, 14.5]) { block(c, b, x, -10.6, 10.4, 10.6, 1); dot(c, glow, x + 5.2, -4.9, 3.4); dot(c, a, x + 5.2, -4.9, 2.2) } line(c, b, .6, 27, top + 3, B - 1, top + 3); for (let i = 0, x = 29; x < B - 5; x += 6.4, i++) block(c, lit ? [HUE.wash, '#ffffff', HUE.study][i % 3] : a, x, top + 3, 5, i % 2 ? 7 : 5, .5) }
    else { line(c, b, .6, 9, top, 9, top + 3); for (const x of [5.4, 9, 12.6]) dot(c, lit ? HUE.study : a, x, top + 4, 1.2); block(c, b, 2, -8, 15, 1); block(c, b, 2, -3, 15, 1.2); for (let x = 2.4; x < 17; x += 2.6) block(c, b, x, -8, .9, 8); shelf(mid + 2, Math.min(17, mid - 5), top + 6); dot(c, lit ? HUE.fun : a, B - 6, -2.4, 2.4); block(c, lit ? HUE.wash : a, B - 14, -4, 4, 4, .4) }
  } else if (id === 'wash') {
    for (let x = 4; x < B; x += 5) block(c, lt, x, top, .4, -top); for (let y = -5; y > top; y -= 5) block(c, lt, 0, y, B, .4)
    if (kind === 0) { line(c, b, .9, 5, 0, 5, top + 2.4, 10, top + 2.4); block(c, b, 8, top + 2.4, 5, 1.2, .5); if (lit) for (const x of [8.4, 10.4, 12.4]) line(c, '#ffffff', .7, x, top + 5, x, top + 8); block(c, a, B * .62, top + 1, B * .3, -top - 3, 1) ; block(c, b, B * .5, top + 1, B * .46, .8) }
    else if (kind === 1) { for (const x of B > 34 ? [B * .27, B * .73] : [mid]) { block(c, b, x - 5.4, top + 1.4, 10.8, 9.4, 4); block(c, glow, x - 4.5, top + 2.3, 9, 7.6, 3.4); block(c, glow, x - 5.6, -7.6, 11.2, 2.4, 1); block(c, b, x - 1, -5.2, 2, 5.2) } }
    else { block(c, glow, mid - 13, -7.4, 26, 6.4, [1, 1, 4, 4]); block(c, b, mid - 14, -8, 28, 1.3, .6); for (const [p, q, r] of [[-8, -8.6, 1.9], [-5, -9.4, 2.3], [-1.6, -8.6, 1.7]]) dot(c, lt, mid + p, q, r); line(c, b, 1, mid + 10, -8, mid + 10, -11.4, mid + 7.4, -11.4) }
  } else {
    c.strokeStyle = b; c.lineWidth = .5; c.beginPath(); c.moveTo(0, top + .6); c.quadraticCurveTo(mid, top + 5, B, top + .6); c.stroke()
    for (let i = 1; i < 6; i++) { const t = i / 6, y = top + .6 + 4.4 * 2 * t * (1 - t); lit ? dot(c, [HUE.study, HUE.fun, '#ffffff'][i % 3], B * t, y + 1, 1.15) : dot(c, a, B * t, y + 1, 1) }
    if (kind === 0) { block(c, b, mid - 8, -7.6, 16, 1.4, .6); block(c, b, mid - .8, -6.4, 1.6, 6.4); block(c, glow, mid - 3, -10.6, 6, 3, .6); if (lit) dot(c, HUE.fun, mid, -11.4, 1) } else if (kind === 1) { plant(4, 1.1); block(c, b, mid - 9, -5, 20, 1.4, .5); block(c, b, mid - 7, -4, 1.2, 4); block(c, b, mid + 8, -4, 1.2, 4) } else for (const [p, q, h] of [[-5, -13, HUE.fun], [0, -15, HUE.study], [5, -12.6, HUE.wash]]) { line(c, b, .4, mid + p, q, mid, -3); dot(c, lit ? h : a, mid + p, q + 1, 2.6) }
  }
}
const tree = (c, T, x, y, z) => { block(c, T.trunk, x - 1.2 * z, y - 11 * z, 2.4 * z, 11 * z); dot(c, T.leaf, x, y - 17 * z, 8 * z); dot(c, T.leaf, x - 5 * z, y - 12.5 * z, 5.4 * z); dot(c, T.leaf, x + 5.4 * z, y - 12.5 * z, 5 * z) }
function lamp(c, T, x, y, h, d, night) { if (night) { const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, 'rgba(255,214,132,.5)'); g.addColorStop(1, 'rgba(255,214,132,.04)'); poly(c, g, x + d * h * .2, y - h, x + d * h * .55, y, x - d * h * .15, y) } line(c, T.metal, Math.max(1.2, h * .04), x, y, x, y - h, x + d * h * .2, y - h); block(c, night ? '#ffe3a3' : '#ffffff', x + d * h * .2 - h * .08, y - h, h * .16, h * .06, 1) }
function bus(c, T, x, y, h, night) { const w = h * 2.5; block(c, night ? '#3d7180' : '#5fa3a8', x, y - h, w, h * .84, h * .14); for (let i = 0; i < 5; i++) block(c, night ? '#ffdf9c' : '#ffffff', x + w * (.05 + i * .19), y - h * .86, w * .15, h * .34, h * .04); block(c, night ? '#7fa9b0' : '#ffffff', x, y - h * .4, w, h * .07); for (const p of [.2, .8]) { dot(c, INK, x + w * p, y - h * .13, h * .14); dot(c, T.rail, x + w * p, y - h * .13, h * .06) } }

function roofs(c, L, T, h, n, night) {
  const x = h.x - 4, w = h.w + 8, y = h.top
  if (!L.wide || n === 0) {
    const z = L.wide ? 1.15 : .72; block(c, T.roof, x, y - 6, w, 8, [3, 3, 0, 0]); const t = x + w * .72, q = h.roof - 6
    for (const p of [.08, .115, .5, .6]) dot(c, T.leaf, x + w * p, y - 7, (L.wide ? 8 : 5) * (.8 + p)); block(c, T.metal, t, y - 6 - q, q * 2, q, [q * .3, q * .3, 0, 0]); block(c, T.rail, t, y - 6 - q * .5, q * 2, q * .14)
    line(c, T.metal, 1.2, x + w * .3, y - 6, x + w * .3, y - h.roof + 1); line(c, T.metal, 1.2, x + w * .3 - 5, y - h.roof + 3, x + w * .3 + 5, y - h.roof + 3); line(c, T.metal, 1.2, x + w * .3 - 3, y - h.roof + 6, x + w * .3 + 3, y - h.roof + 6)
    const k = x + w * .92; c.fillStyle = night ? '#0c1c26' : INK; c.beginPath(); c.ellipse(k, y - 6 - 3 * z, 4.6 * z, 3.4 * z, 0, 0, 7); c.fill(); dot(c, c.fillStyle, k + 4.4 * z, y - 6 - 6.6 * z, 2.6 * z); poly(c, c.fillStyle, k + 2 * z, y - 6 - 7 * z, k + 2.6 * z, y - 6 - 10.6 * z, k + 4.6 * z, y - 6 - 8.6 * z); poly(c, c.fillStyle, k + 4.4 * z, y - 6 - 8.6 * z, k + 6.4 * z, y - 6 - 10.6 * z, k + 7 * z, y - 6 - 7 * z); line(c, c.fillStyle, 1.3 * z, k - 4 * z, y - 6 - 2 * z, k - 7.6 * z, y - 6 - 4 * z, k - 7 * z, y - 6 - 7.4 * z)
  } else if (n === 1) {
    block(c, T.cap, x + w * .74, y - h.roof - 16, 24, 40); block(c, T.rail, x + w * .74 - 3, y - h.roof - 20, 30, 6, 1); poly(c, T.roof, x - 12, y + 1, x + w * .12, y - h.roof, x + w * .88, y - h.roof, x + w + 12, y + 1)
    for (const p of [.24, .44, .64]) { const q = x + w * p; poly(c, T.cap, q - 21, y - 26, q, y - 45, q + 21, y - 26); block(c, T.body, q - 14, y - 27, 28, 21); block(c, p === .44 && night ? '#ffdf9c' : night ? T.inset : '#8fc9cf', q - 10, y - 23, 20, 15); block(c, T.body, q - 1, y - 23, 2, 15) }
  } else { const m = 3; for (let i = 0; i < m; i++) { const q = x - 3 + (w + 6) / m * i, z = (w + 6) / m; poly(c, i % 2 ? T.cap : T.roof, q, y + 1, q + z / 2, y - h.roof, q + z, y + 1); dot(c, night ? T.inset : '#8fc9cf', q + z / 2, y - h.roof * .4, 6) } block(c, T.cap, x - 3, y - 2, w + 6, 5) }
}

/** 집과 가만히 있는 사람을 그린다. still = [{ i, g, slot, q }], look = { hour, pick, night, all }. all 은 걸어오는 사람까지 더한 100명(불빛에 쓴다) */
export function house(c, L, still, { hour, pick, night, all = still }) {
  const T = night ? NIGHT : DAY, full = new Set(all.map((p) => p.g + ':' + p.n)), s = L.s
  c.clearRect(0, 0, L.W, L.H); c.lineCap = c.lineJoin = 'round'
  if (L.wide) sky(c, L, hour, night, T)
  L.homes.forEach((h, n) => { roofs(c, L, T, h, n, night); block(c, T.body, h.x - 4, h.top, h.w + 8, h.bottom - h.top) })
  // 계단실: 층마다 한 번씩 꺾인다. 폰은 좁아서 난간 한 줄로 줄인다
  L.ladders.forEach((l, n) => {
    const w = l.w - 4, x = l.x - w / 2, y = l.top + L.slab; block(c, T.inset, x, y, w, l.bottom - y, 2)
    const steps = [...new Set(L.rooms.filter((r) => r.b === n).flatMap((r) => Array.from({ length: r.rows }, (_, k) => Math.round(r.y + r.slab + (k + 1) * r.rh))))].sort((a, b) => a - b)
    steps.forEach((v, i) => { const u = i ? steps[i - 1] : y; if (!L.wide) { const q = i % 2 ? 2 : w - 2; line(c, T.rail, 1.4, x + q, Math.max(u, v - L.rh) + 2, x + w - q, v - 1); return } const m = 6, d = i % 2 ? 1 : -1; let a = d > 0 ? x + 2 : x + w - 2, b = Math.max(u, v - L.rh) + 2; const g = (w - 4) / m * d, z = (v - b) / m, p = [a, b]; for (let j = 0; j < m; j++) { a += g; p.push(a, b); b += z; p.push(a, b) } line(c, T.rail, 1.8, ...p) })
  })
  for (const r of L.rooms) {
    const y0 = r.y + r.slab; r.off = pick && pick !== r.id
    if (r.id === 'move') { street(c, L, T, r, y0, full, night); continue }
    if (r.id === 'sleep') { r.slots.forEach((p, n) => bed(c, box(L, r, p), full.has('sleep:' + n), night, T)); continue }
    const bays = Math.max(1, Math.round(r.cols / (L.wide ? 3.4 : 5))), edge = (v) => Math.round(v * r.cols / bays), wall = wallOf(r.id, night), deep = mix(HUE[r.id], INK, .3), U = -(r.rh - 3) / s
    for (let k = 0; k < r.rows; k++) {
      const top = y0 + k * r.rh + .75, h = r.rh - 1.5, base = top + h - .75, on = Array.from({ length: bays }, (_, v) => { for (let j = edge(v); j < edge(v + 1); j++) if (full.has(`${r.id}:${k * r.cols + j}`)) return true; return !night })
      // 불 켜진 칸이 이어지면 한 방이 된다. 켜진 방은 둘레까지 빛이 번진다
      for (let v = 0; v < bays;) {
        let e = v; while (e < bays && on[e] === on[v]) e++
        const x = r.x + edge(v) * r.p + .75, w = (edge(e) - edge(v)) * r.p - 1.5
        if (on[v] && night) { const up = k ? 4 : 1, down = k < r.rows - 1 ? 4 : 1; c.globalAlpha = .13; block(c, '#ffd584', x - 5, top - up, w + 10, h + up + down, 5); block(c, '#ffd584', x - 2.5, top - up / 2, w + 5, h + (up + down) / 2, 3); c.globalAlpha = 1; const g = c.createLinearGradient(0, top, 0, top + h); g.addColorStop(0, mix(wall, '#fff3cd', .55)); g.addColorStop(1, wall); block(c, g, x, top, w, h, 1.5) } else block(c, on[v] ? wall : T.inset, x, top, w, h, 1.5)
        block(c, on[v] ? mix(wall, deep, .38) : T.dim, x, base, w, 1.5); v = e
      }
      for (let v = 0; v < bays; v++) {
        const lit = on[v], a0 = edge(v), n = edge(v + 1) - a0, a = lit ? mix(wall, deep, .2) : mix(T.inset, '#7fa9b8', .1), b = lit ? mix(wall, deep, .42) : mix(T.inset, '#7fa9b8', .18)
        c.save(); c.translate(r.x + a0 * r.p, base); c.scale(s, s); c.beginPath(); c.rect(1, U - 1, n * r.p / s - 2, -U + 1); c.clip(); furnish(c, r.id, (v + k * 2 + (r.id.charCodeAt(0) & 1)) % 3, n * r.p / s, U, a, b, lit ? mix(wall, '#ffffff', .5) : a, night, lit); c.restore()
        if (r.id === 'work' || r.id === 'study') for (let j = a0; j < a0 + n; j++) if (!full.has(`${r.id}:${k * r.cols + j}`)) { const p = r.slots[k * r.cols + j]; c.save(); c.translate(p.x, p.y); c.scale(s, s); c.globalAlpha = .6; desk(c, r.id, p.c % 2 ? -1 : 1, b, lit ? '#ffffff' : a, 0); c.restore() }
      }
    }
  }
  seat(c, L, still)
  // 고르지 않은 방은 물러난다
  if (pick) for (const r of L.rooms) if (r.off) { c.globalAlpha = night ? .72 : .78; block(c, night ? T.body : '#ffffff', r.x + .5, r.y + r.slab, r.w - 1, r.id === 'move' ? L.H - r.y - r.slab : r.h - r.slab); c.globalAlpha = 1 }
}
/** 침대. 비면 벽에 가까운 빛깔로 물러나고, 누가 자면 밤의 주인공 */
function bed(c, q, on, night, T) {
  const h = Math.min(q.h, q.w * .85), y = q.y + q.h
  block(c, on ? (night ? '#12303f' : mix(HUE.sleep, '#ffffff', .5)) : T.inset, q.x, q.y, q.w, q.h, 2)
  const wood = on ? (night ? '#456e82' : '#5c81a3') : T.dim; block(c, wood, q.x + q.w * .02, y - h * .66, q.w * .06, h * .66, 1); block(c, wood, q.x + q.w * .04, y - h * .16, q.w * .92, h * .11, 1); block(c, wood, q.x + q.w * .9, y - h * .3, q.w * .06, h * .3, 1)
  if (!on) block(c, T.dim, q.x + q.w * .1, y - h * .34, q.w * .24, h * .16, 1.5)
}
function street(c, L, T, r, y0, full, night) {
  block(c, T.walk, 0, r.y, L.W, r.slab); block(c, T.road, 0, y0, L.W, L.H - y0)
  const y = y0 + r.rh, big = r.rh, z = big / 34; for (let x = L.W * .03; x < L.W; x += big * 1.5) block(c, T.mark, x, L.H - (L.wide ? 4 : 4.5), big * .7, 1.8)
  for (let x = 0; x < 6; x++) block(c, T.mark, L.W * .46 + x * big * .22, y0 + 1, big * .11, L.H - y0 - 2)
  if (L.wide) { bus(c, T, L.W * .24, y - 1, big * .96, night); const ends = L.homes.map((h) => h.x + h.w + 4); [[ends[0] + 9, 1.8], [ends[1] + 9, 1.6], [ends[2] + L.W * .016, 1.7], [L.W * .012, 1.6]].forEach(([x, q]) => tree(c, T, x, r.y, q)); for (const e of ends.slice(0, 2)) lamp(c, T, e + L.W * .021, r.y, 66, -1, night) }
  else { bus(c, T, L.W * .62, y - 1, big * .98, night); lamp(c, T, L.W * .3, y, big + r.slab * .7, 1, night); lamp(c, T, L.W * .95, y, big + r.slab * .7, -1, night); tree(c, T, L.W * .4, y, .95 * z); tree(c, T, L.W * .56, y, .8 * z) }
  if (night) for (let j = 0; j < r.cols; j++) if (full.has('move:' + j) || r.rows > 1 && full.has('move:' + (j + r.cols))) { c.globalAlpha = .3; c.fillStyle = '#ffd584'; c.beginPath(); c.ellipse(r.slots[j].x, y - 1, 9 * L.s, 2.2 * L.s, 0, 0, 7); c.fill(); c.globalAlpha = 1 }
}
/** 자리에 앉힌다. pick 을 주면 다른 묶음은 흐리게 */
export function seat(c, L, list, pick) { for (const p of list) { const k = L.look[p.i]; c.globalAlpha = pick && pick !== p.g ? .24 : 1; p.g === 'sleep' ? sleeper(c, k, p.i, p.q) : person(c, k, p.g, p.slot.x, p.slot.y, L.s, p.slot) } c.globalAlpha = 1 }
/** 넓은 화면의 하늘과 먼 동네. 글이 놓이는 왼쪽 위는 비워 둔다 */
function sky(c, L, h, night, T) {
  const x = L.W * (night ? .8 : .44 + (h - 6) / 13 * .4), y = 84 + (night ? 0 : Math.abs(h - 12.5) * 7), g = L.street
  if (!night) dot(c, h < 8 || h > 16 ? '#f6b04e' : '#f8d35f', x, y, 34)
  else { c.save(); c.beginPath(); c.rect(x - 46, y - 46, 92, 92); c.arc(x + 14, y - 9, 27, 0, 7); c.clip('evenodd'); dot(c, '#ffe7b0', x, y, 31); c.restore(); for (let i = 0; i < 34; i++) { c.globalAlpha = .3 + hash(i + 5) * .5; dot(c, '#ffffff', L.W * (.36 + hash(i) * .64), hash(i + 200) * L.H * .42, .7 + hash(i + 300)) } c.globalAlpha = 1 }
  if (!night) for (const [a, b, z] of [[.41, .2, 1], [.9, .27, .8]]) { const q = L.W * a, w = L.H * b; c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(q, w, 96 * z, 17 * z, 9 * z); c.roundRect(q + 22 * z, w - 13 * z, 48 * z, 26 * z, 13 * z); c.fill() }
  // 뒷산과 먼 집들. 창 몇 개만 켜져 있다
  c.fillStyle = T.far; c.beginPath(); c.moveTo(0, g); c.lineTo(0, g - L.H * .24); c.quadraticCurveTo(L.W * .16, g - L.H * .4, L.W * .34, g - L.H * .3); c.quadraticCurveTo(L.W * .5, g - L.H * .2, L.W * .68, g - L.H * .42); c.quadraticCurveTo(L.W * .84, g - L.H * .58, L.W, g - L.H * .4); c.lineTo(L.W, g); c.fill()
  for (let i = 0, q = -10; q < L.W; i++) { const w = 38 + hash(i + 60) * 46, t = L.H * (.2 + hash(i + 80) * (q < L.W * .36 ? .16 : .3)); block(c, T.far, q, g - t, w, t); if (night) for (let k = 0; k < 9; k++) if (hash(i * 20 + k) > (h > 5 && h < 23 ? .45 : .86)) { c.globalAlpha = .55; block(c, '#ffdf9c', q + 8 + k % 3 * (w - 22) / 2, g - t + 12 + (k / 3 | 0) * 20, 6, 8); c.globalAlpha = 1 } q += w + 4 + hash(i + 90) * 26 }
}
/** 목록에 쓰는 작은 방. 그 방에 있는 사람 둘까지 들어간다 */
export function tile(c, L, id, now, night) {
  const W = 64, H = 52, list = now.map((p, i) => ({ ...p, i })).filter((p) => p.g === id), some = list.length > 0, wall = some ? wallOf(id, night) : night ? '#1a3241' : '#eef4f2', deep = mix(HUE[id], INK, .3), a = mix(wall, some ? deep : '#7fa9b8', .2), b = mix(wall, some ? deep : '#7fa9b8', .4), s = 1.95, base = H - 5
  c.lineCap = c.lineJoin = 'round'; block(c, wall, 0, 0, W, H); block(c, b, 0, base - 1, W, H)
  if (id === 'sleep') { const q = { x: 5, y: 8, w: 54, h: base - 9 }; bed(c, q, some, night, night ? NIGHT : DAY); if (some) sleeper(c, L.look[list[0].i], 5, q); return }
  if (id === 'move') { const T = night ? NIGHT : DAY; block(c, some ? mix(HUE.move, night ? INK : '#ffffff', .5) : wall, 0, 0, W, base); tree(c, T, 55, base, 1.7) } else { c.save(); c.translate(0, base); c.scale(s, s); furnish(c, id, 0, W / s, -(base - 1) / s, a, b, mix(wall, '#ffffff', .5), night, some); c.restore() }
  list.slice(0, 2).forEach((p, n) => person(c, L.look[p.i], id, list.length > 1 ? 19 + n * 25 : 30, base, s, { c: n }))
}
