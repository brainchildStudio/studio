import type { L } from './types.ts';

/* 첫 화면의 작업 배치. 대표 작업은 크게, 지난 작업은 뒤쪽 작은 줄로 (공방 선반과 같은 순서·같은 글) */
export const FEATURED = 'fettle';
/* Fettle로 모이거나 더 키우지 않는 작업(status: 'past'). 예전 판 링크는 그대로 열린다. 순서가 목록판 줄과 공방 선반 줄의 순서 */
export const PAST = ['kiln', 'wedge', 'pinch'];
/* 지난 작업 한 줄씩: state 는 줄 제목, note 는 설명, next 는 이어받은 작업(slug).
   목록판(.past), 공방 선반 카드, 작업 상세와 문서의 머리 안내가 같이 읽는다 */
export const PAST_NOTE: Record<string, { state: L; note: L; next?: string }> = {
  kiln: {
    state: { en: 'Gathered into Fettle', ko: 'Fettle로 모았어요' },
    note: { en: 'In repos and PRs, use Fettle. The old workbench still opens.', ko: '레포와 PR에서는 Fettle을 써요. 예전 작업대는 그대로 열려요.' },
    next: 'fettle'
  },
  wedge: {
    state: { en: 'Gathered into Fettle', ko: 'Fettle로 모았어요' },
    note: {
      en: 'Fettle carries on the design rules and checks. Template 0.2.0 stays public.',
      ko: '디자인 기준과 점검은 Fettle이 이어받았어요. 템플릿 0.2.0은 그대로 공개돼 있어요.'
    },
    next: 'fettle'
  },
  pinch: {
    state: { en: 'Kept for team stickers', ko: '팀 스티커용으로만 남겼어요' },
    note: {
      en: 'A local experiment I run on my Mac. I open it only when making team stickers.',
      ko: '내 맥에서 켜서 쓰는 실험 도구예요. 지금은 팀 스티커를 만들 때만 열어요.'
    }
  }
};
