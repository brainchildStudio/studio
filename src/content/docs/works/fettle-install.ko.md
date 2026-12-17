---
title: Fettle 설치
nav: 설치
section: Fettle
summary: 브라우저에서 열거나, Claude Code에서 한 줄로, 또는 2단계로 내 프로젝트에 넣어요
order: 2
---

## 브라우저에서 열기

설치할 것이 없어요. 브라우저에서 바로 열려요.

- [app.fettle.brainchild.studio](https://app.fettle.brainchild.studio)

## 설치하기

규칙과 검사기를 내 프로젝트에 넣는 방법은 둘이에요. 앱의 [내 프로젝트에 설치](https://app.fettle.brainchild.studio/install) 길에서 명령을 복사해 쓸 수도 있어요.

### Claude Code에서 한 줄

Claude Code 2.1.275 이상과 Node 18 이상이면 한 줄로 플러그인이 설치돼요. 훅이 파일을 저장한 직후, 프로젝트에서 찾은 토큰을 기준으로 그 파일을 검사해요.

```bash
claude plugin install fettle --marketplace brainchildStudio/fettle
```

터미널에서는 `npx @brainchildstudio/fettle <명령>`으로 같은 일을 해요. `init`은 토큰을 찾아 `ds-lint.config.json`, `DESIGN.md`, `llms.txt`를 만들고 이미 있는 파일은 덮어쓰지 않아요. `lint`는 파일을 검사하고 `--fix`로 고치며, `check`는 바뀐 파일만 검사해요(PR용).

```bash
npx @brainchildstudio/fettle init
npx @brainchildstudio/fettle lint src
```

### 스타터 압축 파일로

직접 넣을 때는 아래 순서대로 하세요.

#### 1. 풀기

[스타터 압축 파일(`fettle-starter.zip`)](https://app.fettle.brainchild.studio/fettle-starter.zip)을 받아 프로젝트 루트에 두고 풀어요. 같은 이름의 파일만 덮어써요.

```bash
unzip fettle-starter.zip
cp -R fettle-starter/. . && rm -r fettle-starter
```

#### 2. 설정 합치기

AI가 규칙을 읽고 검사를 돌리도록 연결하는 단계예요. `.claude/settings.snippet.json`의 훅을 `.claude/settings.json`에 합치고, `CLAUDE.md.snippet`을 `CLAUDE.md` 맨 아래에 붙이세요.

## 확인

위반이 나오면 제대로 붙은 거예요. 자동으로 고칠 수 있는 것은 `--fix`로 고쳐요. 플러그인으로 넣었다면 아래 첫 명령 대신 `npx @brainchildstudio/fettle lint src`를 쓰세요.

```bash
node .fettle/ds-lint.mjs src
node .fettle/ds-lint.mjs --fix src
```

## 다음

- [쓰는 법](/docs/works/fettle-use)
