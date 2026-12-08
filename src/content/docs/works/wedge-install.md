---
title: Wedge install
nav: Install
section: Wedge
summary: One command creates the workspace. Needs Node 20 or newer and pnpm.
order: 52
---

## Status

Released as open source (MIT). Install with the steps below. Source: https://github.com/brainchildStudio/wedge

## Before you start

- Node 20 or newer
- pnpm

## Install

### Create and run

```bash
npm create wedge my-design
cd my-design
pnpm install
pnpm dev
```

The generator asks for a name, a brand color and a language (Korean or English).

### Start from a reference site

Pass `--from` with a URL, then measure it to fill the first tokens.

```bash
npm create wedge my-design -- --from https://example.com
cd my-design
pnpm install
pnpm measure --write
```

`pnpm measure <url> --write` can also be run later with any address. It reads the site with Chrome and writes first tokens.

### Options

Skip the questions by passing options.

```bash
npm create wedge my-design -- --yes --name "My Design" --color "#4f46e5" --secondary "#ec4899" --lang en --repo owner/name --from https://example.com
```

- `--yes`: accept the defaults and skip the questions
- `--name`: the workspace name
- `--color`: brand color
- `--secondary`: secondary color
- `--lang`: `ko` or `en`
- `--repo`: the GitHub repo as `owner/name`
- `--from`: a reference site address

## Check

`pnpm dev` opens the app with its eight pages.

## Troubleshooting

- **`pnpm measure` fails**: it needs Chrome installed. `pnpm shots` also captures pages, so check Chrome there too.
- **Command not found**: check `node -v` is 20 or newer, and that pnpm is installed.

## Next

- [Use](/docs/works/wedge-use)
