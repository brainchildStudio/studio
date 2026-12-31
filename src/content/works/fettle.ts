/* Fettle. 화면은 public/works/fettle/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';
import meta from './fettle.meta.ts';

const work: Work = {
  ...meta,
  about: [
    {
      en: 'Fettle trims the stray values off screens AI has built, the way a potter shaves the excess from a thrown piece. A system, not people, keeps the design rules, and AI builds screens inside them. Tokens are written once as JSON in two layers, raw and then semantic, and turned into CSS variables for light and dark.',
      ko: 'Fettle는 도예에서 틀로 뜬 기물의 군살을 깎아 다듬듯, AI가 짠 화면에서 토큰 밖 값을 다듬는 도구예요. 디자인 규칙을 사람 대신 시스템이 지키고, AI도 그 안에서 화면을 만들게 해요. 토큰은 원시 값과 의미 값 두 층으로 JSON 한 곳에 적고, 라이트 테마와 다크 테마의 CSS 변수로 바꿔요.'
    },
    {
      en: 'It includes a gallery of 39 widgets and 75 component demos. A checker, ds-lint, finds rule violations and fixes them with --fix, in Node and in the browser. A Claude Code plugin installs in one line, and its hook runs the same check right after a file is saved, against the tokens of the project it is in.',
      ko: '위젯 39개와 컴포넌트 데모 75개를 모은 갤러리도 있어요. 검사기 ds-lint가 규칙 위반을 찾고 --fix로 고치며, Node와 브라우저 양쪽에서 동작해요. Claude Code 플러그인은 한 줄로 설치하고, 훅이 파일을 저장한 직후 그 프로젝트의 토큰을 기준으로 같은 검사를 실행해요.'
    }
  ],
  features: [
    {
      title: { en: 'Live tokens', ko: '살아 있는 토큰' },
      body: {
        en: 'Dials for brand hue, neutral temperature, font pair, radius, density, motion and light or dark change the whole gallery at once. Two theme presets are included.',
        ko: '브랜드 색상, 중립색 온도, 글꼴 짝, 모서리, 밀도, 모션, 밝기 다이얼이 갤러리 전체에 한꺼번에 반영돼요. 테마 프리셋도 둘 있어요.'
      }
    },
    {
      title: { en: 'Inspect mode', ko: '검사 모드' },
      body: {
        en: 'Shows the token chain behind any element. Contrast is corrected automatically.',
        ko: '요소 뒤에 이어진 토큰 연결을 보여 줘요. 대비는 자동으로 고쳐요.'
      }
    },
    {
      title: { en: 'Rules and ds-lint', ko: '규칙과 ds-lint' },
      body: {
        en: '12 rules, 11 of them active per app. ds-lint finds the tokens in your project (CSS :root variables, Tailwind v3 or v4, DESIGN.md), reports violations and can fix them with --fix.',
        ko: '규칙은 12개이고, 앱마다 11개를 적용해요. ds-lint가 프로젝트의 토큰(CSS :root 변수, Tailwind v3·v4, DESIGN.md)을 찾아 위반을 알리고 --fix로 고쳐요.'
      }
    },
    {
      title: { en: 'Exports', ko: '내보내기' },
      body: {
        en: 'tokens.css, tokens.json (DTCG) and DESIGN.md.',
        ko: 'tokens.css, tokens.json(DTCG), DESIGN.md로 내보내요.'
      }
    },
    {
      title: { en: 'Downloads and Figma', ko: '내려받기와 Figma' },
      body: {
        en: 'A one-line Claude Code plugin and shadcn registry install commands per widget. Tokens can be pushed to and pulled from Figma variables. llms.txt is included for agents.',
        ko: '한 줄 Claude Code 플러그인과 위젯별 shadcn registry 설치 명령이 있어요. 토큰을 Figma 변수로 보내고 가져올 수 있어요. 에이전트용 llms.txt도 들어 있어요.'
      }
    }
  ],
  links: [
    {
      label: { en: 'Open app', ko: '앱 열기' },
      url: 'https://app.fettle.brainchild.studio',
      main: true
    },
    {
      label: { en: 'Landing', ko: '소개 페이지' },
      url: 'https://fettle.brainchild.studio'
    },
    {
      label: { en: 'Source', ko: '소스' },
      url: 'https://github.com/brainchildStudio/fettle'
    }
  ],
  detail: {
    phoneFrame: true,
    trySub: { en: 'The live app. Check code against 12 rules, set a style with one dial, browse 39 widgets and 75 components.', ko: '실제 앱이에요. 규칙 12개로 코드를 검사하고, 다이얼 하나로 스타일을 정하고, 위젯 39개와 컴포넌트 75개를 둘러볼 수 있어요.' }
  },
  phone: [
    { src: '/works/fettle/before.webp', crop: [332, 240, 720], cap: { en: '42 violations, numbered pins', ko: '위반 42건에 번호 핀' } },
    { src: '/works/fettle/fix.webp', crop: [332, 240, 720], cap: { en: '18 fixed, 24 left', ko: '18건 고침, 24건 남음' } },
    { src: '/works/fettle/final.webp', crop: [332, 240, 720], cap: { en: '0 violations left', ko: '손질 뒤 위반 0건' } },
    { src: '/works/fettle/install.webp', crop: [0, 110, 900], cap: { en: 'Four steps to set up', ko: '네 단계 설치 화면' } },
    { src: '/works/fettle/dials.webp', crop: [560, 150, 880], cap: { en: 'Color, corners and type', ko: '색, 모서리, 글꼴 조절' } },
    { src: '/works/fettle/token-chain.webp', crop: [740, 150, 700], cap: { en: 'Tokens behind a widget', ko: '위젯이 쓰는 토큰' } },
    { src: '/works/fettle/export-figma.webp', crop: [740, 170, 700], cap: { en: 'Token files and Figma', ko: '토큰 파일과 Figma 변수' } }
  ],
  quick: {
    line: 'https://app.fettle.brainchild.studio',
    ask: {
      en: 'Read https://www.brainchild.studio/docs/works/fettle-install.md and add Fettle to this repo. When done, run npx @brainchildstudio/fettle lint and tell me the result.',
      ko: 'https://www.brainchild.studio/docs/works/fettle-install.ko.md 문서를 읽고 이 레포에 Fettle를 넣어 줘. 끝나면 npx @brainchildstudio/fettle lint를 돌려 결과를 알려 줘.'
    }
  },
  faq: [
    {
      q: { en: 'Do I need to sign up or use an AI key?', ko: '가입이나 AI 키가 필요한가요?' },
      a: {
        en: 'The app opens in a browser alone. Judging the design is done by the rules, not by AI, and the checker ds-lint runs with just Node.',
        ko: '앱은 브라우저만 있으면 열려요. 디자인을 판단하는 건 AI가 아니라 규칙이고, 검사기 ds-lint는 Node만 있으면 돌아요.'
      }
    },
    {
      q: { en: 'What do I need to add it to my project?', ko: '내 프로젝트에 넣으려면 무엇이 필요한가요?' },
      a: {
        en: 'Node 18 or later, and Claude Code if you want AI to read the rules and run the check on its own. Claude Code 2.1.275 or later installs the plugin in one line. Without Claude Code, use init, lint and check from `npx @brainchildstudio/fettle`.',
        ko: 'Node 18 이상이 필요하고, AI가 규칙을 읽고 검사까지 스스로 돌게 하려면 Claude Code도 있어야 해요. Claude Code 2.1.275 이상이면 플러그인을 한 줄로 설치해요. Claude Code가 없으면 `npx @brainchildstudio/fettle`의 init, lint, check를 써요.'
      }
    },
    {
      q: { en: 'Will it change my code on its own?', ko: '내 코드를 마음대로 고치나요?' },
      a: {
        en: 'ds-lint only reports violations. It edits files when you run it with `--fix`, which fixes font sizes, spacing, number alignment and button copy to the rule\'s values. A color is replaced only when it is nearly the same as a token and the text stays readable. Other colors get a suggested token, and contrast, labels and touch targets are left for you to fix by hand.',
        ko: 'ds-lint는 위반을 알려 주기만 하고, `--fix`로 돌릴 때 파일을 고쳐요. 글자 크기, 간격, 숫자 정렬, 버튼 문구를 규칙의 값으로 바꿔요. 색은 토큰과 거의 같고 글자가 읽힐 때만 바꾸고, 나머지 색은 어느 토큰이 맞는지 알려 줘요. 대비, 이름표, 누르는 영역은 직접 고쳐야 해요.'
      }
    },
    {
      q: { en: 'Can I fit it to my brand?', ko: '내 브랜드에 맞게 바꿀 수 있나요?' },
      a: {
        en: 'Yes. Brand color, corners, number size, font, neutral temperature, surface feel, density and motion are dials, and they flow through the two token layers into every widget. The result exports as tokens.css, tokens.json (DTCG) and DESIGN.md. There are 12 rules, 11 of them active per app.',
        ko: '맞출 수 있어요. 브랜드 색, 모서리, 숫자 크기, 글꼴, 중립색 온도, 면의 결, 밀도, 모션이 다이얼이고, 두 층의 토큰을 따라 모든 위젯에 반영돼요. 결과는 tokens.css, tokens.json(DTCG), DESIGN.md로 내보내요. 규칙은 12개이고 앱마다 11개를 적용해요.'
      }
    },
    {
      q: { en: 'What stays if the site goes away?', ko: '사이트가 닫히면 무엇이 남나요?' },
      a: {
        en: 'The config files init made stay in your project. The checker comes as an npm package and a plugin, and the source is MIT licensed, so you can also run it yourself.',
        ko: 'init으로 만든 설정 파일은 내 프로젝트에 남아요. 검사기는 npm 패키지와 플러그인으로 받고, 소스가 MIT라서 직접 돌릴 수도 있어요.'
      }
    },
    {
      q: { en: 'Where is the code?', ko: '코드는 어디 있나요?' },
      a: {
        en: 'On GitHub at `brainchildStudio/fettle`, which the Source button above opens. It is MIT licensed. The checker is `tools/ds-lint` and the AI connection is `tools/ds-mcp`.',
        ko: 'GitHub의 `brainchildStudio/fettle`에 있고, 위쪽 「소스」 버튼으로 열려요. MIT 라이선스예요. 검사기는 `tools/ds-lint`, AI 연결은 `tools/ds-mcp`예요.'
      }
    }
  ],
  steps: [
    {
      tab: { en: 'Rules', ko: '규칙' },
      title: { en: 'One source for every rule', ko: '규칙 정본 한 곳' },
      body: {
        en: 'Twelve rules live in one file, rules.ts. The checker, the DESIGN.md that people read and the llms.txt that AI reads are all built from it, so they can never drift apart. AI does not judge the design here. The rules do.',
        ko: '규칙 열두 개가 rules.ts 파일 하나에 있어요. 검사기, 사람이 읽는 DESIGN.md, AI가 읽는 llms.txt가 모두 이 파일에서 만들어져서 서로 어긋날 수 없어요. 여기서 디자인을 판단하는 건 AI가 아니라 규칙이에요.'
      },
      chips: [
        { en: '12 rules', ko: '규칙 12개' },
        { en: 'rules.ts', ko: 'rules.ts' },
        { en: 'DESIGN.md', ko: 'DESIGN.md' },
        { en: 'llms.txt', ko: 'llms.txt' }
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
        en: 'ds-lint parses the code into a syntax tree with oxc-parser, so it reads real values, not text patterns. On a transfer confirmation screen with hard-coded colors, off-scale spacing and low contrast it finds 42 violations and pins each one.',
        ko: 'ds-lint는 oxc-parser로 코드를 문법 트리로 바꿔 읽어서, 글자 패턴이 아니라 실제 값을 검사해요. 색을 직접 적고 간격과 대비를 어긴 송금 확인 화면에서 위반 42건을 찾아 번호 핀으로 표시해요.'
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
          text: { en: 'npx @brainchildstudio/fettle lint <file>', ko: 'npx @brainchildstudio/fettle lint <파일>' },
          mono: true
        },
        {
          t: 'shot',
          src: '/works/fettle/before.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Check with rules page, before fixing: 42 violations pinned on a transfer screen', ko: '규칙으로 검사 화면, 고치기 전. 송금 화면에 위반 42건 핀' }
        }
      ]
    },
    {
      tab: { en: 'Auto-fix', ko: '자동 고침' },
      title: { en: '18 fixed with no one deciding', ko: '판단 없이 고쳐지는 18건' },
      body: {
        en: 'ds-lint --fix rewrites type sizes, spacing, number alignment, and button copy to the values the rules name. A color is rewritten only when it is nearly the same as a token and the text stays readable. 24 are left, the ones that need judgment.',
        ko: 'ds-lint --fix가 글자 크기, 간격, 숫자 정렬, 버튼 문구를 규칙의 값으로 고쳐요. 색은 토큰과 거의 같고 글자가 읽힐 때만 바꿔요. 판단이 필요한 24건이 남아요.'
      },
      chips: [
        { en: '42 → 24', ko: '42 → 24' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/fettle/fix.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Check with rules page after auto-fix: 18 fixed, 24 left', ko: '규칙으로 검사 화면, 자동 고침 뒤. 18건 고침, 24건 남음' }
        }
      ]
    },
    {
      tab: { en: 'Finish', ko: '손질' },
      title: { en: 'The last 24, by hand', ko: '남은 24건은 손으로' },
      body: {
        en: 'Contrast, labels, tap targets and the remaining colors get fixed by hand until the count reaches 0. When AI writes the screen, the same loop runs on its own: a Claude Code hook checks the file right after every edit and hands the violations back to the AI.',
        ko: '대비, 이름표, 누르는 영역, 남은 색은 직접 고쳐서 0건이 돼요. AI가 화면을 쓸 때는 같은 순환이 저절로 돌아요. Claude Code 훅이 편집 직후마다 그 파일을 검사해서 위반을 AI에게 되돌려 줘요.'
      },
      chips: [
        { en: '24 → 0', ko: '24 → 0' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/fettle/final.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Check with rules page after hand fixes: 0 violations', ko: '규칙으로 검사 화면, 손질 뒤. 위반 0건' }
        }
      ]
    },
    {
      tab: { en: 'Install', ko: '설치' },
      title: { en: 'Rules, hook and checker in one line', ko: '규칙, 훅, 검사기를 한 줄로' },
      body: {
        en: 'The Claude Code plugin installs in one line with claude plugin install fettle --marketplace brainchildStudio/fettle, with a hook that checks each saved file and a skill that reads the rules before building a screen and checks it afterward. Without Claude Code, use init, lint and check from npx @brainchildstudio/fettle. init creates only the config files you do not have yet. An MCP server answers rule, component and token questions, and a pull-request action runs the same check on the changed files only.',
        ko: 'Claude Code 플러그인은 claude plugin install fettle --marketplace brainchildStudio/fettle 한 줄로 설치해요. 저장한 파일마다 검사하는 훅과, 화면을 만들기 전에 규칙을 읽고 만든 뒤 검사까지 하는 스킬이 들어 있어요. Claude Code가 없으면 npx @brainchildstudio/fettle의 init, lint, check를 써요. init은 없는 설정 파일만 만들어요. MCP 서버는 규칙, 컴포넌트, 토큰을 물어보면 답하고, PR에서는 액션이 바뀐 파일만 같은 검사로 훑어요.'
      },
      chips: [
        { en: 'Claude Code plugin', ko: 'Claude Code 플러그인' },
        { en: 'MCP server', ko: 'MCP 서버' },
        { en: 'PR check', ko: 'PR 검사' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/fettle/install.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Install page with four steps and the list of what the plugin and init add', ko: '네 단계와 플러그인·init 목록이 있는 설치 화면' }
        }
      ]
    },
    {
      tab: { en: 'Dials', ko: '다이얼' },
      title: { en: 'Set the style with dials', ko: '다이얼로 스타일 정하기' },
      body: {
        en: 'Brand hue, corners, number size, font, neutral temperature, surface, density and motion are dials. Tokens are written once in two layers, raw values then meaning values, and a dial change flows through them into every widget. Text color that falls under 4.5:1 against its background is corrected automatically.',
        ko: '브랜드 색, 모서리, 숫자 크기, 글꼴, 중립색 온도, 면의 결, 밀도, 모션이 다이얼이에요. 토큰은 원시 값과 의미 값 두 층으로 한 번만 적고, 다이얼을 돌리면 그 층을 따라 모든 위젯에 반영돼요. 배경과의 대비가 4.5:1에 못 미치는 글자 색은 자동으로 고쳐져요.'
      },
      chips: [
        { en: 'Light and dark', ko: '라이트, 다크' },
        { en: '390 / 768 / 1280', ko: '390 / 768 / 1280' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/fettle/dials.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Dials page with presets on the left, a live sample screen and the dial panel on the right', ko: '왼쪽 프리셋, 가운데 실시간 샘플 화면, 오른쪽 다이얼 패널이 있는 화면' }
        }
      ]
    },
    {
      tab: { en: 'Inspect', ko: '검사' },
      title: { en: 'See the token chain behind a widget', ko: '위젯 뒤의 토큰 연결 보기' },
      body: {
        en: 'Every widget lists the tokens it uses and the chain behind each one, such as widget.surface to surface.raised to neutral.950. Next to it, a Check tab scores that widget against all 12 rules. 39 widgets and 75 components are browsable.',
        ko: '위젯마다 쓰는 토큰과 그 뒤로 이어진 연결이 보여요. widget.surface에서 surface.raised, neutral.950으로 이어지는 식이에요. 옆의 검사 탭은 그 위젯을 규칙 12개로 채점해요. 위젯 39개와 컴포넌트 75개를 둘러볼 수 있어요.'
      },
      chips: [
        { en: '39 widgets', ko: '위젯 39개' },
        { en: '75 components', ko: '컴포넌트 75개' },
        { en: 'Score 100', ko: '점수 100' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/fettle/token-chain.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Token tab of a card widget listing five tokens with their chains', ko: '카드 위젯의 토큰 탭. 쓰는 토큰 다섯 개와 연결' }
        }
      ]
    },
    {
      tab: { en: 'Export', ko: '내보내기' },
      title: { en: 'Tokens out to CSS, JSON, DESIGN.md and Figma', ko: '토큰을 파일과 Figma로' },
      body: {
        en: 'The dial result exports as tokens.css, tokens.json (DTCG) and DESIGN.md. A command pushes the tokens into Figma variables, two collections and 79 variables, and pulling reads a value changed in Figma back into the dials. Widgets also install one by one with shadcn registry commands.',
        ko: '다이얼 결과를 tokens.css, tokens.json(DTCG), DESIGN.md로 내보내요. 명령 하나로 토큰을 Figma 변수(컬렉션 2개, 변수 79개)로 보내고, Figma에서 바꾼 값은 다시 읽어서 다이얼에 되돌려요. 위젯은 shadcn registry 명령으로 하나씩 설치할 수도 있어요.'
      },
      chips: [
        { en: 'DTCG tokens.json', ko: 'DTCG tokens.json' },
        { en: 'Figma variables 79', ko: 'Figma 변수 79개' }
      ],
      blocks: [
        {
          t: 'copy',
          label: { en: 'Push to Figma', ko: 'Figma로 보내기' },
          text: { en: 'pnpm figma push "?preset=glass"', ko: 'pnpm figma push "?preset=glass"' },
          mono: true
        },
        {
          t: 'shot',
          src: '/works/fettle/export-figma.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Export tab showing tokens.css and the Figma variables push command', ko: 'tokens.css와 Figma 변수 보내기 명령이 있는 내보내기 탭' }
        }
      ]
    },
    {
      tab: { en: 'Try it', ko: '써 보기' },
      title: { en: 'Turn the dials yourself', ko: '다이얼 직접 돌려 보기' },
      body: {
        en: 'The live site. Turn a dial and 39 widgets and 75 components change together. The before and after from the last three steps are on the Check with rules page.',
        ko: '실제 사이트예요. 다이얼을 돌리면 위젯 39개와 컴포넌트 75개가 함께 바뀌어요. 앞의 세 단계는 「규칙으로 검사」에서 그대로 확인할 수 있어요.'
      },
      blocks: [
        { t: 'live', url: 'https://app.fettle.brainchild.studio', poster: '/works/fettle/widgets.webp', w: 1440, h: 900, embed: false }
      ]
    }
  ],
  log: [
    { d: '2026-12-02', en: 'Plan and a token engine with live dials', ko: '계획을 세우고, 다이얼로 움직이는 토큰 엔진을 만들었어요' },
    { d: '2026-12-02', en: 'Checker, rule source, llms.txt, and DESIGN.md', ko: '검사기, 규칙 정본, llms.txt, DESIGN.md를 만들었어요' },
    { d: '2026-12-02', en: 'First widgets brought from 113 violations to 0', ko: '첫 위젯들의 위반 113건을 0건으로 줄였어요', img: '/works/fettle/final.webp' },
    { d: '2026-12-02', en: 'Claude Code hook and skill: check right after each edit', ko: 'Claude Code 훅과 스킬로 편집 직후에 검사하게 했어요' },
    { d: '2026-12-02', en: 'MCP server and pull-request checks', ko: 'MCP 서버와 PR 디자인 검사를 더했어요' },
    { d: '2026-12-03', en: '39 widgets in five categories, site goes public', ko: '다섯 분야의 위젯 39개를 만들고 사이트를 공개했어요', img: '/works/fettle/widgets.webp' },
    { d: '2026-12-03', en: 'Tokens to Figma variables and back', ko: '토큰과 Figma 변수를 오갈 수 있게 했어요' },
    { d: '2026-12-03', en: 'Component tab grows to 75, charts in plain SVG', ko: '컴포넌트를 75개로 늘렸고, 차트는 라이브러리 없이 SVG로 그렸어요' },
    { d: '2026-12-04', en: '80-second demo video in the docs', ko: '문서 탭에 80초 시연 영상을 넣었어요' },
    { d: '2026-12-04', en: 'Checker split out to run in the browser', ko: '검사기를 브라우저에서도 돌 수 있게 나눴어요' },
    { d: '2026-12-07', en: 'Rebuilt around a check workbench in the browser, new landing in English and Korean', ko: '브라우저 검사 작업대 중심으로 개편했고, 한영 소개 페이지를 만들었어요' },
    { d: '2026-12-07', en: 'Brand color moves from purple to mint', ko: '브랜드 색을 보라에서 민트로 바꿨어요' },
    { d: '2026-12-08', en: 'Source opens under the MIT license', ko: '소스를 MIT 라이선스로 공개했어요' },
    { d: '2026-12-11', en: 'The MCP server becomes an npm package with a one-line install guide', ko: 'MCP 서버를 npm 패키지로 내고 한 줄 설치 안내를 붙였어요' },
    { d: '2026-12-15', en: 'Renamed from Harness to Fettle, with new addresses', ko: '이름을 Harness에서 Fettle로 바꾸고 주소도 옮겼어요' },
    { d: '2026-12-15', en: 'Claude Code plugin, a fettle command, and a pull-request action that checks changed files only', ko: 'Claude Code 플러그인, fettle 명령, 바뀐 파일만 검사하는 PR 액션을 만들었어요' },
    { d: '2026-12-15', en: 'ds-lint reads the tokens of the project it is installed in, per folder, including Tailwind v3', ko: 'ds-lint가 설치된 프로젝트의 토큰을 폴더별로, Tailwind v3까지 읽게 했어요' },
    { d: '2026-12-15', en: 'Color auto-fix narrowed to colors nearly the same as a token', ko: '색 자동 수정을 토큰과 거의 같은 색으로만 좁혔어요', img: '/works/fettle/fix.webp' },
    { d: '2026-12-16', en: 'New logo, and a new landing page on plaster tiles', ko: '새 로고를 만들고, 석고 타일로 소개 페이지를 새로 짰어요' },
    { d: '2026-12-16', en: 'Every app screen moves to a light board', ko: '앱 화면을 모두 밝은 판으로 바꿨어요', img: '/works/fettle/install.webp' }
  ]
};

export default work;
