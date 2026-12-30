// 나라와 달을 주면 대화 100개를 주제별로 나눠 준다. 셈은 옛 도구의 toDots 로 미리 해 두었다(tools/data.mjs)
import { TALK, FEW, FROM, FLOOR } from './data.js'
import { WORLD } from './globe.js'

export { FLOOR }
export const GROUPS = ['글쓰기', '개발', '공부', '조사와 찾기', '문서와 데이터', '회사 운영', '생활과 취미', '마음과 말동무', '그 밖']
export const LIST = Object.keys(TALK), LAST = TALK.KOR.length / 10 - 1, few = new Set(FEW.split(' '))
const NAMES = Object.fromEntries(WORLD.filter((w) => w[0]).map((w) => [w[0], w[1]])), [Y0, M0] = FROM.split('-').map(Number)
export const nameOf = (iso) => NAMES[iso]
export const ym = (m) => [Y0 + Math.floor((M0 - 1 + m) / 12), (M0 - 1 + m) % 12 + 1]
export const WHEN = (m) => `${ym(m)[0]}년 ${ym(m)[1]}월`
/** 주소에 적는 꼴. 2026-10 */
export const stamp = (m) => ym(m).map((n) => String(n).padStart(2, '0')).join('-'), monthOf = (s) => { const [y, n] = s.split('-').map(Number), m = (y - Y0) * 12 + n - M0; return n >= 1 && n <= 12 && m >= 0 && m <= LAST ? m : -1 }

/** { dots, top, same, even, none, hush }. 자료가 없는 달은 null
 *  top 1위 주제, same 개수가 1위와 같은 다른 주제, even 소수점까지 같은지, none 1개가 안 되는 주제, hush 공개된 수가 없는 주제 */
export function talk(iso, m) {
  const c = TALK[iso].slice(m * 10, m * 10 + 10); if (c[0] === '-') return null
  const dots = [...c.slice(0, 9)].map((x) => x === '.' ? 0 : x.charCodeAt(0) - 48), even = c[9] > '9', top = even ? c.charCodeAt(9) - 97 : +c[9], pick = (f) => dots.map((_, i) => i).filter(f)
  return { dots, top, even, same: pick((i) => i !== top && dots[i] === dots[top]), none: pick((i) => !dots[i] && c[i] !== '.'), hush: pick((i) => c[i] === '.') }
}
export const has = (iso, m) => TALK[iso][m * 10] !== '-'
