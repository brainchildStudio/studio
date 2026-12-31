---
title: type-to-make 쓰는 법
nav: 쓰는 법
section: type-to-make
summary: 쓰는 순서는 4단계예요
order: 73
---

## 1. 검은 창부터

페이지 안에서 도는 연습 터미널이에요. help, ls를 차례로 쳐 보며 명령 한 줄이 하는 일을 확인해요. 내 컴퓨터는 그다음이에요.

- 여섯 장 중 1장

**첫 명령**

```bash
help
```

![type-to-make 놀이 화면의 연습 터미널 창](/works/type-to-make/live.webp)

## 2. 도구 셋, 한 줄씩

Claude Code, Codex, Antigravity CLI 중 쓸 도구 하나의 줄을 복사해 실행하세요. 터미널 창을 새로 연 뒤 버전 숫자가 나오면 설치가 끝난 거예요.

**Claude Code**

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

**Codex**

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

**Antigravity CLI**

```bash
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

**설치 확인**

```bash
claude --version
```

## 3. 아무것도 바꾸지 않는 첫 요청

작업 폴더로 이동해 도구를 켜고 폴더 설명을 요청하세요. 파일을 바꾸지 않는 요청이 처음에는 안전해요.

**시작**

```bash
claude
```

**첫 요청**

```text
이 폴더에 무엇이 있는지 알려 줘
```

![type-to-make 일반 화면과 장 목록](/works/type-to-make/plain.webp)

## 4. 여기서 가이드 열기

여섯 장이 있고, 놀이 화면과 일반 화면 두 가지로 볼 수 있어요. 웹앱으로 설치되고 오프라인에서도 열려요.

[type-to-make.brainchild.studio](https://type-to-make.brainchild.studio)
