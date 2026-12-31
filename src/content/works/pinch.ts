/* 핀치. 화면은 public/works/pinch/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';
import meta from './pinch.meta.ts';

const work: Work = {
  ...meta,
  about: [
    {
      en: 'A 3D bench for characters and clay icons. Pick one of 5 characters or 74 icons, set the angle and finish, and export a transparent PNG at 512, 1024 or 2048.',
      ko: '캐릭터와 클레이 아이콘을 위한 3D 작업대예요. 캐릭터 5개와 아이콘 74개 중에서 골라 각도와 재질을 맞추고 512, 1024, 2048 크기의 투명 PNG로 내보내요.'
    },
    {
      en: 'AI and Blender are at its center. Describe what you want and GPT draws a reference sheet. Blender then models it from the sheet, each round compares the model with the sheet, and you confirm it as a new asset. A local bridge runs your own claude -p or codex exec with no API key, and a change asked in words is checked as action JSON before it is applied. Files saved to a Blender folder show up on screen, and one click sends the scene to Blender for a high-quality render.',
      ko: '핵심은 AI와 Blender예요. 만들 것을 말로 적으면 GPT가 기준 그림 시트를 그리고, Blender가 그 시트를 보고 모델을 빚어요. 회차마다 모델을 시트와 비교해 고치고, 확인하면 새 자산으로 더해요. 로컬 브리지가 내 컴퓨터의 claude -p나 codex exec를 실행하고(API 키 없음), 말로 요청한 변경은 동작 JSON으로 검증한 뒤 적용해요. Blender 폴더에 저장한 파일은 화면에 바로 반영되고, 버튼 한 번으로 장면을 Blender에 보내 고품질 렌더도 할 수 있어요.'
    },
    {
      en: 'Character pack mode turns one character into a sticker pack. Pick a character, refine it with words, choose emotions, and Blender renders a 4-frame sticker for each one. The pack downloads as one zip.',
      ko: '캐릭터 팩 모드는 캐릭터 하나를 스티커 팩으로 만들어요. 캐릭터를 고르고 말로 고친 뒤 감정을 고르면, Blender가 감정마다 4프레임 스티커를 뽑아요. 팩은 zip 한 묶음으로 받아요.'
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
      title: { en: 'Sheet-first modeling', ko: '시트 먼저 모델링' },
      body: {
        en: 'GPT draws a reference sheet: front, 3/4 and side for an icon, five directions for a character. Blender builds the model from it, and each round scores the model against the sheet, up to 3 rounds. For icons it looks at silhouette, color regions, proportions, holes and detail.',
        ko: 'GPT가 기준 시트를 그려요. 아이콘은 정면, 3/4, 옆이고 캐릭터는 다섯 방향이에요. Blender가 시트대로 모델을 만들고, 회차마다 시트와 비교해 점수를 내요. 최대 3회까지 해요. 아이콘은 실루엣, 색 영역, 비율, 구멍, 세부를 봐요.'
      }
    },
    {
      title: { en: 'Character pack', ko: '캐릭터 팩' },
      body: {
        en: 'Switch between the bench and character pack. Five steps take one character to a sticker pack: character, refine together, emotions, stickers, pack.',
        ko: '작업대와 캐릭터 팩을 오갈 수 있어요. 캐릭터, 같이 고치기, 감정, 스티커, 팩 다섯 단계로 캐릭터 하나를 스티커 팩으로 만들어요.'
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
  phone: [
    { src: '/works/pinch/01-menchi.webp', crop: [322, 150, 680], cap: { en: 'A character on the bench', ko: '캐릭터가 열린 작업대' } },
    { src: '/works/pinch/03-tint-face.webp', crop: [322, 150, 680], cap: { en: 'New color, new face', ko: '색과 표정을 바꾼 캐릭터' } },
    { src: '/works/pinch/08-sheet.webp', crop: [800, 230, 640], cap: { en: 'Pick one of two sheets', ko: '시트 후보 두 장' } },
    { src: '/works/pinch/09-rounds.webp', crop: [770, 90, 670], cap: { en: 'Sheet vs model score', ko: '시트와 모델 비교, 점수' } },
    { src: '/works/pinch/07-hq-render.webp', crop: [240, 100, 940], cap: { en: 'Web PNG and final render', ko: '웹 PNG와 고품질 렌더' } },
    { src: '/works/pinch/05-export-png.webp', crop: [950, 415, 490], cap: { en: 'Pick a size for the PNG', ko: '크기를 골라 PNG 저장' } }
  ],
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
        en: 'macOS and Node. You get the repo and start it with `pnpm install` and `pnpm dev`. The AI panel needs `pnpm bridge` running and Claude Code or Codex on your computer. Drawing sheets needs Codex, and modeling and high-quality renders need Blender. Character pack stickers also need ffmpeg, img2webp and cwebp.',
        ko: 'macOS와 Node가 필요해요. 레포를 받아 `pnpm install`, `pnpm dev`로 켜요. AI 패널은 `pnpm bridge`를 켜 두고 컴퓨터에 Claude Code나 Codex가 있어야 해요. 시트를 그리려면 Codex, 모델링과 고품질 렌더에는 Blender가 필요해요. 캐릭터 팩 스티커에는 ffmpeg, img2webp, cwebp도 필요해요.'
      }
    },
    {
      q: { en: 'Do I need an API key?', ko: 'API 키가 필요한가요?' },
      a: {
        en: 'No. The bridge runs `claude -p` and `codex exec` from your own computer and does not use an API key. Sheets are drawn by `codex exec`, so each sheet uses your ChatGPT plan limit.',
        ko: '필요 없어요. 브리지가 내 컴퓨터의 `claude -p`와 `codex exec`를 실행하고, API 키는 쓰지 않아요. 시트는 `codex exec`로 그려서, 그림 한 장마다 ChatGPT 요금제 한도를 써요.'
      }
    },
    {
      q: { en: 'What does the bridge accept?', ko: '브리지는 무엇을 받아 주나요?' },
      a: {
        en: 'Only requests whose Host is `127.0.0.1:port` or `localhost:port` and whose Origin is the app address, `http://localhost:5173` or `http://127.0.0.1:5173`. A POST must be `application/json` or `application/octet-stream`. The bridge makes a random token each time it starts and every request must send it. Only the `pnpm dev` server hands the token to the app page, so open the screen through it.',
        ko: 'Host가 `127.0.0.1:포트`나 `localhost:포트`이고 Origin이 앱 주소(`http://localhost:5173`, `http://127.0.0.1:5173`)인 요청만 받아요. POST는 `application/json`이나 `application/octet-stream`만 받아요. 브리지는 켤 때마다 무작위 토큰을 만들고, 모든 요청이 그 토큰을 보내야 해요. 토큰은 `pnpm dev` 서버만 앱 화면에 건네서, 화면은 그 서버로 열어야 해요.'
      }
    },
    {
      q: { en: 'Is the Blender script AI writes safe to run?', ko: 'AI가 쓴 Blender 스크립트를 그냥 돌려도 되나요?' },
      a: {
        en: 'It is checked first, and only bpy, bmesh, math and mathutils imports are allowed. Then it runs inside macOS `sandbox-exec`: no network, writes only to that run\'s work folder and the temp folders, and no reading of your home folder except the Pinch scripts, the Fettle folder and Blender\'s own settings. Files outside your home folder can still be read. The sandbox profile starts from allow-default, so only `open`, `osascript` and `launchctl` are blocked from running, and a stricter deny-default one is only designed so far. It covers the AI\'s Blender scripts on macOS only.',
        ko: '먼저 스크립트를 검사해서 bpy, bmesh, math, mathutils만 불러올 수 있게 해요. 그다음 macOS `sandbox-exec` 안에서 돌려요. 네트워크는 막고, 쓰기는 그 회차의 작업 폴더와 임시 폴더만 되고, 홈 폴더는 Pinch 스크립트, Fettle 폴더, Blender 설정 폴더만 빼고 읽지 못해요. 홈 밖의 파일은 읽을 수 있어요. 샌드박스 설정은 allow-default에서 시작해서, `open`, `osascript`, `launchctl` 실행만 막아 두었고, 더 엄격한 deny-default는 설계만 해 두었어요. AI가 쓴 Blender 스크립트에만, macOS에서만 적용돼요.'
      }
    },
    {
      q: { en: 'Where do the files go?', ko: '만든 파일은 어디에 남나요?' },
      a: {
        en: 'In your own copy, and none of it is committed to git. Sheets are saved in `public/models/generated/sheets/`. Run records stay in `.bridge/runs/`, outside `public/`, and only checked images and .glb files are copied to `public/models/generated/runs/`. Character packs are kept in this browser. The bridge also watches `~/Pinch/inbox`, and a .glb or .blend saved there updates the screen.',
        ko: '모두 내 복사본에 남고 git에는 올라가지 않아요. 시트는 `public/models/generated/sheets/`에 저장돼요. 작업 기록은 `public/` 밖 `.bridge/runs/`에 두고, 검사를 마친 그림과 .glb만 `public/models/generated/runs/`로 복사해요. 캐릭터 팩은 이 브라우저에 저장돼요. 브리지는 `~/Pinch/inbox`도 지켜보다가, 거기에 .glb나 .blend를 저장하면 화면을 바꿔요.'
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
      title: { en: 'Five characters, 74 icons', ko: '캐릭터 5개, 아이콘 74개' },
      body: {
        en: 'Choose a character or an icon from the list. Icons come as 12 base ones plus UI, money, game and home sets. It opens in a 3D view you can turn.',
        ko: '목록에서 캐릭터나 아이콘을 골라요. 아이콘은 기본 12개에 UI, 돈, 게임, 살림 세트가 있어요. 돌려 볼 수 있는 3D 화면으로 열려요.'
      },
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
      tab: { en: 'New model', ko: '새 모델' },
      title: { en: 'Draw a sheet, then model it', ko: '시트를 그리고 모델 만들기' },
      body: {
        en: 'Choose icon or character and describe it. GPT draws 2 candidate sheets, and you pick one, draw again, or upload your own picture. An agent, Claude or Codex, then builds the model in Blender from the sheet. Each round renders the same views and shows sheet, model and overlap side by side with scores, and the agent fixes what is off. It stops after 3 rounds or when the criteria are met. Then you finish to add it as an asset, run one more round, or fix it with a note.',
        ko: '아이콘인지 캐릭터인지 고르고 만들 것을 말로 적어요. GPT가 시트 후보 2장을 그리면 하나를 고르고, 다시 그리거나 내 그림을 올릴 수도 있어요. 이어서 에이전트(Claude 또는 Codex)가 시트를 보고 Blender로 모델을 만들어요. 회차마다 시트와 같은 시점으로 그려 시트, 모델, 겹침을 점수와 함께 나란히 보여 주고, 에이전트가 어긋난 곳을 고쳐요. 최대 3회 돌거나 기준을 넘으면 멈추고, 그다음에 「완성(자산 추가)」, 「한 번 더」, 메모 붙여 고치기 중에 골라요.'
      },
      note: {
        en: 'The helper tool for making from a shape definition is still there. AI writes an icon definition and headless Blender builds 1 to 3 candidates, in clay or puffy style, with self-review up to 2 rounds.',
        ko: '보조 도구로 도형 정의에서 바로 만들기도 그대로 있어요. AI가 아이콘 정의를 쓰면 headless Blender가 클레이나 풍선 결로 후보 1~3개를 만들고, 최대 2회까지 자기 검토를 해요.'
      },
      chips: [
        { en: 'Sheet first', ko: '시트 먼저' },
        { en: 'Up to 3 rounds', ko: '최대 3회' },
        { en: 'Claude or Codex', ko: 'Claude 또는 Codex' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/pinch/08-sheet.webp',
          w: 1440,
          h: 1000,
          alt: { en: 'Two candidate sheets of a gift box, with draw again and use this sheet buttons', ko: '선물 상자 시트 후보 두 장. 다시 그리기와 이 시트로 버튼' }
        },
        {
          t: 'shot',
          src: '/works/pinch/09-rounds.webp',
          w: 1440,
          h: 1000,
          alt: { en: 'Round boards with sheet, model and overlap side by side, and scores for front, 3/4 and side', ko: '시트, 모델, 겹침을 나란히 놓은 회차 비교판과 정면, 3/4, 옆 점수' }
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
        }
      ]
    },
    {
      tab: { en: 'Pack', ko: '캐릭터 팩' },
      title: { en: 'One character, one sticker pack', ko: '캐릭터 하나로 스티커 팩 만들기' },
      body: {
        en: 'Switch to character pack and a character gets one pack. Make the character from a picture, pick it from the library, or import a .glb. Refine it with words and adopt a version, load an emotion list file, then Blender renders a transparent animated sticker for each emotion. Try 3 first and render the rest if they look right. The pack comes as one zip.',
        ko: '캐릭터 팩으로 바꾸면 캐릭터 하나에 팩 하나가 생겨요. 캐릭터는 그림 한 장으로 만들거나, 보관함에서 고르거나, glb 파일로 가져와요. 말로 고쳐 버전 하나를 채택하고 감정 목록 파일을 불러오면, Blender가 감정마다 투명 배경의 움직이는 스티커를 뽑아요. 먼저 3종을 뽑아 보고 괜찮으면 나머지를 뽑아요. 팩은 zip 한 묶음으로 받아요.'
      },
      note: {
        en: 'Each sticker is 320px square with 4 frames, 150KB or less. Rendering needs Blender, ffmpeg, img2webp and cwebp.',
        ko: '스티커는 가로세로 320px, 4프레임, 150KB 이하예요. 뽑으려면 Blender, ffmpeg, img2webp, cwebp가 필요해요.'
      },
      chips: [
        { en: '5 steps', ko: '5단계' },
        { en: 'Animated sticker', ko: '움직이는 스티커' },
        { en: 'Zip download', ko: 'zip 받기' }
      ],
      blocks: [
        {
          t: 'rules',
          label: { en: 'Five steps', ko: '다섯 단계' },
          items: [
            ['1', { en: 'Character: picture, library or .glb', ko: '캐릭터: 그림, 보관함, glb 파일' }],
            ['2', { en: 'Refine together: words, versions, adopt one', ko: '같이 고치기: 말로 고치고 버전 채택' }],
            ['3', { en: 'Emotions: pick from the preset, adjust pose and face', ko: '감정: 프리셋에서 고르고 자세와 표정 조정' }],
            ['4', { en: 'Stickers: 3 first, then the rest, redo any cell', ko: '스티커: 3종 먼저, 나머지, 칸마다 다시 뽑기' }],
            ['5', { en: 'Pack: spec check, then zip', ko: '팩: 규격 점검 뒤 zip 받기' }]
          ]
        },
        {
          t: 'copy',
          label: { en: 'Folder for emotion preset files', ko: '감정 프리셋 파일 폴더' },
          text: { en: '~/Pinch/presets', ko: '~/Pinch/presets' },
          mono: true
        },
        {
          t: 'status',
          kind: 'past',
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
    { d: '2026-12-07', en: 'Landing page public at pinch.brainchild.studio', ko: '소개 페이지를 공개했어요 (pinch.brainchild.studio)' },
    { d: '2026-12-08', en: 'MIT license, and the bridge now checks Host, Origin and content type', ko: 'MIT 라이선스를 달았고, 브리지에 Host, Origin, 콘텐츠 타입 검문을 더했어요' },
    {
      d: '2026-12-11',
      en: 'Sheet-first flow: GPT draws a sheet and Blender models from it in scored rounds',
      ko: '시트 먼저 흐름을 더했어요. GPT가 시트를 그리면 Blender가 그 시트대로 모델을 만들고, 회차마다 점수를 내요',
      img: '/works/pinch/09-rounds.webp'
    },
    { d: '2026-12-11', en: 'Shape tools for Blender rounds, and 62 set icons', ko: 'Blender 회차용 도형 도구와 세트 아이콘 62개를 더했어요' },
    { d: '2026-12-11', en: 'Round scores for color regions, proportions and holes', ko: '회차 점수에 색 영역, 비율, 구멍을 더했어요' },
    { d: '2026-12-15', en: 'A detail score for body wall, corner roundness and handle thickness', ko: '몸통 벽, 모서리 둥글기, 손잡이 굵기를 재는 세부 점수를 더했어요' },
    {
      d: '2026-12-15',
      en: 'Safer bridge: app Origin and a random token only, checked run records, sandboxed Blender scripts',
      ko: '브리지를 더 안전하게 고쳤어요. 앱 Origin과 무작위 토큰만 믿고, 작업 기록을 검증하고, Blender 스크립트는 샌드박스에서 돌려요'
    },
    {
      d: '2026-12-15',
      en: 'Character pack mode: switch from the bench, five steps, and a sticker render through the bridge',
      ko: '캐릭터 팩 모드를 더했어요. 작업대에서 바꿔 쓰고, 다섯 단계로 감정마다 스티커를 뽑아요'
    }
  ]
};

export default work;
