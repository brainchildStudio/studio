/* 리버리. 화면은 public/works/livery/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'livery',
  slug: 'livery',
  no: '07',
  status: 'live',
  name: { en: 'Livery', ko: 'Livery 리버리' },
  short: { en: 'Your AI draws the mark, Livery makes the kit', ko: '심볼은 AI 가, 브랜드 킷은 Livery 가' },
  line: {
    en: 'Describe the brand in one line. Your own Claude Code or Codex proposes the symbols, and Livery exports a 37-file brand kit.',
    ko: '브랜드를 한 줄로 설명하면 내 Claude Code 나 Codex 가 심볼을 제안하고, Livery 가 37개 파일의 브랜드 킷으로 내보냄'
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
      title: { en: 'One line, six symbols', ko: '한 줄 설명, 심볼 여섯' },
      body: {
        en: 'A local bridge runs your own Claude Code or Codex, with no API key. It proposes six symbols as stroke JSON or solid shapes, and each one is checked before it shows up.',
        ko: '로컬 브리지가 내 Claude Code 나 Codex 를 실행. API 키 없음. 획 JSON 이나 채운 도형으로 심볼 여섯 개를 제안하고, 검사를 통과한 안만 보여 줌.'
      },
      chips: [
        { en: 'No API key', ko: 'API 키 없음' },
        { en: 'Claude Code or Codex', ko: 'Claude Code · Codex' }
      ],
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
      title: { en: 'Colors, finish, fonts, and a 3D icon', ko: '색, 질감, 글꼴, 3D 아이콘' },
      body: {
        en: 'Pick a symbol, then adjust colors, finish and fonts. The app icon gets four 3D finishes: clay, glass, glaze and satin. Letters (monogram, emblem, wordmark) and SVG upload work as logo tabs too.',
        ko: '심볼을 고른 뒤 색, 질감, 글꼴을 다듬음. 앱 아이콘은 클레이, 유리, 유약, 사틴의 3D 질감 넷. 글자(모노그램, 엠블럼, 워드마크)와 SVG 올리기도 같은 탭에서 사용.'
      },
      chips: [
        { en: '4 finishes', ko: '질감 4종' },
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
        en: 'Fill in a sample name, title and contact lines to see the front and back. The kit gets PNGs and a print PDF with 3mm bleed. Card details stay on this device.',
        ko: '이름, 직함, 연락처를 채우면 앞면과 뒷면이 보임. 킷에는 앞·뒷면 PNG 와 재단 여백 3mm의 인쇄용 PDF 가 들어감. 명함 정보는 이 기기에만 저장.'
      },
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
      title: { en: 'A kit zip of 37 files', ko: '37개 파일의 킷 zip' },
      body: {
        en: 'App icons, logo lockups, favicons (16, 32), a 1200x630 share card, a color palette, a brand guide in HTML and PDF, and the business cards. Brands live in IndexedDB on your device.',
        ko: '앱 아이콘, 로고 조합, 파비콘(16, 32), 1200x630 공유 카드, 색 팔레트, HTML·PDF 브랜드 가이드, 명함까지. 브랜드는 이 기기의 IndexedDB 에 저장.'
      },
      chips: [
        { en: '37 files', ko: '파일 37' },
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
