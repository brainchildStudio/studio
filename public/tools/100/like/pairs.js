// 두 나라를 100개씩으로 줄여 짝을 센다. 셈은 시안(stills/data4.mjs)과 같다
import { MONTH, LAND } from './data.js'

/** 그 달 클로드 사용량 가운데 이 비율(%)보다 적은 나라는 고르는 목록에서 뺀다. 시안에서 정한 값 */
export const FLOOR = 0.3
export const GROUPS = [['write', '글쓰기'], ['code', '개발'], ['study', '공부'], ['find', '조사와 찾기'], ['data', '문서와 데이터'], ['work', '회사 운영'], ['life', '생활과 취미'], ['heart', '마음과 말동무'], ['etc', '그 밖']].map(([id, name]) => ({ id, name }))
export const WHEN = `${MONTH.slice(0, 4)}년 ${+MONTH.slice(5)}월`

/** 비율을 100개로. 내림한 뒤 나머지가 큰 묶음부터 하나씩 */
export function toDots(share) {
  const n = share.map((v) => Math.floor(v + 1e-9)), order = share.map((v, i) => [v - n[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])
  for (let k = 0, left = 100 - n.reduce((a, v) => a + v, 0); k < left; k++) n[order[k][1]]++
  return n
}
// 0 은 숨긴 값일 수 있어 그 나라는 견주지 않는다
export const LIST = Object.keys(LAND).filter((k) => LAND[k].use >= FLOOR && !LAND[k].share.includes(0))
export const nameOf = (iso) => LAND[iso].name
const dots = {}
export const dotsOf = (iso) => dots[iso] ??= toDots(LAND[iso].share)
const both = (a, b) => a.reduce((s, v, i) => s + Math.min(v, b[i]), 0)

const ranks = {}
/** base 와 짝이 많은 차례. 짝 수가 같으면 줄이기 전 비율이 더 겹치는 나라가 먼저. place 는 같은 수끼리 같은 등수 */
export function rank(base) {
  if (ranks[base]) return ranks[base]
  const R = LIST.filter((k) => k !== base).map((iso) => ({ iso, same: both(dotsOf(base), dotsOf(iso)), raw: both(LAND[base].share, LAND[iso].share) })).sort((a, b) => b.same - a.same || b.raw - a.raw)
  for (const r of R) { r.place = 1 + R.filter((q) => q.same > r.same).length; r.tie = R.filter((q) => q.same === r.same).length }
  return ranks[base] = R
}
export function match(a, b) {
  const A = dotsOf(a), B = dotsOf(b), pair = A.map((v, i) => Math.min(v, B[i])); return { a, b, A, B, pair, same: pair.reduce((s, v) => s + v, 0), left: A.map((v, i) => v - pair[i]), right: B.map((v, i) => v - pair[i]) }
}
