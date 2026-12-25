/* Ting 화면. 검사는 ting.js, 여기는 붙여넣기, 표시된 글, 목록, 되묻기.
   사용자 글은 textContent 로만 넣는다. 글과 표시는 어디에도 저장하지 않는다 */
import { check, askBack, KIND } from './ting.js'

const S = {
  en: {
    eyebrow: '/ Small tool', h1: ['Got an AI answer?', 'Tap it before use.'],
    lead: 'Made for Korean text, so findings are in Korean. Ting marks the sums that don\'t add up and gathers the places where you should open the source.',
    privacy: 'Your text never leaves this browser. When you open a source link, only that search term goes to that site.',
    ph: 'Paste a Korean AI answer here',
    text: 'Text', paste: 'Paste', sample: 'Load sample', undo: 'Bring back the last text', clear: 'Clear', edit: 'Edit', done: 'Done editing',
    list: 'Places to check', how: 'Mark each place: right if the text holds, wrong if it needs fixing.',
    prog: (n, k) => `${k} of ${n} checked`, found: (n, b) => `${n} places marked, ${b} of them wrong.`,
    k_bad: 'Wrong', k_open: 'Open the source', k_ask: 'No source given',
    g_bad: 'The math or the calendar says so', g_open: 'Compare with the original', g_ask: 'Ask where it came from',
    k_bad_d: 'Weekdays, periods, growth rates and table totals: places where the math itself shows the error.',
    k_open_d: 'Laws, rulings, papers and statistics that must be compared with the original. Ting links you to where to look.',
    k_ask_d: 'The text does not say who published it, or where the number came from.',
    kinds: 'What Ting marks', blind: 'What Ting can\'t see',
    blind_d: 'Ting cannot tell whether a statement is true. A place it leaves unmarked can still be wrong.',
    foot: 'Ting only marks places to check. The final call is yours.',
    ok: 'Right', no: 'Wrong', verdict: 'Your check', newTab: 'opens in a new tab', goto: 'Show in list',
    none: 'Nothing marked. That doesn\'t mean it\'s right.',
    none_d: 'Ting only looks at sums, dates and places that need a source. Facts and names are still yours to check.',
    ask: 'Ask the AI again', askNone: 'Nothing left to ask',
    ask_d: 'Places you marked right are left out. Paste this into the chat where you got the answer.',
    close: 'Close', copy: 'Copy', copied: 'Copied. Paste it into the AI chat.', copyFail: 'Couldn\'t copy. The text is selected, so copy it yourself.',
    denied: 'The browser blocked pasting. Click the text box, then press Ctrl+V (⌘V on Mac).', blank: 'There is no copied text.'
  },
  ko: {
    eyebrow: '/ 작은 도구', h1: ['AI 답,', '쓰기 전에 두드려 보기'],
    lead: '붙여 넣으면 셈이 틀린 곳을 짚고, 원문을 열어 볼 곳을 모아 드려요.',
    privacy: '글은 이 브라우저 밖으로 나가지 않아요. 원문 링크를 누르면 그 검색어만 해당 사이트로 가요.',
    ph: 'AI 답을 여기에 붙여 넣어 주세요',
    text: '붙여 넣은 글', paste: '붙여넣기', sample: '예시 넣기', undo: '방금 글 되살리기', clear: '비우기', edit: '글 고치기', done: '고치기 완료',
    list: '확인할 곳', how: '글이 맞으면 맞음, 고쳐야 하면 틀림으로 표시해 주세요.',
    prog: (n, k) => `${n}곳 중 ${k}곳 확인`, found: (n, b) => `${n}곳을 짚었어요. 그중 틀린 곳은 ${b}곳이에요.`,
    k_bad: KIND.bad, k_open: KIND.open, k_ask: KIND.ask,
    g_bad: '셈이나 달력으로 드러났어요', g_open: '원문과 맞춰 봐 주세요', g_ask: '출처가 적혀 있지 않아요',
    k_bad_d: '요일, 기간, 증감률, 표 합계처럼 셈만 해 봐도 드러나는 곳이에요.',
    k_open_d: '법 조항, 판례, 논문, 통계처럼 원문과 맞춰 봐야 하는 곳이에요. 찾아볼 곳을 링크로 이어 드려요.',
    k_ask_d: '누가 낸 자료인지, 어디서 나온 숫자인지 적혀 있지 않은 곳이에요.',
    kinds: '이런 곳을 짚어요', blind: '이런 건 못 봐요',
    blind_d: '적힌 말이 사실인지는 알 수 없어요. 짚지 않은 곳에도 틀린 말이 있을 수 있어요.',
    foot: 'Ting은 확인할 곳만 짚어 드려요. 마지막 판단은 직접 해 주세요.',
    ok: '맞음', no: '틀림', verdict: '확인 결과', newTab: '새 탭', goto: '목록에서 보기',
    none: '짚은 곳이 없어요. 맞다는 뜻은 아니에요.',
    none_d: 'Ting은 셈과 날짜, 출처가 필요한 자리만 봐요. 내용이 사실인지, 이름이 맞는지는 직접 확인해 주세요.',
    ask: 'AI에게 되묻기', askNone: '되물을 곳 없음',
    ask_d: '맞음으로 표시한 곳은 빼고 물어요. 답을 받은 대화창에 붙여 넣어 주세요.',
    close: '닫기', copy: '복사', copied: '복사했어요. AI 대화창에 붙여 넣어 주세요.', copyFail: '복사하지 못했어요. 글을 골라 두었으니 직접 복사해 주세요.',
    denied: '브라우저가 붙여넣기를 막았어요. 입력 칸을 누르고 Ctrl+V(맥은 ⌘V)로 붙여 넣어 주세요.', blank: '복사한 글이 없어요.'
  }
}

const SAMPLE = `## 동네 카페 창업 계획

문을 여는 날은 **2027년 3월 2일(월)**로 잡았어요. 공사는 1월에 시작하면 넉넉해요.

### 처음 드는 돈

| 항목 | 금액 |
|---|---:|
| 보증금 | 2,000만 원 |
| 인테리어 | 1,800만 원 |
| 커피 기계 | 1,250만 원 |
| 첫 재료 | 150만 원 |
| 합계 | 5,100만 원 |

월세는 110만 원 × 12개월 = 1,320만 원으로 따로 준비하세요.

### 매출과 상권

- 하루 손님이 40명에서 52명으로 25% 늘면 직원 한 명을 더 둘 수 있어요.
- 한 조사에 따르면 단골은 걸어서 10분 안에 사는 사람이 가장 많아요.
- 소상공인시장진흥공단에 따르면 동네별 상권 정보를 무료로 볼 수 있어요.

### 계약할 때

상가건물 임대차보호법 제10조에 따라 계약 갱신을 요구할 수 있어요. 문을 닫는 가게의 60%는 월세 부담을 이유로 꼽아요.`

const $ = (id) => document.getElementById(id)
const root = document.documentElement, body = document.body
const src = $('src'), doc = $('doc'), paperB = $('paperB'), listB = $('listB'), msg = $('msg'), dlg = $('dlg'), askText = $('ask-text')
const calm = matchMedia('(prefers-reduced-motion:reduce)')
const KINDS = ['bad', 'open', 'ask']

let lang = window.STUDIO?.lang === 'ko' ? 'ko' : 'en'
let items = []        // 목록 차례(틀린 곳 먼저). n 은 글과 목록이 함께 쓰는 번호
let marks = []        // 붙인 표시: { key, before, after, only, v }
let current = -1
let editing = false
let last = null       // 비우기 전 글과 표시
let timer = 0

const t = () => S[lang]
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e }

// ---------- 검사와 표시 잇기 ----------
const keyOf = (f) => `${f.kind}|${f.type}|${f.title}|${f.text}`

/** 글이 바뀌어도 같은 문구의 표시는 잇는다. 같은 문구가 여럿이면 앞뒤 글까지 같을 때만 */
function carry(found, text) {
  const count = new Map()
  for (const f of found) { f.key = keyOf(f); count.set(f.key, (count.get(f.key) ?? 0) + 1) }
  const pool = new Map()
  for (const m of marks) pool.set(m.key, [...(pool.get(m.key) ?? []), m])
  for (const f of found) {
    f.before = text.slice(Math.max(0, f.start - 16), f.start)
    f.after = text.slice(f.end, f.end + 16)
    f.only = count.get(f.key) === 1
    const l = pool.get(f.key)
    if (!l) continue
    const at = l.findIndex((m) => (f.only && m.only) || (m.before === f.before && m.after === f.after))
    if (at < 0) continue
    const m = l.splice(at, 1)[0]
    f.v = m.v
    Object.assign(m, { before: f.before, after: f.after, only: f.only })
    f.mark = m
  }
}

function inspect() {
  const text = src.value
  const found = text.trim() ? check(text) : []
  carry(found, text)
  items = KINDS.flatMap((k) => found.filter((f) => f.kind === k))
  items.forEach((f, i) => { f.n = i + 1 })
  current = -1
}

function setVerdict(f, v) {
  if (f.mark) { marks = marks.filter((m) => m !== f.mark); f.mark = null }
  f.v = f.v === v ? undefined : v
  if (f.v) { f.mark = { key: f.key, before: f.before, after: f.after, only: f.only, v: f.v }; marks.push(f.mark) }
  paintVerdict(f)
  progress()
}

// ---------- 표시된 글 ----------
const BOLD = /(?<![0-9A-Za-z)*])\*\*(?=[^\s*])([^\n]*?[^\s*])\*\*/g

/** [a, b) 를 넣는다. 짚은 곳은 링크로 감싸고, 굵게 기호는 걷어 굵은 글자로 보인다 */
function painter(text, found) {
  let k = 0
  return (parent, a, b) => {
    const runs = []
    let p = a
    for (const m of text.slice(a, b).matchAll(BOLD)) {
      const s = a + m.index
      runs.push([p, s, false], [s + 2, s + m[0].length - 2, true])
      p = s + m[0].length
    }
    runs.push([p, b, false])
    const fill = (box, from, to) => {
      for (const [s, e, bold] of runs) {
        const x = Math.max(s, from), y = Math.min(e, to)
        if (x < y) box.append(bold ? el('strong', '', text.slice(x, y)) : text.slice(x, y))
      }
    }
    let at = a
    while (at < b) {
      while (k < found.length && found[k].end <= at) k++
      const f = found[k]
      if (!f || f.start >= b) { fill(parent, at, b); break }
      if (f.start > at) { fill(parent, at, f.start); at = f.start }
      const to = Math.min(f.end, b)
      const link = el('a', `hit ${f.kind}`)
      link.href = `#item-${f.n}`
      link.dataset.id = f.n
      link.tabIndex = -1
      fill(link, at, to)
      if (to === f.end) link.dataset.n = f.n
      if (link.firstChild || to === f.end) { parent.append(link); f.els.push(link) }
      at = to
    }
  }
}

function paintDoc() {
  const text = src.value, found = [...items].sort((a, b) => a.start - b.start)
  found.forEach((f) => { f.els = [] })
  const put = painter(text, found), out = document.createDocumentFragment()
  const lines = []
  let at = 0
  for (const l of text.split('\n')) { lines.push([l, at]); at += l.length + 1 }
  const bar = (l) => /^\s*\|.*\|\s*$/.test(l), rule = (l) => bar(l) && /^[\s|:-]+$/.test(l) && l.includes('-')
  for (let i = 0; i < lines.length; i++) {
    const [line, pos] = lines[i]
    if (bar(line) && lines[i + 1] && rule(lines[i + 1][0])) {
      const right = lines[i + 1][0].trim().slice(1, -1).split('|').map((c) => /-:\s*$/.test(c) && !/^\s*:/.test(c))
      const box = el('div', 'tb'), table = el('table'), tb = el('tbody')
      const row = ([l, p0], tag) => {
        const tr = el('tr')
        let p = p0 + l.indexOf('|') + 1
        l.trim().slice(1, -1).split('|').forEach((c, j) => {
          const td = el(tag, right[j] ? 'r' : '')
          const s = p + (c.length - c.trimStart().length)
          if (c.trim()) put(td, s, p + c.trimEnd().length)
          tr.append(td)
          p += c.length + 1
        })
        return tr
      }
      const head = el('thead')
      head.append(row(lines[i], 'th'))
      for (i += 2; i < lines.length && bar(lines[i][0]); i++) tb.append(row(lines[i], 'td'))
      i--
      table.append(head, tb); box.append(table); out.append(box)
      continue
    }
    if (!line.trim()) { out.append(el('div', 'gap')); continue }
    const h = line.match(/^(#{1,6})\s+/), li = line.match(/^(\s*)[-*•]\s+/)
    const p = h ? el('h3', h[1].length < 3 ? 'h1' : '') : el('p', li ? 'li' : '')
    if (li) { p.append(el('i', '', '•')); p.style.marginLeft = `${li[1].length / 2}em`; put(p, pos + li[0].length, pos + line.length) }
    else put(p, pos + (h ? h[0].length : 0), pos + line.length)
    out.append(p)
  }
  doc.replaceChildren(out)
  for (const f of items) {
    const first = f.els[0]
    if (first) first.setAttribute('aria-label', `${t()['k_' + f.kind]} ${f.n}: ${f.text}`)
    paintVerdict(f)
  }
  if (found[0]?.els[0]) found[0].els[0].tabIndex = 0
}

// ---------- 목록 ----------
const ARROW = 'M3 9 9 3M4 3h5v5'
function arrow() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  s.setAttribute('viewBox', '0 0 12 12'); s.setAttribute('aria-hidden', 'true')
  for (const [a, v] of Object.entries({ d: ARROW, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(a, v)
  s.append(p)
  return s
}

function itemEl(f) {
  const li = el('li', `item ${f.kind}`)
  li.id = `item-${f.n}`
  li.dataset.id = f.n
  const num = el('span', 'num', f.n), main = el('div')
  num.setAttribute('aria-hidden', 'true')
  const go = el('button', 'go', f.title)
  go.type = 'button'
  go.lang = 'ko'
  const quo = el('p', 'quo'), type = el('b', '', f.type)
  quo.lang = 'ko'
  quo.append(type, `「${f.text.replace(/\*\*/g, '').replace(/\s+/g, ' ')}」`)
  const det = el('p', 'det', f.detail)
  det.lang = 'ko'
  const row = el('div', 'row')
  for (const l of f.links) {
    const a = el('a', 'src', l.label)
    a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.lang = 'ko'
    a.append(arrow())
    a.setAttribute('aria-label', lang === 'ko' ? `${l.label} 원문 열기, 새 탭` : `${l.label}, ${t().newTab}`)
    row.append(a)
  }
  const vd = el('div', 'vd')
  vd.setAttribute('role', 'group')
  vd.setAttribute('aria-label', `${t().verdict} ${f.n}`)
  for (const v of ['ok', 'no']) { const b = el('button', '', t()[v]); b.type = 'button'; b.dataset.v = v; vd.append(b) }
  row.append(vd)
  main.append(go, quo, det, row)
  li.append(num, main)
  f.li = li
  return li
}

function paintList() {
  const out = document.createDocumentFragment()
  for (const k of KINDS) {
    const l = items.filter((f) => f.kind === k)
    if (!l.length) continue
    const g = el('section', `grp ${k}`), h = el('div', 'grp-h'), sw = el('i', 'sw'), h3 = el('h3', '', t()['k_' + k]), ol = el('ol')
    sw.setAttribute('aria-hidden', 'true')
    h3.append(' ', el('b', '', l.length))
    h.append(sw, h3, el('p', '', t()['g_' + k]))
    ol.append(...l.map(itemEl))
    g.append(h, ol)
    out.append(g)
  }
  if (!items.length) {
    const n = el('div', 'none'), b = $('bowl').cloneNode(true)
    b.removeAttribute('id')
    b.classList.add('whole')
    n.append(b, el('h3', '', t().none), el('p', '', t().none_d))
    out.append(n)
  }
  listB.replaceChildren(out)
  listB.classList.toggle('many', items.length > 60)
  $('how').hidden = $('prog').hidden = $('progT').hidden = $('listF').hidden = !items.length
  items.forEach(paintVerdict)
  progress()
}

function paintVerdict(f) {
  for (const e of [f.li, ...(f.els ?? [])]) {
    e?.classList.toggle('v-ok', f.v === 'ok')
    e?.classList.toggle('v-no', f.v === 'no')
  }
  f.li?.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === f.v)))
  const num = f.li?.querySelector('.num')
  if (num) num.textContent = f.v === 'ok' ? '✓' : f.v === 'no' ? '✕' : f.n
}

function progress() {
  const n = items.length, k = items.filter((f) => f.v).length
  $('progT').textContent = $('progS').textContent = t().prog(n, k)
  $('prog').firstElementChild.style.transform = `translateX(${n ? (k / n) * 100 - 100 : -100}%)`
  const left = items.some((f) => f.v !== 'ok')
  $('ask').disabled = !left
  $('ask').textContent = left ? t().ask : t().askNone
}

// ---------- 글과 목록 오가기 ----------
const ease = () => (calm.matches || items.length > 60 ? 'instant' : 'smooth')
const scrolls = (box) => /auto|scroll/.test(getComputedStyle(box).overflowY)

/** 상자 안에서만 굴린다. 이미 다 보이면 그대로 둔다 */
function bring(node, box, behavior = ease()) {
  const r = node.getBoundingClientRect(), b = box.getBoundingClientRect()
  if (scrolls(box)) {
    const head = box === listB ? 48 : 12
    if (r.top >= b.top + head && r.bottom <= b.bottom - 12) return
    box.scrollTo({ top: box.scrollTop + r.top - b.top - Math.max(head, (b.height - r.height) / 3), behavior })
  } else {
    // 좁은 화면: 붙어 있는 종이와 아래 줄 사이로 데려온다
    const p = $('paper'), top = (getComputedStyle(p).position === 'sticky' ? 72 + p.offsetHeight : 72) + 10, bottom = innerHeight - $('listF').offsetHeight - 10
    if (r.top >= top && r.bottom <= bottom) return
    scrollTo({ top: scrollY + r.top - top, behavior })
  }
}

function select(f, { from } = {}) {  // from: 누른 쪽. 목록을 눌렀으면 포커스를 옮기지 않는다
  if (!f) return
  const old = items[current - 1]
  for (const e of [old?.li, ...(old?.els ?? [])]) e?.classList.remove('on')
  old?.li?.querySelector('.go').removeAttribute('aria-current')
  if (editing) setEditing(false)
  current = f.n
  for (const e of [f.li, ...f.els]) e.classList.add('on')
  const go = f.li.querySelector('.go')
  go.setAttribute('aria-current', 'true')
  doc.querySelectorAll('.hit[tabindex="0"]').forEach((e) => { e.tabIndex = -1 })
  if (f.els[0]) { f.els[0].tabIndex = 0; bring(f.els[0], paperB) }
  bring(f.li, listB)
  if (from !== 'list') {
    // 건너뛰어 그린 줄은 높이가 어림값이라 그려지는 동안 몇 번 더 맞춘다
    let left = items.length > 60 ? 6 : 0
    const again = () => { if (left-- > 0 && current === f.n) { bring(f.li, listB); requestAnimationFrame(again) } }
    requestAnimationFrame(again)
    go.focus({ preventScroll: true })
  }
}

// ---------- 상태 ----------
function layout() {
  const has = src.value.trim().length > 0
  // 직접 쓰는 중에는 짚을 것이 생길 때까지 첫 화면을 그대로 둔다
  const show = has && (!editing || items.length > 0 || body.classList.contains('has-result') || src.value.length > 80)
  body.classList.toggle('has-result', show)
  body.classList.toggle('has-nothing', show && !items.length)
  body.classList.toggle('is-editing', show && editing)
  src.hidden = show && !editing
  doc.hidden = !src.hidden
  $('edit').textContent = editing ? t().done : t().edit
  $('undo').hidden = !last || has
}

function setEditing(v) {
  if (v === editing && !src.hidden === v) return
  editing = v
  const f = items[current - 1]
  layout()
  if (v) {
    if ($('paper').getBoundingClientRect().top < 72) scrollTo(0, 0)
    src.focus({ preventScroll: true })
    const at = f ? f.start : 0
    src.setSelectionRange(at, at)
    src.scrollTop = f ? (at / src.value.length) * src.scrollHeight - src.clientHeight / 3 : 0
  } else { paintDoc(); paperB.scrollTop = 0 }
}

/** 통째로 들어온 글: 바로 표시된 글로 */
function show(text) {
  clearTimeout(timer)
  if (text != null) src.value = text
  if (!src.value.trim()) { refresh(); return }
  editing = false
  inspect()
  layout()
  paintDoc()
  paintList()
  paperB.scrollTop = listB.scrollTop = 0
  scrollTo(0, 0)
  msg.textContent = ''
  $('listT').focus({ preventScroll: true })
  say(items.length ? t().found(items.length, items.filter((f) => f.kind === 'bad').length) : t().none)
}

/** 직접 고치는 동안: 목록만 따라온다 */
function refresh() {
  editing = true
  inspect()
  layout()
  if (body.classList.contains('has-result')) paintList()
}

const live = el('p', 'live')
live.setAttribute('role', 'status')
live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'
body.append(live)
const say = (s) => { live.textContent = ''; setTimeout(() => { live.textContent = s }, 60) }

function clear() {
  last = { text: src.value, marks }
  src.value = ''
  marks = []; items = []
  editing = false
  msg.textContent = ''
  layout()
  src.hidden = false; doc.hidden = true
  doc.replaceChildren(); listB.replaceChildren()
  scrollTo(0, 0)
  src.focus({ preventScroll: true })
}

async function paste() {
  msg.textContent = ''
  let text
  try { text = await navigator.clipboard.readText() } catch {
    if (body.classList.contains('has-result')) setEditing(true)
    src.focus({ preventScroll: true })
    src.select()
    msg.textContent = t().denied
    return
  }
  if (!text.trim()) { msg.textContent = t().blank; return }
  show(text)
}

// ---------- 되묻기 ----------
function openAsk() {
  askText.textContent = askBack(items.map((f) => ({ ...f, id: f.n })), new Set(items.filter((f) => f.v === 'ok').map((f) => f.n)))
  $('dlgM').textContent = ''
  dlg.showModal()
  askText.scrollTop = 0
  $('copy').focus()
}
async function copy() {
  const text = askText.textContent
  let ok = true
  try { await navigator.clipboard.writeText(text) } catch {
    getSelection().selectAllChildren(askText)
    try { ok = document.execCommand('copy') } catch { ok = false }
    if (ok) getSelection().removeAllRanges()
  }
  $('dlgM').textContent = ok ? t().copied : t().copyFail
}

// ---------- 언어 ----------
function words() {
  document.querySelectorAll('[data-i]').forEach((e) => {
    const v = t()[e.dataset.i]
    if (Array.isArray(v)) e.replaceChildren(el('em', '', v[0]), el('br'), v[1])
    else e.textContent = v
  })
  src.placeholder = t().ph
  $('dlgM').textContent = msg.textContent = ''
  if (body.classList.contains('has-result')) {
    const f = items[current - 1]
    if (!editing) paintDoc()
    paintList()
    if (f) for (const e of [f.li, ...(f.els ?? [])]) e.classList.add('on')
  } else progress()
  layout()
}

// ---------- 연결 ----------
let whole = false
src.addEventListener('beforeinput', () => { whole = src.selectionEnd - src.selectionStart === src.value.length })
src.addEventListener('input', (e) => {
  editing = true
  clearTimeout(timer)
  if (whole && /^insertFrom(Paste|Drop)/.test(e.inputType ?? '')) { show(); return }
  if (!src.value.trim()) { marks = []; refresh(); return }
  timer = setTimeout(refresh, src.value.length > 20000 ? 320 : 140)
})
// 표시된 글을 보는 중에 새 답을 바로 붙여 넣는 길
document.addEventListener('paste', (e) => {
  if (e.target === src || dlg.open || src.hidden === false) return
  const text = e.clipboardData?.getData('text/plain')
  if (text?.trim()) { e.preventDefault(); show(text) }
})
$('paste').addEventListener('click', paste)
$('again').addEventListener('click', paste)
$('sample').addEventListener('click', () => { marks = []; show(SAMPLE) })
$('undo').addEventListener('click', () => { const l = last; last = null; marks = l.marks; show(l.text) })
$('clear').addEventListener('click', clear)
$('edit').addEventListener('click', () => {
  if (!editing) { setEditing(true); return }
  clearTimeout(timer)
  inspect(); paintList(); setEditing(false)
  $('edit').focus({ preventScroll: true })
})

doc.addEventListener('click', (e) => {
  const a = e.target.closest('.hit')
  if (!a) return
  e.preventDefault()
  select(items[a.dataset.id - 1])
})
// 글 안의 표시는 한 번의 Tab 으로 들어와 화살표로 옮긴다
doc.addEventListener('keydown', (e) => {
  const a = e.target.closest('.hit'), step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
  if (!a || !step) return
  e.preventDefault()
  const l = items.filter((f) => f.els[0]).sort((x, y) => x.start - y.start)
  const f = l[l.findIndex((x) => x.n === +a.dataset.id) + step]
  if (!f) return
  a.tabIndex = -1
  f.els[0].tabIndex = 0
  f.els[0].focus({ preventScroll: true })
  bring(f.els[0], paperB)
})
listB.addEventListener('click', (e) => {
  const li = e.target.closest('.item')
  if (!li || e.target.closest('.src') || String(getSelection())) return
  const f = items[li.dataset.id - 1], b = e.target.closest('[data-v]')
  if (b) { setVerdict(f, b.dataset.v); return }
  select(f, { from: 'list' })
})
listB.addEventListener('keydown', (e) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key]
  if (!step || !e.target.closest('.go')) return
  e.preventDefault()
  const f = items[+e.target.closest('.item').dataset.id - 1 + step]
  if (f) select(f)
})
$('ask').addEventListener('click', openAsk)
$('copy').addEventListener('click', copy)
$('dlgClose').addEventListener('click', () => dlg.close())
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })

new MutationObserver(() => {
  const l = root.lang === 'ko' ? 'ko' : 'en'
  if (l !== lang) { lang = l; words() }
}).observe(root, { attributes: true, attributeFilter: ['lang'] })
words()
