---
title: Rules and checks
nav: Rules and checks
section: AI Design Harness · Chapters
kind: reference
summary: The twelve rules screens must follow, and the checker that enforces them
order: 21
---

## Rules and the checker

A rule is a promise a screen must keep. The checker confirms each file keeps it. The single source of rules is `rules/rules.ts`. The documents people read, the files AI reads, and the checker all come from it. After you change a rule, rebuild with `pnpm rules:build`.

| Rule | What it requires |
|---|---|
| `color/token-only` | Colors only from tokens |
| `token/exists` | Only tokens that exist |
| `type/scale` | Type sizes from the scale |
| `space/scale` | Spacing in multiples of 4 |
| `touch/min-44` | Tap targets 44px or more |
| `contrast/aa` | Text contrast 4.5:1 or more |
| `number/tabular` | Fixed-width digits for numbers |
| `copy/button-noun` | Button copy as nouns |
| `copy/haeyo` | One tone for guidance text |
| `copy/hapsyo` | Formal tone where an app uses it |
| `copy/no-emdash` | No long dashes |
| `a11y/label` | Names for icon buttons and inputs |

## Turn a rule off for one line

To switch a rule off briefly, add `// ds-allow <rule>: <reason>` on the line just above.
