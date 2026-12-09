/* 작업이 얼마나 새로운지: 로그의 가장 최근 날짜(YYYY-MM-DD)와 오늘(브라우저 현지 날짜)의 차이.
   날짜만 비교하려고 둘 다 UTC 자정으로 맞춘 뒤 뺀다. 서머타임 날에도 하루가 24시간이 된다 */
const MS_DAY = 86400000;
const EN_MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* 며칠 지났는지. 미래 날짜는 0 */
export function daysSince(d: string, now: Date): number {
  const [y, m, day] = d.split('-').map(Number);
  const then = Date.UTC(y, m - 1, day);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((today - then) / MS_DAY));
}

/* 가장 최근 날짜. 날짜가 없으면 빈 문자열 */
export const newest = (dates: string[]): string => dates.reduce((a, b) => (b > a ? b : a), '');

/* 30일까지는 며칠 전인지, 넘으면 날짜 */
export function freshLabel(d: string, now: Date, lang: 'ko' | 'en'): string {
  if (!d) return '';
  const n = daysSince(d, now);
  if (n > 30) {
    const [, m, day] = d.split('-').map(Number);
    return lang === 'ko' ? `${m}월 ${day}일 업데이트` : `Updated ${EN_MONTH[m - 1]} ${day}`;
  }
  if (lang === 'ko') return n === 0 ? '오늘 업데이트' : n === 1 ? '어제 업데이트' : `${n}일 전 업데이트`;
  return n === 0 ? 'Updated today' : n === 1 ? 'Updated yesterday' : `Updated ${n} days ago`;
}
