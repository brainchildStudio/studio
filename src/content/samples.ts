/* 샘플. Claude 와 대화로 만든 화면. 항목 하나 = 큰 그림 + 이름 + 한 줄 + 깎아 온 과정. 새 샘플은 맨 앞에 더한다.
   화면은 public/samples/<id>/ 의 정적 페이지, 그림은 그 페이지를 직접 찍은 것(16:10) */
import type { Sample } from './types.ts';

export const SAMPLES: Sample[] = [
  {
    id: 'flower',
    href: '/samples/flower/',
    name: { en: 'Flower shop', ko: '꽃집' },
    line: { en: 'Tap a flower and it slips into a vase in a dark room.', ko: '꽃을 누르면 어두운 방의 꽃병에 한 송이씩 꽂혀요.' },
    note: { en: 'A made-up shop, built for practice. The page is in Korean.', ko: '연습으로 만든 가상의 꽃집' },
    ask: {
      en: 'A pitch-dark room with one light on the flowers, like an old still life.',
      ko: '깜깜한 방에서 꽃에만 조명 하나가 비치는, 오래된 정물화 같은 분위기였으면 좋겠어.'
    },
    shot: {
      src: '/samples/flower/shot.webp',
      small: '/samples/flower/shot-1280.webp',
      phone: '/samples/flower/shot-m.webp',
      alt: {
        en: 'Tulips, roses, gerberas and sunflowers in a glass vase, lit by a single lamp in a dark room',
        ko: '어두운 방, 조명 하나 아래 유리병에 꽂힌 튤립과 장미, 거베라, 해바라기'
      }
    },
    path: {
      line: {
        en: 'From the first screen, I asked for three drafts, one at a time. Draft B, now in its fourth version, is the one above.',
        ko: '처음 화면에서 출발해 시안 셋을 하나씩 따로 부탁했어요. 그중 B를 네 번째 판까지 다듬은 것이 위의 완성본이에요.'
      },
      steps: [
        {
          href: '/samples/flower/first/',
          src: '/samples/flower/first/shot.webp',
          name: { en: 'First screen', ko: '처음 화면' },
          line: { en: 'Made with Codex. This is where it started.', ko: 'Codex로 만든 첫 화면이에요. 여기서 출발했어요.' },
          alt: { en: 'Cream page with a large headline and a simple drawing of flowers', ko: '크림색 바탕에 큰 제목과 단순한 꽃 그림이 있는 화면' }
        },
        {
          href: '/samples/flower/a/',
          src: '/samples/flower/a/shot.webp',
          name: { en: 'Draft A', ko: '시안 A' },
          ask: { en: 'See-through petals with sunlight behind them, like an X-ray.', ko: '꽃잎이 햇빛에 비쳐 속이 들여다보이는, 엑스레이 사진 같은 투명한 꽃이었으면 좋겠어.' },
          alt: { en: 'Translucent flowers in a pale glass vase on white', ko: '흰 바탕의 옅은 유리병에 꽂힌, 속이 비치는 꽃' }
        },
        {
          href: '/samples/flower/c/',
          src: '/samples/flower/c/shot.webp',
          name: { en: 'Draft C', ko: '시안 C' },
          ask: { en: '3D flowers that look like you could really touch them.', ko: '진짜로 만져질 것 같은 3D 꽃이었으면 좋겠어.' },
          alt: { en: 'Matte 3D flowers in a round ceramic vase', ko: '둥근 도자기 꽃병에 꽂힌 매끈한 3D 꽃' }
        }
      ]
    }
  }
];
