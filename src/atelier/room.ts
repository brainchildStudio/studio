import * as THREE from 'three';
import { CHARS, LAYOUT } from './data.ts';
import { charLight, type Rig } from './chars.ts';
import { addAppBowls } from './bowls.ts';

/* 방 한 칸 단면. 구운 모델을 장면에 넣고 충돌과 캐릭터만 얹는다.
   방 크기·창·가구 상자(충돌)·자리·캐릭터 자리는 전부 layout.json 값이다. */

export const ROOM = LAYOUT.room;

export type Collider =
  | { t: 'box'; x: number; z: number; hx: number; hz: number }
  | { t: 'circle'; x: number; z: number; r: number };

export interface Built {
  scene: THREE.Scene;
  colliders: Collider[];
  chars: { id: string; group: THREE.Group; body: THREE.Object3D; rig: Rig | null; tagY: number }[];
}

function mat(color: string) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0 });
}

/* baked 가 있으면 회색 상자·실시간 그림자 대신 구운 모델을 쓴다. 캐릭터 캡슐만 반구광 + 바닥 번짐 원으로 남김 */
export function buildRoom(baked: THREE.Object3D, rigs?: Record<string, Rig> | null): Built {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#ece8df');
  const colliders: Collider[] = [];

  /* 충돌: layout colliders (물레 상자는 원으로 대신) + 물레 원 */
  for (const c of LAYOUT.colliders) {
    if (c.id === 'wheel') continue;
    colliders.push({ t: 'box', x: c.x, z: c.z, hx: c.hx, hz: c.hz });
  }
  const wc = LAYOUT.spots.find((s) => s.id === 'fettle')!.circle!;
  colliders.push({ t: 'circle', x: wc.x, z: wc.z, r: wc.r });

  scene.add(baked);
  addAppBowls(scene); // 받침대 위 앱 그릇. 밤 처리(night.ts)가 장면 전체를 훑기 전에 넣는다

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
  return { scene, colliders, chars };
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

/* 원(반지름 r)을 방 안쪽·충돌체 밖으로 밀어냄 */
export function resolve(px: number, pz: number, r: number, cols: Collider[]): [number, number] {
  let x = Math.min(Math.max(px, ROOM.x0 + r), ROOM.x1 - r);
  let z = Math.min(Math.max(pz, ROOM.z0 + r), ROOM.z1 - r);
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
