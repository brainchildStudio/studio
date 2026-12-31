import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import type { L, Lang } from '../content/types.ts';
import { LANG_KEY, explicitLang, resolveLang, withLang } from './lang.ts';

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (o: L | undefined) => string;
  href: (path: string) => string;
}

const LangCtx = createContext<Ctx | null>(null);

export function stored(): string | null {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [params] = useSearchParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const lang = resolveLang(params.get('lang'), stored());
  const asked = explicitLang(params.get('lang'));

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  /* 주소에 적은 언어도 고른 언어로 남겨, 다음에 ?lang 없이 와도 이어진다 */
  useEffect(() => {
    if (!asked) return;
    try {
      localStorage.setItem(LANG_KEY, asked);
    } catch {
      /* 저장이 막힌 환경 */
    }
  }, [asked]);

  const setLang = useCallback(
    (l: Lang) => {
      try {
        localStorage.setItem(LANG_KEY, l);
      } catch {
        /* 저장이 막힌 환경에서는 주소만 바꾼다 */
      }
      /* #자리 는 그대로 두고 쿼리만 바꾼다. 공방은 라우터를 거치지 않고 #자리 를 바꾸므로 실제 주소에서 읽는다 */
      const p = new URLSearchParams(search);
      if (l === 'ko') p.set('lang', 'ko');
      else p.delete('lang');
      const q = p.toString();
      navigate({ search: q ? '?' + q : '', hash: window.location.hash }, { replace: true, preventScrollReset: true });
    },
    [navigate, search]
  );

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      t: (o) => (o ? (o[lang] ?? o.en) : ''),
      href: (path) => withLang(path, lang)
    }),
    [lang, setLang]
  );
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useLang(): Ctx {
  const c = useContext(LangCtx);
  if (!c) throw new Error('LangProvider 밖에서 useLang 을 불렀다');
  return c;
}
