/* wedge 의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 wedge.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'wedge',
  slug: 'wedge',
  no: '05',
  status: 'live',
  name: { en: 'Wedge', ko: 'Wedge 웨지' },
  short: { en: 'A design workspace that agents read and get checked against', ko: '에이전트가 읽고 lint로 점검받는 팀 디자인 작업 웹이에요' },
  line: {
    en: 'One command scaffolds a design workspace whose tokens become rule files (DESIGN.md, llms.txt, 6 skills) that AI agents read, and a lint keeps their screens on those tokens.',
    ko: '명령 한 줄로 세우는 팀 디자인 작업 웹이에요. 토큰이 DESIGN.md, llms.txt, 스킬 6개 같은 규칙 파일이 되어 AI 에이전트가 읽고, 에이전트가 그린 화면은 lint가 그 토큰 안에 붙잡아 줘요'
  },
  color: { w: '#ffdc4a', on: '#2a2000' },
  fit: {
    form: [{ en: 'CLI', ko: 'CLI' }],
    need: { en: 'Node 20+, pnpm', ko: 'Node 20 이상, pnpm' }
  },
  meta: {
    icon: '/works/wedge/icon.webp',
    og: '/works/wedge/og.jpg',
    fav32: '/works/wedge/fav-32.png',
    fav16: '/works/wedge/fav-16.png',
    fav32svg: '/works/wedge/fav-32.svg',
    fav16svg: '/works/wedge/fav-16.svg',
    touch: '/works/wedge/touch-180.png'
  }
};

export default meta;
