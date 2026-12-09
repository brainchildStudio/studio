/* 작업 문서를 작업별로 묶는다. 문서 slug 가 `<작업 slug>-<이름>` 꼴이면 그 작업 것이다.
   목차(Docs 화면), /docs 첫 화면, llms.txt 가 같이 쓴다 */
import { WORK_INDEX } from '../lite.ts';
import type { WorkLite } from '../types.ts';
import type { Doc } from './parse.ts';

type Slotted = Pick<Doc, 'group' | 'slug'>;

/* 작업마다 늘 있는 본편 셋. 이 밖의 작업 문서는 참고편 */
export const MAIN_PARTS = ['overview', 'install', 'use'] as const;

/* slug 가 긴 작업부터 맞춰 본다 (접두어가 겹쳐도 안전) */
const BY_LENGTH = [...WORK_INDEX].sort((a, b) => b.slug.length - a.slug.length);

export function workOfDoc(d: Slotted): WorkLite | undefined {
  if (d.group !== 'works') return undefined;
  return BY_LENGTH.find((w) => d.slug.startsWith(w.slug + '-'));
}

export interface WorkDocs<D extends Slotted = Doc> {
  work: WorkLite;
  /* 소개, 준비, 쓰는 법 순서. 없는 편은 빠진다 */
  main: D[];
  ref: D[];
}

export function docsByWork<D extends Slotted>(docs: D[]): WorkDocs<D>[] {
  return WORK_INDEX.map((work) => {
    const mine = docs.filter((d) => workOfDoc(d) === work);
    const part = (d: D) => MAIN_PARTS.findIndex((p) => d.slug === work.slug + '-' + p);
    return {
      work,
      main: MAIN_PARTS.map((_, i) => mine.find((d) => part(d) === i)).filter((d): d is D => !!d),
      ref: mine.filter((d) => part(d) < 0)
    };
  });
}
