import * as THREE from 'three';

/* 다크 테마면 공방을 밤으로: 구운 방은 색을 곱해 어둡게, 창 밖 하늘은 밤색, 창빛 먼지는 끔.
   Fettle 작업대의 바닥 빛은 낮 세기로는 어두운 바닥에서 안 보여 밤에만 세게 한다.
   가마 불·노트북 화면은 그대로 밝게 두어 밤에 더 눈에 띄게 한다. 빛은 구워져 있어 새로 굽지 않는다 */

const DAY_BG = new THREE.Color('#ece8df');
const NIGHT_BG = new THREE.Color('#16171c');
const NIGHT_TINT = new THREE.Color('#878ba0'); // 구운 방에 곱하는 색 (푸른 밤)
const NIGHT_SKY = new THREE.Color('#3a4668');
const NIGHT_LIGHT = 0.4; // 캐릭터 조명 세기 배율
const NIGHT_GLOW = 0.42; // Fettle 바닥 빛의 밤 세기 (낮 값은 effects.ts 의 HOME_GLOW)

interface Keep {
  color: THREE.Color;
}

export function makeNight(scene: THREE.Scene) {
  const mats: THREE.MeshBasicMaterial[] = [];
  const sky: THREE.MeshBasicMaterial[] = [];
  const lights: THREE.Light[] = [];
  let dust: THREE.Object3D | null = null;
  let glow: THREE.MeshBasicMaterial | null = null;
  let dayGlow = 0;

  scene.traverse((o) => {
    if (o.name === 'window_dust') dust = o;
    if ((o as THREE.Light).isLight) lights.push(o as THREE.Light);
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const name = m.name.toLowerCase();
    if (name === 'fettle_glow') {
      glow = m.material as THREE.MeshBasicMaterial;
      dayGlow = glow.opacity;
    }
    /* 면마다 재질이 다른 메시(액자 틀)도 하나씩 본다 */
    for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshBasicMaterial[]) {
      if (mat.type !== 'MeshBasicMaterial' || mats.includes(mat) || sky.includes(mat)) continue;
      if (name.includes('window_sky')) sky.push(mat);
      else if (name.includes('emit') || name === 'spot_pool' || mat.blending === THREE.AdditiveBlending) continue;
      else if (!mat.transparent || mat.map) mats.push(mat);
    }
  });
  for (const m of [...mats, ...sky]) (m.userData as Keep).color = m.color.clone();
  for (const l of lights) l.userData.intensity = l.intensity;

  return function set(night: boolean) {
    scene.background = (night ? NIGHT_BG : DAY_BG).clone();
    for (const m of mats) {
      const c = (m.userData as Keep).color;
      m.color.copy(c);
      if (night) m.color.multiply(NIGHT_TINT);
    }
    for (const m of sky) m.color.copy(night ? NIGHT_SKY : (m.userData as Keep).color);
    for (const l of lights) l.intensity = (l.userData.intensity as number) * (night ? NIGHT_LIGHT : 1);
    if (dust) (dust as THREE.Object3D).visible = !night;
    if (glow) (glow as THREE.MeshBasicMaterial).opacity = night ? NIGHT_GLOW : dayGlow;
  };
}

export const isDark = () => document.documentElement.dataset.theme === 'dark';
