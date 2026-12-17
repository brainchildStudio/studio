/* pinch 의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 pinch.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'pinch',
  slug: 'pinch',
  no: '03',
  status: 'live',
  name: { en: 'Pinch', ko: 'Pinch 핀치' },
  short: { en: 'AI draws a sheet and Blender models it, in a 3D bench for characters and icons', ko: 'AI가 그린 시트를 Blender가 빚는 캐릭터와 아이콘 3D 작업대예요' },
  line: {
    en: 'A 3D bench where GPT draws a reference sheet, Blender models from it, and you export clean transparent PNGs or a sticker pack.',
    ko: 'GPT가 그린 시트대로 Blender가 모델을 빚고, 투명 PNG나 스티커 팩으로 내보내는 3D 작업대예요'
  },
  color: { w: '#7488ff', on: '#06133a' },
  fit: {
    form: [{ en: 'Local app', ko: '로컬 앱' }],
    need: { en: 'Node, Blender, Claude Code or Codex', ko: 'Node, Blender, Claude Code·Codex' }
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
