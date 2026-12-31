/* 화면 조각을 한곳에서 부른다. App 의 lazy 와 main 의 첫 화면 준비가 같은 import 를 쓴다 */
import { homeAction, readEntry } from '../atelier/entry.ts';
import { loadDoc, loadDocList } from '../content/docs/load.ts';
import type { Lang } from '../content/types.ts';

/* 다 받은 promise 에 React 의 use() 가 읽는 표시를 미리 단다. 표시가 없으면 이미 받은 것도 한 번 기다리느라
   빈 자리표시를 그리고, 그 뒤 0.3초를 채워야 화면이 바뀐다 */
async function settled<T>(p: Promise<T>): Promise<T> {
  const value = await p;
  Object.assign(p, { status: 'fulfilled', value });
  return value;
}

/* 한 번 부른 조각은 같은 promise 로 돌려준다. 그려질 때마다 새로 부르면 use() 가 매번 다시 멈춘다 */
const once = <T>(load: () => Promise<T>) => {
  let p: Promise<T> | undefined;
  return () => (p ??= load());
};

export const PAGES = {
  home: once(() => import('../pages/Home.tsx')),
  work: once(() => import('../pages/WorkDetail.tsx')),
  log: once(() => import('../pages/Log.tsx')),
  samples: once(() => import('../pages/Samples.tsx')),
  about: once(() => import('../pages/About.tsx')),
  atelier: once(() => import('../pages/Atelier.tsx')),
  docs: once(() => import('../pages/Docs.tsx')),
  notFound: once(() => import('../pages/NotFound.tsx'))
};

const pageOf = (path: string): keyof typeof PAGES => {
  if (path === '/') return 'home';
  if (/^\/works\/[^/]+$/.test(path)) return 'work';
  if (path === '/log' || path === '/samples' || path === '/about' || path === '/atelier') return path.slice(1) as 'log' | 'samples' | 'about' | 'atelier';
  return /^\/docs(\/[^/]+\/[^/]+)?$/.test(path) ? 'docs' : 'notFound';
};

/* 지금 주소의 화면을 그릴 것을 모두 받는다. 문서면 목록과 그 문서 본문까지 함께 받는다 */
export async function readyPage(pathname: string, search: string, hash: string, lang: Lang): Promise<void> {
  const path = pathname.replace(/\/+$/, '') || '/';
  const name = pageOf(path);
  const docs = async () => {
    const meta = (await settled(loadDocList(lang))).find((d) => d.path === path);
    if (meta) await settled(loadDoc(meta, lang));
  };
  /* 홈에 처음 오면 곧바로 공방으로 넘어간다(HomeRedirect). 그 조각도 받아 두어 목록이 스쳐 보이지 않게 한다 */
  const toAtelier = name === 'home' && homeAction(readEntry(), search, hash) === 'redirect';
  await Promise.all([settled(PAGES[name]()), name === 'docs' && docs(), toAtelier && settled(PAGES.atelier())]);
}
