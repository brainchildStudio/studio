import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { readdirSync } from 'node:fs';
import { LOG, WORKS, workById } from '../src/content/index.ts';
import { WORK_INDEX } from '../src/content/lite.ts';
import { TOOLS } from '../src/content/tools.ts';
import { ROOT } from '../scripts/read-docs.ts';

const pub = (p: string) => existsSync(join(ROOT, 'public', p));

test('작업마다 slug, 번호, 색, 한 줄이 있고 겹치지 않는다', () => {
  expect(new Set(WORKS.map((w) => w.slug)).size).toBe(WORKS.length);
  expect(new Set(WORKS.map((w) => w.id)).size).toBe(WORKS.length);
  for (const w of WORKS) {
    expect(w.slug).toMatch(/^[a-z0-9-]+$/);
    expect(w.line.en && w.line.ko).toBeTruthy();
    expect(w.color.w).toMatch(/^#|^oklch|^rgb/);
    expect(w.steps.length).toBeGreaterThan(0);
  }
});

test('작업마다 소개 문단과 기능 3~6개가 두 언어로 있고 em-dash 가 없다', () => {
  for (const w of WORKS) {
    expect(w.about.length, w.slug).toBeGreaterThan(0);
    expect(w.features.length, w.slug).toBeGreaterThanOrEqual(3);
    expect(w.features.length, w.slug).toBeLessThanOrEqual(6);
    const texts = [...w.about, ...w.features.flatMap((f) => [f.title, f.body])];
    for (const x of texts) {
      expect(x.en && x.ko, w.slug).toBeTruthy();
      expect(x.en + x.ko).not.toContain('\u2014');
    }
  }
});

test('faq 가 있으면 4~6개이고 질문과 답이 두 언어로 있으며 em-dash 가 없다', () => {
  expect(WORKS.filter((w) => w.faq).length).toBeGreaterThanOrEqual(2);
  for (const w of WORKS) {
    if (!w.faq) continue;
    expect(w.faq.length, w.slug).toBeGreaterThanOrEqual(4);
    expect(w.faq.length, w.slug).toBeLessThanOrEqual(6);
    for (const f of w.faq) {
      for (const x of [f.q, f.a]) {
        expect(x.en && x.ko, w.slug).toBeTruthy();
        expect(x.en + x.ko).not.toContain('\u2014');
      }
    }
  }
});

test('작업마다 아이콘, OG 그림, 파비콘 파일이 public 에 있다', () => {
  for (const w of WORKS) {
    for (const f of [w.meta.icon, w.meta.og, w.meta.fav32, w.meta.fav16, w.meta.fav32svg, w.meta.fav16svg, w.meta.touch]) {
      if (f) expect(pub(f), w.slug + ' ' + f).toBe(true);
    }
  }
});

test('단계에 쓰는 화면 파일이 있다', () => {
  for (const w of WORKS) {
    for (const s of w.steps) {
      for (const b of s.blocks) {
        if (b.t === 'shot') expect(pub(b.src), b.src).toBe(true);
        if (b.t === 'live') expect(pub(b.poster), b.poster).toBe(true);
      }
    }
    for (const l of w.log) if (l.img) expect(pub(l.img), l.img).toBe(true);
  }
});

test('로그 줄은 모두 있는 작업을 가리키고 날짜 형식이 맞다', () => {
  expect(LOG.length).toBeGreaterThan(0);
  for (const l of LOG) {
    expect(workById(l.w), l.w).toBeTruthy();
    expect(l.d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(l.en && l.ko).toBeTruthy();
  }
});

test('공개 도구는 정적 화면이 있다', () => {
  for (const t of TOOLS) if (t.status === 'live' && t.href) expect(pub(t.href.split('?')[0] + 'index.html'), t.href).toBe(true);
});

test('가벼운 작업 목록(lite.ts)이 전체 작업과 같은 순서이고 가벼운 항목이 같다', () => {
  expect(WORK_INDEX.map((w) => w.id)).toEqual(WORKS.map((w) => w.id));
  for (const [i, lite] of WORK_INDEX.entries()) {
    const { id, slug, no, status, name, short, line, color, meta, fit } = WORKS[i];
    expect(lite, lite.slug).toEqual({ id, slug, no, status, name, short, line, color, meta, fit });
  }
  /* 작업 파일마다 .meta.ts 짝이 있다 */
  const dir = join(ROOT, 'src/content/works');
  const files = readdirSync(dir);
  for (const f of files.filter((x) => !x.endsWith('.meta.ts'))) {
    expect(files, f).toContain(f.replace(/\.ts$/, '.meta.ts'));
  }
  expect(files.filter((x) => x.endsWith('.meta.ts')).length).toBe(WORKS.length);
});

test('작업마다 형태와 필요한 것이 빈칸 없이 영한 둘 다 있다', () => {
  for (const w of WORKS) {
    expect(w.fit.form.length, w.slug).toBeGreaterThan(0);
    for (const l of [...w.fit.form, w.fit.need, ...(w.fit.extra ? [w.fit.extra] : [])]) {
      expect(l.en.trim(), w.slug).toBeTruthy();
      expect(l.ko.trim(), w.slug).toBeTruthy();
    }
  }
});

test('작업마다 복사 한 줄과 요청문이 있고, 요청문 주소 뒤에 조사가 붙지 않는다', () => {
  for (const w of WORKS) {
    expect(w.quick.line.trim(), w.slug).toBeTruthy();
    expect(w.quick.ask.en.trim(), w.slug).toBeTruthy();
    expect(w.quick.ask.ko, w.slug).not.toMatch(/https:\/\/\S+[가-힣]/);
  }
});

test('type-to-make 소개와 문서는 Gemini CLI 와 npm 설치 줄을 남기지 않는다', () => {
  const dir = join(ROOT, 'src/content/docs/works');
  const docs = readdirSync(dir)
    .filter((f) => f.startsWith('type-to-make-'))
    .map((f) => readFileSync(join(dir, f), 'utf8'));
  const text = JSON.stringify(workById('type-to-make')) + docs.join('\n');
  expect(text).not.toMatch(/Gemini CLI|gemini-cli|@openai\/codex/);
  expect(text).toContain('antigravity.google/cli/install.sh');
});
