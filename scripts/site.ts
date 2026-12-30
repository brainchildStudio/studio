/* 빌드 뒤에 굽는 것들의 순수 함수: 경로별 메타, sitemap, robots, llms.txt, rss.
   브라우저 전용 글롭을 쓰지 않아 node 와 테스트에서 그대로 부른다 */
import { COUNTS, LOG, SITE, SITE_NAME, WORKS, workById, workPath } from '../src/content/index.ts';
import { docsByWork, workOfDoc } from '../src/content/docs/by-work.ts';
import { GROUPS, plain, type Doc } from '../src/content/docs/parse.ts';
import { ABOUT_META, ATELIER_META, DOCS_META, HOME_DESC, LOG_META, NOT_FOUND_META, SAMPLES_META } from '../src/content/meta.ts';
import { SAMPLES } from '../src/content/samples.ts';
import { TOOLS } from '../src/content/tools.ts';
import type { Lang } from '../src/content/types.ts';
import type { BodyOf } from './body.ts';

export const DEFAULT_IMAGE = '/og-atelier.png'; // src/lib/page.ts 와 같게
/* 한국어판 프리렌더가 들어가는 dist 아래 폴더 */
export const KO_DIR = '__ko';
const LOCALE: Record<Lang, string> = { en: 'en_US', ko: 'ko_KR' };

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  image: string;
  /* 검색에 올리지 않는 화면(404). canonical 과 언어 짝도 달지 않는다 */
  noindex?: boolean;
  /* #root 에 굽는 본문의 종류. 없으면 빈 #root */
  body?: BodyOf;
}

const page = (path: string, name: string, description: string, image = DEFAULT_IMAGE, body?: BodyOf): RouteMeta => ({
  path,
  title: name ? name + ' | ' + SITE_NAME : SITE_NAME,
  description,
  image: SITE + image,
  body
});

export function buildRoutes(lang: Lang, docs: Doc[]): RouteMeta[] {
  return [
    page('/', '', HOME_DESC[lang], DEFAULT_IMAGE, { kind: 'home' }),
    ...WORKS.map((w) => page(workPath(w), w.name.en, w.line[lang], w.meta.og, { kind: 'work', work: w })),
    page('/log', LOG_META.title[lang], LOG_META.desc[lang], DEFAULT_IMAGE, { kind: 'log' }),
    page('/samples', SAMPLES_META.title[lang], SAMPLES_META.desc[lang], '/samples/flower/og.jpg', { kind: 'samples' }),
    page('/about', ABOUT_META.title[lang], ABOUT_META.desc[lang], DEFAULT_IMAGE, { kind: 'about' }),
    page('/atelier', ATELIER_META.title[lang], ATELIER_META.desc[lang], DEFAULT_IMAGE, { kind: 'atelier' }),
    ...(docs[0] ? [page('/docs', DOCS_META.title[lang], DOCS_META.desc[lang], DEFAULT_IMAGE, { kind: 'docs', docs })] : []),
    /* 작업 문서의 공유 그림은 그 작업 것 */
    ...docs.map((d) => page(d.path, d.title + ' | Docs', d.summary, workOfDoc(d)?.meta.og ?? DEFAULT_IMAGE, { kind: 'doc', doc: d }))
  ];
}

/* 없는 주소에 내보내는 화면. 호스트가 dist/404.html 을 404 상태로 준다 */
export const notFoundRoute = (lang: Lang): RouteMeta => ({
  ...page('/404', NOT_FOUND_META.title[lang], NOT_FOUND_META.desc[lang], DEFAULT_IMAGE, { kind: '404' }),
  noindex: true
});

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const pageUrl = (path: string, lang: Lang = 'en') => SITE + path + (lang === 'ko' ? '?lang=ko' : '');

/* 템플릿 head 의 메타를 한 경로의 값으로 바꾼다. 같은 입력에 몇 번을 돌려도 같은 결과다 */
export function applyMeta(template: string, m: RouteMeta, lang: Lang = 'en'): string {
  const e = escapeHtml;
  const url = pageUrl(m.path, lang);
  const titleRe = /<title>[\s\S]*?<\/title>/;
  const descRe = /<meta name="description"[^>]*>/;
  const siteRe = /<meta property="og:site_name"[^>]*>/;
  for (const [re, what] of [[titleRe, '<title>'], [descRe, 'description'], [siteRe, 'og:site_name']] as const) {
    if (!re.test(template)) throw new Error('prerender: 템플릿에서 ' + what + ' 를 찾지 못했다');
  }
  const stripped = template
    .replace(/[ \t]*<meta property="og:(title|description|url|image|locale|locale:alternate)"[^>]*>\n?/g, '')
    .replace(/[ \t]*<meta name="twitter:[a-z:]+"[^>]*>\n?/g, '')
    .replace(/[ \t]*<meta name="robots"[^>]*>\n?/g, '')
    .replace(/[ \t]*<link rel="canonical"[^>]*>\n?/g, '')
    .replace(/[ \t]*<link rel="alternate" hreflang[^>]*>\n?/g, '');
  const block = [
    `<meta property="og:title" content="${e(m.title)}" />`,
    `<meta property="og:description" content="${e(m.description)}" />`,
    ...(m.noindex ? [`<meta name="robots" content="noindex" />`] : [`<meta property="og:url" content="${e(url)}" />`]),
    `<meta property="og:image" content="${e(m.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${e(m.title)}" />`,
    `<meta name="twitter:description" content="${e(m.description)}" />`,
    `<meta name="twitter:image" content="${e(m.image)}" />`,
    `<meta property="og:locale" content="${LOCALE[lang]}" />`,
    `<meta property="og:locale:alternate" content="${LOCALE[lang === 'ko' ? 'en' : 'ko']}" />`,
    ...(m.noindex
      ? []
      : [
          `<link rel="canonical" href="${e(url)}" />`,
          `<link rel="alternate" hreflang="en" href="${e(pageUrl(m.path))}" />`,
          `<link rel="alternate" hreflang="ko" href="${e(pageUrl(m.path, 'ko'))}" />`,
          `<link rel="alternate" hreflang="x-default" href="${e(pageUrl(m.path))}" />`
        ])
  ]
    .map((l) => '    ' + l)
    .join('\n');
  return stripped
    .replace(/<link rel="alternate" type="application\/rss\+xml"[^>]*>/, () => rssLink(lang))
    .replace(/<html lang="[a-z-]*"/, `<html lang="${lang}"`)
    .replace(titleRe, () => `<title>${e(m.title)}</title>`)
    .replace(descRe, () => `<meta name="description" content="${e(m.description)}" />`)
    .replace(siteRe, (site) => site + '\n' + block);
}

/* 경로마다 영어 주소 하나와 언어 짝(영어, 한국어 ?lang=ko)을 적는다 */
export function buildSitemap(paths: string[]): string {
  const e = escapeHtml;
  const urls = paths
    .map((p) =>
      [
        '  <url>',
        `    <loc>${e(pageUrl(p))}</loc>`,
        `    <xhtml:link rel="alternate" hreflang="en" href="${e(pageUrl(p))}" />`,
        `    <xhtml:link rel="alternate" hreflang="ko" href="${e(pageUrl(p, 'ko'))}" />`,
        '  </url>'
      ].join('\n')
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

export const buildRobots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;

/* 작업, 도구, 문서 목록의 글판. 문서는 마크다운 원본 주소로 건다 */
export function buildLlms(docs: Doc[]): string {
  const out: string[] = [
    '# ' + SITE_NAME,
    '',
    '> ' + HOME_DESC.en,
    '',
    `${COUNTS.works} works, ${COUNTS.live} live. English by default, Korean with ?lang=ko.`,
    '',
    '## Works',
    ''
  ];
  for (const w of WORKS) {
    out.push(`- [${w.name.en}](${SITE + workPath(w)}): ${w.line.en} (No.${w.no}, ${w.status})`);
    for (const l of w.links) out.push(`  - ${l.label.en}: ${l.url}`);
  }
  out.push('', '## Tools', '');
  for (const t of TOOLS) out.push(`- [${t.name.en}](${SITE + (t.href ?? '/')}): ${t.line.en}`);
  out.push('', '## Samples', '', `[All samples](${SITE}/samples): ${SAMPLES_META.desc.en}`, '');
  for (const s of SAMPLES) out.push(`- [${s.name.en}](${SITE + s.href}): ${s.line.en}${s.note ? ' ' + s.note.en : ''}`);
  out.push('', '## Docs', '', `Every doc is a plain Markdown file. All English docs in one file: [llms-full.txt](${SITE}/llms-full.txt)`, '');
  const link = (d: Doc) => `- [${d.title}](${SITE + d.path}.md)${d.summary ? ': ' + d.summary : ''}`;
  const start = docs.filter((d) => d.group === 'start');
  if (start.length) out.push('### ' + GROUPS.find((g) => g.id === 'start')!.name.en, '', ...start.map(link), '');
  /* 작업 문서는 작업 이름 아래 본편 셋, 그 뒤에 참고편 */
  for (const { work, main, ref } of docsByWork(docs)) {
    if (!main.length && !ref.length) continue;
    out.push('### ' + work.name.en, '', ...main.map(link));
    if (ref.length) out.push('', `Reference (${ref.length}):`, '', ...ref.map(link));
    out.push('');
  }
  const orphan = docs.filter((d) => d.group === 'works' && !workOfDoc(d));
  if (orphan.length) out.push('### More works docs', '', ...orphan.map(link), '');
  for (const g of GROUPS) {
    if (g.id === 'start' || g.id === 'works') continue;
    const list = docs.filter((d) => d.group === g.id);
    if (!list.length) continue;
    out.push('### ' + g.name.en, '', ...list.map(link), '');
  }
  out.push('## More', '', `- [Work log](${SITE}/log): ${LOG_META.desc.en}`, `- [RSS](${SITE}/rss.xml)`, `- [About](${SITE}/about)`, '');
  return out.join('\n');
}

/* 영어 문서 전부를 한 파일로. AI 에게 사이트 문서를 통째로 줄 때 쓴다 */
export function buildLlmsFull(docs: Doc[]): string {
  const head = ['# ' + SITE_NAME + ' docs (full text)', '', '> ' + HOME_DESC.en, '', `Index: ${SITE}/llms.txt`, ''].join('\n');
  const parts = docs.map((d) => `Source: ${SITE + d.path}\n\n${d.md.trimEnd()}\n`);
  return [head, ...parts].join('\n---\n\n');
}

/* 로그 구독. 언어마다 하나(/rss.xml, /rss.ko.xml). 기록은 날짜만 있어 같은 날 항목은
   그날 정오(한국 시각)에서 목록 순서대로 1분씩 당겨 시각을 겹치지 않게 한다. 링크는 로그 화면의 그 줄 */
export const RSS_PATH: Record<Lang, string> = { en: '/rss.xml', ko: '/rss.ko.xml' };
const RSS_TITLE: Record<Lang, string> = { en: SITE_NAME + ' work log', ko: SITE_NAME + ' 작업 로그' };

export function buildRss(limit = 60, lang: Lang = 'en'): string {
  const e = escapeHtml;
  const q = lang === 'ko' ? '?lang=ko' : '';
  const nth = new Map<string, number>();
  const items = LOG.slice(0, limit)
    .map((l) => {
      const i = nth.get(l.d) ?? 0;
      nth.set(l.d, i + 1);
      const w = workById(l.w);
      const link = SITE + '/log' + q + '#' + l.id;
      const at = new Date(new Date(l.d + 'T12:00:00+09:00').getTime() - i * 60_000);
      const desc = l[lang] + (w ? ' (' + w.name[lang] + ': ' + w.short[lang] + ')' : '');
      return [
        '    <item>',
        `      <title>${e((w ? w.name[lang] + ': ' : '') + l[lang])}</title>`,
        `      <link>${e(link)}</link>`,
        `      <description>${e(desc)}</description>`,
        `      <guid isPermaLink="true">${e(link)}</guid>`,
        `      <pubDate>${at.toUTCString()}</pubDate>`,
        '    </item>'
      ].join('\n');
    })
    .join('\n');
  const self = SITE + RSS_PATH[lang];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>${e(RSS_TITLE[lang])}</title>\n    <link>${SITE}/log${q}</link>\n    <atom:link href="${self}" rel="self" type="application/rss+xml" />\n    <description>${e(LOG_META.desc[lang])}</description>\n    <language>${lang}</language>\n${items}\n  </channel>\n</rss>\n`;
}

/* 한국어판 머리의 구독 링크는 한국어 피드로 */
export const rssLink = (lang: Lang) => `<link rel="alternate" type="application/rss+xml" title="${escapeHtml(RSS_TITLE[lang])}" href="${RSS_PATH[lang]}" />`;

/* 검색용 글이 비지 않았는지 테스트에서 본다 */
export const docText = (d: Doc) => plain(d.body);
