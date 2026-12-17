// 지금 토큰 값 요약. 예전 홈의 「살아 있는 토큰」 칸은 12-17 토큰 패널로 흡수했다
import { PAIRING_META } from "../engine.ts";
import { useTokens } from "../useTokens.ts";
import { useSource } from "./Controls.tsx";
import { useLang } from "./useT.ts";
import "../../styles/tokens.css";

/* 지금 토큰 값 한눈에(강조색·모서리·간격·제목 글꼴·대비). 토큰 패널 맨 위에 쓴다 */
export function TokenRead() {
  const { t } = useLang();
  const F = t.front;
  const { tokens, dials } = useTokens();
  const source = useSource();
  const fixes = tokens.fixes.length;
  return (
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
  );
}
