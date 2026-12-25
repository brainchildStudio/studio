// 릴스 화면. 녹화하는 쪽이 __reel(초) 를 부르면 그 순간을 그린다. 실제 시간은 쓰지 않는다.
import { GROUPS, toDots, seats, label } from './engine.js'
import { MONTHS, SHARE } from './data.js'
import { INK, HOT, layout, mix, ease, hop, bubble } from './stage.js'

const LAST = MONTHS.length - 1, FROM = 1.2, STEP = 0.54, MOVE = 0.44
const COUNT = SHARE.kr.map(toDots), ROWS = seats(SHARE.kr)
const W = 500, H = 568

document.documentElement.classList.add('reel')
document.body.innerHTML = `<main><h1>대화 100개</h1><p class="lead">한국에서 Claude와 나눈 대화를 100개로 줄이면</p><p class="month"></p>
<div class="stage"><canvas width="${W * 2}" height="${H * 2}"></canvas>${GROUPS.map((g) => `<div class="pile"><b></b><span>${g.name}</span></div>`).join('')}</div>
<p class="src">Claude Code에서 한 일은 빠진 비율이에요<br>출처 Anthropic Economic Index (2026-10), CC BY, 주제를 다시 묶음</p></main>`
const lay = layout(W, H, [2, 3, 4], { label: 58, nameW: 17 })
const c = document.querySelector('canvas').getContext('2d', { willReadFrequently: true })
const piles = [...document.querySelectorAll('.pile')], month = document.querySelector('.month')
piles.forEach((b, g) => { const q = lay.cells[g]; b.style.cssText = `left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px` })

function draw(sec) {
  const at = (Math.max(0, sec) - FROM) / STEP, m = Math.min(LAST, Math.max(0, Math.floor(at) + 1) || 0)
  month.textContent = label(MONTHS[m])
  piles.forEach((b, g) => { b.firstChild.textContent = COUNT[m][g] })
  c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, W, H)
  const air = [], slide = ease(Math.min(1, Math.max(0, (sec - FROM - (m - 1) * STEP) / MOVE)))
  const now = COUNT[m].map(lay.lean), was = m ? COUNT[m - 1].map(lay.lean) : now, lean = now.map((v, g) => was[g] + (v - was[g]) * slide)
  for (let i = 0; i < 100; i++) {
    let k = m
    while (k > 0 && ROWS[k][i] === ROWS[k - 1][i]) k--
    const to = lay.spot(...ROWS[m][i]), age = sec - FROM - (k - 1) * STEP
    if (!k || age > MOVE + 0.75) { bubble(c, to[0] + lean[ROWS[m][i][0]], to[1], lay.p, mix(INK, INK, 0)); continue }
    const t = Math.min(1, Math.max(0, age / MOVE)), hot = 1 - Math.min(1, Math.max(0, (age - MOVE - 0.3) / 0.45))
    const q = hop(lay.spot(...ROWS[k - 1][i]), to, t)
    air.push([[q[0] + lean[ROWS[k - 1][i][0]] * (1 - t) + lean[ROWS[m][i][0]] * t, q[1]], hot])
  }
  for (const [q, hot] of air) bubble(c, ...q, lay.p, mix(INK, HOT, hot), 1, hot, sec * 9)
}
await document.fonts.load('700 40px "Pretendard Variable"', document.body.textContent + '0123456789').catch(() => {})
await document.fonts.ready
draw(0)
Object.assign(window, { __reel: draw, __ready: true })
