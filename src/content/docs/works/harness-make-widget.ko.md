---
title: 위젯 만들기
nav: 위젯 만들기
section: AI 디자인 하네스 · 장별
kind: reference
summary: 파일 하나로 위젯을 만들고 분야 목록에 올려요
order: 7
---

## 1. 파일 만들기

`src/widgets/분야/이름.tsx`에 위젯 하나를 파일 하나로 써요. 색과 크기는 토큰만 읽어요.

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

## 2. 분야 목록에 올리기

분야마다 폴더 하나와 `catalog.ts` 하나가 있어요. 분야 이름, 분류, 위젯 목록을 적으면 사이드 목록과 전체 보기에 바로 나와요.

```ts
export const domain: Domain = { slug: "finance", name: "금융", order: 1 };
export const categories: Category[] = [{ slug: "goal", name: "목표" }];
export const entries: Entry[] = [
  { id: "savings", file: "finance/savings-goal", title: "여행 적금", description: "적금을 비행 길로 그렸어요", size: "small", category: "goal", tokens: ["widget.surface"], Component: SavingsGoalWidget },
];
```

## 3. 검사하기

`pnpm ds-lint src/widgets/finance/savings-goal.tsx`가 위반 없음으로 끝나면 완료예요.
