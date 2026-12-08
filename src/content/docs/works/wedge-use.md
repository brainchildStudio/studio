---
title: Wedge use
nav: Use
section: Wedge
summary: How to use it, in 4 steps.
order: 53
---

## 1. One command, eight pages

Run `npm create wedge my-design`, then `pnpm install` and `pnpm dev`. You get eight pages: home, tokens, components, screens, flows, changes, review and Figma.

![Home page of a generated Wedge app](/works/wedge/home.webp)

## 2. A few dials become 75 tokens

Brand, secondary, neutral temperature, radius, type scale and density live in `tokens/tokens.json`. They become 75 tokens for light and dark, and 12 basic components follow them.

- 75 tokens
- 12 components

![Tokens page with the dials](/works/wedge/tokens.webp)

![Components page with 12 basic components](/works/wedge/components.webp)

## 3. One file per screen, one agent per screen

Each screen is a file in `src/screens/`, and its `meta.next` draws the flow chart. `DESIGN.md`, `llms.txt`, `AGENTS.md` and six skills tell an AI agent the rules. `pnpm lint` keeps screens on tokens, and `pnpm shots` captures phone 390 and PC 1440 and flags overflow, small touch targets and low contrast.

![Screens page listing the screen files](/works/wedge/screens.webp)

## 4. Review in the repo, tokens to Figma

Review comments are saved as JSON files in the repo, with no server. `pnpm figma push` sends tokens to Figma variables, `pull` brings them back, and `read` reads them.

![Review page with comments](/works/wedge/review.webp)

![Figma page with push and pull](/works/wedge/figma.webp)

## Good to know

- Public release is planned.
- Needs Node 20+ and pnpm.
