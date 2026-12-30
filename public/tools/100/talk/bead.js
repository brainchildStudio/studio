// like/land.js 의 bead 와 같은 조각. 그 파일을 부르면 나라 모양 192KB 가 딸려 와서 따로 둔다
/** 모서리가 둥근 토막. 한 변 1, 높이 0.8, 둥글기 0.24, 바닥은 z = 0 (시안의 bead) */
export function bead(seg = 4) {
  const H = [0.5, 0.5, 0.4], r = 0.24, pos = [], nor = [], idx = []
  for (let ax = 0; ax < 3; ax++) for (const sg of [1, -1]) {
    const u = (ax + 1) % 3, v = (ax + 2) % 3, line = (h) => { const L = []; for (let i = 0; i <= seg; i++) L.push([-(h - r), -Math.tan((1 - i / seg) * Math.PI / 4)]); for (let i = 0; i <= seg; i++) L.push([h - r, Math.tan(i / seg * Math.PI / 4)]); return L }, U = line(H[u]), V = line(H[v]), base = pos.length / 3, w = V.length
    for (const [cu, du] of U) for (const [cv, dv] of V) { const d = []; d[ax] = sg; d[u] = du; d[v] = dv; const l = Math.hypot(...d), p = []; p[ax] = sg * (H[ax] - r); p[u] = cu; p[v] = cv; for (let k = 0; k < 3; k++) { pos.push(p[k] + d[k] / l * r + (k === 2 ? 0.4 : 0)); nor.push(d[k] / l) } }
    for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j + 1 < w; j++) { const a = base + i * w + j, b = a + w; sg > 0 ? idx.push(a, b, b + 1, a, b + 1, a + 1) : idx.push(a, b + 1, b, a, a + 1, b + 1) }
  }
  return { pos, nor, idx }
}
