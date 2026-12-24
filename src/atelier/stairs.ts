import { ANNEX, type Floor } from './data.ts';
import { AREAS, COLLIDERS, findPath, type Collider } from './walk.ts';

/* 두 층을 잇는 계단. 닿는 구역과 한 단씩 오르내리는 길만 계산한다 (three 를 끌어오지 않아 테스트에서도 쓴다. 계단까지는 가구를 피해 걷는다).
   1층: layout-annex.json 의 상자계단. 2층: 계단 구멍(x 2.0~5.2, z -3.9~-2.4), 오른쪽 끝에서 올라선다 (UPSTAIRS.md) */

export type Point = [number, number, number]; // x, y, z

const { mount, steps } = ANNEX.stair;
const Z = mount[1];
const HOLE_Z = -3.2;
/* 올라선 자리 (2층) */
export const ARRIVE: [number, number] = [3.6, -1.9];
/* 내려선 자리 (1층): 계단 닿는 구역 바로 밖 */
export const LANDING: [number, number] = [mount[0], -2.8];
/* 이 단에 닿으면 마루 단면이 화면을 덮기 시작한다 */
export const WIPE_STEP = 6;

export function onStairs(floor: Floor, x: number, z: number): boolean {
  if (floor === 1) return x >= 6.0 && x <= 7.0 && z <= -3.2;
  return x >= 4.3 && x <= 5.2 && z <= -1.98;
}

/* 구멍 안의 단: 오른쪽이 높다 */
const hole: Point[] = [
  [3.685, -1.28, HOLE_Z],
  [3.955, -0.96, HOLE_Z],
  [4.225, -0.64, HOLE_Z],
  [4.495, -0.32, HOLE_Z],
  [4.85, 0, HOLE_Z],
];
const flight: Point[] = steps.map((s) => [s.x, s.y, Z]);

/* 계단에 올라타는 자리 */
export const ENTRY: Record<Floor, [number, number]> = { 1: [mount[0], Z], 2: [4.85, ARRIVE[1]] };

/* 지금 층에서 걸어갈 길(out)과, 층이 바뀐 뒤 이어 걸을 길(in). wipeAt: out 의 이 점에 닿으면 층을 넘긴다 */
export function climbPath(from: Floor, x: number, z: number, cols: Collider[] = COLLIDERS[from]): { out: Point[]; wipeAt: number; in: Point[] } {
  /* 서 있는 캐릭터가 길목을 막으면 가구만 피한다. 그래도 없으면 곧장 (걸어 닿는 자리에서는 생기지 않는다: tests) */
  const find = (c: Collider[]) => findPath([x, z], ENTRY[from], c, AREAS[from]);
  const walk = (find(cols) ?? find(COLLIDERS[from]) ?? [[x, z], ENTRY[from]]).map<Point>((p) => [p[0], 0, p[1]]);
  if (from === 1) {
    return { out: [...walk, ...flight], wipeAt: walk.length - 1 + WIPE_STEP, in: [...hole, [4.85, 0, ARRIVE[1]], [ARRIVE[0], 0, ARRIVE[1]]] };
  }
  const out: Point[] = [...walk, ...[...hole].reverse()];
  return { out, wipeAt: out.length - 2, in: [...flight.slice(0, WIPE_STEP + 1).reverse(), [mount[0], 0, Z], [LANDING[0], 0, LANDING[1]]] };
}

/* 길을 따라 dist 만큼 간 곳. 높이가 바뀌는 구간은 먼저 올라서고(내려서고) 걷는다: 한 단씩 읽히게.
   seg: 지금까지 닿은 점 번호, done: 끝에 다다름 */
export function samplePath(path: Point[], dist: number): { x: number; y: number; z: number; seg: number; dx: number; dz: number; done: boolean } {
  let left = dist;
  for (let i = 1; i < path.length; i++) {
    const [ax, ay, az] = path[i - 1];
    const [bx, by, bz] = path[i];
    const len = Math.hypot(bx - ax, by - ay, bz - az);
    if (left < len) {
      const k = left / len;
      const up = Math.min(1, k / 0.6);
      return { x: ax + (bx - ax) * k, y: ay + (by - ay) * up * up * (3 - 2 * up), z: az + (bz - az) * k, seg: i - 1, dx: bx - ax, dz: bz - az, done: false };
    }
    left -= len;
  }
  const [x, y, z] = path[path.length - 1];
  const [px, , pz] = path[path.length - 2] ?? path[0];
  return { x, y, z, seg: path.length - 1, dx: x - px, dz: z - pz, done: true };
}
