/* 테크 레이더. 화면은 public/works/radar/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'radar',
  slug: 'radar',
  no: '05',
  status: 'live',
  name: { en: 'Tech Radar', ko: '테크 레이더' },
  short: { en: 'A daily feed of what to try', ko: '매일 아침, 써 볼 것만 고른 공개 피드' },
  line: {
    en: 'A public feed that gathers AI and design news every morning and keeps only what a builder can try within the week.',
    ko: '매일 아침 AI·디자인 소식을 모아 이번 주 안에 써 볼 것만 골라 싣는 공개 피드'
  },
  color: { w: '#3fd0dd', on: '#04262a' },
  meta: {
    icon: '/works/radar/icon.webp',
    og: '/works/radar/og.jpg',
    fav32: '/works/radar/fav-32.png',
    fav16: '/works/radar/fav-16.png',
    fav32svg: '/works/radar/fav-32.svg',
    fav16svg: '/works/radar/fav-16.svg',
    touch: '/works/radar/touch-180.png'
  },
  links: [
    {
      label: { en: 'Open feed', ko: '피드 열기' },
      url: 'https://radar.brainchild.studio',
      main: true
    },
    {
      label: { en: 'RSS', ko: 'RSS' },
      url: 'https://radar.brainchild.studio/rss.xml'
    }
  ],
  linkNote: {
    en: 'Open to everyone, no login. Korean and English, with an RSS feed for each.',
    ko: '누구나 로그인 없이 열람. 한국어·영어, RSS 는 언어별로 하나씩'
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
      sub: { en: 'One fixed reader profile', ko: '독자 상 하나로' }
    },
    {
      name: { en: 'Publish', ko: '발행' },
      sub: { en: 'Only after the leak check', ko: '누수 검사를 통과한 날만' }
    }
  ],
  steps: [
    {
      tab: { en: 'Collect', ko: '수집' },
      title: { en: 'New posts, once a day', ko: '하루 한 번, 새 글 수집' },
      body: {
        en: 'At 08:00 every day, new videos from YouTube channels and new posts from Hacker News come in. Anything already seen is filtered out.',
        ko: '매일 08:00 에 유튜브 채널의 새 영상과 Hacker News 의 새 글 수집. 이미 본 항목은 걸러 냄.'
      },
      blocks: [{ t: 'flow', at: 0, out: '08:00' }]
    },
    {
      tab: { en: 'Summarize', ko: '요약' },
      title: { en: 'Two or three lines each', ko: '항목마다 두세 줄' },
      body: {
        en: 'Every item is summarized once in our own words. Transcripts and article text are never published, only the short summary and a link to the original.',
        ko: '항목마다 우리 말로 한 번 요약. 자막과 본문은 싣지 않고, 두세 줄 요약과 원문 링크만 남김.'
      },
      blocks: [{ t: 'flow', at: 1, out: 'summary + link' }]
    },
    {
      tab: { en: 'Pick', ko: '고르기' },
      title: { en: 'Only what a builder can try', ko: '만드는 사람이 써 볼 것만' },
      body: {
        en: 'One fixed reader profile does the picking: a designer or solo builder who makes screens and small services with an AI coding agent. Up to five items go under "To try", and the rest are counted under "Skipped".',
        ko: '독자 상 하나로 고름. AI 코딩 에이전트로 화면과 작은 서비스를 만드는 디자이너·1인 빌더. 「써 볼 것」은 최대 5건, 나머지는 「넘긴 것」으로 개수만 표시.'
      },
      chips: [
        { en: 'To try, up to 5', ko: '써 볼 것 최대 5건' },
        { en: 'Skipped', ko: '넘긴 것' }
      ],
      blocks: [{ t: 'flow', at: 2, out: 'To try / Skipped' }]
    },
    {
      tab: { en: 'Publish', ko: '발행' },
      title: { en: 'Out on its own, if it passes', ko: '통과하면 자동 발행' },
      body: {
        en: 'Before anything goes out, a leak check scans the day for personal paths, email addresses, and banned words. A day that passes is published automatically, and a day that fails is held back.',
        ko: '발행 전에 개인 경로, 메일 주소, 금지어가 섞였는지 누수 검사. 통과한 날만 자동으로 올라가고, 걸리면 그날은 올리지 않음.'
      },
      note: { en: 'Each language has its own feed address.', ko: '언어마다 RSS 주소가 따로 있음' },
      blocks: [
        { t: 'flow', at: 3, out: 'radar.brainchild.studio' },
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
        ko: '화면은 셋. 이번 호, /archive 의 지난 호, 고르는 기준을 밝힌 /about 소개. 여기서 바로 열거나 새 탭에서 열기.'
      },
      blocks: [
        { t: 'live', url: 'https://radar.brainchild.studio', poster: '/works/radar/live.webp', w: 1440, h: 900 }
      ]
    }
  ],
  log: [
    { d: '2026-11-21', en: 'First version: feed collector and a picking skill', ko: '첫 판, 피드 수집기와 고르기 스킬' },
    { d: '2026-11-21', en: 'Runs every morning at 8', ko: '매일 아침 8시 자동 실행' },
    { d: '2026-11-21', en: 'Summary step on a small model, picker reads only summaries', ko: '작은 모델 요약 단계, 고르기는 요약만' },
    { d: '2026-12-06', en: 'Still running: a digest for every morning it was on', ko: '여전히 매일 다이제스트 생성 중' },
    { d: '2026-12-07', en: 'Opens as a public feed, radar.brainchild.studio', ko: '공개 피드로 열림, radar.brainchild.studio' }
  ]
};

export default work;
