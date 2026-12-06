// 첫 화면 토큰 칸과 토큰 패널이 함께 쓰는 컨트롤. 상태는 전부 useTokens() 하나라 어디서 돌려도 :root 가 바뀐다.
import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { ACCENT_STEPS, PAIRINGS, PAIRING_META, activePresetOf } from "../engine.ts";
import { EXPORTS } from "../export.ts";
import { loadPairing } from "../fonts.ts";
import { useTokens } from "../useTokens.ts";
import { download } from "./download.ts";
import { useLang } from "./useT.ts";

/* 지금 입은 것의 이름: 기본, 프리셋, 사용자 지정 */
export function useSource() {
  const { dials, isDefault } = useTokens();
  const { t } = useLang();
  const preset = activePresetOf(dials);
  return isDefault ? t.panel.source : preset ? t.panel.preset(preset.name) : t.panel.custom;
}

export function Segmented<T extends string>({ label, value, options, onChange, labels }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void; labels: Record<string, string> }) {
  const name = useId();
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <label key={o} className="seg__item" data-on={o === value || undefined}>
          <input type="radio" name={name} value={o} checked={o === value} onChange={() => onChange(o)} />
          <span>{labels[o] ?? o}</span>
        </label>
      ))}
    </div>
  );
}

type SliderProps = { label: string; value: number; min: number; max: number; step: number; valueText?: string; track?: string; onChange: (v: number) => void };

/* 네이티브 range. 채운 길이는 --p 로 그린다. track 을 주면 그 그림이 길 전체를 덮는다(색조) */
export function Slider({ label, value, min, max, step, valueText, track, onChange }: SliderProps) {
  const style = { "--p": `${((value - min) / (max - min)) * 100}%`, ...(track ? { "--track": track } : null) } as CSSProperties;
  return (
    <input
      className={"range" + (track ? " range--paint" : "")}
      type="range"
      aria-label={label}
      aria-valuetext={valueText}
      min={min}
      max={max}
      step={step}
      value={value}
      style={style}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

/* 강조색 11단계 */
export function AccentScale() {
  const { tokens } = useTokens();
  return (
    <div className="scale" aria-hidden="true">
      {tokens.accent.map((hex, i) => (
        <span key={ACCENT_STEPS[i]} className="scale__step" style={{ background: hex }} title={`accent.${ACCENT_STEPS[i]} ${hex}`} />
      ))}
    </div>
  );
}

// ---------- 강조색 링 ----------

const RING = `conic-gradient(${Array.from({ length: 13 }, (_, i) => `oklch(0.72 0.17 ${i * 30}) ${i * 30}deg`).join(", ")})`;
export const HUE_TRACK = `linear-gradient(90deg, ${Array.from({ length: 13 }, (_, i) => `oklch(0.72 0.17 ${i * 30})`).join(", ")})`;
const DEFAULT_HUE = 264;

// 요소 중심에서 포인터까지의 각도. 12시가 0, 시계 방향이 +
function pointerAngle(e: PointerEvent<Element>, el: Element) {
  const r = el.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

// 방향키·Home/End·Backspace 를 값으로
function keyStep(key: string, shift: boolean, value: number, min: number, max: number, def: number): number | null {
  const mult = shift ? 10 : 1;
  switch (key) {
    case "ArrowRight":
    case "ArrowUp":
      return value + mult;
    case "ArrowLeft":
    case "ArrowDown":
      return value - mult;
    case "PageUp":
      return value + 10;
    case "PageDown":
      return value - 10;
    case "Home":
      return min;
    case "End":
      return max;
    case "Backspace":
    case "Delete":
      return def;
    default:
      return null;
  }
}

export function HueRing() {
  const { dials, tokens, set } = useTokens();
  const { t } = useLang();
  const H = t.dials.hue;
  const active = useRef(false);
  const point = (e: PointerEvent<HTMLElement>) => {
    const h = Math.round((pointerAngle(e, e.currentTarget) + 360) % 360);
    if (h !== dials.hue) set({ hue: h });
  };
  return (
    <div
      className="ring"
      role="slider"
      tabIndex={0}
      aria-label={H.label}
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={dials.hue}
      aria-valuetext={H.deg(dials.hue)}
      onKeyDown={(e) => {
        const next = keyStep(e.key, e.shiftKey, dials.hue, 0, 360, DEFAULT_HUE);
        if (next === null) return;
        e.preventDefault();
        // 색조는 원이라 끝에서 반대편으로 넘어간다. Home/End 만 0·360 에 멈춘다
        set({ hue: e.key === "Home" || e.key === "End" ? next : ((next % 360) + 360) % 360 });
      }}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // 캡처가 안 되는 합성 포인터도 드래그는 계속한다
        }
        active.current = true;
        e.currentTarget.focus({ preventScroll: true });
        point(e);
      }}
      onPointerMove={(e) => {
        if (active.current) point(e);
      }}
      onPointerUp={() => (active.current = false)}
      onPointerCancel={() => (active.current = false)}
    >
      <span className="ring__band" style={{ background: RING }} aria-hidden="true" />
      <span className="ring__arm" style={{ transform: `rotate(${dials.hue}deg)` }} aria-hidden="true">
        <i style={{ background: `oklch(0.72 0.17 ${dials.hue})` }} />
      </span>
      <span className="ring__core" data-token="accent.default accent.on" aria-hidden="true">
        <b>{dials.hue}°</b>
        <span>{tokens.semantic.accent.default}</span>
      </span>
    </div>
  );
}

// ---------- 글꼴 쌍 ----------

/* preload 가 켜지면 견본 글자가 제 글꼴로 보이게 여섯 쌍을 미리 받는다 */
export function Pairs({ label, row, preload }: { label: string; row?: boolean; preload: boolean }) {
  const { dials, set } = useTokens();
  const name = useId();
  useEffect(() => {
    if (preload) PAIRINGS.forEach(loadPairing);
  }, [preload]);
  return (
    <div className={"pairs" + (row ? " pairs--row" : "")} role="radiogroup" aria-label={label}>
      {PAIRINGS.map((p) => {
        const m = PAIRING_META[p];
        const [head, body] = m.label.split(" + ");
        return (
          <label key={p} className="pair" data-on={p === dials.pairing || undefined}>
            <input type="radio" name={name} value={p} checked={p === dials.pairing} onChange={() => set({ pairing: p })} />
            <span className="pair__aa" style={{ fontFamily: m.heading, fontWeight: m.weight, fontStyle: m.italic ? "italic" : "normal" }} aria-hidden="true">
              Aa
            </span>
            <span className="pair__name">
              <b>{head}</b>
              {body && <small>{body}</small>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/* 화면에 들어온 뒤로 true. 글꼴 견본을 그때 받는 데 쓴다 */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (!("IntersectionObserver" in window)) return setSeen(true);
    const io = new IntersectionObserver((en) => en.some((x) => x.isIntersecting) && setSeen(true), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen] as const;
}

// ---------- 가져가기, 기록 ----------

/* 파일 셋. 첫 파일만 채운 버튼 */
export function Files({ small }: { small?: boolean }) {
  const { tokens, toast } = useTokens();
  const { t } = useLang();
  return (
    <>
      {EXPORTS.map((x, i) => (
        <button
          key={x.file}
          type="button"
          className={"btn btn--file" + (i === 0 ? "" : " btn--ghost") + (small ? " btn--sm" : "")}
          onClick={() => {
            download(x.file, x.build(tokens), x.type);
            toast(t.toasts.downloaded(x.file));
          }}
        >
          {x.file}
          <Down />
        </button>
      ))}
    </>
  );
}

const Down = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M6 2v7.5M2.8 6.5L6 9.7l3.2-3.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function History() {
  const { history, undo, redo } = useTokens();
  const { t } = useLang();
  const H = t.front.history;
  return (
    <span className="hist" role="group" aria-label={H.label}>
      <button type="button" className="iconbtn" onClick={undo} disabled={history.back === 0} aria-label={H.undo} title={`${H.undo} · ⌘Z`}>
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M5.5 3L2.5 6l3 3M3 6h6.5a3.5 3.5 0 010 7H7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button type="button" className="iconbtn" onClick={redo} disabled={history.fwd === 0} aria-label={H.redo} title={`${H.redo} · ⇧⌘Z`}>
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10.5 3l3 3-3 3M13 6H6.5a3.5 3.5 0 000 7H9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </span>
  );
}

export const Close = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* 이름과 값이 한 줄, 그 아래 컨트롤 */
export function Field({ label, value, children }: { label: string; value?: string; children: ReactNode }) {
  return (
    <div className="field">
      <div className="field__head">
        <span className="field__label">{label}</span>
        {value && <span className="field__value">{value}</span>}
      </div>
      {children}
    </div>
  );
}
