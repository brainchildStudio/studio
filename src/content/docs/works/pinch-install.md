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
```

For the AI panel, open a second terminal in the `pinch` folder and start the bridge.

```bash
pnpm bridge   # AI bridge at http://127.0.0.1:8787
```

Then open http://localhost:5173 in a browser. Open the app through `pnpm dev`, because only that server hands the bridge token to the page (see below).

## What the AI bridge needs

- The bridge starts your local `claude -p` and `codex exec`. It uses no API key.
- Reference sheets are drawn by `codex exec`, so each sheet uses your ChatGPT plan limit.
- Modeling and new icons need headless Blender (`/opt/homebrew/bin/blender`) and the Fettle builder.
- Character pack stickers also need `ffmpeg`, `img2webp` and `cwebp` (`brew install webp ffmpeg`).
- Environment variables: `HARNESS` (where the Fettle repo is, required to make new icons), `BLENDER`, `BRIDGE_PORT`, `PINCH_APP_PORT` (the app port, 5173 by default; give the bridge the same value if the app runs on another port) and `VITE_BRIDGE_PORT`.

## What the bridge trusts

- It accepts only requests whose Host is `127.0.0.1:port` or `localhost:port` and whose Origin is the app address (`http://localhost:5173` or `http://127.0.0.1:5173`). A page on another port of the same computer is refused.
- A POST must be `application/json` or `application/octet-stream`.
- The bridge makes a random token each time it starts and writes it to `.bridge/token-<port>`. Every request must send it as `x-pinch-token`. Only the `pnpm dev` server hands the token to the app page, and the page picks up the new token by itself when you restart the bridge.
- A Blender script that AI writes is checked first (only `bpy`, `bmesh`, `math` and `mathutils` imports), then runs inside macOS `sandbox-exec`: no network, writes only to that run's work folder and the temp folders, and no reading of your home folder except the Pinch scripts, the Fettle folder and Blender's own settings. Files outside your home folder can still be read. The sandbox profile starts from allow-default, so only `open`, `osascript` and `launchctl` are blocked from running, and a stricter deny-default one is only designed so far. It covers the AI's Blender scripts on macOS only.

## Where files go

- Reference sheets are saved in `public/models/generated/sheets/`.
- Run records stay in `.bridge/runs/`, outside `public/`. Only checked images and .glb files are copied to `public/models/generated/runs/`.
- Rendered stickers are kept in `.bridge/stickers/`, and the character packs themselves are kept in this browser.
- The Blender folder is `~/Pinch/inbox`, and emotion preset files go in `~/Pinch/presets`.
- None of it is committed to git.

## Check

```bash
pnpm test    # action parser, icon definition check, prompts, sheet overlap score and request check
pnpm build   # type check and build
```

## Next

- [Use](/docs/works/pinch-use)
