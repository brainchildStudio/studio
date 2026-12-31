// 화면 흐름: 첫 화면(intro) → 들를 곳 열 군데(put) → 결과(done). 날짜와 계산은 전부 days.js 에서 온다
(() => {
  const { DAYS, STOPS, LAST, at, can, runs, runAt, best, sum, date, span, ics, NOTE } = globalThis.Off, $ = (id) => document.getElementById(id), stage = $('stage'), view = $('view'), calm = matchMedia('(prefers-reduced-motion: reduce)'), KEY = 'day-off-2027'
  let n = 15, leave = new Set(), auto = false, phase = 'intro', stop = 0, touched = -1, undo = null, water = null
  // undo: 알아서 놓기(auto)나 다시 놓기(clear) 바로 앞의 배치. 손으로 돌을 바꾸면 지운다. 저장값이 깨졌으면 15일부터
  const whole = (v) => Number.isInteger(v) && v >= 1 && v <= 25, clean = (a) => new Set((Array.isArray(a) ? a : []).filter((i) => Number.isInteger(i) && can(i)).slice(0, 25))
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && whole(s.n)) { n = s.n; leave = clean(s.leave); auto = s.auto === true && leave.size > 0; const u = s.undo; if (u && whole(u.n) && ['auto', 'clear'].includes(u.kind)) undo = { kind: u.kind, n: u.n, auto: u.auto === true, leave: clean(u.leave) } } } catch {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify({ n, leave: [...leave], auto, undo: undo && { ...undo, leave: [...undo.leave] } })) } catch {} }
  const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e }
  const wide = () => innerWidth >= 900 && innerHeight >= 560, side = () => !wide() && innerWidth > innerHeight, tall = () => !wide() && !side()

  /* ---------- 카메라 ---------- */
  // 첫 화면에는 추석 두 자리에 돌이 놓이는 모습을 미리 보인다. 놓은 돌이 있으면 그것을 보인다
  const SHOW = new Set([at(9, 13), at(9, 17)]), shown = () => phase === 'intro' && !leave.size ? SHOW : leave
  const boxOf = (s) => { const a = Stream.SPOT[s.from], b = Stream.END[s.to] || Stream.SPOT[s.to], z = a.r * Stream.ROW; return [a.x - .85, b.x + .85, z - 1.75, z + 1.75] }
  const YEAR = globalThis.Stream && [-1, 32.9, -1.9, 11 * Stream.ROW + 1.9]
  const look = () => { const W = view.clientWidth, H = view.clientHeight
    if (phase === 'intro') { const c = Stream.SPOT[at(9, 15)], z = c.r * Stream.ROW, o = { only: c.r }
      if (wide()) return [water.fit([c.x - 4.6, c.x + 4.6, z - 1.8, z + 1.8], [W * .36, H * .16, W * .66, H * .74], { yaw: .62, pitch: .66, fov: 34 }), o]
      if (side()) return [water.fit([c.x - 4.2, c.x + 4.2, z - 1.8, z + 1.8], [W * .40, H * .08, W * .62, H * .86], { yaw: .62, pitch: .74, fov: 34 }), o]
      const t = document.querySelector('h1').getBoundingClientRect().bottom, b = $('start').getBoundingClientRect().top; return [water.fit([c.x - 4.6, c.x + 3.6, z - 1.8, z + 1.8], [-W * .04, t - 6, W * 1.08, b - t], { yaw: Math.PI / 2 - .30, pitch: .80, fov: 40 }), o] }
    if (phase === 'done') return [wide() ? water.fit(YEAR, [620, 28, W - 660, H - 56], { yaw: 0, pitch: 1.36, fov: 24 }) : side() ? water.fit(YEAR, [446, 8, W - 456, H - 16], { yaw: 0, pitch: 1.4, fov: 24 }) : water.fit(YEAR, [46, 14, W - 56, $('sheet').offsetTop + 6], { yaw: 0, pitch: 1.4, fov: 24 }), {}]
    const s = STOPS[stop], o = { only: Stream.SPOT[s.from].r, slot: [s.from, s.to] }, head = document.querySelector('#put header').getBoundingClientRect().bottom, foot = $('run').getBoundingClientRect()
    if (wide()) return [water.fit(boxOf(s), [W * .05, head + 14, W * .9, foot.top - head - 40], { yaw: 0, pitch: 1.22, fov: 26 }), o]
    if (side()) return [water.fit(boxOf(s), [foot.right + 14, 12, W - foot.right - 26, H - 24], { yaw: 0, pitch: 1.36, fov: 26 }), o]
    return [water.fit(boxOf(s), [6, head + 8, W - 12, foot.top - head - 14], { yaw: Math.PI / 2, pitch: 1.36, fov: 26 }), o] }
  const move = (ms) => { if (water) { const [c, o] = look(); water.go(c, ms, o) } else spots() }
  const pour = (slow = 0, wait = 0) => { if (water) water.set(new Set(shown()), slow, wait) }

  // 개울을 못 그릴 때의 한 해. 결과 화면과 저장 그림이 같이 쓴다. [왼쪽, 첫 줄, 하루 폭, 줄 간격]
  const flatAt = (i, [X, Y, dx, dy]) => { const d = DAYS[i], r = d.y > 2027 ? 11 : d.m - 1, k = d.y > 2027 ? 30 + d.day : d.day - 1; return [X + k * dx, Y + r * dy + (k % 2 ? 1 : -1) * dy * .18] }
  const flatYear = (x, box) => DAYS.forEach((d, i) => { const on = leave.has(i); if (!d.off && !on) return; const [a, b] = flatAt(i, box), w = box[2] * .66, h = Math.min(w * .86, box[3] * .17); x.fillStyle = on ? '#eef1ee' : d.name ? '#a85442' : '#6c7d7f'; x.beginPath(); x.roundRect(a - w, b - h, w * 2, h * 2, on ? h * .4 : h); x.fill() })
  const flatBox = () => { const [l, t, w, h] = wide() ? [650, 40, innerWidth - 700, innerHeight - 80] : side() ? [480, 14, innerWidth - 500, innerHeight - 28] : [56, 22, innerWidth - 76, $('sheet').offsetTop - 8]; return [l, t + h / 24, w / 32, h / 12] }

  /* ---------- 날짜 자리 ---------- */
  let cells = []
  const spots = () => { const s = STOPS[stop], N = s.to - s.from + 1
    if (phase === 'put') { let near = 1e9, far = 0; const P = cells.map(([i, li]) => { if (water) { const p = water.place(i, DAYS[i].off || leave.has(i) ? .28 : -.1); near = Math.min(near, p[2]); far = Math.max(far, p[2]); return [li, ...p] }
        const head = document.querySelector('#put header').getBoundingClientRect().bottom, note = $('flat').hidden ? 0 : $('flat').getBoundingClientRect().bottom, f = $('run').getBoundingClientRect(), k = i - s.from; if (tall()) { const t = Math.max(head, note) + 10, u = (f.top - t - 14) / (N + .6), w = Math.min(u * 1.03, innerWidth / 3.9); return [li, innerWidth / 2 + (k % 2 ? w : -w), t + u * (k + .8), Math.min(u, w)] }
        const x0 = side() ? f.right + 14 : 56, u = (innerWidth - x0 - 20) / (N + .7), top = side() ? 40 : head, low = side() ? innerHeight - 10 : f.top - 30; return [li, x0 + u * (k + .85), (top + low) / 2 + (k % 2 ? 1 : -1) * Math.min(u * .92, (low - top) / 4), Math.min(u, (low - top) / 3.7)] })
      const u = P[0][3], d = $('days').style; d.setProperty('--w', Math.max(44, u * 1.66) + 'px'); d.setProperty('--h', Math.max(44, u * 1.6) + 'px'); d.setProperty('--big', Math.round(Math.min(46, Math.max(20, u * .46))) + 'px'); for (const [li, x, y] of P) li.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` }
    if (phase === 'done' && !water) { const c = $('plain'), q = Math.min(2, devicePixelRatio || 1), x = c.getContext('2d'); c.width = innerWidth * q; c.height = innerHeight * q; x.scale(q, q); flatYear(x, flatBox()) }
    if (phase === 'done') for (const e of $('months').children) { const p = water ? water.place(+e.dataset.i, 0) : [...flatAt(+e.dataset.i, flatBox()), flatBox()[2] * .8]; e.style.transform = `translate(${(p[0] - p[2] * 1.05).toFixed(1)}px,${p[1].toFixed(1)}px) translate(-100%,-50%)` } }
  // 줄마다 첫날 앞에 달 이름
  $('months').append(...Array.from({ length: 12 }, (_, r) => { const e = make('span', r + 1 + '월'); e.dataset.i = at(r + 1, 1); return e }))
  const label = (i) => `${date(i)} ${DAYS[i].week}요일, ` + (leave.has(i) ? '연차 거두기' : '연차 놓기')
  const lay = () => { const s = STOPS[stop]; cells = []; $('days').replaceChildren(...Array.from({ length: s.to - s.from + 1 }, (_, k) => { const i = s.from + k, d = DAYS[i], li = make('li', '', d.name ? 'ho' : ''), e = make(can(i) ? 'button' : 'div'), b = make('b', String(d.day)); b.append(make('i', d.week)); e.append(b); if (d.name) e.append(make('em', d.name)); li.append(e)
      if (can(i)) { e.type = 'button'; e.dataset.i = i; e.onclick = () => tap(i) } else { b.setAttribute('aria-hidden', 'true'); const em = e.querySelector('em'); if (em) em.setAttribute('aria-hidden', 'true'); e.append(make('span', `${date(i)} ${d.week}요일, ${d.name || '주말'}`, 'sr')) } cells.push([i, li, e]); return li })) }

  /* ---------- 놓기 ---------- */
  const here = () => { const s = STOPS[stop], r = touched >= s.from && touched <= s.to && runAt(leave, touched); return r || runs(leave).filter((r) => r.to >= s.from && r.from <= s.to).reduce((a, r) => !a || r.len > a.len ? r : a, null) }
  let hush = 0
  const tell = (t) => { clearTimeout(hush); $('tell').textContent = t; if (t) { $('say').textContent = t; hush = setTimeout(() => { $('tell').textContent = '' }, 4000) } }
  const tally = () => { const r = here(); $('len').textContent = r.len + '일'; $('span').textContent = span(r); $('used').textContent = `연차 ${r.used}일 사용`; const l = $('left'); l.replaceChildren('남은 연차 ', make('b', n - leave.size + '일'))
    for (const [i, , e] of cells) if (can(i)) { e.setAttribute('aria-pressed', String(leave.has(i))); e.setAttribute('aria-label', label(i)) } $('auto').textContent = undo && undo.kind === 'auto' ? '되돌리기' : '알아서 놓기'; return `${r.len}일, ${span(r)}, 연차 ${r.used}일 사용, 남은 연차 ${n - leave.size}일` }
  const tap = (i) => { const on = !leave.has(i); if (on && leave.size >= n) return tell('남은 연차가 없어요'); undo = null; auto = false; if (on) leave.add(i); else leave.delete(i); touched = i; tell(''); store(); pour(); $('say').textContent = tally(); spots() }
  // 알아서 놓기는 한 해 개울로 물러나 돌이 차례로 떨어지는 것을 보인다
  const fill = () => { leave = best(n); auto = true; store(); done(); pour(110, 1050) }
  const back = (note = '원래대로 되돌렸어요') => { const u = undo; undo = null; leave = u.leave; auto = u.auto; if (u.kind === 'clear') n = u.n; const cut = trim(); touched = -1; store(); return cut || note }
  // 연차를 줄였을 때. 이어진 날이 가장 덜 줄어드는 돌부터 거둔다
  const worth = (set) => runs(set).filter((r) => r.used).reduce((v, r) => { let own = 0, nat = 0; for (let i = r.from; i <= r.to; i++) { own = DAYS[i].off ? own + 1 : 0; nat = Math.max(nat, own) } return v + (r.len - nat) * 1000 + r.len * r.len }, 0)
  const trim = () => { const over = leave.size - n; if (over <= 0) return ''; for (let k = 0; k < over; k++) { let top = -1, out; for (const i of leave) { const v = worth(new Set([...leave].filter((j) => j !== i))); if (v > top) { top = v; out = i } } leave.delete(out) } auto = false; store(); return `연차를 줄여서 돌 ${over}개를 거뒀어요` }
  let still = 0
  const visit = (k, ms = 1100) => { stop = k; touched = -1; const from = phase; show('put'); $('where').replaceChildren(STOPS[k].name, make('small', `${k + 1}/${STOPS.length}`)); $('next').textContent = k < STOPS.length - 1 ? '다음' : '결과 보기'; $('end').hidden = k === STOPS.length - 1; tell(''); lay(); tally(); if (from === 'intro') pour()
    const hold = (v) => $('days').classList.toggle('wait', v); clearTimeout(still); hold(true); move(ms); spots(); still = setTimeout(() => hold(false), water && !calm.matches ? ms * .72 : 0); $('where').focus({ preventScroll: true }) }

  /* ---------- 결과 ---------- */
  const NAT = runs(new Set()).reduce((a, r) => r.len > a.len ? r : a)
  const near = (r) => { let k = 0, m = -1; STOPS.forEach((s, j) => { const o = Math.min(s.to, r.to) - Math.max(s.from, r.from); if (o > m) { m = o; k = j } }); return k }
  // 목록: 내 연차로 만든 연휴. 그보다 긴 연휴가 달력에 있으면 그것도 함께
  const rests = (s) => s.breaks.some((r) => r.len >= NAT.len) ? s.breaks : [...s.breaks, NAT].sort((a, b) => a.from - b.from)
  const done = (note = '') => { show('done'); fillIn(note); $('done').scrollTop = 0; move(1500); $('best').focus({ preventScroll: true }) }
  const fillIn = (note) => { const s = sum(leave), rest = `남은 연차 ${n - leave.size}일`; $('best').textContent = leave.size ? `가장 긴 연휴 ${s.longest}일` : '아직 놓은 돌이 없어요'; $('rest').textContent = rest; $('news').textContent = note; $('news').hidden = !note; $('oops').hidden = true; $('undo').hidden = !(undo && undo.kind === 'auto')
    $('list').replaceChildren(...rests(s).map((r) => { const li = make('li'), b = make('button'); b.type = 'button'; b.append(make('span', span(r)), make('b', r.len + '일'), make('i', `연차 ${r.used}일`)); b.setAttribute('aria-label', `${span(r)}, ${r.len}일, 연차 ${r.used}일, 고치기`); b.onclick = () => { visit(near(r)); touched = [...leave].find((i) => i >= r.from && i <= r.to) ?? -1; tally() }; li.append(b); return li }))
    $('cal').hidden = !leave.size; $('say').textContent = [note, $('best').textContent, rest].filter(Boolean).join(', ') }
  const show = (p) => { phase = p; stage.dataset.phase = p; for (const id of ['intro', 'put', 'done']) $(id).inert = id !== p; clearTimeout(show.t); $('months').classList.remove('on'); if (p === 'done') show.t = setTimeout(() => $('months').classList.add('on'), calm.matches ? 0 : 1300) }

  /* ---------- 내보내기 ---------- */
  const give = async (blob, name, type) => { const file = new File([blob], name, { type }); if (type.startsWith('image') && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return } catch (e) { if (e.name === 'AbortError') return } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000) }
  // 1080x1350. 연휴가 넷부터는 왼쪽에 세로 목록, 셋까지는 제목 아래 가로 한 줄이고 개울이 온 폭을 쓴다
  const paint = () => { const W = 1080, H = 1350, s = sum(leave), L = rests(s), few = L.length < 4, X = 304; let c, x, spot
    if (water) { const shot = water.picture(W, H, YEAR, few ? [150, 420, 820, 800] : [X + 46, 250, W - X - 86, 980], { yaw: 0, pitch: 1.4, fov: 24 }, [0, 0, 0, 0]); c = shot.canvas; x = c.getContext('2d'); spot = shot.at } else { c = document.createElement('canvas'); c.width = W; c.height = H; x = c.getContext('2d'); x.fillStyle = '#10272a'; x.fillRect(0, 0, W, H)
      const box = few ? [160, 480, 26, 65] : [X + 80, 290, 21, 80]; spot = DAYS.map((_, i) => flatAt(i, box)); flatYear(x, box) }
    const font = (w, z) => { x.font = `${w} ${z}px Pretendard, sans-serif` }, shade = (a, b, x1, y1) => { const g = x.createLinearGradient(0, 0, x1, y1); g.addColorStop(a, 'rgb(16 39 42 / .94)'); g.addColorStop(b, 'rgb(16 39 42 / 0)'); x.fillStyle = g; x.fillRect(0, 0, W, H) }
    if (few) shade(.83, 1, 0, 415); else { shade(.70, 1, X + 70, 0); shade(.68, 1, 0, 250) } { const g = x.createLinearGradient(0, H - 150, 0, H - 84); g.addColorStop(0, 'rgb(16 39 42 / 0)'); g.addColorStop(1, 'rgb(16 39 42 / .94)'); x.fillStyle = g; x.fillRect(0, H - 150, W, 150) } x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; font(720, 64); x.fillText('2027년 징검다리 연휴', 56, 116); font(560, 34); x.fillStyle = '#c3d3d1'; x.fillText(leave.size ? `연차 ${s.used}일, 가장 긴 연휴 ${s.longest}일` : `연차 없이 가장 긴 연휴 ${NAT.len}일`, 58, 174)
    const step = Math.min(112, 940 / L.length), k = few ? 1.16 : Math.min(1, step / 92); L.forEach((r, j) => { const l = few ? 56 + j * 334 : 56, y = few ? 296 : 296 + j * step; x.fillStyle = '#fff'; font(720, 46 * k); x.fillText(r.len + '일', l, y); const w = x.measureText(r.len + '일').width; x.fillStyle = '#c3d3d1'; font(520, Math.max(22, 26 * k)); x.fillText(`연차 ${r.used}일`, l + w + 14, y); x.fillText(span(r), l, y + 38 * k) })
    font(640, 24); x.textAlign = 'right'; x.fillStyle = '#fff'; x.shadowColor = 'rgb(0 0 0 / .9)'; x.shadowBlur = 6; for (const e of $('months').children) { const p = spot[+e.dataset.i]; x.fillText(e.textContent, p[0] - 22, p[1] + 8) } x.shadowBlur = 0; x.textAlign = 'left'; x.fillStyle = '#c3d3d1'; font(520, 26); x.fillText('brainchild.studio', 56, H - 40); let r = W - 56; for (const [t, col, round] of [['주말', '#8b9698', 11], ['공휴일', '#b05f4e', 11], ['연차', '#eef1ee', 4]]) { r -= x.measureText(t).width; x.fillStyle = '#c3d3d1'; x.fillText(t, r, H - 40); r -= 32; x.fillStyle = col; x.beginPath(); x.roundRect(r, H - 60, 22, 22, round); x.fill(); r -= 28 } return c }
  const save = async () => { if (document.fonts) await Promise.all([520, 560, 640, 720].map((w) => document.fonts.load(`${w} 40px Pretendard`, '연차'))); const blob = await new Promise((r) => paint().toBlob(r, 'image/png')); if (!blob) throw Error('빈 그림'); await give(blob, 'day-off-2027.png', 'image/png') }

  /* ---------- 연결 ---------- */
  $('note').append(...NOTE.map((t) => make('p', t)))
  const count = (d) => { n = Math.min(25, Math.max(1, n + d)); $('n').textContent = n + '일'; $('less').disabled = n === 1; $('more').disabled = n === 25; if (d) { store(); $('say').textContent = `내 연차 ${n}일` } }; count(0)
  $('less').onclick = () => count(-1); $('more').onclick = () => count(1)
  $('go').onclick = () => { if (auto && best(n).size !== leave.size) { fill(); return fillIn(`연차 ${n}일에 맞춰 다시 놓았어요`) } const cut = trim(); visit(0, 1500); if (cut) { pour(); tell(cut) } }
  $('next').onclick = () => stop < STOPS.length - 1 ? visit(stop + 1) : done()
  $('back').onclick = () => { if (stop) return visit(stop - 1); home() }
  const home = () => { $('undo0').hidden = !(undo && undo.kind === 'clear'); show('intro'); pour(150); move(1300); $('go').focus({ preventScroll: true }) }; $('undo0').hidden = !(undo && undo.kind === 'clear')
  $('auto').onclick = () => { if (undo && undo.kind === 'auto') { const t = back(); pour(90); tally(); spots(); return tell(t) } undo = { kind: 'auto', n, auto, leave }; fill() }
  $('undo').onclick = () => { fillIn(back()); pour(60); spots(); $('best').focus({ preventScroll: true }) }
  $('undo0').onclick = () => { const t = back(); count(0); done(t); pour(110, 1050) }
  $('end').onclick = () => done(); $('count').onclick = home
  $('again').onclick = () => { if (leave.size) undo = { kind: 'clear', n, auto, leave }; leave = new Set(); auto = false; store(); home() }
  $('save').onclick = () => { $('save').disabled = true; $('oops').hidden = true; save().catch((e) => { console.info(e); $('oops').textContent = $('say').textContent = '그림을 만들지 못했어요. 다시 눌러 주세요.'; $('oops').hidden = false }).finally(() => { $('save').disabled = false }) }
  $('cal').onclick = () => give(new Blob([ics(leave)], { type: 'text/calendar' }), 'day-off-2027.ics', 'text/calendar')
  $('done').addEventListener('scroll', () => { $('months').style.visibility = tall() && $('done').scrollTop > 60 ? 'hidden' : '' }, { passive: true })

  /* ---------- 개울 불러오기. 오기 전과 못 올 때는 납작한 돌로 쓴다 ---------- */
  const slow = setTimeout(() => { $('flat').textContent = '개울을 불러오고 있어요.'; $('flat').hidden = false; spots() }, 600)
  const flat = (why) => { water = null; view.water = null; clearTimeout(slow); stage.classList.add('flat'); $('flat').textContent = why; $('flat').hidden = false; spots() }
  const fitAll = () => { if (water && view.clientWidth) water.size(view.clientWidth, view.clientHeight); move(0); spots() }
  addEventListener('resize', fitAll); view.addEventListener('webglcontextlost', (e) => { e.preventDefault(); flat('개울을 그리다 멈췄어요. 날짜와 숫자로 이어서 쓸 수 있어요.') })
  if (document.fonts) document.fonts.ready.then(fitAll)
  spots()
  const got = globalThis.T3 && globalThis.Stream ? Stream.load() : Promise.reject(Error('three 없음'))
  got.then((a) => { try { if (!document.createElement('canvas').getContext('webgl2')) throw Error('webgl2 없음'); water = Stream.open(view, a, { dpr: Math.min(2, devicePixelRatio || 1) }) } catch (e) { console.info(String(e)); return flat('이 기기에서는 개울을 그릴 수 없어요. 날짜와 숫자로 보여 드려요.') }
    clearTimeout(slow); $('flat').hidden = true; stage.classList.remove('flat'); view.water = water; water.onframe = spots; water.still(calm.matches); calm.addEventListener('change', () => water && water.still(calm.matches)); fitAll(); if (leave.size || phase !== 'intro') { water.still(true); pour(); water.still(calm.matches) } else setTimeout(() => { if (water && phase === 'intro') pour(420) }, calm.matches ? 0 : 700) }, (e) => { console.info(String(e)); flat('개울을 불러오지 못했어요. 날짜와 숫자로 쓸 수 있어요.') })
})()
