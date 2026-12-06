# studio

brainchild.studio 새 사이트. 상위 규칙은 `~/Works_jiyu/CLAUDE.md` 를 따른다.

- 확인: `pnpm test`, `pnpm build`
- 작업 더하기: `src/content/works/<slug>.ts` 한 파일 + `public/works/<slug>/` 화면, `src/content/index.ts` 의 `WORKS` 에 한 줄
- 문서 더하기: `src/content/docs/<group>/<slug>.md` (한국어는 `<slug>.ko.md`)
- 화면별 스타일은 `html.pg-<이름>` 아래에 묶는다 (`src/styles/`)
