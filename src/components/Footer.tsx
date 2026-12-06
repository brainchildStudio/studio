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
        <span className="r">
          {rss && <a href="/rss.xml">RSS</a>}
          <a href="https://apps.brainchild.studio">{t(UI.apps)}</a>
          <a href="https://work.brainchild.kr">{t(UI.past)}</a>
        </span>
      </div>
    </footer>
  );
}
