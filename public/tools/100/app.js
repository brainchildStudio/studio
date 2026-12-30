// 겉장. 이름, 탭 오가기, 주소, 화면 크기 재기, 속도 표시만 맡는다. 탭의 목록은 index.html 의 nav, 속은 저마다의 파일(now.js, talk/talk.js, like/like.js)에 있다
// 탭 하나는 open(상자, { hash, onHash, test }) → { fit(v), go(#), hash(), close(), ready, view, hint } 를 내놓는다. ready 가 거짓이면 3D 없이 연 것
const BRAND = '100으로 줄이면'      // 화면과 탭 제목에 쓰는 이름
const $ = (id) => document.getElementById(id), root = document.documentElement, stage = $('stage'), tabs = [...document.querySelectorAll('[data-tab]')], Q = new URLSearchParams(location.search)
let tab = null, open = null, turn = 0, known = location.hash      // tab 은 고른 탭, open 은 지금 그리고 있는 탭
$('brand').textContent = BRAND

/* ---------- 화면 크기 ---------- */
function measure() {
  // 아이폰 사파리는 떠 있는 주소 막대가 화면 아래를 덮는다. 첫 화면에서도 출처가 막대 위에 남도록 높이를 글과 장면에 꼭 맞추고, 막대만큼 땅을 더 깔아 밀어 올리면 다 드러나게 한다
  const ios = CSS.supports('-webkit-touch-callout', 'none'), w = root.clientWidth, svh = $('svh').offsetHeight || innerHeight, tall = w < 700 || w / svh < 1.1, full = $('lvh'), lvh = full.offsetHeight, safe = parseFloat(getComputedStyle(full).paddingBottom) || 0
  const soil = (h) => Math.ceil(ios && lvh > svh ? Math.max(lvh - svh, 88) : h > svh ? Math.max(safe, lvh - h) : safe), done = (v) => ({ ...v, tail: soil(v.h), H: v.h + soil(v.h) }); let v
  if (tall) {
    // 폰의 장면은 시안 y 240 부터 464 만큼. 위쪽 글이 끝나는 높이(top)와 장면을 더 줄이지 않을 배율(low)은 탭마다 다르다. 단추와 설명은 아래 128
    const t = Math.min(1.3, Math.max(0.82, w / 390)), foot = Math.max(128, 128 * t), seat = (top, low) => { const h = Math.max(svh, Math.ceil(top * t + foot + 464 * low)), room = h - top * t - foot, s = Math.min(w / 390, room / 464); return done({ tall, w, h, t, s, ox: (w - 390 * s) / 2, oy: top * t + (room - 464 * s) / 2 - 240 * s, mode: 'tall', tag: Math.min(17, Math.max(13, 13 * s)), seat }) }
    v = seat(202, 0.725)
  } else { const h = Math.max(svh, w * 0.52), s = Math.min(w / 1440, h / 900); v = done({ tall, w, h, t: 1, s, ox: (w - 1440 * s) / 2, oy: (h - 900 * s) / 2, mode: 'wide', tag: Math.min(20, Math.max(12.5, 15 * s)) }) }
  for (const [k, x] of Object.entries({ tail: v.tail + 'px', s: v.s, t: v.t, ox: v.ox + 'px', oy: v.oy + 'px', tag: v.tag + 'px' })) root.style.setProperty('--' + k, x); root.classList.toggle('tall', tall); return v
}
let sized = 0; new ResizeObserver(() => { cancelAnimationFrame(sized); sized = requestAnimationFrame(() => { const v = measure(); open?.fit(v) }) }).observe(document.body)
addEventListener('scroll', () => root.classList.toggle('low', scrollY > 8), { passive: true })      // 끝까지 밀었을 때 드러나는 바탕도 땅 색으로

/* ---------- 탭 ---------- */
function shut() { if (open) { open.tab.last = open.hash(); open.close(); open = null } stage.replaceChildren(); root.classList.remove('ready', 'flat', 'low') }
/** 탭을 연다. 새 탭의 파일이 다 온 뒤에야 앞 탭을 닫아서 빈 화면이 끼지 않는다. 받는 도중에 또 옮기면 마지막 것만 연다 */
async function show(to, hash) {
  const mine = ++turn, first = !tab; tab = to; document.title = `${to.dataset.title}, ${BRAND}`; for (const t of tabs) t === to ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')
  if (open?.tab === to) { stage.removeAttribute('aria-busy'); return open.go(hash) }
  stage.setAttribute('aria-busy', true)
  try {
    const [, m] = await Promise.all([fetchTab(to), import('./' + to.dataset.code.split(' ')[0])]); if (mine !== turn) return
    shut(); const box = stage.appendChild(document.createElement('div')); open = m.open(box, { hash, test: Q.has('test'), onHash: (h) => { if (tab === to && box.isConnected && location.hash === known) write(h) } }); open.tab = to
    open.fit(measure()); if (!first) scrollTo(0, 0); stage.removeAttribute('aria-busy')
    const it = open, drawn = await it.ready; if (!box.isConnected) return; root.classList.add(drawn ? 'ready' : 'flat'); performance.mark('first-view'); if (drawn && Q.has('fps')) meter(box, it)
  } catch (e) {
    if (mine !== turn) return; console.warn(e); shut(); stage.removeAttribute('aria-busy'); const p = stage.appendChild(Object.assign(document.createElement('p'), { className: 'oops', innerHTML: '화면을 불러오지 못했어요.<br>인터넷 연결을 확인해 주세요.<br><button>다시 불러오기</button>' })); p.querySelector('button').onclick = () => location.reload()
  }
}

/* ---------- 주소. 탭을 옮길 때만 기록이 쌓이고, 탭 안에서 바꾼 것은 그 자리에서 고쳐 쓴다 ---------- */
const url = (h) => h || location.pathname + location.search
function write(h) { if (h !== location.hash) history.replaceState(null, '', url(h)); known = location.hash }
function moved() { if (location.hash === known) return; known = location.hash; show(tabOf(known), known) }
addEventListener('popstate', moved); addEventListener('hashchange', moved)
for (const t of tabs) t.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (t === tab) return
  if (open?.tab === tab) write(open.hash()); const hash = t.last ?? t.hash; history.pushState(null, '', url(hash)); known = location.hash; show(t, known)
})

/* ---------- 속도. 주소에 ?fps=1 ---------- */
function meter(box, it) {
  const f = box.appendChild(Object.assign(document.createElement('div'), { id: 'fps' })), show = (T, cpu = 0) => { if (!T.length) return void (f.textContent = it.hint); const a = [...T].sort((x, y) => x - y), q = (p) => (a[Math.floor((a.length - 1) * p)] ?? 0).toFixed(1), i = it.view.info(); f.textContent = `중간 ${q(0.5)}ms  95% ${q(0.95)}ms  최대 ${q(1)}ms  장면 ${T.length}\n계산 ${cpu.toFixed(1)}ms  그리기 ${i.그리기}  삼각형 ${(i.삼각형 / 1000).toFixed(0)}천  x${Math.min(2, devicePixelRatio)}` }
  show([]); let c = 0; it.view.watch((T, cpu) => { if (c++ % 12 === 0) show(T, cpu) })
}

show(tabOf(known), known)
