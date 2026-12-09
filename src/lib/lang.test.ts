import { expect, test } from 'vitest';
import { explicitLang, resolveLang } from './lang.ts';

test('주소에 적은 언어만 고른 언어로 인정한다', () => {
  expect(explicitLang('ko')).toBe('ko');
  expect(explicitLang('en')).toBe('en');
  expect(explicitLang('fr')).toBeNull();
  expect(explicitLang('')).toBeNull();
  expect(explicitLang(null)).toBeNull();
});

test('주소 값이 저장된 값보다 앞선다', () => {
  expect(resolveLang('en', 'ko')).toBe('en');
  expect(resolveLang('x', 'ko')).toBe('ko');
});
