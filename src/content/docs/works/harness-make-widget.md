---
title: Make a widget
nav: Make a widget
section: AI Design Harness · Chapters
kind: reference
summary: Build a widget in one file and list it under its domain
order: 17
---

## 1. Create the file

Write one widget per file at `src/widgets/<domain>/<name>.tsx`. Colors and sizes read tokens only.

```tsx
import { Airplane20Filled } from "@fluentui/react-icons";
import { AnimatedNumber, Widget, WidgetHeader } from "@/motion";
import { PCT0 } from "@/format";

export function SavingsGoalWidget(props: { index?: number }) {
  return (
    <Widget size="small" index={props.index} label="여행 적금">
      <WidgetHeader icon={<Airplane20Filled />} tint="series-2" title="여행 적금" subtitle="6월 15일 출발" />
      <AnimatedNumber value={0.82} format={PCT0} className="num-md text-heading" />
    </Widget>
  );
}
```

## 2. List it under its domain

Each domain has one folder and one `catalog.ts`. Add the domain name, its categories, and the widget list, and the widget appears in the side list and the full view.

```ts
export const domain: Domain = { slug: "finance", name: "금융", order: 1 };
export const categories: Category[] = [{ slug: "goal", name: "목표" }];
export const entries: Entry[] = [
  { id: "savings", file: "finance/savings-goal", title: "여행 적금", description: "적금을 비행 길로 그렸어요", size: "small", category: "goal", tokens: ["widget.surface"], Component: SavingsGoalWidget },
];
```

## 3. Check it

The widget is done when `pnpm ds-lint src/widgets/finance/savings-goal.tsx` ends with no violations.
