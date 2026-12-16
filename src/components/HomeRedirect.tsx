import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { homeAction, readEntry } from '../atelier/entry.ts';
import { useLang } from '../lib/i18n.tsx';

/* 기본 홈은 공방: / 에 오면 공방으로 보낸다. 목록을 고른 적 있으면(또는 ?stay) 그대로 둔다.
   마운트 뒤에만 정하므로 프리렌더 HTML(목록)은 그대로 남는다 */
export function HomeRedirect() {
  const { href } = useLang();
  const nav = useNavigate();
  const { search } = useLocation();
  useEffect(() => {
    if (homeAction(readEntry(), search) === 'redirect') nav(href('/atelier'), { replace: true });
  }, []); // 처음 들어올 때 한 번만 본다
  return null;
}
