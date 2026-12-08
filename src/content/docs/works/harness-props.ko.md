---
title: 속성
nav: 속성
section: AI 디자인 하네스 · 장별
kind: reference
summary: Widget, WidgetHeader, AnimatedNumber가 받는 값이에요
order: 6
---

## Widget

`Widget`은 위젯의 바깥 틀이에요. 나타날 때의 움직임, 마우스를 올리거나 눌렀을 때의 반응, 뒤에 번지는 빛을 맡고, 안쪽 내용은 자유롭게 채워요.

| 이름 | 형식 | 기본값 | 설명 |
|---|---|---|---|
| `size` | small \| medium \| large \| xlarge | 필수 | 격자에서 차지하는 칸. 1x1, 2x1, 2x2, 4x2 |
| `index` | number | 0 | 격자 안의 순서예요. 등장 시간 차이를 정해요 |
| `label` | string | 없음 | 스크린 리더가 읽는 이름이에요 |
| `glow` | boolean \| 옵션 | 없음 | 올려 두면 뒤에 빛이 번져요 |
| `glowActive` | boolean | false | 올리지 않아도 빛을 켜 둬요. 실시간 상태에 써요 |
| `pressable` | boolean | false | 누르면 살짝 눌려요. 안에 버튼이 있는 위젯은 꺼요 |
| `onPress` | () => void | 없음 | 위젯을 눌렀을 때 호출돼요 |
| `beam` | boolean \| 옵션 | 없음 | 테두리를 따라 도는 빛이에요 |
| `surfaceClassName` | string | 없음 | 바탕을 통째로 바꿀 때 써요 |
| `className` | string | 없음 | 바깥 래퍼에 붙는 클래스예요 |

## WidgetHeader

위젯 맨 위 줄이에요. 색 칩 아이콘과 이름을 한 줄로 놓아요.

| 이름 | 형식 | 기본값 | 설명 |
|---|---|---|---|
| `icon` | ReactNode | 없음 | 색 칩 안의 아이콘이에요 |
| `title` | ReactNode | 필수 | 위젯 이름이에요 |
| `subtitle` | ReactNode | 없음 | 이름 아래 회색 한 줄이에요 |
| `tint` | string | accent | 칩 색이에요. `series-1` 같은 토큰 이름을 써요 |
| `extra` | ReactNode | 없음 | 오른쪽 끝에 붙는 칸이에요 |

## AnimatedNumber

바뀌는 숫자에는 모두 이것을 써요. 자릿수가 굴러가는 시간은 모션 다이얼이 정해요.

| 이름 | 형식 | 기본값 | 설명 |
|---|---|---|---|
| `value` | number | 필수 | 보여 줄 숫자예요 |
| `format` | Intl 형식 | 없음 | 천 단위, 퍼센트 같은 형식이에요 |
| `prefix`, `suffix` | string | 없음 | 숫자 앞뒤에 붙는 글자예요 |
| `trend` | -1 \| 0 \| 1 | 자동 | 자릿수가 돌아가는 방향이에요 |
| `willChange` | boolean | false | 초당 여러 번 바뀌는 숫자에만 켜요 |
