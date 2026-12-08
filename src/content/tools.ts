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
  }
];
