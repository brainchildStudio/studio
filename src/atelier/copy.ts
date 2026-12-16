/* 공방과 첫 방문 덮개의 문구. 해요체 문장, 명사형 라벨 (IA 7절). 이 파일은 three 를 끌어오지 않는다 */
import type { L } from '../content/types.ts';

/* 첫 방문 두 문 덮개 */
export const DOOR = {
  title: { en: 'How would you like to look around?', ko: '어떻게 둘러볼까요?' },
  list: { en: 'See the list', ko: '목록으로 보기' },
  listSub: { en: 'Scan every tool on one page', ko: '도구를 한 화면에서 훑어봐요' },
  studio: { en: 'Enter the studio', ko: '공방으로 들어가기' },
  studioSub: { en: 'Walk the studio in the order things get made', ko: '작업 순서대로 공방을 한 바퀴 돌아요' },
  later: { en: 'You can switch any time from the top bar', ko: '나중에 머리줄에서 바꿀 수 있어요' }
} satisfies Record<string, L>;

/* 머리줄 전환 버튼 */
export const SWITCH = {
  toStudio: { en: 'Studio', ko: '공방' },
  toList: { en: 'List', ko: '목록' }
} satisfies Record<string, L>;

/* 공방 화면 */
export const AT = {
  loading: { en: 'Warming up the kiln', ko: '가마 데우는 중' },
  failed: { en: 'The studio could not open on this device.', ko: '이 기기에서는 공방을 열지 못했어요.' },
  canvas: { en: '3D cross-section of the pottery studio', ko: '도예 공방 3D 단면' },
  spots: { en: 'Spots', ko: '자리' },
  introTitle: { en: 'Getting around', ko: '공방 둘러보기' },
  keysKbd: {
    en: '←/→ next spot · rail to jump · Enter to open · WASD to walk · Esc to close',
    ko: '←/→ 다음 자리 · 레일 바로 가기 · Enter 열기 · W A S D 걷기 · Esc 카드 닫기'
  },
  keysTouch: {
    en: '‹ › or the tabs to move · in walk mode use the stick at bottom left',
    ko: '‹ › 또는 위 탭으로 자리 이동 · 걷기에선 왼쪽 아래 막대로 이동'
  },
  walkTouch: { en: 'Move with the stick at bottom left', ko: '왼쪽 아래 막대로 걸어요' },
  walkKbd: { en: 'W A S D to walk · Esc to close the card', ko: 'W A S D로 걸어요 · Esc로 카드를 닫아요' },
  tour: { en: 'Guided tour', ko: '안내 따라 보기' },
  walk: { en: 'Walk around', ko: '걸어서 보기' },
  toList: { en: 'See the list', ko: '목록으로 보기' },
  chooseTitle: { en: 'Who will you walk as?', ko: '누구로 걸을까요?' },
  back: { en: 'Back', ko: '돌아가기' },
  modeWalk: { en: 'Walk', ko: '걷기' },
  modeTour: { en: 'Tour', ko: '투어' },
  help: { en: 'How to get around', ko: '조작법 보기' },
  prev: { en: 'Previous', ko: '이전' },
  next: { en: 'Next', ko: '다음' },
  prevSpot: { en: 'Previous spot', ko: '이전 자리' },
  nextSpot: { en: 'Next spot', ko: '다음 자리' },
  startTour: { en: 'Start the tour', ko: '투어 시작' },
  open: { en: 'Open', ko: '열기' },
  details: { en: 'Details', ko: '자세히' },
  copied: { en: 'Copied', ko: '복사 완료' },
  copyLine: { en: 'Copy install line', ko: '설치 한 줄 복사' },
  past: { en: 'Past experiment', ko: '지난 실험' },
  endTitle: { en: "That's the whole studio", ko: '한 바퀴 다 돌았어요' },
  again: { en: 'Start over', ko: '처음부터' },
  github: { en: 'GitHub', ko: 'GitHub' }
} satisfies Record<string, L>;

/* 자리 이름(IA 4절)과 폰 탭·레일의 짧은 이름. 순서는 data.ts 의 SPOTS 와 같다 */
export const SPOT_NAMES: Record<string, { place: L; tab: L }> = {
  overview: { place: { en: 'The studio', ko: '공방 전체' }, tab: { en: 'All', ko: '전체' } },
  'type-to-make': { place: { en: 'Starter desk', ko: '입문 책상' }, tab: { en: 'Starter', ko: '입문' } },
  wedge: { place: { en: 'Wedging table', ko: '흙 반죽대' }, tab: { en: 'Wedging', ko: '반죽' } },
  pinch: { place: { en: 'Pinching bench', ko: '손빚기 자리' }, tab: { en: 'Pinching', ko: '손빚기' } },
  fettle: { place: { en: 'Wheel', ko: '물레' }, tab: { en: 'Wheel', ko: '물레' } },
  kiln: { place: { en: 'Kiln', ko: '가마' }, tab: { en: 'Kiln', ko: '가마' } },
  livery: { place: { en: 'Stamp table', ko: '낙관대' }, tab: { en: 'Stamp', ko: '낙관' } },
  'icon-pack': { place: { en: 'Sample shelf', ko: '견본 선반' }, tab: { en: 'Shelf', ko: '선반' } },
  radar: { place: { en: 'Notice board', ko: '창가 게시판' }, tab: { en: 'Board', ko: '게시판' } },
  end: { place: { en: "That's the tour", ko: '한 바퀴 끝' }, tab: { en: 'End', ko: '끝' } }
};

/* 걷기에서 고르는 캐릭터 이름 */
export const CHAR_NAMES: Record<string, L> = {
  heum: { en: 'Heum', ko: '흠' },
  jjan: { en: 'Jjan', ko: '짠' },
  yeongcha: { en: 'Yeongcha', ko: '영차' }
};
