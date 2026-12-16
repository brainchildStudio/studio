/* 첫 화면 기억: 목록으로 볼지 공방으로 볼지(머리줄 목록/공방 전환이 적는다). react 와 three 를 끌어오지 않아 테스트에서도 쓴다 */
export type Entry = 'list' | 'atelier';

export const ENTRY_KEY = 'studio.entry';
/* 공방 조작법 한 장을 본 적 있는지 */
export const SEEN_KEY = 'studio.atelier.seen';

export function parseEntry(v: string | null): Entry | null {
  return v === 'list' || v === 'atelier' ? v : null;
}

export type HomeAction = 'redirect' | 'none';

/* / 에 들어왔을 때 할 일. ?stay 가 붙으면 아무것도 안 한다.
   기본 홈은 공방이다(12-17 사용자 결정, 첫 방문 두 문 선택창은 없앰): 기억이 없거나 atelier 면 공방으로 보내고, list 를 고른 사람만 목록 그대로 */
export function homeAction(entry: Entry | null, search: string): HomeAction {
  if (new URLSearchParams(search).has('stay')) return 'none';
  return entry === 'list' ? 'none' : 'redirect';
}

const read = (key: string, store: Storage = localStorage): string | null => {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, v: string, store: Storage = localStorage) => {
  try {
    store.setItem(key, v);
  } catch {
    /* 저장이 막힌 환경: 이번 방문만 기억 없이 간다 */
  }
};

/* 목록/공방 기억은 이번 방문(탭)에서만 쓴다: 새로 들어오면 늘 공방이 기본 홈.
   예전에 localStorage 에 남은 값은 한 번 지운다 */
const session = () => (typeof sessionStorage === 'undefined' ? null : sessionStorage);
export const readEntry = (): Entry | null => {
  try {
    localStorage.removeItem(ENTRY_KEY);
  } catch {
    /* 저장이 막힌 환경 */
  }
  const s = session();
  return s ? parseEntry(read(ENTRY_KEY, s)) : null;
};
export const writeEntry = (e: Entry) => {
  const s = session();
  if (s) write(ENTRY_KEY, e, s);
};
export const readSeen = (): boolean => read(SEEN_KEY) === '1';
export const writeSeen = () => write(SEEN_KEY, '1');
