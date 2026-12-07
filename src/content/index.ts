/* 내용의 한 곳. 작업을 더할 때는 works/<slug>.ts 를 만들고 아래 WORKS 에 한 줄 넣는다 */
import type { LogRow, Work } from './types.ts';
import kiln from './works/kiln.ts';
import harness from './works/harness.ts';
import ttm from './works/type-to-make.ts';
import pinch from './works/pinch.ts';
import radar from './works/radar.ts';
import wedge from './works/wedge.ts';
import livery from './works/livery.ts';

export const SITE = 'https://www.brainchild.studio';
export const SITE_NAME = 'BrainChild Studio';
export const MAIL = 'hello@brainchild.works';

export const WORKS: Work[] = [kiln, harness, ttm, pinch, radar, wedge, livery];

export const workById = (id: string | null | undefined) => WORKS.find((w) => w.id === id);
export const workBySlug = (slug: string | null | undefined) => WORKS.find((w) => w.slug === slug);
export const workPath = (w: Work) => '/works/' + w.slug;

/* 전체 로그: 날짜 최신순, 같은 날은 작업 번호순, 작업 안에서는 나중 것이 위 */
export const LOG: LogRow[] = (() => {
  const days = [...new Set(WORKS.flatMap((w) => w.log.map((l) => l.d)))].sort().reverse();
  const rows: LogRow[] = [];
  for (const d of days) {
    for (const w of WORKS) {
      for (const l of w.log.filter((x) => x.d === d).reverse()) rows.push({ ...l, w: w.id });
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
