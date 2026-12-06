/* 테크 레이더. 화면은 public/works/radar/ . 로그는 오래된 것부터 적는다(같은 날은 적은 순서) */
import type { Work } from '../types.ts';

const work: Work = {
  id: 'radar',
  slug: 'radar',
  no: '05',
  status: 'private',
  name: { en: 'Tech Radar', ko: '테크 레이더' },
  short: { en: 'A morning digest of what I can use', ko: '내 작업에 붙일 것만 고른 아침 소식' },
  line: {
    en: 'Every morning, new AI and dev-tool posts, filtered down to what I can use in my own work.',
    ko: '매일 아침 AI·개발 도구 소식을 모아 내 작업에 붙일 것만 고르는 개인 도구'
  },
  color: { w: '#3fd0dd', on: '#04262a' },
  meta: {
    icon: '/works/radar/icon.webp',
    og: '/works/radar/og.png',
    fav32: '/works/radar/fav-32.png',
    fav16: '/works/radar/fav-16.png',
    fav32svg: '/works/radar/fav-32.svg',
    fav16svg: '/works/radar/fav-16.svg',
    touch: '/works/radar/touch-180.png'
  },
  links: [],
  linkNote: { en: 'No address. It runs on my computer every morning.', ko: '주소 없음. 내 컴퓨터에서 매일 아침 실행' },
  detail: {
    jump: { en: 'See how it runs ↓', ko: '실행 순서 보기 ↓' },
    tryK: { en: 'Runs', ko: '실행' },
    tryH: { en: 'No screen. It runs every morning.', ko: '화면 없이 매일 아침 도는 도구' }
  },
  flow: [
    {
      name: { en: 'Collect', ko: '수집' },
      sub: { en: 'YouTube, Reddit, HN', ko: '유튜브, 레딧, HN' }
    },
    {
      name: { en: 'Summarize', ko: '요약' },
      sub: { en: '3 to 5 lines each', ko: '항목마다 3~5줄' }
    },
    {
      name: { en: 'Pick', ko: '고르기' },
      sub: { en: 'Against my notes', ko: '내 메모에 비춰' }
    },
    {
      name: { en: 'Digest', ko: '다이제스트' },
      sub: { en: 'Every day at 08:00', ko: '매일 08:00' }
    }
  ],
  steps: [
    {
      tab: { en: 'Collect', ko: '수집' },
      title: { en: 'New posts, once a day', ko: '하루 한 번, 새 글 수집' },
      body: {
        en: 'YouTube channels, subreddits, and Hacker News searches. Anything already seen is filtered out.',
        ko: '유튜브 채널, 서브레딧, Hacker News 검색에서 수집. 이미 본 항목은 걸러 냄.'
      },
      blocks: [
        { t: 'flow', at: 0, out: 'data/inbox/<date>.json' },
        {
          t: 'copy',
          label: { en: 'Command', ko: '명령' },
          text: { en: 'npm run collect', ko: 'npm run collect' },
          mono: true
        }
      ]
    },
    {
      tab: { en: 'Summarize', ko: '요약' },
      title: { en: 'Three to five lines each, once', ko: '항목마다 3~5줄, 한 번만' },
      body: {
        en: 'A small model summarizes every item once and caches it, so the picking step never reads a full transcript.',
        ko: '작은 모델이 항목마다 한 번 요약해 저장. 고르는 단계는 자막 전문을 읽지 않음.'
      },
      blocks: [
        { t: 'flow', at: 1, out: 'data/summaries/<id>.json' },
        {
          t: 'copy',
          label: { en: 'Command', ko: '명령' },
          text: { en: 'npm run summarize', ko: 'npm run summarize' },
          mono: true
        }
      ]
    },
    {
      tab: { en: 'Pick', ko: '고르기' },
      title: { en: 'Only what fits my own work', ko: '내 작업에 붙일 것만' },
      body: {
        en: 'A Claude Code skill reads the summaries next to my project notes and keeps only what I can use.',
        ko: 'Claude Code 스킬이 요약을 내 프로젝트 메모와 나란히 읽고 쓸 만한 것만 남김.'
      },
      blocks: [
        { t: 'flow', at: 2, out: 'data/digest/<date>.md' },
        {
          t: 'copy',
          label: { en: 'Skill, inside Claude Code', ko: 'Claude Code 안에서 스킬' },
          text: { en: '/radar-digest', ko: '/radar-digest' },
          mono: true
        }
      ]
    },
    {
      tab: { en: 'Morning', ko: '아침' },
      title: { en: 'A digest at 8, every day', ko: '매일 아침 8시 다이제스트' },
      body: {
        en: 'The three steps run in a row on my computer at 08:00 and leave one markdown file per day. Running since 2026-11-21.',
        ko: '세 단계가 내 컴퓨터에서 08:00 에 이어서 실행, 하루에 마크다운 파일 하나. 2026-11-21 부터 실행 중.'
      },
      blocks: [
        { t: 'flow', at: 3, out: '08:00' },
        {
          t: 'status',
          kind: 'private',
          text: { en: 'A personal tool. No screen and no public address.', ko: '개인 도구. 화면과 공개 주소 없음' }
        }
      ]
    }
  ],
  log: [
    { d: '2026-11-21', en: 'First version: feed collector and a picking skill', ko: '첫 판, 피드 수집기와 고르기 스킬' },
    { d: '2026-11-21', en: 'Runs every morning at 8', ko: '매일 아침 8시 자동 실행' },
    { d: '2026-11-21', en: 'A team version that reads only team documents', ko: '팀 문서만 읽는 팀판' },
    { d: '2026-11-21', en: 'Summary step on a small model, picker reads only summaries', ko: '작은 모델 요약 단계, 고르기는 요약만' },
    { d: '2026-11-21', en: 'Team version published automatically each day', ko: '팀판 매일 자동 올리기' },
    { d: '2026-11-22', en: 'Publishing fixed for shallow copies', ko: '얕은 사본에서도 올리기' },
    { d: '2026-12-06', en: 'Still running: a digest for every morning it was on', ko: '여전히 매일 다이제스트 생성 중' }
  ]
};

export default work;
