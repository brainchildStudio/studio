---
title: Wedge 웨지 설치
nav: 설치
section: Wedge 웨지
summary: 명령 한 줄로 작업 웹 만들기. Node 20 이상과 pnpm 필요
order: 52
---

## 상태

오픈 소스(MIT)로 공개. 아래 순서로 설치. 소스: https://github.com/brainchildStudio/wedge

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

이름, 브랜드 색, 언어(한국어·영어)를 물음.

### 참고 사이트에서 시작하기

`--from` 에 주소를 넘기고, 실측으로 첫 토큰을 채움.

```bash
npm create wedge my-design -- --from https://example.com
cd my-design
pnpm install
pnpm measure --write
```

`pnpm measure <주소> --write` 는 나중에 다른 주소로도 실행 가능. Chrome 으로 사이트를 읽어 첫 토큰을 씀.

### 옵션

질문을 건너뛰려면 옵션으로 넘김.

```bash
npm create wedge my-design -- --yes --name "My Design" --color "#4f46e5" --secondary "#ec4899" --lang ko --repo owner/name --from https://example.com
```

- `--yes`: 기본값으로 진행, 질문 건너뜀
- `--name`: 작업 웹 이름
- `--color`: 브랜드 색
- `--secondary`: 보조색
- `--lang`: `ko` 또는 `en`
- `--repo`: GitHub 레포, `owner/name` 꼴
- `--from`: 참고 사이트 주소

## 확인

`pnpm dev` 로 여덟 페이지가 있는 앱이 열림.

## 막히면

- **`pnpm measure` 실패**: Chrome 설치 필요. 화면을 찍는 `pnpm shots` 도 같으니 Chrome 부터 확인.
- **명령을 찾을 수 없음**: `node -v` 가 20 이상인지, pnpm 이 설치됐는지 확인.

## 다음

- [쓰는 법](/docs/works/wedge-use)
