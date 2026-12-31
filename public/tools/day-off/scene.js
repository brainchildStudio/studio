// 2027년의 개울. 한 달이 한 줄, 하루가 한 자리. 쉬는 날은 돌, 일하는 날은 물이다.
// x 는 날짜, z 는 달, y 가 위. 물 높이가 0. 움직임이 없으면 다시 그리지 않는다.
(() => {
  const T = globalThis.T3, { DAYS, LAST, at } = globalThis.Off, { PI, sin, cos, min, max, floor, exp, abs, hypot } = Math
  const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }
  const hash = (i) => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - floor(s) }

  /* ---------- 날짜 자리 ---------- */
  // 12월 줄은 이듬해 1월 2일까지 잇는다. 삼일절 자리를 들를 때만 3월 첫 주(END)를 2월 줄 끝에 이어 놓는다
  const ROW = 4.2, COLS = 35, AMP = .90, SIZE = .96, row = (i) => DAYS[i].y > 2027 ? 11 : DAYS[i].m - 1, first = DAYS.reduce((o, d) => { const r = row(d.i); if (!(r in o)) o[r] = d.i; return o }, {})
  const seat = (d, r) => { const i = d.i, c = i - first[r]; return { i, r, c, x: c + (hash(i) - .5) * .14, z: r * ROW + (c % 2 ? AMP : -AMP) + (hash(i + 400) - .5) * .16, kind: d.off ? d.name ? 1 : 0 : 2 } }, SPOT = DAYS.map((d) => seat(d, row(d.i))), END = {}; for (let i = at(3, 1); i <= at(3, 7); i++) END[i] = { ...seat(DAYS[i], 1), end: true }
  const ALL = [...SPOT, ...Object.values(END)]
  const variant = (s) => s.kind === 0 ? s.i % 4 : 4 + (s.kind - 1) * 3 + s.i % 3

  /* ---------- 물결과 물그늘 무늬. 네모 한 장이 이어 붙는다 ---------- */
  const ripple = () => { const n = 256, d = new Uint8Array(n * n * 4), W = []; for (let k = 0; k < 26; k++) { const a = hash(k + 3) * 2 * PI, f = 1 + floor(hash(k + 60) * 9), u = Math.round(cos(a) * f), v = Math.round(sin(a) * f * .62); if (u || v) W.push([u, v, hash(k + 90) * 6.28, 1 / hypot(u, v) ** 1.05]) }
    // 물그늘: 가장 가까운 두 점까지 거리 차이로 그물 빛을 만든다
    const m = 7, P = []; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) P.push([(i + .1 + .8 * hash(j * m + i + 200)) / m, (j + .1 + .8 * hash(j * m + i + 300)) / m])
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let gx = 0, gy = 0; for (const [u, v, p, a] of W) { const c = cos((u * x + v * y) / n * 2 * PI + p) * a; gx += u * c; gy += v * c } let a = 9, b = 9; const wx = x / n + .012 * sin(y / n * 2 * PI * 3), wy = y / n + .012 * sin(x / n * 2 * PI * 2); for (const [px, py] of P) { let dx = abs(px - wx), dy = abs(py - wy); dx = min(dx, 1 - dx); dy = min(dy, 1 - dy); const l = hypot(dx, dy) * m; if (l < a) { b = a; a = l } else if (l < b) b = l }
      const k = (y * n + x) * 4; d[k] = clamp(.5 + gx * .045) * 255; d[k + 1] = clamp(.5 + gy * .045) * 255; d[k + 2] = clamp(1 - (b - a) * 2.1) ** 3 * 255; d[k + 3] = 255 }
    const t = new T.DataTexture(d, n, n, T.RGBAFormat, T.UnsignedByteType); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t }

  /* ---------- 한낮의 빛 ---------- */
  const O = { sun: [-1, 1.75, -1], glow: [1, .95, .84], sky: [.46, .60, .70], far: [.80, .86, .86], tint: [.68, .83, .83], deep: [.018, .054, .064] }

  const DAY = /* glsl */`
    uniform sampler2D uDays; uniform vec3 uSun; uniform float uTime, uHigh; // uHigh 는 한 해 전체를 볼 때 1
    vec4 day(float c, float r) { return c < 0. || c > ${COLS}. || r < 0. || r > 11. ? vec4(0., 0., -1., 0.) : texelFetch(uDays, ivec2(int(c), int(r)), 0); }
    float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y); }
    // 돌 v 의 물 높이 둘레까지 거리. 둘레는 돌 모양에서 잰 것이다
    uniform sampler2D uForm; float edge(vec2 p, float v) { float l = length(p); if (l > 2.2) return l - .9; float a = (atan(p.y, p.x) / 6.2831853 + 1.) * 64., i = floor(a); return (l - mix(texelFetch(uForm, ivec2(int(mod(i, 64.)), int(v)), 0).r, texelFetch(uForm, ivec2(int(mod(i + 1., 64.)), int(v)), 0).r, a - i)) * .93; }
    float slab(vec2 p) { vec2 q = abs(p) - vec2(.80, .74) + .12; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .12; }
  `
  const WATER = /* glsl */`
    precision highp float; precision highp int; varying vec3 vW; uniform sampler2D uBed, uWave; uniform vec3 uGlow, uSky, uFar, uTint, uDeep; uniform float uSlot; uniform vec2 uRes; uniform vec4 uDrop[4], uQuiet;
    ${DAY}
    // 같은 자갈이 되풀이되어 보이지 않게 두 자리를 섞는다
    vec3 bed(vec2 p) { vec2 u = p / 6.; float k = vn(p * .19 + 7.) * 8., i = floor(k), f = smoothstep(.35, .65, fract(k)); vec2 a = vec2(h21(vec2(i, 3.)), h21(vec2(i, 9.))), b = vec2(h21(vec2(i + 1., 3.)), h21(vec2(i + 1., 9.))), x = dFdx(u) * (1. + 3. * uHigh), y = dFdy(u) * (1. + 3. * uHigh); vec3 c = mix(textureGrad(uBed, u + a, x, y).rgb, textureGrad(uBed, u + b, x, y).rgb, f); return c * c; }
    void main() {
      vec2 p = vW.xz, sc = gl_FragCoord.xy / uRes; vec3 V = normalize(cameraPosition - vW); float t = uTime, far = smoothstep(.03, .12, length(fwidth(p)));
      // 글이 놓이는 가장자리는 잔잔하고 어둡게. 위, 아래, 왼쪽
      float quiet = max(max(smoothstep(1. - uQuiet.x, 1. - uQuiet.x * .45, sc.y), smoothstep(uQuiet.y, uQuiet.y * .55, sc.y)), smoothstep(uQuiet.z, uQuiet.z * .55, sc.x));
      vec2 w = (texture2D(uWave, p * vec2(.105, .075) + vec2(.004, -.035) * t).xy + texture2D(uWave, p * vec2(.21, .16).yx + vec2(-.012, -.060) * t).yx + .8 * texture2D(uWave, p * .43 + vec2(.02, -.11) * t).xy - 1.4) * mix(1., .4, max(far, quiet));
      float r = floor(p.y / ${ROW.toFixed(2)} + .5), c0 = floor(p.x + .5), near = 9., foam = 0., inRow = smoothstep(1.85, 1.45, abs(p.y - r * ${ROW.toFixed(2)})); vec2 push = vec2(0.);
      float shore = min(p.x + 6., ${(COLS + 3.4).toFixed(1)} - p.x) + (vn(p * .55) - .5) * 1.7 + (vn(p * 2.3) - .5) * .4, depth = smoothstep(-.5, 2.4, shore) * (.72 + .26 * vn(p * .23 + 3.));
      vec2 S = -uSun.xz / uSun.y;
      for (int k = -2; k <= 2; k++) { vec4 d = day(c0 + float(k), r); if (d.z < -.5 || d.z > 19.5 || d.w < -.6) continue; vec2 q = p - d.xy; float e = edge(q, d.z), seat = smoothstep(.5, .0, d.w) * smoothstep(-.55, -.1, d.w);
        near = min(near, mix(9., e, seat)); float ring = sin(e * 19. - t * 1.7 + q.y * 1.5) * exp(-max(e, 0.) * 4.6) * seat * inRow; push += q / max(length(q), .01) * ring * .085;
        // 물살이 부딪히는 위쪽과 돌아 나가는 아래쪽에만 얇은 물거품
        foam = max(foam, smoothstep(.030, .0, abs(e - .022)) * seat * smoothstep(.42, .72, vn(q * 3.4 + vec2(d.x, -t * .5))) * .8); }
      for (int k = 0; k < 4; k++) { vec4 d = uDrop[k]; float a = d.z; if (a <= 0. || a > 1.7) continue; vec2 q = p - d.xy; float l = length(q), b = (l - .75 - a * 2.6) * 6.5; float h = exp(-b * b * .22) * sin(b * 1.7) * exp(-a * 2.1); push += q / max(l, .01) * h * .62; foam = max(foam, smoothstep(.16, .0, abs(l - .95 - a * .9)) * exp(-a * 6.) * .9); }
      vec3 N = normalize(vec3(-w.x * .55 - push.x, 1., -w.y * .55 - push.y));
      // 물을 지나 바닥까지
      vec3 B = refract(-V, N, .75); vec2 q = p + B.xz / max(-B.y, .2) * depth; vec3 col = bed(q);
      // 빈 자리에는 받침돌이 잠겨 있다. 누를 곳이자 글자의 바탕
      float sl = 9.; for (int k = -2; k <= 2; k++) { vec4 d = day(c0 + float(k), r); if (d.z > 19.5) sl = min(sl, slab(q - d.xy)); }
      if (sl < 1.) { float g = .8 + .4 * vn(q * 9.); col *= 1. - uSlot * .55 * smoothstep(.22, .0, sl); col = mix(col, vec3(.030, .036, .037) * g, uSlot * smoothstep(.02, -.03, sl)); col += uSlot * .10 * smoothstep(.030, .0, abs(sl + .022)); }
      float top = 9.; for (int k = -2; k <= 2; k++) { vec4 d = day(c0 + float(k), r); if (d.z > 19.5) top = min(top, slab(p - d.xy)); } float still = 1. - uSlot * smoothstep(.15, .0, min(top, sl));
      float shade = 1.; for (int k = -2; k <= 2; k++) { vec2 at0 = q - S * depth * .62; vec4 d = day(floor(at0.x + .5) + float(k), floor(at0.y / ${ROW.toFixed(2)} + .5)); if (d.z < -.5 || d.z > 19.5 || d.w < -.6) continue; float h = max(d.w, 0.), soft = .10 + h * .22; shade = min(shade, mix(1., smoothstep(-soft, soft, edge(q - d.xy - S * (depth + h) * .62, d.z)), exp(-h * .35))); }
      float net = min(texture2D(uWave, q * .20 + vec2(.006, -.030) * t).z, texture2D(uWave, q.yx * .17 + vec2(-.026, .009) * t + .4).z), clearer = 1. - .85 * uSlot * smoothstep(.12, -.05, sl);
      col *= mix(.27, 1., shade) * 1.32 * (1. + .8 * (net * 3.4 - .25) * shade * clearer * (1. - .85 * uHigh) * smoothstep(.05, .5, depth) * (1. - .7 * far) * (1. - .8 * quiet));
      float path = depth / max(-B.y, .3), wet = smoothstep(.0, .07, depth); vec3 keep = exp(-path * 2.3 * (1. - uTint) - path * .42);
      col = mix(col * 1.1, col * mix(vec3(.62), keep, smoothstep(.0, .35, depth)) + uDeep * (1. - exp(-path * 1.3)), wet);
      // 돌 밑동과 닿은 자리
      col = mix(col, col * .20 + uDeep * .30, smoothstep(.17, -.02, near) * .92);
      // 하늘 비침과 반짝임
      vec3 E = reflect(-V, N); float F = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.); vec3 sky = mix(uFar, uSky, smoothstep(.0, .75, E.y)); float s = max(dot(E, normalize(uSun)), 0.);
      col = mix(col, sky, F * wet * mix(1., .75, far)); col += uGlow * wet * (pow(s, 520.) * 1.5 + pow(s, 40.) * .10) * mix(.25, 1., shade) * (1. - quiet) * still * (1. - uHigh);
      col += (uGlow * .55 + .1) * foam * wet * .24; col *= 1. - uQuiet.w * quiet; col *= 1. - .42 * uHigh;
      gl_FragColor = vec4(pow(clamp(col, 0., 1.), vec3(1. / 2.2)), 1.);
    }`

  const load = async (base = 'img/') => {
    const image = (u) => new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => no(Error(u)); m.crossOrigin = 'anonymous'; m.src = base + u })
    const [bed, skin, r] = await Promise.all([image('bed.webp'), image('stones.webp'), fetch(base + 'stones.bin')]); if (!r.ok) throw Error('stones.bin'); return { bed, skin, form: new Int16Array(await r.arrayBuffer()) }
  }

  function open(view, { bed, skin, form }, { dpr = min(2, devicePixelRatio || 1) } = {}) {
    const gl = new T.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance', stencil: false }); gl.setPixelRatio(dpr); gl.outputColorSpace = T.SRGBColorSpace
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .1, 200), pic = (m, wrap) => { const t = new T.Texture(m); t.wrapS = t.wrapT = wrap; t.colorSpace = T.NoColorSpace; t.anisotropy = 4; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; return t }
    const cells = new Float32Array((COLS + 1) * 12 * 4).fill(-1), days = new T.DataTexture(cells, COLS + 1, 12, T.RGBAFormat, T.FloatType); days.minFilter = days.magFilter = T.NearestFilter; days.needsUpdate = true
    const v3 = (a) => ({ value: new T.Vector3(...a) }), f1 = (v) => ({ value: v }), drops = Array.from({ length: 4 }, () => new T.Vector4(0, 0, -1, 0))
    // 돌마다 물 높이에서 가장자리까지 거리를 예순네 방향으로 잰다
    const G = 12, per = 6 * (G + 1) * (G + 1), idx = []; for (let f = 0; f < 6; f++) for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const k = f * (G + 1) * (G + 1) + j * (G + 1) + i; idx.push(k, k + 1, k + G + 2, k, k + G + 2, k + G + 1) }
    const outline = new Float32Array(64 * 10 * 4); for (let v = 0; v < 10; v++) { const at = (i) => [0, 1, 2].map((k) => form[(v * per + i) * 3 + k] / 16000), P = []; for (let e = 0; e < idx.length; e++) { const a = at(idx[e]), b = at(idx[e % 3 === 2 ? e - 2 : e + 1]), y = .02; if ((a[1] - y) * (b[1] - y) < 0) { const u = (y - a[1]) / (b[1] - a[1]), x = mix(a[0], b[0], u), z = mix(a[2], b[2], u); P.push([(Math.atan2(z, x) / 2 / PI + 1) % 1 * 64, hypot(x, z) * SIZE]) } }
      P.sort((a, b) => a[0] - b[0]); const Q = [[P.at(-1)[0] - 64, P.at(-1)[1]], ...P, [P[0][0] + 64, P[0][1]]]; for (let i = 0; i < 64; i++) { const k = Q.findIndex((q) => q[0] > i), a = Q[k - 1], b = Q[k]; outline[(v * 64 + i) * 4] = mix(a[1], b[1], (i - a[0]) / (b[0] - a[0] || 1)) } }
    const formT = new T.DataTexture(outline, 64, 10, T.RGBAFormat, T.FloatType); formT.minFilter = formT.magFilter = T.NearestFilter; formT.needsUpdate = true
    const U = { uDays: f1(days), uForm: f1(formT), uSun: v3(O.sun), uTime: f1(3), uHigh: f1(0), uBed: f1(pic(bed, T.RepeatWrapping)), uWave: f1(ripple()), uGlow: v3(O.glow), uSky: v3(O.sky), uFar: v3(O.far), uTint: v3(O.tint), uDeep: v3(O.deep), uSlot: f1(0), uRes: f1(new T.Vector2(1, 1)), uQuiet: f1(new T.Vector4(0, 0, 0, 0)), uDrop: f1(drops) }
    const water = new T.Mesh(new T.PlaneGeometry(260, 260).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: WATER })); water.position.set(COLS / 2, 0, 20); water.frustumCulled = false; scene.add(water)

    /* ---------- 돌 열 가지 ---------- */
    const rock = new T.ShaderMaterial({ uniforms: { ...U, uSkin: f1(pic(skin, T.ClampToEdgeWrapping)) }, vertexShader: 'varying vec2 vUv; varying vec3 vP, vN; void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vP = w.xyz; vUv = uv; vN = normalize(mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: /* glsl */`
      precision highp float; varying vec2 vUv; varying vec3 vP, vN; uniform sampler2D uSkin; uniform vec3 uGlow, uSky, uFar; ${DAY}
      void main() { vec3 N = normalize(vN), V = normalize(cameraPosition - vP); float side = smoothstep(.45, .05, N.y); vec4 s = texture2D(uSkin, vUv, side * 4. + uHigh * 3.2); vec3 c = pow(s.rgb / max(s.a, .5), vec3(2.2)); c *= mix(1., .52, side);
        // 공휴일 사암: 채도를 낮추고 모래알과 얇은 결을 더한다
        float red = smoothstep(1.5, 2.2, c.r / max(c.g, .001)), fine = smoothstep(.05, .012, length(fwidth(vP.xz))); if (red > 0.) { float g = dot(c, vec3(.3, .6, .1)), k = 1. + fine * ((vn(vP.xz * 46.) - .5) * .34 + (vn(vP.xz * 19. + 5.) - .5) * .30) + (vn(vec2(vP.x * 1.3 + vP.z * .5, vP.z * 9. - vP.x * 2.2)) - .5) * .20 * fine * (1. - uHigh); c = mix(c, mix(vec3(g), c, .80) * vec3(.92, .84, .84) * k, red); }
        c *= mix(.78, 1., smoothstep(.30, .48, dot(c, vec3(.3, .6, .1)))); // 흰 글자가 읽히게 짙은 돌만 더 짙게
        // 물이 닿은 아래쪽은 젖어 짙고 번들거린다
        float line = .085 + .045 * (vn(vP.xz * 5.) - .5) + .012 * sin(uTime * 1.6 + vP.x * 2.), wet = smoothstep(line + .035, line - .02, vP.y); vec3 E = reflect(-V, N), L = normalize(uSun); float F = .04 + .96 * pow(1. - max(dot(N, V), 0.), 5.);
        c = mix(c, c * c * .9 + c * .16, wet * (1. - uHigh)); c *= 1. + uHigh * .55 * smoothstep(.5, .3, dot(c, vec3(.3, .6, .1))); c += wet * (mix(uFar, uSky, clamp(E.y, 0., 1.)) * F * .55 + uGlow * pow(max(dot(E, L), 0.), 50.) * .5);
        gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }` })
    const meshes = []; for (let v = 0; v < 10; v++) { const g = new T.BufferGeometry(), P = new Float32Array(per * 3), uv = new Float32Array(per * 2); for (let i = 0; i < per; i++) { const x = form[(v * per + i) * 3] / 16000, y = form[(v * per + i) * 3 + 1] / 16000, z = form[(v * per + i) * 3 + 2] / 16000, k = .985; P.set([x, y, z], i * 3); uv.set([(v % 4 + .5 + x * k / 2.5) / 4, 1 - (floor(v / 4) + .5 + z * k / 2.5) / 3], i * 2) }
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new T.InstancedMesh(g, rock, 80); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; meshes.push(m); scene.add(m) }

    /* ---------- 튀는 물방울 ---------- */
    const SP = 26, spray = new T.BufferGeometry(), seed = new Float32Array(SP * 3).map((_, i) => hash(i * 1.37 + 5)), puff = { uAt: { value: new T.Vector3(0, 0, -1) }, uPx: f1(1) }; spray.setAttribute('position', new T.BufferAttribute(seed, 3))
    const splash = new T.Points(spray, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: puff, vertexShader: 'uniform vec3 uAt; uniform float uPx; varying float vA; void main() { float t = uAt.z, a = position.x * 6.283, s = .9 + position.y * 1.5, r = .82 + s * t; vec3 w = vec3(uAt.x + cos(a) * r, .05 + (2.2 + position.z * 2.6) * t - 8.5 * t * t, uAt.y + sin(a) * r); vA = t > 0. && w.y > 0. ? .85 : 0.; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); gl_PointSize = uPx * (.035 + .05 * position.y) * projectionMatrix[1][1] / gl_Position.w; }', fragmentShader: 'precision highp float; varying float vA; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(.93, .97, .97, vA * smoothstep(.5, .3, d)); }' })); splash.frustumCulled = false; splash.visible = false; scene.add(splash)

    /* ---------- 놓기와 거두기 ---------- */
    const state = new Map(), mine = new Set(); let calm = false, raf = 0, onIdle = null, dirty = true, focus = null, slots = null, last = 0, awake = 0, clock = 3
    const rise = new Float32Array(12).fill(1), FALL = .36, SIT = .62, LIFT = .34, HIGH = 3.4; let join = 0, joinTo = 0 // 3월 첫 주가 2월 줄 끝에 이어진 정도
    const set = (leave, slow = 0, wait = 0) => { const t = performance.now() + wait; let k = 0; for (const i of [...new Set([...mine, ...leave])].sort((a, b) => a - b)) { const on = leave.has(i); if (on === mine.has(i)) continue; if (on) mine.add(i); else mine.delete(i); if (calm) state.delete(i); else state.set(i, { on, t0: t + (on ? k++ * slow : 0), hit: false }) } dirty = true; stir() }
    const seatY = (s, t) => { const a = (t - s.t0) / 1000; if (s.on) { if (a < 0) return null; if (a < FALL) return (HIGH + 15 * U.uHigh.value) * (1 - (a / FALL) ** 2); const u = (a - FALL) / (SIT - FALL); return u < 1 ? -.13 * sin(u * PI) * (1 - u * .5) : 0 } return a < LIFT ? 1.9 * (a / LIFT) ** 2 : null }
    const m4 = new T.Matrix4(); let drop = 0
    const arrange = (t) => { const n = Array(10).fill(0); cells.fill(-1); let busy = false
      for (const s of ALL) { const own = s.kind === 2, st = own && state.get(s.i), here = s.end ? join : END[s.i] ? 1 - join : 1, up = 1 - rise[s.r] * here; const c4 = (s.r * (COLS + 1) + s.c) * 4; if (own && (s.end || !END[s.i]) && slots && s.i >= slots[0] && s.i <= slots[1]) cells.set([s.x, s.z, 20, 0], c4); if (!here || own && !st && !mine.has(s.i)) continue; let y = 0, k = SIZE
        if (st) { y = seatY(st, t); const a = (t - st.t0) / 1000; if (st.on) { if (a >= FALL && !st.hit) { st.hit = true; drops[drop].set(s.x, s.z, .001, 1); drops[drop].t0 = st.t0 + FALL * 1000; drop = (drop + 1) % 4; puff.uAt.value.set(s.x, s.z, .001); splash.t0 = st.t0 + FALL * 1000; splash.visible = true } if (a >= SIT) state.delete(s.i); else busy = true; if (y > 0) k *= 1 + U.uHigh.value * .07 * y } else { if (y === null) { state.delete(s.i); continue } busy = true; k *= 1 - (a / LIFT) ** 2 } if (y === null) continue }
        y -= 1.1 * up; if (y < -1) continue
        const v = variant(s), M = meshes[v]; m4.makeScale(k, k, k).setPosition(s.x, y, s.z); M.setMatrixAt(n[v]++, m4); if (y < 1 || cells[c4 + 2] < 0) cells.set([s.x, s.z, v, up ? y : max(y, -.05)], c4) }
      meshes.forEach((m, v) => { m.count = n[v]; m.instanceMatrix.needsUpdate = true }); days.needsUpdate = true; return busy }

    /* ---------- 카메라 ---------- */
    let W = 1, H = 1, now = { tx: 15, ty: 0, tz: 0, d: 20, yaw: 0, pitch: 1.2, fov: 30, sx: 0, sy: 0 }, goal = null, start = null, camT = 0, camD = 1; const p0 = new T.Vector3()
    const aim = (c, w = W, h = H) => { cam.fov = c.fov; cam.aspect = w / h; cam.position.set(c.tx + sin(c.yaw) * cos(c.pitch) * c.d, c.ty + sin(c.pitch) * c.d, c.tz + cos(c.yaw) * cos(c.pitch) * c.d); cam.up.set(0, 1, 0); cam.lookAt(c.tx, c.ty, c.tz); cam.near = c.d * .1; cam.far = c.d + 160; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -c.sx; cam.projectionMatrix.elements[9] = -c.sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld() }
    // 상자 [x0,x1,z0,z1] 이 화면 네모 [왼쪽,위,너비,높이] 안에 꽉 차는 거리와 치우침을 찾는다
    const fit = (box, [l, t, w, h], { yaw = 0, pitch = 1.2, fov = 28 } = {}, vw = W, vh = H) => { const c = { tx: (box[0] + box[1]) / 2, ty: 0, tz: (box[2] + box[3]) / 2, yaw, pitch, fov, d: 20, sx: 0, sy: 0 }; let B; const see = () => { aim(c, vw, vh); B = [9, 9, -9, -9]; for (let i = 0; i < 4; i++) { p0.set(box[i & 1], .2, box[2 + (i >> 1)]).project(cam); B = [min(B[0], p0.x), min(B[1], p0.y), max(B[2], p0.x), max(B[3], p0.y)] } }
      for (let i = 0; i < 14; i++) { see(); c.d *= clamp(max((B[2] - B[0]) * vw / 2 / w, (B[3] - B[1]) * vh / 2 / h), .5, 2) } see(); c.sx = (l + w / 2) / vw * 2 - 1 - (B[0] + B[2]) / 2; c.sy = 1 - (t + h / 2) / vh * 2 - (B[1] + B[3]) / 2; aim(now); return c }
    // only: 그 줄만 물 위로 남긴다. slot: [첫날, 끝날] 의 빈 자리에 받침돌을 보인다. quiet: 글이 놓일 가장자리 [위, 아래, 왼쪽, 어둡기]
    let quietTo = [0, 0, 0, 0], quietFrom = [0, 0, 0, 0]
    const go = (c, ms = 1100, { only = null, slot = null, quiet = [0, 0, 0, 0] } = {}) => { focus = only; joinTo = slot && slot[1] in END ? 1 : 0; if (slot) slots = slot; slotTo = slot ? 1 : 0; quietFrom = U.uQuiet.value.toArray(); quietTo = quiet; if (calm || !ms) { now = c; goal = null; for (let r = 0; r < 12; r++) rise[r] = only === null || r === only ? 1 : 0; join = joinTo; U.uSlot.value = slotTo; U.uQuiet.value.set(...quiet) } else { start = { ...now }; goal = c; camT = performance.now(); camD = ms } dirty = true; stir() }; let slotTo = 0
    const place = (i, y = .3) => { const s = joinTo && END[i] || SPOT[i]; p0.set(s.x, y, s.z).project(cam); const a = [(p0.x + 1) / 2 * W, (1 - p0.y) / 2 * H]; const c = p0.set(s.x, 0, s.z).distanceTo(cam.position); return [...a, H / 2 / Math.tan(cam.fov * PI / 360) / c] }

    const draw = () => { U.uHigh.value = smooth(35, 80, cam.position.y); gl.render(scene, cam) }
    const IDLE = 9000
    const frame = (t) => { raf = 0; t = performance.now(); let more = false; const live = goal || state.size || splash.visible || drops.some((d) => d.z > 0), gap = live ? 0 : 1000 / 24
      if (!live && !dirty && t - last < gap - 4) { if (t < awake || onIdle) raf = requestAnimationFrame(frame); return }
      const dt = min(.05, (t - last) / 1000); last = t; if (!calm) { clock += dt * smooth(0, 1500, awake - t); U.uTime.value = clock }
      if (goal) { const u = clamp((t - camT) / camD), e = u < .5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2; for (const k in goal) now[k] = k === 'd' ? exp(mix(Math.log(start.d), Math.log(goal.d), e)) : mix(start[k], goal[k], e); U.uQuiet.value.set(...quietTo.map((v, k) => mix(quietFrom[k], v, e))); dirty = true; if (u >= 1) goal = null; else more = true }
      for (let r = 0; r < 12; r++) { const to = focus === null || r === focus ? 1 : 0; if (rise[r] !== to) { rise[r] = to ? min(1, rise[r] + dt * 1.7) : max(0, rise[r] - dt * 1.9); dirty = more = true } } if (join !== joinTo) { join = clamp(join + (joinTo ? 1.7 : -1.9) * dt); dirty = more = true } if (U.uSlot.value !== slotTo) { U.uSlot.value = clamp(U.uSlot.value + (slotTo ? 1 : -1) * dt * 3); more = true }
      if (dirty || state.size) { more = arrange(t) || more; dirty = false }
      for (const d of drops) if (d.z > 0) { d.z = (t - d.t0) / 1000; if (d.z > 1.7) d.z = -1; else more = true } if (splash.visible) { const a = (t - splash.t0) / 1000; puff.uAt.value.z = a; if (a > .75) splash.visible = false; more = true }
      aim(now); draw(); if (api.onframe) api.onframe(); if (more || !calm && t < awake) raf = raf || requestAnimationFrame(frame); if (!more && onIdle) { const f = onIdle; onIdle = null; f() } }
    const wake = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame) }, stir = () => { awake = performance.now() + IDLE; wake() }
    const size = (w, h) => { W = w; H = h; gl.setSize(w, h, false); puff.uPx.value = h * gl.getPixelRatio(); U.uRes.value.set(w, h).multiplyScalar(gl.getPixelRatio()); dirty = true; wake() }
    // 저장할 그림. 다른 크기로 한 번 그려 돌려준다
    const picture = (w, h, box, rect, view3, quiet) => { const c = document.createElement('canvas'), k = gl.getPixelRatio(), keep = [Float32Array.from(rise), U.uSlot.value, U.uQuiet.value.toArray(), join]; c.width = w; c.height = h; rise.fill(1); join = 0; U.uSlot.value = 0; U.uQuiet.value.set(...quiet); state.clear(); arrange(performance.now()); gl.setPixelRatio(1.5); gl.setSize(w, h, false); U.uRes.value.set(w * 1.5, h * 1.5); const shot = fit(box, rect, view3, w, h); aim(shot, w, h); draw(); { const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(view, 0, 0, w, h) }
      const at = SPOT.map((s) => { p0.set(s.x, .2, s.z).project(cam); return [(p0.x + 1) / 2 * w, (1 - p0.y) / 2 * h] }); rise.set(keep[0]); join = keep[3]; U.uSlot.value = keep[1]; U.uQuiet.value.set(...keep[2]); gl.setPixelRatio(k); size(W, H); arrange(performance.now()); aim(now); draw(); return { canvas: c, at } }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { dirty = true; stir() } })
    const api = { set, go, fit, size, place, picture, stir, still: (v) => { calm = v; dirty = true; stir() }, settled: () => new Promise((r) => { onIdle = r; dirty = true; wake() }), count: () => mine.size, info: () => ({ tri: gl.info.render.triangles, calls: gl.info.render.calls }), running: () => !!raf, gl, onframe: null }
    return api
  }
  globalThis.Stream = { open, load, SPOT, END, ROW, COLS, LAST }
})()
