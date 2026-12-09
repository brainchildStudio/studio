/* 문서용 가벼운 마크다운 렌더러. 쓰는 문법만: 제목(##, ###), 문단, 목록, 코드 블록, 표, 인용, 그림, 굵게, 코드, 링크 */
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { CopyButton } from '../components/bits.tsx';
import { slugify } from '../content/docs/parse.ts';

type Href = (path: string) => string;

function inline(text: string, href: Href, key = ''): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(!\[[^\]]*\]\([^)]+\))|(\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const s = m[0];
    const k = key + i++;
    if (m[1]) out.push(<code key={k}>{s.slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={k}>{s.slice(2, -2)}</strong>);
    else {
      const p = /^!?\[([^\]]*)\]\(([^)]+)\)$/.exec(s)!;
      if (m[3]) out.push(<img key={k} src={p[2]} alt={p[1]} loading="lazy" decoding="async" />);
      else if (/^(https?:|mailto:)/.test(p[2]) || /^\/(tools\/|llms\.txt|rss(\.ko)?\.xml)/.test(p[2]) || /\.md$/.test(p[2]))
        out.push(
          <a key={k} href={p[2]} target={p[2].startsWith('http') ? '_blank' : undefined} rel="noopener">
            {p[1]}
          </a>
        );
      else
        out.push(
          <Link key={k} to={href(p[2])}>
            {p[1]}
          </Link>
        );
    }
    last = m.index + s.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (line: string) =>
  line
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());

export function Markdown({ body, href, embeds }: { body: string; href: Href; embeds?: Record<string, ReactNode> }) {
  const lines = body.replace(/\r\n?/g, '\n').split('\n');
  const out: ReactNode[] = [];
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    const key = 'b' + k++;
    if (!line.trim()) {
      i++;
    } else if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++;
      const code = buf.join('\n');
      out.push(
        <div key={key} className="d-code">
          <div className="d-code-h">
            <span>{lang || 'text'}</span>
            <CopyButton className="d-copy" text={code} />
          </div>
          <pre>
            <code>{code}</code>
          </pre>
        </div>
      );
    } else if (/^::[a-z-]+::$/.test(line.trim())) {
      out.push(<div key={key}>{embeds?.[line.trim().slice(2, -2)] ?? null}</div>);
      i++;
    } else if (/^#{2,3} /.test(line)) {
      const depth = line.startsWith('### ') ? 3 : 2;
      const text = line.slice(depth + 1);
      const H = depth === 2 ? 'h2' : 'h3';
      out.push(
        <H key={key} id={slugify(text)}>
          {inline(text, href)}
        </H>
      );
      i++;
    } else if (line.startsWith('|') && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1] ?? '')) {
      const head = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++]));
      out.push(
        <div key={key} className="d-table">
          <table>
            <thead>
              <tr>
                {head.map((c, j) => (
                  <th key={j}>{inline(c, href)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, j) => (
                <tr key={j}>
                  {r.map((c, n) => (
                    <td key={n}>{inline(c, href)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line);
      const items: string[] = [];
      while (i < lines.length && /^(- |\d+\. )/.test(lines[i])) items.push(lines[i++].replace(/^(- |\d+\. )/, ''));
      const T = ordered ? 'ol' : 'ul';
      out.push(
        <T key={key}>
          {items.map((t, j) => (
            <li key={j}>{inline(t, href)}</li>
          ))}
        </T>
      );
    } else if (line.startsWith('> ')) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) buf.push(lines[i++].slice(2));
      out.push(<blockquote key={key}>{inline(buf.join(' '), href)}</blockquote>);
    } else if (/^!\[[^\]]*\]\([^)]+\)$/.test(line.trim())) {
      out.push(
        <figure key={key} className="d-fig">
          {inline(line.trim(), href)}
        </figure>
      );
      i++;
    } else {
      const buf: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(```|#{2,3} |- |\d+\. |> |\||::)/.test(lines[i])) buf.push(lines[i++]);
      // 어느 블록에도 안 맞는 줄(표가 아닌 | 줄, 이름 꼴이 아닌 :: 줄)은 문단으로 받고 넘어간다. 안 그러면 i 가 멈춘다
      if (!buf.length) buf.push(lines[i++]);
      out.push(<p key={key}>{inline(buf.join(' '), href)}</p>);
    }
  }
  return <>{out}</>;
}
