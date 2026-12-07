---
title: AI 디자인 하네스 설치
nav: 설치
section: AI 디자인 하네스
summary: AI 디자인 하네스 를 쓰기 전에 준비할 것
order: 12
---

## 브라우저에서 열기

설치할 것 없음. 브라우저에서 바로 열림.

- [app.harness.brainchild.studio](https://app.harness.brainchild.studio)

## 내 프로젝트에 넣기

규칙과 검사기를 내 React 프로젝트에 넣는 방법이에요. 앱의 [내 프로젝트에 설치](https://app.harness.brainchild.studio/install) 길에서 명령을 복사해 쓸 수도 있어요. 직접 넣을 때는 아래 순서를 따라요.

### 1. 풀기

[스타터 압축 파일(`harness-starter.zip`)](https://app.harness.brainchild.studio/harness-starter.zip)을 받아 프로젝트 루트에 두고 풀어요. 같은 이름의 파일만 덮어써요.

```bash
unzip harness-starter.zip
cp -R harness-starter/. . && rm -r harness-starter
```

### 2. 설정 합치기

AI가 규칙을 읽고 검사를 돌리도록 연결하는 단계예요. `.claude/settings.snippet.json` 의 훅을 `.claude/settings.json` 에 합치고, `CLAUDE.md.snippet` 을 `CLAUDE.md` 맨 아래에 붙여요.

### 3. 첫 검사

위반이 나오면 잘 붙은 거예요. 자동으로 고칠 수 있는 것은 `--fix` 로 고쳐요.

```bash
node .harness/ds-lint.mjs src
node .harness/ds-lint.mjs --fix src
```
