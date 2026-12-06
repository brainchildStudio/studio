---
title: Tone
summary: Checks Korean UI copy line by line, with rules you can read.
order: 2
---

## Open

[/tools/tone/](/tools/tone/)

Rule checks run in the browser. No key needed.

## Use

1. Paste your Korean screen copy.
2. Each line is checked against the rules. A flagged line shows which rule it broke.
3. Fix the line and check again.

## What the rules cover

- Translationese: `tr-about`, `tr-through`, `tr-possible`, `tr-passive`, `tr-formal`
- Form and endings: `button-noun`, `button-punct`, `over-honorific`, `ending-mix`, `plain-ending`
- Tone and marks: `hype`, `exclaim`, `marks`, `emdash`, `error-tone`
- Spacing and spelling: `spacing-su`, `spacing-verb`, `spacing-unit`, `spell`

All rules with examples: [rules.md](/tools/tone/rules.md)

## Limits

Rules are patterns, so false hits happen. Read each flag before changing the line.
