import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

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
  plugins: [react(), servePrerendered()],
})
