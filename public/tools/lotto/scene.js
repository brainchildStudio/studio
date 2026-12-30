// 종이 탑, 빠져나온 종이, 하늘, 구름, 도시. 단위는 m, z 가 위. 카메라는 탑 앞(y 가 작은 쪽)에서 정면을 본다.
// 814만 장을 다 그리지 않는다. 화면에 들어오는 종이만 그리고, 오르내리면 번호를 갈아 끼운다. 종이 두께는 보이도록 두껍게 그린다.
(() => {
  const T = globalThis.T3, { Vector2: V2, Vector3: V3, Vector4: V4, Matrix4: M4, Quaternion: Qt } = T
  const S = 3, TH = 0.036, BASE = 38 * Math.PI / 180, FOV = 62 * Math.PI / 180, SUN = new V3(-7, -1.6, 5).normalize()
  const BELOW = 420, COUNT = 1180                          // 고른 종이 아래로 그리는 장수, 모두 그리는 장수
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }
  const PULL = new V3(Math.sin(BASE), -Math.cos(BASE), 0)   // 종이가 빠져나오는 쪽

  const SKY = /* glsl */`
    uniform float uAlt; uniform vec3 uSun;
    vec3 HAZE() { return mix(vec3(.50, .705, .885), vec3(.385, .60, .82), uAlt); }
    vec3 sky(vec3 d) {
      float e = asin(clamp(d.z, -1., 1.)) * 57.2958 + 2. * uAlt;
      vec3 c = mix(HAZE(), vec3(.215, .485, .765), smoothstep(-1., 5., e)); c = mix(c, vec3(.075, .37, .695), smoothstep(3., 17., e)); c = mix(c, vec3(.0, .275, .575), smoothstep(12., 44., e));
      c = mix(c, vec3(.0, .20, .47), smoothstep(35., 75., e)); return mix(c, c * vec3(.80, .88, .93), uAlt * smoothstep(4., 30., e));
    }
    vec3 far(vec3 c, vec3 v) { float dist = length(v); return mix(sky(v / dist), c, exp(-dist / mix(1500., 2400., uAlt))); }
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
    float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
    float river(vec2 p) { return abs(p.y - (1250. + 260. * sin(p.x / 700. + .6) + 90. * sin(p.x / 260.))) - 120.; }
    float line(float x, float w, float fw) { fw = max(fw, 1e-4); float a = x + .5 * fw, b = x - .5 * fw; return clamp((floor(a) * w + min(fract(a), w) - floor(b) * w - min(fract(b), w)) / fw, 0., 1.); }   // 멀어지면 저절로 평균이 되는 줄무늬
  `
  const SHEET = /* glsl */`
    uniform int uBase; uniform float uFrac, uH, uBlur, uTop;
    const float S = ${S.toFixed(1)}, TH = ${TH}, BASE = ${BASE};
    float h1(int i, int s) { uint x = uint(i) * 747796405u + uint(s) * 2891336453u; x ^= x >> 16; x *= 0x45d9f3bu; x ^= x >> 15; x *= 0x2c1b3c6du; x ^= x >> 16; return float(x) / 4294967295.; }
    vec3 place(int i) {      // 장마다 조금씩 어긋난 자리와 각도
      float f = float(i), j = 1. - uBlur; vec2 o = (vec2(h1(i, 1), h1(i, 2)) - .5) * .034 * j;
      int g = int(floor(f / 31. + .7 * sin(f * .021))); o += (vec2(h1(g, 3), h1(g, 4)) - .5) * .13 * (1. - .75 * uBlur);
      if (h1(i, 7) < .016) { float a = h1(i, 8) * 6.2832; o += vec2(cos(a), sin(a)) * (.05 + .10 * h1(i, 9)) * j; }
      o += vec2(sin(f * .0046 + 1.) * .13 + sin(f * .017) * .05, sin(f * .0037 + 2.) * .10 + sin(f * .013 + 2.) * .05);
      return vec3(o, BASE + (h1(g, 5) - .5) * .055 + (h1(i, 6) - .5) * .014 * j);
    }
    mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
  `
  const NOISE_OUT = 'layout(location = 0) out highp vec4 o;\n'

  function open(canvas, sprites) {
    const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false }); gl.info.autoReset = false; gl.autoClear = false
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, 0.4, 30000); cam.matrixAutoUpdate = false; scene.matrixWorldAutoUpdate = false
    const U = { uAlt: { value: 0 }, uSun: { value: SUN }, uEye: { value: new V3() }, uBase: { value: 0 }, uFrac: { value: 0 }, uH: { value: 0 }, uBlur: { value: 0 }, uTop: { value: Lotto.TOP }, uHero: { value: [new V4(), new V4()] }, uPx: { value: 1 } }
    const mat = (vs, fs, more = {}) => { const { uniforms, ...o } = more; return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'precision highp int;\n' + vs, fragmentShader: 'precision highp float; precision highp int;\n' + NOISE_OUT + fs, uniforms: { ...U, ...uniforms }, ...o }) }
    const add = (geo, m, order) => { const o = new T.Mesh(geo, m); o.frustumCulled = false; o.renderOrder = order; o.matrixAutoUpdate = false; scene.add(o); return o }
    const geo = (pos, idx, extra = {}) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); for (const k in extra) g.setAttribute(k, new T.BufferAttribute(new Float32Array(extra[k][0]), extra[k][1])); if (idx) g.setIndex(idx); return g }
    const inst = (g, n, extra) => { const i = new T.InstancedBufferGeometry(); i.index = g.index; for (const k in g.attributes) i.setAttribute(k, g.attributes[k]); i.instanceCount = n; for (const k in extra) i.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(extra[k][0]), extra[k][1])); return i }

    /* ---------- 하늘 ---------- */
    add(geo([-1, -1, 0, 3, -1, 0, -1, 3, 0]), mat(/* glsl */`uniform mat4 uInv; out vec3 vD; void main() { vec4 a = uInv * vec4(position.xy, 1., 1.); vD = a.xyz / a.w - cameraPosition; gl_Position = vec4(position.xy, 1., 1.); }`,
      SKY + 'in vec3 vD; void main() { vec3 d = normalize(vD); o = vec4(sky(d) + (hash(gl_FragCoord.xy) - .5) / 200., 1.); }', { depthTest: false, depthWrite: false, uniforms: { uInv: { value: null } } }), 0)
    const dome = scene.children[0], inv = dome.material.uniforms.uInv.value = new M4()

    /* ---------- 먼 산 세 겹 ---------- */
    { const P = [], K = [], I = []; const R = [[15000, 1750, .80, 3.1], [10500, 1080, .62, 8.7], [7200, 560, .44, 14.9]], n = 220
      const h = (x, s) => { let v = 0, a = 1; for (let i = 0; i < 6; i++) { v += a * Math.abs(Math.sin(x * (1 + i * 1.7) * 2.3 + s * (i + 1) * 1.9)); a *= 0.52 } return v / 1.9 }
      R.forEach(([r, H, k, s]) => { const b = P.length / 3; for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * 2.7, x = Math.sin(a) * r, y = Math.cos(a) * r, z = H * (0.25 + 0.75 * h(a * 1.3, s)) * (0.75 + 0.25 * Math.sin(a * 5 + s)); P.push(x, y, -300, x, y, z); K.push(k, 0, k, z / H); if (i < n) I.push(b + i * 2, b + i * 2 + 2, b + i * 2 + 1, b + i * 2 + 1, b + i * 2 + 2, b + i * 2 + 3) } })
      add(geo(P, I, { aK: [K, 2] }), mat('in vec2 aK; out vec2 vK; void main() { vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', SKY + 'in vec2 vK; void main() { o = vec4(mix(HAZE(), mix(vec3(.20, .42, .62), HAZE(), vK.x), smoothstep(-.05, .75, vK.y)), 1.); }', { side: T.DoubleSide, depthTest: false, depthWrite: false }), 1) }

    /* ---------- 땅: 광장, 잔디, 길, 강 ---------- */
    const ground = add(geo([-24000, -200, 0, 24000, -200, 0, 24000, 24000, 0, -24000, 24000, 0], [0, 1, 2, 0, 2, 3]), mat('out vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', SKY + /* glsl */`
      in vec3 vP; uniform vec3 uEye;
      void main() {
        vec2 p = vP.xy; float r = length(p), dist = distance(vP, uEye); vec2 q = mat2(.94, .342, -.342, .94) * p, fw = fwidth(q);
        float fade = exp(-max(fw.x, fw.y) / 60.);
        vec3 c = mix(vec3(.40, .52, .50), vec3(.33, .47, .43), smoothstep(.35, .65, fbm(p / 340.))); c = mix(c, vec3(.47, .56, .56), .5 * smoothstep(.45, .7, noise(q / 90.)) * fade);
        float road = max(line(q.x / 130., 14. / 130., fw.x / 130.), line(q.y / 100., 12. / 100., fw.y / 100.)); c = mix(c, vec3(.58, .64, .68), road * .75);
        float rv = river(p), w = fwidth(rv); c = mix(c, vec3(.36, .50, .44), smoothstep(26. + w, 26. - w, rv)); c = mix(c, mix(vec3(.30, .53, .76), vec3(.47, .68, .88), smoothstep(300., 2600., dist)) + .03 * (noise(p / vec2(60., 9.)) - .5), smoothstep(w, -w, rv));
        vec3 lawn = mix(vec3(.36, .53, .38), vec3(.42, .58, .42), noise(p / 7.)) * (.95 + .1 * noise(p * 3.)); c = mix(c, lawn, smoothstep(128., 122., r));
        vec2 t = fwidth(p); vec3 stone = vec3(.80, .83, .86) * (.965 + .05 * noise(p * .9) + .02 * hash(floor(p / 2.4))); stone *= 1. - .13 * max(line(p.x / 2.4, .02, t.x / 2.4), line(p.y / 2.4, .02, t.y / 2.4)); c = mix(c, stone, smoothstep(26.4, 26., r)); c = mix(c, stone * .97, smoothstep(1., 0., abs(r - 74.) - 2.5));
        // 탑 그림자와 밑동 그늘
        vec2 L = -normalize(uSun.xy), n = vec2(-L.y, L.x); float along = dot(p, L), side = abs(dot(p, n)) - 2.05, soft = .03 + max(along, 0.) * .006; float sh = smoothstep(soft, -soft, side) * step(0., along);
        vec2 b = abs(mat2(cos(${BASE}), -sin(${BASE}), sin(${BASE}), cos(${BASE})) * p) - 1.5; float g = length(max(b, 0.)); sh = max(sh, .55 * exp(-g / .5)); c = mix(c, c * vec3(.47, .60, .76), sh * .85);
        o = vec4(far(c, vP - uEye), 1.);
      }`, { side: T.DoubleSide, depthTest: false, depthWrite: false }), 2)

    /* ---------- 도시: 상자 건물과 나무 ---------- */
    { let seed = 20261230; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
      const river = (x, y) => Math.abs(y - (1250 + 260 * Math.sin(x / 700 + 0.6) + 90 * Math.sin(x / 260))) - 120, A = [], B = [], TR = [], ca = 0.94, sa = 0.342
      const put = (x, y, w, d, h, tone, turn = 0) => { const r = Math.hypot(x, y); if (r < 135 || y < -60 || river(x, y) < 45 || Math.abs(x) > y * 1.15 + 260) return; A.push(x, y, w, d); B.push(h, tone, turn, rnd()) }
      for (let i = -34; i <= 34; i++) for (let j = -12; j <= 42; j++) {
        const u = (i + 0.55) * 130, v = (j + 0.56) * 100, wx = (a, b) => ca * a - sa * b, wy = (a, b) => sa * a + ca * b      // 길 무늬와 같은 방향
        const X = ca * u + sa * v, Y = -sa * u + ca * v, at = (a, b) => [X + ca * a + sa * b, Y - sa * a + ca * b], r = Math.hypot(X, Y); if (r > 4300) continue
        const k = rnd(), farther = r > 1900
        if (k < 0.13) { if (r < 1300) for (let t = 0; t < 14; t++) { const [x, y] = at((rnd() - 0.5) * 100, (rnd() - 0.5) * 70); if (Math.hypot(x, y) > 135 && river(x, y) > 30) TR.push(x, y, 3 + rnd() * 3.4, rnd()) } }
        else if (k < 0.58) { const h = 34 + rnd() * 44, n = farther ? 2 : 3 + (rnd() * 2 | 0), t = 0.9 + rnd() * 0.12; for (let s = 0; s < n; s++) { const [x, y] = at((rnd() - 0.5) * 14, (s - (n - 1) / 2) * 78 / n); put(x, y, 58 + rnd() * 34, 12, h + (rnd() < 0.3 ? 9 : 0), t) } }
        else if (k < 0.9) { const n = farther ? 4 : 11; for (let s = 0; s < n; s++) { const [x, y] = at((s % 4 - 1.5) * 25 + rnd() * 6, ((s / 4 | 0) - 1) * 27 + rnd() * 6); put(x, y, 13 + rnd() * 8, 13 + rnd() * 9, 8 + rnd() * 16, 0.82 + rnd() * 0.2) } }
        else { const n = 1 + (rnd() * 3 | 0); for (let s = 0; s < n; s++) { const [x, y] = at((s - (n - 1) / 2) * 42, (rnd() - 0.5) * 30); put(x, y, 24 + rnd() * 10, 24 + rnd() * 10, (r < 520 ? 48 : 70) + rnd() * rnd() * (r < 520 ? 40 : 170), 0.84 + rnd() * 0.12) } }
      }
      for (let i = 0; i < 260; i++) { const a = rnd() * 6.283, r = 86 + rnd() * 36; TR.push(Math.cos(a) * r, Math.sin(a) * r, 1.9 + rnd() * 2.1, rnd()) }
      const n = B.length / 4, box = new T.BoxGeometry(1, 1, 1), bg = inst(geo([...box.attributes.position.array], [...box.index.array], { normal: [[...box.attributes.normal.array], 3] }), n, { aA: [A, 4], aB: [B, 4] })
      const VB = /* glsl */`in vec4 aA, aB; const mat2 R = mat2(.94, -.342, .342, .94); vec3 at(vec3 v) { return vec3(aA.xy + R * (v.xy * aA.zw), (v.z + .5) * aB.x); }\n`
      add(bg, mat(VB + 'uniform vec3 uSun; out vec3 vP; void main() { vec3 p = at(position); p.xy -= uSun.xy / uSun.z * p.z; p.z = 0.; vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', SKY + 'in vec3 vP; uniform vec3 uEye; void main() { o = vec4(far(vec3(.31, .44, .52), vP - uEye), 1.); }', { side: T.DoubleSide, depthTest: false, depthWrite: false }), 3)
      add(bg, mat(VB + 'out vec3 vP, vN; out vec4 vI; out vec2 vU; void main() { vP = at(position); vN = vec3(R * normal.xy, normal.z); vI = aB; vU = vec2(abs(normal.x) > .5 ? position.y * aA.w : position.x * aA.z, (position.z + .5) * aB.x); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }', SKY + /* glsl */`
        in vec3 vP, vN; in vec4 vI; in vec2 vU; uniform vec3 uEye;
        void main() { vec3 n = normalize(vN); float d = max(dot(n, uSun), 0.); vec3 c = mix(vec3(.47, .60, .74), vec3(.90, .91, .92), smoothstep(0., .62, d)) * vI.y;
          if (n.z < .5) { vec2 fw = fwidth(vU); float f = line(vU.y / 3.1, .42, fw.y / 3.1), v = line(vU.x / 3.6 + .2, .68, fw.x / 3.6); c = mix(c, c * vec3(.70, .80, .90), f * v * .85); c *= .86 + .14 * smoothstep(0., 14., vP.z); } else c = vec3(.80, .85, .89) * vI.y;
          o = vec4(far(c, vP - uEye), 1.); }`), 4)
      add(inst(geo([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], [0, 1, 2, 0, 2, 3]), TR.length / 4, { aA: [TR, 4] }), mat('in vec4 aA; out vec3 vP; out vec2 vQ; out float vT; void main() { vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vQ = position.xy; vT = aA.w; vP = vec3(aA.xy, aA.z * 1.15) + (r * position.x + u * position.y * 1.12) * aA.z * 1.15; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }', SKY + /* glsl */`
        in vec3 vP; in vec2 vQ; in float vT; uniform vec3 uEye; void main() { vec2 s = vQ * 2.6 + vT * 91.; float r = length(vQ), near = exp(-length(fwidth(vQ)) * 14.), leaf = mix(.5, noise(s) * .6 + noise(s * 2.7) * .4, near); if (r + (leaf - .5) * .55 > .84) discard;
          vec3 n = normalize(vec3(vQ, sqrt(max(1. - r * r, .02)))); n = n * mat3(viewMatrix); float d = clamp(dot(n, uSun) * .5 + .5 + (leaf - .5) * .8, 0., 1.); vec3 c = mix(vec3(.17, .33, .36), vec3(.45, .62, .44), d * d) * (.92 + .16 * vT); o = vec4(far(c, vP - uEye), 1.); }`), 4)
    }

    /* ---------- 종이 탑 ---------- */
    const unit = new T.BoxGeometry(1, 1, 1), tower = add(inst(geo([...unit.attributes.position.array], [...unit.index.array], { normal: [[...unit.attributes.normal.array], 3] }), COUNT, {}), mat(SHEET + /* glsl */`
      out vec3 vP, vN; out float vV; flat out vec4 vO; flat out vec3 vT;
      void main() {
        int k = gl_InstanceID - ${BELOW}, i = uBase + k; vec3 a = place(i); mat2 R = rot(a.z); vec3 p = vec3(R * (position.xy * S) + a.xy, uH + (float(k) - uFrac + position.z + .5) * TH);
        vN = vec3(R * normal.xy, normal.z); vP = p; vV = position.z + .5; vO = vec4(0.);
        if (abs(normal.z) < .5) { vec2 n = vN.xy; float b = dot(a.xy, n); vO = vec4(dot(place(i + 1).xy, n), dot(place(i + 2).xy, n), dot(place(i + 3).xy, n), dot(place(i + 4).xy, n)) - b; }
        vT = vec3(h1(i, 11), h1(i, 12), h1(int(floor(float(i) / 17.)), 13)); float mid = uH + (float(k) - uFrac + .5) * TH;
        gl_Position = mid < 0. || mid > uTop + TH ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(p, 1.);
      }`, SKY + /* glsl */`
      in vec3 vP, vN; in float vV; flat in vec4 vO; flat in vec3 vT; uniform vec3 uEye; uniform float uBlur, uTop; uniform vec4 uHero[2];
      const float TH = ${TH};
      float inside(vec2 q, vec4 h, float s) { vec2 l = q - h.xy; float a = ${BASE} - .157; l = vec2(cos(a) * l.x + sin(a) * l.y, -sin(a) * l.x + cos(a) * l.y); vec2 d = abs(l) - 1.5; return smoothstep(s, -s, max(d.x, d.y)); }
      void main() {
        vec3 n = normalize(vN); float d = dot(n, uSun), keep = 1. - uBlur; vec3 c;
        if (n.z > .5) { c = vec3(.90, .915, .935); }
        else {
          float lit = smoothstep(-.05, .55, d), tone = (vT.x - .5) * .075 * keep + (vT.z - .5) * .05, fw = fwidth(vV);
          vec3 sunny = vec3(.905, .912, .925) * (1. + tone), shade = mix(vec3(.37, .575, .79), vec3(.19, .49, .735), smoothstep(-3., 16., vP.z - uEye.z)) * (1. + tone * 1.9);
          // 위 장이 튀어나온 만큼 아래 장에 그늘
          vec4 reach = vO - (vec4(1., 2., 3., 4.) - vV) * TH * .85; float over = max(max(reach.x, reach.y), max(reach.z, reach.w)), drop = smoothstep(-.35 * TH * max(fw, .3), .35 * TH * max(fw, .3), over) * keep;
          sunny = mix(sunny, vec3(.50, .63, .79), drop * .80); shade *= 1. - .20 * drop; c = mix(shade, sunny, lit);
          float w = .10 + .16 * vT.y * vT.y; c = mix(c, mix(vec3(.10, .33, .55), vec3(.42, .55, .70), lit), line(vV + 1., w, fw) * (.42 + .5 * vT.y * vT.y) * mix(1., .55, uBlur));      // 장 사이 틈
          for (int i = 0; i < 2; i++) { float dz = uHero[i].z - vP.z; if (uHero[i].w > 0. && dz > 0.) { float near = inside(vP.xy + n.xy * .12, uHero[i], .1) * exp(-dz / .75); c = mix(c, c * mix(vec3(.62, .74, .86), vec3(.80), lit), near * uHero[i].w * .75); } }
        }
        float g = smoothstep(2.2, 0., vP.z); c *= 1. - .14 * g; o = vec4(c, 1.);
      }`), 5)

    /* ---------- 구름. 미리 렌더한 다섯 개를 멀고 가까운 곳에 세운다 ---------- */
    const AW = 640, AH = 373, atlas = document.createElement('canvas'); atlas.width = 2048; atlas.height = 1024
    { const g = atlas.getContext('2d'); sprites.forEach((im, i) => g.drawImage(im, (i % 3) * 682 + 2, (i / 3 | 0) * 512 + 2, 678, 508)) }
    const tex = new T.CanvasTexture(atlas); tex.premultiplyAlpha = true; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.colorSpace = T.NoColorSpace
    // [좌우(도), 거리, 높이, 폭, 그림, 뒤집기]
    const CL = [[-16, 420, 372, 260, 0, 0], [-27, 620, 300, 380, 1, 0], [-20, 1300, 690, 640, 2, 0], [-33, 520, 470, 300, 4, 1], [-12, 260, 215, 150, 4, 0], [-24, 340, 130, 170, 3, 1], [-6, 1500, 860, 620, 0, 0], [-30, 900, 820, 520, 0, 1], [-19, 210, 545, 130, 3, 0], [-10, 2300, 560, 700, 1, 0], [-22, 160, 262, 95, 1, 1],
      [33, 1100, 560, 640, 0, 0], [27, 1800, 780, 900, 1, 1], [-41, 800, 200, 460, 2, 0], [21, 2600, 520, 760, 3, 0], [-38, 1500, 480, 800, 1, 0],
      [9.5, 3600, 250, 620, 3, 0], [14, 4200, 420, 800, 4, 0], [4, 5200, 330, 900, 3, 1], [-15, 1100, 1010, 620, 1, 0], [-28, 1000, 1160, 640, 2, 1]].sort((a, b) => b[1] - a[1])
    const ca = [], cb = []; for (const [az, d, z, w, i, f] of CL) { const a = az * Math.PI / 180; ca.push(Math.sin(a) * d, Math.cos(a) * d, z, w); cb.push(i % 3, i / 3 | 0, f, d) }
    const clouds = add(inst(geo([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], [0, 1, 2, 0, 2, 3]), CL.length, { aA: [ca, 4], aB: [cb, 4] }), mat(/* glsl */`in vec4 aA, aB; uniform vec3 uEye; out vec2 vU; out vec2 vK; out vec2 vX;
      void main() { vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vec3 p = aA.xyz + (r * position.x + u * position.y * .583) * aA.w; vec2 q = position.xy + .5; if (aB.z > .5) q.x = 1. - q.x;
        vU = (vec2(aB.x * 682. + 2. + q.x * 678., (1. - q.y) * 508. + aB.y * 512. + 2.)) / vec2(2048., 1024.); vU.y = 1. - vU.y; vK = vec2(aB.w, aB.z); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); vX = gl_Position.xy / gl_Position.w; }`, SKY + /* glsl */`
      in vec2 vU, vK; in vec2 vX; uniform sampler2D uTex; uniform vec4 uClear; void main() { vec4 t = texture(uTex, vU); float f = exp(-vK.x / 3400.); t.rgb = mix(HAZE() * t.a * 1.12, t.rgb, f); t *= mix(.62, .97, f);
        t *= (1. - .92 * smoothstep(uClear.x, uClear.x + .25, vX.x)) * (1. - .92 * smoothstep(uClear.y + .2, uClear.y, vX.x) * smoothstep(uClear.z - .25, uClear.z, vX.y)); o = t; }      // 글자 뒤에서는 옅게
`, { uniforms: { uTex: { value: tex }, uClear: { value: new V4(2, 3, 0, 0) } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }), 6)

    /* ---------- 빠져나온 종이 두 장(내 번호, 1등 번호) ---------- */
    const flat = new T.PlaneGeometry(1, 1, 36, 36), heroes = [0, 1].map((i) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const tx = new T.CanvasTexture(cv); tx.anisotropy = 8; tx.colorSpace = T.NoColorSpace
      const m = add(flat, mat(/* glsl */`uniform mat4 uM; uniform float uBend; out vec3 vP, vN; out vec2 vU; void main() { vec3 q = vec3(position.xy * ${S.toFixed(1)}, 0.); float x = position.x, y = position.y; q.z += uBend * (.34 * (x * x - .08) + .10 * x * y + .05 * sin(y * 5. + 1.)); vec3 n = normalize(vec3(-uBend * (.68 * x + .10 * y) / ${S.toFixed(1)}, -uBend * (.10 * x + .25 * cos(y * 5. + 1.)) / ${S.toFixed(1)}, 1.)); vP = (uM * vec4(q, 1.)).xyz; vN = mat3(uM) * n; vU = uv; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`, SKY + /* glsl */`
        in vec3 vP, vN; in vec2 vU; uniform vec3 uEye; uniform sampler2D uInk; uniform vec4 uShow; uniform float uTop;      // uShow: 카메라 앞 정도, 글자 있는 면(1 위, -1 아래), 글자 보이기, 탑 그늘
        void main() {
          vec3 n = normalize(vN), v = normalize(uEye - vP); bool up = gl_FrontFacing; if (!up) n = -n; float d = dot(n, uSun);
          // 탑이 가린 해
          vec2 l = uSun.xy; float a = ${BASE}; vec2 P = vec2(cos(a) * vP.x + sin(a) * vP.y, -sin(a) * vP.x + cos(a) * vP.y), D = vec2(cos(a) * l.x + sin(a) * l.y, -sin(a) * l.x + cos(a) * l.y); vec2 t1 = (-1.5 - P) / D, t2 = (1.5 - P) / D, lo = min(t1, t2), hi = max(t1, t2); float rag = .02 * noise(P * 14.);
          float tn = max(lo.x, lo.y) + rag, tf = min(hi.x, hi.y), dark = smoothstep(-.03, .05, tf - tn) * step(0., tf) * step(vP.z + max(tn, 0.) * uSun.z, uTop) * uShow.w;
          float sunUp = max(uSun.z, 0.) * .5 + .5; vec3 lit = d > 0. ? vec3(.955, .957, .962) : vec3(.845, .872, .905), shade = d > 0. ? vec3(.66, .77, .90) : vec3(.47, .655, .855); vec3 c = mix(lit, shade, dark);
          vec3 face = vec3(.955, .962, .972) * (.90 + .10 * smoothstep(-.4, .9, dot(n, normalize(vec3(-.45, -.75, .55))))); c = mix(c, face, uShow.x);
          if ((up ? 1. : -1.) == uShow.y && uShow.z > .5) { vec2 u = vU; if (!up) u.x = 1. - u.x; float ink = texture(uInk, u).r; c = mix(c, vec3(.05, .13, .27), ink); }
          o = vec4(c, 1.);
        }`, { side: T.DoubleSide, uniforms: { uM: { value: new M4() }, uBend: { value: 0.3 }, uInk: { value: tx }, uShow: { value: new V4(0, 1, 0, 1) } } }), 7)
      return { m, cv, tx, u: m.material.uniforms }
    })
    /** 종이에 번호를 찍는다. 글자는 흰색을 잉크 양으로 쓴다 */
    function print(i, title, height, nums) {
      const { cv, tx } = heroes[i], g = cv.getContext('2d'), F = 'Paper, sans-serif'; g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'
      g.font = `600 62px ${F}`; g.textAlign = 'left'; g.fillText(title, 96, 158); g.textAlign = 'right'; g.fillText(height, 928, 158); g.globalAlpha = 0.28; g.fillRect(96, 214, 832, 4); g.globalAlpha = 1
      g.font = `300 206px ${F}`; g.textAlign = 'center'; nums.forEach((n, k) => g.fillText(n, 96 + 832 * (k % 3 + 0.5) / 3, k < 3 ? 512 : 822)); tx.needsUpdate = true
    }

    /* ---------- 카메라 ---------- */
    let L = null, D = 14, focal = 700, p0 = new V3(), W = 1, H = 1
    const q1 = new Qt(), q2 = new Qt(), q3 = new Qt(), X = new V3(), Y = new V3(), Z = new V3(), m4 = new M4(), v3 = new V3(), one = new V3(1, 1, 1)
    function size(l, dpr) { L = l; W = l.w; H = l.h; gl.setPixelRatio(Math.min(2, dpr)); gl.setSize(W, H, false); focal = H / 2 / Math.tan(FOV / 2); D = S * 1.404 * focal / l.tower }
    /** 높이 h(m)의 종이가 화면 세로 y(px)에 오도록 눈높이와 기울기를 정한다. 낮으면 올려다보고 꼭대기에서는 조금 내려다본다 */
    function aim(h, y, cx) {
      const f = h / Lotto.TOP, rel = Math.atan((0.5 - y / H) * 2 * Math.tan(FOV / 2)); let pitch = mix(mix(L.pitch[0], L.pitch[1], clamp(f / 0.62)), L.pitch[2], smooth(0.62, 0.985, f)) * Math.PI / 180, e = pitch + rel, z = h - Math.tan(e) * D
      if (z < 1.3) { z = 1.3; pitch = Math.atan2(h - z, D) - rel }
      p0.set(0, -D, z); Z.set(0, -Math.cos(pitch), -Math.sin(pitch)); X.set(1, 0, 0); Y.crossVectors(Z, X); cam.matrix.makeBasis(X, Y, Z).setPosition(p0); cam.matrixWorld.copy(cam.matrix); cam.matrixWorldInverse.copy(cam.matrix).invert()
      cam.aspect = W / H; cam.setViewOffset(W, H, (0.5 - cx) * W, 0, W, H); cam.updateProjectionMatrix(); return pitch + rel
    }
    const screen = (p) => { v3.copy(p).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H] }
    /** 종이 한 장의 자세. u: 0 꽂힌 채, 1 다 빠짐, 2 카메라 앞(빈 면), 3 뒤집혀 번호가 보임 */
    const ez = (t) => t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, A0 = new V3(), A1 = new V3(), A2 = new V3(), up = new V3(0, 0, 1)
    function pose(i, s) {
      const o = heroes[i]; o.m.visible = !!s; U.uHero.value[i].w = 0; if (!s) return
      const u = clamp(s.u, 0, 3), z = Math.max(0.03, s.h), out = mix(s.pull, 1.12, smooth(0, 1, u)) * S; A0.copy(PULL).multiplyScalar(out).setZ(z); q1.setFromAxisAngle(up, BASE - 0.157)
      if (u <= 1) { q3.copy(q1); A2.copy(A0) }
      else {
        const dist = S * focal / s.at.s, r = dist / focal; A1.set((s.at.x - W * L.cxNow) * r, (H / 2 - s.at.y) * r, -dist).applyMatrix4(cam.matrixWorld)
        X.setFromMatrixColumn(cam.matrixWorld, 0); Y.setFromMatrixColumn(cam.matrixWorld, 1); Z.setFromMatrixColumn(cam.matrixWorld, 2); if (s.side < 0) { X.negate(); Z.negate() }      // 글자가 아랫면이면 거울로 놓는다
        m4.makeBasis(X, Y, Z); q2.setFromRotationMatrix(m4); const turn = u >= 2 ? ez(u - 2) : 0; q3.setFromAxisAngle(up.set(0, 1, 0), Math.PI * (1 - turn)); q2.multiply(q3); q3.setFromAxisAngle(up.set(0, 0, 1), s.side * -0.035); q2.multiply(q3); up.set(0, 0, 1)
        const t = u < 2 ? ez(u - 1) : 1; q3.slerpQuaternions(q1, q2, t); A2.lerpVectors(A0, A1, t); A2.addScaledVector(Z.setFromMatrixColumn(cam.matrixWorld, 2), Math.sin(Math.PI * t) * 0.5)
      }
      o.u.uM.value.compose(A2, q3, one); const show = smooth(1.05, 1.8, u); o.u.uShow.value.set(show, s.side, u > 1.02 && s.ink ? 1 : 0, 1 - show); o.u.uBend.value = mix(0.22, 0.34 + 1.3 * Math.sin(Math.PI * clamp(u / 3)) * (u < 3 ? 1 : 0), clamp(u)) * (s.side < 0 ? -1 : 1)
      if (u < 1.02) U.uHero.value[i].set(A2.x, A2.y, z, smooth(1.02, 0.6, u)); o.m.renderOrder = u > 1.02 ? 8 : 5.5
    }
    const V = {
      size, print, screen,
      /** s: { h 높이(m), y 고른 종이의 화면 세로, cx 탑의 화면 가로 비율, scroll 지나간 장수, blur 0~1, heroes: [..] } → 고른 종이 끝의 화면 가로 */
      draw(s) {
        L.cxNow = s.cx; aim(s.h, s.y, s.cx); const e = aim(s.h, 2 * s.y - V.tip(s.h, 0.44)[1], s.cx); U.uAlt.value = clamp(s.h / Lotto.TOP); U.uEye.value.copy(p0); const b = Math.floor(s.scroll); U.uBase.value = b; U.uFrac.value = s.scroll - b; U.uH.value = s.h; U.uBlur.value = s.blur
        const c = clouds.material.uniforms.uClear.value; c.set(...L.clear, 0)
        inv.multiplyMatrices(cam.matrixWorld, m4.copy(cam.projectionMatrixInverse)); s.heroes.forEach((q, i) => pose(i, q)); gl.info.reset(); gl.clear(); gl.render(scene, cam); return e
      },
      /** 꽂힌 종이의 오른쪽 끝(px) */
      tip(h, pull) { A0.copy(PULL).multiplyScalar(pull * S).setZ(h); const a = BASE - 0.157; let best = [-1, 0]; for (const x of [-1, 1]) for (const y of [-1, 1]) { X.set(A0.x + S / 2 * (x * Math.cos(a) - y * Math.sin(a)), A0.y + S / 2 * (x * Math.sin(a) + y * Math.cos(a)), h); const q = screen(X); if (q[0] > best[0]) best = q } return best },
      info: () => ({ 그리기: gl.info.render.calls, 삼각형: gl.info.render.triangles, 화면: (() => { const g = gl.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '' })() }),
      dispose: () => gl.dispose()
    }
    return V
  }
  globalThis.Tower = { open, S, TH }
})()
