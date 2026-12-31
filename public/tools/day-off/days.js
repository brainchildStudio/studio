// 2027년 날짜, 쉬는 날, 이어 쉬는 구간, 알아서 놓기, 달력 파일. 화면은 여기서 숫자와 말을 가져다 쓴다
(() => {
  const DAY = 864e5, T0 = Date.UTC(2027, 0, 1), LAST = 366 // 2027-01-01 부터 2028-01-02 까지
  // 2027년 월력요항(우주항공청 2026-06-29 발표, 언론 인용)과 맞춘 것. 주5일 기준 쉬는 날 119일
  const HOLIDAY = { '01-01': '새해 첫날', '02-06': '설 연휴', '02-07': '설날', '02-08': '설 연휴', '02-09': '설 대체공휴일', '03-01': '삼일절', '05-01': '노동절', '05-03': '노동절 대체공휴일', '05-05': '어린이날', '05-13': '부처님 오신 날', '06-06': '현충일', '07-17': '제헌절', '07-19': '제헌절 대체공휴일', '08-15': '광복절', '08-16': '광복절 대체공휴일', '09-14': '추석 연휴', '09-15': '추석', '09-16': '추석 연휴', '10-03': '개천절', '10-04': '개천절 대체공휴일', '10-09': '한글날', '10-11': '한글날 대체공휴일', '12-25': '성탄절', '12-27': '성탄절 대체공휴일' }
  const WEEK = '일월화수목금토', DAYS = Array.from({ length: LAST + 1 }, (_, i) => { const d = new Date(T0 + i * DAY), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate(), w = d.getUTCDay(), key = String(m).padStart(2, '0') + '-' + String(day).padStart(2, '0'), name = y === 2027 ? HOLIDAY[key] || '' : key === '01-01' ? '새해 첫날' : ''; return { i, y, m, day, w, week: WEEK[w], name, off: w === 0 || w === 6 || !!name } })
  const at = (m, day) => (Date.UTC(2027, m - 1, day) - T0) / DAY
  const can = (i) => i >= 0 && i <= LAST && DAYS[i].y === 2027 && !DAYS[i].off // 연차를 놓을 수 있는 날
  // 이어 쉬는 구간. leave 는 연차 놓은 날 번호의 Set
  const runs = (leave) => { const out = []; let a = -1; for (let i = 0; i <= LAST + 1; i++) { const on = i <= LAST && (DAYS[i].off || leave.has(i)); if (on && a < 0) a = i; if (!on && a >= 0) { let used = 0; for (let k = a; k < i; k++) if (leave.has(k)) used++; out.push({ from: a, to: i - 1, len: i - a, used }); a = -1 } } return out }
  const runAt = (leave, i) => runs(leave).find((r) => i >= r.from && i <= r.to) || null
  const breaks = (leave) => runs(leave).filter((r) => r.used) // 내 연차로 만든 연휴
  // 알아서 놓기: 연차 덕에 더 이어진 날이 가장 많게. 한 번에 16일까지
  const best = (n) => { n = Math.max(0, Math.min(25, n | 0)); const N = LAST + 3, dp = Array.from({ length: N + 1 }, () => new Float64Array(n + 1)), pick = Array.from({ length: N + 1 }, () => Array(n + 1).fill(null))
    for (let s = N - 1; s >= 0; s--) { for (let b = 0; b <= n; b++) dp[s][b] = dp[s + 1][b]; if (s > LAST || s && DAYS[s - 1].off) continue
      let cost = 0, own = 0, nat = 0; for (let e = s; e <= LAST && e < s + 16; e++) { if (DAYS[e].off) { nat = Math.max(nat, ++own) } else { own = 0; if (!can(e)) break; cost++ } if (cost > n) break; if (!cost || e < LAST && DAYS[e + 1].off) continue
        const len = e - s + 1, gain = len - nat + len * .001; for (let b = cost; b <= n; b++) { const v = gain + dp[Math.min(N, e + 2)][b - cost]; if (v > dp[s][b] + 1e-9) { dp[s][b] = v; pick[s][b] = [e, cost] } } } }
    const set = new Set(); let s = 0, b = n; while (s < N) { const p = pick[s][b]; if (!p) { s++; continue } for (let k = s; k <= p[0]; k++) if (!DAYS[k].off) set.add(k); b -= p[1]; s = p[0] + 2 } return set }
  // 들를 곳: 화면이 멈추는 자리. from~to 가 한 화면에 들어온다
  const STOPS = [['새해', 1, 1, 1, 10], ['설날', 2, 6, 2, 14], ['삼일절', 2, 27, 3, 7], ['오월 첫 주', 5, 1, 5, 9], ['부처님 오신 날', 5, 8, 5, 16], ['제헌절', 7, 17, 7, 25], ['광복절', 8, 14, 8, 22], ['추석', 9, 11, 9, 19], ['시월', 10, 2, 10, 11], ['연말', 12, 25, 0, 0]].map(([name, a, b, c, d]) => ({ name, from: at(a, b), to: c ? at(c, d) : LAST }))
  const date = (i) => `${DAYS[i].m}월 ${DAYS[i].day}일`, short = (i) => `${DAYS[i].m}.${DAYS[i].day}`, one = (i) => `${short(i)}(${DAYS[i].week})`, span = (r) => r.from === r.to ? one(r.from) : `${one(r.from)}~${one(r.to)}`
  const sum = (leave) => { const b = breaks(leave); return { used: leave.size, breaks: b, days: b.reduce((s, r) => s + r.len, 0), longest: runs(leave).reduce((m, r) => Math.max(m, r.len), 0) } } // longest 는 연차가 없는 연휴까지 본다
  // 달력 파일(.ics). 이어진 연차는 한 일정으로 묶는다
  const ymd = (i) => new Date(T0 + i * DAY).toISOString().slice(0, 10).replace(/-/g, '')
  const ics = (leave, stamp = new Date()) => { const L = [...leave].sort((a, b) => a - b), G = []; for (const i of L) { const g = G[G.length - 1]; if (g && g[1] === i - 1) g[1] = i; else G.push([i, i]) } const now = stamp.toISOString().replace(/[-:]|\.\d+/g, ''); return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BrainChild Studio//day-off//KO', 'CALSCALE:GREGORIAN', ...G.flatMap(([a, b]) => ['BEGIN:VEVENT', `UID:dayoff-${ymd(a)}@brainchild.studio`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${ymd(a)}`, `DTEND;VALUE=DATE:${ymd(b + 1)}`, 'SUMMARY:연차', 'TRANSP:OPAQUE', 'END:VEVENT']), 'END:VCALENDAR', ''].join('\r\n') }
  const NOTE = ['2027년 관공서 공휴일과 주5일 근무를 기준으로 했어요. 날짜는 우주항공청 월력요항을 다룬 보도로 확인했어요.', '임시공휴일이 새로 정해지면 달라질 수 있어요. 공휴일에 쉬는지는 회사마다 다를 수 있어요.']
  globalThis.Off = { DAYS, STOPS, at, can, runs, runAt, breaks, best, sum, date, short, span, ics, NOTE, LAST }
})()
