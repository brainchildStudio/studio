---
title: Livery 리버리 설치
nav: 설치
section: Livery 리버리
summary: 브라우저에서 앱을 열어요. AI 제안은 명령 한 줄로 로컬 브리지를 켜서 써요
order: 42
---

## 상태

공개 상태예요. AI 제안용 로컬 브리지는 npm에 `livery-bridge`로 올라가 있어요.

## 준비물

- 앱을 열 브라우저가 필요해요. 브랜드는 그 기기에 저장돼요.
- 컴퓨터에 설치하고 로그인한 Claude Code나 Codex가 필요해요. API 키는 필요 없어요.
- 컴퓨터에서 도는 작은 로컬 브리지가 필요해요. 앱이 Claude Code나 Codex를 부르게 해 줘요. 내 컴퓨터와 Livery 앱의 요청만 받고, 요청마다 연결 코드가 있어야 해요.

## 브라우저에서 열기

앱은 설치 없이 열려요.

- [app.livery.brainchild.studio](https://app.livery.brainchild.studio)

## AI 제안 켜기

Node.js 18 이상이 필요해요.

```bash
npx livery-bridge
```

켤 때마다 연결 코드가 나와요. 앱 설정의 연결 코드 칸에 붙여 넣으세요. 브리지는 `127.0.0.1`에서만 요청을 받아요.

## AI 없이 쓰기

브리지 없이도 앱을 쓸 수 있어요. 프롬프트를 복사해서 아무 AI에서 실행하고, JSON을 붙여 넣으면 같은 제안 여섯 개를 받을 수 있어요.

## 다음

- [쓰는 법](/docs/works/livery-use)
