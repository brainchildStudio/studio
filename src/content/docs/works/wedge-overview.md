---
title: Wedge overview
nav: Overview
section: Wedge
summary: One command scaffolds a design workspace your team shares with AI agents.
order: 51
---

## What it is

One command scaffolds a design workspace your team shares with AI agents.

You get a Vite + React + TypeScript app with nine pages: home, tokens, components, screens, flows, changes, review, Figma and rules.

## What it does

- **Tokens**: a few dials in `tokens/tokens.json` become 77 tokens for light and dark.
- **Components**: 12 basics that follow the dials. `pnpm lint` keeps screens on tokens.
- **Screens and flows**: one file per screen in `src/screens/`, with flows drawn from each screen's `meta.next`.
- **Changes and review**: a change log from `git log`, and review comments saved as JSON files in the repo, with no server.
- **Rules for agents**: `DESIGN.md`, `llms.txt`, `AGENTS.md` and six skills.
- **Figma**: `pnpm figma push | pull | read` sends tokens to Figma variables and back.

## Links

- [Landing](https://wedge.brainchild.studio)
- [Source](https://github.com/brainchildStudio/wedge)

## Screen

![Home page of a generated Wedge app](/works/wedge/home.webp)

## At a glance

- Status: Past work
- Started: 2026-12-07
- Work page: [/works/wedge](/works/wedge)

Live. Run `npm create wedge my-design`. Source on GitHub at brainchildStudio/wedge (MIT).

## Next

- [Install](/docs/works/wedge-install)
- [Use](/docs/works/wedge-use)
