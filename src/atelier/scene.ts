import * as THREE from 'three';
import { SPOTS, ALL, CHARS, LAYOUT, LAYOUT_UP, ANNEX, SHELF_TILES, isStation, spotForHash, type Floor } from './data.ts';
import { buildRoom, buildUpstairs, ROOM } from './room.ts';
import { resolve, AREAS, COLLIDERS, type Collider } from './walk.ts';
import { ARRIVE, LANDING, climbPath, onStairs, samplePath, type Point } from './stairs.ts';
import { isDark, makeNight } from './night.ts';
import { addFrame } from './frame.ts';
import { addSlab, SLAB_AT, SLAB_BOX, SLAB_ICON, SLAB_URL } from './slab.ts';
import { loadBaked } from './model.ts';
import { addEffects } from './effects.ts';
import { loadChars, animate } from './chars.ts';
import { createMinds, stepMinds, greet, WALK_MS } from './behavior.ts';
import { ATELIER_CHARS, ATELIER_DRACO, ATELIER_GLB, ATELIER_UP_GLB } from './paths.ts';
import { GITHUB, type Content } from './content.ts';
import { PAST } from '../content/home.ts';
import { SHELF_APPS } from '../content/apps.ts';

/* 공방 3D 와 그 위 화면(카드·레일·탭·조작법·고르기·조이스틱·이름표)을 container 안에 만든다.
   mount() 가 돌려주는 dispose() 로 이벤트·rAF·WebGL 을 모두 정리한다 (React 가 붙였다 뗄 수 있게) */

export interface MountOpts {
  content: Content;
  seenIntro: boolean; // 조작법 한 장을 본 적이 있으면 건너뜀
  onSeen: () => void;
  onList: () => void; // 목록으로 보기 (기억도 바꿈)
  onDetail: (href: string) => void; // 자세히: 사이트 안 이동
  onFail: () => void; // WebGL 없음·불러오기 실패
}

export interface Handle {
  setContent: (c: Content) => void;
  /* 숨길 때: 렌더 루프·창 이벤트를 멈춘다. 장면은 그대로 둔다 */
  pause: () => void;
  /* 다시 보일 때: 멈춘 자리에서 이어서 돈다 */
  resume: () => void;
  dispose: () => void;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const SKELETON = `
<canvas class="at-gl" data-r="gl"></canvas>
<div class="at-tags" data-r="tags" aria-hidden="true"></div>
<nav class="at-rail" data-r="rail"><div class="at-floor" data-r="railFloor" role="group"></div></nav>
<div class="at-floor phone" data-r="tabFloor" role="group"></div>
<nav class="at-tabs" data-r="tabs"></nav>
<section class="at-card" data-r="card" aria-live="polite"></section>
<button class="at-step prev" data-r="prev" type="button">‹ <span data-t="prev"></span></button>
<button class="at-step next" data-r="next" type="button"><span data-t="next"></span> ›</button>
<div class="at-dock">
  <button class="at-pill" data-r="mode" type="button"></button>
  <button class="at-pill round" data-r="help" type="button">?</button>
</div>
<div class="at-stick" data-r="stick" aria-hidden="true"><div class="knob"></div></div>
<div class="at-cut" data-r="cut" aria-hidden="true"></div>
<p class="at-sr" data-r="live" role="status"></p>
<div class="at-toast" data-r="toast" role="status" hidden></div>
<div class="at-intro" data-r="intro" hidden>
  <div class="at-panel" data-r="introPanel" data-mode="first" role="dialog" aria-modal="true" aria-labelledby="at-h-intro">
    <p class="at-eyebrow" data-t="eyebrow"></p>
    <h1 id="at-h-intro" data-r="introH"></h1>
    <p class="at-basis" data-t="audienceSub"></p>
    <p class="at-basis" data-t="audienceUp"></p>
    <p class="at-keys touch" data-t="keysTouch"></p>
    <p class="at-keys kbd" data-t="keysKbd"></p>
    <div class="at-row">
      <button class="at-btn primary" data-r="goTour" type="button"></button>
      <button class="at-btn" data-r="goWalk" data-t="walk" type="button"></button>
    </div>
    <button class="at-listlink" data-r="introList" data-t="toList" type="button"></button>
  </div>
  <div class="at-panel" data-r="choosePanel" role="dialog" aria-modal="true" aria-labelledby="at-h-choose" hidden>
    <h1 id="at-h-choose" data-t="chooseTitle"></h1>
    <div class="at-row" data-r="chooseRow"></div>
    <button class="at-listlink" data-r="chooseBack" data-t="back" type="button"></button>
  </div>
</div>
<div class="at-load" data-r="load" role="status">
  <p data-t="loading"></p>
  <div class="at-bar"><i data-r="bar"></i></div>
  <button class="at-listlink" data-r="loadList" data-t="toList" type="button"></button>
</div>`;

type Mode = 'tour' | 'walk';
interface Walker {
  x: number;
  z: number;
  rot: number;
  y?: number; // 계단을 오르내릴 때의 높이
}

export function mount(container: HTMLElement, opts: MountOpts): Handle {
  let content = opts.content;
  let disposed = false;
  let ready = false;
  let sync: () => void = () => {};
  let paused = false;
  let onPause: () => void = () => {};
  let onResume: () => void = () => {};
  const undo: (() => void)[] = [];
  /* window 이벤트는 멈추면 떼고 다시 보일 때 붙인다 */
  const winRegs: { ev: string; fn: EventListener; o?: AddEventListenerOptions }[] = [];
  const on = <T extends EventTarget>(t: T, ev: string, fn: (e: never) => void, o?: AddEventListenerOptions) => {
    if ((t as EventTarget) === window) {
      winRegs.push({ ev, fn: fn as EventListener, o });
      if (!paused) window.addEventListener(ev, fn as EventListener, o);
      undo.push(() => window.removeEventListener(ev, fn as EventListener, o));
      return;
    }
    t.addEventListener(ev, fn as EventListener, o);
    undo.push(() => t.removeEventListener(ev, fn as EventListener, o));
  };

  container.innerHTML = SKELETON;
  container.classList.add('is-loading');
  const $ = <T extends HTMLElement>(r: string) => container.querySelector(`[data-r="${r}"]`) as T;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = $<HTMLCanvasElement>('gl');
  const rail = $('rail');
  const tabs = $('tabs');
  const card = $('card');
  const prevB = $<HTMLButtonElement>('prev');
  const nextB = $<HTMLButtonElement>('next');
  const modeB = $<HTMLButtonElement>('mode');
  const intro = $('intro');
  const bar = $('bar');
  const tagsEl = $('tags');
  const toast = $('toast');
  const chooseRow = $('chooseRow');
  const cutEl = $('cut');
  const live = $('live');
  const floorHosts = [$('railFloor'), $('tabFloor')];
  const floorBtns = floorHosts.flatMap((host) =>
    ([1, 2] as const).map((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.f = String(f);
      host.appendChild(b);
      return b;
    }),
  );
  /* 2층 glb: 1층이 뜬 뒤 받는다 */
  let upState: 'loading' | 'ready' | 'failed' = 'loading';

  /* 정적 글: 언어가 바뀌면 다시 채운다 */
  const railBtns: HTMLElement[] = [];
  const tabBtns: HTMLElement[] = [];
  const tagEls: HTMLElement[] = [];
  const charBtns: HTMLElement[] = [];
  SPOTS.forEach((_, i) => {
    for (const [host, list] of [
      [rail, railBtns],
      [tabs, tabBtns],
    ] as const) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.i = String(i);
      host.appendChild(b);
      list.push(b);
    }
  });
  /* 표지 하나: 누르면 상세(없으면 그 앱 페이지)로 간다. 카드 단추와 같은 곳이라 탭 순서에서는 뺀다 */
  const makeMark = (cls: string, size: number) => {
    const a = document.createElement('a');
    a.className = cls;
    a.tabIndex = -1;
    a.draggable = false;
    const img = document.createElement('img');
    img.alt = '';
    img.width = img.height = size;
    img.decoding = 'async';
    img.draggable = false;
    a.appendChild(img);
    tagsEl.appendChild(a);
    return a;
  };
  const linkMark = (a: HTMLAnchorElement, to: { detail?: string; open?: string }) => {
    const href = to.detail ?? to.open;
    if (href) a.href = href;
    else a.removeAttribute('href');
    if (to.detail) {
      a.dataset.detail = to.detail;
      a.removeAttribute('target');
    } else {
      delete a.dataset.detail;
      a.target = '_blank';
      a.rel = 'noopener';
    }
  };
  /* 작업대 표지: 자리마다 그 작업·앱의 아이콘. 카드(왼쪽)와 작업대를 잇는 눈표 */
  const markEls: (HTMLAnchorElement | null)[] = SPOTS.map((sp) => {
    if (sp.kind !== 'work' && sp.kind !== 'app') return null;
    return sp.id === 'fettle' ? makeMark('at-mark big', 40) : makeMark('at-mark', 30); // Fettle 표식은 더 크게
  });
  /* 앱 선반 표지: 타일마다 그 앱의 아이콘. 선반 자리에 있을 때만 */
  const RACK = SPOTS.findIndex((sp) => sp.kind === 'rack');
  const appMarks = SHELF_APPS.map((a) => {
    const m = makeMark('at-mark sm', 22);
    (m.firstChild as HTMLImageElement).src = a.icon;
    return m;
  });
  /* 2층 종이 동네(Slab) 표지. 정거장이 아니라 바로 여는 링크다 */
  const slabTag = makeMark('at-mark at-slab on', 40);
  (slabTag.firstChild as HTMLImageElement).src = SLAB_ICON;
  slabTag.href = SLAB_URL;
  slabTag.target = '_blank';
  slabTag.rel = 'noopener';
  slabTag.style.visibility = 'hidden';
  CHARS.forEach((c) => {
    const d = document.createElement('div');
    d.className = 'at-tag';
    tagsEl.appendChild(d);
    tagEls.push(d);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'at-btn primary';
    b.dataset.c = c.id;
    chooseRow.appendChild(b);
    charBtns.push(b);
  });

  /* 안내창 두 모드: 첫 방문은 대상 한 줄+시작 버튼, ? 로 다시 열면 조작법 */
  let introMode: 'first' | 'help' = opts.seenIntro ? 'help' : 'first';
  function paintIntro() {
    const ui = content.ui;
    $('introPanel').dataset.mode = introMode;
    $('introH').textContent = introMode === 'first' ? ui.audience : ui.introTitle;
    $('goTour').textContent = introMode === 'first' ? ui.startFettle : ui.tour;
  }

  function applyStatic() {
    const ui = content.ui;
    container.querySelectorAll<HTMLElement>('[data-t]').forEach((el) => (el.textContent = ui[el.dataset.t as keyof Content['ui']]));
    canvas.setAttribute('aria-label', ui.canvas);
    rail.setAttribute('aria-label', ui.spots);
    tabs.setAttribute('aria-label', ui.spots);
    floorHosts.forEach((h) => h.setAttribute('aria-label', ui.floors));
    floorBtns.forEach((b) => (b.textContent = b.dataset.f === '1' ? ui.floor1 : ui.floor2));
    slabTag.title = ui.slab;
    slabTag.setAttribute('aria-label', ui.slabOpen);
    prevB.setAttribute('aria-label', ui.prevSpot);
    nextB.setAttribute('aria-label', ui.nextSpot);
    $('help').setAttribute('aria-label', ui.help);
    paintIntro();
    SPOTS.forEach((_, i) => {
      railBtns[i].innerHTML = `<span>${esc(content.spots[i].rail)}</span><span class="dot"></span>`;
      tabBtns[i].innerHTML = `<span>${esc(content.spots[i].tab)}</span>`;
    });
    CHARS.forEach((c, i) => {
      tagEls[i].textContent = content.chars[c.id];
      charBtns[i].textContent = content.chars[c.id];
    });
  }
  applyStatic();
  /* 불러오는 동안에도 목록으로 갈 수 있게 (느린 망에서 갇히지 않게) */
  on($('loadList'), 'click', () => opts.onList());

  const fail = () => {
    if (disposed) return;
    opts.onFail();
  };

  /* ---------- 불러오기 → 장면 ---------- */
  let renderer: THREE.WebGLRenderer | null = null;
  let built: ReturnType<typeof buildRoom> | null = null;
  let raf = 0;
  let upScene: THREE.Scene | null = null;

  async function init() {
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    } catch {
      return fail();
    }
    /* 컨텍스트를 잃으면 되살리지 않고 실패 화면으로 */
    on(canvas, 'webglcontextlost', (e: Event) => {
      e.preventDefault();
      fail();
    });
    let pGlb = 0;
    let pChars = 0;
    const paint = () => (bar.style.transform = `scaleX(${Math.min(1, pGlb * 0.9 + pChars * 0.1)})`);
    const baked = await loadBaked(ATELIER_GLB, ATELIER_DRACO, (p) => ((pGlb = p), paint()));
    if (disposed) return;
    if (!baked) return fail();
    pGlb = 1;
    paint();
    const rigs = await loadChars(ATELIER_CHARS, (p) => ((pChars = p), paint()));
    if (disposed) return;
    renderer.shadowMap.enabled = false; // 빛은 구워져 있다
    renderer.toneMapping = THREE.NoToneMapping; // Blender Standard 뷰 그대로
    built = buildRoom(baked.root, rigs);
    const fx = addEffects(built.scene, reduced);
    /* 다크 테마면 밤 공방. 테마를 바꾸면 바로 따라간다 */
    addFrame(built.scene);
    const setNight = makeNight(built.scene);
    setNight(isDark());
    let setUpNight: ((night: boolean) => void) | null = null;
    const themeWatch = new MutationObserver(() => (setNight(isDark()), setUpNight?.(isDark()), sync())); // 표지·카드 아이콘도 테마 따라
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    undo.push(() => themeWatch.disconnect());
    const upper = boot(renderer, built, baked, fx);
    ready = true;
    pChars = 1;
    paint();
    container.classList.remove('is-loading');
    sync();
    const first = container.querySelector<HTMLElement>('.at-intro:not([hidden]) .at-panel:not([hidden]) button');
    first?.focus();

    /* 2층은 뒤에서 받는다. 못 받으면 2층 자리는 앱 목록 카드가 된다 */
    const up = await loadBaked(ATELIER_UP_GLB, ATELIER_DRACO);
    if (disposed) return;
    if (up) {
      upScene = buildUpstairs(up.root, !!rigs);
      addSlab(upScene);
      const upFx = addEffects(upScene, reduced, LAYOUT_UP, null);
      setUpNight = makeNight(upScene);
      setUpNight(isDark());
      upper({ scene: upScene, baked: up, fx: upFx });
    } else upper(null);
  }

  type Loaded = NonNullable<Awaited<ReturnType<typeof loadBaked>>>;
  interface Upper {
    scene: THREE.Scene;
    baked: Loaded;
    fx: ReturnType<typeof addEffects>;
  }

  /* 돌려주는 함수에 2층을 넘긴다 (못 받았으면 null) */
  function boot(rd: THREE.WebGLRenderer, room: ReturnType<typeof buildRoom>, baked: Loaded, fx: ReturnType<typeof addEffects>): (u: Upper | null) => void {
    const OV = LAYOUT.camera.overview;
    const camera = new THREE.PerspectiveCamera(OV.fov, 1, 0.5, 120);
    let W = 1;
    let H = 1;

    const END = SPOTS.length - 1;
    const DIR = new THREE.Vector3(...(OV.dir as [number, number, number])).normalize(); // 앞 오른쪽 위에서 비스듬히 (layout 전체 시점)
    const DIR_TOP = new THREE.Vector3(0.45, 0.95, 0.62).normalize(); // 폰 세로: 조금 더 내려다봄
    const CAM_WALK = new THREE.Vector3(6.6, 8, 9.2).multiplyScalar(0.8);

    const narrow = () => W / H < 1;

    /* 화면에서 UI 에 안 가리는 칸 (NDC). 데스크톱: 왼쪽 아래 카드·오른쪽 레일·위 머리줄·아래 단추.
       폰: 위 탭·아래 시트·양옆 ‹ › 버튼 */
    function safeWindow(): { x0: number; x1: number; y0: number; y1: number } {
      /* 폰: 선반 카드(지난 작업, 앱 선반, 2층 목록)는 줄이 많아 키가 커서, 자리가 카드 위 칸에 오게 아래 경계를 올림 */
      if (W < 761) return { x0: -0.7, x1: 0.7, y0: tallCard() ? -0.02 : -0.42, y1: 0.7 };
      return { x0: -0.7, x1: 0.68, y0: -0.4, y1: 0.8 };
    }

    const corners = (min: number[], max: number[]) => {
      const out: THREE.Vector3[] = [];
      for (const x of [min[0], max[0]]) for (const y of [min[1], max[1]]) for (const z of [min[2], max[2]]) out.push(new THREE.Vector3(x, y, z));
      return out;
    };

    const fitCam = new THREE.PerspectiveCamera();
    /* 주어진 점들이 안전 칸 안에 다 들어오는 가장 가까운 거리 */
    function fitDist(target: THREE.Vector3, dir: THREE.Vector3, pts: THREE.Vector3[], margin: number, sw = safeWindow()): number {
      const hw = ((sw.x1 - sw.x0) / 2) * margin;
      const hh = ((sw.y1 - sw.y0) / 2) * margin;
      fitCam.fov = camera.fov;
      fitCam.aspect = W / H;
      fitCam.near = 0.1;
      fitCam.far = 200;
      fitCam.updateProjectionMatrix();
      const v = new THREE.Vector3();
      let lo = 2;
      let hi = 80;
      for (let n = 0; n < 24; n++) {
        const mid = (lo + hi) / 2;
        fitCam.position.copy(target).addScaledVector(dir, mid);
        fitCam.lookAt(target);
        fitCam.updateMatrixWorld(true);
        let ok = true;
        for (const p of pts) {
          v.copy(p).project(fitCam);
          if (Math.abs(v.x) > hw || Math.abs(v.y) > hh) {
            ok = false;
            break;
          }
        }
        if (ok) hi = mid;
        else lo = mid;
      }
      return hi;
    }

    /* 데스크톱 전체·끝: 방 전체가 들어오는 칸 (오른쪽 레일 왼쪽까지) */
    const WIDE = { x0: -0.92, x1: 0.8, y0: -0.94, y1: 0.94 };

    const pointsOf = (r: { x0: number; x1: number; z0: number; z1: number; wallH: number }) => {
      const p = corners([r.x0, 0, r.z0], [r.x1, 0, r.z1]); // 바닥 네 모서리 (y 0 이 두 번씩 들어가도 무방)
      p.push(new THREE.Vector3(r.x0, r.wallH, r.z0), new THREE.Vector3(r.x1, r.wallH, r.z0), new THREE.Vector3(r.x0, r.wallH, r.z1));
      return p;
    };
    const roomPts = pointsOf(ROOM);
    /* 데스크톱 1층 전체는 계단칸까지 */
    const annexPts = pointsOf({ ...ROOM, x1: ANNEX.room.x1 });
    /* 2층 전체는 마루 단면(바닥 아래)까지 넣고, 위아래 여백을 1층 전체만큼 둔다 */
    const u = LAYOUT_UP.room;
    const upPts = [...pointsOf(u), ...corners([u.x0, -u.floorT, u.z0], [u.x1, -u.floorT, u.z1])];
    const WIDE_UP = { ...WIDE, y0: -0.74, y1: 0.74 };
    const upFloorPts = corners([LAYOUT_UP.room.x0, 0, LAYOUT_UP.room.z0], [LAYOUT_UP.room.x1, 0, LAYOUT_UP.room.z1]);

    const floorPts = corners([ROOM.x0, 0, ROOM.z0], [ROOM.x1, 0, ROOM.z1]);
    /* 폰 전체·끝: 좌우는 거의 끝까지, 위는 탭 아래, 아래는 시트 위 */
    const PHONE_FULL = { x0: -0.97, x1: 0.97, y0: -0.6, y1: 0.56 };
    const FOCUS_TOP = 2.3; // 자리 맞춤 높이 상한
    const MIN_DIST = 6.8; // 자리 시점 최소 거리
    const WORK_FIT = 1.3; // 자리 상자 맞춤 여유 (클수록 가까이)
    /* 자리별 카메라 손질. top: 높이 상한, fit: 맞춤 여유, dir: 보는 방향(월드, 정규화함), minDist: 최소 거리.
       벽에 높이 걸린 것이 주인공인 자리는 높이 상한을 풀고 덜 당기고, 작은 선반은 벽을 거의 정면에서 가까이 본다 */
    const FOCUS: Record<string, { top?: number; fit?: number; dir?: [number, number, number]; minDist?: number }> = {
      fettle: { fit: 1.15 }, // 가운데 작업대는 화면을 더 차지하게
      radar: { top: 4.15, fit: 1.0 },
      'icon-pack': { top: 2.95, fit: 1.15 },
      shelf: { top: 3.0, fit: 1.0, dir: [0.9, 0.5, 0.3], minDist: 4.8 }, // 왼쪽 벽을 거의 정면(법선에서 18도)으로
      'app-shelf': { fit: 1.0, dir: [0.2, 0.42, 0.9], minDist: 4.8 }, // 뒷벽 앱 선반: 타일이 보이게 거의 정면
    };

    /* 다른 층으로 가려고 계단을 보는 시점 (2층을 받는 동안에는 여기서 기다린다) */
    function stairPose(): { pos: THREE.Vector3; target: THREE.Vector3 } {
      const [mn, mx] =
        shown === 1
          ? [[ANNEX.stair.mount[0] - 0.5, 0, ANNEX.room.z0], [ANNEX.room.x1, 3.2, ANNEX.room.z1]]
          : [[1.6, -0.6, -3.9], [5.2, 1.4, -1.4]];
      const target = new THREE.Vector3((mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2);
      const d = Math.max(MIN_DIST, fitDist(target, DIR, corners(mn, mx), 1.1));
      return { pos: target.clone().addScaledVector(DIR, d), target };
    }

    function pose(i: number): { pos: THREE.Vector3; target: THREE.Vector3 } {
      const a = W / H;
      const s = SPOTS[i];
      if (s.floor !== shown) return stairPose();
      if (isStation(s)) {
        /* 굴뚝·높은 판처럼 위로 솟은 것은 빼고 기물 높이까지만 맞춤 (자리 bbox 그대로면 멀어짐) */
        const mn = s.bbox.min;
        const f = FOCUS[s.id];
        const mx = [s.bbox.max[0], Math.min(s.bbox.max[1], f?.top ?? FOCUS_TOP), s.bbox.max[2]];
        const target = new THREE.Vector3((mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2);
        /* 가마는 문이 보이는 쪽에서: 문 면이 -x 면 x 를 뒤집음 */
        const dir = f?.dir ? new THREE.Vector3(...f.dir).normalize() : DIR.clone();
        if (s.door?.face === '-x') dir.x = -dir.x;
        if (s.door?.face === '-z') dir.z = -dir.z;
        if (s.id === 'radar') dir.x = -dir.x; /* 가마가 게시판 탁자를 가리지 않게 왼쪽 앞에서 */
        const d = Math.max(f?.minDist ?? MIN_DIST, fitDist(target, dir, corners(mn, mx), f?.fit ?? WORK_FIT)); // 1 보다 크면 자리 상자 가장자리가 살짝 잘려도 됨
        return { pos: target.clone().addScaledVector(dir, d), target };
      }
      const up = shown === 2;
      const wide = !up && a >= 1; // 폰 세로는 원래 방 중심 (계단칸은 층 단추로 잇는다)
      const view = up ? LAYOUT_UP.camera.overview : wide ? ANNEX.camera : OV;
      const t = view.target;
      const target = new THREE.Vector3(t[0], t[1], t[2]);
      const end = s.kind === 'end';
      const pts = up ? upPts : wide ? annexPts : roomPts;
      if (a >= 1.2) {
        /* 데스크톱 전체: layout 전체 시점 그대로 */
        const d = fitDist(target, DIR, pts, 1, up ? WIDE_UP : WIDE);
        return { pos: target.clone().addScaledVector(DIR, Math.max(view.dist, d) * (end ? 1.06 : 1)), target };
      }
      const dir = a < 1 ? DIR_TOP : DIR;
      /* 폰 세로: 벽 꼭대기까지 넣으면 방이 가운데 작게 뜸. 바닥만 화면 폭 가득 맞추고 벽 위는 잘려도 됨 */
      const d = a < 1 ? fitDist(target, dir, up ? upFloorPts : floorPts, 1, PHONE_FULL) : fitDist(target, dir, pts, 1);
      return { pos: target.clone().addScaledVector(dir, end ? Math.max(d, view.dist * 1.1) : d), target };
    }

    function resize() {
      W = container.clientWidth || innerWidth;
      H = container.clientHeight || innerHeight;
      rd.setPixelRatio(Math.min(devicePixelRatio, W < 761 ? 1.25 : 2));
      rd.setSize(W, H, false);
      camera.aspect = W / H;
      camera.fov = narrow() ? 48 : OV.fov;
      applyOffset();
    }
    function applyOffset() {
      /* 안전 칸 가운데가 화면 가운데에 오도록 장면을 옮김 */
      const sw = safeWindow();
      const full = !isStation(SPOTS[idx]) && SPOTS[idx].floor === shown && mode === 'tour';
      const wideFull = W >= 761 && full; // 데스크톱 전체·끝: layout 시점 그대로, 살짝만 비킴
      const phoneFull = narrow() && full;
      const win = phoneFull ? PHONE_FULL : sw;
      const cx = wideFull ? (WIDE.x0 + WIDE.x1) / 2 : (win.x0 + win.x1) / 2;
      const cy = wideFull ? 0 : (win.y0 + win.y1) / 2;
      const ox = -cx * (W / 2);
      const oy = cy * (H / 2);
      if (camera.view?.offsetY === oy && camera.view?.offsetX === ox) return;
      camera.setViewOffset(W, H, ox, oy, W, H);
      camera.updateProjectionMatrix();
    }
    on(window, 'resize', resize);

    /* ---------- 상태 ---------- */
    let mode: Mode = 'tour';
    let idx = 0;
    let cardClosed = false;
    let started = opts.seenIntro; // 조작법 한 장을 지났는지
    let chosen: string | null = null;
    let shown: Floor = 1; // 화면에 보이는 층. 받기 전의 2층 자리를 고르면 1층에 머문다
    let upper: Upper | null = null;
    /* 캐릭터는 1층에 산다. 걷기로 데려간 캐릭터만 2층에 있다 */
    const charFloor: Record<string, Floor> = Object.fromEntries(CHARS.map((c) => [c.id, 1]));
    const listCard = () => upState === 'failed' && SPOTS[idx].floor === 2 && SPOTS[idx].kind !== 'end';
    const tallCard = () => SPOTS[idx].kind === 'shelf' || SPOTS[idx].kind === 'rack' || listCard();

    const curPos = new THREE.Vector3();
    const curTarget = new THREE.Vector3();
    const fromPos = new THREE.Vector3();
    const fromTarget = new THREE.Vector3();
    let tween = 1; // 0..1, 1이면 끝
    const TWEEN_SEC = 1.0;

    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    /* 첫 자리와 끝 자리, 지난 작업 선반 */
    const FETTLE = SPOTS.findIndex((s) => s.id === 'fettle');
    /* 옛 해시(#kiln, #apps)와 선반 앱 해시는 data.ts 의 spotForHash 가 푼다 */
    const UPSTAIRS = SPOTS.findIndex((s) => s.id === 'upstairs');
    const overviewOf = (f: Floor) => (f === 2 ? UPSTAIRS : 0);
    let shelfRow: string | null = null;

    function parseHash(): { i: number; row: string | null } {
      return spotForHash(decodeURIComponent(location.hash.slice(1)), PAST, SHELF_APPS.map((a) => a.id));
    }

    function setHash(i: number, push: boolean) {
      const url = '#' + SPOTS[i].id;
      if (location.hash === url) return;
      if (push) location.hash = url;
      else history.replaceState(history.state, '', location.pathname + location.search + url);
    }

    /* ---------- 이동 ---------- */
    function goTo(i: number, o: { push?: boolean; instant?: boolean; row?: string | null } = {}) {
      i = Math.max(0, Math.min(END, i));
      const push = o.push ?? true;
      shelfRow = SPOTS[i].kind === 'shelf' || SPOTS[i].kind === 'rack' ? (o.row ?? null) : null;
      climb = null;
      waiting = false;
      for (const w of Object.values(walkers)) w.y = 0;
      /* 전체·끝은 투어 시점. 아직 못 받은 2층도 투어로 계단 앞에서 기다린다 */
      if (mode === 'walk' && (!isStation(SPOTS[i]) || (SPOTS[i].floor === 2 && upState !== 'ready'))) mode = 'tour';
      if (mode === 'walk') {
        const c = walker();
        if (c) {
          c.x = SPOTS[i].stand[0];
          c.z = SPOTS[i].stand[1];
        }
      } else {
        fromPos.copy(curPos);
        fromTarget.copy(curTarget);
        tween = o.instant || reduced ? 1 : 0;
        dragYaw = 0;
        dragPitch = 0;
      }
      idx = i;
      cardClosed = false;
      setHash(i, push);
      if (!reduced && isStation(SPOTS[i]) && SPOTS[i].floor === 1) greet(onFloor1(minds), walkers, mode === 'walk' ? chosen : null, SPOTS[i].x, SPOTS[i].z);
      syncUi();
    }

    const onFloor1 = <T>(all: Record<string, T>) => Object.fromEntries(Object.entries(all).filter(([id]) => charFloor[id] === 1));

    /* 캐릭터를 그 층 장면으로 옮긴다 */
    function place(id: string, f: Floor) {
      charFloor[id] = f;
      const body = room.chars.find((c) => c.id === id)!;
      (f === 2 ? upper!.scene : room.scene).add(body.group);
    }

    /* ---------- 층 넘기기 ---------- */
    let cutting = false;
    let cutTimers: number[] = [];
    undo.push(() => cutTimers.forEach((t) => window.clearTimeout(t)));
    /* 마루 단면이 화면을 덮는 순간 swap. 동작 줄이기면 바로 */
    function cut(to: Floor, swap: () => void) {
      if (reduced) return swap();
      cutting = true;
      cutEl.dataset.dir = to === 2 ? 'up' : 'down';
      cutEl.classList.add('on');
      cutTimers = [
        window.setTimeout(swap, 320),
        window.setTimeout(() => {
          cutEl.classList.remove('on');
          cutting = false;
        }, 680),
      ];
    }

    function swapTo(f: Floor) {
      if (f === shown || (f === 2 && !upper)) return;
      shown = f;
      if (mode === 'walk' && chosen) place(chosen, f);
      else if (f === 1)
        for (const c of CHARS)
          if (charFloor[c.id] === 2) {
            place(c.id, 1);
            walkers[c.id] = { x: c.home[0], z: c.home[1], rot: workRot(c.id, c.home[0], c.home[1]) };
          }
      tween = 1;
      dragYaw = dragPitch = 0;
      if (mode === 'tour') {
        const p = pose(idx);
        curPos.copy(p.pos);
        curTarget.copy(p.target);
      } else {
        const w = walker()!;
        curTarget.set(w.x, 0.8, w.z);
        curPos.copy(curTarget).addScaledVector(CAM_WALK, narrow() ? 1.6 : 1.2);
      }
      live.textContent = f === 2 ? content.ui.floor2 : content.ui.floor1;
      syncUi();
    }

    /* 층 단추·계단 누르기. 걷는 중이면 캐릭터도 함께 옮긴다 */
    function goFloor(f: Floor) {
      if (mode === 'walk' && chosen && (f === 1 || upState === 'ready')) {
        const w = walker()!;
        [w.x, w.z] = f === 2 ? ARRIVE : LANDING;
        w.y = 0;
        climb = null;
        waiting = false;
        walkInRadius = false;
        idx = overviewOf(f);
        setHash(idx, false);
        syncUi();
        return;
      }
      goTo(overviewOf(f));
    }

    /* ---------- 계단 ---------- */
    const CLIMB_MS = 1.6;
    let climb: { to: Floor; path: Point[]; wipeAt: number; next: Point[]; dist: number; phase: 'out' | 'cut' | 'in' } | null = null;
    let waiting = false; // 2층을 받는 동안 계단 앞
    let holdInput = false; // 도착한 뒤 누르고 있던 키를 한 번 뗄 때까지 멈춘다 (안 그러면 곧바로 되돌아간다)
    let stairArmed = true; // 올라선 뒤에는 계단에서 한 번 벗어나야 다시 탄다

    function startClimb() {
      const w = walker();
      if (!w || climb) return;
      const to: Floor = shown === 1 ? 2 : 1;
      if (to === 2 && upState === 'failed') {
        setMode('tour');
        goTo(UPSTAIRS);
        return;
      }
      if (to === 2 && upState === 'loading') {
        if (!waiting) showToast(content.ui.upLoading);
        waiting = true;
        return;
      }
      waiting = false;
      stairArmed = false;
      holdInput = true;
      const p = climbPath(shown, w.x, w.z, obstacles());
      climb = { to, path: p.out, wipeAt: p.wipeAt, next: p.in, dist: 0, phase: 'out' };
      walkInRadius = false;
      syncUi();
      if (reduced) arrive(climb);
    }

    /* 층이 바뀌는 순간: 새 층의 길 처음에 세운다 */
    function arrive(c: NonNullable<typeof climb>) {
      const w = walker()!;
      const end = reduced ? c.next[c.next.length - 1] : c.next[0];
      [w.x, w.y, w.z] = end;
      idx = overviewOf(c.to);
      shelfRow = null;
      setHash(idx, false);
      c.phase = 'in';
      c.dist = 0;
      if (reduced) climb = null;
      swapTo(c.to);
    }

    function stepClimb(dt: number) {
      const c = climb!;
      const w = walker()!;
      c.dist += dt * CLIMB_MS;
      const q = samplePath(c.phase === 'in' ? c.next : c.path, c.dist);
      w.x = q.x;
      w.y = q.y;
      w.z = q.z;
      if (q.dx || q.dz) w.rot = Math.atan2(q.dx, q.dz);
      walkSpeed = q.done ? 0 : 1;
      if (c.phase === 'out' && q.seg >= c.wipeAt && !cutting) {
        c.phase = 'cut';
        cut(c.to, () => climb === c && arrive(c));
      } else if (c.phase === 'in' && q.done) {
        climb = null;
        w.y = 0;
      }
    }

    /* ---------- 걷기 ---------- */
    const walkers: Record<string, Walker> = {};
    /* 서 있을 때 각자 일하는 자리 쪽을 보되, 얼굴이 카메라에 조금 보이게 카메라 쪽으로 반쯤 돌림 */
    const STATION: Record<string, string> = { heum: 'wedge', jjan: 'fettle', yeongcha: 'kiln' }; // 반죽대·가마는 정거장이 아니라 ALL 에서 찾는다
    const FACE_CAM = 0.68; // 0 이면 자리만, 1 이면 카메라만
    function lookRot(spotId: string, x: number, z: number): number {
      const s = ALL.find((q) => q.id === spotId);
      if (!s) return 0;
      const [tx, tz] = s.door?.front ?? [s.x, s.z];
      const a1 = Math.atan2(tx - x, tz - z);
      const a2 = Math.atan2(DIR.x, DIR.z);
      const d = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
      return a1 + d * FACE_CAM;
    }
    const workRot = (id: string, x: number, z: number) => lookRot(STATION[id], x, z);
    CHARS.forEach((c) => (walkers[c.id] = { x: c.home[0], z: c.home[1], rot: workRot(c.id, c.home[0], c.home[1]) }));
    const minds = createMinds(CHARS.map((c) => c.id)); // 스스로 지내기 (behavior.ts)
    const R = 0.3; // behavior.ts 와 같게. 0.38 이면 가구 사이 0.7m 틈에 갇혔다

    const walker = (): Walker | null => (chosen ? walkers[chosen] : null);

    function obstacles(): Collider[] {
      const extra: Collider[] = CHARS.filter((c) => c.id !== chosen && charFloor[c.id] === shown).map((c) => ({ t: 'circle', x: walkers[c.id].x, z: walkers[c.id].z, r: 0.4 }));
      return COLLIDERS[shown].concat(extra);
    }

    const keys = new Set<string>();
    const stick = { x: 0, y: 0 };
    const FWD = new THREE.Vector2(-1, -1).normalize(); // 화면 위쪽 = 월드 (-x,-z)
    const RIGHT = new THREE.Vector2(1, -1).normalize();

    let walkInRadius = false;
    let walkSpeed = 0; // 고른 캐릭터 걷는 빠르기 0..1
    const USER_MS = 1.5; // 사용자가 조종할 때 걸음 (m/s). 짧은 다리라 클립(0.9)의 1.7배까지만

    function stepWalk(dt: number) {
      const w = walker();
      if (!w) return;
      let ix = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
      let iy = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
      ix += stick.x;
      iy += stick.y;
      let m = Math.hypot(ix, iy);
      const body = room.chars.find((c) => c.id === chosen)!;
      if (climb) return stepClimb(dt);
      if (cutting || SPOTS[idx].floor !== shown) return; // 층이 바뀌는 중
      if (holdInput) {
        if (m > 0.05) m = 0;
        else holdInput = false;
      }
      if (m > 0.05) {
        waiting = false;
        const k = m > 1 ? 1 / m : 1;
        ix *= k;
        iy *= k;
        const dx = RIGHT.x * ix + FWD.x * iy;
        const dz = RIGHT.y * ix + FWD.y * iy;
        const sp = USER_MS * dt;
        const [nx, nz] = resolve(w.x + dx * sp, w.z + dz * sp, R, obstacles(), AREAS[shown]);
        w.x = nx;
        w.z = nz;
        const target = Math.atan2(dx, dz);
        let d = target - w.rot;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        w.rot += d * Math.min(1, dt * 14);
        walkSpeed = Math.min(1, m);
        if (!body.rig) body.body.position.y = 0.67 + Math.abs(Math.sin(performance.now() / 90)) * 0.06;
      } else {
        walkSpeed = 0;
        if (!body.rig) body.body.position.y = 0.67;
      }
      /* 계단에 닿으면 탄다. 기다리던 2층이 오면 그대로 올라간다 */
      const at = onStairs(shown, w.x, w.z);
      if (!at) stairArmed = true;
      if ((waiting && upState !== 'loading') || (stairArmed && at && m > 0.05)) return startClimb();
      /* 자리 반경 */
      let best = -1;
      let bd = Infinity;
      SPOTS.forEach((s, i) => {
        if (!isStation(s) || s.floor !== shown) return;
        const d = Math.hypot(w.x - s.x, w.z - s.z);
        if (d < s.radius && d < bd) {
          bd = d;
          best = i;
        }
      });
      const inside = best >= 0;
      const changed = inside !== walkInRadius || (inside && best !== idx);
      walkInRadius = inside;
      if (inside && best !== idx) {
        idx = best;
        shelfRow = null;
        setHash(best, false);
      }
      if (changed) {
        cardClosed = false;
        syncUi();
      }
    }

    /* ---------- 드래그 살짝 돌리기 (±20도) ---------- */
    const LIM = (20 * Math.PI) / 180;
    let dragYaw = 0;
    let dragPitch = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let downX = 0;
    let downY = 0;
    const ray = new THREE.Raycaster();
    const aim = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    };
    const overSlab = (e: PointerEvent) => shown === 2 && !cutting && (aim(e), ray.ray.intersectsBox(SLAB_BOX));
    on(canvas, 'pointerdown', (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    on(canvas, 'pointermove', (e: PointerEvent) => {
      if (!dragging) {
        if (e.pointerType === 'mouse') canvas.style.cursor = overSlab(e) ? 'pointer' : '';
        return;
      }
      dragYaw = Math.max(-LIM, Math.min(LIM, dragYaw - (e.clientX - lastX) * 0.004));
      dragPitch = Math.max(-LIM, Math.min(LIM, dragPitch + (e.clientY - lastY) * 0.003));
      lastX = e.clientX;
      lastY = e.clientY;
    });
    const endDrag = () => (dragging = false);
    /* 계단 누르기: 끌지 않고 뗀 곳이 계단이면 걷기는 올라가고, 투어는 층을 넘긴다 */
    const stairBox = (f: Floor) =>
      f === 1
        ? new THREE.Box3(new THREE.Vector3(6.45, 0, -4.65), new THREE.Vector3(9.42, 3.52, -3.55))
        : new THREE.Box3(new THREE.Vector3(2.0, -0.4, -3.9), new THREE.Vector3(5.2, 0.9, -2.4));
    on(canvas, 'pointerup', (e: PointerEvent) => {
      endDrag();
      if (cutting || Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return;
      if (overSlab(e)) return void window.open(SLAB_URL, '_blank', 'noopener');
      aim(e);
      if (!ray.ray.intersectsBox(stairBox(shown))) return;
      if (mode === 'walk') startClimb();
      else goFloor(shown === 1 ? 2 : 1);
    });
    on(canvas, 'pointercancel', endDrag);

    /* ---------- UI ---------- */
    railBtns.forEach((b, i) => on(b, 'click', () => goTo(i)));
    tabBtns.forEach((b, i) => on(b, 'click', () => goTo(i)));
    floorBtns.forEach((b) => on(b, 'click', () => goFloor(Number(b.dataset.f) as Floor)));

    function renderCard() {
      const s = SPOTS[idx];
      const t = content.spots[idx];
      const ui = content.ui;
      /* 줄 카드의 목록 (선반, 앱 선반, 2층을 못 받았을 때) */
      const list = (items: NonNullable<typeof t.rows>) => {
        const dark = document.documentElement.dataset.theme === 'dark';
        const rows = items
          .map((r) => {
            const src = dark && r.iconDark ? r.iconDark : r.icon;
            const ic = src ? `<img class="ic" src="${esc(src)}" alt="" width="28" height="28" decoding="async">` : '';
            const body = `${ic}<span class="at-rt"><b>${esc(r.name)}</b>${r.state ? `<i>${esc(r.state)}</i>` : ''}<span>${esc(r.note)}</span></span>`;
            const main = r.detail ? `<a class="at-rm" href="${esc(r.detail)}" data-detail="${esc(r.detail)}">${body}</a>` : `<span class="at-rm">${body}</span>`;
            const go = r.open ? `<a class="at-ro" href="${esc(r.open)}" target="_blank" rel="noopener" aria-label="${esc(r.name + ' ' + ui.open)}">${esc(ui.open)}</a>` : '';
            return `<li${r.id === shelfRow ? ' class="on"' : ''} data-w="${esc(r.id)}">${main}${go}</li>`;
          })
          .join('');
        return `<ul class="at-shelf">${rows}</ul>`;
      };
      let html = '';
      if (listCard()) {
        html = `<div class="at-eyebrow"><span class="at-tagpill">${esc(ui.apps)}</span></div><h2>${esc(ui.upTitle)}</h2><p>${esc(ui.upFailed)}</p>${list(content.appList)}`;
      } else if (s.id === 'upstairs') {
        html = `<h2>${esc(t.title ?? '')}</h2><p>${esc(t.short)}</p><div class="at-actions"><button class="at-btn primary" data-act="up" type="button">${esc(ui.upTour)}</button></div><p class="at-credit"><a href="${SLAB_URL}" target="_blank" rel="noopener" aria-label="${esc(ui.slabOpen)}">${esc(ui.slab)}</a> ${esc(ui.slabMap)} <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></p>`;
      } else if (s.kind === 'overview') {
        html = `<h2>${esc(t.place)}</h2><p>${esc(ui.audienceLine)}</p><p>${esc(t.short)}</p><div class="at-actions"><button class="at-btn primary" data-act="start" type="button">${esc(ui.startTour)}</button></div>`;
      } else if (s.kind === 'end') {
        html = `<h2>${esc(ui.endTitle)}</h2><div class="at-actions"><button class="at-btn primary" data-act="fettle" type="button">${esc(ui.backFettle)}</button><button class="at-btn" data-act="list" type="button">${esc(ui.toList)}</button><a class="at-btn" href="${GITHUB}" target="_blank" rel="noopener">${esc(ui.github)}</a></div>`;
      } else if (s.kind === 'shelf' || s.kind === 'rack') {
        html = `<div class="at-eyebrow"><span class="at-tagpill">${esc(s.kind === 'rack' ? ui.apps : ui.past)}</span></div><h2>${esc(t.title ?? '')}</h2><p>${esc(t.short)}</p>${list(t.rows ?? [])}`;
      } else {
        const lead = t.lead ? `<div class="at-lead">${esc(t.lead)}</div>` : '';
        const copy = t.copy ? `<button class="at-btn" data-act="copy" type="button">${esc(ui.copyLine)}</button>` : '';
        const open = t.open ? `<a class="at-btn primary" href="${esc(t.open)}" target="_blank" rel="noopener">${esc(ui.open)}</a>` : '';
        const more = t.detail ? `<a class="at-btn" href="${esc(t.detail)}" data-detail="${esc(t.detail)}">${esc(ui.details)}</a>` : '';
        const day = s.id === 'subway' ? `<a class="at-btn" href="https://subway24.brainchild.studio" target="_blank" rel="noopener" aria-label="${esc(ui.subway24Open)}">${esc(ui.subway24)}</a>` : '';
        const dark = document.documentElement.dataset.theme === 'dark';
        const src = dark && t.iconDark ? t.iconDark : t.icon;
        const mark = src ? `<img class="ic" src="${esc(src)}" alt="" width="28" height="28" decoding="async">` : `<span class="sw" style="background:${esc(t.color)}"></span>`;
        html = `${lead}<div class="at-place">${esc(t.place)}</div><h2>${mark}${esc(t.nameEn)}</h2><p>${esc(t.short)}</p><div class="at-actions">${copy}${open}${more}${day}</div>`;
      }
      if (s.floor === 2 && upState === 'loading') html += `<p class="at-wait">${esc(ui.upLoading)}</p>`;
      card.innerHTML = html;
    }

    function syncUi() {
      renderCard();
      const darkNow = document.documentElement.dataset.theme === 'dark';
      markEls.forEach((m, i) => {
        if (!m) return;
        const t = content.spots[i];
        const src = (darkNow && t.iconDark) || t.icon || '';
        const img = m.firstChild as HTMLImageElement;
        if (img.getAttribute('src') !== src) img.src = src;
        linkMark(m, t);
        m.classList.toggle('on', i === idx && (mode === 'tour' || walkInRadius));
      });
      appMarks.forEach((m, k) => {
        linkMark(m, content.spots[RACK].rows?.[k] ?? {});
        m.classList.toggle('on', RACK === idx && (mode === 'tour' || walkInRadius));
      });
      const floor = SPOTS[idx].floor;
      railBtns.forEach((b, i) => (b.hidden = SPOTS[i].floor !== floor));
      tabBtns.forEach((b, i) => (b.hidden = SPOTS[i].floor !== floor));
      floorBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.f) === floor)));
      const showCard = !cardClosed && (mode === 'tour' || walkInRadius);
      card.classList.toggle('off', !showCard || !started);
      railBtns.forEach((b, i) => b.classList.toggle('on', i === idx && (mode === 'tour' || walkInRadius)));
      tabBtns.forEach((b, i) => {
        const onNow = i === idx && (mode === 'tour' || walkInRadius);
        b.classList.toggle('on', onNow);
        if (onNow) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      });
      prevB.disabled = idx === 0;
      nextB.disabled = idx === END;
      modeB.textContent = mode === 'tour' ? content.ui.modeWalk : content.ui.modeTour;
      container.classList.toggle('walk', mode === 'walk');
      container.classList.toggle('tall', tallCard());
    }
    sync = () => {
      applyStatic();
      syncUi();
    };

    on(tagsEl, 'click', (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[data-detail]') as HTMLElement | null;
      if (!a) return;
      e.preventDefault();
      opts.onDetail(a.dataset.detail!);
    });
    on(card, 'click', async (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      const d = el.closest('a[data-detail]') as HTMLElement | null;
      if (d) {
        e.preventDefault();
        opts.onDetail(d.dataset.detail!);
        return;
      }
      const t = el.closest('[data-act]') as HTMLElement | null;
      if (!t) return;
      const a = t.dataset.act;
      if (a === 'start' || a === 'fettle') goTo(FETTLE);
      else if (a === 'up') goTo(idx + 1);
      else if (a === 'list') opts.onList();
      else if (a === 'copy') {
        try {
          await navigator.clipboard.writeText(content.spots[idx].copy ?? '');
          t.textContent = content.ui.copied;
          window.setTimeout(() => (t.textContent = content.ui.copyLine), 1600);
        } catch {
          /* 복사가 막힌 환경: 글자는 그대로 둔다 */
        }
      }
    });

    on(prevB, 'click', () => goTo(idx - 1));
    on(nextB, 'click', () => goTo(idx + 1));

    function enterWalk() {
      if (!chosen) {
        showChooser();
        return;
      }
      setMode('walk');
    }

    /* 걷기를 보이는 층에서 시작한다. 캐릭터가 다른 층에 있으면 데려온다 */
    function joinFloor(id: string) {
      if (SPOTS[idx].floor !== shown) {
        idx = overviewOf(shown);
        setHash(idx, false);
      }
      const w = walkers[id];
      const s = SPOTS[idx];
      if (charFloor[id] !== shown) {
        place(id, shown);
        [w.x, w.z] = shown === 2 ? ARRIVE : LANDING;
      }
      if (isStation(s)) [w.x, w.z] = s.stand;
      w.y = 0;
    }

    /* 걷기에 들어갈 때 조작 안내를 5초 보여 준다 */
    let toastTimer = 0;
    function showToast(text?: string) {
      const touch = matchMedia('(hover:none),(pointer:coarse)').matches;
      toast.textContent = text ?? (touch ? content.ui.walkTouch : content.ui.walkKbd);
      toast.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => (toast.hidden = true), 5000);
    }
    undo.push(() => window.clearTimeout(toastTimer));
    function setMode(m: Mode) {
      if (m === mode) return;
      mode = m;
      climb = null;
      waiting = false;
      for (const w of Object.values(walkers)) w.y = 0;
      if (m === 'walk') {
        if (chosen) joinFloor(chosen);
        walkInRadius = false;
        stepWalk(0);
        showToast();
      } else {
        toast.hidden = true;
        fromPos.copy(curPos);
        fromTarget.copy(curTarget);
        tween = reduced ? 1 : 0;
      }
      syncUi();
    }
    on(modeB, 'click', () => (mode === 'tour' ? enterWalk() : setMode('tour')));
    on($('help'), 'click', () => {
      $('choosePanel').hidden = true;
      $('introPanel').hidden = false;
      introMode = 'help';
      paintIntro();
      openIntro();
    });
    /* 조작법 패널: 열 때 첫 버튼으로 포커스, 닫으면 부른 버튼으로 돌아감 */
    let introFrom: HTMLElement | null = null;
    function openIntro() {
      if (intro.hidden) introFrom = document.activeElement as HTMLElement | null;
      intro.hidden = false;
      const panel = $('choosePanel').hidden ? $('introPanel') : $('choosePanel');
      panel.querySelector<HTMLElement>('button')?.focus();
    }
    function hideIntro() {
      intro.hidden = true;
      if (introFrom && document.contains(introFrom)) introFrom.focus();
      introFrom = null;
    }
    function introKey(e: KeyboardEvent) {
      if (e.key === 'Tab') {
        const panel = $('choosePanel').hidden ? $('introPanel') : $('choosePanel');
        const bs = [...panel.querySelectorAll<HTMLElement>('button')];
        const first = bs[0];
        const last = bs[bs.length - 1];
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus());
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus());
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (!$('choosePanel').hidden) $('chooseBack').click();
        else closeIntro();
      }
    }
    on(intro, 'keydown', introKey);

    /* 조작법 한 장 */
    function closeIntro() {
      hideIntro();
      const first = !started;
      if (first) opts.onSeen();
      started = true;
      if (first && idx === 0) goTo(FETTLE, { push: false }); // 첫 방문은 조작법을 닫으면 가운데 작업대로 밀고 들어감 (해시로 온 사람은 그 자리 그대로)
      else syncUi();
    }
    on($('goTour'), 'click', () => {
      closeIntro();
      if (mode === 'walk') setMode('tour');
      if (idx === 0) goTo(FETTLE, { push: false });
    });
    on($('goWalk'), 'click', () => showChooser());
    on($('introList'), 'click', () => opts.onList());
    function showChooser() {
      $('introPanel').hidden = true;
      $('choosePanel').hidden = false;
      openIntro();
    }
    on($('chooseBack'), 'click', () => {
      $('choosePanel').hidden = true;
      $('introPanel').hidden = false;
      if (started) hideIntro();
      else openIntro();
    });
    charBtns.forEach((b) =>
      on(b, 'click', () => {
        const id = b.dataset.c!;
        chosen = id;
        $('choosePanel').hidden = true;
        $('introPanel').hidden = false;
        closeIntro();
        if (mode === 'walk') joinFloor(id);
        setMode('walk');
        stepWalk(0);
        syncUi();
      }),
    );

    /* 키 입력. 검색창 같은 입력·대화상자 안에서는 건드리지 않는다 */
    on(window, 'keydown', (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest?.('input,textarea,select,[contenteditable],[role="dialog"]')) return;
      const k = e.key.toLowerCase();
      if (!intro.hidden) {
        if (k === 'escape' || k === 'tab') introKey(e);
        return;
      }
      if (k === 'escape') {
        cardClosed = true;
        syncUi();
        return;
      }
      if (mode === 'tour') {
        if (k === 'arrowleft') goTo(idx - 1);
        else if (k === 'arrowright') goTo(idx + 1);
        else if (['w', 'a', 's', 'd'].includes(k)) enterWalk();
        else if (k === 'enter' && document.activeElement === document.body) {
          const url = content.spots[idx].open;
          if (url) window.open(url, '_blank', 'noopener');
        }
        return;
      }
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keys.add(k);
        e.preventDefault();
      }
    });
    on(window, 'keyup', (e: KeyboardEvent) => {
      if (keys.delete(e.key.toLowerCase()) && !climb) holdInput = false;
    });
    on(window, 'blur', () => keys.clear());

    /* 조이스틱 */
    const stickEl = $('stick');
    const knob = stickEl.querySelector('.knob') as HTMLElement;
    let stickId = -1;
    function stickMove(e: PointerEvent) {
      const r = stickEl.getBoundingClientRect();
      const max = r.width / 2 - 12;
      let dx = e.clientX - (r.left + r.width / 2);
      let dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > max) {
        dx = (dx / d) * max;
        dy = (dy / d) * max;
      }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      stick.x = dx / max;
      stick.y = -dy / max;
    }
    on(stickEl, 'pointerdown', (e: PointerEvent) => {
      stickId = e.pointerId;
      stickEl.setPointerCapture(e.pointerId);
      stickMove(e);
    });
    on(stickEl, 'pointermove', (e: PointerEvent) => {
      if (e.pointerId === stickId) stickMove(e);
    });
    const stickEnd = () => {
      stickId = -1;
      if (!climb) holdInput = false;
      stick.x = stick.y = 0;
      knob.style.transform = '';
    };
    on(stickEl, 'pointerup', stickEnd);
    on(stickEl, 'pointercancel', stickEnd);

    on(window, 'hashchange', () => {
      const h = parseHash();
      if (h.i >= 0 && (h.i !== idx || h.row !== shelfRow)) goTo(h.i, { push: false, row: h.row });
    });

    /* ---------- 루프 ---------- */
    const sph = new THREE.Spherical();
    const off = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    const tmp2 = new THREE.Vector3();
    let last = performance.now();
    /* 이름표는 사이트 머리줄(폰은 탭 줄까지) 아래에서만 보임 */
    const siteBar = () => document.querySelector('.top-bar')?.getBoundingClientRect().bottom ?? 0;

    function frame(now: number) {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      /* 고른 자리가 다른 층이면 층을 넘긴다 (2층은 받은 뒤에) */
      const want = SPOTS[idx].floor;
      if (!climb && !cutting && want !== shown && (want === 1 || upState === 'ready')) cut(want, () => swapTo(SPOTS[idx].floor));

      if (mode === 'walk') {
        stepWalk(dt);
        const w = walker()!;
        tmp.set(w.x, 0.8 + (w.y ?? 0), w.z);
        tmp2.copy(tmp).addScaledVector(CAM_WALK, narrow() ? 1.6 : 1.2);
        const k = reduced ? 1 : 1 - Math.exp(-dt * 4);
        curTarget.lerp(tmp, k);
        curPos.lerp(tmp2, k);
      } else {
        const p = pose(idx);
        if (tween < 1) {
          tween = Math.min(1, tween + dt / TWEEN_SEC);
          const e = ease(tween);
          curPos.lerpVectors(fromPos, p.pos, e);
          curTarget.lerpVectors(fromTarget, p.target, e);
        } else {
          curPos.copy(p.pos);
          curTarget.copy(p.target);
        }
      }

      /* 화면 끌기: 놓으면 천천히 돌아옴 */
      if (!dragging) {
        const back = reduced ? 1 : 1 - Math.exp(-dt * 3);
        dragYaw -= dragYaw * back;
        dragPitch -= dragPitch * back;
      }
      off.copy(curPos).sub(curTarget);
      sph.setFromVector3(off);
      sph.theta += dragYaw;
      sph.phi = Math.max(0.2, Math.min(1.45, sph.phi + dragPitch));
      off.setFromSpherical(sph);
      camera.position.copy(curTarget).add(off);
      camera.lookAt(curTarget);

      /* 캐릭터 */
      const driving = mode === 'walk' ? chosen : null;
      if (!reduced)
        stepMinds(onFloor1(minds), walkers, driving, dt, {
          colliders: (self) =>
            COLLIDERS[1].concat(CHARS.filter((c) => c.id !== self && charFloor[c.id] === 1).map((c) => ({ t: 'circle' as const, x: walkers[c.id].x, z: walkers[c.id].z, r: 0.42 }))),
          camXZ: [camera.position.x, camera.position.z],
          faceCam: (spotId, x, z) => lookRot(spotId, x, z),
        });
      for (const c of room.chars) {
        const w = walkers[c.id];
        c.group.position.set(w.x, w.y ?? 0, w.z);
        c.group.rotation.y = w.rot;
        if (!c.rig) continue;
        if (c.id === driving) animate(c.rig, dt, 'idle', walkSpeed * USER_MS, reduced);
        else if (charFloor[c.id] === 2) animate(c.rig, dt, 'idle', 0, reduced);
        else {
          const m = minds[c.id];
          animate(c.rig, dt, m.action, m.action === 'walk' ? m.speed * WALK_MS : 0, reduced);
        }
      }
      camera.updateMatrixWorld();
      const headBottom = Math.max(siteBar(), ...[tabs, floorHosts[1]].map((el) => (getComputedStyle(el).display === 'none' ? 0 : el.getBoundingClientRect().bottom)));
      /* 이름표: 화면 안쪽으로 들이고, 레일·화살표·카드를 피하고, 서로 겹치면 위로 민다 */
      const obs: DOMRect[] = [];
      for (const el of [rail, prevB, nextB, card]) {
        if (getComputedStyle(el).display === 'none' || el.classList.contains('off')) continue;
        obs.push(el.getBoundingClientRect());
      }
      /* 작업대 표지: 기물 위 (높이는 자리 맞춤 높이까지), 카드·머리줄 밑이면 숨김 */
      markEls.forEach((m, i) => {
        if (!m) return;
        const sp = SPOTS[i];
        if (sp.floor !== shown) return void (m.style.visibility = 'hidden');
        const top = Math.min(sp.bbox.max[1], FOCUS[sp.id]?.top ?? FOCUS_TOP) + 0.15;
        tmp.set(sp.x, top, sp.z).project(camera);
        const x = (tmp.x * 0.5 + 0.5) * W;
        const y = (-tmp.y * 0.5 + 0.5) * H;
        const hidden = tmp.z > 1 || y - 34 < headBottom || obs.some((r) => x > r.left - 16 && x < r.right + 16 && y > r.top - 16 && y < r.bottom + 34);
        m.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        m.style.visibility = hidden ? 'hidden' : 'visible';
      });
      appMarks.forEach((m, k) => {
        if (shown !== 2) return void (m.style.visibility = 'hidden');
        tmp.set(SPOTS[RACK].x + (k - 1.5) * SHELF_TILES.dx, SHELF_TILES.y, SHELF_TILES.z).project(camera);
        const x = (tmp.x * 0.5 + 0.5) * W;
        const y = (-tmp.y * 0.5 + 0.5) * H;
        const hidden = tmp.z > 1 || y - 28 < headBottom || obs.some((r) => x > r.left - 12 && x < r.right + 12 && y > r.top - 12 && y < r.bottom + 28);
        m.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        m.style.visibility = hidden ? 'hidden' : 'visible';
      });
      /* 종이 동네 표지: 다른 자리 표지처럼 걷다가 가까이 갔을 때만. 탁자 아래에 띄우고, 고른 캐릭터와 겹치면 옆으로 비킨다 */
      {
        const w = mode === 'walk' && shown === 2 ? walker() : null;
        tmp.set(SLAB_BOX.max.x, 0, SLAB_BOX.max.z).project(camera);
        let x = (tmp.x * 0.5 + 0.5) * W;
        let y = (-tmp.y * 0.5 + 0.5) * H + 50; // 아이콘의 아래쪽
        const hw = (slabTag.offsetWidth || 40) / 2 + 3; // 흰 테 3px 까지
        const st = $('stick').getBoundingClientRect(); // 폰의 걷기 막대에 닿지 않게 위로
        if (st.width && x - hw < st.right + 8 && x + hw > st.left - 8) y = Math.min(y, st.top - 12);
        let show = !!w && Math.hypot(w.x - SLAB_AT.x, w.z - SLAB_AT.z) < 1.6 && tmp.z < 1 && y - 46 > headBottom;
        if (w && show) {
          const me = room.chars.findIndex((c) => c.id === chosen);
          const head = tmp.set(w.x, room.chars[me].tagY, w.z).project(camera).y;
          const mx = (tmp.x * 0.5 + 0.5) * W;
          const feet = tmp.set(w.x, 0, w.z).project(camera).y;
          const half = ((head - feet) * H * 0.5) / 3 + 6; // 몸 폭은 키의 2/3 쯤
          const over = y > (-head * 0.5 + 0.5) * H - 28 && y - 46 < (-feet * 0.5 + 0.5) * H + 8;
          if (over && Math.abs(x - mx) < hw + half) x = mx + (x <= mx ? -1 : 1) * (hw + half);
        }
        show &&= x > hw && x < W - hw;
        const hit = obs.some((r) => x + hw > r.left && x - hw < r.right && y + 3 > r.top && y - 43 < r.bottom);
        slabTag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        slabTag.style.visibility = show && !hit ? 'visible' : 'hidden';
      }
      const boxes = CHARS.map((c, i) => ({ c, i }))
        .filter(({ c }) => charFloor[c.id] === shown)
        .map(({ c, i }) => {
        const w = walkers[c.id];
        tmp.set(w.x, room.chars[i].tagY + (w.y ?? 0), w.z).project(camera);
        const tw = tagEls[i].offsetWidth || 60;
        const th = 24;
        let x = (tmp.x * 0.5 + 0.5) * W;
        const y0 = (-tmp.y * 0.5 + 0.5) * H;
        x = Math.max(8 + tw / 2, Math.min(W - 8 - tw / 2, x));
        for (const r of obs) {
          if (y0 - th < r.bottom && y0 > r.top && x + tw / 2 > r.left && x - tw / 2 < r.right) {
            x = (r.left + r.right) / 2 > W / 2 ? r.left - 6 - tw / 2 : r.right + 6 + tw / 2;
            x = Math.max(8 + tw / 2, Math.min(W - 8 - tw / 2, x));
          }
        }
        return { i, x, y: y0, tw, th, y0 };
        })
        .sort((a, b) => b.y - a.y);
      CHARS.forEach((c, i) => {
        if (charFloor[c.id] !== shown) tagEls[i].style.visibility = 'hidden';
      });
      for (let a = 1; a < boxes.length; a++)
        for (let b = 0; b < a; b++) {
          const A = boxes[a];
          const B = boxes[b];
          if (Math.abs(A.x - B.x) < (A.tw + B.tw) / 2 + 4 && Math.abs(A.y - B.y) < A.th + 3) A.y = B.y - B.th - 3;
        }
      for (const b of boxes) {
        const el = tagEls[b.i];
        el.style.transform = `translate(${b.x}px, ${b.y}px) translate(-50%, -100%)`;
        el.style.visibility = b.y0 - 26 < headBottom ? 'hidden' : 'visible';
        el.classList.toggle('me', mode === 'walk' && CHARS[b.i].id === chosen);
      }

      const t = reduced ? 0 : now / 1000;
      const view = shown === 2 ? upper! : { scene: room.scene, baked, fx };
      view.baked.update(reduced ? 0 : dt, t);
      const s = SPOTS[idx];
      view.fx.setSpot(s.x, s.z, isStation(s) && s.floor === shown && (mode === 'tour' || walkInRadius));
      view.fx.update(dt, t);
      applyOffset();
      rd.render(view.scene, camera);
    }

    /* ---------- 시작 ---------- */
    resize();
    const h0 = parseHash();
    idx = h0.i >= 0 ? h0.i : 0;
    shelfRow = h0.row;
    const p = pose(idx);
    curPos.copy(p.pos);
    curTarget.copy(p.target);
    intro.hidden = started;
    syncUi();
    const takeUpper = (u: Upper | null) => {
      upper = u;
      upState = u ? 'ready' : 'failed';
      syncUi();
    };
    onPause = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      keys.clear();
      dragging = false;
    };
    onResume = () => {
      resize();
      const h = parseHash();
      if (h.i >= 0 && (h.i !== idx || h.row !== shelfRow)) goTo(h.i, { push: false, row: h.row });
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    if (!paused) raf = requestAnimationFrame(frame);
    /* 다시 온 사람(조작법을 본 적 있고 주소에 자리가 없을 때): 전체에서 시작해 잠깐 뒤 Fettle 로 밀고 들어감. 움직임 줄이기면 바로 도착 */
    if (started && h0.i < 0) {
      const t = window.setTimeout(() => idx === 0 && goTo(FETTLE, { push: false }), reduced ? 0 : 900);
      undo.push(() => window.clearTimeout(t));
    }
    return takeUpper;
  }

  init().catch(fail);

  return {
    setContent(c) {
      content = c;
      if (ready) sync();
      else applyStatic();
    },
    pause() {
      if (paused) return;
      paused = true;
      for (const r of winRegs) window.removeEventListener(r.ev, r.fn, r.o);
      onPause();
    },
    resume() {
      if (!paused) return;
      paused = false;
      for (const r of winRegs) window.addEventListener(r.ev, r.fn, r.o);
      if (ready && !disposed) onResume();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      undo.forEach((f) => f());
      for (const scene of [built?.scene, upScene]) {
        scene?.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh) return;
          m.geometry?.dispose();
          for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
            for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
            mat.dispose();
          }
        });
      }
      renderer?.dispose();
      renderer?.forceContextLoss();
      container.classList.remove('is-loading', 'walk', 'tall');
      container.replaceChildren();
    },
  };
}
