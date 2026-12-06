import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Arrow, CopyButton, WorkIcon } from '../components/bits.tsx';
import { Footer } from '../components/Footer.tsx';
import { MAIL, SITE_NAME, WORKS, workPath } from '../content/index.ts';
import type { L } from '../content/types.ts';
import { ABOUT_META } from '../content/meta.ts';
import { STATUS, UI } from '../content/ui.ts';
import { useLang } from '../lib/i18n.tsx';
import { pad, usePage } from '../lib/page.ts';
import '../styles/about.css';

const STEPS: { g: string[]; b: L; s: L; tags: L[] }[] = [
  {
    g: ['M5 8h24v14H16l-6 5v-5H5z', 'M11 15h9'],
    b: { en: 'Ask', ko: '요청' },
    s: { en: 'One screen, one request to an agent', ko: '화면 하나에 요청 하나' },
    tags: [
      { en: 'Design agents', ko: '디자인 에이전트' },
      { en: 'Parallel worktrees', ko: '워크트리 병렬' }
    ]
  },
  {
    g: ['M22 22l7 7M11 15l3 3 5-6'],
    b: { en: 'Check', ko: '점검' },
    s: { en: 'Rules and captures first, then my own eyes', ko: '규칙 검사와 캡처 먼저, 눈은 그다음' },
    tags: [
      { en: '12 lint rules', ko: '규칙 12개' },
      { en: 'Headless captures', ko: '헤드리스 캡처' },
      { en: 'Critic agent', ko: '검토 에이전트' }
    ]
  },
  {
    g: ['M6 28l3-9L24 4l6 6-15 15z', 'M20 8l6 6'],
    b: { en: 'Refine', ko: '다듬기' },
    s: { en: 'Fix by hand, or send it back to the agent', ko: '직접 고치거나 에이전트에게 되돌림' },
    tags: [
      { en: 'Hook after every edit', ko: '편집 직후 훅' },
      { en: 'Auto-fix', ko: '자동 고침' }
    ]
  },
  {
    g: ['M5 9h24v18H5z', 'M5 14h24M13 23l8-6M15 17h6v6'],
    b: { en: 'Ship', ko: '공개' },
    s: { en: 'Open to try, with a log of what changed', ko: '바로 써 볼 수 있게 열고 기록 남김' },
    tags: [
      { en: 'Live link', ko: '실제 주소' },
      { en: 'Decision log', ko: '결정 기록' },
      { en: 'Work log', ko: '작업 로그' }
    ]
  }
];

const KIT: [L, L][] = [
  [{ en: 'Claude Code', ko: 'Claude Code' }, { en: 'Building, hooks, skills', ko: '만들기, 훅, 스킬' }],
  [{ en: 'Codex', ko: 'Codex' }, { en: 'Building, alongside Claude', ko: '만들기, Claude 와 나란히' }],
  [{ en: 'MCP', ko: 'MCP' }, { en: 'Rules and tokens for agents', ko: '에이전트가 찾아보는 규칙과 토큰' }],
  [{ en: 'Figma', ko: 'Figma' }, { en: 'Tokens as variables, both ways', ko: '토큰과 변수 양방향' }],
  [{ en: 'Blender', ko: 'Blender' }, { en: '3D builds and renders', ko: '3D 제작과 렌더' }],
  [{ en: 'Headless browser', ko: '헤드리스 브라우저' }, { en: 'Captures and checks', ko: '캡처와 확인' }]
];

/* 세 번째 칸이 true 면 화면에서 뺀다. v8 주소는 아직 연결 전이라 숨겨 두고, 붙으면 true 를 지운다 */
const LINKS: [L, string, boolean?][] = [
  [{ en: 'Apps', ko: '앱 모음' }, 'apps.brainchild.studio'],
  [{ en: 'Past work', ko: '지난 작업' }, 'work.brainchild.kr'],
  [{ en: 'Previous site', ko: '이전 사이트' }, 'v8.brainchild.studio', true]
];

export default function About() {
  const { lang, t, href } = useLang();
  const nav = useNavigate();
  const [say, setSay] = useState('');
  usePage('about', t(ABOUT_META.title) + ' | ' + SITE_NAME, { description: t(ABOUT_META.desc) });
  const [name, domain] = MAIL.split('@');

  return (
    <>
      <main id="top">
        <section className="intro">
          <div className="wrap">
            <div>
              <p className="eyebrow">{t(UI.about)}</p>
              <h1>
                <em>BrainChild.</em>
                <br />
                {lang === 'ko' ? 'AI 와 함께 만드는 디자인 도구.' : 'Design tools, made with AI.'}
              </h1>
              <p className="lead">
                {lang === 'ko' ? 'AI 와 함께 만든 도구를 모아 두는 곳.' : 'I build tools with AI and keep them here.'}
              </p>
            </div>
            <div className="bench">
              <p className="bench-h">
                <span>{lang === 'ko' ? '여기 모아 둔 작업' : 'Kept here'}</span>
                <span>{pad(WORKS.length)}</span>
              </p>
              <div id="tiles">
                {WORKS.map((x) => (
                  <button key={x.id} type="button" className="tile" data-w={x.id} aria-label={t(x.name) + ', ' + t(STATUS[x.status])} onClick={() => nav(href(workPath(x)))}>
                    <span className="tile-ic">
                      <WorkIcon work={x} />
                    </span>
                    <span className="tile-tx">
                      <span className="tile-no">No.{x.no}</span>
                      <b className="tile-n">{t(x.name)}</b>
                      <span className="tile-l">{t(x.short)}</span>
                    </span>
                    <span className={'st st-' + x.status}>{t(STATUS[x.status])}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="how" aria-labelledby="how-h">
          <div className="wrap">
            <div className="box">
              <div>
                <p className="eyebrow">{lang === 'ko' ? '일하는 방식' : 'How I work'}</p>
                <h2 id="how-h">
                  {lang === 'ko' ? '요청, 점검,' : 'Ask, check,'}
                  <br />
                  {lang === 'ko' ? '다듬기, 공개' : 'refine, ship.'}
                </h2>
                <p className="sub">
                  {lang === 'ko' ? '작업마다 같은 네 단계.' : 'Every work goes through the same four steps.'}
                </p>
              </div>
              <div>
                <ol className="steps">
                  {STEPS.map((s, i) => (
                    <li key={s.b.en} className="step" style={{ '--i': i } as React.CSSProperties}>
                      <span className="step-n">{pad(i + 1)}</span>
                      <svg className="step-g" viewBox="0 0 34 34" aria-hidden="true">
                        {i === 1 && <circle cx="15" cy="15" r="9" />}
                        {s.g.map((d) => (
                          <path key={d} d={d} />
                        ))}
                      </svg>
                      <b>{t(s.b)}</b>
                      <span className="step-s">{t(s.s)}</span>
                      <ul className="tags">
                        {s.tags.map((x) => (
                          <li key={x.en}>{t(x)}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                  <li className="loop">
                    <i aria-hidden="true" />
                    <span>{lang === 'ko' ? '어긋난 곳은 다시 점검으로' : "What's off goes back to Check"}</span>
                  </li>
                </ol>
                <div className="kit">
                  <p className="kit-l">{lang === 'ko' ? '쓰는 도구' : 'Tools'}</p>
                  <ul>
                    {KIT.map(([b, s]) => (
                      <li key={b.en}>
                        <b>{t(b)}</b>
                        <span>{t(s)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="else" aria-labelledby="else-h">
          <div className="wrap">
            <div className="box">
              <div>
                <p className="eyebrow">{lang === 'ko' ? '다른 곳' : 'Elsewhere'}</p>
                <h2 id="else-h">{lang === 'ko' ? '다른 곳의 작업' : 'Other places'}</h2>
              </div>
              <div className="links">
                {LINKS.filter(([, , hidden]) => !hidden).map(([b, u]) => (
                  <a key={u} className="lk" href={'https://' + u} target="_blank" rel="noopener">
                    <b>{t(b)}</b>
                    <span className="lk-u">{u}</span>
                    <Arrow />
                  </a>
                ))}
                <div className="lk is-off">
                  <b>GitHub</b>
                  <span className="lk-u">{lang === 'ko' ? '링크 준비 중' : 'Link not added yet'}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mail" id="contact" aria-labelledby="mail-h">
          <div className="mail-glow" aria-hidden="true">
            {WORKS.map((x) => (
              <b key={x.id} data-w={x.id} />
            ))}
          </div>
          <div className="wrap">
            <p className="eyebrow" id="mail-h">
              {lang === 'ko' ? '연락' : 'Contact'}
            </p>
            <a className="mail-a" href={'mailto:' + MAIL}>
              {name}
              <span>@{domain}</span>
            </a>
            <div className="mail-b">
              <CopyButton
                className="btn btn-solid"
                text={MAIL}
                onCopied={() => setSay(lang === 'ko' ? '메일 주소 복사됨' : 'Email address copied')}
              />
              <a className="btn btn-line" href={'mailto:' + MAIL}>
                {lang === 'ko' ? '메일 쓰기' : 'Write an email'}
              </a>
            </div>
            <p
              className="sr"
              role="status"
              aria-live="polite"
              style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}
            >
              {say}
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
