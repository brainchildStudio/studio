---
title: Livery overview
nav: Overview
section: Livery
summary: Your AI draws the mark, Livery makes the brand kit.
order: 41
---

## What it is

Your AI draws the mark, Livery makes the brand kit.

Livery is a brand kit service. Describe the brand in one line, and a local bridge runs your own Claude Code or Codex (no API key) to propose six symbols. You refine colors, finish and fonts, then export a kit zip of up to 36 files.

## What it does

- **Symbols**: six proposals as stroke JSON or solid shapes. Letters (monogram, emblem, wordmark) and SVG upload are also available as logo tabs.
- **App icons**: flat and 3D, in four finishes: clay, glass, glaze and satin.
- **Logo and web**: logo lockups, favicons (16, 32) and a 1200x630 share card.
- **Color and guide**: a color palette and an HTML brand guide you can print to PDF.
- **Business cards**: front and back PNG, and a print PDF with 3mm bleed.
- **On your device**: brands are kept in IndexedDB. Nothing is uploaded.

## Links

- [Open app](https://app.livery.brainchild.studio)
- [Intro page](https://livery.brainchild.studio)

## Screen

![Editor with six proposed symbols](/works/livery/proposals.webp)

## At a glance

- Status: Live
- Started: 2026-12-07
- Log entries: 3
- Work page: [/works/livery](/works/livery)

The app opens with no login. For AI proposals, run `npx livery-bridge` (Node 18 or later) and paste the connection code it prints into the app settings. Without it, use the sample brands or the no-AI path (copy the prompt, paste the JSON).

## Next

- [Install](/docs/works/livery-install)
- [Use](/docs/works/livery-use)
