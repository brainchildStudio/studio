(async () => {
  const BRAND = '로또 한 장'      // 이름(12-31 확정). index.html 의 title 과 같게 둔다
  const FIRST = 312, READ = 3.2, WEEKLY = 5      // 처음 멈추는 높이(m), 내 번호 앞에서 글을 읽을 시간(초), 기간을 셈할 때 한 주에 사는 장수
  const { N, TOP, pick, numbers, find, winner, metres, sheets, same, label, wait } = Lotto, { S: SIDE, TH } = Tower
  const $ = (id) => document.getElementById(id), root = document.documentElement, stage = $('stage'), calm = matchMedia('(prefers-reduced-motion: reduce)'), Q = new URLSearchParams(location.search)
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }, ease = (t) => t * t * t * (t * (6 * t - 15) + 10), won = (n) => n.toLocaleString('ko-KR')
  const PER = TH * 1000 / Lotto.SHEET_MM      // 그려진 종이 한 장이 실제로 몇 장 두께인지(514장)
  const MAXN = N - 1

  /* ---------- 상태 ---------- */
  // phase: load → first 첫 화면 → find 번호판 → mine 내 번호로 → go 1등 번호로 → result 결과 → back 번호판으로 돌아가는 중
  const st = { phase: 'load', pos: 0, scroll: 0, blur: 0, pull: 0.44, panel: 0 }      // pos: 지금 위치(장, 실수). scroll: 눈앞으로 지나간 장수
  let round = Object.freeze({ win: winner() })      // 1등은 번호를 고르기 전에 정하고, 다른 번호를 고르러 갈 때까지 바꾸지 않는다
  let L = null, view = null, raf = 0, last = 0, move = null, vel = 0, dragPx = 0, seq = null, got = null, hero = 0, startAt = 0      // hero: 지금 위치에서 삐져나오는 종이
  let six = [], leaving = false      // 고른 번호(작은 수부터). 이 기기에만 남기고, 저장이 막혀 있으면 화면이 열려 있는 동안만 기억한다
  try { const a = JSON.parse(localStorage.getItem('my-six')); if (Array.isArray(a) && a.length < 7 && new Set(a).size === a.length && a.every((x) => Number.isInteger(x) && x > 0 && x < 46)) six = a.sort((p, q) => p - q) } catch {}
  const MINE = 0, WIN = 1, cards = [null, null]      // 종이 두 장: { n 장 번호(-1 이면 지금 위치), u 펼친 정도, side, ink }
  const heightNow = () => metres(clamp(st.pos, 0, MAXN))
  const setPhase = (p) => { st.phase = stage.dataset.phase = p; $('go').inert = p !== 'first'; $('six').inert = p !== 'find'; $('way').inert = !auto(); $('panel').inert = p !== 'result' }
  const auto = () => st.phase === 'mine' || st.phase === 'go'      // 저절로 움직이는 중. 밀기와 휠을 받지 않는다
  const say = (t) => { $('say').textContent = t }

  /* ---------- 배치 ---------- */
  function measure() {
    const c = getComputedStyle($('svh')), pad = ['Top', 'Right', 'Bottom', 'Left'].map((k) => parseFloat(c['padding' + k]) || 0), w = root.clientWidth, h = $('svh').offsetHeight || innerHeight, wide = w > h * 1.05, low = wide && h < 520
    const k = wide ? clamp(h / 740, 0.92, 1.35) : clamp(Math.min(w / 390, h / 780), 0.9, 1.35), band = Math.round((low ? 58 : wide ? 84 : 86) * k) + pad[2]
    const v = { w, h, wide, low, k, band, pad, pw: wide ? Math.round(clamp(w * 0.36, 340, 430) + pad[1]) : w }
    v.y1 = pad[0] + (low ? 60 : wide ? 84 * k : 216 * k); v.y0 = h - band - (low ? 40 : 58) * k      // 0m 와 570m 가 놓이는 세로 자리
    v.cx = wide ? (low ? 0.46 : 0.43) : 0.262; v.tower = wide ? Math.min(h * 0.40, w * 0.24) : w * 0.455; v.pitch = wide ? [25, 14, -12] : [28, 18, -24]
    v.clear = wide ? [0.42, -0.52, low ? 0.10 : 0.45] : [0.02, -3, 3]      // 구름을 비울 곳: 이 오른쪽, 이 왼쪽이면서 이 위쪽
    // 번호 고르기: 폰은 5칸 9줄, 낮은 화면은 9칸 5줄. 한 칸은 44px 아래로 줄이지 않는다
    const flat9 = wide && h < 640, room = h - pad[0] - band - (flat9 ? 60 : 100 * k) - 12; v.cols = flat9 ? 9 : room < 396 ? 6 : 5; v.cell = Math.floor(clamp((room - (wide ? 24 : 58)) / Math.ceil(45 / v.cols), 44, (wide ? 72 : 52) * (flat9 ? 1 : k))); root.classList.toggle('flat9', flat9); root.classList.toggle('tall', wide && h - band > 640 * k)
    const y = root.style; y.setProperty('--cols', v.cols); y.setProperty('--cell', v.cell + 'px'); y.setProperty('--k', k); y.setProperty('--band', band + 'px'); y.setProperty('--pw', v.pw + 'px'); y.setProperty('--cx', v.cx * 100); y.setProperty('--tw', v.tower + 'px'); root.classList.toggle('wide', wide); root.classList.toggle('low', low); root.classList.toggle('tight', wide && $('top').getBoundingClientRect().right + 12 > w - $('six').offsetWidth)      // 번호판이 왼쪽 제목을 자르면 제목을 숨긴다
    stage.style.height = h + 'px'; v.panelH = wide ? h : $('panel').offsetHeight; v.free = wide ? [w - v.pw, h] : [w, h - v.panelH]
    v.r0 = wide ? h - 40 * k : Math.max(v.y1 + 60, v.free[1] - 34 * k); v.r1 = pad[0] + 34 * k; v.rcx = wide ? 0.5 * v.free[0] / w : 0.5
    v.px = TH * v.tower / (SIDE * 1.404)      // 그려진 종이 한 장의 화면 높이(px). 밀기가 이 값으로 나눈다
    return v
  }
  const yOf = (m) => mix(mix(L.y0, L.r0, st.panel), mix(L.y1, L.r1, st.panel), clamp(m / TOP))
  /** 카메라 앞에 든 종이가 놓일 곳(px)과 크기 */
  function table() {
    const p = st.panel, a = { x: L.w / 2, y: L.pad[0] + (L.h - L.band - L.pad[0]) * 0.49, s: Math.min(L.w * 0.76, (L.h - L.band - L.pad[0]) * (L.low ? 0.84 : 0.62), 560) }, room = L.free[1] - L.pad[0], b = { x: L.free[0] * (L.wide ? 0.46 : 0.40), y: L.pad[0] + room * (L.wide ? 0.5 : 0.5), s: Math.min(L.free[0] * (L.wide ? 0.60 : 0.63), room * (L.low ? 0.80 : 0.74), 560) }
    return { x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), s: mix(a.s, b.s, p) }
  }

  /* ---------- 그리기 ---------- */
  const at = (el, x, y) => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` }
  function paint() {
    const h = heightNow(), y = yOf(h), cx = mix(L.cx, L.rcx, st.panel), desk = table(), slot = (c, i) => c && { h: metres(c.n < 0 ? clamp(st.pos, 0, MAXN) : c.n), u: c.u, side: c.side, ink: c.ink, pull: i === hero ? st.pull : 0.44, at: desk }
    if (view) st.lift = view.draw({ h, y, cx, scroll: st.scroll, blur: st.blur, heroes: cards.map(slot) })
    const low = (1 - smooth(50, 150, h)) * (1 - st.panel); if (low !== st.low) { st.low = low; $('veil').style.setProperty('--low', low.toFixed(3)) }
    const top3 = smooth(430, 540, h) * (1 - st.panel); if (top3 !== st.high) { st.high = top3; $('veil').style.setProperty('--high', top3.toFixed(3)) }
    if (st.phase === 'mine') at($('here'), L.wide ? (view ? view.tip(h, 0.44)[0] : L.cx * L.w + L.tower / 2) + 22 * L.k : L.w - L.pad[1] - 22, y)
    const top = yOf(TOP), len = yOf(0) - top; at($('rule'), L.wide ? (L.pad[1] - L.pw) * st.panel : 0, top); $('ticks').style.height = $('rule').style.height = len + 'px'
    if (got) { const there = !$('first').classList.contains('trip'), a = yOf(metres(got.mine)) - top, b = there ? yOf(metres(got.win)) - top : y - top, gap = 29 * L.k, d = b - a, push = there && Math.abs(d) < gap ? (gap - Math.abs(d)) / 2 * (d < 0 ? -1 : 1) : 0; at($('mine'), 0, a); at($('first'), 0, b); $('mine').style.setProperty('--push', -push + 'px'); $('first').style.setProperty('--push', push + 'px') }
    const way = $('way').style; way.transform = L.wide && st.panel ? `translateY(${(st.panel * 101).toFixed(2)}%)` : ''; way.visibility = L.wide && st.panel === 1 ? 'hidden' : ''; $('go').style.transform = st.phase === 'back' ? way.transform : ''
    const pn = $('panel'); pn.style.visibility = st.panel > 0.001 || st.phase === 'result' ? 'visible' : 'hidden'; pn.style.transform = L.wide ? `translateX(${((1 - st.panel) * 100).toFixed(2)}%)` : `translateY(${((1 - st.panel) * 100).toFixed(2)}%)`
  }

  /* ---------- 움직임. 할 일이 없으면 멈추고, 화면이 가려져도 멈춘다 ---------- */
  let drawn = ''      // 마지막으로 그린 상태. 같으면 다시 그리지 않는다(내 번호 앞에서 글을 읽는 동안)
  function wake() { drawn = ''; if (!raf && !document.hidden && L) { last = 0; raf = requestAnimationFrame(tick) } }
  const gain = (v) => { const t = clamp((Math.abs(v) - 45) / 800, 0, 1.1); return 1 + 6000 * t * t }      // 천천히 밀면 한 장씩, 빠르게 밀면 수천 장씩
  function tick(now) {
    raf = 0; const dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60; last = now; const t0 = performance.now(), before = st.pos; let ds = 0, busy = false
    const h = heightNow(), lock = 1 - smooth(9, 24, Math.min(h, TOP - h))      // 바닥과 꼭대기가 보일 때는 종이가 탑에 붙어 움직인다
    if (move === 'drag') { const s = dragPx / L.px; dragPx = 0; vel = mix(vel, s / dt, 1 - Math.exp(-dt / 0.045)); st.pos += s * gain(vel); ds = mix(s, (st.pos - before) / PER, lock); busy = true }
    else if (move === 'fling') { vel *= Math.exp(-dt / 0.62); const s = vel * dt; st.pos += s * gain(vel); ds = mix(s, (st.pos - before) / PER, lock); if (Math.abs(vel) < 8) { move = null; st.pos = pick(st.pos) } busy = true }
    else if (move === 'seek') { const d = st.to - st.pos; st.pos = Math.abs(d) < 0.6 ? st.to : st.pos + d * (1 - Math.exp(-dt / (calm.matches ? 0.02 : 0.1))); if (st.pos === st.to) move = null; busy = true }
    if (seq) { busy = true; seq.t += dt; while (seq) { const s = seq.list[seq.i]; if (seq.t < s.d) { s.f?.(s.d ? seq.t / s.d : 1); break } seq.t -= s.d; s.f?.(1); const q = seq; s.end?.(); if (seq !== q) break; if (++seq.i >= seq.list.length) { const done = seq.done; seq = null; done?.() } } }
    if (st.pos < 0 || st.pos > MAXN) { st.pos = clamp(st.pos, 0, MAXN); vel = 0; if (move === 'fling') move = null }
    if (!ds) ds = (st.pos - before) / PER
    const cap = 2600 * dt; ds = ds / (1 + Math.abs(ds) / cap);
    st.scroll += ds; const sp = Math.abs(ds) / dt, b = smooth(500, 1900, sp), k = 1 - Math.exp(-dt / 0.09); st.blur = Math.abs(b - st.blur) < 0.004 ? b : mix(st.blur, b, k)
    const pull = st.fly ? 0 : sp > 260 && st.phase !== 'load' ? 0.20 : 0.44; st.pull = Math.abs(pull - st.pull) < 0.0015 ? pull : mix(st.pull, pull, 1 - Math.exp(-dt / 0.13)); if (st.blur !== b || st.pull !== pull) busy = true
    const state = [st.phase, st.pos, st.scroll, st.blur, st.pull, st.panel, hero, ...cards.map((c) => c && `${c.n} ${c.u}`)].join(); if (state !== drawn) { paint(); drawn = state; V.watch?.(dt * 1000, performance.now() - t0) }
    if (!raf) { if (busy) raf = requestAnimationFrame(tick); else last = 0 }      // paint 앞에서 다음 동작이 이미 예약됐으면 겹쳐 돌지 않는다
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0; if (move === 'drag') letGo() } else wake() })
  function play(list, done) { seq = { list, i: 0, t: 0, done }; wake() }

  /* ---------- 첫 화면에서 탑 둘러보기. 안 해도 된다 ---------- */
  const free = () => st.phase === 'first'
  function halt() { if (!free()) return; seq = null; st.fly = false }
  function seek(n, instant) { if (!free()) return; halt(); st.to = pick(n); move = 'seek'; vel = 0; if (instant) { st.pos = st.to; move = null } wake() }
  let grab = null
  function letGo() { grab = null; stage.classList.remove('held'); if (move === 'drag') { if (Math.abs(vel) < 30 || calm.matches) { move = null; vel = 0; st.pos = pick(st.pos) } else move = 'fling' } wake() }
  stage.addEventListener('pointerdown', (e) => {
    if (e.button || !free() || grab || e.target.closest('button')) return; halt()
    stage.setPointerCapture(e.pointerId); stage.classList.add('held'); if (e.pointerType !== 'touch') e.preventDefault(); grab = { id: e.pointerId, y: e.clientY, time: e.timeStamp }; move = 'drag'; vel = 0; dragPx = 0; wake()
  })
  stage.addEventListener('pointermove', (e) => { if (!grab || grab.id !== e.pointerId) return; dragPx += e.clientY - grab.y; grab.y = e.clientY; grab.time = e.timeStamp })
  for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, (e) => { if (!grab || grab.id !== e.pointerId) return; if (e.timeStamp - grab.time > 90) vel = 0; letGo() })
  stage.addEventListener('wheel', (e) => { if (!free()) return; e.preventDefault(); halt(); const px = -e.deltaY * (e.deltaMode ? 24 : 1); vel = clamp(vel * 0.4 + px / L.px * 5, -1500, 1500); move = 'fling'; wake() }, { passive: false })
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key
    if (auto()) { if (k === 'Escape') { e.preventDefault(); skip() } else if (e.repeat && (k === 'Enter' || k === ' ')) e.preventDefault(); return }
    if (st.phase === 'find') { if (k === 'Escape') { e.preventDefault(); shut() } else arrows(e); return }
    if (!free() || e.target !== document.body) return
    const from = move === 'seek' ? st.to : pick(st.pos), m = { ArrowUp: 5, ArrowDown: -5, PageUp: 50, PageDown: -50 }[k]
    if (m) seek(from + sheets(m)); else if (k === 'Home') seek(0); else if (k === 'End') seek(MAXN); else return; e.preventDefault()
  })

  /* ---------- 번호판 ---------- */
  const cells = Array.from({ length: 45 }, (_, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => toggle(i + 1)); return b }); $('grid').append(...cells)
  function show(note) {
    const n = 6 - six.length; $('six').classList.toggle('full', !n); $('left').textContent = note ?? (n ? `${n}개 남음` : '다 골랐어요'); $('trip').setAttribute('aria-disabled', n > 0); $('wipe').style.visibility = six.length ? '' : 'hidden'
    $('slots').innerHTML = `<span class="sr">${six.length ? '고른 번호 ' : '고른 번호 없음'}</span>` + Array.from({ length: 6 }, (_, i) => six[i] ? `<b>${six[i]}</b>` : '<i></i>').join(' '); cells.forEach((b, i) => b.setAttribute('aria-pressed', six.includes(i + 1)))
  }
  function keep() { try { localStorage.setItem('my-six', JSON.stringify(six)) } catch {} }
  function toggle(x) { if (six.includes(x)) six = six.filter((y) => y !== x); else if (six.length < 6) six = [...six, x].sort((a, b) => a - b); else return show('6개까지예요'); cells.forEach((b, i) => { b.tabIndex = i + 1 === x ? 0 : -1 }); keep(); show() }
  function arrows(e) { const i = cells.indexOf(e.target), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: L.cols, ArrowUp: -L.cols }[e.key], to = e.key === 'Home' ? 0 : e.key === 'End' ? 44 : i + d; if (i < 0 || !(to >= 0 && to < 45)) { if (i >= 0 && d) e.preventDefault(); return } e.preventDefault(); cells[i].tabIndex = -1; cells[to].tabIndex = 0; cells[to].focus() }
  /** 남은 자리를 아무 번호로 채운다. 이미 여섯 개면 모두 새로 고른다. 난수는 치우치지 않게 넘치는 값을 버린다 */
  function any() {
    const a = six.length < 6 ? [...six] : [], r = new Uint8Array(1); while (a.length < 6) { crypto.getRandomValues(r); const x = r[0] % 45 + 1; if (r[0] < 225 && !a.includes(x)) a.push(x) }
    six = a.sort((p, q) => p - q); keep(); show(); $('trip').focus({ preventScroll: true, focusVisible: false })
  }
  function ask(push = true) {
    if (!free()) return; halt(); if (grab) letGo(); move = null; vel = 0; st.pos = pick(st.pos); show(); setPhase('find'); $('ask').focus({ preventScroll: true })
    if (push) try { history.pushState({ six: 1 }, '') } catch {}
  }
  /** 닫기. 뒤로 가기로 닫힌 것이 아니면 열 때 넣은 기록을 뺀다 */
  function shut(back = true) {
    if (st.phase !== 'find') return; setPhase('first'); $('go').focus({ preventScroll: true, focusVisible: false }); if (back && history.state?.six) { leaving = true; history.back() } wake()
  }
  addEventListener('popstate', () => { if (leaving) { leaving = false; if (st.phase === 'find') try { history.pushState({ six: 1 }, '') } catch {} } else if (st.phase === 'find') shut(false); else if (history.state?.six) ask(false) })

  /* ---------- 찾아가기 → 내 번호 → 1등 번호 → 결과. 누를 것 없이 끝까지 간다 ---------- */
  const flight = (from, to) => ({ d: 0.9 + 2.3 * Math.sqrt(Math.abs(metres(to) - metres(from)) / TOP), f: (t) => { st.pos = mix(from, to, ease(t)) } })
  const sideNow = () => (st.lift ?? 1) >= 0 ? 1 : -1      // 지금 안 보이는 면에 번호를 찍는다
  const road = (t) => { $('road').textContent = t }
  function trip() {
    const mine = find(six); if (mine < 0) return show(`${6 - six.length}개 더 필요해요`); shut()
    const { win } = round, a = numbers(mine), b = numbers(win); got = Object.freeze({ mine, win, a, b, hit: same(a, b) }); fill(); view?.print(WIN, '1등 번호', label(win, mine), b); startAt = performance.now()
    setPhase('mine'); road('내 번호를 찾으러 가는 중'); say('내 번호를 찾으러 가는 중'); $('skip').focus({ preventScroll: true, focusVisible: false })
    const quick = !view || calm.matches, here = { d: 0, end: () => { st.fly = false; st.pos = mine; cards[MINE].n = mine; stage.classList.add('there'); road('1등 번호를 찾으러 가는 중'); say('나올 수 있는 번호를 한 장씩 쌓으면 814만 장, 내 번호는 이 한 장이에요') } }
    const leave = { d: 0, end: () => { setPhase('go'); say('1등 번호를 찾으러 가는 중'); $('first').classList.add('trip'); for (const m of ['mine', 'first']) $(m).classList.add('on'); hero = WIN } }
    if (quick) return play([here, { d: READ }, leave, { d: 0, end: () => { arrive(); cards[WIN].u = 3; stage.classList.add('card') } }, { d: 1.4 }], finish)
    play([{ d: 0.2, f: () => { st.fly = true } }, flight(st.pos, mine), here, { d: READ }, leave, ...(got.hit < 6 ? [{ ...flight(mine, win), end: arrive }, { d: 0.75 }] : [{ d: 0, end: arrive }, { d: 0.5 }]),
      { d: 0, end: () => stage.classList.add('card') }, { d: 1.55, f: (t) => { cards[WIN].u = 3 * (t < 0.24 ? 0.333 * smooth(0, 0.24, t) : t < 0.64 ? 0.3333 + 0.3333 * (t - 0.24) / 0.4 : 0.6667 + 0.3333 * (t - 0.64) / 0.36) } }, { d: 0.9 }], finish)
  }
  /** 1등 번호 앞에 섰다. 여섯 개가 다 같으면 내 번호가 곧 1등 번호다 */
  function arrive() { st.fly = false; st.pos = got.win; hero = WIN; st.pull = got.hit < 6 ? 0.02 : 0.44; cards[MINE] = got.hit < 6 ? { n: got.mine, u: 0, side: 1, ink: false } : null; cards[WIN] = { n: got.win, u: 0, side: sideNow(), ink: true }; $('first').classList.remove('trip'); road('1등 번호를 찾았어요') }
  function skip() { if (!auto() || performance.now() - startAt < 500) return; seq = null; finish() }      // 찾아가기를 두 번 눌러도 건너뛰지 않게 잠깐 막는다
  function finish() {
    if (!cards[WIN]) arrive(); cards[WIN].u = 3; st.pull = 0.44; for (const m of ['mine', 'first']) $(m).classList.add('on'); stage.classList.add('card'); setPhase('result'); const m = got.hit; say(`1등 번호 ${got.b.join(', ')}. 이번에 맞은 번호 ${m}개`)
    play([{ d: calm.matches ? 0.01 : 0.55, f: (t) => { st.panel = 1 - (1 - t) ** 3 } }]); paint(); $('head').focus({ preventScroll: true })
  }
  function fill() {
    const { hit, a, b } = got, all = hit === 6, th = Math.round(wait(WEEKLY) / 1000); $('head').innerHTML = all ? '<span>내 번호와 1등 번호가</span> 여섯 개 모두 같아요' : `<span>매주 ${WEEKLY}장씩 사면</span> 1등까지 ${Math.floor(th / 10)}만 ${th % 10}천 년`
    $('sub').textContent = all ? `${won(N)}장 중 한 장이에요` : '평균으로 계산한 기간이에요'; $('hits').hidden = all; $('hits').textContent = hit ? `이번에는 번호 ${hit}개가 맞았어요` : '이번에는 맞은 번호가 없어요'
    const row = (name, list, ref) => `<div><dt>${name}</dt>${list.map((x) => { const y = ref.includes(x); return `<dd${y ? ' class="hit"' : ''}>${x}${y ? '<span class="sr">번 맞음</span>' : ''}</dd>` }).join('')}</div>`
    $('rows').innerHTML = row('내 번호', a, b) + row('1등 번호', b, a); L = measure()
  }
  /** 다른 번호 고르기: 1등을 새로 정하고 빈 번호판으로 돌아간다 */
  function again() {
    if (st.phase !== 'result' || seq) return; round = Object.freeze({ win: winner() }); setPhase('back'); for (const m of ['mine', 'first']) $(m).classList.remove('on')
    const c = cards[WIN]; play([{ d: calm.matches ? 0.01 : 0.45, f: (t) => { st.panel = (1 - t) ** 3; c.u = 3 * (1 - smooth(0, 1, t)) } }], () => { got = null; hero = MINE; cards[MINE] = { n: -1, u: 0, side: 1, ink: false }; cards[WIN] = null; stage.classList.remove('card', 'there'); six = []; setPhase('first'); ask() })
  }

  const press = { go: () => ask(), shut: () => shut(), any, wipe: () => { six = []; keep(); show(); $('ask').focus({ preventScroll: true }) }, trip, skip, again }
  for (const [id, f] of Object.entries(press)) $(id).addEventListener('click', (e) => { e.stopPropagation(); f() })
  stage.addEventListener('click', (e) => { if (st.phase === 'find' && !e.target.closest('#six')) shut() })

  /* ---------- 시작 ---------- */
  document.title = BRAND + ' | BrainChild Studio'
  const fit = () => { L = measure(); view?.size(L, devicePixelRatio); if (st.phase !== 'load') paint() }
  let sized = 0; new ResizeObserver(() => { cancelAnimationFrame(sized); sized = requestAnimationFrame(() => { const w = root.clientWidth, h = $('svh').offsetHeight; if (L && L.w === w && L.h === h) return; fit(); wake() }) }).observe($('svh'))
  const V = { st, get L() { return L }, get got() { return got }, get round() { return round }, get view() { return view }, get six() { return six }, cards, seek, still: () => !raf && !seq && !move, watch: null }
  cards[MINE] = { n: -1, u: 0, side: 1, ink: false }; fit()
  try {
    const pics = Promise.all(globalThis.CLOUDS.map(async (src) => { const i = new Image(); i.src = src; await i.decode(); return i }))
    const [im] = await Promise.all([pics, ...['300 60px Paper', '500 15px Paper', '600 15px Paper'].map((f) => document.fonts.load(f, '장1'))]); view = Tower.open($('view'), im); view.size(L, devicePixelRatio)
    $('view').addEventListener('webglcontextlost', (e) => e.preventDefault()); $('view').addEventListener('webglcontextrestored', () => { if (got) view.print(WIN, '1등 번호', label(got.win, got.mine), got.b); wake() })
  } catch (e) { console.warn('3D 를 켜지 못해 그림 없이 엽니다', e); view = null; root.classList.add('flat') }
  const n0 = pick(sheets(FIRST)); st.pos = n0; fit()
  if (view && !calm.matches && !Q.has('still')) { st.pos = 0; paint(); setPhase('first'); play([{ d: 0.45 }, { d: 3.1, f: (t) => { st.pos = n0 * ease(t) } }], () => { st.pos = n0 }) } else { setPhase('first'); paint(); wake() }      // 처음 한 번 바닥에서 올라간다. 만지면 그 자리에서 멈춘다
  root.classList.add('ready'); performance.mark('first-view'); if (Q.has('test')) globalThis.app = V
})()
