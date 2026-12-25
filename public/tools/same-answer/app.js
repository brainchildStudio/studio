// 화면. 고르면 같은 답을 한 사람이 객석에서 손을 든다. 저장과 외부 요청은 없다
import { COUNT } from './data.js'
import { NAME, QUESTIONS, PLACE } from './content.js'
import { per100, rank, edges, PLACES } from './engine.js'
const $ = (id) => document.getElementById(id)
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const LAST = QUESTIONS.length
let picks = QUESTIONS.map(() => null), at = 0, ticket = 0

const people = (q, place, i) => { const n = per100(q, place, i); return n ? `${n}명` : COUNT[q][place][i] ? '1명 미만' : '0명' }
const ending = (w) => ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '이에요' : '예요')

/* ---------- 객석 ---------- */
const HAIR = ['', '<circle cy="-8.6" r="3.4"/>', '<path d="M-7.4-1a7.4 7.4 0 0 1 14.8 0v8q-7.4 3.4-14.8 0z"/>', '', '<path d="M-8.6 1.5a8.6 8.6 0 0 1 17.2 0z"/>', '<circle cx="-6.6" cy="-5" r="3.2"/><circle cx="6.6" cy="-5" r="3.2"/>']
const LINE = '<path d="M7.4 13L9.6-12"/><path class="f" d="M7.5-13.5L6.2-18.6M9.3-14L9-20.2M11.2-14L11.8-19.8M12.4-12.4L15.4-16"/>'
const ARM = `<g class="arm"><g class="e">${LINE}</g>${LINE}</g>`
const person = (hair, more = '') => `${ARM}<path class="b" d="M-10 44V17.5A9.5 9.5 0 0 1-.5 8h1A9.5 9.5 0 0 1 10 17.5V44z"/><g class="h">${hair === 4 ? '' : HAIR[hair]}<circle r="7.2"/>${hair === 4 ? HAIR[4] : ''}</g>${more}`
function random(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
function order(seed) { const r = random(seed), a = [...Array(100).keys()]; for (let k = 99; k; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]] } return a }
function crowd(seed) {
  const r = random(seed); let s = ''
  for (let k = 0; k < 100; k++) {
    const row = Math.floor(k / 10), x = 10.5 + (k % 10) * 18.9 + (row % 2) * 9 + (r() - .5) * 2.4, y = 30 + row * 18.5 + (r() - .5) * 3
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="p" style="--d:${Math.floor(r() * 420)}ms">${person(Math.floor(r() * HAIR.length))}</g></g>`
  }
  return `<svg class="crowd" viewBox="0 0 200 218" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${s}</svg>`
}
// 손 든 사람 자리. 선택지마다 앞 선택지 다음 사람부터 센다
function raise(svg, q, place, i) {
  const line = order(q * 7 + place.length * 31 + place.charCodeAt(0)), up = new Set()
  if (i != null) { let from = 0; for (let k = 0; k < i; k++) from += per100(q, place, k); for (let k = 0; k < per100(q, place, i); k++) up.add(line[(from + k) % 100]) }
  svg.querySelectorAll('.p').forEach((p, k) => p.classList.toggle('up', up.has(k)))
}
function count(el, q, place, i, mine) {
  const goal = per100(q, place, i), done = () => { el.textContent = people(q, place, i) }
  if (calm.matches || goal < 2) return done()
  const start = performance.now()
  setTimeout(() => mine === ticket && done(), 700) // 화면이 느려도 끝 숫자는 제때 맞춘다
  requestAnimationFrame(function step(now) {
    if (mine !== ticket || now - start > 680) return
    const t = Math.min(1, Math.max(0, now - start) / 620); if (t === 1) return done()
    el.textContent = `${Math.max(1, Math.round(goal * (1 - (1 - t) ** 2)))}명`; requestAnimationFrame(step)
  })
}

/* ---------- 질문 ---------- */
const SIDES = [['KR', '한국'], ['world', '세계']]
$('halls').innerHTML = SIDES.map(([k, name], n) => `<div class="hall" data-place="${k}"><p class="who">${name}에서 답한 100명 가운데</p><p class="sum"><b></b><span>이 같은 답</span></p><div class="seat">${crowd(n + 3)}</div></div>`).join('')
const halls = [...document.querySelectorAll('#halls .hall')]

function steps() {
  $('step').textContent = at < LAST ? `${at + 1}/${LAST}` : '끝'
  $('step').setAttribute('aria-label', at < LAST ? `질문 ${LAST}개 가운데 ${at + 1}번째` : '질문 끝')
  $('me').innerHTML = picks.map((p, k) => `<g transform="translate(${10 + k * 22} 20) scale(.86)"><g class="p${p != null ? ' up' : ''}${k === at ? ' now' : ''}">${person(0)}</g></g>`).join('')
}
function reveal(moving) {
  const i = picks[at], mine = ++ticket
  halls.forEach((h) => {
    const k = h.dataset.place, b = h.querySelector('b')
    h.classList.toggle('open', i != null); raise(h.querySelector('svg'), at, k, i)
    if (i == null) b.textContent = '?명'; else if (moving) count(b, at, k, i, mine); else b.textContent = people(at, k, i)
  })
  $('opts').classList.toggle('open', i != null)
  ;[...$('opts').children].forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.querySelector('small').innerHTML = i == null ? '' : SIDES.map(([p, name]) => `<span>${name} <b>${people(at, p, k)}</b></span>`).join(' ') })
  const other = QUESTIONS[at].options.length
  $('note').textContent = i != null ? `Claude 사용자 100명 가운데 선택지에 없는 답(그 밖)은 한국 ${people(at, 'KR', other)}, 세계 ${people(at, 'world', other)}이에요.`
    : at === 0 ? '질문 여섯 개에 답하면, 같은 질문에 답한 Claude 사용자 가운데 몇\u00a0명이 나와 같은 답을 했는지 보여 드려요.'
    : '하나를 고르면 같은 답을 한 사람이 손을 들어요.'
  $('next').disabled = i == null
  steps()
}
function pick(i) {
  if (picks[at] === i) return
  picks[at] = i; reveal(true)
  $('live').textContent = `한국에서 답한 100명 가운데 ${people(at, 'KR', i)}, 세계에서 답한 100명 가운데 ${people(at, 'world', i)}이 나와 같은 답이에요.`
}
function show(n, focus = true) {
  at = n; $('live').textContent = ''
  const end = at === LAST
  $('ask').hidden = end; $('end').hidden = !end; $('play').classList.toggle('done', end)
  if (end) { ticket++; steps(); finish() } else {
    const q = QUESTIONS[at]
    $('q').textContent = q.ask
    $('opts').innerHTML = q.options.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="false"><span class="o">${o}</span><small></small></button>`).join('')
    $('prev').disabled = at === 0; $('next').textContent = at === LAST - 1 ? '결과' : '다음'
    reveal(false)
  }
  if (focus) { scrollTo({ top: 0, behavior: 'instant' }); (end ? $('end').querySelector('h2') : $('q')).focus({ preventScroll: true }) }
}
$('opts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i) })
$('prev').onclick = () => show(at - 1)
$('skip').onclick = () => { picks[at] = null; show(at + 1) }
$('next').onclick = () => show(at + 1)

/* ---------- 끝 ---------- */
function finish() {
  const top = rank(picks), box = $('end'), n = picks.filter((p) => p != null).length
  const row = (q) => {
    const i = picks[q], cols = [...SIDES, ...(top[0] && top[0].place !== 'KR' ? [[top[0].place, PLACE[top[0].place]]] : [])]
    return `<li><p>${QUESTIONS[q].ask}</p>${i == null ? '<strong>여기 없음</strong>' : `<strong>${QUESTIONS[q].options[i]}</strong><small>${cols.map(([p, name]) => `<span>${name} <b>${people(q, p, i)}</b></span>`).join(' ')}</small>`}</li>`
  }
  if (!top.length) {
    box.innerHTML = `<div class="near"><h2 tabindex="-1">고른 답이 없어서<br>견줄 수 없어요</h2><p>하나만 골라도 닮은 나라를 볼 수 있어요.</p></div><div class="acts"><button type="button" class="main" data-do="again">다시 해 보기</button><button type="button" class="plain" data-do="back">이전</button></div><div class="halls"><div class="hall"><div class="seat">${crowd(3)}</div></div><div class="hall"><div class="seat">${crowd(4)}</div></div></div>`
    return
  }
  const e = edges(picks, 'KR'), name = PLACE[top[0].place], one = n === 1
  const card = (x, label, k) => `<div class="hall open"><p class="who">${label}</p><p class="ans">${QUESTIONS[x.q].options[x.i]}</p><p class="sum">100명 가운데 <b>${people(x.q, 'KR', x.i)}</b></p><div class="seat" data-q="${x.q}" data-i="${x.i}">${crowd(k)}</div></div>`
  const text = `[${NAME}] ${one ? '내 답이 가장 많이 나온' : '내 답과 가장 닮은'} 나라는 ${name}${ending(name)}. 「${QUESTIONS[e.rare.q].options[e.rare.i]}」, 한국에서 답한 100명 가운데 ${people(e.rare.q, 'KR', e.rare.i)}이 같은 답이에요. (Claude 사용자 인터뷰 자료) ${document.querySelector('link[rel=canonical]').href}`
  box.innerHTML = `<div class="near"><h2 tabindex="-1"><span>${one ? '이 답이 가장 많이 나온 나라' : '내 답과 가장 닮은 나라'}</span> ${name}</h2><p>Claude 사용자를 1,000명 넘게 인터뷰한 ${PLACES.length}곳 가운데 답 ${n}개로 재미 삼아 골랐어요. 그다음은 ${PLACE[top[1].place]}, ${PLACE[top[2].place]} 순서예요.</p></div>
    <div class="acts"><button type="button" class="main" data-do="copy">결과 문장 복사</button><button type="button" class="plain" data-do="again">처음부터</button><button type="button" class="plain" data-do="back">이전</button><p class="said" id="said"></p><textarea id="text" readonly hidden rows="5" aria-label="결과 문장"></textarea></div>
    <div class="halls${one ? ' one' : ''}">${one ? card(e.common, '한국에서 같은 답을 한 사람', 3) : card(e.common, '한국에서 가장 흔한 내 답', 3) + card(e.rare, '한국에서 가장 드문 내 답', 4)}</div>
    <div class="all"><h3>내 답 모아 보기</h3><p>나라별로 답한 사람을 100명으로 줄였을 때, 나와 같은 답을 한 사람&nbsp;수예요.</p><ol>${QUESTIONS.map((_, q) => row(q)).join('')}</ol></div>`
  $('text').value = text
  const up = () => box.querySelectorAll('.seat').forEach((s) => raise(s.firstChild, +s.dataset.q, 'KR', +s.dataset.i))
  if (calm.matches) up(); else { box.getBoundingClientRect(); requestAnimationFrame(up) }
}
async function copy() {
  const t = $('text'); let ok = false
  try { await navigator.clipboard.writeText(t.value); ok = true } catch {
    const from = document.activeElement
    t.hidden = false; t.focus({ preventScroll: true }); t.select()
    try { ok = document.execCommand('copy') } catch { ok = false }
    if (ok) { t.hidden = true; from?.focus({ preventScroll: true }) }
  }
  if (ok) t.hidden = true
  $('said').textContent = $('live').textContent = ok ? '문장을 복사했어요.' : '자동 복사가 막혀 있어요. 아래 문장을 직접 복사해 주세요.'
}
$('end').addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]'); if (!b) return
  if (b.dataset.do === 'copy') copy()
  if (b.dataset.do === 'back') show(LAST - 1)
  if (b.dataset.do === 'again') { picks = QUESTIONS.map(() => null); show(0) }
})
show(0, false)
