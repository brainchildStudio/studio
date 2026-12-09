---
title: Livery install
nav: Install
section: Livery
summary: Open the app in a browser. For AI proposals, run the local bridge with one command.
order: 42
---

## Status

Live. The local bridge for AI proposals is on npm as `livery-bridge`.

## Before you start

- A browser for the app. Brands are saved on that device.
- Claude Code or Codex installed and signed in on your computer. No API key is needed.
- A small local bridge that runs on your computer and lets the app call Claude Code or Codex. It only accepts requests from your own machine and the Livery app, and every request needs the connection code.

## Open in a browser

The app opens with nothing to install.

- [app.livery.brainchild.studio](https://app.livery.brainchild.studio)

## Turn on AI proposals

Needs Node.js 18 or later.

```bash
npx livery-bridge
```

It prints a connection code each time it starts. Paste it into the connection code field in the app settings. The bridge listens on `127.0.0.1` only.

## Without an AI

The app can still be used without the bridge. Copy the prompt, run it in any AI, and paste the JSON back to get the same six proposals.

## Next

- [Use](/docs/works/livery-use)
