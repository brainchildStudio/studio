/* harness 의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 harness.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'harness',
  slug: 'harness',
  no: '01',
  status: 'live',
  name: { en: 'AI Design Harness', ko: 'AI 디자인 하네스' },
  short: { en: 'A checker that holds AI to your design rules', ko: 'AI가 만든 화면을 규칙으로 잡아내는 검사기예요' },
  line: { en: 'One rule file builds the checker, the AI\'s instructions and the docs, and a hook hands violations back to the AI right after each edit.', ko: '규칙 파일 하나가 검사기와 AI 안내문과 문서를 만들고, 훅이 편집 직후 위반을 AI에게 되돌려 주는 하네스예요' },
  color: { w: '#62e8b0', on: '#04140c' },
  fit: {
    form: [{ en: 'Web app', ko: '웹 앱' }, { en: 'Project kit', ko: '프로젝트에 넣는 도구' }],
    need: { en: 'Browser only', ko: '브라우저만' },
    extra: { en: 'Node and Claude Code to add it to a project', ko: '프로젝트에 넣으면 Node, Claude Code' }
  },
  meta: {
    icon: '/works/harness/icon.webp',
    og: '/works/harness/og.jpg',
    fav32: '/works/harness/fav-32.png',
    fav16: '/works/harness/fav-16.png',
    fav32svg: '/works/harness/fav-32.svg',
    fav16svg: '/works/harness/fav-16.svg',
    touch: '/works/harness/touch-180.png'
  }
};

export default meta;
