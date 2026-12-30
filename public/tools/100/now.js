// 「지금」 화면. open(상자, 값) → { fit, go, hash, close, ready }. 머리글, 주소, 화면 크기 재기는 겉장(app.js)이 맡는다
import { now, counts, details, peak, sleep2004, crowd, GROUPS, DAYS, AGES } from './engine.js'
import { arrange, learn, usePlan, STAGE, NAME, project } from './layout.js'

const IDS = Object.keys(GROUPS)
const DOING = { sleep: '자고 있어요', wash: '씻거나 챙겨요', eat: '먹거나 마셔요', move: '어디론가 가요', work: '일하고 있어요', study: '공부해요', home: '집과 가족을 돌봐요', meet: '사람들과 어울려요', fun: '놀거나 쉬어요' }
const PART = (h) => h === 0 || h > 20 ? '밤' : h < 6 ? '새벽' : h < 10 ? '아침' : h < 12 ? '오전' : h === 12 ? '낮' : h < 18 ? '오후' : '저녁'
const say = (h) => `${PART(h)} ${h % 12 || 12}시`
const HTML = `<canvas id="view" aria-hidden="true"></canvas>
<h1 id="title"></h1>
<div class="ctl"><div class="track" id="track"><i></i><span class="thumb" aria-hidden="true"></span><input type="range" id="hour" min="0" max="23" step="1" aria-label="시각"></div></div>
<div class="opts">
<label><span class="sr">요일</span><select id="day"></select></label>
<label><span class="sr">나이</span><select id="age"></select></label>
<button id="live" hidden>지금으로</button>
</div>
<div id="tags"></div>
<ul id="list" class="sr" aria-label="100명이 하는 일"></ul>
<p class="sr" id="say" role="status"></p>
<footer>
<p class="count" id="count"></p>
<p class="src">출처 국가데이터처 생활시간조사 2024<button id="how">읽는 법</button></p>
</footer>
<div id="card" role="group" hidden></div>
<dialog id="help" aria-labelledby="help-t">
<form method="dialog"><h2 id="help-t">읽는 법</h2><button aria-label="닫기"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button></form>
<dl>
<div><dt>실시간인가요?</dt><dd>아니에요. 시각만 지금이고 숫자는 2024년 조사예요. 지금은 한국 시각이에요. 만 10세 이상이 이틀 동안 쓴 시간 일지를 모은 표본조사를 100명으로 줄였어요.</dd></div>
<div><dt>한 사람을 하루 내내 따라간 건가요?</dt><dd>아니에요. 시간마다 따로 센 숫자예요. 그림에서는 수가 맞도록 필요한 사람만 하는 일을 바꿔요.</dd></div>
<div><dt>그림 속 모습에도 뜻이 있나요?</dt><dd>하는 일과 사람 수만 자료예요. 키와 자세, 소품은 꾸민 것이에요. 가장 많은 일을 하는 사람은 주황색이에요.</dd></div>
<div><dt>공휴일에는 어떻게 보이나요?</dt><dd>조사 자료가 평일, 토요일, 일요일로만 나뉘어 있어요. 공휴일에 열면 일요일 자료를 보여 드려요.</dd></div>
<div><dt>세부 행동을 더하면 왜 다른가요?</dt><dd>이름을 붙인 행동 가운데 1명 이상인 것만 적었고, 100명으로 줄이면서 반올림도 했어요. 그래서 더해도 묶음의 수와 다를 수 있어요.</dd></div>
<div><dt>묶음에는 무엇이 들어 있나요?</dt><dd>「어울리기」에는 교제, 종교, 의례, 봉사 활동이 들어 있어요. 「이동」에는 출퇴근과 모든 오가는 길이 들어 있어요. 「잠」에는 누워서 잠들지 못한 시간도 들어 있어요.</dd></div>
</dl>
<p>출처: 국가데이터처 「생활시간조사」 2024년(잠 비교는 2004년도), KOSIS 국민생활 돋보기 <a href="https://kosis.kr/visual/socialStat/lifetime.do">「통계로 보는 24시간」</a>, 2026.12.25 조회. 100명으로 줄이고 행동을 아홉 묶음으로 다시 나눴어요. 국가데이터처가 만들거나 후원한 화면이 아니에요.</p>
<p>만든 곳: <a href="/">BrainChild Studio</a></p>
</dialog>`

// 모양과 자리표는 한 번만 받아 두고 탭을 다시 열 때 또 쓴다
const get = async (f, as) => { const r = await fetch(new URL(f, import.meta.url)); if (!r.ok) throw Error(f + ' ' + r.status); return r[as]() }
let files = null
const load = () => files ??= Promise.all([import('./scene.js'), get('shapes.json', 'json'), get('shapes.bin', 'arrayBuffer'), get('plan.json', 'json')]).then((f) => { learn(f[1]); usePlan(f[3]); return f }).catch((e) => { files = null; throw e })

export function open(box, { hash = '', onHash = () => {}, test = false } = {}) {
  box.classList.add('now'); box.innerHTML = HTML; const $ = (id) => box.querySelector('#' + id), ac = new AbortController(), on = (el, ev, f) => el.addEventListener(ev, f, { signal: ac.signal }), calm = matchMedia('(prefers-reduced-motion: reduce)')
  const st = { day: 1, age: '00', hour: 0, pick: null, live: true, holiday: false, week: '' }
  let view = null, V = null, L = null, liveTimer = 0, sayTimer = 0, hashTimer = 0, drawn = '', shut = false

  /* ---------- 글 ---------- */
  for (const [id, list] of [['day', DAYS], ['age', AGES]]) $(id).append(...Object.entries(list).sort(([a], [b]) => a - b).map(([k, v]) => new Option(k === '00' ? '모든 나이' : v, k)))
  const lead = (hero, n) => hero.reduce((a, b) => n[b] > n[a] ? b : a)
  /** 제목, 설명, 바닥글, 낭독기용 목록 */
    function words() {
    const n = counts(st.day, st.age, st.hour), top = lead(IDS, n), h1 = $('title')
    h1.innerHTML = `${V?.tall ? '' : `${say(st.hour)}, 100명 중<br>`}${n[top]}명은 ${DOING[top]}`      // 폰은 한 줄. 시각은 아래 막대에 있다
    const tall = V.tall, dots = tall && IDS.some((id) => id !== top && n[id] && n[id] < 8)
    const low = V && !V.tall && V.s < 0.85      // 낮은 가로 화면은 장면이 바로 옆이라 짧게
    $('count').textContent = (st.live && st.holiday ? '공휴일이라 일요일 자료예요.' + (low ? '' : ' 인형 하나가 한 명이에요.') : dots ? '흰 숫자를 누르면 이름이 보여요.' : '인형 하나가 한 명이에요.') + `\n${low ? '' : '한국 '}${st.age === '00' ? '10세 이상' : AGES[st.age]}${low ? `, ${DAYS[st.day]} 평균이에요.` : `의 ${DAYS[st.day]} 평균을 100명으로 줄였어요.`}`
    $('list').replaceChildren(...IDS.filter((id) => n[id]).sort((a, b) => n[b] - n[a]).map((id) => Object.assign(document.createElement('li'), { textContent: `${NAME[id]} ${n[id]}명` })))
    const r = $('hour'); r.value = st.hour; r.setAttribute('aria-valuetext', `${say(st.hour)}, ${NAME[top]} ${n[top]}명`); $('day').value = st.day; $('age').value = st.age; $('live').hidden = st.live
    box.style.setProperty('--fit', 1); const room = V.tall ? V.w - 40 * V.t : 540 * V.s, w = h1.getBoundingClientRect().width; if (w > room) box.style.setProperty('--fit', (room / w).toFixed(3))
    knob(); return n
  }
  function knob() { const t = $('track'), b = t.querySelector('.thumb'); b.textContent = say(st.hour); const w = b.offsetWidth; t.style.setProperty('--x', w / 2 + (t.clientWidth - w) * st.hour / 23 + 'px') }

  /* ---------- 이름표 ---------- */
  const labels = $('tags')
  const spot = (x, y) => [V.ox + x * V.s, V.oy + y * V.s]
  function tags() {
    const old = document.activeElement?.dataset?.g
    labels.replaceChildren(...L.tags.map((t) => {
      const b = document.createElement('button'), [x, y] = spot(t.x, t.y); b.dataset.g = t.id; b.setAttribute('aria-expanded', st.pick === t.id); b.setAttribute('aria-label', `${NAME[t.id]} ${t.n}명`)
      if (t.dot) { b.className = 'dot'; b.innerHTML = `<i>${t.n}</i>` } else b.innerHTML = `${NAME[t.id]}<b>${t.n}</b>`
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`; return b
    })); labels.classList.remove('away'); if (old) labels.querySelector(`[data-g=${old}]`)?.focus({ preventScroll: true }); card()
  }
  function card() {
    const c = $('card'), id = st.pick, n = counts(st.day, st.age, st.hour); for (const b of labels.children) b.setAttribute('aria-expanded', b.dataset.g === id)
    c.hidden = !id || !n[id] || !L; if (c.hidden) return
    const d = id === 'sleep' ? [] : details(st.day, st.age, st.hour, id).slice(0, 6), k = peak(st.day, st.age, id), li = d.map((x) => `<li><span>${x.name}</span><b>${x.n}</b></li>`).join('')
    c.setAttribute('aria-label', NAME[id]); c.innerHTML = `<h2>${NAME[id]}<b>${n[id]}</b></h2>${li ? `<ul>${li}</ul>` : ''}${d.length && d.reduce((q, x) => q + x.n, 0) < n[id] ? '<p>1명이 안 되는 행동은 뺐어요.</p>' : ''}${id === 'sleep' && st.age === '00' ? `<p>2004년 같은 시각에는 ${sleep2004(st.day, st.hour)}명이었어요.</p>` : ''}${k === null ? '' : `<p>${k === st.hour ? '하루 가운데 지금이 가장 많아요.'.replace('지금이', st.live ? '지금이' : '이때가') : `가장 많은 때는 ${say(k)}, ${counts(st.day, st.age, k)[id]}명이에요.`}</p>`}`
    const t = L.tags.find((q) => q.id === id), [x, y] = t ? spot(t.x, t.y) : spot(...project(STAGE[L.mode], L.num.x, L.num.y, L.num.h * 0.5)), w = c.offsetWidth, h = c.offsetHeight, up = y + 18 + h > V.h - (V.tall ? 150 * V.t : 12)
    c.style.left = Math.min(V.w - w - 12, Math.max(12, x - w / 2)) + 'px'; c.style.top = Math.max(12, up ? y - 18 - h : y + 18) + 'px'
  }

  /* ---------- 바꾸기 ---------- */
  function render(jump) {
    const n = words(); clearTimeout(sayTimer); sayTimer = setTimeout(() => { $('say').textContent = $('title').textContent.replace('중', '중 ') }, 500); keep(); if (!view) return
    const key = [V.mode, V.zoom, st.day, st.age, st.hour].join(); if (key === drawn && !jump) return card()
    drawn = key; L = arrange(n, V.mode, V.zoom); const still = jump || calm.matches; if (!still) { labels.classList.add('away'); $('card').hidden = true }
    view.to(L, crowd(st.day, st.age)[st.hour], still, tags)
  }
  function set(o) { if (Object.entries(o).every(([k, v]) => st[k] === v)) return; Object.assign(st, o); render() }
  function toNow() { const n = now(), week = new Intl.DateTimeFormat('ko', { timeZone: 'Asia/Seoul', weekday: 'long' }).format(new Date()); Object.assign(st, { day: n.day, hour: n.hour, holiday: n.holiday, live: true, week }) }

  /* ---------- 주소. 옛 도구와 같은 꼴 #1-00-21(-eat), #now-20. 지금 시각 그대로면 비운다 ---------- */
  const mine = () => st.live ? (st.age === '00' && !st.pick ? '' : `#now-${st.age}${st.pick ? '-' + st.pick : ''}`) : `#${st.day}-${st.age}-${String(st.hour).padStart(2, '0')}${st.pick ? '-' + st.pick : ''}`
  function keep() { clearTimeout(hashTimer); hashTimer = setTimeout(() => onHash(mine()), 250) }
  function read(hash) {
    const w = hash.match(/^#now-(00|[1-6]0)(?:-([a-z]+))?$/); if (w && (!w[2] || IDS.includes(w[2]))) { toNow(); Object.assign(st, { age: w[1], pick: w[2] ?? null }); return }
    const m = hash.match(/^#([123])-(00|[1-6]0)-([01]\d|2[0-3])(?:-([a-z]+))?$/); if (!m || m[4] && !IDS.includes(m[4])) { st.age = '00'; st.pick = null; return toNow() }
    Object.assign(st, { day: +m[1], age: m[2], hour: +m[3], pick: m[4] ?? null, live: false, holiday: false })
  }
  function go(h) { if (h === mine()) return; read(h); render() }

  /* ---------- 조작 ---------- */
  const track = $('track'), range = $('hour'), pickHour = (e) => { const b = track.getBoundingClientRect(), w = track.querySelector('.thumb').offsetWidth; const h = Math.round(Math.min(1, Math.max(0, (e.clientX - b.left - w / 2) / (b.width - w))) * 23); if (h !== st.hour) set({ hour: h, live: false, holiday: false }) }
  on(track, 'pointerdown', (e) => { if (e.button) return; track.setPointerCapture(e.pointerId); pickHour(e); range.focus({ preventScroll: true, focusVisible: false }) })
  on(track, 'pointermove', (e) => { if (track.hasPointerCapture(e.pointerId)) pickHour(e) })
  on(range, 'input', () => set({ hour: +range.value, live: false, holiday: false }))
  on($('day'), 'change', (e) => set({ day: +e.target.value, live: false, holiday: false }))
  on($('age'), 'change', (e) => set({ age: e.target.value }))
  on($('live'), 'click', () => { toNow(); render(); range.focus({ preventScroll: true, focusVisible: false }) })
  on($('how'), 'click', () => $('help').showModal())
  on($('help'), 'click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close() })
  const pick = (id) => { st.pick = st.pick === id ? null : id; card(); keep() }
  on(labels, 'click', (e) => { const b = e.target.closest('button'); if (b) { e.stopPropagation(); pick(b.dataset.g) } })
  // 사람을 눌러도 그 무리의 이름이 나온다
  on($('view'), 'click', (e) => { if (!L || view.moving()) return; e.stopPropagation(); const b = box.getBoundingClientRect(), x = (e.clientX - b.left - V.ox) / V.s, y = (e.clientY - b.top - V.oy) / V.s, near = L.heads.map((h) => [Math.max(h[0] - x, 0, x - h[2]) + Math.max(h[1] - y, 0, y - h[3]), h[4]]).sort((a, b) => a[0] - b[0])[0]; let g = near[0] < 10 / V.s ? near[1] : null; if (g === 'num') g = L.hero; g &&= IDS.find((i) => g.startsWith(i)); if (g && g !== st.pick) pick(g); else if (st.pick) pick(st.pick) })
  on(document, 'click', (e) => { if (st.pick && !e.target.closest('#card, dialog, .track, select, label')) pick(st.pick) })
  on(document, 'keydown', (e) => { if (e.key === 'Escape' && st.pick && !$('help').open) { const g = st.pick; pick(g); labels.querySelector(`[data-g=${g}]`)?.focus() } })
  function tick() { clearTimeout(liveTimer); if (!document.hidden && st.live) { const n = now(); if (n.hour !== st.hour || n.day !== st.day) { toNow(); render() } } liveTimer = setTimeout(tick, 5000) }
  on(document, 'visibilitychange', tick)

  /* ---------- 열고 닫기 ---------- */
  /** v 는 겉장의 measure() 가 낸 값. 크기가 그대로면 다시 그리지 않는다 */
  function fit(v) { const a = V; V = { ...v, zoom: Math.round(STAGE[v.mode].tag.px * v.s / v.tag * 20) / 20 }; box.style.height = V.H + 'px'; if (a && a.w === V.w && a.H === V.H) return; view?.fit(V, devicePixelRatio); drawn = ''; render(true); if (!a) tick() }
  function close() { shut = true; for (const t of [liveTimer, sayTimer, hashTimer]) clearTimeout(t); ac.abort(); view?.close(); view = null; L = null; if (test) delete window.now100 }

  read(hash); document.fonts.ready.then(() => { if (!shut && V) words() })
  const ready = (async () => {
    try {
      const [[scene, meta, bin]] = await Promise.all([load(), document.fonts.load('600 15px Pretendard')]); if (shut) return false
      const v = await scene.open($('view'), meta, bin); if (shut) return v.close(), false; view = v; if (V) { view.fit(V, devicePixelRatio); render(true) }
      if (test) window.now100 = { st, view, get layout() { return L }, get size() { return V }, set, project }; return true
    } catch (e) { if (!shut) { console.warn(e); view?.close(); view = null; $('list').classList.remove('sr') } return false }
  })()
  return { fit, go, close, ready, hash: mine, get view() { return view }, hint: '막대를 움직여 주세요' }
}
