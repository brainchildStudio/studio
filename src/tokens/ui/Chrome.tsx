// 어느 화면에서나 떠 있는 것: 토큰 패널, 토스트, 검사 모드
import { Inspector } from "./Inspector.tsx";
import { Toasts } from "./Toast.tsx";
import { TokenPanel } from "./TokenPanel.tsx";
import { useTokens } from "../useTokens.ts";
import "../../styles/tokens.css";

export default function Chrome() {
  const { inspect } = useTokens();
  return (
    <div className="lt lt-chrome">
      <TokenPanel />
      <Toasts />
      {inspect && <Inspector />}
    </div>
  );
}
