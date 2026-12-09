---
title: Pinch use
nav: Use
section: Pinch
summary: How to use it, in 6 steps.
order: 33
---

## 1. Five characters, twelve icons

Choose a character or a clay icon from the list. It opens in a 3D view you can turn.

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

## 4. AI icon

Describe the icon. AI writes an icon definition and headless Blender builds a .glb. One to three candidates appear side by side, and you pick one. Blender then renders a front, 3/4 and side sheet, and the agent looks at it and fixes flaws, up to 2 rounds.

- 1 to 3 candidates
- Clay or puffy

![Clay icons in the Pinch asset list](/works/pinch/02-icons.webp)

## 5. Blender

Save a .glb or .blend into the Blender folder and the screen updates. A .blend is converted by headless Blender, with its animation and materials kept. One click sends the current scene to Blender Cycles for a high-quality render.

**Blender folder to watch**

```text
~/Pinch/inbox
```

![A model saved from Blender, shown in Pinch with the Blender folder watching](/works/pinch/06-blender-folder.webp)

## 6. A clean transparent PNG

Pick 512, 1024, or 2048 and export. Several angles at once come out as one zip.

![Export panel with size choices and a saved file notice](/works/pinch/05-export-png.webp)

## Good to know

- The intro page is public.
- The app runs with a local AI bridge. Blender features need Blender installed.
