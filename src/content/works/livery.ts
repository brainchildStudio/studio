/* 리버리. 화면은 public/works/livery/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';
import meta from './livery.meta.ts';

const work: Work = {
  ...meta,
  about: [
    {
      en: 'Describe the brand in one line, and your own Claude Code or Codex, through a local bridge with no login or API key, proposes 6 symbols as stroke JSON. Each is checked for grid, stroke count, self-intersection and smudging at 32px, and a failure shows its reason.',
      ko: '브랜드를 한 줄로 설명하면 내 Claude Code나 Codex가 로컬 브리지(로그인과 API 키 없음)를 통해 심볼 6개를 획 JSON으로 제안해요. 격자, 획 수, 자기 교차, 32px에서 뭉개지는지를 검증하고, 실패하면 이유를 보여 줘요.'
    },
    {
      en: 'Symbols are code, so the flat SVG and the 3D finishes come from one definition. It is a static site, and data stays in IndexedDB on the device.',
      ko: '심볼이 코드라서 평면 SVG와 3D가 한 정의에서 나와요. 정적 사이트이고 데이터는 기기의 IndexedDB에 보관해요.'
    }
  ],
  features: [
    {
      title: { en: 'Variants', ko: '변형' },
      body: {
        en: '4 variants of a picked symbol: weight, end shape, slant and closing.',
        ko: '고른 심볼의 변형을 4가지 보여 줘요. 굵기, 끝 모양, 기울기, 닫힘을 바꿔요.'
      }
    },
    {
      title: { en: 'AI self-review', ko: 'AI 자기 검토' },
      body: {
        en: 'The agent looks at a 1024px render and a 32px enlargement, and fixes flaws for up to 2 rounds.',
        ko: '에이전트가 1024px 렌더와 32px 확대본을 보고 흠을 고쳐요. 최대 2회까지 해요.'
      }
    },
    {
      title: { en: 'Color and type', ko: '색과 글꼴' },
      body: {
        en: 'Color recommendations with a contrast check, and font pairs.',
        ko: '대비를 확인한 색 추천과 글꼴 짝을 보여 줘요.'
      }
    },
    {
      title: { en: 'Four 3D finishes', ko: '3D 질감 넷' },
      body: {
        en: 'Glass, glaze, satin and clay, built from the same symbol definition.',
        ko: '유리, 유약, 새틴, 클레이예요. 같은 심볼 정의에서 만들어요.'
      }
    },
    {
      title: { en: 'Other ways in', ko: '다른 시작 방법' },
      body: {
        en: 'Letter logos and SVG upload tabs. A path without AI: copy the prompt, paste the JSON back.',
        ko: '글자 로고와 SVG 업로드 탭이 있어요. AI 없이 쓰는 길도 있어요. 프롬프트를 복사하고 JSON을 붙여 넣으면 돼요.'
      }
    },
    {
      title: { en: 'Brand kit zip', ko: '브랜드 킷 zip' },
      body: {
        en: 'Symbol, logo, app icon (iOS, Android, 3D), web icons (favicon, apple-touch, OG), color palette files, type info, a guide that prints to PDF, and brand.json.',
        ko: '심볼, 로고, 앱 아이콘(iOS, Android, 3D), 웹 아이콘(favicon, apple-touch, OG), 색 팔레트 파일, 글꼴 정보, PDF로 인쇄할 수 있는 가이드, brand.json이 들어 있어요.'
      }
    }
  ],
  links: [
    {
      label: { en: 'Open app', ko: '앱 열기' },
      url: 'https://app.livery.brainchild.studio',
      main: true
    },
    {
      label: { en: 'Landing', ko: '소개 페이지' },
      url: 'https://livery.brainchild.studio'
    },
    {
      label: { en: 'Source', ko: '소스' },
      url: 'https://github.com/brainchildStudio/livery'
    }
  ],
  linkNote: {
    en: 'No login. Everything stays on your device. AI proposals need the local bridge.',
    ko: '로그인은 필요 없어요. 모든 데이터는 이 기기에만 저장돼요. AI 제안은 로컬 브리지가 있어야 해요'
  },
  detail: {
    jump: { en: 'See the screens ↓', ko: '화면 보기 ↓' },
    tryK: { en: 'Screens', ko: '화면' },
    tryH: { en: 'Six screens of the editor and the kit', ko: '편집기와 킷의 화면 여섯 장' },
    shots: [
      '/works/livery/proposals.webp',
      '/works/livery/icon-3d.webp',
      '/works/livery/logo.webp',
      '/works/livery/card.webp',
      '/works/livery/export.webp',
      '/works/livery/guide.webp'
    ]
  },
  phone: [
    { src: '/works/livery/icon-3d.webp', crop: [400, 200, 640], cap: { en: '3D app icon in clay', ko: '클레이 질감 3D 앱 아이콘' } },
    { src: '/works/livery/proposals.webp', crop: [0, 130, 720], cap: { en: 'Six symbols to pick from', ko: '제안받은 심볼 여섯 개' } },
    { src: '/works/livery/small.webp', crop: [400, 200, 640], cap: { en: 'Checked at 16, 32, 64px', ko: '16, 32, 64px로 확인' } },
    { src: '/works/livery/card.webp', crop: [560, 110, 640], cap: { en: 'Front and back preview', ko: '앞면과 뒷면 미리보기' } },
    { src: '/works/livery/export.webp', crop: [275, 90, 820], cap: { en: 'Pick the pieces of the kit', ko: '킷에 담을 조각 고르기' } },
    { src: '/works/livery/guide.webp', crop: [90, 150, 700], cap: { en: 'A page of the brand guide', ko: '브랜드 가이드 한 쪽' } }
  ],
  quick: {
    line: 'npx livery-bridge',
    ask: {
      en: 'Read https://www.brainchild.studio/docs/works/livery-install.md and start the Livery local bridge. Tell me the pairing code when it shows up.',
      ko: 'https://www.brainchild.studio/docs/works/livery-install.ko.md 문서를 읽고 Livery 로컬 브리지를 켜 줘. 연결 코드가 나오면 알려 줘.'
    }
  },
  faq: [
    {
      q: { en: 'Do I need an account or an API key?', ko: '계정이나 API 키가 필요한가요?' },
      a: {
        en: 'No. There is no login and no API key. It is a static site with no server of ours, and the source is MIT licensed.',
        ko: '필요 없어요. 로그인도 API 키도 없는 정적 사이트이고, Livery 쪽 서버가 없어요. 소스는 MIT 라이선스예요.'
      }
    },
    {
      q: { en: 'What do I need to use it?', ko: '무엇이 있어야 쓸 수 있나요?' },
      a: {
        en: 'A browser is enough to open the app. For AI proposals you need Node 18 or later and a signed-in Claude Code or Codex on your computer, then `npx livery-bridge` starts the local bridge. Without AI, copy the prompt and paste the JSON back, or start from letter logos and SVG upload.',
        ko: '앱은 브라우저만 있으면 열려요. AI 제안을 받으려면 컴퓨터에 Node 18 이상과 로그인해 둔 Claude Code나 Codex가 있어야 하고, `npx livery-bridge`로 로컬 브리지를 켜면 돼요. AI 없이도 프롬프트를 복사해 JSON을 붙여 넣거나, 글자 로고와 SVG 올리기로 시작할 수 있어요.'
      }
    },
    {
      q: { en: 'Where does my data stay?', ko: '내 데이터는 어디에 남나요?' },
      a: {
        en: 'Brands are saved only in IndexedDB in this browser. No API key is sent anywhere, and what travels for AI proposals is only what your own Claude Code or Codex sends. Card details never go into brand.json or a backup.',
        ko: '만든 브랜드는 이 브라우저의 IndexedDB에만 저장돼요. API 키는 어디로도 보내지 않고, AI 제안 때 오가는 것은 내 Claude Code나 Codex가 직접 주고받는 내용뿐이에요. 명함 정보는 brand.json과 백업에 들어가지 않아요.'
      }
    },
    {
      q: { en: 'What can the local bridge reach?', ko: '로컬 브리지는 무엇을 받아 주나요?' },
      a: {
        en: 'It listens on 127.0.0.1 only, so other machines on your network cannot reach it. It answers only requests from the Livery app that carry the connection code, which is new each time it starts. It runs the CLI with an argument list and no shell, deletes its temp folder when done, and takes at most 2 jobs at once with a 180 second timeout.',
        ko: '내 컴퓨터의 127.0.0.1에서만 요청을 받아서 같은 네트워크의 다른 기기는 닿을 수 없어요. Livery 앱에서 온 요청 중 연결 코드가 맞는 것만 처리하고, 연결 코드는 켤 때마다 새로 나와요. CLI는 셸 없이 인자 목록으로 실행하고, 임시 폴더는 끝나면 지워요. 동시 작업은 최대 2개, 시간 제한은 기본 180초예요.'
      }
    },
    {
      q: { en: 'What if Livery shuts down?', ko: 'Livery가 닫히면 어떻게 되나요?' },
      a: {
        en: 'An exported kit zip is built in your browser, so its files, brand.json included, stay on your device. The source is MIT, so you can clone it and run it yourself with `pnpm install` and `pnpm dev`.',
        ko: '내보낸 킷 zip은 브라우저에서 만들어져서 brand.json을 포함한 파일이 내 기기에 남아요. 소스가 MIT라서 내려받아 `pnpm install`, `pnpm dev`로 직접 돌릴 수도 있어요.'
      }
    },
    {
      q: { en: 'Where is the code?', ko: '코드는 어디 있나요?' },
      a: {
        en: 'On GitHub at `brainchildStudio/livery`, which the Source button above opens. The bridge is the bridge/ folder of the same repo, also on npm as livery-bridge with no dependencies.',
        ko: 'GitHub의 `brainchildStudio/livery`에 있고, 위쪽 「소스」 버튼으로 열려요. 브리지는 같은 레포의 bridge/ 폴더이고, 의존성 없는 npm 패키지 livery-bridge로도 올라가 있어요.'
      }
    }
  ],
  steps: [
    {
      tab: { en: 'Describe', ko: '설명하기' },
      title: { en: 'One line, six checked symbols', ko: '한 줄 설명, 검사를 거친 심볼 여섯' },
      body: {
        en: 'The AI never draws pixels. A small local bridge on your own computer runs your Claude Code or Codex, with no login and no API key, and asks it to write each symbol as stroke JSON. The ask goes out as two parallel calls of three symbols, in different directions. Livery\'s own engine then checks every answer for the grid, stroke count, self-intersection and smudging at 32px. A symbol that fails stays in its slot with the reason, and "redo this slot only" asks for just that one again.',
        ko: 'AI는 픽셀을 그리지 않아요. 내 컴퓨터에서 도는 작은 로컬 브리지가 내 Claude Code나 Codex를 실행하고(로그인과 API 키 없음), 심볼을 획 JSON으로 쓰게 해요. 요청은 서로 다른 방향으로 세 개씩, 두 번 나란히 나가요. 돌아온 답은 Livery 엔진이 격자, 획 수, 자기 교차, 32px에서 뭉개지는지를 검사해요. 떨어진 심볼은 이유와 함께 칸에 남고, 「이 칸만 다시」를 누르면 그 하나만 다시 요청해요. 브리지 없이도 프롬프트를 복사해서 JSON을 붙여 넣는 길이 있어요.'
      },
      chips: [
        { en: 'No API key', ko: 'API 키 없음' },
        { en: 'Claude Code or Codex', ko: 'Claude Code와 Codex' },
        { en: '2 calls of 3', ko: '3개씩 두 번' },
        { en: 'Checked before shown', ko: '검사 뒤에 표시' }
      ],
      note: { en: 'The bridge only listens on 127.0.0.1.', ko: '브리지는 127.0.0.1에서만 요청을 받아요' },
      blocks: [
        {
          t: 'shot',
          src: '/works/livery/proposals.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Editor with six proposed symbols', ko: '제안된 심볼 여섯 개가 있는 편집기' }
        }
      ]
    },
    {
      tab: { en: 'Refine', ko: '다듬기' },
      title: { en: 'Vary it, review it, say it in a line', ko: '변형하고, 스스로 검토하고, 한 줄로 지시' },
      body: {
        en: 'Pick a symbol and ask for variants. Without an axis you get one variant on each of four axes: weight, end shape, slant and closing. With an axis you get four on that one. In self-review, the agent is shown a 1024px render and a 32px render enlarged 8 times, and sends back corrected strokes, for up to 2 rounds. A fix that fails the same checks is not applied. A one-line instruction such as "rounder" works the same way. Every result is saved as a new version, and you can go back to the earlier one.',
        ko: '심볼을 고르고 변형을 요청해요. 축을 정하지 않으면 굵기, 끝 모양, 기울기, 닫힘 네 축에서 하나씩, 축을 정하면 그 축에서 네 개가 나와요. 자기 검토에서는 에이전트에게 1024px 그림과 32px을 8배 키운 그림을 보여 주고 고친 획을 받아요. 최대 2회까지 해요. 같은 검사에서 떨어지는 고침은 적용하지 않아요. 「더 둥글게」 같은 지시 한 줄도 같은 길로 처리해요. 결과는 모두 새 버전으로 저장돼서 앞의 버전으로 되돌릴 수 있어요.'
      },
      chips: [
        { en: '4 axes', ko: '4축' },
        { en: '1024px + 32px review', ko: '1024px, 32px 검토' },
        { en: 'Up to 2 rounds', ko: '최대 2회' },
        { en: 'Back to any version', ko: '버전 되돌리기' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/livery/ai-tab.webp',
          w: 1440,
          h: 900,
          alt: { en: 'The AI tab with a fix button and a one-line instruction field', ko: 'AI 고치기 버튼과 지시 한 줄 입력칸이 있는 AI 탭' }
        },
        {
          t: 'shot',
          src: '/works/livery/small.webp',
          w: 1440,
          h: 900,
          alt: { en: 'The small-size view showing the app icon at 16, 32 and 64px', ko: '앱 아이콘을 16, 32, 64px로 보여 주는 작은 크기 화면' }
        }
      ]
    },
    {
      tab: { en: 'Finish', ko: '꾸미기' },
      title: { en: 'Colors, fonts, and a 3D icon from one definition', ko: '색, 글꼴, 한 정의에서 나오는 3D 아이콘' },
      body: {
        en: 'Because a symbol is code, the flat SVG and the 3D icon come from the same definition. The app icon gets four finishes: clay, glass, glaze and satin. Colors come as a palette with a contrast check, next to font pairs. Letters (monogram, emblem, wordmark) and SVG upload sit in the same tabs, for brands that start from a mark someone already drew.',
        ko: '심볼이 코드라서 평면 SVG와 3D 아이콘이 같은 정의에서 나와요. 앱 아이콘은 클레이, 유리, 유약, 새틴의 질감 넷이에요. 색은 대비를 확인한 팔레트로, 글꼴은 짝으로 추천해요. 글자(모노그램, 엠블럼, 워드마크)와 SVG 올리기가 같은 탭에 있어서 이미 그린 심볼에서 시작하는 브랜드도 만들 수 있어요.'
      },
      chips: [
        { en: '4 finishes', ko: '질감 4개' },
        { en: 'Contrast-checked colors', ko: '대비 확인한 색' },
        { en: 'SVG upload', ko: 'SVG 올리기' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/livery/icon-3d.webp',
          w: 1440,
          h: 900,
          alt: { en: 'App icon in a 3D clay finish', ko: '클레이 질감의 3D 앱 아이콘' }
        },
        {
          t: 'shot',
          src: '/works/livery/logo.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Logo lockups beside the symbol', ko: '심볼 옆에 놓인 로고 조합' }
        }
      ]
    },
    {
      tab: { en: 'Card', ko: '명함' },
      title: { en: 'Business cards with print bleed', ko: '재단 여백이 있는 명함' },
      body: {
        en: 'Fill in a name, title, phone, email and web address to see the front and back, in three sizes (90x50, 85x55, 3.5x2in). The kit gets front and back PNGs at trim size and a two-page print PDF with 3mm bleed and trim marks. Card details stay on this device and never go into brand.json or a backup.',
        ko: '이름, 직함, 전화, 메일, 웹 주소를 채우면 앞면과 뒷면이 보여요. 크기는 90x50, 85x55, 3.5x2in 세 가지예요. 킷에는 재단 크기의 앞면과 뒷면 PNG와 재단 여백 3mm, 재단선이 있는 2쪽 인쇄용 PDF가 들어가요. 명함 정보는 이 기기에만 저장되고 brand.json과 백업에는 들어가지 않아요.'
      },
      chips: [
        { en: '3 sizes', ko: '크기 3개' },
        { en: '3mm bleed', ko: '재단 여백 3mm' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/livery/card.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Card tab with the front and back preview', ko: '앞면과 뒷면 미리보기가 있는 명함 탭' }
        }
      ]
    },
    {
      tab: { en: 'Export', ko: '내보내기' },
      title: { en: 'A kit zip of up to 36 files', ko: '최대 36개 파일의 킷 zip' },
      body: {
        en: 'Pick the pieces, and the zip is built in the browser: app icons, logo lockups, favicons (16, 32), a 1200x630 share card, a color palette, brand.json and a README. It is 33 files, and 36 once card details are filled in. The brand guide is a screen that prints to PDF. Brands live in IndexedDB on your device, and the kit can be exported even while some checks are still open.',
        ko: '조각을 고르면 zip이 브라우저에서 만들어져요. 앱 아이콘, 로고 조합, 파비콘(16, 32), 1200x630 공유 카드, 색 팔레트, brand.json, README가 들어 있어요. 파일은 33개이고 명함 정보를 채우면 36개예요. 브랜드 가이드는 PDF로 인쇄하는 화면이에요. 브랜드는 이 기기의 IndexedDB에 저장되고, 점검이 남아 있어도 킷은 내보낼 수 있어요.'
      },
      chips: [
        { en: '33 files, 36 with a card', ko: '파일 33개, 명함 있으면 36개' },
        { en: 'On-device', ko: '기기 안 저장' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/livery/export.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Export sheet listing the kit pieces', ko: '킷 조각이 나열된 내보내기 시트' }
        },
        {
          t: 'shot',
          src: '/works/livery/guide.webp',
          w: 1120,
          h: 782,
          alt: { en: 'A page of the brand guide', ko: '브랜드 가이드의 한 쪽' }
        },
        {
          t: 'status',
          kind: 'live',
          text: { en: 'Open now, no login. Everything stays on your device.', ko: '지금 열려 있어요. 로그인은 필요 없고, 모든 데이터는 이 기기에만 저장돼요' }
        }
      ]
    }
  ],
  log: [
    {
      d: '2026-12-07',
      en: 'App, local AI bridge and landing page ready. Public release planned',
      ko: '앱, 로컬 AI 브리지, 소개 페이지를 준비했어요. 공개는 예정이에요',
      img: '/works/livery/proposals.webp'
    },
    {
      d: '2026-12-08',
      en: 'Logo text tabs, 3D icon upgrade, business cards and solid-shape symbols added',
      ko: '로고 글자 탭, 3D 아이콘 개선, 명함, 채운 도형 심볼을 더했어요',
      img: '/works/livery/card.webp'
    },
    {
      d: '2026-12-08',
      en: 'App and landing page are live. 3D floor reflections removed',
      ko: '앱과 소개 페이지를 공개했어요. 3D 바닥 반사는 뺐어요',
      img: '/works/livery/icon-3d.webp'
    }
  ]
};

export default work;
