/* 공방 장면을 라우트 밖에 한 번만 지어 두고 /atelier 에서만 보여 준다.
   떠나면 숨기고 멈출 뿐 버리지 않으므로 돌아와도 로딩 없이 그 자리에서 이어진다.
   three 는 동적 import 로만 끌어온다 (첫 화면 번들에 넣지 않는다) */
import type { Lang } from '../content/types.ts';
import type { Content } from './content.ts';
import { readSeen, writeSeen } from './entry.ts';
import type { Handle } from './scene.ts';

export interface HostCallbacks {
  onList: () => void;
  onDetail: (href: string) => void;
}

let el: HTMLElement | null = null;
let handle: Handle | null = null;
let starting = false;
let failed = false;
let visible = false;
let cbs: HostCallbacks | null = null;
let lang: Lang = 'ko';
let build: ((l: Lang) => Content) | null = null;
const subs = new Set<() => void>();

const notify = () => subs.forEach((f) => f());
export const subscribeFailed = (f: () => void) => (subs.add(f), () => void subs.delete(f));
export const atelierFailed = () => failed;

function fail() {
  if (failed) return;
  failed = true;
  handle?.dispose();
  handle = null;
  el?.remove();
  el = null;
  notify();
}

function ensure(l: Lang) {
  lang = l;
  if (starting || failed) return;
  starting = true;
  el = document.createElement('main');
  el.className = 'atelier';
  el.hidden = true;
  document.body.appendChild(el);
  const box = el;
  Promise.all([import('./scene.ts'), import('./content.ts'), import('../styles/home.css'), import('../styles/atelier.css')]).then(
    ([scene, content]) => {
      if (el !== box) return;
      build = content.buildContent;
      handle = scene.mount(box, {
        content: build(lang),
        seenIntro: readSeen(),
        onSeen: writeSeen,
        onList: () => cbs?.onList(),
        onDetail: (p) => cbs?.onDetail(p),
        onFail: fail
      });
      if (!visible) handle.pause();
    },
    fail
  );
}

/* 한가할 때 미리 지어 둔다. 데이터 절약·느린 망이면 하지 않는다 */
export function prefetchAtelier(l: Lang) {
  const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (c && (c.saveData || /^(slow-)?2g$/.test(c.effectiveType ?? ''))) return () => {};
  let dead = false;
  let idleId = 0;
  let timer = 0;
  const w = window as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  const run = () => !dead && ensure(l);
  const idle = () => {
    if (dead) return;
    if (w.requestIdleCallback) idleId = w.requestIdleCallback(run, { timeout: 4000 });
    else timer = window.setTimeout(run, 1500);
  };
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
  return () => {
    dead = true;
    window.removeEventListener('load', idle);
    if (idleId) w.cancelIdleCallback?.(idleId);
    window.clearTimeout(timer);
  };
}

/* /atelier 에 들어왔을 때. 돌려주는 함수는 떠날 때 부른다 */
export function showAtelier(l: Lang, c: HostCallbacks) {
  cbs = c;
  visible = true;
  setAtelierLang(l);
  ensure(l);
  if (el) {
    el.hidden = false;
    el.id = 'main';
    /* 조작법 패널이 떠 있으면 첫 버튼에 포커스 */
    el.querySelector<HTMLElement>('.at-intro:not([hidden]) .at-panel:not([hidden]) button')?.focus();
  }
  if (handle) {
    handle.resume();
  }
  return () => {
    visible = false;
    if (cbs === c) cbs = null;
    if (el) {
      el.hidden = true;
      el.removeAttribute('id');
    }
    handle?.pause();
  };
}

/* 언어가 바뀜 */
export function setAtelierLang(l: Lang) {
  if (l === lang) return;
  lang = l;
  if (handle && build) handle.setContent(build(l));
}
