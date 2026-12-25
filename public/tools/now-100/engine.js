import { IDS, PEOPLE, NAMES, DETAIL, SLEEP2004, TOP } from './data.js'

export const DAYS = { 1: '평일', 2: '토요일', 3: '일요일' }
export const AGES = { '00': '전체', 10: '10대', 20: '20대', 30: '30대', 40: '40대', 50: '50대', 60: '60대 이상' }
export const GROUPS = {
  sleep: { name: '잠', doing: '자고 있어요' }, wash: { name: '씻고 챙기기', doing: '씻거나 몸을 챙기고 있어요' }, eat: { name: '먹고 마시기', doing: '먹고 있어요' },
  move: { name: '이동', doing: '어디론가 가고 있어요' }, work: { name: '일', doing: '일하고 있어요' }, study: { name: '공부', doing: '공부하고 있어요' },
  home: { name: '집안일과 돌봄', doing: '집안일을 하거나 가족을 돌보고 있어요' }, meet: { name: '어울리기', doing: '사람들과 어울리고 있어요' }, fun: { name: '놀고 쉬기', doing: '놀거나 쉬고 있어요' },
}
// 2027년 월력요항과 이번 성탄절. 조사는 공휴일이 없는 주에 했으므로 공휴일에는 일요일 자료로 연다
const HOLIDAYS = new Set(['2026-12-25', ...'01-01 02-06 02-07 02-08 02-09 03-01 05-01 05-03 05-05 05-13 06-06 07-17 07-19 08-15 08-16 09-14 09-15 09-16 10-03 10-04 10-09 10-11 12-25 12-27'.split(' ').map((d) => '2027-' + d)])

/** 어느 나라에서 열어도 한국 시각으로 { day, hour, minute, holiday } */
export function now(date = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(date).map((x) => [x.type, x.value]))
  const holiday = HOLIDAYS.has(`${p.year}-${p.month}-${p.day}`)
  return { day: p.weekday === 'Sun' ? 3 : holiday ? 3 : p.weekday === 'Sat' ? 2 : 1, hour: +p.hour, minute: +p.minute, holiday: holiday && p.weekday !== 'Sun' }
}

/** 그 시간의 묶음별 사람 수 { sleep: 80, … }, 합은 늘 100 */
export const counts = (day, age, hour) => Object.fromEntries(IDS.map((id, i) => [id, PEOPLE[day + age][hour][i]]))
/** 그 시간의 세부 행동 [{ name, group, n }], 많은 순서. group 을 주면 그 묶음만 */
export const details = (day, age, hour, group) => DETAIL[day + age][hour].map(([i, n]) => ({ name: NAMES[i][0], group: NAMES[i][1], n })).filter((d) => !group || d.group === group)
export const sleep2004 = (day, hour) => SLEEP2004[day][hour]
/** 하루 24시간의 한 묶음 [n0 … n23] */
export const hours = (day, age, group) => PEOPLE[day + age].map((r) => r[IDS.indexOf(group)])
/** 가장 많은 시각. 하루 내내 3명이 안 되면 고를 만한 차이가 없어 null */
export const peak = (day, age, group) => { const h = TOP[day + age][IDS.indexOf(group)]; return hours(day, age, group)[h] < 3 ? null : h }

/**
 * 100명이 0시부터 23시까지 어느 묶음에 있는지 [시간][사람] = 묶음 id.
 * 자료는 한 사람을 따라간 것이 아니라 시간마다 센 것이라, 그림에서는 꼭 필요한 사람만 옮긴다. 늘 같은 결과.
 */
export function crowd(day, age) {
  const key = day + age, start = 3, out = Array(24)
  let at = IDS.flatMap((id) => Array(counts(day, age, start)[id]).fill(id)), since = Array(100).fill(0)
  out[start] = at
  for (let k = 1; k < 24; k++) {
    const h = (start + k) % 24, want = counts(day, age, h), next = [...at], free = []
    for (const id of IDS) {
      const here = next.map((g, i) => [g, i]).filter(([g]) => g === id).map(([, i]) => i).sort((a, b) => since[a] - since[b] || a - b)
      const leave = here.length - want[id]; if (leave > 0) free.push(...here.slice(0, leave)); want[id] = Math.max(0, -leave)
    }
    free.sort((a, b) => (a * 37 + h) % 101 - (b * 37 + h) % 101)
    for (const id of IDS) for (let n = want[id]; n > 0; n--) { const i = free.pop(); next[i] = id; since[i] = k }
    if (free.length) throw Error('남은 사람 ' + key + h)
    out[h] = at = next
  }
  return out
}
export const clock = (h) => h === 0 ? '밤 12시' : h === 12 ? '낮 12시' : `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시`
