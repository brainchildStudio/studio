/* 킬른. 화면은 public/works/kiln/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'kiln',
  slug: 'kiln',
  no: '01',
  status: 'live',
  name: { en: 'Kiln', ko: 'Kiln 킬른' },
  short: { en: 'Check AI drafts against your style', ko: 'AI 시안을 내 스타일 기준으로 점검' },
  line: {
    en: 'A workbench that checks AI drafts against your style guide and sends what\'s off back to be fixed.',
    ko: 'AI 시안을 내 스타일 기준으로 점검하고, 어긋난 곳을 되돌려 고치게 하는 작업대'
  },
  about: [
    {
      en: 'Kiln is a browser workbench for designers who work with AI. It brings in a draft from an image, a URL, a Figma frame, generator output (a v0 or Lovable zip) or pasted code, and checks it against your own style guide.',
      ko: 'AI 와 함께 일하는 디자이너를 위한 브라우저 작업대. 이미지, URL, Figma 프레임, 생성기 결과물(v0 나 Lovable 의 zip), 붙여 넣은 코드로 시안을 가져와 내 스타일 기준과 맞춰 봄.'
    },
    {
      en: 'Every deviation becomes a numbered pin with a reason. Safe issues are fixed in one click into a new version, and the rest are edited in the Code tab or kept as exceptions with a reason. There is no login, keys stay in the browser, and data stays on the device.',
      ko: '어긋난 곳마다 이유가 붙은 번호 핀이 생김. 안전한 문제는 버튼 한 번에 새 버전으로 고치고, 나머지는 코드 탭에서 직접 고치거나 이유를 적어 예외로 남김. 로그인 없음, 키는 브라우저에만 저장, 데이터는 기기 안에 보관.'
    }
  ],
  features: [
    {
      title: { en: 'Pins with reasons', ko: '이유가 붙은 핀' },
      body: {
        en: 'Each deviation is a numbered pin, with its reason in a list. The nearest value can be previewed, then applied to one spot or as the same value everywhere.',
        ko: '어긋난 곳마다 번호 핀과 이유가 목록으로 붙음. 가장 가까운 값을 미리 보고 이 자리에만, 또는 같은 값 전체에 적용.'
      }
    },
    {
      title: { en: 'Fix and compare', ko: '고치고 비교' },
      body: {
        en: 'One button fixes the safe issues into a new version, which can be compared with the original.',
        ko: '안전한 문제는 버튼 한 번에 새 버전으로 고치고 원본과 비교.'
      }
    },
    {
      title: { en: 'Contrast and color vision', ko: '대비와 색각' },
      body: {
        en: 'Contrast (AA and AAA) is measured from what is drawn, and a color vision view is included. Neither counts toward the score or firing.',
        ko: '대비(AA, AAA)를 실제로 그려진 화면에서 측정하고 색각 보기도 제공. 둘 다 점수와 굽기 조건에는 들어가지 않음.'
      }
    },
    {
      title: { en: 'Fire and export', ko: '굽기와 내보내기' },
      body: {
        en: 'At a score of 100 with no issues, Fire opens. The code file, style file and score report export as a zip, and the version is locked.',
        ko: '점수 100에 어긋남 0이 되면 굽기가 열림. 코드 파일, 스타일 파일, 점수 보고서를 zip 으로 내보내고 그 버전은 잠김.'
      }
    },
    {
      title: { en: 'Your own style guide', ko: '내 스타일 기준' },
      body: {
        en: 'Dials for color, corners, type and spacing, starting from an image, a DESIGN.md or a reference site. Exports DESIGN.md, tokens.css, tokens.json, a Tailwind v4 theme and a shadcn theme. A site check shows the match rate by color, corners, font size and spacing.',
        ko: '색, 모서리, 글자, 간격 다이얼. 이미지, DESIGN.md, 참고 사이트에서 시작 가능. DESIGN.md, tokens.css, tokens.json, Tailwind v4 테마, shadcn 테마로 내보냄. 사이트 점검은 색, 모서리, 글자 크기, 간격별 일치율을 보여 줌.'
      }
    },
    {
      title: { en: 'Delegate to Claude or GPT', ko: 'Claude, GPT 에 맡기기' },
      body: {
        en: 'Pick Claude, GPT or both. Each result is checked, fixed automatically and sent back for up to 2 more rounds. Needs a key.',
        ko: 'Claude, GPT, 둘 다 중에서 선택. 결과마다 점검하고 자동으로 고친 뒤 최대 2회 더 되돌려 보냄. 키 필요.'
      }
    }
  ],
  color: { w: '#ff7a2f', on: '#1f0a02' },
  meta: { icon: '/works/kiln/icon.webp', og: '/works/kiln/og.jpg', fav32: '/works/kiln/fav-32.png' },
  links: [
    {
      label: { en: 'Open app', ko: '앱 열기' },
      url: 'https://app.kiln.brainchild.studio',
      main: true
    },
    {
      label: { en: 'Landing', ko: '소개 페이지' },
      url: 'https://kiln.brainchild.studio'
    }
  ],
  detail: { phoneFrame: false },
  focus: { '/works/kiln/task-new.webp': 0.12, '/works/kiln/task-fixing.webp': 0.1, '/works/kiln/screen.webp': 0.55, '/works/kiln/screen-ready.webp': 0.55 },
  steps: [
    {
      tab: { en: 'Ask', ko: '맡기기' },
      title: { en: 'One line, and an agent', ko: '한 문장으로 일 맡기기' },
      body: {
        en: 'Write one line about the screen you need. Choose Claude, GPT, or both, and set a target score. The agents work inside your style guide from the start.',
        ko: '만들 화면을 한 문장으로 적고 Claude, GPT, 둘 다 중에서 선택. 목표 점수를 정하면 에이전트가 처음부터 내 스타일 기준 안에서 작업.'
      },
      chips: [
        { en: 'Claude and GPT', ko: 'Claude 와 GPT' },
        { en: 'Target 85', ko: '목표 85점' }
      ],
      note: { en: 'Only handing off a task needs your own key.', ko: '내 키가 필요한 곳은 일 맡기기뿐' },
      blocks: [
        {
          t: 'copy',
          label: { en: 'Request to try', ko: '써 볼 요청문' },
          text: { en: 'Weekly pace screen with a goal ring and a save button', ko: '목표 링과 저장 버튼이 있는 주간 페이스 화면' }
        },
        {
          t: 'shot',
          src: '/works/kiln/task-new.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'New task card in Kiln with a one-line request, both agents selected, target 85', ko: '킬른 새 작업 카드. 한 문장 요청, 둘 다 선택, 목표 85점' }
        }
      ]
    },
    {
      tab: { en: 'Check', ko: '점검' },
      title: { en: '33 issues, pinned on the draft', ko: '어긋남 33곳, 시안 위에 핀' },
      body: {
        en: 'Kiln compares the draft with your style guide. Each mismatch gets a numbered pin, and the list on the right gives the reason under the same number.',
        ko: '시안을 스타일 기준과 비교. 기준과 다른 곳마다 번호 핀이 붙고, 오른쪽 목록에 같은 번호로 이유 표시.'
      },
      chips: [
        { en: 'Score 0', ko: '점수 0' },
        { en: 'Must fix 28', ko: '꼭 고칠 것 28' },
        { en: 'To review 5', ko: '살펴볼 것 5' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/kiln/screen.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'A draft covered in numbered pins next to the check list', ko: '번호 핀이 찍힌 시안과 점검 목록' }
        }
      ]
    },
    {
      tab: { en: 'Send back', ko: '되돌리기' },
      title: { en: 'What\'s off goes back to the agent', ko: '어긋난 곳은 다시 에이전트에게' },
      body: {
        en: 'If a draft falls short of the target, Kiln sends the issues back with your original request. Up to two rounds, and it stops when the score stops rising.',
        ko: '목표 점수에 못 미치면 어긋난 곳을 처음 요청과 함께 되돌려 다시 고치게 함. 최대 두 번, 점수가 더 오르지 않으면 멈춤.'
      },
      chips: [
        { en: 'Fixing 1/2', ko: '고치는 중 1/2' },
        { en: 'GPT 73 → 100', ko: 'GPT 73 → 100' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/kiln/task-fixing.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'Task list showing a task being fixed, round 1 of 2', ko: '고치는 중 1/2 로 표시된 작업 목록' }
        }
      ]
    },
    {
      tab: { en: 'Fire', ko: '굽기' },
      title: { en: 'Zero issues unlocks firing', ko: '어긋남 0, 굽기 열림' },
      body: {
        en: 'Fix every issue, or keep it as an exception with a reason. At 100 the Fire button turns on, and the code, the style file, and the score report come down as one zip.',
        ko: '어긋남을 모두 고치거나 사유를 적어 예외로 정리. 100점이 되면 굽기 버튼이 켜지고 코드, 스타일 기준 파일, 점수 보고서를 zip 한 묶음으로 받음.'
      },
      chips: [
        { en: 'Score 100', ko: '점수 100' },
        { en: 'Issues 0', ko: '어긋남 0' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/kiln/screen-ready.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'Score 100, zero issues, Fire button turned on', ko: '점수 100, 어긋남 0, 굽기 버튼 켜짐' }
        }
      ]
    },
    {
      tab: { en: 'Try it', ko: '써 보기' },
      title: { en: 'The workbench, one click away', ko: '새 탭에서 작업대 열기' },
      body: {
        en: 'The real app opens in a new tab with no login. Checks, auto-fix, and firing all work without a key.',
        ko: '실제 앱이 새 탭에서 로그인 없이 열림. 점검, 자동 고침, 굽기는 키 없이 동작.'
      },
      note: { en: 'Keys stay in your browser.', ko: '키는 내 브라우저에만 저장' },
      blocks: [
        /* 킬른 앱은 frame-ancestors 'none' 이라 iframe 에 안 실린다. 앱이 이 주소를 허용하면 embed 를 지운다 */
        { t: 'live', url: 'https://app.kiln.brainchild.studio', poster: '/works/kiln/screen.webp', w: 1600, h: 1000, embed: false }
      ]
    }
  ],
  log: [
    { d: '2026-12-04', en: 'IA and flow boards, wireframes for every state', ko: 'IA 판과 흐름 판, 상태별 와이어프레임' },
    {
      d: '2026-12-04',
      en: 'Paste a draft, see pins on every mismatch, auto-fix the safe ones',
      ko: '시안 붙여 넣기, 어긋난 곳마다 핀, 안전한 곳 자동 고침',
      img: '/works/kiln/screen.webp'
    },
    { d: '2026-12-04', en: 'Exceptions with reasons, firing to a zip', ko: '사유 있는 예외, zip 으로 굽기' },
    { d: '2026-12-04', en: 'Claude and GPT lanes on your own keys', ko: '내 키로 돌리는 Claude·GPT 레인' },
    { d: '2026-12-05', en: 'Dark workbench look applied to every screen', ko: '어두운 작업대 화면으로 전면 교체' },
    { d: '2026-12-05', en: 'Projects, each with one style guide', ko: '프로젝트마다 스타일 기준 한 벌' },
    { d: '2026-12-06', en: 'English by default, Korean toggle', ko: '영어 기본, 한국어 전환' },
    { d: '2026-12-06', en: 'Style tab: five dials that set the style guide', ko: 'Style 탭, 다이얼 다섯으로 정하는 스타일 기준' },
    { d: '2026-12-06', en: 'Task list, hand-off, and the fix loop', ko: '작업 목록, 일 맡기기, 되먹임 고침', img: '/works/kiln/task-new.webp' },
    { d: '2026-12-06', en: '3D and icons moved out to Pinch, landing goes live', ko: '3D·아이콘은 핀치로 분리, 소개 페이지 공개' }
  ]
};

export default work;
