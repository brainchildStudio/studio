---
title: Pinch use
nav: Use
section: Pinch
summary: How to use it, in 7 steps.
order: 33
---

## 1. Five characters, 74 icons

Choose a character or an icon from the list. Icons come as 12 base ones plus UI, money, game and home sets. It opens in a 3D view you can turn.

![Pinch bench with a character in the 3D view](/works/pinch/01-menchi.webp)

## 2. Set the angle, change the finish

Front, 3/4, side, back, or top. Four finishes: original, clay, glossy, glass. Only the main color family changes, so the face stays as it is.

- 5 angles
- 4 finishes

![A character with a changed color and face](/works/pinch/03-tint-face.webp)

## 3. Say it in words

A local bridge runs Claude or Codex on your own computer, with no API key. Describe the change in words. It is checked as action JSON and then applied to the scene.

**Request to try**

```text
Turn to the side, white background, export at 1024
```

![AI tab in Pinch with Claude and Codex choices](/works/pinch/04-ai.webp)

## 4. Draw a sheet, then model it

Choose icon or character and describe it. GPT draws 2 candidate sheets: front, 3/4 and side for an icon, five directions for a character. Pick one, draw again, or upload your own picture.

![Two candidate sheets of a gift box, with draw again and use this sheet buttons](/works/pinch/08-sheet.webp)

An agent, Claude or Codex, then builds the model in Blender from the sheet. Each round renders the same views and shows sheet, model and overlap side by side with scores, and the agent fixes what is off. For icons the scores cover silhouette, color regions, proportions, holes and detail. It stops after 3 rounds or when the criteria are met. Then you finish to add it as an asset, run one more round, or fix it with a note.

- Sheet first
- Up to 3 rounds
- Claude or Codex

![Round boards with sheet, model and overlap side by side, and scores for front, 3/4 and side](/works/pinch/09-rounds.webp)

The older way is still there as a helper. AI writes an icon definition and headless Blender builds 1 to 3 candidates, in clay or puffy style, with self-review up to 2 rounds.

![Clay icons in the Pinch asset list](/works/pinch/02-icons.webp)

## 5. Blender

Save a .glb or .blend into the Blender folder and the screen updates. A .blend is converted by headless Blender, with its animation and materials kept. For a high-quality render, one click sends the current scene to Blender Cycles (Metal GPU). Fast is 48 spp and final is 128 spp, about 10 seconds at 1024px, shown against the web PNG.

**Blender folder to watch**

```text
~/Pinch/inbox
```

![A model saved from Blender, shown in Pinch with the Blender folder watching](/works/pinch/06-blender-folder.webp)

## 6. A clean transparent PNG

Pick 512, 1024, or 2048 and export. Several angles at once come out as one zip.

![Export panel with size choices and a saved file notice](/works/pinch/05-export-png.webp)

## 7. One character, one sticker pack

Switch from the bench to character pack, and a character gets one pack. Five steps take it through:

1. Character: make it from a picture, pick it from the library, or import a .glb.
2. Refine together: change it with words and adopt a version.
3. Emotions: pick from an emotion preset and adjust pose and face. Load an emotion list file, or choose one from `~/Pinch/presets`.
4. Stickers: render 3 first, then the rest, and redo any cell.
5. Pack: a spec check, then one zip.

Each sticker is 320px square with 4 frames, 150KB or less, on a transparent background. Rendering needs Blender, ffmpeg, img2webp and cwebp.

**Folder for emotion preset files**

```text
~/Pinch/presets
```
## Good to know

- The intro page is public.
- The app runs with a local AI bridge. Blender features need Blender installed.
- The bridge uses no API key. Sheets are drawn by `codex exec`, so each sheet uses your ChatGPT plan limit.
- Files you make stay in your own copy and are not committed to git. See [Install](/docs/works/pinch-install) for where they go.
