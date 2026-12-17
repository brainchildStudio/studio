import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router';
import { SITE } from '../content/lite.ts';
import { useLang } from './i18n.tsx';

export interface PageMeta {
  description: string;
  /* 사이트 안 경로 (/og.png 꼴) */
  image?: string;
  noindex?: boolean;
}

const DEFAULT_IMAGE = '/og-atelier.png'; // 12-17 공방 OG. 메신저 캐시 때문에 그림이 바뀌면 이름도 바꾼다

function tag(selector: string, make: () => HTMLElement): HTMLElement {
  const found = document.head.querySelector<HTMLElement>(selector);
  if (found) return found;
  const el = make();
  document.head.appendChild(el);
  return el;
}
const meta = (key: 'name' | 'property', id: string, content: string) => {
  tag(`meta[${key}="${id}"]`, () => {
    const el = document.createElement('meta');
    el.setAttribute(key, id);
    return el;
  }).setAttribute('content', content);
};
const link = (rel: string, hreflang: string | null, href: string) => {
  tag(`link[rel="${rel}"]` + (hreflang ? `[hreflang="${hreflang}"]` : ''), () => {
    const el = document.createElement('link');
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    return el;
  }).setAttribute('href', href);
};

/* 화면별 스타일은 html.pg-<이름> 아래에 묶여 있다. 화면이 뜰 때 그 이름을 <html> 에 건다.
   head 의 제목, 설명, canonical, OG 는 빌드 때 프리렌더가 넣고, 화면 사이를 옮길 때는 여기서 같은 값으로 맞춘다 */
export function usePage(name: string, title: string, m: PageMeta) {
  const { lang } = useLang();
  const { pathname } = useLocation();
  const { description, image, noindex } = m;
  useLayoutEffect(() => {
    const el = document.documentElement;
    el.classList.add('pg-' + name);
    return () => el.classList.remove('pg-' + name);
  }, [name]);
  useEffect(() => {
    document.title = title;
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '';
    const en = SITE + (path || '/');
    const ko = en + '?lang=ko';
    const url = lang === 'ko' ? ko : en;
    const img = SITE + (image ?? DEFAULT_IMAGE);
    meta('name', 'description', description);
    meta('property', 'og:title', title);
    meta('property', 'og:description', description);
    meta('property', 'og:image', img);
    meta('name', 'twitter:title', title);
    meta('name', 'twitter:description', description);
    meta('name', 'twitter:image', img);
    document.head.querySelector('meta[name="robots"]')?.remove();
    if (noindex) {
      meta('name', 'robots', 'noindex');
      document.head.querySelectorAll('link[rel="canonical"],link[rel="alternate"][hreflang],meta[property="og:url"]').forEach((el) => el.remove());
      return;
    }
    meta('property', 'og:url', url);
    link('canonical', null, url);
    link('alternate', 'en', en);
    link('alternate', 'ko', ko);
    link('alternate', 'x-default', en);
  }, [title, description, image, noindex, lang, pathname]);
}

export const host = (u: string) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
export const pad = (n: number) => (n < 10 ? '0' : '') + n;
