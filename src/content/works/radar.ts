/* 테크 레이더. 화면은 public/works/radar/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';
import meta from './radar.meta.ts';

const work: Work = {
  ...meta,
  about: [
    {
      en: 'A public feed of what a builder can try within the week. Every day it collects videos from YouTube channels (the last 3 days, with transcripts for new ones) and posts from Hacker News.',
      ko: '이번 주 안에 직접 써 볼 수 있는 것만 싣는 공개 피드예요. 매일 유튜브 채널의 영상(최근 3일, 새 영상은 자막 포함)과 Hacker News 글을 모아요.'
    },
    {
      en: 'A haiku model summarizes each item. A Claude Code skill, run through claude -p with a fixed reader profile, picks at most 5 a day. If the leak guard passes, the feed is committed, pushed and deployed to Cloudflare automatically. Collection runs from a scheduled computer, not a server.',
      ko: '항목마다 haiku 모델이 요약해요. 독자 프로필을 고정하고 claude -p로 도는 Claude Code 스킬이 하루 최대 5개를 골라요. 유출 검사를 통과하면 자동으로 커밋, 푸시하고 Cloudflare로 배포해요. 수집은 서버가 아니라 예약된 컴퓨터에서 실행해요.'
    }
  ],
  features: [
    {
      title: { en: 'What gets picked', ko: '고르는 기준' },
      body: {
        en: 'Skips general news, funding and hiring news, unfounded rankings, promo posts, company-internal items and stacks far from the reader.',
        ko: '일반 뉴스, 투자와 채용 소식, 근거 없는 순위, 홍보글, 회사 내부 사안, 독자와 먼 스택은 걸러요.'
      }
    },
    {
      title: { en: 'Card labels', ko: '카드 표시' },
      body: {
        en: 'Effort (small, medium, large), key needed, video claim or post claim, a Sponsored mark when the original says it was paid for, and 1 to 3 of 9 topic tags.',
        ko: '노력(작음, 보통, 큼), 키 필요 여부, 영상 주장인지 글 주장인지, 원문이 밝힌 협찬 여부, 주제 태그 9개 중 1~3개를 달아요.'
      }
    },
    {
      title: { en: 'Leak guard', ko: '유출 검사' },
      body: {
        en: 'Blocks publishing if it finds app or repo names, mail, accounts or paths.',
        ko: '앱이나 레포 이름, 메일, 계정, 경로가 보이면 발행을 막아요.'
      }
    },
    {
      title: { en: 'Three screens', ko: '화면 셋' },
      body: {
        en: 'This issue, Past issues and About.',
        ko: '이번 호, 지난 호, 소개 화면이 있어요.'
      }
    },
    {
      title: { en: 'RSS in two languages', ko: '언어별 RSS' },
      body: {
        en: 'Korean and English RSS feeds, one address each, with no login.',
        ko: '한국어, 영어 RSS 피드를 주소 하나씩 발행해요. 로그인은 필요 없어요.'
      }
    },
    {
      title: { en: 'No source text', ko: '원문은 싣지 않음' },
      body: {
        en: 'Only a 2 to 3 line summary and a link are published, never transcripts or body text.',
        ko: '자막이나 본문은 싣지 않고 2~3줄 요약과 링크만 발행해요.'
      }
    }
  ],
  links: [
    {
      label: { en: 'Open feed', ko: '피드 열기' },
      url: 'https://radar.brainchild.studio',
      main: true
    },
    {
      label: { en: 'RSS', ko: 'RSS' },
      url: 'https://radar.brainchild.studio/rss.en.xml',
      urlKo: 'https://radar.brainchild.studio/rss.xml'
    },
    {
      label: { en: 'Source', ko: '소스' },
      url: 'https://github.com/brainchildStudio/radar'
    }
  ],
  linkNote: {
    en: 'Open to everyone, no login. Korean and English, with an RSS feed for each.',
    ko: '누구나 로그인 없이 볼 수 있어요. 한국어와 영어이고, RSS는 언어별로 하나씩 있어요'
  },
  detail: {
    jump: { en: 'See how it runs ↓', ko: '실행 순서 보기 ↓' }
  },
  flow: [
    {
      name: { en: 'Collect', ko: '수집' },
      sub: { en: 'YouTube channels, Hacker News', ko: '유튜브 채널, Hacker News' }
    },
    {
      name: { en: 'Summarize', ko: '요약' },
      sub: { en: 'Two or three lines each', ko: '항목마다 두세 줄' }
    },
    {
      name: { en: 'Pick', ko: '고르기' },
      sub: { en: 'One fixed reader profile', ko: '독자 프로필 하나로' }
    },
    {
      name: { en: 'Publish', ko: '발행' },
      sub: { en: 'Only after the leak check', ko: '유출 검사를 통과한 날만' }
    }
  ],
  focus: { '/works/radar/cards.webp': 0.35, '/works/radar/criteria.webp': 0.3, '/works/radar/archive.webp': 0.3 },
  phone: [
    { src: '/works/radar/live.webp', crop: [80, 130, 640], cap: { en: 'Things to try today', ko: '오늘 써 볼 것' }, h: { en: 'Issue', ko: '이번 호' }, alt: { en: 'The latest issue of the feed, with the day\'s counts', ko: '이번 호 첫 화면. 오늘 써 볼 것과 수집, 넘긴 개수' } },
    { src: '/works/radar/criteria.webp', crop: [80, 90, 900], cap: { en: 'What gets in or skipped', ko: '써 볼 것과 넘긴 것의 기준' } },
    { src: '/works/radar/cards.webp', crop: [410, 230, 660], cap: { en: 'Where it helps, and effort', ko: '어디에 쓰나 한 줄과 노력' } },
    { src: '/works/radar/archive.webp', crop: [80, 180, 800], cap: { en: 'Past issues by date', ko: '날짜순 지난 호' } }
  ],
  quick: {
    line: 'https://radar.brainchild.studio/rss.xml',
    ask: {
      en: 'Read https://radar.brainchild.studio/rss.en.xml and pick the items from this week worth trying in this repo, with a reason for each.',
      ko: 'https://radar.brainchild.studio/rss.xml 피드를 읽고 이번 주 항목 중 이 레포에 써 볼 만한 것을 골라 이유와 함께 알려 줘.'
    }
  },
  faq: [
    {
      q: { en: 'Do I need an account to read it?', ko: '보려면 계정이 필요한가요?' },
      a: {
        en: 'No. The feed is open to everyone with no login, in Korean and English, and each language has its own RSS address.',
        ko: '필요 없어요. 누구나 로그인 없이 볼 수 있고, 한국어와 영어가 있고, RSS는 언어별로 주소가 하나씩 있어요.'
      }
    },
    {
      q: { en: 'Does it publish the original text?', ko: '원문도 싣나요?' },
      a: {
        en: 'No. Only a 2 to 3 line summary in our own words and a link are published, never transcripts or body text.',
        ko: '싣지 않아요. 자막이나 본문은 올리지 않고, 우리 말로 쓴 2~3줄 요약과 링크만 발행해요.'
      }
    },
    {
      q: { en: 'What makes it into the feed?', ko: '무엇을 골라서 싣나요?' },
      a: {
        en: 'A Claude Code skill with a fixed reader profile picks at most 5 a day, things a builder can try within the week. General news, funding and hiring news, unfounded rankings, promo posts and company-internal items are skipped.',
        ko: '독자 프로필을 고정한 Claude Code 스킬이 하루 최대 5개를 골라요. 만드는 사람이 이번 주 안에 써 볼 수 있는 것들이에요. 일반 뉴스, 투자와 채용 소식, 근거 없는 순위, 홍보글, 회사 내부 사안은 걸러요.'
      }
    },
    {
      q: { en: 'How often does it update?', ko: '얼마나 자주 올라오나요?' },
      a: {
        en: 'Every day. Collection runs from a scheduled computer, not a server. A day that fails the leak check is not published, and only a log is kept.',
        ko: '매일 모아요. 수집은 서버가 아니라 예약된 컴퓨터에서 돌아가요. 유출 검사를 통과하지 못한 날은 올리지 않고 로그만 남겨요.'
      }
    },
    {
      q: { en: 'What if the feed stops?', ko: '피드가 멈추면 어떻게 되나요?' },
      a: {
        en: 'Past issues stay as `content/<date>.json` files in the repo, and the engine that collects, summarizes, picks and publishes is in `engine/` of the same repo under MIT. It runs on Node 24, yt-dlp and a Claude Code skill.',
        ko: '지난 호는 레포의 `content/<날짜>.json` 파일로 남고, 수집, 요약, 고르기, 발행을 하는 엔진도 같은 레포 `engine/`에 MIT로 있어요. 엔진은 Node 24, yt-dlp, Claude Code 스킬로 돌아가요.'
      }
    },
    {
      q: { en: 'Where is the code?', ko: '코드는 어디 있나요?' },
      a: {
        en: 'On GitHub at `brainchildStudio/radar`, which the Source button above opens. It is MIT licensed.',
        ko: 'GitHub의 `brainchildStudio/radar`에 있고, 위쪽 「소스」 버튼으로 열려요. MIT 라이선스예요.'
      }
    }
  ],
  steps: [
    {
      tab: { en: 'Collect', ko: '수집' },
      title: { en: 'Sources in one list, once a day', ko: '소스 목록 하나, 하루 한 번 수집' },
      body: {
        en: 'No AI is involved here. At 08:00 a script reads a single sources list: 17 YouTube channels, taking only videos from the last 3 days, and Hacker News searches for Claude, Anthropic, LLM, AI agent, MCP and Codex from the last 24 hours. Subtitles are fetched for new videos only, and anything already seen is filtered out.',
        ko: '여기에는 AI가 없어요. 매일 08:00에 스크립트가 소스 목록 하나를 읽어요. 유튜브 채널 17곳은 최근 3일 안에 올라온 영상만, Hacker News는 Claude, Anthropic, LLM, AI agent, MCP, Codex 검색어로 최근 24시간 글을 가져와요. 자막은 새 영상만 받고, 이미 본 항목은 걸러 내요.'
      },
      chips: [
        { en: '17 YouTube channels', ko: '유튜브 채널 17곳' },
        { en: 'Hacker News, 24h', ko: 'Hacker News 24시간' },
        { en: 'Runs on a scheduled computer', ko: '예약된 컴퓨터에서 실행' }
      ],
      blocks: [{ t: 'flow', at: 0, out: { en: '08:00', ko: '08:00' } }]
    },
    {
      tab: { en: 'Summarize', ko: '요약' },
      title: { en: 'A small model reads the long text once', ko: '긴 글은 작은 모델이 한 번만 읽기' },
      body: {
        en: 'Each item is summarized once by a haiku model, with transcripts capped at 12,000 characters, and the result is cached. The picking step reads these summaries with the opening of each original, and checks the first part of a transcript only when that is not enough. Transcripts and article text are not published either, only a short summary and a link to the original.',
        ko: '항목마다 haiku 모델이 한 번만 요약하고 결과를 저장해요. 자막은 12,000자까지만 읽어요. 고르기 단계는 이 요약과 원문 앞부분을 읽고, 그걸로 모자랄 때만 자막 앞부분을 확인해요. 발행할 때도 자막과 본문은 싣지 않고, 두세 줄 요약과 원문 링크만 남겨요.'
      },
      chips: [
        { en: 'haiku', ko: 'haiku' },
        { en: 'Cached per item', ko: '항목별 저장' }
      ],
      blocks: [{ t: 'flow', at: 1, out: { en: 'summary + link', ko: '요약 + 링크' } }]
    },
    {
      tab: { en: 'Pick', ko: '고르기' },
      title: { en: 'One reader profile does the choosing', ko: '독자 프로필 하나가 고르는 기준' },
      body: {
        en: 'This is where AI is used. A Claude Code skill, started with claude -p, holds one fixed reader profile: a designer or solo builder who makes screens and small services with an AI coding agent. It keeps what can be tried by hand this week and described in one sentence, up to 5 a day in order of importance, and counts the rest under "Skipped". Its writing rules also ban hype words and figures that are not in the source.',
        ko: 'AI를 쓰는 곳은 여기예요. claude -p로 시작하는 Claude Code 스킬이 독자 프로필 하나를 고정해 두었어요. 독자는 AI 코딩 에이전트로 화면과 작은 서비스를 만드는 디자이너와 1인 빌더예요. 이번 주 안에 손으로 해 볼 수 있고 한 문장으로 말할 수 있는 것을 하루 최대 5건, 중요한 순서로 남기고 나머지는 「넘긴 것」으로 개수만 세요. 과장하는 말과 출처에 없는 수치는 쓰지 못하게 규칙으로 막아 두었어요.'
      },
      chips: [
        { en: 'To try, up to 5', ko: '써 볼 것 최대 5건' },
        { en: 'Skipped', ko: '넘긴 것' },
        { en: 'claude -p', ko: 'claude -p' }
      ],
      blocks: [
        { t: 'flow', at: 2, out: { en: 'To try / Skipped', ko: '써 볼 것 / 건너뜀' } },
        {
          t: 'shot',
          src: '/works/radar/criteria.webp',
          w: 1440,
          h: 900,
          alt: {
            en: 'The About page: who the feed is for, and the criteria for what to try and what to skip',
            ko: '소개 화면, 누구를 위한 피드인지와 써 볼 것, 넘긴 것의 기준'
          }
        }
      ]
    },
    {
      tab: { en: 'Cards', ko: '카드' },
      title: { en: 'Each pick says what it is and how hard', ko: '카드마다 쓰임과 부담' },
      body: {
        en: 'Each card has a one-line use ("where to use it"), an effort level of small, medium or large, and 1 to 3 of 9 topic tags. If a key, a server or a login is needed first, the card says key needed and its effort is set to large. When a feature in a video or post could not be confirmed in official docs or release notes, a video claim or post claim label is added. The picker decides all of these.',
        ko: '카드마다 「어디에 쓰나」 한 줄, 노력(작음, 보통, 큼), 주제 태그 9개 중 1~3개가 붙어요. 키, 서버, 로그인이 먼저 필요하면 「키 필요」가 붙고 노력은 큼이에요. 영상이나 글이 말하는 기능을 공식 문서나 릴리스 노트로 확인하지 못했으면 「영상 주장」 또는 「글 주장」이 붙어요. 모두 고르는 쪽이 판단해서 달아요.'
      },
      chips: [
        { en: 'Effort', ko: '노력' },
        { en: 'Key needed', ko: '키 필요' },
        { en: 'Video claim, post claim', ko: '영상 주장, 글 주장' }
      ],
      blocks: [
        {
          t: 'shot',
          src: '/works/radar/cards.webp',
          w: 1440,
          h: 900,
          alt: {
            en: 'This issue: picked items with a use line, effort level, claim label and topic tags (source names hidden)',
            ko: '이번 호 화면, 어디에 쓰나 한 줄과 노력, 주장 표시, 주제 태그가 붙은 카드 (출처 이름은 가림)'
          }
        }
      ]
    },
    {
      tab: { en: 'Publish', ko: '발행' },
      title: { en: 'A script checks, then publishes by itself', ko: '스크립트 검사, 통과하면 자동 발행' },
      body: {
        en: 'Publishing is a plain script, not AI. It checks the day\'s JSON against a banned-word list kept outside the repo, plus file paths, email addresses, first-person wording and em-dashes. Only a day that passes is committed to the site repo and deployed to Cloudflare, and a day that fails is held back. Each day stays in Past issues.',
        ko: '발행은 AI가 아니라 평범한 스크립트가 해요. 그날의 JSON을 레포 밖에 둔 금지어 목록, 파일 경로, 메일 주소, 1인칭 표현, 긴 줄표와 대조해요. 통과한 날만 사이트 레포에 커밋하고 Cloudflare로 배포하며, 걸리면 그날은 올리지 않아요. 올라간 호는 「지난 호」에 쌓여요.'
      },
      chips: [
        { en: 'Leak check', ko: '유출 검사' },
        { en: 'Auto deploy', ko: '자동 배포' }
      ],
      note: { en: 'Each language has its own feed address.', ko: '언어마다 RSS 주소가 따로 있어요' },
      blocks: [
        { t: 'flow', at: 3, out: { en: 'radar.brainchild.studio', ko: 'radar.brainchild.studio' } },
        {
          t: 'shot',
          src: '/works/radar/archive.webp',
          w: 1440,
          h: 900,
          alt: {
            en: 'Past issues: published days listed by date with the number of picks out of items collected',
            ko: '지난 호 화면, 발행한 날을 날짜순으로 나열하고 수집한 건수 중 고른 건수를 표시'
          }
        },
        {
          t: 'copy',
          label: { en: 'RSS, English', ko: 'RSS 영어' },
          text: { en: 'https://radar.brainchild.studio/rss.en.xml', ko: 'https://radar.brainchild.studio/rss.en.xml' },
          mono: true
        },
        {
          t: 'copy',
          label: { en: 'RSS, Korean', ko: 'RSS 한국어' },
          text: { en: 'https://radar.brainchild.studio/rss.xml', ko: 'https://radar.brainchild.studio/rss.xml' },
          mono: true
        }
      ]
    },
    {
      tab: { en: 'Try it', ko: '써 보기' },
      title: { en: 'Open this issue', ko: '이번 호 열기' },
      body: {
        en: 'Three screens: this issue, past issues at /archive, and an about page at /about that lays out how items are picked. Open it here or in a new tab.',
        ko: '화면은 셋이에요. 이번 호, /archive의 지난 호, 고르는 기준을 밝힌 /about 소개예요. 여기서 바로 열거나 새 탭에서 열 수 있어요.'
      },
      blocks: [
        { t: 'live', url: 'https://radar.brainchild.studio', poster: '/works/radar/live.webp', w: 1440, h: 900 }
      ]
    }
  ],
  log: [
    { d: '2026-11-21', en: 'First version: feed collector and a picking skill', ko: '첫 판을 만들었어요. 피드 수집기와 고르기 스킬이 들어 있어요' },
    { d: '2026-11-21', en: 'Runs every morning at 8', ko: '매일 아침 8시에 자동으로 실행하게 했어요' },
    { d: '2026-11-21', en: 'Summary step on a small model, picker reads only summaries', ko: '작은 모델이 요약하는 단계를 넣었고, 고르기는 요약만 읽어요' },
    { d: '2026-12-06', en: 'Still running, with a digest every morning', ko: '여전히 매일 다이제스트를 만들고 있어요' },
    { d: '2026-12-07', en: 'Opens as a public feed, radar.brainchild.studio', ko: '공개 피드로 열었어요, radar.brainchild.studio' },
    { d: '2026-12-08', en: 'Engine for collecting, summarizing and publishing moved into the public repo', ko: '수집, 요약, 발행 엔진을 공개 레포로 옮겼어요' }
  ]
};

export default work;
