/* 웨지. 화면은 public/works/wedge/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'wedge',
  slug: 'wedge',
  no: '06',
  status: 'building',
  name: { en: 'Wedge', ko: 'Wedge 웨지' },
  short: { en: 'A design workspace in one command', ko: '명령 한 줄로 세우는 팀 디자인 작업 웹' },
  line: {
    en: 'One command scaffolds a design workspace your team shares with AI agents: tokens, components, screens, flows, review and Figma.',
    ko: '명령 한 줄로 팀이 AI 에이전트와 함께 쓰는 디자인 작업 웹을 세움. 토큰, 컴포넌트, 화면, 흐름도, 리뷰, Figma'
  },
  about: [
    {
      en: 'npm create wedge asks for a name, brand color and language, then scaffolds a Vite + React + TypeScript design workspace that a team shares with AI agents. It has 8 pages: home, tokens, components, screens, flows, changes, review and Figma.',
      ko: 'npm create wedge 가 이름, 브랜드 색, 언어를 묻고 팀이 AI 에이전트와 함께 쓰는 Vite + React + TypeScript 디자인 작업 웹을 세움. 홈, 토큰, 컴포넌트, 화면, 흐름도, 변경 기록, 리뷰, Figma 의 여덟 페이지로 구성.'
    },
    {
      en: 'Dials in tokens/tokens.json become 75 tokens (light and dark), with 12 basic components on top. DESIGN.md, llms.txt, AGENTS.md and 6 skills let agents read the same rules. Needs Node 20 or later and pnpm, MIT. Public release is planned.',
      ko: 'tokens/tokens.json 의 다이얼이 토큰 75개(밝은 테마, 어두운 테마)가 되고 그 위에 기본 컴포넌트 12개가 올라감. DESIGN.md, llms.txt, AGENTS.md 와 스킬 6개로 에이전트가 같은 규칙을 읽음. Node 20 이상과 pnpm 필요, MIT. 공개는 예정.'
    }
  ],
  features: [
    {
      title: { en: 'Tokens on a lint', ko: '토큰을 지키는 lint' },
      body: {
        en: 'pnpm lint keeps screens on tokens instead of raw values.',
        ko: 'pnpm lint 가 화면이 낱개 값이 아닌 토큰을 쓰도록 지킴.'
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
        en: 'pnpm figma push, pull and read move tokens between the workspace and Figma.',
        ko: 'pnpm figma 의 push, pull, read 로 작업 웹과 Figma 사이에서 토큰을 주고받음.'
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
  links: [],
  linkNote: { en: 'Public release is planned. Needs Node 20+ and pnpm.', ko: '공개 예정. Node 20 이상과 pnpm 필요' },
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
  steps: [
    {
      tab: { en: 'Set up', ko: '세우기' },
      title: { en: 'One command, eight pages', ko: '명령 한 줄, 여덟 페이지' },
      body: {
        en: 'It asks for a name, a brand color and a language. You get a Vite + React + TypeScript app with eight pages: home, tokens, components, screens, flows, changes, review and Figma.',
        ko: '이름, 브랜드 색, 언어를 물음. 홈, 토큰, 컴포넌트, 화면, 흐름도, 변경 기록, 리뷰, Figma 까지 여덟 페이지를 가진 Vite + React + TypeScript 앱이 만들어짐.'
      },
      chips: [
        { en: 'Node 20+', ko: 'Node 20 이상' },
        { en: 'pnpm', ko: 'pnpm' }
      ],
      blocks: [
        {
          t: 'copy',
          label: { en: 'Create command (after release)', ko: '만들기 명령(공개 뒤)' },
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
        en: 'Brand, secondary, neutral temperature, radius, type scale and density live in tokens/tokens.json. They become 75 tokens for light and dark, and 12 basic components follow them.',
        ko: '브랜드, 보조색, 무채색 온도, 반경, 글자 크기 단계, 밀도는 tokens/tokens.json 에 있음. 밝게·어둡게 토큰 75개가 되고, 기본 컴포넌트 12종이 따라감.'
      },
      chips: [
        { en: '75 tokens', ko: '토큰 75' },
        { en: '12 components', ko: '컴포넌트 12' }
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
      tab: { en: 'Screens', ko: '화면 맡기기' },
      title: { en: 'One file per screen, one agent per screen', ko: '화면당 파일 하나, 에이전트 하나' },
      body: {
        en: 'Each screen is a file in src/screens/, and its meta.next draws the flow chart. DESIGN.md, llms.txt, AGENTS.md and six skills tell an AI agent the rules. pnpm lint keeps screens on tokens.',
        ko: '화면은 src/screens/ 의 파일 하나, 각 화면의 meta.next 로 흐름도를 그림. DESIGN.md, llms.txt, AGENTS.md 와 스킬 여섯 개가 에이전트에게 규칙을 알림. pnpm lint 는 화면이 토큰만 쓰는지 검사.'
      },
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
      tab: { en: 'Review', ko: '리뷰' },
      title: { en: 'Review in the repo, tokens to Figma', ko: '리뷰는 레포 안에, 토큰은 Figma 로' },
      body: {
        en: 'Review comments are saved as JSON files in the repo, with no server. pnpm figma push sends tokens to Figma variables, and pull brings them back.',
        ko: '리뷰 댓글은 레포 안 JSON 파일로 저장. 서버 없음. pnpm figma push 는 토큰을 Figma 변수로 보내고, pull 은 되돌림.'
      },
      blocks: [
        {
          t: 'shot',
          src: '/works/wedge/review.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Review page with comments', ko: '댓글이 달린 리뷰 페이지' }
        },
        {
          t: 'shot',
          src: '/works/wedge/figma.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Figma page with push and pull', ko: 'push 와 pull 이 있는 Figma 페이지' }
        },
        {
          t: 'status',
          kind: 'building',
          text: { en: 'Public release is planned. Needs Node 20+ and pnpm.', ko: '공개 예정. Node 20 이상과 pnpm 필요' }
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
    }
  ]
};

export default work;
