// 홈의 놀이터: 견본 화면, 가져가기, 메모, 다이얼 보드, 시안 비교. 머리말은 홈이 그린다
import { useLang } from "./useT.ts";
import { useTokens } from "../useTokens.ts";
import { activePresetOf } from "../engine.ts";
import { EXPORTS } from "../export.ts";
import { download } from "./download.ts";
import { Corners } from "./Annot.tsx";
import { DialBoard } from "./Dials.tsx";
import { Dither } from "./Dither.tsx";
import { VariantBoard } from "./Variants.tsx";
import { NotesBox } from "./Notes.tsx";
import { Radar, Ring } from "./Charts.tsx";
import "../../styles/tokens.css";

export function Playground() {
  const { t } = useLang();
  const F = t.front;
  const { tokens, dials, isDefault, reset, copyLink, toast, history, undo, redo } = useTokens();
  const H = F.history;
  const preset = activePresetOf(dials);
  const source = isDefault ? t.panel.source : preset ? t.panel.preset(preset.name) : t.panel.custom;
  return (
    <div className="lt play">
      <div className="play__top">
        <Dither />
      </div>

      <div className="play__grid">
        <div className="play__side">
          <Sample />
          <div className="take" data-token="card.bg card.line card.radius">
            <div className="take__head mono">
              <span>
                {F.take.label} <span className="take__hint">· {F.take.hint}</span>
              </span>
              <span className="take__source" aria-live="polite">
                {F.take.source}: {source}
              </span>
            </div>
            <div className="take__files">
              {EXPORTS.map((x) => (
                <button
                  key={x.file}
                  type="button"
                  className="btn btn--sm mono"
                  data-token="button.bg button.fg button.radius"
                  onClick={() => {
                    download(x.file, x.build(tokens), x.type);
                    toast(t.toasts.downloaded(x.file));
                  }}
                >
                  {x.file} ↓
                </button>
              ))}
            </div>
            <div className="take__row">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => void copyLink()}>
                {F.take.link}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={reset} disabled={isDefault}>
                {F.take.reset}
              </button>
            </div>
            <div className="take__history mono" role="group" aria-label={H.label}>
              <button type="button" className="iconbtn" onClick={undo} disabled={history.back === 0} aria-label={H.undo} title={`${H.undo} · ⌘Z`}>
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M5.5 3L2.5 6l3 3M3 6h6.5a3.5 3.5 0 010 7H7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button type="button" className="iconbtn" onClick={redo} disabled={history.fwd === 0} aria-label={H.redo} title={`${H.redo} · ⇧⌘Z`}>
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M10.5 3l3 3-3 3M13 6H6.5a3.5 3.5 0 000 7H9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span aria-live="polite">{H.steps(history.back)}</span>
            </div>
          </div>
          <NotesBox />
        </div>
        <div className="play__board">
          <DialBoard />
        </div>
      </div>
      <VariantBoard />
    </div>
  );
}

function Sample() {
  const { t } = useLang();
  const S = t.front.sample;
  return (
    <div className="sample" aria-label={S.label}>
      <div className="sample__phone" data-token="phone.bezel surface.canvas accent.default">
        <Corners />
        <div className="sample__bar mono">
          <span>9:41</span>
          <span>{S.app}</span>
        </div>
        <p className="sample__greet">{S.greet}</p>
        <div className="sample__stat" data-token="card.bg card.radius">
          <div>
            <span className="mono sample__stat-label">{S.stat}</span>
            <span className="sample__bars" aria-hidden="true">
              {[0.5, 0.8, 0.35, 0.95, 0.6, 0.7, 0.45].map((v, i) => (
                <i key={i} style={{ height: `${v * 100}%` }} data-on={i === 3 || undefined} />
              ))}
            </span>
          </div>
          <Ring value={72} label={S.stat} size={64} />
        </div>
        <ul className="sample__rows" role="list">
          {S.rows.map((r) => (
            <li key={r}>
              <i aria-hidden="true" />
              {r}
            </li>
          ))}
        </ul>
        <div className="sample__btns">
          <span className="btn btn--sm">{S.cta}</span>
          <span className="btn btn--ghost btn--sm">{S.ghost}</span>
        </div>
      </div>
      <div className="sample__sheet" data-token="surface.raised line.default">
        <p className="sample__heading h2">{S.heading}</p>
        <p className="sample__body">{S.body}</p>
        <div className="sample__row">
          <span className="btn btn--sm">{S.cta}</span>
          <span className="btn btn--ghost btn--sm">{S.ghost}</span>
          <span className="chip">{S.chip}</span>
        </div>
        <label className="sample__field">
          <span className="mono">{S.field}</span>
          <input className="fx-input" type="text" placeholder={S.placeholder} data-token="field.bg field.line radius.2" />
        </label>
        <div className="sample__chart">
          <Radar labels={S.axes} series={[{ values: [0.62, 0.4, 0.86, 0.3, 0.55], color: "b", hatch: true }]} size={200} />
          <span className="mono">{S.chart}</span>
        </div>
      </div>
    </div>
  );
}
