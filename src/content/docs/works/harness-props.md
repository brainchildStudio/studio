---
title: Props
nav: Props
section: AI Design Harness · Chapters
kind: reference
summary: Values taken by Widget, WidgetHeader, and AnimatedNumber
order: 16
---

## Widget

`Widget` is the outer frame of a widget. It handles the entrance motion, the response to hover and press, and the glow behind it. You fill the inside freely.

| Name | Type | Default | Description |
|---|---|---|---|
| `size` | small \| medium \| large \| xlarge | required | Cells the widget takes on the grid: 1x1, 2x1, 2x2, 4x2 |
| `index` | number | 0 | Order on the grid. Sets the delay before it appears |
| `label` | string | none | Name read by screen readers |
| `glow` | boolean \| options | none | Light spreads behind the widget on hover |
| `glowActive` | boolean | false | Keeps the light on without hover. Use for live status |
| `pressable` | boolean | false | Presses in slightly on click. Turn off when the widget holds a button |
| `onPress` | () => void | none | Called when the widget is pressed |
| `beam` | boolean \| options | none | Light travels around the border |
| `surfaceClassName` | string | none | Replaces the whole surface |
| `className` | string | none | Class added to the outer wrapper |

## WidgetHeader

The top row of a widget. It places a color chip icon and the name on one line.

| Name | Type | Default | Description |
|---|---|---|---|
| `icon` | ReactNode | none | Icon inside the color chip |
| `title` | ReactNode | required | Widget name |
| `subtitle` | ReactNode | none | Gray line under the name |
| `tint` | string | accent | Chip color. Use a token name such as `series-1` |
| `extra` | ReactNode | none | Cell pinned to the right end |

## AnimatedNumber

Use this for every number that changes. The motion dial sets how long the digits roll.

| Name | Type | Default | Description |
|---|---|---|---|
| `value` | number | required | Number to show |
| `format` | Intl format | none | Formats such as thousands separators or percentages |
| `prefix`, `suffix` | string | none | Text before and after the number |
| `trend` | -1 \| 0 \| 1 | auto | Direction the digits roll |
| `willChange` | boolean | false | Turn on only for numbers that change several times a second |
