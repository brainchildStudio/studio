import { open } from './town.js'
import { spoon } from './spoon.js'
import { tags } from './tags.js'
const $ = (q) => document.querySelector(q), won = (n) => n.toLocaleString('ko-KR'), clock = (i) => { const m = 660 + i * 10; return `${Math.floor(m / 60)}시${m % 60 ? ` ${m % 60}분` : ''}` }
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => t * t * (3 - 2 * t)
const data = await (await fetch('data.json', { credentials: 'same-origin' })).json(), P = data.places, LAST = 20, MAX = Math.max(...P.flatMap((p) => p.t)), sum = Array.from({ length: LAST + 1 }, (_, i) => P.reduce((s, p) => s + p.t[i], 0)), full = P.map((p) => p.t.map((c) => Math.pow(c / MAX, 0.85)))
let slot = 8, time = 8, goal = 8, pick = P.findIndex((p) => p.name === '곰국시집')
const map = $('#map'), rail = $('#rail'), list = $('#list select'), input = $('#time')

/* 글과 단추 */
$('#bars').innerHTML = sum.map((v, i) => `<li style="left:${i * 5}%;height:${v / Math.max(...sum) * 100}%"></li>`).join(''); $('#ticks').innerHTML = [0, 6, 12, 18].map((i) => `<li style="left:${i * 5}%">${clock(i)}</li>`).join('')
list.innerHTML = [...P.keys()].sort((a, b) => P[a].name.localeCompare(P[b].name, 'ko')).map((i) => `<option value="${i}">${P[i].name}</option>`).join('')
const bill = (print) => { const p = P[pick], h = $('#bill h2'); h.firstChild.textContent = p.name; h.style.fontSize = ''; for (let s = parseFloat(getComputedStyle(h).fontSize); h.scrollWidth > h.clientWidth && s > 13; ) h.style.fontSize = (s -= 0.5) + 'px'
  $('#bill .kind').textContent = [p.kind, p.open === false && '폐업', p.corp && '법인 이름으로 적힌 곳'].filter(Boolean).join(', '); $('#bill .addr span').textContent = p.a; $('#count').textContent = `${won(p.t[slot])}건`
  $('#bill dl').innerHTML = [[clock(slot), `${won(p.t[slot])}건`, ' class="hot"'], ['간 횟수', `${won(p.n)}번`, ''], ['점심 1인 금액', `${won(p.per)}원`, '']].map(([a, b, c]) => `<div${c}><dt>${a}</dt><dd>${b}</dd></div>`).join(''); list.value = pick
  if (print && !calm.matches) $('#bill .in').animate([{ transform: `translateY(${root.classList.contains('wide') ? -22 : 16}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' }) }
const now = () => { $('#now b').textContent = clock(slot); $('#now span').textContent = `업무추진비 결제 ${won(sum[slot])}건`; [...$('#bars').children].forEach((e, i) => e.classList.toggle('on', i === slot)); input.value = slot; input.setAttribute('aria-valuetext', `${clock(slot)}, 결제 ${won(sum[slot])}건`); $('#town').setAttribute('aria-label', `시청 앞 식당 ${P.length}곳. ${clock(slot)}에 결제가 많은 곳일수록 그릇이 가득 차 있어요`) }

/* 화면 틀. 폰은 지도를 옮겨 가며 보고, 가로는 60곳이 한눈에 든다 */
const WIDE = { az: 50, el: 50, rect: [-556, 328, -292, 282], focal: 4200, glint: [-60, -40], stick: [1.5, 0.62, 128] }, TALL = { az: -10, el: 50, rect: [-262, 352, -492, 345], focal: 1985, glint: [62, 60], stick: [1.0, 0.62, 118] }
let town, tag, lay, W, H, dpr, home, least, most, view = null, wide, railBox, spoonAt = [0, 0], dead = false, long = false, roll = null; const flap = $('#flap'), items = $('#items')
const uvOf = ([x, y]) => town.F.uv(x, -y), xyOf = (u, v) => { const [x, z] = town.F.xz(u, v); return [x, -z] }, tilt = () => Math.sin(lay.el * Math.PI / 180), head = $('header'), slip = $('#slip'), paper = $('#desk')
/** 지도는 화면 전체다. over 는 식판을 두기 시작하는 높이, under 는 아래 종이(폰은 영수증, 가로는 시각 종이)가 가리는 높이. 폰 영수증은 접힌 높이가 shut, 펼치면 span 만큼 길어지고, 움직이는 동안 low 가 rest 로 따라간다 */
let low = 0, shut = 0, span = 0, rest = 0; const over = () => wide ? 36 : head.offsetTop - 8, under = () => low
/** 이름표와 젓가락이 피할 종이 네모들 */
const papers = () => (wide ? [$('#bill'), paper] : [head]).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] })
const bound = () => { const [u0, u1, v0, v1] = lay.rect, e = lay.el * Math.PI / 180, far = lay.focal / view.s, span = (px, s) => { const a = Math.atan(px / lay.focal); return far * Math.sin(a) / Math.sin(e + a * s) }, hw = W / 2 / view.s, up = span(H / 2 - over(), -1), dn = span(H / 2 - under(), 1), m = wide ? 44 : 6, fit = (v, a, b) => a > b ? (a + b) / 2 : clamp(v, a, b); view.u = fit(view.u, u0 + hw - m, u1 - hw + m); view.v = fit(view.v, v0 + dn - m, v1 - up + (wide ? m : -4)) }
const aim = () => { bound(); town.look(...xyOf(view.u, view.v), view.s) }
const roomy = () => innerWidth > innerHeight * 1.1 && innerWidth >= 700
/** 숟가락과 막대의 자리. 지도 없이도 그릴 수 있어 처음에는 이것부터 그린다 */
function desk() { const big = roomy(), r = rail.getBoundingClientRect(), a = big ? 36 : 30, b = big ? 24 : 21, sw = r.right + 40, sh = 84; railBox = r; spoon($('#spoon'), sw, sh, dpr, sw - a * 1.6, a, b); spoonAt = [sw - a * 1.6, (big ? 56 : 45) - sh / 2]; slide() }
function layout(first) {
  const w = innerWidth, h = innerHeight, turn = w > h * 1.1; dpr = Math.min(2, devicePixelRatio || 1); root.classList.toggle('wide', roomy()); unfold(false); bill(); roll = null; long &&= !roomy(); flap.setAttribute('aria-expanded', long); hold(0); shut = h - (roomy() ? paper : slip).getBoundingClientRect().top; span = roomy() ? 0 : items.scrollHeight - items.clientHeight; rest = shut + (long ? span : 0); hold(+long)
  const box = map.getBoundingClientRect(); W = box.width; H = box.height; if (!town || turn !== wide) { wide = turn; lay = { ...(wide ? WIDE : TALL) }; if (town) { tag.dispose(); town.dispose(); for (const id of ['town', 'steam']) { const c = $('#' + id), n = c.cloneNode(); c.replaceWith(n) } } town = open($('#town'), $('#steam'), data, lay); tag = tags($('#tags'), town, data); view = null }
  town.size(W, H, dpr)
  const [u0, u1, v0, v1] = lay.rect, all = Math.min(W / (u1 - u0 + (wide ? 105 : -8)), (H - over() - shut) / (v1 - v0 + 26) / tilt()); least = wide ? all : Math.max(all, W / (u1 - u0 + 20)); most = Math.max(4.4, all * 3)
  const s = wide ? all : Math.max(H / 604, least); /* 폰은 식판이 화면 위 끝에서 아래 끝까지 꽉 차게 열어 상이 보이지 않는다 */ /* 카메라까지의 거리를 늘 같게 두어 화면 크기가 달라도 같은 그림이 된다(정지 그림과 겹치도록) */ lay.focal = s * (wide ? 2885 : 1551); home = wide ? { u: (u0 + u1) / 2, v: (v0 + v1) / 2 - 11 + (over() - shut) / 2 / all / tilt(), s: all } : { u: 19, v: 999, s }; { const v = view; view = home; bound(); view = v } view = view ? { ...view, s: clamp(view.s, least, most) } : { ...home }
  if (!first) desk()
  aim(); dirty = settle = true; place()
}

/* 폰 영수증의 접힘과 펼침. 종이 높이와 지도 아래 끝(low)이 같은 값으로 움직여 지도가 튀지 않는다 */
/** k 는 0 접힘, 1 펼침 */
function hold(k, body = k) { low = shut + span * k; items.style.height = body ? `${8 + span * body}px` : ''; $('#count').style.opacity = 1 - body; slip.classList.toggle('long', body > 0) }
/** 펼친 종이가 보이던 그릇을 덮으면 그만큼만 지도를 같이 올린다. 화면 밖에 있던 그릇은 찾아가지 않는다 */
function spread(on, swap = false) { if (on === long || !root.classList.contains('ready')) return; long = on; flap.setAttribute('aria-expanded', on); rest = shut + (on ? span : 0); const o = town.info[pick], r = town.R * view.s + 14, [x, y] = town.project(o.x, o.rim, o.y), dy = y - (H - rest - r), to = on && dy > 0 && x > 0 && x < W && y > 0 && y < H - shut ? { ...view, v: view.v - dy / view.s / tilt() } : null, t0 = performance.now(); vel = null
  if (calm.matches) { roll = null; hold(+on); if (to) Object.assign(view, to); dirty = settle = true } else { roll = { t0, ms: 220, from: (low - shut) / span, swap }; if (to) fly = { t0, ms: 220, from: { ...view }, to } } wake() }

/* 젓가락. 들어서 옮기고, 내려가 집고, 들어 올린다 */
let trip = null, side = 0, dirty = true, settle = false, fly = null, stillAt = 0
const LIFT = 25, arm = (now) => { const o = town.info[pick], top = town.topOf(pick), has = P[pick].t[slot] > 0 && o.f > 0.0005, type = has ? o.type : null
  if (!trip) return town.chop(o.x, o.y, top + LIFT, type, LIFT + 1, side)
  const t = (now - trip.t0) / 900; if (t >= 1) { trip = null; return arm(now) } const [fx, fy, fup] = trip.from
  if (t < 0.52) { const k = ease(t / 0.52); return town.chop(fx + (o.x - fx) * k, fy + (o.y - fy) * k, fup + (top + LIFT - fup) * k + Math.sin(k * Math.PI) * Math.min(34, trip.far * 0.25), null, 1, trip.side + (side - trip.side) * k) }
  if (t < 0.7) return town.chop(o.x, o.y, top + LIFT * (1 - ease((t - 0.52) / 0.18)) + 1.5, null, 1, side)
  const k = ease((t - 0.7) / 0.3); town.chop(o.x, o.y, top + 1.5 + (LIFT - 1.5) * k, type, 2.5 + LIFT * k, side) }
function choose(i, { show = true } = {}) { if (i < 0 || i === pick && !trip) { if (i === pick) dirty = true; if (i < 0) return } const from = town.tip, was = side; pick = i; const o = town.info[i]; town.paint(i); trip = calm.matches ? null : { t0: performance.now(), from, side: was, far: Math.hypot(o.x - from[0], o.y - from[1]) }; bill(true); dirty = settle = true; const l = low; low = rest; const to = lean(show && reveal(), show); low = l; if (!to) return; if (calm.matches) Object.assign(view, to); else fly = { t0: performance.now(), ms: 480, from: { ...view }, to }; vel = null }
/** 오른쪽에 젓가락이 다 들어갈 자리가 없으면 왼쪽에서, 위가 모자라면 조금 눕혀서 들어온다. 지도가 옮겨 간 뒤의 자리로 재고, 그래도 손잡이가 잘리면 지도를 그만큼 더 옮긴다 */
function lean(to, show = false) { const o = town.info[pick], keep = view, cut = papers(), roof = wide ? 0 : head.offsetTop - 8; view = { ...view, ...to }; aim(); const room = (q) => { const [x, y] = town.project(...town.end(o.x, o.y, town.topOf(pick) + LIFT, q)); return Math.min(x, W - x, y - roof, ...cut.map((c) => Math.max(c[0] - x, x - c[2], c[1] - y, y - c[3]))) }, ways = [0, 1, 0.16, 0.84]; side = ways.find((q) => room(q) >= 8) ?? ways.reduce((a, b) => room(b) > room(a) ? b : a); const [x, y] = town.project(...town.end(o.x, o.y, town.topOf(pick) + LIFT, side)), [bx, by] = town.project(o.x, o.rim, o.y), q = town.R * view.s + 14, dx = x < 10 ? Math.min(10 - x, W - q - bx) : x > W - 10 ? Math.max(W - 10 - x, q - bx) : 0, dy = y < roof + 10 ? Math.min(roof + 10 - y, H - under() - q - by) : 0; if (show && (Math.abs(dx) > 1 || dy > 1)) to = { ...view, u: view.u - dx / view.s, v: view.v + Math.max(0, dy) / view.s / tilt() }; view = keep; aim(); return to }
/** 고른 그릇과 진짜 건물이 영수증이나 화면 끝에 가렸으면 보이는 데까지만 옮긴 자리를 돌려준다 */
function reveal() { const o = town.info[pick], pts = [town.project(o.x, o.rim, o.y), town.project(...o.real)], r = town.R * view.s + 14, x0 = r, x1 = W - r, y0 = r + (wide ? 12 : head.offsetTop + 28), y1 = H - under() - r, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); let dx = 0, dy = 0; const b = (wide ? $('#bill') : head).getBoundingClientRect()
  if (Math.min(...xs) < x0) dx = x0 - Math.min(...xs); else if (Math.max(...xs) > x1) dx = x1 - Math.max(...xs); if (Math.max(...ys) > y1) dy = y1 - Math.max(...ys); else if (Math.min(...ys) < y0) dy = y0 - Math.min(...ys)
  const shy = pts.filter(([x, y]) => x + dx < b.right + r && y + dy < b.bottom + r); if (shy.length) dx = Math.max(dx, b.right + r - pts[0][0]) /* 북쪽 끝에서는 지도가 더 내려가지 않으므로 옆으로 비킨다 */
  return dx || dy ? { ...view, u: view.u - dx / view.s, v: view.v + dy / view.s / tilt() } : null }

/* 시간 */
const setSlot = (i) => { i = clamp(Math.round(i), 0, LAST); if (i === slot) return; slot = i; now(); bill(); settle = true; dirty = true }
const go = (t, snap = true) => { goal = clamp(t, 0, LAST); setSlot(goal); if (snap) goal = slot; if (calm.matches) time = goal; dirty = true }
const slide = () => { $('#spoon').style.transform = `translate(${railBox.width * time / LAST - spoonAt[0]}px,${spoonAt[1]}px)` }
const pour = () => { const a = Math.floor(time), k = time - a, b = Math.min(LAST, a + 1); town.setFill((i) => full[i][a] * (1 - k) + full[i][b] * k); slide() }

/* 그리기. 바뀐 것이 있을 때만 지도를 그리고, 멈춰 있으면 김만 천천히 움직인다 */
let last = 0, steamT = 3, steamAt = 0, raf = 0, frames = 0, puffs = 0
const place = () => { const u = under(), o = town.info[pick], up = town.topOf(pick) + LIFT; tag.place(pick, W < 700 ? 6 : 11, papers(), [10, wide ? 8 : head.offsetTop, W - 10, H - (wide ? 0 : u) - 8], side, [town.project(o.x, up, o.y), town.project(...town.end(o.x, o.y, up, side))]) }
function tick(ms) { raf = 0; if (dead || document.hidden) return; const dt = Math.min(60, ms - last || 16); last = ms; let again = false
  if (time !== goal) { const k = 1 - Math.exp(-dt / 75); time += (goal - time) * k; if (Math.abs(goal - time) < 0.004) time = goal; dirty = true; again = true }
  if (fly) { const t = clamp((ms - fly.t0) / fly.ms, 0, 1), k = 1 - (1 - t) ** 3; for (const q of ['u', 'v', 's']) view[q] = fly.from[q] + (fly.to[q] - fly.from[q]) * k; if (t >= 1) { fly = null; settle = true } dirty = true; again = true }
  if (vel) { view.u -= vel[0] * dt; view.v += vel[1] * dt; const k = Math.exp(-dt / 130); vel = [vel[0] * k, vel[1] * k]; if (Math.hypot(...vel) * view.s < 0.02) { vel = null; settle = true } dirty = true; again = true }
  if (trip) { dirty = true; again = true }
  if (roll) { const t = clamp((ms - roll.t0) / roll.ms, 0, 1), k = 1 - (1 - t) ** 3, { u, v } = view; hold(roll.from + (long - roll.from) * k, roll.swap ? +long : undefined); bound(); if (view.u !== u || view.v !== v) dirty = true; if (t >= 1) { roll = null; settle = true } again = true }
  if (dirty) { dirty = false; pour(); arm(ms); aim(); town.draw(); tag.follow(); frames++; steamAt = 0 }
  if (settle && !again && !hands.size) { settle = false; place() }
  const hot = town.info.some((o) => o.f > 0.12); if (!steamAt || (hot && !calm.matches && ms - steamAt > 32)) { if (steamAt && !calm.matches) steamT += Math.min(0.08, (ms - steamAt) / 1000); steamAt = ms; town.steam(steamT); puffs++ }
  if (again || dirty || settle || (hot && !calm.matches)) wake() }
const wake = () => { if (!root.classList.contains('ready')) return; raf ||= requestAnimationFrame(tick) }

/* 지도 손짓 */
const hands = new Map(); let vel = null, held = null, moved = false, trail = []
const spot = (e) => { const b = map.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }
const under2 = (x, y) => { const g = town.ground(x, y); return uvOf(g) }
const zoom = (x, y, k) => { const a = under2(x, y); view.s = clamp(view.s * k, least, most); aim(); const b = under2(x, y); view.u += a[0] - b[0]; view.v += a[1] - b[1]; dirty = settle = true; wake() }
const hit = (x, y) => { const t = tag.hit(x, y); if (t >= 0) return t; let best = -1, d = Math.max(town.R * view.s + 8, 26); for (const o of town.info) { const [a, b] = town.project(o.x, o.rim - 4, o.y), q = Math.hypot(a - x, b - y); if (q < d) { d = q; best = o.i } } return best }
map.addEventListener('pointerdown', (e) => { if (e.target.closest('#list') || e.button > 0) return; map.setPointerCapture(e.pointerId); hands.set(e.pointerId, spot(e)); vel = fly = null; if (hands.size === 1) { held = spot(e); moved = false; trail = [] } else moved = true })
map.addEventListener('pointermove', (e) => { const p = spot(e), q = hands.get(e.pointerId); if (!q) { if (e.pointerType === 'mouse') map.classList.toggle('on', hit(...p) >= 0); return } if (hands.size === 1 && !moved) { if (Math.hypot(p[0] - held[0], p[1] - held[1]) < 6) return; moved = true; map.classList.add('grab') }
  if (hands.size === 1) { const a = under2(...q), b = under2(...p); view.u += a[0] - b[0]; view.v += a[1] - b[1]; hands.set(e.pointerId, p); trail.push([e.timeStamp, ...p]); if (trail.length > 6) trail.shift() }
  else { const o = [...hands].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(q[0] - o[0], q[1] - o[1]), d1 = Math.hypot(p[0] - o[0], p[1] - o[1]), m0 = [(q[0] + o[0]) / 2, (q[1] + o[1]) / 2], m1 = [(p[0] + o[0]) / 2, (p[1] + o[1]) / 2], a = under2(...m0); view.s = clamp(view.s * d1 / Math.max(8, d0), least, most); aim(); const b = under2(...m1); view.u += a[0] - b[0]; view.v += a[1] - b[1]; hands.set(e.pointerId, p) }
  aim(); dirty = settle = true; wake() })
const lift = (e) => { if (!hands.has(e.pointerId)) return; const p = spot(e), n = hands.size; hands.delete(e.pointerId); map.classList.remove('grab'); if (n === 1 && !moved && e.type === 'pointerup') choose(hit(...p)); else if (n === 1 && trail.length > 2 && !calm.matches && e.type === 'pointerup') { const a = trail[0], b = trail.at(-1), ms = b[0] - a[0]; if (ms > 8 && e.timeStamp - b[0] < 60) vel = [(b[1] - a[1]) / ms / view.s, (b[2] - a[2]) / ms / view.s / tilt()] } settle = true; wake() }
map.addEventListener('pointerup', lift); map.addEventListener('pointercancel', lift)
map.addEventListener('wheel', (e) => { e.preventDefault(); vel = fly = null; zoom(...spot(e), Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -120, 120) * (e.ctrlKey ? 0.01 : 0.0022))) }, { passive: false })
for (const t of ['gesturestart', 'gesturechange']) addEventListener(t, (e) => e.preventDefault(), { passive: false })

/* 숟가락. 막대와 숟가락 어디를 잡아도 되고, 누르면 그 시각으로 간다 */
let grip = null; const at = (e) => (e.clientX - railBox.left) / railBox.width * LAST
rail.addEventListener('pointerdown', (e) => { if (e.button > 0 || grip) return; rail.setPointerCapture(e.pointerId); const t = at(e), near = Math.abs(t - time) / LAST * railBox.width < 34 && e.clientY - rail.getBoundingClientRect().top > (wide ? 34 : 26); grip = { id: e.pointerId, off: near ? time - t : 0, x: e.clientX, near }; rail.classList.add('grab'); if (!near) go(t, false); wake() })
rail.addEventListener('pointermove', (e) => { if (grip?.id !== e.pointerId) return; go(at(e) + grip.off, false); wake() })
const drop = (e) => { if (grip?.id !== e.pointerId) return; grip = null; rail.classList.remove('grab'); go(slot); wake() }
rail.addEventListener('pointerup', drop); rail.addEventListener('pointercancel', drop)
input.addEventListener('input', () => { go(+input.value); wake() })
addEventListener('keydown', (e) => { if (!root.classList.contains('ready')) return; const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k || e.target === list || e.altKey || e.metaKey || e.ctrlKey) return; e.preventDefault(); go(slot + k); wake() })
/* 폰에서는 자료 설명을 접어 두고, 누르면 영수증이 위로 길어진다. 지도 자리는 접힌 높이로 잰다 */
const fold = $('#more'), unfold = (on) => { slip.classList.toggle('more', on); fold.setAttribute('aria-expanded', on) }
fold.addEventListener('click', () => { const on = !slip.classList.contains('more'); if (on) spread(false, true); unfold(on) }); map.addEventListener('pointerdown', () => unfold(false))
/* 가게 정보도 접어 두고, 이름 줄을 누르면 펼친다. 식당을 새로 고르거나 지도를 끌어도 펼친 채로 두어 여러 집을 견줄 수 있고, 자료 설명과는 한 번에 하나만 펼친다. 둘이 자리를 바꿀 때는 종이가 출렁이지 않게 한 번에 바꾼다(swap) */
flap.addEventListener('click', () => { const swap = slip.classList.contains('more'); unfold(false); spread(!long, swap) })
list.addEventListener('change', () => { choose(+list.value); wake() })

const stop = (text) => { dead = true; root.classList.add('lost'); const p = document.createElement('p'); p.className = 'stop'; p.textContent = text; map.append(p) }
/* 처음 뜰 때. 정지 그림(first-*.webp)과 글이 먼저 보이고, 숟가락, 지도 순서로 뒤에서 만들어 다 되면 바꾼다. 그동안의 손짓은 받지 않는다 */
const paint = () => new Promise((r) => { const t = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r() })) }), refit = () => { layout(); town.paint(pick); pour(); lean() }
now(); await Promise.race([document.fonts.load('800 20px Neo', '가1'), new Promise((r) => setTimeout(r, 3000))])
try { const at0 = [innerWidth, innerHeight]; dpr = Math.min(2, devicePixelRatio || 1); await paint(); desk(); await paint(); layout(true); town.paint(pick); pour(); lean(); await town.warm(); if (at0[0] !== innerWidth || at0[1] !== innerHeight) refit(); $('#town').addEventListener('webglcontextrestored', () => location.reload()) } catch (e) { console.error(e); stop('이 브라우저에서는 지도를 그리지 못해요. 다른 브라우저로 열어 주세요.') }
if (!dead) { let wait = 0; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { const w = innerWidth, h = innerHeight; if (w && h) { refit(); wake() } }, 120) }); document.addEventListener('visibilitychange', () => { last = performance.now(); wake() }); calm.addEventListener('change', wake); tick(performance.now()); root.classList.add('ready'); wake()
  window.lunch = { data, sum, get town() { return town }, get tag() { return tag }, get state() { return { slot, time, goal, pick, view: { ...view }, home, least, most, W, H, under: under(), long, frames, puffs, busy: !!(trip || fly || roll || vel || time !== goal || dirty || settle) } }, choose: (i) => { choose(i); wake() }, go: (i) => { go(i); wake() }, look: (v) => { Object.assign(view, v); fly = vel = null; aim(); dirty = settle = true; wake() } } }
root.classList.add('ready')
