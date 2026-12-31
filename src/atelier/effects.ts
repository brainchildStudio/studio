import * as THREE from 'three';
import { LAYOUT, type FloorLayout } from './data.ts';

/* 구운 공방 위에 얹는 작은 움직임 둘.
   - 창빛 먼지: 뒷벽 창 둘에서 바닥 쪽으로 비스듬히 떨어지는 빛줄기 안에 떠도는 먼지
   - 지금 자리 빛: 투어에서 고른 자리 바닥에 옅은 빛 웅덩이, 자리를 옮기면 스르르 옮겨 감
   - Fettle 바닥 빛: 고른 자리와 상관없이 가운데 작업대 바닥에 옅게 늘 켜 둠 (방에 들어오면 가운데가 따뜻하게) */

function softDot(): THREE.CanvasTexture {
  const S = 64;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const DUST_PER_WINDOW = 55;
const HOME_GLOW = 0.1; // Fettle 바닥 빛 (선택 빛 0.22 와 겹치면 더 환함)
/* 빛줄기: 창 가운데 높이에서 바닥 해 무늬 쪽으로 (구운 a 빛의 해 높이 34도 근사) */
const BEAM_TOP = { under: 0.75, dz: 0.25 }; // under: 창 윗변에서 아래로
const BEAM_BOT = { y: 0.35, dz: 3.9 };

export interface Effects {
  update: (dt: number, t: number) => void;
  setSpot: (x: number, z: number, on: boolean) => void;
}

/* layout: 그 층의 방과 창. home: 늘 켜 두는 바닥 빛의 자리 (1층은 Fettle, 2층은 없음) */
export function addEffects(scene: THREE.Scene, still: boolean, layout: FloorLayout = LAYOUT, home: string | null = 'fettle'): Effects {
  const dot = softDot();
  const z0 = layout.room.z0;

  /* ---------- 창빛 먼지 ---------- */
  const wins = layout.room.windows;
  const n = wins.length * DUST_PER_WINDOW;
  const base = new Float32Array(n * 3);
  const phase = new Float32Array(n);
  const pos = new Float32Array(n * 3);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  wins.forEach((w, wi) => {
    for (let k = 0; k < DUST_PER_WINDOW; k++) {
      const i = wi * DUST_PER_WINDOW + k;
      const s = rnd(); // 줄기 위(0)에서 아래(1)까지
      const across = (rnd() - 0.5) * w.w * 0.9;
      const thick = (rnd() - 0.5) * 0.9; // 줄기 두께 (위아래)
      base[i * 3] = w.x + across;
      base[i * 3 + 1] = THREE.MathUtils.lerp(w.y1 - BEAM_TOP.under, BEAM_BOT.y, s) + thick;
      base[i * 3 + 2] = z0 + THREE.MathUtils.lerp(BEAM_TOP.dz, BEAM_BOT.dz, s);
      phase[i] = rnd() * Math.PI * 2;
    }
  });
  pos.set(base);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ map: dot, color: '#fff3dc', size: 0.038, sizeAttenuation: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  );
  dust.name = 'window_dust';
  scene.add(dust);

  /* ---------- 지금 자리 빛 ---------- */
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(1.7, 48),
    new THREE.MeshBasicMaterial({ map: dot, color: '#fff1d6', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.012;
  pool.renderOrder = 1;
  pool.name = 'spot_pool';
  scene.add(pool);
  const fet = layout.spots.find((s) => s.id === home);
  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(2.0, 48),
    new THREE.MeshBasicMaterial({ map: dot, color: '#ffe9c4', transparent: true, opacity: HOME_GLOW, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(fet?.x ?? 0, 0.03, fet?.z ?? 0); // 둥근 깔개 윗면(0.026)보다 위. 낮으면 깔개에 묻힌다
  glow.renderOrder = 1;
  glow.name = 'fettle_glow';
  if (fet) scene.add(glow);
  const goal = new THREE.Vector3();
  let goalOn = false;
  let placed = false;
  const POOL_MAX = 0.22;

  return {
    setSpot(x, z, on) {
      goal.set(x, pool.position.y, z);
      goalOn = on;
      if (!placed || still) {
        pool.position.copy(goal);
        placed = true;
      }
    },
    update(dt, t) {
      const mat = pool.material as THREE.MeshBasicMaterial;
      if (still) {
        mat.opacity = goalOn ? POOL_MAX : 0;
        pool.position.copy(goal);
        return;
      }
      const k = 1 - Math.exp(-dt * 3.5);
      pool.position.lerp(goal, k);
      mat.opacity += ((goalOn ? POOL_MAX : 0) - mat.opacity) * k;

      for (let i = 0; i < n; i++) {
        const p = phase[i];
        pos[i * 3] = base[i * 3] + Math.sin(t * 0.23 + p) * 0.12;
        pos[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.17 + p * 1.7) * 0.18;
        pos[i * 3 + 2] = base[i * 3 + 2] + Math.cos(t * 0.19 + p * 0.6) * 0.1;
      }
      geo.attributes.position.needsUpdate = true;
      (dust.material as THREE.PointsMaterial).opacity = 0.32 + 0.08 * Math.sin(t * 0.4);
    },
  };
}
