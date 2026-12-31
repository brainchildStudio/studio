import type { L, Work } from '../content/types.ts';

export interface Resolved {
  src: string;
  crop: [x: number, y: number, w: number];
  w: number;
  h: number;
  name: L;
  cap: L;
  alt: L;
}

/* 보이는 자리의 가로세로 비율. work.css 의 .ph-shot 과 같다 */
export const RATIO = 13 / 11;

/* 폰 그림마다 같은 그림을 쓰는 단계를 찾아 이름, 원본 크기, 대체 글을 잇는다 */
export function phoneShots(work: Work): Resolved[] {
  return work.phone.map((p) => {
    for (const s of work.steps)
      for (const b of s.blocks) {
        const src = b.t === 'shot' ? b.src : b.t === 'live' ? b.poster : '';
        if (src !== p.src || (b.t !== 'shot' && b.t !== 'live')) continue;
        return { src, crop: p.crop, w: b.w, h: b.h, name: p.h ?? s.tab, cap: p.cap, alt: p.alt ?? (b.t === 'shot' ? b.alt : s.title) };
      }
    throw new Error('phone: 단계에 없는 그림 ' + p.src);
  });
}
