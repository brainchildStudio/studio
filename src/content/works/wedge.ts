/* 웨지. 화면은 public/works/wedge/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';
import meta from './wedge.meta.ts';

const work: Work = {
  ...meta,
  about: [
    {
      en: 'npm create wedge asks for a name, brand color and language, then scaffolds a Vite + React + TypeScript design workspace that a team shares with AI agents. It has 9 pages: home, tokens, components, screens, flows, changes, review, Figma and rules.',
      ko: 'npm create wedge가 이름, 브랜드 색, 언어를 묻고 팀이 AI 에이전트와 함께 쓰는 Vite + React + TypeScript 디자인 작업 웹을 세워 줘요. 홈, 토큰, 컴포넌트, 화면, 흐름도, 변경 기록, 리뷰, Figma, 규칙의 아홉 페이지로 이루어져 있어요.'
    },
    {
      en: 'Dials in tokens/tokens.json become 77 tokens (light and dark), with 12 basic components on top. DESIGN.md, llms.txt, AGENTS.md and 6 skills let agents read the same rules. Needs Node 20 or later and pnpm, MIT, open source.',
      ko: 'tokens/tokens.json의 다이얼이 토큰 77개(라이트, 다크)가 되고 그 위에 기본 컴포넌트 12개가 올라가요. DESIGN.md, llms.txt, AGENTS.md와 스킬 6개로 에이전트가 같은 규칙을 읽어요. Node 20 이상과 pnpm이 필요하고, MIT 오픈 소스예요.'
    }
  ],
  features: [
    {
      title: { en: 'Tokens on a lint', ko: '토큰을 지키는 lint' },
      body: {
        en: 'pnpm lint flags hex colors, color functions, raw px, font-family, serif fonts, em-dashes and numbers written inline. pnpm tone checks Korean copy for translationese and mixed speech levels.',
        ko: 'pnpm lint가 hex 색, 색 함수, 낱개 px, font-family, 세리프, 긴 줄표, 코드 속 숫자를 잡아 내요. pnpm tone은 한글 문구의 번역투와 말투 섞임을 검사해요.'
      }
    },
    {
      title: { en: 'Screens and flows', ko: '화면과 흐름도' },
      body: {
        en: 'One file per screen in src/screens/. Flows are drawn from each screen\'s meta.next.',
        ko: '화면은 src/screens/에 파일 하나씩 있어요. 흐름도는 화면마다 적은 meta.next로 그려요.'
      }
    },
    {
      title: { en: 'Changes and review', ko: '변경 기록과 리뷰' },
      body: {
        en: 'Changes come from git log. Review comments are JSON files in the repo.',
        ko: '변경 기록은 git log에서 가져와요. 리뷰 댓글은 레포 안 JSON 파일로 저장해요.'
      }
    },
    {
      title: { en: 'Made for agents', ko: '에이전트용 준비' },
      body: {
        en: 'DESIGN.md, llms.txt, AGENTS.md and 6 skills in .claude/skills/ and .agents/skills/.',
        ko: 'DESIGN.md, llms.txt, AGENTS.md와 .claude/skills/, .agents/skills/의 스킬 6개가 있어요.'
      }
    },
    {
      title: { en: 'Measure and capture', ko: '측정과 캡처' },
      body: {
        en: 'pnpm measure takes values from a site URL (needs Chrome) and writes them with --write. pnpm shots captures phone (390) and PC (1440) screens and flags overflow, small touch targets and low contrast.',
        ko: 'pnpm measure가 사이트 주소에서 값을 읽고(Chrome 필요) --write로 반영해요. pnpm shots는 폰(390)과 PC(1440) 화면을 찍고 넘침, 작은 터치 영역, 낮은 대비를 표시해요.'
      }
    },
    {
      title: { en: 'Figma', ko: 'Figma' },
      body: {
        en: 'pnpm figma push, pull and read make the scripts and read the results that move tokens between the workspace and Figma variables.',
        ko: 'pnpm figma의 push, pull, read가 작업 웹과 Figma 변수 사이에서 토큰을 옮기는 스크립트를 만들고 결과를 읽어요.'
      }
    }
  ],
  links: [
    {
      label: { en: 'Landing', ko: '소개 페이지' },
      url: 'https://wedge.brainchild.studio',
      main: true
    },
    {
      label: { en: 'GitHub', ko: 'GitHub' },
      url: 'https://github.com/brainchildStudio/wedge'
    },
    {
      label: { en: 'npm', ko: 'npm' },
      url: 'https://www.npmjs.com/package/create-wedge'
    }
  ],
  linkNote: { en: 'Open source, MIT. Needs Node 20+ and pnpm.', ko: '오픈 소스, MIT예요. Node 20 이상과 pnpm이 필요해요' },
  detail: {
    jump: { en: 'See the screens ↓', ko: '화면 보기 ↓' },
    tryK: { en: 'Screens', ko: '화면' },
    tryH: { en: 'Six pages of the generated app', ko: '생성된 앱의 화면 여섯 장' },
    shots: [
      '/works/wedge/home.webp',
      '/works/wedge/tokens.webp',
      '/works/wedge/components.webp',
      '/works/wedge/screens.webp',
      '/works/wedge/review.webp',
      '/works/wedge/figma.webp'
    ]
  },
  focus: { '/works/wedge/rules.webp': 0.4, '/works/wedge/flows.webp': 0.4, '/works/wedge/changes.webp': 0.5 },
  phone: [
    { src: '/works/wedge/components.webp', crop: [470, 150, 500], cap: { en: 'Components on the tokens', ko: '토큰을 따라가는 버튼' } },
    { src: '/works/wedge/home.webp', crop: [238, 50, 800], cap: { en: 'The home page you get', ko: '명령 한 줄로 생기는 홈' } },
    { src: '/works/wedge/rules.webp', crop: [480, 80, 680], cap: { en: 'Lint and copy check results', ko: 'lint와 문구 검사 결과' } },
    { src: '/works/wedge/screens.webp', crop: [620, 30, 800], cap: { en: 'One request per screen', ko: '화면마다 요청문 하나' } },
    { src: '/works/wedge/flows.webp', crop: [470, 60, 740], cap: { en: 'A flow drawn from code', ko: '코드에서 그려지는 흐름도' } },
    { src: '/works/wedge/review.webp', crop: [620, 60, 800], cap: { en: 'Comments on a screen', ko: '화면에 달린 댓글' } },
    { src: '/works/wedge/figma.webp', crop: [240, 130, 740], cap: { en: 'Tokens to variables', ko: '토큰을 Figma 변수로' } }
  ],
  quick: {
    line: 'npm create wedge@latest my-design',
    ask: {
      en: 'Read https://www.brainchild.studio/docs/works/wedge-install.md and set up Wedge in this folder. Run pnpm lint too and tell me the result.',
      ko: 'https://www.brainchild.studio/docs/works/wedge-install.ko.md 문서를 읽고 이 폴더에 Wedge를 세워 줘. pnpm lint까지 돌려 결과를 알려 줘.'
    }
  },
  faq: [
    {
      q: { en: 'Is it free, and what is the license?', ko: '무료인가요, 라이선스는요?' },
      a: {
        en: 'It is open source under the MIT license. The bundled Pretendard font is under the SIL OFL 1.1.',
        ko: '오픈 소스이고 MIT 라이선스예요. 함께 든 Pretendard 글꼴은 SIL OFL 1.1이에요.'
      }
    },
    {
      q: { en: 'What do I need, and what does it ask?', ko: '무엇이 필요하고, 설치 중에 무엇을 묻나요?' },
      a: {
        en: 'Node 20 or later and pnpm. `pnpm measure`, which reads first tokens from a reference site, also needs Chrome. Setup asks for a name, a brand color and a language, takes the default on Enter, and asks again on the spot if the color or language is wrong. To skip the questions, add `-- --yes` after the folder name (npm needs the `--`).',
        ko: 'Node 20 이상과 pnpm이 필요해요. 참고 사이트에서 첫 토큰을 읽는 `pnpm measure`에는 Chrome도 필요해요. 설치 중에는 이름, 브랜드 색, 언어를 묻고, 엔터를 누르면 기본값을 써요. 색이나 언어가 틀리면 그 자리에서 다시 물어요. 질문 없이 만들려면 폴더 이름 뒤에 `-- --yes`를 붙여요. 앞의 `--`가 있어야 npm을 지나 웨지까지 가요.'
      }
    },
    {
      q: { en: 'Is there a server, and where do reviews go?', ko: '서버가 있나요, 리뷰는 어디에 남나요?' },
      a: {
        en: 'No server. Review comments are saved as JSON files in your repo, and the changes page is read from `git log`.',
        ko: '서버가 없어요. 리뷰 댓글은 내 레포 안의 JSON 파일로 저장되고, 변경 기록은 `git log`에서 가져와요.'
      }
    },
    {
      q: { en: 'What if an AI agent breaks the rules?', ko: 'AI 에이전트가 규칙을 어기면요?' },
      a: {
        en: '`pnpm lint` flags hex colors, color functions, raw px, font-family, serif fonts, em-dashes and numbers written inline. Agents read the same rules from DESIGN.md, llms.txt, AGENTS.md and 6 skills.',
        ko: '`pnpm lint`가 hex 색, 색 함수, 낱개 px, font-family, 세리프, 긴 줄표, 코드 속 숫자를 잡아 내요. 에이전트는 DESIGN.md, llms.txt, AGENTS.md, 스킬 6개로 같은 규칙을 읽어요.'
      }
    },
    {
      q: { en: 'Do I still need Wedge after it generates?', ko: '만든 뒤에도 Wedge가 있어야 하나요?' },
      a: {
        en: 'No. What you get is a plain Vite + React + TypeScript app in your folder. The generator is a single dependency-free file, `bin/create.mjs`.',
        ko: '아니에요. 만들어지는 것은 내 폴더 안의 평범한 Vite + React + TypeScript 앱이에요. 생성기는 의존성 없는 파일 하나, `bin/create.mjs`예요.'
      }
    },
    {
      q: { en: 'Where is the code?', ko: '코드는 어디 있나요?' },
      a: {
        en: 'On GitHub at `brainchildStudio/wedge`, and the generator is on npm as `create-wedge`. Both are linked above.',
        ko: 'GitHub의 `brainchildStudio/wedge`에 있고, 생성기는 npm의 `create-wedge`예요. 둘 다 위쪽 링크에서 열려요.'
      }
    }
  ],
  steps: [
    {
      tab: { en: 'Set up', ko: '세우기' },
      title: { en: 'One command, nine pages', ko: '명령 한 줄, 아홉 페이지' },
      body: {
        en: 'The generator itself uses no AI. It asks for a name, a brand color and a language (a wrong color or language is asked again on the spot), then writes a Vite + React + TypeScript app with nine pages: home, tokens, components, screens, flows, changes, review, Figma and rules. The AI part comes after, when agents read the rule files it leaves in the repo. With --from <url> it can start from a reference site instead.',
        ko: '생성기 자체에는 AI가 없어요. 이름, 브랜드 색, 언어를 묻고(틀린 색이나 언어는 그 자리에서 다시 물어요) 홈, 토큰, 컴포넌트, 화면, 흐름도, 변경 기록, 리뷰, Figma, 규칙의 아홉 페이지를 가진 Vite + React + TypeScript 앱을 써 줘요. AI는 그다음, 에이전트가 레포에 남은 규칙 파일을 읽을 때 등장해요. --from <주소>를 주면 참고 사이트에서 시작할 수도 있어요.'
      },
      chips: [
        { en: 'Node 20+', ko: 'Node 20 이상' },
        { en: 'pnpm', ko: 'pnpm' },
        { en: 'MIT', ko: 'MIT' }
      ],
      blocks: [
        {
          t: 'copy',
          label: { en: 'Create command', ko: '만들기 명령' },
          text: { en: 'npm create wedge@latest my-design', ko: 'npm create wedge@latest my-design' },
          mono: true
        },
        {
          t: 'shot',
          src: '/works/wedge/home.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Home page of a generated Wedge app', ko: '웨지로 만든 앱의 홈 페이지' }
        }
      ]
    },
    {
      tab: { en: 'Dials', ko: '다이얼' },
      title: { en: 'A few dials become 77 tokens', ko: '다이얼 몇 개가 토큰 77개로' },
      body: {
        en: 'Brand, secondary, neutral temperature, radius, type scale and density live in tokens/tokens.json. A build script turns them into 77 tokens for light and dark, and 12 basic components follow them. Change one dial and every screen moves with it, so the agent never needs a raw value.',
        ko: '브랜드, 보조색, 중립색 온도, 모서리, 글자 크기 단계, 밀도는 tokens/tokens.json에 있어요. 빌드 스크립트가 이를 라이트와 다크 토큰 77개로 바꾸고, 기본 컴포넌트 12개가 따라가요. 다이얼 하나를 바꾸면 모든 화면이 함께 움직여서, 에이전트가 낱개 값을 쓸 일이 없어요.'
      },
      chips: [
        { en: '77 tokens', ko: '토큰 77개' },
        { en: '12 components', ko: '컴포넌트 12개' },
        { en: 'Light and dark', ko: '라이트, 다크' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/wedge/tokens.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Tokens page with the dials', ko: '다이얼이 있는 토큰 페이지' }
        },
        {
          t: 'shot',
          src: '/works/wedge/components.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Components page with 12 basic components', ko: '기본 컴포넌트 12개가 보이는 컴포넌트 페이지' }
        }
      ]
    },
    {
      tab: { en: 'Rules', ko: '규칙' },
      title: { en: 'Rule files for agents, a lint for the result', ko: '에이전트에게 줄 규칙 파일, 결과를 잡는 lint' },
      body: {
        en: 'DESIGN.md, llms.txt, AGENTS.md and six skills (look first, samples first, one screen one agent, copy measured values, headless check, Korean screen copy) sit in .claude/skills/ and .agents/skills/, so any agent reads the same rules. This is rule-based, not AI: pnpm lint scans src for hex colors, color functions, raw px, font-family, serif fonts, em-dashes and inline numbers, and pnpm tone checks Korean copy. The rules page shows both counts and a summary to paste as an agent\'s first input.',
        ko: 'DESIGN.md, llms.txt, AGENTS.md와 스킬 여섯 개(먼저 보기, 샘플 먼저, 화면 하나에 에이전트 하나, 실측값 그대로, 헤드리스 확인, 한글 화면 문구)가 .claude/skills/, .agents/skills/에 있어서 어느 에이전트든 같은 규칙을 읽어요. 점검은 AI가 아니라 규칙으로 해요. pnpm lint는 src에서 hex 색, 색 함수, 낱개 px, font-family, 세리프, 긴 줄표, 코드 속 숫자를 찾고, pnpm tone은 한글 문구를 검사해요. 규칙 페이지에 두 결과와 에이전트의 첫 입력으로 붙일 요약이 나와요.'
      },
      chips: [
        { en: 'pnpm lint', ko: 'pnpm lint' },
        { en: 'pnpm tone', ko: 'pnpm tone' },
        { en: '6 skills', ko: '스킬 6개' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/wedge/rules.webp',
          w: 1440,
          h: 900,
          alt: {
            en: 'Rules page showing the lint result by check item, the copy tone check and the rules to give an AI',
            ko: '규칙 페이지, 검사 항목별 lint 결과와 문구 검사, AI에게 줄 규칙'
          }
        }
      ]
    },
    {
      tab: { en: 'Screens', ko: '화면 맡기기' },
      title: { en: 'One file per screen, one request per agent', ko: '화면당 파일 하나, 요청문 하나' },
      body: {
        en: 'Each screen is a file in src/screens/. On the screens page, "hand this screen to AI" builds a request from the repo: the screen file, what to read (DESIGN.md, llms.txt, tokens), your change, the screens before and after it, open review comments, the rules, and how to check when done. Copy it into any agent.',
        ko: '화면은 src/screens/의 파일 하나예요. 화면 페이지의 「이 화면 AI에게 맡기기」가 레포에서 요청문을 만들어요. 요청문에는 화면 파일, 읽을 것(DESIGN.md, llms.txt, 토큰), 바꿀 내용, 앞뒤 화면, 열린 리뷰 댓글, 지킬 규칙, 끝났을 때 확인 방법이 들어 있어요. 이를 어느 에이전트에든 복사해서 붙이면 돼요.'
      },
      chips: [
        { en: 'src/screens/', ko: 'src/screens/' },
        { en: 'Request builder', ko: '요청문 만들기' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/wedge/screens.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Screens page listing the screen files', ko: '화면 파일 목록이 보이는 화면 페이지' }
        }
      ]
    },
    {
      tab: { en: 'Flows', ko: '흐름과 기록' },
      title: { en: 'Flows and changes drawn from the repo', ko: '레포에서 그려지는 흐름도와 변경 기록' },
      body: {
        en: 'Nothing is drawn by hand. Each screen file declares meta.next, and the flow chart reads those paths. The changes page reads git log and can filter to only the commits that changed a token, such as a neutral that went from cool to warm.',
        ko: '손으로 그리는 건 없어요. 화면 파일마다 meta.next를 적으면 흐름도가 그 경로를 읽어서 그려요. 변경 기록은 git log를 읽고, 중립색 온도가 차갑게에서 따뜻하게로 바뀐 것처럼 토큰을 바꾼 커밋만 따로 걸러 볼 수 있어요.'
      },
      chips: [
        { en: 'meta.next', ko: 'meta.next' },
        { en: 'git log', ko: 'git log' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/wedge/flows.webp',
          w: 1440,
          h: 900,
          alt: {
            en: 'Flows page: three sample screens joined by arrows labeled with their actions',
            ko: '흐름도 페이지, 동작 이름이 붙은 화살표로 이어진 예시 화면 셋'
          }
        },
        {
          t: 'shot',
          src: '/works/wedge/changes.webp',
          w: 1440,
          h: 900,
          alt: {
            en: 'Changes page: sample commits on a timeline, one showing a token that changed',
            ko: '변경 기록 페이지, 타임라인에 쌓인 예시 커밋과 바뀐 토큰 표시'
          }
        }
      ]
    },
    {
      tab: { en: 'Review', ko: '리뷰' },
      title: { en: 'Review lives in the repo', ko: '리뷰도 레포 안에' },
      body: {
        en: 'Review comments are saved as JSON files in the repo, with no server. A comment that is still open goes straight into the next request for that screen, so the agent fixes what a person pointed out.',
        ko: '리뷰 댓글은 레포 안 JSON 파일로 저장해요. 서버는 없어요. 아직 열려 있는 댓글은 그 화면의 다음 요청문에 그대로 들어가서, 사람이 짚은 것을 에이전트가 고쳐요.'
      },
      blocks: [
        {
          t: 'shot',
          src: '/works/wedge/review.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Review page with comments', ko: '댓글이 달린 리뷰 페이지' }
        }
      ]
    },
    {
      tab: { en: 'Figma', ko: 'Figma' },
      title: { en: 'Tokens to Figma variables and back', ko: '토큰을 Figma 변수로, 다시 되돌려' },
      body: {
        en: 'The script never calls Figma itself. pnpm figma push writes a script and a spec from your dials to paste into Figma\'s use_figma tool, pull writes the script that reads the variables back, and read takes the returned JSON, shows which dials changed and, with --write, updates tokens/tokens.json. Two checks cover what lint cannot: pnpm measure reads first token values from a reference site (needs Chrome), and pnpm shots captures phone 390 and PC 1440 screens and flags overflow, small touch targets and low contrast.',
        ko: 'Figma를 직접 호출하지는 않아요. pnpm figma push는 다이얼로 Figma의 use_figma에 붙일 스크립트와 spec을 쓰고, pull은 변수를 읽어 오는 스크립트를 쓰고, read는 돌려받은 JSON에서 바뀐 다이얼을 보여 주며 --write를 주면 tokens/tokens.json을 고쳐요. lint가 못 보는 곳은 두 명령이 맡아요. pnpm measure는 참고 사이트에서 첫 토큰 값을 읽고(Chrome 필요), pnpm shots는 폰 390과 PC 1440 화면을 찍어 넘침, 작은 터치 영역, 낮은 대비를 표시해요.'
      },
      chips: [
        { en: 'push / pull / read', ko: 'push, pull, read' },
        { en: 'pnpm measure', ko: 'pnpm measure' },
        { en: 'pnpm shots', ko: 'pnpm shots' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/wedge/figma.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Figma page with push and pull', ko: 'push와 pull이 있는 Figma 페이지' }
        },
        {
          t: 'status',
          kind: 'past',
          text: { en: 'Open source, MIT. Needs Node 20+ and pnpm.', ko: '오픈 소스, MIT예요. Node 20 이상과 pnpm이 필요해요' }
        }
      ]
    }
  ],
  log: [
    {
      d: '2026-12-07',
      en: 'Generator and landing page ready. Public release planned',
      ko: '생성기와 소개 페이지를 준비했어요. 공개는 예정이에요',
      img: '/works/wedge/home.webp'
    },
    {
      d: '2026-12-08',
      en: 'Released as open source. npm create wedge works now',
      ko: '오픈 소스로 공개했어요. npm create wedge로 바로 세울 수 있어요',
      img: '/works/wedge/tokens.webp'
    },
    {
      d: '2026-12-11',
      en: 'Version 0.1.2. A wrong brand color or language is now asked again instead of ending with an error',
      ko: '0.1.2로 올렸어요. 브랜드 색이나 언어를 잘못 넣으면 오류로 끝나지 않고 다시 물어요'
    },
    {
      d: '2026-12-12',
      en: 'Version 0.2.0. The template got a matte look with lighter borders, and the token count went from 75 to 77',
      ko: '0.2.0으로 올렸어요. 템플릿이 무광 결에 옅은 테두리로 바뀌고, 토큰은 75개에서 77개가 됐어요'
    }
  ]
};

export default work;
