import { describe, expect, it } from 'vitest';
import { SPOT_WORK_SLUGS, WORK_SLUGS } from '../src/atelier/content.ts';
import { homeAction, parseEntry } from '../src/atelier/entry.ts';

describe('entry memory', () => {
  it('parseEntry accepts only the two values', () => {
    expect(parseEntry('list')).toBe('list');
    expect(parseEntry('atelier')).toBe('atelier');
    expect(parseEntry('x')).toBeNull();
    expect(parseEntry(null)).toBeNull();
  });
  it('homeAction', () => {
    expect(homeAction(null, '')).toBe('redirect'); // 기본 홈은 공방
    expect(homeAction('list', '')).toBe('none');
    expect(homeAction('atelier', '')).toBe('redirect');
    expect(homeAction('atelier', '?stay')).toBe('none');
    expect(homeAction(null, '?stay&lang=ko')).toBe('none');
    expect(homeAction('atelier', '?lang=ko')).toBe('redirect');
  });
});

describe('atelier spots', () => {
  it('every work spot maps to a real work slug', () => {
    for (const s of SPOT_WORK_SLUGS) expect(WORK_SLUGS).toContain(s);
  });
});
