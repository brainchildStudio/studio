/* 언어 정하기: 주소 ?lang > 저장된 값 > 영어. react 를 끌어오지 않아 node 스크립트와 테스트에서도 쓴다 */
import type { Lang } from '../content/types.ts';

export const LANG_KEY = 'studio-lang';

export function resolveLang(query: string | null, stored: string | null): Lang {
  if (query === 'ko' || query === 'en') return query;
  return stored === 'ko' ? 'ko' : 'en';
}

/* 주소에 분명히 적힌 언어. 그 밖의 값은 없는 것으로 본다 */
export function explicitLang(query: string | null): Lang | null {
  return query === 'ko' || query === 'en' ? query : null;
}

/* 안쪽 주소에 언어를 이어 준다. 영어는 주소를 건드리지 않는다 */
export function withLang(href: string, lang: Lang): string {
  if (lang !== 'ko' || !href.startsWith('/')) return href;
  const [rest, hash] = href.split('#');
  const [path, query] = rest.split('?');
  const p = new URLSearchParams(query ?? '');
  p.set('lang', 'ko');
  return path + '?' + p.toString() + (hash ? '#' + hash : '');
}

/* 바깥 서비스 주소. 한국어면 우리 서비스(*.brainchild.studio)에 ?lang=ko 를 붙이고, 언어별 주소가 있으면 그것을 쓴다 */
export function outHref(l: { url: string; urlKo?: string }, lang: Lang): string {
  if (lang !== 'ko') return l.url;
  if (l.urlKo) return l.urlKo;
  const u = new URL(l.url);
  if (!u.hostname.endsWith('.brainchild.studio') || /\.(xml|txt|json)$/.test(u.pathname)) return l.url;
  u.searchParams.set('lang', 'ko');
  return u.toString();
}
