/* 문서를 늦게 읽는다. 목록(본문 없음)은 언어마다 빌드가 만든 가상 모듈에서,
   본문은 연 문서 한 편의 md 만 따로 받는다. 한국어 짝이 없으면 영어로 채운다 */
import { parseDoc } from './parse.ts';
import type { Doc, DocMeta } from './parse.ts';
import type { Lang } from '../types.ts';

const lists: Record<Lang, () => Promise<{ default: DocMeta[] }>> = {
  en: () => import('virtual:docs/list-en'),
  ko: () => import('virtual:docs/list-ko')
};
const texts: Record<Lang, () => Promise<{ default: Record<string, string> }>> = {
  en: () => import('virtual:docs/text-en'),
  ko: () => import('virtual:docs/text-ko')
};
const files = import.meta.glob<string>('./**/*.md', { query: '?raw', import: 'default' });

const once = <T>(make: (k: string) => Promise<T>) => {
  const cache = new Map<string, Promise<T>>();
  return (k: string) => cache.get(k) ?? (cache.set(k, make(k)), cache.get(k)!);
};

/* 목차와 이전/다음에 쓰는 목록 */
export const loadDocList = once((lang) => lists[lang as Lang]().then((m) => m.default));
/* 검색에 쓰는 글(요약과 본문). 경로 → 글 */
export const loadDocTexts = once((lang) => texts[lang as Lang]().then((m) => m.default));

/* 같은 문서는 같은 promise 를 돌려준다. 그려질 때마다 새로 만들면 use() 가 매번 다시 멈춰 화면이 잠깐 빈다 */
const parsed = once((key) => {
  const [file, group, slug] = key.split('|');
  return files[file]().then((raw) => parseDoc(group, slug, raw));
});
export const loadDoc = (meta: DocMeta, lang: Lang): Promise<Doc> => {
  const en = `./${meta.group}/${meta.slug}.md`;
  const ko = `./${meta.group}/${meta.slug}.ko.md`;
  const file = lang === 'ko' && files[ko] ? ko : en;
  return parsed(`${file}|${meta.group}|${meta.slug}`);
};
