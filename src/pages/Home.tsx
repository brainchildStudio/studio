import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Arrow, WorkIcon } from '../components/bits.tsx';
import { HomeRedirect } from '../components/HomeRedirect.tsx';
import { Footer } from '../components/Footer.tsx';
import { Steps } from '../components/Steps.tsx';
import { FEATURED, PAST } from '../content/home.ts';
import { COUNTS, LOG, SITE_NAME, WORKS, workById, workPath } from '../content/index.ts';
import { HOME_DESC } from '../content/meta.ts';
import { TOOLS } from '../content/tools.ts';
import { STATUS, UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { freshLabel, newest } from '../lib/fresh.ts';
import { outHref } from '../lib/lang.ts';
import { usePage } from '../lib/page.ts';
import '../styles/home.css';

const Playground = lazy(() => import('../tokens/ui/Playground.tsx').then((m) => ({ default: m.Playground })));
const PlayAside = lazy(() => import('../tokens/ui/Playground.tsx').then((m) => ({ default: m.PlayAside })));

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const KO = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];

/* 숫자 띠: 보일 때 한 번 세기 */
function Count({ to }: { to: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const io = new IntersectionObserver(
      (en) => {
        if (!en.some((x) => x.isIntersecting)) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / 900);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return <b ref={ref}>{to}</b>;
}

/* 탭과 단계 이동은 지난 실험을 뒤로 보낸 순서를 따른다 */
const SHOWN = [...WORKS.filter((x) => !PAST.includes(x.id)), ...WORKS.filter((x) => PAST.includes(x.id))];

export default function Home() {
  const { lang, t, href } = useLang();
  const [params] = useSearchParams();
  usePage('home', SITE_NAME, { description: t(HOME_DESC) });

  const [work, setWorkIdx] = useState(() => Math.max(0, SHOWN.findIndex((w) => w.id === params.get('w'))));
  const [step, setStep] = useState(() => {
    const s = Math.max(0, (parseInt(params.get('s') ?? '', 10) || 1) - 1);
    return Math.min(s, SHOWN[work].steps.length - 1);
  });
  const sec = useRef<HTMLElement>(null);
  const w = SHOWN[work];
  const setWork = (i: number, scroll?: boolean) => {
    setWorkIdx(i);
    setStep(0);
    if (scroll) sec.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const n = COUNTS.works;
  const first = LOG.reduce((m, l) => (l.d < m ? l.d : m), LOG[0].d);
  const [now] = useState(() => new Date());
  const since = Math.max(1, Math.floor((Date.now() - new Date(first + 'T00:00:00').getTime()) / 86400000) + 1);

  return (
    <>
      <main id="top">
        <section className="hero">
          <div className="wrap">
            <p className="eyebrow">BrainChild Studio</p>
            {lang === 'ko' ? (
              <h1>
                <em>AI 작업 스튜디오.</em>
                <br />
                설명보다 먼저, 직접 써 보는 곳이에요.
              </h1>
            ) : (
              <h1>
                <em>An AI work studio.</em>
                <br />
                Skip the pitch, try the work.
              </h1>
            )}
            <p className="lead">
              {lang === 'ko'
                ? 'Claude Code, Codex와 함께 만든 작업을 모아 두는 곳이에요. 하나를 골라 첫 요청부터 완성 화면까지 단계대로 따라가 보세요.'
                : 'Built with Claude Code and Codex, kept here. Pick one and follow its steps, from the first request to the finished screen.'}
            </p>
            <div className="cta">
              <a className="btn btn-solid" href="#works">
                {lang === 'ko' ? '작업 따라가기 ↓' : 'Follow a work ↓'}
              </a>
            </div>
            {(() => {
              const tile = (x: (typeof WORKS)[number], big?: boolean) => {
                const up = freshLabel(newest(x.log.map((l) => l.d)), now, lang);
                return (
                  <Link key={x.id} className={'tile' + (big ? ' tile-big' : '')} data-w={x.id} aria-label={t(x.name) + ', ' + x.fit.form.map(t).join(', ') + ', ' + t(x.fit.need) + (up ? ', ' + up : '') + (x.status === 'live' ? '' : ', ' + t(STATUS[x.status]))} to={href(workPath(x))}>
                    <span className="tile-ic">
                      <WorkIcon work={x} />
                    </span>
                    <span className="tile-tx">
                      <span className="tile-no">
                        {big && <span className="tile-star">{lang === 'ko' ? '대표 도구' : 'Main tool'}</span>}
                        <span className="tile-num">No.{x.no}</span>
                        {up && <span className="tile-up">{up}</span>}
                      </span>
                      <b className="tile-n">{t(x.name)}</b>
                      <span className="tile-l">{t(x.short)}</span>
                      <span className="tile-fit">
                        {x.fit.form.map(t).join(' · ')}
                        <i aria-hidden="true"> · </i>
                        {t(x.fit.need)}
                      </span>
                    </span>
                    {x.status !== 'live' && <span className={'st st-' + x.status}>{t(STATUS[x.status])}</span>}
                    <span className="tile-go" aria-hidden="true">
                      <span>{lang === 'ko' ? '열기' : 'Open'}</span>
                      <i>→</i>
                    </span>
                  </Link>
                );
              };
              const main = WORKS.filter((x) => !PAST.includes(x.id));
              const lead = main.find((x) => x.id === FEATURED) ?? main[0];
              return (
                <>
                  <div className="tiles" id="tiles">
                    {tile(lead, true)}
                    {main.filter((x) => x !== lead).map((x) => tile(x))}
                  </div>
                  <div className="past" id="past">
                    <div className="past-h">
                      <h2>{lang === 'ko' ? '지난 실험' : 'Past experiments'}</h2>
                      <p>{lang === 'ko' ? 'Fettle로 합쳐졌어요. 예전 판은 그대로 열려요.' : 'Folded into Fettle. The earlier versions still open.'}</p>
                    </div>
                    <ul>
                      {WORKS.filter((x) => PAST.includes(x.id)).map((x) => {
                        const l = x.links.find((k) => k.main) ?? x.links[0];
                        return (
                          <li key={x.id} data-w={x.id}>
                            <Link className="past-w" to={href(workPath(x))}>
                              <span className="past-ic">
                                <WorkIcon work={x} />
                              </span>
                              <span className="past-tx">
                                <b>{t(x.name)}</b>
                                <span>{t(x.short)}</span>
                              </span>
                            </Link>
                            {l && (
                              <a className="past-b" href={outHref(l, lang)} target="_blank" rel="noopener">
                                {lang === 'ko' ? '예전 판 열기' : 'Open earlier version'}
                                <Arrow />
                              </a>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </>
              );
            })()}
          </div>
        </section>

        <section className="band" aria-labelledby="band-h">
          <div className="band-in">
            {lang === 'ko' ? (
              <h2 id="band-h">
                지금까지 작업 {KO[n] ?? n},
                <br />
                모든 단계가 기록으로 남아요
              </h2>
            ) : (
              <h2 id="band-h">
                {WORDS[n] ?? n} works so far.
                <br />
                Every step on the record.
              </h2>
            )}
            <div className="nums">
              <div>
                <Count to={n} />
                <span>{t(UI.works)}</span>
              </div>
              <div>
                <Count to={COUNTS.entries} />
                <span>{lang === 'ko' ? '쌓인 기록' : 'Log entries'}</span>
              </div>
              <div>
                <Count to={since} />
                <span>{lang === 'ko' ? '첫 기록 뒤 지난 날' : 'Days since the first log'}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="works" id="works" data-w={w.id} ref={sec}>
          <div className="wrap">
            <div className="sec-h">
              <div>
                <p className="eyebrow">{lang === 'ko' ? '작업 / 따라가기' : 'Works / Follow along'}</p>
                <h2>{lang === 'ko' ? '작업 고르고, 단계대로 따라가기' : 'Pick a work. Follow it step by step.'}</h2>
              </div>
              <p className="sub">
                {lang === 'ko'
                  ? '작업마다 실제로 쓰는 순서 그대로예요. 공개된 작업은 마지막 단계에서 실제 화면이 열려요.'
                  : 'Each work is laid out in the order it is actually used. The last step of a live one opens the real thing.'}
              </p>
            </div>
            <div
              className="wtabs"
              id="work-tabs"
              role="tablist"
              aria-label="Works"
              onKeyDown={(e) => {
                if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
                e.preventDefault();
                const i =
                  e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? SHOWN.length - 1
                      : (work + (e.key === 'ArrowRight' ? 1 : -1) + SHOWN.length) % SHOWN.length;
                setWork(i);
                e.currentTarget.querySelectorAll<HTMLElement>('.wt')[i]?.focus();
              }}
            >
              {SHOWN.map((x, i) => (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  className="wt"
                  data-w={x.id}
                  aria-selected={i === work}
                  tabIndex={i === work ? undefined : -1}
                  onClick={() => setWork(i)}
                >
                  <span className="wt-ic">
                    <WorkIcon work={x} />
                  </span>
                  <span className="wt-n">{t(x.name)}</span>
                </button>
              ))}
            </div>
            <div className="head" id="work-head">
              <div className="head-id">
                <span className="head-ic">
                  <WorkIcon work={w} />
                </span>
                <div>
                  <p className="head-meta">
                    <span className="no">No.{w.no}</span>
                    <span className={'st st-' + w.status}>{t(STATUS[w.status])}</span>
                  </p>
                  <h3 className="head-n">{t(w.name)}</h3>
                </div>
              </div>
              <p className="head-l">{t(w.line)}</p>
              <div className="head-links">
                {w.links.length ? (
                  w.links.map((l) => (
                    <a key={l.url} className={'btn ' + (l.main ? 'btn-w' : 'btn-line')} href={outHref(l, lang)} target="_blank" rel="noopener">
                      {t(l.label)}
                      <Arrow />
                    </a>
                  ))
                ) : (
                  <span className="head-note">{t(w.linkNote)}</span>
                )}
                <Link className="btn btn-line" to={href(workPath(w))}>
                  {t(UI.details)} →
                </Link>
              </div>
            </div>
            <Steps
              work={w}
              steps={w.steps}
              step={step}
              onStep={setStep}
              nextWork={SHOWN[(work + 1) % SHOWN.length]}
              onNextWork={() => setWork((work + 1) % SHOWN.length, true)}
            />
          </div>
        </section>

        <section className="tokens" id="play">
          <div className="wrap">
            <div className="tokens-box">
              <div>
                <p className="eyebrow">{lang === 'ko' ? '토큰' : 'Tokens'}</p>
                <h2>{lang === 'ko' ? '살아 있는 토큰' : 'Living tokens'}</h2>
                <p className="tokens-sub">
                  {lang === 'ko'
                    ? '다이얼을 돌리면 사이트 전체가 바로 바뀌어요. 나머지 다이얼은 토큰 패널에 있어요.'
                    : 'Turn a dial and the whole site changes at once. Every other dial is in the token panel.'}
                </p>
                <Suspense fallback={null}>
                  <PlayAside />
                </Suspense>
              </div>
              <Suspense fallback={<div className="play-wait" />}>
                <Playground />
              </Suspense>
            </div>
          </div>
        </section>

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
      </main>
      <HomeRedirect />
      <Footer />
    </>
  );
}
