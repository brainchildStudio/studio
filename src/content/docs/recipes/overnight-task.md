---
title: Hand AI a job before bed
summary: Change the brackets and copy. For AI tools that can edit files, such as Codex or Claude Code.
order: 3
---

## Prompt to copy

```prompt
Finish [the job] from start to end.
I'm away and can't answer questions midway.

Done means
- [the finished file or state]
- [something countable, like a number or a length]

You may
- Read and edit files inside [this folder]

You may not
- Touch files outside this folder, or delete originals
- Send, post or pay for anything
- Do extra work not listed above

If you get stuck
- Try the same problem twice at most, then leave it.
- Don't make up what you can't confirm. Write "not found".
- If sources disagree, keep both and tell me in the report.
- If only a forbidden action would solve it, stop there.

When finished, write [report.md] with
- What is done and what is not
- A check of each "done means" item
- What I need to look at myself
- Sources you used
```

These are the rules behind our automatic AI news reels, rewritten for other jobs.

## What happened when we tried it

We tested this with Codex on December 28. The longest run took 19 minutes, so we haven't confirmed a job that takes all night.

| Job | Result |
|---|---|
| Sort 8 files into a table | One row per file, with "not found" where the file had no answer |
| Find 100 cases on the web (gpt-5.6-luna, reasoning off) | 100 rows in 6 minutes, all unusable. It reused 10 sentences and made up the dates |
| Same prompt, 100 cases again (gpt-5.6-sol, high reasoning) | 19 minutes, 100 different cases. We could open 37 sources, and all 37 quotes came from the real posts. The other 63 were blocked or deleted, so we couldn't check them |

The prompt was the same. Changing the model and the reasoning setting changed the result a lot. We ran each only once, so yours may differ.

The first run was also told not to make things up and to stop short if needed. It made them up anyway. Its report called the file an unfinished draft, but did not say the sentences and dates were invented. In the second run, some quotes joined separate sentences or left words out.

For jobs that collect a lot from the web:

- Check which model and reasoning setting will run
- Ask for 10 first, then more if they look right
- Ask for the address and an exact quote for each
- Open the addresses afterwards and look for the quotes

## Before you sleep

- Is there a separate copy of the originals?
- Can the AI open only the folders and accounts it needs?
- Do sending and paying need your approval?
- Did you check your usage limit or spending cap?
- Did you try a small ten-minute job first?

> An AI can still ignore a "do not" in the prompt. Block important files and accounts in the tool's settings too.

## It worked if, in the morning

- You have both the file you asked for and report.md.
- The report says what is unfinished and what you need to check.
- Your original files are unchanged.

Open the result files yourself, not only the report. Repeated sentences or dates that run in order can mean they were made up.

## More

- [See what the studio makes](/)
- [Follow AI news on Instagram](https://www.instagram.com/brainchild.studio_official/)
