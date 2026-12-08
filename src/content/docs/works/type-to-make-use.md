---
title: type-to-make use
nav: Use
section: type-to-make
summary: How to use it, in 4 steps.
order: 23
---

## 1. Start with the black window

A practice terminal runs inside the page. Type help, then ls, and see what one line does before touching your own computer.

- Chapter 1 of 6

**First command**

```bash
help
```

![Play view of type-to-make with a practice terminal window](/works/type-to-make/live.webp)

## 2. Three tools, one line each

Claude Code, Codex, and Gemini CLI. Copy the line for the one you want. When the last line prints a version number, it worked.

**Claude Code**

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

**Codex**

```bash
npm i -g @openai/codex
```

**Gemini CLI**

```bash
npm install -g @google/gemini-cli
```

**Check install**

```bash
claude --version
```

> The npm lines need Node.js first.

## 3. A first request that changes nothing

Move into a work folder, start the tool, and ask it to describe the folder. A request that edits no files is the safe one to begin with.

**Start**

```bash
claude
```

**First request**

```text
Tell me what's in this folder
```

![Reading view of type-to-make with the chapter list](/works/type-to-make/plain.webp)

## 4. Open the guide here

Six chapters in two views, one to play in and one to read. It installs as a web app and opens offline.

[type-to-make.brainchild.studio](https://type-to-make.brainchild.studio)
