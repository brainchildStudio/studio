---
title: AI Design Harness use
nav: Use
section: AI Design Harness
summary: The way it is used, in 5 steps
order: 13
---

## 1. One source for every rule

Twelve rules live in one file. People, AI, and the checker read the same text, built out as DESIGN.md and llms.txt.

- 12 rules
- rules.ts

**What the rules cover**

- `color/token-only` Colors only from tokens
- `token/exists` Only tokens that exist
- `type/scale` Type sizes from the scale
- `space/scale` Spacing in multiples of 4
- `touch/min-44` Tap targets 44px or more
- `contrast/aa` Text contrast 4.5:1 or more
- `number/tabular` Fixed-width digits for numbers
- `copy/button-noun` Button copy as nouns
- `copy/haeyo` One tone for guidance text
- `copy/hapsyo` Formal tone where an app uses it
- `copy/no-emdash` No long dashes anywhere
- `a11y/label` Names for icon buttons and inputs

## 2. A screen that breaks them on purpose

A transfer confirmation screen with hard-coded colors, off-scale spacing, and low contrast. Paste it into the [Check with rules](https://app.harness.brainchild.studio/check) path. The checker finds 42 violations and pins each one.

- color/token-only 13
- space/scale 10
- contrast/aa 6

**Check a file**

```bash
pnpm ds-lint <file>
```

![Harness check, before fixing: 42 violations pinned on a transfer screen](/works/harness/before.webp)

## 3. 28 fixed with no one deciding

`ds-lint --fix` rewrites colors, type sizes, spacing, number alignment, and button copy to the values the rules name. 14 are left, the ones that need judgment.

- 42 → 14

![After auto-fix: 28 fixed, 14 left](/works/harness/fix.webp)

## 4. The last 14, by hand

Contrast, labels, and tap targets get fixed by hand until the count reaches 0. In Claude Code, a hook runs the same check right after every edit.

- 14 → 0

![After hand fixes: 0 violations](/works/harness/final.webp)

## 5. Turn the dials yourself

Open the [Style with dials](https://app.harness.brainchild.studio/style) path and turn the dials. Turn a dial and 39 widgets and 75 components change together. The before and after from the last three steps are on the [Check with rules](https://app.harness.brainchild.studio/check) path.

[app.harness.brainchild.studio](https://app.harness.brainchild.studio)
