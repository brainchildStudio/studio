import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import type { L, Lang } from '../content/types.ts';
import { LANG_KEY, resolveLang, withLang } from './lang.ts';

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (o: L | undefined) => string;
  href: (path: string) => string;
}

const LangCtx = createContext<Ctx | null>(null);

function stored(): string | null {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [params, setParams] = useSearchParams();
  const lang = resolveLang(params.get('lang'), stored());

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(
    (l: Lang) => {
      try {
        localStorage.setItem(LANG_KEY, l);
      } catch {
        /* 저장이 막힌 환경에서는 주소만 바꾼다 */
      }
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (l === 'ko') p.set('lang', 'ko');
          else p.delete('lang');
          return p;
        },
        { replace: true, preventScrollReset: true }
      );
    },
    [setParams]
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
