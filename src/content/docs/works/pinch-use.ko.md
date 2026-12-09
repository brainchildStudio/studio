---
title: Pinch 핀치 쓰는 법
nav: 쓰는 법
section: Pinch 핀치
summary: 쓰는 순서는 6단계예요
order: 33
---

## 1. 캐릭터 다섯, 아이콘 열둘

목록에서 캐릭터나 클레이 아이콘을 골라요. 돌려 볼 수 있는 3D 화면으로 열려요.

![캐릭터가 열린 핀치 작업대](/works/pinch/01-menchi.webp)

## 2. 각도 맞추고 재질 바꾸기

각도는 정면, 3/4, 옆, 뒤, 위예요. 재질은 원본, 클레이, 유광, 유리 넷이에요. 주 색 계열만 바뀌고 얼굴은 그대로예요.

- 각도 5
- 재질 4

![색과 표정을 바꾼 캐릭터](/works/pinch/03-tint-face.webp)

## 3. 말로 장면 바꾸기

로컬 브리지가 내 컴퓨터의 Claude나 Codex를 실행해요. API 키는 필요 없어요. 바꿀 내용을 말로 적으면 동작 JSON으로 검증한 뒤 장면에 적용해요.

**써 볼 요청문**

```text
옆으로 돌리고, 흰 배경, 1024로 내보내기
```

![핀치 AI 탭. Claude와 Codex 선택](/works/pinch/04-ai.webp)

## 4. AI 아이콘

만들 아이콘을 말로 적어요. AI가 아이콘 정의를 쓰면 헤드리스 Blender가 .glb로 만들고, 후보 1~3개가 나란히 떠서 하나를 고르면 돼요. 이어서 Blender가 정면, 3/4, 옆 시트를 그리면 에이전트가 보고 흠을 고쳐요. 최대 2회까지 해요.

- 후보 1~3개
- 클레이 또는 풍선

![핀치 자산 목록의 클레이 아이콘](/works/pinch/02-icons.webp)

## 5. Blender 연결

Blender 폴더에 .glb나 .blend를 저장하면 화면이 바뀌어요. .blend는 헤드리스 Blender가 애니메이션과 재질을 살려서 변환해요. 버튼 한 번으로 현재 장면을 Blender Cycles로 보내 고품질 렌더를 받을 수 있어요.

**지켜보는 Blender 폴더**

```text
~/Pinch/inbox
```

![Blender에서 저장한 모델이 핀치에 뜬 화면. 왼쪽 아래 Blender 폴더 연결](/works/pinch/06-blender-folder.webp)

## 6. 투명 PNG로 받기

512, 1024, 2048 중에 골라 내보내요. 여러 각도는 zip 한 묶음으로 나와요.

![크기 선택과 저장 알림이 보이는 내보내기 패널](/works/pinch/05-export-png.webp)

## 알아 둘 것

- 소개 페이지는 공개했어요.
- 앱은 로컬 AI 브리지가 있어야 해요. Blender 기능은 Blender를 설치해야 해요.
