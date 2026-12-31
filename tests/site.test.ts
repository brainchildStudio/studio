import { expect, test } from 'vitest';
import { LOG, SITE, WORKS } from '../src/content/index.ts';
import { docsByWork, workOfDoc } from '../src/content/docs/by-work.ts';
import { GROUPS, headings } from '../src/content/docs/parse.ts';
import { readDocs } from '../scripts/read-docs.ts';
import { existsSync, readFileSync } from 'node:fs';
import { PAST, PAST_NOTE } from '../src/content/home.ts';
import { SAMPLES } from '../src/content/samples.ts';
import { phoneShots, RATIO } from '../src/components/phone-shots.ts';
import { TOOLS } from '../src/content/tools.ts';
import { STATUS } from '../src/content/ui.ts';
import { applyMeta, buildLlms, buildLlmsFull, buildRoutes, buildRss, buildSitemap, docText, notFoundRoute, pageUrl } from '../scripts/site.ts';

const docs = readDocs();
const TEMPLATE =
  '<!doctype html>\n<html lang="en">\n  <head>\n    <title>x</title>\n    <meta name="description" content="x" />\n    <meta property="og:site_name" content="BrainChild Studio" />\n  </head>\n</html>';

test('문서는 아는 묶음에 있고 제목, 요약, 본문이 있다', () => {
  expect(docs.en.length).toBeGreaterThan(0);
  expect(docs.ko.length).toBe(docs.en.length);
  expect(new Set(docs.en.map((d) => d.path)).size).toBe(docs.en.length);
  for (const d of [...docs.en, ...docs.ko]) {
    expect(GROUPS.some((g) => g.id === d.group), d.path).toBe(true);
    expect(d.title, d.path).toBeTruthy();
    expect(d.summary, d.path).toBeTruthy();
    expect(docText(d).length, d.path).toBeGreaterThan(0);
  }
});

test('문서 안 제목 id 는 한 문서에서 겹치지 않는다', () => {
  for (const d of [...docs.en, ...docs.ko]) {
    const ids = headings(d.body).map((h) => h.id);
    expect(new Set(ids).size, d.path).toBe(ids.length);
  }
});

test('문서에 개인 경로나 줄표가 없다', () => {
  for (const d of [...docs.en, ...docs.ko]) {
    expect(d.raw, d.path).not.toMatch(/\/Users\/|\u2014|Jiyu|지유/);
    expect(d.md, d.path).not.toMatch(/\/Users\/|\u2014|Jiyu|지유/);
  }
});

test('llms.txt 에 작업, 도구, 문서 원본 주소가 다 들어간다', () => {
  const txt = buildLlms(docs.en);
  for (const w of WORKS) expect(txt).toContain(`${SITE}/works/${w.slug}`);
  for (const d of docs.en) expect(txt).toContain(`${SITE}${d.path}.md`);
  expect(txt).toContain('/tools/stamp/');
  expect(txt).not.toMatch(/undefined|\u2014/);
});

test('경로마다 제목, 설명, 그림이 있고 두 언어의 경로가 같다', () => {
  const en = buildRoutes('en', docs.en);
  const ko = buildRoutes('ko', docs.ko);
  expect(ko.map((r) => r.path)).toEqual(en.map((r) => r.path));
  for (const r of [...en, ...ko]) {
    expect(r.title && r.description, r.path).toBeTruthy();
    expect(r.image.startsWith(SITE)).toBe(true);
  }
  for (const w of WORKS) expect(en.find((r) => r.path === '/works/' + w.slug)?.image).toBe(SITE + w.meta.og);
});

test('메타를 두 번 입혀도 결과가 같고 canonical 이 그 경로다', () => {
  const m = buildRoutes('en', docs.en).find((r) => r.path === '/works/kiln')!;
  const once = applyMeta(TEMPLATE, m);
  expect(applyMeta(once, m)).toBe(once);
  expect(once).toContain(`<link rel="canonical" href="${SITE}/works/kiln" />`);
  expect(applyMeta(TEMPLATE, m, 'ko')).toContain(`href="${SITE}/works/kiln?lang=ko"`);
});

const canonicalOf = (html: string) => html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];

test('모든 경로의 canonical 이 자기 주소다', () => {
  for (const lang of ['en', 'ko'] as const) {
    const routes = buildRoutes(lang, docs[lang]);
    expect(new Set(routes.map((r) => r.description)).size, lang).toBeGreaterThan(routes.length / 2);
    for (const r of routes) {
      const html = applyMeta(TEMPLATE, r, lang);
      expect(canonicalOf(html), r.path).toBe(pageUrl(r.path, lang));
      expect(html, r.path).toContain(`<meta property="og:url" content="${pageUrl(r.path, lang)}" />`);
      expect(html, r.path).not.toContain('noindex');
    }
  }
});

test('없는 경로 화면은 noindex 이고 canonical 이 없다', () => {
  for (const lang of ['en', 'ko'] as const) {
    const html = applyMeta(TEMPLATE, notFoundRoute(lang), lang);
    expect(html).toContain('noindex');
    expect(canonicalOf(html)).toBeUndefined();
  }
});

test('도구 화면의 canonical 이 자기 주소다', () => {
  for (const path of ['/tools/stamp/', '/tools/tone/', '/tools/measure/sample/', '/tools/ting/']) {
    const html = readFileSync(new URL(`../public${path}index.html`, import.meta.url), 'utf8');
    expect(canonicalOf(html), path).toBe(SITE + path);
    expect(html, path).toMatch(/<meta name="description" content="[^"]{20,}"/);
    expect(html, path).toContain('/tools/shell.js');
  }
});

test('샘플: 파일이 있고, 완성본만 검색에 올라간다', () => {
  const pub = (p: string) => new URL('../public' + p, import.meta.url);
  expect(existsSync(pub('/samples/index.html'))).toBe(false); // 있으면 /samples 화면을 덮는다
  const llms = buildLlms(docs.en);
  for (const s of SAMPLES) {
    const html = readFileSync(pub(s.href + 'index.html'), 'utf8');
    expect(canonicalOf(html), s.href).toBe(SITE + s.href);
    expect(html, s.href).not.toContain('noindex');
    expect(html, s.href).toContain('href="/samples"');
    expect(llms).toContain(SITE + s.href);
    for (const f of [s.shot.src, s.shot.small, s.shot.phone]) expect(existsSync(pub(f)), f).toBe(true);
    for (const x of s.path?.steps ?? []) {
      const step = readFileSync(pub(x.href + 'index.html'), 'utf8');
      expect(step, x.href).toContain('<meta name="robots" content="noindex" />');
      expect(step, x.href).toContain('href="/samples"');
      expect(existsSync(pub(x.src)), x.src).toBe(true);
    }
  }
});

test('sitemap 과 rss 가 만들어진다', () => {
  expect(buildSitemap(['/', '/log'])).toContain(`<loc>${SITE}/log</loc>`);
  const rss = buildRss(5);
  expect(rss.match(/<item>/g)?.length).toBe(5);
});

test('작업 문서는 모두 작업에 묶이고, Fettle만 참고 8편이 본편 셋 뒤에 온다', () => {
  for (const list of [docs.en, docs.ko]) {
    for (const d of list.filter((x) => x.group === 'works')) expect(workOfDoc(d), d.path).toBeTruthy();
    const by = docsByWork(list);
    for (const { work, main, ref } of by) {
      expect(main.map((d) => d.slug), work.slug).toEqual(['overview', 'install', 'use'].map((p) => work.slug + '-' + p));
      expect(ref.length, work.slug).toBe(work.slug === 'fettle' ? 8 : 0);
      expect(list.filter((d) => d.ref).length).toBe(8);
      /* 참고편은 같은 작업의 본편 뒤, 다른 작업 앞 */
      const at = (d: (typeof list)[number]) => list.indexOf(d);
      for (const r of ref) {
        expect(r.ref, r.path).toBe(true);
        for (const m of main) expect(at(r), r.path).toBeGreaterThan(at(m));
        const next = by[by.findIndex((x) => x.work === work) + 1];
        if (next?.main[0]) expect(at(r), r.path).toBeLessThan(at(next.main[0]));
      }
      for (const m of main) expect(m.ref, m.path).toBe(false);
    }
  }
});

test('AI 용 원본은 frontmatter 없이 제목과 본문이고 사이트 안 링크는 전체 주소다', () => {
  for (const d of [...docs.en, ...docs.ko]) {
    expect(d.md.startsWith('# ' + d.title + '\n\n'), d.path).toBe(true);
    expect(d.md, d.path).not.toMatch(/^---$/m);
    expect(d.md, d.path).not.toMatch(/^::[\w-]+::$/m);
    expect(d.md, d.path).not.toMatch(/\]\(\/(?!\/)/);
  }
});

test('llms.txt 는 문서를 작업 이름 아래로 묶고 Fettle 참고 8편을 따로 나열한다', () => {
  const txt = buildLlms(docs.en);
  for (const w of WORKS) expect(txt).toContain('### ' + w.name.en + '\n');
  const fettle = txt.slice(txt.indexOf('### Fettle'));
  const block = fettle.slice(0, fettle.indexOf('\n\n### '));
  expect(block).toContain('Reference (8):');
  expect(block.match(/\.md\)/g)?.length).toBe(11);
  expect(txt).toContain(SITE + '/llms-full.txt');
  expect(txt).toContain(SITE + '/docs/works/kiln-use.md');
});

test('llms-full.txt 에 영어 문서 원문이 전부 이어 붙는다', () => {
  const txt = buildLlmsFull(docs.en);
  for (const d of docs.en) {
    expect(txt, d.path).toContain('Source: ' + SITE + d.path + '\n\n# ' + d.title + '\n');
    expect(txt, d.path).toContain(d.md.trimEnd());
  }
  expect(txt).not.toMatch(/undefined|\u2014/);
});

import { applyBody, mdHtml, pageBody } from '../scripts/body.ts';

test('작업 주소 본문에 제목, 소개, 기능 제목이 구워진다', () => {
  for (const lang of ['en', 'ko'] as const) {
    for (const r of buildRoutes(lang, docs[lang])) {
      if (r.body?.kind !== 'work') continue;
      const w = r.body.work;
      const html = pageBody(r.body, lang);
      expect(html, r.path).toContain(`<h1>${w.name[lang].replace(/&/g, '&amp;')}</h1>`);
      for (const f of w.features) expect(html, r.path).toContain(f.title[lang].replace(/&/g, '&amp;').replace(/</g, '&lt;'));
    }
  }
});

test('문서 첫 주소에 작업 호환표가 구워진다', () => {
  for (const lang of ['en', 'ko'] as const) {
    const r = buildRoutes(lang, docs[lang]).find((x) => x.body?.kind === 'docs')!;
    const html = pageBody(r.body!, lang);
    expect(html).toContain('<table>');
    expect(html.match(/<tr>/g)?.length).toBe(WORKS.length + 1);
    for (const w of WORKS) expect(html).toContain(w.fit.need[lang]);
  }
});

test('모든 주소에 본문이 있고 #root 에 들어간다', () => {
  const t = TEMPLATE.replace('</html>', '<body><div id="root"></div></body></html>');
  for (const lang of ['en', 'ko'] as const) {
    for (const r of buildRoutes(lang, docs[lang])) {
      expect(r.body, r.path).toBeTruthy();
      const html = applyBody(applyMeta(t, r, lang), pageBody(r.body!, lang));
      expect(html, r.path).toMatch(/<div id="root"><div class="pre">[\s\S]*<h1>/);
      expect(html.match(/<h1>/g)?.length, r.path).toBe(1);
    }
  }
});

test('작업 문서의 공유 그림은 그 작업 것이다', () => {
  for (const r of buildRoutes('en', docs.en)) {
    if (r.body?.kind !== 'doc') continue;
    const w = workOfDoc(r.body.doc);
    if (w) expect(r.image, r.path).toBe(SITE + w.meta.og);
  }
});

test('md 를 HTML 로: 제목, 목록, 코드, 표, 링크는 이스케이프된다', () => {
  const html = mdHtml('## A <b>\n\n- one `x<y`\n\n```sh\nnpm create wedge\n```\n\n| a | b |\n|---|---|\n| [l](/docs) | 2 |', 'ko');
  expect(html).toContain('<h2 id="a-b">A &lt;b&gt;</h2>');
  expect(html).toContain('<code>x&lt;y</code>');
  expect(html).toContain('<pre><code>npm create wedge</code></pre>');
  expect(html).toContain('<a href="/docs?lang=ko">l</a>');
});

test('RSS: 언어별 피드, 항목마다 설명과 로그 줄 주소, 같은 날 시각은 모두 다르다', () => {
  for (const lang of ['en', 'ko'] as const) {
    const rss = buildRss(60, lang);
    const items = rss.split('<item>').slice(1);
    expect(items.length).toBe(Math.min(60, LOG.length));
    const links = items.map((x) => /<link>([^<]+)<\/link>/.exec(x)![1]);
    expect(new Set(links).size, lang).toBe(links.length);
    for (const [i, x] of items.entries()) {
      expect(x, lang).toMatch(/<description>[^<]+<\/description>/);
      expect(links[i]).toContain('/log' + (lang === 'ko' ? '?lang=ko' : '') + '#' + LOG[i].id);
    }
    const dates = items.map((x) => /<pubDate>([^<]+)</.exec(x)![1]);
    expect(new Set(dates).size, lang).toBe(dates.length);
    expect(rss).toContain(`<language>${lang}</language>`);
  }
  expect(buildRss(60, 'ko')).toContain('/rss.ko.xml" rel="self"');
});

test('로그 줄 id 는 겹치지 않는다', () => {
  expect(new Set(LOG.map((l) => l.id)).size).toBe(LOG.length);
});

test('한국어판 머리의 구독 링크는 한국어 피드', () => {
  const t = TEMPLATE.replace('</head>', '<link rel="alternate" type="application/rss+xml" title="x" href="/rss.xml" />\n</head>');
  const [r] = buildRoutes('ko', docs.ko);
  expect(applyMeta(t, r, 'ko')).toContain('href="/rss.ko.xml"');
  expect(applyMeta(t, buildRoutes('en', docs.en)[0], 'en')).toContain('href="/rss.xml"');
});

test('/tools 와 /works 는 이 사이트 목록으로, 옛 하위 주소는 전처럼 넘긴다', () => {
  const { redirects } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as { redirects: { source: string; destination: string; permanent?: boolean }[] };
  const of = (source: string) => redirects.filter((r) => r.source === source);
  for (const [source, destination] of [['/tools', '/#tools'], ['/works', '/#works']]) {
    expect(of(source)).toHaveLength(1);
    expect(of(source)[0]).toMatchObject({ destination, permanent: false });
  }
  /* /tools/ 아래에서 넘기는 것은 옛 놀이 넷과 「100으로 줄이면」에 합친 셋뿐이다. 도구 화면(/tools/stamp/ 등)은 걸리지 않는다 */
  const merged = ['/tools/now-100', '/tools/talk100', '/tools/same-answer'];
  const under = redirects.filter((r) => r.source.startsWith('/tools/'));
  expect(under.map((r) => r.source).sort()).toEqual([...merged, '/tools/:slug(saju|mbti|tarot|gunghap)'].sort());
  for (const r of under) expect(r.destination).toContain(merged.includes(r.source) ? '/tools/100/' : 'v8.brainchild.studio');
  for (const t of TOOLS) expect(merged).not.toContain((t.href ?? '').replace(/\/$/, ''));
  for (const t of TOOLS) expect(t.href).not.toMatch(/^\/tools\/(saju|mbti|tarot|gunghap)\//);
});

test('지난 작업: 상태와 안내가 메뉴, 문서, 미리 굽는 본문에서 같다', () => {
  expect(WORKS.filter((w) => w.status === 'past').map((w) => w.id).sort()).toEqual([...PAST].sort());
  expect([STATUS.past.ko, STATUS.past.en]).toEqual(['지난 작업', 'Past work']);
  for (const lang of ['ko', 'en'] as const) {
    const pick = docs[lang].find((d) => d.path === '/docs/start/pick-a-work')!;
    for (const w of WORKS) {
      const label = STATUS[w.status][lang];
      const over = docs[lang].find((d) => d.slug === w.slug + '-overview')!;
      expect(over.raw, w.slug + lang).toContain(`${lang === 'ko' ? '상태' : 'Status'}: ${label}`);
      expect(pick.raw.split('\n').find((l) => l.includes(over.path + ')')), w.slug + lang).toMatch(new RegExp(`\\| ${label} \\|$`));
      const pages = [pageBody({ kind: 'work', work: w }, lang), pageBody({ kind: 'doc', doc: over }, lang)];
      for (const html of pages) {
        if (w.status !== 'past') continue;
        expect(html).toContain(PAST_NOTE[w.id].note[lang]);
        if (PAST_NOTE[w.id].next) expect(html).toContain(`/works/${PAST_NOTE[w.id].next}`);
      }
    }
    /* 조사는 영문 이름에 붙인다 */
    for (const { state, note } of Object.values(PAST_NOTE)) expect(state.ko + note.ko).not.toMatch(/[A-Za-z0-9] (은|는|이|가|을|를|로|에서)(\s|$)/);
  }
});

test('폰 상세의 그림은 단계의 캡처이고 자를 자리가 그림 안에 있다', () => {
  for (const w of WORKS) {
    expect(w.phone.length, w.id).toBeGreaterThan(1);
    expect(new Set(w.phone.map((p) => p.src)).size, w.id).toBe(w.phone.length);
    for (const s of phoneShots(w)) {
      expect(existsSync(new URL('../public' + s.src, import.meta.url)), s.src).toBe(true);
      const [x, y, cw] = s.crop;
      expect(Math.min(x, y), s.src).toBeGreaterThanOrEqual(0);
      expect(x + cw, s.src).toBeLessThanOrEqual(s.w);
      expect(y + cw / RATIO, s.src).toBeLessThanOrEqual(s.h);
      for (const l of [s.name, s.cap, s.alt]) expect(l.en && l.ko, s.src).toBeTruthy();
    }
  }
});
