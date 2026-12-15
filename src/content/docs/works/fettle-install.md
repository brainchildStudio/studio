---
title: Fettle install
nav: Install
section: Fettle
summary: Open it in a browser, or add it to your project in 2 steps.
order: 2
---

## Open in a browser

Nothing to install. It opens in a browser.

- [app.fettle.brainchild.studio](https://app.fettle.brainchild.studio)

## Install

How to add the rules and the checker to your React project. You can also copy the command from the [Install in your project](https://app.fettle.brainchild.studio/install) path in the app. To add it by hand, follow these steps.

### 1. Unpack

Download [the starter archive (`fettle-starter.zip`)](https://app.fettle.brainchild.studio/fettle-starter.zip), put it in your project root and unpack it. Only files with the same name are overwritten.

```bash
unzip fettle-starter.zip
cp -R fettle-starter/. . && rm -r fettle-starter
```

### 2. Merge the settings

This connects AI to the rules and lets it run the checks. Merge the hooks in `.claude/settings.snippet.json` into `.claude/settings.json`, and append `CLAUDE.md.snippet` to the bottom of `CLAUDE.md`.

## Check

If you see violations, the setup worked. Fix what can be fixed automatically with `--fix`.

```bash
node .fettle/ds-lint.mjs src
node .fettle/ds-lint.mjs --fix src
```

## Next

- [Use](/docs/works/fettle-use)
