---
title: 규칙과 검사
nav: 규칙과 검사
section: AI 디자인 하네스 · 장별
kind: reference
summary: 화면이 지켜야 할 열두 가지 규칙과 검사기예요
order: 11
---

## 규칙과 검사기

규칙은 화면이 지켜야 할 약속이고, 검사기가 파일마다 지켰는지 확인해요. 규칙의 정본은 `rules/rules.ts` 하나예요. 사람이 읽는 문서, AI가 읽는 파일, 검사기가 모두 여기서 나와요. 규칙을 고치면 `pnpm rules:build`로 다시 만들어요.

| 규칙 | 내용 |
|---|---|
| `color/token-only` | 색은 토큰으로만 |
| `token/exists` | 있는 토큰만 |
| `type/scale` | 글자 크기는 정해진 단계 |
| `space/scale` | 간격은 4 의 배수 |
| `touch/min-44` | 누르는 곳은 44px 이상 |
| `contrast/aa` | 글자 대비 4.5:1 이상 |
| `number/tabular` | 바뀌는 숫자는 고정폭 |
| `copy/button-noun` | 버튼 문구는 명사형 |
| `copy/haeyo` | 안내 문장 말투 하나로 |
| `copy/hapsyo` | 합쇼체 앱은 합쇼체로 |
| `copy/no-emdash` | 긴 줄표 금지 |
| `a11y/label` | 아이콘 버튼과 입력창에 이름 |

## 규칙 잠깐 끄기

규칙을 잠깐 꺼야 할 때는 바로 앞 줄에 `// ds-allow 규칙이름: 사유`를 적어요.
