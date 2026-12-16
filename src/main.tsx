import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './styles/base.css';
import './styles/nav.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

/* index.html 의 첫 칠용 바탕은 화면이 뜬 뒤에 지운다. 이후 바탕은 토큰이 맡는다 */
requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('boot')?.remove()));
