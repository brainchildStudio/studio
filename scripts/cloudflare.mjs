/* Cloudflare Pages 용 파일을 dist 에 만든다. pnpm build 뒤에 node scripts/cloudflare.mjs.
   규칙의 정본은 vercel.json 이고, 여기서는 옮기기만 한다.
   _worker.js: 리다이렉트, ?lang=ko 한국어판(middleware.ts 와 같은 규칙), 응답 헤더
   _headers, _routes.json: 워커를 거치지 않는 정적 파일용
   올릴 때는 숨은 폴더(.omc)를 뺀 사본으로: rsync -a --exclude '.*' dist/ <사본>/
   그다음 wrangler pages deploy <사본> --project-name brainchild-studio --branch main */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const dist = join(root, 'dist')
if (!existsSync(join(dist, 'index.html'))) throw new Error('cloudflare: dist 가 없다. pnpm build 먼저')
const { redirects, headers } = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'))

/* vercel.json 의 source 를 정규식으로. 쓰는 문법만: :a, :a(x|y), :a*, :a+, (.*) */
function compile(source) {
  const keys = []
  let out = ''
  let rest = source
  while (rest) {
    let m
    if ((m = /^\/:(\w+)([*+])/.exec(rest))) {
      keys.push(m[1])
      out += m[2] === '*' ? '(?:/(.+?))?' : '/(.+?)'
    } else if ((m = /^:(\w+)(?:\(([^()]*)\))?/.exec(rest))) {
      keys.push(m[1])
      out += `(${m[2] ?? '[^/]+?'})`
    } else if ((m = /^\([^()]*\)/.exec(rest))) {
      keys.push('')
      out += m[0]
    } else {
      m = [rest[0]]
      out += rest[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }
    rest = rest.slice(m[0].length)
  }
  return { re: `^${out}/?$`, keys }
}

const rules = redirects.map((r) => {
  if (r.has?.some((h) => h.type !== 'query' || h.value !== undefined)) throw new Error('cloudflare: 모르는 has 조건 ' + r.source)
  return { ...compile(r.source), to: r.destination, status: r.permanent ? 308 : 307, has: r.has?.map((h) => h.key) }
})
const heads = headers.map((h) => ({ re: compile(h.source).re, set: h.headers.map((x) => [x.key, x.value]) }))

const worker = `const rules = ${JSON.stringify(rules)}.map((r) => ({ ...r, re: new RegExp(r.re) }));
const heads = ${JSON.stringify(heads)}.map((h) => ({ ...h, re: new RegExp(h.re) }));

function redirect(url) {
  for (const r of rules) {
    const m = r.re.exec(url.pathname);
    if (!m || (r.has && !r.has.every((k) => url.searchParams.has(k)))) continue;
    const vars = Object.fromEntries(r.keys.map((k, i) => [k, m[i + 1] ?? '']));
    const fill = r.to.replace(/(\\/?):(\\w+)[*+]?/g, (all, slash, k) => (k in vars ? (vars[k] ? slash + vars[k] : '') : all));
    const to = new URL(fill, url);
    for (const [k, v] of url.searchParams) if (!to.searchParams.has(k)) to.searchParams.append(k, v);
    return new Response(null, { status: r.status, headers: { Location: to.toString() } });
  }
}

async function page(request, env, url) {
  const get = (path) => {
    const to = new URL(url);
    to.pathname = path;
    return env.ASSETS.fetch(new Request(to, request));
  };
  if (/\\.[a-z0-9]+$/i.test(url.pathname)) return env.ASSETS.fetch(request);
  const path = url.pathname.replace(/\\/+$/, '');
  if (url.searchParams.get('lang') === 'ko' && !/^\\/(__ko|assets|tools|fonts)\\//.test(url.pathname)) {
    const ko = await get('/__ko' + path + '/');
    if (ko.ok || ko.status === 304) return ko;
  }
  return get(path + '/');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const moved = redirect(url);
    if (moved) return moved;
    const res = await page(request, env, url);
    /* 정적 도구는 css, js 를 상대 경로로 부른다. 끝 / 가 없으면 한 단계 위에서 찾아 깨지므로 / 붙은 주소로 보낸다 */
    if ((res.ok || res.status === 304) && /^\\/tools\\/[^/.]+$/.test(url.pathname)) {
      return new Response(null, { status: 308, headers: { Location: url.origin + url.pathname + '/' + url.search } });
    }
    const out = new Response(res.body, res);
    for (const h of heads) if (h.re.test(url.pathname)) for (const [k, v] of h.set) out.headers.set(k, v);
    if (url.hostname.endsWith('.pages.dev')) out.headers.set('X-Robots-Tag', 'noindex');
    return out;
  },
};
`
writeFileSync(join(dist, '_worker.js'), worker)

const text = headers
  .filter((h) => !h.source.includes(':'))
  .map((h) => [h.source.replace('(.*)', '*'), ...h.headers.map((x) => `  ${x.key}: ${x.value}`)].join('\n'))
for (const host of [':project.pages.dev', ':version.:project.pages.dev']) text.push(`https://${host}/*\n  X-Robots-Tag: noindex`)
writeFileSync(join(dist, '_headers'), text.join('\n\n') + '\n')

/* 파일만 있고 옮길 주소도 없는 폴더는 워커를 건너뛴다(무료 한도 하루 10만 건 아끼기) */
const exclude = []
for (const d of readdirSync(dist, { withFileTypes: true })) {
  if (!d.isDirectory() || d.name.startsWith('.') || redirects.some((r) => r.source.startsWith('/' + d.name))) continue
  const all = readdirSync(join(dist, d.name), { recursive: true })
  if (!all.some((f) => /\.(html|md)$/.test(f))) exclude.push(`/${d.name}/*`)
}
writeFileSync(join(dist, '_routes.json'), JSON.stringify({ version: 1, include: ['/*'], exclude }, null, 2))
console.log(`cloudflare: 리다이렉트 ${rules.length}, 헤더 ${heads.length}, 워커 제외 ${exclude.join(' ')}`)
