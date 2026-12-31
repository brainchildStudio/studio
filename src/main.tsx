import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './styles/base.css';
import './styles/nav.css';
import App from './App.tsx';
import { stored } from './lib/i18n.tsx';
import { resolveLang } from './lib/lang.ts';
import { readyPage } from './lib/pages.ts';

/* 첫 화면을 그릴 것이 다 온 뒤에 띄운다. 먼저 띄우면 미리 구운 본문이 지워지고 조각이 올 때까지 빈 화면이 된다.
   끝내 받지 못하면 띄우지 않는다. 구운 본문이 그대로 남아 글은 읽을 수 있다 */
const lang = resolveLang(new URLSearchParams(location.search).get('lang'), stored());
readyPage(location.pathname, location.search, location.hash, lang).then(
  () => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </StrictMode>
    );

    /* index.html 의 첫 칠용 바탕은 화면이 뜬 뒤에 지운다. 이후 바탕은 토큰이 맡는다 */
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('boot')?.remove()));
  },
  (e) => console.error(e)
);
