import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { TopBar } from './components/TopBar.tsx';
import { WORKS } from './content/index.ts';
import { LangProvider } from './lib/i18n.tsx';

const Home = lazy(() => import('./pages/Home.tsx'));
const WorkDetail = lazy(() => import('./pages/WorkDetail.tsx'));
const Log = lazy(() => import('./pages/Log.tsx'));
const About = lazy(() => import('./pages/About.tsx'));
const Docs = lazy(() => import('./pages/Docs.tsx'));
const NotFound = lazy(() => import('./pages/NotFound.tsx'));

/* 작업 색은 데이터에서 온다. data-w 가 걸린 자리 아래로 --w 가 그 작업 색이 된다 */
const WORK_COLORS = WORKS.map((w) => `[data-w="${w.id}"]{--w:${w.color.w};--w-on:${w.color.on}}`).join('');

/* 주소가 바뀌면 맨 위로, #자리 가 있으면 그 자리로. 늦게 뜨는 화면은 잠깐 기다린다 */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    let tries = 0;
    let timer = 0;
    const go = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      else if (tries++ < 20) timer = window.setTimeout(go, 50);
    };
    go();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <LangProvider>
      <style>{WORK_COLORS}</style>
      <ScrollManager />
      <TopBar />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/works/:slug" element={<WorkDetail />} />
          <Route path="/log" element={<Log />} />
          <Route path="/about" element={<About />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/docs/:group/:slug" element={<Docs />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </LangProvider>
  );
}
