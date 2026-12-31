---
title: Fettle use
nav: Use
section: Fettle
summary: How to use it, in 5 steps.
order: 3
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

A transfer confirmation screen with hard-coded colors, off-scale spacing, and low contrast. Paste it into the [Check with rules](https://app.fettle.brainchild.studio/check) path. The checker finds 42 violations and pins each one.

- color/token-only 13
- space/scale 10
- contrast/aa 6

**Check a file**

```bash
npx @brainchildstudio/fettle lint <file>
```

![Fettle check, before fixing: 42 violations pinned on a transfer screen](/works/fettle/before.webp)

## 3. 18 fixed with no one deciding

`fettle lint --fix` rewrites type sizes, spacing, number alignment, and button copy. 24 are left: colors that could make text unreadable, and the ones that need judgment.

- 42 → 24

![After auto-fix: 18 fixed, 24 left](/works/fettle/fix.webp)

## 4. The last 24, by hand

Colors, contrast, labels, and tap targets get fixed by hand until the count reaches 0. In Claude Code, a hook runs the same check right after every edit.

- 24 → 0

![After hand fixes: 0 violations](/works/fettle/final.webp)

## 5. Turn the dials yourself

Open the [Style with dials](https://app.fettle.brainchild.studio/style) path and turn the dials. Turn a dial and 39 widgets and 75 components change together. The before and after from the last three steps are on the [Check with rules](https://app.fettle.brainchild.studio/check) path.

[app.fettle.brainchild.studio](https://app.fettle.brainchild.studio)
