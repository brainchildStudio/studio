/* 주소마다 첫 화면에 쓸 조각을 head 에 미리 적어 한꺼번에 받게 한다.
   적지 않으면 화면 조각 → 문서 목록 → 문서 본문을 차례로 받아 느린 연결에서 그만큼 늦게 뜬다 */
import type { Lang } from '../src/content/types.ts';
import type { BodyOf } from './body.ts';

interface Chunk {
  file: string;
  name?: string;
  css?: string[];
  imports?: string[];
}
export type Manifest = Record<string, Chunk>;

const PAGE: Record<BodyOf['kind'], string> = {
  home: 'Home',
  work: 'WorkDetail',
  log: 'Log',
  samples: 'Samples',
  about: 'About',
  atelier: 'Atelier',
  docs: 'Docs',
  doc: 'Docs',
  '404': 'NotFound'
};

export function preloadTags(m: Manifest, body: BodyOf, lang: Lang): string {
  const need = (key: string | undefined, what: string) => {
    if (!key || !m[key]) throw new Error('preload: 조각을 찾지 못했다 ' + what);
    return key;
  };
  const start = [need(`src/pages/${PAGE[body.kind]}.tsx`, body.kind)];
  if (body.kind === 'docs' || body.kind === 'doc') {
    start.push(need(Object.keys(m).find((k) => m[k].name === `list-${lang}`), `list-${lang}`));
  }
  if (body.kind === 'doc') {
    const base = `src/content/docs/${body.doc.group}/${body.doc.slug}`;
    const ko = `${base}.ko.md?raw`;
    start.push(need(lang === 'ko' && m[ko] ? ko : `${base}.md?raw`, body.doc.path));
  }
  /* 시작 조각이 정적으로 끌어오는 것까지. 처음부터 받는 index 는 뺀다 */
  const skip = new Set<string>();
  const walk = (key: string, seen: Set<string>) => {
    if (seen.has(key) || skip.has(key)) return;
    seen.add(key);
    m[key].imports?.forEach((k) => walk(k, seen));
  };
  walk('index.html', skip);
  const all = new Set<string>();
  start.forEach((k) => walk(k, all));
  const css = new Set([...all].flatMap((k) => m[k].css ?? []));
  return [
    ...[...all].map((k) => `<link rel="modulepreload" crossorigin href="/${m[k].file}" />`),
    ...[...css].map((f) => `<link rel="preload" as="style" crossorigin href="/${f}" />`)
  ].join('\n    ');
}
