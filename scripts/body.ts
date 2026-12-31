/* 프리렌더 본문. 주소마다 제목, 한 줄 소개, 기능, 주요 링크, 문서 본문을 평범한 HTML 로 굽는다.
   JS 가 뜨면 createRoot 가 #root 를 통째로 덮어쓴다. 검색 로봇과 JS 없는 읽기용이라 화면 모양은 맞추지 않는다 */
import { LOG, MAIL, SITE_NAME, WORKS, workById, workPath } from '../src/content/index.ts';
import { docsByWork, workOfDoc } from '../src/content/docs/by-work.ts';
import { PAST_NOTE } from '../src/content/home.ts';
import { GROUPS, slugify, type Doc } from '../src/content/docs/parse.ts';
import { ABOUT_META, ATELIER_META, DOCS_META, HOME_DESC, LOG_META, NOT_FOUND_META, SAMPLES_META } from '../src/content/meta.ts';
import { SAMPLES } from '../src/content/samples.ts';
import { TOOLS } from '../src/content/tools.ts';
import { withLang } from '../src/lib/lang.ts';
import type { Lang, Work, WorkLite } from '../src/content/types.ts';

const e = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* 사이트 안 주소에 언어를 붙인다. 한국어판 링크는 ?lang=ko 로 */
const href = (path: string, lang: Lang) => (lang === 'ko' && path.startsWith('/') && !/\.(md|txt|xml)$/.test(path) ? withLang(path, lang) : path);
const a = (path: string, text: string, lang: Lang) => `<a href="${e(href(path, lang))}">${e(text)}</a>`;

function inline(text: string, lang: Lang): string {
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(!\[[^\]]*\]\([^)]+\))|(\[[^\]]+\]\([^)]+\))/g;
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    out += e(text.slice(last, m.index));
    const s = m[0];
    if (m[1]) out += `<code>${e(s.slice(1, -1))}</code>`;
    else if (m[2]) out += `<strong>${e(s.slice(2, -2))}</strong>`;
    else {
      const p = /^!?\[([^\]]*)\]\(([^)]+)\)$/.exec(s)!;
      out += m[3] ? `<img src="${e(p[2])}" alt="${e(p[1])}" loading="lazy" />` : a(p[2], p[1], lang);
    }
    last = m.index + s.length;
  }
  return out + e(text.slice(last));
}

const cells = (line: string) =>
  line
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());

/* src/lib/md.tsx 와 같은 문법을 HTML 글자로. 화면 조각(::이름::)은 뺀다 */
export function mdHtml(body: string, lang: Lang): string {
  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || /^::[a-z-]+::$/.test(line.trim())) {
      i++;
    } else if (line.startsWith('```')) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++;
      out.push(`<pre><code>${e(buf.join('\n'))}</code></pre>`);
    } else if (/^#{2,3} /.test(line)) {
      const d = line.startsWith('### ') ? 3 : 2;
      const text = line.slice(d + 1);
      out.push(`<h${d} id="${e(slugify(text))}">${inline(text, lang)}</h${d}>`);
      i++;
    } else if (line.startsWith('|') && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1] ?? '')) {
      const head = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++]));
      const tr = (r: string[], t: string) => '<tr>' + r.map((c) => `<${t}>${inline(c, lang)}</${t}>`).join('') + '</tr>';
      out.push(`<table><thead>${tr(head, 'th')}</thead><tbody>${rows.map((r) => tr(r, 'td')).join('')}</tbody></table>`);
    } else if (/^(- |\d+\. )/.test(line)) {
      const T = /^\d/.test(line) ? 'ol' : 'ul';
      const items: string[] = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ''));
      out.push(`<${T}>${items.map((t) => `<li>${inline(t, lang)}</li>`).join('')}</${T}>`);
    } else if (line.startsWith('> ')) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) buf.push(lines[i++].slice(2));
      out.push(`<blockquote>${inline(buf.join(' '), lang)}</blockquote>`);
    } else {
      const buf: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(```|#{2,3} |- |\d+\. |> |\||::)/.test(lines[i])) buf.push(lines[i++]);
      if (!buf.length) buf.push(lines[i++]);
      out.push(`<p>${inline(buf.join(' '), lang)}</p>`);
    }
  }
  return out.join('\n');
}

const NAV: Record<Lang, [string, string][]> = {
  en: [['/', 'Works'], ['/docs', 'Docs'], ['/samples', 'Samples'], ['/log', 'Log'], ['/about', 'About']],
  ko: [['/', '작업'], ['/docs', '문서'], ['/samples', '샘플'], ['/log', '로그'], ['/about', '소개']]
};

/* 머리(사이트 이름과 메뉴)와 꼬리(메일)를 두른다 */
const shell = (main: string, lang: Lang) =>
  [
    `<header>${a('/', SITE_NAME, lang)}<nav>${NAV[lang].map(([p, t]) => a(p, t, lang)).join(' ')}</nav></header>`,
    `<main>\n${main}\n</main>`,
    `<footer><a href="mailto:${MAIL}">${MAIL}</a></footer>`
  ].join('\n');

const workList = (lang: Lang) => '<ul>' + WORKS.map((w) => `<li>${a(workPath(w), w.name[lang], lang)}: ${e(w.line[lang])}</li>`).join('') + '</ul>';

/* 지난 작업의 머리 안내 (화면의 PastNote 와 같은 글) */
function pastNote(w: WorkLite | undefined, lang: Lang): string[] {
  const past = w?.status === 'past' ? PAST_NOTE[w.slug] : undefined;
  if (!past) return [];
  const next = WORKS.find((x) => x.slug === past.next);
  const link = next ? ' ' + a(workPath(next), lang === 'ko' ? `${next.name.ko} 보기` : `See ${next.name.en}`, lang) : '';
  return [`<p>${e(past.state[lang])}. ${e(past.note[lang])}${link}</p>`];
}

function workBody(w: Work, lang: Lang): string {
  const out = [`<h1>${e(w.name[lang])}</h1>`, `<p>${e(w.line[lang])}</p>`, ...pastNote(w, lang), ...w.about.map((p) => `<p>${e(p[lang])}</p>`)];
  const links = w.links.map((l) => `<li><a href="${e((lang === 'ko' && l.urlKo) || l.url)}">${e(l.label[lang])}</a></li>`);
  if (links.length) out.push(`<ul>${links.join('')}</ul>`);
  out.push(`<pre><code>${e(w.quick.line)}</code></pre>`, `<p>${e(w.quick.ask[lang])}</p>`);
  out.push(`<h2>${lang === 'ko' ? '기능' : 'Features'}</h2>`);
  for (const f of w.features) out.push(`<h3>${e(f.title[lang])}</h3>`, `<p>${e(f.body[lang])}</p>`);
  for (const s of w.steps) {
    out.push(`<h2>${e(s.title[lang])}</h2>`, `<p>${e(s.body[lang])}</p>`);
    for (const b of s.blocks) {
      if (b.t === 'copy') out.push(`<p>${e(b.label[lang])}</p>`, `<pre><code>${e(b.text[lang])}</code></pre>`);
      else if (b.t === 'rules') out.push(`<ul>${b.items.map(([k, v]) => `<li><code>${e(k)}</code> ${e(v[lang])}</li>`).join('')}</ul>`);
    }
  }
  return out.join('\n');
}

function docsIndex(docs: Doc[], lang: Lang): string {
  const link = (d: Doc) => `<li>${a(d.path, d.title, lang)}${d.summary ? ': ' + e(d.summary) : ''}</li>`;
  const ko = lang === 'ko';
  const th = (s: string) => `<th scope="col">${s}</th>`;
  const fit =
    `<h2>${ko ? '한눈에 보기' : 'At a glance'}</h2>\n<table><thead><tr>${[ko ? '작업' : 'Work', ko ? '형태' : 'Form', ko ? '필요한 것' : 'You need', ko ? '선택 사항' : 'Optional'].map(th).join('')}</tr></thead><tbody>` +
    WORKS.map((w) => `<tr><th scope="row">${a(workPath(w), w.name[lang], lang)}</th><td>${e(w.fit.form.map((f) => f[lang]).join(' · '))}</td><td>${e(w.fit.need[lang])}</td><td>${w.fit.extra ? e(w.fit.extra[lang]) : ''}</td></tr>`).join('') +
    '</tbody></table>';
  const out = [`<h1>${e(DOCS_META.title[lang])}</h1>`, `<p>${e(DOCS_META.desc[lang])}</p>`, fit];
  for (const g of GROUPS) {
    if (g.id === 'works') {
      for (const { work, main, ref } of docsByWork(docs)) {
        if (main.length + ref.length) out.push(`<h2>${e(work.name[lang])}</h2>`, `<ul>${[...main, ...ref].map(link).join('')}</ul>`);
      }
      continue;
    }
    const list = docs.filter((d) => d.group === g.id);
    if (list.length) out.push(`<h2>${e(g.name[lang])}</h2>`, `<ul>${list.map(link).join('')}</ul>`);
  }
  return out.join('\n');
}

export type BodyOf = { kind: 'home' } | { kind: 'work'; work: Work } | { kind: 'log' } | { kind: 'samples' } | { kind: 'about' } | { kind: 'atelier' } | { kind: 'docs'; docs: Doc[] } | { kind: 'doc'; doc: Doc } | { kind: '404' };

export function pageBody(b: BodyOf, lang: Lang): string {
  let main: string;
  if (b.kind === 'home') {
    main = [
      `<h1>${SITE_NAME}</h1>`,
      `<p>${e(HOME_DESC[lang])}</p>`,
      `<h2>${lang === 'ko' ? '작업' : 'Works'}</h2>`,
      workList(lang),
      `<h2>${lang === 'ko' ? '도구' : 'Tools'}</h2>`,
      '<ul>' + TOOLS.map((t) => `<li>${a(t.href ?? '/', t.name[lang], lang)}: ${e(t.line[lang])}</li>`).join('') + '</ul>',
      `<h2>${e(SAMPLES_META.title[lang])}</h2>`,
      '<ul>' + SAMPLES.map((s) => `<li>${a(s.href, s.name[lang], lang)}: ${e(s.line[lang])}</li>`).join('') + '</ul>'
    ].join('\n');
  } else if (b.kind === 'work') main = workBody(b.work, lang);
  else if (b.kind === 'log') {
    main = [
      `<h1>${e(LOG_META.title[lang])}</h1>`,
      `<p>${e(LOG_META.desc[lang])}</p>`,
      '<ul>' + LOG.map((l) => `<li id="${l.id}"><time datetime="${l.d}">${l.d}</time> ${e(workById(l.w)?.name[lang] ?? '')}: ${e(l[lang])}</li>`).join('') + '</ul>'
    ].join('\n');
  } else if (b.kind === 'samples') {
    main = [
      `<h1>${e(SAMPLES_META.title[lang])}</h1>`,
      `<p>${e(SAMPLES_META.desc[lang])}</p>`,
      ...SAMPLES.flatMap((s) => [
        `<h2>${a(s.href, s.name[lang], lang)}</h2>`,
        `<p>${e(s.line[lang])}</p>`,
        s.note ? `<p>${e(s.note[lang])}</p>` : '',
        `<img src="${s.shot.small}" alt="${e(s.shot.alt[lang])}" width="1280" height="800" loading="lazy" />`,
        s.path ? `<p>${e(s.path.line[lang])}</p>\n<ul>${s.path.steps.map((x) => `<li>${a(x.href, x.name[lang], lang)}: ${e((x.ask ?? x.line)?.[lang] ?? '')}</li>`).join('')}</ul>` : ''
      ])
    ].join('\n');
  } else if (b.kind === 'about') {
    main = [`<h1>${e(ABOUT_META.title[lang])}</h1>`, `<p>${e(ABOUT_META.desc[lang])}</p>`, workList(lang), `<p><a href="mailto:${MAIL}">${MAIL}</a></p>`].join('\n');
  } else if (b.kind === 'atelier') {
    main = [`<h1>${e(ATELIER_META.title[lang])}</h1>`, `<p>${e(ATELIER_META.desc[lang])}</p>`, workList(lang)].join('\n');
  } else if (b.kind === 'docs') main = docsIndex(b.docs, lang);
  else if (b.kind === 'doc') {
    const w = workOfDoc(b.doc);
    main = [
      `<p>${a('/docs', DOCS_META.title[lang], lang)}${w ? ' / ' + a(workPath(w), w.name[lang], lang) : ''}</p>`,
      `<h1>${e(b.doc.title)}</h1>`,
      b.doc.summary ? `<p>${e(b.doc.summary)}</p>` : '',
      ...pastNote(w, lang),
      mdHtml(b.doc.body, lang),
      `<p>${a(b.doc.path + (lang === 'ko' ? '.ko.md' : '.md'), 'Markdown', lang)}</p>`
    ].join('\n');
  } else main = `<h1>${e(NOT_FOUND_META.title[lang])}</h1>\n<p>${e(NOT_FOUND_META.desc[lang])}</p>`;
  return shell(main, lang);
}

/* 본문 상자. JS 가 1.5초 안에 뜨면 보이지 않고(그 전에 덮어쓰임), 못 뜨면 그때 드러난다.
   글자는 DOM 에 그대로 있어 검색 로봇과 화면 읽기 도구가 읽는다 */
export const PRE_STYLE =
  '<style>.pre{max-width:720px;margin:0 auto;padding:32px 20px;line-height:1.6;animation:pre-in 0s 1.5s both}.pre a{color:inherit}.pre pre{overflow-x:auto}.pre img{max-width:100%;height:auto}@keyframes pre-in{from{visibility:hidden}}</style>';

/* 템플릿의 빈 #root 에 본문을 넣고 head 끝에 상자 스타일을 단다 */
export function applyBody(html: string, body: string): string {
  if (!html.includes('<div id="root"></div>')) throw new Error('prerender: 템플릿에서 빈 #root 를 찾지 못했다');
  return html.replace('</head>', () => '    ' + PRE_STYLE + '\n  </head>').replace('<div id="root"></div>', () => `<div id="root"><div class="pre">\n${body}\n</div></div>`);
}
