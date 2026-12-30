/* 여러 화면이 같이 쓰는 짧은 문구 */
import type { L, Status } from './types.ts';

export const STATUS: Record<Status, L> = {
  live: { en: 'Live', ko: '공개' },
  building: { en: 'Building', ko: '만드는 중' },
  private: { en: 'Personal', ko: '개인용' }
};

export const UI = {
  copy: { en: 'Copy', ko: '복사' },
  copied: { en: 'Copied', ko: '복사 완료' },
  copyFailed: { en: 'Copy failed', ko: '복사 실패' },
  search: { en: 'Search', ko: '검색' },
  notFoundPath: { en: 'Requested address', ko: '요청한 주소' },
  notFoundWorks: { en: 'Or jump to a work', ko: '작업으로 바로 가기' },
  noResults: { en: 'No results', ko: '맞는 결과 없음' },
  results: { en: '{n} results', ko: '결과 {n}개' },
  screen: { en: 'Screen', ko: '화면' },
  prev: { en: 'Back', ko: '이전' },
  next: { en: 'Next step', ko: '다음 단계' },
  nextWork: { en: 'Next work', ko: '다음 작업' },
  step: { en: 'STEP', ko: '단계' },
  liveTag: { en: 'Real app', ko: '실제 화면' },
  shotTag: { en: 'Capture', ko: '화면 캡처' },
  noEmbed: { en: 'This app runs in its own tab only.', ko: '이 앱은 새 탭에서만 실행돼요' },
  skip: { en: 'Skip to content', ko: '본문 바로가기' },
  expand: { en: 'Expand', ko: '크게 보기' },
  shrink: { en: 'Close', ko: '닫기' },
  open: { en: 'Open in new tab', ko: '새 탭으로 열기' },
  phone: { en: 'On a phone it opens in a new tab.', ko: '폰에서는 새 탭으로 열려요' },
  out: { en: 'Output', ko: '결과' },
  tryIt: { en: 'Try it', ko: '써 보기' },
  soon: { en: 'Coming soon', ko: '준비 중' },
  details: { en: 'Details', ko: '자세히' },
  works: { en: 'Works', ko: '작업' },
  allWorks: { en: 'All works', ko: '작업 전체' },
  tools: { en: 'Tools', ko: '도구' },
  samples: { en: 'Samples', ko: '샘플' },
  log: { en: 'Log', ko: '로그' },
  about: { en: 'About', ko: '소개' },
  docs: { en: 'Docs', ko: '문서' },
  tokens: { en: 'Tokens', ko: '토큰' },
  themeToDark: { en: 'Switch to dark theme', ko: '어두운 화면으로 바꾸기' },
  themeToLight: { en: 'Switch to light theme', ko: '밝은 화면으로 바꾸기' },
  language: { en: 'Language', ko: '언어' },
  mainNav: { en: 'Main', ko: '주 메뉴' },
  menu: { en: 'Menu', ko: '메뉴' },
  past: { en: 'Past work', ko: '지난 작업' },
  panHint: { en: 'Capture, enlarged. Swipe sideways to see the rest.', ko: '크게 키운 캡처예요. 옆으로 밀면 나머지를 볼 수 있어요' },
  openHere: { en: 'Open it here', ko: '이 자리에서 열기' }
} satisfies Record<string, L>;
