import { expect, test } from 'vitest';
import { daysSince, freshLabel, newest } from './fresh.ts';

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h, 30);

test('오늘, 어제, N일 전', () => {
  expect(freshLabel('2026-12-09', at(2026, 12, 9), 'ko')).toBe('오늘 업데이트');
  expect(freshLabel('2026-12-08', at(2026, 12, 9), 'ko')).toBe('어제 업데이트');
  expect(freshLabel('2026-12-06', at(2026, 12, 9), 'ko')).toBe('3일 전 업데이트');
  expect(freshLabel('2026-12-09', at(2026, 12, 9), 'en')).toBe('Updated today');
  expect(freshLabel('2026-12-08', at(2026, 12, 9), 'en')).toBe('Updated yesterday');
  expect(freshLabel('2026-12-06', at(2026, 12, 9), 'en')).toBe('Updated 3 days ago');
});

test('시각과 상관없이 날짜만 본다', () => {
  expect(daysSince('2026-12-08', at(2026, 12, 9, 0))).toBe(1);
  expect(daysSince('2026-12-08', at(2026, 12, 9, 23))).toBe(1);
});

test('달, 해 경계', () => {
  expect(daysSince('2026-11-30', at(2026, 12, 1))).toBe(1);
  expect(daysSince('2026-12-31', at(2027, 1, 1))).toBe(1);
  expect(daysSince('2026-02-28', at(2026, 3, 1))).toBe(1);
  expect(daysSince('2028-02-28', at(2028, 3, 1))).toBe(2);
  expect(freshLabel('2026-11-20', at(2026, 12, 9), 'en')).toBe('Updated 19 days ago');
});

test('30일을 넘으면 날짜, 미래는 오늘', () => {
  expect(freshLabel('2026-11-09', at(2026, 12, 9), 'ko')).toBe('30일 전 업데이트');
  expect(freshLabel('2026-11-08', at(2026, 12, 9), 'ko')).toBe('11월 8일 업데이트');
  expect(freshLabel('2026-11-08', at(2026, 12, 9), 'en')).toBe('Updated Nov 8');
  expect(daysSince('2026-12-10', at(2026, 12, 9))).toBe(0);
});

test('가장 최근 날짜', () => {
  expect(newest(['2026-12-01', '2026-12-08', '2026-11-30'])).toBe('2026-12-08');
  expect(newest([])).toBe('');
  expect(freshLabel('', at(2026, 12, 9), 'ko')).toBe('');
});
