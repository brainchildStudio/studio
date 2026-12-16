import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

/* Blender 에서 구운 glb 를 회색 상자 자리에 끼운다.
   - 메시마다 원래 텍스처(map)만 뽑아 MeshBasicMaterial 로 바꾼다. 빛은 이미 구워져 있다.
   - 이름에 emit 이 들어간 메시는 빛 번짐 없이 그대로 밝게(톤매핑 끔). 가마 불만 주황으로 낮추고 일렁인다.
   - wheel_spin(돌림판+항아리)은 돌리지 않는다. 구운 그림자까지 같이 돌기 때문.
     대신 판 위에 흙 결 무늬 고리를 얹어 그 고리만 돌린다.
   파일이 없거나 glb 가 아니면 null 을 돌려주고, 부르는 쪽이 불러오기 실패 화면을 보인다. */

export interface Baked {
  root: THREE.Group;
  update: (dt: number, t: number) => void;
}

const SPIN_SPEED = 1.4; // rad/s, 고리 무늬
const FIRE = new THREE.Color('#ff7424'); // 가마 불: 하얗게 날리던 [1,1,0.24] 대신
const FIRE_GAIN = 0.92;
const SKY_PUSH = 0.66; // 하늘 판을 뒷벽 바로 뒤로 당김 (폰에서 벽 위로 삐져나오던 띠)

/* 판 위에 얹는 고리 무늬: 옅은 흙 결 몇 줄과 짧은 물 자국 */
function ringTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  g.translate(S / 2, S / 2);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  /* RingGeometry UV 는 바깥 반지름 = 캔버스 반폭. 드러난 띠(안쪽 약 0.8 ~ 1)에만 그림 */
  for (let i = 0; i < 30; i++) {
    const r = S * (0.415 + rnd() * 0.075);
    const a0 = rnd() * Math.PI * 2;
    const len = 0.3 + rnd() * 1.1;
    g.strokeStyle = rnd() < 0.7 ? `rgba(92,64,44,${0.35 + rnd() * 0.3})` : `rgba(255,250,240,${0.4 + rnd() * 0.25})`;
    g.lineWidth = 1 + rnd() * 2.2;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, 0, r, a0, a0 + len);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* 위에서 아래로 쏴서 판 윗면 높이와, 항아리 밖으로 판이 드러나는 안쪽 반지름을 찾는다.
   판 윗면 = 위를 보는 면 가운데 가장 낮은 것. 드러나는 구간 = 첫 번째로 맞는 면이 판인 반지름 */
function plateRing(m: THREE.Mesh): { center: THREE.Vector3; y: number; r0: number; r1: number } | null {
  const box = new THREE.Box3().setFromObject(m);
  const center = box.getCenter(new THREE.Vector3());
  const R = (box.max.x - box.min.x) / 2;
  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const nrm = new THREE.Vector3();
  const N = 40;
  const samples: { r: number; first: number; plate: number }[] = [];
  for (let k = 1; k < N; k++) {
    const r = (R * k) / N;
    for (const ang of [0.3, 1.9, 3.5, 5.1]) {
      ray.set(new THREE.Vector3(center.x + Math.cos(ang) * r, box.max.y + 1, center.z + Math.sin(ang) * r), down);
      const hits = ray.intersectObject(m, false);
      if (!hits.length) continue;
      let plate = Infinity;
      for (const h of hits) {
        if (!h.face) continue;
        nrm.copy(h.face.normal).transformDirection(m.matrixWorld);
        if (nrm.y > 0.9) plate = Math.min(plate, h.point.y);
      }
      if (plate < Infinity) samples.push({ r, first: hits[0].point.y, plate });
    }
  }
  if (samples.length < 8) return null;
  /* 가장 흔한 판 높이 (바깥 절반에서) */
  const ys = samples.filter((q) => q.r > R * 0.5).map((q) => q.plate).sort((x, y) => x - y);
  const y = ys[Math.floor(ys.length / 2)];
  const seen = samples.filter((q) => Math.abs(q.first - y) < 0.012 && Math.abs(q.plate - y) < 0.012).map((q) => q.r);
  if (!seen.length) return null;
  const r0 = Math.min(...seen) + 0.01;
  const r1 = Math.max(...seen) - 0.01;
  if (r1 - r0 < 0.05) return null;
  return { center, y, r0, r1 };
}

/* 받는 만큼 onProgress(0..1) 를 불러 불러오기 막대를 채운다 */
async function fetchWithProgress(url: string, onProgress: (p: number) => void): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error('fetch ' + res.status);
  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body || !total) return res.arrayBuffer();
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress(Math.min(1, got / total));
  }
  const out = new Uint8Array(got);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out.buffer;
}

export async function loadBaked(url: string, dracoPath: string, onProgress: (p: number) => void = () => {}): Promise<Baked | null> {
  let buf: ArrayBuffer;
  try {
    buf = await fetchWithProgress(url, onProgress);
  } catch {
    return null;
  }
  /* 호스트는 없는 파일에 index.html 을 돌려주므로 glb 머리글(glTF)을 확인 */
  if (buf.byteLength < 12 || new TextDecoder().decode(buf.slice(0, 4)) !== 'glTF') return null;

  const draco = new DRACOLoader();
  draco.setDecoderPath(dracoPath);
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  let gltf;
  try {
    gltf = await loader.parseAsync(buf, '');
  } catch {
    return null;
  } finally {
    draco.dispose();
  }

  const root = gltf.scene as unknown as THREE.Group;
  const spinners: THREE.Mesh[] = [];
  const fires: THREE.MeshBasicMaterial[] = [];
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });

  for (const m of meshes) {
    const old = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
    const name = m.name.toLowerCase();
    const emit = name.includes('emit');
    let next: THREE.MeshBasicMaterial;
    if (emit) {
      const c = old.emissive && old.emissive.getHex() !== 0 ? old.emissive : old.color;
      next = new THREE.MeshBasicMaterial({ map: old.emissiveMap ?? old.map ?? null, color: c ?? new THREE.Color('#fff'), toneMapped: false });
    } else {
      next = new THREE.MeshBasicMaterial({ map: old.map ?? null, color: old.map ? 0xffffff : (old.color ?? 0xffffff) });
    }
    if (next.map) next.map.colorSpace = THREE.SRGBColorSpace; /* flipY 는 glTF 기본(false) 그대로 */
    next.side = old.side;
    next.transparent = old.transparent;
    next.opacity = old.opacity;
    next.alphaTest = old.alphaTest;
    m.material = next;
    m.castShadow = false;
    m.receiveShadow = false;
    old.dispose();
    if (name.includes('wheel_spin')) spinners.push(m);
    if (name.includes('kiln_fire')) fires.push(next);
    if (name.includes('window_sky')) m.position.z += SKY_PUSH;
  }

  /* 돌림판: 메시는 그대로 두고 판 위 고리만 돌림 */
  root.updateMatrixWorld(true);
  const rings: THREE.Mesh[] = [];
  for (const m of spinners) {
    const p = plateRing(m);
    if (!p) continue;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(p.r0, p.r1, 64, 1),
      new THREE.MeshBasicMaterial({ map: ringTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    );
    /* RingGeometry 의 UV 는 상자 기준이라 무늬가 가운데 원과 맞음 */
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.center.x, p.y + 0.004, p.center.z);
    ring.name = 'wheel_ring';
    root.add(ring);
    rings.push(ring);
  }

  for (const f of fires) f.color.copy(FIRE).multiplyScalar(FIRE_GAIN);

  return {
    root,
    update(dt, t) {
      for (const r of rings) r.rotation.z -= SPIN_SPEED * dt;
      /* 가마 불 일렁임: 느린 사인 둘 + 빠른 잔떨림 */
      const k = FIRE_GAIN * (0.86 + 0.08 * Math.sin(t * 2.1) + 0.05 * Math.sin(t * 5.3 + 1.3) + 0.03 * Math.sin(t * 13.7));
      for (const f of fires) f.color.copy(FIRE).multiplyScalar(k);
    },
  };
}
