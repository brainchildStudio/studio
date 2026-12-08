---
title: Measure
summary: 실제 사이트를 헤드리스로 재서 디자인 토큰으로
order: 3
---

## 결과 보기

[/tools/measure/sample/](/tools/measure/sample/)

웹에서는 샘플 결과만 보여 줘요. 실측은 내 컴퓨터에서 CLI로 실행해요.

## 쓰는 법

```bash
pnpm install            # 처음 한 번
node measure.mjs <url 또는 파일 경로> [--out 폴더]
```

주소를 390, 1440 두 폭으로 열어 computed style을 읽고, 비슷한 값을 단계로 묶어요. 헤드리스로만 실행해요.

## 출력

| 파일 | 내용 |
|---|---|
| `tokens.json` | 묶은 토큰 전체 |
| `tokens.css` | CSS 변수 |
| `DESIGN.md` | 표, AI에 붙여 넣을 때 쓰는 머리말 |
| `report.html` | 색 칩, 글자 단계 미리보기 |

## 쓰는 규칙

- 결과는 참고용이에요. 역할과 단계만 가져와서 내 값으로 바꿔 쓰세요.
- AI에 붙여 넣을 때 `DESIGN.md` 머리말은 지우지 마세요.

## 알려진 한계

- `color()`, `oklch()` 색은 건너뛰어요.
- 로그인 뒤 화면, 호버와 포커스 상태는 재지 않아요.
- 면 역할은 면적 가중이라 바탕과 면이 뒤바뀔 수 있어요. `tokens.json`의 비중도 함께 보세요.

## 받기

CLI 내려받기는 준비 중이에요.
