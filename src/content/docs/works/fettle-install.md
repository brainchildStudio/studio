---
title: Fettle install
nav: Install
section: Fettle
summary: Open it in a browser, add it with one line in Claude Code, or add it to your project in 2 steps.
order: 2
---

## Open in a browser

Nothing to install. It opens in a browser.

- [app.fettle.brainchild.studio](https://app.fettle.brainchild.studio)

## Install

There are two ways to add the rules and the checker to your project. You can also copy the commands from the [Install in your project](https://app.fettle.brainchild.studio/install) path in the app.

### One line in Claude Code

With Claude Code 2.1.275 or later and Node 18 or later, one line installs the plugin. Its hook checks a file right after it is saved, against the tokens it finds in your project.

```bash
claude plugin install fettle --marketplace brainchildStudio/fettle
```

In a terminal the same checks run with `npx @brainchildstudio/fettle <command>`. `init` finds your tokens and creates `ds-lint.config.json`, `DESIGN.md` and `llms.txt` without overwriting existing files, `lint` checks files and fixes with `--fix`, and `check` checks only the changed files, for pull requests.

```bash
npx @brainchildstudio/fettle init
npx @brainchildstudio/fettle lint src
```

### With the starter archive

To add it by hand, follow these steps.

#### 1. Unpack

Download [the starter archive (`fettle-starter.zip`)](https://app.fettle.brainchild.studio/fettle-starter.zip), put it in your project root and unpack it. Only files with the same name are overwritten.

```bash
unzip fettle-starter.zip
cp -R fettle-starter/. . && rm -r fettle-starter
```

#### 2. Merge the settings

This connects AI to the rules and lets it run the checks. Merge the hooks in `.claude/settings.snippet.json` into `.claude/settings.json`, and append `CLAUDE.md.snippet` to the bottom of `CLAUDE.md`.

## Check

If you see violations, the setup worked. Fix what can be fixed automatically with `--fix`. With the plugin, use `npx @brainchildstudio/fettle lint src` instead of the first command below.

```bash
node .fettle/ds-lint.mjs src
node .fettle/ds-lint.mjs --fix src
```

## Next

- [Use](/docs/works/fettle-use)
