import { Link } from 'react-router';
import { HEAD_SUB } from '../content/home.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { useTokens } from '../tokens/useTokens.ts';

/* 첫 화면 머리줄: 검은 바탕에 가는 선 아이콘 메뉴. 다른 화면은 TopBar 를 쓴다 */
const Sub = ({ text }: { text: string }) => (
  <span>
    {text.split('\n').map((s, i) => (
      <span key={i}>
        {i > 0 && <br />}
        {s}
      </span>
    ))}
  </span>
);

export function HomeHead() {
  const { lang, setLang, t, href } = useLang();
  const { panelOpen, setPanelOpen } = useTokens();
  return (
    <header className="hm-head">
      <Link className="hm-brand" to={href('/')}>
        BrainChild Studio<small>{t(HEAD_SUB.tag)}</small>
      </Link>
      <nav className="hm-nav" aria-label={t(UI.mainNav)}>
        <a href="#works" aria-current="page" aria-label="Works">
          <svg viewBox="0 0 46 62" aria-hidden="true">
            <rect x="5" y="14" width="15" height="15" />
            <rect x="26" y="14" width="15" height="15" />
            <rect x="5" y="35" width="15" height="15" />
            <rect x="26" y="35" width="15" height="15" />
          </svg>
          <div>
            <b>Works</b>
            <Sub text={t(HEAD_SUB.works)} />
          </div>
        </a>
        <Link to={href('/log')} aria-label="Log">
          <svg viewBox="0 0 46 62" aria-hidden="true">
            <circle cx="23" cy="31" r="20" />
            <path d="M23 18v14l9 6" />
          </svg>
          <div>
            <b>Log</b>
            <Sub text={t(HEAD_SUB.log)} />
          </div>
        </Link>
        <Link to={href('/docs')} aria-label="Docs">
          <svg viewBox="0 0 46 62" aria-hidden="true">
            <rect x="5" y="12" width="36" height="38" />
            <path d="M13 24h20M13 32h20M13 40h12" />
          </svg>
          <div>
            <b>Docs</b>
            <Sub text={t(HEAD_SUB.docs)} />
          </div>
        </Link>
        <Link to={href('/about')} aria-label="About">
          <svg viewBox="0 0 46 62" aria-hidden="true">
            <circle cx="23" cy="22" r="9" />
            <path d="M6 54a17 17 0 0 1 34 0" />
          </svg>
          <div>
            <b>About</b>
            <Sub text={t(HEAD_SUB.about)} />
          </div>
        </Link>
      </nav>
      <div className="hm-side">
        <button type="button" className="hm-tk" aria-expanded={panelOpen} aria-controls="token-panel" onClick={() => setPanelOpen(!panelOpen)}>
          {t(UI.tokens)}
        </button>
        <div className="hm-lang" role="group" aria-label={t(UI.language)}>
          <button type="button" aria-pressed={lang === 'ko'} onClick={() => setLang('ko')}>
            KO
          </button>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
            EN
          </button>
        </div>
      </div>
    </header>
  );
}
