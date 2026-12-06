---
title: Install Studio Skills
nav: Install
summary: Six agent skills for designers who build screens with Claude Code or Codex.
order: 1
---

## What it is

A pack of six short skills. Each one is a folder with a single `SKILL.md`.

## Install

Copy the skill folders you want into your project.

```bash
# Claude Code (project)
cp -r */ .claude/skills/
```

```bash
# Codex
cp -r */ .agents/skills/
```

To use them in every project, copy into `~/.claude/skills/` instead. Only folders with a `SKILL.md` matter.

## Skills

| Skill | What it does |
|---|---|
| [look-first](/docs/skills/look-first) | Capture a reference yourself before building or delegating |
| [one-screen-one-agent](/docs/skills/one-screen-one-agent) | Give each screen to its own design agent |
| [samples-first](/docs/skills/samples-first) | Show samples outside the project first |
| [copy-measured-values](/docs/skills/copy-measured-values) | "Like this template" means its real values |
| [headless-check](/docs/skills/headless-check) | Phone-width check with Playwright |
| [screen-copy-ko](/docs/skills/screen-copy-ko) | Rules for Korean screen copy |

## Download

The pack download is coming soon. Each skill page has the steps, so you can write the `SKILL.md` yourself until then.
