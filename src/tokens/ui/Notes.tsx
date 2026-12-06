// 검사 모드에서 짚은 메모와 "에이전트에게 넘길 묶음" 복사. 토큰 패널의 접힌 묶음 안에 있고, 메모를 남기는 자리는 Inspector 다.
import { useTokens } from "../useTokens.ts";
import { Close } from "./Controls.tsx";
import { useLang } from "./useT.ts";

export function NotesBox() {
  const { t } = useLang();
  const N = t.front.notes;
  const { notes, removeNote, clearNotes, copyBundle, inspect, setInspect, setPanelOpen } = useTokens();
  return (
    <div className="notes" data-note-skip="">
      <div className="tkrow">
        <span className="field__label">{N.label}</span>
        <span className="field__value" aria-live="polite">
          {notes.length}
        </span>
      </div>
      {notes.length === 0 ? (
        <p className="tknote">{N.empty}</p>
      ) : (
        <ol className="notes__list" role="list">
          {notes.map((n, i) => (
            <li key={n.id} className="notechip">
              <span className="pin pin--inline mono" aria-hidden="true">
                {i + 1}
              </span>
              <span className="notechip__text">
                <span className="notechip__label">{n.label}</span>
                <span className="notechip__body">{n.body}</span>
              </span>
              <button type="button" className="iconbtn notechip__del" aria-label={N.remove(i + 1)} title={N.remove(i + 1)} onClick={() => removeNote(n.id)}>
                <Close />
              </button>
            </li>
          ))}
        </ol>
      )}
      <div className="tkbtns">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          aria-pressed={inspect}
          onClick={() => {
            // 짚을 화면을 가리지 않게 패널은 접는다
            if (!inspect) setPanelOpen(false);
            setInspect((v) => !v);
          }}
        >
          {inspect ? N.stop : N.start}
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => void copyBundle()}>
          {N.copy}
        </button>
        {notes.length > 0 && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={clearNotes}>
            {N.clear}
          </button>
        )}
      </div>
    </div>
  );
}
