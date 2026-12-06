// 토큰 UI 가 쓰는 문구 훅. 언어는 사이트의 언어 상태를 그대로 따른다
import { useLang as useSiteLang } from "../../lib/i18n.tsx";
import { STRINGS } from "./strings.ts";

export function useLang() {
  const { lang } = useSiteLang();
  return { lang, t: STRINGS[lang] };
}
