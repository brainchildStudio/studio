import layout from './layout.json' with { type: 'json' };

/* 자리 데이터. 자리 중심·서는 자리·카드 반경·덮는 상자·캐릭터 자리는 layout.json 에서 읽는다. */

export type SpotKind = 'overview' | 'work' | 'end';

/* 자리의 모양과 위치. 이름·카드 글은 content.ts 가 사이트 언어로 채운다 */
export interface Spot {
  id: string; // 주소 해시
  kind: SpotKind;
  past?: boolean;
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

type SpotMeta = Pick<Spot, 'id' | 'kind' | 'past'>;

const META: SpotMeta[] = [
  { id: 'overview', kind: 'overview' },
  { id: 'type-to-make', kind: 'work' },
  { id: 'wedge', kind: 'work' },
  { id: 'pinch', kind: 'work' },
  { id: 'fettle', kind: 'work' },
  { id: 'kiln', kind: 'work', past: true },
  { id: 'livery', kind: 'work' },
  { id: 'icon-pack', kind: 'work' },
  { id: 'radar', kind: 'work' },
  { id: 'end', kind: 'end' },
];

export const SPOTS: Spot[] = META.map((m) => {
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
});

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
