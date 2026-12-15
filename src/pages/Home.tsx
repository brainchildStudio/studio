import { Link } from 'react-router';
import { Arrow } from '../components/bits.tsx';
import { Footer } from '../components/Footer.tsx';
import { HomeHead } from '../components/HomeHead.tsx';
import { INTRO, TILES } from '../content/home.ts';
import { LOG, SITE_NAME, WORKS, workById } from '../content/index.ts';
import { HOME_DESC } from '../content/meta.ts';
import { TOOLS } from '../content/tools.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { outHref } from '../lib/lang.ts';
import { usePage, host } from '../lib/page.ts';
import '../styles/home.css';
import '../styles/home-grid.css';

/* 첫 화면: 검은 머리줄 아래 정사각 타일 격자. Fettle 이 2x2, 나머지 일곱 작업과 소개 타일이 1x1 */
export default function Home() {
  const { lang, t, href } = useLang();
  usePage('home', SITE_NAME, { description: t(HOME_DESC) });

  return (
    <>
      <div className="hm">
        <HomeHead />
        <main id="works">
          <h1 className="hm-sr">{SITE_NAME}</h1>
          <div className="hm-grid">
            {TILES.map((x, i) => {
              const w = WORKS.find((k) => k.id === x.id)!;
              const big = i === 0;
              return (
                <a
                  key={x.id}
                  className={'hm-t' + (big ? ' hm-big' : '') + (x.id === 'kiln' ? ' hm-kiln' : '')}
                  href={outHref({ url: x.url }, lang)}
                  target="_blank"
                  rel="noopener"
                >
                  <img
                    src={`/home/${x.img}.webp`}
                    srcSet={`/home/${x.img}.webp 1x, /home/${x.img}@2x.webp 2x`}
                    width="1024"
                    height="1024"
                    alt={t(x.alt)}
                    decoding="async"
                    fetchPriority={big ? 'high' : undefined}
                    loading={i > 4 ? 'lazy' : undefined}
                  />
                  <span className="hm-l hm-b">
                    <b>{t(x.name)}</b>
                    <small>{t(x.line)}</small>
                    {big && <u>{host(x.url)}</u>}
                  </span>
                  <span className="hm-n hm-c">{parseInt(w.no, 10)}</span>
                </a>
              );
            })}
            <div className="hm-t hm-w hm-intro">
              <p className="hm-hi">{t(INTRO.hi)}</p>
              <p>{t(INTRO.p)}</p>
              <p className="hm-s">{t(INTRO.s)}</p>
            </div>
          </div>
        </main>
      </div>

      <div className="hm-more">
        <section className="tools" id="tools">
          <div className="wrap">
            <div className="tools-box">
              <div>
                <p className="eyebrow">{t(UI.tools)}</p>
                <h2>{lang === 'ko' ? '작은 도구' : 'Small tools'}</h2>
                <p className="tools-sub">
                  {lang === 'ko'
                    ? '작업하다 만든 한 가지 용도의 도구예요. 따라갈 단계 없이 열어서 바로 쓸 수 있어요.'
                    : 'Single-purpose tools from the same bench. No steps to follow, just open and use.'}
                </p>
              </div>
              <ul className="tgrid" id="tools-list">
                {TOOLS.map((x) => {
                  const on = x.status === 'live' && x.href;
                  return (
                    <li key={x.id} className={'tool' + (on ? '' : ' is-soon')} data-tool={x.id}>
                      <span className="tool-ic">
                        <svg viewBox="0 0 32 32" aria-hidden="true" dangerouslySetInnerHTML={{ __html: x.icon }} />
                      </span>
                      <div className="tool-tx">
                        <h3 className="tool-n">{t(x.name)}</h3>
                        <p className="tool-l">{t(x.line)}</p>
                      </div>
                      {on ? (
                        <a className="tool-b" href={href(x.href!)}>
                          {t(x.cta ?? UI.tryIt)}
                          <Arrow />
                        </a>
                      ) : (
                        <button type="button" className="tool-b" disabled>
                          {t(UI.soon)}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        <section className="log" id="log">
          <div className="wrap">
            <div className="log-hd">
              <h2>{t(UI.log)}</h2>
              <Link className="log-more" to={href('/log')}>
                {lang === 'ko' ? '전체 로그 →' : 'Full log →'}
              </Link>
            </div>
            <ul id="log-list">
              {LOG.slice(0, 3).map((l, i) => {
                const x = workById(l.w)!;
                return (
                  <li key={i} data-w={x.id}>
                    <time>{l.d}</time>
                    <span className="log-w">{t(x.name)}</span>
                    <span className="log-t">{t(l)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
