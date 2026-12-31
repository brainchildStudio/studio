import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { Arrow, CopyButton, copyText, PastNote, WorkIcon } from '../components/bits.tsx';
import { Footer } from '../components/Footer.tsx';
import { Live } from '../components/Live.tsx';
import { PhoneShots, PhoneStart, WorkSwitch } from '../components/PhoneHead.tsx';
import { aimPan, Rich, Steps } from '../components/Steps.tsx';
import { SITE_NAME, WORKS, workBySlug, workPath } from '../content/index.ts';
import type { Block, L, Step, Work } from '../content/types.ts';
import { STATUS, UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { outHref } from '../lib/lang.ts';
import { host, usePage } from '../lib/page.ts';
import NotFound from './NotFound.tsx';
import '../styles/work.css';

type LiveBlock = Extract<Block, { t: 'live' }>;
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const KO = ['영', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'];

function SecHead({ k, h, sub }: { k: L; h: L; sub?: L }) {
  const { t } = useLang();
  return (
    <div className="sec-h">
      <div>
        <p className="eyebrow">{t(k)}</p>
        <h2>{t(h)}</h2>
      </div>
      {sub && <p className="sub">{t(sub)}</p>}
    </div>
  );
}

function Pan({ src, focus, children }: { src: string; focus: number | undefined; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => aimPan(ref.current, focus), [src, focus]);
  return (
    <div className="pan" ref={ref}>
      {children}
    </div>
  );
}

/* 써 보기: 공개 작업. 넓은 화면은 실제 사이트, 좁은 화면은 키운 캡처와 열기 */
function TryLive({ work, step, live }: { work: Work; step: Step; live: LiveBlock }) {
  const { t } = useLang();
  const [here, setHere] = useState(false);
  return (
    <div className="wrap">
      <SecHead k={UI.tryIt} h={step.title} sub={work.detail.trySub ?? step.body} />
      <Live url={live.url} poster={live.poster} w={live.w} h={live.h} embed={live.embed} />
      <div className={'mtry' + (here ? ' is-open' : '')}>
        <div className="mtry-bar">
          <span className="live-dot" />
          <span className="live-url">{host(live.url)}</span>
        </div>
        <div className="mtry-view">
          <Pan src={live.poster} focus={work.focus?.[live.poster]}>
            <img src={live.poster} width={live.w} height={live.h} alt="" />
          </Pan>
          {here && <iframe title={host(live.url)} referrerPolicy="no-referrer" src={live.url} />}
        </div>
        <p className="pan-hint">{t(UI.panHint)}</p>
        <div className="mtry-act">
          <a className="btn btn-w" href={live.url} target="_blank" rel="noopener">
            {t(UI.open)}
            <Arrow />
          </a>
          {work.detail.phoneFrame && live.embed !== false && (
            <button type="button" className="btn btn-line" onClick={() => setHere(!here)}>
              {t(here ? UI.shrink : UI.openHere)}
            </button>
          )}
        </div>
      </div>
      {step.note && <p className="try-note">{t(step.note)}</p>}
    </div>
  );
}

/* 써 보기 카드가 단계의 캡처와 같은 그림이면 큰 캡처를 되풀이하지 않고 열기 카드만 */
function TryOpen({ work, step, live }: { work: Work; step: Step; live: LiveBlock }) {
  const { t } = useLang();
  return (
    <div className="wrap">
      <div className="topen">
        <span className="live-dot" />
        <div className="topen-t">
          <h2>{t(step.title)}</h2>
          <p>{t(work.detail.trySub ?? step.body)}</p>
          <code>{host(live.url)}</code>
        </div>
        <a className="btn btn-w" href={live.url} target="_blank" rel="noopener">
          {t(UI.open)}
          <Arrow />
        </a>
      </div>
      {step.note && <p className="try-note">{t(step.note)}</p>}
    </div>
  );
}

function StatusRow({ work }: { work: Work }) {
  const { t } = useLang();
  return (
    <p className="status-row">
      <span className={'st st-' + work.status}>{t(STATUS[work.status])}</span>
      <span>{t(work.linkNote)}</span>
    </p>
  );
}

/* 써 보기 자리: 만드는 중인 작업은 캡처 묶음과 상태 */
function TryShots({ work }: { work: Work }) {
  const { t } = useLang();
  const list = useMemo(() => {
    const alts: Record<string, L> = {};
    for (const s of work.steps) for (const b of s.blocks) if (b.t === 'shot') alts[b.src] = b.alt;
    return (work.detail.shots ?? Object.keys(alts)).map((src) => ({
      src,
      alt: alts[src] ?? work.detail.shotAlt?.[src] ?? work.name
    }));
  }, [work]);
  const [on, setOn] = useState(0);
  const cur = list[on] ?? list[0];
  if (!cur) return null;
  return (
    <div className="wrap">
      <SecHead k={work.detail.tryK ?? UI.tryIt} h={work.detail.tryH ?? work.name} />
      <div className="gal">
        <figure className="gal-main">
          <Pan src={cur.src} focus={work.focus?.[cur.src]}>
            <img id="gal-img" src={cur.src} width="1440" height="900" alt={t(cur.alt)} />
          </Pan>
        </figure>
        <p className="pan-hint">{t(UI.panHint)}</p>
        <div className="gal-thumbs" role="group" aria-label="Screens">
          {list.map((s, i) => (
            <button key={s.src} type="button" className="gal-t" aria-label={t(s.alt) || `${t(UI.screen)} ${i + 1}`} aria-pressed={i === on} onClick={() => setOn(i)}>
              <img src={s.src} alt="" loading="lazy" />
              <span>0{i + 1}</span>
            </button>
          ))}
        </div>
      </div>
      <StatusRow work={work} />
    </div>
  );
}

/* 써 보기 자리: 화면 없는 개인 도구는 매일 도는 순서 */
function TryRuns({ work }: { work: Work }) {
  const { t } = useLang();
  const last = work.steps[work.steps.length - 1];
  return (
    <div className="wrap">
      <SecHead k={work.detail.tryK ?? UI.tryIt} h={work.detail.tryH ?? work.name} />
      <div className="run">
        <div className="run-bar">
          <span className="live-dot" />
          <span className="run-t">08:00</span>
          <span>{t(last.title)}</span>
        </div>
        <ol>
          {work.steps.map((s, i) => {
            const cmd = s.blocks.find((b) => b.t === 'copy');
            const out = s.blocks.find((b) => b.t === 'flow');
            if (!cmd || !out) return null;
            return (
              <li key={i}>
                <span className="run-n">0{i + 1}</span>
                <b>{t(s.tab)}</b>
                <code className={'run-c' + (cmd.text.en.startsWith('/') ? ' is-skill' : '')}>{cmd.text.en}</code>
                <span className="run-a" aria-hidden="true">
                  →
                </span>
                <code className="run-o">{t(out.out)}</code>
              </li>
            );
          })}
        </ol>
      </div>
      <StatusRow work={work} />
    </div>
  );
}

function Detail({ work }: { work: Work }) {
  const { lang, t, href } = useLang();
  const nav = useNavigate();
  const [params] = useSearchParams();
  usePage('work', work.name.en + ' | ' + SITE_NAME, { description: t(work.line), image: work.meta.og });

  /* 공개 작업의 마지막 「써 보기」 단계는 위쪽으로 올리므로 단계에서는 뺀다 */
  const { steps, tryStep, live, dup } = useMemo(() => {
    let tryStep: Step | undefined;
    let live: LiveBlock | undefined;
    const steps = work.steps.filter((s) => {
      const lv = s.blocks.find((b): b is LiveBlock => b.t === 'live');
      if (!lv) return true;
      tryStep = s;
      live = lv;
      return false;
    });
    const dup = !!live && live.embed === false && steps.some((s) => s.blocks.some((b) => b.t === 'shot' && b.src === live!.poster));
    return { steps, tryStep, live, dup };
  }, [work]);

  const [step, setStep] = useState(() =>
    Math.min(Math.max(0, (parseInt(params.get('s') ?? '', 10) || 1) - 1), steps.length - 1)
  );

  /* 작업별 파비콘. OG 와 설명은 빌드 때 프리렌더가 HTML 에 넣는다 */
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!icon) return;
    const before = { href: icon.href, type: icon.type };
    icon.type = work.meta.fav32svg ? 'image/svg+xml' : 'image/png';
    icon.href = work.meta.fav32svg ?? work.meta.fav32;
    return () => {
      icon.type = before.type;
      icon.href = before.href;
    };
  }, [work]);

  const mainLink = work.links.find((l) => l.main) ?? work.links[0];
  const i = WORKS.indexOf(work);
  const n = WORKS.length;
  const next = WORKS[(i + 1) % n];
  const prev = WORKS[(i - 1 + n) % n];
  const d = work.detail;
  const facts: [string | number, L][] = [
    [steps.length, { en: 'Steps to follow', ko: '따라갈 단계' }],
    [work.log[0]?.d ?? '', { en: 'Started', ko: '시작한 날' }]
  ];
  /* 레이더는 매일 새 호가 나오는데 이 기록은 작업 로그라, 날짜를 두면 멈춘 피드처럼 보인다 */
  if (work.id !== 'radar') facts.push([work.log[work.log.length - 1]?.d ?? '', { en: 'Last entry', ko: '최근 기록' }]);
  const days = [...new Set(work.log.map((l) => l.d))].reverse();

  const card = (o: Work, k: L, cls: string) => (
    <Link className={'pn-c ' + cls} data-w={o.id} to={href(workPath(o))}>
      <span className="pn-k">{t(k)}</span>
      <span className="pn-b">
        <span className="pn-ic">
          <WorkIcon work={o} />
        </span>
        <span className="pn-tx">
          <span className="pn-m">
            <span className="no">No.{o.no}</span>
            <span className={'st st-' + o.status}>{t(STATUS[o.status])}</span>
          </span>
          <b>{t(o.name)}</b>
          <span className="pn-l">{t(o.short)}</span>
        </span>
      </span>
    </Link>
  );

  return (
    <>
      <main id="page" data-w={work.id}>
        <section className="whead" id="w-head">
          <div className="wrap">
            <div className="crumb">
              <Link className="crumb-b" to={href('/#works')}>
                {lang === 'ko' ? '← 작업 전체' : '← All works'}
              </Link>
              <code className="crumb-u">brainchild.studio/works/{work.slug}</code>
              <nav className="pager" aria-label="Works">
                {WORKS.map((o) => (
                  <Link
                    key={o.id}
                    className="pg"
                    data-w={o.id}
                    to={href(workPath(o))}
                    aria-current={o === work ? 'page' : undefined}
                    aria-label={'No.' + o.no + ' ' + o.name.en}
                  >
                    <img src={o.meta.fav32} alt="" />
                  </Link>
                ))}
              </nav>
              <WorkSwitch work={work} />
            </div>
          </div>
          <PhoneShots work={work} />
          <div className="wrap">
            <div className="wh">
              <div className="wh-id">
                <span className="wh-ic">
                  <WorkIcon work={work} />
                </span>
                <div>
                  <p className="head-meta">
                    <span className="no">No.{work.no}</span>
                    <span className={'st st-' + work.status}>{t(STATUS[work.status])}</span>
                  </p>
                  <h1 className="wh-n">{t(work.name)}</h1>
                </div>
              </div>
              <div className="wh-lw">
                <p className="wh-l">{t(work.line)}</p>
                <p className="ph ph-sh">{t(work.short)}</p>
                <PastNote work={work} />
                {live && work.links.length > 0 && !dup && (
                  <a className="wh-jump only-wide" href="#try">
                    {live.embed === false ? (lang === 'ko' ? '화면 보기' : 'See the screen') : lang === 'ko' ? '여기서 써 보기' : 'Try it here'}
                    <span aria-hidden="true">↓</span>
                  </a>
                )}
              </div>
              <div className="wh-act">
                {work.links.length ? (
                  work.links.map((l) => (
                    <a key={l.url} className={'btn ' + (l.main ? 'btn-w' : 'btn-line')} href={outHref(l, lang)} target="_blank" rel="noopener">
                      {t(l.label)}
                      <Arrow />
                    </a>
                  ))
                ) : (
                  <a className="btn btn-line" href="#try">
                    {t(d.jump)}
                  </a>
                )}
                <QuickStart quick={work.quick} lang={lang} />
              </div>
            </div>
            <dl className="ph ph-fit">
              <div>
                <dt>{t(UI.form)}</dt>
                <dd>{work.fit.form.map(t).join(', ')}</dd>
              </div>
              <div>
                <dt>{t(UI.need)}</dt>
                <dd>
                  {t(work.fit.need)}
                  {work.fit.extra && <span>{t(work.fit.extra)}</span>}
                </dd>
              </div>
            </dl>
            <dl className="facts">
              {facts.map(([v, k]) => (
                <div key={k.en}>
                  <dt>{t(k)}</dt>
                  <dd className={String(v).length > 4 ? 'is-date' : undefined}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <PhoneStart work={work} hint={askHint(work.quick.ask[lang])} />

        <section className="about" id="w-about">
          <div className="wrap">
            <SecHead k={{ en: 'About', ko: '소개' }} h={{ en: 'What it does', ko: '하는 일' }} />
            <p className="ph ph-lead">{t(work.line)}</p>
            <div className="ab">
              {work.about.map((p) => (
                <p key={p.en}>{t(p)}</p>
              ))}
            </div>
            <ul className="feat">
              {work.features.map((f) => (
                <li key={f.title.en}>
                  <details>
                    <summary>
                      <b>{t(f.title)}</b>
                      <p>
                        <Rich text={t(f.body)} />
                      </p>
                    </summary>
                  </details>
                </li>
              ))}
            </ul>
            <dl className="ph ph-facts">
              {facts.map(([v, k]) => (
                <div key={k.en}>
                  <dt>{t(k)}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="try" id="try">
          <div id="w-try">
            {tryStep && live && dup ? (
              <TryOpen work={work} step={tryStep} live={live} />
            ) : tryStep && live ? (
              <TryLive work={work} step={tryStep} live={live} />
            ) : work.flow ? (
              <TryRuns work={work} />
            ) : (
              <TryShots work={work} />
            )}
          </div>
        </section>

        <section className="works" id="works">
          <div className="wrap">
            <div className="sec-h">
              <div>
                <p className="eyebrow">{lang === 'ko' ? '단계 따라가기' : 'Follow along'}</p>
                <h2 id="steps-h">
                  {lang === 'ko'
                    ? `쓰는 순서 그대로, ${KO[steps.length] ?? steps.length}단계예요`
                    : `The way it is used, in ${WORDS[steps.length] ?? steps.length} steps`}
                </h2>
              </div>
            </div>
            <Steps
              work={work}
              steps={steps}
              step={step}
              onStep={setStep}
              nextWork={next}
              onNextWork={() => nav(href(workPath(next)))}
              pan
            />
          </div>
        </section>

        {work.faq && work.faq.length > 0 && (
          <section className="faq" id="w-faq" aria-labelledby="faq-h">
            <div className="wrap">
              <div className="sec-h">
                <div>
                  <p className="eyebrow">{lang === 'ko' ? '묻기 전에' : 'Before you ask'}</p>
                  <h2 id="faq-h">{lang === 'ko' ? '자주 묻는 질문' : 'Questions'}</h2>
                </div>
              </div>
              <dl className="faq-l">
                {work.faq.map((f) => (
                  <div key={f.q.en}>
                    <dt>{t(f.q)}</dt>
                    <dd>
                      <Rich text={t(f.a)} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        <section className="pn-sec" id="w-next">
          <div className="wrap">
            <nav className="pn" aria-label="Previous and next work">
              {card(prev, { en: '← Previous work', ko: '← 이전 작업' }, 'is-prev')}
              {card(next, { en: 'Next work →', ko: '다음 작업 →' }, 'is-next')}
            </nav>
          </div>
        </section>

        <section className="wlog-sec" id="w-log">
          <div className="wrap">
            <details className="wlog-d">
              <summary>
                {lang === 'ko' ? `작업 기록 ${work.log.length}개` : `${work.log.length} log entries`}
              </summary>
              <ol className="wlog">
                {days.map((day) => (
                  <li key={day}>
                    <time dateTime={day}>{day}</time>
                    <ul>
                      {work.log
                        .filter((l) => l.d === day)
                        .reverse()
                        .map((l) => (
                          <li key={l.en}>{t(l)}</li>
                        ))}
                    </ul>
                  </li>
                ))}
              </ol>
              <Link className="log-more" to={href('/log')}>
                {lang === 'ko' ? '전체 로그 →' : 'Full log →'}
              </Link>
            </details>
          </div>
        </section>
      </main>
      {/* 폰: 첫 행동은 늘 아래에. 밖으로 나가는 곳이 없는 작업은 이 화면의 써 보기로 */}
      <div className="obar" data-w={work.id}>
        {mainLink ? (
          <a className="btn btn-w" href={outHref(mainLink, lang)} target="_blank" rel="noopener">
            {t(mainLink.label)}
            <Arrow />
          </a>
        ) : (
          <a className="btn btn-w" href="#try">
            {t(d.jump)}
          </a>
        )}
        <a className="btn btn-line" href="#start">
          {t(UI.start)}
        </a>
      </div>
      <Footer />
    </>
  );
}

/* 요청문 미리보기는 앞의 문서 주소를 빼고 할 일부터 보여 준다. 복사는 원문 그대로 */
const askHint = (ask: string) => ask.replace(/^Read \S+ and (\w)/, (_, c: string) => c.toUpperCase()).replace(/^\S+ (문서|피드)를 읽고,? /, '');

/* 머리 맨 위 빠른 시작: 한 줄 명령과 AI 요청문 복사 */
function QuickStart({ quick, lang }: { quick: Work['quick']; lang: 'en' | 'ko' }) {
  const ko = lang === 'ko';
  const ask = quick.ask[lang];
  const hint = askHint(ask);
  const [ok, setOk] = useState<'' | 'ok' | 'fail'>('');
  const [say, setSay] = useState('');
  const timer = useRef(0);
  const done = (msg: string) => {
    setSay(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSay(''), 2400);
  };
  return (
    <div className="quick">
      <div className="copy">
        <span className="copy-l">{ko ? '한 줄로 시작' : 'Start in one line'}</span>
        <code className="copy-t is-mono q-line">{quick.line}</code>
        <CopyButton className="copy-b" text={quick.line} onCopied={() => done(ko ? '명령을 복사했어요' : 'Command copied')} />
      </div>
      <button
        type="button"
        className={'q-ask' + (ok === 'ok' ? ' is-ok' : '')}
        onClick={() => {
          void copyText(ask).then((r) => {
            setOk(r ? 'ok' : 'fail');
            done(r ? (ko ? '에이전트 요청문을 복사했어요' : 'Agent prompt copied') : ko ? '복사하지 못했어요' : 'Copy failed');
            window.setTimeout(() => setOk(''), 1400);
          });
        }}
      >
        <span className="q-k">{ok === 'ok' ? (ko ? '복사 완료' : 'Copied') : ok === 'fail' ? (ko ? '복사 실패' : 'Copy failed') : ko ? 'AI 요청문 복사' : 'Copy the AI request'}</span>
        <span className="q-p">{hint}</span>
      </button>
      <span className="q-sr" role="status" aria-live="polite">
        {say}
      </span>
    </div>
  );
}

export default function WorkDetail() {
  const { slug } = useParams();
  const work = workBySlug(slug);
  if (!work) return <NotFound />;
  return <Detail key={work.id} work={work} />;
}
