// 화면. 글과 값은 이 파일의 변수에만 있고, 어디에도 저장하거나 적지 않는다
(() => {
  const $ = (id) => document.getElementById(id), { detect, label, pieces, mask, pick, restore, ASK, SAMPLE } = Mask, app = $('app'), root = document.documentElement
  const WIDE = matchMedia('(min-width: 1000px) and (min-height: 561px)'), SIDE = matchMedia('(min-width: 600px) and (max-width: 999px), (min-width: 600px) and (max-height: 560px)'), CALM = matchMedia('(prefers-reduced-motion: reduce)'), KINDS = ['이름', '기관', '주소', '번호', '가림'], bare = (tag) => tag.slice(1, -1)
  // text 글, items 붙은 테이프, dropped 사용자가 뗀 값과 그때의 테이프, issued 한 번이라도 복사해 나간 표시, last 마지막에 복사한 표시, undo 모두 떼기 전
  // copied 마지막에 복사한 글, sent 지금까지 내보낸 글, found 찾은 개수, seen 가린 곳을 화면으로 본 글. 테이프의 hand 는 손으로 붙이거나 고친 것
  const blank = () => ({ step: 1, text: '', items: [], dropped: new Map(), issued: new Map(), last: null, undo: null, sample: false, answer: null, at: 0, copied: null, sent: new Set(), found: 0, seen: '' })
  let S = blank()
  const say = (s) => { $('say').textContent = ''; setTimeout(() => { $('say').textContent = s }, 60) }, tell = (id, s) => { $(id).textContent = s; $(id).hidden = !s; if (s) say(s) }
  const show = (o) => { for (const k in o) $(k).hidden = !o[k] }

  /* ---------- 종이에 글과 테이프 그리기 ---------- */
  // 조각을 줄로 나눈다. at 은 원문에서의 자리
  const split = (list) => { const L = [[]]; let at = 0; for (const p of list) { if (p.tag || !p.t.includes('\n')) L[L.length - 1].push({ ...p, at }); else { let a = at; p.t.split('\n').forEach((s, i) => { if (i) { L.push([]); a++ } if (s) L[L.length - 1].push({ t: s, at: a }); a += s.length }) } at += p.t.length } return L }
  const sheets = { paper: { el: $('paper'), scroll: $('sheet'), lines: [], live: true }, paper2: { el: $('paper2'), scroll: $('sheet2'), lines: [], live: false } }
  const line = (toks, live) => { const d = document.createElement('div'); d.className = 'ln'; if (!toks.length) d.append(document.createElement('br')); d.toks = toks; d.spans = []
    toks.forEach((k, i) => { if (!k.tag && !(live && k.word)) { d.append(k.t); return } const s = document.createElement('span'); s.textContent = k.t; s.k = i; if (k.tag) s.className = 'on'; if (live) { s.setAttribute('role', 'button'); s.tabIndex = -1; if (k.tag) { s.setAttribute('aria-haspopup', 'dialog'); s.setAttribute('aria-label', `${bare(k.tag)} 테이프, 원래 값 ${k.t}`) } } d.append(s); d.spans.push(s) }); return d }
  const need = (name) => [...name].reduce((w, c) => w + (/\d/.test(c) ? 8.6 : 13), 9)
  // 줄마다 글자 자리를 재서 테이프를 만든다. 재기를 몰아서 하고 쓰기는 뒤에 한다
  const lay = (lines) => { const tagged = lines.flatMap((d) => d.spans.filter((s) => s.className === 'on').map((s) => ({ d, s, k: d.toks[s.k] }))); if (!tagged.length) return
    tagged.map((o) => { o.s.style.paddingInline = ''; return o }).map((o) => { const r = o.s.getClientRects(); return [o.s, r.length === 1 ? need(bare(o.k.tag)) - r[0].width - 5 : 0] }).forEach(([s, gap]) => { if (gap > 0) s.style.paddingInline = gap / 2 + 'px' })
    const at = new Map(); for (const o of tagged) { if (!at.has(o.d)) at.set(o.d, o.d.getBoundingClientRect()); o.r = [...o.s.getClientRects()].filter((r) => r.width > 2) }
    for (const { d, s, k, r } of tagged) { if (!r.length) continue; const o = at.get(d), name = bare(k.tag), before = d.toks[s.k - 1], after = d.toks[s.k + 1], gl = before && !/\s$/.test(before.t) ? 1 : 4, gr = after && !/^\s/.test(after.t) ? 1 : 4, fit = need(name) - 6, best = r[0].width >= fit ? 0 : r.reduce((b, c, i) => c.width > r[b].width ? i : b, 0)
      s.tapes = r.map((c, i) => { const a = i ? 4 : gl, b = i < r.length - 1 ? 4 : gr, e = Tape.piece({ x: c.left - o.left - a, y: c.top - o.top + c.height / 2, w: c.width + a + b, h: 27, key: k.tag + k.at + i, name: i === best ? name : '' }); d.append(e); return e }) } }
  const bareLine = (d) => d.querySelectorAll('.tape').forEach((e) => e.remove())
  const seen = (host, e) => { const a = host.scroll.getBoundingClientRect(), b = e.getBoundingClientRect(); return b.bottom > a.top && b.top < a.bottom }
  // 보이는 것만 차례로 움직인다
  const each = (host, tapes, move, first = 0) => { const v = tapes.filter((e) => seen(host, e)), gap = Math.min(70, 700 / (v.length || 1)); return Promise.all(v.map((e, i) => move(e, first + i * gap))) }
  // 바뀐 줄만 다시 만든다. 뗀 테이프는 새 줄로 옮겨 벗겨지는 모습을 보인다
  const draw = (host, list) => { const key = (t) => (t.tag || '') + '\u0000' + t.t, old = host.lines, now = split(list), fresh = [], tapes = [], gone = []
    host.lines = now.map((toks, n) => { const o = old[n]; if (o && o.toks.length === toks.length && o.toks.every((t, i) => key(t) === key(toks[i]))) { o.toks = toks; return o } const d = line(toks, host.live); fresh.push([d, o]); return d })
    if (!old.length || old.length !== now.length) host.el.replaceChildren(...host.lines); else for (const [d, o] of fresh) o.replaceWith(d)
    host.lines.forEach((d, n) => { d.n = n }); lay(fresh.map(([d]) => d))
    for (const [d, o] of fresh) { const was = new Map(); if (o) for (const s of o.spans) if (s.tapes) was.set(o.toks[s.k].tag + o.toks[s.k].t + o.toks[s.k].at, s.tapes); for (const s of d.spans) if (s.tapes) { const k = d.toks[s.k], id = k.tag + k.t + k.at; if (was.has(id)) was.delete(id); else tapes.push(...s.tapes) } const again = new Set(d.toks.filter((k) => k.tag).map((k) => k.at)); for (const s of o ? o.spans : []) { const k = o.toks[s.k]; if (s.tapes && was.has(k.tag + k.t + k.at) && !again.has(k.at)) for (const e of s.tapes) { d.append(e); gone.push(e) } } }
    if (CALM.matches) { gone.forEach((e) => e.remove()); return } const v = new Set(gone.filter((e) => seen(host, e))); gone.forEach((e) => v.has(e) || e.remove()); each(host, [...v], Tape.peel); each(host, tapes, Tape.stick, old.length ? 0 : 160) }
  const wipe = (host) => { host.lines = []; host.el.replaceChildren() }

  /* ---------- 테이프 붙이고 떼기 ---------- */
  const list = () => pieces(S.text, S.items), covers = (items, at, end) => { let i = 0; for (const p of pieces(S.text, items)) { const e = i + p.t.length; if (p.tag && i <= at && e >= end) return true; if (i > at) break; i = e } return false }
  // 다음 번호: 붙어 있는 것, 이미 복사해 나간 것, 글에 원래 있던 것은 건너뛴다
  const inText = (tag) => { const m = tag.match(/^\[(.+?)(\d+)\]$/); return Mask.taken(S.text, m[1], +m[2]) }
  const tagFor = (value, kind, items = S.items) => { for (const o of S.issued.values()) if (o.value === value && o.kind === kind && !items.some((x) => x.tag === o.tag) && !inText(o.tag)) return o.tag; for (let n = 1; ; n++) { const tag = `[${kind}${n}]`; if (!S.issued.has(tag) && !items.some((x) => x.tag === tag) && !Mask.taken(S.text, kind, n)) return tag } }
  const span = (at) => { for (const d of sheets.paper.lines) for (const s of d.spans) { const k = d.toks[s.k]; if (at < k.at + k.t.length) return s } return sheets.paper.lines.flatMap((d) => d.spans).pop() }
  let roving = null; const rove = (s, focus) => { if (roving) roving.tabIndex = -1; roving = s; if (s) { s.tabIndex = 0; S.at = tok(s).at; if (focus) s.focus({ preventScroll: false }) } }, tok = (s) => s.closest('.ln').toks[s.k]
  const paint = (focus) => { const p = list(); draw(sheets.paper, p); rove(span(S.at), focus); count(p); if (S.answer !== null) result(false); else answers() }
  // 종류별 곳 수는 한 줄. 자리가 모자라면 뒤엣것부터 「그 밖」으로 모은다
  const count = (p) => { const by = new Map(); let n = 0; for (const x of p) if (x.tag) { n++; by.set(x.kind, (by.get(x.kind) || 0) + 1) } const c = $('count'), all = [...by].sort((a, b) => b[1] - a[1]), put = (k, v) => { const s = document.createElement('span'); s.textContent = `${k} ${v}`; c.append(' ', s) }
    if (n) for (let m = all.length; m >= 0; m--) { c.replaceChildren(); const b = document.createElement('b'); b.textContent = n + '곳 가림'; c.append(b); all.slice(0, m).forEach(([k, v]) => put(k, v)); if (m && m < all.length) put('그 밖', all.slice(m).reduce((a, x) => a + x[1], 0)); if (c.scrollWidth <= c.clientWidth) break }
    else c.textContent = S.found || S.undo || S.dropped.size ? '테이프를 모두 뗐어요' : '찾은 개인정보가 없어요. 가릴 말을 눌러 주세요'; c.classList.toggle('none', !n)
    $('copy').disabled = !n; $('all').hidden = !n && !S.undo; $('all').textContent = n ? '모두 떼기' : '되돌리기'; return n }
  const near = (s) => { const d = s.closest('.ln'), k = d.toks[s.k - 1]; return k && k.tag ? d.spans.find((x) => x.k === s.k - 1) : null }
  const add = (s) => { const k = tok(s), v = pick(k.t); let items = null
    // 뗐던 말이면 그때 종류와 번호로 다시 붙인다
    const back = [...S.dropped.values()].filter((o) => { const i = S.text.lastIndexOf(o.value, k.at + k.t.length - 1); return i >= 0 && i + o.value.length > k.at && (o.value === v.value || o.value.length > k.t.length || o.value === k.t) }).sort((a, b) => b.value.length - a.value.length).find((o) => { const t = [...S.items, o]; return covers(t, k.at, k.at + Math.min(k.t.length, o.value.length)) })
    if (back) items = [...S.items, S.items.some((x) => x.tag === back.tag) || S.issued.has(back.tag) && S.issued.get(back.tag).value !== back.value || inText(back.tag) ? { ...back, hand: true, tag: tagFor(back.value, back.kind) } : { ...back, hand: true }]
    const run = () => { const a = S.text.slice(0, k.at).match(/\S*$/)[0].length, b = S.text.slice(k.at).match(/^\S*/)[0]; return S.text.slice(k.at - a, k.at) + b }
    if (!items && v.value) { const at = k.at + k.t.indexOf(v.value), t = [...S.items, { ...v, first: v.kind, hand: true, tag: tagFor(v.value, v.kind) }]; if (covers(t, at, at + v.value.length)) items = t }
    if (!items && near(s)) return open(near(s)) // 테이프에 붙은 조사
    if (!items) { const w = run(), t = [...S.items, { value: w, kind: '가림', first: '가림', hand: true, tag: tagFor(w, '가림') }]; if (!covers(t, k.at, k.at + k.t.length)) return say('이 말은 가릴 수 없어요'); items = t }
    S.items = items; const o = items[items.length - 1]; S.dropped.delete(o.value); S.undo = null; S.at = k.at; paint(true); say(`${o.value}, ${bare(o.tag)} 테이프로 ${places(o.tag)}곳 가림`) }
  const places = (tag) => list().filter((p) => p.tag === tag).length

  /* ---------- 테이프 판 ---------- */
  const pop = $('pop'); let P = null // {tag, at}
  const held = () => S.items.find((o) => o.tag === P.tag), here = () => span(P.at)
  const open = (s, focus = true) => { const k = tok(s); P = { tag: k.tag, at: k.at }; const o = held(), n = places(o.tag); $('val').textContent = o.value; $('same').textContent = n > 1 ? `${bare(o.tag)}, 같은 말 ${n}곳` : bare(o.tag); pop.setAttribute('aria-label', bare(o.tag) + ' 테이프')
    $('kinds').replaceChildren(...[...new Set([o.first, ...KINDS])].map((kind) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = kind; b.setAttribute('aria-pressed', kind === o.kind); return b })); $('prev').disabled = !wider(-1); $('next').disabled = !wider(1); pop.hidden = false; place(); rove(s); s.dataset.now = ''; if (focus) $('val').focus({ preventScroll: true }) }
  const place = () => { if (!P) return; const s = here(), h = $('sheet').getBoundingClientRect(), side = SIDE.matches && $('hide').querySelector('.tools').getBoundingClientRect(), r = [...s.getClientRects()], a = r[0], z = r[r.length - 1]; if (!a || z.bottom < h.top || a.top > h.bottom) return close(); const H = pop.offsetHeight, W = pop.offsetWidth, V = app.clientHeight, y = z.bottom + 6 + H < V - 8 ? z.bottom + 6 : a.top - 6 - H > 8 ? a.top - 6 - H : Math.max(8, V - 8 - H); if (side) { pop.style.top = Math.max(h.top + 8, Math.min(a.top - 14, V - 8 - H)) + 'px'; pop.style.left = side.left + (side.width - W) / 2 + 'px'; return } pop.style.top = y + 'px'; pop.style.left = Math.max(12, Math.min(app.clientWidth - W - 12, (r.length > 1 ? h.left + h.width / 2 : (a.left + a.right) / 2) - W / 2)) + 'px' }
  const close = (focus) => { if (!P) return; const s = here(); P = null; pop.hidden = true; $('paper').querySelectorAll('[data-now]').forEach((e) => delete e.dataset.now); if (focus) rove(s, true) }
  // 옆말까지 넓힌 값. 이미 가린 말에 걸치면 그 끝까지 넓혀 일부만 드러나는 일이 없게 한다
  const wider = (dir) => { const T = S.text, o = held(); let a = P.at, b = a + o.value.length; const tagged = []; let i = 0; for (const p of list()) { if (p.tag) tagged.push([i, i + p.t.length]); i += p.t.length }
    if (dir > 0) { const rest = T.slice(b, b + 300); let m = rest.match(/^([^\p{L}\p{N}\n]*)([\p{L}\p{N}]\S*)/u); if (m && !m[1] && pick(o.value + m[2]).value === o.value) m = rest.match(/^(\S+[^\p{L}\p{N}\n]+)([\p{L}\p{N}]\S*)/u); const v = m && pick(m[2]).value; if (!v) return null; b += m[1].length + m[2].indexOf(v) + v.length } else { const m = T.slice(Math.max(0, a - 300), a).match(/[\p{L}\p{N}]\S*[^\p{L}\p{N}\n]*$/u); if (!m) return null; a -= m[0].length }
    for (const [x, y] of tagged) { if (x < b && y > b) b = y; if (x < a && y > a) a = x } return { a, b, value: T.slice(a, b) } }
  const widen = (dir) => { const w = wider(dir), o = held(); if (!w) return; const rest = S.items.filter((x) => x !== o && x.value !== w.value), base = { value: w.value, kind: o.kind, first: o.first, hand: true }, keep = [...rest, o, { ...base, tag: tagFor(w.value, o.kind) }], used = pieces(S.text, keep).some((p) => p.tag === o.tag), out = S.issued.has(o.tag)
    const items = used ? keep : [...rest, { ...base, tag: out ? tagFor(w.value, o.kind) : o.tag }]; if (!covers(items, w.a, w.b)) return say('더 넓힐 수 없어요'); S.items = items; S.undo = null; S.at = w.a; paint(); open(span(w.a), false); say(`${w.value}까지 가림`) }
  const drop = () => { const o = held(), at = P.at; close(); S.items = S.items.filter((x) => x !== o); S.dropped.set(o.value, o); S.undo = null; S.at = at; paint(true); say(`${o.value} 테이프를 뗐어요`) }
  const rekind = (kind) => { const o = held(); if (o.kind === kind) return; const rest = S.items.filter((x) => x !== o); S.items = S.items.map((x) => x === o ? { ...o, kind, hand: true, tag: tagFor(o.value, kind, rest) } : x); S.undo = null; const at = P.at; paint(); open(span(at), false); [...$('kinds').children].find((b) => b.textContent === kind).focus(); say(`${bare(held().tag)}로 바꿈`) }
  $('off').onclick = drop; $('prev').onclick = () => { widen(-1); refocus('prev') }; $('next').onclick = () => { widen(1); refocus('next') }; const refocus = (id) => { if (P) ($(id).disabled ? $('val') : $(id)).focus() }
  $('kinds').onclick = (e) => { const b = e.target.closest('button'); if (b) rekind(b.textContent) }
  document.addEventListener('pointerdown', (e) => { if (P && !pop.contains(e.target) && !(e.target.closest && e.target.closest('#paper .on'))) close() })
  pop.onkeydown = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(true) } if (e.key === 'Tab') { const f = [...pop.querySelectorAll('button:not(:disabled)')], a = document.activeElement; if (e.shiftKey ? a === f[0] || a === $('val') : a === f[f.length - 1]) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus() } } }
  $('sheet').addEventListener('scroll', () => P && requestAnimationFrame(place), { passive: true })

  /* ---------- 종이 누르기와 자판 ---------- */
  const hit = (s) => { const k = tok(s); if (k.tag) { if (P && P.at === k.at) return close(true); close(); open(s) } else { close(); add(s) } }
  $('paper').onclick = (e) => { const s = e.target.closest('[role=button]'); if (s) hit(s) }
  $('paper').onkeydown = (e) => { const s = e.target.closest('[role=button]'); if (!s || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return hit(s) }
    const L = sheets.paper.lines, d = s.closest('.ln'), i = d.spans.indexOf(s), all = () => L.flatMap((x) => x.spans); let to = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const g = e.key === 'ArrowRight' ? 1 : -1; to = d.spans[i + g]; for (let n = d.n + g; !to && L[n]; n += g) to = L[n].spans[g > 0 ? 0 : L[n].spans.length - 1] }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const g = e.key === 'ArrowDown' ? 1 : -1, r = s.getClientRects()[0], y = r.top; let best = 1e9, row = null; const see = (x) => { for (const q of x.getClientRects()) { const dy = (q.top - y) * g; if (dy < 8) continue; const v = Math.round(dy / 8) * 1e4 + Math.abs(q.left - r.left); if (v < best) { best = v; row = x } } }; for (let n = d.n; L[n] && !(row && n !== d.n && Math.abs(n - d.n) > 1); n += g) { L[n].spans.forEach(see); if (row && n !== d.n) break } to = row }
    else if (e.key === 'Home') to = all()[0]; else if (e.key === 'End') to = all().pop(); else return; e.preventDefault(); if (to) rove(to, true) }
  $('paper').addEventListener('copy', (e) => { e.preventDefault(); const t = mask(S.text, S.items), used = issue(t); e.clipboardData.setData('text/plain', t); if (used.length) { copied(t, used, true); fields(); answers(); say('가린 글을 복사했어요') } })
  $('all').onclick = () => { close(); if (S.items.length && list().some((p) => p.tag)) { S.undo = { items: S.items, dropped: new Map(S.dropped) }; for (const o of S.items) S.dropped.set(o.value, o); S.items = []; paint(); say('테이프를 모두 뗐어요') } else if (S.undo) { S.items = S.undo.items; S.dropped = S.undo.dropped; S.undo = null; paint(); say('테이프를 다시 붙였어요') } }

  /* ---------- 단계 ---------- */
  const guard = (e) => { e.preventDefault(); e.returnValue = '' }; let guarded = false
  const watch = () => { const on = !!($('src').value || S.text || $('ans').value); if (on !== guarded) { guarded = on; (on ? addEventListener : removeEventListener)('beforeunload', guard) } $('fresh').hidden = !on }
  const fields = () => { const has = !!$('src').value.trim(); show({ paste: !has, sample: !has, cover: has }); $('to2').disabled = !has; $('to3').disabled = !(has && (S.last || WIDE.matches && S.step > 1)); watch() }
  const answers = () => { const has = !!$('ans').value.trim(), done = S.answer !== null; show({ ans: !done, sheet2: done, copy2: done, other: done, facts: done, paste2: !done && !has, undo2: !done && has, sample2: !done && !has && S.sample }); const late = stale(), check = late && S.seen !== S.text; app.classList.toggle('stale', late)
    show({ guide: !done && !!S.last && !late, warn: !done && !!S.last, recopy: !done && late && !WIDE.matches }); $('recopy').textContent = check ? '가린 곳 보기' : '가린 글 다시 복사'; $('recopy').disabled = !check && $('copy').disabled; $('copy').textContent = late ? '가린 글 다시 복사' : '가린 글 복사'
    $('sent').textContent = done ? facts.title : check ? '글이 바뀌었어요. 가린 곳을 다시 봐 주세요' : late ? '고친 뒤 아직 복사하지 않았어요' : S.last ? '가린 글을 복사했어요' : '가린 글을 복사해 AI에 붙여 넣고, 받은 답을 여기로 가져오세요.'; watch() }
  const go = (n, focus = true) => { close(); if (n > 1) take(); S.step = n; app.dataset.step = n; const w = WIDE.matches; show({ put: n === 1, hide: n === 2 || w && n === 3, back: n === 3 || w && n === 2 }); for (const i of [1, 2, 3]) i === n ? $('to' + i).setAttribute('aria-current', 'step') : $('to' + i).removeAttribute('aria-current'); fields(); answers(); if (n > 1 && !$('hide').hidden) { S.seen = S.text; fit(); paint() } if (n === 3 && S.answer !== null) result(false); if (n === 1) hero(false); if (focus) (n === 1 ? $('to1') : n === 2 ? roving || $('to2') : S.answer !== null ? $('paper2') : $('sent')).focus({ preventScroll: true }) }
  // 입력칸의 글을 받아 찾는다. 글이 바뀌면 뗀 기억을 비우고 전부 다시 찾는다. 손으로 붙인 말과 이미 준 번호는 남긴다
  const take = () => { const t = $('src').value; if (t === S.text) return; S.text = t; S.undo = null; S.dropped = new Map(); S.sample = t === SAMPLE.text; wipe(sheets.paper); roving = null; S.at = 0
    const found = detect(t), keep = S.items.filter((o) => t.includes(o.value) && (o.hand || found.some((f) => f.value === o.value))); S.found = found.length
    if (!keep.length && !S.issued.size) { S.items = label(t, found).map((o) => ({ ...o, first: o.kind })); return }
    S.items = keep; for (const o of keep) if (inText(o.tag)) o.tag = tagFor(o.value, o.kind); for (const o of found) if (!S.items.some((x) => x.value === o.value)) S.items.push({ ...o, first: o.kind, tag: tagFor(o.value, o.kind) }) }
  const PASTE = '입력칸을 길게 눌러 붙여 넣어 주세요'
  const read = async (box, t) => { let s; try { s = await navigator.clipboard.readText() } catch { box.focus(); return tell(t, PASTE) } if (!s.trim()) { box.focus(); return tell(t, '복사해 둔 글이 없어요') } tell(t, ''); box.value = s; box.scrollTop = 0; return true }
  $('src').oninput = () => { tell('tell1', ''); fields() }
  $('paste').onclick = async () => { if (await read($('src'), 'tell1')) { fields(); $('cover').focus({ preventScroll: true }); say('글을 넣었어요') } }
  $('sample').onclick = () => { $('src').value = SAMPLE.text; tell('tell1', ''); fields(); $('src').scrollTop = 0; $('cover').focus({ preventScroll: true }); say('예시 글을 넣었어요') }
  $('cover').onclick = () => { go(2); const n = list().filter((p) => p.tag).length; say(n ? `${n}곳을 가렸어요` : $('count').textContent) }
  for (const i of [1, 2, 3]) $('to' + i).onclick = () => { if (S.step !== i) go(i) }

  /* ---------- 복사 ---------- */
  const ask = () => $('ask').checked ? '\n\n' + ASK : ''
  // 밖으로 나간 표시는 그 자리에서 굳힌다. 복사가 끝났는지 몰라도 번호를 다른 값에 주지 않는다
  const issue = (t) => { const used = S.items.filter((o) => t.includes(o.tag)); for (const o of used) S.issued.set(o.tag, { value: o.value, kind: o.kind, tag: o.tag }); S.sent.add(same(t)); return used }
  const copied = (t, used, plain) => { S.copied = { t, plain }; S.last = new Set(used.map((o) => o.tag)) }, same = (t) => t.replace(/\r/g, '').trim()
  // 마지막에 복사한 글이 지금 가린 글과 다른가
  const stale = () => !!S.last && S.copied.t !== mask(S.text, S.items) + (S.copied.plain ? '' : ask())
  $('ask').onchange = () => answers()
  let after = null; const hand = $('hand')
  const put = async (text, done) => { try { await navigator.clipboard.writeText(text) } catch { after = done; $('handv').value = text; hand.showModal(); $('handv').focus(); $('handv').select(); $('handv').setSelectionRange(0, text.length); return } done() }
  const shut = () => { $('handv').value = ''; hand.close() }
  $('handok').onclick = () => { shut(); const f = after; after = null; f && f() }; $('handno').onclick = shut; hand.addEventListener('close', () => { $('handv').value = '' })
  const send = () => { close(); const t = mask(S.text, S.items) + ask(), used = issue(t); put(t, () => { copied(t, used); if (S.answer !== null) { S.answer = null; $('ans').value = ''; wipe(sheets.paper2) } tell('tell3', ''); go(3); say(['sent', 'guide', 'warn'].map((id) => $(id).textContent).join('. ')) }) }
  $('copy').onclick = send; $('recopy').onclick = () => S.seen !== S.text ? go(2) : send()
  $('askline').textContent = ASK.slice(1, -1)
  const flash = (b, s) => { const was = b.dataset.was || (b.dataset.was = b.textContent); b.textContent = s; clearTimeout(b.wait); b.wait = setTimeout(() => { b.textContent = was }, 1800); say(s) }
  $('copy2').onclick = () => put(restored().text, () => flash($('copy2'), '복사했어요'))

  /* ---------- 되돌리기 ---------- */
  // 복사해 나간 표시가 먼저, 아직 안 나간 표시는 그 뒤
  const restored = () => restore(S.answer, [...S.issued.values(), ...S.items.filter((o) => !S.issued.has(o.tag))])
  const facts = { title: '' }, some = (a) => a.slice(0, 5).map(bare).join(', ') + (a.length > 5 ? ` 외 ${a.length - 5}개` : '')
  const result = (move) => { const r = restored(), host = sheets.paper2, list = split(r.pieces), n = r.pieces.filter((p) => p.tag).length, left = r.unused.filter((t) => S.last ? S.last.has(t) : true); facts.title = n ? `${n}곳을 원래 값으로 되돌렸어요` : '답에서 되돌릴 표시를 찾지 못했어요'
    const box = $('facts'), row = (s) => { const p = document.createElement('p'); p.textContent = s; box.append(p) }; box.replaceChildren(); if (r.unknown.length) row(`짝이 없는 표시 ${r.unknown.length}개는 그대로 뒀어요: ${some(r.unknown)}`); if (left.length) row(`답에 나오지 않은 표시 ${left.length}개: ${some(left)}`); answers(); box.hidden = !box.childElementCount
    const lines = list.map((t) => line(t, false)); host.lines = lines; host.el.replaceChildren(...lines); const was = lines.flatMap((d) => d.spans); if (!move || CALM.matches) { was.forEach((s) => { s.className = 'was' }); return n }
    lay(lines); host.scroll.scrollTop = 0; const bySpan = was.filter((s) => s.tapes), v = bySpan.filter((s) => s.tapes.some((e) => seen(host, e))); for (const s of bySpan) if (!v.includes(s)) { s.tapes.forEach((e) => e.remove()); s.className = 'was' } was.forEach((s) => { if (!s.tapes) s.className = 'was' })
    const gap = Math.min(130, 900 / (v.length || 1)); v.forEach((s, i) => { s.className = 'was'; s.tapes.forEach((e) => Tape.peel(e, 450 + i * gap)) }); return n }
  const turn = () => { const t = $('ans').value; if (!t.trim()) return; if (S.sent.has(same(t))) { $('ans').value = ''; answers(); return tell('tell3', '방금 복사한 글이에요. AI가 준 답을 붙여 넣어 주세요') } S.answer = t; $('ans').blur(); tell('tell3', ''); show({ ans: false, sheet2: true }); result(true); $('sheet2').scrollTop = 0; $('paper2').focus({ preventScroll: true }); say([facts.title, ...[...$('facts').children].map((p) => p.textContent)].join('. ')) }
  $('ans').oninput = () => { tell('tell3', ''); answers() }; $('ans').addEventListener('paste', () => setTimeout(turn)); $('undo2').onclick = turn
  $('paste2').onclick = async () => { if (await read($('ans'), 'tell3')) turn() }
  $('sample2').onclick = () => { $('ans').value = SAMPLE.answer; turn() }
  $('other').onclick = () => { S.answer = null; $('ans').value = ''; wipe(sheets.paper2); $('facts').hidden = true; answers(); $('ans').focus() }

  /* ---------- 새 글 ---------- */
  $('fresh').onclick = () => { close(); $('wipe').showModal(); $('wipeno').focus() }; $('wipeno').onclick = () => $('wipe').close()
  $('wipeok').onclick = () => { $('wipe').close(); S = blank(); P = null; roving = null; after = null; for (const id of ['src', 'ans', 'handv']) $(id).value = ''; for (const id of ['val', 'same', 'facts', 'count', 'say']) $(id).textContent = ''; tell('tell1', ''); tell('tell3', ''); wipe(sheets.paper); wipe(sheets.paper2); go(1); say('모두 지웠어요') }

  /* ---------- 화면 크기 ---------- */
  // 자판이 올라오면 보이는 높이에 맞춰 단추가 자판 위에 남는다
  const vv = window.visualViewport; let full = innerHeight, wide = innerWidth
  const fit = () => { if (innerWidth !== wide) { wide = innerWidth; full = innerHeight } full = Math.max(full, innerHeight); const h = vv && vv.scale < 1.05 ? vv.height : innerHeight; root.style.setProperty('--vh', Math.round(h) + 'px'); root.classList.toggle('kb', h < full * .78 && /^(src|ans)$/.test(document.activeElement.id)); if (scrollY) scrollTo(0, 0); if (P) place() }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit) } addEventListener('resize', fit); for (const id of ['src', 'ans']) { $(id).addEventListener('focus', () => setTimeout(fit, 60)); $(id).addEventListener('blur', () => setTimeout(fit, 60)) } fit()
  WIDE.addEventListener('change', () => go(S.step, false))
  for (const h of Object.values(sheets)) { let w = 0; new ResizeObserver((e) => { const n = Math.round(e[0].contentRect.width); if (!n || n === w) return; const first = !w; w = n; if (first) return; h.lines.forEach(bareLine); const L = h.lines.filter((d) => d.spans.some((s) => s.className === 'on')); lay(L); if (h.live) count(list()); if (P) place() }).observe(h.el) }

  /* ---------- 제목의 테이프 ---------- */
  const hero = (move) => { const h = $('title'), s = $('hero'), a = h.getBoundingClientRect(), b = s.getBoundingClientRect(); if (!b.width) return; h.querySelectorAll('.tape').forEach((e) => e.remove()); const f = parseFloat(getComputedStyle(h).fontSize), e = Tape.piece({ x: b.left - a.left - f * .2, y: b.top - a.top + b.height / 2 + f * .02, w: b.width + f * .3, h: Math.round(f * 1.22), key: 'title', name: '' }); h.append(e); if (move && !CALM.matches) Tape.stick(e, 250) }
  let heroW = 0; document.fonts.ready.then(() => { hero(true); new ResizeObserver(() => { if (innerWidth !== heroW) { if (heroW) hero(false); heroW = innerWidth } }).observe($('title')) })
  fields(); answers()
})()
