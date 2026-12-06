import { Link } from 'react-router';
import { Footer } from '../components/Footer.tsx';
import { SITE_NAME } from '../content/index.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { usePage } from '../lib/page.ts';
import '../styles/home.css';

export default function NotFound() {
  const { lang, t, href } = useLang();
  usePage('home', '404 | ' + SITE_NAME);
  return (
    <>
      <main id="top">
        <section className="hero">
          <div className="wrap">
            <p className="eyebrow">404</p>
              <h1>{lang === 'ko' ? '없는 주소' : 'Page not found'}</h1>
              <div className="cta">
                <Link className="btn btn-solid" to={href('/#works')}>
                  {t(UI.allWorks)}
                </Link>
                <Link className="btn btn-line" to={href('/log')}>
                  {t(UI.log)}
                </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
