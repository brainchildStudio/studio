import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { WORK_INDEX as WORKS, workPath } from '../content/lite.ts';
import { STATUS, UI } from '../content/ui.ts';
import type { WorkLite as Work } from '../content/types.ts';
import { useLang } from '../lib/i18n.tsx';
import { openPalette } from '../lib/palette.ts';
import { useTokens } from '../tokens/useTokens.ts';
import { WorkIcon } from './bits.tsx';
import { SWITCH } from '../atelier/copy.ts';
import { writeEntry } from '../atelier/entry.ts';
import { vt } from '../lib/vt.ts';

const mac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/* 공용 상단 바: 스크롤하면 떠 있는 알약으로 줄고, Works 메뉴에 작업과 미리보기, 좁은 폭에서는 버튼 하나로 접힘 */
export function TopBar() {
  const { lang, setLang, t, href } = useLang();
  const { panelOpen, setPanelOpen, isDefault, dials, set } = useTokens();
  const dark = dials.theme === 'dark';
  const loc = useLocation();
  const section = loc.pathname.split('/')[1] ?? '';
  const cur = section === 'works' ? WORKS.find((w) => workPath(w) === loc.pathname.replace(/\/$/, '')) : undefined;

  const [float, setFloat] = useState(false);
  const [open, setOpenState] = useState(false);
  const [shown, setShown] = useState<Work | null>(null);
  const [loaded, setLoaded] = useState<string[]>([]);
  const top = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const trig = useRef<HTMLAnchorElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const openRef = useRef(false);

  const wide = () => window.matchMedia('(min-width:900px)').matches;
  const show = useCallback((w: Work) => {
    setShown(w);
    setLoaded((l) => (l.includes(w.id) ? l : [...l, w.id]));
  }, []);
  const setOpen = useCallback(
    (v: boolean) => {
      window.clearTimeout(timer.current);
      if (openRef.current === v) return;
      openRef.current = v;
      setOpenState(v);
      if (v && wide()) show(shown ?? cur ?? WORKS[0]);
    },
    [cur, show, shown]
  );
  const later = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 180);
  };
  const mouse = (e: React.PointerEvent) => wide() && (!e.pointerType || e.pointerType === 'mouse');

  useEffect(() => {
    const onScroll = () => setFloat(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !openRef.current) return;
      const inside = top.current?.contains(document.activeElement);
      setOpen(false);
      if (inside) (wide() ? trig.current : burger.current)?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (openRef.current && !bar.current?.contains(e.target as Node)) setOpen(false);
    };
    const mq = window.matchMedia('(min-width:900px)');
    const onMq = () => setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    mq.addEventListener('change', onMq);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
      mq.removeEventListener('change', onMq);
    };
  }, [setOpen]);

  const items = () => Array.from(top.current?.querySelectorAll<HTMLAnchorElement>('.gn-it') ?? []);
  const worksHref = href('/#works');
  const toolsHref = href('/#tools');
  const page = (key: string) => (section === key ? ({ 'aria-current': 'page' } as const) : {});

  return (
    <header
      ref={top}
      className={'top' + (float || section === 'atelier' ? ' is-float' : '') + (section === 'atelier' ? ' at-lite' : '') + (open ? ' is-open' : '')}
      onBlur={(e) => {
        if (open && e.relatedTarget && !top.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <div className="top-bar" ref={bar}>
        <Link className="logo" to={href('/')} aria-label="BrainChild Studio">
          <i aria-hidden="true">
            {WORKS.map((w) => (
              <b key={w.id} data-w={w.id} />
            ))}
          </i>
          BrainChild <span>Studio</span>
        </Link>
        <nav className="nav" aria-label={t(UI.mainNav)}>
          <Link
            ref={trig}
            to={worksHref}
            aria-haspopup="true"
            aria-expanded={open}
            aria-controls="gn-menu"
            {...page('works')}
            onPointerEnter={(e) => mouse(e) && setOpen(true)}
            onPointerLeave={(e) => mouse(e) && later()}
            onClick={(e) => {
              /* 손가락·키보드: 첫 누름은 메뉴 열기, 열린 뒤에는 원래 링크 */
              if (!open) {
                e.preventDefault();
                setOpen(true);
              } else setOpen(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setOpen(true);
                items()[0]?.focus();
              }
            }}
          >
            {t(UI.works)}
          </Link>
          <Link to={href('/log')} {...page('log')} onPointerEnter={() => setOpen(false)}>
            {t(UI.log)}
          </Link>
          <Link to={href('/docs')} {...page('docs')} onPointerEnter={() => setOpen(false)}>
            {t(UI.docs)}
          </Link>
          <Link to={href('/about')} {...page('about')} onPointerEnter={() => setOpen(false)}>
            {t(UI.about)}
          </Link>
        </nav>
        <div className="gn-r">
          <Link
            className="mode-btn"
            to={href(section === 'atelier' ? '/' : '/atelier')}
            viewTransition={vt()}
            onClick={() => writeEntry(section === 'atelier' ? 'list' : 'atelier')}
          >
            {t(section === 'atelier' ? SWITCH.toList : SWITCH.toStudio)}
          </Link>
          <div className="lang" role="group" aria-label={t(UI.language)}>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
              EN
            </button>
            <button type="button" aria-pressed={lang === 'ko'} onClick={() => setLang('ko')}>
              KO
            </button>
          </div>
          <button type="button" className="sch-btn" aria-label={t(UI.search)} aria-haspopup="dialog" onClick={() => openPalette()}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <kbd aria-hidden="true">{mac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          <button type="button" className="th-btn" aria-label={t(dark ? UI.themeToLight : UI.themeToDark)} onClick={() => set({ theme: dark ? 'light' : 'dark' })}>
            {dark ? (
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="3.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M10 2v1.8M10 16.2V18M2 10h1.8M16.2 10H18M4.3 4.3l1.3 1.3M14.4 14.4l1.3 1.3M4.3 15.7l1.3-1.3M14.4 5.6l1.3-1.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M16.5 11.5A7 7 0 0 1 8.5 3.5a7 7 0 1 0 8 8z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <button
            type="button"
            className={'tk-btn' + (isDefault ? '' : ' is-set')}
            aria-expanded={panelOpen}
            aria-controls="token-panel"
            onClick={() => setPanelOpen(!panelOpen)}
          >
            <i aria-hidden="true" />
            {t(UI.tokens)}
          </button>
          <button
            ref={burger}
            type="button"
            className="gn-burger"
            aria-expanded={open}
            aria-controls="gn-menu"
            aria-label={t(UI.menu)}
            onClick={() => setOpen(!open)}
          />
        </div>

        <div
          className="gn-menu"
          id="gn-menu"
          onPointerEnter={(e) => mouse(e) && window.clearTimeout(timer.current)}
          onPointerLeave={(e) => mouse(e) && later()}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest('a')) setOpen(false);
          }}
          onKeyDown={(e) => {
            const list = items();
            const i = list.indexOf(document.activeElement as HTMLAnchorElement);
            if (i < 0 || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
            e.preventDefault();
            list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length].focus();
          }}
        >
          <div className="gn-col">
            <p className="gn-lb">{t(UI.works)}</p>
            {WORKS.map((w) => (
              <Link
                key={w.id}
                className={'gn-it' + (shown === w ? ' is-on' : '')}
                data-w={w.id}
                to={href(workPath(w))}
                aria-current={cur === w ? 'page' : undefined}
                onPointerOver={() => show(w)}
                onFocus={() => show(w)}
              >
                <span className="gn-ic">
                  <WorkIcon work={w} />
                </span>
                <span className="gn-tx">
                  <span className="gn-t">
                    <span className="gn-n">{t(w.name)}</span>
                    <span className="gn-no">No.{w.no}</span>
                    <span className="gn-st" data-st={w.status}>
                      {t(STATUS[w.status])}
                    </span>
                  </span>
                  <span className="gn-d">{t(w.short)}</span>
                </span>
              </Link>
            ))}
            <div className="gn-foot">
              <Link className="gn-all" to={worksHref}>
                <span>{t(UI.allWorks)}</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link className="gn-all" to={toolsHref}>
                <span>{t(UI.tools)}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="gn-tools">
              <div className="gn-lg" role="group" aria-label={t(UI.language)}>
                <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
                  EN
                </button>
                <button type="button" aria-pressed={lang === 'ko'} onClick={() => setLang('ko')}>
                  KO
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openPalette();
                }}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
                {t(UI.search)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setPanelOpen(!panelOpen);
                }}
              >
                <i aria-hidden="true" className={isDefault ? "" : "is-set"} />
                {t(UI.tokens)}
              </button>
            </div>
            <div className="gn-pages">
              <Link to={toolsHref}>
                <span>{t(UI.tools)}</span>
              </Link>
              <Link to={href('/log')} {...page('log')}>
                <span>{t(UI.log)}</span>
              </Link>
              <Link to={href('/docs')} {...page('docs')}>
                <span>{t(UI.docs)}</span>
              </Link>
              <Link to={href('/about')} {...page('about')}>
                <span>{t(UI.about)}</span>
              </Link>
            </div>
          </div>
          <Link
            className="gn-pv"
            aria-hidden="true"
            tabIndex={-1}
            data-w={shown?.id}
            to={href(shown ? workPath(shown) : '/')}
          >
            <span className="gn-pv-v">
              {WORKS.filter((w) => loaded.includes(w.id)).map((w) => (
                <img key={w.id} className={shown === w ? 'is-on' : ''} src={w.meta.og} alt="" decoding="async" />
              ))}
            </span>
            <span className="gn-pv-c">
              <b>{shown ? t(shown.name) : ''}</b>
              <span>{shown ? 'No.' + shown.no : ''}</span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
