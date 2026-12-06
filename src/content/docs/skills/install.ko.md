---
title: Studio Skills 설치
nav: 설치
summary: Claude Code, Codex 로 화면을 만드는 디자이너용 에이전트 스킬 여섯
order: 1
---

## 무엇인가

짧은 스킬 여섯 묶음. 스킬 하나가 `SKILL.md` 하나 든 폴더.

## 설치

필요한 스킬 폴더를 프로젝트에 복사.

```bash
# Claude Code (프로젝트)
cp -r */ .claude/skills/
```

```bash
# Codex
cp -r */ .agents/skills/
```

모든 프로젝트에 쓰려면 `~/.claude/skills/` 로 복사. `SKILL.md` 가 있는 폴더만 쓰임.

## 스킬

| 스킬 | 하는 일 |
|---|---|
| [look-first](/docs/skills/look-first) | 레퍼런스를 먼저 직접 캡처해 보고 만들기 |
| [one-screen-one-agent](/docs/skills/one-screen-one-agent) | 화면마다 디자인 에이전트 하나 |
| [samples-first](/docs/skills/samples-first) | 샘플을 프로젝트 밖에서 먼저 보여 주기 |
| [copy-measured-values](/docs/skills/copy-measured-values) | 「템플릿처럼」은 원본 값 그대로 |
| [headless-check](/docs/skills/headless-check) | Playwright 로 폰 폭 확인 |
| [screen-copy-ko](/docs/skills/screen-copy-ko) | 한국어 화면 문구 규칙 |

## 받기

묶음 내려받기는 준비 중. 그동안은 스킬 문서의 순서대로 `SKILL.md` 를 직접 써서 사용.
