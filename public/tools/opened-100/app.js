import { LEFT } from './data.js'

const BRAND = '문 연 식당 100곳'
const $ = (id) => document.getElementById(id), root = document.documentElement, stage = $('stage'), calm = matchMedia('(prefers-reduced-motion: reduce)'), Q = new URLSearchParams(location.search)
const FIRST = { year: 2015, n: 10, hold: 1000, beat: 720 }      // 처음 한 번 흘러가는 해, 멈출 곳, 시작 전 멈춤, 한 해의 길이(ms)
const st = { year: FIRST.year, n: calm.matches ? FIRST.n : 0, playing: false }
let view = null, V = null, sayTimer = 0, playTimer = 0
const last = () => LEFT[st.year].length - 1, left = () => LEFT[st.year][st.n]

/* ---------- 글 ---------- */
$('brand').textContent = BRAND
$('year').append(...Object.keys(LEFT).map((y) => new Option(y + '년', y)))
const when = (n) => n ? `${n}년 뒤` : '문 연 날', result = () => st.n ? `${st.n}년 뒤 ${left()}곳 남았어요` : '처음엔 모두 열려 있어요'
function words() {
  const r = $('after'), m = left(); $('title').innerHTML = `${st.year}년에 문 연 식당 100곳,<br>${result()}`; $('on').textContent = m; $('off').textContent = 100 - m
  $('year').value = st.year; r.max = last(); r.value = st.n; r.setAttribute('aria-valuetext', `${when(st.n)}, ${m}곳 영업 중`)
  const y = root.style; y.setProperty('--fit', 1); const h = $('title'), room = V.tall ? V.w - 38 * V.t : 660 * V.s, w = h.getBoundingClientRect().width; if (w > room) y.setProperty('--fit', (room / w).toFixed(3))
  const t = $('track'), b = $('thumb'); b.textContent = when(st.n); const x = (t.clientWidth - b.offsetWidth) * st.n / last(); t.style.setProperty('--x', x + 'px'); t.style.setProperty('--p', (x + b.offsetWidth / 2) / t.clientWidth)
  clearTimeout(sayTimer); if (!st.playing) sayTimer = setTimeout(() => { $('say').textContent = `${st.year}년에 문 연 식당 100곳, ${result()}` }, 500)
}
function render(still) { words(); view?.to(left(), still || calm.matches); if (root.classList.contains('flat')) [...$('cells').children].forEach((c, i) => c.classList.toggle('on', i < left())) }
function set(year, n) { n = Math.min(LEFT[year].length - 1, Math.max(0, n)); if (year === st.year && n === st.n) return; st.year = year; st.n = n; render() }

/* ---------- 처음 한 번 흘러가기. 만지면 그 자리에서 멈춘다 ---------- */
function play(wait) { clearTimeout(playTimer); playTimer = setTimeout(() => { if (!st.playing) return; if (document.hidden) return play(300); if (st.n === FIRST.n - 1) st.playing = false; set(st.year, st.n + 1); if (st.playing) play(FIRST.beat) }, wait) }
function stop() { if (!st.playing) return; st.playing = false; clearTimeout(playTimer); words() }
for (const e of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(e, stop, { capture: true, passive: true })

/* ---------- 조작 ---------- */
const track = $('track'), range = $('after')
let grab = 0
const slide = (e) => { const b = track.getBoundingClientRect(), w = $('thumb').offsetWidth; set(st.year, Math.round(Math.min(1, Math.max(0, (e.clientX - grab - b.left - w / 2) / (b.width - w))) * last())) }
track.addEventListener('pointerdown', (e) => { if (e.button) return; const t = $('thumb').getBoundingClientRect(); grab = e.clientX >= t.left && e.clientX <= t.right ? e.clientX - (t.left + t.right) / 2 : 0; track.setPointerCapture(e.pointerId); slide(e); range.focus({ preventScroll: true, focusVisible: false }) })
track.addEventListener('pointermove', (e) => { if (track.hasPointerCapture(e.pointerId)) slide(e) })
track.addEventListener('mousedown', (e) => e.preventDefault())      // 누른 뒤에도 손잡이가 키보드 입력을 계속 받게
range.addEventListener('input', () => { const n = +range.value; stop(); set(st.year, n) })
$('year').addEventListener('change', (e) => { const y = +e.target.value; stop(); set(y, st.n) })
// 아무 데도 고르지 않았을 때도 좌우 화살표로 해를 넘긴다
document.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, End: 99, Home: -99 }[e.key]; if (d && !e.metaKey && !e.altKey && !e.ctrlKey && (e.target === document.body || e.target === root)) { e.preventDefault(); set(st.year, st.n + d) } })

/* ---------- 화면 맞춤 ---------- */
function measure() {
  const w = root.clientWidth, svh = $('svh').offsetHeight || innerHeight, tall = w < 700 || w / svh < 1.1; let v
  if (tall) { const t = Math.min(1.3, Math.max(0.82, w / 390)), b = Math.min(w, 390 * t), low = svh < b * 1.95, h = Math.max(svh, b * 1.5), top = (low ? 160 : 215) * t, room = h - top - (low ? 124 : 142 * t), s = Math.min(w / 390, room / 487); v = { tall, low, w, h, t, s, ox: (w - 390 * s) / 2, oy: top + (room - 487 * s) / 2 - 215 * s } }
  else { const h = Math.max(svh, w * 0.52, Math.min(w * 0.62, 560)), s = Math.min(w / 1440, h / 900); v = { tall, w, h, t: 1, s, ox: (w - 1440 * s) / 2, oy: (h - 900 * s) / 2 } }
  v.mode = tall ? 'tall' : 'wide'; const y = root.style; y.setProperty('--s', v.s); y.setProperty('--t', v.t); y.setProperty('--ox', v.ox + 'px'); y.setProperty('--oy', v.oy + 'px'); y.setProperty('--stage', v.h + 'px'); stage.style.height = v.h + 'px'; root.classList.toggle('tall', tall); root.classList.toggle('low', !!v.low); root.classList.toggle('short', !tall && v.s < 0.68); return v
}
let sized = 0; new ResizeObserver(() => { cancelAnimationFrame(sized); sized = requestAnimationFrame(() => { const a = V; V = measure(); if (a && a.w === V.w && a.h === V.h) return; words(); view?.fit(V, devicePixelRatio) }) }).observe($('svh').parentElement)

/* ---------- 시작 ---------- */
V = measure(); words(); document.fonts.ready.then(words)
const load = async (f) => { const r = await fetch(f); if (!r.ok) throw Error(f + ' ' + r.status); return r.arrayBuffer() }
try {
  const [scene] = await Promise.all([import('./scene.js'), document.fonts.load('600 15px Pretendard')])
  view = await scene.open($('view'), load); await view.fit(V, devicePixelRatio); view.to(left(), true); root.classList.add('ready'); performance.mark('first-view')
} catch (e) { console.warn(e); view = null; $('cells').append(...Array.from({ length: 100 }, () => document.createElement('i'))); root.classList.add('flat'); render(true) }
if (!calm.matches && st.n === 0 && st.year === FIRST.year && !Q.has('still')) { st.playing = true; play(FIRST.hold) }
if (Q.has('fps') && view) {
  const f = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'fps' })), show = (T, cpu = 0) => { const a = [...T].sort((x, y) => x - y), q = (p) => (a[Math.floor((a.length - 1) * p)] ?? 0).toFixed(1), i = view.info(); f.textContent = `중간 ${q(0.5)}ms  95% ${q(0.95)}ms\n최대 ${q(1)}ms  장면 ${T.length}\n계산 ${cpu.toFixed(1)}ms  그리기 ${i.그리기}\n삼각형 ${(i.삼각형 / 1000).toFixed(0)}천  x${Math.min(2, devicePixelRatio)}` }
  show([]); let c = 0; view.watch((T, cpu) => { if (c++ % 12 === 0) show(T, cpu) })
}
if (Q.has('test')) window.opened = { st, view, set, LEFT, get size() { return V } }
