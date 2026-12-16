import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/* 결·톡·굽(옛 가칭 흠·짠·영차, id 는 heum·jjan·yeongcha 그대로) 3D (blender/chars/build_chars.py → rig_chars.py → public/models/chars/*.glb).
   뼈대 + 클립(30fps)을 AnimationMixer 로 재생한다. idle·walk·wave·habit 은 꼭 있어야 하고,
   몸짓(look·stretch·hop·crouch·habit2)은 없으면 habit 으로 대신한다.
   walk 클립은 제자리 걷기이고 보폭 기준 0.9 m/s. 실제 이동 속도에 맞춰 재생 빠르기를 바꾼다. */

export type Act = 'idle' | 'walk' | 'wave' | 'habit' | 'habit2' | 'look' | 'stretch' | 'hop' | 'crouch';
const NEED: Act[] = ['idle', 'walk', 'wave', 'habit'];
const EXTRA: Act[] = ['habit2', 'look', 'stretch', 'hop', 'crouch'];
const CLIP_MPS = 0.9; // walk 클립 한 주기의 이동 속도 (무릎 넣은 판, 디딘 발 미끄러짐 0.5mm 안)
const MAX_RATE = 1.8; // 사용자 조종(USER_MS 1.5)까지 발이 안 미끄러지게 넉넉히
const FADE = 0.22;

export interface Rig {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Partial<Record<Act, THREE.AnimationAction>> & Record<'idle' | 'walk' | 'wave' | 'habit', THREE.AnimationAction>;
  cur: Act;
  top: number; // 선 자세 머리 꼭대기
}

const FILES: Record<string, string> = { heum: 'heum.glb', jjan: 'jjan.glb', yeongcha: 'yeongcha.glb' };

export async function loadChars(base: string, onProgress: (p: number) => void = () => {}): Promise<Record<string, Rig> | null> {
  const loader = new GLTFLoader();
  const out: Record<string, Rig> = {};
  let n = 0;
  try {
    for (const [id, f] of Object.entries(FILES)) {
      const g = await loader.loadAsync(base + f);
      onProgress(++n / Object.keys(FILES).length);
      const root = g.scene;
      root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.frustumCulled = false; // 스킨 메시는 움직이면 상자가 안 따라감
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat.name === 'mat_ink') {
          /* 얼굴은 머리 앞 4mm 판: 멀리서 깜빡이지 않게 */
          mat.polygonOffset = true;
          mat.polygonOffsetFactor = -2;
          mat.polygonOffsetUnits = -2;
        }
      });
      const mixer = new THREE.AnimationMixer(root);
      const actions = {} as Rig['actions'];
      for (const a of [...NEED, ...EXTRA]) {
        const clip = g.animations.find((c) => c.name === a);
        if (!clip) {
          if (NEED.includes(a)) throw new Error(`${f}: 클립 ${a} 없음`);
          continue;
        }
        const act = mixer.clipAction(clip);
        if (a !== 'idle' && a !== 'walk') {
          act.setLoop(THREE.LoopOnce, 1);
          act.clampWhenFinished = true;
        }
        actions[a] = act;
      }
      actions.idle.play();
      /* 셋이 같은 박자로 숨쉬지 않게 */
      actions.idle.time = Math.random() * actions.idle.getClip().duration;
      root.updateMatrixWorld(true);
      out[id] = { root, mixer, actions, cur: 'idle', top: new THREE.Box3().setFromObject(root).max.y };
    }
  } catch {
    return null; // 캐릭터를 못 읽으면 캡슐로 남음
  }
  return out;
}

/* 캐릭터만 비추는 주광 (구운 메시는 MeshBasicMaterial 이라 영향 없음) */
export function charLight(scene: THREE.Scene) {
  const key = new THREE.DirectionalLight('#fff4e4', 1.4);
  key.position.set(4, 9, 7);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#fff', 0.5);
  rim.position.set(-5, 6, -6);
  scene.add(rim);
}

/* act: 하고 싶은 동작, mps: 지금 실제로 움직이는 속도(m/s), still: 동작 줄이기 */
export function animate(r: Rig, dt: number, act: Act, mps: number, still: boolean) {
  if (still) {
    if (r.cur !== 'idle') switchTo(r, 'idle');
    r.mixer.update(0);
    return;
  }
  let want: Act = mps > 0.05 ? 'walk' : act === 'walk' ? 'idle' : act;
  if (!r.actions[want]) want = 'habit';
  if (want !== r.cur) switchTo(r, want);
  if (want === 'walk') r.actions.walk.timeScale = Math.min(MAX_RATE, Math.max(0.6, mps / CLIP_MPS));
  r.mixer.update(dt);
}

function switchTo(r: Rig, next: Act) {
  const from = r.actions[r.cur]!;
  const to = r.actions[next]!;
  to.reset();
  to.timeScale = 1;
  to.setEffectiveWeight(1);
  to.play();
  from.crossFadeTo(to, FADE, false);
  r.cur = next;
}
