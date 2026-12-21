import type { L } from './types.ts';

/* 스토어 앱 넷. 공방 앞벽 그릇 받침대의 그릇 하나씩(앱 하나 = 그릇 하나). 작업(works)이 아니라 상세 페이지는 없다.
   color: 앱 주색(그릇 유약에 은은하게 섞음). 한 줄 소개는 각 앱 스토어 등록 문구·README 의 사실만 */
export interface App {
  id: string;
  name: L;
  note: L;
  url: string;
  icon: string; // public/apps/<id>/icon.png (128px)
  color: string;
}

export const APPS: App[] = [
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
  }
];
