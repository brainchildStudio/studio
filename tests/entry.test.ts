import { describe, expect, it } from 'vitest';
import { buildContent, SPOT_WORK_SLUGS, WORK_SLUGS } from '../src/atelier/content.ts';
import { existsSync } from 'node:fs';
import { ALL, ANCHORS, ANNEX, SHELF_TILES, SPOTS, isStation, spotForHash } from '../src/atelier/data.ts';
import { AREAS, COLLIDERS, resolve } from '../src/atelier/walk.ts';
import { ARRIVE, ENTRY, LANDING, climbPath, onStairs, samplePath, type Point } from '../src/atelier/stairs.ts';
import { APPS, MENCHI_WALK, SHELF_APPS } from '../src/content/apps.ts';
import { SPOT_NAMES } from '../src/atelier/copy.ts';
import { PAST, PAST_NOTE } from '../src/content/home.ts';
import { TOOLS } from '../src/content/tools.ts';
import { fettleEntry, homeAction, parseEntry, startsUpper, type UpState } from '../src/atelier/entry.ts';

describe('moving in to the Fettle bench', () => {
  it('waits while the studio is hidden behind another page', () => {
    for (const seen of [true, false]) for (const spot of [true, false]) expect(fettleEntry(seen, true, spot)).toBe('later');
  });
  it('happens only for a returning visitor whose address names no spot', () => {
    expect(fettleEntry(true, false, false)).toBe('now');
    expect(fettleEntry(true, false, true)).toBe('never');
    expect(fettleEntry(false, false, false)).toBe('never');
    expect(fettleEntry(false, false, true)).toBe('never');
  });
});

describe('fetching the upstairs', () => {
  const starts = (by: 'see' | 'pick') => (['idle', 'loading', 'ready', 'failed'] as UpState[]).filter((s) => startsUpper(s, by));
  it('passing by fetches once and never retries on its own', () => {
    expect(starts('see')).toEqual(['idle']);
  });
  it('picking the floor again retries after a failure, but not while loading or once ready', () => {
    expect(starts('pick')).toEqual(['idle', 'failed']);
  });
});

describe('entry memory', () => {
  it('parseEntry accepts only the two values', () => {
    expect(parseEntry('list')).toBe('list');
    expect(parseEntry('atelier')).toBe('atelier');
    expect(parseEntry('x')).toBeNull();
    expect(parseEntry(null)).toBeNull();
  });
  it('homeAction', () => {
    expect(homeAction(null, '', '')).toBe('redirect'); // 기본 홈은 공방
    expect(homeAction('list', '', '')).toBe('none');
    expect(homeAction('atelier', '', '')).toBe('redirect');
    expect(homeAction('atelier', '?stay', '')).toBe('none');
    expect(homeAction(null, '?stay&lang=ko', '')).toBe('none');
    expect(homeAction('atelier', '?lang=ko', '')).toBe('redirect');
    expect(homeAction(null, '', '#')).toBe('redirect'); // 자리 없는 # 은 해시가 아니다
  });
  it('a hash on / always means a spot in the list, so it never bounces to the studio', () => {
    for (const hash of ['#tools', '#works', '#log', '#fettle'])
      for (const search of ['', '?lang=ko', '?lang=en'])
        for (const entry of [null, 'atelier', 'list'] as const) expect(homeAction(entry, search, hash), search + hash).toBe('none');
  });
});

describe('atelier spots', () => {
  it('every work spot maps to a real work slug', () => {
    for (const s of SPOT_WORK_SLUGS) expect(WORK_SLUGS).toContain(s);
  });

  it('tour order: Fettle first, 1F tools then 2F apps, end upstairs, old stations are anchors only', () => {
    expect(SPOTS.filter((x) => x.floor === 1).map((x) => x.id)).toEqual(['overview', 'fettle', 'type-to-make', 'livery', 'radar', 'icon-pack', 'shelf']);
    expect(SPOTS.filter((x) => x.floor === 2).map((x) => x.id)).toEqual(['upstairs', 'menchi-walk', 'subway', 'fillo', 'runpop', 'akasha', 'slab', 'that-night', 'app-shelf', 'end']);
    expect(SPOTS.map((x) => x.floor)).toEqual([...SPOTS.map((x) => x.floor)].sort());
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

describe('first floor cards and names', () => {
  it('rail and tabs carry service names, place names stay on the card only', () => {
    for (const lang of ['ko', 'en'] as const) {
      const c = buildContent(lang);
      for (const id of SPOT_WORK_SLUGS) {
        const s = c.spots.find((x) => x.id === id)!;
        expect(s.rail, id).toBe(s.name.split(' 리버리')[0]);
        expect(s.rail, id).not.toBe(s.place);
        expect(s.tab, id).not.toBe(s.place);
        expect(s.short, id).toBeTruthy();
      }
    }
  });
  it('the shelf card picks from every small tool, then the past work, with no shared ids', () => {
    for (const lang of ['ko', 'en'] as const) {
      const spots = buildContent(lang).spots;
      const { tools = [], rows = [] } = spots.find((x) => x.id === 'shelf')!;
      expect(tools.map((r) => r.id)).toEqual(TOOLS.map((x) => x.id));
      for (const r of tools) {
        expect(r.name && r.note && r.svg && r.cta, r.id).toBeTruthy();
        expect(r.open, r.id).toMatch(lang === 'ko' ? /^\/tools\/.*[?&]lang=ko$/ : /^\/tools\/(?!.*lang=ko)/);
      }
      for (const r of rows) expect(r.open && r.detail && r.icon, r.id).toBeTruthy();
      expect(new Set([...tools, ...rows].map((r) => r.id)).size).toBe(tools.length + rows.length);
      expect(spots.filter((x) => x.tools)).toHaveLength(1);
      expect(homeAction(null, lang === 'ko' ? '?lang=ko' : '', '#tools')).toBe('none');
    }
  });
  it('standing at the past kiln opens no card', () => {
    for (const x of SPOTS.filter((s) => s.floor === 1 && isStation(s))) expect(Math.hypot(4.6 - x.x, 0.95 - x.z), x.id).toBeGreaterThan(x.radius);
  });
});

describe('apps upstairs', () => {
  it('every station stand is walkable on its floor and station radii do not overlap', () => {
    for (const x of SPOTS.filter(isStation)) {
      const [sx, sz] = x.stand;
      expect(Math.hypot(sx - x.x, sz - x.z), x.id).toBeLessThan(x.radius);
      const [rx, rz] = resolve(sx, sz, 0.3, COLLIDERS[x.floor], AREAS[x.floor]);
      expect(Math.hypot(rx - sx, rz - sz), x.id).toBeLessThan(1e-6);
      for (const o of SPOTS) {
        if (o === x || !isStation(o) || o.floor !== 2 || x.floor !== 2) continue;
        // 서는 곳이 남의 반경에 들어도 제 탁자가 더 가깝다 (카드는 가장 가까운 자리 것)
        const other = Math.hypot(sx - o.x, sz - o.z);
        if (other < o.radius) expect(Math.hypot(sx - x.x, sz - x.z), x.id + ' ' + o.id).toBeLessThan(other);
        // 종이 동네와 아카샤, 하늘 쟁반과 선로 자리는 붙어 있어 반경이 겹친다. 그 두 쌍만 예외
        if (['akasha,slab', 'subway,that-night'].includes([x.id, o.id].sort().join())) continue;
        expect(Math.hypot(o.x - x.x, o.z - x.z), x.id + ' ' + o.id).toBeGreaterThanOrEqual(o.radius + x.radius - 1e-6);
      }
    }
  });
  it('app shelf is a station but not a work, with one tile per app inside its width', () => {
    const shelf = SPOTS.find((x) => x.id === 'app-shelf')!;
    expect(shelf.kind).toBe('rack');
    expect(isStation(shelf)).toBe(true);
    expect(SPOT_WORK_SLUGS).not.toContain('app-shelf');
    expect(SHELF_APPS.map((a) => a.id)).toEqual(['menchikana', 'menchivoca', 'soonsak']);
    expect(SHELF_APPS.map((a) => a.tile)).toEqual([1, 2, 3]);
    for (const { tile } of SHELF_APPS) {
      const x = shelf.x + (tile - 1.5) * SHELF_TILES.dx;
      expect(x).toBeGreaterThan(shelf.bbox.min[0]);
      expect(x).toBeLessThan(shelf.bbox.max[0]);
    }
  });
  it('cards: seven apps and the walk, open links and icon files that exist, both languages', () => {
    expect(APPS.map((a) => a.id)).toEqual(['subway', 'fillo', 'runpop', 'akasha', 'menchikana', 'menchivoca', 'soonsak']);
    for (const lang of ['ko', 'en'] as const) {
      const c = buildContent(lang);
      const rows = c.spots.find((x) => x.id === 'app-shelf')!.rows!;
      expect(rows.map((r) => r.id)).toEqual(SHELF_APPS.map((a) => a.id));
      expect(c.appList.map((r) => r.id)).toEqual(['menchi-walk', ...APPS.map((a) => a.id), 'slab', 'that-night', 'subway24']);
      for (const r of c.appList) {
        expect(r.name && r.note).toBeTruthy();
        expect(r.open).toMatch(/^https:\/\//);
        if (r.icon) expect(existsSync(new URL('../public' + r.icon, import.meta.url))).toBe(true);
        expect(r.name + r.note + r.state).not.toContain('\u2014');
      }
      for (const a of APPS.slice(0, 4)) expect(c.spots.find((x) => x.id === a.id)!.open).toBe(a.url);
      expect(c.spots.find((x) => x.id === 'slab')!.open).toBe('https://slab.brainchild.studio');
      expect(c.spots.find((x) => x.id === 'that-night')!.open).toBe('https://www.brainchild.studio/tools/that-night/?lang=' + lang);
      expect(c.spots.find((x) => x.id === 'subway')!.rows!.map((r) => r.open)).toEqual(['https://subway24.brainchild.studio']);
      const walk = c.spots.find((x) => x.id === 'menchi-walk')!;
      expect(walk.open).toBe(MENCHI_WALK.url);
      expect(walk.lead).toContain('Brainchild Works');
    }
  });
});

describe('hash aliases', () => {
  const at = (h: string) => {
    const r = spotForHash(h, PAST, SHELF_APPS.map((a) => a.id));
    return [SPOTS[r.i]?.id ?? null, r.row];
  };
  it('old shelf stations, #apps and per-app hashes', () => {
    for (const id of PAST) expect(at(id)).toEqual(['shelf', id]);
    expect(at('apps')).toEqual(['upstairs', null]);
    for (const a of SHELF_APPS) expect(at(a.id)).toEqual(['app-shelf', a.id]);
    for (const id of ['menchi-walk', 'subway', 'fillo', 'runpop', 'akasha', 'slab', 'that-night', 'app-shelf']) expect(at(id)).toEqual([id, null]);
    expect(at('')).toEqual([null, null]);
    for (const id of ['tools', 'works', 'none']) expect(at(id)).toEqual([null, null]);
  });
});

describe('floor bounds and stairs', () => {
  const R = 0.3;
  const go = (x: number, z: number, floor: 1 | 2 = 1) => resolve(x, z, R, COLLIDERS[floor], AREAS[floor]);
  it('1F is L shaped: the annex is reachable through the gap, the corner outside stays closed', () => {
    for (let x = 5.0; x <= 6.3; x += 0.05) {
      const [nx, nz] = go(x, -2.8);
      expect(Math.hypot(nx - x, nz + 2.8), 'x=' + x.toFixed(2)).toBeLessThan(1e-6);
    }
    expect(go(8, 3.5)[0]).toBeLessThan(5.9); // 계단칸 앞쪽은 방 밖
    expect(go(12, -2.6)[0]).toBeCloseTo(ANNEX.room.x1 - R);
    expect(go(6.0, -9)[1]).toBeGreaterThanOrEqual(ANNEX.room.z0 + R - 1e-6);
  });
  it('2F keeps walkers out of the stair hole', () => {
    const [x, z] = go(3.6, -3.1, 2);
    expect(x < 2.0 - R + 1e-6 || x > 5.2 - R - 1e-6 || z >= -2.4 + R - 1e-6).toBe(true);
  });
  it('stair triggers are reachable, and arrival spots do not trigger again', () => {
    for (const [floor, x, z] of [[1, 6.2, -3.3], [2, 4.8, -2.1]] as const) {
      expect(onStairs(floor, ...go(x, z, floor))).toBe(true);
    }
    expect(onStairs(2, ...ARRIVE)).toBe(false);
    expect(onStairs(1, ...LANDING)).toBe(false);
    for (const [floor, p] of [[2, ARRIVE], [1, LANDING]] as const) expect(go(p[0], p[1], floor)).toEqual(p);
  });
  it('climbing goes up step by step and ends on the other floor', () => {
    const up = climbPath(1, 6.2, -3.1);
    const rising = up.out.slice(-11).map((p) => p[1]);
    expect(rising).toHaveLength(11);
    for (let i = 1; i < rising.length; i++) expect(rising[i]).toBeGreaterThan(rising[i - 1]);
    expect(up.wipeAt).toBeLessThan(up.out.length - 1);
    const end = (path: Point[]) => samplePath(path, 1000);
    expect([end(up.in).x, end(up.in).y, end(up.in).z]).toEqual([ARRIVE[0], 0, ARRIVE[1]]);
    const down = climbPath(2, 4.8, -2.1);
    expect(down.out[down.out.length - 1][1]).toBeLessThan(0);
    expect([end(down.in).x, end(down.in).y, end(down.in).z]).toEqual([LANDING[0], 0, LANDING[1]]);
    expect(samplePath(up.out, 0).done).toBe(false);
  });
});

describe('walking to the stairs from far away', () => {
  /* 어떤 충돌체 안에도 들어가지 않는지, 몸 반지름 없이 점으로 본다 */
  const inside = (floor: 1 | 2, x: number, z: number) =>
    COLLIDERS[floor].some((c) => (c.t === 'circle' ? Math.hypot(x - c.x, z - c.z) < c.r : Math.abs(x - c.x) < c.hx && Math.abs(z - c.z) < c.hz));
  for (const floor of [1, 2] as const) {
    it(`${floor}F paths pass no collider from anywhere on the floor`, () => {
      /* 출발점: 올라선(내려선) 자리에서 몸 반지름 0.3 으로 걸어 닿을 수 있는 곳. 가구로 막힌 틈은 애초에 못 간다 */
      const G = 0.1;
      const [sx, sz] = floor === 1 ? LANDING : ARRIVE;
      const seen = new Set(['0,0']);
      const queue: [number, number][] = [[0, 0]];
      const starts: [number, number][] = [];
      for (let q = 0; q < queue.length; q++) {
        const [i, j] = queue[q];
        if (i % 7 === 0 && j % 7 === 0) starts.push([sx + i * G, sz + j * G]);
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const [x, z] = [sx + (i + di) * G, sz + (j + dj) * G];
          const key = `${i + di},${j + dj}`;
          if (seen.has(key)) continue;
          const [nx, nz] = resolve(x, z, 0.3, COLLIDERS[floor], AREAS[floor]);
          if (Math.hypot(nx - x, nz - z) > 1e-6) continue;
          seen.add(key);
          queue.push([i + di, j + dj]);
        }
      }
      expect(starts.length).toBeGreaterThan(40);
      let detours = 0;
      for (const [x, z] of starts) {
        const { out } = climbPath(floor, x, z);
        const end = out.findIndex((p) => p[0] === ENTRY[floor][0] && p[2] === ENTRY[floor][1]);
        expect(end, `no entry from ${x},${z}`).toBeGreaterThan(0);
        if (end > 1) detours++;
        for (let i = 1; i <= end; i++) {
          const [a, b] = [out[i - 1], out[i]];
          const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.02) || 1;
          for (let k = 0; k <= n; k++) {
            const px = a[0] + ((b[0] - a[0]) * k) / n;
            const pz = a[2] + ((b[2] - a[2]) * k) / n;
            expect(inside(floor, px, pz), `from ${x.toFixed(2)},${z.toFixed(2)} at ${px.toFixed(2)},${pz.toFixed(2)}`).toBe(false);
          }
        }
      }
      expect(detours).toBeGreaterThan(0); // 곧장 가면 걸리는 출발점이 있고, 거기서는 돌아간다
    });
  }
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
