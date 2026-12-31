---
title: type-to-make use
nav: Use
section: type-to-make
summary: How to use it, in 4 steps.
order: 73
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

Claude Code, Codex, and Antigravity CLI. Copy the line for the one you want and run it. Then open a new terminal window, and when the version command prints a number, it worked.

**Claude Code**

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

**Codex**

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

**Antigravity CLI**

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

**Check install**

```bash
claude --version
```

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
