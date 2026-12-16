import { SPOTS } from './data.ts';
import { resolve, type Collider } from './room.ts';

/* 흠·짠·영차가 스스로 지내는 틀.
   쉬기 → (버릇 또는 걷기) → 도착하면 그 자리를 보며 쉬기/버릇 → … 를 되풀이한다.
   투어가 어떤 자리에 오면 그 근처 캐릭터가 카메라를 보고 손을 흔든다.
   동작 이름(idle·walk·wave·habit)은 리깅 클립 이름과 같게 둔다. */

export type Action = 'idle' | 'walk' | 'wave' | 'habit';

export interface Walker {
  x: number;
  z: number;
  rot: number;
}

export interface Mind {
  action: Action;
  actT: number; // 지금 동작을 시작한 뒤 지난 초
  speed: number; // 0..1 (걷기 클립 빠르기)
  timer: number; // 쉬기·동작 남은 초
  target: [number, number] | null;
  look: string | null; // 도착 뒤 바라볼 자리 id
  stuck: number;
  lastD: number;
}

/* 캐릭터마다 오가는 자리 (자리 id). 처음 것이 제 자리 */
const HAUNTS: Record<string, string[]> = {
  heum: ['wedge', 'pinch', 'icon-pack', 'type-to-make'],
  jjan: ['fettle', 'livery', 'radar', 'fettle'],
  yeongcha: ['kiln', 'livery', 'fettle', 'kiln'],
};
export const WALK_MS = 0.95; // 돌아다니는 걸음 (m/s). walk 클립 보폭(0.55)의 약 1.7배라 발이 거의 안 미끄러짐
const HABIT_SEC = 2.2;
const WAVE_SEC = 1.6;
const R = 0.38;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

function spot(id: string) {
  return SPOTS.find((s) => s.id === id)!;
}

/* 자리 앞 서는 곳 둘레에서 조금 흩뜨린 지점 */
function placeNear(id: string): [number, number] {
  const s = spot(id);
  const a = Math.random() * Math.PI * 2;
  const r = rnd(0, 0.45);
  return [s.stand[0] + Math.cos(a) * r, s.stand[1] + Math.sin(a) * r];
}

function faceToward(w: Walker, tx: number, tz: number, dt: number, k = 6) {
  const target = Math.atan2(tx - w.x, tz - w.z);
  let d = target - w.rot;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  w.rot += d * Math.min(1, dt * k);
}

export function createMinds(ids: string[]): Record<string, Mind> {
  const m: Record<string, Mind> = {};
  for (const id of ids) m[id] = { action: 'idle', actT: 0, speed: 0, timer: rnd(1, 4), target: null, look: HAUNTS[id]?.[0] ?? null, stuck: 0, lastD: Infinity };
  return m;
}

function setAction(m: Mind, a: Action, sec: number) {
  m.action = a;
  m.actT = 0;
  m.timer = sec;
  m.speed = a === 'walk' ? 1 : 0;
}

export interface WorldView {
  colliders: (exceptId: string) => Collider[];
  camXZ: [number, number]; // 카메라 위치 (손 흔들 때 바라봄)
  faceCam: (id: string, x: number, z: number) => number; // 쉴 때 바라볼 방향 (자리와 카메라 사이)
}

export function stepMinds(minds: Record<string, Mind>, walkers: Record<string, Walker>, skip: string | null, dt: number, world: WorldView) {
  for (const [id, m] of Object.entries(minds)) {
    const w = walkers[id];
    m.actT += dt;
    if (id === skip) {
      // 사용자가 조종 중: 다시 돌려받을 때 쉬기부터
      setAction(m, 'idle', rnd(1.5, 3));
      m.target = null;
      continue;
    }
    if (m.action === 'walk' && m.target) {
      const [tx, tz] = m.target;
      const dx = tx - w.x;
      const dz = tz - w.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.12) {
        m.target = null;
        /* 도착: 버릇 또는 쉬기 */
        if (Math.random() < 0.55) setAction(m, 'habit', HABIT_SEC);
        else setAction(m, 'idle', rnd(2.5, 6));
        continue;
      }
      const step = Math.min(d, WALK_MS * dt);
      const [nx, nz] = resolve(w.x + (dx / d) * step, w.z + (dz / d) * step, R, world.colliders(id));
      w.x = nx;
      w.z = nz;
      faceToward(w, tx, tz, dt, 8);
      /* 가구에 걸려 안 줄면 다른 곳으로 */
      if (d > m.lastD - 0.002) m.stuck += dt;
      else m.stuck = Math.max(0, m.stuck - dt);
      m.lastD = d;
      if (m.stuck > 1.2) {
        m.stuck = 0;
        m.target = null;
        setAction(m, 'idle', rnd(0.8, 2));
      }
      continue;
    }

    /* 서 있는 동안: 자리를 보다가(손 흔들 땐 카메라) 시간이 다 되면 다음 할 일 */
    if (m.action === 'wave') faceToward(w, world.camXZ[0], world.camXZ[1], dt);
    else w.rot += Math.atan2(Math.sin(world.faceCam(m.look ?? id, w.x, w.z) - w.rot), Math.cos(world.faceCam(m.look ?? id, w.x, w.z) - w.rot)) * Math.min(1, dt * 3);
    m.timer -= dt;
    if (m.timer > 0) continue;
    const r = Math.random();
    if (r < 0.25) setAction(m, 'habit', HABIT_SEC);
    else if (r < 0.4) setAction(m, 'idle', rnd(2, 5));
    else {
      const haunt = HAUNTS[id] ?? [];
      const next = pick(haunt.filter((h) => h !== m.look)) ?? haunt[0];
      if (!next) {
        setAction(m, 'idle', 4);
        continue;
      }
      m.look = next;
      m.target = placeNear(next);
      m.lastD = Infinity;
      m.stuck = 0;
      setAction(m, 'walk', 60);
    }
  }
}

/* 투어가 자리에 오면 그 근처(3m 안)에서 가장 가까운 캐릭터 하나가 손을 흔듦 */
export function greet(minds: Record<string, Mind>, walkers: Record<string, Walker>, skip: string | null, sx: number, sz: number) {
  let best: string | null = null;
  let bd = 3;
  for (const [id, w] of Object.entries(walkers)) {
    if (id === skip) continue;
    const d = Math.hypot(w.x - sx, w.z - sz);
    if (d < bd) {
      bd = d;
      best = id;
    }
  }
  if (!best) return;
  const m = minds[best];
  m.target = null;
  setAction(m, 'wave', WAVE_SEC);
}
