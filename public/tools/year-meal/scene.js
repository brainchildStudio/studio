// 급식실 바닥에 놓인 큰 스테인리스 식판과 다섯 더미. 단위 m, y 가 위, 카메라는 앞(z 가 큰 쪽)에서 본다.
// 물건은 전부 실제 크기. 움직임이 없으면 다시 그리지 않는다.
(() => {
  const T = globalThis.T3, { FOODS, ROOM, DEEP } = globalThis.Meal, V3 = T.Vector3, { PI, sin, cos, sqrt, abs, min, max, floor, exp, hypot } = Math
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }
  const random = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

  /* ---------- 모양 ---------- */
  const geo = (P, N, U, I) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); return g }
  const wave = (x, y, z, f, s) => (sin(x * f + s + 1.7 * sin(y * f * .8 + s * 2)) + sin(y * f * 1.1 + s * 3 + 1.3 * sin(z * f * .9)) + sin(z * f * .93 + s * 5 + 1.5 * sin(x * f * 1.2))) / 3
  // 여섯 면으로 나눈 공을 shape(방향) 으로 빚는다. 면마다 0~1 무늬 자리를 갖는다
  const ball = (n, shape, side) => {
    const P = [], N = [], U = [], I = [], F = [[[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]]
    const at = (f, a, b) => { const x = Math.tan(a * PI / 4), y = Math.tan(b * PI / 4), d = [0, 1, 2].map((k) => f[0][k] + f[1][k] * x + f[2][k] * y), l = hypot(...d); return shape(d[0] / l, d[1] / l, d[2] / l) }
    for (const f of F) { const o = P.length / 3, m = side && f[0][1] === 0 ? side : n
      for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * 2 - 1, b = j / m * 2 - 1, e = .02, p = at(f, a, b), u1 = at(f, a + e, b), u0 = at(f, a - e, b), v1 = at(f, a, b + e), v0 = at(f, a, b - e), u = new V3(u1[0] - u0[0], u1[1] - u0[1], u1[2] - u0[2]), v = new V3(v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]), q = u.cross(v).normalize(); P.push(...p); N.push(q.x, q.y, q.z); U.push(i / n, m === n ? j / m : j / m * .28) }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = o + j * (n + 1) + i; I.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1) } }
    return geo(P, N, U, I)
  }
  // 옆선(반지름, 높이)을 부드럽게 잇는다. t 0 이 맨 위
  const turned = (p) => (t) => { const x = clamp(t) * (p.length - 1), i = min(p.length - 2, floor(x)), f = x - i, g = (k) => p[clamp(k, 0, p.length - 1)], c = (a) => { const [w, x0, y, z] = [g(i - 1)[a], g(i)[a], g(i + 1)[a], g(i + 2)[a]]; return .5 * (2 * x0 + (y - w) * f + (2 * w - 5 * x0 + 4 * y - z) * f * f + (3 * x0 - w - 3 * y + z) * f * f * f) }; return [max(0, c(0)), c(1)] }

  const merge = (list) => { const P = [], N = [], U = [], I = []; for (const g of list) { const o = P.length / 3; for (const v of g.attributes.position.array) P.push(v); for (const v of g.attributes.normal.array) N.push(v); for (const v of g.attributes.uv.array) U.push(v); for (const v of g.index.array) I.push(v + o) } return geo(P, N, U, I) }
  // 옆선을 돌린다. 점은 아래 가운데에서 바깥을 거쳐 위 가운데로, null 은 끊는 자리
  const lathe = (line, M, uv) => { const P = [], N = [], U = [], I = []; let row = null
    line.forEach((p, i) => { if (!p) { row = null; return } const q = line[i - 1] || p, r = line[i + 1] || p, dx = r[0] - q[0], dy = r[1] - q[1], l = hypot(dx, dy) || 1, k = P.length / 3
      for (let j = 0; j <= M; j++) { const a = j / M * 2 * PI, c = cos(a), s = sin(a); P.push(p[0] * c, p[1], p[0] * s); N.push(dy / l * c, -dx / l, dy / l * s); U.push(...uv(i, p, c, s, j / M)) }
      if (row !== null) for (let j = 0; j < M; j++) { if (line[i - 1][0] > .001) I.push(row + j, k + j, row + j + 1); if (p[0] > .001) I.push(k + j, k + j + 1, row + j + 1) } row = k }); return geo(P, N, U, I) }
  const DOT = [3 / 256, 1 - 3 / 256]      // 무늬 왼쪽 위 귀퉁이에 둔 한 가지 색 자리
  const SHAPE = {
    // 남색 공기에 수북이 담은 밥. uv.x 가 2 를 넘는 자리는 그릇이다
    rice: () => { const heap = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (g.attributes.uv.getX(i) < 1.5) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i); p.setY(i, y + k * smooth(.050, .038, hypot(x, z)) * wave(x * 18, y * 18, z * 18, 5, 2)) } return g }
      const bowl = [[.0002, -.0315], [.0285, -.0315], [.0300, -.0330], [.0315, -.0275], [.0430, -.0205], [.0520, -.0075], [.0562, .0070], [.0582, .0088], [.0568, .0104], [.0530, .0088], [.0462, .0010]], mound = [[.0474, .0020], [.0452, .0135], [.0385, .0235], [.0265, .0302], [.0125, .0322], [.0002, .0326]]
      const make = (M, b, m) => heap(lathe([...b.map((i) => bowl[i]), null, ...m.map((i) => mound[i])], M, (i, p, c, q) => i < b.length ? [2 + DOT[0], DOT[1]] : [.5 + p[0] * c * 14 / 2, .5 + p[0] * q * 14 / 2]), .0028)
      return [make(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 1, 2, 3, 4, 5]), make(14, [1, 3, 4, 6, 7, 9, 10], [0, 1, 3, 5]), lathe([[.0002, -.031], [.030, -.031], [.057, .008], [.038, .026], [.0002, .031]], 8, () => [0, 0])] },
    egg: () => { const g = (x, y, z) => { const k = y > 0 ? .0295 : .0278, r = .0222 * (1 - .10 * y); return [x * r, y * k, z * r] }; return [ball(4, g), ball(3, g), ball(2, g)] },
    chicken: () => { const s = turned([[0, .056], [.017, .0535], [.0275, .043], [.031, .027], [.0290, .009], [.0225, -.009], [.0155, -.024], [.0122, -.035], [.0112, -.043], [.0085, -.047], [0, -.0475]])
      const make = (n, m) => { const meat = ball(n, (x, y, z) => { const a = Math.atan2(z, x), [q, h] = s(Math.acos(clamp(y, -1, 1)) / PI), k = 1 + .10 * wave(x, y, z, 4, 2) + .075 * wave(x, y * 2, z, 11, 6) + .06 * abs(wave(x, y * 2, z, 23, 3)); return [q * cos(a) * k * 1.10 + .004 * smooth(.03, -.05, h), h + .0022 * wave(x, y, z, 11, 9), q * sin(a) * k * .93] }); if (!m) return meat
        const b = turned([[0, -.0715], [.0045, -.071], [.0098, -.0675], [.0102, -.063], [.0068, -.0575], [.0058, -.052], [.0060, -.045], [.0030, -.043], [0, -.043]]), bone = ball(m, (x, y, z) => { const a = Math.atan2(z, x), [q, h] = b(Math.acos(clamp(-y, -1, 1)) / PI), k = 1 + .26 * cos(2 * a) * smooth(-.056, -.066, h); return [q * cos(a) * k + .005, h + .002 * abs(cos(a)) * smooth(-.06, -.07, h) * -1, q * sin(a) * k] })
        bone.attributes.uv.array.forEach((_, i, u) => { u[i] = DOT[i % 2] }); return merge([meat, bone]) }
      return [make(10, 4), make(6, 3), make(2)] },
    ramen: () => { const cake = (n, side) => ball(n, (x, y, z) => { const m = max(abs(x), abs(y), abs(z)), q = [x / m, y / m, z / m].map((c) => Math.atan(c) * 4 / PI), k = 1 - .07 * smooth(.6, 1, min(abs(q[0]), abs(q[2]))); return [q[0] * .0465 * k, q[1] * .0098, q[2] * .0465 * k] }, side), make = (S) => { const r = random(23), parts = [cake(5, 2)]
      // 면발. 한 가닥이 물결치며 고리를 만들고 끝에서 옆으로 말려 내려간다
      for (const up of [1, -1]) for (let i = 0; i < 9; i++) { const P = [], N = [], U = [], I = [], z0 = (i - 4) * .0112, ph = i * .3 + r() * 1.5 + (up > 0 ? 0 : 2), waves = 4.3 + r() * .7, A = .0074 + r() * .0022, at = (t) => { const x = (t * 2 - 1) * .0475, q = ph + t * waves * 2 * PI, edge = smooth(.80, 1, abs(t * 2 - 1)), rim = smooth(3.2, 4.2, abs(i - 4) + abs(sin(q)) * .5); return new V3(x * (1 - .03 * rim) + .0050 * sin(2 * q + .5) + .0035 * sin(z0 * 90 + up), up * (.0112 + .0026 * sin(q * .37 + i * 1.7) + .0022 * cos(q) - .0085 * edge - .0035 * rim), (z0 + A * sin(q) + .0045 * sin(x * 75 + up * 2)) * (1 - .05 * edge)) }
        const c = new V3(), d = new V3(), u = new V3(), w = new V3(); for (let j = 0; j <= S; j++) { c.copy(at(j / S)); d.copy(at((j + .5) / S)).sub(at((j - .5) / S)).normalize(); u.set(0, up, 0).addScaledVector(d, -up * d.y).normalize(); w.crossVectors(d, u); for (let k = 0; k < 3; k++) { const a = (k - 1) * 1.75, R = .0036, nx = u.x * cos(a) + w.x * sin(a), ny = u.y * cos(a) + w.y * sin(a), nz = u.z * cos(a) + w.z * sin(a); P.push(c.x + nx * R, c.y + ny * R, c.z + nz * R); N.push(nx, ny, nz); U.push(...DOT) } if (j) for (let k = 0; k < 2; k++) { const a = (j - 1) * 3 + k, b = a + 1; I.push(a, b, b + 3, a, b + 3, a + 3) } } parts.push(geo(P, N, U, I)) }
      return merge(parts) }
      return [make(22), make(9), cake(1, 1)] },
    // 종이컵. 몸통은 무늬 아래 절반(흰 컵과 갈색 띠), 뚜껑은 위 절반을 쓴다
    coffee: () => { const make = (M, body, lid) => lathe([...body, null, ...lid], M, (i, p, c, q, u) => i > body.length ? [.25 + .245 * p[2] * c, .75 + .245 * p[2] * q] : [u * 2, p[2]])
      const lid = [[.0436, .0415, 1], [.0462, .0425, .99], [.0462, .0480, .97], [.0440, .0500, .94], [.0412, .0510, .90], [.0398, .0572, .86], [.0375, .0584, .80], [.0350, .0560, .72], [.0002, .0555, 0]]
      return [make(20, [[.0002, -.0545, .03], [.0278, -.0545, .01], [.0288, -.0560, .0], [.0336, -.0215, .152], [.0347, -.0215, .156], [.0408, .0225, .340], [.0396, .0225, .344], [.0432, .0430, .47]], lid), make(10, [[.0002, -.0550, .01], [.0288, -.0555, .005], [.0432, .0430, .47]], [1, 2, 5, 7, 8].map((i) => lid[i])), lathe([[.0002, -.055], [.029, -.055], [.045, .050], [.0002, .057]], 8, () => [0, 0])] },
  }

  /* ---------- 무늬. 높이 그림을 만들어 색과 결로 바꾼다 ---------- */
  const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
  const heights = (n) => { const h = new Float32Array(n * n), M = n - 1; return { n, h, put(x, y, z) { const k = (y & M) * n + (x & M); if (z > h[k]) h[k] = z } } }
  const maps = ({ n, h }, k, paint, flat) => {
    const A = canvas(n), B = canvas(n), a = A.getContext('2d'), b = B.getContext('2d'), pa = a.createImageData(n, n), pb = b.createImageData(n, n), M = n - 1
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, g = (u, v) => h[((y + v) & M) * n + ((x + u) & M)], dx = (g(-1, 0) - g(1, 0)) * k, dy = (g(0, -1) - g(0, 1)) * k, l = sqrt(dx * dx + dy * dy + 1), c = paint(h[i], x, y); pa.data.set([c[0], c[1], c[2], 255], i * 4); pb.data.set([(dx / l * .5 + .5) * 255, (-dy / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], i * 4) }
    a.putImageData(pa, 0, 0); b.putImageData(pb, 0, 0); if (flat) { a.fillStyle = flat; a.fillRect(0, 0, 7, 7); b.fillStyle = '#8080ff'; b.fillRect(0, 0, 7, 7) } return { map: tex(A, true), normalMap: tex(B) }
  }
  const tex = (c, color) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 4; return t }
  const ramp = (s) => (v) => { v = clamp(v) * (s.length - 1); const i = min(s.length - 2, floor(v)), f = v - i; return s[i].map((c, k) => mix(c, s[i + 1][k], f)) }
  const LOOK = {
    rice: () => { const r = random(3), H = heights(256); for (let i = 0; i < 700; i++) { const cx = r() * 256, cy = r() * 256, a = r() * PI, L = 15 + r() * 4, W = 5.6 + r(), z = .25 + r() * .5, c = cos(a), s = sin(a); for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) { const u = (x * c + y * s) / L, v = (-x * s + y * c) / W, d = u * u * u * u + v * v; if (d < 1) H.put(floor(cx + x), floor(cy + y), z + .42 * sqrt(1 - d)) } }
      const c = ramp([[226, 220, 205], [240, 236, 226], [247, 244, 237], [253, 252, 248], [255, 255, 252]]); return maps(H, 3.0, (h) => c(h * .95), '#fffdf6') },
    ramen: () => { const r = random(11), H = heights(256), dot = (x, y, z, w) => { const m = Math.ceil(w); for (let b = -m; b <= m; b++) for (let a = -m; a <= m; a++) { const d = (a * a + b * b) / w / w; if (d < 1) H.put(floor(x + a), floor(y + b), z + .24 * sqrt(1 - d)) } }
      for (let l = 0; l < 3; l++) for (let i = 0; i < 17; i++) { const y0 = (i + .5 * (l % 2)) * 15.06, p = r() * 6.28, f = 2 * PI * (9 + floor(r() * 3)) / 256, A = 8 + r() * 4, z = l * .24 + r() * .1, sway = r() * 6.28; for (let s = 0; s < 256; s += .6) { const q = f * s + p; dot(s + 5.5 * sin(2 * q + .4), y0 + A * sin(q) + 4 * sin(s * 2 * PI / 256 * 2 + sway), z + .06 * sin(q * .5 + i), 4.1) } }
      const c = ramp([[150, 104, 44], [196, 146, 70], [220, 178, 100], [234, 200, 128], [240, 212, 146]]); return maps(H, 4.2, (h) => c(h * .8), '#f6e0a6') },
    chicken: () => { const r = random(5), H = heights(256); for (let i = 0; i < 900; i++) { const cx = r() * 256, cy = r() * 256, R = 2.5 + r() * r() * 15, e = .55 + r() * .45, a = r() * PI, c = cos(a), s = sin(a), z = r() * .55, m = Math.ceil(R / e); for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const u = (x * c + y * s) / R, v = (-x * s + y * c) / (R * e), d = u * u + v * v; if (d < 1) H.put(floor(cx + x), floor(cy + y), z + .35 * (1 - d)) } }
      const c = ramp([[122, 62, 20], [176, 102, 38], [208, 138, 60], [224, 163, 84], [236, 186, 112]]), q = random(8), low = (x, y) => .5 + .25 * (sin(x * 2 * PI / 128 + 2 * sin(y * 2 * PI / 256)) + sin(y * 2 * PI / 128 + 1.7 * sin(x * 2 * PI / 256 + 1))); return maps(H, 5, (h, x, y) => c(.22 + h * .72 - .34 * low(x, y) + (q() - .5) * .10), '#efe2c8') },
    egg: () => { const r = random(9), H = heights(256); for (let i = 0; i < 256 * 256; i++) H.h[i] = r() * .16; const c = ramp([[243, 238, 232], [255, 255, 255]]); const spots = new Set(); for (let i = 0; i < 120; i++) { const x = floor(r() * 250), y = floor(r() * 250); spots.add(y * 256 + x); if (r() > .5) spots.add(y * 256 + x + 1).add((y + 1) * 256 + x) } return maps(H, .5, (h, x, y) => spots.has(y * 256 + x) ? [206, 176, 152] : c(h * 6)) },
    coffee: () => { const n = 1024, A = canvas(n), g = A.getContext('2d'), r = random(21)
      // 몸통: 그림에서 아래 절반(y 512~1024), 컵 바닥이 1024. 흰 종이에 골판지 띠
      g.fillStyle = '#f7f6f2'; g.fillRect(0, 512, n, 512); const y0 = 1024 - .342 * 1024, y1 = 1024 - .154 * 1024
      g.fillStyle = '#a8713f'; g.fillRect(0, y0, n, y1 - y0); for (let x = 0; x < n; x += 16) { g.fillStyle = 'rgba(70,38,14,.13)'; g.fillRect(x, y0, 7, y1 - y0) } for (let i = 0; i < 900; i++) { g.fillStyle = r() > .5 ? 'rgba(60,32,12,.14)' : 'rgba(236,196,150,.16)'; g.fillRect(r() * n, y0 + r() * (y1 - y0 - 3), 3 + r() * 12, 2) }
      g.fillStyle = 'rgba(64,34,12,.55)'; g.fillRect(0, y1 - 4, n, 5); g.fillStyle = 'rgba(232,190,140,.8)'; g.fillRect(0, y0, n, 5)
      // 뚜껑: (256,256) 가운데 반지름 251
      const L = (R, c) => { g.fillStyle = c; g.beginPath(); g.arc(256, 256, R * 251, 0, 7); g.fill() }; g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, 512, 512); L(.95, '#d5d6d4'); L(.90, '#fbfbfa'); L(.79, '#c3c5c4'); L(.73, '#eeeeec'); g.fillStyle = '#4a3020'; g.beginPath(); g.ellipse(256, 98, 25, 11, 0, 0, 7); g.fill(); g.fillStyle = '#cfd0ce'; g.beginPath(); g.arc(256, 372, 10, 0, 7); g.fill()
      return { map: tex(A, true) } },
  }
  // 물건마다: 거칢, 반사, 결 세기, 가림 계산 반지름, 색 흔들기
  const KIND = {
    rice: { rough: .46, bump: .9, r: .046, tint: (r) => { const v = .86 + r() * .07; return [v, v * (.965 + r() * .015), v * (.90 + r() * .035)] }, mean: [.74, .73, .70] },
    ramen: { rough: .5, bump: 1.1, r: .046, tint: (r) => { const v = .88 + r() * .16; return [v, v * (.95 + r() * .06), v * (.86 + r() * .16)] }, mean: [.80, .58, .24] },
    egg: { rough: .47, bump: .25, r: .0245, tint: (r) => { const t = r(), v = .9 + r() * .14; return [mix(.62, .84, t) * v, mix(.31, .53, t) * v, mix(.165, .33, t) * v] }, mean: [.60, .34, .19] },
    chicken: { rough: .5, bump: 1.2, r: .036, tint: (r) => { const v = .80 + r() * .30; return [v, v * (.92 + r() * .12), v * (.86 + r() * .16)] }, mean: [.52, .26, .08] },
    coffee: { rough: .38, bump: 0, r: .05, tint: (r) => { const v = .88 + r() * .1; return [v, v * .99, v * .97] }, mean: [.58, .46, .36] },
  }

  /* ---------- 식판 ---------- */
  const MEAL = [-1.02, 2.20, .10], SHOES = [[-.50, 2.22, .06], [-.375, 2.235, -.05]]
  const HAVE = { rice: [-.087, .037, .066, [0, 0, 0]], ramen: [-.116, .016, -.082, [0, .1, 0]], egg: [0, .026, -.082, [0, .4, 1.5]], chicken: [.112, .034, -.086, [1.45, 0, .7]] }
  const TRAY = { x: 1.80, z0: -1.50, z1: 1.74, r: .26 }, SEG = 12
  const ringAt = (cx, cz, hx, hz, r, o) => { const out = []; for (const [sx, sz, a0] of [[1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI], [1, -1, 1.5 * PI]]) for (let i = 0; i <= SEG; i++) { const a = a0 + i / SEG * PI / 2; out.push([cx + sx * (hx - r) + cos(a) * (r + o), cz + sz * (hz - r) + sin(a) * (r + o), cos(a), sin(a)]) } return out }
  const wallLine = () => { const w = 12 * PI / 180, F = 78 * PI / 180, R = .07, q = .022, at = (y) => (y - DEEP / 2) * Math.tan(w), out = [], ox = at(R * (1 - cos(F))) - R * sin(F), oc = at(DEEP - q + q * cos(F)) + q * sin(F); for (let i = 0; i <= 8; i++) { const f = F * i / 8; out.push([ox + R * sin(f), R - R * cos(f), -sin(f), cos(f)]) } for (let i = 8; i >= 0; i--) { const f = F * i / 8; out.push([oc - q * sin(f), DEEP - q + q * cos(f), -sin(f), cos(f)]) } return out }
  const along = (g, Q) => { g.setAttribute('tangent', new T.BufferAttribute(new Float32Array(Q), 4)); return g }
  const loft = (box, line, floorFill) => { const P = [], N = [], U = [], I = [], Q = []; let run = 0; line.forEach(([o, y, no, ny], i) => { if (i) run += hypot(o - line[i - 1][0], y - line[i - 1][1]); let per = 0, prev; const L = ringAt(...box, o); L.push(L[0]); for (const [x, z, a, b] of L) { if (prev) per += hypot(x - prev[0], z - prev[1]); prev = [x, z]; P.push(x, y, z); N.push(no * a, ny, no * b); U.push(per, run + .37); Q.push(-b, 0, a, 1) } })
    const m = 4 * (SEG + 1) + 1; for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < m - 1; j++) { const k = i * m + j; I.push(k, k + m, k + m + 1, k, k + m + 1, k + 1) }
    if (floorFill) { const c = P.length / 3; P.push(box[0], line[0][1], box[1]); N.push(0, 1, 0); Q.push(1, 0, 0, 1); U.push(box[0], box[1]); for (let j = 0; j < m; j++) { P.push(P[j * 3], P[j * 3 + 1], P[j * 3 + 2]); N.push(0, 1, 0); Q.push(1, 0, 0, 1); U.push(P[j * 3], P[j * 3 + 2]) } for (let j = 0; j < m - 1; j++) I.push(c, c + 2 + j, c + 1 + j) } return along(geo(P, N, U, I), Q) }
  const CORNER = .17, trayParts = () => { const W = wallLine(), end = W[W.length - 1][0], mid = (TRAY.z0 + TRAY.z1) / 2, box = [0, mid, TRAY.x, (TRAY.z1 - TRAY.z0) / 2, TRAY.r], parts = []
    const sh = new T.Shape(ringAt(...box, 0).map((p) => new T.Vector2(p[0], p[1])))
    for (const f of FOODS) { const [x, z, a, b] = ROOM[f.id]; parts.push(loft([x, z, a, b, CORNER], W, true)); sh.holes.push(new T.Path(ringAt(x, z, a, b, CORNER, end).map((p) => new T.Vector2(p[0], p[1])).reverse())) }
    const s = new T.ShapeGeometry(sh, 1), p = s.attributes.position, P = [], N = [], U = [], I = [...s.index.array]; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), DEEP, p.getY(i)); N.push(0, 1, 0); U.push(p.getX(i), p.getY(i)) } for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]
    parts.push(along(geo(P, N, U, I), P.flatMap((_, i) => i % 3 ? [] : [1, 0, 0, 1])))
    // 바깥 테두리: 살짝 올라갔다 둥글게 말린다
    const lip = [[0, DEEP]]; for (let i = 1; i <= 5; i++) lip.push([.045 * i / 5, DEEP + .020 * smooth(0, 1, i / 5)]); for (let i = 0; i <= 10; i++) { const a = PI / 2 - i / 10 * 1.15 * PI; lip.push([.050 + .021 * cos(a), DEEP - .001 + .021 * sin(a)]) }
    parts.push(loft(box, lip.map((p, i) => { const a = lip[max(0, i - 1)], b = lip[min(lip.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy); return i ? [...p, -dy / l, dx / l] : [...p, 0, 1] }))); return parts }

  /* ---------- 숟가락, 젓가락 (실제 크기) ---------- */
  const strip = (rows) => { const P = [], N = [], U = [], I = [], M = 16; rows.forEach(([x, w, y, dip, th]) => { for (let j = 0; j <= M; j++) { const a = j / M * 2 * PI, u = cos(a), top = sin(a) >= 0 ? 1 : 0, e = sqrt(max(0, 1 - u * u)); P.push(x, y - dip * (1 - u * u) + (top ? 1 : -1) * th * min(1, e * 2.2), u * w); U.push(x * 3, u * w) } }); const m = M + 1; for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < M; j++) { const k = i * m + j; I.push(k, k + 1, k + m + 1, k, k + m + 1, k + m) } const g = geo(P, new Float32Array(P.length), U, I); g.computeVertexNormals(); return g }
  const spoon = () => { const R = []; for (let i = 0; i <= 14; i++) { const t = i / 14 * 2 - 1, c = sqrt(max(0, 1 - t * t)); R.push([-.076 + .027 * t, max(.0004, .0215 * c), .0075, .0062 * c, .0006]) } R.pop(); for (let i = 0; i <= 14; i++) { const t = i / 14; R.push([mix(-.0515, .108, t), mix(.0045, .0052, t) + .0018 * smooth(.7, 1, t), .0078 + .006 * sin(t * PI) * (1 - t * .3) - .003 * t, 0, .0013]) } R.push([.1095, .0004, .0052, 0, .0004]); return strip(R) }
  const stick = () => strip([[-.115, .0003, .003, 0, .0003], [-.1145, .0021, .003, 0, .0016], [.02, .0029, .003, 0, .0020], [.114, .0038, .003, 0, .0024], [.115, .0004, .003, 0, .0004]])

  /* ---------- 흰 실내화 (26cm). 밑창 둘레에서 발 넣는 자리까지 이어 올린다 ---------- */
  const shoe = (side) => { const M = 36, sole = (a, k) => { const c = cos(a), s = sin(a), z = .126 * Math.sign(c) * abs(c) ** .72, f = .80 + .20 * smooth(-.10, .05, z) + .04 * smooth(.05, .11, z); return [(.0475 * Math.sign(s) * abs(s) ** .74 * f + side * .007 * smooth(-.02, .12, z)) * k, z * k] }, hole = (a, k) => [.0325 * sin(a) * k, -.043 + .070 * cos(a) * k]
    const skin = (rows, floor) => { const P = [], I = []; rows.forEach(([k, b, y, h = 1], i) => { for (let j = 0; j <= M; j++) { const a = j / M * 2 * PI, o = sole(a, k), q = hole(a, h); P.push(mix(o[0], q[0], b), y - (b > .5 ? .010 * sin(a) ** 2 * b : 0) + (b > 0 && b < 1 ? .006 * smooth(-.4, .6, -cos(a)) : 0), mix(o[1], q[1], b)); if (i && j) { const v = (i - 1) * (M + 1) + j - 1; I.push(v, v + 1, v + M + 2, v, v + M + 2, v + M + 1) } } }); if (floor) { const c = P.length / 3, o = (rows.length - 1) * (M + 1); P.push(0, rows.at(-1)[2], -.043); for (let j = 0; j < M; j++) I.push(o + j, o + j + 1, c) } const g = geo(P, new Float32Array(P.length), new Float32Array(P.length / 3 * 2), I); g.computeVertexNormals(); return g }
    return [skin([[1, 0, 0], [1.035, 0, .003], [1.035, 0, .015], [1.0, 0, .018]]), skin([[1, 0, .017], [.995, .03, .030], [.96, .16, .045], [.93, .42, .055], [.92, .74, .060], [1, 1, .064], [1, 1, .062, .93]]), skin([[1, 1, .062, .93], [1, 1, .040, .96], [1, 1, .018, .98]], true)] }

  /* ---------- 급식실. 스테인리스에 비칠 창과 형광등 ---------- */
  const PLACE = {
    // 초록 에폭시 바닥, 왼쪽 큰 창에서 드는 낮 햇빛
    floor: { sun: [-3.1, 3.6, -2.0], sunColor: [1, .955, .87], sunK: 3.6, env: .92, wall: [.62, .64, .62], low: [.22, .255, .235], ceil: [.21, .22, .22], floor: [.13, .185, .155], win: [8.2, 9.0, 10.0], tube: [3.0, 3.15, 3.1], ground: 0, frame: true },
    // 물갈기(테라조) 바닥, 천장 형광등만 켠 저녁 급식실
    night: { sun: [-1.2, 4.6, 1.3], sunColor: [.94, 1, .98], sunK: 1.5, env: .62, wall: [.46, .48, .46], low: [.25, .27, .26], ceil: [.30, .31, .30], floor: [.26, .26, .25], win: [.10, .13, .20], tube: [15, 16, 15.4], ground: 1, frame: false },
  }
  const roomScene = (o) => { const s = new T.Scene(), put = (c, w, h, d, x, y, z, side) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ side: side || T.DoubleSide })); m.material.color.setRGB(...c); m.position.set(x, y, z); s.add(m) }
    put(o.wall, .1, 8, 24, 9, 1, 0); put(o.wall, .1, 8, 24, -9, 1, 0); put(o.wall, 18, 8, .1, 0, 1, -12); put(o.wall, 18, 8, .1, 0, 1, 12); put(o.ceil, 18, .1, 24, 0, 5, 0); put(o.floor, 18, .1, 24, 0, -3, 0)
    put(o.low, .12, 2.6, 24, 8.95, -1.7, 0); put(o.low, 18, 2.6, .12, 0, -1.7, -11.95); put(o.low, 18, 2.6, .12, 0, -1.7, 11.95); put(o.low, .12, 2.6, 24, -8.95, -1.7, 0)
    for (let i = 0; i < 5; i++) put(o.win, .1, 3.6, 3.3, -8.8, 1.7, -8.8 + i * 4.3)
    put(o.win.map((v) => v * .55), 5.4, 3.0, .1, -4.2, 1.9, -11.8); put(o.win.map((v) => v * .30), 4.2, 3.0, .1, 4.4, 1.9, -11.8)
    for (const x of [-5.4, -3.2, -1.0, 1.2, 3.4, 5.6]) for (let i = 0; i < 4; i++) put(o.tube, .5, .06, 4.4, x, 4.85, -8.6 + i * 5.2); return s }

  const NOISE = /* glsl */`
    float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y); }
    float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.07 + 9.3; a *= .5; } return s; }
    float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  `
  const patch = (m, vs, fs) => { const key = JSON.stringify([vs, fs]); m.customProgramCacheKey = () => key; m.onBeforeCompile = (s) => { Object.assign(s.uniforms, m.userData.u || {}); for (const [k, v] of vs) s.vertexShader = s.vertexShader.replace(k, v); for (const [k, v] of fs) s.fragmentShader = s.fragmentShader.replace(k, v) }; return m }

  function open(view, piles, { place = 'floor', dpr = min(2, devicePixelRatio || 1) } = {}) {
    const O = PLACE[place], gl = new T.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance', stencil: false })
    gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.info.autoReset = false; gl.setPixelRatio(dpr)
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .05, 60), pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(roomScene(O), .012, .1, 40).texture; scene.environmentIntensity = O.env; pm.dispose()
    const sun = new T.DirectionalLight(new T.Color().setRGB(...O.sunColor), O.sunK); sun.position.set(...O.sun).multiplyScalar(1.5); sun.castShadow = true; const big = gl.capabilities.maxTextureSize >= 8192 && innerWidth > 700 ? 4096 : 3072; sun.shadow.mapSize.set(big, big); Object.assign(sun.shadow.camera, { left: -2.7, right: 2.7, top: 2.9, bottom: -2.7, near: 1, far: 13 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .004; sun.shadow.radius = place === 'night' ? 5 : 2.2; scene.add(sun, sun.target)

    // 그림자는 단순한 모양이 대신 드리운다. 그림자를 그릴 때만 켠다
    const stand = [], cast = gl.shadowMap.render; gl.shadowMap.render = (...a) => { for (const m of stand) m.visible = true; cast.apply(gl.shadowMap, a); for (const m of stand) m.visible = false }

    // 바닥
    const G = { uTray: { value: new T.Vector4(0, (TRAY.z0 + TRAY.z1) / 2, TRAY.x + .06, (TRAY.z1 - TRAY.z0) / 2 + .06) } }
    const ground = new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-PI / 2), patch(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4, metalness: 0 }), [['#include <common>', '#include <common>\nvarying vec3 vW;'], ['#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;']], [
      ['#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uTray;' + NOISE],
      ['#include <color_fragment>', O.ground === 0 ? /* glsl */`
        vec2 p = vW.xz; float fw = max(fwidth(p.x), fwidth(p.y)), n1 = fbm(p * .7 + 3.), n2 = fbm(p * 5.), fine = exp(-fw * 260.);
        vec3 c = mix(vec3(.022, .085, .052), vec3(.030, .105, .066), n1); c *= .955 + .09 * n2; c *= 1. + fine * .10 * (vn(p * 420.) - .5);
        float scuff = smoothstep(.63, .80, fbm(vec2(p.x * 1.3 + p.y * .5, p.y * 16. - p.x * 5.))) * smoothstep(.45, .7, vn(p * .9 + 5.)); c = mix(c, vec3(.06, .15, .10), scuff * .16);
        diffuseColor.rgb = c;` : /* glsl */`
        vec2 p = vW.xz; float fw = max(fwidth(p.x), fwidth(p.y)); vec3 c = vec3(.25, .255, .24) * (.94 + .12 * fbm(p * 1.2));
        for (int k = 0; k < 3; k++) { float s = k == 0 ? 26. : k == 1 ? 47. : 90.; vec2 q = p * s + float(k) * 17.3, i = floor(q); float best = 9., id = 0.; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 g = i + vec2(a, b); vec2 o = vec2(h21(g), h21(g + 71.)); float d = length((g + o - q) * (1. + .5 * vec2(h21(g + 5.), h21(g + 9.)))); if (d < best) { best = d; id = h21(g + 33.); } }
          float e = smoothstep(.40 + fw * s, .30, best) * step(.35, id) * exp(-fw * s * .25); vec3 t = id > .82 ? vec3(.10, .11, .11) : id > .62 ? vec3(.62, .60, .55) : id > .48 ? vec3(.30, .32, .31) : vec3(.52, .47, .42); c = mix(c, t, e * .85); }
        vec2 l = abs(fract(p / 1.2 + .5) - .5) * 1.2; float ln = smoothstep(.004 + fw, .002, min(l.x, l.y)); c = mix(c, vec3(.42, .34, .18), ln);
        diffuseColor.rgb = c;`],
      ['#include <roughnessmap_fragment>', O.ground === 0 ? 'float roughnessFactor = .33 + .20 * fbm(vW.xz * 2.3) + .12 * vn(vW.xz * 31.);' : 'float roughnessFactor = .24 + .12 * fbm(vW.xz * 2.3);'],
      ['#include <aomap_fragment>', /* glsl */`{ float d = rbox(vW.xz - uTray.xy, uTray.zw, .3), a = d < 0. ? .16 : 1. - .84 * exp(-d / .11) * .75 - .20 * exp(-d / .6); reflectedLight.indirectDiffuse *= a; reflectedLight.indirectSpecular *= a * smoothstep(-.02, .5, d); reflectedLight.directDiffuse *= d < -.05 ? 0. : 1.;
        { float e = rbox(vW.xz - vec2(${MEAL[0]}, ${MEAL[1]}), vec2(.186, .168), .03); e = min(e, rbox(vW.xz - vec2(${SHOES[0][0]}, ${SHOES[0][1]}), vec2(.046, .125), .04)); e = min(e, rbox(vW.xz - vec2(${SHOES[1][0]}, ${SHOES[1][1]}), vec2(.046, .125), .04)); reflectedLight.indirectDiffuse *= 1. - .62 * exp(-max(e, 0.) / .022); reflectedLight.indirectSpecular *= 1. - .8 * exp(-max(e, 0.) / .03); }
        ${O.frame ? 'float w = (-2. * vW.x + 3.1 * vW.z) / 3.69, s = .05; float lit = smoothstep(-2.62 - s, -2.62 + s, w) * smoothstep(3.1 + s, 3.1 - s, w) + smoothstep(-2.90 + s, -2.90 - s, w) * smoothstep(-5.6 - s, -5.6 + s, w); lit *= smoothstep(-3.6 - s, -3.6 + s, vW.x) * smoothstep(4.6 + s, 4.6 - s, vW.x); reflectedLight.directDiffuse *= mix(.38, 1., lit); reflectedLight.directSpecular *= lit;' : ''} }`]])); ground.material.userData.u = G; ground.receiveShadow = true; ground.position.y = -.012; scene.add(ground)

    // 식판
    const hair = canvas(512), hn = canvas(512); { const r = random(31), a = hair.getContext('2d'), b = hn.getContext('2d'), A = a.createImageData(512, 512), B = b.createImageData(512, 512), row = new Float32Array(512 * 512)
      for (let i = 0; i < 5200; i++) { const y = floor(r() * 512), x = floor(r() * 512), l = 60 + r() * 420, v = (r() - .5) * .5; for (let k = 0; k < l; k++) row[y * 512 + ((x + k) & 511)] += v * sin(k / l * PI) } 
      for (let i = 0; i < 512 * 512; i++) { const v = clamp(.72 + row[i] * .16), y = i >> 9, x = i & 511, d = row[((y + 1) & 511) * 512 + x] - row[((y - 1) & 511) * 512 + x]; A.data.set([255, v * 255, 255, 255], i * 4); B.data.set([128, clamp(.5 + d * .16) * 255, 255, 255], i * 4) } a.putImageData(A, 0, 0); b.putImageData(B, 0, 0) }
    const hairT = tex(hair), hairN = tex(hn); hairT.repeat.set(.8, 1.9); hairN.repeat.set(.8, 1.9); hairT.anisotropy = hairN.anisotropy = 8
    const S = { uC: { value: FOODS.map((f) => { const [x, z, a, b] = ROOM[f.id]; return new T.Vector4(x, z, a, b) }) }, uF: { value: FOODS.map((f) => new T.Vector4(...KIND[f.id].mean, 0)) } }
    const steelOf = (S, own) => { const m = patch(new T.MeshPhysicalMaterial({ color: new T.Color().setRGB(.70, .705, .71), metalness: 1, roughness: .34, roughnessMap: hairT, normalMap: hairN, normalScale: new T.Vector2(.22, .22), anisotropy: .75, side: T.DoubleSide }), [['#include <common>', '#include <common>\nvarying vec3 vW;'], ['#include <project_vertex>', '#include <project_vertex>\nvW = ' + (own ? 'transformed;' : '(modelMatrix * vec4(transformed, 1.)).xyz;')]], [
      ['#include <common>', '#include <common>\nvarying vec3 vW; uniform vec4 uC[5], uF[5];' + NOISE],
      ['#include <normal_fragment_maps>', /* glsl */`#include <normal_fragment_maps>
        { vec2 q = vW.xz * 2.1; float e = .08; vec2 g = vec2(vn(q + vec2(e, 0.)) - vn(q - vec2(e, 0.)), vn(q + vec2(0., e)) - vn(q - vec2(0., e))) / e; normal = normalize(normal + (viewMatrix * vec4(g.x, 0., g.y, 0.)).xyz * .012); }`],
      ['#include <aomap_fragment>', /* glsl */`{
        vec3 N = inverseTransformDirection(normal, viewMatrix), V = normalize(cameraPosition - vW), R = reflect(-V, N); float ao = 1.; vec3 seen = vec3(0.); float cover = 0.;
        for (int i = 0; i < 5; i++) { vec2 l = vW.xz - uC[i].xy; float in_ = smoothstep(.045, -.02, rbox(l, uC[i].zw, .17)), down = clamp((${DEEP} - vW.y) / ${DEEP}, 0., 1.), full = uF[i].w;
          ao *= mix(1., mix(1. - .50 * down, 1. - .86 * smoothstep(0., .55, down), smoothstep(0., .25, full)), in_ * step(.001, down));
          vec3 k = vec3(uC[i].z, max(full, .02) + .02, uC[i].w) * vec3(.98, 1., .98), o = (vW - vec3(uC[i].x, ${DEEP - .1}, uC[i].y)) / k, d = normalize(R / k); float t = -dot(o, d), m = length(o + d * max(t, 0.)); float hit = smoothstep(1.45, .30, m) * mix(1., smoothstep(.10, .55, down), step(.002, down)) * step(0., t) * smoothstep(.02, .12, full); hit = max(hit, in_ * smoothstep(.0, .5, down) * smoothstep(.02, .15, full) * .75);
          seen = mix(seen, uF[i].rgb * (.42 + .30 * clamp((o + d * t).y, 0., 1.)), hit); cover = max(cover, hit); }
        reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular * ao, seen * specularColor * mix(1., ao, .6), cover * .82); reflectedLight.directSpecular *= mix(.05, .9, smoothstep(.04, .30, 1. - N.y)) * mix(.3, 1., ao); }`]]); m.userData.u = S; return m }, steel = steelOf(S)
    for (const g of trayParts()) { const m = new T.Mesh(g, steel); m.castShadow = m.receiveShadow = true; scene.add(m) }
    const food = {}, m4 = new T.Matrix4(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), p0 = new V3(), one = new V3(1, 1, 1), ax = new V3()
    // 크기를 견줄 것: 보통 급식판(37cm)에 한 끼와 수저, 흰 실내화 한 켤레
    const put = (g, m, x, y, z, a = 0, k = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = a; o.scale.setScalar(k); o.castShadow = o.receiveShadow = true; return o }
    const fork = new T.MeshStandardMaterial({ color: new T.Color().setRGB(.80, .80, .80), metalness: 1, roughness: .2, side: T.DoubleSide }), meal = put(new T.BufferGeometry(), fork, MEAL[0], -.0095, MEAL[1], MEAL[2]); scene.add(meal)
    const small = steelOf({ uC: S.uC, uF: { value: FOODS.map(() => new T.Vector4(0, 0, 0, 0)) } }, true); for (const g of trayParts()) { const o = put(g, small, 0, 0, 0, 0, .1); o.receiveShadow = false; meal.add(o) }
    meal.add(put(spoon(), fork, .060, .030, .066, 1.35), put(stick(), fork, .100, .030, .066, 1.42), put(stick(), fork, .109, .030, .066, 1.47))
    const cloth = (r, g, b, k) => new T.MeshStandardMaterial({ color: new T.Color().setRGB(r, g, b), roughness: k, side: T.DoubleSide }), white = [cloth(.80, .80, .77, .5), cloth(.93, .93, .91, .7), cloth(.34, .36, .35, .9)]
    SHOES.forEach(([x, z, a], i) => shoe(i ? -1 : 1).forEach((g, k) => scene.add(put(g, white[k], x, -.012, z, a + PI))))
    const serve = (id, mat, g, x, y, z, e) => { const o = new T.InstancedMesh(g.clone(), mat, 1), c = new T.Color(); o.geometry.setAttribute('aOcc', new T.InstancedBufferAttribute(new Float32Array([0, .6, 0, 1]), 4)); o.setMatrixAt(0, m4.compose(p0.set(x, y, z), q0.setFromEuler(new T.Euler(...e)), one)); o.setColorAt(0, c.setRGB(...KIND[id].tint(() => .5))); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; meal.add(o) }

    // 음식
    const OCC = [[['#include <common>', '#include <common>\nattribute vec4 aOcc; varying vec4 vOcc;'], ['#include <project_vertex>', '#include <project_vertex>\nvOcc = aOcc;']], [['#include <common>', '#include <common>\nvarying vec4 vOcc;'],
      ['#include <aomap_fragment>', /* glsl */`{ vec3 N = inverseTransformDirection(normal, viewMatrix); float oc = clamp(vOcc.w * (.92 + .55 * dot(N, vOcc.xyz)), .02, 1.) * mix(.62, 1., smoothstep(-.9, .5, N.y)); vec3 k = pow(vec3(oc), 1.25 - .62 * diffuseColor.rgb); reflectedLight.indirectDiffuse *= k * mix(vec3(1.), vec3(1.06, .99, .88), 1. - oc); reflectedLight.indirectSpecular *= oc * oc; reflectedLight.directDiffuse *= mix(.45, 1., smoothstep(.0, .45, vOcc.w)); reflectedLight.directSpecular *= mix(.3, 1., oc); }`]]]
    // 밥그릇 자리(uv.x > 1.5)는 남색 도자기로. 스테인리스, 흰색, 놋은 멀리서 밥과 섞여 안 읽혔다
    const BOWL = [['#include <color_fragment>', `float bowl = step(1.5, vMapUv.x);\n#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .075, .16), bowl);`], ['#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .25, bowl);`]]
    for (const f of FOODS) { const K = KIND[f.id], D = piles[f.id], N = D.length / 7, [cx, cz, hx, hz] = ROOM[f.id], look = LOOK[f.id](), mat = patch(new T.MeshStandardMaterial({ roughness: K.rough, metalness: 0, ...look, ...(K.bump ? { normalScale: new T.Vector2(K.bump, K.bump) } : {}) }), OCC[0], f.id === 'rice' ? [...OCC[1], ...BOWL] : OCC[1]), lod = SHAPE[f.id](), mesh = new T.InstancedMesh(lod[1], mat, N), dark = new T.InstancedMesh(lod[2], new T.MeshBasicMaterial(), N), r = random(f.id.length * 97 + 5)
      const at = new Float32Array(N * 3), rot = new Float32Array(N * 4), col = new Float32Array(N * 3), occ = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); occ.setUsage(T.DynamicDrawUsage)
      for (let i = 0; i < N; i++) { let x = D[i * 7] / 8000, y = D[i * 7 + 1] / 8000, z = D[i * 7 + 2] / 8000; { // 둥근 모서리에 걸리는 것은 안쪽으로 조금
          const k = CORNER, a = abs(x) - (hx - k), b = abs(z) - (hz - k), lim = k - .045; if (a > 0 && b > 0) { const l = hypot(a, b); if (l > lim) { x = Math.sign(x) * (hx - k + a / l * lim); z = Math.sign(z) * (hz - k + b / l * lim) } } }
        at.set([cx + x, y - .002, cz + z], i * 3); { const [a, b, c, d] = [3, 4, 5, 6].map((k) => D[i * 7 + k] / 32767); let q = [a, b, c, d]; if (f.id === 'rice') { if (a * a + c * c > .5) q = [d, c, -b, -a]; q0.set(...q); ax.set(0, 1, 0).applyQuaternion(q0); q0.premultiply(q1.setFromUnitVectors(ax, new V3(ax.x * .8, max(ax.y, .1) + .28, ax.z * .8 + .06).normalize())); q = q0.toArray() } rot.set(q, i * 4) }; col.set(K.tint(r), i * 3) }
      mesh.instanceColor = new T.InstancedBufferAttribute(col, 3); mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); lod[0].setAttribute('aOcc', occ); lod[1].setAttribute('aOcc', occ); mesh.boundingSphere = new T.Sphere(new V3(cx, .4, cz), 1.5); mesh.receiveShadow = true; mesh.count = 0; scene.add(mesh)
      dark.instanceMatrix = mesh.instanceMatrix; dark.castShadow = true; dark.frustumCulled = dark.visible = false; dark.count = 0; stand.push(dark); scene.add(dark); if (HAVE[f.id]) serve(f.id, mat, lod[1], ...HAVE[f.id])
      food[f.id] = { f, K, N, at, rot, mesh, dark, lod, cx, cz, occ, n: 0, from: 0, t0: 0, busy: false, goal: new Float32Array(N * 4), top: 0 } }

    // 앞에서 n 개만 있을 때 물건마다 얼마나 가려지는지와 어느 쪽이 트였는지
    const shade = (o, n) => { const R = o.K.r, c = R * 2.6, cells = new Map(), key = (x, y, z) => ((x + 50) * 200 + y) * 200 + z + 50, H = new Map(), A = o.at, g = o.goal; o.top = 0
      for (let i = 0; i < n; i++) { const x = floor(A[i * 3] / c), y = floor(A[i * 3 + 1] / c), z = floor(A[i * 3 + 2] / c), k = key(x, y, z); (cells.get(k) || cells.set(k, []).get(k)).push(i); const h = x * 999 + z; H.set(h, max(H.get(h) || 0, A[i * 3 + 1])); o.top = max(o.top, A[i * 3 + 1]) }
      for (let i = 0; i < n; i++) { const X = A[i * 3], Y = A[i * 3 + 1], Z = A[i * 3 + 2], x = floor(X / c), y = floor(Y / c), z = floor(Z / c); let s = 0, bx = 0, by = 0, bz = 0
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) { const L = y + b < 0 ? null : cells.get(key(x + a, y + b, z + d)); if (L) for (const j of L) if (j !== i) { const dx = A[j * 3] - X, dy = A[j * 3 + 1] - Y, dz = A[j * 3 + 2] - Z, q = max(dx * dx + dy * dy + dz * dz, R * R), l = sqrt(q), w = R * R / q; s += w * max(0, dy / l + .25); bx -= dx / l * w; by -= dy / l * w; bz -= dz / l * w } }
        let h = 0, m = 0; for (let a = -1; a < 2; a++) for (let d = -1; d < 2; d++) { const v = H.get((x + a) * 999 + z + d); if (v) { h += v; m++ } } const deep = max(0, h / max(1, m) - Y), l = hypot(bx, by, bz) || 1, k = min(1, l / 1.2)
        g.set([bx / l * k, by / l * k, bz / l * k, exp(-.62 * s) * exp(-deep / (3.4 * R))], i * 4) } }

    /* ---------- 쏟기 ---------- */
    let calm = false, dirty = true, shadow = true, raf = 0, onIdle = null; const FALL = .52, SPAN = 1.75, NEAR = 1.6
    const seat = (o, i, lift, spin, size) => { p0.set(o.at[i * 3], o.at[i * 3 + 1] + lift, o.at[i * 3 + 2]); q0.set(o.rot[i * 4], o.rot[i * 4 + 1], o.rot[i * 4 + 2], o.rot[i * 4 + 3]); if (spin) { ax.set(sin(i * 12.9), cos(i * 7.1), sin(i * 3.7)).normalize(); q0.premultiply(q1.setFromAxisAngle(ax, spin)) } m4.compose(p0, q0, one).scale(ax.set(size, size, size)); o.mesh.setMatrixAt(i, m4) }
    const span = (o) => { const k = abs(o.n - o.from); return o.n > o.from ? min(SPAN, .25 + k * .012) : min(.55, .1 + k * .004) }
    const step = (o, now) => { const t = (now - o.t0) / 1000, up = o.n > o.from, S = span(o), lo = min(o.n, o.from), hi = max(o.n, o.from), D = up ? FALL : .30, done = calm || t >= S + D
      if (done) { for (let i = 0; i < o.n; i++) seat(o, i, 0, 0, 1); o.mesh.count = o.n; o.occ.array.set(o.goal); o.busy = false }
      else { for (let i = 0; i < lo; i++) seat(o, i, 0, 0, 1); let c = lo; for (let i = lo; i < hi; i++) { const k = (i - lo) / max(1, hi - lo), s = up ? t - k * S : t - (1 - k) * S; if (up) { if (s < 0) { seat(o, i, 0, 0, 0); continue } const u = min(1, s / D); seat(o, i, (1 - u * u) * 1.5, (1 - u) * 2.4, 1) } else { const u = clamp(s / D); seat(o, i, u * u * .5, u, 1 - u * u) } c = i + 1 } o.mesh.count = up ? c : hi
        const e = clamp(t / (S + D)), a = o.occ.array, g = o.goal; if (up) { for (let i = 0; i < lo * 4; i++) a[i] = mix(a[i], g[i], e * .12); for (let i = lo; i < c; i++) { const h = smooth(D * .75, D + .55, t - (i - lo) / max(1, hi - lo) * S); for (let k = 0; k < 4; k++) a[i * 4 + k] = mix(k < 3 ? 0 : 1, g[i * 4 + k], h) } } else for (let i = 0; i < lo * 4; i++) a[i] = mix(a[i], g[i], e * .3) }
      o.dark.count = o.mesh.count; o.mesh.instanceMatrix.needsUpdate = true; o.occ.needsUpdate = true; const j = FOODS.indexOf(o.f), full = o.n ? max(.06, o.top - DEEP + .11) : 0, v = S1.value[j]; v.w = done ? full : mix(o.w0, full, up ? smooth(D * .8, S + D, t) : clamp(t / (S + D))); shadow = true }
    const S1 = S.uF
    const set = (id, n, at = 0) => { const o = food[id]; n = min(o.N, n * (o.f.per || 1)); if (n === o.n) return; o.from = o.busy ? min(o.n, o.mesh.count) : o.n; o.n = n; o.w0 = S1.value[FOODS.indexOf(o.f)].w; shade(o, n); o.t0 = performance.now() + at; o.busy = true; wake() }

    /* ---------- 카메라 ---------- */
    let W = 1, H = 1, now = { tx: 0, ty: .2, tz: .1, d: 6, yaw: 0, pitch: .8, fov: 32, sx: 0, sy: 0 }, goalCam = null, startCam = null, camT = 0, camD = 1; const turn = { yaw: 0, pitch: 0 }
    const aim = (c, w = W, h = H) => { const a = c.yaw + turn.yaw, b = clamp(c.pitch + turn.pitch, .3, 1.5); cam.fov = c.fov; cam.aspect = w / h; cam.position.set(c.tx + sin(a) * cos(b) * c.d, c.ty + sin(b) * c.d, c.tz + cos(a) * cos(b) * c.d); cam.up.set(0, 1, 0); cam.lookAt(c.tx, c.ty, c.tz); cam.near = max(.05, c.d * .1); cam.far = c.d + 30; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -c.sx; cam.projectionMatrix.elements[9] = -c.sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld() }
    // 상자 [x0,x1,y0,y1,z0,z1] 이 화면 네모 [왼쪽,위,너비,높이] 안에 꽉 차는 거리와 치우침을 찾는다
    const fit = (box, [l, t, w, h], { yaw = 0, pitch = .8, fov = 30 }, vw = W, vh = H) => { const c = { tx: (box[0] + box[1]) / 2, ty: (box[2] + box[3]) / 2, tz: (box[4] + box[5]) / 2, yaw, pitch, fov, d: 5, sx: 0, sy: 0 }, pts = []; for (let i = 0; i < 8; i++) pts.push([box[i & 1], box[2 + (i >> 1 & 1)], box[4 + (i >> 2 & 1)]]); const keep = { ...turn }; turn.yaw = turn.pitch = 0
      let B; const see = () => { aim(c, vw, vh); B = [9, 9, -9, -9]; for (const p of pts) { p0.set(...p).project(cam); B = [min(B[0], p0.x), min(B[1], p0.y), max(B[2], p0.x), max(B[3], p0.y)] } }
      for (let i = 0; i < 14; i++) { see(); c.d *= clamp(max((B[2] - B[0]) * vw / 2 / w, (B[3] - B[1]) * vh / 2 / h), .5, 2) } see(); c.sx = (l + w / 2) / vw * 2 - 1 - (B[0] + B[2]) / 2; c.sy = 1 - (t + h / 2) / vh * 2 - (B[1] + B[3]) / 2; Object.assign(turn, keep); return c }
    const go = (c, ms = 1100) => { turn.goal = { yaw: 0, pitch: 0 }; if (calm || !ms) { now = c; goalCam = null; turn.yaw = turn.pitch = 0 } else { startCam = { ...now, yaw: now.yaw + turn.yaw, pitch: now.pitch + turn.pitch }; turn.yaw = turn.pitch = 0; goalCam = c; camT = performance.now(); camD = ms } wake() }
    const spin = (dx, dy) => { if (goalCam) return; turn.yaw -= dx * .006; turn.pitch = clamp(turn.pitch + dy * .004, -.45, .5); wake() }

    const size = (w, h) => { W = w; H = h; gl.setSize(w, h, false); wake() }
    const draw = () => { for (const id in food) { const o = food[id]; o.mesh.geometry = o.lod[cam.position.distanceTo(p0.set(o.cx, .3, o.cz)) * Math.tan(cam.fov * PI / 360) < NEAR && hypot(now.tx - o.cx, now.tz - o.cz) < .3 ? 0 : 1] } gl.info.reset(); if (shadow) { gl.shadowMap.needsUpdate = true; shadow = false } gl.render(scene, cam) }
    const frame = () => { raf = 0; const t = performance.now(); let more = false
      for (const id in food) { const o = food[id]; if (o.busy) { if (t >= o.t0) step(o, t); more = more || o.busy } }
      if (goalCam) { const u = clamp((t - camT) / camD), e = u < .5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2; for (const k in goalCam) now[k] = k === 'd' ? exp(mix(Math.log(startCam.d), Math.log(goalCam.d), e)) : mix(startCam[k], goalCam[k], e); if (u >= 1) goalCam = null; else more = true }
      aim(now); draw(); dirty = false; if (more) wake(); else if (onIdle) { const f = onIdle; onIdle = null; f() } }
    const wake = () => { if (!raf) raf = requestAnimationFrame(frame) }
    // 저장할 그림. 보이는 화면은 그대로 두고 다른 크기로 한 번 그려 돌려준다
    const picture = (w, h, box, rect, look) => { const c = canvas(w, h), k = gl.getPixelRatio(); for (const id in food) if (food[id].busy) { food[id].t0 = -1e9; step(food[id], performance.now()) } const keep = { ...turn }; turn.yaw = turn.pitch = 0; gl.setPixelRatio(2); gl.setSize(w, h, false); aim(fit(box, rect, look, w, h), w, h); draw(); { const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(view, 0, 0, w, h) }; Object.assign(turn, keep); gl.setPixelRatio(k); gl.setSize(W, H, false); aim(now); draw(); return c }
    return { set, go, fit, size, spin, picture, wake, still: (v) => { calm = v }, settled: () => new Promise((r) => { onIdle = r; wake() }), count: (id) => food[id].mesh.count, info: () => ({ tri: gl.info.render.triangles, calls: gl.info.render.calls }), TRAY, top: (id) => food[id].top, scene, gl }
  }
  const load = async (base = 'piles/') => Object.fromEntries(await Promise.all(FOODS.map(async (f) => { const r = await fetch(base + f.id + '.bin'); if (!r.ok) throw Error(f.id); return [f.id, new Int16Array(await r.arrayBuffer())] })))
  globalThis.Tray = { open, load, KIND }
})()
