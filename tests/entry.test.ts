import { describe, expect, it } from 'vitest';
import { buildContent, SPOT_WORK_SLUGS, WORK_SLUGS } from '../src/atelier/content.ts';
import { existsSync } from 'node:fs';
import { ALL, ANCHORS, APP_BOWLS, LAYOUT, SPOTS, isStation } from '../src/atelier/data.ts';
import { APPS } from '../src/content/apps.ts';
import { SPOT_NAMES } from '../src/atelier/copy.ts';
import { PAST, PAST_NOTE } from '../src/content/home.ts';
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

  it('tour order: Fettle first, shelf and apps before the end, old stations are anchors only', () => {
    expect(SPOTS.map((x) => x.id)).toEqual(['overview', 'fettle', 'type-to-make', 'livery', 'radar', 'icon-pack', 'shelf', 'apps', 'end']);
    expect(ANCHORS.map((x) => x.id)).toEqual(['wedge', 'pinch', 'kiln']);
    expect(ALL).toHaveLength(SPOTS.length + ANCHORS.length);
    for (const id of ['wedge', 'pinch', 'kiln']) expect(SPOTS.some((x) => x.id === id)).toBe(false);
  });
  it('shelf is a station but not a work', () => {
    const shelf = SPOTS.find((x) => x.id === 'shelf')!;
    expect(isStation(shelf)).toBe(true);
    expect(shelf.radius).toBeGreaterThan(0);
    expect(SPOT_WORK_SLUGS).not.toContain('shelf');
  });
  it('every spot has a name and every station has a card', () => {
    for (const x of SPOTS) expect(SPOT_NAMES[x.id]).toBeTruthy();
    for (const lang of ['ko', 'en'] as const) {
      const c = buildContent(lang);
      expect(c.spots).toHaveLength(SPOTS.length);
      const shelf = c.spots.find((x) => x.id === 'shelf')!;
      expect(shelf.rows?.map((r) => r.id)).toEqual(PAST);
      for (const r of shelf.rows!) expect(r.state && r.note).toBeTruthy();
    }
  });
});

describe('apps on the bowl rack', () => {
  it('rack is a station but not a work, and its stand is walkable', () => {
    const rack = SPOTS.find((x) => x.id === 'apps')!;
    expect(rack.kind).toBe('rack');
    expect(isStation(rack)).toBe(true);
    expect(SPOT_WORK_SLUGS).not.toContain('apps');
    const [sx, sz] = rack.stand!;
    expect(Math.hypot(sx - rack.x, sz - rack.z)).toBeLessThan(rack.radius!);
    const R = 0.3;
    for (const c of LAYOUT.colliders) expect(Math.abs(sx - c.x) < c.hx + R && Math.abs(sz - c.z) < c.hz + R).toBe(false);
    for (const o of SPOTS) {
      if (o === rack || !isStation(o)) continue;
      expect(Math.hypot(o.x - rack.x, o.z - rack.z)).toBeGreaterThanOrEqual(o.radius! + rack.radius!);
    }
  });
  it('four apps, one bowl each inside the top board, no old baked pots in the way', () => {
    expect(APPS.map((a) => a.id)).toEqual(['subway', 'fillo', 'runpop', 'akasha']);
    expect(APP_BOWLS.xs).toHaveLength(APPS.length);
    const baked = [1.96, 2.32, 2.68, 3.04]; // 구운 항아리 가운데 x (z 4.25), 맨 위 판 반지름 최대 0.168
    for (const x of APP_BOWLS.xs) {
      expect(x - APP_BOWLS.r).toBeGreaterThan(1.72);
      expect(x + APP_BOWLS.r).toBeLessThan(3.28);
      for (const b of baked) expect(Math.hypot(x - b, APP_BOWLS.z - 4.25)).toBeGreaterThan(APP_BOWLS.r + 0.168 * 0.5);
    }
    expect(APP_BOWLS.z + APP_BOWLS.r).toBeLessThan(4.52);
    expect(APP_BOWLS.h).toBeGreaterThanOrEqual(0.15);
    expect(APP_BOWLS.h).toBeLessThanOrEqual(0.25);
  });
  it('card rows: name, one line, open link and an icon file that exists, both languages', () => {
    for (const lang of ['ko', 'en'] as const) {
      const rack = buildContent(lang).spots.find((x) => x.id === 'apps')!;
      expect(rack.rows?.map((r) => r.id)).toEqual(APPS.map((a) => a.id));
      for (const r of rack.rows!) {
        expect(r.name && r.note).toBeTruthy();
        expect(r.open).toMatch(/^https:\/\//);
        expect(existsSync(new URL('../public' + r.icon, import.meta.url))).toBe(true);
        expect(r.name + r.note).not.toContain('\u2014');
      }
    }
  });
});

describe('past work shelf shares the list copy', () => {
  it('PAST entries are real works with a note, in shelf order', () => {
    expect(PAST).toEqual(['kiln', 'wedge', 'pinch']);
    for (const id of PAST) {
      expect(WORK_SLUGS).toContain(id);
      for (const k of ['ko', 'en'] as const) expect(PAST_NOTE[id].note[k].length).toBeGreaterThan(0);
    }
  });
});

describe('home audience line', () => {
  it('first-visit dialog and overview card carry the audience in both languages', () => {
    for (const lang of ['ko', 'en'] as const) {
      const c = buildContent(lang);
      expect(c.ui.audience).toContain('Claude Code');
      expect(c.ui.audience).toContain('Codex');
      expect(c.ui.audienceLine.length).toBeGreaterThan(0);
      expect(c.ui.startFettle.length).toBeGreaterThan(0);
      expect(c.spots[0].short).toMatch(lang === 'ko' ? /지난 작업 선반/ : /shelf of past work/);
      for (const v of [c.ui.audience, c.ui.audienceSub, c.ui.audienceLine, c.spots[0].short]) expect(v).not.toContain('\u2014');
    }
  });
});
