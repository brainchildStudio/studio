import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { expect, test } from 'vitest';
import { Markdown } from './md.tsx';

const render = (body: string) =>
  renderToStaticMarkup(
    createElement(MemoryRouter, null, createElement(Markdown, { body, href: (p: string) => p })),
  );

test('어느 블록에도 안 맞는 줄에서 멈추지 않는다', () => {
  for (const body of ['| 표가 아닌 줄', '::Living-Tokens::', '::x:: 설명', '앞 문단\n| 혼자 있는 줄\n뒤 문단']) {
    expect(render(body)).toContain('<p>');
  }
});

test('구분선 끝 공백과 CRLF 줄바꿈도 표로 읽는다', () => {
  expect(render('| a | b |\n|---|---| \n| 1 | 2 |')).toContain('<table');
  expect(render('| a | b |\r\n|---|---|\r\n| 1 | 2 |\r\n')).toContain('<table');
});
