import { GROUPS, toDots, settle, moved, label, peak, versus, topic } from './engine.js'
import { MONTHS, SHARE, TOPICS } from './data.js'
import { INK, HOT, DIM, layout, mix, hop, bubble } from './stage.js'

const LAST = MONTHS.length - 1, STEP = 16000 / LAST, SWITCHED = ['2026-04', '2026-09', '2026-10'], ETC = GROUPS.length - 1
const $ = (id) => document.getElementById(id)
const DOTS = { kr: SHARE.kr.map(toDots), world: SHARE.world.map(toDots) }
const MOVED = { kr: moved(SHARE.kr), world: moved(SHARE.world) }

if (new URLSearchParams(location.search).has('reel')) import('./reel.js')
else start()

function start() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const stage = $('stage'), cv = stage.querySelector('canvas'), c = cv.getContext('2d')
  const piles = [...stage.querySelectorAll('button')], time = $('time'), chart = $('chart'), range = $('range')
  let place = 'kr', month = calm.matches ? LAST : 0, pick = -1, playing = false, lay
  let row = settle(null, DOTS.kr[month]), face = 1, raf = 0, timer = 0, speak = 0, auto = 0, held = false, dim = 0, before = 0
  const dots = row.map(() => ({ x: 0, y: 0, seen: 0, from: [0, 0], t0: -1e9, dur: 1, moved: false, old: 0 }))
  let lean = GROUPS.map(() => 0)

  // ---------- 점 ----------
  const wake = () => { if (!raf) { before = performance.now(); raf = requestAnimationFrame(draw) } }
  function draw(now) {
    raf = 0
    let busy = false
    const near = (v, to, ms) => { if (calm.matches || Math.abs(to - v) < 0.01) return to; busy = true; return v + (to - v) * (1 - Math.exp(-Math.max(0, now - before) / ms)) }
    face = near(face, place === 'kr' ? 1 : -1, 90)
    dim = near(dim, pick < 0 ? 0 : 1, 70)
    lean = lean.map((v, g) => near(v, lay.lean(DOTS[place][month][g]), 80))
    before = now
    const k = cv.width / lay.W
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, lay.W, lay.H + 60)
    const air = []
    dots.forEach((d, i) => {
      const [g, s] = row[i], to = lay.spot(g, s), age = now - d.t0, t = Math.min(1, Math.max(0, age / d.dur))
      ;[d.x, d.y] = t < 1 ? hop(d.from, to, t) : to
      const x = d.x + lean[d.old] * (1 - t) + lean[g] * t
      d.seen = x
      const hot = d.moved ? 1 - Math.min(1, Math.max(0, (age - d.dur - 260) / 420)) : 0
      if (t < 1 || hot > 0) busy = true
      const rest = g === pick || pick < 0 ? INK : INK.map((v, j) => v + (DIM[j] - v) * dim)
      if (hot > 0) air.push([x, d.y, rest, hot]); else bubble(c, x, d.y, lay.p, mix(rest, rest, 0), face)
    })
    for (const [x, y, rest, hot] of air) bubble(c, x, y, lay.p, mix(rest, HOT, hot), face, hot, now / 110)
    if (busy) wake()
  }
  function send(ms, gap) {
    const next = settle(row, DOTS[place][month]), now = performance.now()
    let n = 0
    dots.forEach((d, i) => {
      if (next[i] === row[i]) return
      Object.assign(d, { old: row[i][0], from: [d.seen - lean[row[i][0]], d.y], t0: calm.matches ? -1e9 : now + n++ * gap, dur: ms, moved: !calm.matches })
    })
    row = next
    wake()
  }

  // ---------- 글 ----------
  function words() {
    const n = DOTS[place][month], other = place === 'kr' ? 'world' : 'kr'
    $('month').textContent = label(MONTHS[month])
    piles.forEach((b, g) => {
      b.firstChild.textContent = n[g]
      b.setAttribute('aria-label', `${GROUPS[g].name} ${n[g]}개`)
      b.setAttribute('aria-pressed', g === pick)
    })
    stage.classList.toggle('picked', pick >= 0)
    range.value = month
    range.setAttribute('aria-valuetext', label(MONTHS[month]))
    const name = place === 'kr' ? '한국' : '세계', now = label(MONTHS[LAST]), code = peak(DOTS[place], 1)
    $('cap').innerHTML = pick < 0 ? (month ? `앞 달에서 자리를 옮긴 말풍선 <b>${MOVED[place][month]}개</b>` : '여기서부터 달마다 자리를 옮겨요')
      : pick === ETC ? `<i${place === 'kr' ? '' : ' class="w"'}></i>${name} <b>${n[pick]}개</b>`
      : `<i></i>한국 <b>${DOTS.kr[month][pick]}개</b><i class="w"></i>세계 <b>${DOTS.world[month][pick]}개</b>`
    if (pick < 0) {
      $('fact').textContent = `${place === 'kr' ? '' : '세계에서 '}100개 중 ${code.most}개까지 갔던 개발, ${now}은 ${code.last}개예요`
      $('more').textContent = `${name}에서 Claude와 나눈 대화를 100개로 줄였어요.\n코딩 전용 도구(Claude Code)에서 한 일은 빠져 있어요. 양이 아니라 몫이에요.`
    } else {
      const s = peak(DOTS[place], pick), v = versus(DOTS.kr, DOTS.world, pick), one = s.at.length === 1
      const when = s.last === s.most ? `${now}이 ${s.most}개로 가장 많${one ? '아요' : '던 때와 같아요'}`
        : `${one ? `${label(MONTHS[s.at[0]])} ${s.most}개로 가장 많았고` : `가장 많던 달에 ${s.most}개였고`} ${now}은 ${s.last}개예요`
      $('fact').textContent = `${place === 'kr' ? '' : '세계에서 '}${topic(GROUPS[pick].name)} ${when}`
      $('more').textContent = pick === ETC ? '분류되지 않았거나 공개되지 않은 Claude 대화의 몫까지 더했어요.'
        : `Claude 대화 가운데 ${GROUPS[pick].note} 쪽이에요.${pick === 1 ? ' Claude Code에서 한 일은 빠져 있어요.' : ''}\n${MONTHS.length}개월 중 한국이 세계보다 많은 달 ${v.more}개월, 같은 달 ${v.same}개월`
    }
    for (const b of document.querySelectorAll('[data-place]')) b.setAttribute('aria-pressed', b.dataset.place === place)
    clearTimeout(speak)
    if (!playing) speak = setTimeout(() => { $('live').textContent = pick >= 0 ? `${$('fact').textContent}. ${$('more').textContent} ${label(MONTHS[month])} ${$('cap').textContent.replace('개세계', '개, 세계')}` : `${label(MONTHS[month])} ${name}. ${GROUPS.map((q, i) => `${q.name} ${n[i]}개`).join(', ')}` }, 600)
    cursor()
  }

  // ---------- 달 막대 ----------
  const PAD = 14, AXIS = 30
  let tw = 0, th = 0
  const tx = (m) => PAD + (m / LAST) * (tw - PAD * 2)
  function graph() {
    tw = time.clientWidth; th = time.clientHeight
    chart.setAttribute('viewBox', `0 0 ${tw} ${th}`)
    const base = th - AXIS, cut = (m) => tx(MONTHS.indexOf(m) - 0.5), step = (tw - PAD * 2) / LAST
    let out = SWITCHED.map((m) => `<line class="cut" x1="${cut(m)}" x2="${cut(m)}" y1="0" y2="${base}"/>`).join('')
    if (pick < 0) {
      const most = Math.max(...MOVED.kr, ...MOVED.world), w = Math.min(18, step * 0.62)
      out += MOVED[place].map((n, m) => { const h = 4 + (n / most) * (base - 10); return `<rect data-m="${m}" x="${tx(m) - w / 2}" y="${base - h}" width="${w}" height="${h}" rx="${Math.min(4, w / 2)}"/>` }).join('')
    } else {
      const line = (k) => SHARE[k].map((v) => v[pick]), show = pick === ETC ? [place] : ['world', 'kr'], most = Math.max(...show.flatMap(line))
      const path = (v) => v.map((y, m) => `${m ? 'L' : 'M'}${tx(m).toFixed(1)} ${(base - 3 - (y / most) * (base - 12)).toFixed(1)}`).join('')
      out += `<path class="base" d="M${PAD} ${base}H${tw - PAD}"/>${show.map((k) => `<path class="${k}" d="${path(line(k))}"/>`).join('')}`
    }
    out += [[0, 'start', label(MONTHS[0])], ...MONTHS.flatMap((m, i) => (i > 5 && i < LAST - 4 && m.endsWith('-01') ? [[i, 'middle', stage.clientWidth < 330 ? label(m).slice(0, 5) : label(m)]] : [])), [LAST, 'end', label(MONTHS[LAST]).slice(6)]]
      .map(([m, a, t]) => `<text x="${m === 0 ? 4 : m === LAST ? tw - 4 : tx(m)}" y="${th - 4}" text-anchor="${a}">${t}</text>`).join('')
    chart.innerHTML = `${out}<g id="cursor"><path d="M0 0V${base}"/><circle cy="${base}" r="9"/></g>`
    cursor()
  }
  function cursor() {
    const q = $('cursor')
    if (!q) return
    q.setAttribute('transform', `translate(${tx(month)} 0)`)
    for (const r of chart.querySelectorAll('rect')) r.classList.toggle('past', +r.dataset.m <= month)
  }

  // ---------- 조작 ----------
  function to(m, ms = 300, gap = 5) {
    m = Math.min(LAST, Math.max(0, m))
    if (m === month) return
    month = m; send(ms, gap); words()
  }
  function play(on) {
    clearTimeout(timer); clearTimeout(auto)
    playing = on; held = false
    $('go').classList.toggle('on', on)
    $('go').lastElementChild.textContent = on ? '멈춤' : '재생'
    if (on) timer = setTimeout(tick, STEP)
  }
  function tick() {
    to(month + 1, 460, 14)
    if (month === LAST) { play(false); words() } else timer = setTimeout(tick, STEP)
  }
  function choose(g) { clearTimeout(auto); pick = g === pick ? -1 : g; words(); graph(); wake() }

  $('go').onclick = () => { if (!playing && month === LAST) to(0, 520, 4); play(!playing); words() }
  $('again').onclick = () => { to(0, 520, 4); play(!calm.matches); words() }
  range.oninput = () => { play(false); to(+range.value) }
  const seek = (e) => to(Math.round(((e.clientX - time.getBoundingClientRect().left - PAD) / (tw - PAD * 2)) * LAST))
  // 손가락은 가로로 움직이거나 제자리에서 뗄 때만 달을 바꾼다. 세로로 넘기다 스친 것은 넘긴다
  let press = null
  const grab = (e) => { play(false); time.setPointerCapture(e.pointerId); seek(e); words() }
  time.onpointerdown = (e) => {
    if (e.button || !e.isPrimary) return
    if (e.pointerType === 'touch') { press = [e.clientX, e.clientY]; return }
    grab(e); time.classList.add('hand'); range.focus({ preventScroll: true }); e.preventDefault()
  }
  time.onpointermove = (e) => {
    if (press) { const x = Math.abs(e.clientX - press[0]), y = Math.abs(e.clientY - press[1]); if (x > 7 && x > y) { press = null; grab(e) } } else if (time.hasPointerCapture(e.pointerId)) seek(e)
  }
  time.onpointerup = (e) => { if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 8) { play(false); seek(e); words() } press = null }
  time.onpointercancel = () => { press = null }
  range.onblur = range.onkeydown = () => time.classList.remove('hand')
  // 가려진 탭에서는 멈췄다가 돌아오면 잇는다
  document.addEventListener('visibilitychange', () => { if (document.hidden) { const was = playing; if (was) play(false); held = was } else if (held) play(true); words() })
  for (const b of document.querySelectorAll('[data-place]')) b.onclick = () => { clearTimeout(auto); if (place === b.dataset.place) return; place = b.dataset.place; send(520, 8); words(); graph() }
  piles.forEach((b, g) => { b.onclick = (e) => { e.stopPropagation(); choose(g) } })
  stage.onclick = () => { if (pick >= 0) choose(pick) }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && pick >= 0) choose(pick) })

  function fit() {
    const W = stage.clientWidth, H = stage.clientHeight, k = Math.min(3, devicePixelRatio || 1)
    const wide = matchMedia('(min-width: 1000px)').matches
    lay = layout(W, H, W < 620 ? [2, 3, 4] : !wide ? [4, 5] : [9], wide ? { label: 84, nameW: 17, max: 40 } : { label: 46 })
    cv.width = Math.round(W * k); cv.height = Math.round(H * k)
    piles.forEach((b, g) => { const q = lay.cells[g]; b.style.cssText = `left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px` })
    lean = DOTS[place][month].map(lay.lean)
    dots.forEach((d, i) => { [d.x, d.y] = lay.spot(...row[i]); d.t0 = -1e9; d.moved = false })
    if (raf) cancelAnimationFrame(raf)
    before = performance.now(); draw(before); graph()
  }

  // ---------- 아래 부분 ----------
  // 배수는 로그로 놓아 2배와 절반이 가운데에서 같은 거리에 온다
  const at = (t) => 50 + (Math.log2(t) / Math.log2(2.1)) * 50
  const part = (name, list, cls) => `<h3>${name}</h3><ul class="${cls}">${list.map((t) => `<li><span class="n">${t.name}</span><span class="bar" aria-hidden="true"><i style="left:${Math.min(50, at(t.times))}%;right:${100 - Math.max(50, at(t.times))}%"></i></span><b>${t.times.toFixed(2)}배</b><small>한국 ${t.kr.toFixed(2)}%, 세계 ${t.world.toFixed(2)}%</small></li>`).join('')}</ul>`
  $('topics').innerHTML = part('세계보다 몫이 큰 일', TOPICS.filter((t) => t.times >= 1), 'up') + part('세계보다 몫이 작은 일', TOPICS.filter((t) => t.times < 1), 'down')
  const table = () => { $('table').innerHTML = `<caption>${place === 'kr' ? '한국' : '세계'}, 100개 중 개수</caption><thead><tr><th scope="col">달</th>${GROUPS.map((g) => `<th scope="col">${g.name}</th>`).join('')}</tr></thead><tbody>${MONTHS.map((m, i) => `<tr><th scope="row">${label(m)}</th>${DOTS[place][i].map((n) => `<td>${n}</td>`).join('')}</tr>`).join('')}</tbody>` }
  document.querySelector('details').ontoggle = table
  document.querySelector('.seg').addEventListener('click', table)

  document.documentElement.classList.add('on')
  range.max = LAST
  words(); fit()
  new ResizeObserver(() => { if (stage.clientWidth !== lay.W || stage.clientHeight !== lay.H) fit() }).observe(stage)
  if (!calm.matches) auto = setTimeout(() => { if (document.hidden) held = true; else { play(true); words() } }, 700)
}
