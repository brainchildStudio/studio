/* 리버리. 화면은 public/works/livery/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'livery',
  slug: 'livery',
  no: '04',
  status: 'live',
  name: { en: 'Livery', ko: 'Livery 리버리' },
  short: { en: 'Your AI draws the mark, Livery checks it and makes the kit', ko: '심볼은 내 AI 가, 검사와 킷은 Livery 가' },
  line: {
    en: 'Describe the brand in one line. Your own Claude Code or Codex proposes the symbols, and Livery checks them and exports a brand kit of up to 36 files.',
    ko: '브랜드를 한 줄로 설명하면 내 Claude Code 나 Codex 가 심볼을 제안하고, Livery 가 검사한 뒤 최대 36개 파일의 브랜드 킷으로 내보냄'
  },
  about: [
    {
      en: 'Describe the brand in one line, and your own Claude Code or Codex, through a local bridge with no login or API key, proposes 6 symbols as stroke JSON. Each is checked for grid, stroke count, self-intersection and smudging at 32px, and a failure shows its reason.',
      ko: '브랜드를 한 줄로 설명하면 내 Claude Code 나 Codex 가 로컬 브리지(로그인과 API 키 없음)를 통해 심볼 6개를 획 JSON 으로 제안. 격자, 획 수, 자기 교차, 32px 에서 뭉개짐을 검증하고, 실패하면 이유를 보여 줌.'
    },
    {
      en: 'Symbols are code, so the flat SVG and the 3D finishes come from one definition. It is a static site, and data stays in IndexedDB on the device.',
      ko: '심볼이 코드라서 평면 SVG 와 3D 가 한 정의에서 나옴. 정적 사이트이고 데이터는 기기의 IndexedDB 에 보관.'
    }
  ],
  features: [
    {
      title: { en: 'Variants', ko: '변형' },
      body: {
        en: '4 variants of a picked symbol: weight, end shape, slant and closing.',
        ko: '고른 심볼의 변형 4가지. 굵기, 끝 모양, 기울기, 닫힘.'
      }
    },
    {
      title: { en: 'AI self-review', ko: 'AI 자기 검토' },
      body: {
        en: 'The agent looks at a 1024px render and a 32px enlargement, and fixes flaws for up to 2 rounds.',
        ko: '에이전트가 1024px 렌더와 32px 확대본을 보고 흠을 고침. 최대 2회.'
      }
    },
    {
      title: { en: 'Color and type', ko: '색과 글꼴' },
      body: {
        en: 'Color recommendations with a contrast check, and font pairs.',
        ko: '대비를 확인한 색 추천과 글꼴 짝.'
      }
    },
    {
      title: { en: 'Four 3D finishes', ko: '3D 마감 넷' },
      body: {
        en: 'Glass, glaze, satin and clay, built from the same symbol definition.',
        ko: '유리, 유약, 새틴, 클레이. 같은 심볼 정의에서 만듦.'
      }
    },
    {
      title: { en: 'Other ways in', ko: '다른 시작 방법' },
      body: {
        en: 'Letter logos and SVG upload tabs. A path without AI: copy the prompt, paste the JSON back.',
        ko: '글자 로고와 SVG 업로드 탭. AI 없이 쓰는 길도 있음. 프롬프트를 복사하고 JSON 을 붙여 넣음.'
      }
    },
    {
      title: { en: 'Brand kit zip', ko: '브랜드 킷 zip' },
      body: {
        en: 'Symbol, logo, app icon (iOS, Android, 3D), web icons (favicon, apple-touch, OG), color palette files, type info, a guide that prints to PDF, and brand.json.',
        ko: '심볼, 로고, 앱 아이콘(iOS, Android, 3D), 웹 아이콘(favicon, apple-touch, OG), 색 팔레트 파일, 글꼴 정보, PDF 로 인쇄할 수 있는 가이드, brand.json.'
      }
    }
  ],
  color: { w: '#e4489b', on: '#2a0718' },
  meta: {
    icon: '/works/livery/icon.webp',
    og: '/works/livery/og.jpg',
    fav32: '/works/livery/fav-32.png',
    fav16: '/works/livery/fav-16.png',
    fav32svg: '/works/livery/fav-32.svg',
    fav16svg: '/works/livery/fav-16.svg',
    touch: '/works/livery/touch-180.png'
  },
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
    ko: '로그인 없음. 모든 데이터는 이 기기에만 저장. AI 제안은 로컬 브리지 필요'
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
  steps: [
    {
      tab: { en: 'Describe', ko: '설명하기' },
      title: { en: 'One line, six checked symbols', ko: '한 줄 설명, 검사를 거친 심볼 여섯' },
      body: {
        en: 'The AI never draws pixels. A small local bridge on your own computer runs your Claude Code or Codex, with no login and no API key, and asks it to write each symbol as stroke JSON. The ask goes out as two parallel calls of three symbols, in different directions. Livery\'s own engine then checks every answer for the grid, stroke count, self-intersection and smudging at 32px. A symbol that fails stays in its slot with the reason, and "redo this slot only" asks for just that one again.',
        ko: 'AI 는 픽셀을 그리지 않음. 내 컴퓨터에서 도는 작은 로컬 브리지가 내 Claude Code 나 Codex 를 실행하고(로그인과 API 키 없음), 심볼을 획 JSON 으로 쓰게 함. 요청은 서로 다른 방향의 세 개씩, 두 번 나란히 나감. 돌아온 답은 Livery 엔진이 격자, 획 수, 자기 교차, 32px 에서 뭉개짐을 검사. 떨어진 심볼은 이유와 함께 칸에 남고, 「이 칸만 다시」로 그 하나만 다시 요청. 브리지 없이도 프롬프트를 복사해 JSON 을 붙여 넣는 길이 있음.'
      },
      chips: [
        { en: 'No API key', ko: 'API 키 없음' },
        { en: 'Claude Code or Codex', ko: 'Claude Code · Codex' },
        { en: '2 calls of 3', ko: '3개씩 두 번' },
        { en: 'Checked before shown', ko: '검사 뒤에 표시' }
      ],
      note: { en: 'The bridge only listens on 127.0.0.1.', ko: '브리지는 127.0.0.1 에서만 받음' },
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
        ko: '심볼을 고르고 변형을 요청. 축을 정하지 않으면 굵기, 끝 모양, 기울기, 닫힘 네 축에서 하나씩, 축을 정하면 그 축에서 네 개가 나옴. 자기 검토에서는 에이전트에게 1024px 그림과 32px 을 8배 키운 그림을 보여 주고 고친 획을 받음. 최대 2회. 같은 검사에서 떨어지는 고침은 적용하지 않음. 「더 둥글게」 같은 지시 한 줄도 같은 길로 처리. 결과는 모두 새 판으로 저장되어 앞의 판으로 되돌릴 수 있음.'
      },
      chips: [
        { en: '4 axes', ko: '4축' },
        { en: '1024px + 32px review', ko: '1024px, 32px 검토' },
        { en: 'Up to 2 rounds', ko: '최대 2회' },
        { en: 'Back to any version', ko: '판 되돌리기' }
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
          alt: { en: 'The small-size view showing the app icon at 16, 32 and 64px', ko: '앱 아이콘을 16, 32, 64px 로 보여 주는 작은 크기 화면' }
        }
      ]
    },
    {
      tab: { en: 'Finish', ko: '꾸미기' },
      title: { en: 'Colors, fonts, and a 3D icon from one definition', ko: '색, 글꼴, 한 정의에서 나오는 3D 아이콘' },
      body: {
        en: 'Because a symbol is code, the flat SVG and the 3D icon come from the same definition. The app icon gets four finishes: clay, glass, glaze and satin. Colors come as a palette with a contrast check, next to font pairs. Letters (monogram, emblem, wordmark) and SVG upload sit in the same tabs, for brands that start from a mark someone already drew.',
        ko: '심볼이 코드라서 평면 SVG 와 3D 아이콘이 같은 정의에서 나옴. 앱 아이콘은 클레이, 유리, 유약, 사틴의 질감 넷. 색은 대비를 확인한 팔레트로, 글꼴은 짝으로 추천. 글자(모노그램, 엠블럼, 워드마크)와 SVG 올리기가 같은 탭에 있어서 이미 그린 심볼에서 시작하는 브랜드도 가능.'
      },
      chips: [
        { en: '4 finishes', ko: '질감 4종' },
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
        en: 'Fill in a name, title, phone, mail and web address to see the front and back, in three sizes (90x50, 85x55, 3.5x2in). The kit gets front and back PNGs at trim size and a two-page print PDF with 3mm bleed and trim marks. Card details stay on this device and never go into brand.json or a backup.',
        ko: '이름, 직함, 전화, 메일, 웹 주소를 채우면 앞면과 뒷면이 보임. 크기는 90x50, 85x55, 3.5x2in 세 가지. 킷에는 재단 크기의 앞·뒷면 PNG 와 재단 여백 3mm, 재단선이 있는 2쪽 인쇄용 PDF 가 들어감. 명함 정보는 이 기기에만 저장되고 brand.json 과 백업에는 들어가지 않음.'
      },
      chips: [
        { en: '3 sizes', ko: '크기 3종' },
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
        ko: '조각을 고르면 zip 이 브라우저에서 만들어짐. 앱 아이콘, 로고 조합, 파비콘(16, 32), 1200x630 공유 카드, 색 팔레트, brand.json, README. 파일은 33개이고 명함 정보를 채우면 36개. 브랜드 가이드는 PDF 로 인쇄하는 화면. 브랜드는 이 기기의 IndexedDB 에 저장되고, 점검이 남아 있어도 킷은 내보낼 수 있음.'
      },
      chips: [
        { en: '33 files, 36 with a card', ko: '파일 33, 명함 있으면 36' },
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
          text: { en: 'Open now, no login. Everything stays on your device.', ko: '지금 열림. 로그인 없음, 모든 데이터는 이 기기에만 저장' }
        }
      ]
    }
  ],
  log: [
    {
      d: '2026-12-07',
      en: 'App, local AI bridge and landing page ready. Public release planned',
      ko: '앱, 로컬 AI 브리지, 소개 페이지 준비. 공개는 예정',
      img: '/works/livery/proposals.webp'
    },
    {
      d: '2026-12-08',
      en: 'Logo text tabs, 3D icon upgrade, business cards and solid-shape symbols added',
      ko: '로고 글자 탭, 3D 아이콘 개선, 명함, 채운 도형 심볼 추가',
      img: '/works/livery/card.webp'
    },
    {
      d: '2026-12-08',
      en: 'App and landing page are live. 3D floor reflections removed',
      ko: '앱과 소개 페이지 공개. 3D 바닥 반사 뺌',
      img: '/works/livery/icon-3d.webp'
    }
  ]
};

export default work;
