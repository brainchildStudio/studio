import { useRef, useState } from 'react';
import type { L, WorkLite } from '../content/types.ts';
import { UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { useTokens } from '../tokens/useTokens.ts';

export function Arrow() {
  return (
    <svg className="arr" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M5 11L11 5M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function WorkIcon({ work }: { work: WorkLite }) {
  const { dials } = useTokens();
  const src = dials.theme === 'dark' && work.meta.iconDark ? work.meta.iconDark : work.meta.icon;
  return <img src={src} alt="" width="256" height="256" decoding="async" />;
}

/* 복사에 성공했는지 돌려준다 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    let done = false;
    try {
      done = document.execCommand('copy');
    } catch {
      /* 복사 불가 환경 */
    }
    ta.remove();
    return done;
  }
}

/* 누르면 잠깐 「복사 완료」 으로 바뀌는 버튼 */
export function CopyButton({
  text,
  className,
  onCopied,
  label
}: {
  text: string;
  className: string;
  onCopied?: () => void;
  label?: L;
}) {
  const { t } = useLang();
  const [ok, setOk] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef(0);
  return (
    <button
      type="button"
      className={className + (ok ? ' is-ok' : '')}
      onClick={() => {
        void copyText(text).then((done) => {
          setOk(done);
          setFailed(!done);
          if (done) onCopied?.();
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => {
            setOk(false);
            setFailed(false);
          }, 1400);
        });
      }}
    >
      {t(ok ? UI.copied : failed ? UI.copyFailed : (label ?? UI.copy))}
    </button>
  );
}

export function CopyBox({ label, text, mono }: { label: string; text: string; mono?: boolean }) {
  return (
    <div className="copy">
      <span className="copy-l">{label}</span>
      <code className={'copy-t' + (mono ? ' is-mono' : '')}>{text}</code>
      <CopyButton className="copy-b" text={text} />
    </div>
  );
}
