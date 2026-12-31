/* 작업 상세의 폰 화면(899px 이하)에서만 보이는 조각. 넓은 화면에서는 work.css 의 .ph 가 숨긴다 */
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Link } from 'react-router';
import { WORKS, workPath } from '../content/index.ts';
import type { Work } from '../content/types.ts';
import { STATUS, UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { outHref } from '../lib/lang.ts';
import { host } from '../lib/page.ts';
import { Arrow, CopyButton, WorkIcon } from './bits.tsx';
import { phoneShots, RATIO } from './phone-shots.ts';

/* 목록에서 다른 작업을 고르면 화면이 새로 그려져 초점이 사라진다. 새 화면의 목록 버튼이 이어받는다 */
let moved = false;

/* 다른 작업으로 바꾸는 목록 */
export function WorkSwitch({ work }: { work: Work }) {
  const { t, href } = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!moved) return;
    moved = false;
    btn.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!open) return;
    /* 넓은 화면에서는 이 목록이 숨으므로 닫아 둔다 */
    const wide = window.matchMedia('(min-width: 900px)');
    const shut = () => setOpen(false);
    wide.addEventListener('change', shut);
    const out = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      btn.current?.focus();
    };
    document.addEventListener('pointerdown', out);
    document.addEventListener('focusin', out);
    document.addEventListener('keydown', esc);
    return () => {
      wide.removeEventListener('change', shut);
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('focusin', out);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  const pick = (e: MouseEvent, o: Work) => {
    /* 새 탭으로 여는 누름은 이 화면이 그대로 남는다 */
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    setOpen(false);
    if (o === work) btn.current?.focus();
    else moved = true;
  };
  return (
    <div className="ph ph-sw" ref={box}>
      <button type="button" ref={btn} aria-expanded={open} aria-controls="ph-menu" onClick={() => setOpen(!open)}>
        {t(UI.otherWorks)}
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <nav id="ph-menu" className="ph-menu" aria-label={t(UI.otherWorks)} hidden={!open}>
        {WORKS.map((o) => (
          <Link key={o.id} to={href(workPath(o))} aria-current={o === work ? 'page' : undefined} onClick={(e) => pick(e, o)}>
            <WorkIcon work={o} />
            {t(o.name)}
            {(o === work || o.status === 'past') && <span>{t(o === work ? UI.viewing : STATUS.past)}</span>}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/* 옆으로 넘겨 보는 화면 캡처. 그림마다 중요한 자리만 크게 보인다 */
export function PhoneShots({ work }: { work: Work }) {
  const { t } = useLang();
  const list = useMemo(() => phoneShots(work), [work]);
  const row = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  /* 가려는 장. 넘어가는 중에 화살표를 또 눌러도 여기서 더하고 뺀다 */
  const aim = useRef(0);
  const rest = useRef(0);
  const cur = list[on];
  const go = (i: number) => {
    const el = row.current;
    const n = Math.max(0, Math.min(list.length - 1, i));
    const to = el?.children[n] as HTMLElement | undefined;
    if (!el || !to) return;
    aim.current = n;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: to.offsetLeft, behavior: calm ? 'auto' : 'smooth' });
  };
  return (
    <div className="ph ph-shots">
      <div
        className="ph-row"
        ref={row}
        role="group"
        aria-label={t(UI.captures)}
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          const w = (el.firstElementChild as HTMLElement).offsetWidth;
          /* 넓은 폰은 여러 장이 같이 보여 마지막 장이 왼쪽 끝까지 오지 못한다 */
          const end = el.scrollLeft > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
          const n = end ? list.length - 1 : Math.min(list.length - 1, Math.round(el.scrollLeft / w));
          setOn(n);
          /* 멈춘 뒤에는 손가락으로 넘긴 자리와 맞춘다 */
          window.clearTimeout(rest.current);
          rest.current = window.setTimeout(() => (aim.current = n), 150);
        }}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          go(aim.current + (e.key === 'ArrowRight' ? 1 : -1));
        }}
      >
        {list.map((s) => {
          const [x, y, w] = s.crop;
          return (
            <div className="ph-shot" key={s.src}>
              <img
                src={s.src}
                width={s.w}
                height={s.h}
                alt={t(s.alt)}
                loading="lazy"
                decoding="async"
                style={{ width: `${(s.w / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${((-y * RATIO) / w) * 100}%` }}
              />
            </div>
          );
        })}
      </div>
      {/* 키보드는 그림 줄에서 좌우 화살표로 넘긴다 */}
      <div className="ph-seg">
        {list.map((s, i) => (
          <button key={s.src} type="button" tabIndex={-1} aria-label={`${i + 1} / ${list.length} ${t(s.name)}`} aria-current={i === on || undefined} onClick={() => go(i)} />
        ))}
      </div>
      <p className="ph-cap">
        <b>{t(cur.name)}</b>
        <span>{t(cur.cap)}</span>
        <span className="ph-n">
          {on + 1} / {list.length}
        </span>
      </p>
    </div>
  );
}

/* 링크 줄 오른쪽 글: 소스는 GitHub, 이름이 이미 GitHub 나 npm 이면 그 안의 이름, 나머지는 주소 */
function tail(label: string, url: string): string {
  const { hostname, pathname } = new URL(url);
  if (hostname === 'github.com') return label === 'GitHub' ? pathname.slice(1) : 'GitHub';
  if (hostname.endsWith('npmjs.com')) return pathname.replace('/package/', '');
  return hostname;
}

/* 시작 방법: 한 줄 명령, AI 요청문, 고정 버튼에 없는 나머지 링크 */
export function PhoneStart({ work, hint }: { work: Work; hint: string }) {
  const { lang, t } = useLang();
  /* 첫 행동은 아래 고정 버튼에 있다 */
  const main = work.links.find((l) => l.main) ?? work.links[0];
  const rest = work.links.filter((l) => l !== main);
  return (
    <section className="ph ph-start" id="start" aria-labelledby="start-h">
      <div className="wrap">
        <h2 id="start-h">{t(UI.start)}</h2>
        <ul>
          <li>
            <div>
              <b>{t(UI.oneLine)}</b>
              <code>{host(work.quick.line)}</code>
            </div>
            <CopyButton className="copy-b" text={work.quick.line} name={UI.oneLine} />
          </li>
          <li>
            <div>
              <b>{t(UI.aiAsk)}</b>
              <p>{hint}</p>
            </div>
            <CopyButton className="copy-b" text={work.quick.ask[lang]} name={UI.aiAsk} />
          </li>
          {rest.map((l) => (
            <li key={l.url} className="is-link">
              <a href={outHref(l, lang)} target="_blank" rel="noopener">
                <b>{t(l.label)}</b>
                <span>{tail(l.label.en, outHref(l, lang))}</span>
                <Arrow />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
