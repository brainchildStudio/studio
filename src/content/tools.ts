/* 작은 도구. 카드 한 장 = 마크 + 이름 + 한 줄 + 써 보기. 화면은 public/tools/<id>/ 의 정적 페이지 */
import type { Tool } from './types.ts';

export const TOOLS: Tool[] = [
  {
    id: 'stamp',
    status: 'live',
    href: '/tools/stamp/',
    name: { en: 'Stamp', ko: 'Stamp' },
    line: { en: 'One icon in. Favicon, OG card and head code out.', ko: '아이콘 한 장이면 파비콘, OG 카드, head 코드까지 만들어 줘요' },
    icon: '<path d="M16 5a4 4 0 0 0-2.7 7c.9.9 1.2 1.8 1.2 3v2H9.5A2.5 2.5 0 0 0 7 19.5V22h18v-2.5a2.5 2.5 0 0 0-2.5-2.5h-5v-2c0-1.2.3-2.1 1.2-3A4 4 0 0 0 16 5z"/><path d="M8.5 26.5h15"/>'
  },
  {
    id: 'tone',
    status: 'live',
    href: '/tools/tone/',
    name: { en: 'Tone', ko: 'Tone' },
    line: { en: 'Checks Korean UI copy, line by line.', ko: '한국어 화면 문구를 줄마다 검사해 줘요' },
    icon: '<path d="M6 9.5h20M6 15.5h12"/><path d="M6 23.5c1.7-2.4 3.3-2.4 5 0s3.3 2.4 5 0 3.3-2.4 5 0 3.3 2.4 5 0"/>'
  },
  {
    id: 'measure',
    status: 'live',
    href: '/tools/measure/sample/',
    name: { en: 'Measure', ko: 'Measure' },
    line: { en: 'Measures a live site and turns it into design tokens.', ko: '사이트를 실측해서 디자인 토큰으로 정리해 줘요' },
    cta: { en: 'See a result', ko: '결과 보기' },
    icon: '<rect x="4" y="10.5" width="24" height="11" rx="2.5"/><path d="M9 10.5v4M13.7 10.5v5.5M18.3 10.5v4M23 10.5v5.5"/>'
  },
  {
    id: 'ting',
    status: 'live',
    href: '/tools/ting/',
    name: { en: 'Ting', ko: 'Ting' },
    line: { en: 'Taps a Korean AI answer to find wrong sums and claims to look up.', ko: 'AI 답에서 셈이 틀린 곳과 원문을 열어 볼 곳을 짚어 줘요' },
    icon: '<path d="M4 13.5h19.5"/><path d="M4 13.5c.3 6.5 4 10.5 7.5 11.5H16c3.5-1 7.2-5 7.5-11.5"/><path d="M10.5 25l-.5 2.5h7.5L17 25"/><path d="M11.5 13.5l2 3-2 2 2.5 3"/><path d="M23.5 8.5a4 4 0 0 1 2.5 2.5"/><path d="M24 4.5a8 8 0 0 1 6 6"/>'
  },
  {
    id: 'talk100',
    status: 'live',
    href: '/tools/talk100/',
    name: { en: '100 Talks', ko: '대화 100개' },
    line: { en: 'Shows what Korea talks to Claude about, as 100 bubbles. In Korean.', ko: '한국에서 Claude와 나눈 대화를 말풍선 100개로 보여 줘요' },
    cta: { en: 'Watch', ko: '보기' },
    icon: '<path d="M11 6h10a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3h-7l-3 3v-3a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z"/><path d="M6 19.5h5a2.5 2.5 0 0 1 0 5H8l-2 2v-2a2.5 2.5 0 0 1 0-5zM21 19.5h5a2.5 2.5 0 0 1 0 5h-3l-2 2v-2a2.5 2.5 0 0 1 0-5z"/>'
  },
  {
    id: 'same-answer',
    status: 'live',
    href: '/tools/same-answer/',
    name: { en: 'Same Answer', ko: '나랑 같은 답' },
    line: { en: 'Answer six questions about AI and see who said the same. In Korean.', ko: 'AI에 대한 질문 여섯 개, 몇 명이 나와 같은 답인지 보여 줘요' },
    cta: { en: 'Answer', ko: '답하기' },
    icon: '<circle cx="8" cy="15" r="3.5"/><path d="M2.5 27v-1.5a5.5 5.5 0 0 1 11 0V27"/><circle cx="21" cy="15" r="3.5"/><path d="M15.5 27v-1.5a5.5 5.5 0 0 1 11 0V27"/><path d="M26.5 24.5L28.5 9M28.5 9l-2-3.5M28.5 9V4.5M28.5 9l2-3"/>'
  },
  {
    id: 'that-night',
    status: 'live',
    href: '/tools/that-night/',
    name: { en: "That Night's Sky", ko: '그날 밤하늘' },
    line: { en: 'Pick a date and a city, and keep the sky of that night as a picture. In Korean.', ko: '태어난 날, 처음 만난 날의 밤하늘을 보고 그림으로 저장해요' },
    cta: { en: 'Look up', ko: '올려다보기' },
    icon: '<path d="M4 28h24M8 28v-7l8-6 8 6v7M14 28v-4h4v4"/><path d="M26 11.5A5 5 0 1 1 20.5 5a4 4 0 0 0 5.5 6.5z"/><path d="M8 5v5M5.5 7.5h5"/>'
  },
  {
    id: 'now-100',
    status: 'live',
    href: '/tools/now-100/',
    name: { en: '100 People Now', ko: '지금 100명' },
    line: { en: 'See what 100 people in Korea are doing at this hour. In Korean.', ko: '지금 이 시각, 한국 사람 100명이 무엇을 하는지 보여 줘요' },
    cta: { en: 'Look in', ko: '들여다보기' },
    icon: '<circle cx="8" cy="9" r="3"/><circle cx="24" cy="9" r="3"/><path d="M3 24v-4a5 5 0 0 1 5-5M29 24v-4a5 5 0 0 0-5-5"/><circle cx="16" cy="13" r="4"/><path d="M9 28v-2a7 7 0 0 1 14 0v2z"/>'
  },
  {
    id: 'opened-100',
    status: 'live',
    href: '/tools/opened-100/',
    name: { en: '100 New Restaurants', ko: '문 연 식당 100곳' },
    line: { en: 'See how many of 100 new Seoul restaurants are still open, year by year. In Korean.', ko: '같은 해 서울에 문 연 식당 100곳이 해마다 몇 곳 남았는지 보여 줘요' },
    cta: { en: 'Look in', ko: '들여다보기' },
    icon: '<path d="M6 5h20l2.5 6.5h-25z"/><path d="M3.5 11.5a3.1 3.1 0 0 0 6.2 0 3.1 3.1 0 0 0 6.3 0 3.1 3.1 0 0 0 6.3 0 3.1 3.1 0 0 0 6.2 0"/><path d="M6 15v12h20V15"/><path d="M11 19h10a5 5 0 0 1-10 0z"/>'
  }
];
