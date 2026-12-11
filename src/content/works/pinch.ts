/* 핀치. 화면은 public/works/pinch/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';
import meta from './pinch.meta.ts';

const work: Work = {
  ...meta,
  about: [
    {
      en: 'A 3D bench for characters and clay icons. Pick one of 5 characters or 12 icons, set the angle and finish, and export a transparent PNG at 512, 1024 or 2048.',
      ko: '캐릭터와 클레이 아이콘을 위한 3D 작업대예요. 캐릭터 5개와 아이콘 12개 중에서 골라 각도와 재질을 맞추고 512, 1024, 2048 크기의 투명 PNG로 내보내요.'
    },
    {
      en: 'AI and Blender are at its center. A local bridge runs your own claude -p or codex exec with no API key, and a change asked in words is checked as action JSON before it is applied. New icons are written by AI and built by headless Blender, files saved to a Blender folder show up on screen, and one click sends the scene to Blender for a high-quality render.',
      ko: '핵심은 AI와 Blender예요. 로컬 브리지가 내 컴퓨터의 claude -p나 codex exec를 실행하고(API 키 없음), 말로 요청한 변경은 동작 JSON으로 검증한 뒤 적용해요. 새 아이콘은 AI가 쓰고 headless Blender가 만들며, Blender 폴더에 저장한 파일은 화면에 바로 반영돼요. 버튼 한 번으로 장면을 Blender에 보내 고품질 렌더도 할 수 있어요.'
    }
  ],
  features: [
    {
      title: { en: 'Change the scene in words', ko: '말로 장면 바꾸기' },
      body: {
        en: 'Describe the change and the bridge asks your own AI. The answer is validated as action JSON, then applied.',
        ko: '바꿀 내용을 말로 적으면 브리지가 내 AI에게 물어봐요. 답은 동작 JSON으로 검증한 뒤 적용해요.'
      }
    },
    {
      title: { en: 'New icons by AI', ko: 'AI로 새 아이콘' },
      body: {
        en: 'AI writes an icon definition and headless Blender builds a .glb. 1 to 3 candidates appear side by side, in clay or puffy style, and you pick one.',
        ko: 'AI가 아이콘 정의를 쓰면 headless Blender가 .glb로 만들어요. 후보 1~3개가 나란히 뜨고 스타일은 클레이나 풍선이에요. 하나를 고르면 돼요.'
      }
    },
    {
      title: { en: 'Self-review', ko: '자기 검토' },
      body: {
        en: 'Blender renders a front, 3/4 and side sheet. The agent looks at it and fixes flaws, up to 2 rounds.',
        ko: 'Blender가 정면, 3/4, 옆 시트를 그리면 에이전트가 보고 흠을 고쳐요. 최대 2회까지 해요.'
      }
    },
    {
      title: { en: 'Blender folder', ko: 'Blender 폴더' },
      body: {
        en: 'The bridge watches ~/Pinch/inbox. Saving a .glb or .blend there updates the screen. A .blend is converted by headless Blender with its animation and materials kept.',
        ko: '브리지가 ~/Pinch/inbox를 지켜봐요. .glb나 .blend를 저장하면 화면이 바뀌어요. .blend는 headless Blender가 애니메이션과 재질을 살려서 변환해요.'
      }
    },
    {
      title: { en: 'High-quality render', ko: '고품질 렌더' },
      body: {
        en: 'One click sends the scene to Blender Cycles (Metal GPU). Fast is 48 spp and final is 128 spp, about 10 seconds at 1024px, shown against the web PNG.',
        ko: '버튼 한 번으로 장면을 Blender Cycles(Metal GPU)로 보내요. 빠른 렌더는 48 spp, 최종은 128 spp이고, 1024px에서 약 10초 걸려요. 웹 PNG와 나란히 비교해 볼 수 있어요.'
      }
    },
    {
      title: { en: 'Angle, finish, export', ko: '각도, 재질, 내보내기' },
      body: {
        en: '5 angle presets with sliders, 4 character finishes, tint, 7 expressions and 9 poses. Export with a batch zip, undo and redo, and a version list that can restore the state before an AI edit.',
        ko: '각도 프리셋 5개와 슬라이더, 캐릭터 재질 4가지, 색 입히기, 표정 7개, 포즈 9개가 있어요. 일괄 zip 내보내기, 되돌리기와 다시 하기, AI 수정 전 상태로 복원하는 버전 목록도 있어요.'
      }
    }
  ],
  links: [
    {
      label: { en: 'Open site', ko: '사이트 열기' },
      url: 'https://pinch.brainchild.studio',
      main: true
    },
    {
      label: { en: 'Source', ko: '소스' },
      url: 'https://github.com/brainchildStudio/pinch'
    }
  ],
  linkNote: { en: 'The app runs with a local AI bridge. Blender features need Blender installed.', ko: '앱은 로컬 AI 브리지가 있어야 해요. Blender 기능은 Blender를 설치해야 해요' },
  detail: {
    jump: { en: 'See the screens ↓', ko: '화면 보기 ↓' },
    tryK: { en: 'Screens', ko: '화면' },
    tryH: { en: 'Five screens from the app', ko: '앱 화면 다섯 장' },
    shots: [
      '/works/pinch/01-menchi.webp',
      '/works/pinch/02-icons.webp',
      '/works/pinch/03-tint-face.webp',
      '/works/pinch/04-ai.webp',
      '/works/pinch/05-export-png.webp'
    ],
    shotAlt: {
      '/works/pinch/02-icons.webp': { en: 'Clay icons in the Pinch asset list', ko: '핀치 자산 목록의 클레이 아이콘' }
    }
  },
  focus: { '/works/pinch/04-ai.webp': 1, '/works/pinch/05-export-png.webp': 1 },
  quick: {
    line: 'git clone https://github.com/brainchildStudio/pinch.git\ncd pinch && pnpm install\npnpm dev',
    ask: {
      en: 'Read https://www.brainchild.studio/docs/works/pinch-install.md and set up Pinch on my computer. Tell me the address once the screen is up.',
      ko: 'https://www.brainchild.studio/docs/works/pinch-install.ko.md 문서를 읽고 Pinch를 내 컴퓨터에 세워 줘. 화면이 뜨면 주소를 알려 줘.'
    }
  },
  faq: [
    {
      q: { en: 'What do I need to run it?', ko: '돌리려면 무엇이 필요한가요?' },
      a: {
        en: 'Node. You get the repo and start it with `pnpm install` and `pnpm dev`. The AI panel needs `pnpm bridge` running and Claude Code or Codex on your computer. New icons and high-quality renders also need Blender.',
        ko: 'Node가 필요해요. 레포를 받아 `pnpm install`, `pnpm dev`로 켜요. AI 패널은 `pnpm bridge`를 켜 두고 컴퓨터에 Claude Code나 Codex가 있어야 해요. 새 아이콘과 고품질 렌더에는 Blender도 필요해요.'
      }
    },
    {
      q: { en: 'Do I need an API key?', ko: 'API 키가 필요한가요?' },
      a: {
        en: 'No. The bridge runs `claude -p` and `codex exec` from your own computer and does not use an API key.',
        ko: '필요 없어요. 브리지가 내 컴퓨터의 `claude -p`와 `codex exec`를 실행하고, API 키는 쓰지 않아요.'
      }
    },
    {
      q: { en: 'What does the bridge accept?', ko: '브리지는 무엇을 받아 주나요?' },
      a: {
        en: 'Only requests whose Host is `127.0.0.1:port` or `localhost:port` and whose Origin is localhost or 127.0.0.1. A POST must be `application/json` or `application/octet-stream`.',
        ko: 'Host가 `127.0.0.1:포트`나 `localhost:포트`이고 Origin이 localhost나 127.0.0.1인 요청만 받아요. POST는 `application/json`이나 `application/octet-stream`만 받아요.'
      }
    },
    {
      q: { en: 'Where do the files go?', ko: '만든 파일은 어디에 남나요?' },
      a: {
        en: 'Icons made by AI are saved in `public/models/generated/` of your own copy and are not committed to git. The bridge watches `~/Pinch/inbox`, and a .glb or .blend saved there updates the screen.',
        ko: 'AI로 만든 아이콘은 내 복사본의 `public/models/generated/`에 저장되고 git에는 올라가지 않아요. 브리지는 `~/Pinch/inbox`를 지켜보다가, 거기에 .glb나 .blend를 저장하면 화면을 바꿔요.'
      }
    },
    {
      q: { en: 'How long does a high-quality render take?', ko: '고품질 렌더는 얼마나 걸리나요?' },
      a: {
        en: 'One click sends the scene to Blender Cycles (Metal GPU). Fast is 48 spp and final is 128 spp, about 10 seconds at 1024px, shown beside the web PNG.',
        ko: '버튼 한 번으로 장면을 Blender Cycles(Metal GPU)로 보내요. 빠른 렌더는 48 spp, 최종은 128 spp이고, 1024px에서 약 10초예요. 웹 PNG와 나란히 비교해 볼 수 있어요.'
      }
    },
    {
      q: { en: 'Where is the code?', ko: '코드는 어디 있나요?' },
      a: {
        en: 'On GitHub at `brainchildStudio/pinch`, which the Source button above opens. It is MIT licensed, so you can keep using your own copy.',
        ko: 'GitHub의 `brainchildStudio/pinch`에 있고, 위쪽 「소스」 버튼으로 열려요. MIT 라이선스라서 받아 둔 복사본은 계속 쓸 수 있어요.'
      }
    }
  ],
  steps: [
    {
      tab: { en: 'Pick', ko: '고르기' },
      title: { en: 'Five characters, twelve icons', ko: '캐릭터 다섯, 아이콘 열둘' },
      body: { en: 'Choose a character or a clay icon from the list. It opens in a 3D view you can turn.', ko: '목록에서 캐릭터나 클레이 아이콘을 골라요. 돌려 볼 수 있는 3D 화면으로 열려요.' },
      blocks: [
        {
          t: 'shot',
          src: '/works/pinch/01-menchi.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Pinch bench with a character in the 3D view', ko: '캐릭터가 열린 핀치 작업대' }
        }
      ]
    },
    {
      tab: { en: 'Angle', ko: '각도와 재질' },
      title: { en: 'Set the angle, change the finish', ko: '각도 맞추고 재질 바꾸기' },
      body: {
        en: 'Front, 3/4, side, back, or top. Four finishes: original, clay, glossy, glass. Only the main color family changes, so the face stays as it is.',
        ko: '각도는 정면, 3/4, 옆, 뒤, 위예요. 재질은 원본, 클레이, 유광, 유리 넷이에요. 주 색 계열만 바뀌고 얼굴은 그대로예요.'
      },
      chips: [
        { en: '5 angles', ko: '각도 5개' },
        { en: '4 finishes', ko: '재질 4가지' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/pinch/03-tint-face.webp',
          w: 1440,
          h: 900,
          alt: { en: 'A character with a changed color and face', ko: '색과 표정을 바꾼 캐릭터' }
        }
      ]
    },
    {
      tab: { en: 'Ask AI', ko: 'AI에게 말로' },
      title: { en: 'Say it in words', ko: '말로 장면 바꾸기' },
      body: {
        en: 'A local bridge runs your own claude -p or codex exec, with no API key. Describe the change in words. It is checked as action JSON and then applied to the scene.',
        ko: '로컬 브리지가 내 컴퓨터의 claude -p나 codex exec를 실행해요. API 키는 필요 없어요. 바꿀 내용을 말로 적으면 동작 JSON으로 검증한 뒤 장면에 적용해요.'
      },
      blocks: [
        {
          t: 'copy',
          label: { en: 'Request to try', ko: '써 볼 요청문' },
          text: { en: 'Turn to the side, white background, export at 1024', ko: '옆으로 돌리고, 흰 배경, 1024로 내보내기' }
        },
        {
          t: 'shot',
          src: '/works/pinch/04-ai.webp',
          w: 1440,
          h: 900,
          alt: { en: 'AI tab in Pinch with Claude and Codex choices', ko: '핀치 AI 탭. Claude와 Codex 선택' }
        }
      ]
    },
    {
      tab: { en: 'New icon', ko: 'AI 아이콘' },
      title: { en: 'Ask AI for a new icon', ko: '새 아이콘을 AI에게 맡기기' },
      body: {
        en: 'Describe the icon. AI writes an icon definition and headless Blender builds a .glb. One to three candidates appear side by side, and you pick one. Blender then renders a front, 3/4 and side sheet, and the agent looks at it and fixes flaws, up to 2 rounds.',
        ko: '만들 아이콘을 말로 적어요. AI가 아이콘 정의를 쓰면 headless Blender가 .glb로 만들고, 후보 1~3개가 나란히 떠서 하나를 고르면 돼요. 이어서 Blender가 정면, 3/4, 옆 시트를 그리면 에이전트가 보고 흠을 고쳐요. 최대 2회까지 해요.'
      },
      chips: [
        { en: '1 to 3 candidates', ko: '후보 1~3개' },
        { en: 'Clay or puffy', ko: '클레이 또는 풍선' },
        { en: 'Self-review, 2 rounds', ko: '자기 검토 2회' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/pinch/02-icons.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Clay icons in the Pinch asset list', ko: '핀치 자산 목록의 클레이 아이콘' }
        }
      ]
    },
    {
      tab: { en: 'Blender', ko: 'Blender 연결' },
      title: { en: 'Connect Blender', ko: 'Blender와 잇기' },
      body: {
        en: 'Save a .glb or .blend into the Blender folder and the screen updates. A .blend is converted by headless Blender, with its animation and materials kept. For a high-quality render, one click sends the current scene to Blender Cycles (Metal GPU). Fast is 48 spp and final is 128 spp, about 10 seconds at 1024px, shown against the web PNG.',
        ko: 'Blender 폴더에 .glb나 .blend를 저장하면 화면이 바뀌어요. .blend는 headless Blender가 애니메이션과 재질을 살려서 변환해요. 고품질 렌더는 버튼 한 번으로 현재 장면을 Blender Cycles(Metal GPU)로 보내요. 빠른 렌더는 48 spp, 최종은 128 spp이고, 1024px에서 약 10초 걸려요. 웹 PNG와 나란히 비교할 수 있어요.'
      },
      chips: [
        { en: 'Blender folder', ko: 'Blender 폴더' },
        { en: 'High-quality render', ko: '고품질 렌더' }
      ],
      blocks: [
        {
          t: 'copy',
          label: { en: 'Blender folder to watch', ko: '지켜보는 Blender 폴더' },
          text: { en: '~/Pinch/inbox', ko: '~/Pinch/inbox' },
          mono: true
        },
        {
          t: 'shot',
          src: '/works/pinch/06-blender-folder.webp',
          w: 1440,
          h: 900,
          alt: { en: 'A model saved from Blender, shown in Pinch with the Blender folder watching', ko: 'Blender에서 저장한 모델이 핀치에 뜬 화면. 왼쪽 아래 Blender 폴더 연결' }
        },
        {
          t: 'shot',
          src: '/works/pinch/07-hq-render.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Web PNG next to the Blender Cycles render, 9.6 s on Metal GPU', ko: '웹 PNG와 Blender Cycles 고품질 렌더 비교. Metal GPU 9.6초' }
        }
      ]
    },
    {
      tab: { en: 'Export', ko: '내보내기' },
      title: { en: 'A clean transparent PNG', ko: '투명 PNG로 받기' },
      body: { en: 'Pick 512, 1024, or 2048 and export. Several angles at once come out as one zip.', ko: '512, 1024, 2048 중에 골라 내보내요. 여러 각도는 zip 한 묶음으로 나와요.' },
      blocks: [
        {
          t: 'shot',
          src: '/works/pinch/05-export-png.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Export panel with size choices and a saved file notice', ko: '크기 선택과 저장 알림이 보이는 내보내기 패널' }
        },
        {
          t: 'status',
          kind: 'live',
          text: { en: 'The landing page is public. The app runs with a local AI bridge.', ko: '소개 페이지는 공개돼 있어요. 앱은 로컬 AI 브리지가 있어야 해요' }
        }
      ]
    }
  ],
  log: [
    {
      d: '2026-12-04',
      en: 'First version: asset list, 3D view, transparent PNG, AI bridge',
      ko: '첫 판을 만들었어요. 자산 목록, 3D 보기, 투명 PNG, AI 브리지가 들어 있어요',
      img: '/works/pinch/01-menchi.webp'
    },
    { d: '2026-12-05', en: 'Quality checks for AI icons, and delete', ko: 'AI 아이콘 품질 점검과 삭제를 더했어요', img: '/works/pinch/04-ai.webp' },
    { d: '2026-12-05', en: 'Undo, batch zip export, material finishes, animation', ko: '되돌리기, 일괄 zip, 재질 결, 애니메이션을 더했어요' },
    { d: '2026-12-05', en: 'Joined Kiln as its 3D bench', ko: '킬른의 3D 작업대로 합류했어요' },
    { d: '2026-12-06', en: 'Out of Kiln again, named Pinch', ko: '킬른에서 다시 나와 이름을 핀치로 정했어요' },
    { d: '2026-12-06', en: 'Kiln-style layout in blue', ko: '킬른 구조에 블루 톤을 입혔어요' },
    { d: '2026-12-06', en: 'Watches a Blender folder and converts .blend files', ko: 'Blender 폴더를 지켜보고 .blend를 변환하게 했어요' },
    { d: '2026-12-06', en: 'High-quality render through Blender', ko: 'Blender로 고품질 렌더를 더했어요' },
    { d: '2026-12-06', en: 'Puffy icons and AI self-review', ko: '풍선 결 아이콘과 AI 자기 검토를 더했어요', img: '/works/pinch/02-icons.webp' },
    { d: '2026-12-07', en: 'Landing page public at pinch.brainchild.studio', ko: '소개 페이지를 공개했어요 (pinch.brainchild.studio)' }
  ]
};

export default work;
