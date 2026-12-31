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
```

AI 패널을 쓰려면 터미널을 하나 더 열고 `pinch` 폴더에서 브리지를 켜요.

```bash
pnpm bridge   # AI 브리지 http://127.0.0.1:8787
```

실행한 뒤 브라우저에서 http://localhost:5173을 열어요. 브리지 토큰은 `pnpm dev` 서버만 화면에 건네므로(아래 참고) 화면은 `pnpm dev`로 열어야 해요.

## AI 브리지에 필요한 것

- 브리지는 내 컴퓨터의 `claude -p`와 `codex exec`를 실행해요. API 키는 쓰지 않아요.
- 기준 그림 시트는 `codex exec`로 그려서, 시트 한 장마다 ChatGPT 요금제 한도를 써요.
- 모델링과 새 아이콘은 헤드리스 Blender(`/opt/homebrew/bin/blender`)와 Fettle 빌더가 필요해요.
- 캐릭터 팩 스티커에는 `ffmpeg`, `img2webp`, `cwebp`도 필요해요(`brew install webp ffmpeg`).
- 환경변수는 `HARNESS`(Fettle 레포 위치, 새 아이콘 생성에 필수), `BLENDER`, `BRIDGE_PORT`, `PINCH_APP_PORT`(화면 포트, 기본 5173. 화면을 다른 포트로 띄우면 브리지에도 같은 값을 줘요), `VITE_BRIDGE_PORT`예요.

## 브리지가 믿는 것

- Host가 `127.0.0.1:포트`나 `localhost:포트`이고 Origin이 앱 주소(`http://localhost:5173`, `http://127.0.0.1:5173`)인 요청만 받아요. 같은 컴퓨터의 다른 포트 페이지는 거부해요.
- POST는 `application/json`이나 `application/octet-stream`만 받아요.
- 브리지는 켤 때마다 무작위 토큰을 만들어 `.bridge/token-<포트>`에 쓰고, 모든 요청이 `x-pinch-token`으로 그 토큰을 보내야 해요. 토큰은 `pnpm dev` 서버만 앱 화면에 건네고, 브리지를 다시 켜면 화면이 새 토큰을 알아서 받아요.
- AI가 쓴 Blender 스크립트는 먼저 검사해서 `bpy`, `bmesh`, `math`, `mathutils`만 불러올 수 있게 해요. 그다음 macOS `sandbox-exec` 안에서 돌려요. 네트워크는 막고, 쓰기는 그 회차의 작업 폴더와 임시 폴더만 되고, 홈 폴더는 Pinch 스크립트, Fettle 폴더, Blender 설정 폴더만 빼고 읽지 못해요. 홈 밖의 파일은 읽을 수 있어요. 샌드박스 설정은 allow-default에서 시작해서, `open`, `osascript`, `launchctl` 실행만 막아 두었고, 더 엄격한 deny-default는 설계만 해 두었어요. AI가 쓴 Blender 스크립트에만, macOS에서만 적용돼요.

## 만든 파일 위치

- 기준 그림 시트는 `public/models/generated/sheets/`에 저장돼요.
- 작업 기록은 `public/` 밖 `.bridge/runs/`에 두고, 검사를 마친 그림과 .glb만 `public/models/generated/runs/`로 복사해요.
- 뽑은 스티커는 `.bridge/stickers/`에 남고, 캐릭터 팩 자체는 이 브라우저에 저장돼요.
- Blender 폴더는 `~/Pinch/inbox`, 감정 프리셋 파일은 `~/Pinch/presets`에 둬요.
- 모두 git에는 올라가지 않아요.

## 확인

```bash
pnpm test    # 동작 파서, 아이콘 정의 검사, 프롬프트, 시트 겹침 점수와 요청 검사
pnpm build   # 타입 검사와 빌드
```

## 다음

- [쓰는 법](/docs/works/pinch-use)
