import * as THREE from 'three';
import { APPS } from '../content/apps.ts';
import { APP_BOWLS } from './data.ts';

/* 앞벽 그릇 받침대 맨 위 판에 얹는 앱 그릇 넷. 구운 glb 는 건드리지 않고 런타임에 만든다.
   구운 방처럼 빛 없는 MeshBasicMaterial 이라 night.ts 가 밤에 같이 어둡게 한다.
   색: 구운 반쯤 마른 흙빛(#c6b49c)에 앱 주색을 BLEND 만큼만 섞고, 높이·안팎으로 명암을 꼭짓점 색에 미리 칠한다 */

const CLAY = new THREE.Color('#c6b49c');
const BLEND = 0.38;
const SEGS = 28;

/* 바깥 바닥 가운데에서 입술까지, 입술을 돌아 안쪽 바닥까지 (반지름, 높이). 높이는 APP_BOWLS.h 기준으로 편다 */
const OUTER: [number, number][] = [
  [0, 0],
  [0.55, 0],
  [0.8, 0.12],
  [0.97, 0.44],
  [1, 0.75],
  [0.94, 1],
];
const INNER: [number, number][] = [
  [0.84, 0.99],
  [0.88, 0.75],
  [0.74, 0.44],
  [0.52, 0.16],
  [0, 0.12],
];

export function addAppBowls(scene: THREE.Scene): THREE.Group {
  const group = new THREE.Group();
  group.name = 'app_bowls';
  const { r, h } = APP_BOWLS;
  const prof = [...OUTER, ...INNER].map(([pr, ph]) => new THREE.Vector2(pr * r, ph * h));
  APPS.forEach((a, k) => {
    const geo = new THREE.LatheGeometry(prof, SEGS);
    const glaze = CLAY.clone().lerp(new THREE.Color(a.color), BLEND);
    const col = new Float32Array(geo.attributes.position.count * 3);
    const ring = SEGS + 1; // LatheGeometry 는 둘레 조각마다 프로필 점을 차례로 쌓는다(조각 우선 순서)
    for (let i = 0; i < prof.length; i++) {
      const inner = i >= OUTER.length;
      const t = prof[i].y / h;
      const shade = inner ? 0.62 + 0.2 * t : 0.84 + 0.16 * t; // 안쪽은 어둡게(구운 방의 속 그늘), 바깥은 위로 갈수록 밝게
      for (let j = 0; j < ring; j++) {
        const v = (j * prof.length + i) * 3;
        col[v] = glaze.r * shade;
        col[v + 1] = glaze.g * shade;
        col[v + 2] = glaze.b * shade;
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    mesh.name = 'app_bowl_' + a.id;
    mesh.position.set(APP_BOWLS.xs[k], APP_BOWLS.y, APP_BOWLS.z);
    group.add(mesh);
  });
  scene.add(group);
  return group;
}
