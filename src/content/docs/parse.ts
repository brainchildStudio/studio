/* 문서 md 를 읽는 순수 함수. 브라우저(Vite glob)와 빌드 스크립트(fs)가 같이 쓴다 */
import { SITE } from '../lite.ts';
import type { L, Lang } from '../types.ts';

export interface Doc {
  group: string;
  slug: string;
  path: string;
  order: number;
  title: string;
  /* 목차에 쓰는 짧은 이름. 없으면 title */
  nav: string;
  /* 목차에서 묶는 작은 제목 (작업 이름 등) */
  section?: string;
  /* 작업 문서 중 장별 참고편(frontmatter 의 kind: reference). 목차에서 접어 두고 이전/다음 순서는 본편 뒤 */
  ref: boolean;
  summary: string;
  body: string;
  raw: string;
  /* AI 에게 복사와 .md 내보내기에 쓰는 원본: 제목 한 줄과 본문. frontmatter 와 화면 조각 표시는 뺀다 */
  md: string;
}

/* 목록에 쓰는 앞부분. 본문과 원본은 그 문서를 열 때 따로 읽는다 */
export type DocMeta = Omit<Doc, 'body' | 'raw' | 'md'>;

export interface DocGroup {
  id: string;
  name: L;
}

/* 목차 묶음과 순서. 문서를 더할 때는 docs/<묶음>/<slug>.md 한 파일만 만든다 */
export const GROUPS: DocGroup[] = [
  { id: 'start', name: { en: 'Start Here', ko: '시작' } },
  { id: 'works', name: { en: 'Works', ko: '작업' } },
  { id: 'tools', name: { en: 'Tools', ko: '도구' } },
  { id: 'skills', name: { en: 'Studio Skills', ko: '스튜디오 스킬' } },
  { id: 'guides', name: { en: 'Guides', ko: '가이드' } },
  { id: 'recipes', name: { en: 'Recipes', ko: '레시피' } },
  { id: 'faq', name: { en: 'FAQ', ko: 'FAQ' } }
];

/* 사이트 안 링크는 문서를 따로 읽는 AI 도 따라갈 수 있게 전체 주소로 */
const absolute = (md: string) => md.replace(/\]\(\/(?!\/)/g, '](' + SITE + '/');

export function parseDoc(group: string, slug: string, raw: string): Doc {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(raw);
  const meta: Record<string, string> = {};
  if (m) {
    for (const line of m[1].split('\n')) {
      const i = line.indexOf(':');
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  const title = meta.title ?? slug;
  const body = (m ? raw.slice(m[0].length) : raw).trim();
  return {
    group,
    slug,
    path: `/docs/${group}/${slug}`,
    order: Number(meta.order ?? 99),
    title,
    nav: meta.nav ?? title,
    section: meta.section,
    ref: meta.kind === 'reference',
    summary: meta.summary ?? '',
    body,
    /* 화면에만 끼우는 조각 표시(::이름::)는 원본 내려받기에서 뺀다 */
    raw: raw.replace(/^::[\w-]+::\n+/gm, ''),
    md: `# ${title}\n\n${absolute(body.replace(/^::[\w-]+::\n+/gm, ''))}\n`
  };
}

/* 파일 목록(경로 → 원문)에서 언어별 문서 목록을 만든다. 한국어 짝이 없으면 영어로 채운다 */
export function buildDocs(files: Record<string, string>): Record<Lang, Doc[]> {
  const en: Doc[] = [];
  const ko = new Map<string, Doc>();
  for (const [file, raw] of Object.entries(files)) {
    const m = /([a-z0-9-]+)\/([a-z0-9-]+?)(\.ko)?\.md$/.exec(file);
    if (!m) continue;
    const doc = parseDoc(m[1], m[2], raw);
    if (m[3]) ko.set(doc.path, doc);
    else en.push(doc);
  }
  const rank = (d: Doc) => {
    const g = GROUPS.findIndex((x) => x.id === d.group);
    return (g < 0 ? GROUPS.length : g) * 1000 + d.order;
  };
  en.sort((a, b) => rank(a) - rank(b) || a.slug.localeCompare(b.slug));
  return { en, ko: en.map((d) => ko.get(d.path) ?? d) };
}

export interface Heading {
  depth: 2 | 3;
  text: string;
  id: string;
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[`*[\]()]/g, '')
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');

/* 본문의 ## 과 ### (코드 블록 안은 뺀다) */
export function headings(body: string): Heading[] {
  const out: Heading[] = [];
  let code = false;
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) code = !code;
    if (code) continue;
    const m = /^(##|###) (.+)$/.exec(line);
    if (m) out.push({ depth: m[1].length as 2 | 3, text: m[2].replace(/[`*]/g, ''), id: slugify(m[2]) });
  }
  return out;
}

/* 검색과 llms.txt 에 쓰는 글만 남긴 본문 */
export const plain = (body: string) =>
  body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^::[\w-]+::$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
