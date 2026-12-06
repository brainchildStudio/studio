// 첫 화면 토큰 칸. 왼쪽 단(PlayAside)은 지금 값과 패널 여는 버튼, 오른쪽(Playground)은 큰 다이얼 다섯 개와 가져가기.
// 머리말(제목, 한 줄 설명)은 홈이 그린다. 나머지 다이얼은 토큰 패널에 있다
import { DENSITIES, PAIRING_META, THEMES } from "../engine.ts";
import { useTokens } from "../useTokens.ts";
import { AccentScale, Files, History, HueRing, Pairs, Segmented, Slider, useSeen, useSource } from "./Controls.tsx";
import { useLang } from "./useT.ts";
import "../../styles/tokens.css";

export function PlayAside() {
  const { t } = useLang();
  const F = t.front;
  const { tokens, dials, isDefault, reset, setPanelOpen } = useTokens();
  const source = useSource();
  const fixes = tokens.fixes.length;
  return (
    <div className="lt tk-aside">
      <dl className="tk-read" aria-live="polite">
        <div>
          <dt>{F.read.state}</dt>
          <dd className="tk-read__plain">{source}</dd>
        </div>
        <div>
          <dt>{F.read.accent}</dt>
          <dd>
            <i style={{ background: tokens.semantic.accent.default }} aria-hidden="true" />
            {tokens.semantic.accent.default}
          </dd>
        </div>
        <div>
          <dt>{F.read.radius}</dt>
          <dd>{dials.radius}px</dd>
        </div>
        <div>
          <dt>{F.read.space}</dt>
          <dd>{F.read.unit(tokens.vars["--space-unit"])}</dd>
        </div>
        <div>
          <dt>{F.read.heading}</dt>
          <dd className="tk-read__plain">{PAIRING_META[dials.pairing].label.split(" + ")[0]}</dd>
        </div>
        <div>
          <dt>{F.read.contrast}</dt>
          <dd className="tk-read__plain" data-fixed={fixes > 0 || undefined}>
            {fixes === 0 ? F.read.ok : F.read.fixed(fixes)}
          </dd>
        </div>
      </dl>
      <div className="tk-acts">
        <button type="button" className="btn" onClick={() => setPanelOpen(true)} aria-controls="token-panel">
          {F.all}
          <span aria-hidden="true">→</span>
        </button>
        <History />
        {!isDefault && (
          <button type="button" className="btn btn--ghost" onClick={reset}>
            {t.panel.reset}
          </button>
        )}
      </div>
    </div>
  );
}

export function Playground() {
  const { t } = useLang();
  const F = t.front;
  const L = t.panel;
  const { dials, tokens, set, copyLink } = useTokens();
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div className="lt tk-grid" ref={ref}>
      <section className="tk-card tk-card--hue" data-token="card.bg card.line card.radius">
        <header className="tk-card__head">
          <h3 className="tk-card__name">{L.hue}</h3>
          <span className="tk-card__hint">{F.hueHint}</span>
        </header>
        <div className="tk-hue">
          <HueRing />
          <AccentScale />
        </div>
      </section>

      <section className="tk-card">
        <header className="tk-card__head">
          <h3 className="tk-card__name">{L.theme}</h3>
          <span className="tk-card__val">{L.themes[dials.theme]}</span>
        </header>
        <Segmented label={L.theme} value={dials.theme} options={THEMES} labels={L.themes} onChange={(theme) => set({ theme })} />
      </section>

      <section className="tk-card">
        <header className="tk-card__head">
          <h3 className="tk-card__name">{L.radius}</h3>
          <span className="tk-card__val">{dials.radius}px</span>
        </header>
        <div className="range-row">
          <Slider label={L.radius} value={dials.radius} min={0} max={24} step={1} valueText={`${dials.radius} px`} onChange={(radius) => set({ radius })} />
          <span className="radius-demo" aria-hidden="true" />
        </div>
      </section>

      <section className="tk-card">
        <header className="tk-card__head">
          <h3 className="tk-card__name">{L.density}</h3>
          <span className="tk-card__val">{F.read.unit(tokens.vars["--space-unit"])}</span>
        </header>
        <Segmented label={L.density} value={dials.density} options={DENSITIES} labels={L.densities} onChange={(density) => set({ density })} />
      </section>

      <section className="tk-card tk-card--wide">
        <header className="tk-card__head">
          <h3 className="tk-card__name">{L.pairing}</h3>
          <span className="tk-card__hint">{F.pairHint}</span>
        </header>
        <Pairs label={L.pairing} preload={seen} />
      </section>

      <section className="tk-card tk-card--wide tk-take">
        <div>
          <h3 className="tk-card__name">{F.take.label}</h3>
          <p className="tk-take__hint">{F.take.hint}</p>
        </div>
        <div className="tk-take__btns">
          <Files />
          <button type="button" className="btn btn--ghost" onClick={() => void copyLink()}>
            {F.take.link}
          </button>
        </div>
      </section>
    </div>
  );
}
