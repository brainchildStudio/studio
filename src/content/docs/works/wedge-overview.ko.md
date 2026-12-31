---
title: Wedge 웨지 개요
nav: 개요
section: Wedge 웨지
summary: 명령 한 줄로 팀이 AI 에이전트와 함께 쓰는 디자인 작업 웹을 세워요
order: 51
---

## 무엇인가

명령 한 줄로 팀이 AI 에이전트와 함께 쓰는 디자인 작업 웹을 세워요.

홈, 토큰, 컴포넌트, 화면, 흐름도, 변경 기록, 리뷰, Figma, 규칙까지 아홉 페이지를 가진 Vite + React + TypeScript 앱이 만들어져요.

## 하는 일

- **토큰**: `tokens/tokens.json`의 다이얼 몇 개가 라이트·다크 토큰 77개로 바뀌어요.
- **컴포넌트**: 다이얼을 따라가는 기본 12종이 있어요. `pnpm lint`가 화면이 토큰만 쓰는지 검사해요.
- **화면과 흐름도**: `src/screens/`에 화면당 파일 하나를 두고, 각 화면의 `meta.next`로 흐름도를 그려요.
- **변경 기록과 리뷰**: 변경 기록은 `git log`에서 가져오고, 리뷰 댓글은 레포 안 JSON 파일로 저장해요. 서버는 없어요.
- **에이전트용 규칙**: `DESIGN.md`, `llms.txt`, `AGENTS.md`와 스킬 여섯 개가 있어요.
- **Figma**: `pnpm figma push | pull | read`로 토큰을 Figma 변수로 보냈다가 되돌려요.

## 링크

- [소개 페이지](https://wedge.brainchild.studio)
- [소스](https://github.com/brainchildStudio/wedge)

## 화면

![웨지로 만든 앱의 홈 페이지](/works/wedge/home.webp)

## 한눈에

- 상태: 지난 작업
- 시작한 날: 2026-12-07
- 작업 화면: [/works/wedge](/works/wedge)

공개했어요. `npm create wedge my-design` 한 줄로 세워요. 소스는 GitHub brainchildStudio/wedge(MIT)예요.

## 다음

- [설치](/docs/works/wedge-install)
- [쓰는 법](/docs/works/wedge-use)
