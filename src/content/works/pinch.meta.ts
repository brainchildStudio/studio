/* pinch 의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 pinch.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'pinch',
  slug: 'pinch',
  no: '03',
  status: 'live',
  name: { en: 'Pinch', ko: 'Pinch 핀치' },
  short: { en: 'AI and Blender in a 3D bench for characters and icons', ko: 'AI와 Blender를 잇는 캐릭터와 아이콘 3D 작업대예요' },
  line: {
    en: 'A 3D bench where AI makes new icons, Blender renders them at high quality, and you export clean transparent PNGs.',
    ko: 'AI가 새 아이콘을 만들고, Blender와 이어서 고품질 렌더하고, 투명 PNG로 내보내는 3D 작업대예요'
  },
  color: { w: '#7488ff', on: '#06133a' },
  fit: {
    form: [{ en: 'Local app', ko: '로컬 앱' }],
    need: { en: 'Node and pnpm, Blender, Claude Code or Codex', ko: 'Node·pnpm, Blender, Claude Code·Codex' }
  },
  meta: {
    icon: '/works/pinch/icon.webp',
    og: '/works/pinch/og.jpg',
    fav32: '/works/pinch/fav-32.png',
    fav16: '/works/pinch/fav-16.png',
    fav32svg: '/works/pinch/fav-32.svg',
    fav16svg: '/works/pinch/fav-16.svg',
    touch: '/works/pinch/touch-180.png'
  }
};

export default meta;
