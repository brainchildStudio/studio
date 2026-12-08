---
title: 다이얼과 테마
nav: 다이얼과 테마
section: AI 디자인 하네스 · 장별
kind: reference
summary: 다이얼 열두 개로 사이트 전체의 색과 모양을 바꿔요
order: 8
---

## 다이얼

다이얼 열두 개 중 하나만 움직여도 사이트 전체의 색과 모양이 한 번에 바뀌어요. [다이얼로 스타일](https://app.harness.brainchild.studio/style) 길에서 다이얼을 돌려 보세요. 지금 설정은 주소에 담겨서, 링크를 받은 사람도 같은 화면을 봐요.

| 다이얼 | 값 |
|---|---|
| `hue`, `primary`, `secondary` | 브랜드 색. 프리셋을 고르면 hex 로 들어옴 |
| `neutral` | 중성색 온도. `cool`, `neutral`, `warm` |
| `paper` | 밝은 테마의 바탕. `tint`, `white`, `ink` |
| `pairing` | 글꼴 짝. `pretendard`, `geist`, `manrope` |
| `radius`, `scale` | 모서리 0~20px, 큰 숫자 90~130% |
| `density`, `motion` | 밀도 `compact`, `regular`, `airy`. 모션 `off`, `calm`, `lively` |
| `theme`, `trend` | 라이트나 다크. 등락색 `kr` 은 상승 빨강, `global` 은 상승 초록 |

## 코드에서 읽고 바꾸기

코드에서는 `useTokens()`로 읽고 바꿔요.

```tsx
import { useTokens } from "@/tokens/useTokens";

export function ThemeToggle() {
  const { dials, set } = useTokens();
  const dark = dials.theme === "dark";
  return (
    <button type="button" onClick={() => set({ theme: dark ? "light" : "dark" })}>
      {dark ? "라이트로 바꾸기" : "다크로 바꾸기"}
    </button>
  );
}
```
