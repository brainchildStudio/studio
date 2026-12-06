---
title: Measure
summary: Measures a live site headless and turns it into design tokens.
order: 3
---

## See a result

[/tools/measure/sample/](/tools/measure/sample/)

The web page shows a sample report only. Measuring runs on your own computer as a CLI.

## Use

```bash
pnpm install            # once
node measure.mjs <url or file path> [--out folder]
```

It opens the address at two widths, 390 and 1440, reads computed style and clusters close values into steps. It runs headless only.

## Output

| File | Content |
|---|---|
| `tokens.json` | Every clustered token |
| `tokens.css` | CSS variables |
| `DESIGN.md` | Tables, with a header for pasting into an AI |
| `report.html` | Color chips and a type scale preview |

## Rules of use

- The result is a reference. Take roles and steps, then replace the values with your own.
- Keep the header of `DESIGN.md` when you paste it into an AI.

## Known limits

- `color()` and `oklch()` colors are skipped.
- Screens behind a login and hover or focus states are not measured.
- Surface roles are weighted by area, so background and surface can swap. Check the weights in `tokens.json`.

## Download

The CLI download is coming soon.
