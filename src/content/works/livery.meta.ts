/* livery 의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 livery.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'livery',
  slug: 'livery',
  no: '04',
  status: 'live',
  name: { en: 'Livery', ko: 'Livery 리버리' },
  short: { en: 'Make a logo and brand files for a new brand with your own AI', ko: '새 브랜드에 쓸 로고와 파일 묶음을 내 AI와 만들어요' },
  line: {
    en: 'Describe the brand in one line. Your own Claude Code or Codex proposes the symbols, and Livery checks them and exports a brand kit of up to 36 files.',
    ko: '브랜드를 한 줄로 설명하면 내 Claude Code나 Codex가 심볼을 제안하고, Livery가 검사한 뒤 최대 36개 파일의 브랜드 킷으로 내보내 줘요'
  },
  color: { w: '#e4489b', on: '#2a0718' },
  fit: {
    form: [{ en: 'Web app', ko: '웹 앱' }, { en: 'Local bridge', ko: '로컬 브리지' }],
    need: { en: 'Browser only', ko: '브라우저만' },
    extra: { en: 'Node 18+ and Claude Code or Codex for AI ideas', ko: 'AI 제안은 Node 18 이상, Claude Code·Codex' }
  },
  meta: {
    icon: '/works/livery/icon.webp',
    og: '/works/livery/og.jpg',
    fav32: '/works/livery/fav-32.png',
    fav16: '/works/livery/fav-16.png',
    fav32svg: '/works/livery/fav-32.svg',
    fav16svg: '/works/livery/fav-16.svg',
    touch: '/works/livery/touch-180.png'
  }
};

export default meta;
