import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Arrow, WorkIcon } from '../components/bits.tsx';
import { Footer } from '../components/Footer.tsx';
import { COUNTS, LOG, SITE_NAME, WORKS, workById, workPath } from '../content/index.ts';
import type { LogRow } from '../content/types.ts';
import { LOG_META } from '../content/meta.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { usePage } from '../lib/page.ts';
import '../styles/log.css';

const date = (s: string) => new Date(s + 'T00:00:00Z');
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 864e5);
const monday = (d: Date) => addDays(d, -((d.getUTCDay() + 6) % 7));
const topH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top')) || 78;

/* 그림이 실제로 떴을 때만 칸을 보인다. 안 뜨면 칸 자체가 없는 줄로 */
const shotOk = (e: { currentTarget: HTMLImageElement }) => {
  const i = e.currentTarget;
  if (i.naturalWidth) i.parentElement!.hidden = false;
};
const shotNo = (e: { currentTarget: HTMLImageElement }) => {
  e.currentTarget.parentElement!.hidden = true;
};
const shotRef = (i: HTMLImageElement | null) => {
  if (i && i.complete && i.naturalWidth) i.parentElement!.hidden = false;
};

export default function Log() {
  const { lang, t, href } = useLang();
  const [params, setParams] = useSearchParams();
  usePage('log', t(LOG_META.title) + ' | ' + SITE_NAME, { description: t(LOG_META.desc) });

  const w = workById(params.get('w'))?.id ?? 'all';
  const g = params.get('g') === 'week' ? 'week' : 'day';
  const bar = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLElement>(null);

  const set = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        if (value) p.set(key, value);
        else p.delete(key);
        return p;
      },
      { replace: true, preventScrollReset: true }
    );

  const fmt = (d: Date, opt: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', { ...opt, timeZone: 'UTC' }).format(d);
  const md = (d: Date) => fmt(d, { month: lang === 'ko' ? 'long' : 'short', day: 'numeric' });
  const nEntries = (n: number) => (lang === 'ko' ? n + '건' : n + (n === 1 ? ' entry' : ' entries'));
  const count = (id: string) => (id === 'all' ? LOG.length : LOG.filter((l) => l.w === id).length);

  /* 거르기 줄이 위에 붙었는지 (그림자 선 켜기) */
  useEffect(() => {
    const b = bar.current;
    const m = mark.current;
    if (!b || !m || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((en) => b.classList.toggle('is-stuck', !en[0].isIntersecting), {
      rootMargin: '-' + (topH() + 1) + 'px 0px 0px 0px'
    });
    io.observe(m);
    return () => io.disconnect();
  }, []);

  /* 고른 칩이 가려져 있으면 줄 안에서만 옮겨 보인다 */
  useEffect(() => {
    const on = bar.current?.querySelector<HTMLElement>('.fc[aria-pressed="true"]');
    const box = on?.parentElement;
    if (!on || !box || box.scrollWidth <= box.clientWidth) return;
    const b = box.getBoundingClientRect();
    const c = on.getBoundingClientRect();
    if (c.left >= b.left && c.right <= b.right) return;
    box.scrollTo({ left: Math.max(0, box.scrollLeft + c.left - b.left - 20), behavior: 'smooth' });
  }, [w]);

  /* 날짜별 기록 띠: 첫 기록부터 마지막 기록까지 하루 한 칸, 기록 하나가 한 조각 */
  const first = date(LOG[LOG.length - 1].d);
  const last = date(LOG[0].d);
  const days: Date[] = [];
  for (let d = first; d <= last; d = addDays(d, 1)) days.push(d);

  const shown = useMemo(() => LOG.filter((l) => w === 'all' || l.w === w), [w]);
  const groups = useMemo(() => {
    const out: { key: string; items: LogRow[] }[] = [];
    const by: Record<string, { key: string; items: LogRow[] }> = {};
    for (const l of shown) {
      const k = g === 'week' ? iso(monday(date(l.d))) : l.d;
      if (!by[k]) out.push((by[k] = { key: k, items: [] }));
      by[k].items.push(l);
    }
    return out;
  }, [shown, g]);

  const pickFilter = (id: string) => {
    const top = bar.current?.getBoundingClientRect().top ?? 0;
    set('w', id === 'all' ? null : id);
    /* 거르기 줄이 붙어 있는 동안에는 목록 맨 위로 올림 */
    if (top <= topH() + 1 && list.current) {
      window.scrollTo({ top: list.current.getBoundingClientRect().top + window.scrollY - topH() });
    }
  };

  const jump = (day: string) => {
    const el = [...document.querySelectorAll<HTMLElement>('.grp')].find((x) =>
      (x.dataset.days ?? '').split(' ').includes(day)
    );
    if (!el) return;
    const off = topH() + (bar.current?.offsetHeight ?? 0) + 12;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - off,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  };

  let prevMonth = -1;
  let n = 0;
  const firstD = LOG[LOG.length - 1].d;
  const cur = workById(w);

  return (
    <>
      <main id="top">
        <section className="wrap lead-in">
          <div>
            <p className="eyebrow">{t(UI.log)}</p>
            <h1>{lang === 'ko' ? '작업 로그' : 'Work log'}</h1>
            <p className="lead">
              {lang === 'ko'
                ? '작업이 바뀔 때마다 한 줄씩 남겨요. 최신 기록이 맨 위에 있어요.'
                : 'One line each time a work changes. Newest on top.'}
            </p>
            <div className="stats">
              <div>
                <b>{COUNTS.entries}</b>
                <span>{lang === 'ko' ? '기록' : 'Entries'}</span>
              </div>
              <div>
                <b>{COUNTS.works}</b>
                <span>{t(UI.works)}</span>
              </div>
              <div>
                <b>{COUNTS.days}</b>
                <span>{lang === 'ko' ? '기록한 날' : 'Days with entries'}</span>
              </div>
            </div>
            <a className="rss" href="/rss.xml">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="3.6" cy="12.4" r="1.6" fill="currentColor" />
                <path
                  d="M2.2 7.2a6.6 6.6 0 0 1 6.6 6.6M2.2 2.6A11.2 11.2 0 0 1 13.4 13.8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              <span>{lang === 'ko' ? 'RSS 구독' : 'Subscribe by RSS'}</span>
              <code>/rss.xml</code>
            </a>
          </div>
          <div className="strip">
            <p className="strip-h">
              <span>{lang === 'ko' ? '날짜별 기록' : 'Entries by day'}</span>
              <span>
                {md(first)} → {md(last)}
              </span>
            </p>
            <ol id="strip">
              {days.map((d) => {
                const key = iso(d);
                const items = LOG.filter((l) => l.d === key);
                const on = items.filter((l) => w === 'all' || l.w === w).length;
                const m = d.getUTCMonth();
                const mon = m !== prevMonth;
                prevMonth = m;
                const label = md(d) + ', ' + nEntries(on);
                const inner = (
                  <>
                    <span className="sd-stack">
                      {WORKS.flatMap((o) =>
                        items
                          .filter((l) => l.w === o.id)
                          .map((_, i) => (
                            <i key={o.id + i} data-w={o.id} data-n={t(o.name)} className={w !== 'all' && w !== o.id ? 'is-off' : undefined} />
                          ))
                      )}
                    </span>
                    <span className="sd-d">{d.getUTCDate()}</span>
                    {mon && <span className="sd-m">{fmt(d, { month: 'short' })}</span>}
                  </>
                );
                return (
                  <li key={key}>
                    {on ? (
                      <button type="button" className="sd" aria-label={label} title={label} onClick={() => jump(key)}>
                        {inner}
                      </button>
                    ) : (
                      <span className="sd is-empty" aria-hidden="true">
                        {inner}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <div id="bar-mark" ref={mark} aria-hidden="true" />
        <div className="bar" id="bar" ref={bar}>
          <div className="wrap" id="filters" role="group" aria-label={lang === 'ko' ? '작업별 거르기' : 'Filter by work'}>
            <button type="button" className="fc" aria-pressed={w === 'all'} onClick={() => pickFilter('all')}>
              <span className="fc-n">{lang === 'ko' ? '전체' : 'All'}</span>
              <span className="fc-c">{count('all')}</span>
            </button>
            {WORKS.map((o) => (
              <button key={o.id} type="button" className="fc" data-w={o.id} aria-label={t(o.name)} aria-pressed={w === o.id} onClick={() => pickFilter(o.id)}>
                <span className="fc-ic">
                  <WorkIcon work={o} />
                </span>
                <span className="fc-n">{t(o.name)}</span>
                <span className="fc-c">{count(o.id)}</span>
              </button>
            ))}
          </div>
        </div>

        <section className="list" id="list" ref={list}>
          <div className="wrap">
            <div className="lbar">
              <p className="result" aria-live="polite">
                {cur ? (
                  <>
                    <i data-w={cur.id} />
                    <b>{t(cur.name)}</b>
                    <span>
                      {lang === 'ko' ? `${LOG.length}건 중 ${shown.length}건` : `${shown.length} of ${LOG.length}`}
                    </span>
                  </>
                ) : (
                  <b>{nEntries(shown.length)}</b>
                )}
              </p>
              <div className="gsel">
                <span>{lang === 'ko' ? '묶음' : 'Group by'}</span>
                <div className="seg" role="group" aria-label="Group by">
                  <button type="button" aria-pressed={g === 'day'} onClick={() => set('g', null)}>
                    {lang === 'ko' ? '일' : 'Day'}
                  </button>
                  <button type="button" aria-pressed={g === 'week'} onClick={() => set('g', 'week')}>
                    {lang === 'ko' ? '주' : 'Week'}
                  </button>
                </div>
              </div>
            </div>
            <div id="groups">
              {groups.map((grp, gi) => {
                const d = date(grp.key);
                const big = g === 'week' ? md(d) + ' ~ ' + md(addDays(d, 6)) : md(d);
                const sub = g === 'week' ? String(d.getUTCFullYear()) : fmt(d, { weekday: 'long' });
                const ids = g === 'week' ? [...new Set(grp.items.map((l) => l.d))] : [grp.key];
                /* 날 묶음 사이가 사흘 넘게 비면 빈 날 수를 적음 */
                const next = groups[gi + 1];
                const gap = next && g === 'day' ? Math.round((d.getTime() - date(next.key).getTime()) / 864e5) - 1 : 0;
                return (
                  <div key={grp.key} style={{ display: 'contents' }}>
                    <section className="grp" data-days={ids.join(' ')} aria-labelledby={'g-' + grp.key}>
                      <header className="grp-h">
                        <div className="grp-s">
                          <h2 id={'g-' + grp.key}>{big}</h2>
                          <p className="grp-m">
                            <span>{sub}</span>
                            <b>{nEntries(grp.items.length)}</b>
                          </p>
                          {w === 'all' && (
                            <span className="mix" aria-hidden="true">
                              {WORKS.map((o) => {
                                const c = grp.items.filter((l) => l.w === o.id).length;
                                return c ? <i key={o.id} data-w={o.id} style={{ flexGrow: c }} /> : null;
                              })}
                            </span>
                          )}
                        </div>
                      </header>
                      <ol className="rows">
                        {grp.items.map((l) => {
                          const o = workById(l.w)!;
                          const i = Math.min(n++, 14);
                          return (
                            <li key={l.id} id={l.id} style={{ '--i': i } as React.CSSProperties}>
                              <Link
                                className={'row' + (l.img ? ' has-shot' : '') + (g === 'week' ? ' has-d' : '')}
                                data-w={o.id}
                                to={href(workPath(o))}
                              >
                                {g === 'week' && (
                                  <time className="r-d" dateTime={l.d}>
                                    {l.d.slice(5)}
                                  </time>
                                )}
                                <span className="r-w">
                                  <i />
                                  {t(o.name)}
                                </span>
                                <span className="r-t">{t(l)}</span>
                                {l.img && (
                                  <span className="r-shot" hidden>
                                    <img
                                      ref={shotRef}
                                      onLoad={shotOk}
                                      onError={shotNo}
                                      src={l.img}
                                      alt={t(o.name) + ' ' + (lang === 'ko' ? '화면' : 'Screen')}
                                      loading="lazy"
                                      decoding="async"
                                      width="96"
                                      height="60"
                                    />
                                  </span>
                                )}
                                <span className="r-go" aria-label={lang === 'ko' ? '작업 열기' : 'Open the work'}>
                                  <Arrow />
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ol>
                    </section>
                    {gap >= 3 && (
                      <p className="gap">
                        <span>{lang === 'ko' ? `기록 없는 ${gap}일` : `${gap} days without an entry`}</span>
                      </p>
                    )}
                  </div>
                );
              })}
              <p className="end">
                <i aria-hidden="true" />
                <span>{lang === 'ko' ? '첫 기록' : 'First entry'}</span>
                <time dateTime={firstD}>{firstD}</time>
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer rss />
    </>
  );
}
