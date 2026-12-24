import { ANNEX, LAYOUT, LAYOUT_UP, type Floor, type FloorLayout } from './data.ts';

/* 걷는 구역과 충돌 (three·DOM 없이 계산만. 테스트에서도 쓴다) */

export type Collider =
  | { t: 'box'; x: number; z: number; hx: number; hz: number }
  | { t: 'circle'; x: number; z: number; r: number };

export interface Area {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/* 걷는 구역. 1층은 원래 방과 계단칸을 합친 ㄱ자, 2층은 네모 하나 (계단 구멍은 충돌 상자) */
export const AREAS: Record<Floor, Area[]> = { 1: [LAYOUT.room, ANNEX.room], 2: [LAYOUT_UP.room] };

/* 층의 충돌체: layout colliders (물레 상자는 원으로 대신) + 자리에 적힌 원 */
function solids(l: FloorLayout, extra: FloorLayout['colliders'] = []): Collider[] {
  const boxes = [...l.colliders.filter((c) => c.id !== 'wheel'), ...extra].map<Collider>((c) => ({ t: 'box', x: c.x, z: c.z, hx: c.hx, hz: c.hz }));
  const circles = l.spots.flatMap<Collider>((s) => (s.circle ? [{ t: 'circle', x: s.circle.x, z: s.circle.z, r: s.circle.r }] : []));
  return [...boxes, ...circles];
}
export const COLLIDERS: Record<Floor, Collider[]> = { 1: solids(LAYOUT, ANNEX.colliders), 2: solids(LAYOUT_UP) };

/* 원(반지름 r)을 걷는 구역 안쪽·충돌체 밖으로 밀어냄. 구역이 여럿이면 가장 가까운 안쪽 점 */
export function resolve(px: number, pz: number, r: number, cols: Collider[], areas: Area[] = AREAS[1]): [number, number] {
  let x = px;
  let z = pz;
  let near = Infinity;
  areas.forEach((a, k) => {
    /* 덧댄 구역은 왼쪽으로 r 만큼 겹쳐 잡아야 이음매를 지나갈 수 있다 */
    const x0 = k ? a.x0 - r : a.x0 + r;
    const nx = Math.min(Math.max(px, x0), a.x1 - r);
    const nz = Math.min(Math.max(pz, a.z0 + r), a.z1 - r);
    const d = Math.hypot(nx - px, nz - pz);
    if (d < near) {
      near = d;
      x = nx;
      z = nz;
    }
  });
  for (const c of cols) {
    if (c.t === 'circle') {
      const dx = x - c.x;
      const dz = z - c.z;
      const d = Math.hypot(dx, dz);
      const min = c.r + r;
      if (d < min) {
        if (d < 1e-6) {
          x = c.x + min;
        } else {
          x = c.x + (dx / d) * min;
          z = c.z + (dz / d) * min;
        }
      }
    } else {
      const nx = Math.min(Math.max(x, c.x - c.hx), c.x + c.hx);
      const nz = Math.min(Math.max(z, c.z - c.hz), c.z + c.hz);
      const dx = x - nx;
      const dz = z - nz;
      const d = Math.hypot(dx, dz);
      if (d < r) {
        if (d > 1e-6) {
          x = nx + (dx / d) * r;
          z = nz + (dz / d) * r;
        } else {
          /* 중심이 상자 안: 가까운 면으로 */
          const l = x - (c.x - c.hx);
          const rr = c.x + c.hx - x;
          const t = z - (c.z - c.hz);
          const b = c.z + c.hz - z;
          const m = Math.min(l, rr, t, b);
          if (m === l) x = c.x - c.hx - r;
          else if (m === rr) x = c.x + c.hx + r;
          else if (m === t) z = c.z - c.hz - r;
          else z = c.z + c.hz + r;
        }
      }
    }
  }
  return [x, z];
}

/* 누른 곳이 멀 때 가구를 피해 걷는 길. 격자에서 가까운 순으로 넓혀 찾고, 곧게 갈 수 있는 점은 건너뛴다 */
const CELL = 0.2;
const CLEAR = 0.25; // 걷는 몸(0.3)보다 조금 좁게: 계단 타는 자리가 상자에서 0.25 떨어져 있다

export function findPath(from: [number, number], to: [number, number], cols: Collider[], areas: Area[]): [number, number][] | null {
  const free = (x: number, z: number) => {
    const [nx, nz] = resolve(x, z, CLEAR, cols, areas);
    return Math.hypot(nx - x, nz - z) < 1e-6;
  };
  const clear = (a: [number, number], b: [number, number]) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.05);
    for (let i = 1; i < n; i++) if (!free(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false;
    return true;
  };
  const ox = Math.min(...areas.map((a) => a.x0));
  const oz = Math.min(...areas.map((a) => a.z0));
  const nx = Math.ceil((Math.max(...areas.map((a) => a.x1)) - ox) / CELL) + 1;
  const nz = Math.ceil((Math.max(...areas.map((a) => a.z1)) - oz) / CELL) + 1;
  const at = (k: number): [number, number] => [ox + (k % nx) * CELL, oz + Math.floor(k / nx) * CELL];
  const nearest = (p: [number, number]) => {
    let best = -1;
    let bd = Infinity;
    for (let k = 0; k < nx * nz; k++) {
      const q = at(k);
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (d < bd && free(...q)) [best, bd] = [k, d];
    }
    return best;
  };
  if (free(...from) && free(...to) && clear(from, to)) return [from, to];
  const start = nearest(from);
  const goal = nearest(to);
  const prev = new Map<number, number>([[start, start]]);
  const cost = new Map<number, number>([[start, 0]]);
  const open = [start];
  while (open.length) {
    let m = 0;
    for (let i = 1; i < open.length; i++) if (cost.get(open[i])! < cost.get(open[m])!) m = i;
    const k = open.splice(m, 1)[0];
    if (k === goal) break;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = (k % nx) + dx;
      const z = Math.floor(k / nx) + dz;
      if (x < 0 || z < 0 || x >= nx || z >= nz) continue;
      const j = z * nx + x;
      const c = cost.get(k)! + Math.hypot(dx, dz);
      if (c >= (cost.get(j) ?? Infinity) || !free(...at(j)) || !clear(at(k), at(j))) continue;
      if (!cost.has(j)) open.push(j);
      cost.set(j, c);
      prev.set(j, k);
    }
  }
  if (!prev.has(goal)) return null; // 길이 막힘
  const cells: [number, number][] = [to];
  for (let k = goal; ; k = prev.get(k)!) {
    cells.unshift(at(k));
    if (k === start) break;
  }
  cells.unshift(from);
  const out: [number, number][] = [from];
  for (let i = 0; i < cells.length - 1; ) {
    let j = cells.length - 1;
    while (j > i + 1 && !clear(cells[i], cells[j])) j--;
    out.push(cells[j]);
    i = j;
  }
  return out;
}
