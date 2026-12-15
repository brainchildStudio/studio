---
title: Pinch 핀치 설치
nav: 설치
section: Pinch 핀치
summary: pnpm으로 내 컴퓨터에서 실행해요. 소개 페이지는 브라우저에서 열려요
order: 32
---

## 브라우저에서 열기

소개 페이지는 공개했어요.

- [pinch.brainchild.studio](https://pinch.brainchild.studio)

## 내 컴퓨터에서 실행

앱은 웹 편집기이고 로컬 AI 브리지와 함께 써요. 소스는 [github.com/brainchildStudio/pinch](https://github.com/brainchildStudio/pinch)에서 받아요.

```bash
git clone https://github.com/brainchildStudio/pinch.git
cd pinch
pnpm install
pnpm dev      # 화면 http://localhost:5173
pnpm bridge   # AI 브리지 http://127.0.0.1:8787 (AI 패널을 쓸 때만)
```

실행한 뒤 브라우저에서 http://localhost:5173을 열어요.

## AI 브리지에 필요한 것

- 브리지는 내 컴퓨터의 `claude -p`와 `codex exec`를 실행해요. API 키는 쓰지 않아요.
- 새 아이콘은 헤드리스 Blender(`/opt/homebrew/bin/blender`)와 Fettle 빌더가 필요해요.
- 환경변수는 `HARNESS`(Fettle 레포 위치, 새 아이콘 생성에 필수), `BLENDER`, `BRIDGE_PORT`예요.

## 확인

```bash
pnpm test    # 동작 파서, 아이콘 정의 검사, 프롬프트
pnpm build   # 타입 검사와 빌드
```

## 다음

- [쓰는 법](/docs/works/pinch-use)
