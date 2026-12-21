import layout from './layout.json' with { type: 'json' };

/* 자리 데이터. 자리 중심·서는 자리·카드 반경·덮는 상자·캐릭터 자리는 layout.json 에서 읽는다. */

/* work: 작업 하나의 정거장. shelf: 지난 작업 선반(카드 한 장에 세 줄). rack: 앱 그릇 받침대(카드 한 장에 앱 넷).
   걷기 반경·카메라는 셋이 같다 */
export type SpotKind = 'overview' | 'work' | 'shelf' | 'rack' | 'end';

/* 자리의 모양과 위치. 이름·카드 글은 content.ts 가 사이트 언어로 채운다 */
export interface Spot {
  id: string; // 주소 해시
  kind: SpotKind;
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
export const LAYOUT = layout as unknown as {
  room: { x0: number; x1: number; z0: number; z1: number; wallH: number; floorT: number; wallT: number; windows: { x: number; y0: number; y1: number; w: number }[] };
  camera: { overview: { target: number[]; dist: number; shiftX: number; fov: number; dir: number[] } };
  spots: LayoutSpot[];
  chars: { id: string; home: number[] }[];
  colliders: { id: string; spot: string | null; t: 'box'; x: number; z: number; hx: number; hz: number }[];
};
const L = (id: string) => LAYOUT.spots.find((s) => s.id === id);
const NONE = { x: 0, z: 0, stand: [0, 0] as [number, number], radius: 0, bbox: { min: [0, 0, 0] as [number, number, number], max: [0, 0, 0] as [number, number, number] } };

type SpotMeta = Pick<Spot, 'id' | 'kind'>;

/* 투어·레일·탭·해시 순서가 이 배열 순서다 (REARRANGE-1217 3절). 지금 쓰는 것(1~5) 다음 올려 둔 것(6) */
const META: SpotMeta[] = [
  { id: 'overview', kind: 'overview' },
  { id: 'fettle', kind: 'work' },
  { id: 'type-to-make', kind: 'work' },
  { id: 'livery', kind: 'work' },
  { id: 'radar', kind: 'work' },
  { id: 'icon-pack', kind: 'work' },
  { id: 'shelf', kind: 'shelf' },
  { id: 'apps', kind: 'rack' },
  { id: 'end', kind: 'end' },
];

/* 정거장은 아니지만 가구 기준점으로 남는 자리: 캐릭터가 오가는 곳(behavior.ts)과 바라보는 곳(scene.ts) */
const ANCHOR_META: SpotMeta[] = [
  { id: 'wedge', kind: 'work' },
  { id: 'pinch', kind: 'work' },
  { id: 'kiln', kind: 'work' },
];

const toSpot = (m: SpotMeta): Spot => {
  const l = L(m.id);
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
export const isStation = (s: Spot) => s.kind === 'work' || s.kind === 'shelf' || s.kind === 'rack';

/* 지난 작업 선반 위 소품이 들어올 자리 (왼쪽 벽 기존 선반 LShelf 위, 0.44m 간격). 소품은 Blender 에서 만들어 구운 방에 넣는다.
   웹 타일은 만들지 않는다. 이 자리의 항아리 셋은 소품이 들어올 때 함께 치운다 */
export const SHELF_SLOTS = { x: -5.72, y: 2.5, z: { kiln: 0.81, wedge: 0.37, pinch: -0.07 } } as const;

/* 앞벽 그릇 받침대(layout colliders 의 rack, x 2.5 z 4.25) 위에 얹는 앱 그릇 넷. 소품은 런타임에 three 로 만든다 (bowls.ts).
   y: 맨 위 판 윗면. 구운 glb 의 Draco 를 풀어 실측한 값 1.28 (판 아래 1.24 + 두께 0.04, x 1.72~3.28, z 3.98~4.52).
   z: 판 앞가장자리(4.52) 쪽 띠. 구운 기물 열두 개는 판 가운데(z 4.25)에 반지름 0.075~0.18 로 서 있어 그 앞 띠만 비어 있다.
   x: 맨 위 판 기물(x 1.96 컵, 2.32 주전자, 2.68 항아리, 3.04 사발) 사이 빈 틈. 모서리 기둥(x 1.75~1.81, 3.19~3.25, z 4.44~4.50)과 안 겹침.
   r·h: 그릇 최대 반지름·높이 */
export const APP_BOWLS = { y: 1.28, z: 4.43, xs: [1.88, 2.15, 2.5, 2.86], r: 0.062, h: 0.16 } as const;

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
