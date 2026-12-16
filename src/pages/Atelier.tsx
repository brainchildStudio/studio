import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { SITE_NAME } from '../content/lite.ts';
import { ATELIER_META } from '../content/meta.ts';
import { AT } from '../atelier/copy.ts';
import { buildContent } from '../atelier/content.ts';
import { readSeen, writeEntry, writeSeen } from '../atelier/entry.ts';
import type { Handle } from '../atelier/scene.ts';
import { useLang } from '../lib/i18n.tsx';
import { usePage } from '../lib/page.ts';
import '../styles/home.css';
import '../styles/atelier.css';

/* 공방(three.js). 장면 코드는 이 화면에서만 불러온다 */
export default function Atelier() {
  const { lang, t, href } = useLang();
  const nav = useNavigate();
  usePage('home', t(ATELIER_META.title) + ' | ' + SITE_NAME, { description: t(ATELIER_META.desc) });
  const box = useRef<HTMLDivElement>(null);
  const handle = useRef<Handle | null>(null);
  const [failed, setFailed] = useState(false);
  const content = useMemo(() => buildContent(lang), [lang]);

  /* 콜백은 늘 최신 값을 쓰되 장면은 다시 만들지 않는다 */
  const cb = useRef({ nav, href, content });
  useEffect(() => {
    cb.current = { nav, href, content };
  });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let dead = false;
    let h: Handle | null = null;
    const toList = () => {
      writeEntry('list');
      cb.current.nav(cb.current.href('/'));
    };
    import('../atelier/scene.ts').then(({ mount }) => {
      if (dead) return;
      h = mount(el, {
        content: cb.current.content,
        seenIntro: readSeen(),
        onSeen: writeSeen,
        onList: toList,
        onDetail: (p) => cb.current.nav(p),
        onFail: () => !dead && setFailed(true)
      });
      handle.current = h;
    }, () => !dead && setFailed(true));
    return () => {
      dead = true;
      h?.dispose();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    handle.current?.setContent(content);
  }, [content]);

  if (failed)
    return (
      <main className="at-fail">
        <p>{t(AT.failed)}</p>
        <button
          type="button"
          className="btn btn-solid"
          onClick={() => {
            writeEntry('list');
            nav(href('/'));
          }}
        >
          {t(AT.toList)}
        </button>
      </main>
    );
  return <main ref={box} className="atelier" id="main" />;
}
