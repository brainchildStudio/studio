import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { DOOR } from '../atelier/copy.ts';
import { homeAction, readEntry, writeEntry } from '../atelier/entry.ts';
import { useLang } from '../lib/i18n.tsx';
import { vt } from '../lib/vt.ts';
import '../styles/entry.css';

/* 첫 방문 두 문 덮개와 기억한 입구로 보내기. 마운트 뒤에만 정하므로 프리렌더 HTML 에는 나오지 않는다 */
export function EntryGate() {
  const { t, href } = useLang();
  const nav = useNavigate();
  const { search } = useLocation();
  const [open, setOpen] = useState(false);
  const first = useRef<HTMLButtonElement>(null); // 공방 쪽 버튼에 첫 포커스

  useEffect(() => {
    const a = homeAction(readEntry(), search);
    if (a === 'redirect') nav(href('/atelier'), { replace: true });
    else if (a === 'door') setOpen(true);
  }, []); // 처음 들어올 때 한 번만 본다

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    first.current?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', key);
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="door" role="dialog" aria-modal="true" aria-labelledby="door-t">
      <div className="door-box">
        <h2 id="door-t">{t(DOOR.title)}</h2>
        <div className="door-row">
          <button
            type="button"
            className="door-btn"
            onClick={() => {
              writeEntry('list');
              setOpen(false);
            }}
          >
            <b>{t(DOOR.list)}</b>
            <span>{t(DOOR.listSub)}</span>
          </button>
          <button
            ref={first}
            type="button"
            className="door-btn primary"
            onClick={() => {
              writeEntry('atelier');
              setOpen(false);
              nav(href('/atelier'), { viewTransition: vt() });
            }}
          >
            <b>{t(DOOR.studio)}</b>
            <span>{t(DOOR.studioSub)}</span>
          </button>
        </div>
        <p className="door-later">{t(DOOR.later)}</p>
      </div>
    </div>
  );
}
