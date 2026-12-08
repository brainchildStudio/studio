---
title: Figma connection
nav: Figma connection
section: AI Design Harness · Chapters
kind: reference
summary: Push dial tokens to Figma variables and pull them back
order: 20
---

## Overview

Push the tokens made with the dials into Figma variables. When a designer changes values in Figma, pull them back into the dials. Code and Figma then use the same values. The Figma side is run by an AI with the Figma MCP connected.

## 1. Push to Figma

Pass the current dial address and a push script is generated. The AI runs this script with `use_figma` from the Figma MCP. Variables with the same name are updated, not created again.

```bash
pnpm figma push "?preset=blue"
# run build/figma/push.js with use_figma
```

## 2. Pull from Figma

Save the output of the read script to a file and pass it to `read`. Only the changed values come back as a dial address. Open that address and the site switches to the Figma values.

```bash
pnpm figma pull
# run build/figma/pull.js with use_figma and save the result as pulled.json
pnpm figma read pulled.json "?preset=blue"
```

## 3. Add components and widgets

The component script also runs with `use_figma`. For the widget screens, get one capture ID per domain, then capture them in a headless browser and send them.

```bash
pnpm figma components
# run build/figma/components.js with use_figma
node scripts/figma-capture-widgets.mjs <promptId> <captureIds...>
```

## What appears in Figma

| Name | What it is |
|---|---|
| Harness primitives | Color steps, spacing, corners, type sizes, fonts, and motion timing. Values only, not offered in pickers |
| Harness semantics | Surface, text, line, brand, trend, and chart colors. They point to primitive colors and are picked only where they apply (fills, text, strokes) |
| Dev mode names | Each variable gets a CSS name such as `var(--accent-default)`, shown directly in dev mode |
| Harness components | Buttons (4 kinds, 2 sizes), badges, inputs, cards, list rows, and the widget frame. Colors, corners, spacing, and type sizes are all bound to variables, so a re-push after a dial change updates them together |
| Widget screens | The 39 widgets captured by domain and placed as editable layers. They serve as visual reference and are not bound to variables |

The Figma free plan allows one mode per collection. So the dark theme values go in a separate collection called "Harness semantics dark". On a paid plan, light and dark are two modes inside one collection.

Values that have no Figma variable, such as the surface type, the trend color scheme, and the theme, keep their current dial values when pulled.
