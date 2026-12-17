import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router';
import { SITE_NAME } from '../content/lite.ts';
import { ATELIER_META } from '../content/meta.ts';
import { AT } from '../atelier/copy.ts';
import { writeEntry } from '../atelier/entry.ts';
import { atelierFailed, showAtelier, subscribeFailed } from '../atelier/host.ts';
import { useLang } from '../lib/i18n.tsx';
import { usePage } from '../lib/page.ts';
import { vt } from '../lib/vt.ts';
import '../styles/home.css';
import '../styles/atelier.css';

/* 공방(three.js). 장면은 host 가 한 번만 지어 두고, 이 화면은 보이고 숨기기만 한다 */
export default function Atelier() {
  const { lang, t, href } = useLang();
  const nav = useNavigate();
  usePage('home', t(ATELIER_META.title) + ' | ' + SITE_NAME, { description: t(ATELIER_META.desc) });
  const failed = useSyncExternalStore(subscribeFailed, atelierFailed, atelierFailed);

  /* 콜백은 늘 최신 값을 쓴다 */
  const cb = useRef({ nav, href });
  useEffect(() => {
    cb.current = { nav, href };
  });
  const langRef = useRef(lang);
  langRef.current = lang;

  useLayoutEffect(() => {
    return showAtelier(langRef.current, {
      onList: () => {
        writeEntry('list');
        cb.current.nav(cb.current.href('/'), { viewTransition: vt() });
      },
      onDetail: (p) => cb.current.nav(p, { viewTransition: vt() })
    });
  }, []);

  if (failed)
    return (
      <main className="at-fail" id="main">
        {/* 3D 를 못 여는 기기에는 공방 낮 그림으로 대신 보여 준다 */}
        <img className="at-fail-pic" src="/atelier/fallback.webp" alt="" width={684} height={560} decoding="async" />
        <p>{t(AT.failed)}</p>
        <button
          type="button"
          className="btn btn-solid"
          onClick={() => {
            writeEntry('list');
            nav(href('/'), { viewTransition: vt() });
          }}
        >
          {t(AT.toList)}
        </button>
      </main>
    );
  return null;
}
