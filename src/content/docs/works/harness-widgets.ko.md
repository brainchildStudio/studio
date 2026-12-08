---
title: 위젯 쓰기
nav: 위젯 쓰기
section: AI 디자인 하네스 · 장별
kind: reference
summary: 설치한 위젯을 격자 안에 놓기
order: 15
---

## 설치한 위젯 놓기

[둘러보기](https://app.harness.brainchild.studio/library) 길에서 위젯을 고른 뒤 코드 탭의 설치 명령으로 받으면 `src/widgets/<분야>/` 에 들어옴. `.shelf-grid` 안의 `.bento` 에 넣으면 크기에 맞춰 자리를 잡음.

```tsx
import { SpendingWidget } from "@/widgets/finance/spending";
import { WatchlistWidget } from "@/widgets/finance/watchlist";

export const Home = () => (
  <main className="shelf-grid">
    <div className="bento">
      <SpendingWidget index={0} />
      <WatchlistWidget index={1} />
    </div>
  </main>
);
```
