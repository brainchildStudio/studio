import * as THREE from 'three';
import data from './slab-town.json' with { type: 'json' };

/* 2층 앞쪽 바닥의 낮은 탁자와 종이 동네(Slab, 여의도). 투어 정거장이 아니라 누르면 열리는 소품이다.
   구운 방이 아니라 웹에서 붙인다. 빛은 면 방향마다 정한 밝기를 꼭짓점 색에 곱해 흉내 낸다.
   slab-town.json: Slab 의 여의도 자료(© OpenStreetMap contributors, ODbL)를 줄인 것. 출처는 2층 카드에 적는다. 한 변이 -1000~1000, 북쪽이 +y */

export const SLAB_URL = 'https://slab.brainchild.studio';
export const SLAB_ICON = '/apps/slab/icon.png'; // Slab 레포의 public/icon.svg 를 128px 로
export const SLAB_AT = { x: 2.3, z: 2.95 };
const HALF = 0.56; // 탁자 반폭 (m). 부딪힘 상자는 layout-up.json 의 slab-table
const TOP = 0.5; // 탁자 윗면 높이
export const SLAB_BOX = new THREE.Box3(
  new THREE.Vector3(SLAB_AT.x - HALF, 0, SLAB_AT.z - HALF),
  new THREE.Vector3(SLAB_AT.x + HALF, TOP + 0.32, SLAB_AT.z + HALF),
);

const S = 0.43 / 1000; // 자료 1 → m
const TOWN = { mount: '#33598c', land: '#eadabf', road: '#fbf5e8', green: '#a9c08a', walls: ['#fcf8ef', '#dce8ec', '#a8cadb', '#5f8fb4', '#f2a488', '#f4d08a'], water: ['#8fd0d6', '#378db5'], stack: ['#fbf6ea', '#f0c06a', '#fbf6ea', '#e98a6c'] };
const WOOD = '#b8946a';
const LEG = '#aba292';

type P = [number, number];

class Paper {
  pos: number[] = [];
  col: number[] = [];
  private c = new THREE.Color();
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, hex: string, k: number) {
    this.c.set(hex).multiplyScalar(k * 0.92); // 구운 방의 밝기에 맞춤
    for (const v of [a, b, c]) {
      this.pos.push(v.x, v.y, v.z);
      this.col.push(this.c.r, this.c.g, this.c.b);
    }
  }
  /* 밑그림을 세운 기둥. 옆면은 앞(+z)이 밝고 옆(+x)이 조금 어둡고 뒤가 가장 어둡다 */
  prism(outer: P[], holes: P[][], y0: number, y1: number, hex: string, top = 0.94) {
    const o = outer.map(([x, z]) => new THREE.Vector2(x, z));
    const hs = holes.map((h) => h.map(([x, z]) => new THREE.Vector2(x, z)));
    const all = [...o, ...hs.flat()];
    for (const f of THREE.ShapeUtils.triangulateShape(o, hs)) {
      const [a, b, c] = f.map((i) => new THREE.Vector3(all[i].x, y1, all[i].y));
      this.tri(a, b, c, hex, top);
    }
    if (y1 <= y0) return;
    for (const ring of [o, ...hs]) {
      const turn = Math.sign(THREE.ShapeUtils.area(ring)) * (ring === o ? 1 : -1);
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length];
        const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const nx = ((q.y - p.y) / len) * turn;
        const nz = (-(q.x - p.x) / len) * turn;
        const k = 0.62 + 0.2 * Math.max(0, nz) + 0.06 * Math.max(0, nx) - 0.08 * Math.max(0, -nz);
        const [a, b, c, d] = [new THREE.Vector3(p.x, y0, p.y), new THREE.Vector3(q.x, y0, q.y), new THREE.Vector3(q.x, y1, q.y), new THREE.Vector3(p.x, y1, p.y)];
        this.tri(a, b, c, hex, k);
        this.tri(a, c, d, hex, k);
      });
    }
  }
  box(x: number, z: number, hx: number, hz: number, y0: number, y1: number, hex: string, turn = 0) {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const ring = ([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]] as P[]).map(([u, v]): P => [x + u * c - v * s, z + u * s + v * c]);
    this.prism(ring, [], y0, y1, hex);
  }
  mesh(): THREE.Mesh {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  }
}

/* 한강이 앞쪽으로 오게 동네를 시계 방향으로 90도 돌린다: 북쪽(+y)이 +x */
const ring = (r: number[]): P[] => {
  const out: P[] = [];
  for (let i = 0; i < r.length; i += 2) out.push([r[i + 1] * S, r[i] * S]);
  return out;
};

/* 탁자 밑 그늘: 가운데가 짙고 가장자리로 옅어진다 */
function shadow(w: number): THREE.Mesh {
  const N = 64;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  const fade = (i: number) => Math.min(1, Math.max(0, (1 - Math.abs((i + 0.5) / N - 0.5) * 2) / 0.5));
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const a = fade(x) * fade(y);
      img.data.set([52, 40, 28, 255 * 0.55 * a * a * (3 - 2 * a)], (y * N + x) * 4);
    }
  g.putImageData(img, 0, 0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.015;
  return m;
}

export function addSlab(scene: THREE.Scene) {
  const g = new THREE.Group();
  g.name = 'slab_town';
  g.position.set(SLAB_AT.x, 0, SLAB_AT.z);
  const p = new Paper();

  /* 탁자 */
  p.box(0, 0, HALF, HALF, TOP - 0.06, TOP, WOOD);
  p.box(0, 0, HALF - 0.07, HALF - 0.07, TOP - 0.15, TOP - 0.06, LEG);
  p.box(0, 0, HALF - 0.1, HALF - 0.1, 0.13, 0.165, LEG);
  for (const x of [-1, 1]) for (const z of [-1, 1]) p.box(x * (HALF - 0.09), z * (HALF - 0.09), 0.04, 0.04, 0, TOP - 0.06, LEG);

  /* 색지 받침 */
  let y = TOP;
  p.box(0, 0, 0.485, 0.485, y, (y += 0.008), TOWN.mount, 0.03);
  TOWN.stack.forEach((hex, i) => p.box(0, 0, 0.44, 0.44, y, (y += 0.012), hex, (i % 2 ? 1 : -1) * 0.012));

  /* 강은 땅보다 한 장 낮게 파인다: 깊은 물 → 얕은 물 → 땅 */
  const edge = 1000 * S;
  p.box(0, 0, edge, edge, y, (y += 0.004), TOWN.water[0]);
  const land = y + 0.012;
  const river = data.w as number[][][];
  p.box(0, 0, edge, edge, y, land, TOWN.land);
  for (const w of river) p.prism(ring(w[0]), w.slice(1).map(ring), land, land + 0.0012, TOWN.water[1], 0.98);
  for (const r of data.g as number[][]) p.prism(ring(r), [], land, land + 0.002, TOWN.green);

  /* 길: 마디마다 네모 하나 */
  for (const [w, line] of data.r as [number, number[]][]) {
    const l = ring(line);
    const h = (w * S) / 2;
    for (let i = 1; i < l.length; i++) {
      const [[ax, az], [bx, bz]] = [l[i - 1], l[i]];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 1e-5) continue;
      const [ux, uz] = [((bx - ax) / len) * h, ((bz - az) / len) * h];
      p.prism([[ax - ux - uz, az - uz + ux], [bx + ux - uz, bz + uz + ux], [bx + ux + uz, bz + uz - ux], [ax - ux + uz, az - uz - ux]], [], land + 0.002, land + 0.0045, TOWN.road, 0.98);
    }
  }

  /* 건물. 높이는 작은 모형에서도 보이게 키운다 */
  (data.b as [number, number[]][]).forEach(([h, r], i) => {
    p.prism(ring(r), [], land, land + Math.max(8, h) * S * 1.35, TOWN.walls[(i * 7 + (i >> 2)) % TOWN.walls.length]);
  });

  g.add(p.mesh(), shadow(1.8));
  scene.add(g);
}
