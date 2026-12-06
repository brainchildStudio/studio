/* 핀치. 화면은 public/works/pinch/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'pinch',
  slug: 'pinch',
  no: '04',
  status: 'live',
  name: { en: 'Pinch', ko: 'Pinch 핀치' },
  short: { en: 'A 3D bench for characters and icons', ko: '캐릭터와 아이콘 3D 작업대' },
  line: {
    en: 'A 3D bench for characters and clay icons: set the angle, export clean PNGs, and ask AI to make new icons.',
    ko: '캐릭터와 클레이 아이콘을 돌려 투명 PNG 로 받고, AI 에게 새 아이콘을 맡기는 3D 작업대'
  },
  color: { w: '#7488ff', on: '#06133a' },
  meta: {
    icon: '/works/pinch/icon.webp',
    og: '/works/pinch/og.jpg',
    fav32: '/works/pinch/fav-32.png',
    fav16: '/works/pinch/fav-16.png',
    fav32svg: '/works/pinch/fav-32.svg',
    fav16svg: '/works/pinch/fav-16.svg',
    touch: '/works/pinch/touch-180.png'
  },
  links: [
    {
      label: { en: 'Open site', ko: '사이트 열기' },
      url: 'https://pinch.brainchild.studio',
      main: true
    }
  ],
  linkNote: { en: 'The app runs with a local AI bridge.', ko: '앱은 로컬 AI 브리지 필요' },
  detail: {
    jump: { en: 'See the screens ↓', ko: '화면 보기 ↓' },
    tryK: { en: 'Screens', ko: '화면' },
    tryH: { en: 'Five screens from the app', ko: '앱 화면 다섯 장' },
    shots: [
      '/works/pinch/01-menchi.webp',
      '/works/pinch/02-icons.webp',
      '/works/pinch/03-tint-face.webp',
      '/works/pinch/04-ai.webp',
      '/works/pinch/05-export-png.webp'
    ],
    shotAlt: {
      '/works/pinch/02-icons.webp': { en: 'Clay icons in the Pinch asset list', ko: '핀치 자산 목록의 클레이 아이콘' }
    }
  },
  focus: { '/works/pinch/04-ai.webp': 1, '/works/pinch/05-export-png.webp': 1 },
  steps: [
    {
      tab: { en: 'Pick', ko: '고르기' },
      title: { en: 'Five characters, twelve icons', ko: '캐릭터 다섯, 아이콘 열둘' },
      body: { en: 'Choose a character or a clay icon from the list. It opens in a 3D view you can turn.', ko: '목록에서 캐릭터나 클레이 아이콘 선택. 돌려 볼 수 있는 3D 화면으로 열림.' },
      blocks: [
        {
          t: 'shot',
          src: '/works/pinch/01-menchi.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Pinch bench with a character in the 3D view', ko: '캐릭터가 열린 핀치 작업대' }
        }
      ]
    },
    {
      tab: { en: 'Angle', ko: '각도와 재질' },
      title: { en: 'Set the angle, change the finish', ko: '각도 맞추고 재질 바꾸기' },
      body: {
        en: 'Front, 3/4, side, back, or top. Four finishes: original, clay, glossy, glass. Only the main color family changes, so the face stays as it is.',
        ko: '정면, 3/4, 옆, 뒤, 위. 재질은 원본, 클레이, 유광, 유리 넷. 주 색 계열만 바뀌고 얼굴은 그대로.'
      },
      chips: [
        { en: '5 angles', ko: '각도 5' },
        { en: '4 finishes', ko: '재질 4' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/pinch/03-tint-face.webp',
          w: 1440,
          h: 900,
          alt: { en: 'A character with a changed color and face', ko: '색과 표정을 바꾼 캐릭터' }
        }
      ]
    },
    {
      tab: { en: 'Ask AI', ko: 'AI 에게 말로' },
      title: { en: 'Say it in words', ko: '말로 장면 바꾸기' },
      body: {
        en: 'A local bridge runs Claude or Codex on your own computer, with no API key. Describe the change, or ask for a new icon.',
        ko: '로컬 브리지가 내 컴퓨터의 Claude 나 Codex 를 실행. API 키 없음. 바꿀 내용을 말로 적거나 새 아이콘 요청.'
      },
      blocks: [
        {
          t: 'copy',
          label: { en: 'Request to try', ko: '써 볼 요청문' },
          text: { en: 'Turn to the side, white background, export at 1024', ko: '옆으로 돌리고, 흰 배경, 1024 로 내보내기' }
        },
        {
          t: 'shot',
          src: '/works/pinch/04-ai.webp',
          w: 1440,
          h: 900,
          alt: { en: 'AI tab in Pinch with Claude and Codex choices', ko: '핀치 AI 탭. Claude 와 Codex 선택' }
        }
      ]
    },
    {
      tab: { en: 'Export', ko: '내보내기' },
      title: { en: 'A clean transparent PNG', ko: '투명 PNG 로 받기' },
      body: { en: 'Pick 512, 1024, or 2048 and export. Several angles at once come out as one zip.', ko: '512, 1024, 2048 중 골라 내보내기. 여러 각도는 zip 한 묶음.' },
      blocks: [
        {
          t: 'shot',
          src: '/works/pinch/05-export-png.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Export panel with size choices and a saved file notice', ko: '크기 선택과 저장 알림이 보이는 내보내기 패널' }
        },
        {
          t: 'status',
          kind: 'live',
          text: { en: 'The landing page is public. The app runs with a local AI bridge.', ko: '소개 페이지 공개. 앱은 로컬 AI 브리지 필요' }
        }
      ]
    }
  ],
  log: [
    {
      d: '2026-12-04',
      en: 'First version: asset list, 3D view, transparent PNG, AI bridge',
      ko: '첫 판, 자산 목록, 3D 보기, 투명 PNG, AI 브리지',
      img: '/works/pinch/01-menchi.webp'
    },
    { d: '2026-12-05', en: 'Quality checks for AI icons, and delete', ko: 'AI 아이콘 품질 점검과 삭제', img: '/works/pinch/04-ai.webp' },
    { d: '2026-12-05', en: 'Undo, batch zip export, material finishes, animation', ko: '되돌리기, 일괄 zip, 재질 결, 애니메이션' },
    { d: '2026-12-05', en: 'Joined Kiln as its 3D bench', ko: '킬른의 3D 작업대로 합류' },
    { d: '2026-12-06', en: 'Out of Kiln again, named Pinch', ko: '킬른에서 다시 분리, 이름 핀치' },
    { d: '2026-12-06', en: 'Kiln-style layout in blue', ko: '킬른 구조에 블루 톤' },
    { d: '2026-12-06', en: 'Watches a Blender folder and converts .blend files', ko: 'Blender 폴더 지켜보기, .blend 변환' },
    { d: '2026-12-06', en: 'High-quality render through Blender', ko: 'Blender 고퀄 렌더' },
    { d: '2026-12-06', en: 'Puffy icons and AI self-review', ko: '풍선 결 아이콘과 AI 자기 검토', img: '/works/pinch/02-icons.webp' },
    { d: '2026-12-07', en: 'Landing page public at pinch.brainchild.studio', ko: '소개 페이지 공개 (pinch.brainchild.studio)' }
  ]
};

export default work;
