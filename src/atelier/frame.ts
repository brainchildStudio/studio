import * as THREE from 'three';
import { WORK_INDEX } from '../content/lite.ts';
import { ROOM } from './room.ts';

/* 왼쪽 벽 앞쪽 빈자리(앞치마·선반 위)에 거는 BrainChild Studio 워드마크 액자.
   구운 방이 아니라 웹에서 붙인다. 머리줄 로고와 같게 작업 색 막대 + 글자 */

const W = 2.3; // 액자 바깥 폭 (벽을 따라, m)
const H = 0.8;
const BORDER = 0.07;
const DEPTH = 0.05;
const AT = { y: 3.0, z: 3.05 }; // 액자 가운데

function wordmark(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  draw(c);
  /* 웹 글꼴이 늦게 오면 다시 그린다 */
  document.fonts?.ready.then(() => {
    draw(c);
    t.needsUpdate = true;
  });
  return t;
}

function draw(c: HTMLCanvasElement) {
  const cw = 1600;
  const ch = Math.round((cw * (H - 2 * BORDER)) / (W - 2 * BORDER));
  c.width = cw;
  c.height = ch;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f6f3ec';
  g.fillRect(0, 0, cw, ch);
  const font = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const size = ch * 0.3;
  g.font = `700 ${size}px ${font}`;
  const a = 'BrainChild';
  g.textBaseline = 'middle';
  const wa = g.measureText(a).width;
  g.font = `500 ${size}px ${font}`;
  const b = ' Studio';
  const wb = g.measureText(b).width;
  const barW = size * 0.11;
  const gap = size * 0.07;
  const n = WORK_INDEX.length;
  const marks = n * barW + (n - 1) * gap;
  const space = size * 0.5;
  const total = marks + space + wa + wb;
  /* 판 폭의 78% 안에 들게 통째로 줄인다 */
  const k = Math.min(1, (cw * 0.78) / total);
  g.setTransform(k, 0, 0, k, (cw - total * k) / 2, (ch - ch * k) / 2);
  let x = 0;
  const cy = ch / 2;
  const barH = size * 0.95;
  for (const w of WORK_INDEX) {
    g.fillStyle = w.color.w;
    const r = barW / 2;
    g.beginPath();
    g.roundRect(x, cy - barH / 2, barW, barH, r);
    g.fill();
    x += barW + gap;
  }
  x += space - gap;
  g.fillStyle = '#1a1a1a';
  g.font = `700 ${size}px ${font}`;
  g.fillText(a, x, cy);
  g.fillStyle = '#8a8680';
  g.font = `500 ${size}px ${font}`;
  g.fillText(b, x + wa, cy);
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
