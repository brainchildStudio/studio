---
title: Living tokens
summary: Dials that restyle this whole site, and the files you can take away.
order: 1
---

::living-tokens::

## What it is

Open **Tokens** in the header and turn a dial. Every page of this site changes at once.

## The dials

| Dial | What it moves |
| --- | --- |
| Theme | Light or dark surfaces |
| Accent hue | Buttons, links, focus rings |
| Neutral temperature | Cool, neutral or warm grays |
| Paper | Tinted or white surfaces |
| Type pairing | Heading and body fonts. Extra fonts load only when picked |
| Radius | Corners of cards, buttons and chips |
| Type scale | Heading sizes |
| Density | Padding and gaps |
| Motion | Off, calm or lively |

## Four layers

- **Primitive**: raw values the dials write.
- **Semantic**: roles given to those values, such as `surface.canvas` or `text.muted`.
- **Component**: parts that read the roles, such as `button.bg`.
- **Screen**: pages that inherit all of it.

## Contrast check

Text colors are nudged until they pass AA on their surface. The check row above lists what was fixed.

## Work colors

The color of each work is a brand color. Dials do not change it. It is only nudged when contrast falls short.

## Take it away

- `DESIGN.md`: the system in words, for an agent.
- `tokens.css`: the `:root` block.
- `tokens.json`: the same values as data.

Values stay in this browser. **Reset to default** in the panel brings back the original look.

## Shortcuts

- `Cmd+K`: search docs and run token commands in one palette.
- `Cmd+Z`: undo the last dial change.
