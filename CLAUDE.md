# studio

brainchild.studio 새 사이트. 상위 규칙은 `~/Works_jiyu/CLAUDE.md` 를 따른다.

- 확인: `pnpm test`, `pnpm build`
- 작업 더하기: `src/content/works/<slug>.ts` + 가벼운 항목 `<slug>.meta.ts` + `public/works/<slug>/` 화면, `src/content/index.ts` 의 `WORKS` 와 `lite.ts` 의 `WORK_INDEX` 에 한 줄씩 (tests 가 둘을 맞춰 본다)
- 문서 더하기: `src/content/docs/<group>/<slug>.md` (한국어는 `<slug>.ko.md`)
- 화면별 스타일은 `html.pg-<이름>` 아래에 묶는다 (`src/styles/`)
