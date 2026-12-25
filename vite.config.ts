import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { readDocFiles } from './scripts/read-docs.ts'
import { buildDocs, plain } from './src/content/docs/parse.ts'

/* 문서 목록과 검색 글을 빌드 때 만든다. 언어마다 둘씩:
   virtual:docs/list-<lang> 는 본문 없는 목록, virtual:docs/text-<lang> 는 경로 → 요약과 본문 글.
   브라우저 쪽은 src/content/docs/load.ts 가 늦게 불러온다 */
function docsIndex(): Plugin {
  const PREFIX = 'virtual:docs/'
  const RESOLVED = '\0' + PREFIX
  return {
    name: 'studio-docs-index',
    resolveId: (id) => (id.startsWith(PREFIX) ? '\0' + id : undefined),
    load(id) {
      if (!id.startsWith(RESOLVED)) return undefined
      const [kind, lang] = id.slice(RESOLVED.length).split('-') as ['list' | 'text', 'en' | 'ko']
      const docs = buildDocs(readDocFiles())[lang]
      const data =
        kind === 'list'
          ? docs.map(({ body: _b, raw: _r, md: _m, ...meta }) => meta)
          : Object.fromEntries(docs.map((d) => [d.path, d.summary + ' ' + plain(d.body)]))
      return `export default ${JSON.stringify(data)}`
    },
    configureServer(server) {
      const stale = (file: string) => {
        if (!file.endsWith('.md')) return
        for (const m of server.moduleGraph.idToModuleMap.values()) {
          if (m.id?.startsWith(RESOLVED)) server.moduleGraph.invalidateModule(m)
        }
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', stale).on('unlink', stale).on('change', stale)
    },
  }
}

/* pnpm preview 가 배포 호스트처럼 굴게 한다: 경로별로 구운 index.html, ?lang=ko 의 한국어판(middleware.ts 와 같은 규칙),
   vercel.json 의 단순 리다이렉트, 없는 주소의 404.html(404 상태) */
function servePrerendered(): Plugin {
  return {
    name: 'studio-serve-prerendered',
    configurePreviewServer(server) {
      const dist = join(server.config.root, server.config.build.outDir)
      const vercel = JSON.parse(readFileSync(join(server.config.root, 'vercel.json'), 'utf8')) as {
        redirects?: { source: string; destination: string; has?: unknown }[]
      }
      const moved = new Map(
        (vercel.redirects ?? []).filter((r) => !r.has && !/[:(*]/.test(r.source)).map((r) => [r.source, r.destination]),
      )
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://x')
        if ((req.method !== 'GET' && req.method !== 'HEAD') || /\.[a-z0-9]+$/i.test(url.pathname)) return next()
        const path = url.pathname.replace(/\/+$/, '')
        const to = moved.get(path)
        if (to) {
          res.statusCode = 307
          res.setHeader('Location', to)
          return res.end()
        }
        const ko = url.searchParams.get('lang') === 'ko' && !path.startsWith('/tools') ? `/__ko${path}/index.html` : ''
        const file = [ko, `${path}/index.html`].find((f) => f && existsSync(join(dist, f)))
        if (file) {
          req.url = file + url.search
          return next()
        }
        res.statusCode = 404
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(readFileSync(join(dist, '404.html')))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), docsIndex(), servePrerendered()],
  build: {
    /* 어느 화면이 어느 조각을 쓰는지. scripts/prerender.ts 가 읽고 지운다 */
    manifest: 'manifest.json',
    /* three 는 공방에서만 늦게 불러온다. 공방 코드와 떼어 두면 공방만 고쳐 배포해도 three 는 캐시에서 온다.
       three 한 덩어리(약 640kB, gzip 약 160kB)는 줄일 수 없어 경고 한도를 그 크기에 맞춘다 */
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }] },
      },
    },
  },
})
