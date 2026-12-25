import { IDS } from './data.js'
import { now, counts, details, hours, peak, sleep2004, clock, GROUPS, DAYS, AGES } from './engine.js'
import { plan, seats, box, route, house, seat, person, tile, isNight, HUE } from './town.js'

const $ = (id) => document.getElementById(id), root = document.documentElement
const still = matchMedia('(prefers-reduced-motion: reduce)'), WIDE = matchMedia('(min-width: 920px) and (min-height: 501px)')
// 시각마다 하늘 [위, 아래]. 글자는 밤에 흰색, 낮에 짙은 청록. 빛깔은 청록 하나에 해 뜰 때와 질 때만 살구색을 더한다
const NOON = ['#a9d9dd', '#e2f1ec'], DEEP = ['#0e222f', '#15333f']
const SKY = [DEEP, DEEP, DEEP, DEEP, ['#102736', '#1c404d'], ['#1a3c4c', '#3f6470'], ['#f0c9a6', '#f8e3b8'], ['#cfe3d8', '#f6eccb'], ['#b9dedd', '#e8f1e4'], NOON, NOON, NOON, ['#9fd5dc', '#def0ee'], NOON, NOON, ['#b2dadb', '#e8f1e4'], ['#bfdcd4', '#f3ecd0'], ['#dcd9b9', '#f8dfae'], ['#efb18a', '#f8d9a0'], ['#1c4353', '#3f6470'], ['#16384a', '#2b5361'], ['#122e3d', '#20444f'], ['#0f2735', '#193a47'], DEEP]
const st = { day: 1, age: '00', hour: 0, pick: null, live: true, holiday: false, play: false }
let L, S, people = [], anim = 0, timer = 0, hashTimer = 0, liveTimer = 0, dpr = 1, shown = -1, skyFront = 'a'

/* ---------- 고르는 것들 ---------- */
$('days').innerHTML = Object.entries(DAYS).map(([k, v]) => `<button type="button" data-day="${k}">${v}</button>`).join('')
$('age').innerHTML = Object.entries(AGES).sort(([a], [b]) => a - b).map(([k, v]) => `<option value="${k}">${k === '00' ? '전체 나이' : v}</option>`).join('')
const rooms = Object.fromEntries(IDS.map((id) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'room'; b.dataset.g = id
  b.innerHTML = `<span>${GROUPS[id].name}<b></b><svg viewBox="0 0 6 10" aria-hidden="true"><path d="M1.2 1.5 4.8 5 1.2 8.5"/></svg></span>`; b.onclick = () => { st.pick = st.pick === id ? null : id; render() }; $('town').append(b); return [id, b]
}))

/* ---------- 그리기 ---------- */
const size = (c, w, h) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return x }
let H, F
function build() {
  const w = $('town').clientWidth, h = $('town').clientHeight; if (w < 200 || !h) return
  dpr = Math.min(devicePixelRatio || 1, 2.5); H = size($('house'), w, h); F = size($('folk'), w, h)
  relay(); drawChart()
}
function relay() {
  const t = $('town'); if (t.clientWidth < 200) return
  L = plan(t.clientWidth, t.clientHeight, st.day + st.age, WIDE.matches); S = seats(L); L.at = Object.fromEntries(L.rooms.map((r) => [r.id, r]))
  for (const r of L.rooms) { const e = rooms[r.id].style, last = r.id === 'move'; e.left = r.x + 'px'; e.top = r.y + 'px'; e.width = r.w + 'px'; e.height = (last ? L.H - r.y : r.h) + 'px'; const s = rooms[r.id].firstChild.style; s.fontSize = L.fs + 'px'; s.lineHeight = r.slab + 'px' }
}
const goal = (i) => { const { g, n } = S[st.hour][i], r = L.at[g], slot = r.slots[n]; return { i, g, n, slot, q: box(L, r, slot) } }
/** 자리가 바뀌는 사람만 걷는다. 집과 가만히 있는 사람은 한 번만 그린다 */
function settle(walk) {
  cancelAnimationFrame(anim); F.clearRect(0, 0, L.W, L.H)
  const next = Array.from({ length: 100 }, (_, i) => goal(i)), look = { hour: st.hour, pick: st.pick, night: isNight(st.hour), all: next }
  const movers = walk && people.length ? next.filter((p) => { const o = people[p.i]; return o.walking || o.g !== p.g || o.n !== p.n }) : []
  const rest = movers.length ? next.filter((p) => !movers.includes(p)) : next
  house(H, L, rest, look); $('folk').people = next.map((p) => ({ g: p.g, ...p.q })); $('folk').moving = movers.length
  if (!movers.length) { people = next; return }
  const walks = movers.map((p) => {
    const o = people[p.i], from = { x: o.x ?? o.slot.x, y: o.y ?? o.slot.y, b: o.b ?? o.slot.b }, pts = route(L, from, p.slot); let len = 0; const legs = pts.slice(1).map((q, k) => { const d = Math.hypot(q.x - pts[k].x, q.y - pts[k].y); len += d; return d })
    const w = { ...p, pts, legs, len, walking: true, x: from.x, y: from.y, b: from.b, wait: (p.i * 37 % 100) * 3.2, time: 620 + Math.min(1, len / (L.W * .9)) * 480 }; people[p.i] = w; return w
  })
  for (const p of rest) people[p.i] = p
  const pad = 13 * L.s, tall = 20 * L.s, begin = performance.now()
  const step = (t) => {
    t = Math.max(0, t - begin); for (const w of walks) F.clearRect(w.x - pad, w.y - tall, pad * 2, tall + 4)
    let busy = false
    for (const w of walks) {
      const u = Math.min(1, Math.max(0, (t - w.wait) / w.time)), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; let d = e * w.len, k = 0; if (u < 1) busy = true
      while (k < w.legs.length - 1 && d > w.legs[k]) d -= w.legs[k++]
      const a = w.pts[k], b = w.pts[k + 1], f = w.legs[k] ? Math.min(1, d / w.legs[k]) : 1; w.x = a.x + (b.x - a.x) * f; w.y = a.y + (b.y - a.y) * f; if (k) w.b = w.pts.at(-1).b
      F.globalAlpha = st.pick && st.pick !== w.g ? .3 : 1; person(F, L.look[w.i], 'walk', w.x, w.y, L.s, w.slot, e * w.len / (5 * L.s), Math.sign(b.x - a.x) || 1)
    }
    F.globalAlpha = 1
    if (busy) anim = requestAnimationFrame(step); else { people = next; seat(H, L, movers, st.pick); F.clearRect(0, 0, L.W, L.H); $('folk').moving = 0 }
  }
  step(begin)
}
/** 시간 막대: 하루 24시간. 고른 묶음이 없으면 아홉 빛깔을 쌓고, 있으면 그 묶음만 */
function drawChart() {
  const c = $('chart'), w = $('bar').clientWidth, h = 44, x = size(c, w, h), p = w / 24; c.style.width = '100%'
  const v = st.pick && hours(st.day, st.age, st.pick), top = v && Math.max(1, ...v)
  for (let k = 0; k < 24; k++) {
    if (v) { x.fillStyle = root.classList.contains('night') ? '#1f3a48' : '#e6efed'; x.fillRect(k * p + .75, 0, p - 1.5, h); const q = v[k] / top * (h - 2); x.fillStyle = HUE[st.pick]; x.fillRect(k * p + .75, h - q, p - 1.5, q); continue }
    const n = counts(st.day, st.age, k); let y = h; for (const id of IDS) { const q = n[id] / 100 * h; x.fillStyle = HUE[id]; x.fillRect(k * p + .75, y - q, p - 1.5, q + .3); y -= q }
  }
}

/* ---------- 글 ---------- */
const topOf = (n) => IDS.reduce((a, b) => (n[b] > n[a] ? b : a))
const named = (list) => list.map((d) => `${d.name} ${d.n}명`).join(', ')
function words() {
  const n = counts(st.day, st.age, st.hour), g = st.pick ?? topOf(n), who = `한국 ${st.age === '00' ? '사람' : AGES[st.age]} 100명`, D = (st.live && st.holiday ? '공휴일' : DAYS[st.day]) + ' ' + clock(st.hour)
  $('when').textContent = `${D}, ${who} 가운데`; $('num').innerHTML = `${n[g]}<small>명</small>`; $('doing').textContent = GROUPS[g].doing; $('doing').parentNode.classList.toggle('long', GROUPS[g].doing.length > 14)
  for (const id of IDS) { const b = rooms[id]; b.querySelector('b').textContent = n[id]; b.setAttribute('aria-label', `${GROUPS[id].name} ${n[id]}명`); b.setAttribute('aria-pressed', st.pick === id) }
  const hint = $('hint')
  if (st.pick) {
    const d = details(st.day, st.age, st.hour, g), k = peak(st.day, st.age, g)
    const lines = [!n[g] ? '100명으로 줄이면 1명이 안 돼요.' : g === 'sleep' ? (st.age === '00' ? `2004년 같은 시각에는 ${sleep2004(st.day, st.hour)}명이었어요.` : '') : d.length ? named(d.slice(0, 3)) : '', k === null ? '' : `하루 가운데 ${clock(k)}에 ${hours(st.day, st.age, g)[k]}명으로 가장 많아요.`].filter(Boolean); if (!lines.length) lines.push('가장 많은 시간에도 3명이 안 돼요.')
    hint.replaceChildren(...lines.flatMap((t, i) => { const e = document.createElement(i ? 'span' : 'b'); e.textContent = t; return i ? [document.createElement('br'), e] : [e] }))
  } else {
    const deep = st.hour === peak(st.day, st.age, 'sleep') && n.sleep < 100 ? `${100 - n.sleep}명은 깨어 있어요. ` : ''
    hint.textContent = !st.live ? deep + '방을 누르면 자세히 볼 수 있어요.' : (st.holiday ? '공휴일이라 일요일 자료예요. 숫자는 2024년 조사예요. ' : '시각만 지금이고 숫자는 2024년 조사예요. ' + deep) + '방을 누르면 자세히 볼 수 있어요.'
  }
  $('list-h').textContent = `${D}의 ${who}`
  $('list').innerHTML = [...IDS].sort((a, b) => n[b] - n[a]).map((id) => { const d = details(st.day, st.age, st.hour, id); return `<li${n[id] ? '' : ' class="none"'}><canvas data-g="${id}" aria-hidden="true"></canvas><b>${GROUPS[id].name}</b><em>${n[id]}명</em>${d.length ? `<small>${named(d)}</small>` : ''}</li>` }).join('')
  for (const c of $('list').querySelectorAll('canvas')) tile(size(c, 64, 52), L, c.dataset.g, S[st.hour], isNight(st.hour))
  const r = $('range'); r.value = st.hour; r.setAttribute('aria-valuetext', `${clock(st.hour)}, ${GROUPS[g].name} ${n[g]}명`); $('mark').style.transform = `translateX(${st.hour * 100}%)`
  for (const b of $('days').children) b.setAttribute('aria-pressed', +b.dataset.day === st.day)
  $('age').value = st.age; $('back').hidden = st.live
  // 화면 읽기에는 손을 뗀 뒤 한 번만. 재생하는 동안은 말하지 않는다
  clearTimeout(liveTimer); if (!st.play && shown >= 0) liveTimer = setTimeout(() => { $('live').textContent = `${D}. ` + (st.pick ? `${GROUPS[g].name} ${n[g]}명. ${hint.innerText}` : [...IDS].sort((a, b) => n[b] - n[a]).map((id) => `${GROUPS[id].name} ${n[id]}명`).join(', ')) }, 700)
}
function paintSky() {
  const [a, b] = SKY[st.hour], night = isNight(st.hour), next = skyFront === 'a' ? 'b' : 'a', e = $('sky-' + next); e.style.background = `linear-gradient(${a}, ${b} 78%)`; e.classList.add('up'); $('sky-' + skyFront).classList.remove('up'); skyFront = next
  root.classList.toggle('night', night); root.style.setProperty('--on-sky', night ? '#ffffff' : '#112b38'); document.querySelector('meta[name=theme-color]').content = a
}
let last = {}
function render(walk = true) {
  if (!L) return
  const key = st.day + st.age, moved = last.key !== key; if (last.hour !== st.hour) paintSky(); if (moved) relay()
  words(); if (moved || last.pick !== st.pick || isNight(last.hour ?? 0) !== isNight(st.hour)) drawChart()
  settle(walk && !still.matches); last = { key, hour: st.hour, pick: st.pick }; shown = st.hour
  clearTimeout(hashTimer); hashTimer = setTimeout(saveHash, 250)
}

/* ---------- 주소, 시계, 재생 ---------- */
// 지금을 따라가는 동안은 #now-나이대-묶음. 나이대도 방도 고르지 않았으면 주소를 그대로 둔다
const mine = () => { const pick = st.pick ? '-' + st.pick : ''; return !st.live ? `#${st.day}-${st.age}-${String(st.hour).padStart(2, '0')}${pick}` : st.age === '00' && !pick ? '' : `#now-${st.age}${pick}` }
function saveHash() { if (location.hash !== mine()) history.replaceState(null, '', mine() || location.pathname + location.search) }
function readHash() {
  const w = location.hash.match(/^#now-(00|[1-6]0)(?:-([a-z]+))?$/); if (w && (!w[2] || IDS.includes(w[2]))) { Object.assign(st, { age: w[1], pick: w[2] ?? null }); toNow(); return true }
  const m = location.hash.match(/^#([123])-(00|[1-6]0)-([01]\d|2[0-3])(?:-([a-z]+))?$/); if (!m || m[4] && !IDS.includes(m[4])) return false
  Object.assign(st, { day: +m[1], age: m[2], hour: +m[3], pick: m[4] ?? null, live: false, holiday: false }); return true
}
function toNow() { const n = now(); Object.assign(st, { day: n.day, hour: n.hour, holiday: n.holiday, live: true }) }
function stop() { clearTimeout(timer); st.play = false; $('go').classList.remove('on'); $('go').setAttribute('aria-label', '재생') }
function tick() { st.hour = (st.hour + 1) % 24; render(); timer = setTimeout(tick, 1750) }
function setHour(h) { h = Math.max(0, Math.min(23, h)); if (st.play) { stop(); words() } if (h === st.hour) return; st.hour = h; st.live = false; render() }

$('go').onclick = () => { if (st.play) { stop(); words(); return } st.play = true; st.live = false; $('go').classList.add('on'); $('go').setAttribute('aria-label', '멈춤'); tick() }
$('back').onclick = () => { stop(); toNow(); render(); $('go').focus({ preventScroll: true }) }
$('days').onclick = (e) => { const d = e.target.dataset.day; if (d && +d !== st.day) { st.day = +d; st.live = false; render() } }
$('age').onchange = (e) => { st.age = e.target.value; render() }
$('range').oninput = (e) => setHour(+e.target.value)
addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.pick) { st.pick = null; render() } })
// 막대: 마우스는 누르는 대로, 손가락은 옆으로 끌거나 톡 누를 때만(세로로 밀면 화면이 움직인다)
{
  const bar = $('bar'); let from = null
  const at = (e) => { const r = bar.getBoundingClientRect(); setHour(Math.floor((e.clientX - r.left) / r.width * 24)) }
  bar.onpointerdown = (e) => { if (e.button) return; from = { x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' }; if (from.on) { e.preventDefault(); bar.setPointerCapture(e.pointerId); at(e); $('range').focus({ preventScroll: true, focusVisible: false }) } }
  bar.onpointermove = (e) => { if (!from) return; if (!from.on && Math.abs(e.clientX - from.x) > 5) { from.on = true; bar.setPointerCapture(e.pointerId) } if (from.on) at(e) }
  bar.onpointerup = (e) => { if (from && !from.on && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 8) at(e); from = null }
  bar.onpointercancel = () => { from = null }
}
addEventListener('hashchange', () => { if (location.hash === mine()) return; stop(); if (!readHash()) toNow(); render() })
const follow = () => { if (st.live) { const n = now(); if (n.hour !== st.hour || n.day !== st.day) { toNow(); render() } } }
setInterval(follow, 5000)
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (st.play) { stop(); words() } } else follow() })

/* ---------- 열기 ---------- */
let was = ''
// 크기 지켜보기를 먼저 건다. 처음 폭에서 그리지 못해도 폭이 바뀌면 다시 그린다
new ResizeObserver(() => { const s = $('town').clientWidth + 'x' + $('town').clientHeight; if (s === was) return; was = s; if (L && L.W + 'x' + L.H === s && L.wide === WIDE.matches) return; const first = !L; build(); if (first) render(false); else if (L) settle(false) }).observe($('town'))
if (!readHash()) toNow()
build(); render(false)
// 처음 열 때는 한 시간 앞 자리에서 지금 자리로 걸어온다
if (L && !still.matches && !document.hidden) { const h = st.hour; st.hour = (h + 23) % 24; people = Array.from({ length: 100 }, (_, i) => goal(i)); st.hour = h; settle(true) }
