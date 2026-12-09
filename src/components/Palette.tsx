import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { DOCS, GROUPS, plain } from '../content/docs/index.ts';
import { WORKS, workPath } from '../content/index.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import '../styles/palette.css';

export interface Cmd {
  id: string;
  kind: string;
  label: string;
  hint?: string;
  /* 검색에만 쓰는 글 */
  text?: string;
  run: () => void;
}

const MAX = 24;

/* 검색어 주변 글 한 줄 */
function snippet(text: string, q: string) {
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return '';
  const from = Math.max(0, i - 28);
  return (from > 0 ? '…' : '') + text.slice(from, i + q.length + 60).trim() + '…';
}

export default function Palette({ onClose, extra = [] }: { onClose: () => void; extra?: Cmd[] }) {
  const { lang, t, href } = useLang();
  const go = useNavigate();
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  const all = useMemo<Cmd[]>(() => {
    const page = lang === 'ko' ? '화면' : 'Page';
    const nav = (id: string, label: string, path: string, kind = page): Cmd => ({ id, kind, label, run: () => go(href(path)) });
    return [
      ...DOCS[lang].map((d) => ({
        id: d.path,
        kind: t(UI.docs),
        label: d.title,
        hint: (GROUPS.find((g) => g.id === d.group)?.name[lang] ?? '') + (d.section ? ' / ' + d.section : ''),
        text: d.summary + ' ' + plain(d.body),
        run: () => go(href(d.path))
      })),
      ...WORKS.map((w) => nav('w-' + w.id, t(w.name), workPath(w), t(UI.works))),
      nav('p-home', lang === 'ko' ? '첫 화면' : 'Home', '/'),
      nav('p-log', t(UI.log), '/log'),
      nav('p-docs', t(UI.docs), '/docs'),
      nav('p-about', t(UI.about), '/about'),
      ...extra
    ];
  }, [lang, t, href, go, extra]);

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return all.slice(0, MAX).map((c) => ({ c, sub: c.hint ?? '' }));
    const top: { c: Cmd; sub: string }[] = [];
    const rest: { c: Cmd; sub: string }[] = [];
    for (const c of all) {
      if ((c.label + ' ' + (c.hint ?? '')).toLowerCase().includes(s)) top.push({ c, sub: c.hint ?? '' });
      else if (c.text && c.text.toLowerCase().includes(s)) rest.push({ c, sub: snippet(c.text, s) });
    }
    return [...top, ...rest].slice(0, MAX);
  }, [all, q]);

  useEffect(() => setAt(0), [q]);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const run = (c: Cmd | undefined) => {
    if (!c) return;
    onClose();
    c.run();
  };

  return (
    <div className="pal" role="dialog" aria-modal="true" aria-label={lang === 'ko' ? '검색' : 'Search'} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pal-box">
        <div className="pal-in">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={lang === 'ko' ? '문서, 작업, 명령 검색' : 'Search docs, works, commands'}
            aria-label={lang === 'ko' ? '검색어' : 'Search'}
            role="combobox"
            aria-expanded="true"
            aria-controls="pal-list"
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setAt((i) => Math.min(hits.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setAt((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault();
                run(hits[at]?.c);
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
          />
          <button type="button" className="pal-x" onClick={onClose}>
            Esc
          </button>
        </div>
        <div className="pal-list" id="pal-list" role="listbox" ref={list}>
          {hits.length === 0 && <p className="pal-none">{lang === 'ko' ? '맞는 결과 없음' : 'No results'}</p>}
          {hits.map(({ c, sub }, i) => (
            <button
              type="button"
              role="option"
              aria-selected={i === at}
              key={c.id}
              className="pal-it"
              onMouseMove={() => setAt(i)}
              onClick={() => run(c)}
            >
              <span className="pal-k">{c.kind}</span>
              <span className="pal-t">
                <b>{c.label}</b>
                {sub && <small>{sub}</small>}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
