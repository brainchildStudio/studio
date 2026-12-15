import type { L } from './types.ts';

/* 첫 화면 타일 격자. 작업 순서와 번호는 작업 목록(lite.ts)을 따르고, 여기에는 그림, 칩 글, 바깥 주소만 둔다.
   그림은 public/home/<img>.webp 와 <img>@2x.webp */
export interface Tile {
  id: string;
  img: string;
  name: L;
  line: L;
  alt: L;
  url: string;
}

export const TILES: Tile[] = [
  {
    id: 'fettle',
    img: 'tile-3',
    name: { en: 'Fettle', ko: 'Fettle' },
    line: { en: 'Trims the fat off AI-built screens right after you save', ko: 'AI가 짠 화면의 군살을 저장 직후 깎아요' },
    alt: { en: 'Relief of a trimmed jar', ko: '다듬은 항아리 부조' },
    url: 'https://fettle.brainchild.studio'
  },
  {
    id: 'kiln',
    img: 'work-kiln',
    name: { en: 'Kiln', ko: 'Kiln' },
    line: { en: 'Checks AI drafts against your own style rules', ko: 'AI 시안을 내 스타일 규칙으로 점검해요' },
    alt: { en: 'Relief of a kiln', ko: '가마 부조' },
    url: 'https://kiln.brainchild.studio'
  },
  {
    id: 'pinch',
    img: 'work-pinch',
    name: { en: 'Pinch', ko: 'Pinch' },
    line: { en: 'A 3D bench that links AI and Blender', ko: 'AI와 Blender를 잇는 3D 작업대예요' },
    alt: { en: 'Relief of a hand-pinched dish', ko: '손으로 빚은 접시 부조' },
    url: 'https://pinch.brainchild.studio'
  },
  {
    id: 'livery',
    img: 'work-livery',
    name: { en: 'Livery', ko: 'Livery' },
    line: { en: 'Your AI draws the mark, Livery checks it and builds the kit', ko: '심볼은 내 AI가, 검사와 킷은 Livery가 맡아요' },
    alt: { en: 'Relief of a name tag', ko: '이름표 부조' },
    url: 'https://livery.brainchild.studio'
  },
  {
    id: 'wedge',
    img: 'work-wedge',
    name: { en: 'Wedge', ko: 'Wedge' },
    line: { en: 'A team design workspace that agents read and get checked against', ko: '에이전트가 읽고 점검받는 팀 디자인 작업 웹이에요' },
    alt: { en: 'Relief of a lump of clay', ko: '반죽 덩어리 부조' },
    url: 'https://wedge.brainchild.studio'
  },
  {
    id: 'radar',
    img: 'work-radar',
    name: { en: 'Radar', ko: 'Radar' },
    line: { en: 'AI picks what to try, every day', ko: 'AI가 써 볼 것을 매일 골라 줘요' },
    alt: { en: 'Relief of a radar', ko: '레이더 부조' },
    url: 'https://radar.brainchild.studio'
  },
  {
    id: 'ttm',
    img: 'work-ttm',
    name: { en: 'type-to-make', ko: 'type-to-make' },
    line: { en: 'Practice terminal AI in a mock terminal', ko: '모의 터미널로 터미널 AI를 연습해요' },
    alt: { en: 'Relief of terminal keys', ko: '터미널 키 부조' },
    url: 'https://type-to-make.brainchild.studio'
  },
  {
    id: 'icons',
    img: 'work-icons',
    name: { en: 'Icon pack', ko: '아이콘 팩' },
    line: { en: 'Make same-style 3D icons with ChatGPT', ko: 'ChatGPT로 같은 결의 3D 아이콘을 만들어요' },
    alt: { en: 'Relief of a sphere, box, cone and ring', ko: '구, 상자, 원뿔, 고리 부조' },
    url: 'https://icons.brainchild.studio'
  }
];

/* 소개 흰 타일 */
export const INTRO = {
  hi: { en: 'An AI work studio.', ko: 'An AI work studio.' },
  p: { en: 'Work built with Claude Code and Codex, kept in one place.', ko: 'Claude Code와 Codex로 만든 작업을 모아 둔 곳이에요.' },
  s: { en: 'Fettle leads. The other seven are experiments made along the way.', ko: 'Fettle이 주인공이고, 나머지 일곱은 같이 만든 실험이에요.' }
};

/* 머리줄 한 줄 설명. 줄바꿈은 \n */
export const HEAD_SUB = {
  tag: { en: 'An AI work studio.', ko: 'An AI work studio.' },
  works: { en: 'Fettle\nSeven experiments', ko: 'Fettle\n실험 일곱' },
  log: { en: 'Build record', ko: '만든 기록' },
  docs: { en: 'How to use', ko: '사용 안내' },
  about: { en: 'Made by\nJiyu', ko: '만든 사람\nJiyu' }
};
