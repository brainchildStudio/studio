import * as THREE from 'three';
import { THAT_NIGHT } from '../content/apps.ts';
import { LAYOUT_UP } from './data.ts';
import { loadBaked } from './model.ts';
import { ATELIER_DRACO, ATELIER_SKY_GLB } from './paths.ts';
import { shadow } from './slab.ts';

/* 2층 창가의 하늘 쟁반(그날 밤하늘). 구운 2층에 따로 붙인다. 빛은 꼭짓점 색에 구워져 있고 하늘(sky_emit)은 밤에도 그대로 밝다.
   만드는 파일: lab/app-ideas/that-night-1230/upstairs (sky.mjs → tray.py). 자리는 layout-up.json 의 that-night */
const at = LAYOUT_UP.spots.find((s) => s.id === THAT_NIGHT.id)!;
/* 누르는 범위. 자리 상자 위쪽은 표지를 쟁반 위로 띄우려고 넉넉히 잡은 것이라 쟁반 높이까지만 */
export const SKY_BOX = new THREE.Box3(new THREE.Vector3(...(at.bbox.min as [number, number, number])), new THREE.Vector3(at.bbox.max[0], 1.2, at.bbox.max[2]));

export async function loadSky(): Promise<THREE.Group | null> {
  const baked = await loadBaked(ATELIER_SKY_GLB, ATELIER_DRACO);
  if (!baked) return null;
  baked.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.geometry.getAttribute('color')) (m.material as THREE.MeshBasicMaterial).vertexColors = true;
  });
  const g = new THREE.Group();
  g.name = 'sky_tray';
  g.position.set(at.x, 0, at.z);
  g.add(baked.root, shadow(1.5));
  return g;
}
