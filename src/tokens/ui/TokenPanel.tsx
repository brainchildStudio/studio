// 토큰 패널: 다이얼 전부. 데스크톱은 오른쪽 도크, 폰은 아래 시트. 입력은 전부 네이티브라 키보드로 다룰 수 있다.
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { DENSITIES, MOTIONS, NEUTRALS, PAPERS, PRESETS, SCALE_MAX, SCALE_MIN, THEMES, activePresetOf } from "../engine.ts";
import { toCss } from "../export.ts";
import { useTokens } from "../useTokens.ts";
import { AccentScale, Close, Field, Files, History, HueRing, Pairs, Segmented, Slider, useSource } from "./Controls.tsx";
import { TokenRead } from "./TokenRead.tsx";
import { NotesBox } from "./Notes.tsx";
import { VariantBoard } from "./Variants.tsx";
import { useLang } from "./useT.ts";

// 접히는 묶음. 접었을 때도 지금 값이 오른쪽에 보인다
function Group({ title, hint, open, solo, children }: { title: string; hint?: string; open?: boolean; solo?: boolean; children: ReactNode }) {
  return (
    <details className="tkgroup" data-solo={solo || undefined} open={open}>
      <summary className="tkgroup__t">
        <span>{title}</span>
        {hint && <span className="tkgroup__hint">{hint}</span>}
      </summary>
      <div className="tkgroup__body">{children}</div>
    </details>
  );
}

// 폰 시트의 두 높이: 절반(미리보기가 보임)과 키 큰 쪽
const SNAP = { half: 50, tall: 88 } as const;
type Snap = keyof typeof SNAP;

export function TokenPanel() {
  const { dials, tokens, set, reset, applyPreset, copyLink, panelOpen, setPanelOpen, isDefault, toast } = useTokens();
  const { t } = useLang();
  const L = t.panel;
  const ref = useRef<HTMLElement>(null);
  const source = useSource();
  const [snap, setSnap] = useState<Snap>("tall"); // 모바일 시트는 크게 열고(12-17), 손잡이로 반만 내릴 수 있다
  const drag = useRef<{ y: number; h: number; moved: boolean } | null>(null);

  // 열리면 첫 컨트롤로 포커스, Escape 로 닫기
  useEffect(() => {
    if (!panelOpen) return;
    const panel = ref.current;
    const first = panel?.querySelector<HTMLElement>(".tkpanel__body input, .tkpanel__body button");
    first?.focus({ preventScroll: true });
    // 팔레트나 전체 화면 보기가 이미 Esc 를 썼으면 건드리지 않는다
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) setPanelOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      // 닫힐 때 포커스가 패널 안에 있었으면 여는 버튼으로 돌려준다
      if (panel?.contains(document.activeElement)) {
        document.querySelector<HTMLElement>('[aria-controls="token-panel"]')?.focus({ preventScroll: true });
      }
    };
  }, [panelOpen, setPanelOpen]);

  // 폰에서는 시트가 가린 만큼 페이지 아래를 비워, 스크롤하면 바뀐 모습이 위쪽에 보인다
  useEffect(() => {
    const root = document.documentElement;
    if (panelOpen) root.style.setProperty("--tk-sheet-h", `${SNAP[snap]}dvh`);
    else root.style.removeProperty("--tk-sheet-h");
    return () => {
      root.style.removeProperty("--tk-sheet-h");
    };
  }, [panelOpen, snap]);
  useEffect(() => {
    if (!panelOpen) setSnap("tall");
  }, [panelOpen]);

  const onGrabDown = (e: RPointerEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, h: el.getBoundingClientRect().height, moved: false };
  };
  const onGrabMove = (e: RPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const el = ref.current;
    if (!d || !el) return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) > 6) d.moved = true;
    if (!d.moved) return;
    el.dataset.drag = "";
    el.style.setProperty("--tk-h", `${Math.max(120, Math.min(window.innerHeight * 0.92, d.h - dy))}px`);
  };
  const onGrabUp = (e: RPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const el = ref.current;
    drag.current = null;
    if (!d || !el) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (!d.moved) {
      setSnap((s) => (s === "half" ? "tall" : "half"));
      return;
    }
    const frac = el.getBoundingClientRect().height / window.innerHeight;
    delete el.dataset.drag;
    el.style.removeProperty("--tk-h");
    if (frac < 0.3) setPanelOpen(false);
    else setSnap(frac > 0.69 ? "tall" : "half");
  };
  const onGrabKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp") setSnap("tall");
    else if (e.key === "ArrowDown") setSnap("half");
  };

  const activePreset = activePresetOf(dials);
  const fixes = tokens.fixes.length;
  const scaleText = `×${(dials.scale / 100).toFixed(2)}`;
  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(toCss(tokens));
      toast(t.toasts.copied("tokens.css"));
    } catch {
      toast(t.toasts.copyFailed);
    }
  };

  return (
    <aside id="token-panel" ref={ref} className="tkpanel" data-open={panelOpen || undefined} data-snap={snap} aria-label={L.label} aria-hidden={!panelOpen} data-token="panel.bg panel.line">
      <button
        type="button"
        className="tkpanel__grab"
        aria-label={L.resize}
        onPointerDown={onGrabDown}
        onPointerMove={onGrabMove}
        onPointerUp={onGrabUp}
        onPointerCancel={onGrabUp}
        onKeyDown={onGrabKey}
      >
        <i aria-hidden="true" />
      </button>
      <header className="tkpanel__head">
        <h2 className="tkpanel__title">{L.title}</h2>
        <span className="tkpanel__source" aria-live="polite">
          {source}
        </span>
        <History />
        <button type="button" className="iconbtn" onClick={() => setPanelOpen(false)} aria-label={L.close}>
          <Close />
        </button>
      </header>

      <div className="tkpanel__body">
        <Group title={L.groups.color} hint={`${L.themes[dials.theme]} · ${dials.hue}°`} open>
          <Field label={L.theme}>
            <Segmented label={L.theme} value={dials.theme} options={THEMES} labels={L.themes} onChange={(theme) => set({ theme })} />
          </Field>
          <Field label={L.hue} value={`${dials.hue}°`}>
            {/* 홈의 「살아 있는 토큰」 링을 패널로 옮김(12-17) */}
            <div className="tkpanel__ring">
              <HueRing />
            </div>
            <AccentScale />
          </Field>
          <Field label={L.neutral}>
            <Segmented label={L.neutral} value={dials.neutral} options={NEUTRALS} labels={L.neutrals} onChange={(neutral) => set({ neutral })} />
          </Field>
          <Field label={L.paper}>
            <Segmented label={L.paper} value={dials.paper} options={PAPERS} labels={L.papers} onChange={(paper) => set({ paper })} />
          </Field>
        </Group>

        <Group title={L.groups.type} hint={scaleText}>
          <Field label={L.pairing}>
            <Pairs label={L.pairing} row preload={panelOpen} />
          </Field>
          <Field label={L.scale} value={scaleText}>
            <Slider
              label={L.scale}
              value={dials.scale}
              min={SCALE_MIN}
              max={SCALE_MAX}
              step={5}
              valueText={`${scaleText}, 3xl ${tokens.vars["--text-3xl"]}`}
              onChange={(scale) => set({ scale })}
            />
          </Field>
        </Group>

        <Group title={L.density} hint={L.densities[dials.density]} solo>
          <Field label={L.density}>
            <Segmented label={L.density} value={dials.density} options={DENSITIES} labels={L.densities} onChange={(density) => set({ density })} />
          </Field>
        </Group>

        <Group title={L.radius} hint={`${dials.radius}px`} solo>
          <Field label={L.radius} value={`${dials.radius}px`}>
            <div className="range-row">
              <Slider label={L.radius} value={dials.radius} min={0} max={24} step={1} valueText={`${dials.radius} px`} onChange={(radius) => set({ radius })} />
              <span className="radius-demo" aria-hidden="true" />
            </div>
          </Field>
        </Group>

        <Group title={L.motion} hint={L.motions[dials.motion]} solo>
          <Field label={L.motion}>
            <Segmented label={L.motion} value={dials.motion} options={MOTIONS} labels={L.motions} onChange={(motion) => set({ motion })} />
          </Field>
        </Group>

        <Group title={L.groups.presets} hint={activePreset?.name}>
          <div className="presets">
            {PRESETS.map((p) => (
              <button key={p.slug} type="button" className="preset" data-on={activePreset?.slug === p.slug || undefined} aria-pressed={activePreset?.slug === p.slug} onClick={() => applyPreset(p.slug)}>
                <span className="preset__dots" aria-hidden="true">
                  {p.swatches.slice(0, 3).map((s) => (
                    <i key={s.hex} style={{ background: s.hex }} />
                  ))}
                </span>
                {p.name}
              </button>
            ))}
          </div>
        </Group>

        <Group title={L.groups.more}>
          <VariantBoard />
          <NotesBox />
        </Group>

        {/* 폰에서는 내보내기가 아래 고정 줄에 못 들어가 이 묶음으로 온다 */}
        <div className="tkexport">
          <Group title={L.export}>
            <div className="tkpanel__check">
              <span data-fixed={fixes > 0 || undefined}>
                <i aria-hidden="true" />
                {fixes === 0 ? L.contrastOk : L.contrastFixed(fixes)}
              </span>
              <button type="button" className="tklink" onClick={() => void copyCss()}>
                {L.copyCss}
              </button>
            </div>
            <div className="tkpanel__files">
              <Files small />
            </div>
          </Group>
        </div>
        <div className="tkpanel__read">
          <TokenRead />
        </div>
      </div>

      <footer className="tkpanel__foot">
        <div className="tkpanel__check tkpanel__check--foot">
          <span data-fixed={fixes > 0 || undefined}>
            <i aria-hidden="true" />
            {fixes === 0 ? L.contrastOk : L.contrastFixed(fixes)}
          </span>
          <button type="button" className="tklink" onClick={() => void copyCss()}>
            {L.copyCss}
          </button>
        </div>
        <div className="tkpanel__files">
          <Files small />
        </div>
        <div className="tkpanel__actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={reset} disabled={isDefault}>
            {L.reset}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => void copyLink()}>
            {L.copy}
          </button>
          <button type="button" className="btn btn--sm tkpanel__done" onClick={() => setPanelOpen(false)}>
            {L.done}
          </button>
        </div>
      </footer>
    </aside>
  );
}
