---
title: Livery 리버리 개요
nav: 개요
section: Livery 리버리
summary: 심볼은 AI가, 브랜드 킷은 Livery가 만들어요
order: 41
---

## 무엇인가

심볼은 AI가, 브랜드 킷은 Livery가 만들어요.

브랜드 킷 서비스예요. 브랜드를 한 줄로 설명하면 로컬 브리지가 내 Claude Code나 Codex(API 키 없음)를 실행해서 심볼 여섯 개를 제안해요. 색, 질감, 글꼴을 다듬은 뒤 최대 36개 파일의 킷 zip으로 내보내요.

## 하는 일

- **심볼**: 획 JSON이나 채운 도형으로 된 제안이 여섯 개 나와요. 글자(모노그램, 엠블럼, 워드마크)와 SVG 올리기도 로고 탭에서 쓸 수 있어요.
- **앱 아이콘**: 평면과 3D가 있어요. 3D는 클레이, 유리, 유약, 사틴의 질감 넷이에요.
- **로고와 웹**: 로고 조합, 파비콘(16, 32), 1200x630 공유 카드를 만들어요.
- **색과 가이드**: 색 팔레트와 HTML 브랜드 가이드를 만들어요. 가이드는 PDF로 인쇄할 수 있어요.
- **명함**: 앞·뒷면 PNG와 재단 여백 3mm의 인쇄용 PDF를 만들어요.
- **기기 안 저장**: 브랜드는 IndexedDB에 저장돼요. 서버로 올라가는 데이터는 없어요.

## 링크

- [앱 열기](https://app.livery.brainchild.studio)
- [소개 페이지](https://livery.brainchild.studio)

## 화면

![제안된 심볼 여섯 개가 있는 편집기](/works/livery/proposals.webp)

## 한눈에

- 상태: 공개
- 시작한 날: 2026-12-07
- 로그 기록: 3
- 작업 화면: [/works/livery](/works/livery)

로그인 없이 앱이 바로 열려요. AI 제안은 `npx livery-bridge`(Node 18 이상)를 실행하고, 나오는 연결 코드를 앱 설정에 붙여 넣으면 켜져요. 브리지 없이도 예시 브랜드나 AI 없이 쓰기(프롬프트 복사, JSON 붙여 넣기)로 쓸 수 있어요.

## 다음

- [설치](/docs/works/livery-install)
- [쓰는 법](/docs/works/livery-use)
