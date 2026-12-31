---
title: Fettle 쓰는 법
nav: 쓰는 법
section: Fettle
summary: 쓰는 순서는 5단계예요
order: 3
---

## 1. 규칙 정본 한 곳

규칙 열두 개가 파일 하나에 있어요. 사람과 AI, 검사기가 같은 글을 DESIGN.md와 llms.txt로 읽어요.

- 규칙 12개
- rules.ts

**규칙이 다루는 것**

- `color/token-only` 색은 토큰으로만
- `token/exists` 있는 토큰만
- `type/scale` 글자 크기는 정해진 단계
- `space/scale` 간격은 4의 배수
- `touch/min-44` 누르는 곳은 44px 이상
- `contrast/aa` 글자 대비 4.5:1 이상
- `number/tabular` 바뀌는 숫자는 고정폭
- `copy/button-noun` 버튼 문구는 명사형
- `copy/haeyo` 안내 문장 말투 하나로
- `copy/hapsyo` 합쇼체 앱은 합쇼체로
- `copy/no-emdash` 긴 줄표 금지
- `a11y/label` 아이콘 버튼과 입력창에 이름

## 2. 일부러 규칙을 어긴 화면

색을 직접 적고 간격과 대비를 어긴 송금 확인 화면이에요. [규칙으로 검사](https://app.fettle.brainchild.studio/check) 길에 붙여 넣으면 검사기가 위반 42건을 찾아 번호 핀으로 표시해요.

- color/token-only 13
- space/scale 10
- contrast/aa 6

**파일 검사 명령**

```bash
npx @brainchildstudio/fettle lint <파일>
```

![규칙으로 검사 전. 송금 화면에 위반 42건 핀](/works/fettle/before.webp)

## 3. 판단 없이 고쳐지는 18건

`fettle lint --fix`가 글자 크기, 간격, 숫자 정렬, 버튼 문구를 고쳐요. 글자가 안 보이게 될 수 있는 색과 판단이 필요한 것까지 24건이 남아요.

- 42 → 24

![자동 고침 뒤. 18건 고침, 24건 남음](/works/fettle/fix.webp)

## 4. 남은 24건은 손으로

색, 대비, 이름표, 누르는 영역은 직접 고쳐서 0건으로 만들어요. Claude Code에서는 훅이 편집 직후마다 같은 검사를 실행해요.

- 24 → 0

![손질 뒤. 위반 0건](/works/fettle/final.webp)

## 5. 다이얼 직접 돌려 보기

[다이얼로 스타일](https://app.fettle.brainchild.studio/style) 길에서 다이얼을 돌려 보세요. 다이얼을 돌리면 위젯 39개와 컴포넌트 75개가 함께 바뀌어요. 앞의 세 단계는 [규칙으로 검사](https://app.fettle.brainchild.studio/check) 길에서 그대로 확인할 수 있어요.

[app.fettle.brainchild.studio](https://app.fettle.brainchild.studio)
