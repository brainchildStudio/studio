// 시안: 다이얼 조합을 저장해 두고 골라 입는다. 토큰 패널의 접힌 묶음 안에 있다.
// 누르면 그 시안을 입고, 토스트로 되돌릴 수 있다.
import { useEffect, useMemo, useState } from "react";
import { buildTokens, sameDials } from "../engine.ts";
import { MAX_VARIANTS, VARIANTS_KEY, addVariant, parseVariants, removeVariant, renameVariant, type Variant } from "../variants.ts";
import { useTokens } from "../useTokens.ts";
import { useLang } from "./useT.ts";
import { Close } from "./Controls.tsx";

function readVariants(): Variant[] {
  try {
    return parseVariants(JSON.parse(window.localStorage.getItem(VARIANTS_KEY) ?? "[]"));
  } catch {
    return [];
  }
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function VariantBoard() {
  const { t } = useLang();
  const V = t.front.variants;
  const { dials, set, toast } = useTokens();
  const [list, setList] = useState<Variant[]>(readVariants);

  useEffect(() => {
    try {
      window.localStorage.setItem(VARIANTS_KEY, JSON.stringify(list));
    } catch {
      // 저장소가 막혀 있어도 이번 방문 동안은 보인다
    }
  }, [list]);

  const save = () => {
    const r = addVariant(list, dials, newId());
    if (r.status === "full") return toast(t.toasts.variantsFull(MAX_VARIANTS));
    if (r.status === "exists") return toast(t.toasts.variantExists(r.variant?.name ?? ""));
    setList(r.list);
    toast(t.toasts.variantSaved(r.variant?.name ?? ""));
  };
  const wear = (v: Variant) => {
    if (sameDials(v.dials, dials)) return;
    const before = dials;
    set(v.dials);
    toast(t.toasts.variantWearing(v.name), { label: t.toasts.undo, onClick: () => set(before) });
  };
  const full = list.length >= MAX_VARIANTS;

  return (
    <div className="variants">
      <div className="tkrow">
        <span className="field__label">{V.label}</span>
        <span className="field__value" aria-live="polite">
          {V.count(list.length, MAX_VARIANTS)}
        </span>
      </div>
      {list.length === 0 ? (
        <p className="tknote">{V.empty}</p>
      ) : (
        <ul className="variants__list" role="list">
          {list.map((v) => (
            <VariantCard
              key={v.id}
              v={v}
              on={sameDials(v.dials, dials)}
              onWear={() => wear(v)}
              onRename={(name) => setList((l) => renameVariant(l, v.id, name))}
              onRemove={() => setList((l) => removeVariant(l, v.id))}
            />
          ))}
        </ul>
      )}
      <button type="button" className="btn btn--ghost btn--sm" onClick={save} disabled={full} title={full ? V.full : undefined}>
        {V.save}
      </button>
    </div>
  );
}

type CardProps = { v: Variant; on: boolean; onWear: () => void; onRename: (name: string) => void; onRemove: () => void };

/* 한 줄짜리 시안: 그 시안의 바탕·글자·강조색 점, 이름, 지우기. 점을 누르면 입는다 */
function VariantCard({ v, on, onWear, onRename, onRemove }: CardProps) {
  const { t } = useLang();
  const V = t.front.variants;
  const sw = useMemo(() => {
    const s = buildTokens(v.dials).semantic;
    return [s.surface.canvas, s.text.default, s.accent.default];
  }, [v.dials]);
  // 고치는 중일 때만 입력값을 따로 든다. null 이면 저장된 이름
  const [name, setName] = useState<string | null>(null);
  const commit = () => {
    if (name !== null) onRename(name);
    setName(null);
  };

  return (
    <li className="vcard" data-on={on || undefined}>
      <button type="button" className="vcard__wear" aria-pressed={on} aria-label={V.wear(v.name)} title={V.wear(v.name)} onClick={onWear}>
        {sw.map((hex, i) => (
          <i key={i} style={{ background: hex }} />
        ))}
      </button>
      <input
        className="vcard__name"
        value={name ?? v.name}
        maxLength={16}
        aria-label={V.rename(v.name)}
        onChange={(e) => setName(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setName(null);
        }}
      />
      {on && <span className="vcard__on">{V.on}</span>}
      <button type="button" className="iconbtn vcard__del" aria-label={V.remove(v.name)} title={V.remove(v.name)} onClick={onRemove}>
        <Close />
      </button>
    </li>
  );
}
