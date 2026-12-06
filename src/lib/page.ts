import { useEffect, useLayoutEffect } from 'react';

/* 화면별 스타일은 html.pg-<이름> 아래에 묶여 있다. 화면이 뜰 때 그 이름을 <html> 에 건다 */
export function usePage(name: string, title: string) {
  useLayoutEffect(() => {
    const el = document.documentElement;
    el.classList.add('pg-' + name);
    return () => el.classList.remove('pg-' + name);
  }, [name]);
  useEffect(() => {
    document.title = title;
  }, [title]);
}

export const host = (u: string) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
export const pad = (n: number) => (n < 10 ? '0' : '') + n;
