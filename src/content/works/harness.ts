/* AI 디자인 하네스. 화면은 public/works/harness/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'harness',
  slug: 'harness',
  no: '02',
  status: 'live',
  name: { en: 'AI Design Harness', ko: 'AI 디자인 하네스' },
  short: { en: 'Design rules a system enforces', ko: '시스템이 지키는 디자인 규칙' },
  line: { en: 'Design rules a system enforces, so AI builds screens inside them.', ko: '디자인 규칙을 사람 대신 시스템이 지키고, AI 도 그 안에서 화면을 만들게 하는 하네스' },
  about: [
    {
      en: 'A system, not people, keeps the design rules, and AI builds screens inside them. Tokens are written once as JSON in two layers, raw and then semantic, and turned into CSS variables for light and dark.',
      ko: '디자인 규칙을 사람 대신 시스템이 지키고, AI 도 그 안에서 화면을 만들게 하는 하네스. 토큰은 원시 값과 의미 값 두 층으로 JSON 한 곳에 적고, 밝은 테마와 어두운 테마의 CSS 변수로 바꿈.'
    },
    {
      en: 'It includes a gallery of 39 widgets and 75 component demos. A checker, ds-lint, finds rule violations and fixes them with --fix, in Node and in the browser. A Claude Code skill and a hook run the same check when a file is edited.',
      ko: '위젯 39개와 컴포넌트 데모 75개를 모은 갤러리 포함. 검사기 ds-lint 가 규칙 위반을 찾고 --fix 로 고치며 Node 와 브라우저 양쪽에서 동작. Claude Code 스킬과 훅이 파일을 고칠 때 같은 검사를 실행.'
    }
  ],
  features: [
    {
      title: { en: 'Live tokens', ko: '살아 있는 토큰' },
      body: {
        en: 'Dials for brand hue, neutral temperature, font pair, radius, density, motion and light or dark change the whole gallery at once. Two theme presets are included.',
        ko: '브랜드 색상, 중립색 온도, 글꼴 짝, 모서리, 밀도, 모션, 밝기 다이얼이 갤러리 전체에 한꺼번에 반영. 테마 프리셋 둘 포함.'
      }
    },
    {
      title: { en: 'Inspect mode', ko: '점검 모드' },
      body: {
        en: 'Shows the token chain behind any element. Contrast is corrected automatically.',
        ko: '요소 뒤에 이어진 토큰 연결을 보여 줌. 대비는 자동 보정.'
      }
    },
    {
      title: { en: 'Rules and ds-lint', ko: '규칙과 ds-lint' },
      body: {
        en: '12 rules, 11 of them active per app. ds-lint reports violations and can fix them with --fix.',
        ko: '규칙 12개, 앱마다 11개 적용. ds-lint 가 위반을 알리고 --fix 로 고침.'
      }
    },
    {
      title: { en: 'Exports', ko: '내보내기' },
      body: {
        en: 'tokens.css, tokens.json (DTCG) and DESIGN.md.',
        ko: 'tokens.css, tokens.json(DTCG), DESIGN.md.'
      }
    },
    {
      title: { en: 'Downloads and Figma', ko: '내려받기와 Figma' },
      body: {
        en: 'A starter zip and shadcn registry install commands per widget. Tokens can be pushed to and pulled from Figma variables. llms.txt is included for agents.',
        ko: '스타터 zip, 위젯별 shadcn registry 설치 명령. 토큰을 Figma 변수로 보내고 가져올 수 있음. 에이전트용 llms.txt 포함.'
      }
    }
  ],
  color: { w: '#62e8b0', on: '#04140c' },
  meta: {
    icon: '/works/harness/icon.webp',
    og: '/works/harness/og.jpg',
    fav32: '/works/harness/fav-32.png',
    fav16: '/works/harness/fav-16.png',
    fav32svg: '/works/harness/fav-32.svg',
    fav16svg: '/works/harness/fav-16.svg',
    touch: '/works/harness/touch-180.png'
  },
  links: [
    {
      label: { en: 'Open app', ko: '앱 열기' },
      url: 'https://app.harness.brainchild.studio',
      main: true
    },
    {
      label: { en: 'Landing', ko: '소개 페이지' },
      url: 'https://harness.brainchild.studio'
    }
  ],
  detail: {
    phoneFrame: true,
    trySub: { en: 'The live app. Check code against 12 rules, set a style with one dial, browse 39 widgets and 75 components.', ko: '실제 앱. 규칙 12개로 코드 검사, 다이얼 하나로 스타일, 위젯 39개와 컴포넌트 75개 둘러보기.' }
  },
  steps: [
    {
      tab: { en: 'Rules', ko: '규칙' },
      title: { en: 'One source for every rule', ko: '규칙 정본 한 곳' },
      body: {
        en: 'Twelve rules live in one file. People, AI, and the checker read the same text, built out as DESIGN.md and llms.txt.',
        ko: '규칙 열두 개가 파일 하나에 있음. 사람과 AI, 검사기가 같은 글을 DESIGN.md 와 llms.txt 로 읽음.'
      },
      chips: [
        { en: '12 rules', ko: '규칙 12개' },
        { en: 'rules.ts', ko: 'rules.ts' }
      ],
      blocks: [
        {
          t: 'rules',
          label: { en: 'What the rules cover', ko: '규칙이 다루는 것' },
          items: [
            ['color/token-only', { en: 'Colors only from tokens', ko: '색은 토큰으로만' }],
            ['token/exists', { en: 'Only tokens that exist', ko: '있는 토큰만' }],
            ['type/scale', { en: 'Type sizes from the scale', ko: '글자 크기는 정해진 단계' }],
            ['space/scale', { en: 'Spacing in multiples of 4', ko: '간격은 4의 배수' }],
            ['touch/min-44', { en: 'Tap targets 44px or more', ko: '누르는 곳은 44px 이상' }],
            ['contrast/aa', { en: 'Text contrast 4.5:1 or more', ko: '글자 대비 4.5:1 이상' }],
            ['number/tabular', { en: 'Fixed-width digits for numbers', ko: '바뀌는 숫자는 고정폭' }],
            ['copy/button-noun', { en: 'Button copy as nouns', ko: '버튼 문구는 명사형' }],
            ['copy/haeyo', { en: 'One tone for guidance text', ko: '안내 문장 말투 하나로' }],
            ['copy/hapsyo', { en: 'Formal tone where an app uses it', ko: '합쇼체 앱은 합쇼체로' }],
            ['copy/no-emdash', { en: 'No long dashes anywhere', ko: '긴 줄표 금지' }],
            ['a11y/label', { en: 'Names for icon buttons and inputs', ko: '아이콘 버튼과 입력창에 이름' }]
          ]
        }
      ]
    },
    {
      tab: { en: 'Break', ko: '어긴 화면' },
      title: { en: 'A screen that breaks them on purpose', ko: '일부러 규칙을 어긴 화면' },
      body: {
        en: 'A transfer confirmation screen with hard-coded colors, off-scale spacing, and low contrast. The checker finds 42 violations and pins each one.',
        ko: '색을 직접 적고 간격과 대비를 어긴 송금 확인 화면. 검사기가 위반 42건을 찾아 번호 핀으로 표시.'
      },
      chips: [
        { en: 'color/token-only 13', ko: 'color/token-only 13' },
        { en: 'space/scale 10', ko: 'space/scale 10' },
        { en: 'contrast/aa 6', ko: 'contrast/aa 6' }
      ],
      blocks: [
        {
          t: 'copy',
          label: { en: 'Check a file', ko: '파일 검사 명령' },
          text: { en: 'pnpm ds-lint <file>', ko: 'pnpm ds-lint <파일>' },
          mono: true
        },
        {
          t: 'shot',
          src: '/works/harness/before.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Harness tab, before fixing: 42 violations pinned on a transfer screen', ko: '하네스 탭 고치기 전. 송금 화면에 위반 42건 핀' }
        }
      ]
    },
    {
      tab: { en: 'Auto-fix', ko: '자동 수정' },
      title: { en: '28 fixed with no one deciding', ko: '판단 없이 고쳐지는 28건' },
      body: {
        en: 'ds-lint --fix rewrites colors, type sizes, spacing, number alignment, and button copy to the values the rules name. 14 are left, the ones that need judgment.',
        ko: 'ds-lint --fix 가 색, 글자 크기, 간격, 숫자 정렬, 버튼 문구를 규칙의 값으로 고침. 판단이 필요한 14건이 남음.'
      },
      chips: [
        { en: '42 → 14', ko: '42 → 14' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/harness/fix.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Harness tab after auto-fix: 28 fixed, 14 left', ko: '하네스 탭 자동 수정 뒤. 28건 고침, 14건 남음' }
        }
      ]
    },
    {
      tab: { en: 'Finish', ko: '손질' },
      title: { en: 'The last 14, by hand', ko: '남은 14건은 손으로' },
      body: {
        en: 'Contrast, labels, and tap targets get fixed by hand until the count reaches 0. In Claude Code, a hook runs the same check right after every edit.',
        ko: '대비, 이름표, 누르는 영역은 직접 고쳐 0건. Claude Code 에서는 훅이 편집 직후마다 같은 검사를 실행.'
      },
      chips: [
        { en: '14 → 0', ko: '14 → 0' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/harness/final.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Harness tab after hand fixes: 0 violations', ko: '하네스 탭 손질 뒤. 위반 0건' }
        }
      ]
    },
    {
      tab: { en: 'Try it', ko: '써 보기' },
      title: { en: 'Turn the dials yourself', ko: '다이얼 직접 돌려 보기' },
      body: {
        en: 'The live site. Turn a dial and 39 widgets and 75 components change together. The before and after from the last three steps is in its Harness tab.',
        ko: '실제 사이트. 다이얼을 돌리면 위젯 39개와 컴포넌트 75개가 함께 바뀜. 앞의 세 단계는 하네스 탭에서 그대로 확인.'
      },
      blocks: [
        { t: 'live', url: 'https://app.harness.brainchild.studio', poster: '/works/harness/widgets.webp', w: 1440, h: 900, embed: false }
      ]
    }
  ],
  log: [
    { d: '2026-12-02', en: 'Plan and a token engine with live dials', ko: '계획과 다이얼로 움직이는 토큰 엔진' },
    { d: '2026-12-02', en: 'Checker, rule source, llms.txt, and DESIGN.md', ko: '검사기, 규칙 정본, llms.txt, DESIGN.md' },
    { d: '2026-12-02', en: 'First widgets brought from 113 violations to 0', ko: '첫 위젯들의 위반 113건을 0건으로', img: '/works/harness/final.webp' },
    { d: '2026-12-02', en: 'Claude Code hook and skill: check right after each edit', ko: 'Claude Code 훅과 스킬, 편집 직후 검사' },
    { d: '2026-12-02', en: 'MCP server and pull-request checks', ko: 'MCP 서버와 PR 디자인 검사' },
    { d: '2026-12-03', en: '39 widgets in five categories, site goes public', ko: '다섯 분야 위젯 39개, 사이트 공개', img: '/works/harness/widgets.webp' },
    { d: '2026-12-03', en: 'Tokens to Figma variables and back', ko: '토큰과 Figma 변수 왕복' },
    { d: '2026-12-03', en: 'Component tab grows to 75, charts in plain SVG', ko: '컴포넌트 75개, 차트는 라이브러리 없이 SVG' },
    { d: '2026-12-04', en: '80-second demo video in the docs', ko: '문서 탭에 80초 시연 영상' },
    { d: '2026-12-04', en: 'Checker split out to run in the browser', ko: '검사기를 브라우저에서도 돌게 분리' }
  ]
};

export default work;
