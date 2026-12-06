/* 디스크의 문서 md 를 읽는다 (브라우저 쪽은 src/content/docs/index.ts 가 글롭으로 읽는다) */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDocs } from '../src/content/docs/parse.ts';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DOCS_DIR = join(ROOT, 'src/content/docs');

/* '<묶음>/<파일>.md' → 원문 */
export function readDocFiles(): Record<string, string> {
  const files: Record<string, string> = {};
  for (const g of readdirSync(DOCS_DIR, { withFileTypes: true })) {
    if (!g.isDirectory()) continue;
    for (const f of readdirSync(join(DOCS_DIR, g.name))) {
      if (f.endsWith('.md')) files[g.name + '/' + f] = readFileSync(join(DOCS_DIR, g.name, f), 'utf8');
    }
  }
  return files;
}

export const readDocs = () => buildDocs(readDocFiles());
