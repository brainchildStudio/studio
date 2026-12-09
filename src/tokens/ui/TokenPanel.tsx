// 토큰 패널: 다이얼 전부. 데스크톱은 오른쪽 도크, 폰은 아래 시트. 입력은 전부 네이티브라 키보드로 다룰 수 있다.
import { useEffect, useRef, type ReactNode } from "react";
import { DENSITIES, MOTIONS, NEUTRALS, PAPERS, PRESETS, SCALE_MAX, SCALE_MIN, THEMES, activePresetOf } from "../engine.ts";
import { toCss } from "../export.ts";
import { useTokens } from "../useTokens.ts";
import { AccentScale, Close, Field, Files, HUE_TRACK, History, Pairs, Segmented, Slider, useSource } from "./Controls.tsx";
import { NotesBox } from "./Notes.tsx";
import { VariantBoard } from "./Variants.tsx";
import { useLang } from "./useT.ts";

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="tkgroup">
      <h3 className="tkgroup__t">{title}</h3>
      {children}
    </section>
  );
}

export function TokenPanel() {
  const { dials, tokens, set, reset, applyPreset, copyLink, panelOpen, setPanelOpen, isDefault, toast } = useTokens();
  const { t } = useLang();
  const L = t.panel;
  const ref = useRef<HTMLElement>(null);
  const source = useSource();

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
    <aside id="token-panel" ref={ref} className="tkpanel" data-open={panelOpen || undefined} aria-label={L.label} aria-hidden={!panelOpen} data-token="panel.bg panel.line">
      <div className="tkpanel__grab" aria-hidden="true" />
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
        <Group title={L.groups.color}>
          <Field label={L.theme}>
            <Segmented label={L.theme} value={dials.theme} options={THEMES} labels={L.themes} onChange={(theme) => set({ theme })} />
          </Field>
          <Field label={L.hue} value={`${dials.hue}°`}>
            <Slider label={L.hue} value={dials.hue} min={0} max={360} step={1} track={HUE_TRACK} onChange={(hue) => set({ hue })} />
            <AccentScale />
          </Field>
          <Field label={L.neutral}>
            <Segmented label={L.neutral} value={dials.neutral} options={NEUTRALS} labels={L.neutrals} onChange={(neutral) => set({ neutral })} />
          </Field>
          <Field label={L.paper}>
            <Segmented label={L.paper} value={dials.paper} options={PAPERS} labels={L.papers} onChange={(paper) => set({ paper })} />
          </Field>
        </Group>

        <Group title={L.groups.type}>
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

        <Group title={L.groups.shape}>
          <Field label={L.radius} value={`${dials.radius}px`}>
            <div className="range-row">
              <Slider label={L.radius} value={dials.radius} min={0} max={24} step={1} valueText={`${dials.radius} px`} onChange={(radius) => set({ radius })} />
              <span className="radius-demo" aria-hidden="true" />
            </div>
          </Field>
          <Field label={L.density}>
            <Segmented label={L.density} value={dials.density} options={DENSITIES} labels={L.densities} onChange={(density) => set({ density })} />
          </Field>
          <Field label={L.motion}>
            <Segmented label={L.motion} value={dials.motion} options={MOTIONS} labels={L.motions} onChange={(motion) => set({ motion })} />
          </Field>
        </Group>

        <Group title={L.groups.presets}>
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

        <details className="tkgroup tkmore">
          <summary className="tkgroup__t">{L.groups.more}</summary>
          <VariantBoard />
          <NotesBox />
        </details>
      </div>

      <footer className="tkpanel__foot">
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
        <div className="tkpanel__actions">
          <button type="button" className="btn btn--ghost btn--sm" onClick={reset} disabled={isDefault}>
            {L.reset}
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => void copyLink()}>
            {L.copy}
          </button>
        </div>
      </footer>
    </aside>
  );
}
