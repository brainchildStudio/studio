import { useCallback, useEffect, useRef, useState } from 'react';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { host } from '../lib/page.ts';
import { Arrow } from './bits.tsx';

interface Props {
  url: string;
  poster: string;
  w: number;
  h: number;
  phoneNote?: boolean;
}

/* 실제 사이트 넣기: 넓은 화면에서만 iframe(1280 폭을 줄여 넣음), 좁으면 캡처와 열기 */
export function Live({ url, poster, w, h, phoneNote }: Props) {
  const { t } = useLang();
  const box = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(false);
  const [full, setFull] = useState(false);

  const fit = useCallback(() => {
    const view = box.current?.querySelector<HTMLElement>('.live-view');
    const fr = box.current?.querySelector('iframe');
    if (!view || !fr) return;
    const bw = view.clientWidth;
    const bh = view.clientHeight;
    const vw = Math.max(1280, bw);
    const sc = bw / vw;
    fr.style.width = vw + 'px';
    fr.style.height = Math.round(bh / sc) + 'px';
    fr.style.transform = 'scale(' + sc + ')';
  }, []);

  useEffect(() => {
    if (window.matchMedia('(min-width: 900px)').matches) setFrame(true);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [fit]);

  useEffect(() => {
    document.documentElement.classList.toggle('has-full', full);
    fit();
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFull(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('has-full');
    };
  }, [full, fit, frame]);

  return (
    <div ref={box} className={'live' + (frame ? ' is-frame' : '') + (full ? ' is-full' : '')}>
      <div className="live-bar">
        <span className="live-dot" />
        <span className="live-tag">{t(UI.liveTag)}</span>
        <span className="live-url">{host(url)}</span>
        <button type="button" className="live-x" onClick={() => setFull(!full)}>
          {t(full ? UI.shrink : UI.expand)}
        </button>
        <a className="live-o" href={url} target="_blank" rel="noopener">
          {t(UI.open)}
          <Arrow />
        </a>
      </div>
      <div className="live-view">
        <img className="live-poster" src={poster} width={w} height={h} alt="" />
        <iframe title={host(url)} loading="lazy" referrerPolicy="no-referrer" src={frame ? url : undefined} />
      </div>
      {phoneNote && <p className="live-phone">{t(UI.phone)}</p>}
    </div>
  );
}
