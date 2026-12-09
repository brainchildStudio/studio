import { expect, test } from 'vitest';
import { DEFAULT_DIALS, dialsToQuery, parseDials } from './engine.ts';

test('복사 링크에 빈 값이 없다', () => {
  const d = { ...DEFAULT_DIALS, hue: 274, primary: null, paper: 'tint' as const };
  const q = dialsToQuery(d);
  expect(q).not.toMatch(/(^|&)[a-z]+=(&|$)/);
  expect(q).not.toContain('pri');
  expect(parseDials(new URLSearchParams(q))).toEqual(d);
});

test('색을 비웠고 hue 가 기본값이어도 링크로 이어진다', () => {
  const d = { ...DEFAULT_DIALS, primary: null };
  expect(parseDials(new URLSearchParams(dialsToQuery(d))).primary).toBeNull();
});
