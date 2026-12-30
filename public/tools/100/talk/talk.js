// 「대화」 화면. open(상자, 값) → { fit, go, hash, close, ready }. 머리글, 주소, 화면 크기 재기는 겉장(../app.js)이 맡는다
import { LIST, LAST, FLOOR, GROUPS, WHEN, few, has, talk, nameOf, stamp, monthOf } from './topics.js'
import { arrange, hits, sky, MOST } from './layout.js'
import { LANDS, landOf, pick } from './earth.js'

export const BASE = 'KOR', HERE = new URL('.', import.meta.url).href, PREFIX = '#talk'
/** 주소의 # 를 읽고 쓴다. #talk-KOR-2026-10. 고를 수 없는 나라나 달이면 한국과 마지막 달 */
export function parse(hash) { const m = hash.toUpperCase().match(/^#TALK(?:-([A-Z]{3}))?(?:-(\d{4}-\d{2}))?$/), k = m?.[2] ? monthOf(m[2]) : -1; return { iso: LIST.includes(m?.[1]) ? m[1] : BASE, m: k < 0 ? LAST : k } }
export const format = ({ iso, m }) => `${PREFIX}-${iso}-${stamp(m)}`

const tail = (w) => { const c = w.charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0 }, eun = (w) => w + (tail(w) ? '은' : '는'), i = (w) => w + (tail(w) ? '이' : '가'), was = (w) => w === '그 밖' ? '그 밖의 주제였어요' : w + (tail(w) ? '이었어요' : '였어요')
const line = (d, k = '') => `<svg class="${k}" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const HTML = `<canvas class="view" aria-hidden="true"></canvas>
<div class="head"><h1></h1></div>
<div class="ctl"><label class="pick"><span></span>${line('M2.5 4.5 6 8l3.5-3.5')}<select aria-label="나라"></select></label><div class="track"><i></i><span class="gaps"></span><span class="thumb" aria-hidden="true">${line('M7.5 2.5 4 6l3.5 3.5', 'prev')}<b></b>${line('M4.5 2.5 8 6 4.5 9.5', 'next')}</span><input type="range" min="0" max="${LAST}" step="1" aria-label="달"></div></div>
<div class="pins" aria-hidden="true"></div><div class="tags" aria-hidden="true"></div>
<table class="list sr"><caption></caption><thead><tr><th scope="col">주제</th><th scope="col">대화 수</th></tr></thead><tbody></tbody></table>
<p class="sr say" role="status"></p><p class="tip" role="status"></p>
<footer><p class="count">조각 하나가 클로드와 나눈 대화 한 개예요. 사람 수가 아니에요.</p><p class="note"></p><p class="src"><span></span><button class="how">읽는 법</button></p></footer>
<dialog aria-labelledby="talk-help"><form method="dialog"><h2 id="talk-help">읽는 법</h2><button aria-label="닫기"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button></form><dl>
<div><dt>무엇을 센 건가요?</dt><dd>그 나라에서 그달에 클로드와 나눈 대화예요. 전체를 100개로 줄여서 주제별로 나눴어요. 한 사람이 여러 번 나눈 대화도 저마다 셌으니 사람 수와는 달라요.</dd></div>
<div><dt>색은 무슨 뜻인가요?</dt><dd>주황은 그달에 가장 많은 주제, 푸른색은 나머지 주제예요. 나라를 나타내는 색이 아니에요. 지구본에서는 고른 나라가 진한 색으로 솟아요.</dd></div>
<div><dt>주제는 어떻게 나눴나요?</dt><dd>글쓰기에는 업무 글과 소설이, 개발에는 코드 짜기와 보안이, 공부에는 과제와 개념 익히기가 들어가요. 회사 운영은 영업, 고객 응대, 회의처럼 일을 꾸리는 대화예요. 「그 밖」에는 분류되지 않았거나 공개되지 않은 몫도 더했어요. 그림에 없는 주제는 1개가 안 되거나 공개된 수가 없는 것이에요.</dd></div>
<div><dt>빠진 대화도 있나요?</dt><dd>클로드 코드로 한 작업은 들어 있지 않아요. 그래서 개발은 실제보다 적어 보일 수 있어요.</dd></div>
<div><dt>안 보이는 나라가 있어요</dt><dd>대화가 전체의 ${FLOOR}%보다 적은 나라는 뺐어요. 100개로 줄이면 한두 사람의 대화가 조각 하나가 될 수 있어서예요. 남은 나라는 ${LIST.length}곳이에요. 원래 자료에 없는 나라도 있어요.</dd></div>
<div><dt>견줄 때 조심할 달이 있나요?</dt><dd>2026년 4월과 10월에 표본을 뽑는 방식이 바뀌었어요. 4월 중간부터는 Cowork가, 9월에는 자정을 넘긴 긴 작업이 더해졌어요. 이 세 달의 앞뒤 차이는 조심해서 봐 주세요.</dd></div>
<div><dt>한두 개 차이도 뜻이 있나요?</dt><dd>100개로 줄이면서 반올림을 해서 한두 개 차이는 거의 같다고 보면 돼요.</dd></div>
</dl><p>출처: Anthropic Economic Index (CC BY). 대화 주제를 아홉 묶음으로 다시 나누고 100개로 줄였어요. 나라 모양은 Natural Earth 지도를 단순하게 다듬었어요. Anthropic이 만들거나 후원한 화면이 아니에요.</p><p>만든 곳: <a href="/">BrainChild Studio</a></p></dialog>`

export function open(root, { hash = '', onHash = () => {}, test = false } = {}) {
  root.classList.add('talk'); root.innerHTML = HTML; const $ = (q) => root.querySelector(q), calm = matchMedia('(prefers-reduced-motion: reduce)'), ac = new AbortController(), on = (el, ev, f, o) => el.addEventListener(ev, f, { signal: ac.signal, ...o })
  const st = parse(hash), track = $('.track'), range = $('.track input'), select = $('select'), canvas = $('.view'); let V = null, view = null, L = null, T = null, sayTimer = 0, tipTimer = 0, pinTimer = 0, shut = false, drawn = '', pins = [], shown = ''

  /* ---------- 글 ---------- */
  const pen = document.createElement('canvas').getContext('2d'), face = getComputedStyle(root).fontFamily, seen = new Map()
  const measure = (t, px, w) => { const k = w + t; if (!seen.has(k)) { pen.font = `${w} 100px ${face}`; seen.set(k, pen.measureText(t).width / 100) } return (seen.get(k) - 0.01 * [...t].length) * px }
  const list = (a) => a.map((g) => GROUPS[g]).join(', ')
  function note() {
    if (!T) return '공개된 주제가 적어 100개로 줄이지 않았어요.'; const out = [], n = T.dots[T.top], top = GROUPS[T.top]
    if (T.same.length) out.push(T.even ? `${list(T.same)}도 ${n}개로 같아요.` : `${list(T.same)}도 ${n}개예요. 반올림 전에는 ${i(top)} 더 많아요.`)
    if (T.none.length) out.push(`${eun(list(T.none))} 1개가 안 돼요.`); if (T.hush.length) out.push(`${eun(list(T.hush))} 공개된 수가 없어요.`)
    // 폰에서는 한 줄에 드는 만큼만. 숫자가 없는 주제의 까닭은 「읽는 법」에도 있다
    const long = () => V?.tall && measure(out.join(' '), Math.min(16, Math.max(11, 13 * V.t)), 600) > V.w - 40 * V.t
    while (out.length > 1 && long()) out.pop(); if (long() && T.same.length > 1) out[0] = out[0].replace(list(T.same), '다른 주제')
    return out.join(' ') || (root.classList.contains('flat') ? '나라와 달을 바꿔 보세요.' : '지구본을 돌려 나라를 눌러 보세요.')
  }
  function words() {
    const name = nameOf(st.iso), when = WHEN(st.m); T = talk(st.iso, st.m)
    $('h1').innerHTML = V?.tall ? T ? `${T.dots[T.top]}개는 ${was(GROUPS[T.top])}` : '이달 자료는 공개되지 않았어요' : T ? `${name} 대화 100개 중<br>${T.dots[T.top]}개는 ${was(GROUPS[T.top])}` : `${name}의 이달 자료는<br>공개되지 않았어요`; $('.note').textContent = note(); $('.src span').textContent = `출처 Anthropic Economic Index (CC BY), ${when}`
    if (!select.length) select.replaceChildren(...[...LIST].sort((p, q) => nameOf(p).localeCompare(nameOf(q), 'ko')).map((c) => new Option(nameOf(c), c))); select.value = st.iso; $('.pick span').textContent = name
    if (shown !== st.iso) { shown = st.iso; $('.gaps').replaceChildren(...Array.from({ length: LAST + 1 }, (_, m) => m).filter((m) => !has(st.iso, m)).map((m) => { const e = document.createElement('s'); e.dataset.m = m; return e })) }
    $('.list caption').textContent = `${name}, ${when}. 대화 100개의 주제`; $('.list tbody').innerHTML = T ? GROUPS.map((g, k) => `<tr><th scope="row">${g}</th><td>${T.hush.includes(k) ? '공개 안 됨' : T.dots[k]}</td></tr>`).join('') : '<tr><td colspan="2">자료 없음</td></tr>'
    range.value = st.m; range.setAttribute('aria-valuetext', when + (T ? '' : ', 자료 없음')); snug(); knob()
  }
  /** 긴 이름이 들어가도 넘치지 않게 제목을 줄인다 */
  function snug() { if (!V) return; const h = $('h1'), room = V.tall ? V.w - 40 * V.t : 584 * V.s; root.style.setProperty('--fit', 1); const w = h.getBoundingClientRect().width; if (w > room) root.style.setProperty('--fit', (room / w).toFixed(3)) }
  function knob() { const b = $('.thumb'); b.querySelector('b').textContent = WHEN(st.m); $('.prev').style.opacity = st.m ? '' : 0.3; $('.next').style.opacity = st.m < LAST ? '' : 0.3; const w = b.offsetWidth, at = (m) => w / 2 + (track.clientWidth - w) * m / LAST + 'px'; track.style.setProperty('--x', at(st.m)); for (const e of $('.gaps').children) e.style.left = at(+e.dataset.m) }

  /* ---------- 이름표 ---------- */
  const px = (x, y) => [V.ox + x * V.s, V.oy + y * V.s], move = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` }
  function tags() { $('.tags').replaceChildren(...(L?.clusters ?? []).map((c) => { const p = document.createElement('p'); p.dataset.g = c.g; p.innerHTML = `${c.name}<b>${c.n}</b>${c.top ? `<small>${MOST}</small>` : ''}`; if (c.top) p.style.width = (c.tag[2] - c.tag[0]) * V.s + 'px'; move(p, ...px(c.tag[0], c.tag[1])); return p })); root.classList.remove('away') }
  /** 나라 이름이 놓일 네모(시안 좌표). 이름이 땅 안에 들어가면 안에, 아니면 바로 아래. 고른 나라 이름이 칠레나 인도네시아처럼 제 땅에 걸치면 옆이나 더 아래로 뺀다. 뒤로 돌아갔거나 언덕에 가리면 null
      way 는 멈췄을 때 고른 쪽. 도는 동안에는 그 쪽을 지켜서 이름이 튀지 않는다 */
  function pin(l, big, way) {
    const S = L0(), f = V.tag / V.s * (big ? 1.06 : 0.95), w = measure(l.name, f, big ? 700 : 500), h = f * 1.3, a = view.spot(...l.at), k = Math.max(0.3, a.facing), inland = l.deep * Math.PI / 180 * view.radius * k * 1.7 > w / 2, up = sky(S, V.mode)
    const out = (b) => b[0] < 6 || b[2] > S.W - 6 || Math.max(b[3], a.y) + 3 > Math.min(up(b[0]), up(b[2])), box = (x, y) => [x, y, x + w, y + h], mid = a.y - h / 2; if (a.facing < 0.3) return null
    const R = l.rings.map((r) => r.map((q) => view.spot(...q))), low = Math.max(a.y + 4, ...R[0].map((q) => q.y)) + (big ? 5 : 3), ways = inland ? [() => box(a.x - w / 2, mid)] : [() => box(a.x - w / 2, Math.min(a.y + 32 + (big ? 5 : 3), low)), () => box(edge(R[0], mid, mid + h, 1) + 7, mid), () => box(edge(R[0], mid, mid + h, -1) - 7 - w, mid), () => box(a.x - w / 2, low), () => box(a.x - w / 2, Math.max(...R.flat().map((q) => q.y)) + 5)]
    way ??= big && !inland ? Math.max(0, ways.findIndex((q) => { const b = q(); return !out(b) && !over(R, b) })) : 0; const b = (ways[way] ?? ways[0])()
    return out(b) ? null : { l, b, inland, big, at: a, way }
  }
  /** 두 높이 사이에서 땅이 오른쪽(1)이나 왼쪽(-1)으로 어디까지 가는지 */
  const edge = (R, y0, y1, to) => to * Math.max(...R.map((p, i) => { const q = R[(i + 1) % R.length], at = (y) => (p.y - y) * (q.y - y) < 0 ? to * (p.x + (q.x - p.x) * (y - p.y) / (q.y - p.y)) : -1e9; return Math.max(at(y0), at((y0 + y1) / 2), at(y1), p.y > y0 && p.y < y1 ? to * p.x : -1e9) }))
  /** 네모가 땅에 걸치는지. 글자가 있는 가운데 높이만 본다 */
  const over = (R, [x0, y0, x1, y1]) => R.some((r) => { for (let i = 0; i <= 10; i++) for (const k of [0.25, 0.5, 0.75]) { const x = x0 + (x1 - x0) * i / 10, y = y0 + (y1 - y0) * k; let on = false; r.forEach((p, n) => { const q = r[(n + 1) % r.length]; if ((p.y > y) !== (q.y > y) && x < (q.x - p.x) * (y - p.y) / (q.y - p.y) + p.x) on = !on }); if (on) return true } return false })
  const L0 = () => view.stage
  /** 이름을 붙일 차례. 지구 위 거리(천 km)와 대화가 많은 순위(여섯 등에 천 km)를 더해 작은 것부터 */
  const order = (iso) => { const r = Math.PI / 180, ball = ([x, y]) => [Math.cos(y * r) * Math.cos(x * r), Math.cos(y * r) * Math.sin(x * r), Math.sin(y * r)], o = ball(landOf(iso).at), far = (c) => 6.371 * Math.acos(Math.min(1, ball(landOf(c).at).reduce((a, v, i) => a + v * o[i], 0))); return LIST.filter((c) => c !== iso).map((c) => [far(c) + LIST.indexOf(c) / 6, c]).sort((a, b) => a[0] - b[0]).map((v) => v[1]) }
  function choose() {
    if (!view || !V) return; const R = root.getBoundingClientRect(), wall = ['h1'].map((q) => { const g = document.createRange(); g.selectNodeContents($(q)); const r = g.getBoundingClientRect(); return [(r.left - R.left - V.ox) / V.s, (r.top - R.top - V.oy) / V.s, (r.right - R.left - V.ox) / V.s, (r.bottom - R.top - V.oy) / V.s] }), own = pin(landOf(st.iso), true); pins = own ? [own] : []
    // 가깝고 대화가 많은 나라부터. 바로 아래에 자리가 없으면 옆자리도 본다
    for (const c of order(st.iso)) { if (pins.length >= (V.tall ? 5 : 8)) break; for (const way of [0, 1, 2, 3]) { const p = pin(landOf(c), false, way); if (p && !(own && hits(p.b, [own.at.x - 9, own.at.y - 9, own.at.x + 9, own.at.y + 9])) && ![...pins.map((q) => q.b), ...wall].some((b) => hits(p.b, b, 14, 6))) { pins.push(p); break } } }
    $('.pins').replaceChildren(...pins.map((p) => { const e = document.createElement('p'); e.textContent = p.l.name; e.className = p.big ? p.inland ? 'own in' : 'own' : ''; p.e = e; move(e, ...px(p.b[0], p.b[1])); return e }))
  }
  /** 지구본이 도는 동안에는 이름이 따라가고, 멈추면 다시 고른다 */
  function follow() { if (!V) return; for (const p of pins) { const q = pin(p.l, p.big, p.way); p.e.style.opacity = q ? '' : 0; if (q) { p.b = q.b; move(p.e, ...px(q.b[0], q.b[1])) } } clearTimeout(pinTimer); pinTimer = setTimeout(choose, 90) }

  /* ---------- 바꾸기 ---------- */
  function render(jump) {
    const key = V && [st.iso, st.m, V.mode, V.s, V.tag, V.w, V.h].join(); if (V && key === drawn && !jump) return
    words(); clearTimeout(sayTimer); sayTimer = setTimeout(() => { $('.say').textContent = `${nameOf(st.iso)}, ${WHEN(st.m)}. ${$('h1').innerHTML.replace('<br>', ' ')}. ${note()}` }, 600); if (!V) return
    drawn = key; L = T && arrange(T, V.mode, { measure, zoom: V.s, tag: V.tag }); const still = jump || calm.matches || !view; if (!still) root.classList.add('away')
    if (!view) return tags(); const l = landOf(st.iso), at = LANDS.indexOf(l), moved = view.here !== st.iso; view.mark(at, still); if (moved || jump) view.face(...l.at, still); view.to(L, V.mode, still, tags); if (still) { clearTimeout(pinTimer); choose() } else if (moved) $('.pins').replaceChildren(), pins = []
  }
  const mine = () => format(st)
  function go(h) { set(parse(h)); onHash(mine()) }
  function set(o) { const n = { ...st, ...o }; if (n.iso === st.iso && n.m === st.m) return; Object.assign(st, n); hush(); render(); onHash(mine()) }
  const hush = () => { clearTimeout(tipTimer); $('.tip').classList.remove('on') }
  function tip(text, x, y) { const t = $('.tip'); t.textContent = text; t.classList.add('on'); const w = t.offsetWidth, h = t.offsetHeight; t.style.left = Math.min(V.w - w - 12, Math.max(12, x - w / 2)) + 'px'; t.style.top = Math.max(12, y - h - 16) + 'px'; clearTimeout(tipTimer); tipTimer = setTimeout(hush, 2800) }

  on(select, 'change', () => set({ iso: select.value })); on(range, 'input', () => set({ m: +range.value }))
  // 달 막대. 줄을 누르면 그 달로, 알약을 끌면 끈 만큼, 알약을 톡 누르면 누른 쪽으로 한 달
  let grab = null; const step = (e) => { const b = track.getBoundingClientRect(), w = $('.thumb').offsetWidth; return Math.round(Math.min(1, Math.max(0, (e.clientX - grab.dx - b.left - w / 2) / (b.width - w))) * LAST) }
  on(track, 'pointerdown', (e) => { if (e.button) return; const b = $('.thumb').getBoundingClientRect(), mid = (b.left + b.right) / 2, own = e.clientX >= b.left && e.clientX <= b.right; track.setPointerCapture(e.pointerId); grab = { x: e.clientX, dx: own ? e.clientX - mid : 0, tap: own ? Math.sign(e.clientX - mid) || 1 : 0 }; if (!own) set({ m: step(e) }); range.focus({ preventScroll: true, focusVisible: false }) })
  on(track, 'pointermove', (e) => { if (!grab) return; if (grab.tap && Math.abs(e.clientX - grab.x) < 5) return; grab.tap = 0; set({ m: step(e) }) })
  on(track, 'pointerup', () => { if (grab?.tap) set({ m: Math.min(LAST, Math.max(0, st.m + grab.tap)) }); grab = null }); on(track, 'pointercancel', () => { grab = null })

  /* ---------- 지구본 ---------- */
  const spot = (e) => { const R = root.getBoundingClientRect(), x = (e.clientX - R.left - V.ox) / V.s, y = (e.clientY - R.top - V.oy) / V.s; return { x, y, X: e.clientX - R.left, Y: e.clientY - R.top, ll: view && y < sky(L0(), V.mode)(x) ? view.under(x, y) : null } }
  /** 누른 곳의 나라. 손끝은 24px, 마우스는 9px 까지 봐준다 */
  const land = (p, touch) => p.ll && pick(...p.ll, (touch ? 24 : 9) / V.s / view.radius * 180 / Math.PI)
  let hold = null
  on(canvas, 'pointerdown', (e) => { if (e.button || !view || !e.isPrimary) return; const p = spot(e); if (!p.ll) return; hold = { id: e.pointerId, x: e.clientX, y: e.clientY, p, far: false }; hush() })
  on(canvas, 'pointermove', (e) => {
    if (!hold) { if (e.pointerType === 'mouse' && view) { const p = spot(e); canvas.style.cursor = !p.ll ? '' : land(p)?.live ? 'pointer' : 'grab' } return }
    if (e.pointerId !== hold.id) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; if (!hold.far) { if (Math.hypot(dx, dy) < 6) return; hold.far = true; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing' } hold.x = e.clientX; hold.y = e.clientY; view.drag(dx, dy)
  })
  on(canvas, 'pointerup', (e) => { const h = hold; hold = null; canvas.style.cursor = ''; if (!h || h.far || !view) return; const l = land(h.p, e.pointerType !== 'mouse'); if (!l) return; if (l.live) return l.iso === st.iso ? view.face(...l.at, calm.matches) : set({ iso: l.iso }); tip(few.has(l.iso) ? `${eun(l.name)} 대화가 적어 뺐어요` : `${eun(l.name)} 자료에 없어요`, h.p.X, h.p.Y) }); on(canvas, 'pointercancel', () => { hold = null; canvas.style.cursor = '' })
  on($('.how'), 'click', () => $('dialog').showModal()); on($('dialog'), 'click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close() })

  /** v 는 겉장의 measure() 가 준 값. 낮은 폰에서는 이름표가 겹치지 않을 만큼 높이를 늘린다 */
  function fit(v) {
    if (v.tall) v = v.seat(124, 0.79)
    // 낮은 가로 화면은 안내가 주황 무리와 겹치니 장면 아래로 내린다
    else if (v.s < 0.7) { const h = Math.max(v.h, Math.ceil(900 * v.s + 76)); v = { ...v, h, H: v.H + h - v.h, oy: 0 } }
    root.classList.toggle('small', !v.tall && v.s < 0.7)
    const a = V; V = v; root.style.height = v.H + 'px'; root.classList.toggle('tall', v.tall); for (const [k, x] of Object.entries({ s: v.s, t: v.t, ox: v.ox + 'px', oy: v.oy + 'px', tail: v.H - v.h + 'px', tag: v.tag + 'px' })) root.style.setProperty('--' + k, x); if (a && a.w === v.w && a.H === v.H) return; hush(); view?.fit(v, devicePixelRatio); drawn = ''; render(true) }
  function close() { shut = true; for (const t of [sayTimer, tipTimer, pinTimer]) clearTimeout(t); ac.abort(); view?.close(); view = L = null; pins = []; if (test) delete window.talk }

  const ready = (async () => {
    try { const [scene] = await Promise.all([import('./scene.js'), document.fonts.load('600 15px Pretendard'), document.fonts.load('700 15px Pretendard')]); if (shut) return false; seen.clear(); view = scene.open(canvas); view.spun(follow); if (V) { view.fit(V, devicePixelRatio); render(true) } root.classList.add('ready'); return true }
    catch (e) { if (!shut) { console.warn(e); view?.close(); view = null; root.classList.add('flat'); $('.list').classList.remove('sr'); $('.note').textContent = note() } return false }
  })()
  onHash(mine())
  if (test) window.talk = { set, state: () => ({ ...st }), get layout() { return L }, get view() { return view }, get size() { return V }, get data() { return T }, get pins() { return pins }, note }
  return { fit, go, close, ready, hash: mine, get view() { return view }, hint: '나라나 달을 바꿔 주세요' }
}
