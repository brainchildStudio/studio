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
    id: '100',
    status: 'live',
    href: '/tools/100/',
    name: { en: 'If It Were 100', ko: '100으로 줄이면' },
    line: { en: 'Daily life, talks with Claude and views on AI, each scaled down to 100. In Korean.', ko: '하루, 클로드와 나눈 대화, AI에 대한 생각을 100으로 줄여서 보여 줘요' },
    cta: { en: 'Look in', ko: '들여다보기' },
    icon: '<circle cx="8" cy="9" r="3"/><circle cx="24" cy="9" r="3"/><path d="M3 24v-4a5 5 0 0 1 5-5M29 24v-4a5 5 0 0 0-5-5"/><circle cx="16" cy="13" r="4"/><path d="M9 28v-2a7 7 0 0 1 14 0v2z"/>'
  },
  {
    id: 'that-night',
    status: 'live',
    href: '/tools/that-night/?lang=en',
    name: { en: "That Night's Sky", ko: '그날 밤하늘' },
    line: { en: 'Pick a date and a city, and keep the sky of that night as a picture.', ko: '태어난 날, 처음 만난 날의 밤하늘을 보고 그림으로 저장해요' },
    cta: { en: 'Look up', ko: '올려다보기' },
    icon: '<path d="M4 28h24M8 28v-7l8-6 8 6v7M14 28v-4h4v4"/><path d="M26 11.5A5 5 0 1 1 20.5 5a4 4 0 0 0 5.5 6.5z"/><path d="M8 5v5M5.5 7.5h5"/>'
  },
  {
    id: 'opened-100',
    status: 'live',
    href: '/tools/opened-100/',
    name: { en: '100 New Restaurants', ko: '문 연 식당 100곳' },
    line: { en: 'See how many of 100 new Seoul restaurants are still open, year by year. In Korean.', ko: '같은 해 서울에 문 연 식당 100곳이 해마다 몇 곳 남았는지 보여 줘요' },
    cta: { en: 'Look in', ko: '들여다보기' },
    icon: '<path d="M6 5h20l2.5 6.5h-25z"/><path d="M3.5 11.5a3.1 3.1 0 0 0 6.2 0 3.1 3.1 0 0 0 6.3 0 3.1 3.1 0 0 0 6.3 0 3.1 3.1 0 0 0 6.2 0"/><path d="M6 15v12h20V15"/><path d="M11 19h10a5 5 0 0 1-10 0z"/>'
  },
  {
    id: 'lotto',
    status: 'live',
    href: '/tools/lotto/',
    name: { en: 'One Lotto Ticket', ko: '로또 한 장' },
    line: { en: 'Find your numbers and the winning ones in a tower of 8.14 million tickets. In Korean.', ko: '로또 번호 814만 장을 쌓은 탑에서 내 번호와 1등 번호를 찾아 줘요' },
    cta: { en: 'Pick numbers', ko: '번호 고르기' },
    icon: '<path d="M8 13V4h13v9M8 19v9h13v-9"/><path d="M8 13h20v6H8z"/><path d="M11.5 8.5h6M11.5 23.5h6"/>'
  },
  {
    id: 'year-meal',
    status: 'live',
    href: '/tools/year-meal/',
    name: { en: 'A Year on One Tray', ko: '한 해치 밥상' },
    line: { en: 'Pour a year of your rice, ramen, eggs, chicken and coffee onto one lunch tray. In Korean.', ko: '1년 동안 먹은 밥, 라면, 달걀, 닭, 커피를 급식판 하나에 쏟아 담아 봐요' },
    cta: { en: 'Fill a tray', ko: '담아 보기' },
    icon: '<rect x="3" y="5" width="26" height="22" rx="4"/><rect x="6.5" y="8.5" width="5" height="5" rx="1.5"/><rect x="13.5" y="8.5" width="5" height="5" rx="1.5"/><rect x="20.5" y="8.5" width="5" height="5" rx="1.5"/><rect x="6.5" y="16.5" width="8.5" height="7" rx="2"/><rect x="17" y="16.5" width="8.5" height="7" rx="2"/>'
  },
  {
    id: 'day-off',
    status: 'live',
    href: '/tools/day-off/',
    name: { en: '2027 Stepping Stones', ko: '2027 징검다리' },
    line: { en: 'Place your leave days between Korean holidays in 2027 and see how long each break gets. In Korean.', ko: '2027년 쉬는 날 사이에 연차를 돌처럼 놓고, 며칠을 이어 쉬는지 봐요' },
    cta: { en: 'Place stones', ko: '돌 놓기' },
    icon: '<ellipse cx="8" cy="25" rx="5" ry="3"/><rect x="12" y="13" width="9" height="6" rx="1.5"/><ellipse cx="24" cy="7" rx="5" ry="3"/><path d="M17 25h4M25 25h4M3 16h4M25 16h4M3 7h4M11 7h4"/>'
  },
  {
    id: 'tape',
    status: 'live',
    href: '/tools/tape/',
    name: { en: 'Cover Tape', ko: '가림 테이프' },
    line: { en: 'Tape over names, phone numbers and accounts before you paste text into an AI, then put them back in its answer. For Korean text.', ko: 'AI에 글을 붙여 넣기 전에 이름, 전화번호, 계좌번호를 가리고, 받은 답은 원래대로 되돌려요' },
    cta: { en: 'Cover text', ko: '글 가리기' },
    icon: '<path d="M4 7h24M4 25h15M4 16h4M25 16h3"/><path d="M10 12.5l13-1-1 2.3 1.4 2-1 2.2.8 2-13 .8 1-2.3-1.4-2 1-2z"/>'
  },
  {
    id: 'lunch',
    status: 'live',
    href: '/tools/lunch/',
    name: { en: 'Lunch by City Hall', ko: '시청 앞 점심 지도' },
    line: { en: 'See when 60 restaurants near Seoul City Hall fill up with its staff at lunch. In Korean.', ko: '서울시청 공무원이 점심에 간 식당 60곳을 시간대별로 보여 줘요' },
    cta: { en: 'See the map', ko: '지도 보기' },
    icon: '<path d="M4 15h24a12 12 0 0 1-7.5 10.5V28h-9v-2.5A12 12 0 0 1 4 15z"/><path d="M13 11.5 26 3.5M18 11.5l10-4.5"/>'
  }
];
