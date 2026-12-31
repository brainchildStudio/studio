---
title: Fettle 설치
nav: 설치
section: Fettle
summary: 브라우저에서 열거나, Claude Code에서 한 줄로, 또는 npx로 내 프로젝트에 넣어요
order: 2
---

## 브라우저에서 열기

설치할 것이 없어요. 브라우저에서 바로 열려요.

- [app.fettle.brainchild.studio](https://app.fettle.brainchild.studio)

## 설치하기

규칙과 검사기는 Claude Code 플러그인이나 npx로 붙여요. 앱의 [내 프로젝트에 설치](https://app.fettle.brainchild.studio/install) 길에서 명령을 복사해 쓸 수도 있어요.

### Claude Code에서 한 줄

Claude Code 2.1.275 이상과 Node 18 이상이면 한 줄로 플러그인이 설치돼요. 훅이 파일을 저장한 직후, 프로젝트에서 찾은 토큰을 기준으로 그 파일을 검사해요.

```bash
claude plugin install fettle --marketplace brainchildStudio/fettle
```

### 터미널에서 npx로

Claude Code가 없으면 `npx @brainchildstudio/fettle <명령>`을 써요. `init`은 토큰 파일을 찾아 `ds-lint.config.json`을 만들고, 토큰을 찾으면 `DESIGN.md`와 `llms.txt`도 만들어요. 이미 있는 파일은 덮어쓰지 않아요. `lint`는 파일을 검사하고 `--fix`로 고치며, `check`는 바뀐 파일만 검사해요(PR용).

```bash
npx @brainchildstudio/fettle init
```

## 확인

위반이 나오면 제대로 붙은 거예요. 자동으로 고칠 수 있는 것은 `--fix`로 고쳐요. 검사한 파일이 0개면 아직 검사한 것이 아니에요. `lint app`처럼 검사할 폴더를 붙여요.

```bash
npx @brainchildstudio/fettle lint
npx @brainchildstudio/fettle lint --fix
```

## 다음

- [쓰는 법](/docs/works/fettle-use)
