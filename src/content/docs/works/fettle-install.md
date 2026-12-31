---
title: Fettle install
nav: Install
section: Fettle
summary: Open it in a browser, add it with one line in Claude Code, or add it to your project with npx.
order: 2
---

## Open in a browser

Nothing to install. It opens in a browser.

- [app.fettle.brainchild.studio](https://app.fettle.brainchild.studio)

## Install

Add the rules and the checker with the Claude Code plugin or with npx. You can also copy the commands from the [Install in your project](https://app.fettle.brainchild.studio/install) path in the app.

### One line in Claude Code

With Claude Code 2.1.275 or later and Node 18 or later, one line installs the plugin. Its hook checks a file right after it is saved, against the tokens it finds in your project.

```bash
claude plugin install fettle --marketplace brainchildStudio/fettle
```

### npx in a terminal

Without Claude Code, use `npx @brainchildstudio/fettle <command>`. `init` finds your token file and creates `ds-lint.config.json`, plus `DESIGN.md` and `llms.txt` when tokens are found. Existing files are never overwritten. `lint` checks files and fixes with `--fix`, and `check` checks only the changed files, for pull requests.

```bash
npx @brainchildstudio/fettle init
```

## Check

If you see violations, the setup worked. Fix what can be fixed automatically with `--fix`. If 0 files were checked, nothing has been checked yet. Add the folder to check, as in `lint app`.

```bash
npx @brainchildstudio/fettle lint
npx @brainchildstudio/fettle lint --fix
```

## Next

- [Use](/docs/works/fettle-use)
