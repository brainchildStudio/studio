/* radar 의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 radar.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'radar',
  slug: 'radar',
  no: '06',
  status: 'live',
  name: { en: 'Tech Radar', ko: '테크 레이더' },
  short: { en: 'Daily picks to try this week, for people who build with AI', ko: 'AI로 만드는 사람에게 이번 주에 써 볼 것을 매일 골라 줘요' },
  line: {
    en: 'A public feed where Claude reads the day\'s summaries of 17 YouTube channels and Hacker News through one fixed reader profile, keeps at most 5 things to try this week, and publishes only after a leak check.',
    ko: '유튜브 채널 17곳과 Hacker News의 하루치 요약을 Claude가 독자 프로필 하나로 읽고, 이번 주 안에 써 볼 것을 최대 5건만 골라 유출 검사 뒤에 싣는 공개 피드예요'
  },
  color: { w: '#3fd0dd', on: '#04262a' },
  fit: {
    form: [{ en: 'Feed', ko: '구독 피드' }],
    need: { en: 'Browser only', ko: '브라우저만' },
    extra: { en: 'RSS reader to subscribe', ko: 'RSS 구독 가능' }
  },
  meta: {
    icon: '/works/radar/icon.webp',
    og: '/works/radar/og.jpg',
    fav32: '/works/radar/fav-32.png',
    fav16: '/works/radar/fav-16.png',
    fav32svg: '/works/radar/fav-32.svg',
    fav16svg: '/works/radar/fav-16.svg',
    touch: '/works/radar/touch-180.png'
  }
};

export default meta;
