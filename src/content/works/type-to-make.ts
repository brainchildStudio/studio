/* type-to-make. 화면은 public/works/type-to-make/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'ttm',
  slug: 'type-to-make',
  no: '03',
  status: 'live',
  name: { en: 'type-to-make', ko: 'type-to-make' },
  short: { en: 'A first guide to AI in the terminal', ko: '터미널 AI 입문 가이드' },
  line: {
    en: 'A first guide to AI in the terminal: Claude Code, Codex, and Gemini CLI.',
    ko: '터미널에서 AI 를 처음 쓰는 사람을 위한 입문 가이드. Claude Code, Codex, Gemini CLI'
  },
  about: [
    {
      en: 'A first guide to Claude Code, Codex and Gemini CLI for people who have never used AI in a terminal. Six chapters: getting to know the terminal, getting to know AI CLIs, install and login, the first chat, comparing the three tools, and ways of working.',
      ko: '터미널에서 AI 를 처음 쓰는 사람을 위한 Claude Code, Codex, Gemini CLI 입문 가이드. 여섯 장으로 터미널 알아보기, AI CLI 알아보기, 설치와 로그인, 첫 대화, 세 도구 비교, 작업 방식을 다룸.'
    },
    {
      en: 'Read it as a document, or practice in a play screen that imitates desktop windows and a terminal. What you need is a computer, a terminal app, an account for each tool, and optionally Node 22 or later.',
      ko: '문서처럼 읽거나, 데스크톱 창과 터미널을 흉내 낸 놀이 화면에서 연습. 준비물은 컴퓨터, 터미널 앱, 도구별 계정이고 Node 22 이상은 선택.'
    }
  ],
  features: [
    {
      title: { en: 'Concept, command, check', ko: '개념, 명령, 확인' },
      body: {
        en: 'Every chapter has three tabs: what it is, the command to type, and a check that it worked.',
        ko: '장마다 탭 셋. 무엇인지 설명하는 개념, 입력할 명령, 제대로 됐는지 보는 확인.'
      }
    },
    {
      title: { en: 'Play screen', ko: '놀이 화면' },
      body: {
        en: 'Desktop-like windows and a mock terminal to practice in. It is not the real tool.',
        ko: '데스크톱 같은 창과 모의 터미널에서 연습. 실제 도구는 아님.'
      }
    },
    {
      title: { en: 'Plain screen', ko: '일반 화면' },
      body: {
        en: 'A document-style view where commands can be copied.',
        ko: '명령을 복사할 수 있는 문서형 화면.'
      }
    },
    {
      title: { en: 'Switch between them', ko: '두 화면 오가기' },
      body: {
        en: 'Switch with the toggle, the ⌥V key, or the ui and play commands. The chosen chapter and checks stay in sync.',
        ko: '토글, ⌥V 키, ui 와 play 명령으로 전환. 고른 장과 확인 상태는 함께 유지.'
      }
    },
    {
      title: { en: 'Checklist', ko: '체크리스트' },
      body: {
        en: 'A 6-item checklist to confirm each step before moving on.',
        ko: '다음으로 넘어가기 전에 단계를 확인하는 6개 항목.'
      }
    }
  ],
  color: { w: '#e45d0e', on: '#220c01' },
  meta: {
    icon: '/works/type-to-make/icon.webp',
    og: '/works/type-to-make/og.jpg',
    fav32: '/works/type-to-make/fav-32.png',
    fav16: '/works/type-to-make/fav-16.png',
    fav32svg: '/works/type-to-make/fav-32.svg',
    fav16svg: '/works/type-to-make/fav-16.svg',
    touch: '/works/type-to-make/touch-180.png'
  },
  links: [
    {
      label: { en: 'Open guide', ko: '가이드 열기' },
      url: 'https://type-to-make.brainchild.studio',
      main: true
    }
  ],
  detail: {
    phoneFrame: true,
    headCopy: [1, 0]
  },
  steps: [
    {
      tab: { en: 'Terminal', ko: '터미널' },
      title: { en: 'Start with the black window', ko: '검은 창부터' },
      body: {
        en: 'A practice terminal runs inside the page. Type help, then ls, and see what one line does before touching your own computer.',
        ko: '페이지 안에서 도는 연습 터미널. help, ls 를 차례로 쳐 보며 명령 한 줄이 하는 일 확인. 내 컴퓨터는 그다음.'
      },
      chips: [
        { en: 'Chapter 1 of 6', ko: '여섯 장 중 1장' }
      ],
      blocks: [
        {
          t: 'copy',
          label: { en: 'First command', ko: '첫 명령' },
          text: { en: 'help', ko: 'help' },
          mono: true
        },
        {
          t: 'shot',
          src: '/works/type-to-make/live.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Play view of type-to-make with a practice terminal window', ko: 'type-to-make 놀이 화면의 연습 터미널 창' }
        }
      ]
    },
    {
      tab: { en: 'Install', ko: '설치' },
      title: { en: 'Three tools, one line each', ko: '도구 셋, 한 줄씩' },
      body: {
        en: 'Claude Code, Codex, and Gemini CLI. Copy the line for the one you want. When the last line prints a version number, it worked.',
        ko: 'Claude Code, Codex, Gemini CLI. 쓸 도구의 줄을 복사해 실행. 마지막 줄에 버전 숫자가 나오면 설치 끝.'
      },
      note: { en: 'The npm lines need Node.js first.', ko: 'npm 줄은 Node.js 가 먼저 필요' },
      blocks: [
        {
          t: 'copy',
          label: { en: 'Claude Code', ko: 'Claude Code' },
          text: { en: 'curl -fsSL https://claude.ai/install.sh | bash', ko: 'curl -fsSL https://claude.ai/install.sh | bash' },
          mono: true
        },
        {
          t: 'copy',
          label: { en: 'Codex', ko: 'Codex' },
          text: { en: 'npm i -g @openai/codex', ko: 'npm i -g @openai/codex' },
          mono: true
        },
        {
          t: 'copy',
          label: { en: 'Gemini CLI', ko: 'Gemini CLI' },
          text: { en: 'npm install -g @google/gemini-cli', ko: 'npm install -g @google/gemini-cli' },
          mono: true
        },
        {
          t: 'copy',
          label: { en: 'Check', ko: '설치 확인' },
          text: { en: 'claude --version', ko: 'claude --version' },
          mono: true
        }
      ]
    },
    {
      tab: { en: 'First chat', ko: '첫 대화' },
      title: { en: 'A first request that changes nothing', ko: '아무것도 바꾸지 않는 첫 요청' },
      body: {
        en: 'Move into a work folder, start the tool, and ask it to describe the folder. A request that edits no files is the safe one to begin with.',
        ko: '작업 폴더로 이동해 도구를 켜고 폴더 설명을 요청. 파일을 바꾸지 않는 요청이 처음에는 안전함.'
      },
      blocks: [
        {
          t: 'copy',
          label: { en: 'Start', ko: '시작' },
          text: { en: 'claude', ko: 'claude' },
          mono: true
        },
        {
          t: 'copy',
          label: { en: 'First request', ko: '첫 요청' },
          text: { en: 'Tell me what\'s in this folder', ko: '이 폴더에 무엇이 있는지 알려 줘' }
        },
        {
          t: 'shot',
          src: '/works/type-to-make/plain.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Reading view of type-to-make with the chapter list', ko: 'type-to-make 일반 화면과 장 목록' }
        }
      ]
    },
    {
      tab: { en: 'Try it', ko: '써 보기' },
      title: { en: 'Open the guide here', ko: '여기서 가이드 열기' },
      body: {
        en: 'Six chapters in two views, one to play in and one to read. It installs as a web app and opens offline.',
        ko: '여섯 장, 놀이 화면과 일반 화면 두 가지. 웹앱으로 설치되고 오프라인에서도 열림.'
      },
      blocks: [
        { t: 'live', url: 'https://type-to-make.brainchild.studio', poster: '/works/type-to-make/live.webp', w: 1440, h: 900 }
      ]
    }
  ],
  log: [
    { d: '2026-12-04', en: 'Project set up', ko: '프로젝트 세팅' },
    { d: '2026-12-05', en: 'Shared base for both views', ko: '두 화면의 공통 기반' },
    { d: '2026-12-05', en: 'Play view and plain view', ko: '놀이 화면과 일반 화면', img: '/works/type-to-make/live.webp' },
    { d: '2026-12-05', en: 'Installable web app, works offline', ko: '설치형 웹앱, 오프라인 열림' },
    { d: '2026-12-05', en: 'Goes live', ko: '공개 배포' },
    { d: '2026-12-05', en: 'Full text for every chapter, with a reason for each command', ko: '장별 본문, 명령마다 이유' },
    { d: '2026-12-05', en: 'Phones open the reading view', ko: '폰은 일반 화면으로', img: '/works/type-to-make/plain.webp' },
    { d: '2026-12-05', en: 'Window layout survives switching views', ko: '화면을 오가도 창 배치 유지' }
  ]
};

export default work;
