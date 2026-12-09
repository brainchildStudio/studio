// 지금 다이얼을 담은 사이트 주소. 첫 화면 묶음이 쓰므로 내보내기 코드(export.ts)와 따로 둔다
import { dialsToQuery, type Tokens } from "./engine.ts";

const SITE = "https://www.brainchild.studio/";

export function themeLink(tokens: Tokens): string {
  const q = dialsToQuery(tokens.dials);
  return q ? `${SITE}?${q}` : SITE;
}
