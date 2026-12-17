/* type-to-make. 화면은 public/works/type-to-make/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';
import meta from './type-to-make.meta.ts';

const work: Work = {
  ...meta,
  about: [
    {
      en: 'A first guide to Claude Code, Codex and Gemini CLI for people who have never used AI in a terminal. Six chapters: getting to know the terminal, getting to know AI CLIs, install and login, the first chat, comparing the three tools, and ways of working.',
      ko: '터미널에서 AI를 처음 쓰는 사람을 위한 Claude Code, Codex, Gemini CLI 입문 가이드예요. 여섯 장으로 터미널 알아보기, AI CLI 알아보기, 설치와 로그인, 첫 대화, 세 도구 비교, 작업 방식을 다뤄요.'
    },
    {
      en: 'Read it as a document, or practice in a Play view that imitates desktop windows and a terminal. What you need is a computer, a terminal app, an account for each tool, and, only for the npm installs, Node.js 20 or later.',
      ko: '문서처럼 읽거나, 데스크톱 창과 터미널을 흉내 낸 놀이 화면에서 연습할 수 있어요. 준비물은 컴퓨터, 터미널 앱, 도구별 계정이고 npm으로 설치할 때만 Node.js 20 이상이 필요해요.'
    }
  ],
  features: [
    {
      title: { en: 'Concept, command, check', ko: '개념, 명령, 확인' },
      body: {
        en: 'Every chapter has three tabs: what it is, the command to type, and a check that it worked.',
        ko: '장마다 탭이 셋 있어요. 무엇인지 설명하는 개념, 입력할 명령, 제대로 됐는지 보는 확인이에요.'
      }
    },
    {
      title: { en: 'Play view', ko: '놀이 화면' },
      body: {
        en: 'Desktop-like windows and a mock terminal to practice in. It is not the real tool.',
        ko: '데스크톱 같은 창과 모의 터미널에서 연습해요. 실제 도구는 아니에요.'
      }
    },
    {
      title: { en: 'Reading view', ko: '일반 화면' },
      body: {
        en: 'A document-style view where commands can be copied.',
        ko: '명령을 복사할 수 있는 문서형 화면이에요.'
      }
    },
    {
      title: { en: 'Switch between them', ko: '두 화면 오가기' },
      body: {
        en: 'Switch with the toggle, the ⌥V key, or the ui and play commands. The chosen chapter and checks stay in sync.',
        ko: '토글, ⌥V 키, ui와 play 명령으로 전환해요. 고른 장과 확인 상태는 그대로 유지돼요.'
      }
    },
    {
      title: { en: 'Checklist', ko: '체크리스트' },
      body: {
        en: 'A 6-item checklist to confirm each step before moving on.',
        ko: '다음으로 넘어가기 전에 단계를 확인하는 항목이 6개 있어요.'
      }
    }
  ],
  links: [
    {
      label: { en: 'Open guide', ko: '가이드 열기' },
      url: 'https://type-to-make.brainchild.studio',
      main: true
    },
    {
      label: { en: 'Source', ko: '소스' },
      url: 'https://github.com/brainchildStudio/type-to-make'
    }
  ],
  detail: {
    phoneFrame: true
  },
  quick: {
    line: 'https://type-to-make.brainchild.studio',
    ask: {
      en: 'Read https://www.brainchild.studio/docs/works/type-to-make-install.md and walk me through installing Claude Code on my computer, one step at a time.',
      ko: 'https://www.brainchild.studio/docs/works/type-to-make-install.ko.md 문서를 읽고 내 컴퓨터에 Claude Code를 설치하는 순서를 한 단계씩 같이 해 줘.'
    }
  },
  faq: [
    {
      q: { en: 'Do I have to sign up or install anything?', ko: '가입하거나 설치할 게 있나요?' },
      a: {
        en: 'The guide opens in a browser as it is. The tools it teaches each need their own account. Node.js is needed only for the Codex and Gemini CLI installs, which go through npm, and not for the Claude Code install script.',
        ko: '이 가이드는 브라우저에서 바로 열려요. 가이드가 알려 주는 도구는 도구마다 계정이 필요해요. Node.js는 npm으로 설치하는 Codex와 Gemini CLI에만 필요하고, Claude Code의 설치 스크립트에는 필요하지 않아요.'
      }
    },
    {
      q: { en: 'Is the practice terminal real?', ko: '연습 터미널은 진짜인가요?' },
      a: {
        en: 'No. The terminal and the AI in the Play view are a script made for practice, with no real tool, key or login. The idea is to try things where nothing can break.',
        ko: '아니에요. 놀이 화면의 터미널과 AI는 연습용으로 짠 각본이라 실제 도구도 키도 로그인도 없어요. 아무것도 망가지지 않는 곳에서 먼저 해 본다는 생각이에요.'
      }
    },
    {
      q: { en: 'Does it save anything about me?', ko: '내 정보를 저장하나요?' },
      a: {
        en: 'There is no account. The browser remembers only which view you used last, Play or Reading. The chosen chapter and checks carry over when you switch views, but they are not saved.',
        ko: '계정이 없어요. 브라우저에는 마지막에 쓴 화면(놀이 화면이나 일반 화면)만 기억해 둬요. 고른 장과 확인 상태는 화면을 오갈 때만 이어지고 저장되지는 않아요.'
      }
    },
    {
      q: { en: 'Does it work offline?', ko: '오프라인에서도 열리나요?' },
      a: {
        en: 'Yes. It installs as a web app, and once it has been opened online one time, it still opens without a connection.',
        ko: '열려요. 설치형 웹앱이라서 인터넷에서 한 번 열어 둔 뒤에는 연결이 끊겨도 열려요.'
      }
    },
    {
      q: { en: 'Which of the three should I start with?', ko: '셋 중 무엇부터 쓰나요?' },
      a: {
        en: 'The guide picks no winner. It suggests giving one request to all three and comparing.',
        ko: '가이드는 어느 쪽이 낫다고 정하지 않아요. 같은 요청을 세 도구에 넣어 보고 비교해 보라고 권해요.'
      }
    },
    {
      q: { en: 'Where is the code?', ko: '코드는 어디 있나요?' },
      a: {
        en: 'On GitHub at `brainchildStudio/type-to-make`, which the Source button above opens. It is MIT licensed.',
        ko: 'GitHub의 `brainchildStudio/type-to-make`에 있고, 위쪽 「소스」 버튼으로 열려요. MIT 라이선스예요.'
      }
    }
  ],
  steps: [
    {
      tab: { en: 'Terminal', ko: '터미널' },
      title: { en: 'Start with the black window', ko: '검은 창부터' },
      body: {
        en: 'The guide rests on one idea: practice the terminal where nothing can break. A mock terminal runs inside the page, with a checklist window beside it. Type help, then ls, and see what one line does before touching your own computer. The six checklist items tick off as you go.',
        ko: '이 가이드의 바탕은 아무것도 망가지지 않는 곳에서 먼저 연습한다는 거예요. 페이지 안에서 도는 모의 터미널과 옆의 체크리스트 창이 있어요. help, ls를 차례로 쳐 보며 명령 한 줄이 하는 일을 확인해요. 내 컴퓨터는 그다음이에요. 체크리스트 여섯 개는 해 나가는 대로 채워져요.'
      },
      chips: [
        { en: 'Chapter 1 of 6', ko: '여섯 장 중 1장' },
        { en: 'Checklist of 6', ko: '체크리스트 6개' }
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
      tab: { en: 'AI mock', ko: 'AI 맛보기' },
      title: { en: 'Ask an AI to tidy the desktop', ko: 'AI에게 바탕화면 정리 맡기기' },
      body: {
        en: 'Type claude "tidy the desktop" and the mock plays out what an AI CLI does. It thinks, looks over the desktop icons, splits folders from files, and lines them up on the right. The AI here is a script made for practice, with no real tool, key or login, so you see the shape of the work before installing anything.',
        ko: 'claude "바탕화면 정리해 줘"를 치면 모의 터미널이 AI CLI가 하는 일을 그대로 보여 줘요. 생각하고, 바탕화면 아이콘을 살피고, 폴더와 파일을 나누고, 오른쪽 줄에 맞춰요. 여기서 AI는 연습용으로 짠 각본이라 실제 도구도 키도 로그인도 없고, 설치 전에 일이 돌아가는 모양부터 볼 수 있어요.'
      },
      chips: [
        { en: 'Claude Code', ko: 'Claude Code' },
        { en: 'Codex', ko: 'Codex' },
        { en: 'Gemini CLI', ko: 'Gemini CLI' }
      ],
      blocks: [
        {
          t: 'copy',
          label: { en: 'Request to try', ko: '써 볼 요청문' },
          text: { en: 'claude "tidy the desktop"', ko: 'claude "바탕화면 정리해 줘"' },
          mono: true
        },
        {
          t: 'shot',
          src: '/works/type-to-make/claude-tidy.webp',
          w: 1440,
          h: 900,
          alt: { en: 'The practice terminal after a tidy request, with the desktop icons lined up on the right', ko: '정리 요청 뒤의 연습 터미널. 바탕화면 아이콘이 오른쪽 줄에 맞춰짐' }
        }
      ]
    },
    {
      tab: { en: 'Install', ko: '설치' },
      title: { en: 'Three tools, one line each', ko: '도구 셋, 한 줄씩' },
      body: {
        en: 'Claude Code, Codex, and Gemini CLI. Check Node first if you use the npm lines, copy the line for the one you want, and when the last line prints a version number, it worked. Every command in the Commands tab has a copy button and a one-line reason.',
        ko: 'Claude Code, Codex, Gemini CLI가 있어요. npm 줄을 쓸 때는 Node부터 확인하고, 쓸 도구의 줄을 복사해서 실행해요. 마지막 줄에 버전 숫자가 나오면 설치가 끝난 거예요. 명령 탭의 명령마다 복사 단추와 한 줄 이유가 붙어요.'
      },
      note: { en: 'The npm lines need Node.js first.', ko: 'npm 줄은 Node.js가 먼저 있어야 해요' },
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
        },
        {
          t: 'shot',
          src: '/works/type-to-make/install-cmds.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Reading view of chapter 3 with numbered install commands and copy buttons', ko: '3장 일반 화면. 번호 붙은 설치 명령과 복사 단추' }
        }
      ]
    },
    {
      tab: { en: 'First chat', ko: '첫 대화' },
      title: { en: 'A first request that changes nothing', ko: '아무것도 바꾸지 않는 첫 요청' },
      body: {
        en: 'Move into a work folder, start the tool, and ask it to describe the folder. A request that edits no files is the safe one to begin with.',
        ko: '작업 폴더로 이동해 도구를 켜고 폴더 설명을 요청해요. 파일을 바꾸지 않는 요청이 처음에는 안전해요.'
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
      tab: { en: 'Compare', ko: '비교' },
      title: { en: 'Same job, three tools', ko: '같은 일을 세 도구에' },
      body: {
        en: 'The three tools do the same kind of work, reading folders and editing files, and differ in feel, commands and the name of the guide file. Claude Code reads CLAUDE.md, Codex reads AGENTS.md, and Gemini CLI reads GEMINI.md. The guide gives no winner and suggests trying one request on all three.',
        ko: '세 도구는 폴더를 읽고 파일을 고치는 같은 종류의 도구이고, 쓰는 느낌과 명령, 안내 파일 이름이 달라요. Claude Code는 CLAUDE.md, Codex는 AGENTS.md, Gemini CLI는 GEMINI.md를 읽어요. 어느 쪽이 낫다고 정하지 않고, 같은 요청을 세 도구에 넣어 보라고 권해요.'
      },
      chips: [
        { en: 'CLAUDE.md', ko: 'CLAUDE.md' },
        { en: 'AGENTS.md', ko: 'AGENTS.md' },
        { en: 'GEMINI.md', ko: 'GEMINI.md' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/type-to-make/compare.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Reading view of chapter 5 comparing the three tools', ko: '5장 일반 화면. 세 도구 비교' }
        }
      ]
    },
    {
      tab: { en: 'Try it', ko: '써 보기' },
      title: { en: 'Open the guide here', ko: '여기서 가이드 열기' },
      body: {
        en: 'Six chapters in two views, one to play in and one to read. Switch with the toggle, the ⌥V key, or the ui and play commands, and the chosen chapter and checks stay in sync. It installs as a web app and opens offline.',
        ko: '여섯 장이고, 놀이 화면과 일반 화면 두 가지가 있어요. 토글, ⌥V 키, ui와 play 명령으로 오가도 고른 장과 확인 상태는 그대로예요. 웹앱으로 설치되고 오프라인에서도 열려요.'
      },
      blocks: [
        { t: 'live', url: 'https://type-to-make.brainchild.studio', poster: '/works/type-to-make/live.webp', w: 1440, h: 900 }
      ]
    }
  ],
  log: [
    { d: '2026-12-04', en: 'Project set up', ko: '프로젝트를 세팅했어요' },
    { d: '2026-12-05', en: 'Shared base for both views', ko: '두 화면의 공통 기반을 만들었어요' },
    { d: '2026-12-05', en: 'Play view and Reading view', ko: '놀이 화면과 일반 화면을 만들었어요', img: '/works/type-to-make/live.webp' },
    { d: '2026-12-05', en: 'Installable web app, works offline', ko: '설치형 웹앱으로 만들었고, 오프라인에서도 열 수 있게 했어요' },
    { d: '2026-12-05', en: 'Goes live', ko: '공개했어요' },
    { d: '2026-12-05', en: 'Full text for every chapter, with a reason for each command', ko: '장마다 본문을 넣고, 명령마다 이유를 달았어요' },
    { d: '2026-12-05', en: 'Phones open the reading view', ko: '폰에서는 일반 화면으로 열리게 했어요', img: '/works/type-to-make/plain.webp' },
    { d: '2026-12-05', en: 'Window layout survives switching views', ko: '화면을 오가도 창 배치가 유지되게 했어요' },
    { d: '2026-12-06', en: 'New icon, a lit-up key, with a share image', ko: '새 아이콘(켜진 키)과 공유 그림을 더했어요' },
    { d: '2026-12-07', en: 'Final icon and share image, with a small indicator light at the top right', ko: '아이콘과 공유 그림을 오른쪽 위 표시등이 있는 확정판으로 바꿨어요' },
    { d: '2026-12-08', en: 'Added the MIT license for the public release', ko: '공개 준비로 MIT 라이선스를 넣었어요' },
    { d: '2026-12-08', en: 'Korean text on the landing page, chapter text included, rewritten in a friendlier tone', ko: '랜딩의 한국어 문장을 장별 본문까지 해요체로 고쳤어요' }
  ]
};

export default work;
