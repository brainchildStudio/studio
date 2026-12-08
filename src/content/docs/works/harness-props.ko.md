---
title: 속성
nav: 속성
section: AI 디자인 하네스 · 장별
kind: reference
summary: Widget, WidgetHeader, AnimatedNumber 가 받는 값
order: 16
---

## Widget

`Widget` 은 위젯의 바깥 틀. 나타날 때의 움직임, 마우스를 올리거나 눌렀을 때의 반응, 뒤에 번지는 빛을 맡고, 안쪽 내용은 자유롭게 채움.

| 이름 | 형식 | 기본값 | 설명 |
|---|---|---|---|
| `size` | small \| medium \| large \| xlarge | 필수 | 격자에서 차지하는 칸. 1x1, 2x1, 2x2, 4x2 |
| `index` | number | 0 | 격자 안의 순서. 등장 시간 차이를 정함 |
| `label` | string | 없음 | 스크린 리더가 읽는 이름 |
| `glow` | boolean \| 옵션 | 없음 | 올려 두면 뒤에 빛이 번짐 |
| `glowActive` | boolean | false | 올리지 않아도 빛을 켜 둠. 실시간 상태에 씀 |
| `pressable` | boolean | false | 누르면 살짝 눌림. 안에 버튼이 있는 위젯은 끔 |
| `onPress` | () => void | 없음 | 위젯을 눌렀을 때 호출됨 |
| `beam` | boolean \| 옵션 | 없음 | 테두리를 따라 도는 빛 |
| `surfaceClassName` | string | 없음 | 바탕을 통째로 바꿀 때 씀 |
| `className` | string | 없음 | 바깥 래퍼에 붙는 클래스 |

## WidgetHeader

위젯 맨 위 줄. 색 칩 아이콘과 이름을 한 줄로 놓음.

| 이름 | 형식 | 기본값 | 설명 |
|---|---|---|---|
| `icon` | ReactNode | 없음 | 색 칩 안의 아이콘 |
| `title` | ReactNode | 필수 | 위젯 이름 |
| `subtitle` | ReactNode | 없음 | 이름 아래 회색 한 줄 |
| `tint` | string | accent | 칩 색. `series-1` 같은 토큰 이름을 씀 |
| `extra` | ReactNode | 없음 | 오른쪽 끝에 붙는 칸 |

## AnimatedNumber

바뀌는 숫자에는 모두 이것을 씀. 자릿수가 굴러가는 시간은 모션 다이얼이 정함.

| 이름 | 형식 | 기본값 | 설명 |
|---|---|---|---|
| `value` | number | 필수 | 보여 줄 숫자 |
| `format` | Intl 형식 | 없음 | 천 단위, 퍼센트 같은 형식 |
| `prefix`, `suffix` | string | 없음 | 숫자 앞뒤에 붙는 글자 |
| `trend` | -1 \| 0 \| 1 | 자동 | 자릿수가 돌아가는 방향 |
| `willChange` | boolean | false | 초당 여러 번 바뀌는 숫자에만 켬 |
