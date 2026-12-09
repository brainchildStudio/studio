import { Link, useLocation } from 'react-router';
import { Footer } from '../components/Footer.tsx';
import { WorkIcon } from '../components/bits.tsx';
import { SITE_NAME, WORK_INDEX as WORKS, workPath } from '../content/lite.ts';
import { NOT_FOUND_META } from '../content/meta.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { usePage } from '../lib/page.ts';
import { openPalette } from '../lib/palette.ts';
import '../styles/home.css';
import '../styles/notfound.css';

export default function NotFound() {
  const { t, href } = useLang();
  const { pathname } = useLocation();
  usePage('home', t(NOT_FOUND_META.title) + ' | ' + SITE_NAME, { description: t(NOT_FOUND_META.desc), noindex: true });
  return (
    <>
      <main id="top">
        <section className="nf">
          <div className="wrap">
            <p className="eyebrow">404</p>
            <h1>{t(NOT_FOUND_META.title)}</h1>
            <p className="nf-path">
              <span>{t(UI.notFoundPath)}</span>
              <code>{pathname}</code>
            </p>
            <div className="cta">
              <button type="button" className="btn btn-solid" onClick={() => openPalette()}>
                <svg viewBox="0 0 16 16" aria-hidden="true" width="15" height="15">
                  <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                {t(UI.search)}
              </button>
              <Link className="btn btn-line" to={href('/#works')}>
                {t(UI.allWorks)}
              </Link>
              <Link className="btn btn-line" to={href('/log')}>
                {t(UI.log)}
              </Link>
            </div>
            <nav className="nf-works" aria-label={t(UI.notFoundWorks)}>
              <p>{t(UI.notFoundWorks)}</p>
              <ul>
                {WORKS.map((w) => (
                  <li key={w.id}>
                    <Link to={href(workPath(w))} aria-label={t(w.name)} title={t(w.name)}>
                      <WorkIcon work={w} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
