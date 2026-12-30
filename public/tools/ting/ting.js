// Ting 검사 코어. 의존성 없음. AI 를 부르지 않고 글자와 계산만 본다.
//   bad   계산이나 형식으로 틀린 게 드러난 곳
//   open  원문을 열어 봐야 하는 곳(법 조항·판례·논문·통계·링크·인용)
//   ask   근거가 적혀 있지 않은 곳
import { LAWS, LAWS_AS_OF } from './laws.js'

const DAYS = '일월화수목금토'
const pad = (n) => String(n).padStart(2, '0')
const real = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t : null }
const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate()
const batchim = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0 }
// 짝 잃은 이모지 반쪽이 섞여도 주소를 만들 수 있게 한다
const enc = (s) => encodeURIComponent(s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, ''))
const cut = (s, n = 60) => { const c = [...s]; return c.length > n ? c.slice(0, n).join('') + '…' : s }
export const fmt = (n) => Number(n.toFixed(4)).toLocaleString('ko-KR', { maximumFractionDigits: 4 })

const LINK = {
  law: (name, art) => ({ label: '국가법령정보센터', url: `https://www.law.go.kr/${enc('법령')}/${enc(name.replace(/\s/g, ''))}${art ? `/${enc(`제${art}조`)}` : ''}` }),
  prec: (no) => ({ label: '국가법령정보센터', url: `https://www.law.go.kr/${enc('판례')}/(${enc(no)})` }),
  scholar: (q) => ({ label: '구글 학술검색', url: `https://scholar.google.com/scholar?q=${enc(q)}` }),
  riss: (q) => ({ label: 'RISS', url: `https://www.riss.kr/search/Search.do?query=${enc(q)}` }),
  kosis: (q) => ({ label: '국가통계포털', url: `https://kosis.kr/search/search.do?query=${enc(q)}` }),
  nl: (q) => ({ label: '국립중앙도서관', url: `https://www.nl.go.kr/NL/contents/search.do?kwd=${enc(q)}` }),
  web: (q) => ({ label: '구글', url: `https://www.google.com/search?q=${enc(q)}` }),
}

// ---------- 숫자 ----------
const UNIT = { 십: 10, 백: 100, 천: 1e3, 만: 1e4, 십만: 1e5, 백만: 1e6, 천만: 1e7, 억: 1e8, 십억: 1e9, 백억: 1e10, 천억: 1e11, 조: 1e12 }
const U = '(?:십만|백만|천만|십억|백억|천억|[십백천만억]|조(?![각항의]))'
const NUM = `\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?`
// 「1억 2,000만」처럼 단위가 이어지는 수까지
const QTY = `(?<![\\d.,])(?:(?:${NUM})\\s?${U}\\s?){0,3}(?:${NUM})(?:\\s?${U}(?![가-힣]*[일월년]))?`
/** 값과 그 숫자가 뜻할 수 있는 폭(적힌 자리의 반) */
export function qty(s) {
  let v = 0, part = 0, half = 0, step = 1, big = 0, small = ''
  for (const m of s.matchAll(new RegExp(`(${NUM})\\s?(${U})?`, 'g'))) {
    const u = m[2] ?? '', top = /[만억조]$/.test(u) ? UNIT[u.at(-1)] : 0, mul = (top ? UNIT[u.slice(0, -1)] : UNIT[u]) ?? 1
    // 억, 조는 줄여 적는 일이 많고 만 이하는 대개 적힌 그대로다
    half = ((u && top < 1e8 && !m[1].includes('.') ? 0.1 : 0.5) / 10 ** (m[1].split('.')[1]?.length ?? 0)) * mul * (top || 1)
    step = mul * (top || 1) / 10 ** (m[1].split('.')[1]?.length ?? 0)
    part += parseFloat(m[1].replace(/,/g, '')) * mul
    small = u
    // 「3천 5백만」은 3,500만이다. 만을 만날 때까지 모았다가 곱한다
    if (top) { v += part * top; part = 0; big = top }
  }
  // 「1억 2천」의 2천은 2천만이다
  const k = part && big >= 1e8 && /[십백천]$/.test(small) ? big / 1e4 : 1
  return { v: v + part * k, half: half * k, step: step * k }
}
const COUNTER = '(?:원|명|개월|개|건|곳|대|권|시간|분|초|일|주|년|박|인분|km|kg|kcal|cm|mm|mg|ml|mL|m|g|L|㎡|평|달러|엔|유로|회|점|표|가구|마리|병|잔|통|장|세대|톤|GWh|MWh|kWh)(?![a-zA-Z])'

// ---------- 검사 ----------
const RULES = [weekdays, badDates, periods, equations, converts, discounts, changes, shares, tables, lists, ages, agesAt, isbn, cases, laws, papers, urls, quotes, claims]

export function check(text, { today = new Date() } = {}) {
  const src = String(text ?? '').replace(/\r\n?/g, '\n')
  const now = { y: today.getFullYear(), m: today.getMonth() + 1, d: today.getDate() }
  const found = []
  // 코드 안의 글자는 보지 않는다(자리는 그대로 두고 지운다)
  const seen = src.replace(/```[\s\S]*?(?:```|$)|`[^`\n]+`/g, (c) => c.replace(/[^\n]/g, '\u0000'))
  for (const rule of RULES) rule(seen, (start, end, item) => found.push({ start, end, text: src.slice(start, end), links: [], ...item }), now)
  // 겹치면 틀린 것 > 원문 > 근거 순으로 하나만 남긴다
  const rank = { bad: 0, open: 1, ask: 2 }
  const kept = []
  for (const f of found.sort((a, b) => rank[a.kind] - rank[b.kind] || a.start - b.start || b.end - a.end)) {
    if (!kept.some((k) => f.start < k.end && k.start < f.end)) kept.push(f)
  }
  // 같은 원문을 가리키는 곳은 처음 하나만 남긴다
  const urls = new Set()
  return kept.sort((a, b) => a.start - b.start).filter((f) => {
    const u = f.kind === 'open' && f.type !== '통계' && f.links[0]?.url
    return !u || (!urls.has(u) && urls.add(u))
  }).map((f, i) => ({ id: i, ...f }))
}

/** 앞뒤 말로 보아 진짜 날짜를 말하는 게 아니면 참 */
const notDate = (s, at, end) => /음력[^\n.]{0,12}$/.test(s.slice(Math.max(0, at - 16), at)) || /^[^\n.]{0,12}(?:없는|없어|없습|존재하지|아닌|아니|이라고|라고|라는|적힌|적혀|오타|있는지|을 넣|입력)/.test(s.slice(end, end + 24))

function weekdays(s, add, now) {
  const re = /(?:(\d{4})\s*(?:년|[-./])\s*(\d{1,2})\s*(?:월|[-./])|(\d{1,2})\s*(?:월|\/))\s*(\d{1,2})\s*(?:일|\.)?\s*(?:\(\s*([월화수목금토일])(?:요일)?\s*\)|,?\s*([월화수목금토일])요일)/g
  let prev = 0
  for (const m of s.matchAll(re)) {
    if (/[\d./-]/.test(s[m.index - 1] ?? '') || notDate(s, m.index, m.index + m[0].length)) continue
    const mo = +(m[2] ?? m[3]), d = +m[4], said = m[5] ?? m[6]
    // 해가 없으면 앞에 나온 해를 따르고, 그것도 없으면 올해로 본다
    const line = s.slice(s.lastIndexOf('\n', m.index) + 1, m.index)
    const seen = [...s.slice(Math.max(0, m.index - 3000), m.index).matchAll(/(\d{4})\s*(?:년|[./-]\s*\d{1,2}\s*[./-])/g)].at(-1)?.[1]
    const y = +(m[1] ?? seen ?? (/작년|지난해/.test(line) ? now.y - 1 : /내년/.test(line) ? now.y + 1 : now.y)), t = real(y, mo, d)
    // 12월 다음에 1월이 나오면 해가 바뀐 것일 수 있다
    const next = !m[1] && (mo < prev || (!seen && mo < now.m)) && real(y + 1, mo, d)
    prev = mo
    if (!t || y < 1900) continue
    const is = DAYS[t.getUTCDay()]
    if (is === said || (next && DAYS[next.getUTCDay()] === said)) continue
    // 앞에 나온 해가 다른 이야기의 해였을 수 있다. 올해로 맞으면 넘어간다
    if (!m[1] && real(now.y, mo, d) && DAYS[real(now.y, mo, d).getUTCDay()] === said) continue
    const sure = !!m[1], yy = next ? y + 1 : y, w = next ? DAYS[next.getUTCDay()] : is
    add(m.index, m.index + m[0].length, {
      kind: sure ? 'bad' : 'open', type: '요일',
      title: `${yy}년 ${mo}월 ${d}일은 ${w}요일이에요`,
      detail: sure ? `글에는 ${said}요일로 적혀 있어요. 날짜와 요일 중 하나가 틀렸어요.` : `글에 해가 적혀 있지 않아 ${yy}년으로 봤어요. ${said}요일이 맞는 해인지 확인해 보세요.`,
    })
  }
}

function badDates(s, add) {
  for (const m of s.matchAll(/(?:(\d{4})\s*년\s*)?(\d{1,2})월\s*(\d{1,2})일/g)) {
    const mo = +m[2], d = +m[3]
    if (/\d/.test(s[m.index - 1] ?? '') || !mo || !d || /^(?:간|\s*동안)/.test(s.slice(m.index + m[0].length, m.index + m[0].length + 4)) || notDate(s, m.index, m.index + m[0].length)) continue
    const max = mo >= 1 && mo <= 12 ? lastDay(m[1] ? +m[1] : 2024, mo) : 0
    if (max && d >= 1 && d <= max) continue
    add(m.index, m.index + m[0].length, {
      kind: 'bad', type: '날짜', title: '달력에 없는 날짜예요',
      detail: max ? `${m[1] ? m[1] + '년 ' : ''}${mo}월은 ${max}일까지 있어요.` : `${mo}월은 없어요.`,
    })
  }
  // 「2026-02-30」. 29~31일이 없는 달만 본다(번호나 판 이름과 헷갈리지 않게)
  for (const m of s.matchAll(/(?<![\w./-])((?:19|20)\d{2})([-./])(\d{1,2})\2(\d{1,2})(?![\w/-]|\.\d)/g)) {
    const y = +m[1], mo = +m[3], d = +m[4], end = m.index + m[0].length
    if (mo < 1 || mo > 12 || d > 31 || d <= lastDay(y, mo) || notDate(s, m.index, end)) continue
    const line = s.slice(s.lastIndexOf('\n', m.index) + 1, (s.indexOf('\n', end) + 1 || s.length + 1) - 1)
    if (/잘못|틀린|형식|유효|무효|오류|에러|예외|검증|테스트|error|invalid|버전|품번|번호|윤년|보정|거절|불가|못하|대신|저장|넘어|당겨|자바스크립트|파이썬|엑셀|SQL|Date\(|→/i.test(line)) continue
    // 날짜를 두고 하는 말이 아니라 그날을 정해 말하는 꼴일 때만 본다
    if (!/^\**\s*(?:$|[.,)|~\n]|까지(?!라)|부터|에(?!는|서)|입니다|이에요|예요|\(|(?:마감|예정|시작|종료|출발|도착|발표|오픈)(?!이라))/.test(s.slice(end, end + 12))) continue
    add(m.index, end, { kind: 'bad', type: '날짜', title: '달력에 없는 날짜예요', detail: `${y}년 ${mo}월은 ${lastDay(y, mo)}일까지 있어요.` })
  }
}

function periods(s, add) {
  const re = /(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일\s*(?:부터|~|∼|–|-|에서)\s*(?:(\d{4})년\s*)?(?:(\d{1,2})월\s*)?(\d{1,2})일(?:까지)?[\s,]*\(?\s*(?:총|모두|약)?\s*(\d{1,4})일(?:간|\s*동안|\)|(?=입니다|이에요|이다|\s*(?:[.\n]|$)))/g
  for (const m of s.matchAll(re)) {
    const a = real(+m[1], +m[2], +m[3]), b = real(+(m[4] ?? m[1]), +(m[5] ?? m[2]), +m[6])
    if (!a || !b || b < a) continue
    const n = Math.round((b - a) / 864e5), said = +m[7]
    // 「총 6일입니다」처럼 「간」 없이 끝나면 총 며칠이라 하고 기간보다 길 때만 본다
    if (/일$/.test(m[0]) && !(/(?:총|모두)\s*\d+일$/.test(m[0]) && said > n)) continue
    // 「3월 2일 ~ 3월 6일, 14일간 심사」의 14일은 다른 기간이다
    if (said === n || said === n + 1 || /일\s*,\s*\d+일/.test(m[0])) continue
    if (/약/.test(m[0]) && Math.abs(said - n) <= Math.max(2, n * 0.05)) continue
    // 적힌 날이 더 적으면 쉬는 날을 뺀 것일 수 있다
    let work = 0
    for (let i = 0; i <= n; i++) work += (a.getUTCDay() + i) % 7 % 6 ? 1 : 0
    if (said < n && (said === work || /제외|빼고|평일|영업일|근무|출근/.test(s.slice(m.index, m.index + m[0].length + 30)))) continue
    // 기간 안에서 며칠만 채우는 글(「31일까지 7일 동안 매일 접속하면」)이 많다. 총 며칠이라 하고 거의 같은 수일 때만 틀렸다고 한다
    const rest = s.slice(m.index + m[0].length).match(/^[^\n]{0,60}/)[0]
    const sure = (said > n && /^\s*(?:$|[.,)]|이에요|예요|입니다|이다|매일|내내|연속|계속|진행|운영|이어|열[리립려])/.test(rest) && !/쓸 수 있|유효|이용권|쿠폰|쉬는/.test(rest)) || (/총/.test(m[0]) && said >= (n + 1) * 0.9 && /^\s*(?:매일|내내|연속|쉬지 않고)/.test(rest) && !/하면|남기면|쉬[는고며]|쉽|휴강|휴무|휴관|닫|성공/.test(rest))
    add(m.index, m.index + m[0].length, { kind: sure ? 'bad' : 'open', type: '기간', title: `이 기간은 ${n + 1}일이에요`, detail: `첫날을 빼고 세면 ${n}일이에요. 글에는 ${said}일로 적혀 있어요.` })
  }
}

// 단위 갈래. 같은 갈래에서 단위가 바뀌면(kg → g) 셈을 견주지 않는다
const FAMILY = [['kg', 'g', 'mg', '톤'], ['km', 'm', 'cm', 'mm'], ['L', 'ml', 'mL'], ['시간', '분', '초', '일', '주', '개월', '년', '박'], ['GWh', 'MWh', 'kWh']]
const family = (u) => FAMILY.findIndex((f) => f.includes(u))
const TOKEN = new RegExp(`^(?:(${QTY.replace('(?<![\\d.,])', '')})(?:\\s?(${COUNTER}|%|퍼센트))?(?:씩(?=\\s|$))?|([()])|([×xX*+÷/−–-]))`)
/**
 * 식을 읽어 { v, u } 로 셈한다. 「항공 50만 원 + 숙박 36만 원 × 2」처럼 수 앞에 붙은 이름은 건너뛴다.
 * 조금이라도 못 읽는 데가 있으면 null: 반만 읽고 틀렸다고 하지 않기 위해서다.
 */
export function calcExpr(src, bare = 1) {
  const tok = []
  let rest = src.replace(/\*\*/g, ' ').trim(), gap = false
  while (rest) {
    const sp = rest.match(/^\s+/)
    if (sp) { rest = rest.slice(sp[0].length); gap = true; continue }
    const last = tok.at(-1), open = !last || last.op || last.p === '('
    // 「1인당」「하루」 같은 이름은 수가 올 자리에서만 건너뛴다
    const per = open && rest.match(/^\d+\s?(?:인|명|개|박|일|회|잔|시간|kg|g|㎡|평)당(?=\s)/)
    if (per) { rest = rest.slice(per[0].length); continue }
    const m = rest.match(TOKEN)
    if (!m) {
      const word = open && rest.match(/^[가-힣]+(?=[\s(\d])/)
      // 「만 5천 원」, 「커피 두 잔」처럼 수를 말로 적었으면 셈할 수 없다
      if (!word || /^(?:만|천|백|십|억|한|두|세|네|둘|셋|넷|다섯|여섯|반|각|각각|몇|여러|평균)$/.test(word[0])) return null
      rest = rest.slice(word[0].length)
      continue
    }
    const after = rest[m[0].length] ?? ''
    if (m[1]) {
      if (!open || /[가-힣a-zA-Z²³^.:~∼]/.test(after)) return null
      // 「5천 × 3%」의 5천은 5천만일 수도 있다
      if (/[십백천]$/.test(m[1]) && !m[2] && !/만/.test(m[1])) return null
      tok.push({ v: qty(m[1]).v * (m[2] || new RegExp(U).test(m[1]) ? 1 : bare), u: m[2] === '퍼센트' ? '%' : m[2] ?? '' })
    } else if (m[3]) {
      if ((m[3] === '(') !== !!open) return null
      tok.push({ p: m[3] })
    } else {
      if (open) return null
      tok.push({ op: /[×xX*]/.test(m[4]) ? '×' : /[÷/]/.test(m[4]) ? '÷' : m[4] === '+' ? '+' : '-', tight: !gap && !/\s/.test(after) })
    }
    gap = false
    rest = rest.slice(m[0].length)
  }
  const ops = tok.filter((t) => t.op)
  if (!ops.length) return null
  // 「3-4잔 × 7일」의 3-4 는 빼기가 아니라 범위, 「12/25」는 날짜일 수 있다
  if (ops.some((o) => o.tight && o.op === '-') && ops.some((o) => !o.tight) && !tok.some((t) => t.p)) return null
  if (ops.every((o) => o.tight && /[-÷]/.test(o.op)) && !tok.some((t) => t.p)) return null
  let i = 0
  const atom = () => {
    const t = tok[i++]
    if (t?.p === '(') { const r = sum(); if (tok[i++]?.p !== ')') throw 0; return r }
    if (t?.v === undefined) throw 0
    return t.u === '%' ? { v: t.v / 100, u: '%' } : { v: t.v, u: t.u }
  }
  const mul = () => {
    let a = atom()
    while (/[×÷]/.test(tok[i]?.op ?? '')) {
      const o = tok[i++].op, b = atom()
      const u = a.u === '%' || !a.u ? (b.u === '%' ? '' : b.u) : b.u === '%' || !b.u ? a.u : a.u === b.u && o === '÷' ? '' : '?'
      a = { v: o === '×' ? a.v * b.v : a.v / b.v, u: o === '÷' && !a.u && b.u ? '?' : u }
    }
    return a
  }
  const sum = () => {
    let a = mul()
    while (/[+-]/.test(tok[i]?.op ?? '')) {
      const o = tok[i++].op, b = mul()
      if ((a.u === '%') !== (b.u === '%')) throw 0
      if (a.u !== b.u && a.u && b.u && a.u !== '?' && b.u !== '?') throw 0
      a = { v: o === '+' ? a.v + b.v : a.v - b.v, u: a.u && a.u !== '?' ? a.u : b.u }
    }
    return a
  }
  try {
    const r = sum()
    return i === tok.length && isFinite(r.v) ? { ...r, div: ops.some((o) => o.op === '÷'), pct: tok.some((t) => t.u === '%'), units: tok.map((t) => t.u).filter(Boolean) } : null
  } catch { return null }
}

const RESULT = new RegExp(`^\\s*(?:\\*\\*)?\\s*(약\\s*|총\\s*|대략\\s*)?(${QTY.replace('(?<![\\d.,])', '')})\\s?(${COUNTER}|%)?`)
function equations(s, add) {
  let base = 0
  for (const line of s.split('\n')) {
    // 수식 기호가 섞인 줄은 읽지 않는다
    if (!/[\\√^²³$]|log|ln\s|mod\b/.test(line)) for (const eq of line.matchAll(/(?<![=!<>:≤≥])[=≈≒](?![=>])/g)) one(line, base, eq.index, eq[0], add)
    base += line.length + 1
  }
}
function one(line, base, at, sign, add) {
  // 왼쪽 식: 앞의 문장 부호나 등호까지. 짝 없는 여는 괄호에서도 멈춘다
  let from = at, depth = 0
  for (; from > 0 && at - from < 240; from--) {
    const c = line[from - 1]
    if (c === ')') depth++
    if (c === '(' && --depth < 0) break
    if (/[=≈≒;|→!?"“”'「」]/.test(c) || (/[.,:]/.test(c) && /\s/.test(line[from] ?? ''))) break
  }
  // 쉼표 앞에도 셈이 이어지면 반만 읽은 것일 수 있다
  let expr = line.slice(from, at), prev = null
  if (line[from - 1] === ',' && new RegExp(`\\d[^\\s]*(?:\\s?${COUNTER})?$`).test(line.slice(0, from - 1))) {
    // 「숙박비는 … = 48만 원이고, 식비는 …」처럼 앞 셈이 끝나고 새 이름으로 시작하면 따로 읽는다
    const done = line.slice(0, from - 1).match(new RegExp(`[=≈≒]\\s*(${QTY.replace('(?<![\\d.,])', '')})\\s?${COUNTER}?(?:이고|이며|고|며)$`))
    if (!done || !/^\s*[가-힣]+(?:\s[가-힣]+)?[은는]\s+\d/.test(expr)) return
    prev = qty(done[1]).v
  }
  const mark = from === 0 ? expr.match(/^\s*(?:[-*•]\s+|\d{1,2}[.)]\s+)*/)[0].length : 0, minus = /-\s+$/.test(expr.slice(0, mark))
  from += mark; expr = expr.slice(mark)
  from += expr.length - expr.trimStart().length
  let r = calcExpr(expr), lead = false
  // 「1년 월세는 80만 원 × 12」의 1년은 셈에 드는 수가 아니라 이름이다
  const name = !r && expr.match(/^\d+\s?(?:년|개월|달|주|일|박|시간|명|인)(?:간|치|분)?\s(?:[가-힣]+\s)?[가-힣]+[은는]\s+(?=\d)/)
  if (name) { from += name[0].length; expr = expr.slice(name[0].length); r = calcExpr(expr); lead = true }
  const out = line.slice(at + 1).match(RESULT)
  if (!r || !out) return
  const end = at + 1 + out[0].length, tailText = line.slice(end, end + 16)
  if (out[3] && !/%/.test(out[3]) && /^[가-힣]/.test(tailText) && !/^(?:[이가은는을를로의에와과도만씩쯤]|으로|예요|입니|정도|까지|부터|보다|라|였|인데|인\s|밖에)/.test(tailText)) return
  if (/^(?:[\d²³⁰-⁹¹^a-zA-Z~∼:%]|[.,]\d|\s*[×*+÷/−–-]\s*\d|\/|[㎥㎠㎢]|\s*\d+\s*(?:분|초|일|개월)|\s*[xX]\s|월|시|년|\s?(?:이상|이하|미만|초과))/.test(tailText.replace(/^\*\*/, '')) || /나머지|몫|올림|내림|절사|버림|정수|생략/.test(tailText)) return
  const said = qty(out[2]), u = out[3] ?? '', loose = sign !== '=' || /약|대략/.test(out[1] ?? '')
  const known = r.u && r.u !== '?' ? r.u : ''
  if (u && u !== '%') {
    if (family(u) === 3 && !r.units.length) return
    const area = u === '㎡' && r.units.length === 2 && r.units.every((x) => x === 'm') && /^[^×xX*+÷/−-]*[×xX*][^×xX*+÷/−-]*$/.test(expr)
    if (!area && /^(?:㎡|평|L|ml|mL)$/.test(u) && r.units.some((x) => family(x) === 1)) return
    if (known && known !== '%' && known !== u && (family(known) === family(u) || !/[×÷xX*/]/.test(expr))) return
    if (family(u) >= 0 && r.units.some((x) => x !== u && family(x) === family(u))) return
  }
  if (!u && family(known) >= 0 && r.units.some((x) => x !== known && family(x) === family(known))) return
  if (known === '%' && u !== '%') return
  const step = said.step
  const same = (v) => {
    const exact = Math.abs(v / step - Math.round(v / step)) < 1e-6
    // 딱 떨어지지 않을 때만 반올림이나 버림을 봐준다. 만, 억으로 줄여 적은 값은 폭이 넓으니 1.5% 까지만
    const cutOff = /[십백천만억조]$/.test(out[2].trim()) ? Math.max(Math.min(step, Math.abs(v) * 0.015), out[2].includes('.') ? said.half : 0) : step
    const slack = loose ? Math.max(step, Math.abs(v) * 0.05) : exact ? 0 : Math.max(cutOff, u === '원' ? 10 : 0)
    return Math.abs(v - said.v) <= slack * 1.0001 + Math.abs(v) * 1e-9
  }
  if (r.v < 0 && same(-r.v)) return
  // 「3년 이자는 1,000만 원 × 3% = 90만 원」은 이름에 든 햇수까지 곱한 것이다. 크게 다르면 넘어간다
  if (lead && !(said.v > r.v * 0.5 && said.v < r.v * 1.9)) return
  // 앞에서 셈한 값을 이어서 더하거나 뺀 글
  if (prev !== null && [prev + r.v, prev - r.v, prev * r.v].some(same)) return
  // 「- 3 + 5 = 2」의 앞 줄표는 글머리표일 수도, 빼기일 수도 있다
  const neg = minus && calcExpr(`0 - ${expr.trim()}`)
  if (neg && same(neg.v)) return
  // 나눗셈은 끝자리를 잘라 적는 일이 많다: 100만 원 ÷ 3명 = 33만 원
  if (r.div && Math.abs(r.v - said.v) <= Math.min(lastDigit(said.v), Math.abs(r.v) * 0.015)) return
  // 「55 + 8 = 63만 원」처럼 만을 끝에 한 번만 적은 글
  const unitWord = out[2].match(new RegExp(`${U}$`))?.[0]
  if (unitWord && !new RegExp(U).test(expr) && same(r.v * UNIT[unitWord])) return
  const mixed = unitWord && calcExpr(expr, UNIT[unitWord])
  if (mixed && same(mixed.v)) return
  if (same(r.v) || ((u === '%' || (u === '점' && r.div)) && same(r.v * 100))) return
  const v = u === '%' && (r.div || r.pct) ? r.v * 100 : r.v, unit = u || (known === '?' ? '' : known)
  const show = amount(v, unit), was = out[2].trim() + spaced(out[2].trim(), u)
  add(base + from, base + end, { kind: 'bad', type: '계산', title: `계산하면 ${show}${josa(show)}`, detail: `글에는 ${was}${ro(was)} 적혀 있어요.` })
}
// 크기가 정해진 단위. 하루는 8시간일 수도 있어 「일」은 넣지 않는다. 길이는 지도 축척(1cm = 500m)과 헷갈려 뺀다
const SIZE = { 톤: ['무게', 1e6], kg: ['무게', 1e3], g: ['무게', 1], mg: ['무게', 1e-3], L: ['부피', 1e3], mL: ['부피', 1], ml: ['부피', 1], 시간: ['시간', 60], 분: ['시간', 1], 초: ['시간', 1 / 60] }
/** 단위가 바뀌는 셈: 「90분 = 1시간 30분」, 「30분 × 5일 = 2시간 30분」, 「2kg + 500g = 2.5kg」, 그리고 분수 더하기 */
function converts(s, add) {
  const u = '(톤|kg|mg|g|mL|ml|L|시간|분|초)(?![a-zA-Z]|(?!이에요|예요|입니다)[가-힣])', q = `(${NUM})[ \\t]?${u}`
  const re = new RegExp(`(?<![\\d.,])${q}(?:[ \\t]+${q})?(?:[ \\t]*([+×xX*-])[ \\t]*(?:${q}|(${NUM})[ \\t]?(?:일|회|번|개|명|세트|잔|병|인분)?))?[ \\t]*=[ \\t]*${q}(?:[ \\t]?${q})?`, 'g')
  for (const m of s.matchAll(re)) {
    const line = s.slice(s.lastIndexOf('\n', m.index) + 1, m.index), after = s.slice(m.index + m[0].length, m.index + m[0].length + 12)
    // 앞뒤로 셈이 이어지거나 어림한 말이 붙으면 반만 읽은 것이다
    const lead = line.slice(line.lastIndexOf('=') + 1).replace(/^\s*[-*•]\s+/, '')
    if (/[+×*÷−–~(]|[xX/-]\s*$|약\s*$|\d\s*(?:톤|kg|mg|g|mL|ml|L|시간|분|초)/.test(lead) || /\d\s*$/.test(lead) || /왕복|편도|씩|[\d한두세네섯]\s?(?:번|회|명|사람|세트)/.test(lead)) continue
    // 「1시간 = 50분 공부 + 10분 휴식」처럼 뒤에 말이 이어지면 나눈 내용이나 다른 양이다
    if (!/^(?:이에요|예요|입니다)?\**\s*(?:$|[.!?)])/.test(after.split('\n')[0])) continue
    const [, a, au, a2, a2u, op, b, bu, times, c, cu, c2, c2u] = m, units = [au, a2u, bu, cu, c2u].filter(Boolean)
    // 곱한 날수가 따로 적혀 있지 않은데 「하루」라고 하면 며칠 치를 셈한 것이다
    if (!times && /하루|매일/.test(lead)) continue
    // 「강의 4개, 45분 = 3시간」처럼 앞에 말이 있으면 무엇을 곱했는지 알 수 없다. 배속과 환산은 단위 셈이 아니다
    if (!op && (/[^\s*:：>「"'.]/.test(lead.replace(/^.*[:：.]\s/, '')) || /[\d한두세네]\s?[가-힣]*\s*[:：]/.test(lead) || /배속|기준|바꾸면|환산/.test(s.slice(Math.max(0, m.index - 300), m.index).split('\n').slice(-5).join('\n')))) continue
    const kind = SIZE[au][0]
    if (units.some((x) => SIZE[x][0] !== kind) || new Set(units).size < 2 || (op && /[+-]/.test(op) !== !!b)) continue
    const size = (n, x) => (n ? +n.replace(/,/g, '') * SIZE[x][1] : 0)
    const left = size(a, au) + size(a2, a2u), calc = !op ? left : op === '+' ? left + size(b, bu) : op === '-' ? left - size(b, bu) : left * +times.replace(/,/g, '')
    const said = size(c, cu) + size(c2, c2u)
    // 「2시간 × 60 = 120분」의 60은 단위를 바꾸는 수다
    if (times && +a.replace(/,/g, '') * +times.replace(/,/g, '') === +c.replace(/,/g, '')) continue
    // 「55kg × 1.6 = 88g」의 1.6은 1kg 당 g 이다
    if (times && kind === '무게' && /[\d.]\s*=/.test(m[0]) && SIZE[cu][1] < SIZE[au][1]) continue
    if (said > calc * 100 || said * 100 < calc) continue
    // 큰 단위로 적으면서 끝을 다듬은 글은 봐준다
    if (calc <= 0 || Math.abs(calc - said) <= calc * (c2 ? 0.01 : 0.1)) continue
    const show = kind === '시간' && (cu === '시간' || c2) ? clock(calc) : `${fmt(calc / SIZE[cu][1])}${cu}`, was = m[0].slice(m[0].indexOf('=') + 1).trim()
    add(m.index, m.index + m[0].length, { kind: 'bad', type: '계산', title: `계산하면 ${show}${josa(show)}`, detail: `글에는 ${was}${ro(was)} 적혀 있어요.` })
  }
  for (const m of s.matchAll(/(?<![\d.,/+×*÷-]|[+×*÷-]\s)(\d{1,3})\/(\d{1,3})\s*([+-])\s*(\d{1,3})\/(\d{1,3})\s*=\s*(\d{1,4})\/(\d{1,4})(?![\d/.]|\s*[+×*÷=-])/g)) {
    const [a, b, , c, d, e, f] = m.slice(1).map(Number), top = m[3] === '+' ? a * d + c * b : a * d - c * b
    if (!b || !d || !f || top * f === e * b * d) continue
    // 「1 1/2 - 3/4」 같은 대분수, 곱셈 뒤, 빼기표 뒤는 반만 읽은 것이다
    if (/(?:\d|과|와|[xX×−–])\s*$/.test(s.slice(Math.max(0, m.index - 4), m.index))) continue
    // 「8/10 + 9/10 = 17/20」은 점수를 모은 것이다
    if (m[3] === '+' && e === a + c && f === b + d && (Math.min(b, d) >= 10 || a === b || c === d || /타율|합산|맞힌|맞춘|점수|퀴즈|경기|정답|성공/.test(s.slice(s.lastIndexOf('\n', m.index) + 1, m.index)))) continue
    const gcd = (x, y) => (y ? gcd(y, x % y) : Math.abs(x)), g = gcd(top, b * d), show = top % (b * d) ? `${top / g}/${(b * d) / g}` : `${top / (b * d)}`
    add(m.index, m.index + m[0].length, { kind: 'bad', type: '계산', title: `계산하면 ${show}${josa(show.split('/')[0])}`, detail: `글에는 ${e}/${f}${ro(String(e))} 적혀 있어요.` })
  }
}
const clock = (min) => {
  const sec = Math.round(min * 60), h = Math.floor(sec / 3600), rest = Math.floor((sec % 3600) / 60)
  return [h && `${fmt(h)}시간`, rest && `${rest}분`, sec % 60 && `${sec % 60}초`].filter(Boolean).join(' ')
}

/** 「50,000원에서 20% 할인하면 40,000원」. 깎은 돈을 적은 글도 있어 둘 다 맞는 것으로 본다 */
function discounts(s, add) {
  const re = new RegExp(`(${QTY})\\s*원(?:에서|의|짜리를|을)?[ \\t]*(${NUM})[ \\t]*%[ \\t]*(할인|인하|인상)(?:[ \\t]*(?:가격|금액|가|액)(?:은|는|이|가)?[ \\t]*[=:→]?|[ \\t]*(?:된|한|하면|되면|되어|해서|해|시|받으면|받아)(?:[ \\t]*(?:가격|금액)(?:은|는|이|가)?)?[ \\t]*[=:→]?|[ \\t]*[=:→])[ \\t]*(약\\s*)?(${QTY})\\s*원(?![^\\s.,)!?]*(?:당|씩|이상|이하|미만|초과|까지|할인|쿠폰))`, 'g')
  for (const m of s.matchAll(re)) {
    const a = qty(m[1]), p = qty(m[2]).v / 100, b = qty(m[5]), off = a.v * p, calc = m[3] === '인상' ? a.v + off : a.v - off
    if (!a.v || p <= 0 || p >= 1 || /^\s*(?:추가|더|중복|쿠폰|적립|한도|이상|이하|미만|초과|까지|상당|[+×*÷-])/.test(s.slice(m.index + m[0].length, m.index + m[0].length + 8))) continue
    // 「월 1만 원에서 20% 할인된 96,000원」처럼 여러 번 낼 돈을 한꺼번에 적은 글
    // 「74% 할인」은 74.6%를 버리고 적은 것일 수 있어 1%p 까지 봐준다
    const near = (x) => Math.abs(x - calc) <= a.v * (m[2].includes('.') ? 0.001 : 0.01) || Math.abs(x - off) <= a.v * (m[2].includes('.') ? 0.001 : 0.01)
    if (near(b.v) || (b.v > a.v * 1.5 && [...Array(11).keys(), 22, 34].some((k) => near(b.v / (k + 2))))) continue
    // 배송비, 추가 할인, 할인 한도, 여러 번 치가 뒤에 적힌 값
    if (/포함|추가|까지만|한도|배송|쿠폰|최대|\d\s?(?:회|개월|장|개|인)/.test(s.slice(m.index + m[0].length, m.index + m[0].length + 40).split('\n')[0])) continue
    if (/부가세|VAT/i.test(s.slice(m.index, m.index + m[0].length + 20)) || b.v > calc * 50 || b.v * 50 < off) continue
    // 끝자리를 다듬은 값은 봐준다
    if ([calc, off].some((v) => Math.abs(v - b.v) <= Math.max(b.half * 2, v * (m[4] ? 0.05 : 0.015)))) continue
    const show = amount(calc, '원'), was = m[5].trim() + spaced(m[5].trim(), '원')
    add(m.index, m.index + m[0].length, { kind: 'bad', type: '계산', title: `계산하면 ${show}${josa(show)}`, detail: `${m[3] === '인상' ? '오르는' : '깎이는'} 돈은 ${amount(off, '원')}이에요. 글에는 ${was}${ro(was)} 적혀 있어요.` })
  }
}
const lastDigit = (n) => { let d = 1; while (n && Number.isInteger(n) && n % (d * 10) === 0) d *= 10; return d }
/** 6000000 → 600만. 딱 떨어지지 않으면 쉼표 숫자 */
function won(n) {
  const a = Math.abs(n)
  for (const [u, k] of [['조', 1e12], ['억', 1e8], ['만', 1e4]]) if (a >= k && a % 1e4 === 0 && Number.isInteger(+((a / k) * 100).toFixed(6))) return `${fmt(n / k)}${u}`
  return fmt(n)
}
const spaced = (n, u) => (u ? (/[가-힣]$/.test(n) && u !== '%' ? ' ' : '') + u : '')
const amount = (v, u) => { const n = won(/^[원명]$/.test(u) ? Math.round(v) : v); return n + spaced(n, u) }
// 숫자 끝소리에 맞춘 「이에요/예요」「으로/로」
const READ = { kg: 1, g: 1, mg: 1, 톤: 1, kcal: 0, km: 0, m: 0, cm: 0, mm: 0, L: 0, ml: 0, mL: 0, '㎡': 0, GWh: 0, MWh: 0, kWh: 0, '%': 0, '%p': 0 }
const tail = (n) => {
  const u = n.match(/(?:%p|%|㎡|[a-zA-Z]+)$/)?.[0]
  if (u in READ) return READ[u]
  const c = n.replace(/[^0-9가-힣]/g, '').at(-1) ?? ''
  return '2459'.includes(c) ? 0 : '178'.includes(c) ? 8 : '036'.includes(c) ? 1 : batchim(c) ? ((c.charCodeAt(0) - 0xac00) % 28 === 8 ? 8 : 1) : 0
}
const josa = (n) => (tail(n) ? '이에요' : '예요')
const ro = (n) => (tail(n) === 1 ? '으로' : '로')

const UP = '증가|늘|상승|올랐|오른|올라|성장|급증|뛰|뛴|인상|확대|상향', DOWN = '감소|줄|하락|내렸|내린|내려|떨어|급감|인하|단축|감량|절감|축소|하향'
function changes(s, add) {
  const head = `(${QTY})\\s*(${COUNTER}|%)?\\s*`, year = '(?:\\d{4}년(?:에는|에|엔)?\\s*)?'
  const say = new RegExp(`${head}에서\\s*${year}(?:약\\s*)?(${QTY})\\s*(${COUNTER}|%)?\\s*(?:으로|로)\\s*(약\\s*|무려\\s*|총\\s*|크게\\s*)?(${NUM})\\s*(%p|%포인트|%|배)\\s*(?:나\\s|가량\\s?|정도\\s?)?\\s*(${UP}|${DOWN})[가-힣]*`, 'g')
  const arrow = new RegExp(`${head}(?:→|->)\\s*(${QTY})\\s*(${COUNTER}|%)?\\s*\\((약\\s*)?([+−-]?)(${NUM})\\s*%\\s*(${UP}|${DOWN})?\\)`, 'g')
  for (const m of s.matchAll(say)) judge(m, m[1], m[2], m[3], m[4], m[5], m[6], m[7], new RegExp(DOWN).test(m[8]))
  for (const m of s.matchAll(arrow)) judge(m, m[1], m[2], m[3], m[4], m[5], m[7], '%', m[6] ? m[6] !== '+' : m[8] ? new RegExp(DOWN).test(m[8]) : null)

  // 「100억에서 120억으로 증가해 20% 성장」
  const then = new RegExp(`${head}에서\\s*${year}(${QTY})\\s*(${COUNTER}|%)?\\s*(?:으로|로)\\s*(?:늘어|늘면서|증가해|증가하며|증가하여|성장해|성장하며|올라|오르며|줄어|줄면서|감소해|감소하며|감소하여|하락해|하락하며|떨어져|떨어지며),?\\s*(약\\s*)?(${NUM})\\s*(%p|%포인트|%)\\s*(?:의\\s*)?(${UP}|${DOWN})[가-힣]*`, 'g')
  for (const m of s.matchAll(then)) if (said(m)) judge(m, m[1], m[2], m[3], m[4], m[5], m[6], m[7], new RegExp(DOWN).test(m[8]))
  // 「30% 성장 목표를 넘겼다」, 「10% 성장한 경쟁사」처럼 뒤의 %가 이 변화를 말하지 않으면 뺀다
  function said(m) {
    const word = m[0].match(/[가-힣]+$/)[0], after = s.slice(m.index + m[0].length, m.index + m[0].length + 6)
    return (/(?:했|됐|되었|었|았|랐|렸|졌)(?:습니다|어요|다|고|으며|지만|는데)$/.test(word) || (new RegExp(`^(?:${UP}|${DOWN})$`).test(word) && /^\s*(?:$|[.!?)])/.test(after.split('\n')[0]))) && qty(m[3]).v < qty(m[1]).v === new RegExp(DOWN).test(m[8])
  }
  // 「전년 100억 원 대비 20% 늘어난 120억 원」. 앞 수에 단위가 있어야 한다(「Q1 대비」, 「2024 대비」는 이름이다)
  const versus = new RegExp(`(${QTY})\\s*(${COUNTER})\\s*(?:대비|보다|에\\s*비해)\\s*(약\\s*)?(${NUM})\\s*%\\s*(늘어난|늘린|증가한|성장한|오른|상승한|줄어든|줄인|감소한|하락한|내린|떨어진)\\s*(약\\s*)?(${QTY})\\s*(${COUNTER})`, 'g')
  for (const m of s.matchAll(versus)) {
    // 「월 100명 대비 20% 늘어난 1,440명」처럼 여러 달 치를 적은 글
    const a = qty(m[1]).v, k = qty(m[7]).v / (a * (1 + (/줄|감소|하락|내린|떨어/.test(m[5]) ? -1 : 1) * qty(m[4]).v / 100))
    if (k > 1.5 && Math.abs(k - Math.round(k)) < 0.02 * k) continue
    judge(m, m[1], m[2], m[7], m[8], (m[3] ?? '') + (m[6] ?? ''), m[4], '%', /줄|감소|하락|내린|떨어/.test(m[5]))
  }

  function judge(m, ta, ua, tb, ub, near, tn, unit, down) {
    // 음수, 해(2023년에서 2024년으로), 나이대(20대에서 30대로)는 비율을 셈할 수가 아니다
    // 줄 맨 앞의 「- 」는 글머리표고, 「10일에서 7일로 단축」은 날짜가 아니라 기간이다
    const before = s.slice(Math.max(0, m.index - 12), m.index)
    if ((/[-−–△▲]\s?$/.test(before) && !/(?:^|\n)\s*- $/.test(before)) || (/^[년주월일]$/.test(ua ?? ub ?? '') && !((ua ?? ub) === '일' && m[8] === '단축'))) return
    // 「1시간 20분에서」, 「줄어든 6시간 24분」은 시간을 반만 읽은 것이다
    const after = s.slice(m.index + m[0].length, m.index + m[0].length + 12)
    if (/\d\s*(?:시간|분)\s*$/.test(before) || /^\s*\d+\s*(?:분|초)/.test(after)) return
    if (/(?:연|월|주|하루|매[년월달주일])\s*(?:에\s*)?$/.test(before) && /^[을를]?\s*(?:매[년월달주일]|하루|한 달)/.test(after)) return
    let a = qty(ta)
    const b = qty(tb), said = qty(tn)
    const year4 = (v, t) => v >= 1900 && v <= 2100 && v % 1 === 0 && !t.includes(',')
    if ((!ua && !ub && year4(a.v, ta) && year4(b.v, tb)) || ((ua === '대' || ub === '대') && a.v % 10 === 0 && b.v % 10 === 0 && a.v < 100 && b.v < 100)) return
    // 「100에서 150만 원으로」처럼 앞 수의 단위를 생략한 글은 뒤 단위를 따라 읽는다
    const big = tb.match(new RegExp(`${U}$`))?.[0]
    if (big && !ua && !new RegExp(U).test(ta) && a.v < 1e4) a = { v: a.v * UNIT[big], half: a.half * UNIT[big] }
    if (!a.v || !b.v || (ua && ub && ua !== ub) || ((ua === '%') !== (ub === '%') && ua)) return
    const put = (title, detail) => add(m.index, m.index + m[0].length, { kind: 'bad', type: '증감', title, detail })
    const point = unit === '%p' || unit === '%포인트'
    // 「1,000명 → 300명 (30%)」은 줄어든 폭이 아니라 남은 비율이다
    if (down === null && Math.abs((b.v / a.v) * 100 - said.v) <= said.half * 2) return
    if (down === null) down = b.v < a.v
    if (a.v !== b.v && b.v < a.v !== down) return put(`숫자는 ${b.v < a.v ? '줄었는데' : '늘었는데'} 글은 반대로 말해요`, `${ta.trim()}${spaced(ta, ua ?? '')}에서 ${tb.trim()}${spaced(tb, ub ?? '')}${ro(tb.trim() + (ub ?? ''))} 바뀌었어요.`)
    const f = point ? (x, y) => Math.abs(y - x) : unit === '배' ? (x, y) => (down ? x / y : y / x) : (x, y) => (Math.abs(y - x) / x) * 100
    const calc = f(a.v, b.v), ends = [f(a.v - a.half, b.v + b.half), f(a.v + a.half, b.v - b.half), f(a.v - a.half, b.v - b.half), f(a.v + a.half, b.v + b.half)]
    const wide = (t) => /[억조]|\./.test(t)
    const lo = wide(ta) || wide(tb) ? Math.min(calc, ...ends) : calc, hi = wide(ta) || wide(tb) ? Math.max(calc, ...ends) : calc
    const loose = said.half * 2 + (near && /약/.test(near) ? Math.max(1, calc * 0.05) : 0)
    if (said.v + loose >= lo - 1e-9 && said.v - loose <= hi + 1e-9) return
    // 「1.5배 늘었다」는 늘어난 몫만 말하기도, 「3분의 1」을 「3배 줄었다」로 말하기도 한다
    if (unit === '배' && [calc - 1, 1 / calc].some((v) => Math.abs(said.v - v) <= said.half * 2)) return
    const mix = unit === '%' && ua === '%' && Math.abs(said.v - Math.abs(b.v - a.v)) <= said.half
    const show = `${fmt(+calc.toFixed(1))}${unit}`
    put(mix ? '%가 아니라 %p예요' : `계산하면 ${show}${josa(show)}`,
      mix ? `${ta.trim()}%에서 ${tb.trim()}%로는 ${fmt(Math.abs(b.v - a.v))}%p 차이예요. 비율로는 ${show} 바뀐 거예요.` : `글에는 ${tn}${unit}${ro(tn + unit)} 적혀 있어요.`)
  }
}

function shares(s, add) {
  const head = `(${QTY})\\s*(${COUNTER})\\s*`
  // 「200명 중 50명(25%)」, 「200명 중 50명으로 25%예요」
  const a1 = new RegExp(`${head}(?:중|가운데)(?:에서)?\\s*(?:약\\s*)?(${QTY})\\s*(${COUNTER})\\s*(?:\\(\\s*(약\\s*)?(${NUM})\\s*%\\s*\\)|(?:으로|로|,)\\s*(?:전체의\\s*)?(약\\s*)?(${NUM})\\s*%(?=\\s*(?:이에|예요|입니|(?:이었|였)(?!던)|를 차지|[.,)\\n]|$)))`, 'g')
  for (const m of s.matchAll(a1)) if (m[2] === m[4]) judge(m, m[1], m[3], m[6] ?? m[8], m[5] ?? m[7])
  // 「1,000명 중 350명이 응답해 응답률은 35%」, 「전체 80명 중 여성은 20명(25%)」
  const a3 = new RegExp(`${head}(?:중|가운데)\\s*(${QTY})\\s*(${COUNTER})(?:이|가)\\s*([가-힣]{2})(?:해|하여|했고|했으며|해서),?\\s*\\5[율률](?:은|이)?\\s*(약\\s*)?(${NUM})\\s*%(?=\\s*(?:이에|예요|입니|(?:이었|였)(?!던)|이고|이며|를 기록(?!한)|[.,)\\n]|$))`, 'g')
  for (const m of s.matchAll(a3)) if (m[2] === m[4]) judge(m, m[1], m[3], m[7], m[6])
  const a4 = new RegExp(`${head}(?:중|가운데)\\s*[가-힣]{1,10}(?:은|는)\\s*(약\\s*)?(${QTY})\\s*(${COUNTER})\\s*\\(\\s*(약\\s*)?(${NUM})\\s*%\\s*\\)`, 'g')
  // 돈 뒤 괄호의 작은 %는 금리나 수익률일 때가 많다
  for (const m of s.matchAll(a4)) if (m[2] === m[5] && !(m[2] === '원' && (qty(m[7]).v <= 20 || /예금|적금|대출|채권|투자|펀드|주식|부채|빚|융자/.test(m[0])))) judge(m, m[1], m[4], m[7], m[3] ?? m[6])
  // 「1억 원의 4%는 400만 원」, 「1,000명 중 30%인 300명」
  const a2 = new RegExp(`${head}(?:의|중|가운데)\\s*(${NUM})\\s*%(?:는|인|이면|면)\\s*(약\\s*)?(${QTY})\\s*(${COUNTER})(?=[^가-힣\\d]|이에|예요|입니|이고|이며|이|$)(?!\\s*(?:이상|이하|미만|초과|까지|씩|[×÷+*/-]))`, 'g')
  for (const m of s.matchAll(a2)) {
    if (m[2] !== m[6]) continue
    const a = qty(m[1]), p = qty(m[3]), b = qty(m[5]), calc = (a.v * p.v) / 100
    const slack = Math.max(b.half * 2, (a.v * p.half) / 100 * (p.half < 0.5 ? 1 : 0), m[4] || calc % 1 ? Math.max(1, calc * 0.05) : 0) + (/[억조]/.test(m[1]) && calc >= 1e8 ? a.half * p.v / 100 : 0)
    if (Math.abs(calc - b.v) <= slack * 1.0001) continue
    const show = amount(calc, m[6]), was = m[5].trim() + spaced(m[5].trim(), m[6])
    add(m.index, m.index + m[0].length, { kind: 'bad', type: '비율', title: `계산하면 ${show}${josa(show)}`, detail: `글에는 ${was}${ro(was)} 적혀 있어요.` })
  }
  function judge(m, ta, tb, tn, near) {
    const a = qty(ta), b = qty(tb), said = qty(tn)
    if (!a.v) return
    const calc = (b.v / a.v) * 100, wide = (q, t) => (new RegExp(U).test(t) ? q.half : a.v <= 10 && q === b ? 0.5 : 0)
    const lo = ((b.v - wide(b, tb)) / (a.v + wide(a, ta))) * 100, hi = ((b.v + wide(b, tb)) / (a.v - wide(a, ta))) * 100
    const slack = said.half * 2.0001 + (near || /약/.test(m[0]) ? Math.max(1, calc * 0.05) : 0)
    if (said.v + slack >= lo && said.v - slack <= hi) return
    add(m.index, m.index + m[0].length, { kind: 'bad', type: '비율', title: `계산하면 ${fmt(+calc.toFixed(1))}%예요`, detail: `${ta.trim()}${spaced(ta.trim(), m[2])} 중 ${tb.trim()}${spaced(tb.trim(), m[2])}의 비율이에요. 글에는 ${tn}%로 적혀 있어요.` })
  }
}

const TOTAL = /^\**\s*(?:총\s*)?(?:합계|총계|계|전체|합|총합|총액|총합계|총\s?(?:경비|비용|금액|예산)|total|sum)\s*(?:\((?![^)]*(?:인|당|평균|년|개월|명|박|일))[^)]*\))?\s*\**$/i
// 더하면 안 되는 칸과 줄
const NOT_SUM = /1인|횟수|세트|반복|휴식|율|률|금리|이자|평점|별점|만족도|점수|잔액|잔고|누적|증감|등급|학점|단가|평균|순위|연도|년도|나이|비고|당\b|당$|시세|온도/
const NOT_ADD = /^(?:월|매월|매달|매주|연간?|1인|인당)\s|소\s*계|[가-힣]\s계$|^\(|그중|이 중|합계|전체|공제|할인|차감|환불|지출|수입|수익|이익|매출|└|ㄴ|^[-–·]|제외|이상|평균/
function tables(s, add) {
  let at = 0, rows = []
  const flush = () => { if (rows.length >= 4) sumTable(rows, add, around()); rows = [] }
  // 표 바로 앞뒤 두 줄
  const around = () => { const lines = (x) => x.split('\n').filter((l) => l.trim()); return [...lines(s.slice(Math.max(0, rows[0][0].start - 300), rows[0][0].start)).slice(-3), ...lines(s.slice(rows.at(-1).at(-1).end, rows.at(-1).at(-1).end + 300)).slice(0, 3)].join('\n') }
  for (const line of [...s.split('\n'), '']) {
    const bar = /^\s*\|.*\|\s*$/.test(line), tab = !bar && line.includes('\t')
    if (bar || tab) {
      const cells = []
      let p = at
      for (const c of line.split(bar ? '|' : '\t')) { cells.push({ t: c.replace(/\*\*/g, '').trim(), start: p + (c.length - c.trimStart().length), end: p + c.trimEnd().length }); p += c.length + 1 }
      if (bar) { cells.shift(); cells.pop() }
      if (!cells.every((c) => /^:?-+:?$/.test(c.t))) rows.push(cells)
    } else flush()
    at += line.length + 1
  }
}
// 첫 칸이 비었거나 번호면 둘째 칸이 이름이다
const name = (r) => (/^\d*$/.test(r[0]?.t ?? '') ? r[1]?.t ?? '' : r[0].t)
/** 더한 값과 합계가 어긋나는지. 평균, 줄여 적은 값, 빼는 줄이 섞인 표면 넘어간다 */
function offSum(nums, total, label, text) {
  const v = nums.map((n) => n.v), sum = v.reduce((a, n) => a + n, 0)
  if (total.v <= Math.max(...v) && total.v >= Math.min(...v)) return null
  // 겹치거나 일부만 적은 「전체」, 남겨 잡은 예산, 나란히 가는 기간
  if (/전체/.test(label) || (/예산/.test(label) && total.v > sum) || (/^(?:일|주|개월|시간)$/.test(total.u ?? '') && sum > total.v)) return null
  const slack = nums.some((n) => n.rough) || total.rough ? nums.reduce((a, n) => a + n.half, total.half) 
    // 만, 억으로 줄여 적은 합계만 봐준다. 「42명 + 38명 + 23명」은 딱 맞아야 한다
    : total.man ? Math.min(total.half * 10, Math.abs(sum) * 0.01) * (Math.abs(sum) % (total.half * 10) ? 1 : 0) : total.v >= 1000 ? 10 : 0
  const near = (x) => Math.abs(x - total.v) <= slack + (/약/.test(text) ? Math.abs(sum) * 0.05 : 0) + 1e-6
  const off = nums.filter((n) => /연금|보험|세금|소득세|주민세|쿠폰|포인트|적립|할인|공제|차감|환급|지원/.test(n.name)), minus = sum - 2 * off.reduce((a, n) => a + n.v, 0)
  return near(sum) || near(minus) || off.some((n) => near(sum - 2 * n.v)) ? null : sum
}
function sumTable(rows, add, near) {
  const ti = rows.findIndex((r, i) => i > 1 && TOTAL.test(name(r)))
  if (ti < 3) return
  const body = rows.slice(1, ti)
  // 소계가 섞인 표는 더하는 법을 알 수 없어 건너뛴다
  const monthly = body.every((r) => /^월\s/.test(name(r)))
  if (body.some((r) => NOT_ADD.test(monthly ? name(r).replace(/^월\s+/, '') : name(r)))) return
  const cell = (t = '') => { const m = t.match(new RegExp(`^(?:약\\s*)?[₩$]?\\s*([-−]?)(${QTY})\\s*([%가-힣a-zA-Z]*)$`)); return m ? { ...qty(m[2]), v: qty(m[2]).v * (m[1] ? -1 : 1), u: m[3], man: new RegExp(U).test(m[2]), rough: /[억조]|\./.test(m[2]) || m[3] === '%' } : null }
  rows[ti].forEach((c, i) => {
    if (!i) return
    const total = cell(c.t), nums = body.map((r) => { const n = cell(r[i]?.t); return n && { ...n, name: name(r) } })
    if (!total || nums.length < 2 || nums.some((n) => !n || n.u !== total.u)) return
    // 머리에 「만 원」을 적고 칸에는 숫자만 쓴 표
    if (new RegExp(U).test(c.t) && !nums.some((n) => n.man)) return
    // 단가·평균처럼 더하지 않는 칸
    if (NOT_SUM.test(rows[0][i]?.t ?? '') && !(total.u === '%' && /^(?:비율|비중|구성비|점유율)\s*(?:\(%\))?$/.test(rows[0][i]?.t ?? ''))) return
    // 머리에 「만 원」을 적은 표의 숫자도 줄여 적은 값이다
    if (/[천만억조]/.test(rows[0][i]?.t ?? '')) total.rough = true
    const sum = offSum(nums, total, name(rows[ti]), c.t)
    if (sum === null) return
    // 비율은 합이 100 언저리일 때만 본다(복수 응답은 100을 넘는다)
    if (total.u === '%' && (Math.abs(total.v - 100) > 1e-6 || Math.abs(sum - 100) > 15)) return
    // 여러 개를 고른 설문, 일부만 적은 표, 다른 줄에 든 항목이 있는 표
    if (total.u === '%' && (/복수|중복|여러 개|고른|고를|골[라랐]|나머지|남은|무응답|빈칸|이상 고른|상위|주요|만 적|뺐|제외|일부/.test(near) || body.some((r) => / 중 /.test(name(r)) || body.some((q) => q !== r && name(q) && (name(r).includes(`(${name(q)}`) || (name(r).startsWith(name(q)) && /^(?:\s*[-/·>(]|\s)/.test(name(r).slice(name(q).length)))))))) return
    const w = new RegExp(U).test(c.t) ? won(sum) : fmt(sum), same = w + (/[만억조]$/.test(w) && total.u ? ' ' : '') + total.u
    add(c.start, c.end, { kind: 'bad', type: '합계', title: `더하면 ${same}${josa(same)}`, detail: `표의 「${rows[0][i]?.t || i + 1 + '번째 칸'}」 줄을 더한 값이에요. 글에는 ${c.t}${ro(c.t)} 적혀 있어요.` })
  })
}

/** 「- 항공: 50만 원」이 이어지고 「합계: 110만 원」으로 끝나는 목록 */
function lists(s, add) {
  const row = new RegExp(`^(\\s*)(?:[-*•]\\s+|\\d{1,2}[.)]\\s+)?\\**([^:：\\n]{1,30}?)\\**\\s*[:：]\\s*\\**(.*)$`)
  const only = new RegExp(`^(약\\s*)?(${QTY})\\s*원\\**\\s*(?:\\((?![^)]*(?:당|포함|\\d\\s?인|\\d\\s?박|\\d\\s?(?:년|개월|명|일)|별도|선택))[^)]*\\))?\\s*$`)
  // 「- 항공 60만 원」처럼 쌍점 없이 이름과 돈만 적은 줄
  const plain = new RegExp(`^(\\s*)(?:[-*•]|\\d{1,2}[.)])\\s+\\**([가-힣][가-힣 /·]{0,18}?)\\**\\s+\\**((?:${QTY})\\s*원\\**)\\s*$`)
  let at = 0, items = [], totals = 0, before = 0, sec = -1, intro = ''
  for (const line of s.split('\n')) {
    const m = line.length < 300 ? line.match(/[:：]/.test(line) ? row : plain) : null, start = at
    at += line.length + 1
    if (!line.trim()) continue
    // 제목이 나오면 새 묶음. 앞 묶음까지 더한 합계일 수도 있어 앞 것도 남겨 둔다
    if (/^\s*#{1,6}\s/.test(line)) { sec = items.length; continue }
    // 항목 아래 딸린 설명
    if (!m && /^\s{2,}[^\s\d*•-]/.test(line) && !/\d/.test(line)) continue
    const last = m?.[3].slice(m[3].lastIndexOf('=') + 1).trim(), v = last?.match(only)
    // 못 읽은 줄에 더할 것이 있었을 수 있다. 앞에 모은 것이 있으면 이 묶음은 셈하지 않는다
    if (!m || !v) { if (!m) intro = line; if (m || /^\s*(?:[-*•]|\d{1,2}[.)])/.test(line) || items.some((x) => !x.gap)) items.push({ stop: true, gap: true }); else items = []; if (items.every((x) => x.gap) && !/^\s*(?:[-*•]\s|\d{1,2}[.)])/.test(line)) items = []; continue }
    const label = m[2].trim(), val = { ...qty(v[2]), man: new RegExp(U).test(v[2]), rough: /[억조]|\./.test(v[2]) }
    if (TOTAL.test(label) || label === '총') {
      const part = sec < 0 ? items : items.slice(sec), clean = (l) => !l.some((x) => x.stop || x.indent !== part[0].indent)
      // 「어른 2명, 아이 3명입니다」 아래 적은 값은 하나 값일 수 있다
      const each = val.v > part.reduce((a, x) => a + (x.v ?? 0), 0) && /[\d한두세네]\s?(?:명|개|장|잔|권|병|인분|그릇|줄|판|박|일|조각|마리|벌|켤레|봉지)|(?:하나|둘|셋|넷|다섯)(?=[,을를이\s]|$)/.test(intro)
      if (part.length > 1 && !(totals && sec < 0 && /총/.test(label)) && clean(part)) {
        let sum = offSum(part, val, label, line)
        // 제목 위 묶음이나 앞 합계까지 더한 값과 맞으면 틀린 것이 아니다
        if (sum !== null && sec >= 0) {
          const prev = items.slice(0, sec)
          const all = (x) => Math.abs(x - val.v) <= Math.max(val.half, Math.abs(x) * 0.01)
          const top = prev.reduce((t, x) => t + (x.v ?? 0), 0)
          if (prev.some((x) => x.stop) || all(sum + top) || all(sum + before) || all(sum + top + before) || all(top - sum)) sum = null
        }
        // 쌍점 없이 적은 목록은 몇 개를 샀는지, 며칠 치인지 말로 적는 일이 많다. 그렇게 맞아떨어지면 틀렸다고 하지 않고 살펴보라고만 한다
        const many = sum !== null && (each || part.some((x) => x.plain) && [sum, ...part.map((x) => x.v)].some((x) => x && Math.abs((val.v - sum) / x - Math.round((val.v - sum) / x)) < 1e-6))
        const p = start + line.lastIndexOf(v[2].trim())
        if (sum !== null) { const show = amount(sum, '원'), was = v[2].trim() + spaced(v[2].trim(), '원'); add(p, p + v[2].trim().length, { kind: many ? 'open' : 'bad', type: '합계', title: `더하면 ${show}${josa(show)}`, detail: `위에 적힌 ${part.length}가지를 더한 값이에요. 글에는 ${was}${ro(was)} 적혀 있어요.${many ? ' 여러 개나 며칠 치를 셈한 값인지 확인해 보세요.' : ''}` }) }
      }
      items = []; totals++; before += val.v; sec = -1
    } else items.push({ ...val, plain: !/[:：]/.test(line), name: label, indent: m[1].length, stop: (!/[:：]/.test(line) && /(?:^|\s)(?:하루|매일|매달|매월|매주|매년|월|주|연|왕복|편도|최소|최대)(?:\s|$)/.test(label)) || NOT_ADD.test(label) || NOT_SUM.test(label) || /약/.test(v[1] ?? '') })
  }
}

function ages(s, add, now) {
  for (const m of s.matchAll(/((?:19|20)\d{2})년\s*(?:\d{1,2}월\s*)?(?:\d{1,2}일\s*)?생\s*[(,]?\s*(?:현재\s*)?(만\s*)?(\d{1,3})세\)?/g)) {
    const n = now.y - +m[1], a = +m[3]
    if (a === n || a === n - 1 || (!m[2] && a === n + 1)) continue
    add(m.index, m.index + m[0].length, { kind: 'open', type: '나이', title: `올해 만 ${n - 1}세나 ${n}세예요`, detail: `글에는 ${a}세로 적혀 있어요. 예전 시점을 말하는 글이면 맞을 수 있어요.` })
  }
}

/** 「1990년생은 2026년에 만 36세」. 견줄 해가 적혀 있으면 바로 셈할 수 있다 */
function agesAt(s, add) {
  for (const m of s.matchAll(/((?:19|20)\d{2})년\s*생(?:은|이|이면|인 사람은)?,?\s*((?:19|20)\d{2})년(?:에|에는|이면|엔|\s*기준)?\s*(만\s*)?(\d{1,3})세(?=예요|이에요|입니다|이다|가 (?:됩니다|돼요|된다(?!고|면)|되어)|로(?! 나온다면| 보면| 적)[ .,]|\s*(?:$|[.)\n]))/g)) {
    const n = +m[2] - +m[1], a = +m[4]
    if (/틀[린렸]|틀리|잘못|아니|착각|오해|생각|쉽/.test(s.slice(m.index, m.index + m[0].length + 24).split('\n')[0])) continue
    if (n < 1 || a === n || a === n - 1 || (!m[3] && a === n + 1)) continue
    add(m.index, m.index + m[0].length, { kind: 'bad', type: '나이', title: `${m[2]}년에 만 ${n - 1}세나 ${n}세예요`, detail: `글에는 ${a}세로 적혀 있어요. 생일이 지났으면 ${n}세예요.` })
  }
}

function isbn(s, add) {
  for (const m of s.matchAll(/ISBN(?:-1[03])?\s*[:：]?\s*((?:97[89][-\s]?)?(?:\d[-\s]?){9}[\dXx])(?!\d)/gi)) {
    const d = m[1].replace(/[-\s]/g, '').toUpperCase()
    const ok = d.length === 13 ? [...d].reduce((a, c, i) => a + +c * (i % 2 ? 3 : 1), 0) % 10 === 0
      : d.length === 10 ? [...d].reduce((a, c, i) => a + (c === 'X' ? 10 : +c) * (10 - i), 0) % 11 === 0 : false
    add(m.index, m.index + m[0].length, ok
      ? { kind: 'open', type: '책', title: '책이 실제로 있는지 열어 보세요', detail: '번호 형식은 맞아요. 제목과 지은이도 같은지 확인해 보세요.', links: [LINK.nl(d)] }
      : { kind: 'bad', type: '책', title: '쓸 수 없는 ISBN이에요', detail: '책 번호 끝자리는 앞 숫자로 계산해요. 이 번호는 계산이 맞지 않아요.', links: [LINK.nl(d)] })
  }
}

function cases(s, add, now) {
  const re = /(?:((?:대법원|헌법재판소|헌재|특허법원|[가-힣]{2,4}(?:고등|지방|행정|가정|회생)법원|[가-힣]{2,4}(?:고법|지법))(?:\s*[가-힣]{2,4}지원)?)\s*)?(?:(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*)?(?:자\s*|선고\s*)?(\d{4}|\d{2})\s?(다|도|두|므|마|모|스|후|허|나|노|누|르|가합|가단|가소|고합|고단|고정|구합|구단|드합|드단|느합|느단|카합|카단|헌가|헌나|헌다|헌라|헌마|헌바|헌사|재다|재도|재두)\s?(\d{1,7})(?![\d가-힣])(?:\s*(?:전원합의체\s*)?(?:판결|결정))?/g
  for (const m of s.matchAll(re)) {
    // 「20다 30」 같은 우연을 거른다: 법원 이름이나 날짜, 판결이라는 말 가운데 하나는 있어야 한다
    if (/\d/.test(s[m.index - 1] ?? '') || !(m[1] || m[2] || /판결|결정/.test(m[0]) || (m[5].length === 4 && m[7].length >= 3))) continue
    const y = m[5].length === 2 ? 1900 + +m[5] : +m[5], no = `${m[5]}${m[6]}${m[7]}`
    const put = (o) => add(m.index, m.index + m[0].length, { type: '판례', links: [LINK.prec(no), LINK.web(`"${no}"`)], ...o })
    if (y > now.y) { put({ kind: 'bad', title: '아직 오지 않은 해의 사건번호예요', detail: `사건번호 앞 네 자리는 접수한 해예요. ${y}년은 아직 오지 않았어요.` }); continue }
    if (m[2]) {
      const t = real(+m[2], +m[3], +m[4])
      if (!t) { put({ kind: 'bad', title: '선고 날짜가 달력에 없어요', detail: `${m[2]}년 ${+m[3]}월 ${+m[4]}일은 없는 날짜예요.` }); continue }
      if (+m[2] < y) { put({ kind: 'bad', title: '접수하기 전에 선고한 판결이에요', detail: `${y}년에 접수한 사건인데 ${m[2]}년에 선고했다고 적혀 있어요.` }); continue }
      if (t > Date.UTC(now.y, now.m - 1, now.d)) {
        if (!/선고|판결|결정/.test(m[0]) || /기일|예정|다음/.test(s.slice(Math.max(0, m.index - 20), m.index) + s.slice(m.index + m[0].length, m.index + m[0].length + 12))) continue
        put({ kind: 'bad', title: '선고 날짜가 아직 오지 않았어요', detail: `${m[2]}년 ${+m[3]}월 ${+m[4]}일은 오늘보다 뒤예요.` }); continue }
      const w = t.getUTCDay()
      if (w === 0 || w === 6) { put({ kind: 'open', title: `${DAYS[w]}요일에 선고했다고 적힌 판결이에요`, detail: '판결은 보통 평일에 선고해요. 있는 판결인지 먼저 열어 보세요.' }); continue }
    }
    put({ kind: 'open', title: '있는 판례인지 열어 보세요', detail: '없는 번호면 「찾을 수 없습니다」가 떠요. 다만 공개하지 않은 판결도 있어요. 열리면 내용이 글과 같은지도 보세요.' })
  }
}

const lawKey = (n) => n.replace(/[\s·ㆍ・]/g, '')
// 띄어 쓴 법 이름까지 찾도록 표에 있는 이름을 먼저 맞춰 본다
const KNOWN = Object.keys(LAWS).sort((a, b) => b.length - a.length).map((k) => [...k].join('[\\s·ㆍ・]*')).join('|')
const COUNTRY = /독일|프랑스|일본|중국|중화|대만|홍콩|미국|영국|스위스|오스트리아|이탈리아|스페인|포르투갈|네덜란드|벨기에|스웨덴|덴마크|노르웨이|핀란드|러시아|우크라이나|폴란드|체코|헝가리|그리스|터키|튀르키예|베트남|태국|인도|몽골|필리핀|브라질|멕시코|칠레|아르헨티나|캐나다|퀘벡|호주|캘리포니아|루이지애나|뉴욕|텍사스|북한|(?:^|[\s(])이란(?=[\s의])/
const ABROAD = /독일|프랑스|일본|중국|중화|대만|홍콩|미국|영국|스위스|오스트리아|이탈리아|스페인|포르투갈|네덜란드|벨기에|스웨덴|덴마크|노르웨이|핀란드|러시아|우크라이나|폴란드|체코|헝가리|그리스|터키|튀르키예|베트남|태국|인도|몽골|필리핀|브라질|멕시코|칠레|아르헨티나|캐나다|퀘벡|호주|캘리포니아|루이지애나|뉴욕|텍사스|북한|외국|해외|유럽|로마|나폴레옹|BGB|옛|폐지|개정\s*전|(?:^|[\s(「『])구\s*[「『]?$/
const LAW_RE = new RegExp(`(?:「([^」\\n]{2,60})」|『([^』\\n]{2,60})』|(${KNOWN})|([가-힣]{1,30}(?:법률|법|시행령|시행규칙|규정|조례)))(\\s*(?:시행령|시행규칙))?\\s*(?:\\([^)\\n]{1,20}\\)\\s*)?(?:제\\s*(\\d{1,4})\\s*조|(\\d{1,4})조)(?:의\\s*(\\d{1,2}))?(?:\\s*제?\\s*\\d{1,2}항)?(?:\\s*제?\\s*\\d{1,2}호)?`, 'g')
function laws(s, add) {
  for (const m of s.matchAll(LAW_RE)) {
    let name = (m[1] ?? m[2] ?? m[3] ?? m[4]).trim()
    if (/^(?:동|이|같은|본|해당|위|그|불법|합법)(?:법|법률)?$|(?:방|용|문|요|기|어|화|수|마|비|편|해|작)법$/.test(name)) continue
    if (m[5]) name += ' ' + m[5].trim()
    // 다른 나라 법이나 옛 법을 말하는 문장이면 표와 견주지 않는다
    const said = s.slice(Math.max(0, m.index - 80), m.index).split(/[\n!?]|\.\s/).at(-1)
    // 「미국과 비교하면 한국은 …」처럼 우리나라를 더 가까이 말하면 우리 법이다
    const near = s.slice(Math.max(0, m.index - 300), m.index), ours = Math.max(...[...near.matchAll(/한국(?:은|에서는|에선|의\s*경우|\s*법|\s*$)|우리\s?나라(?:는|에서는|에선|의\s*경우|\s*법|\s*$)|우리\s?법|우리\s*$/g)].map((x) => x.index), -1)
    const here = ours >= 0 && !COUNTRY.test(near.slice(ours)) && !/외국|해외|유럽|로마|옛|폐지|개정\s*전|구\s*[「『]?$/.test(near.slice(ours))
    const other = (!here && (ABROAD.test(said) || COUNTRY.test(near))) || COUNTRY.test(m[0]) || /\((?:구|옛)/.test(m[0])
    const n = +(m[6] ?? m[7]), law = other ? null : LAWS[lawKey(name)]
    const art = m[8] ? `${n}조의${m[8]}` : `${n}조`
    const link = { label: '국가법령정보센터', url: `https://www.law.go.kr/${enc('법령')}/${enc(lawKey(law?.[0] ?? name))}/${enc(`제${art}`)}` }
    const past = law?.[3] && n > law[1]
    const subj = law && (batchim(law[0]) ? '은' : '는')
    add(m.index, m.index + m[0].length, {
      type: '법 조항', links: [link],
      kind: past ? 'bad' : 'open',
      title: past ? `${law[0]}${subj} 제${law[1]}조까지 있어요` : '조문이 글과 같은 말인지 열어 보세요',
      detail: past ? `글에는 제${art}로 적혀 있어요. ${LAWS_AS_OF.replaceAll('-', '. ')}. 국가법령정보센터에서 본 조문 수예요.` : other ? '다른 나라 법이나 예전 법이면 그 법의 원문에서 찾아야 해요.' : '법 이름이 틀리면 「찾을 수 없습니다」가 떠요. 열리면 그 조문이 있는지, 내용이 글과 같은지 보세요.',
    })
  }
}

function papers(s, add, now) {
  for (const m of s.matchAll(/(?:https?:\/\/(?:dx\.)?doi\.org\/|doi\s*[:：]\s*)?(10\.\d{4,9}\/[^\s"'<>)\]，,]+[^\s"'<>)\]，,.;])/gi)) {
    add(m.index, m.index + m[0].length, { kind: 'open', type: '논문', title: '논문 주소가 열리는지 보세요', detail: '「DOI NOT FOUND」가 뜨면 없는 논문이에요. 열리면 제목과 지은이를 글과 맞춰 보세요.', links: [{ label: 'DOI 열기', url: `https://doi.org/${m[1]}` }] })
  }
  const en = "[A-Z][a-zA-Z'-]{1,30}", team = `(?:${en}(?:,\\s*${en}){0,8},?\\s*(?:&|and)\\s*${en}|${en}\\s+et al\\.?)`
  const ko = '[김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허유남심노하곽성차주우구민진지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모탁국][가-힣]{1,2}', koTeam = `(?:${ko}(?:\\s*(?:·|,|와|과)\\s*${ko}){0,8}\\s*(?:외|등)|${ko}\\s*[·]\\s*${ko}|${ko}(?:와|과)\\s*${ko})`
  const Y = '((?:19|20)\\d{2})[a-z]?'
  // (Kim et al., 2021) · Kim et al. (2021) · (Kim, 2021) · 김철수 외(2020) · (김철수, 2020)
  const re = new RegExp(`\\((${team}|${en}|${koTeam}|[김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허유남심노][가-힣]{2}),\\s*${Y}\\)|(?<![A-Za-z가-힣])(${team}|${koTeam})\\s*\\(${Y}\\)|(?<![A-Za-z] ?)(${en})\\s*\\(${Y}\\)(?=\\s*(?:에\\s*따르면|의\\s*연구|연구))`, 'g')
  for (const m of s.matchAll(re)) {
    const who = m[1] ?? m[3] ?? m[5], y = +(m[2] ?? m[4] ?? m[6]), k = /[가-힣]/.test(who), many = new RegExp(`^(?:${team}|${koTeam})$`).test(who)
    const q = `${who.replace(/\s*(?:외|등|et al\.?)$/, '')} ${y}`
    if (y > now.y && !/et al|외$/.test(who)) continue
    add(m.index, m.index + m[0].length, y > now.y
      ? { kind: 'bad', type: '논문', title: '아직 오지 않은 해의 글이에요', detail: `${y}년은 아직 오지 않았어요.`, links: [LINK.scholar(q)] }
      : { kind: 'open', type: '논문', title: '있는 글인지 찾아보세요', detail: '지은이와 해만으로는 있는 글인지 알 수 없어요. 제목까지 찾아 내용이 같은지 보세요.', links: k ? [LINK.riss(q), LINK.scholar(q)] : [LINK.scholar(q)] })
  }
}

function urls(s, add) {
  for (const m of s.matchAll(/https?:\/\/[^\s<>"'「」）\])]+[^\s<>"'「」）\]).,;:!?가-힣]/g)) {
    if (/doi\.org\/10\./.test(m[0])) continue
    let host; try { host = new URL(m[0]).hostname.replace(/^www\./, '') } catch { continue }
    if (/^(?:localhost|127\.|192\.168\.)/.test(host)) continue
    if (/^example\./.test(host) && /["'(=]/.test(s[m.index - 1] ?? '')) continue
    if (/^example\.(?:com|org|net)$/.test(host)) { add(m.index, m.index + m[0].length, { kind: 'open', type: '링크', title: '예시로만 쓰는 주소예요', detail: `${host}에는 실제 자료가 없어요.` }); continue }
    add(m.index, m.index + m[0].length, { kind: 'open', type: '링크', title: '링크가 열리는지 보세요', detail: '열리더라도 글에 적힌 내용이 그 안에 있는지 찾아보세요.', links: [{ label: host, url: m[0] }] })
  }
}

function quotes(s, add) {
  for (const m of s.matchAll(/[“"「]([^”"」\n]{12,200})[”"」]\s*(?:이?라고|라며|이?라는|고)\s*(?:[가-힣]+\s*){0,3}?(?:말했|말한|밝혔|밝힌|강조|설명했|전했|주장|지적|언급|평가|했다|했어|했습)/g)) {
    add(m.index, m.index + m[0].length, { kind: 'open', type: '인용', title: '실제로 한 말인지 찾아보세요', detail: '따옴표째 검색해서 처음 나온 기사나 문서를 열어 보세요.', links: [LINK.web(`"${cut(m[1], 60).replace('…', '')}"`)] })
  }
}

const VAGUE = /(?:(?:여러|많은|최근|다수의|한|일부)\s*)?(?:연구|조사|설문|보고서|통계|자료|전문가(?:들)?|학계|업계|외신|관계자)(?:\s*결과)?(?:에\s*따르면|에\s*의하면|에서는?|들?은|들?이)/
const ORG = /([가-힣A-Za-z]{2,20}(?:청|부|원|처|은행|연구소|연구원|협회|공단|공사|위원회|대학교|학회)|OECD|WHO|IMF|UN|갤럽|가트너|맥킨지|닐슨)(?:\s?\(\d{4}(?:년)?\))?(?:의|이|가|은|는)?\s*(?:\d{4}년\s*)?(?:[가-힣]{1,12}\s+){0,3}?(?:[가-힣]{0,6}\s?)(?:에\s*따르면|에\s*의하면|조사|통계|발표|보고서|자료)/
const FIGURE = new RegExp(`(?:${NUM})\\s*(?:%|퍼센트)|(?:${NUM})\\s?${U}\\s?(?:명|가구|건|대|톤)`)
// 통계처럼 말하는 문장만 묻는다. 「밝기를 50%로 낮추세요」 같은 말은 지나간다
const STAT = /응답(?!\s?(?:시간|속도|값|코드))|비율|비중|평균|시장|인구|점유율|성인|직장인|국민|가구|사람|환자|확률|위험|효과|이용자|사용자|소비자|기업|[가-힣]의\s*(?:약\s*)?\d[\d.,]*\s*(?:%|퍼센트)(?:가|는|이|은|를)/
// 표나 식이 있는 글에서 그 금액으로 셈한 비율
const OWN = /(?:비용|매출|예산|금액|수입|지출|총액|합계|경비|고객)(?:의|이|은|는)?\s*(?:약\s*)?\d[\d.,]*\s*(?:%|퍼센트)/
const NOT_STAT = /100\s*%(?:로|를|가)|(?:%|퍼센트)로\s*(?:두|놓|잡)|표준편차|정규분포|%\s*에서\s*(?:약\s*)?[\d.]+\s*%|%p?\s*(?:넘게|이상|이하|미만|초과)[^.]{0,20}(?:때|면)|[=×]|예를 들|예시|가정|만약|라면|주신|질문|확실|(?:하|으|주|추|이|리)?세요[.!]?\s*$|출처|자료\s*[:：]|https?:|\[\d+\]/
function claims(s, add) {
  // 직접 조사한 결과를 정리한 글, 표나 식으로 셈해 보인 글
  const survey = /\bn\s*=\s*\d|응답(?:자|\s*수)?\s*[:：]?\s*(?:총\s*)?\d[\d,]*\s*명|설문[^\n]{0,20}\d[\d,]*\s*명/i.test(s), worked = /^\s*\|.*\|\s*$/m.test(s) || /\d[^\n=]{0,40}[×÷+][^\n=]{0,40}=\s*(?:약\s*)?\d/.test(s)
  for (const m of s.matchAll(/[^\n.!?。]+(?:\.(?=\d)[^\n.!?。]*)*[.!?。]?/g)) {
    const t = m[0], end = m.index + t.trimEnd().length
    if (/^\s*\|/.test(t)) continue
    let vague = t.match(VAGUE)
    // 「설문은 10문항으로 만드세요」는 근거를 대는 말이 아니다
    if (vague && !/따르면|의하면/.test(vague[0]) && !/보여|보였|나타|밝혀|밝혔|밝히|입증|증명|확인됐|확인되|지적|경고|말합|말해요|말한|주장|추천|권장|권합|권해|강조|전망|예상|분석|발표|결론/.test(t.slice(vague.index + vague[0].length))) vague = null
    const org = t.match(ORG), fig = t.match(FIGURE)
    if (org && (fig || /따르면|의하면/.test(org[0]))) {
      const year = t.match(/\d{4}년/)?.[0] ?? '', word = t.replace(org[0], '').match(/[가-힣]{2,}(?:율|률|수|액|량|비중|비율|인구|소득|물가|매출)/)?.[0] ?? ''
      const p = m.index + org.index
      const gov = /통계|청$|부$/.test(org[1])
      add(p, end, { kind: 'open', type: '통계', title: `${org[1]} 원문을 찾아보세요`, detail: '숫자와 조사한 해, 조사 대상이 글과 같은지 보세요.', links: [...(gov && word ? [LINK.kosis(word)] : []), LINK.web([org[1], year, word].filter(Boolean).join(' '))] })
    } else if (vague) {
      const p = m.index + vague.index
      add(p, p + vague[0].length, { kind: 'ask', type: '근거', title: '누구의 말인지 적혀 있지 않아요', detail: '어느 기관이 언제 낸 자료인지 AI에게 되물어 보세요.' })
    } else if (fig && !survey && STAT.test(t) && !(worked && OWN.test(t)) && !NOT_STAT.test(t) && !/^\s*[(（]?\s*출처/.test(s.slice(end, end + 12))) {
      const p = m.index + fig.index
      add(p, p + fig[0].length, { kind: 'ask', type: '숫자', title: '어디서 나온 숫자인지 적혀 있지 않아요', detail: '내가 준 숫자가 아니라면 출처를 되물어 보세요.' })
    }
  }
}

// ---------- 내보내기 ----------
export const KIND = { bad: '틀린 곳', open: '열어 볼 곳', ask: '근거 없는 곳' }

/** AI 에게 되물을 글. skip: 확인을 마친 id */
export function askBack(items, skip = new Set()) {
  const left = items.filter((f) => !skip.has(f.id))
  if (!left.length) return ''
  const list = (k, head) => { const l = left.filter((f) => f.kind === k); return l.length ? `${head}\n${l.map((f, i) => `${i + 1}. 「${cut(f.text.replace(/\s+/g, ' '), 80)}」${k === 'bad' ? `: ${f.title}` : ''}`).join('\n')}` : '' }
  return ['방금 답에서 아래 부분을 다시 확인해 줘.',
    list('bad', '[틀린 것 같은 곳] 다시 계산하거나 확인해서 바로잡아 줘.'),
    list('open', '[원문이 필요한 곳] 직접 열어 볼 수 있는 원문 주소와, 근거가 되는 문장을 그대로 옮겨 줘.'),
    list('ask', '[근거가 없는 곳] 어느 기관이 언제 낸 자료인지 알려 줘.'),
    '찾지 못한 것은 지어내지 말고 「확인하지 못함」이라고 적어 줘.'].filter(Boolean).join('\n\n')
}
