/* 화면별 제목과 설명. 빌드 때 프리렌더(scripts/site.ts)와 브라우저의 head 맞춤(src/lib/page.ts)이 같이 읽는다 */
import type { L } from './types.ts';

export const HOME_DESC: L = {
  en: 'An AI work studio. Skip the pitch, try the work.',
  ko: 'AI 작업 스튜디오예요. 설명보다 먼저 직접 써 보는 곳이에요.'
};
export const LOG_META = {
  title: { en: 'Work log', ko: '작업 로그' },
  desc: { en: 'One line each time a work changes. Newest on top.', ko: '작업이 바뀔 때마다 한 줄씩 남겨요. 최신 기록이 맨 위에 있어요.' }
} satisfies Record<string, L>;
export const ABOUT_META = {
  title: { en: 'About', ko: '소개' },
  desc: { en: 'BrainChild. Design tools, made with AI.', ko: 'BrainChild는 AI와 함께 디자인 도구를 만드는 스튜디오예요.' }
} satisfies Record<string, L>;
export const SAMPLES_META = {
  title: { en: 'Samples', ko: '샘플' },
  desc: { en: 'Web pages made by talking with Claude. Open one and try it.', ko: 'Claude와 대화하며 만든 웹 화면을 모았어요. 눌러서 직접 만져 보세요.' }
} satisfies Record<string, L>;
export const ATELIER_META = {
  title: { en: 'Atelier', ko: '공방' },
  desc: {
    en: 'One lap of a two-floor studio: tools downstairs, apps upstairs. Each has its own spot.',
    ko: '1층의 도구부터 2층의 앱까지, 공방을 한 바퀴 돌아봐요. 도구와 앱마다 자기 자리가 있어요.'
  }
} satisfies Record<string, L>;
export const DOCS_META = {
  title: { en: 'Docs', ko: '문서' },
  desc: {
    en: 'Overview, install and use pages for every work, plus tools, skills and recipes. Every page is plain Markdown.',
    ko: '작업별 개요, 설치, 쓰는 법과 도구, 스킬, 레시피를 담았어요. 문서마다 마크다운 원본을 볼 수 있어요.'
  }
} satisfies Record<string, L>;
export const NOT_FOUND_META = {
  title: { en: 'Page not found', ko: '없는 주소' },
  desc: { en: 'This address does not exist on BrainChild Studio.', ko: 'BrainChild Studio에 없는 주소예요.' }
} satisfies Record<string, L>;
