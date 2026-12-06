import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { CopyButton } from '../components/bits.tsx';
import { Footer } from '../components/Footer.tsx';
import { DOCS, GROUPS, headings } from '../content/docs/index.ts';
import type { Doc } from '../content/docs/index.ts';
import { SITE_NAME } from '../content/index.ts';
import { useLang } from '../lib/i18n.tsx';
import { Markdown } from '../lib/md.tsx';
import { usePage } from '../lib/page.ts';
import { openPalette } from '../lib/palette.ts';
import NotFound from './NotFound.tsx';
import '../styles/docs.css';

const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

function Page({ doc, docs }: { doc: Doc; docs: Doc[] }) {
  const { lang, t, href } = useLang();
  usePage('docs', doc.title + ' | Docs | ' + SITE_NAME, { description: doc.summary });
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState('');
  const heads = useMemo(() => headings(doc.body), [doc]);
  const i = docs.indexOf(doc);
  const prev = docs[i - 1];
  const next = docs[i + 1];
  const group = GROUPS.find((g) => g.id === doc.group);
  const rawUrl = doc.path + (lang === 'ko' ? '.ko.md' : '.md');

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
            <nav className={'d-nav' + (open ? ' is-open' : '')} aria-label="Docs">
              {GROUPS.map((g) => {
                const list = docs.filter((d) => d.group === g.id);
                if (!list.length) return null;
                let sec = '';
                return (
                  <div className="d-g" key={g.id}>
                    <p className="d-g-h">{t(g.name)}</p>
                    {list.map((d) => {
                      const head = d.section && d.section !== sec ? <p className="d-sec">{d.section}</p> : null;
                      sec = d.section ?? '';
                      return (
                        <div key={d.path} style={{ display: 'contents' }}>
                          {head}
                          <Link
                            className={d.section ? 'is-sub' : undefined}
                            to={href(d.path)}
                            aria-current={d === doc ? 'page' : undefined}
                            onClick={() => setOpen(false)}
                          >
                            {d.nav}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </nav>
          </aside>

          <article className="d-main">
            <p className="d-crumb">
              <Link to={href('/docs')}>Docs</Link>
              <span aria-hidden="true">/</span>
              <span>{t(group?.name)}</span>
              {doc.section && (
                <>
                  <span aria-hidden="true">/</span>
                  <span>{doc.section}</span>
                </>
              )}
            </p>
            <h1>{doc.title}</h1>
            {doc.summary && <p className="d-sum">{doc.summary}</p>}
            <div className="d-body">
              <Markdown body={doc.body} href={href} embeds={EMBEDS} />
            </div>
            <div className="d-act">
              <CopyButton className="btn" text={doc.raw} label={{ en: 'Copy page as Markdown', ko: '마크다운으로 복사' }} />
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

export default function Docs() {
  const { group, slug } = useParams();
  const { lang } = useLang();
  const docs = DOCS[lang];
  const doc = group ? docs.find((d) => d.group === group && d.slug === slug) : docs[0];
  if (!doc) return <NotFound />;
  return <Page key={doc.path} doc={doc} docs={docs} />;
}
