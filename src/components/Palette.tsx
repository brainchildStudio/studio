import { use, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { loadDocList, loadDocTexts } from '../content/docs/load.ts';
import { GROUPS } from '../content/docs/parse.ts';
import { WORK_INDEX, workPath } from '../content/lite.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { useTokenCmds } from './tokenCmds.ts';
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
const USE_KEY = 'studio.palette.use';

/* 명령을 얼마나 썼는지. 빈 검색어의 명령 줄을 많이 쓴 순으로 세운다 */
function readUse(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(USE_KEY) || '{}') as Record<string, number>;
  } catch {
    return {};
  }
}
function bumpUse(id: string) {
  try {
    const u = readUse();
    u[id] = (u[id] ?? 0) + 1;
    localStorage.setItem(USE_KEY, JSON.stringify(u));
  } catch {
    /* 저장이 막혀도 명령은 돈다 */
  }
}

type Hit = { c: Cmd; sub: string };
type Group = { id: string; title: string; items: { hit: Hit; i: number }[] };

const isCommand = (c: Cmd) => c.id.startsWith('tk-') || c.id === 'cmd-lang';
/* 쓴 적 없을 때의 순서: 테마, 언어, 토큰 패널 */
const CMD_ORDER = ['tk-theme', 'cmd-lang', 'tk-open'];

/* 검색어 주변 글 한 줄 */
function snippet(text: string, q: string) {
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return '';
  const from = Math.max(0, i - 28);
  return (from > 0 ? '…' : '') + text.slice(from, i + q.length + 60).trim() + '…';
}

export default function Palette({ onClose }: { onClose: () => void }) {
  const { lang, setLang, t, href } = useLang();
  const extra = useTokenCmds();
  const docs = use(loadDocList(lang));
  const texts = use(loadDocTexts(lang));
  const go = useNavigate();
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);

  const all = useMemo<Cmd[]>(() => {
    const page = lang === 'ko' ? '화면' : 'Page';
    const nav = (id: string, label: string, path: string, kind = page): Cmd => ({ id, kind, label, run: () => go(href(path)) });
    return [
      ...docs.map((d) => ({
        id: d.path,
        kind: t(UI.docs),
        label: d.title,
        hint: (GROUPS.find((g) => g.id === d.group)?.name[lang] ?? '') + (d.section ? ' / ' + d.section : ''),
        text: texts[d.path],
        run: () => go(href(d.path))
      })),
      ...WORK_INDEX.map((w) => nav('w-' + w.id, t(w.name), workPath(w), t(UI.works))),
      nav('p-home', lang === 'ko' ? '첫 화면' : 'Home', '/'),
      nav('p-samples', t(UI.samples), '/samples'),
      nav('p-log', t(UI.log), '/log'),
      nav('p-docs', t(UI.docs), '/docs'),
      nav('p-about', t(UI.about), '/about'),
      {
        id: 'cmd-lang',
        kind: extra[0]?.kind ?? (lang === 'ko' ? '명령' : 'Command'),
        label: lang === 'ko' ? '영어로 바꾸기' : 'Switch to Korean',
        run: () => setLang(lang === 'ko' ? 'en' : 'ko')
      },
      ...extra
    ];
  }, [lang, setLang, t, href, go, extra, docs, texts]);

  /* 빈 검색어: 작업 3, 명령 3(많이 쓴 순), 문서 3 */
  const groups = useMemo<Group[] | null>(() => {
    if (q.trim()) return null;
    const use = readUse();
    const rank = (c: Cmd) => (use[c.id] ?? 0) * 100 - (CMD_ORDER.indexOf(c.id) < 0 ? 50 : CMD_ORDER.indexOf(c.id));
    const sets: [string, string, Cmd[]][] = [
      ['works', t(UI.works), all.filter((c) => c.id.startsWith('w-')).slice(0, 3)],
      ['cmds', lang === 'ko' ? '명령' : 'Commands', all.filter(isCommand).sort((a, b) => rank(b) - rank(a)).slice(0, 3)],
      ['docs', t(UI.docs), all.filter((c) => !c.id.startsWith('w-') && !c.id.startsWith('p-') && !isCommand(c)).slice(0, 3)]
    ];
    let n = 0;
    return sets
      .filter(([, , cs]) => cs.length)
      .map(([id, title, cs]) => ({ id, title, items: cs.map((c) => ({ hit: { c, sub: c.hint ?? '' }, i: n++ })) }));
  }, [all, q, lang, t]);

  const hits = useMemo<Hit[]>(() => {
    const s = q.trim().toLowerCase();
    if (!s) return (groups ?? []).flatMap((g) => g.items.map((x) => x.hit));
    const top: Hit[] = [];
    const rest: Hit[] = [];
    for (const c of all) {
      if ((c.label + ' ' + (c.hint ?? '')).toLowerCase().includes(s)) top.push({ c, sub: c.hint ?? '' });
      else if (c.text && c.text.toLowerCase().includes(s)) rest.push({ c, sub: snippet(c.text, s) });
    }
    return [...top, ...rest].slice(0, MAX);
  }, [all, q, groups]);

  useEffect(() => setAt(0), [q]);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at]);
  /* 열기 전에 있던 자리를 첫 그리기 때 기억한다. effect 에서 읽으면 입력칸이 이미 포커스를 가져간 뒤다 */
  const [from] = useState(() => (typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null)));
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
      if (from && from !== document.body && from.isConnected) from.focus({ preventScroll: true });
    };
  }, [from]);

  /* 폰에서 화면 키보드가 올라오면 보이는 높이만큼만 상자를 잡는다. 입력칸은 위에 그대로 */
  useEffect(() => {
    const vv = window.visualViewport;
    const el = box.current;
    if (!vv || !el) return;
    const fit = () => el.style.setProperty('--pal-vh', vv.height + 'px');
    fit();
    vv.addEventListener('resize', fit);
    return () => vv.removeEventListener('resize', fit);
  }, []);

  const run = (c: Cmd | undefined) => {
    if (!c) return;
    if (isCommand(c)) bumpUse(c.id);
    onClose();
    c.run();
  };

  /* Esc 는 포커스가 어디 있든 대화상자 안에서 닫는다. 탭은 입력칸과 닫기 버튼 사이만 돈다 */
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === 'Tab') {
      const f = box.current?.querySelectorAll<HTMLElement>('input, .pal-x');
      if (!f || f.length === 0) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const row = ({ c, sub }: Hit, i: number, bare = false) => (
    <button
      type="button"
      role="option"
      id={'pal-o-' + i}
      tabIndex={-1}
      aria-selected={i === at}
      key={c.id}
      className={'pal-it' + (bare ? ' pal-it--bare' : '')}
      onMouseMove={() => setAt(i)}
      onClick={() => run(c)}
    >
      {!bare && <span className="pal-k">{c.kind}</span>}
      <span className="pal-t">
        <b>{c.label}</b>
        {sub && <small>{sub}</small>}
      </span>
    </button>
  );

  return (
    <div
      className="pal"
      role="dialog"
      aria-modal="true"
      aria-label={t(UI.search)}
      onKeyDown={onKeyDown}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="pal-box" ref={box}>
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
            aria-autocomplete="list"
            aria-activedescendant={hits[at] ? 'pal-o-' + at : undefined}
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
              }
            }}
          />
          <button type="button" className="pal-x" onClick={onClose}>
            Esc
          </button>
        </div>
        <p className="pal-sr" aria-live="polite">
          {hits.length === 0 ? t(UI.noResults) : t(UI.results).replace('{n}', String(hits.length))}
        </p>
        <div className="pal-list" id="pal-list" role="listbox" ref={list}>
          {hits.length === 0 && <p className="pal-none">{t(UI.noResults)}</p>}
          {groups
            ? groups.map((g) => (
                <div role="group" aria-labelledby={'pal-g-' + g.id} className="pal-g" key={g.id}>
                  <div className="pal-h" id={'pal-g-' + g.id}>
                    {g.title}
                  </div>
                  {g.items.map(({ hit, i }) => row(hit, i, true))}
                </div>
              ))
            : hits.map((hit, i) => row(hit, i))}
        </div>
      </div>
    </div>
  );
}
