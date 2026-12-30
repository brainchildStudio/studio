// 「닮은 나라」 화면. open(상자, 값) → { fit, go, hash, close, ready }. 머리글, 주소, 화면 크기 재기는 겉장(../app.js)이 맡는다
import { LIST, FLOOR, GROUPS, WHEN, match, rank, nameOf } from './pairs.js'
import { arrange, roof } from './layout.js'
import { inside, edge } from './land.js'
import { wa, eun } from './names.js'

export const BASE = 'KOR', HERE = new URL('.', import.meta.url).href, PREFIX = '#like'
/** 주소의 # 를 읽고 쓴다. #like-KOR-MYS. 고를 수 없는 나라면 처음 화면 */
export function parse(hash) { const m = hash.toUpperCase().match(/^#LIKE(?:-([A-Z]{3}))?(?:-([A-Z]{3}))?$/), a = LIST.includes(m?.[1]) ? m[1] : BASE, b = LIST.includes(m?.[2]) && m[2] !== a ? m[2] : rank(a)[0].iso; return { a, b } }
export const format = ({ a, b }) => `${PREFIX}-${a}-${b}`

const chip = (k, u) => `<img class="chip ${k}" src="${HERE}chip-${k}.webp" alt="" width="${k === 'pair' ? u * 2 : u}" height="${u}">`
const chev = '<svg class="chev" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>', arrow = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h12M10 4l5 5-5 5"/></svg>'
const HTML = `<canvas class="view" aria-hidden="true"></canvas>
<div class="head"><h1></h1><p class="legend"><span class="add"><span>${chip('kr', 36)}<b data-n="a"></b></span><i>+</i><span>${chip('mate', 36)}<b data-n="b"></b></span></span><span class="is"><i>=</i><span>${chip('pair', 36)}같은 주제 한 쌍</span></span></p></div>
<div class="desk"><div class="ctl"><label class="pick">${chip('kr', 23)}<span data-n="a"></span>${chev}<select data-k="a" aria-label="견줄 나라"></select></label><label class="pick">${chip('mate', 23)}<span data-n="b"></span>${chev}<select data-k="b" aria-label="닮은 나라"></select></label><button class="next" aria-label="다음 나라"><span>다음 나라</span>${arrow}</button></div><div class="near" role="group" aria-label="짝이 많은 차례"></div></div>
<div class="tags" aria-hidden="true"></div><div class="owns"></div>
<table class="list sr"><caption></caption><thead><tr><th scope="col">주제</th><th scope="col" data-n="a"></th><th scope="col" data-n="b"></th><th scope="col">짝</th></tr></thead><tbody></tbody></table>
<p class="sr say" role="status"></p>
<footer><p class="count"></p><p class="src">출처 Anthropic Economic Index (CC BY), ${WHEN}<button class="how">읽는 법</button></p></footer>
<div class="card" role="group" tabindex="-1" hidden></div>
<dialog aria-labelledby="like-help"><form method="dialog"><h2 id="like-help">읽는 법</h2><button aria-label="닫기"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button></form><dl>
<div><dt>짝은 어떻게 세나요?</dt><dd>두 나라의 대화를 저마다 100개로 줄이고, 같은 주제끼리 하나씩 짝을 지었어요. 한쪽에 더 많은 주제는 남은 만큼 짝이 없어요. 짝이 없는 조각은 제 나라 위에 있고, 자리가 모자라면 바로 옆에 있어요.</dd></div>
<div><dt>조각 하나가 한 사람인가요?</dt><dd>아니에요. 대화 100개 가운데 하나예요. 한 사람이 여러 번 나눈 대화도 저마다 셌어요.</dd></div>
<div><dt>어떤 대화를 셌나요?</dt><dd>${WHEN}에 클로드와 나눈 대화예요. 클로드 코드로 한 작업은 들어 있지 않아요. 그래서 개발은 실제보다 적어 보일 수 있어요.</dd></div>
<div><dt>안 보이는 나라가 있어요</dt><dd>대화가 전체의 ${FLOOR}%보다 적은 나라는 뺐어요. 공개하지 않은 주제가 있는 나라도 뺐어요. 남은 나라는 ${LIST.length}곳이에요.</dd></div>
<div><dt>순위가 바뀌기도 하나요?</dt><dd>네, 달마다 바뀌어요. 100개로 줄이면서 반올림을 해서 한두 개 차이는 거의 같다고 보면 돼요.</dd></div>
<div><dt>나라 크기와 모양은 진짜인가요?</dt><dd>모양은 지도에서 따왔지만 둥글게 다듬고, 멀리 떨어진 섬은 뺐어요. 좁고 긴 나라는 폭을 조금 넓혔어요. 크기는 실제 넓이와 상관없어요.</dd></div>
</dl><p>출처: Anthropic Economic Index (CC BY). 대화 주제를 아홉 묶음으로 다시 나누고 100개로 줄였어요. 나라 모양은 Natural Earth 지도예요. Anthropic이 만들거나 후원한 화면이 아니에요.</p><p>만든 곳: <a href="/">BrainChild Studio</a></p></dialog>`

export function open(root, { hash = '', onHash = () => {}, test = false } = {}) {
  root.classList.add('like'); root.innerHTML = HTML; const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)], calm = matchMedia('(prefers-reduced-motion: reduce)'), ac = new AbortController(), on = (el, ev, f, o) => el.addEventListener(ev, f, { signal: ac.signal, ...o })
  const st = { ...parse(hash), card: null }; let V = null, view = null, L = null, M = null, sayTimer = 0, shut = false, drawn = ''

  /* ---------- 글 ---------- */
  const pen = document.createElement('canvas').getContext('2d'), face = getComputedStyle(root).fontFamily, seen = new Map()
  const measure = (t, px, w) => { const k = w + t; if (!seen.has(k)) { pen.font = `${w} 100px ${face}`; seen.set(k, pen.measureText(t).width / 100) } return (seen.get(k) - 0.01 * [...t].length) * px }
  const least = (d) => d.map((n, i) => [GROUPS[i].name, n]).filter((x) => x[1]).sort((p, q) => q[1] - p[1])
  const brief = (d, n = 4) => { const A = least(d), S = (l) => l.map((x) => x.join(' ')).join(', '); return A.length > n ? `${S(A.slice(0, n - 1))} 외 ${A.length - n + 1}가지` : S(A) }
  function lead() {
    const R = rank(st.a), r = R.find((x) => x.iso === st.b), last = R.at(-1).same === r.same, one = r.tie === 1, A = wa(nameOf(st.a))
    return `${A} ${r.place > 1 && !last && !one ? `비슷한 순서로 공동 ${r.place}위` : `${r.place === 1 ? '가장 비슷한' : last ? '가장 덜 비슷한' : `${r.place}번째로 비슷한`} 나라${one ? '' : ' 중 하나'}`}예요`
  }
  const options = (k) => k === 'a' ? [...LIST].sort((p, q) => nameOf(p).localeCompare(nameOf(q), 'ko')).map((i) => new Option(nameOf(i), i)) : rank(st.a).map((r) => new Option(`${nameOf(r.iso)} ${r.same}개`, r.iso))
  function words() {
    const R = rank(st.a), a = nameOf(st.a), b = nameOf(st.b); M = match(st.a, st.b); M.names = [a, b]; M.note = { kr: brief(M.left), mate: brief(M.right) }; M.short = { kr: brief(M.left, 2), mate: brief(M.right, 2) }
    $('h1').innerHTML = V?.tall ? `${M.same}개는 같은 주제예요` : st.a === BASE ? `${wa(b)} 100개 중<br>${M.same}개는 같은 주제예요` : `${wa(a)} ${eun(b)}<br>100개 중 ${M.same}개가 같아요`
    for (const e of $$('[data-n]')) e.textContent = e.dataset.n === 'a' ? a : b
    $('.count').textContent = `조각 하나가 클로드와 나눈 대화 한 개예요. 사람 수가 아니에요.\n${lead()}.`
    for (const s of $$('select')) { const k = s.dataset.k; if (k === 'a' ? !s.length : s.dataset.of !== st.a) { s.replaceChildren(...options(k)); s.dataset.of = st.a } s.value = st[k] }
    const at = R.findIndex((r) => r.iso === st.b), from = at < 5 ? 0 : Math.min(at - 2, R.length - 5), near = $('.near'), held = near.contains(document.activeElement)
    near.replaceChildren(...R.slice(from, from + 5).map((r) => { const e = document.createElement('button'); e.dataset.iso = r.iso; e.innerHTML = `${nameOf(r.iso)}<b>${r.same}</b>`; e.setAttribute('aria-label', `${nameOf(r.iso)} ${r.same}개`); if (r.iso === st.b) e.setAttribute('aria-current', 'true'); return e })); if (held) near.querySelector('[aria-current]')?.focus({ preventScroll: true })
    $('.list caption').textContent = `${wa(a)} ${b}의 주제별 대화 수, 저마다 100개`; $('.list tbody').innerHTML = GROUPS.map((g, i) => `<tr><th scope="row">${g.name}</th><td>${M.A[i]}</td><td>${M.B[i]}</td><td>${M.pair[i]}</td></tr>`).join('')
    snug()
  }
  /** 긴 이름이 들어가도 넘치지 않게 제목과 단추를 줄인다 */
  function snug() {
    if (!V) return; const h = $('h1'), room = V.tall ? V.w - 40 * V.t : 584 * V.s; root.style.setProperty('--fit', 1); const w = h.getBoundingClientRect().width; if (w > room) root.style.setProperty('--fit', (room / w).toFixed(3))
    // 이름이 둘 다 길어 색 안내가 두 줄이 되면 「같은 주제 한 쌍」을 뺀다. 두 나라의 색은 늘 남긴다
    const g = $('.legend'), one = () => $('.legend .add').offsetHeight * 1.5; g.classList.remove('slim'); if (V.tall && g.offsetHeight > one()) g.classList.add('slim')
    const c = $('.ctl'); c.classList.remove('t1', 't2'); for (const t of ['t1', 't2']) if (V.tall && c.scrollWidth > c.clientWidth) c.classList.add(t)
  }

  /* ---------- 이름표 ---------- */
  const px = (x, y) => [V.ox + x * V.s, V.oy + y * V.s], move = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` }
  function tags() {
    const held = document.activeElement?.dataset?.own
    root.classList.toggle('stack', L.stack); $('.tags').replaceChildren(...L.clusters.map((c) => { const p = document.createElement('p'); p.dataset.g = c.g; p.innerHTML = `${c.name}<b>${c.n}</b>`; move(p, ...px(c.tag[0], c.tag[1])); return p }))
    $('.owns').replaceChildren(...['kr', 'mate'].map((w) => { const S = L.side[w], n = S.ids.length, b = document.createElement('button'); b.dataset.own = w; b.setAttribute('aria-expanded', st.card === w); b.innerHTML = `<span class="who">${S.name}</span><span class="odd">짝 없는 ${n}개${chev}</span>${V.tall ? '' : `<span class="which">${L.note[w]}</span>`}`; b.setAttribute('aria-label', `${S.name}, 짝 없는 대화 ${n}개 내역`); move(b, ...px(L.labels[w][0], L.labels[w][1])); return b }))
    root.classList.remove('away'); if (held) $(`[data-own=${held}]`)?.focus({ preventScroll: true }); card()
  }
  function card() {
    const c = $('.card'), w = st.card; for (const b of $$('.owns button')) b.setAttribute('aria-expanded', b.dataset.own === w); c.hidden = !w || !L; if (c.hidden) return
    const me = L.side[w].name, you = L.side[w === 'kr' ? 'mate' : 'kr'].name, d = least(w === 'kr' ? M.left : M.right), n = d.reduce((s, x) => s + x[1], 0)
    c.setAttribute('aria-label', `${me}, 짝 없는 대화 내역`); c.innerHTML = `<h2>${me}<b>짝 없는 ${n}개</b></h2><ul>${d.map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul><p>${you}보다 많이 나눈 주제예요.</p>`
    const [x, y] = px(L.labels[w][0], L.labels[w][3]), W = c.offsetWidth, H = c.offsetHeight, up = y + 10 + H > V.h - 12, top = px(0, L.labels[w][1])[1]; c.style.left = Math.min(V.w - W - 12, Math.max(12, x - 20)) + 'px'; c.style.top = Math.max(12, up ? top - 10 - H : y + 10) + 'px'
  }

  /* ---------- 바꾸기 ---------- */
  const boxes = () => { const R = root.getBoundingClientRect(), b = (e) => { const r = e.getBoundingClientRect(); return [(r.left - R.left - V.ox) / V.s, (r.top - R.top - V.oy) / V.s, (r.right - R.left - V.ox) / V.s, (r.bottom - R.top - V.oy) / V.s] }; const line = (e) => { const g = document.createRange(); g.selectNodeContents(e); return b(g) }; return { head: [line($('h1')), line($('.legend'))], rest: V.tall ? [] : [line($('.ctl')), ...$$('.near button').map(b), line($('.count')), line($('.src'))] } }
  function render(jump) {
    const key = V && [st.a, st.b, V.mode, V.s, V.tag, V.w, V.h].join(); if (V && key === drawn && !jump) return card()
    words(); clearTimeout(sayTimer); sayTimer = setTimeout(() => { $('.say').textContent = $('h1').innerHTML.replace('<br>', ' ') + '. ' + lead() }, 600); if (!V) return
    drawn = key
    const near = $$('.near button'); for (const e of near) e.hidden = false
    // 좁은 가로 화면에서 이름이 긴 나라가 이어져 무리와 닿으면, 가까운 나라를 하나씩 덜 보인다
    for (;;) { const W = boxes(), foot = Math.max(...W.head.map((b) => b[3])); L = arrange(M, V.mode, { measure, zoom: V.s, tag: V.tag, walls: V.tall ? [] : [...W.head, ...W.rest], top: V.tall ? foot + 5 : 0 }); const left = near.filter((e) => !e.hidden); if (!L.bad || V.tall || left.length < 4) break; (left.findLast((e) => !e.hasAttribute('aria-current')) ?? left.at(-1)).hidden = true }
    const still = jump || calm.matches || !view; if (!still) { root.classList.add('away'); $('.card').hidden = true } if (view) view.to(L, still, tags); else tags()
  }
  const mine = () => format(st)
  function go(h) { set(parse(h)); onHash(mine()) }
  function set(o) { const n = { ...st, ...o }; if (n.a === n.b) { if (o.a) n.b = st.a; else n.a = st.b } if (n.a === st.a && n.b === st.b) return; Object.assign(st, n, { card: null }); render(); onHash(mine()) }
  function next() { const R = rank(st.a), i = R.findIndex((r) => r.iso === st.b); set({ b: R[(i + 1) % R.length].iso }) }
  const pick = (w, back) => { const was = st.card; st.card = was === w ? null : w; card(); if (back) $(`[data-own=${was ?? w}]`)?.focus({ preventScroll: true }) }
  /** 누른 곳에 있는 나라 조각. 손끝을 생각해 조각 밖 12px 까지 */
  function hit(e) { if (!L || view?.moving()) return null; const R = root.getBoundingClientRect(), x = (e.clientX - R.left - V.ox) / V.s, y = (e.clientY - R.top - V.oy) / V.s; for (const w of ['kr', 'mate']) for (const I of L.L[w].isles) { const top = roof(L.S)(I); if (inside(top, x, y) || edge(top, x, y) < 12 / V.s) return w } return null }

  for (const s of $$('select')) on(s, 'change', () => set({ [s.dataset.k]: s.value }))
  on($('.next'), 'click', next); on($('.near'), 'click', (e) => { const b = e.target.closest('button'); if (b) set({ b: b.dataset.iso }) })
  on($('.owns'), 'click', (e) => { const b = e.target.closest('button'); if (b) { e.stopPropagation(); pick(b.dataset.own) } })
  on($('.view'), 'click', (e) => { const w = hit(e); if (w) { e.stopPropagation(); pick(w) } }); on($('.view'), 'pointermove', (e) => { if (e.pointerType === 'mouse') $('.view').style.cursor = hit(e) ? 'pointer' : '' })
  on(document, 'click', (e) => { if (st.card && !e.target.closest('.card, dialog, select, label')) pick(st.card) })
  on(document, 'keydown', (e) => { if (e.key === 'Escape' && st.card && !$('dialog').open) pick(st.card, true) })
  on($('.how'), 'click', () => $('dialog').showModal()); on($('dialog'), 'click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close() })

  /** v { w, h, H, s, t, ox, oy, tall, mode, tag }. 「지금」의 measure() 가 내는 값과 같은 꼴. 폰에서는 머리글이 색 안내만큼 길어서 그림을 조금 더 아래에서 시작한다. 낮은 폰에서는 무리와 이름이 겹치지 않을 만큼 높이를 스스로 늘리고, 늘어난 만큼 스크롤된다 */
  function fit(v) {
    if (v.tall) v = v.seat(124, 0.765)
    const a = V; V = v; root.style.height = v.H + 'px'; root.classList.toggle('tall', v.tall); const y = root.style; for (const [k, x] of Object.entries({ s: v.s, t: v.t, ox: v.ox + 'px', oy: v.oy + 'px', tail: v.H - v.h + 'px', tag: v.tag + 'px' })) y.setProperty('--' + k, x); if (a && a.w === v.w && a.H === v.H) return; view?.fit(v, devicePixelRatio); drawn = ''; render(true) }
  function close() { shut = true; clearTimeout(sayTimer); ac.abort(); view?.close(); view = L = null; if (test) delete window.like }

  const ready = (async () => {
    try { const [scene] = await Promise.all([import('./scene.js'), document.fonts.load('600 15px Pretendard'), document.fonts.load('700 15px Pretendard')]); if (shut) return false; seen.clear(); view = scene.open($('.view')); if (V) { view.fit(V, devicePixelRatio); render(true) } root.classList.add('ready'); return true }
    catch (e) { if (!shut) { console.warn(e); view?.close(); view = null; root.classList.add('flat'); $('.list').classList.remove('sr') } return false }
  })()
  onHash(mine())
  if (test) window.like = { set, next, state: () => ({ a: st.a, b: st.b }), get layout() { return L }, get view() { return view }, get size() { return V }, get match() { return M }, roof: (I) => roof(L.S)(I) }
  return { fit, go, close, ready, hash: mine, get view() { return view }, hint: '나라를 바꿔 주세요' }
}
