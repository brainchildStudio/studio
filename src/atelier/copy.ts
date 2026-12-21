/* 공방 문구. 해요체 문장, 명사형 라벨 (IA 7절). 이 파일은 three 를 끌어오지 않는다 */
import type { L } from '../content/types.ts';

/* 공방 전체 자리 문구 */
export const DOOR = {
  /* 공방 전체 자리 카드의 한 줄. 투어의 처음(지금 쓰는 도구)과 끝(지난 작업 선반)을 말한다 */
  studioSub: {
    en: 'From the tools I use now to the shelf of past work, one lap of the studio.',
    ko: '지금 쓰는 도구부터 지난 작업 선반까지, 한 바퀴 돌아봐요.'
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
    en: 'Fettle, on the bench in the middle, trims off-token values from AI-built screens. It opens in a browser alone.',
    ko: '가운데 작업대의 Fettle 이 AI가 짠 화면에서 토큰 밖 값을 다듬어요. 브라우저만 있으면 열려요.'
  },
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
  past: { en: 'Past work', ko: '지난 작업' },
  apps: { en: 'Apps', ko: '앱' },
  endTitle: { en: "That's the whole studio", ko: '한 바퀴 다 돌았어요' },
  backFettle: { en: 'Back to Fettle', ko: 'Fettle 로 돌아가기' },
  github: { en: 'GitHub', ko: 'GitHub' }
} satisfies Record<string, L>;

/* 자리 이름(IA 4절)과 폰 탭·레일의 짧은 이름. 순서는 data.ts 의 SPOTS 와 같다 */
export const SPOT_NAMES: Record<string, { place: L; tab: L }> = {
  overview: { place: { en: 'The studio', ko: '공방 전체' }, tab: { en: 'All', ko: '전체' } },
  fettle: { place: { en: 'Wheel bench', ko: '물레 작업대' }, tab: { en: 'Fettle', ko: 'Fettle' } },
  'type-to-make': { place: { en: 'Starter desk', ko: '입문 책상' }, tab: { en: 'Starter', ko: '입문' } },
  livery: { place: { en: 'Stamp table', ko: '낙관대' }, tab: { en: 'Stamp', ko: '낙관' } },
  radar: { place: { en: 'Notice board', ko: '창가 게시판' }, tab: { en: 'Board', ko: '게시판' } },
  'icon-pack': { place: { en: 'Sample cabinet', ko: '견본장' }, tab: { en: 'Samples', ko: '견본' } },
  shelf: { place: { en: 'Past work shelf', ko: '지난 작업 선반' }, tab: { en: 'Past work', ko: '지난 작업' } },
  apps: { place: { en: 'Bowl rack', ko: '그릇 받침대' }, tab: { en: 'Apps', ko: '앱' } },
  end: { place: { en: "That's the tour", ko: '한 바퀴 끝' }, tab: { en: 'End', ko: '끝' } }
};

/* Fettle 카드 맨 위 한 줄 */
export const FETTLE_LEAD: L = {
  en: 'The tool I use the most right now. The other experiments gathered here.',
  ko: '지금 가장 열심히 쓰는 도구예요. 다른 실험은 여기로 모였어요.'
};

/* 지난 작업 선반 카드. 세 줄의 글(줄 제목·설명)은 목록판과 같은 content/home.ts 의 PAST_NOTE 를 읽는다 */
export const SHELF = {
  title: { en: 'Three tools on the shelf', ko: '선반에 올려 둔 도구 셋' },
  desc: {
    en: 'Tools I am done with stay on the shelf. Open any of them to look around.',
    ko: '쓰임을 마친 도구는 버리지 않고 선반에 올려 둬요. 눌러서 열어 볼 수 있어요.'
  }
} satisfies Record<string, L>;

/* 앞벽 그릇 받침대 카드. 줄의 글(이름·한 줄)은 content/apps.ts 를 읽는다.
   제목 다른 안: 「구워 낸 앱 넷」 */
export const RACK = {
  title: { en: 'Four apps on the rack', ko: '받침대에 올린 앱 넷' },
  desc: {
    en: 'Apps I made, each fired as a small bowl. Open one to look around.',
    ko: '내가 만든 앱을 작은 그릇 하나씩으로 구워 올렸어요. 눌러서 열어 볼 수 있어요.'
  }
} satisfies Record<string, L>;

/* 걷기에서 고르는 캐릭터 이름 */
export const CHAR_NAMES: Record<string, L> = {
  heum: { en: 'Gyeol', ko: '결' },
  jjan: { en: 'Tok', ko: '톡' },
  yeongcha: { en: 'Gup', ko: '굽' }
};
