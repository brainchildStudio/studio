import { MAIL, SITE_NAME } from '../content/index.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';

export function Footer({ rss }: { rss?: boolean }) {
  const { t } = useLang();
  return (
    <footer className="foot">
      <div className="wrap">
        <span>
          <b>{SITE_NAME}</b>
        </span>
        <a href={'mailto:' + MAIL}>{MAIL}</a>
        <span className="soc">
          <a href="https://www.instagram.com/brainchild.works_official/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
          </a>
          <a href="https://www.threads.com/@brainchild.works_official" target="_blank" rel="noopener noreferrer" aria-label="Threads">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M16.5 11.2c-.4-2.6-2.1-3.9-4.4-3.9-2.6 0-4.3 1.9-4.3 4.7 0 3 1.9 4.9 4.6 4.9 2.4 0 4-1.4 4-3.4 0-1.9-1.6-3-3.7-3-1.9 0-3 .9-3 2.1 0 1.1.9 1.8 2.1 1.8 1.7 0 2.8-1.5 2.7-4.4" /><path d="M19.5 8.5C18.3 5 15.6 3 12 3 6.8 3 3.5 6.8 3.5 12S6.8 21 12 21c3.6 0 6.3-1.8 7.4-5" /></svg>
          </a>
        </span>
        <span className="r">
          {rss && <a href="/rss.xml">RSS</a>}
          <a href="https://apps.brainchild.studio">{t(UI.apps)}</a>
          <a href="https://work.brainchild.kr">{t(UI.past)}</a>
        </span>
      </div>
    </footer>
  );
}
