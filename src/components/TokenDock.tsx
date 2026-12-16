import { useLocation } from 'react-router';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { useTokens } from '../tokens/useTokens.ts';

/* 토큰 패널을 여는 가장자리 알약. 머리줄에서 옮겨 왔다(Vercel 툴바처럼 오른쪽 가장자리에 붙음).
   공방에서는 자리 레일·화살표를 피해 자리를 바꾼다. 패널이 열려 있으면 숨긴다 */
export default function TokenDock() {
  const { t } = useLang();
  const { panelOpen, setPanelOpen, isDefault } = useTokens();
  const { pathname } = useLocation();
  const atelier = /(^|\/)atelier\/?$/.test(pathname);
  const label = t(UI.tokens);
  return (
    <div className={'tk-dock' + (atelier ? ' is-atelier' : '')} hidden={panelOpen}>
      <button
        type="button"
        className={isDefault ? '' : 'is-set'}
        aria-label={label}
        aria-expanded={panelOpen}
        aria-controls="token-panel"
        onClick={() => setPanelOpen(!panelOpen)}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M4 6h7M15 6h1M4 14h1M9 14h7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="13" cy="6" r="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="7" cy="14" r="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        <i aria-hidden="true" />
        <span className="tk-dock__tip" aria-hidden="true">{label}</span>
      </button>
    </div>
  );
}
