import layout from './layout.json' with { type: 'json' };
import layoutUp from './layout-up.json' with { type: 'json' };
import annex from './layout-annex.json' with { type: 'json' };

/* 자리 데이터. 자리 중심·서는 자리·카드 반경·덮는 상자·캐릭터 자리는 layout.json 에서 읽는다. */

/* work: 작업 하나의 정거장. shelf: 지난 작업 선반(카드 한 장에 세 줄). app: 앱 하나의 자리(2층). rack: 2층 앱 선반(카드 한 장에 앱 넷).
   걷기 반경·카메라는 넷이 같다. overview 는 층마다 하나 */
export type SpotKind = 'overview' | 'work' | 'shelf' | 'app' | 'rack' | 'end';
export type Floor = 1 | 2;

/* 자리의 모양과 위치. 이름·카드 글은 content.ts 가 사이트 언어로 채운다 */
export interface Spot {
  id: string; // 주소 해시
  kind: SpotKind;
  floor: Floor;
  x: number; // 가구 중심 (layout)
  z: number;
  stand: [number, number]; // 걷기 때 캐릭터를 옮겨 놓는 곳 (layout)
  radius: number; // 카드가 뜨는 반경 (layout)
  bbox: { min: [number, number, number]; max: [number, number, number] }; // 자리를 덮는 상자 (layout)
  door?: { face: string; front: [number, number] }; // 가마 문 (layout)
}

export interface LayoutSpot {
  id: string;
  x: number;
  z: number;
  stand: number[];
  radius: number;
  bbox: { min: number[]; max: number[] };
  door?: { face: string; front: number[] };
  circle?: { x: number; z: number; r: number };
}
export type BoxCollider = { id: string; spot: string | null; t: 'box'; x: number; z: number; hx: number; hz: number };
export interface FloorLayout {
  room: { x0: number; x1: number; z0: number; z1: number; wallH: number; floorT: number; wallT: number; windows: { x: number; y0: number; y1: number; w: number }[] };
  camera: { overview: { target: number[]; dist: number; shiftX: number; fov: number; dir: number[] } };
  spots: LayoutSpot[];
  chars: { id: string; home: number[] }[];
  colliders: BoxCollider[];
}
export const LAYOUT = layout as unknown as FloorLayout; // 1층 (원래 방)
export const LAYOUT_UP = layoutUp as unknown as FloorLayout; // 2층
/* 1층에 덧댄 계단칸 */
export const ANNEX = annex as unknown as {
  room: { x0: number; x1: number; z0: number; z1: number };
  camera: { target: number[]; dist: number };
  colliders: BoxCollider[];
  stair: { mount: [number, number]; width: number; steps: { x: number; y: number }[] };
};
const L = (id: string, floor: Floor) => (floor === 2 ? LAYOUT_UP : LAYOUT).spots.find((s) => s.id === id);
const NONE = { x: 0, z: 0, stand: [0, 0] as [number, number], radius: 0, bbox: { min: [0, 0, 0] as [number, number, number], max: [0, 0, 0] as [number, number, number] } };

type SpotMeta = Pick<Spot, 'id' | 'kind' | 'floor'>;

/* 투어·레일·탭·해시 순서가 이 배열 순서다 (REARRANGE-1217 3절, UPSTAIRS.md). 1층 도구 다음 2층 앱, 끝은 2층에서 맺는다 */
const META: SpotMeta[] = [
  { id: 'overview', kind: 'overview', floor: 1 },
  { id: 'fettle', kind: 'work', floor: 1 },
  { id: 'type-to-make', kind: 'work', floor: 1 },
  { id: 'livery', kind: 'work', floor: 1 },
  { id: 'radar', kind: 'work', floor: 1 },
  { id: 'icon-pack', kind: 'work', floor: 1 },
  { id: 'shelf', kind: 'shelf', floor: 1 },
  { id: 'upstairs', kind: 'overview', floor: 2 },
  { id: 'menchi-walk', kind: 'app', floor: 2 },
  { id: 'subway', kind: 'app', floor: 2 },
  { id: 'fillo', kind: 'app', floor: 2 },
  { id: 'runpop', kind: 'app', floor: 2 },
  { id: 'akasha', kind: 'app', floor: 2 },
  { id: 'slab', kind: 'app', floor: 2 }, // 탁자는 slab.ts 가 웹에서 붙인다
  { id: 'that-night', kind: 'app', floor: 2 }, // 쟁반은 sky.ts 가 웹에서 붙인다
  { id: 'app-shelf', kind: 'rack', floor: 2 },
  { id: 'end', kind: 'end', floor: 2 },
];

/* 정거장은 아니지만 가구 기준점으로 남는 자리: 캐릭터가 오가는 곳(behavior.ts)과 바라보는 곳(scene.ts) */
const ANCHOR_META: SpotMeta[] = [
  { id: 'wedge', kind: 'work', floor: 1 },
  { id: 'pinch', kind: 'work', floor: 1 },
  { id: 'kiln', kind: 'work', floor: 1 },
];

const toSpot = (m: SpotMeta): Spot => {
  const l = L(m.id, m.floor);
  if (!l) return { ...m, ...NONE };
  return {
    ...m,
    x: l.x,
    z: l.z,
    stand: l.stand as [number, number],
    radius: l.radius,
    bbox: l.bbox as Spot['bbox'],
    door: l.door as Spot['door'],
  };
};

export const SPOTS: Spot[] = META.map(toSpot);
export const ANCHORS: Spot[] = ANCHOR_META.map(toSpot);
/* 자리 id 로 찾을 때는 이걸 쓴다 (SPOTS 에는 반죽대·손빚기대·가마가 없다) */
export const ALL: Spot[] = [...SPOTS, ...ANCHORS];

/* 카메라가 서고 걷기 반경 카드가 뜨는 자리 */
export const isStation = (s: Spot) => s.kind === 'work' || s.kind === 'shelf' || s.kind === 'app' || s.kind === 'rack';

/* 지난 작업 선반 위 소품이 들어올 자리 (왼쪽 벽 기존 선반 LShelf 위, 0.44m 간격). 소품은 Blender 에서 만들어 구운 방에 넣는다.
   웹 타일은 만들지 않는다. 이 자리의 항아리 셋은 소품이 들어올 때 함께 치운다 */
export const SHELF_SLOTS = { x: -5.72, y: 2.5, z: { kiln: 0.81, wedge: 0.37, pinch: -0.07 } } as const;

/* 2층 앱 선반의 타일 넷 (왼쪽부터 또쿠오카(내림, 빈 타일), 멘치카나, 멘치보카, 시간순삭). 아이콘 표지를 이 위에 띄운다.
   x 는 app-shelf 가운데에서 dx 간격, y 는 타일 윗변, z 는 타일 앞면 */
export const SHELF_TILES = { dx: 0.44, y: 1.22, z: -3.52 } as const;

/* 해시 → 자리 번호와 강조할 줄.
   - 옛 가마·반죽대·손빚기대 링크는 선반 그 줄
   - 옛 받침대 링크 #apps 는 2층 전체
   - 앱 선반에 올린 앱 넷은 앱마다 해시가 있고 그 줄을 강조 */
export function spotForHash(hash: string, past: readonly string[], shelfApps: readonly string[]): { i: number; row: string | null } {
  const at = (id: string) => SPOTS.findIndex((s) => s.id === id);
  if (past.includes(hash)) return { i: at('shelf'), row: hash };
  if (shelfApps.includes(hash)) return { i: at('app-shelf'), row: hash };
  return { i: at(hash === 'apps' ? 'upstairs' : hash), row: null };
}

export interface Char {
  id: string;
  home: [number, number];
  tint: string;
}

const CHARS_META: Char[] = [
  { id: 'heum', home: [0, 0], tint: '#f4f1ea' }, // 반죽대
  { id: 'jjan', home: [0, 0], tint: '#f4f1ea' }, // 물레
  { id: 'yeongcha', home: [0, 0], tint: '#f4f1ea' }, // 가마 옆
];

export const CHARS: Char[] = CHARS_META.map((c) => ({ ...c, home: (LAYOUT.chars.find((l) => l.id === c.id)?.home ?? c.home) as [number, number] }));
