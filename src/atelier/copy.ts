/* 공방 문구. 해요체 문장, 명사형 라벨 (IA 7절). 이 파일은 three 를 끌어오지 않는다 */
import type { L } from '../content/types.ts';

/* 공방 전체 자리 문구 */
export const DOOR = {
  /* 공방 전체 자리 카드의 한 줄. 1층의 도구와 2층의 앱을 말한다 */
  studioSub: {
    en: 'Tools and the shelf of past work downstairs, apps upstairs. One lap of the studio.',
    ko: '1층의 도구와 지난 작업 선반, 2층의 앱까지 한 바퀴 돌아봐요.'
  }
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
  /* 첫 방문 안내창: 대상 한 줄 + 근거 + 시작 버튼. 조작법(introTitle·keys*)은 ? 로 다시 열 때만 */
  eyebrow: { en: 'BrainChild Studio', ko: 'BrainChild Studio' },
  audience: {
    en: 'A studio for people who build screens with Claude Code or Codex',
    ko: 'Claude Code나 Codex로 화면을 만드는 사람을 위한 공방'
  },
  audienceSub: {
    en: 'Fettle, on the bench in the middle, fits the colors and spacing of AI-built screens to your design rules. All you need is a browser.',
    ko: '가운데 작업대의 Fettle은 AI가 만든 화면의 색과 간격을 디자인 기준에 맞춰 줘요. 브라우저만 있으면 열려요.'
  },
  audienceUp: { en: "Upstairs you'll find our apps and Menchi's Walk.", ko: '2층에는 직접 만든 앱과 멘치 산책이 있어요.' },
  audienceLine: {
    en: 'A studio for people who build screens with Claude Code or Codex.',
    ko: 'Claude Code나 Codex로 화면을 만드는 사람을 위한 공방이에요.'
  },
  startFettle: { en: 'Start with Fettle', ko: 'Fettle 시작' },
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
  walkKbd: { en: 'W A S D to walk · take the stairs to change floors · Esc to close the card', ko: 'W A S D로 걸어요 · 계단에 닿으면 층이 바뀌어요 · Esc로 카드를 닫아요' },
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
  copyAsk: { en: 'Copy the AI request', ko: 'AI 요청문 복사' },
  past: { en: 'Past work', ko: '지난 작업' },
  tools: { en: 'Small tools', ko: '작은 도구' },
  apps: { en: 'Apps', ko: '앱' },
  floors: { en: 'Floor', ko: '층' },
  floor1: { en: '1F', ko: '1층' },
  floor2: { en: '2F', ko: '2층' },
  upLoading: { en: 'Loading upstairs', ko: '2층 불러오는 중' },
  upTitle: { en: 'Apps upstairs', ko: '2층 앱' },
  upDesc: { en: 'Apps and things to play with. Each one has its own spot.', ko: '만든 앱과 놀거리를 모은 층이에요. 앱마다 자리가 있어요.' },
  upTour: { en: 'Look around upstairs', ko: '2층 둘러보기' },
  upFailed: { en: 'The upstairs view could not load, so here is the list.', ko: '2층 화면을 불러오지 못해 목록으로 보여 드려요.' },
  endTitle: { en: "That's the whole studio", ko: '한 바퀴 다 돌았어요' },
  backFettle: { en: 'Back to Fettle', ko: 'Fettle로 돌아가기' },
  github: { en: 'GitHub', ko: 'GitHub' },
  slab: { en: 'Paper town', ko: '종이 동네' },
  slabOpen: { en: 'Paper town, open Slab in a new tab', ko: '종이 동네, Slab 새 탭으로 열기' },
  slabMap: { en: 'map data', ko: '지도 자료' }
} satisfies Record<string, L>;

/* 자리 이름(IA 4절), 폰 탭의 짧은 이름, 데스크톱 레일 이름. 「낙관」「게시판」만으로는 무엇이 열릴지 몰라 레일과 탭은
   서비스 이름을 쓰고, 자리 이름(place)은 카드의 작은 글씨로만 남긴다. 순서는 data.ts 의 SPOTS 와 같다 */
export const SPOT_NAMES: Record<string, { place: L; tab: L; rail?: L }> = {
  overview: { place: { en: 'The studio', ko: '공방 전체' }, tab: { en: 'All', ko: '전체' } },
  fettle: { place: { en: 'Wheel bench', ko: '물레 작업대' }, tab: { en: 'Fettle', ko: 'Fettle' }, rail: { en: 'Fettle', ko: 'Fettle' } },
  'type-to-make': { place: { en: 'Starter desk', ko: '입문 책상' }, tab: { en: 'type-to-make', ko: 'type-to-make' }, rail: { en: 'type-to-make', ko: 'type-to-make' } },
  livery: { place: { en: 'Stamp table', ko: '낙관대' }, tab: { en: 'Livery', ko: 'Livery' }, rail: { en: 'Livery', ko: 'Livery' } },
  radar: { place: { en: 'Notice board', ko: '창가 게시판' }, tab: { en: 'Radar', ko: '레이더' }, rail: { en: 'Tech Radar', ko: '테크 레이더' } },
  'icon-pack': { place: { en: 'Sample cabinet', ko: '견본장' }, tab: { en: 'Icon Pack', ko: '아이콘 팩' }, rail: { en: 'Icon Prompt Pack', ko: '아이콘 프롬프트 팩' } },
  shelf: { place: { en: 'Past work shelf', ko: '지난 작업 선반' }, tab: { en: 'Small tools', ko: '작은 도구' }, rail: { en: 'Small tools, past work', ko: '작은 도구, 지난 작업' } },
  upstairs: { place: { en: 'Upstairs', ko: '2층 전체' }, tab: { en: 'All', ko: '전체' } },
  'menchi-walk': { place: { en: 'Town table', ko: '동네 탁자' }, tab: { en: 'Walk', ko: '산책' }, rail: { en: "Menchi's Walk", ko: '멘치 산책' } },
  subway: { place: { en: 'Track bench', ko: '선로 자리' }, tab: { en: 'Subway', ko: '지하철' }, rail: { en: 'Seoul Subway', ko: '지하철대통합' } },
  fillo: { place: { en: 'Jar bench', ko: '통 자리' }, tab: { en: 'Fillo', ko: 'Fillo' }, rail: { en: 'Fillo', ko: 'Fillo' } },
  runpop: { place: { en: 'Beat bench', ko: '박자 자리' }, tab: { en: 'Runpop', ko: 'Runpop' }, rail: { en: 'Runpop', ko: 'Runpop' } },
  akasha: { place: { en: 'Moon bench', ko: '달 자리' }, tab: { en: 'Akasha', ko: '아카샤' }, rail: { en: 'Akasha', ko: '아카샤' } },
  slab: { place: { en: 'Paper table', ko: '종이 탁자' }, tab: { en: 'Slab', ko: '종이 동네' }, rail: { en: 'Slab', ko: '종이 동네' } },
  'that-night': { place: { en: 'Sky tray', ko: '하늘 쟁반' }, tab: { en: 'Sky', ko: '밤하늘' }, rail: { en: "That Night's Sky", ko: '그날 밤하늘' } },
  'app-shelf': { place: { en: 'App shelf', ko: '앱 선반' }, tab: { en: 'Shelf', ko: '선반' }, rail: { en: 'App shelf', ko: '앱 선반' } },
  end: { place: { en: "That's the tour", ko: '한 바퀴 끝' }, tab: { en: 'End', ko: '끝' } }
};

/* Fettle 카드 맨 위 한 줄 */
export const FETTLE_LEAD: L = {
  en: 'The tool I use the most right now. The other experiments gathered here.',
  ko: '지금 가장 열심히 쓰는 도구예요. 다른 실험은 여기로 모였어요.'
};

/* 2층 앱 선반 카드. 줄의 글(이름·한 줄)은 content/apps.ts 를 읽는다 */
export const RACK = {
  title: { en: 'Three apps on the shelf', ko: '선반에 올린 앱 셋' },
  desc: {
    en: 'Apps for Japanese and puzzles. Open one to look around.',
    ko: '일본어와 퍼즐 앱이에요. 눌러서 열어 볼 수 있어요.'
  }
} satisfies Record<string, L>;

/* 걷기에서 고르는 캐릭터 이름 */
export const CHAR_NAMES: Record<string, L> = {
  heum: { en: 'Gyeol', ko: '결' },
  jjan: { en: 'Tok', ko: '톡' },
  yeongcha: { en: 'Gup', ko: '굽' }
};
