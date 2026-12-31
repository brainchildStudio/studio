import { lazy, Suspense, use, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router';
import { CopyButton, PastNote, WorkIcon } from '../components/bits.tsx';
import { Footer } from '../components/Footer.tsx';
import { docsByWork, workOfDoc } from '../content/docs/by-work.ts';
import { loadDoc, loadDocList } from '../content/docs/load.ts';
import { GROUPS, headings } from '../content/docs/parse.ts';
import type { Doc, DocMeta } from '../content/docs/parse.ts';
import { SITE_NAME, WORK_INDEX, workPath } from '../content/lite.ts';
import { DOCS_META } from '../content/meta.ts';
import { STATUS, UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { Markdown } from '../lib/md.tsx';
import { pad, usePage } from '../lib/page.ts';
import { openPalette } from '../lib/palette.ts';
import NotFound from './NotFound.tsx';
import '../styles/docs.css';

/* 목차에서 펼친 참고 묶음. 화면을 옮겨도 남는다 */
let openRefs = new Set<string>();

/* 같은 section 이 이어지는 문서를 한 묶음으로. 참고편은 그 작업의 본편 밑으로 모은다 */
function sections(list: DocMeta[]) {
  const out: { key: string; head?: string; main: DocMeta[]; ref: DocMeta[] }[] = [];
  for (const d of list) {
    const key = workOfDoc(d)?.slug ?? d.group;
    let sec = out.find((x) => x.key === key);
    if (!sec) {
      sec = { key, head: d.section, main: [], ref: [] };
      out.push(sec);
    }
    (d.ref ? sec.ref : sec.main).push(d);
  }
  return out;
}

const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

function Page({ doc, docs }: { doc: Doc; docs: DocMeta[] }) {
  const { lang, t, href } = useLang();
  usePage('docs', doc.title + ' | Docs | ' + SITE_NAME, { description: doc.summary, image: workOfDoc(doc)?.meta.og });
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState('');
  const heads = useMemo(() => headings(doc.body), [doc]);
  const i = docs.findIndex((d) => d.path === doc.path);
  const prev = docs[i - 1];
  const next = docs[i + 1];
  const group = GROUPS.find((g) => g.id === doc.group);
  const work = workOfDoc(doc);
  const rawUrl = doc.path + (lang === 'ko' ? '.ko.md' : '.md');
  /* 참고 묶음: 지금 읽는 문서가 그 안이면 펼친 채로 시작. 문서를 옮겨도 연 묶음은 그대로 */
  const [refOpen, setRefOpen] = useState(() => {
    const s = new Set(openRefs);
    if (doc.ref) s.add(workOfDoc(doc)?.slug ?? doc.group);
    return s;
  });
  const toggleRef = (key: string) => {
    const s = new Set(refOpen);
    if (s.has(key)) s.delete(key);
    else s.add(key);
    openRefs = s;
    setRefOpen(s);
  };
  const navLink = (d: DocMeta) => (
    <Link
      key={d.path}
      className={d.section ? 'is-sub' : undefined}
      to={href(d.path)}
      aria-current={d.path === doc.path ? 'page' : undefined}
      onClick={() => setOpen(false)}
    >
      {d.nav}
    </Link>
  );
  const askAi = { en: 'Copy for AI', ko: 'AI에게 복사' };

  /* 지금 읽는 제목을 오른쪽 목차에 표시 */
  useEffect(() => {
    setOn(heads[0]?.id ?? '');
    const els = heads.map((h) => document.getElementById(h.id)).filter((e): e is HTMLElement => !!e);
    if (!els.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (en) => {
        const hit = en.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setOn(hit.target.id);
      },
      { rootMargin: '-96px 0px -70% 0px' }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [heads]);

  return (
    <>
      <main id="top">
        <div className="wrap docs">
          <aside className="d-side">
            <button type="button" className="d-search" onClick={() => openPalette()}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span>{lang === 'ko' ? '문서 검색' : 'Search docs'}</span>
              <kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>
            <button type="button" className="d-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span>{lang === 'ko' ? '문서 목록' : 'All docs'}</span>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <nav className={'d-nav' + (open ? ' is-open' : '')} aria-label={t(UI.docs)}>
              {GROUPS.map((g) => {
                const list = docs.filter((d) => d.group === g.id);
                if (!list.length) return null;
                return (
                  <div className="d-g" key={g.id}>
                    <p className="d-g-h">{t(g.name)}</p>
                    {sections(list).map((sec) => (
                      <div key={sec.key} style={{ display: 'contents' }}>
                        {sec.head && <p className="d-sec">{sec.head}</p>}
                        {sec.main.map((d) => navLink(d))}
                        {sec.ref.length > 0 && (
                          <>
                            <button
                              type="button"
                              className="d-ref"
                              aria-expanded={refOpen.has(sec.key)}
                              aria-controls={'ref-' + sec.key}
                              onClick={() => toggleRef(sec.key)}
                            >
                              <span>{(lang === 'ko' ? '참고 ' : 'Reference ') + sec.ref.length}</span>
                              <svg viewBox="0 0 16 16" aria-hidden="true">
                                <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            </button>
                            <div id={'ref-' + sec.key} className="d-ref-l" hidden={!refOpen.has(sec.key)}>
                              {sec.ref.map((d) => navLink(d))}
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })}
            </nav>
          </aside>

          <article className="d-main">
            <div className="d-top">
              <p className="d-crumb">
                <Link to={href('/docs')}>{t(UI.docs)}</Link>
                <span aria-hidden="true">/</span>
                <span>{t(group?.name)}</span>
                {doc.section && (
                  <>
                    <span aria-hidden="true">/</span>
                    <span>{doc.section}</span>
                  </>
                )}
              </p>
              <CopyButton className="d-ai" text={doc.md} label={askAi} />
            </div>
            <h1>{doc.title}</h1>
            {doc.summary && <p className="d-sum">{doc.summary}</p>}
            {work && <PastNote work={work} />}
            <div className="d-body">
              <Markdown body={doc.body} href={href} embeds={EMBEDS} />
            </div>
            <div className="d-act">
              <CopyButton className="btn" text={doc.md} label={askAi} />
              <a className="btn" href={rawUrl} target="_blank" rel="noopener">
                {lang === 'ko' ? '마크다운 원본 보기' : 'View raw Markdown'}
              </a>
            </div>
            <nav className="d-pn" aria-label={lang === 'ko' ? '이전과 다음 문서' : 'Previous and next'}>
              {prev && (
                <Link className="is-prev" to={href(prev.path)}>
                  <span>{lang === 'ko' ? '← 이전' : '← Previous'}</span>
                  <b>{prev.title}</b>
                </Link>
              )}
              {next && (
                <Link className="is-next" to={href(next.path)}>
                  <span>{lang === 'ko' ? '다음 →' : 'Next →'}</span>
                  <b>{next.title}</b>
                </Link>
              )}
            </nav>
          </article>

          <aside className="d-toc" aria-label={lang === 'ko' ? '이 문서의 목차' : 'On this page'}>
            {heads.length > 0 && (
              <>
                <p>{lang === 'ko' ? '이 문서' : 'On this page'}</p>
                {heads.map((h) => (
                  <a key={h.id} href={'#' + h.id} className={(h.depth === 3 ? 'is-3' : '') + (on === h.id ? ' is-on' : '')}>
                    {h.text}
                  </a>
                ))}
              </>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}

const Layers = lazy(() => import('../tokens/ui/Layers.tsx').then((m) => ({ default: m.Layers })));
/* 문서 본문의 ::이름:: 자리에 들어가는 블록 */
const EMBEDS = {
  'living-tokens': (
    <Suspense fallback={null}>
      <Layers />
    </Suspense>
  )
};

/* /docs 첫 화면: 시작하기, 작업 카드, 나머지 묶음 */
function Index({ docs }: { docs: DocMeta[] }) {
  const { lang, t, href } = useLang();
  usePage('docs', t(DOCS_META.title) + ' | ' + SITE_NAME, { description: t(DOCS_META.desc) });
  const ko = lang === 'ko';
  const start = docs.filter((d) => d.group === 'start');
  const all = GROUPS.filter((g) => g.id !== 'start' && g.id !== 'works').map((g) => ({ g, list: docs.filter((d) => d.group === g.id) })).filter((x) => x.list.length);
  /* 한 편뿐인 묶음은 제목을 따로 세우지 않고 한 곳에 모은다 */
  const rest = all.filter((x) => x.list.length > 1);
  const more = all.filter((x) => x.list.length === 1).map((x) => ({ g: x.g, d: x.list[0] }));
  const row = (d: DocMeta) => (
    <li key={d.path}>
      <Link to={href(d.path)}>
        <b>{d.title}</b>
        {d.summary && <span>{d.summary}</span>}
      </Link>
    </li>
  );
  return (
    <>
      <main id="top">
        <div className="wrap di">
          <header className="di-head">
            <p className="di-eyebrow">Docs</p>
            <h1>{ko ? '읽거나, AI에게 넘기거나' : 'Read it, or hand it to your AI'}</h1>
            <p className="di-lead">
              {ko ? '문서 한 편이 마크다운 파일 하나예요. 여기서 읽거나, 복사해서 AI에게 그대로 전달해도 돼요.' : 'Every page is one Markdown file. Read it here, or copy it into your AI as it is.'}
            </p>
            <button type="button" className="d-search di-search" onClick={() => openPalette()}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span>{ko ? '문서 검색' : 'Search docs'}</span>
              <kbd>{mac ? '⌘K' : 'Ctrl K'}</kbd>
            </button>
            <p className="di-ai">
              <span>{ko ? 'AI용' : 'For AI'}</span>
              <a href="/llms.txt">llms.txt</a>
              <a href="/llms-full.txt">llms-full.txt</a>
            </p>
          </header>

          <section className="di-sec" aria-labelledby="di-fit">
            <h2 id="di-fit">{ko ? '한눈에 보기' : 'At a glance'}</h2>
            <div className="d-table di-fit" role="region" aria-labelledby="di-fit" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">{ko ? '작업' : 'Work'}</th>
                    <th scope="col">{ko ? '형태' : 'Form'}</th>
                    <th scope="col">{ko ? '필요한 것' : 'You need'}</th>
                    <th scope="col">{ko ? '선택 사항' : 'Optional'}</th>
                  </tr>
                </thead>
                <tbody>
                  {WORK_INDEX.map((w) => (
                    <tr key={w.id}>
                      <th scope="row">
                        <Link to={href(workPath(w))}>{t(w.name)}</Link>
                      </th>
                      <td>{w.fit.form.map((f) => t(f)).join(' · ')}</td>
                      <td>{t(w.fit.need)}</td>
                      <td>{w.fit.extra ? t(w.fit.extra) : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {start.length > 0 && (
            <section className="di-sec" aria-labelledby="di-start">
              <h2 id="di-start">{ko ? '시작하기' : 'Start here'}</h2>
              <ul className="di-start">
                {start.map((d, i) => (
                  <li key={d.path}>
                    <Link to={href(d.path)}>
                      <span className="di-start-n">{pad(i + 1)}</span>
                      <b>{d.title}</b>
                      {d.summary && <span className="di-start-s">{d.summary}</span>}
                      <svg className="di-start-a" viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="di-sec" aria-labelledby="di-works">
            <h2 id="di-works">{ko ? '작업' : 'Works'}</h2>
            <ul className="di-cards">
              {docsByWork(docs).map(({ work, main, ref }) => (
                <li key={work.id} className="di-card" data-w={work.id}>
                  <div className="di-card-h">
                    <span className="di-ic">
                      <WorkIcon work={work} />
                    </span>
                    <div>
                      <h3>{t(work.name)}</h3>
                      <span className={'di-st is-' + work.status}>{t(STATUS[work.status])}</span>
                    </div>
                  </div>
                  <p>{t(work.short)}</p>
                  <nav className="di-card-l" aria-label={t(work.name)}>
                    {main.map((d) => (
                      <Link key={d.path} to={href(d.path)}>
                        {d.nav}
                      </Link>
                    ))}
                    {ref.length > 0 && (
                      <Link className="is-ref" to={href(ref[0].path)}>
                        {(ko ? '참고 ' : 'Reference ') + ref.length}
                      </Link>
                    )}
                  </nav>
                  <Link className="di-card-w" to={href(workPath(work))} aria-label={t(work.name) + (ko ? ' 작업 화면' : ' work page')}>
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M5 11L11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="di-rest">
            {rest.map(({ g, list }) => (
              <section key={g.id} className="di-sec" aria-labelledby={'di-' + g.id}>
                <h2 id={'di-' + g.id}>
                  {t(g.name)} <small>{list.length}</small>
                </h2>
                <ul className="di-list">{list.map(row)}</ul>
              </section>
            ))}
          </div>
          {more.length > 0 && (
            <section className="di-sec di-more" aria-labelledby="di-more">
              <h2 id="di-more">{ko ? '더 보기' : 'More'}</h2>
              <ul className="di-list">
                {more.map(({ g, d }) => (
                  <li key={d.path}>
                    <Link to={href(d.path)}>
                      <em>{t(g.name)}</em>
                      <b>{d.title}</b>
                      {d.summary && <span>{d.summary}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function Docs() {
  const { group, slug } = useParams();
  const { lang } = useLang();
  const docs = use(loadDocList(lang));
  if (!group) return <Index docs={docs} />;
  const meta = docs.find((d) => d.group === group && d.slug === slug);
  if (!meta) return <NotFound />;
  return <Opened key={meta.path} meta={meta} docs={docs} />;
}

/* 문서 하나의 본문은 그 문서를 열 때만 읽는다 */
function Opened({ meta, docs }: { meta: DocMeta; docs: DocMeta[] }) {
  const { lang } = useLang();
  const doc = use(loadDoc(meta, lang));
  const { hash } = useLocation();
  /* 본문이 늦게 오므로, 언어를 바꿔 다시 받은 뒤에도 #위치로 돌아간다 */
  useLayoutEffect(() => {
    if (!hash) return;
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' });
  }, [doc, hash]);
  return <Page doc={doc} docs={docs} />;
}
