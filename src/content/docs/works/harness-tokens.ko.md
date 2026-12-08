---
title: 색과 토큰
nav: 색과 토큰
section: AI 디자인 하네스 · 장별
kind: reference
summary: 값 대신 토큰 이름을 쓰는 세 층 구조예요
order: 9
---

## 값 대신 이름

화면에 `#1a5cf0` 같은 값을 직접 적지 않고 토큰 이름을 써요. 그래서 값을 한 곳에서 바꾸면 모든 화면이 따라와요. 토큰은 세 층으로 쌓여 있고, 아래로 갈수록 쓰임에 가까워요.

| 층 | 설명 | 예 |
|---|---|---|
| 원시 값 | 색 단계, 간격, 글자 크기처럼 값만 있는 층 | `accent` 50~950, `space` 4~128 |
| 쓰임 이름 | 「강조색」「흐린 글자」처럼 쓰임으로 이름 붙인 층. 다이얼이 이 층을 바꿈 | `accent.default`, `text.muted`, `trend.up` |
| 컴포넌트 | 위젯이나 버튼이 위 층에서 골라 쓰는 값 | `widget.surface`, `button.radius`, `card.bg` |

화면에서는 값을 적지 않고 변수 이름만 써요. 글자와 바탕의 대비가 4.5:1에 못 미치면 엔진이 글자 색을 자동으로 고쳐요.

```tsx
<div className="bg-[var(--surface-raised)] text-[var(--text-default)]">
  <span className="text-[var(--text-muted)]">지난달보다</span>
  <span style={{ color: "var(--accent-default)" }}>+2.31%</span>
</div>
```
