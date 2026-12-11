/* 내용의 한 곳(전체). 작업을 더할 때는 works/<slug>.meta.ts 와 works/<slug>.ts 를 만들고
   아래 WORKS 와 lite.ts 의 WORK_INDEX 에 한 줄씩 넣는다. 첫 화면 묶음에는 lite.ts 만 들어간다 */
import type { LogRow, Work } from './types.ts';
import kiln from './works/kiln.ts';
import harness from './works/harness.ts';
import ttm from './works/type-to-make.ts';
import pinch from './works/pinch.ts';
import radar from './works/radar.ts';
import wedge from './works/wedge.ts';
import livery from './works/livery.ts';
import iconPack from './works/icon-pack.ts';

export { MAIL, SITE, SITE_NAME, workPath } from './lite.ts';

export const WORKS: Work[] = [harness, kiln, pinch, livery, wedge, radar, ttm, iconPack];

export const workById = (id: string | null | undefined) => WORKS.find((w) => w.id === id);
export const workBySlug = (slug: string | null | undefined) => WORKS.find((w) => w.slug === slug);

/* 전체 로그: 날짜 최신순, 같은 날은 작업 번호순, 작업 안에서는 나중 것이 위 */
export const LOG: LogRow[] = (() => {
  const days = [...new Set(WORKS.flatMap((w) => w.log.map((l) => l.d)))].sort().reverse();
  const rows: LogRow[] = [];
  for (const d of days) {
    for (const w of WORKS) {
      w.log
        .filter((x) => x.d === d)
        .reverse()
        .forEach((l, i) => rows.push({ ...l, w: w.id, id: d + '-' + w.id + '-' + i }));
    }
  }
  return rows;
})();

/* 첫 화면 로그 세 줄: 가장 최근 날에 기록이 있는 작업마다 맨 위 한 줄 */
export const LATEST: LogRow[] = (() => {
  const day = LOG[0]?.d;
  const seen = new Set<string>();
  return LOG.filter((l) => l.d === day && !seen.has(l.w) && seen.add(l.w)).slice(0, 3);
})();

export const COUNTS = {
  works: WORKS.length,
  live: WORKS.filter((w) => w.status === 'live').length,
  entries: LOG.length,
  days: new Set(LOG.map((l) => l.d)).size
};
