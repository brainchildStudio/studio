---
title: Pinch install
nav: Install
section: Pinch
summary: Run it locally with pnpm. The intro page is open in a browser.
order: 32
---

## Open in a browser

The intro page is public.

- [pinch.brainchild.studio](https://pinch.brainchild.studio)

## Run it locally

The app is a web editor with a local AI bridge. Get the source from [github.com/brainchildStudio/pinch](https://github.com/brainchildStudio/pinch).

```bash
git clone https://github.com/brainchildStudio/pinch.git
cd pinch
pnpm install
pnpm dev      # app at http://localhost:5173
pnpm bridge   # AI bridge at http://127.0.0.1:8787, only for the AI panel
```

Then open http://localhost:5173 in a browser.

## What the AI bridge needs

- The bridge starts your local `claude -p` and `codex exec`. It uses no API key.
- New icons need headless Blender (`/opt/homebrew/bin/blender`) and the harness builder.
- Environment variables: `HARNESS` (where the harness repo is, required to make new icons), `BLENDER` and `BRIDGE_PORT`.

## Check

```bash
pnpm test    # action parser, icon definition check, prompts
pnpm build   # type check and build
```

## Next

- [Use](/docs/works/pinch-use)
