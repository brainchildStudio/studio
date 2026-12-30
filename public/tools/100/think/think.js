// 「생각」 화면. 질문에 내 답을 고르면 같은 답을 한 사람들이 손을 들고, 주황이 되어 큰 숫자 위로 모인다. open(상자, 값) → { fit, go, hash, close, ready }. 겉장은 ../app.js
// 고른 답은 picks 에만 있다. 저장하지도 보내지도 않고, 주소에는 질문 번호만 남는다. 화면을 닫으면 사라진다
import { arrange, crowd, groupsOf, learn, STAGE, HEAD } from './layout.js'
import { QUESTIONS } from './questions.js'
import { project } from '../layout.js'

const LAST = QUESTIONS.length - 1, SUM = QUESTIONS.map((q) => q.n.reduce((a, b) => a + b, 0)), CORAL = 'mine', picks = [], kept = { end: false }      // 탭을 오가도 남는 것은 이 둘뿐
const WHEN = '2026년 9월 29일~10월 7일', line = (d, w = 14) => `<svg width="${w}" height="${w}" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const people = (q, a) => QUESTIONS[q].tiny?.includes(a) ? '1명 미만' : QUESTIONS[q].n[a] + '명'
const HTML = `<canvas class="view" aria-hidden="true"></canvas>
<div class="side">
<div class="head"><p class="ask"></p><h1 tabindex="-1"></h1></div>
<div class="desk"><div class="opts" role="group"></div>
<div class="ctl"><button class="back" aria-label="이전 질문">${line('M9 2 4 7l5 5', 16)}</button><label class="pick"><i>내 답</i><span></span>${line('m3 5 4 4 4-4')}<select aria-label="내 답 바꾸기"></select></label><button class="skip">건너뛰기</button><button class="next"></button><button class="again">처음부터</button><a class="more" href="#talk">대화 100개 보기</a></div></div>
</div>
<div class="tags"></div>
<table class="list sr"><caption></caption><thead><tr><th scope="col">답</th><th scope="col">100명 중</th></tr></thead><tbody></tbody></table>
<p class="say sr" role="status"></p>
<footer><p class="count"></p><p class="src"><span>출처 Anthropic, Your thoughts on AI (CC BY 4.0)</span><span>${WHEN} 인터뷰</span><button class="how">읽는 법</button></p></footer>
<dialog aria-labelledby="think-t">
<form method="dialog"><h2 id="think-t">읽는 법</h2><button aria-label="닫기"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button></form>
<dl>
<div><dt>누가 답했나요?</dt><dd>Claude를 쓰는 사람들이에요. 2026년 9월 29일부터 10월 7일까지 AI가 인터뷰했어요. Free, Pro, Max 요금제를 쓰고, 계정을 만든 지 2주 이상 된 사람만 참여했어요. 한국 사람 전체나 AI 사용자 전체의 생각은 아니에요.</dd></div>
<div><dt>몇 명의 답을 셌나요?</dt><dd>공개에 동의하고 점검을 거쳐 공개된 187,098건 가운데 한국의 6,248건이에요. 답하지 않아 분류가 없는 사람은 그 질문의 셈에서 뺐어요. 그래서 질문마다 답한 사람 수가 달라요.</dd></div>
<div><dt>100명은 어떻게 나왔나요?</dt><dd>그 질문에 답한 사람을 100명으로 줄인 수예요. 반올림해서 합이 100명과 조금 다를 수 있어요.</dd></div>
<div><dt>원래도 고르는 질문이었나요?</dt><dd>아니에요. 선택지 없이 AI와 대화하며 자유롭게 답한 인터뷰였어요. 답은 Claude가 분류했고, 한 사람의 한 질문에 대표 답 하나만 셌어요. 그 분류를 8개 안팎(마지막 질문은 7개)으로 다시 묶고 우리말로 옮겼어요. 선택지에 없는 답은 「그 밖」이에요.</dd></div>
<div><dt>색과 모습에도 뜻이 있나요?</dt><dd>주황색 사람은 나와 같은 답을 했고, 흰 사람은 다른 답을 했어요. 색과 사람 수만 자료예요. 키와 자세는 꾸민 것이에요.</dd></div>
<div><dt>왜 이렇게 답했나요?</dt><dd>이 자료의 개수만으로는 알 수 없어요. 그래서 이유는 적지 않았어요.</dd></div>
<div><dt>내가 고른 답은 어디로 가나요?</dt><dd>저장하거나 보내지 않아요. 화면을 닫으면 사라져요.</dd></div>
<div><dt>인터뷰 원문도 볼 수 있나요?</dt><dd>참가자가 나중에 삭제를 요청할 수 있어서 여기에는 싣지 않았어요.</dd></div>
</dl>
<p>출처: Anthropic, <a href="https://www.anthropic.com/institute/your-thoughts-on-ai/">Your thoughts on AI</a>, Version 1, 2026-12-10, <a href="https://creativecommons.org/licenses/by/4.0/deed.ko">CC BY 4.0</a>. 답을 다시 묶고, 100명으로 줄이고, 우리말로 옮겼어요. Anthropic이 만들거나 후원한 화면이 아니에요.</p>
<p>만든 곳: <a href="/">BrainChild Studio</a></p>
</dialog>`

// 사람 모양은 「지금」의 것을 함께 쓴다. 한 번만 받아 두고 탭을 다시 열 때 또 쓴다
const get = async (f, as) => { const r = await fetch(new URL(f, import.meta.url)); if (!r.ok) throw Error(f + ' ' + r.status); return r[as]() }
let files = null
const load = () => files ??= Promise.all([import('../scene.js'), get('../shapes.json', 'json'), get('../shapes.bin', 'arrayBuffer'), get('plan.json', 'json')]).then((f) => { learn(f[1], f[3]); return f }).catch((e) => { files = null; throw e })

export function open(root, { hash = '', onHash = () => {}, test = false } = {}) {
  root.classList.add('think'); root.innerHTML = HTML; const $ = (s) => root.querySelector(s), ac = new AbortController(), on = (el, ev, f) => el.addEventListener(ev, f, { signal: ac.signal }), calm = matchMedia('(prefers-reduced-motion: reduce)'), canvas = $('.view'), select = $('select')
  const st = { q: 0, end: false }, mine = () => picks[st.q] ?? null, face = () => st.end ? 'end' : mine() === null ? 'ask' : 'got'
  let view = null, V = null, L = null, seats = null, team = null, drawn = '', shown = '', shut = false, sayTimer = 0, beat = 0

  /* ---------- 글 ---------- */
  const rarest = () => QUESTIONS.map((q, i) => [picks[i] == null ? 1e9 : q.n[picks[i]], i]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]
  const result = (q, a) => QUESTIONS[q].tiny?.includes(a) ? '100명 중 1명이 안 돼요' : `100명 중 ${QUESTIONS[q].n[a]}명이에요`
  function words() {
    const f = face(), q = QUESTIONS[st.q], a = mine(), tall = V?.tall, [few, at] = rarest(), none = few === 1e9; root.dataset.face = f
    $('.skip').textContent = tall ? `건너뛰기 ${st.q + 1}/${LAST + 1}` : '건너뛰기'; $('.ask').textContent = f === 'got' ? q.ask : f === 'ask' ? `질문 ${st.q + 1} / ${LAST + 1}` : '내 답 모아 보기'
    const short = (q, a) => QUESTIONS[q].tiny?.includes(a) ? '1명이 안 돼요' : `${QUESTIONS[q].n[a]}명이에요`
    $('h1').innerHTML = tall && f === 'got' ? `<em>나와 같은 답</em>은 ${short(st.q, a)}` : tall && f === 'end' ? none ? '아직 고른 답이 없어요' : `<em>가장 드문 내 답</em>은 ${short(at, picks[at])}` : f === 'got' ? `<em>나와 같은 답</em>은<br>${result(st.q, a)}` : f === 'ask' ? q.ask : none ? '아직 고른<br>답이 없어요' : `<em>가장 드문 내 답</em>은<br>${result(at, picks[at])}`
    $('.count').textContent = f === 'ask' ? '한국에서 답한 Claude 사용자를 100명으로 줄였어요.\n고른 답은 저장하거나 보내지 않아요.' : f === 'end' ? '카드를 누르면 그 질문으로 돌아가요.\n한국에서 답한 Claude 사용자를 100명으로 줄였어요.' : `한국에서 답한 Claude 사용자 ${q.of.toLocaleString('ko')}명을 100명으로 줄였어요.\n${tall ? `${WHEN} 인터뷰예요. 한국 사람 전체는 아니에요.` : '한국 사람 전체의 생각은 아니에요.'}`
    const key = f + st.q; if (shown !== key) {
      shown = key; const O = $('.opts'); O.setAttribute('aria-label', f === 'end' ? '내가 고른 답' : '답 고르기')
      O.replaceChildren(...(f === 'ask' ? q.options.map((t, i) => { const b = document.createElement('button'); b.dataset.a = i; b.textContent = t; return b }) : f === 'end' ? QUESTIONS.map((c, i) => { const b = document.createElement('button'), p = picks[i]; b.dataset.q = i; b.className = p == null ? 'none' : i === at ? 'few' : ''; b.innerHTML = `<small>질문 ${i + 1}</small>${p == null ? '' : `<b>${people(i, p)}</b>`}<span>${p == null ? '건너뛰었어요' : c.options[p]}</span>`; b.setAttribute('aria-label', `${c.ask} ${p == null ? '건너뛴 질문' : `${c.options[p]}, 100명 중 ${people(i, p)}`}`); return b }) : []))
      select.replaceChildren(...q.options.map((t, i) => new Option(t, i)))
    }
    if (f === 'got') { select.value = a; $('.pick span').textContent = q.options[a] } else $('.pick span').textContent = ''
    const show = { back: f === 'end' || st.q > 0, pick: f === 'got', skip: f === 'ask', next: f === 'got', again: f === 'end', more: f === 'end' }; for (const k in show) $('.' + k).hidden = !show[k]
    $('.next').textContent = st.q === LAST ? '내 답 모아 보기' : '다음 질문'
    $('.list').hidden = f !== 'got'; $('.list caption').textContent = `${q.ask} 한국에서 답한 Claude 사용자 100명 중`
    $('.list tbody').innerHTML = f === 'got' ? groupsOf(st.q).map((g) => `<tr${g.i === a ? ' class="me"' : ''}><th scope="row">${g.name}${g.i === a ? ' (내 답)' : ''}</th><td>${people(st.q, g.i)}</td></tr>`).join('') : ''; snug()
  }
  /** 긴 질문과 숫자가 자리를 넘지 않게 글자를 줄인다 */
  function snug() { if (!V) return; const room = V.tall ? V.w - 40 * V.t : 540 * V.s; for (const [e, k] of [['h1', '--fit'], ['.ask', '--ask']]) { const el = $(e); root.style.setProperty(k, 1); if (e === 'h1' && face() === 'ask') continue; const w = el.getBoundingClientRect().width; if (w > room) root.style.setProperty(k, (room / w).toFixed(3)) } }
  /** 같은 답을 고르는 순간. 고른 단추가 먼저 주황이 된다 */
  function press() { for (const b of $('.opts').children) b.classList.toggle('on', +b.dataset.a === mine()) }

  /* ---------- 이름표. 누르면 내 답을 그 답으로 바꾼다 ---------- */
  function tags() {
    const bare = V && !V.tall && V.zoom < 0.8      // 가로로 눕힌 폰처럼 이름이 들어갈 자리가 없을 때는 수만
    $('.tags').replaceChildren(...(L?.tags ?? []).map((t) => { const own = t.mine || t.id === 'other', e = document.createElement(own ? 'p' : 'button'), text = bare ? [''] : t.text; e.dataset.g = t.id; if (t.mine) e.className = 'own'; if (!own) e.setAttribute('aria-label', `${t.text.join(' ')} ${people(L.q, t.i)}, 이 답으로 바꾸기`); e.innerHTML = text.join('<br>') + `<b>${t.n}</b>`; e.style.transform = `translate(${(V.ox + t.x * V.s).toFixed(1)}px, ${(V.oy + t.y * V.s).toFixed(1)}px) translate(-50%, -50%)`; return e })); root.classList.remove('away')
  }

  /* ---------- 누가 어느 답을 했나. 질문마다 한 번 정하고, 답을 바꿔도 그대로 둔다 ---------- */
  const ids = (q) => groupsOf(q).map((g) => g.id)
  /** 폰에서 무리가 내려와도 되는 끝. 답 단추 바로 위까지 */
  const low = () => V.tall ? Math.max(382, Math.min(500, Math.floor((($('.opts').getBoundingClientRect().top - root.getBoundingClientRect().top - 10 - V.oy) / V.s) / 10) * 10)) : 0
  /** 섞여 선 자리에서 n 곳을 고루 고른다 */
  function scatter(n) { const C = crowd(SUM[st.q], V.mode, null, low()).who, all = [...Array(SUM[st.q]).keys()], out = new Set(); let seed = st.q * 131 + mine() * 17 + 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; while (out.size < n) { let best = -1, far = -1; for (let t = 0; t < 5; t++) { const i = all[Math.floor(rnd() * all.length)]; if (out.has(i)) continue; const d = Math.min(99, ...[...out].map((j) => Math.hypot(C[j].fx - C[i].fx, C[j].fy - C[i].fy))); if (d > far) { far = d; best = i } } if (best >= 0) out.add(best) } return out }
  /** 나머지 답은 가까운 무리로. own 은 내 답을 한 사람들(없으면 숫자에서 가까운 사람) */
  function deal(own) {
    const q = st.q, a = mine(), G = groupsOf(q), A = arrange(q, a, V.mode, V.zoom), at = G.map((g) => { const W = A.who.filter((w) => w.g === g.id); return W.length ? [W.reduce((s, w) => s + w.fx, 0) / W.length, W.reduce((s, w) => s + w.fy, 0) / W.length] : [0, 0] })
    const left = G.map((g) => g.n), out = Array(HEAD).fill(null), P = view.people(); if (own) { for (const p of own) out[p] = a; left[a] = 0 }
    const E = []; for (const p of P) if (out[p.i] === null) for (const g of G) if (left[g.i]) E.push([Math.hypot(p.x - at[g.i][0], p.y - at[g.i][1]), p.i, g.i]); for (const [, p, g] of E.sort((x, y) => x[0] - y[0])) if (out[p] === null && left[g]) { out[p] = g; left[g]-- }
    return { q, of: out }
  }

  /* ---------- 바꾸기 ---------- */
  function render(jump) {
    clearTimeout(beat); const f = face(), key = V && [f, st.q, mine(), V.mode, V.s, V.tag, V.w, V.h].join(); if (V && key === drawn && !jump) return
    const still = jump || calm.matches || !view, raise = f === 'got' && !still && root.dataset.face === 'ask' && shown === 'ask' + st.q && seats; clearTimeout(sayTimer); sayTimer = setTimeout(() => { $('.say').textContent = f === 'got' ? `${$('h1').innerHTML.replace(/<br>/, ' ').replace(/<.?em>/g, '')}. 내 답은 ${QUESTIONS[st.q].options[mine()]}` : '' }, raise ? 1400 : 500)
    if (raise) press(); else words(); if (!V) return; drawn = key; if (!view) return
    root.classList.add('away')
    if (f === 'got') {
      const go = () => { if (team?.q !== st.q) team = deal(null); const I = ids(st.q); L = arrange(st.q, mine(), V.mode, V.zoom); seats = null; view.to(L, team.of.map((g) => g === null ? 'none' : I[g]), still, tags) }
      if (!raise) return go()
      // 섞여 선 채로 손을 들고, 한 박자 뒤에 모인다
      const slots = scatter(QUESTIONS[st.q].n[mine()]), who = seats.map((s) => s >= SUM[st.q] ? 'none' : slots.has(s) ? CORAL : 'all'), own = who.flatMap((w, p) => w === CORAL ? [p] : []); L = null
      seats = view.to(crowd(SUM[st.q], V.mode, slots, low()), who, false, () => { beat = setTimeout(() => { words(); keepFocus(); team = deal(own); go() }, 180) }); return
    }
    team = null; L = null; $('.tags').replaceChildren(); const [few, at] = rarest(), n = f === 'end' ? few === 1e9 ? 100 : SUM[at] : SUM[st.q]
    if (f === 'ask' || few === 1e9) { seats = view.to(crowd(n, V.mode, null, low()), Array.from({ length: HEAD }, (_, p) => p < n ? 'all' : 'none'), still); return }
    const keep = st.q; st.q = at; const slots = scatter(few); st.q = keep; const list = [...Array(HEAD).keys()].map((s) => s >= n ? 'none' : slots.has(s) ? CORAL : 'all'); seats = null; view.to(crowd(n, V.mode, slots, low()), near(crowd(n, V.mode, slots, low()).who, list), still)
  }
  /** 자리마다의 묶음을 사람에게. 지금 선 곳에서 가까운 사람이 맡는다 */
  function near(slots, list) { const P = view.people(), out = Array(HEAD).fill('none'), used = new Set(), order = list.map((g, i) => [g === CORAL ? 0 : 1, i]).filter(([, i]) => list[i] !== 'none').sort((a, b) => a[0] - b[0]); for (const [, i] of order) { let b = -1, d = 1e9; for (const p of P) if (!used.has(p.i)) { const e = Math.hypot(p.x - slots[i].fx, p.y - slots[i].fy) - (list[i] === CORAL ? p.c * 2 : 0); if (e < d) { d = e; b = p.i } } used.add(b); out[b] = list[i] } return out }
  const keepFocus = () => { if (document.activeElement === document.body || root.contains(document.activeElement) && document.activeElement.hidden) $(face() === 'got' ? '.next' : 'h1').focus({ preventScroll: true, focusVisible: false }) }

  /* ---------- 조작 ---------- */
  const here = () => `#think-${st.q + 1}`
  /** 질문을 옮긴다. 제목으로 초점을 옮겨 낭독기가 새 질문을 읽게 한다 */
  function show(q, end = false) { st.q = Math.max(0, Math.min(LAST, q)); st.end = kept.end = end; render(); onHash(here()); $('h1').focus({ preventScroll: true, focusVisible: false }); if (scrollY > 0) scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }) }
  function pick(a) { if (a === mine() || a < 0 || a >= QUESTIONS[st.q].options.length) return; const tab = document.activeElement?.closest?.('.tags, .opts'); picks[st.q] = a; render(); if (tab && face() === 'got' && root.dataset.face === 'got') $('.next').focus({ preventScroll: true, focusVisible: tab.matches(':focus-within:has(:focus-visible)') }) }
  const next = () => st.q === LAST ? show(LAST, true) : show(st.q + 1)
  function read(h) { const m = /^#think-([1-9]\d*)$/i.exec(h), q = m ? Math.min(LAST, m[1] - 1) : 0; st.q = q; st.end = kept.end = kept.end && q === LAST }
  function go(h) { if (h === here()) return; kept.end = false; read(h); render(); onHash(here()) }
  on($('.opts'), 'click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) show(+b.dataset.q); else pick(+b.dataset.a) })
  on(select, 'change', () => pick(+select.value)); on($('.next'), 'click', next); on($('.skip'), 'click', next); on($('.back'), 'click', () => st.end ? show(LAST) : show(st.q - 1)); on($('.again'), 'click', () => { picks.length = 0; show(0) })
  on($('.tags'), 'click', (e) => { const b = e.target.closest('button'); if (b) pick(+b.dataset.g.slice(1)) })
  // 무리의 사람을 눌러도 그 답으로 바뀐다
  const under = (e) => { if (!L || view.moving()) return null; const b = root.getBoundingClientRect(), x = (e.clientX - b.left - V.ox) / V.s, y = (e.clientY - b.top - V.oy) / V.s, near = L.heads.map((h) => [Math.max(h[0] - x, 0, x - h[2]) + Math.max(h[1] - y, 0, y - h[3]), h[4]]).sort((p, q) => p[0] - q[0])[0]; return near && near[0] < 8 / V.s && near[1] !== 'other' && near[1] !== L.hero ? +near[1].slice(1) : null }
  on(canvas, 'click', (e) => { const a = under(e); if (a !== null) pick(a) }); on(canvas, 'pointermove', (e) => { if (e.pointerType === 'mouse') canvas.style.cursor = under(e) === null ? '' : 'pointer' })
  on($('.how'), 'click', () => $('dialog').showModal()); on($('dialog'), 'click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close() })

  /* ---------- 열고 닫기 ---------- */
  /** v 는 겉장의 measure() 가 준 값. 낮은 폰에서는 이름표가 겹치지 않을 만큼 높이를 늘린다 */
  function fit(v) {
    if (v.tall) v = v.seat(144, 0.73)
    // 작은 가로 화면은 글자가 더 못 줄어드니 장면을 조금 키우고, 바닥글은 장면 아래로 내린다
    else if (v.s < 0.85) { const s = Math.max(v.s, Math.min(v.w / 1440, 0.7)), h = Math.max(v.h, Math.ceil(900 * s + 80)); v = { ...v, s, h, H: v.H + h - v.h, ox: (v.w - 1440 * s) / 2, oy: Math.min((h - 900 * s) / 2, h - 80 - 900 * s) } }
    root.classList.toggle('small', !v.tall && v.s < 0.85)
    const a = V; V = { ...v, zoom: STAGE[v.mode].tag.px * v.s / v.tag }; root.style.height = V.H + 'px'; root.classList.toggle('tall', V.tall); for (const [k, x] of Object.entries({ s: V.s, t: V.t, ox: V.ox + 'px', oy: V.oy + 'px', tail: V.H - V.h + 'px', tag: V.tag + 'px' })) root.style.setProperty('--' + k, x)
    if (a && a.w === V.w && a.H === V.H) return; view?.fit(V, devicePixelRatio); drawn = ''; seats = null; render(true)
  }
  function close() { shut = true; for (const t of [sayTimer, beat]) clearTimeout(t); ac.abort(); view?.close(); view = L = null; if (test) delete window.think }

  read(hash); onHash(here())
  const ready = (async () => {
    try {
      const [[scene, meta, bin]] = await Promise.all([load(), document.fonts.load('600 15px Pretendard'), document.fonts.load('700 15px Pretendard')]); if (shut) return false
      const v = await scene.open(canvas, meta, bin, { stages: STAGE, head: HEAD }); if (shut) return v.close(), false; view = v; if (V) { view.fit(V, devicePixelRatio); render(true) } root.classList.add('ready'); return true
    } catch (e) { if (!shut) { console.warn(e); view?.close(); view = null; root.classList.add('flat'); $('.list').classList.remove('sr'); if (V) render(true) } return false }
  })()
  if (test) window.think = { pick, show, next, picks, state: () => ({ ...st, a: mine(), face: face() }), get layout() { return L }, get view() { return view }, get size() { return V }, get team() { return team }, spot: (p) => { const S = STAGE[V.mode], [x, y, k] = project(S, p.x, p.y, 0), [, t] = project(S, p.x, p.y, 1.1 * p.u); return [V.ox + (x - 0.2 * k * p.u) * V.s, V.oy + t * V.s, V.ox + (x + 0.2 * k * p.u) * V.s, V.oy + (y + 0.08 * k * p.u) * V.s] } }
  return { fit, go, close, ready, hash: here, get view() { return view }, hint: '답을 골라 주세요' }
}
