---
title: AI 디자인 하네스 설치
nav: 설치
section: AI 디자인 하네스
summary: 브라우저에서 열거나, 2단계로 내 프로젝트에 넣어요
order: 2
---

## 브라우저에서 열기

설치할 것이 없어요. 브라우저에서 바로 열려요.

- [app.harness.brainchild.studio](https://app.harness.brainchild.studio)

## 설치하기

규칙과 검사기를 내 React 프로젝트에 넣는 방법이에요. 앱의 [내 프로젝트에 설치](https://app.harness.brainchild.studio/install) 길에서 명령을 복사해 쓸 수도 있어요. 직접 넣을 때는 아래 순서대로 하세요.

### 1. 풀기

[스타터 압축 파일(`harness-starter.zip`)](https://app.harness.brainchild.studio/harness-starter.zip)을 받아 프로젝트 루트에 두고 풀어요. 같은 이름의 파일만 덮어써요.

```bash
unzip harness-starter.zip
cp -R harness-starter/. . && rm -r harness-starter
```

### 2. 설정 합치기

AI가 규칙을 읽고 검사를 돌리도록 연결하는 단계예요. `.claude/settings.snippet.json`의 훅을 `.claude/settings.json`에 합치고, `CLAUDE.md.snippet`을 `CLAUDE.md` 맨 아래에 붙이세요.

## 확인

위반이 나오면 제대로 붙은 거예요. 자동으로 고칠 수 있는 것은 `--fix`로 고쳐요.

```bash
node .harness/ds-lint.mjs src
node .harness/ds-lint.mjs --fix src
```

## 다음

- [쓰는 법](/docs/works/harness-use)
