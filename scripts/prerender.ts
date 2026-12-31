/* 빌드 뒤 단계. dist/index.html 을 경로별로 복제해 head 의 메타만 그 경로 값으로 바꾸고,
   sitemap.xml, robots.txt, llms.txt, llms-full.txt, rss.xml, 문서 마크다운 원본을 dist 에 쓴다.
   한국어판은 dist/__ko/<경로>/index.html. ?lang=ko 요청은 middleware.ts 가 그 파일로 돌린다 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT, readDocFiles } from './read-docs.ts';
import { buildDocs } from '../src/content/docs/parse.ts';
import type { Lang } from '../src/content/types.ts';
import { SAMPLES } from '../src/content/samples.ts';
import { applyBody, pageBody, type BodyOf } from './body.ts';
import { preloadTags, type Manifest } from './preload.ts';
import { KO_DIR, applyMeta, buildLlms, buildLlmsFull, buildRobots, buildRoutes, buildRss, buildSitemap, notFoundRoute, pageUrl } from './site.ts';

const dist = join(ROOT, 'dist');
const write = (file: string, text: string) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};

const template = readFileSync(join(dist, 'index.html'), 'utf8');
const manifest = JSON.parse(readFileSync(join(dist, 'manifest.json'), 'utf8')) as Manifest;
rmSync(join(dist, 'manifest.json'));
const withPreload = (html: string, body: BodyOf, lang: Lang) => html.replace('</head>', () => '    ' + preloadTags(manifest, body, lang) + '\n  </head>');
const files = readDocFiles();
const docs = buildDocs(files);
const en = buildRoutes('en', docs.en);
const ko = buildRoutes('ko', docs.ko);

for (const [lang, list, base] of [['en', en, dist], ['ko', ko, join(dist, KO_DIR)]] as const) {
  for (const m of list) {
    const head = applyMeta(template, m, lang);
    const html = m.body ? withPreload(applyBody(head, pageBody(m.body, lang)), m.body, lang) : head;
    /* 구운 파일의 canonical 이 자기 주소가 아니면 빌드를 멈춘다 */
    if (!html.includes(`<link rel="canonical" href="${pageUrl(m.path, lang)}" />`)) throw new Error('prerender: canonical 이 어긋났다 ' + m.path);
    write(join(base, m.path === '/' ? '' : m.path, 'index.html'), html);
  }
}
/* 없는 주소: 호스트가 404 상태로 내보내는 화면. 검색에 올리지 않는다 */
const nf = notFoundRoute('en');
write(join(dist, '404.html'), withPreload(applyBody(applyMeta(template, nf, 'en'), pageBody(nf.body!, 'en')), nf.body!, 'en'));

/* 문서 원본: /docs/<묶음>/<slug>.md 와 .ko.md. 한국어 짝이 없으면 영어 원본을 그대로 둔다 */
for (const [i, d] of docs.en.entries()) {
  write(join(dist, d.path + '.md'), d.md);
  write(join(dist, d.path + '.ko.md'), docs.ko[i].md);
}

write(join(dist, 'sitemap.xml'), buildSitemap([...en.map((r) => r.path), '/tools/stamp/', '/tools/tone/', '/tools/measure/sample/', '/tools/ting/', '/tools/100/', '/tools/that-night/', '/tools/opened-100/', '/tools/lotto/', '/tools/year-meal/', '/tools/day-off/', '/tools/tape/', '/tools/lunch/', ...SAMPLES.map((s) => s.href)]));
write(join(dist, 'robots.txt'), buildRobots());
write(join(dist, 'llms.txt'), buildLlms(docs.en));
write(join(dist, 'llms-full.txt'), buildLlmsFull(docs.en));
write(join(dist, 'rss.xml'), buildRss(60, 'en'));
write(join(dist, 'rss.ko.xml'), buildRss(60, 'ko'));
console.log(`prerender: ${en.length} routes, ${ko.length} ko routes, ${docs.en.length} docs, sitemap, robots, llms, llms-full, rss`);
