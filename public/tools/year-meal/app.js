// 화면 흐름: 첫 화면(intro) → 다섯 물음(ask) → 결과(done). 숫자는 전부 meal.js 에서 온다
(() => {
  const { FOODS, ROOM, DEEP, versus, NOTE, won } = globalThis.Meal, $ = (id) => document.getElementById(id), stage = $('stage'), view = $('view'), calm = matchMedia('(prefers-reduced-motion: reduce)')
  const mine = {}, WHOLE = [-1.86, 1.86, 0, .42, -1.56, 2.40]
  let phase = 'intro', at = 0, average = false, tray = null
  const wide = () => innerWidth >= 860, text = (f, n) => won(n) + f.unit

  /* ---------- 장면 ---------- */
  const look = () => {
    const W = view.clientWidth, H = view.clientHeight, w = wide()
    const side = $('done').getBoundingClientRect().left // 가로로 돌린 폰은 오른쪽 절반을 글이 쓴다
    if (phase === 'intro') { if (w) return tray.fit(WHOLE, [W * .385, H * .05, W * .605, H * .90], { yaw: .20, pitch: .90, fov: 28 }); if (side > 10) return tray.fit(WHOLE, [side - 16, 14, W - side + 4, H - 28], { yaw: .12, pitch: 1.0, fov: 30 }); const top = document.querySelector('h1').getBoundingClientRect().bottom + 14, low = $('go').getBoundingClientRect().top - 18; return tray.fit(WHOLE, [-W * .13, top, W * 1.28, low - top], { yaw: .20, pitch: 1.08, fov: 34 }) }
    if (phase === 'done') return w ? tray.fit(WHOLE, [500, H * .07, W - 540, H * .86], { yaw: .12, pitch: .92, fov: 28 }) : side > 10 ? tray.fit(WHOLE, [6, 14, side - 14, H - 28], { yaw: 0, pitch: 1.02, fov: 30 }) : tray.fit(WHOLE, [6, 14, W - 12, $('done').getBoundingClientRect().top - 28], { yaw: 0, pitch: 1.02, fov: 30 })
    const f = FOODS[at], [x, z, a, b] = ROOM[f.id], hi = Math.max(DEEP + .06, tray.top(f.id) + .10), box = [x - a - .1, x + a + .1, 0, hi, z - b - .08, z + b + .08]
    if (w) return tray.fit(box, [540, H * .12, W - 620, H * .78], { yaw: x * -.1, pitch: .80, fov: 30 })
    const p = $('panel').getBoundingClientRect(), t = $('bar').getBoundingClientRect().bottom; return p.left > 10 ? tray.fit(box, [4, t, p.left - 8, H - t], { pitch: .9, fov: 30 }) : tray.fit(box, [-W * .02, t + 6, W * 1.04, p.top - t - 12], { yaw: x * -.08, pitch: .86, fov: 32 })
  }
  const shown = (f) => phase === 'intro' || phase === 'done' && average ? f.avg : mine[f.id] || 0
  const pour = (gap = 0) => { if (tray) FOODS.forEach((f, i) => tray.set(f.id, shown(f), i * gap)) }
  const move = (ms) => { if (tray) tray.go(look(), ms) }
  // 자료가 늦게 오면 빈 바닥 대신 한 줄 알린다
  const slow = setTimeout(() => { $('flat').textContent = '식판을 가져오고 있어요.'; $('flat').hidden = false }, 600)
  const flat = (why = '이 기기에서는 식판을 그릴 수 없어요. 숫자로 보여 드려요.') => { tray = null; clearTimeout(slow); $('flat').textContent = why; view.hidden = true; $('flat').hidden = false; $('save').hidden = true; stage.classList.add('flat') }

  /* ---------- 물음 ---------- */
  let ticking = 0, num = 0
  const count = (f, to, now) => { cancelAnimationFrame(ticking); const b = $('sum').firstChild, from = num, t0 = performance.now(), D = to > from ? Math.min(1900, 420 + (to - from) * 9) : 420, put = (v) => { num = v; b.textContent = text(f, v) }
    if (now || calm.matches) return put(to); const run = (t) => { const u = Math.min(1, Math.max(0, (t - t0) / D)); put(Math.round(from + (to - from) * (1 - (1 - u) ** 2))); if (u < 1) ticking = requestAnimationFrame(run) }; ticking = requestAnimationFrame(run) }
  const sum = (now) => { const f = FOODS[at], n = mine[f.id], none = n === undefined; $('sum').classList.toggle('none', none); $('sum').lastChild.textContent = n ? f.like(n) : ''; count(f, n || 0, now); $('next').disabled = none; for (const b of $('picks').children) b.setAttribute('aria-pressed', String(!none && +b.dataset.n === n)) }
  const ask = (i, ms = 1000) => { at = i; const f = FOODS[i]; show('ask'); $('q').textContent = f.ask; $('every').textContent = f.every
    $('picks').replaceChildren(...f.picks.map((p) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.label; b.dataset.n = p.n; b.onclick = () => pick(p.n); return b }))
    const map = [...$('map').children], order = ['ramen', 'egg', 'chicken', 'rice', 'coffee']; FOODS.forEach((g, k) => { map[order.indexOf(g.id)].setAttribute('class', k === i ? 'now' : mine[g.id] !== undefined ? 'on' : '') })
    num = 0; sum(true); pour(); move(ms); $('q').focus({ preventScroll: true }) }
  const pick = (n) => { const f = FOODS[at]; if (mine[f.id] === n) return; mine[f.id] = n; sum(); pour(); move(900); $('say').textContent = [text(f, n), n ? f.like(n) : ''].filter(Boolean).join(', ') }

  /* ---------- 결과 ---------- */
  const list = () => { $('list').replaceChildren(...FOODS.map((f) => { const li = document.createElement('li'), n = mine[f.id]; for (const [t, s] of [['i', f.name], ['b', text(f, average ? f.avg : n)], ['span', average ? `내 식판 ${text(f, n)}` : versus(n, f)]]) { const e = document.createElement(t); e.textContent = s; li.append(e) } return li }))
    const [a, b] = $('swap').children; a.setAttribute('aria-pressed', String(!average)); b.setAttribute('aria-pressed', String(average)); $('whose').textContent = average ? '한국인 평균' : '내 식판' }
  const swap = (v) => { if (average === v) return; average = v; list(); pour(); $('say').textContent = $('whose').textContent + ', ' + FOODS.map((f) => f.name + ' ' + text(f, shown(f))).join(', ') }
  const done = () => { average = false; show('done'); list(); $('done').scrollTop = 0; pour(); move(1400); $('whose').focus({ preventScroll: true }) }
  const show = (p) => { phase = p; stage.dataset.phase = p; for (const id of ['intro', 'ask', 'done']) $(id).inert = id !== p }

  /* ---------- 그림 저장 (1080x1350) ---------- */
  const paint = () => { const W = 1080, H = 1350, c = tray.picture(W, H, WHOLE, [36, 232, W - 72, 800], { yaw: 0, pitch: 1.0, fov: 28 }), x = c.getContext('2d'), font = (w, s) => { x.font = `${w} ${s}px Pretendard, sans-serif` }
    x.fillStyle = '#103828'; x.fillRect(0, 1096, W, H - 1096); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; font(750, 66); x.fillText('1년 동안 먹은 걸', 60, 112); x.fillText('한 식판에 담으면', 60, 196)
    // 다섯 칸. 넓이는 글자 길이대로 나눈다
    const cell = FOODS.map((f) => { font(700, 42); return [f, Math.max(x.measureText(text(f, mine[f.id])).width, 60)] }), gap = (W - 120 - cell.reduce((s, v) => s + v[1], 0)) / (cell.length - 1); let l = 60
    for (const [f, w] of cell) { x.fillStyle = '#b9d0c4'; font(500, 30); x.fillText(f.name, l, 1160); x.fillStyle = '#fff'; font(700, 42); x.fillText(text(f, mine[f.id]), l, 1214); l += w + gap }
    x.fillStyle = '#b9d0c4'; font(500, 28); x.fillText('brainchild.studio', 60, 1302); return c }
  const save = async () => { swap(false); if (document.fonts) await Promise.all([500, 700, 750].map((w) => document.fonts.load(`${w} 40px Pretendard`, '1년')))
    const blob = await new Promise((r) => paint().toBlob(r, 'image/png')), name = 'year-meal.png', file = new File([blob], name, { type: 'image/png' }); $('save').disabled = false
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return } catch (e) { if (e.name === 'AbortError') return } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000) }

  /* ---------- 연결 ---------- */
  $('note').append(...NOTE.map((t) => { const p = document.createElement('p'); p.textContent = t; return p }))
  $('go').onclick = () => ask(0, 1500)
  $('next').onclick = () => at < FOODS.length - 1 ? ask(at + 1) : done()
  $('back').onclick = () => { if (at) ask(at - 1); else { show('intro'); pour(120); move(1300); $('go').focus({ preventScroll: true }) } }
  $('swap').children[0].onclick = () => swap(false); $('swap').children[1].onclick = () => swap(true)
  $('again').onclick = () => { for (const f of FOODS) delete mine[f.id]; ask(0, 1300) }
  $('save').onclick = () => { $('save').disabled = true; save().finally(() => { $('save').disabled = false }) }
  let held = null; view.onpointerdown = (e) => { held = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId) }; view.onpointermove = (e) => { if (held && tray) { tray.spin(e.clientX - held[0], e.clientY - held[1]); held = [e.clientX, e.clientY] } }; view.onpointerup = view.onpointercancel = () => { held = null }
  const fitAll = () => { if (tray && view.clientWidth) { tray.size(view.clientWidth, view.clientHeight); move(0) } }
  addEventListener('resize', fitAll); view.addEventListener('webglcontextlost', (e) => { e.preventDefault(); flat() })
  if (document.fonts) document.fonts.ready.then(fitAll)
  Promise.resolve().then(() => Tray.load()).catch((e) => { console.info(e); flat('식판을 불러오지 못했어요. 새로고침해 주세요.') }).then((piles) => { if (!piles) return; clearTimeout(slow); $('flat').hidden = true; tray = Tray.open(view, piles, { dpr: Math.min(2, devicePixelRatio || 1) }); view.tray = tray; tray.still(calm.matches); calm.addEventListener('change', () => tray && tray.still(calm.matches)); fitAll(); pour(phase === 'intro' ? 130 : 0) }).catch((e) => { console.info(e); flat() })
})()
