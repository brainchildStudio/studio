/* 문서 목록 (브라우저 쪽). md 원문을 그대로 묶어 온다 */
import { buildDocs } from './parse.ts';

const files = import.meta.glob<string>('./**/*.md', { query: '?raw', import: 'default', eager: true });

export const DOCS = buildDocs(files);
export { GROUPS, headings, plain } from './parse.ts';
export type { Doc, Heading } from './parse.ts';
