---
title: look-first
summary: Capture a reference yourself before building or delegating. No guessing from a style name.
order: 2
---

## When to use

The user gives a reference: a URL, a screenshot, a playground or a named style. "Like this site", "this style".

## Steps

1. Capture the reference with a headless browser, at desktop and phone width.
2. Write down what you see in plain words: background, card color, where the accent appears and how much, type scale, spacing, radius, motion.
3. Put those notes in the delegation prompt. Attach the capture files by path.
4. Ask the sub-agent to end its report with a "References used" section.
5. Before handing back, put the result next to the capture and check each note.

## Rules

- Take structure and proportion. Do not copy names, copy or assets.
- The project's own colors and fonts win over the reference.
- If "the same" or "inspired by" is unclear, say which one you assumed in one line and go on.
- For "the same", use [copy-measured-values](/docs/skills/copy-measured-values).
