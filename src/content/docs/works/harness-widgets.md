---
title: Use widgets
nav: Use widgets
section: AI Design Harness · Chapters
kind: reference
summary: Place installed widgets on the grid
order: 15
---

## Place an installed widget

In the [Browse](https://app.harness.brainchild.studio/library) path, pick a widget and install it with the command on the Code tab. It lands in `src/widgets/<domain>/`. Put it inside `.bento` within `.shelf-grid`, and it takes its place according to its size.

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
