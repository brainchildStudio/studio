---
title: Figma 연결
nav: Figma 연결
section: Fettle · 장별
kind: reference
summary: 다이얼의 토큰을 Figma 변수로 넣고 다시 가져와요
order: 10
---

## 개요

다이얼에서 만든 토큰을 Figma 변수로 넣고, 디자이너가 Figma에서 바꾼 값을 다시 다이얼로 가져와요. 코드와 Figma가 같은 값을 써요. Figma 쪽 작업은 Figma MCP가 연결된 AI가 해요.

## 1. Figma에 넣기

지금 다이얼 주소를 넘기면 넣기 스크립트가 만들어져요. AI가 이 스크립트를 Figma MCP의 `use_figma`로 실행해요. 같은 이름의 변수는 새로 만들지 않고 고쳐 써요.

```bash
pnpm figma push "?preset=blue"
# build/figma/push.js 를 use_figma 로 실행
```

## 2. Figma에서 가져오기

읽기 스크립트를 실행한 결과를 파일로 저장해 `read`에 넘기면, 바뀐 값만 골라 다이얼 주소로 알려 줘요. 그 주소를 열면 사이트가 Figma 값으로 바뀌어요.

```bash
pnpm figma pull
# build/figma/pull.js 를 use_figma 로 실행하고 결과를 pulled.json 으로 저장
pnpm figma read pulled.json "?preset=blue"
```

## 3. 컴포넌트와 위젯 넣기

컴포넌트 스크립트도 `use_figma`로 실행해요. 위젯 화면은 캡처 ID를 분야 수만큼 받은 뒤 헤드리스 브라우저로 찍어 보내요.

```bash
pnpm figma components
# build/figma/components.js 를 use_figma 로 실행
node scripts/figma-capture-widgets.mjs <promptId> <캡처ID...>
```

## Figma에 생기는 것

| 이름 | 설명 |
|---|---|
| Fettle 원시 | 색 단계, 간격, 모서리, 글자 크기, 글꼴, 모션 시간. 값만 있고 고르는 목록에는 안 나와요 |
| Fettle 시맨틱 | 바탕, 글자, 선, 브랜드 색, 등락색, 차트 색. 원시 색을 가리키고, 쓰는 자리(채우기, 글자, 선)에서만 골라져요 |
| 개발 모드 이름 | 변수마다 `var(--accent-default)` 같은 CSS 이름이 붙어 개발 모드에서 바로 보여요 |
| Fettle 컴포넌트 | 버튼(4종, 2크기), 배지, 입력칸, 카드, 목록 줄, 위젯 틀. 색, 모서리, 간격, 글자 크기가 모두 변수에 묶여, 다이얼을 바꿔 다시 넣으면 같이 바뀌어요 |
| 위젯 화면 | 위젯 39개를 분야별로 캡처해 고칠 수 있는 레이어로 넣어요. 생김새를 참고하는 버전이라 변수와는 묶이지 않아요 |

Figma 무료 플랜은 컬렉션 하나에 모드를 하나만 둘 수 있어요. 그래서 다크 테마 값은 「Fettle 시맨틱 어둡게」 컬렉션에 따로 들어가요. 유료 플랜에서는 한 컬렉션 안에 라이트와 다크 두 모드로 들어가요.

바탕 종류, 등락색 방식, 테마처럼 Figma 변수에 없는 값은 가져올 때 지금 다이얼 그대로 둬요.
