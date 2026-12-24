import { expect, test } from 'vitest';
import { AREAS, COLLIDERS, resolve } from '../src/atelier/walk.ts';
import { LAYOUT_UP } from '../src/atelier/data.ts';

test('종이 동네 탁자: 네 방향에서 걸어가도 탁자 안으로 들어가지 않는다', () => {
  const t = LAYOUT_UP.colliders.find((c) => c.id === 'slab-table')!;
  const R = 0.3;
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let [x, z] = resolve(t.x - dx * 1.1, t.z - dz * 1.1, R, COLLIDERS[2], AREAS[2]);
    for (let i = 0; i < 200; i++) {
      [x, z] = resolve(x + dx * 0.025, z + dz * 0.025, R, COLLIDERS[2], AREAS[2]);
      const inside = Math.abs(x - t.x) < t.hx && Math.abs(z - t.z) < t.hz;
      expect(inside).toBe(false);
    }
  }
});
