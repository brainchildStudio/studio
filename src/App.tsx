import { lazy, Suspense, use, useEffect, useState, type ComponentType } from "react";
import { Route, Routes, useLocation } from "react-router";
import { TopBar } from "./components/TopBar.tsx";
import { WORK_INDEX } from "./content/lite.ts";
import { UI } from "./content/ui.ts";
import { prefetchAtelier, setAtelierLang } from "./atelier/host.ts";
import { LangProvider, useLang } from "./lib/i18n.tsx";
import { PAGES } from "./lib/pages.ts";
import { PALETTE_EVENT } from "./lib/palette.ts";
import { TokenProvider } from "./tokens/store.tsx";
import { fitWorkColor } from "./tokens/studio.ts";
import { useTokens } from "./tokens/useTokens.ts";

/* lazy() 는 이미 받은 조각도 한 번 기다린다. use() 는 main 이 미리 받아 둔 것을 바로 그린다 */
const page = (load: () => Promise<{ default: ComponentType }>) =>
  function Page() {
    const C = use(load()).default;
    return <C />;
  };

const Home = page(PAGES.home);
const WorkDetail = page(PAGES.work);
const Log = page(PAGES.log);
const Samples = page(PAGES.samples);
const Atelier = page(PAGES.atelier);
const About = page(PAGES.about);
const Docs = page(PAGES.docs);
const NotFound = page(PAGES.notFound);
const Palette = lazy(() => import("./components/Palette.tsx"));
const TokenChrome = lazy(() => import("./tokens/ui/Chrome.tsx"));
import TokenDock from "./components/TokenDock.tsx";

/* 작업 색은 데이터에서 온다. data-w 가 걸린 자리 아래로 --w 가 그 작업 색이 된다.
   브랜드 색이라 다이얼로 바꾸지 않고, 바탕과 대비가 모자랄 때만 밝기를 민다 */
function WorkColors() {
  const { tokens } = useTokens();
  const bg = tokens.semantic.surface.canvas;
  const css = WORK_INDEX.map((w) => {
    const c = fitWorkColor(w.color, bg);
    return `[data-w="${w.id}"]{--w:${c.w};--w-on:${c.on}}`;
  }).join("");
  return <style>{css}</style>;
}

/* 주소가 바뀌면 맨 위로, #자리 가 있으면 그 자리로. 늦게 뜨는 화면은 잠깐 기다린다 */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    let tries = 0;
    let timer = 0;
    const go = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
      else if (tries++ < 20) timer = window.setTimeout(go, 50);
    };
    go();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
  return null;
}

/* Cmd/Ctrl+K 또는 검색 버튼으로 연다. 열 때 처음 불러온다 */
function PaletteHost() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const show = () => setOpen(true);
    window.addEventListener("keydown", key);
    window.addEventListener(PALETTE_EVENT, show);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener(PALETTE_EVENT, show);
    };
  }, []);
  if (!open) return null;
  return (
    <Suspense fallback={null}>
      <Palette onClose={() => setOpen(false)} />
    </Suspense>
  );
}

/* 본문 바로가기: 키보드 첫 탭에 나타나 상단 바를 건너뛴다 */
function SkipLink() {
  const { t } = useLang();
  return (
    <a
      className="skip"
      href="#main"
      onClick={(e) => {
        e.preventDefault();
        const main = document.querySelector("main");
        if (!main) return;
        main.setAttribute("tabindex", "-1");
        main.focus({ preventScroll: true });
        main.scrollIntoView();
      }}
    >
      {t(UI.skip)}
    </a>
  );
}

/* 목록 등에서 첫 화면이 그려진 뒤 한가할 때 공방을 숨겨 지어 둔다. 언어가 바뀌면 같이 맞춘다.
   문서와 작업 상세는 읽으러 온 화면이라 미리 받지 않는다. 다른 화면으로 옮기면 그때 받는다 */
function AtelierPrefetch() {
  const { lang } = useLang();
  const reading = /^\/(docs|works)(\/|$)/.test(useLocation().pathname);
  useEffect(() => {
    setAtelierLang(lang);
  }, [lang]);
  useEffect(() => (reading ? undefined : prefetchAtelier(lang)), [reading]); // 짓는 것은 host 가 한 번만 한다
  return null;
}

export default function App() {
  return (
    <LangProvider>
      <TokenProvider>
        <WorkColors />
        <ScrollManager />
        <SkipLink />
        <TopBar />
        <TokenDock />
        <PaletteHost />
        <AtelierPrefetch />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/works/:slug" element={<WorkDetail />} />
            <Route path="/log" element={<Log />} />
            <Route path="/samples" element={<Samples />} />
            <Route path="/about" element={<About />} />
            <Route path="/atelier" element={<Atelier />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/docs/:group/:slug" element={<Docs />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        <Suspense fallback={null}>
          <TokenChrome />
        </Suspense>
      </TokenProvider>
    </LangProvider>
  );
}
