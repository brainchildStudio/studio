/* 웨지. 화면은 public/works/wedge/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'wedge',
  slug: 'wedge',
  no: '05',
  status: 'live',
  name: { en: 'Wedge', ko: 'Wedge 웨지' },
  short: { en: 'A design workspace agents read and are checked by', ko: '에이전트가 읽고 lint 로 점검받는 팀 디자인 작업 웹' },
  line: {
    en: 'One command scaffolds a design workspace whose tokens become rule files (DESIGN.md, llms.txt, 6 skills) that AI agents read, while a lint keeps what they draw on those tokens.',
    ko: '명령 한 줄로 세우는 팀 디자인 작업 웹. 토큰이 DESIGN.md, llms.txt, 스킬 6개 같은 규칙 파일이 되어 AI 에이전트에게 읽히고, lint 가 에이전트가 그린 화면을 그 토큰 안에 붙잡음'
  },
  about: [
    {
      en: 'npm create wedge asks for a name, brand color and language, then scaffolds a Vite + React + TypeScript design workspace that a team shares with AI agents. It has 9 pages: home, tokens, components, screens, flows, changes, review, Figma and rules.',
      ko: 'npm create wedge 가 이름, 브랜드 색, 언어를 묻고 팀이 AI 에이전트와 함께 쓰는 Vite + React + TypeScript 디자인 작업 웹을 세움. 홈, 토큰, 컴포넌트, 화면, 흐름도, 변경 기록, 리뷰, Figma, 규칙의 아홉 페이지로 구성.'
    },
    {
      en: 'Dials in tokens/tokens.json become 75 tokens (light and dark), with 12 basic components on top. DESIGN.md, llms.txt, AGENTS.md and 6 skills let agents read the same rules. Needs Node 20 or later and pnpm, MIT, open source.',
      ko: 'tokens/tokens.json 의 다이얼이 토큰 75개(밝은 테마, 어두운 테마)가 되고 그 위에 기본 컴포넌트 12개가 올라감. DESIGN.md, llms.txt, AGENTS.md 와 스킬 6개로 에이전트가 같은 규칙을 읽음. Node 20 이상과 pnpm 필요, MIT 오픈 소스.'
    }
  ],
  features: [
    {
      title: { en: 'Tokens on a lint', ko: '토큰을 지키는 lint' },
      body: {
        en: 'pnpm lint flags hex colors, color functions, raw px, font-family, serif fonts, em-dashes and numbers written inline. pnpm tone checks Korean copy for translationese and mixed speech levels.',
        ko: 'pnpm lint 가 hex 색, 색 함수, 낱개 px, font-family, 세리프, 긴 줄표, 코드 속 숫자를 잡아 냄. pnpm tone 은 한글 문구의 번역투와 말투 섞임을 검사.'
      }
    },
    {
      title: { en: 'Screens and flows', ko: '화면과 흐름도' },
      body: {
        en: 'One file per screen in src/screens/. Flows are drawn from each screen\'s meta.next.',
        ko: '화면은 src/screens/ 에 파일 하나씩. 흐름도는 화면마다 적은 meta.next 로 그림.'
      }
    },
    {
      title: { en: 'Changes and review', ko: '변경 기록과 리뷰' },
      body: {
        en: 'Changes come from git log. Review comments are JSON files in the repo.',
        ko: '변경 기록은 git log 에서 가져옴. 리뷰 코멘트는 레포 안 JSON 파일로 저장.'
      }
    },
    {
      title: { en: 'Made for agents', ko: '에이전트용 준비' },
      body: {
        en: 'DESIGN.md, llms.txt, AGENTS.md and 6 skills in .claude/skills/ and .agents/skills/.',
        ko: 'DESIGN.md, llms.txt, AGENTS.md 와 .claude/skills/, .agents/skills/ 의 스킬 6개.'
      }
    },
    {
      title: { en: 'Measure and capture', ko: '측정과 캡처' },
      body: {
        en: 'pnpm measure takes values from a site URL (needs Chrome) and writes them with --write. pnpm shots captures phone (390) and PC (1440) screens and flags overflow, small touch targets and low contrast.',
        ko: 'pnpm measure 가 사이트 주소에서 값을 읽고(Chrome 필요) --write 로 반영. pnpm shots 는 폰(390)과 PC(1440) 화면을 찍고 넘침, 작은 터치 영역, 낮은 대비를 표시.'
      }
    },
    {
      title: { en: 'Figma', ko: 'Figma' },
      body: {
        en: 'pnpm figma push, pull and read make the scripts and read the results that move tokens between the workspace and Figma variables.',
        ko: 'pnpm figma 의 push, pull, read 가 작업 웹과 Figma 변수 사이에서 토큰을 옮기는 스크립트를 만들고 결과를 읽음.'
      }
    }
  ],
  color: { w: '#ffdc4a', on: '#2a2000' },
  meta: {
    icon: '/works/wedge/icon.webp',
    og: '/works/wedge/og.jpg',
    fav32: '/works/wedge/fav-32.png',
    fav16: '/works/wedge/fav-16.png',
    fav32svg: '/works/wedge/fav-32.svg',
    fav16svg: '/works/wedge/fav-16.svg',
    touch: '/works/wedge/touch-180.png'
  },
  links: [
    {
      label: { en: 'Landing', ko: '랜딩' },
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
  linkNote: { en: 'Open source, MIT. Needs Node 20+ and pnpm.', ko: '오픈 소스, MIT. Node 20 이상과 pnpm 필요' },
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
  steps: [
    {
      tab: { en: 'Set up', ko: '세우기' },
      title: { en: 'One command, nine pages', ko: '명령 한 줄, 아홉 페이지' },
      body: {
        en: 'The generator itself uses no AI. It asks for a name, a brand color and a language, then writes a Vite + React + TypeScript app with nine pages: home, tokens, components, screens, flows, changes, review, Figma and rules. The AI part comes after, when agents read the rule files it leaves in the repo. With --from <url> it can start from a reference site instead.',
        ko: '생성기 자체에는 AI 가 없음. 이름, 브랜드 색, 언어를 묻고 홈, 토큰, 컴포넌트, 화면, 흐름도, 변경 기록, 리뷰, Figma, 규칙의 아홉 페이지를 가진 Vite + React + TypeScript 앱을 씀. AI 는 그다음, 에이전트가 레포에 남은 규칙 파일을 읽을 때 등장. --from <주소> 를 주면 참고 사이트에서 시작할 수도 있음.'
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
          text: { en: 'npm create wedge my-design', ko: 'npm create wedge my-design' },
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
      title: { en: 'A few dials become 75 tokens', ko: '다이얼 몇 개가 토큰 75개로' },
      body: {
        en: 'Brand, secondary, neutral temperature, radius, type scale and density live in tokens/tokens.json. A build script turns them into 75 tokens for light and dark, and 12 basic components follow them. Change one dial and every screen moves with it, so the agent never needs a raw value.',
        ko: '브랜드, 보조색, 무채색 온도, 반경, 글자 크기 단계, 밀도는 tokens/tokens.json 에 있음. 빌드 스크립트가 이를 밝게·어둡게 토큰 75개로 바꾸고, 기본 컴포넌트 12종이 따라감. 다이얼 하나를 바꾸면 모든 화면이 함께 움직여서, 에이전트가 낱개 값을 쓸 일이 없음.'
      },
      chips: [
        { en: '75 tokens', ko: '토큰 75' },
        { en: '12 components', ko: '컴포넌트 12' },
        { en: 'Light and dark', ko: '밝게, 어둡게' }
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
          alt: { en: 'Components page with 12 basic components', ko: '기본 컴포넌트 12종이 보이는 컴포넌트 페이지' }
        }
      ]
    },
    {
      tab: { en: 'Rules', ko: '규칙' },
      title: { en: 'Rule files for agents, a lint for the result', ko: '에이전트에게 줄 규칙 파일, 결과를 잡는 lint' },
      body: {
        en: 'DESIGN.md, llms.txt, AGENTS.md and six skills (look first, samples first, one screen one agent, copy measured values, headless check, Korean screen copy) sit in .claude/skills/ and .agents/skills/, so any agent reads the same rules. This is rule-based, not AI: pnpm lint scans src for hex colors, color functions, raw px, font-family, serif fonts, em-dashes and inline numbers, and pnpm tone checks Korean copy. The rules page shows both counts and a summary to paste as an agent\'s first input.',
        ko: 'DESIGN.md, llms.txt, AGENTS.md 와 스킬 여섯 개(먼저 보기, 샘플 먼저, 화면 하나에 에이전트 하나, 실측값 그대로, 헤드리스 확인, 한글 화면 문구)가 .claude/skills/, .agents/skills/ 에 있어서 어느 에이전트든 같은 규칙을 읽음. 점검은 AI 가 아니라 규칙으로 함. pnpm lint 는 src 에서 hex 색, 색 함수, 낱개 px, font-family, 세리프, 긴 줄표, 코드 속 숫자를 찾고, pnpm tone 은 한글 문구를 검사. 규칙 페이지에 두 결과와 에이전트의 첫 입력으로 붙일 요약이 나옴.'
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
            ko: '규칙 페이지, 검사 항목별 lint 결과와 문구 검사, AI 에게 줄 규칙'
          }
        }
      ]
    },
    {
      tab: { en: 'Screens', ko: '화면 맡기기' },
      title: { en: 'One file per screen, one request per agent', ko: '화면당 파일 하나, 요청문 하나' },
      body: {
        en: 'Each screen is a file in src/screens/. On the screens page, "hand this screen to AI" builds a request from the repo: the screen file, what to read (DESIGN.md, llms.txt, tokens), your change, the screens before and after it, open review comments, the rules, and how to check when done. Copy it into any agent.',
        ko: '화면은 src/screens/ 의 파일 하나. 화면 페이지의 「이 화면 AI 에게 맡기기」가 레포에서 요청문을 만듦. 화면 파일, 읽을 것(DESIGN.md, llms.txt, 토큰), 바꿀 내용, 앞뒤 화면, 열린 리뷰 댓글, 지킬 규칙, 끝났을 때 확인 방법. 이를 어느 에이전트에든 복사해 붙임.'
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
        ko: '손으로 그리는 것은 없음. 화면 파일마다 meta.next 를 적으면 흐름도가 그 경로를 읽어 그림. 변경 기록은 git log 를 읽고, 무채색이 차갑게에서 따뜻하게로 바뀐 것처럼 토큰을 바꾼 커밋만 따로 걸러 볼 수 있음.'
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
        ko: '리뷰 댓글은 레포 안 JSON 파일로 저장. 서버 없음. 아직 열려 있는 댓글은 그 화면의 다음 요청문에 그대로 들어가서, 사람이 짚은 것을 에이전트가 고침.'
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
        ko: 'Figma 를 직접 호출하지는 않음. pnpm figma push 는 다이얼로 Figma 의 use_figma 에 붙일 스크립트와 spec 을 쓰고, pull 은 변수를 읽어 오는 스크립트를 쓰고, read 는 돌려받은 JSON 에서 바뀐 다이얼을 보여 주며 --write 면 tokens/tokens.json 을 고침. lint 가 못 보는 곳은 두 명령이 맡음. pnpm measure 는 참고 사이트에서 첫 토큰 값을 읽고(Chrome 필요), pnpm shots 는 폰 390 과 PC 1440 화면을 찍어 넘침, 작은 터치 영역, 낮은 대비를 표시.'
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
          alt: { en: 'Figma page with push and pull', ko: 'push 와 pull 이 있는 Figma 페이지' }
        },
        {
          t: 'status',
          kind: 'live',
          text: { en: 'Open source, MIT. Needs Node 20+ and pnpm.', ko: '오픈 소스, MIT. Node 20 이상과 pnpm 필요' }
        }
      ]
    }
  ],
  log: [
    {
      d: '2026-12-07',
      en: 'Generator and landing page ready. Public release planned',
      ko: '생성기와 소개 페이지 준비. 공개는 예정',
      img: '/works/wedge/home.webp'
    },
    {
      d: '2026-12-08',
      en: 'Released as open source. npm create wedge works now',
      ko: '오픈 소스로 공개. npm create wedge 로 바로 세움',
      img: '/works/wedge/tokens.webp'
    }
  ]
};

export default work;
