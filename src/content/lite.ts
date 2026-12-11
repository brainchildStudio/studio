/* 첫 화면 묶음에 들어가는 가벼운 내용: 사이트 상수와 작업 목록(가벼운 항목만).
   단계, 기능, 로그가 든 전체는 index.ts 에서 늦게 불러온다 */
import type { WorkLite } from './types.ts';
import harness from './works/harness.meta.ts';
import iconPack from './works/icon-pack.meta.ts';
import kiln from './works/kiln.meta.ts';
import livery from './works/livery.meta.ts';
import pinch from './works/pinch.meta.ts';
import radar from './works/radar.meta.ts';
import ttm from './works/type-to-make.meta.ts';
import wedge from './works/wedge.meta.ts';

export const SITE = 'https://www.brainchild.studio';
export const SITE_NAME = 'BrainChild Studio';
export const MAIL = 'hello@brainchild.works';

/* 순서는 index.ts 의 WORKS 와 같다 (tests/content.test.ts 가 맞춰 본다) */
export const WORK_INDEX: WorkLite[] = [harness, kiln, pinch, livery, wedge, radar, ttm, iconPack];

export const workPath = (w: Pick<WorkLite, 'slug'>) => '/works/' + w.slug;
