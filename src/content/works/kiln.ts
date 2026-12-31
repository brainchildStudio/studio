/* 킬른. 화면은 public/works/kiln/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';
import meta from './kiln.meta.ts';

const work: Work = {
  ...meta,
  about: [
    {
      en: 'Kiln is a browser workbench for designers who work with AI. It brings in a draft from an image, a URL, a Figma frame, generator output (a v0 or Lovable zip) or pasted code, and checks it against your own style guide.',
      ko: 'AI와 함께 일하는 디자이너를 위한 브라우저 작업대예요. 이미지, URL, Figma 프레임, 생성기 결과물(v0나 Lovable의 zip), 붙여 넣은 코드로 시안을 가져와 내 스타일 기준과 맞춰 봐요.'
    },
    {
      en: 'Every deviation becomes a numbered pin with a reason. Safe issues are fixed in one click into a new version, and the rest are edited in the Code tab or kept as exceptions with a reason. There is no login, keys stay in the browser, and data stays on the device.',
      ko: '어긋난 곳마다 이유가 붙은 번호 핀이 생겨요. 안전한 문제는 버튼 한 번에 새 버전으로 고치고, 나머지는 코드 탭에서 직접 고치거나 이유를 적어 예외로 남겨요. 로그인은 필요 없고, 키는 브라우저에만 저장하고, 데이터는 기기 안에 보관해요.'
    }
  ],
  features: [
    {
      title: { en: 'Pins with reasons', ko: '이유가 붙은 핀' },
      body: {
        en: 'Each deviation is a numbered pin, with its reason in a list. The nearest value can be previewed, then applied to one spot or as the same value everywhere.',
        ko: '어긋난 곳마다 번호 핀과 이유가 목록으로 붙어요. 가장 가까운 값을 미리 보고 이 자리에만, 또는 같은 값 전체에 적용해요.'
      }
    },
    {
      title: { en: 'Fix and compare', ko: '고치고 비교' },
      body: {
        en: 'One button fixes the safe issues into a new version, which can be compared with the original.',
        ko: '안전한 문제는 버튼 한 번에 새 버전으로 고치고 원본과 비교해요.'
      }
    },
    {
      title: { en: 'Contrast and color vision', ko: '대비와 색각' },
      body: {
        en: 'Contrast (AA and AAA) is measured from what is drawn, and a color vision view is included. Neither counts toward the score or firing.',
        ko: '대비(AA, AAA)를 실제로 그려진 화면에서 측정하고 색각 보기도 제공해요. 둘 다 점수와 굽기 조건에는 들어가지 않아요.'
      }
    },
    {
      title: { en: 'Fire and export', ko: '굽기와 내보내기' },
      body: {
        en: 'At a score of 100 with no issues, Fire opens, and until then the reason it is closed stays on screen. The code file, style file and score report export as a zip that can be downloaded again, and the version is locked.',
        ko: '점수 100에 어긋남 0이 되면 굽기가 열리고, 그전까지는 닫힌 이유가 화면에 늘 보여요. 코드 파일, 스타일 파일, 점수 보고서를 zip으로 내보내고 다시 받을 수도 있어요. 그 버전은 잠겨요.'
      }
    },
    {
      title: { en: 'Your own style guide', ko: '내 스타일 기준' },
      body: {
        en: 'Dials for color, corners, type and spacing, starting from an image, a DESIGN.md or a reference site. Exports DESIGN.md, tokens.css, tokens.json, a Tailwind v4 theme and a shadcn theme. A site check shows the match rate by color, corners, font size and spacing.',
        ko: '색, 모서리, 글자, 간격 다이얼이 있어요. 이미지, DESIGN.md, 참고 사이트에서 시작할 수 있어요. DESIGN.md, tokens.css, tokens.json, Tailwind v4 테마, shadcn 테마로 내보내요. 사이트 점검은 색, 모서리, 글자 크기, 간격별 일치율을 보여 줘요.'
      }
    },
    {
      title: { en: 'Delegate to Claude or GPT', ko: 'Claude, GPT에 맡기기' },
      body: {
        en: 'Pick Claude, GPT or both. Each result is checked, fixed automatically and sent back for up to 2 more rounds. Needs a key.',
        ko: 'Claude, GPT, 둘 다 중에서 고를 수 있어요. 결과마다 점검하고 자동으로 고친 뒤 최대 2회 더 되돌려 보내요. 키가 필요해요.'
      }
    }
  ],
  links: [
    {
      label: { en: 'Open app', ko: '앱 열기' },
      url: 'https://app.kiln.brainchild.studio',
      main: true
    },
    {
      label: { en: 'Landing', ko: '소개 페이지' },
      url: 'https://kiln.brainchild.studio'
    },
    {
      label: { en: 'Source', ko: '소스' },
      url: 'https://github.com/brainchildStudio/kiln'
    }
  ],
  detail: { phoneFrame: false },
  focus: { '/works/kiln/fix-value.webp': 0.85, '/works/kiln/screen-pair.webp': 0.5, '/works/kiln/contrast.webp': 0.85, '/works/kiln/style.webp': 0.45, '/works/kiln/site.webp': 0.85, '/works/kiln/task-new.webp': 0.12, '/works/kiln/task-fixing.webp': 0.1, '/works/kiln/screen.webp': 0.55, '/works/kiln/screen-ready.webp': 0.55, '/works/kiln/import.webp': 0.5, '/works/kiln/import-sheet.webp': 0.5, '/works/kiln/exception-sheet.webp': 0.5 },
  phone: [
    { src: '/works/kiln/screen.webp', crop: [352, 50, 790], cap: { en: '33 issues, pinned', ko: '어긋난 33곳에 핀' } },
    { src: '/works/kiln/import.webp', crop: [380, 70, 840], cap: { en: 'Paste a draft to start', ko: '시안을 붙여 넣는 첫 화면' } },
    { src: '/works/kiln/screen-pair.webp', crop: [300, 50, 860], cap: { en: '33 issues down to 12', ko: '어긋남 33곳에서 12곳으로' } },
    { src: '/works/kiln/screen-ready.webp', crop: [1160, 50, 440], cap: { en: 'Score 100, ready to fire', ko: '점수 100, 굽기 가능' } }
  ],
  quick: {
    line: 'https://app.kiln.brainchild.studio',
    ask: {
      en: 'Read https://www.brainchild.studio/docs/works/kiln-use.md and tell me the steps to bring this repo\'s screens into Kiln and check them against my style.',
      ko: 'https://www.brainchild.studio/docs/works/kiln-use.ko.md 문서를 읽고, 이 레포의 화면을 Kiln에 넣어 내 스타일과 대조하는 순서를 알려 줘.'
    }
  },
  faq: [
    {
      q: { en: 'Do I need to sign in?', ko: '로그인이 필요한가요?' },
      a: {
        en: 'No. There is no sign-in, and data stays on your device.',
        ko: '필요 없어요. 로그인이 없고 데이터는 기기 안에 남아요.'
      }
    },
    {
      q: { en: 'Do I need an API key?', ko: 'API 키가 필요한가요?' },
      a: {
        en: 'Not to check, auto-fix or fire a version. A key is needed only to hand work to AI, an Anthropic or OpenAI key, and it is stored only in your browser. A Figma access key (a personal access token) also stays in the browser and goes only to Figma.',
        ko: '점검, 자동 고침, 굽기에는 필요 없어요. AI에게 맡길 때만 Anthropic이나 OpenAI 키가 필요하고, 키는 이 브라우저에만 저장돼요. Figma 접속 키(개인 액세스 토큰)도 브라우저에만 있다가 Figma로만 전달돼요.'
      }
    },
    {
      q: { en: 'Is the check an AI\'s opinion?', ko: '점검 결과는 AI의 의견인가요?' },
      a: {
        en: 'No. The check follows fixed rules, so the same draft always gives the same result.',
        ko: '아니에요. 정해진 규칙으로 점검해서 같은 시안은 늘 같은 결과가 나와요.'
      }
    },
    {
      q: { en: 'Will it change my draft without asking?', ko: '시안을 묻지 않고 바꾸나요?' },
      a: {
        en: 'No. A fix always becomes a new version beside the original, and only safe issues are fixed automatically. The rest you edit in the Code tab, keep as an exception with a reason, or hand to AI.',
        ko: '아니에요. 고침은 늘 원본 옆에 새 버전으로 만들어지고, 자동으로 고치는 것은 안전한 문제뿐이에요. 나머지는 코드 탭에서 직접 고치거나, 이유를 적어 예외로 두거나, AI에게 맡겨요.'
      }
    },
    {
      q: { en: 'What do I keep if Kiln shuts down?', ko: 'Kiln이 닫히면 무엇이 남나요?' },
      a: {
        en: 'What you fire and export is yours: the code file, the style file and the score report in one zip. The style guide also exports as DESIGN.md, tokens.css, tokens.json, a Tailwind v4 theme and a shadcn theme. The source is MIT.',
        ko: '굽고 내보낸 것은 내 손에 남아요. 코드 파일, 스타일 기준 파일, 점수 보고서가 zip 한 묶음이에요. 스타일 기준은 DESIGN.md, tokens.css, tokens.json, Tailwind v4 테마, shadcn 테마로도 내보내요. 소스는 MIT예요.'
      }
    },
    {
      q: { en: 'Where is the code?', ko: '코드는 어디 있나요?' },
      a: {
        en: 'On GitHub at `brainchildStudio/kiln`, which the Source button above opens. It is MIT licensed, and you can run it locally with `pnpm install` and `pnpm dev`.',
        ko: 'GitHub의 `brainchildStudio/kiln`에 있고, 위쪽 「소스」 버튼으로 열려요. MIT 라이선스이고, `pnpm install`, `pnpm dev`로 내 컴퓨터에서 돌릴 수 있어요.'
      }
    }
  ],
  steps: [
    {
      tab: { en: 'Import', ko: '가져오기' },
      title: { en: 'Bring in the draft you already have', ko: '가진 시안 그대로 가져오기' },
      body: {
        en: 'Kiln starts from a draft that already exists, not from a blank page. The home is one large input: paste code or an image, or drop a file, and start the check. Checking a site URL or building a style opens from small links under it, and Try an example shows a result on a sample screen first. On the workbench, one import dialog takes an image, a URL, a Figma frame, generator output (a v0 or Lovable zip) or pasted code. It is drawn right away and saved as the original version. For a Figma frame, give a frame URL with a node-id and an access key made in Figma settings with read access to the file. The key stays in the browser and is only sent to Figma.',
        ko: 'Kiln은 빈 화면이 아니라 이미 있는 시안에서 시작해요. 홈에는 큰 입력 하나가 있고, 코드나 이미지를 붙여 넣거나 파일을 끌어다 놓고 점검을 시작해요. 사이트 주소 점검과 스타일 만들기는 입력 아래 작은 링크로 열리고, 「예시로 보기」는 샘플 시안으로 결과를 먼저 보여 줘요. 작업대에서는 가져오기 창 하나로 이미지, URL, Figma 프레임, 생성기 결과물(v0나 Lovable의 zip), 붙여 넣은 코드를 가져와요. 가져오는 즉시 그려지고 원본 버전으로 저장돼요. Figma 프레임은 node-id가 붙은 프레임 주소와, Figma 설정에서 만든 파일 읽기 권한의 접속 키를 넣으면 되고, 키는 브라우저에만 있다가 Figma로만 전달돼요.'
      },
      chips: [
        { en: 'Image', ko: '이미지' },
        { en: 'URL', ko: 'URL' },
        { en: 'Figma frame', ko: 'Figma 프레임' },
        { en: 'Generator output', ko: '생성기 결과물' },
        { en: 'Paste code', ko: '코드 붙여넣기' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/kiln/import.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'The Kiln home with one large input for pasting a draft or dropping a file, small links for a site URL and a style, and a Try an example row', ko: '킬른 홈. 시안을 붙여 넣거나 파일을 놓는 큰 입력 하나, 사이트 주소와 스타일 작은 링크, 예시로 보기 줄' }
        },
        {
          t: 'shot',
          src: '/works/kiln/import-sheet.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'The import dialog on the Figma frame tab, with a frame link field, an access key field and a name field', ko: '가져오기 창의 Figma 프레임 탭. 프레임 링크, 접속 키, 이름 입력 칸' }
        }
      ]
    },
    {
      tab: { en: 'Check', ko: '점검' },
      title: { en: '33 issues, pinned on the draft', ko: '어긋남 33곳, 시안 위에 핀' },
      body: {
        en: 'The check is a fixed set of rules, not an AI opinion, so the same draft always gets the same result and it runs without a key. Colors outside the style, font sizes off the scale, spacing off the 4 grid, tap targets under 44px, text under 4.5:1 contrast. Each mismatch gets a numbered pin, and the list on the right gives the reason under the same number. The example screen counts 33 on the English UI and 35 on the Korean one, which adds copy rules.',
        ko: '점검은 AI의 의견이 아니라 정해진 규칙이라, 같은 시안은 늘 같은 결과가 나오고 키 없이도 돌아가요. 짚어 내는 건 스타일 밖의 색, 글자 크기 척도 밖의 값, 4 단위가 아닌 간격, 44px 미만 터치 영역, 대비 4.5:1 미만의 글자예요. 기준과 다른 곳마다 번호 핀이 붙고, 오른쪽 목록에 같은 번호로 이유가 나와요. 예시 화면은 영어 화면에서 33곳이고, 한국어 화면은 문구 규칙이 더해져 35곳이에요.'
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
        },
        {
          t: 'shot',
          src: '/works/kiln/style.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'The Style page with five dials, a live sample and an Export section with file tabs', ko: '다이얼 다섯과 샘플 화면, 파일 탭이 있는 내보내기 구역이 있는 Style 화면' }
        },
        {
          t: 'shot',
          src: '/works/kiln/site.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'A site check showing a 67% match with color, corners, type size and spacing rates', ko: '일치율 67%와 색, 모서리, 글자 크기, 간격별 비율을 보여 주는 사이트 점검' }
        },
        {
          t: 'shot',
          src: '/works/kiln/contrast.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'The render contrast panel with an AA and AAA toggle beside the draft', ko: '시안 옆의 렌더 대비 패널. AA, AAA 전환' }
        }
      ],
      note: {
        en: 'The yardstick is one style guide per project: five dials (accent hue angle, corners, type, spacing unit, motion level), set from the Edit link in the Style summary on the left and exported as DESIGN.md, tokens.css, tokens.json, a Tailwind v4 theme and a shadcn theme. A site check shows how close a live site is, by color, corners, type size and spacing. Contrast (AA or AAA) is measured from what is drawn and, with the color vision view, does not count toward the score or firing.',
        ko: '잣대는 프로젝트마다 하나인 스타일 기준이에요. 포인트 색 각도, 모서리, 글자, 간격 단위, 움직임 정도 다이얼 다섯을 왼쪽 스타일 요약의 「편집」에서 정하고 DESIGN.md, tokens.css, tokens.json, Tailwind v4 테마, shadcn 테마로 내보내요. 사이트 점검은 실제 사이트가 얼마나 가까운지 색, 모서리, 글자 크기, 간격별로 보여 줘요. 대비(AA, AAA)는 그려진 화면에서 재고, 색각 보기와 함께 점수와 굽기 조건에는 들어가지 않아요.'
      }
    },
    {
      tab: { en: 'Fix', ko: '고치기' },
      title: { en: 'Four ways to fix, one of them is AI', ko: '고치는 길은 넷, AI는 그중 하나' },
      body: {
        en: 'Open a pin to see the nearest style values, preview each, and apply one to this spot or as the same value everywhere. Auto-fix takes only the safe issues into a new version that sits beside the original. What is left can be edited in the Code tab, kept as an exception with a reason, or handed to AI. One exception dialog takes a single reason for the same rule everywhere, or for everything that is left, and offers your latest reasons as chips. Handing off is the only step that uses AI, on your own key: write one line, pick Claude, GPT or both, and set a target score.',
        ko: '핀을 열면 가장 가까운 스타일 값이 나오고, 하나씩 미리 본 뒤 이 자리에만, 또는 같은 값 전체에 적용해요. 자동 고침은 안전한 문제만 새 버전으로 만들어 원본 옆에 놓아요. 남은 곳은 코드 탭에서 직접 고치거나, 이유를 적어 예외로 두거나, AI에게 맡길 수 있어요. 예외 창에서는 같은 규칙 전체, 또는 남은 것 전부를 이유 하나로 한 번에 예외 처리하고, 직전에 쓴 이유를 칩으로 골라요. AI를 쓰는 곳은 맡기기뿐이고 내 키로 돌아가요. 한 문장을 적고 Claude, GPT, 둘 다 중에서 고른 다음 목표 점수를 정해요.'
      },
      chips: [
        { en: 'Auto-fix 21 safe issues', ko: '안전한 문제 21개 자동 고침' },
        { en: 'Issues 33 → 12', ko: '어긋남 33 → 12' },
        { en: 'Claude and GPT', ko: 'Claude와 GPT' },
        { en: 'Up to 2 more rounds', ko: '최대 2회 더' }
      ],
      note: { en: 'Only handing off a task needs your own key.', ko: '내 키가 필요한 곳은 일 맡기기뿐이에요' },
      blocks: [
        {
          t: 'shot',
          src: '/works/kiln/fix-value.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'A pin opened to show the nearest style values with Use this and Same value everywhere', ko: '핀을 열어 가장 가까운 스타일 값과 이 자리에만, 같은 값 전체 버튼을 보여 주는 화면' }
        },
        {
          t: 'shot',
          src: '/works/kiln/screen-pair.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'The auto-fixed version beside the original, issues down from 33 to 12', ko: '자동 고침 버전과 원본을 나란히 놓은 화면. 어긋남 33에서 12로' }
        },
        {
          t: 'shot',
          src: '/works/kiln/exception-sheet.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'The exception dialog with a reason typed and two options on: all 4 of this rule, and the other 3 rules too, with a button that excepts 12', ko: '예외 창. 이유를 적고 이 규칙 전부와 다른 규칙 3개도 같은 이유로 켠 상태, 12건을 예외 처리하는 버튼' }
        },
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
          alt: { en: 'New request card in Kiln with a one-line request, both agents selected, target 85', ko: '킬른 새 요청 카드. 한 문장 요청, 둘 다 선택, 목표 85점' }
        },
        {
          t: 'shot',
          src: '/works/kiln/task-fixing.webp',
          w: 1600,
          h: 1000,
          alt: { en: 'Delegated tasks list with one request running, Claude and GPT fixing it, round 1 of 2, and a Stop button', ko: '맡긴 일 목록에서 요청 하나가 실행 중이고 Claude와 GPT가 고치는 중 1/2차, 멈춤 버튼이 보이는 화면' }
        }
      ]
    },
    {
      tab: { en: 'Fire', ko: '굽기' },
      title: { en: 'Zero issues unlocks firing', ko: '어긋남 0, 굽기 열림' },
      body: {
        en: 'Fix every issue, or keep it as an exception with a reason. At 100 the Fire button turns on, and the code, the style file, and the score report come down as one zip. That version is then locked, and the zip can be downloaded again. Until then, a bar at the bottom of the list says what to do next and why Fire is closed, such as Handle the 12 left, then fire.',
        ko: '어긋남을 모두 고치거나 이유를 적어 예외로 정리해요. 100점이 되면 굽기 버튼이 켜지고 코드, 스타일 기준 파일, 점수 보고서를 zip 한 묶음으로 받아요. 그 버전은 잠기고, zip은 다시 받을 수 있어요. 그전까지는 목록 아래 바가 지금 할 일과 굽기가 닫힌 이유를 보여 줘요. 예를 들면 「남은 12곳 처리 뒤 굽기」예요.'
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
          alt: { en: 'Score 100 with 12 exceptions and zero issues, the bottom bar reading 0 issues, ready to fire, and the Fire button turned on', ko: '점수 100, 예외 12건, 어긋남 0. 아래 바에 어긋남 0, 굽기 가능, 굽기 버튼 켜짐' }
        }
      ]
    },
    {
      tab: { en: 'Try it', ko: '써 보기' },
      title: { en: 'The workbench, one click away', ko: '새 탭에서 작업대 열기' },
      body: {
        en: 'The real app opens in a new tab with no login. Try an example on the home shows a result on a sample screen first. Checks, auto-fix, and firing all work without a key.',
        ko: '실제 앱이 새 탭에서 로그인 없이 열려요. 홈의 「예시로 보기」를 누르면 샘플 시안으로 결과를 먼저 볼 수 있어요. 점검, 자동 고침, 굽기는 키 없이 쓸 수 있어요.'
      },
      note: { en: 'Keys stay in your browser.', ko: '키는 내 브라우저에만 저장돼요' },
      blocks: [
        /* 킬른 앱은 frame-ancestors 'none' 이라 iframe 에 안 실린다. 앱이 이 주소를 허용하면 embed 를 지운다 */
        { t: 'live', url: 'https://app.kiln.brainchild.studio', poster: '/works/kiln/screen.webp', w: 1600, h: 1000, embed: false }
      ]
    }
  ],
  log: [
    { d: '2026-12-04', en: 'IA and flow boards, wireframes for every state', ko: 'IA 판, 흐름 판, 상태별 와이어프레임을 만들었어요' },
    {
      d: '2026-12-04',
      en: 'Paste a draft, see pins on every mismatch, auto-fix the safe ones',
      ko: '시안을 붙여 넣으면 어긋난 곳마다 핀이 생기고, 안전한 곳은 자동으로 고치게 했어요',
      img: '/works/kiln/screen.webp'
    },
    { d: '2026-12-04', en: 'Exceptions with reasons, firing to a zip', ko: '이유를 적은 예외와 zip으로 굽기를 더했어요' },
    { d: '2026-12-04', en: 'Claude and GPT lanes on your own keys', ko: '내 키로 돌리는 Claude와 GPT 레인을 더했어요' },
    { d: '2026-12-05', en: 'Dark workbench look applied to every screen', ko: '모든 화면을 어두운 작업대 화면으로 바꿨어요' },
    { d: '2026-12-05', en: 'Projects, each with one style guide', ko: '프로젝트마다 스타일 기준을 한 벌씩 두게 했어요' },
    { d: '2026-12-06', en: 'English by default, Korean toggle', ko: '영어를 기본으로 하고, 한국어로 바꿀 수 있게 했어요' },
    { d: '2026-12-06', en: 'Style tab: five dials that set the style guide', ko: '다이얼 다섯으로 스타일 기준을 정하는 Style 탭을 더했어요' },
    { d: '2026-12-06', en: 'Task list, hand-off, and the fix loop', ko: '작업 목록, 일 맡기기, 되먹임 고침을 더했어요', img: '/works/kiln/task-new.webp' },
    { d: '2026-12-06', en: '3D and icons moved out to Pinch, landing goes live', ko: '3D와 아이콘은 핀치로 나눴고, 소개 페이지를 공개했어요' },
    { d: '2026-12-07', en: 'Figma frames come in, and the Figma plugin fixes values in place', ko: 'Figma 프레임을 가져오고, Figma 플러그인에서 바로 값을 고치게 했어요' },
    { d: '2026-12-07', en: 'Steps renamed to Import, Check, Fix and Fire', ko: '단계를 가져오기, 점검, 고치기, 굽기 넷으로 바꿨어요' },
    { d: '2026-12-08', en: 'Main color moves to a bright orange', ko: '주색을 밝은 주황으로 바꿨어요' },
    { d: '2026-12-09', en: 'GPT lane moved to gpt-6.2-sol, as gpt-5 ends on 12-11', ko: 'gpt-5가 12월 11일에 끝나서 GPT 레인의 모델을 gpt-6.2-sol로 바꿨어요' },
    {
      d: '2026-12-14',
      en: 'Home is now one large input for checking a draft, with the language following the browser',
      ko: '홈을 큰 입력 하나로 시안을 점검하는 화면으로 정리하고, 언어는 브라우저를 따르게 했어요',
      img: '/works/kiln/import.webp'
    },
    {
      d: '2026-12-14',
      en: 'A next-step bar on the workbench, the reason Fire is closed always shown, and the zip downloadable again',
      ko: '작업대에 지금 할 일 바를 두고, 굽기가 닫힌 이유를 늘 보여 주고, zip을 다시 받게 했어요',
      img: '/works/kiln/screen-ready.webp'
    },
    {
      d: '2026-12-14',
      en: 'Exception dialog: one reason for a whole rule or everything left, recent reasons as chips, undo all',
      ko: '예외 창에서 규칙 전체나 남은 것 전부를 이유 하나로 처리하고, 직전 이유를 칩으로 고르고, 모두 되돌리게 했어요',
      img: '/works/kiln/exception-sheet.webp'
    },
    { d: '2026-12-14', en: 'Import dialog and style editing each got a single entry point', ko: '가져오기 창과 스타일 편집의 입구를 한 곳씩으로 모았어요' },
    { d: '2026-12-14', en: 'Tighter limits on the preview, the API and the action, and a lighter first load', ko: '미리보기, API, 액션의 보안을 강화하고 첫 로드를 줄였어요' }
  ]
};

export default work;
