import { Link } from 'react-router';
import { MAIL, SITE_NAME, WORKS, workPath } from '../content/index.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';

/* 바닥줄. 킬른·핀치 랜딩과 같은 결: 이름과 한 줄, 칸 셋(작업 · 스튜디오 · 만든 곳), 맨 아래 저작권과 소셜 */
const IG = 'https://www.instagram.com/brainchild.works_official/';
const TH = 'https://www.threads.com/@brainchild.works_official';

const COPY = {
  line: { en: 'AI design work, open to try', ko: '바로 써 보는 AI 디자인 작업' },
  works: { en: 'Works', ko: '작업' },
  studio: { en: 'Studio', ko: '스튜디오' },
  madeBy: { en: 'Made by', ko: '만든 곳' },
  contact: { en: 'Contact', ko: '연락' },
  elsewhere: { en: 'Elsewhere', ko: '다른 곳' }
};
const TEAM = 'https://brainchild.works';

export function Footer({ rss }: { rss?: boolean }) {
  const { t, href } = useLang();
  return (
    <footer className="sf">
      <div className="sf-in">
        <div className="sf-top">
          <div className="sf-brand">
            <Link className="sf-logo" to={href('/')}>
              <i aria-hidden="true">
                {WORKS.map((w) => (
                  <b key={w.id} data-w={w.id} />
                ))}
              </i>
              {SITE_NAME}
            </Link>
            <p>{t(COPY.line)}</p>
          </div>
          <nav className="sf-col" aria-label={t(COPY.works)}>
            <h2>{t(COPY.works)}</h2>
            {WORKS.map((w) => (
              <Link key={w.id} to={href(workPath(w))}>
                {t(w.name)}
              </Link>
            ))}
          </nav>
          <nav className="sf-col" aria-label={t(COPY.studio)}>
            <h2>{t(COPY.studio)}</h2>
            <Link to={href('/') + '#tools'}>{t(UI.tools)}</Link>
            <Link to={href('/log')}>{t(UI.log)}</Link>
            <Link to={href('/docs')}>{t(UI.docs)}</Link>
            <Link to={href('/about')}>{t(UI.about)}</Link>
            {rss && <a href="/rss.xml">RSS</a>}
          </nav>
          <div className="sf-col">
            <h2>{t(COPY.madeBy)}</h2>
            <span className="sf-txt">BrainChild</span>
            <h3>{t(COPY.contact)}</h3>
            <a href={'mailto:' + MAIL}>{MAIL}</a>
            <h3>{t(COPY.elsewhere)}</h3>
            <a href="https://apps.brainchild.studio">{t(UI.apps)}</a>
            <a href="https://work.brainchild.kr">{t(UI.past)}</a>
          </div>
        </div>
        <div className="sf-bot">
          <span className="sf-copy">
            © 2026 BrainChild ·{' '}
            <a href={TEAM} target="_blank" rel="noopener noreferrer">
              Brainchild Works ↗
            </a>
          </span>
          <span className="sf-soc">
            <a href={IG} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href={TH} target="_blank" rel="noopener noreferrer" aria-label="Threads">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M16.5 11.2c-.4-2.6-2.1-3.9-4.4-3.9-2.6 0-4.3 1.9-4.3 4.7 0 3 1.9 4.9 4.6 4.9 2.4 0 4-1.4 4-3.4 0-1.9-1.6-3-3.7-3-1.9 0-3 .9-3 2.1 0 1.1.9 1.8 2.1 1.8 1.7 0 2.8-1.5 2.7-4.4" />
                <path d="M19.5 8.5C18.3 5 15.6 3 12 3 6.8 3 3.5 6.8 3.5 12S6.8 21 12 21c3.6 0 6.3-1.8 7.4-5" />
              </svg>
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
