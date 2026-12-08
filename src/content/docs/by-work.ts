/* 작업 문서를 작업별로 묶는다. 문서 slug 가 `<작업 slug>-<이름>` 꼴이면 그 작업 것이다.
   목차(Docs 화면), /docs 첫 화면, llms.txt 가 같이 쓴다 */
import { WORKS } from '../index.ts';
import type { Work } from '../types.ts';
import type { Doc } from './parse.ts';

/* 작업마다 늘 있는 본편 셋. 이 밖의 작업 문서는 참고편 */
export const MAIN_PARTS = ['overview', 'install', 'use'] as const;

/* slug 가 긴 작업부터 맞춰 본다 (접두어가 겹쳐도 안전) */
const BY_LENGTH = [...WORKS].sort((a, b) => b.slug.length - a.slug.length);

export function workOfDoc(d: Pick<Doc, 'group' | 'slug'>): Work | undefined {
  if (d.group !== 'works') return undefined;
  return BY_LENGTH.find((w) => d.slug.startsWith(w.slug + '-'));
}

export interface WorkDocs {
  work: Work;
  /* 소개, 준비, 쓰는 법 순서. 없는 편은 빠진다 */
  main: Doc[];
  ref: Doc[];
}

export function docsByWork(docs: Doc[]): WorkDocs[] {
  return WORKS.map((work) => {
    const mine = docs.filter((d) => workOfDoc(d) === work);
    const part = (d: Doc) => MAIN_PARTS.findIndex((p) => d.slug === work.slug + '-' + p);
    return {
      work,
      main: MAIN_PARTS.map((_, i) => mine.find((d) => part(d) === i)).filter((d): d is Doc => !!d),
      ref: mine.filter((d) => part(d) < 0)
    };
  });
}
