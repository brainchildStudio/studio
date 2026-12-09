---
title: Wedge 웨지 쓰는 법
nav: 쓰는 법
section: Wedge 웨지
summary: 쓰는 순서는 4단계예요
order: 53
---

## 1. 명령 한 줄, 아홉 페이지

`npm create wedge my-design`을 실행한 뒤 `pnpm install`, `pnpm dev`를 실행하세요. 홈, 토큰, 컴포넌트, 화면, 흐름도, 변경 기록, 리뷰, Figma, 규칙까지 아홉 페이지가 열려요.

![웨지로 만든 앱의 홈 페이지](/works/wedge/home.webp)

## 2. 다이얼 몇 개가 토큰 75개로

브랜드, 보조색, 무채색 온도, 반경, 글자 크기 단계, 밀도는 `tokens/tokens.json`에 있어요. 밝게·어둡게 토큰 75개가 되고, 기본 컴포넌트 12종이 따라가요.

- 토큰 75
- 컴포넌트 12

![다이얼이 있는 토큰 페이지](/works/wedge/tokens.webp)

![기본 컴포넌트 12종이 보이는 컴포넌트 페이지](/works/wedge/components.webp)

## 3. 화면당 파일 하나, 에이전트 하나

화면은 `src/screens/`의 파일 하나이고, 각 화면의 `meta.next`로 흐름도를 그려요. `DESIGN.md`, `llms.txt`, `AGENTS.md`와 스킬 여섯 개가 에이전트에게 규칙을 알려요. `pnpm lint`는 화면이 토큰만 쓰는지 검사하고, `pnpm shots`는 폰 390·PC 1440을 찍어 넘침, 작은 터치 영역, 낮은 대비를 잡아요.

![화면 파일 목록이 보이는 화면 페이지](/works/wedge/screens.webp)

## 4. 리뷰는 레포 안에, 토큰은 Figma 로

리뷰 댓글은 레포 안 JSON 파일로 저장해요. 서버는 없어요. `pnpm figma push`는 토큰을 Figma 변수로 보내고, `pull`은 되돌리고, `read`는 읽어요.

![댓글이 달린 리뷰 페이지](/works/wedge/review.webp)

![push 와 pull 이 있는 Figma 페이지](/works/wedge/figma.webp)

## 알아 둘 것

- 오픈 소스이고 MIT예요
- Node 20 이상과 pnpm이 필요해요
