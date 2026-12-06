import { expect, test } from 'vitest';
import { SITE, WORKS } from '../src/content/index.ts';
import { GROUPS, headings } from '../src/content/docs/parse.ts';
import { readDocs } from '../scripts/read-docs.ts';
import { readFileSync } from 'node:fs';
import { applyMeta, buildLlms, buildRoutes, buildRss, buildSitemap, docText, notFoundRoute, pageUrl } from '../scripts/site.ts';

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
  for (const path of ['/tools/stamp/', '/tools/tone/', '/tools/measure/sample/']) {
    const html = readFileSync(new URL(`../public${path}index.html`, import.meta.url), 'utf8');
    expect(canonicalOf(html), path).toBe(SITE + path);
    expect(html, path).toMatch(/<meta name="description" content="[^"]{20,}"/);
    expect(html, path).toContain('/tools/shell.js');
  }
});

test('sitemap 과 rss 가 만들어진다', () => {
  expect(buildSitemap(['/', '/log'])).toContain(`<loc>${SITE}/log</loc>`);
  const rss = buildRss(5);
  expect(rss.match(/<item>/g)?.length).toBe(5);
});
