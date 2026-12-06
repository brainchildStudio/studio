// 기본 쌍(Pretendard, Plus Jakarta Sans) 밖의 글꼴은 그 쌍을 고를 때만 불러온다.
// 패키지의 @font-face 는 font-display: swap 이라 받는 동안 기본 글꼴로 보인다
import type { Pairing } from "./engine.ts";

const geist = () => import("@fontsource-variable/geist/wght.css");
const geistMono = () => import("@fontsource-variable/geist-mono/wght.css");
const jetbrains = () => import("@fontsource-variable/jetbrains-mono/wght.css");

const LOADERS: Record<Pairing, (() => Promise<unknown>)[]> = {
  jakarta: [],
  geist: [geist, geistMono],
  // 라틴 제목만 세리프. 한글은 Pretendard 로 떨어진다
  editorial: [() => import("@fontsource/instrument-serif/latin-400-italic.css"), () => import("@fontsource-variable/inter/wght.css"), jetbrains],
  grotesk: [() => import("@fontsource-variable/space-grotesk/wght.css"), jetbrains],
  funnel: [() => import("@fontsource-variable/funnel-display/wght.css"), () => import("@fontsource-variable/funnel-sans/wght.css"), geistMono],
  mono: [geistMono, jetbrains],
};

export function loadPairing(p: Pairing) {
  for (const load of LOADERS[p]) void load().catch(() => {});
}
