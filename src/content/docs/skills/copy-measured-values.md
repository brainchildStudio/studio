---
title: copy-measured-values
summary: "Like this template" means its real values. Source files or computed style, not a guess.
order: 5
---

## When to use

The user wants a screen to match a template, kit or live page. "Same as this", "like the template".

## Where the values come from

1. Source files of the kit or template: class names, tokens, CSS variables, layout rules.
2. A live page, if you only have a URL: open it headless and read computed style.

```js
// Playwright: read computed style for chosen selectors
const read = (sel) => page.$eval(sel, (el) => {
  const s = getComputedStyle(el);
  return {
    color: s.color, background: s.backgroundColor, font: s.font,
    padding: s.padding, margin: s.margin, radius: s.borderRadius,
    border: s.border, shadow: s.boxShadow, height: s.height, overflow: s.overflow,
  };
});
```

## Steps

1. Pick the elements that define the look: page background, outer frame, card, heading, body text, button, input.
2. Read their values at phone and desktop width. Write them in a small table.
3. Put the table into the build or the delegation prompt.
4. After building, read the same values from your result and diff the two tables.

## Rules

- Look at the outer frame first. A wrong page background, border or scroll container is the most common miss.
- Same does not mean copying text, images or brand names. Take the values, replace the content.
- For "inspired by", use the measured values as a guide for steps and ratios only.
