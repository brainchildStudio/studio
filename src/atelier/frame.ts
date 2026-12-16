import * as THREE from 'three';
import { ATELIER_ASSETS } from './paths.ts';
import { ROOM } from './room.ts';

/* 왼쪽 벽 앞쪽 빈자리(앞치마·선반 위)에 거는 BrainChild 워드마크 액자.
   구운 방이 아니라 웹에서 붙인다. 판에는 팀 공식 워드마크 SVG 를 그린다 */

const W = 2.3; // 액자 바깥 폭 (벽을 따라, m)
const H = 0.8;
const BORDER = 0.07;
const DEPTH = 0.05;
const AT = { y: 3.0, z: 3.05 }; // 액자 가운데
const WORDMARK = ATELIER_ASSETS + 'brainchild-wordmark.svg';

function wordmark(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  paper(c);
  /* 팀 공식 워드마크(BRA!NCHILD, brainchild/site/public/brand/wordmark.svg 사본) */
  const img = new Image();
  img.onload = () => {
    paper(c);
    const g = c.getContext('2d')!;
    const w = c.width * 0.72;
    const h = (w * img.naturalHeight) / img.naturalWidth;
    g.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    t.needsUpdate = true;
  };
  img.src = WORDMARK;
  return t;
}

function paper(c: HTMLCanvasElement) {
  c.width = 1600;
  c.height = Math.round((c.width * (H - 2 * BORDER)) / (W - 2 * BORDER));
  const g = c.getContext('2d')!;
  g.fillStyle = '#f6f3ec';
  g.fillRect(0, 0, c.width, c.height);
}

export function addFrame(scene: THREE.Scene) {
  const g = new THREE.Group();
  g.name = 'brand_frame';
  const x = ROOM.x0 + 0.005; // 벽 안쪽 면
  const wood = new THREE.MeshBasicMaterial({ color: '#c8a77c' });
  const woodSide = new THREE.MeshBasicMaterial({ color: '#a98a62' });
  const bar = (w: number, h: number, y: number, z: number) => {
    /* 상자 면 순서 +x -x +y -y +z -z: 방 쪽(+x) 앞면만 밝은 나무 */
    const m = new THREE.Mesh(new THREE.BoxGeometry(DEPTH, h, w), [wood, woodSide, woodSide, woodSide, woodSide, woodSide]);
    m.position.set(x + DEPTH / 2, y, z);
    g.add(m);
  };
  bar(W, BORDER, AT.y + H / 2 - BORDER / 2, AT.z);
  bar(W, BORDER, AT.y - H / 2 + BORDER / 2, AT.z);
  bar(BORDER, H - 2 * BORDER, AT.y, AT.z - W / 2 + BORDER / 2);
  bar(BORDER, H - 2 * BORDER, AT.y, AT.z + W / 2 - BORDER / 2);
  /* 그림판: 벽 쪽(+x)을 본다 */
  const art = new THREE.Mesh(new THREE.PlaneGeometry(W - 2 * BORDER, H - 2 * BORDER), new THREE.MeshBasicMaterial({ map: wordmark() }));
  art.rotation.y = Math.PI / 2;
  art.position.set(x + 0.012, AT.y, AT.z);
  g.add(art);
  /* 벽에 드리운 옅은 그림자 */
  const sh = new THREE.Mesh(
    new THREE.PlaneGeometry(W + 0.06, H + 0.06),
    new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.12, depthWrite: false }),
  );
  sh.rotation.y = Math.PI / 2;
  sh.position.set(x + 0.002, AT.y - 0.04, AT.z + 0.03);
  g.add(sh);
  scene.add(g);
  return g;
}
