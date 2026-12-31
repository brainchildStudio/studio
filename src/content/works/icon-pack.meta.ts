/* 아이콘 프롬프트 팩의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 icon-pack.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'icons',
  slug: 'icon-pack',
  no: '08',
  status: 'live',
  name: { en: 'Icon Prompt Pack', ko: '아이콘 프롬프트 팩' },
  short: { en: 'Make matching 3D icons in ChatGPT, no design tool needed', ko: '디자인 도구 없이 ChatGPT로 같은 느낌의 3D 아이콘을 만들어요' },
  line: {
    en: 'Pick a look, type one word, take the reference image and the prompt, and make a 3D icon in the same look in ChatGPT. Two looks to start: felt and clay.',
    ko: '결을 고르고 한 단어를 입력해 기준 그림과 프롬프트를 받으면, ChatGPT에서 같은 결의 3D 아이콘을 만들 수 있어요. 펠트와 클레이 두 가지 결이 있어요'
  },
  color: { w: '#fb6f68', on: '#2b0806' },
  fit: {
    form: [{ en: 'Web guide', ko: '웹 가이드' }],
    need: { en: 'Browser, ChatGPT account', ko: '브라우저, ChatGPT 계정' }
  },
  meta: {
    icon: '/works/icon-pack/icon.webp',
    og: '/works/icon-pack/og.jpg',
    fav32: '/works/icon-pack/fav-32.png',
    fav16: '/works/icon-pack/fav-16.png',
    fav32svg: '/works/icon-pack/fav-32.svg',
    fav16svg: '/works/icon-pack/fav-16.svg',
    touch: '/works/icon-pack/touch-180.png'
  }
};

export default meta;
