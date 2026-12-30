import { sky as skyAt, day, sunCurve, light, limit, clockNote, toMs, toLocal, toHash, fromHash, cut, letters, validDate, TEXT_MAX } from './engine.js'
import { PLACES, KOREA } from './places.js'
import { STARS, STAR_NAMES, CONSTELLATIONS } from './data.js'
import { TRAY, spot, inside, covered, drawSky, barColor, planetSeen, planetSize, thick, POSTER, MOON, SUN, FONT } from './draw.js'
import { FORMS, load, drawForm } from './forms.js'

const $ = (id) => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 1000px), (min-width: 640px) and (min-aspect-ratio: 5/4)')
const URL_BASE = 'https://www.brainchild.studio/tools/that-night/', NINE = 21 * 60
const canvas = $('sky'), ctx = canvas.getContext('2d'), range = $('range'), tip = $('tip'), stage = $('stage'), bowl = $('bowl')
const F = ['y', 'm', 'd', 'hh', 'mm'].map($), dirty = new Set(); let typing = 0 // 날짜 칸과, 그중 사용자가 고치는 중인 칸
let slid = 0, state, ms, now, view, scale = 1, pick = null, move = null, playing = false, sun24 = { key: '' }

// ---------- 말 ----------
const pad = (n) => String(n).padStart(2, '0')
const clock = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h < 6 ? '새벽' : h < 12 ? '오전' : h < 13 ? '낮' : h < 18 ? '오후' : h < 21 ? '저녁' : '밤'} ${h % 12 || 12}시${m ? ` ${m}분` : ''}` : `0시${m ? ` ${m}분` : ''}` }
const dateText = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${y}년 ${m}월 ${dd}일` }
const values = (s) => [...s.date.split('-').map(Number), Math.floor(s.min / 60), pad(s.min % 60)], plain = (s) => s.normalize('NFKC').replace(/\D/g, '')
/** 치다 만 값과 오류를 버리고 지금 날짜로 돌아간다 */
const forget = () => { clearTimeout(typing); dirty.clear(); F.forEach((e) => e.removeAttribute('aria-invalid')); $('err').textContent = '' }
const LIGHT = { day: '낮', dusk: '어스름', night: '밤' }
const side = (o) => (o.alt > 75 ? '머리 위' : `${['북', '북동', '동', '남동', '남', '남서', '서', '북서'][Math.round(o.az / 45) % 8]}쪽 하늘`)
const join = (a) => a.reduce((s, v, i) => (i ? `${s}${i === 1 && a.length === 2 ? (has(a[0]) ? '과' : '와') : ','} ${v}` : v), '')
const has = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0 }
const at = (t) => clock(toLocal(t, state.place).min)
const azalt = ([x, y]) => ({ az: (Math.atan2(-x, -y) * 180 / Math.PI + 360) % 360, alt: 90 - 2 * Math.atan(Math.hypot(x, y)) * 180 / Math.PI })

function facts() {
  const t = day(state.date, state.place), max = Math.max(...sun24.alts), min = Math.min(...sun24.alts), out = []
  if (t.sunrise == null && t.sunset == null) out.push(max > 0 ? '이날은 해가 지지 않아요.' : '이날은 해가 뜨지 않아요.')
  else if (t.sunset == null) out.push(`해는 ${at(t.sunrise)}에 떠요. 이날은 해가 지지 않아요.`)
  else if (t.sunrise == null) out.push(`해는 ${at(t.sunset)}에 져요. 이날은 해가 뜨지 않아요.`)
  else out.push(t.sunrise < t.sunset ? `해는 ${at(t.sunrise)}에 떠서 ${at(t.sunset)}에 져요.` : `해는 ${at(t.sunset)}에 지고 ${at(t.sunrise)}에 다시 떠요.`)
  if (min > -12 && (t.sunrise != null || t.sunset != null)) out[0] += ' 밤이 깊어지지 않는 날이에요.'
  const m = now.moon, who = `달은 ${/는 달$/.test(m.name) ? m.name.replace(/달$/, '중이') : m.name + (has(m.name) ? '이' : '')}고, `
  out.push(m.name === '삭' ? '달은 해와 같은 쪽에 있어서 안 보이는 때(삭)예요.' : who + (t.moonrise == null && t.moonset == null ? (m.alt > 0 ? '온종일 떠 있어요.' : '이날은 뜨지 않아요.') : t.moonset == null ? `${at(t.moonrise)}에 떠서 자정을 넘겨요.` : t.moonrise == null ? `${at(t.moonset)}에 지고 이날은 다시 뜨지 않아요.` : t.moonrise < t.moonset ? `${at(t.moonrise)}에 떠서 ${at(t.moonset)}에 져요.` : `${at(t.moonset)}에 지고 ${at(t.moonrise)}에 다시 떠요.`))
  const seen = now.planets.filter((p) => planetSeen(p, now)).map((p) => p.name)
  if (light(now.sun.alt) !== 'day') out.push(seen.length ? `이 시각 맨눈에 보이는 행성은 ${join(seen)}${has(seen.at(-1)) ? '이에요' : '예요'}.` : '이 시각 맨눈에 보이는 행성은 없어요.')
  const note = clockNote(ms, state.place)
  if (note) out.push({ '서머타임': '이때는 서머타임이라 시계가 요즘보다 1시간 빨랐어요.', '옛 표준시': '이때는 옛 표준시라 시계가 요즘보다 30분 늦었어요.', '표준시 이전': '이때는 표준시를 정하기 전이라 시계가 요즘보다 32분쯤 늦었어요.', '옛 표준시와 서머타임': '이때는 옛 표준시에 서머타임이 겹쳐 시계가 요즘보다 30분 빨랐어요.' }[note])
  return out
}

/** 날짜 아래 두 줄. 지금 무엇이 보이는지 */
function brief(nine) {
  const m = now.moon, up = m.alt > 0, seen = now.planets.filter((p) => planetSeen(p, now)).map((p) => p.name), ga = (w) => w + (has(w) ? '이' : '가')
  if (light(now.sun.alt) === 'day') return nine ? '낮이라 별은 자리만 옅게 그렸어요.' : '이날은 밤 9시에도 해가 떠 있어요.'
  return `${!up ? '달은 지평선 아래에 있어요.' : m.name === '삭' ? '달은 안 보이는 때(삭)예요.' : `${ga(m.name)} 떠 있어요.`}\n${seen.length ? (up && m.name !== '삭' ? `${join(seen)}도 보여요.` : `${ga(join(seen))} 보여요.`) : '맨눈에 보이는 행성은 없어요.'}`
}
const THEN = { '서머타임': '서머타임을 쓰던 때예요.', '옛 표준시': '옛 표준시를 쓰던 때예요.', '표준시 이전': '표준시를 정하기 전이에요.', '옛 표준시와 서머타임': '옛 표준시와 서머타임을 쓰던 때예요.' }

// ---------- 누를 수 있는 것 ----------
// at 은 하늘 좌표, r 은 쟁반 그림의 칸으로 잰 반지름
const body = (o, r = () => 0) => ({ at: (s) => { const b = o(s); return [b.x, b.y] }, r })
/** see 는 맨눈에 보이는지. 이름표, 목록, 읽는 글이 모두 이 값을 쓴다 */
function things(s) {
  const out = [], lim = limit(s.sun.alt)
  if (s.sun.alt > -.5) out.push({ id: 'sun', name: '해', see: true, ...body((k) => k.sun, () => view.t.R * SUN) })
  if (s.moon.alt > 0) out.push({ id: 'moon', name: s.moon.name === '삭' ? '달(삭)' : s.moon.name, see: s.moon.name !== '삭', ...body((k) => k.moon, () => view.t.R * MOON) })
  s.planets.forEach((p, i) => { const see = planetSeen(p, s); if (p.alt > 0 && (see || s.sun.alt > -4)) out.push({ id: 'p' + i, name: p.name, see, ...body((k) => k.planets[i], (k, q) => planetSize(k.planets[i], q)) }) })
  for (const [i, name] of Object.entries(STAR_NAMES)) if (Math.hypot(s.stars[2 * i], s.stars[2 * i + 1]) < .985 && STARS[i][2] < Math.max(lim, 3.4)) out.push({ id: 's' + i, name, see: STARS[i][2] <= lim, at: (k) => [k.stars[2 * i], k.stars[2 * i + 1]] })
  s.cons.forEach((q, i) => { if (CONSTELLATIONS[i].rank < 3 && Math.hypot(...q.at) < .9) out.push({ id: 'c' + i, name: CONSTELLATIONS[i].name, see: lim >= 3, con: i, spot: (k) => k.cons[i].at }) })
  return out
}
const where = (o) => (o.at ?? o.spot)(now), size = (o) => o.r?.(now, thick(view.t, view.u)) ?? 0
function select(o, scroll) {
  pick = o && pick?.id !== o.id ? o : null; paint(); list()
  if (pick) {
    say(tip.textContent)
    if (scroll && $('play').getBoundingClientRect().bottom < innerHeight * .75) $('play').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' })
  }
}
stage.addEventListener('click', (e) => {
  // 누른 자리와 그려진 자리를 같은 화면 px 로 견준다
  const b = canvas.getBoundingClientRect(), { t, u } = view, X = (e.clientX - b.left) / u + t.box[0], Y = (e.clientY - b.top) / u + t.box[1]; if (tip.contains(e.target)) return
  if (!inside(t, X, Y)) return pick && select(null)
  const all = things(now), near = all.filter((o) => o.at).map((o) => { const [a, c] = spot(t, ...o.at(now)); return [(Math.hypot(a - X, c - Y) - size(o)) * u, o] }).sort((a, c) => a[0] - c[0])[0]
  if (near && near[0] < 20) return select(near[1])
  // 별자리는 선까지의 거리로 고른다
  let best = [34, null]
  for (const o of all) if (o.con != null) for (const l of now.cons[o.con].lines) for (let i = 1; i < l.length; i++) {
    if (Math.max(Math.hypot(...l[i - 1]), Math.hypot(...l[i])) > 1.2) continue
    const p = spot(t, ...l[i - 1]), q = spot(t, ...l[i]), dx = q[0] - p[0], dy = q[1] - p[1], k = Math.max(0, Math.min(1, ((X - p[0]) * dx + (Y - p[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(p[0] + dx * k - X, p[1] + dy * k - Y) * u; if (d < best[0]) best = [d, o]
  }
  if (best[1] || pick) select(best[1])
})
tip.addEventListener('click', () => select(null))
addEventListener('keydown', (e) => { if (e.key === 'Escape' && pick) select(null) })

// ---------- 이름표 ----------
// 달과 해, 보이는 행성만 늘 이름을 단다. 자리는 아래, 위, 오른쪽, 왼쪽, 비낀 위아래 가운데 아무것도 안 덮는 곳. 없으면 안 단다. 별과 별자리는 눌렀을 때만 이름이 나온다
const tags = new Map(), hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]
function tag(name) {
  let g = tags.get(name); if (g) return g
  const el = document.createElement('b'); el.textContent = name; $('tags').append(el); g = { el, w: el.offsetWidth, h: el.offsetHeight, spot: 0, shown: true }; tags.set(name, g); return g
}
function placeTags(avoid) {
  const { t, u } = view, at = (o) => { const [x, y] = spot(t, ...where(o)); return [x * u, y * u, size(o) * u] }
  const all = things(now).filter((o) => o.see && /^(sun|moon|p)/.test(o.id)), balls = all.map(at), used = new Set(), taken = [...t.people.map((p) => p.map((v) => v * u)), ...(avoid ? [avoid] : [])]
  all.forEach((o, i) => {
    const g = tag(o.name), [x, y, r] = balls[i], a = r + 3; used.add(o.name)
    const box = (k) => { const [l, p] = [[x - g.w / 2, y + a], [x - g.w / 2, y - a - g.h], [x + a + 2, y - g.h / 2], [x - a - 2 - g.w, y - g.h / 2], [x - g.w * .85, y - a - g.h], [x - g.w * .85, y + a], [x - g.w * .15, y - a - g.h], [x - g.w * .15, y + a]][k]; return [l, p, l + g.w, p + g.h] }
    const free = (b) => !taken.some((q) => hit(b, q)) && !balls.some(([p, q, s], j) => j !== i && hit(b, [p - s - 1, q - s - 1, p + s + 1, q + s + 1])) && [[0, 1], [2, 1], [0, 3], [2, 3]].every(([p, q]) => inside(t, b[p] / u, b[q] / u, .975))
    const k = pick?.id === o.id ? -1 : [g.spot, 0, 1, 2, 3, 4, 5, 6, 7].find((n) => free(box(n))) ?? -1; if (g.shown !== k >= 0) { g.shown = k >= 0; g.el.hidden = !g.shown }
    if (k >= 0) { const b = box(k); g.spot = k; taken.push(b); g.el.style.transform = `translate(${b[0].toFixed(1)}px, ${b[1].toFixed(1)}px)` }
  })
  for (const [name, g] of tags) if (!used.has(name) && g.shown) { g.shown = false; g.el.hidden = true }
}
function placeTip() {
  if (pick) pick = things(now).find((o) => o.id === pick.id) ?? null
  tip.hidden = !pick; if (!pick) return null
  const p = where(pick), o = azalt(p), { t, u, oy, left, right } = view, [X, Y] = spot(t, ...p), x = X * u, y = Y * u + oy
  tip.replaceChildren(Object.assign(document.createElement('b'), { textContent: pick.name }), !pick.see ? `${side(o)}, ${pick.id === 'moon' ? '해와 같은 쪽이라' : '밝아서'} 눈에는 안 보여요` : covered(t, bowl, X, Y) ? `${side(o)}, 앉은 사람에 가렸어요` : `${side(o)}, 높이 ${Math.round(Math.max(0, o.alt))}도`)
  const W = tip.offsetWidth, H = tip.offsetHeight, r = size(pick) * u
  let l, q
  if (pick.con != null) { // 별자리 그림을 덮지 않게 위나 아래에
    const ys = now.cons[pick.con].lines.flat().filter((v) => Math.hypot(...v) < 1.1).map((v) => spot(t, ...v)[1] * u + oy), top = Math.min(...ys), low = Math.max(...ys); l = x - W / 2; q = top - H - 12 > (t.box[1] + 14) * u + oy ? top - H - 12 : low + 12
  } else { const gap = r + 14, over = x + gap + W > right - 8; l = over && x - gap - W > left + 8 ? x - gap - W : x + gap; q = y - H / 2; if (over && l > x) { l = x - W / 2; q = y - r - H - 14 } }
  l = Math.round(Math.max(left + 8, Math.min(right - W - 8, l))); q = Math.round(Math.max(8 + oy, q)); tip.style.transform = `translate(${l}px, ${q}px)`
  return [l - 2, q - oy - 2, l + W + 2, q - oy + H + 2]
}

// ---------- 그리기 ----------
function fit() {
  const s = stage.getBoundingClientRect(), p = $('play').getBoundingClientRect(), t = wide.matches ? TRAY.wide : TRAY.phone, u = s.width / t.size[0]; if (!u) return
  const oy = wide.matches ? 0 : -34 * u, [x, y, w, h] = t.box, was = view; view = { t, u, oy, w: w * u, h: h * u, left: p.left - s.left, right: p.right - s.left }
  Object.assign(canvas.style, { left: x * u + 'px', top: y * u + oy + 'px', width: w * u + 'px', height: h * u + 'px' })
  if (was?.t !== t || was.u !== u) { tags.clear(); $('tags').replaceChildren(...t.rim.map(([a, b], i) => { const e = document.createElement('i'); e.textContent = '북동남서'[i]; e.style.left = a * u + 'px'; e.style.top = b * u + 'px'; return e })) }
  scale = 0; paint()
}
let night = ''
function paint() {
  if (!view) return
  // 움직이는 동안은 픽셀을 덜 써서 가볍게, 멈추면 또렷하게
  const { t, u, w, h } = view, moving = playing || move || slid, s = Math.min(devicePixelRatio || 1, 3, Math.sqrt((moving ? 7e5 : 4e6) / (w * h)))
  if (s !== scale) { scale = s; canvas.width = Math.round(w * s); canvas.height = Math.round(h * s) }
  now = skyAt(ms, state.place); const k = u * scale; ctx.setTransform(k, 0, 0, k, -t.box[0] * k, -t.box[1] * k); drawSky(ctx, t, now, { s: u, res: k, pick })
  const sky = barColor(now.sun.alt); if (sky !== night) { night = sky; $('tags').style.setProperty('--sky', sky); $('tags').classList.toggle('day', now.sun.alt > -2) }
  placeTags(placeTip())
}
/** 숫자 길이에 칸 너비와 밑줄을 맞춘다 */
const long = (e) => { const v = e.value || '0'; if (e.parentNode.dataset.v !== v) e.parentNode.dataset.v = v }
/** 날짜 칸, 시간 막대, 알림 줄. 움직이는 동안에도 부른다 */
function labels() {
  const v = values(move?.goal ?? state), w = values(state)
  // 치고 있는 칸은 건드리지 않는다. 커서만 놓인 칸은 흐르는 값이 아니라 끝 값을 보인다
  F.forEach((e, i) => { if (!dirty.has(i)) { if (document.activeElement !== e) e.value = w[i]; else if (+e.value !== +v[i]) e.value = v[i] } long(e) })
  $('place').value = state.place; range.value = state.min; range.setAttribute('aria-valuetext', `${clock(state.min)}, ${LIGHT[light(now.sun.alt)]}`); const city = PLACES[state.place][0]; if ($('city').textContent !== city) { $('city').textContent = city; $('spot').dataset.n = city.length }
  const key = state.date + state.place
  if (sun24.key !== key) { const alts = sunCurve(state.date, state.place, 64); sun24 = { key, alts }; $('track').style.background = `linear-gradient(90deg, ${alts.map((a, i) => `${barColor(a)} calc(13px + (100% - 26px) * ${i / 64})`).join()})` }
  const bright = light(now.sun.alt) === 'day', nine = bright && light(skyAt(toMs(state.date, NINE, state.place), state.place).sun.alt) !== 'day'
  const note = THEN[clockNote(ms, state.place)], text = brief(nine) + (note ? `\n${note}` : ''); if ($('brief').textContent !== text) $('brief').textContent = text
  $('nine').hidden = !nine
}
const inSight = (o) => o.see && (o.con == null || CONSTELLATIONS[o.con].rank === 1)
let listed = null
function list() {
  const show = things(now).filter(inSight), box = $('up'), key = show.map((o) => o.id + o.name + (pick?.id === o.id)).join(); if (key === listed) return
  listed = key; const had = box.contains(document.activeElement) && document.activeElement.dataset.id
  box.replaceChildren(...show.map((o) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = o.id; b.textContent = o.name; b.setAttribute('aria-pressed', String(pick?.id === o.id)); b.onclick = () => select(o, true); return b }))
  if (!show.length) box.append(Object.assign(document.createElement('p'), { textContent: '이 시각에는 눈에 띄는 것이 없어요.' }))
  if (had) box.querySelector(`[data-id="${had}"]`)?.focus({ preventScroll: true })
}
/** 멈춘 뒤에 한 번. 글, 목록, 링크, 미리 보기 */
let later = 0
const tellFacts = () => { const f = facts(); $('facts').replaceChildren(...f.map((t) => Object.assign(document.createElement('li'), { textContent: t }))); list(); return f }
function settle(speak = true) {
  labels(); const f = tellFacts()
  const line = $('line'); line.textContent = state.text; line.hidden = !state.text
  const names = things(now).filter(inSight).map((o) => `${o.name} ${side(azalt(where(o)))}`)
  $('desc').textContent = `${dateText(state.date)} ${clock(state.min)}, ${PLACES[state.place][0]}의 ${LIGHT[light(now.sun.alt)]} 하늘이에요. ${f.join(' ')} ${names.length ? `보이는 것: ${names.join(', ')}.` : ''}`
  if (speak) say(`${dateText(state.date)} ${clock(state.min)}, ${PLACES[state.place][0]}, ${LIGHT[light(now.sun.alt)]} 하늘`)
  clearTimeout(later); later = setTimeout(preview, 120)
}
const say = (t) => { $('live').textContent = t }
const save = () => { const h = toHash(state); if (location.hash !== h) try { history.replaceState(null, '', h) } catch {} }

// ---------- 시간 움직이기 ----------
let raf = 0
const stop = () => { cancelAnimationFrame(raf); raf = 0; move = null }
/** from 에서 to(ms) 까지 흐른다. 밖에서는 끝 시각이 state 에 이미 들어 있다 */
function glide(from, to, took, then) {
  stop(); const goal = { ...state }
  if (still.matches || document.hidden || took <= 0) { ms = to; paint(); labels(); then?.(); return }
  let t0 = null; move = { goal, end() { stop(); state = goal; ms = to; paint(); labels(); then?.() } }
  const step = (t) => {
    t0 ??= t; const k = Math.min(1, (t - t0) / took), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2
    if (k >= 1) return move.end()
    ms = from + (to - from) * e; const l = toLocal(ms, goal.place); state = { ...goal, min: l.min }; paint(); labels(); raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
/** 새 날짜나 장소로. 두 시간 앞에서 흘러 들어온다 */
function go(next, { hash = true, took = 1100 } = {}) {
  forget(); if ($('said').textContent === FIX) tell('')
  play(false); if (move) move.end(); const was = state, first = !was; state = { ...was, ...next }
  if (!first && was.date === state.date && was.min === state.min && was.place === state.place) return settle(false)
  const to = toMs(state.date, state.min, state.place), back = first || to > ms ? -1 : 1
  glide(to + back * 72e5, to, took, () => { settle(!first); if (hash) save() })
}
let last = 0
function play(on) {
  if (on === playing) return
  if (on) { forget(); if (move) move.end() } playing = on; $('go').classList.toggle('on', on); $('go').setAttribute('aria-label', on ? '멈춤' : '재생')
  if (!on) { stop(); paint(); settle(false); save(); return }
  last = 0; let told = 0; const step = (t) => {
    if (!playing) return
    if (last) { ms += Math.min(150, t - last) * 1300; const l = toLocal(ms, state.place); if (!validDate(l.date)) return play(false); state = { ...state, ...l }; paint(); labels(); if (t - told > 1000) { told = t; tellFacts() } } // 1초에 약 22분
    last = t; raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
$('go').onclick = () => play(!playing)
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (move) move.end(); play(false) })

const slide = (min) => { play(false); forget(); if (move) move.end(); state = { ...state, min }; ms = toMs(state.date, min, state.place); clearTimeout(slid); slid = setTimeout(() => { slid = 0; paint(); settle(false); save() }, 220); paint(); labels() }
range.addEventListener('input', () => slide(+range.value))
range.addEventListener('keydown', (e) => {
  const d = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, PageUp: 60, PageDown: -60 }[e.key]
  if (d) { e.preventDefault(); slide(Math.max(0, Math.min(1439, state.min + d))) }
})
$('nine').onclick = () => { go({ min: NINE }); range.focus({ preventScroll: true }) }

// ---------- 날짜, 시각, 장소 ----------
function read(final) {
  // 사용자가 고친 칸만 화면에서 읽고, 나머지는 끝 값에서 가져온다
  const from = values(move?.goal ?? state), v = F.map((e, i) => (dirty.has(i) ? plain(e.value) : String(from[i]))), n = v.map(Number), okNum = v.map((s) => /^\d+$/.test(s)), bad = []
  if (!okNum[0] || v[0].length !== 4) bad.push([0, '년은 네 자리 숫자로 적어 주세요.'])
  else if (n[0] < 1900 || n[0] > 2100) bad.push([0, '1900년부터 2100년까지 볼 수 있어요.'])
  if (!okNum[1] || n[1] < 1 || n[1] > 12) bad.push([1, '월은 1부터 12까지 적어 주세요.'])
  if (!okNum[2] || n[2] < 1 || n[2] > 31) bad.push([2, '일은 1부터 31까지 적어 주세요.'])
  const date = `${v[0]}-${pad(n[1])}-${pad(n[2])}`; if (!bad.length && !validDate(date)) bad.push([2, `${n[0]}년 ${n[1]}월에는 ${n[2]}일이 없어요.`])
  if (!okNum[3] || n[3] > 23) bad.push([3, '시는 0부터 23까지 적어 주세요. 자정은 0시예요.'])
  if (!okNum[4] || n[4] > 59) bad.push([4, '분은 0부터 59까지 적어 주세요.'])
  if (bad.length && !final) return false
  F.forEach((e, i) => (bad.some((b) => b[0] === i) ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid'))); $('err').textContent = bad[0]?.[1] ?? ''
  if (bad.length) return false
  go({ date, min: n[3] * 60 + n[4] }); return true
}
/** 치다 만 날짜를 마저 읽는다. 틀린 날짜가 남아 있으면 그 칸으로 데려가고 false */
function ready() {
  play(false); clearTimeout(typing); if (dirty.size && !read(true)) { F.find((e) => e.hasAttribute('aria-invalid'))?.focus(); return false }
  if (move) move.end(); return true
}
F.forEach((e, i) => {
  // 칸에 들어오면 통째로 고른다. 웹킷은 누른 손을 떼며 고른 것을 풀어서, 풀린 채 처음 친 글자는 옛 값에 끼어든 것으로 보고 갈아치운다.
  // 칸이 다 찼는데 더 칠 때도 같다. maxlength 를 쓰면 그 글자가 아예 안 들어와서 길이는 여기서 자른다
  const max = i ? 2 : 4; let fresh = false, tapped = false, was = ''
  e.addEventListener('focus', () => { play(false); if (move) move.end(); fresh = true; tapped = false; e.select() })
  e.addEventListener('click', () => { if (tapped) fresh = false; else if (fresh && e.selectionStart === e.selectionEnd) e.setSelectionRange(0, e.value.length); tapped = true })
  e.addEventListener('beforeinput', () => { was = e.value })
  const typed = (k) => {
    if (k.isComposing) return
    const v = e.value, at = e.selectionStart, grew = v.length - was.length, slipped = grew > 0 && v.slice(0, at - grew) + v.slice(at) === was
    const t = plain(slipped && (fresh || v.length > max) ? v.slice(at - grew, at) : v).slice(0, max); if (t !== v) { e.value = t; e.setSelectionRange(t.length, t.length) }
    fresh = false; dirty.add(i); if (move) move.end(); long(e); clearTimeout(typing); typing = setTimeout(() => read(false), 700)
  }
  e.addEventListener('input', typed); e.addEventListener('compositionend', () => typed({}))
  e.addEventListener('blur', () => { clearTimeout(typing); if (dirty.size) read(true); if (i === 4 && !dirty.has(4)) e.value = values(move?.goal ?? state)[4] })
  e.addEventListener('keydown', (k) => {
    if (k.key === 'Enter' && !k.isComposing) { k.preventDefault(); clearTimeout(typing); read(true); return }
    if (/^(Arrow(Left|Right)|Home|End)$/.test(k.key)) fresh = false
    const d = { ArrowUp: 1, ArrowDown: -1 }[k.key]; if (!d) return
    k.preventDefault(); fresh = false; const [lo, hi] = [[1900, 2100], [1, 12], [1, 31], [0, 23], [0, 59]][i]; let v = (+e.value || 0) + d; v = i ? (v > hi ? lo : v < lo ? hi : v) : Math.max(lo, Math.min(hi, v)); e.value = i === 4 ? pad(v) : v; dirty.add(i); if (move) move.end(); long(e); clearTimeout(typing); typing = setTimeout(() => read(true), 350)
  })
})
$('when').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(typing); read(true) })
const group = (label, keys) => { const g = document.createElement('optgroup'); g.label = label; for (const k of keys) g.append(new Option(PLACES[k][0], k)); return g }
$('place').append(group('국내', KOREA), group('해외', Object.keys(PLACES).filter((k) => !KOREA.includes(k))))
$('place').onchange = (e) => go({ place: e.target.value })

// ---------- 그림 ----------
const kind = () => document.querySelector('[name=kind]:checked').value, form = () => document.querySelector('[name=form]:checked').value
const words = () => ({ text: state.text, date: dateText(state.date), where: `${clock(state.min)}, ${PLACES[state.place][0]}`, img: null })
/** 캔버스 글꼴은 쓸 글자를 알려 주고 기다려야 온다 */
const fonts = (w) => Promise.all([`700 60px ${FONT}`, `500 36px ${FONT}`].map((f) => document.fonts.load(f, w.text + w.date + w.where))).catch(() => {})
let turn = 0, close = false, shown = null
const busy = new Set(), lock = (why, on) => { busy[on ? 'add' : 'delete'](why); $('save').disabled = busy.size > 0 }
/** 미리 보기는 그 구역이 가까워져야 그린다. 배경은 고른 것만 받고, 받는 동안에는 저장을 막아 화면과 다른 형태가 저장되지 않게 한다 */
async function preview() {
  $('shot').hidden = true; if (!close) return
  const my = ++turn, w = words(), f = form(), k = kind(), wait = setTimeout(() => { if (my === turn) $('view').setAttribute('aria-busy', 'true') }, 120); lock('배경', true)
  try { [w.img] = await Promise.all([load(f, k), fonts(w)]) } catch { if (my === turn) back(f); return } finally { clearTimeout(wait); if (my === turn) { $('view').removeAttribute('aria-busy'); lock('배경', false) } }
  if (my !== turn) return
  if (!move && !playing) { drawForm($('preview'), f, k, now, { ...w, scale: 680 / 1080 }); shown = [f, k] }
  load(f, k === 'phone' ? 'insta' : 'phone').catch(() => {}) // 다른 크기도 미리
}
/** 배경을 못 받으면 마지막에 보여 준 형태와 크기로 돌아간다 */
function back(f) {
  if (!shown) return note('그림을 받지 못했어요. 페이지를 새로 열어 주세요.')
  const on = document.activeElement, [a, b] = [`[name=form][value=${shown[0]}]`, `[name=kind][value=${shown[1]}]`].map((q) => document.querySelector(q)); a.checked = b.checked = true
  if (on.name === 'form') a.focus({ preventScroll: true }); else if (on.name === 'kind') b.focus({ preventScroll: true })
  note(`${FORMS[f].name} 그림을 받지 못해 전에 보던 그림으로 돌아왔어요. 잠시 뒤 다시 골라 주세요.`); preview()
}
const note = (t) => { $('shape-said').textContent = t }
new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); close = true; document.querySelector('.keep').classList.add('near'); preview() } }, { rootMargin: '300px' }).observe($('view'))
/** 누른 순간의 날짜, 글, 형태, 크기로 그린다 */
async function picture() {
  const w = words(), cv = document.createElement('canvas'), s = skyAt(ms, state.place), f = form(), k = kind(), name = `그날밤하늘-${state.date}-${f === 'tray' ? '' : FORMS[f].name.replace(' ', '') + '-'}${POSTER[k].join('x')}.png`
  ;[w.img] = await Promise.all([load(f, k), fonts(w)]); drawForm(cv, f, k, s, w)
  const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png')); if (!blob) throw Error('그림 없음')
  return new File([blob], name, { type: 'image/png' })
}
const input = $('text'), tell = (t) => { $('said').textContent = t }, FIX = '날짜와 시각을 먼저 고쳐 주세요.'
let ime = false
const word = () => {
  let v = input.value; if (!ime && letters(v).length > TEXT_MAX) input.value = v = letters(v).slice(0, TEXT_MAX).join('')
  $('count').textContent = `${Math.min(TEXT_MAX, letters(v).length)}/${TEXT_MAX}`; if (move) move.end(); state = { ...state, text: cut(v) }; clearTimeout(later); later = setTimeout(preview, 200)
}
input.addEventListener('compositionstart', () => { ime = true }); input.addEventListener('compositionend', () => { ime = false; word() })
input.addEventListener('input', word)
const commit = () => { ime = false; word(); $('line').textContent = state.text; $('line').hidden = !state.text; save() }
input.addEventListener('change', commit); input.addEventListener('blur', () => { if ($('line').textContent !== cut(input.value)) commit() })
input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) input.blur() })
document.querySelectorAll('[name=kind], [name=form]').forEach((e) => { e.onchange = () => { note(''); play(false); if (move) move.end(); clearTimeout(later); preview() } })
$('toKeep').onclick = () => { $('keep-h').focus({ preventScroll: true }); document.querySelector('.keep').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }) }
$('save').onclick = async (e) => {
  const b = e.currentTarget; if (b.disabled) return; if (!ready()) return tell(FIX)
  lock('저장', true); tell('그림을 만들고 있어요.')
  try {
    const f = await picture(), touch = matchMedia('(pointer: coarse)').matches
    // 폰은 공유 창에서 사진첩에 저장할 수 있다. 안 되면 내려받고, 그림을 띄워 길게 눌러 저장하게 한다
    const how = touch && navigator.canShare?.({ files: [f] }) ? await navigator.share({ files: [f] }).then(() => 'sent', (x) => (x.name === 'AbortError' ? 'closed' : 'no')) : 'no'
    if (how === 'no') {
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4)
      if (touch) { const r = new FileReader(); await new Promise((ok) => { r.onload = r.onerror = ok; r.readAsDataURL(f) }); clearTimeout(later); $('shot').src = r.result; $('shot').hidden = false }
    }
    tell(how === 'sent' ? '고른 곳으로 그림을 넘겼어요.' : how === 'closed' ? '저장하지 않고 창을 닫았어요.' : touch ? '내려받기를 시작했어요. 안 받아지면 아래 그림을 길게 눌러 저장해 주세요.' : '그림 내려받기를 시작했어요.')
  } catch { tell('그림을 만들지 못했어요. 「그림으로 저장」을 다시 눌러 주세요.') }
  lock('저장', false); b.focus({ preventScroll: true })
}
const link = () => (ready() ? URL_BASE + toHash(state) : null)
$('copy').onclick = async () => {
  const u = link(); $('url').hidden = true; if (!u) return tell(FIX)
  try { await navigator.clipboard.writeText(u); tell(state.text ? '링크를 복사했어요. 적은 글도 함께 들어 있어요.' : '링크를 복사했어요.') } catch { const e = $('url'); e.value = u; e.hidden = false; e.focus(); e.select(); tell('복사가 막혀 있어요. 아래 링크를 길게 눌러 복사해 주세요.') }
}
$('send').hidden = !navigator.share
$('send').onclick = async () => { const u = link(), w = words(); if (!u) return tell(FIX); try { await navigator.share({ title: '그날 밤하늘', text: w.text || `${w.date} ${w.where}`, url: u }) } catch (e) { if (e.name !== 'AbortError') tell('보내기를 열지 못했어요. 「링크 복사」를 써 주세요.') } }

// ---------- 열기 ----------
const tonight = () => ({ date: toLocal(Date.now(), 'seoul').date, min: NINE, place: 'seoul', text: '' })
function open(first) {
  const from = fromHash(location.hash), broken = !from && location.hash.length > 1, next = from ?? tonight()
  forget(); if (!first) go(next, { hash: !broken })
  $('err').textContent = broken ? '링크를 읽지 못해 오늘 밤 서울로 열었어요.' : ''
  if (broken) try { history.replaceState(null, '', location.pathname) } catch {}
  input.value = next.text; $('count').textContent = `${letters(next.text).length}/${TEXT_MAX}`; $('line').textContent = next.text; $('line').hidden = !next.text; pick = null
  if (!first) return
  state = next; const to = toMs(state.date, state.min, state.place), t = day(state.date, state.place), dusk = !from && t.sunset && t.sunset < to ? t.sunset : to - 72e5
  ms = still.matches ? to : dusk; now = skyAt(ms, state.place); fit(); labels(); glide(ms, to, from ? 1600 : 3200, () => settle(false))
}
addEventListener('hashchange', () => open(false))
open(true)
new ResizeObserver(fit).observe(stage); new ResizeObserver(fit).observe($('play')); wide.addEventListener('change', fit); document.fonts.ready.then(fit)
// 쟁반 그림이 온 뒤에 하늘까지 함께 나타낸다. 그림이 안 오면 둥근 하늘만 보인다
bowl.decode().catch(() => stage.classList.toggle('bare', !bowl.naturalWidth)).then(() => stage.classList.add('on'))
