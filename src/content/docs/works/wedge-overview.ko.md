---
title: Wedge 웨지 개요
nav: 개요
section: Wedge 웨지
summary: 명령 한 줄로 팀이 AI 에이전트와 함께 쓰는 디자인 작업 웹을 세움
order: 51
---

## 무엇인가

명령 한 줄로 팀이 AI 에이전트와 함께 쓰는 디자인 작업 웹을 세움

홈, 토큰, 컴포넌트, 화면, 흐름도, 변경 기록, 리뷰, Figma 까지 여덟 페이지를 가진 Vite + React + TypeScript 앱이 만들어짐.

## 하는 일

- **토큰**: `tokens/tokens.json` 의 다이얼 몇 개가 밝게·어둡게 토큰 75개로 바뀜.
- **컴포넌트**: 다이얼을 따라가는 기본 12종. `pnpm lint` 가 화면이 토큰만 쓰는지 검사.
- **화면과 흐름도**: `src/screens/` 에 화면당 파일 하나, 각 화면의 `meta.next` 로 흐름도를 그림.
- **변경 기록과 리뷰**: 변경 기록은 `git log` 에서, 리뷰 댓글은 레포 안 JSON 파일로 저장. 서버 없음.
- **에이전트용 규칙**: `DESIGN.md`, `llms.txt`, `AGENTS.md` 와 스킬 여섯 개.
- **Figma**: `pnpm figma push | pull | read` 로 토큰을 Figma 변수로 보냈다가 되돌림.

## 화면

![웨지로 만든 앱의 홈 페이지](/works/wedge/home.webp)

## 한눈에

- 상태: 공개 (소개 https://wedge.brainchild.studio · npm create-wedge)
- 시작한 날: 2026-12-07
- 로그 기록: 1
- 작업 화면: [/works/wedge](/works/wedge)

공개. `npm create wedge my-design` 한 줄로 세움. 소스는 GitHub brainchildStudio/wedge(MIT).

## 다음

- [설치](/docs/works/wedge-install)
- [쓰는 법](/docs/works/wedge-use)
