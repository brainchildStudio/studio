/* 빌드 뒤에 굽는 것들의 순수 함수: 경로별 메타, sitemap, robots, llms.txt, rss.
   브라우저 전용 글롭을 쓰지 않아 node 와 테스트에서 그대로 부른다 */
import { COUNTS, LOG, SITE, SITE_NAME, WORKS, workById, workPath } from '../src/content/index.ts';
import { GROUPS, plain, type Doc } from '../src/content/docs/parse.ts';
import { TOOLS } from '../src/content/tools.ts';
import type { Lang } from '../src/content/types.ts';

export const DEFAULT_IMAGE = '/og.png';
/* 한국어판 프리렌더가 들어가는 dist 아래 폴더 */
export const KO_DIR = '__ko';
const LOCALE: Record<Lang, string> = { en: 'en_US', ko: 'ko_KR' };

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  image: string;
}

const HOME = {
  en: 'An AI work studio. Skip the pitch, try the work.',
  ko: 'AI 작업 스튜디오. 설명 대신 직접 써 보게 합니다.'
};
const LOG_PAGE = {
  en: { title: 'Work log', description: 'One line each time a work changes. Newest on top.' },
  ko: { title: '작업 로그', description: '작업이 바뀔 때마다 한 줄씩. 최신 기록이 맨 위.' }
};
const ABOUT = {
  en: { title: 'About', description: 'BrainChild. Design tools, made with AI.' },
  ko: { title: '소개', description: 'BrainChild. AI 와 함께 만드는 디자인 도구.' }
};

export function buildRoutes(lang: Lang, docs: Doc[]): RouteMeta[] {
  const page = (path: string, name: string, description: string, image = DEFAULT_IMAGE): RouteMeta => ({
    path,
    title: name ? name + ' | ' + SITE_NAME : SITE_NAME,
    description,
    image: SITE + image
  });
  return [
    page('/', '', HOME[lang]),
    ...WORKS.map((w) => page(workPath(w), w.name.en, w.line[lang], w.meta.og)),
    page('/log', LOG_PAGE[lang].title, LOG_PAGE[lang].description),
    page('/about', ABOUT[lang].title, ABOUT[lang].description),
    ...(docs[0] ? [page('/docs', 'Docs', docs[0].summary)] : []),
    ...docs.map((d) => page(d.path, d.title + ' | Docs', d.summary))
  ];
}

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
    .replace(/[ \t]*<link rel="canonical"[^>]*>\n?/g, '')
    .replace(/[ \t]*<link rel="alternate" hreflang[^>]*>\n?/g, '');
  const block = [
    `<meta property="og:title" content="${e(m.title)}" />`,
    `<meta property="og:description" content="${e(m.description)}" />`,
    `<meta property="og:url" content="${e(url)}" />`,
    `<meta property="og:image" content="${e(m.image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${e(m.title)}" />`,
    `<meta name="twitter:description" content="${e(m.description)}" />`,
    `<meta name="twitter:image" content="${e(m.image)}" />`,
    `<meta property="og:locale" content="${LOCALE[lang]}" />`,
    `<meta property="og:locale:alternate" content="${LOCALE[lang === 'ko' ? 'en' : 'ko']}" />`,
    `<link rel="canonical" href="${e(url)}" />`,
    `<link rel="alternate" hreflang="en" href="${e(pageUrl(m.path))}" />`,
    `<link rel="alternate" hreflang="ko" href="${e(pageUrl(m.path, 'ko'))}" />`,
    `<link rel="alternate" hreflang="x-default" href="${e(pageUrl(m.path))}" />`
  ]
    .map((l) => '    ' + l)
    .join('\n');
  return stripped
    .replace(/<html lang="[a-z-]*"/, `<html lang="${lang}"`)
    .replace(titleRe, () => `<title>${e(m.title)}</title>`)
    .replace(descRe, () => `<meta name="description" content="${e(m.description)}" />`)
    .replace(siteRe, (site) => site + '\n' + block);
}

export function buildSitemap(paths: string[]): string {
  const urls = paths.map((p) => `  <url><loc>${escapeHtml(SITE + p)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const buildRobots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;

/* 작업, 도구, 문서 목록의 글판. 문서는 마크다운 원본 주소로 건다 */
export function buildLlms(docs: Doc[]): string {
  const out: string[] = [
    '# ' + SITE_NAME,
    '',
    '> ' + HOME.en,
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
  out.push('', '## Docs', '');
  for (const g of GROUPS) {
    const list = docs.filter((d) => d.group === g.id);
    if (!list.length) continue;
    out.push('### ' + g.name.en, '');
    for (const d of list) out.push(`- [${d.title}](${SITE + d.path}.md)${d.summary ? ': ' + d.summary : ''}`);
    out.push('');
  }
  out.push('## More', '', `- [Work log](${SITE}/log): ${LOG_PAGE.en.description}`, `- [RSS](${SITE}/rss.xml)`, `- [About](${SITE}/about)`, '');
  return out.join('\n');
}

/* 로그 구독. 날짜만 있는 기록이라 시각은 그날 정오(한국 시각)로 둔다 */
export function buildRss(limit = 60): string {
  const e = escapeHtml;
  const items = LOG.slice(0, limit)
    .map((l, i) => {
      const w = workById(l.w);
      const link = SITE + (w ? workPath(w) : '/log');
      return [
        '    <item>',
        `      <title>${e((w ? w.name.en + ': ' : '') + l.en)}</title>`,
        `      <link>${e(link)}</link>`,
        `      <guid isPermaLink="false">${e(l.d + '-' + l.w + '-' + i)}</guid>`,
        `      <pubDate>${new Date(l.d + 'T12:00:00+09:00').toUTCString()}</pubDate>`,
        '    </item>'
      ].join('\n');
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n  <channel>\n    <title>${e(SITE_NAME)} work log</title>\n    <link>${SITE}/log</link>\n    <description>${e(LOG_PAGE.en.description)}</description>\n    <language>en</language>\n${items}\n  </channel>\n</rss>\n`;
}

/* 검색용 글이 비지 않았는지 테스트에서 본다 */
export const docText = (d: Doc) => plain(d.body);
