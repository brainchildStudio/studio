import * as THREE from 'three';
import { CHARS, LAYOUT } from './data.ts';
import { charLight, type Rig } from './chars.ts';

/* 방 한 칸 단면. 구운 모델을 장면에 넣고 충돌과 캐릭터만 얹는다.
   방 크기·창·가구 상자(충돌)·자리·캐릭터 자리는 전부 layout.json 값이다. */

export const ROOM = LAYOUT.room;

export interface Built {
  scene: THREE.Scene;
  chars: { id: string; group: THREE.Group; body: THREE.Object3D; rig: Rig | null; tagY: number }[];
}

function mat(color: string) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0 });
}

/* baked 가 있으면 회색 상자·실시간 그림자 대신 구운 모델을 쓴다. 캐릭터 캡슐만 반구광 + 바닥 번짐 원으로 남김 */
export function buildRoom(baked: THREE.Object3D, rigs?: Record<string, Rig> | null): Built {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ece8df');

  scene.add(baked);

  /* 조명 */
  scene.add(new THREE.HemisphereLight('#fffaf0', '#b9b3a6', 2.2));
  /* 캐릭터 자리 표시: 캡슐 */
  const blob = blobTexture();
  const chars = CHARS.map((c) => {
    const group = new THREE.Group();
    const rig = rigs?.[c.id] ?? null;
    let body: THREE.Object3D;
    if (rig) {
      /* 3D 캐릭터 */
      rig.root.traverse((o) => ((o as THREE.Mesh).castShadow = false));
      group.add(rig.root);
      body = rig.root;
    } else {
      /* 자리 표시: 캡슐 */
      const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.7, 6, 16), mat(c.tint));
      cap.position.y = 0.67;
      cap.castShadow = false;
      group.add(cap);
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), mat('#8d887c')); // 앞 표시
      nose.position.set(0, 0.95, 0.3);
      group.add(nose);
      body = cap;
    }
    {
      /* 구운 장면: 실시간 그림자 대신 바닥에 번지는 어두운 원 하나 */
      const sh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.3, 1.3),
        new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, toneMapped: false }),
      );
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = 0.02;
      group.add(sh);
    }
    group.position.set(c.home[0], 0, c.home[1]);
    scene.add(group);
    return { id: c.id, group, body, rig, tagY: rig ? rig.top + 0.28 : 1.85 };
  });

  if (rigs) charLight(scene);
  return { scene, chars };
}

/* 2층 장면. 캐릭터는 1층에서 만든 것을 올라올 때 옮겨 온다 */
export function buildUpstairs(baked: THREE.Object3D, lit: boolean): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ece8df');
  scene.add(baked);
  scene.add(new THREE.HemisphereLight('#fffaf0', '#b9b3a6', 2.2));
  if (lit) charLight(scene);
  return scene;
}

function blobTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(40,30,20,0.38)');
  gr.addColorStop(1, 'rgba(40,30,20,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
