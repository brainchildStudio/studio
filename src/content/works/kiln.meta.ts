/* kiln 의 가벼운 항목. 상단 바, 작업 색, 문서 묶음이 쓴다. 나머지는 kiln.ts */
import type { WorkLite } from '../types.ts';

const meta: WorkLite = {
  id: 'kiln',
  slug: 'kiln',
  no: '02',
  status: 'live',
  name: { en: 'Kiln', ko: 'Kiln 킬른' },
  short: { en: 'Rule-based check of AI drafts against your style', ko: 'AI 시안을 내 스타일 규칙으로 점검해요' },
  line: {
    en: 'A workbench that checks AI drafts against your style by fixed rules, not by asking AI again, auto-fixes the safe ones, and sends the rest back to Claude or GPT.',
    ko: 'AI 시안을 AI가 아닌 정해진 규칙으로 내 스타일에 대조하고, 안전한 곳은 자동으로 고치고, 나머지는 Claude, GPT에게 되돌려 보내는 작업대예요'
  },
  color: { w: '#ff7a2f', on: '#1f0a02' },
  fit: {
    form: [{ en: 'Web app', ko: '웹 앱' }],
    need: { en: 'Browser only', ko: '브라우저만' },
    extra: { en: 'An Anthropic or OpenAI API key to hand work to AI', ko: 'AI에게 맡길 때 Anthropic 또는 OpenAI API 키' }
  },
  meta: { icon: '/works/kiln/icon.webp', og: '/works/kiln/og.jpg', fav32: '/works/kiln/fav-32.png' }
};

export default meta;
