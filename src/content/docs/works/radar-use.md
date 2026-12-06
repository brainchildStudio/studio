---
title: Tech Radar use
nav: Use
section: Tech Radar
summary: The way it is used, in 4 steps
order: 43
---

## 1. New posts, once a day

YouTube channels, subreddits, and Hacker News searches. Anything already seen is filtered out.

Leaves: `data/inbox/<date>.json`

**Command**

```bash
npm run collect
```

## 2. Three to five lines each, once

A small model summarizes every item once and caches it, so the picking step never reads a full transcript.

Leaves: `data/summaries/<id>.json`

**Command**

```bash
npm run summarize
```

## 3. Only what fits my own work

A Claude Code skill reads the summaries next to my project notes and keeps only what I can use.

Leaves: `data/digest/<date>.md`

**Skill, inside Claude Code**

```bash
/radar-digest
```

## 4. A digest at 8, every day

The three steps run in a row on my computer at 08:00 and leave one markdown file per day. Running since 2026-11-21.

A personal tool. No screen and no public address.

## Order of runs

1. **Collect** YouTube, Reddit, HN
2. **Summarize** 3 to 5 lines each
3. **Pick** Against my notes
4. **Digest** Every day at 08:00
