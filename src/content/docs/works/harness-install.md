---
title: AI Design Harness install
nav: Install
section: AI Design Harness
summary: Open it in a browser, or add it to your project in 2 steps.
order: 12
---

## Open in a browser

Nothing to install. It opens in a browser.

- [app.harness.brainchild.studio](https://app.harness.brainchild.studio)

## Install

How to add the rules and the checker to your React project. You can also copy the command from the [Install in your project](https://app.harness.brainchild.studio/install) path in the app. To add it by hand, follow these steps.

### 1. Unpack

Download [the starter archive (`harness-starter.zip`)](https://app.harness.brainchild.studio/harness-starter.zip), put it in your project root and unpack it. Only files with the same name are overwritten.

```bash
unzip harness-starter.zip
cp -R harness-starter/. . && rm -r harness-starter
```

### 2. Merge the settings

This connects AI to the rules and lets it run the checks. Merge the hooks in `.claude/settings.snippet.json` into `.claude/settings.json`, and append `CLAUDE.md.snippet` to the bottom of `CLAUDE.md`.

## Check

If you see violations, the setup worked. Fix what can be fixed automatically with `--fix`.

```bash
node .harness/ds-lint.mjs src
node .harness/ds-lint.mjs --fix src
```

## Next

- [Use](/docs/works/harness-use)
