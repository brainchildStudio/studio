// 화면이 쓰는 셈. 의존성 없음. 화면에서 다시 계산하지 않는다.
/** from 은 원본 자료의 주제 이름. 마지막 묶음은 나머지 */
export const GROUPS = [
  { id: 'write', name: '글쓰기', note: '업무 글, 자기소개서, 홍보 글, 소설', from: ['Content Creation & Copywriting'] },
  { id: 'code', name: '개발', note: '코드 짜기, 서버, 보안', from: ['Software Development', 'DevOps & Infrastructure Operations', 'Cybersecurity & Threat Detection'] },
  { id: 'study', name: '공부', note: '과제, 개념 익히기', from: ['Education & Learning'] },
  { id: 'find', name: '조사와 찾기', note: '자료 조사, 궁금한 것 묻기', from: ['Research & Intelligence', 'Knowledge Retrieval & Enterprise Search'] },
  { id: 'data', name: '문서와 데이터', note: '문서 정리, 표와 숫자 다루기', from: ['Document Processing & Extraction', 'Data Analysis & Business Intelligence'] },
  { id: 'work', name: '회사 운영', note: '운영, 영업, 규정, 고객 응대, 회의', from: ['Business Process & Operations', 'Sales & Revenue Operations', 'Compliance & Regulatory', 'Customer Support & Service Operations', 'Conversation & Meeting Intelligence'] },
  { id: 'life', name: '생활과 취미', note: '취미, 게임, 요리, 일정', from: ['Hobbies & Lifestyle', 'Personal AI Assistant'] },
  { id: 'heart', name: '마음과 말동무', note: '고민 나누기, 수다', from: ['Existential, Relational, and Emotional Support', 'Companionship & General Conversation'] },
  { id: 'etc', name: '그 밖', note: '', from: ['Other / Unclear', 'Trust & Safety / Platform Integrity'] },
]

/** 비율을 합이 100인 개수로. 버린 몫이 큰 묶음부터 하나씩 더 준다 */
export function toDots(share) {
  const n = share.map((v) => Math.floor(v + 1e-9))
  const order = share.map((v, i) => [v - n[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])
  for (let k = 0, left = 100 - n.reduce((a, v) => a + v, 0); k < left; k++) n[order[k][1]]++
  return n
}

/**
 * 점을 새 개수에 맞춰 옮긴다. row[점] = [묶음 번호, 그 묶음 더미에서 몇 번째 자리].
 * 줄어든 묶음은 맨 나중 자리부터 내주므로 나머지 점은 자리까지 그대로다. row 가 없으면 처음부터 채운다.
 */
export function settle(row, want) {
  if (!row) return want.flatMap((n, g) => Array.from({ length: n }, (_, s) => [g, s]))
  const free = row.flatMap(([g, s], i) => (s >= want[g] ? [[s - want[g], i]] : [])).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const next = [...row], have = want.map((_, g) => row.filter((x) => x[0] === g).length)
  want.forEach((n, g) => { for (let s = have[g]; s < n; s++) next[free.shift()[1]] = [g, s] })
  return next
}

/** 달마다의 자리. 앞 달에서 이어 옮긴다 */
export const seats = (shares) => shares.reduce((out, s) => [...out, settle(out.at(-1), toDots(s))], [])

/**
 * 달마다 점 100개가 어느 묶음에 있는지. frames[달][점] = 묶음 번호.
 * 늘고 준 만큼만 옮기고 나머지 점은 제자리에 둔다. 점 하나가 같은 사람이나 같은 대화를 뜻하지는 않는다.
 */
export const frames = (shares) => seats(shares).map((row) => row.map((x) => x[0]))

/** 달마다 앞 달과 견줘 자리를 옮긴 점의 수. 첫 달은 0 */
export const moved = (shares) => frames(shares).map((row, m, all) => (m ? row.filter((g, i) => g !== all[m - 1][i]).length : 0))

/** 받침에 맞춰 은, 는을 붙인다 */
export const topic = (name) => name + ((name.charCodeAt(name.length - 1) - 0xac00) % 28 ? '은' : '는')

export const label = (month) => { const [y, m] = month.split('-'); return `${y}년 ${+m}월` }

/** 화면에 보이는 개수로 본 가장 많던 달들. dots[달][묶음] */
export function peak(dots, g) {
  const v = dots.map((n) => n[g]), most = Math.max(...v)
  return { most, last: v.at(-1), at: v.flatMap((n, m) => (n === most ? [m] : [])) }
}

/** 화면에 보이는 개수로 견줘 a 가 b 보다 많은 달과 같은 달의 수 */
export const versus = (a, b, g) => ({ more: a.filter((n, m) => n[g] > b[m][g]).length, same: a.filter((n, m) => n[g] === b[m][g]).length })
