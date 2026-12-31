/* type-to-make 의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 type-to-make.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'ttm',
  slug: 'type-to-make',
  no: '07',
  status: 'live',
  name: { en: 'type-to-make', ko: 'type-to-make' },
  short: { en: 'New to the terminal? Practice using AI on a mock screen', ko: '터미널이 처음이어도 모의 화면에서 AI 쓰는 법을 연습해요' },
  line: {
    en: 'A first guide to Claude Code, Codex and Antigravity CLI that you practice in a mock terminal and desktop before installing anything.',
    ko: '설치하기 전에 모의 터미널과 바탕화면에서 먼저 연습하는 Claude Code, Codex, Antigravity CLI 입문 가이드예요'
  },
  color: { w: '#e45d0e', on: '#220c01' },
  fit: {
    form: [{ en: 'Web guide', ko: '웹 가이드' }],
    need: { en: 'Browser only', ko: '브라우저만' }
  },
  meta: {
    icon: '/works/type-to-make/icon.webp',
    og: '/works/type-to-make/og.jpg',
    fav32: '/works/type-to-make/fav-32.png',
    fav16: '/works/type-to-make/fav-16.png',
    fav32svg: '/works/type-to-make/fav-32.svg',
    fav16svg: '/works/type-to-make/fav-16.svg',
    touch: '/works/type-to-make/touch-180.png'
  }
};

export default meta;
