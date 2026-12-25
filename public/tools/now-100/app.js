import { IDS } from './data.js'
import { now, counts, details, hours, peak, sleep2004, clock, GROUPS, DAYS, AGES } from './engine.js'
import { plan, gather, seats, stamp, grain, phase, isNight, PAPER, BOX } from './town.js'

const $ = (id) => document.getElementById(id), root = document.documentElement
const still = matchMedia('(prefers-reduced-motion: reduce)'), WIDE = matchMedia('(min-width: 920px) and (min-height: 501px)')
const st = { day: 1, age: '00', hour: 0, pick: null, live: true, holiday: false, play: false }
let L, S, F, B, people = [], hits = [], anim = 0, timer = 0, hashTimer = 0, liveTimer = 0, dpr = 1, shown = -1, peek = null

/* ---------- 고르는 것들 ---------- */
$('days').innerHTML = Object.entries(DAYS).map(([k, v]) => `<button type="button" data-day="${k}">${v}</button>`).join('')
$('age').innerHTML = Object.entries(AGES).sort(([a], [b]) => a - b).map(([k, v]) => `<option value="${k}">${k === '00' ? '전체 나이' : v}</option>`).join('')
const choose = (id) => { st.pick = st.pick === id ? null : id; peek = null; render() }
const whole = document.createElement('button'); whole.type = 'button'; whole.id = 'whole'; whole.innerHTML = '<span>전체</span>'; whole.onclick = () => { st.pick = null; render() }; $('rooms').append(whole)
const rooms = Object.fromEntries(IDS.map((id) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'room'; b.dataset.g = id
  b.innerHTML = `<span>${GROUPS[id].name} <b></b></span>`; b.onclick = () => choose(id); $('rooms').append(b); return [id, b]
}))
const lines = Object.fromEntries(IDS.map((id, i) => {
  const li = document.createElement('li'); li.innerHTML = `<button type="button"><canvas aria-hidden="true"></canvas><b>${GROUPS[id].name}</b><em></em><small></small></button>`; li.i = 9 + i * 7
  li.firstChild.onclick = () => { st.pick = id; render(); scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); rooms[id].focus({ preventScroll: true }) }; return [id, li]
}))

/* ---------- 그리기 ---------- */
const size = (c, w, h) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return x }
// 찍어 둔 사람들. 크기가 바뀌면 비우고, 너무 많아지면 오래된 것부터 버린다
const ink = new Map(), keyOf = (i, v) => [i, v.g, v.kind, v.ph, v.k].join()
const ready = (i, v) => { const k = keyOf(i, v), c = ink.get(k); if (c) { ink.delete(k); ink.set(k, c) } return c }
const press = (i, v) => { let c = ready(i, v); if (!c) { c = stamp(i, v.g, v.kind, v.ph, v.k * dpr); ink.set(keyOf(i, v), c); if (ink.size > 520) ink.delete(ink.keys().next().value) } return c }

function build() {
  const w = $('town').clientWidth, h = $('town').clientHeight; if (w < 200 || !h) return
  const d = Math.min(devicePixelRatio || 1, 2.5); if (d !== dpr) ink.clear(); dpr = d; F = size($('folk'), w, h); B = size(document.createElement('canvas'), w, h); L = plan(w, h, WIDE.matches); L.wide = WIDE.matches; S = seats(st.day + st.age); drawChart()
}
const topOf = (n) => IDS.reduce((a, b) => (n[b] > n[a] ? b : a))
const mainOf = () => st.pick ?? topOf(counts(st.day, st.age, st.hour))
// 모아 볼 때 쓰는 높이: 조작판에 가리지 않는 데까지
const room = () => Math.min(L.H, Math.max(230, innerHeight - ($('town').getBoundingClientRect().top + scrollY) - (L.wide || matchMedia('(max-height: 500px)').matches ? 0 : $('rooms').parentNode.offsetHeight)))
/** 사람마다 어디에, 얼마나 크게, 어떤 판으로 찍을지 */
function goals(blank) {
  const at = S[st.hour], ph = phase(st.hour), tone = ph, main = mainOf(), G = st.pick ? gather(L, new Set(at.flatMap((g, i) => g === main ? [i] : [])), room()) : L, dark = ph === 'night' && main === 'sleep' && !st.pick
  return at.map((g, i) => {
    const on = !blank && (g === main || dark || g === peek), kind = on ? 'ink' : st.pick ? 'back' : 'pale'
    const s = !on ? st.pick ? G.back : L.small : st.pick ? G.front : g === 'sleep' ? L.bed : L.big
    return { g, kind, ph: on ? ph : tone, k: Math.ceil(s * 25) / 25, ...G.seat[i], s, a: on ? 1 : (ph === 'evening' ? .3 : ph === 'morning' ? .34 : .28) * (st.pick ? .8 : 1) }
  })
}
function paint(list) {
  F.clearRect(0, 0, L.W, L.H)
  const put = (x, { p, i }) => x.drawImage(press(i, p), p.x + (BOX.x - 40) * p.s, p.y - (p.hop ?? 0) + (BOX.y - 107) * p.s, BOX.w * p.s, BOX.h * p.s)
  const row = list.map((p, i) => ({ p, i })).sort((a, b) => (a.p.kind === 'ink') - (b.p.kind === 'ink') || a.p.y - b.p.y)
  // 옅은 사람들은 한 장에 모아 찍은 뒤 통째로 옅게 한다. 겹친 데가 진해지지 않고, 가만히 있는 동안은 다시 찍지 않는다
  const faint = row.filter(({ p }) => p.kind !== 'ink'), a = faint.length ? Math.min(...faint.map(({ p }) => p.a)) : 1, flat = new Set(faint.filter(({ p }) => p.a - a < .02 && !(p.hop > 0)))
  if (flat.size) { const key = [...flat].map(({ p, i }) => keyOf(i, p) + p.x + p.y).join(); if (B.key !== key) { B.key = key; B.clearRect(0, 0, L.W, L.H); for (const r of flat) put(B, r) } F.globalAlpha = a; F.drawImage(B.canvas, 0, 0, L.W, L.H) }
  for (const r of row) if (!flat.has(r)) { F.globalAlpha = r.p.a; put(F, r) }
  F.globalAlpha = 1; return row
}
const LOOK = ['g', 'kind', 'ph', 'k', 'x', 'y', 's', 'a']
/** 달라지는 사람만 움직인다. 새 모습은 조금씩 미리 찍고, 다 찍힌 사람부터 폴짝 바뀐다 */
function settle(move) {
  cancelAnimationFrame(anim)
  const next = goals(), from = people, walk = move && from.length ? next.flatMap((p, i) => LOOK.some((k) => p[k] !== from[i][k]) || from[i].hop ? [i] : []) : []
  $('folk').people = next.map((p) => ({ g: p.g, x: p.x - 40 * p.s, y: p.y - 107 * p.s, w: 80 * p.s, h: 107 * p.s, s: p.s, kind: p.kind }))
  $('folk').moving = walk.filter((i) => next[i].g !== from[i].g).length
  if (!walk.length) { people = next; hits = paint(next); return }
  people = [...from]; const far = st.pick || from.some((p) => p.kind === 'back')
  const jobs = walk.map((i) => ({ i, a: from[i], b: next[i], t: -(i * 37 % 100) * (far ? 1.6 : 3.4) })).sort((p, q) => q.t - p.t); let last = performance.now(), q = 0
  const step = (t) => {
    const dt = Math.min(40, Math.max(0, t - last)), end = performance.now() + 4; last = t
    while (q < jobs.length && performance.now() < end) press(jobs[q].i, jobs[q++].b)
    let busy = false
    jobs.forEach((j, n) => {
      j.t = Math.min(j.t + dt / (far ? 460 : 380) * 380, 380); if (n >= q && j.t > 150) j.t = 150
      const u = Math.max(0, j.t / 380), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2, { a, b } = j; if (u < 1) busy = true
      const m = (k) => a[k] + (b[k] - a[k]) * e; people[j.i] = u === 1 ? b : { ...(u < .45 ? a : b), x: m('x'), y: m('y'), s: m('s'), a: m('a'), hop: Math.sin(Math.PI * u) * 9 * (b.kind === 'ink' ? 1 : .3) }
    })
    hits = paint(people); if (busy) anim = requestAnimationFrame(step); else $('folk').moving = 0
  }
  anim = requestAnimationFrame(step)
}
/** 시간 막대: 지금 세고 있는 일의 하루 */
function drawChart() {
  const c = $('chart'), w = $('bar').clientWidth, h = $('bar').clientHeight - 20, x = size(c, w, h), p = w / 24, v = hours(st.day, st.age, mainOf()), top = Math.max(1, ...v), css = getComputedStyle(root); c.style.width = '100%'
  for (let k = 0; k < 24; k++) { const q = Math.max(3, v[k] / top * (h - 2)), tilt = k % 2 ? 1 : -1; x.fillStyle = css.getPropertyValue(k === st.hour ? '--sun' : '--stick'); x.beginPath(); x.moveTo(k * p + 1.5, h); x.lineTo(k * p + 1.5, h - q + (q > 6 ? tilt : 0)); x.lineTo((k + 1) * p - 1.5, h - q - (q > 6 ? tilt : 0)); x.lineTo((k + 1) * p - 1.5, h); x.fill() }
  const at = $('at'), mid = (st.hour + .5) * p; at.textContent = clock(st.hour); const half = at.offsetWidth / 2, a = Math.max(0, Math.min(w - half * 2, mid - half)); at.style.left = a + 'px'
  for (const b of document.querySelectorAll('.tick [data-h]')) { b.hidden = false; const n = b.offsetWidth, l = Math.max(0, (+b.dataset.h + .5) * p - n / 2); b.style.left = l + 'px'; b.hidden = l < a + half * 2 + 6 && l + n > a - 6 }
}

/* ---------- 글 ---------- */
const named = (list) => list.map((d) => `${d.name} ${d.n}명`).join(', ')
function words() {
  const n = counts(st.day, st.age, st.hour), g = mainOf(), who = `한국 ${st.age === '00' ? '사람' : AGES[st.age]} 100명`, D = (st.live && st.holiday ? '공휴일' : DAYS[st.day]) + ' ' + clock(st.hour)
  $('when').textContent = `${D}, ${who} 가운데`; $('num').textContent = n[g]; $('doing').textContent = GROUPS[g].doing
  $('big').classList.toggle('long', GROUPS[g].doing.length > 15); $('big').classList.toggle('three', n[g] > 99)
  for (const id of IDS) { const b = rooms[id]; b.querySelector('b').textContent = n[id]; b.setAttribute('aria-label', `${GROUPS[id].name} ${n[id]}명`); b.setAttribute('aria-pressed', st.pick === id); b.classList.toggle('now', !st.pick && id === g); b.classList.toggle('none', !n[id]) }
  whole.setAttribute('aria-pressed', !st.pick); whole.firstChild.textContent = st.pick ? '전체 보기' : '전체'
  { const s = $('rooms'), b = rooms[g], a = b.offsetLeft - whole.offsetWidth - 14, z = b.offsetLeft + b.offsetWidth + 34 - s.clientWidth; if (s.scrollLeft > a || s.scrollLeft < z) s.scrollLeft = [...IDS.map((id) => rooms[id].offsetLeft - whole.offsetWidth + 8), a].filter((v) => v >= z && v <= a).sort((p, q) => p - q)[0] ?? a }
  const hint = $('hint'), tell = 'span', line = (t, k = tell) => { const e = document.createElement(k); e.textContent = t; return e }
  if (st.pick) {
    const d = details(st.day, st.age, st.hour, g), k = peak(st.day, st.age, g)
    const list = [!n[g] ? '100명으로 줄이면 1명이 안 돼요.' : g === 'sleep' ? (st.age === '00' ? `2004년 같은 시각에는 ${sleep2004(st.day, st.hour)}명이었어요.` : '') : d.length ? named(d.slice(0, 3)) : '', k === null ? '' : `하루 가운데 ${clock(k)}에 ${hours(st.day, st.age, g)[k]}명으로 가장 많아요.`].filter(Boolean); if (!list.length) list.push('가장 많은 시간에도 3명이 안 돼요.')
    hint.replaceChildren(...list.flatMap((t, i) => i ? [document.createElement('br'), line(t)] : [line(t, 'b')]))
  } else {
    const deep = st.hour === peak(st.day, st.age, 'sleep') && n.sleep < 100 ? [line(`${100 - n.sleep}명은 깨어 있어요.`, 'b')] : [], note = st.live ? [line(st.holiday ? '공휴일이라 일요일 자료예요. 숫자는 2024년 조사예요.' : '시각만 지금이고 숫자는 2024년 조사예요.')] : []
    hint.replaceChildren(...[...note, ...deep, line('사람이나 아래 이름을 누르면 모여요.')].flatMap((e, i) => i ? [' ', e] : [e]))
  }
  $('list-h').textContent = `${D}의 ${who}`
  const order = [...IDS].sort((a, b) => n[b] - n[a]); if (order.some((id, i) => $('list').children[i] !== lines[id])) $('list').append(...order.map((id) => lines[id]))
  for (const id of IDS) { const li = lines[id], d = details(st.day, st.age, st.hour, id); li.className = n[id] ? '' : 'none'; li.querySelector('em').textContent = n[id] + '명'; li.querySelector('small').textContent = named(d); li.querySelector('small').hidden = !d.length }
  const r = $('range'); r.value = st.hour; r.setAttribute('aria-valuetext', `${clock(st.hour)}, ${GROUPS[g].name} ${n[g]}명`)
  for (const b of $('days').children) b.setAttribute('aria-pressed', +b.dataset.day === st.day)
  $('age').value = st.age; $('back').hidden = st.live
  // 화면 읽기에는 손을 뗀 뒤 한 번만. 재생하는 동안은 말하지 않는다
  clearTimeout(liveTimer); if (!st.play && shown >= 0) liveTimer = setTimeout(() => { $('live').textContent = `${D}. ` + (st.pick ? `${GROUPS[g].name} ${n[g]}명. ${hint.innerText}` : order.map((id) => `${GROUPS[id].name} ${n[id]}명`).join(', ')) }, 700)
}
let tiled = ''
function tiles() { // 아래 목록의 작은 그림. 때가 바뀔 때만 다시 찍는다
  const ph = phase(st.hour); if (tiled === ph) return; tiled = ph
  for (const id of IDS) { const c = lines[id].querySelector('canvas'), x = size(c, 56, 64), s = .5; x.drawImage(stamp(lines[id].i, id, 'ink', ph, s * dpr), 28 + (BOX.x - 40) * s, 62 + (BOX.y - 107) * s, BOX.w * s, BOX.h * s) }
}
function paintPaper() {
  root.classList.toggle('night', isNight(st.hour)); root.style.setProperty('--paper', PAPER[st.hour]); document.querySelector('meta[name=theme-color]').content = PAPER[st.hour]
}
let last = {}
function render(walk = true) {
  if (!L) return
  const key = st.day + st.age; if (last.hour !== st.hour) paintPaper(); if (last.key !== key) S = seats(key)
  words(); if ($('town').clientWidth !== L.W || $('town').clientHeight !== L.H) build(); else drawChart(); settle(walk && !still.matches && !document.hidden); if (!st.play) tiles(); last = { key, hour: st.hour }; shown = st.hour
  clearTimeout(hashTimer); hashTimer = setTimeout(saveHash, 250)
}

/* ---------- 주소, 시계, 재생 ---------- */
// 지금을 따라가는 동안은 #now-나이대-묶음. 나이대도 묶음도 고르지 않았으면 주소를 그대로 둔다
const mine = () => { const pick = st.pick ? '-' + st.pick : ''; return !st.live ? `#${st.day}-${st.age}-${String(st.hour).padStart(2, '0')}${pick}` : st.age === '00' && !pick ? '' : `#now-${st.age}${pick}` }
// 저장을 기다리는 사이 누가 주소를 바꿨으면 덮어쓰지 않는다. 곧 hashchange 가 읽는다
let known = location.hash
function saveHash() { if (location.hash !== known) return; if (location.hash !== mine()) history.replaceState(null, '', mine() || location.pathname + location.search); known = location.hash }
function readHash() {
  const w = location.hash.match(/^#now-(00|[1-6]0)(?:-([a-z]+))?$/); if (w && (!w[2] || IDS.includes(w[2]))) { Object.assign(st, { age: w[1], pick: w[2] ?? null }); toNow(); return true }
  const m = location.hash.match(/^#([123])-(00|[1-6]0)-([01]\d|2[0-3])(?:-([a-z]+))?$/); if (!m || m[4] && !IDS.includes(m[4])) return false
  Object.assign(st, { day: +m[1], age: m[2], hour: +m[3], pick: m[4] ?? null, live: false, holiday: false }); return true
}
function toNow() { const n = now(); Object.assign(st, { day: n.day, hour: n.hour, holiday: n.holiday, live: true }) }
function stop() { clearTimeout(timer); st.play = false; $('go').classList.remove('on'); $('go').setAttribute('aria-label', '재생'); if (L) tiles() }
function tick() { st.hour = (st.hour + 1) % 24; render(); timer = setTimeout(tick, 1750) }
function setHour(h) { h = Math.max(0, Math.min(23, h)); if (st.play) { stop(); words() } if (h === st.hour) return; st.hour = h; st.live = false; render() }

$('go').onclick = () => { if (st.play) { stop(); words(); return } st.play = true; st.live = false; $('go').classList.add('on'); $('go').setAttribute('aria-label', '멈춤'); tick() }
$('back').onclick = () => { stop(); toNow(); render(); $('go').focus({ preventScroll: true }) }
$('days').onclick = (e) => { const d = e.target.dataset.day; if (d && +d !== st.day) { st.day = +d; st.live = false; render() } }
$('age').onchange = (e) => { st.age = e.target.value; render() }
$('range').oninput = (e) => setHour(+e.target.value)
addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.pick) { st.pick = null; render() } })
// 사람 누르기. 맨 위에 찍힌 사람부터 찾는다. 마우스를 올리면 같은 일을 하는 사람들에게만 잉크가 찬다
const who = (e) => { const r = $('folk').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; for (let k = hits.length - 1; k >= 0; k--) { const { p } = hits[k]; if (Math.abs(x - p.x) < 30 * p.s && y < p.y + 2 && y > p.y - 108 * p.s) return p.g } return null }
$('folk').onclick = (e) => { const g = who(e); if (g) choose(g); else if (st.pick) choose(st.pick) }
$('folk').onpointermove = (e) => { if (e.pointerType !== 'mouse' || st.play) return; const g = who(e); $('folk').style.cursor = g ? 'pointer' : ''; if (g !== peek && !st.pick) { peek = g; settle(!still.matches) } }
$('folk').onpointerleave = () => { if (peek) { peek = null; settle(!still.matches) } }
// 막대: 마우스는 누르는 대로, 손가락은 옆으로 끌거나 톡 누를 때만(세로로 밀면 화면이 움직인다)
{
  const bar = $('bar'); let from = null
  const at = (e) => { const r = bar.getBoundingClientRect(); setHour(Math.floor((e.clientX - r.left) / r.width * 24)) }
  bar.onpointerdown = (e) => { if (e.button) return; from = { x: e.clientX, y: e.clientY, on: e.pointerType === 'mouse' }; if (from.on) { e.preventDefault(); bar.setPointerCapture(e.pointerId); at(e); $('range').focus({ preventScroll: true, focusVisible: false }) } }
  bar.onpointermove = (e) => { if (!from) return; if (!from.on && Math.abs(e.clientX - from.x) > 5) { from.on = true; bar.setPointerCapture(e.pointerId) } if (from.on) at(e) }
  bar.onpointerup = (e) => { if (from && !from.on && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 8) at(e); from = null }
  bar.onpointercancel = () => { from = null }
}
addEventListener('hashchange', () => { known = location.hash; if (location.hash === mine()) return; stop(); if (!readHash()) toNow(); render() })
const follow = () => { if (st.live) { const n = now(); if (n.hour !== st.hour || n.day !== st.day) { toNow(); render() } } }
setInterval(follow, 5000)
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (st.play) { stop(); words() } } else follow() })
document.fonts?.ready.then(() => { if (L) drawChart() })

/* ---------- 열기 ---------- */
let was = ''
// 크기 지켜보기를 먼저 건다. 처음 폭에서 그리지 못해도 폭이 바뀌면 다시 그린다
new ResizeObserver(() => { const s = $('town').clientWidth + 'x' + $('town').clientHeight; if (s === was) return; was = s; if (L && L.W + 'x' + L.H === s && L.wide === WIDE.matches) return; const first = !L; build(); if (first) render(false); else if (L) settle(false) }).observe($('town'))
new ResizeObserver(() => { if (L) drawChart() }).observe($('bar'))
root.style.setProperty('--grain', `url(${grain('mask').toDataURL()})`)
if (!readHash()) toNow()
build()
// 처음 열 때는 모두 옅게 서 있다가, 세는 사람에게만 잉크가 찬다
if (L && !still.matches && !document.hidden) { people = goals(true); render() } else render(false)
