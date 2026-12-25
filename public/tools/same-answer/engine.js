import { COUNT, PEOPLE } from './data.js'
const sum = (a) => a.reduce((x, y) => x + y, 0)
export const PLACES = Object.keys(PEOPLE).filter((k) => k !== 'world')
// 그 나라에서 그 질문에 답한 사람 가운데 같은 답을 한 비율(0~1)
export const rate = (q, place, i) => COUNT[q][place][i] / sum(COUNT[q][place])
export const answered = (q, place) => sum(COUNT[q][place])
// 100명으로 줄인 수. 0 인데 사람이 있으면 화면에서 「1명 미만」으로 적는다
export const per100 = (q, place, i) => Math.round(rate(q, place, i) * 100)
// 여섯 답과 가장 닮은 나라 순서. picks[q] 는 선택지 번호, 건너뛴 질문은 null
// 점수 = 그 나라에서 같은 답을 고른 비율의 로그 합(여섯 답이 함께 나올 만한 정도)
export function rank(picks) {
  const on = picks.flatMap((i, q) => (i == null ? [] : [[q, i]]))
  if (!on.length) return []
  return PLACES.map((place) => ({ place, score: sum(on.map(([q, i]) => Math.log(rate(q, place, i) + 0.002))) })).sort((a, b) => b.score - a.score)
}
// 고른 답 가운데 그곳에서 가장 흔한 답과 가장 드문 답
export function edges(picks, place) {
  const on = picks.flatMap((i, q) => (i == null ? [] : [{ q, i, rate: rate(q, place, i) }])).sort((a, b) => b.rate - a.rate)
  return on.length ? { common: on[0], rare: on.at(-1) } : null
}
// 나라끼리 가장 많이 갈린 선택지(그 질문에서 몇 %p 차이인지)
export const gap = (q, a, b) => COUNT[q][a].slice(0, -1).map((_, i) => ({ i, a: rate(q, a, i), b: rate(q, b, i) })).sort((x, y) => Math.abs(y.a - y.b) - Math.abs(x.a - x.b))[0]
