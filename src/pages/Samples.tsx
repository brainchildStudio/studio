import { Arrow } from '../components/bits.tsx';
import { Footer } from '../components/Footer.tsx';
import { SITE_NAME } from '../content/lite.ts';
import { SAMPLES_META } from '../content/meta.ts';
import { SAMPLES } from '../content/samples.ts';
import { useLang } from '../lib/i18n.tsx';
import { usePage } from '../lib/page.ts';
import '../styles/samples.css';

const COPY = {
  open: { en: 'Try it', ko: '직접 만져 보기' },
  ask: { en: 'What I asked for', ko: '이렇게 부탁했어요' },
  path: { en: 'How it got here', ko: '깎아 온 과정' },
  video: { en: 'Watch the video', ko: '만드는 영상' }
};

/* 샘플은 public/samples/ 의 정적 페이지라 Link 가 아니라 a 로 연다 */
export default function Samples() {
  const { t, href } = useLang();
  usePage('samples', t(SAMPLES_META.title) + ' | ' + SITE_NAME, { description: t(SAMPLES_META.desc), image: '/samples/flower/og.jpg' });

  return (
    <>
      <main id="top">
        <header className="wrap sm-top">
          <h1>{t(SAMPLES_META.title)}</h1>
          <p>{t(SAMPLES_META.desc)}</p>
        </header>

        {SAMPLES.map((s, i) => (
          <article key={s.id} className="wrap sm" id={s.id}>
            <a className="sm-open" href={href(s.href)}>
              <picture className="sm-shot">
                <source media="(max-width:599px)" srcSet={s.shot.phone} width="780" height="1180" />
                <img
                  src={s.shot.src}
                  srcSet={`${s.shot.small} 1280w, ${s.shot.src} 2400w`}
                  sizes="(max-width:1304px) 100vw, 1240px"
                  width="2400"
                  height="1500"
                  alt={t(s.shot.alt)}
                  fetchPriority={i === 0 ? 'high' : undefined}
                  loading={i === 0 ? undefined : 'lazy'}
                />
              </picture>
              <div className="sm-row">
                <div className="sm-tx">
                  <h2>{t(s.name)}</h2>
                  <span className="sm-l">{t(s.line)}</span>
                  {s.note && <span className="sm-note">{t(s.note)}</span>}
                </div>
                <span className="btn btn-solid">
                  {t(COPY.open)}
                  <Arrow />
                </span>
              </div>
            </a>

            {(s.ask || s.video) && (
              <div className="sm-more">
                {s.ask && (
                  <figure className="sm-ask">
                    <figcaption>{t(COPY.ask)}</figcaption>
                    <blockquote>“{t(s.ask)}”</blockquote>
                  </figure>
                )}
                {s.video && (
                  <a className="btn btn-line" href={s.video} target="_blank" rel="noopener noreferrer">
                    {t(COPY.video)}
                    <Arrow />
                  </a>
                )}
              </div>
            )}

            {s.path && (
              <section className="sm-path" aria-labelledby={s.id + '-path'}>
                <div>
                  <h3 id={s.id + '-path'}>{t(COPY.path)}</h3>
                  <p>{t(s.path.line)}</p>
                </div>
                <ol>
                  {s.path.steps.map((x) => (
                    <li key={x.href}>
                      <a href={href(x.href)}>
                        <img src={x.src} width="960" height="600" alt={t(x.alt)} loading="lazy" decoding="async" />
                        <b>
                          {t(x.name)}
                          <Arrow />
                        </b>
                        <span>{x.ask ? `“${t(x.ask)}”` : t(x.line)}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </article>
        ))}
      </main>
      <Footer />
    </>
  );
}
