import { useEffect, useRef } from 'react';
import type { Block, Step, Work } from '../content/types.ts';
import { STATUS, UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { pad } from '../lib/page.ts';
import { CopyBox } from './bits.tsx';
import { Live } from './Live.tsx';

/* 좁은 화면에서 키운 캡처의 처음 가로 위치 맞추기 */
export function aimPan(el: HTMLElement | null, focus: number | undefined) {
  if (!el || !window.matchMedia('(max-width: 899px)').matches) return;
  const img = el.querySelector('img');
  if (!img) return;
  const go = () => {
    el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) * (focus ?? 0.5));
  };
  if (img.complete) go();
  else img.addEventListener('load', go, { once: true });
}

/* 본문 속 명령어 조각(--옵션, pnpm 명령, 파일 이름, `백틱`)은 코드 모양으로 */
const CODE = /(`[^`]+`|--[a-z][\w-]*(?:\s<[^>\n]+>)?|\b(?:pnpm|npx|npm)\s+[\w:@./-]+|\b[\w-]+\.(?:md|css|json|zip)\b)/gi;
export function Rich({ text }: { text: string }) {
  const parts = text.split(CODE);
  return (
    <>
      {parts.map((x, i) =>
        i % 2 ? (
          <code key={i} className="ic">
            {x.replace(/^`|`$/g, '')}
          </code>
        ) : (
          x
        )
      )}
    </>
  );
}

function Shot({ b, work, pan }: { b: Extract<Block, { t: 'shot' }>; work: Work; pan: boolean }) {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (pan) aimPan(ref.current, work.focus?.[b.src]);
  }, [pan, b.src, work]);
  return (
    <>
      <figure className="shot" ref={ref} tabIndex={pan ? 0 : undefined}>
        <img src={b.src} width={b.w} height={b.h} alt={t(b.alt)} decoding="async" />
      </figure>
      {pan && <p className="pan-hint">{t(UI.panHint)}</p>}
    </>
  );
}

function BlockView({ b, work, pan }: { b: Block; work: Work; pan: boolean }) {
  const { t } = useLang();
  switch (b.t) {
    case 'shot':
      return <Shot b={b} work={work} pan={pan} />;
    case 'copy':
      return <CopyBox label={t(b.label)} text={t(b.text)} mono={b.mono} />;
    case 'live':
      return <Live url={b.url} poster={b.poster} w={b.w} h={b.h} embed={b.embed} phoneNote />;
    case 'rules':
      return (
        <div className="rules">
          <p className="rules-l">{t(b.label)}</p>
          <ol>
            {b.items.map(([code, text]) => (
              <li key={code}>
                <code>{code}</code>
                <span>{t(text)}</span>
              </li>
            ))}
          </ol>
        </div>
      );
    case 'flow':
      return (
        <div className="flow">
          <ol>
            {(work.flow ?? []).map((f, i) => (
              <li key={i} className={i === b.at ? 'is-on' : i < b.at ? 'is-done' : ''}>
                <span className="flow-n">{pad(i + 1)}</span>
                <b>{t(f.name)}</b>
                <span className="flow-s">{t(f.sub)}</span>
              </li>
            ))}
          </ol>
          <p className="flow-out">
            <span>{t(UI.out)}</span>
            <code>{t(b.out)}</code>
          </p>
        </div>
      );
    case 'status':
      return (
        <p className="status-row">
          <span className={'st st-' + b.kind}>{t(STATUS[b.kind])}</span>
          <span>{t(b.text)}</span>
        </p>
      );
  }
}

interface Props {
  work: Work;
  steps: Step[];
  step: number;
  onStep: (i: number) => void;
  nextWork: Work;
  onNextWork: () => void;
  /* 작업 상세: 캡처를 키워 옆으로 밀어 보게 함 */
  pan?: boolean;
}

/* 단계 따라하기: 단계 탭, 왼쪽 STEP 글, 오른쪽 해 보는 것, 이전/다음 */
export function Steps({ work, steps, step, onStep, nextWork, onNextWork, pan = false }: Props) {
  const { t } = useLang();
  const tabs = useRef<HTMLDivElement>(null);
  const s = steps[step];
  const last = step === steps.length - 1;
  const go = (i: number) => onStep(Math.max(0, Math.min(steps.length - 1, i)));

  useEffect(() => {
    const el = tabs.current;
    const act = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (el && act && el.scrollWidth > el.clientWidth) el.scrollLeft = act.offsetLeft - 16;
  }, [step, work]);

  return (
    <>
      <div
        className="stabs"
        ref={tabs}
        role="tablist"
        aria-label="Steps"
        style={{ '--n': steps.length } as React.CSSProperties}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          const n = Math.max(0, Math.min(steps.length - 1, step + (e.key === 'ArrowRight' ? 1 : -1)));
          onStep(n);
          tabs.current?.querySelectorAll<HTMLElement>('.stp')[n]?.focus();
        }}
      >
        {steps.map((x, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            className={'stp' + (i < step ? ' is-done' : '')}
            aria-selected={i === step}
            tabIndex={i === step ? undefined : -1}
            onClick={() => go(i)}
          >
            <span className="stp-n">{pad(i + 1)}</span>
            <span className="stp-t">{t(x.tab)}</span>
          </button>
        ))}
      </div>
      <div className="panel">
        <aside className="sp-side">
          <p className="sp-k">
            {t(UI.step)} {pad(step + 1)}
            <span> / {pad(steps.length)}</span>
          </p>
          <h4 className="sp-h">{t(s.title)}</h4>
          <p className="sp-b">
            <Rich text={t(s.body)} />
          </p>
          {s.chips && (
            <ul className="chips">
              {s.chips.map((c, i) => (
                <li key={i}>{t(c)}</li>
              ))}
            </ul>
          )}
          {s.note && <p className="sp-note">
              <Rich text={t(s.note)} />
            </p>}
        </aside>
        <div className="sp-main">
          {s.blocks.map((b, i) => (
            <BlockView key={work.id + step + '-' + i} b={b} work={work} pan={pan} />
          ))}
        </div>
      </div>
      <div className="snav">
        <button type="button" className="nav-p" disabled={step === 0} onClick={() => go(step - 1)}>
          ← {t(UI.prev)}
        </button>
        <span className="nav-c">
          {pad(step + 1)} / {pad(steps.length)}
        </span>
        {last ? (
          <button type="button" className="nav-n" onClick={onNextWork}>
            {t(UI.nextWork)}: {t(nextWork.name)} →
          </button>
        ) : (
          <button type="button" className="nav-n" onClick={() => go(step + 1)}>
            {t(UI.next)} →
          </button>
        )}
      </div>
    </>
  );
}
