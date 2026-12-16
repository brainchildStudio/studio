/* fettle 의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 fettle.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'fettle',
  slug: 'fettle',
  no: '01',
  status: 'live',
  name: { en: 'Fettle', ko: 'Fettle' },
  short: { en: 'Trims off-token values from AI-built screens', ko: 'AI가 짠 화면에서 토큰 밖 값을 다듬어요' },
  line: { en: 'Right after Claude saves a file, a hook checks it against that project\'s tokens and hands violations back, so Claude fixes them itself.', ko: 'Claude가 파일을 저장하면 훅이 그 프로젝트의 토큰 기준으로 바로 검사하고, 위반을 돌려받은 Claude가 스스로 고쳐요' },
  color: { w: '#62e8b0', on: '#04140c' },
  fit: {
    form: [{ en: 'Web app', ko: '웹 앱' }, { en: 'Project kit', ko: '프로젝트에 넣는 도구' }],
    need: { en: 'Browser only', ko: '브라우저만' },
    extra: { en: 'Node and Claude Code to add it to a project', ko: '프로젝트에 넣으면 Node, Claude Code' }
  },
  meta: {
    icon: '/works/fettle/icon.svg',
    iconDark: '/works/fettle/icon-dark.svg',
    og: '/works/fettle/og.jpg',
    fav32: '/works/fettle/fav-32.png',
    fav16: '/works/fettle/fav-16.png',
    fav32svg: '/works/fettle/fav-32.svg',
    fav16svg: '/works/fettle/fav-16.svg',
    touch: '/works/fettle/touch-180.png'
  }
};

export default meta;
