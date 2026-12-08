---
title: Colors and tokens
nav: Colors and tokens
section: AI Design Harness · Chapters
kind: reference
summary: Three layers of token names instead of raw values
order: 19
---

## Names, not values

Screens never hard-code a value such as `#1a5cf0`. They use a token name instead, so changing the value in one place updates every screen. Tokens sit in three layers. The lower the layer, the closer it is to use.

| Layer | What it is | Examples |
|---|---|---|
| Raw values | Color steps, spacing, and type sizes as plain values | `accent` 50 to 950, `space` 4 to 128 |
| Role names | Named by use, such as "accent color" or "muted text". Dials change this layer | `accent.default`, `text.muted`, `trend.up` |
| Components | Values that widgets and buttons pick from the layer above | `widget.surface`, `button.radius`, `card.bg` |

Screens write only variable names, never values. If text contrast against its background falls below 4.5:1, the engine corrects the text color automatically.

```tsx
<div className="bg-[var(--surface-raised)] text-[var(--text-default)]">
  <span className="text-[var(--text-muted)]">지난달보다</span>
  <span style={{ color: "var(--accent-default)" }}>+2.31%</span>
</div>
```
