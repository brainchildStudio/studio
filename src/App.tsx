import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Route, Routes, useLocation } from "react-router";
import { TopBar } from "./components/TopBar.tsx";
import { WORKS } from "./content/index.ts";
import { UI } from "./content/ui.ts";
import { LangProvider, useLang } from "./lib/i18n.tsx";
import { PALETTE_EVENT } from "./lib/palette.ts";
import { EXPORTS } from "./tokens/export.ts";
import { TokenProvider } from "./tokens/store.tsx";
import { fitWorkColor } from "./tokens/studio.ts";
import { STRINGS } from "./tokens/ui/strings.ts";
import { useTokens } from "./tokens/useTokens.ts";
import type { Cmd } from "./components/Palette.tsx";

const Home = lazy(() => import("./pages/Home.tsx"));
const WorkDetail = lazy(() => import("./pages/WorkDetail.tsx"));
const Log = lazy(() => import("./pages/Log.tsx"));
const About = lazy(() => import("./pages/About.tsx"));
const Docs = lazy(() => import("./pages/Docs.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const Palette = lazy(() => import("./components/Palette.tsx"));
const TokenChrome = lazy(() => import("./tokens/ui/Chrome.tsx"));

/* 작업 색은 데이터에서 온다. data-w 가 걸린 자리 아래로 --w 가 그 작업 색이 된다.
   브랜드 색이라 다이얼로 바꾸지 않고, 바탕과 대비가 모자랄 때만 밝기를 민다 */
function WorkColors() {
  const { tokens } = useTokens();
  const bg = tokens.semantic.surface.canvas;
  const css = WORKS.map((w) => {
    const c = fitWorkColor(w.color, bg);
    return `[data-w="${w.id}"]{--w:${c.w};--w-on:${c.on}}`;
  }).join("");
  return <style>{css}</style>;
}

/* 팔레트에 얹는 토큰 명령 */
function useTokenCmds(): Cmd[] {
  const { lang } = useLang();
  const { dials, tokens, set, reset, undo, copyLink, setPanelOpen, toast } =
    useTokens();
  return useMemo(() => {
    const T = STRINGS[lang];
    const cmd = (id: string, label: string, run: () => void): Cmd => ({
      id: "tk-" + id,
      kind: T.cmd.group,
      label,
      run,
    });
    return [
      cmd("open", T.cmd.open, () => setPanelOpen(true)),
      cmd("theme", T.cmd.theme, () =>
        set({ theme: dials.theme === "dark" ? "light" : "dark" }),
      ),
      cmd("reset", T.cmd.reset, reset),
      cmd("undo", T.cmd.undo, undo),
      cmd("link", T.cmd.link, () => void copyLink()),
      ...EXPORTS.map((x) =>
        cmd(x.file, T.cmd.file(x.file), () => {
          void import("./tokens/ui/download.ts").then((m) =>
            m.download(x.file, x.build(tokens), x.type),
          );
          toast(T.toasts.downloaded(x.file));
        }),
      ),
    ];
  }, [
    lang,
    dials.theme,
    tokens,
    set,
    reset,
    undo,
    copyLink,
    setPanelOpen,
    toast,
  ]);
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
  const extra = useTokenCmds();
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
      <Palette onClose={() => setOpen(false)} extra={extra} />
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

export default function App() {
  return (
    <LangProvider>
      <TokenProvider>
        <WorkColors />
        <ScrollManager />
        <SkipLink />
        <TopBar />
        <PaletteHost />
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
        <Suspense fallback={null}>
          <TokenChrome />
        </Suspense>
      </TokenProvider>
    </LangProvider>
  );
}
