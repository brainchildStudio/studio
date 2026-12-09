---
title: Wedge 웨지 설치
nav: 설치
section: Wedge 웨지
summary: 명령 한 줄로 작업 웹을 만들어요. Node 20 이상과 pnpm이 필요해요
order: 52
---

## 상태

오픈 소스(MIT)로 공개했어요. 아래 순서로 설치하세요. 소스: https://github.com/brainchildStudio/wedge

## 준비물

- Node 20 이상
- pnpm

## 설치하기

### 만들고 실행하기

```bash
npm create wedge my-design
cd my-design
pnpm install
pnpm dev
```

이름, 브랜드 색, 언어(한국어·영어)를 물어봐요.

### 참고 사이트에서 시작하기

`--from`에 주소를 넘기면 실측으로 첫 토큰을 채워요.

```bash
npm create wedge my-design -- --from https://example.com
cd my-design
pnpm install
pnpm measure --write
```

`pnpm measure <주소> --write`는 나중에 다른 주소로도 실행할 수 있어요. Chrome으로 사이트를 읽어 첫 토큰을 써요.

### 옵션

질문을 건너뛰려면 옵션으로 넘기세요.

```bash
npm create wedge my-design -- --yes --name "My Design" --color "#4f46e5" --secondary "#ec4899" --lang ko --repo owner/name --from https://example.com
```

- `--yes`: 기본값으로 진행하고 질문을 건너뛰어요
- `--name`: 작업 웹 이름이에요
- `--color`: 브랜드 색이에요
- `--secondary`: 보조색이에요
- `--lang`: `ko` 또는 `en`이에요
- `--repo`: GitHub 레포이고, `owner/name` 꼴이에요
- `--from`: 참고 사이트 주소예요

## 확인

`pnpm dev`를 실행하면 아홉 페이지가 있는 앱이 열려요.

## 막히면

- **`pnpm measure` 실패**: Chrome이 필요해요. 화면을 찍는 `pnpm shots`도 같으니 Chrome부터 확인하세요.
- **명령을 찾을 수 없음**: `node -v`가 20 이상인지, pnpm이 설치됐는지 확인하세요.

## 다음

- [쓰는 법](/docs/works/wedge-use)
