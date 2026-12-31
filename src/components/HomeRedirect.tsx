import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { homeAction, readEntry } from '../atelier/entry.ts';
import { useLang } from '../lib/i18n.tsx';

/* 기본 홈은 공방: / 에 오면 공방으로 보낸다. 목록을 고른 적 있거나 ?stay, #자리 가 붙었으면 그대로 둔다.
   목록에 있는 채로 #자리 없는 / 로 옮겨도(로고) 다시 보므로 주소가 바뀔 때마다 정한다.
   마운트 뒤에만 정하므로 프리렌더 HTML(목록)은 그대로 남는다 */
export function HomeRedirect() {
  const { href } = useLang();
  const nav = useNavigate();
  const { search, hash } = useLocation();
  useEffect(() => {
    if (homeAction(readEntry(), search, hash) === 'redirect') nav(href('/atelier'), { replace: true });
  }, [search, hash]); // href 와 nav 는 그려질 때마다 새로 와서 넣지 않는다
  return null;
}
