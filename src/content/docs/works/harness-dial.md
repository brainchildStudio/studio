---
title: Dials and theme
nav: Dials and theme
section: AI Design Harness · Chapters
kind: reference
summary: Change the colors and shape of the whole site with twelve dials
order: 18
---

## Dials

Turn any one of the twelve dials and the colors and shape of the whole site change at once. Turn them on the [Style with dials](https://app.harness.brainchild.studio/style) path. The current setting is kept in the address, so anyone you send the link to sees the same screen.

| Dial | Values |
|---|---|
| `hue`, `primary`, `secondary` | Brand colors. A preset fills them in as hex |
| `neutral` | Neutral color temperature: `cool`, `neutral`, `warm` |
| `paper` | Background of the light theme: `tint`, `white`, `ink` |
| `pairing` | Font pair: `pretendard`, `geist`, `manrope` |
| `radius`, `scale` | Corners from 0 to 20px, large numbers from 90% to 130% |
| `density`, `motion` | Density `compact`, `regular`, `airy`. Motion `off`, `calm`, `lively` |
| `theme`, `trend` | Light or dark. The `kr` trend colors make rising red, and `global` makes rising green |

## Read and set them in code

In code, read and change the dials with `useTokens()`.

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
