---
title: Kiln use
nav: Use
section: Kiln
summary: How to use it, in 4 steps.
order: 23
---

## 1. Import

Start from a draft that already exists. Bring in an image, a URL, a Figma frame, generator output (a v0 or Lovable zip) or pasted code. It is drawn right away and saved as the original version.

For a Figma frame, give a frame URL with a node-id and an access key made in Figma settings with read access to the file. The key stays in your browser and is only sent to Figma.

![The import dialog on the Figma frame tab, with a frame link field, an access key field and a name field](/works/kiln/import-sheet.webp)

## 2. Check

The check is a fixed set of rules, not an AI opinion. The same draft always gets the same result, and it runs without a key. Kiln does not ask AI to judge AI.

It flags colors outside your style, font sizes off the scale, spacing off the 4 grid, tap targets under 44px and text under 4.5:1 contrast. Each mismatch gets a numbered pin, and the list on the right gives the reason under the same number.

- Score 0
- Must fix 28
- To review 5

![A draft covered in numbered pins next to the check list](/works/kiln/screen.webp)

## 3. Fix

There are four ways to fix, and only one of them uses AI.

- Open a pin, preview the nearest style value, and apply it to this spot or as the same value everywhere.
- Auto-fix takes only the safe issues into a new version beside the original.
- Edit the rest in the Code tab, or keep it as an exception with a reason.
- Hand it to Claude or GPT. This is the only step that uses AI, and it needs your own key.

![The auto-fixed version beside the original, issues down from 33 to 12](/works/kiln/screen-pair.webp)

## 4. Fire

Fix every issue, or keep it as an exception with a reason. At a score of 100 with no issues, the Fire button turns on. The code, the style file and the score report come down as one zip, and that version is locked.

![Score 100, zero issues, Fire button turned on](/works/kiln/screen-ready.webp)

## Open the app

No login. Checking, auto-fix and firing all work without a key. Keys stay in your browser.

[app.kiln.brainchild.studio](https://app.kiln.brainchild.studio)
