import type { L } from './types.ts';

/* 만든 앱. 공방 2층의 자리(앞 넷)와 앱 선반(뒤 넷, 왼쪽부터. 순서가 타일 자리라 숨겨도 항목은 남긴다). 작업(works)이 아니라 상세 페이지는 없다.
   한 줄 소개는 각 앱 스토어 등록 문구·소개 페이지의 사실만 */
export interface App {
  id: string;
  name: L;
  note: L;
  url: string;
  urlKo?: string; // 한국어 주소가 따로 있을 때
  icon: string; // public/apps/<id>/icon.png (128px)
  color: string;
  hidden?: true; // 잠시 내린 앱. 목록·선반·링크에서 빠진다
}

const ALL_APPS: App[] = [
  {
    id: 'subway',
    name: { en: 'Seoul Subway', ko: '지하철대통합' },
    note: {
      en: 'Seoul-area subway map, live arrivals and route finding in one app. Collect a stamp for every station you visit.',
      ko: '수도권 노선도, 실시간 도착, 길찾기를 한 앱에 담았어요. 내려 본 역은 도장으로 모아요.'
    },
    url: 'https://subway.brainchild.studio',
    icon: '/apps/subway/icon.png',
    color: '#00a84d' // 2호선 초록 (engine.ts seoul-subway 둘째 색)
  },
  {
    id: 'fillo',
    name: { en: 'Fillo', ko: 'Fillo' },
    note: {
      en: 'Split money goals like debt, subscriptions and savings into buckets. No bank link, stored only on your phone.',
      ko: '빚, 구독, 저축 같은 돈 목표를 통 하나씩으로 나눠 봐요. 은행 연동 없이 폰에만 저장해요.'
    },
    url: 'https://fillo.brainchild.studio',
    icon: '/apps/fillo/icon.png',
    color: '#ff4a1c' // 빚 주황 (engine.ts fillo 둘째 색)
  },
  {
    id: 'runpop',
    name: { en: 'Runpop', ko: 'Runpop' },
    note: {
      en: 'A quiet beat over your music to hold your running cadence. Apple Watch taps the same beat.',
      ko: '듣던 음악 위로 걸음 박자를 깔아 줘요. 애플워치는 같은 박자로 손목을 두드려요.'
    },
    url: 'https://runpop.app',
    icon: '/apps/runpop/icon.png',
    color: '#fa114f' // engine.ts runpop 주색
  },
  {
    id: 'akasha',
    name: { en: 'Akasha', ko: '아카샤' },
    note: {
      en: 'Read saju, tarot and your star sign from one birthday, and keep what you opened as your own record.',
      ko: '생일 하나로 사주, 타로, 별자리를 읽고, 열어 본 것을 내 기록으로 남겨요.'
    },
    url: 'https://akasha.brainchild.studio',
    icon: '/apps/akasha/icon.png',
    color: '#b48cf0' // 아카샤 소개 페이지 --violet (apps/akasha site/about/assets/site.css)
  },
  {
    id: 'ttokuoka',
    name: { en: 'Ttokuoka', ko: '또쿠오카' },
    note: {
      en: 'Weather, exchange rates, eats and yatai, and tax-refund math for a Fukuoka trip.',
      ko: '후쿠오카 여행의 날씨, 환율, 맛집과 야타이, 면세 계산을 한 앱에 담았어요.'
    },
    url: 'https://ttokuoka.brainchild.studio',
    icon: '/apps/ttokuoka/icon.png',
    color: '#d9481f',
    hidden: true // 2026-12-27 App Store 에서 내림. 가치가자가 나오면 정리
  },
  {
    id: 'menchikana',
    name: { en: 'Menchi Kana', ko: '멘치카나' },
    note: {
      en: 'Learn hiragana and katakana along the Fukuoka subway lines, with stroke-by-stroke handwriting checks.',
      ko: '후쿠오카 지하철 노선을 따라 히라가나와 가타카나를 배워요. 손으로 쓰면 획마다 채점해요.'
    },
    url: 'https://menchikana.brainchild.studio',
    icon: '/apps/menchikana/icon.png',
    color: '#b8264c'
  },
  {
    id: 'menchivoca',
    name: { en: 'Menchi Voca', ko: '멘치보카' },
    note: {
      en: '200 Japanese words for a Fukuoka trip, grouped by scene: eating, shopping, transit and more.',
      ko: '식당, 쇼핑, 교통처럼 장면별로 후쿠오카 여행 단어 200개를 익혀요.'
    },
    url: 'https://menchivoca.brainchild.studio',
    icon: '/apps/menchivoca/icon.png',
    color: '#b8264c'
  },
  {
    id: 'soonsak',
    name: { en: 'Soonsak', ko: '시간순삭' },
    note: {
      en: 'Five offline puzzles in one app: Boomdoku, Minesweeper, Sudoku, Nonogram and Subway Link.',
      ko: '붐도쿠, 지뢰찾기, 스도쿠, 노노그램, 지하철 잇기를 모은 오프라인 퍼즐 앱이에요.'
    },
    url: 'https://soonsak.brainchild.studio',
    icon: '/apps/soonsak/icon.png',
    color: '#7557ff'
  }
];

export const APPS = ALL_APPS.filter((a) => !a.hidden);

/* 2층 앱 선반에 올린 앱. tile 은 왼쪽부터 센 타일 번호 */
export const SHELF_APPS = ALL_APPS.slice(4)
  .map((a, tile) => ({ ...a, tile }))
  .filter((a) => !a.hidden);

/* 2층 종이 탁자. 글은 slab.brainchild.studio 소개 그대로의 사실 */
export const SLAB: App = {
  id: 'slab',
  name: { en: 'Slab', ko: '종이 동네' },
  note: {
    en: 'Bukchon, Yeouido and Marine City as 3D paper models built from real maps. Turn them around, change the hour and season, and save a picture.',
    ko: '실제 지도로 북촌, 여의도, 마린시티를 만든 3D 종이 모형이에요. 돌려 보고, 시각과 계절을 바꾸고, 그림으로 저장해요.'
  },
  url: 'https://slab.brainchild.studio',
  icon: '/apps/slab/icon.png', // Slab 레포의 public/icon.svg 를 128px 로
  color: '#2f86bd'
};

/* 2층 창가의 하늘 쟁반. 작은 도구(tools.ts)의 그날 밤하늘 */
export const THAT_NIGHT: App = {
  id: 'that-night',
  name: { en: "That Night's Sky", ko: '그날 밤하늘' },
  note: {
    en: 'Pick a date and a city to see the sky of that night. Keep the sky of a birthday or a first date as a picture.',
    ko: '날짜와 도시를 고르면 그날 밤하늘을 보여 줘요. 태어난 날, 처음 만난 날의 하늘을 그림으로 저장해요.'
  },
  url: 'https://www.brainchild.studio/tools/that-night/?lang=en',
  urlKo: 'https://www.brainchild.studio/tools/that-night/?lang=ko',
  icon: '/apps/that-night/icon.png',
  color: '#2b3a78'
};

/* 지하철대통합과 선로 자리를 같이 쓴다 (카드 아래 줄) */
export const SUBWAY24: App = {
  id: 'subway24',
  name: { en: 'Subway 24h', ko: '지하철 24시' },
  note: {
    en: 'Replay a day of Seoul-area trains on the subway map, first train to last. Positions are worked out from the timetable.',
    ko: '수도권 전철의 하루를 노선도 위에서 되감아 봐요. 시간표로 계산한 열차 위치를 첫차부터 막차까지 볼 수 있어요.'
  },
  url: 'https://subway24.brainchild.studio',
  icon: '/apps/subway24/icon.png', // 사이트의 favicon.svg 를 128px 로
  color: '#ff7a2f'
};

/* 2층 가운데 탁자. 팀(brainchildworks) 작업이라 함께 만들었다고 적는다 (brainchild-work content/data.ts 의 소개) */
export const MENCHI_WALK = {
  id: 'menchi-walk',
  name: { en: "Menchi's Ttokuoka Walk", ko: '멘치의 또쿠오카 산책' },
  team: { en: 'Made together with the Brainchild Works team.', ko: 'Brainchild Works 팀과 함께 만들었어요.' },
  note: {
    en: 'A browser 3D walk as Menchi from Fukuoka airport through Hakata and Nakasu to Tenjin. Stand at a landmark to collect its stamp.',
    ko: '멘치가 되어 후쿠오카 공항에서 하카타, 나카스, 텐진까지 걷는 3D 웹이에요. 명소에 서면 도장이 찍혀요.'
  },
  url: 'https://brainchild-menchi-fukuoka.pages.dev',
  icon: '/apps/menchi-walk/icon.png', // 산책 사이트의 icon-512
  color: '#e8a13a'
};
