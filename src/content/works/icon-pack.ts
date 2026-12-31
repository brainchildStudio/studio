/* 아이콘 프롬프트 팩. 화면은 public/works/icon-pack/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';
import meta from './icon-pack.meta.ts';

const work: Work = {
  ...meta,
  about: [
    {
      en: 'A prompt pack for people who want to make their own 3D icons in the same look as ours, without a design tool. It runs in a browser: pick a look, type what to make, take the reference image and the prompt, then paste both into a new ChatGPT chat. There is no server, API or login.',
      ko: '디자인 도구 없이 우리 3D 아이콘과 같은 결의 아이콘을 직접 만들고 싶은 사람을 위한 프롬프트 팩이에요. 브라우저에서 돌아가요. 결을 고르고, 만들 것을 입력하고, 기준 그림과 프롬프트를 받아 ChatGPT 새 대화에 붙여 넣으면 돼요. 서버도 API도 로그인도 없어요.'
    },
    {
      en: 'The look is held by a few reference pictures and a fixed prompt. In our tests a bicycle and an alarm clock in felt, and a laptop and a potted plant in clay, came out in the same look without changing the prompt. The tests used the same GPT image model as ChatGPT. Gemini has not been tested.',
      ko: '결은 기준 그림 몇 장과 고정 프롬프트로 맞춰요. 시험에서는 펠트로 자전거와 알람 시계, 클레이로 노트북과 화분을 만들었고, 프롬프트를 고치지 않고도 같은 결로 나왔어요. 시험은 ChatGPT와 같은 GPT 그림 모델로 했고, Gemini는 시험하지 않았어요.'
    }
  ],
  features: [
    {
      title: { en: 'Two looks', ko: '결 두 가지' },
      body: {
        en: 'Felt is a fuzzy plush texture in honey, cream and coral. Clay is a matte clay texture in cobalt and ivory.',
        ko: '펠트는 꿀빛, 크림, 코랄의 보송한 털 질감이에요. 클레이는 코발트와 아이보리의 무광 점토 질감이에요.'
      }
    },
    {
      title: { en: 'One word is enough', ko: '한 단어면 충분' },
      body: {
        en: 'Type only what to make, such as a bicycle. The word goes into the fixed prompt.',
        ko: '자전거처럼 만들 것만 입력해요. 입력한 단어가 고정 프롬프트 안에 들어가요.'
      }
    },
    {
      title: { en: 'Reference image', ko: '기준 그림' },
      body: {
        en: 'A 2x2 picture of four icons in the chosen look, to download and attach to ChatGPT.',
        ko: '고른 결의 아이콘 네 개를 2×2로 모은 그림이에요. 받아서 ChatGPT에 첨부해요.'
      }
    },
    {
      title: { en: 'Copy the prompt', ko: '프롬프트 복사' },
      body: {
        en: 'One button copies the prompt with your word in it. The English original can be read before copying.',
        ko: '버튼 하나로 입력한 단어가 들어간 프롬프트를 복사해요. 복사 전에 영어 원문을 펼쳐 볼 수 있어요.'
      }
    },
    {
      title: { en: 'Example results', ko: '예시 결과' },
      body: {
        en: 'Two results made with each look, shown under the steps so you know what to expect.',
        ko: '결마다 이 프롬프트로 만든 결과 두 장을 아래에 보여 줘서, 어떤 그림이 나올지 미리 볼 수 있어요.'
      }
    },
    {
      title: { en: 'Browser only', ko: '브라우저만' },
      body: {
        en: 'No server, API or login. Only the icon itself is made in ChatGPT.',
        ko: '서버, API, 로그인이 없어요. 아이콘을 만드는 일만 ChatGPT에서 해요.'
      }
    }
  ],
  links: [
    {
      label: { en: 'Open the pack', ko: '팩 열기' },
      url: 'https://icons.brainchild.studio',
      main: true
    }
  ],
  detail: {},
  phone: [
    { src: '/works/icon-pack/examples.webp', crop: [700, 290, 560], cap: { en: 'A laptop in clay', ko: '클레이 결로 만든 노트북' }, h: { en: 'Example', ko: '예시 결과' } },
    { src: '/works/icon-pack/choose.webp', crop: [190, 60, 640], cap: { en: 'Felt or clay', ko: '펠트와 클레이' } },
    { src: '/works/icon-pack/clay.webp', crop: [190, 205, 640], cap: { en: 'One word is enough', ko: '한 단어 입력' } },
    { src: '/works/icon-pack/copied.webp', crop: [690, 180, 600], cap: { en: 'The English prompt', ko: '복사한 영어 프롬프트' } }
  ],
  quick: {
    line: 'https://icons.brainchild.studio',
    ask: {
      en: 'Read https://www.brainchild.studio/docs/works/icon-pack-use.md and walk me through making a 3D icon in the felt look with ChatGPT, one step at a time.',
      ko: 'https://www.brainchild.studio/docs/works/icon-pack-use.ko.md 문서를 읽고 ChatGPT로 펠트 결의 3D 아이콘을 만드는 순서를 한 단계씩 같이 해 줘.'
    }
  },
  faq: [
    {
      q: { en: 'Do I have to sign up or install anything?', ko: '가입하거나 설치할 게 있나요?' },
      a: {
        en: 'The pack opens in a browser as it is, with no server, API or login. Making the icon happens in ChatGPT, so that part needs your own ChatGPT account.',
        ko: '이 팩은 브라우저에서 바로 열리고, 서버도 API도 로그인도 없어요. 아이콘을 만드는 일은 ChatGPT에서 하니까 그 부분에는 내 ChatGPT 계정이 필요해요.'
      }
    },
    {
      q: { en: 'Will every icon come out in the same look?', ko: '만드는 아이콘마다 같은 결로 나오나요?' },
      a: {
        en: 'In our tests, four pictures (a bicycle and an alarm clock in felt, a laptop and a potted plant in clay) came out in the same look without changing the prompt. Four pictures is all that was tested, so there is no promise for every object. The tests used the same GPT image model as ChatGPT. Gemini has not been tested.',
        ko: '시험에서는 네 장(펠트로 자전거와 알람 시계, 클레이로 노트북과 화분)이 프롬프트를 고치지 않고도 같은 결로 나왔어요. 시험한 것은 이 네 장뿐이라 모든 물건에서 그렇다고 약속하지는 않아요. 시험은 ChatGPT와 같은 GPT 그림 모델로 했고, Gemini는 시험하지 않았어요.'
      }
    },
    {
      q: { en: 'Where does the word I type go?', ko: '입력한 단어는 어디로 가나요?' },
      a: {
        en: 'The page only puts it into the prompt inside your browser. It goes to ChatGPT only when you paste the prompt there yourself.',
        ko: '이 페이지는 브라우저 안에서 프롬프트에 끼워 넣기만 해요. 직접 ChatGPT에 붙여 넣을 때만 그쪽으로 가요.'
      }
    },
    {
      q: { en: 'Do I have to write in English?', ko: '영어로 써야 하나요?' },
      a: {
        en: 'No. One word is enough, and the input example is a bicycle. The prompt text itself is in English, and your word goes into the Subject line.',
        ko: '아니에요. 한 단어면 충분하고, 입력칸의 예시도 자전거예요. 프롬프트 본문은 영어 원문이고, 입력한 단어는 그 안의 Subject 줄에 들어가요.'
      }
    },
    {
      q: { en: 'Are there other looks?', ko: '다른 결도 있나요?' },
      a: {
        en: 'Two for now, felt and clay. Each has its own reference image and its own prompt.',
        ko: '지금은 펠트와 클레이 두 가지예요. 결마다 기준 그림과 프롬프트가 따로 있어요.'
      }
    }
  ],
  steps: [
    {
      tab: { en: 'Pick a look', ko: '결 고르기' },
      title: { en: 'Choose felt or clay', ko: '펠트와 클레이 중에 고르기' },
      body: {
        en: 'Each look card shows six of our icons. Felt is a fuzzy plush texture in honey, cream and coral. Clay is a matte clay texture in cobalt and ivory. The reference image, the prompt and the page color change with the look.',
        ko: '결 카드마다 우리 아이콘 여섯 개가 보여요. 펠트는 꿀빛, 크림, 코랄의 보송한 털 질감이고, 클레이는 코발트와 아이보리의 무광 점토 질감이에요. 고른 결에 따라 기준 그림과 프롬프트, 페이지 색이 바뀌어요.'
      },
      chips: [
        { en: 'Felt', ko: '펠트' },
        { en: 'Clay', ko: '클레이' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/icon-pack/choose.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Icon Prompt Pack with the felt look selected', ko: '펠트 결을 고른 아이콘 프롬프트 팩 첫 화면' }
        }
      ]
    },
    {
      tab: { en: 'What to make', ko: '만들 것' },
      title: { en: 'Type one word', ko: '한 단어 입력' },
      body: {
        en: 'Type what you want an icon of. One word is enough. Until you type something, the copy button stays off. The shot shows the clay look with a laptop typed in.',
        ko: '아이콘으로 만들 것을 입력해요. 한 단어면 충분해요. 입력하기 전에는 복사 버튼이 꺼져 있어요. 화면은 클레이 결을 고르고 노트북을 입력한 모습이에요.'
      },
      blocks: [
        {
          t: 'copy',
          label: { en: 'Example', ko: '입력 예' },
          text: { en: 'bicycle', ko: '자전거' }
        },
        {
          t: 'shot',
          src: '/works/icon-pack/clay.webp',
          w: 1440,
          h: 900,
          alt: { en: 'The clay look selected with a laptop typed in', ko: '클레이 결을 고르고 노트북을 입력한 화면' }
        }
      ]
    },
    {
      tab: { en: 'Take it', ko: '가져가기' },
      title: { en: 'Download the image, copy the prompt', ko: '기준 그림 받고 프롬프트 복사' },
      body: {
        en: 'Download the 2x2 reference image, then press the copy button. The button turns into "Copied" when it worked. Open "View prompt" to read the English original with your word in it.',
        ko: '2×2 기준 그림을 받고 프롬프트 복사 버튼을 눌러요. 복사되면 버튼이 「복사됨」으로 바뀌어요. 「프롬프트 보기」를 펼치면 입력한 단어가 들어간 영어 원문을 볼 수 있어요.'
      },
      note: { en: 'The pack works as a pair: the image and the prompt go into the same chat.', ko: '그림과 프롬프트를 한 대화에 함께 넣는 짝이에요' },
      blocks: [
        {
          t: 'shot',
          src: '/works/icon-pack/copied.webp',
          w: 1440,
          h: 900,
          alt: { en: 'The copy button after copying, with the English prompt opened', ko: '복사한 뒤의 화면. 영어 프롬프트가 펼쳐져 있음' }
        }
      ]
    },
    {
      tab: { en: 'ChatGPT', ko: 'ChatGPT' },
      title: { en: 'Attach the image, paste the prompt', ko: '그림 첨부하고 프롬프트 붙여넣기' },
      body: {
        en: 'Open a new ChatGPT chat, attach the reference image, and paste the prompt. The result is one icon in the same look. Below the steps, the pack shows two results made this way for each look.',
        ko: 'ChatGPT에서 새 대화를 열고, 기준 그림을 첨부한 뒤 프롬프트를 붙여 넣어요. 같은 결의 아이콘 하나가 나와요. 팩 아래쪽에는 이렇게 만든 결과가 결마다 두 장씩 있어요.'
      },
      blocks: [
        {
          t: 'shot',
          src: '/works/icon-pack/examples.webp',
          w: 1440,
          h: 900,
          alt: { en: 'Example results in the clay look, a potted plant and a laptop', ko: '클레이 결의 예시 결과. 화분과 노트북' }
        }
      ]
    },
    {
      tab: { en: 'Try it', ko: '써 보기' },
      title: { en: 'Open the pack here', ko: '여기서 팩 열기' },
      body: {
        en: 'Four steps on one page: pick a look, type a word, take the image and the prompt, then go to ChatGPT. The page itself has no server or login.',
        ko: '한 페이지에 네 단계가 있어요. 결 고르기, 한 단어 입력, 그림과 프롬프트 가져가기, ChatGPT로 가기예요. 이 페이지에는 서버도 로그인도 없어요.'
      },
      blocks: [
        { t: 'live', url: 'https://icons.brainchild.studio', poster: '/works/icon-pack/choose.webp', w: 1440, h: 900 }
      ]
    }
  ],
  log: [
    { d: '2026-12-11', en: 'Felt and clay looks, with a reference image and a fixed prompt each', ko: '펠트와 클레이 두 결을 만들고, 결마다 기준 그림과 고정 프롬프트를 두었어요' },
    { d: '2026-12-11', en: 'Tested with the same GPT image model ChatGPT uses: a bicycle, an alarm clock, a laptop and a potted plant came out in the same looks without changing the prompt', ko: 'ChatGPT와 같은 GPT 그림 모델로 시험했어요. 자전거, 알람 시계, 노트북, 화분이 프롬프트를 고치지 않고도 같은 결로 나왔어요', img: '/works/icon-pack/examples.webp' },
    { d: '2026-12-11', en: 'Goes live', ko: '공개했어요', img: '/works/icon-pack/choose.webp' }
  ]
};

export default work;
