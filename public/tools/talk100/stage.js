// 말풍선 더미의 자리와 그림. 본 화면과 릴스 화면이 같이 쓴다.
import { GROUPS, toDots } from './engine.js'
import { SHARE } from './data.js'

export const INK = [7, 57, 43], HOT = [224, 0, 92], DIM = [143, 208, 172]
const MOST = GROUPS.map((_, g) => Math.max(...[...SHARE.kr, ...SHARE.world].map((s) => toDots(s)[g])))
const RATIOS = [1.2, 1.5, 1.9, 2.4, 3, 3.7]

const RISE = 0.84
/**
 * 더미 하나의 자리 순서. 바닥 가운데부터 봉긋하게 쌓는다. ratio 가 클수록 홀쭉하다.
 * 아래에 받칠 것이 없는 자리는 쓰지 않고, 한쪽만 받친 자리는 뒤로 미뤄 떠 보이지 않게 한다
 */
const piles = new Map(RATIOS.map((ratio) => {
  const at = [], has = new Set(), all = []
  for (let k = 0; k < 16; k++) for (let i = -8; i <= 8; i++) { const x = i + (k % 2) / 2, y = k * RISE; all.push([x, y, x * x + (y / ratio) ** 2 + (x < 0 ? 1e-6 : 0), k]) }
  while (at.length < 44) {
    let best, low = Infinity
    for (const q of all) {
      if (has.has(q[0] + '/' + q[3])) continue
      const under = q[3] ? has.has(q[0] - 0.5 + '/' + (q[3] - 1)) + has.has(q[0] + 0.5 + '/' + (q[3] - 1)) : 2
      const cost = q[2] + (under === 1 ? 1.6 : 0)
      if (under && cost < low) { low = cost; best = q }
    }
    has.add(best[0] + '/' + best[3]); at.push(best)
  }
  return [ratio, at]
}))

/** 너비와 높이에 가장 크게 들어가는 배치. rows 는 한 줄에 놓을 묶음 수 */
export function layout(W, H, rows, { label = 46, gap = 14, max = 34, nameW = 14 } = {}) {
  let best
  for (const ratio of RATIOS) {
    const at = piles.get(ratio)
    const size = MOST.map((n) => { const s = at.slice(0, n); return [Math.max(...s.map((q) => Math.abs(q[0]))) * 2 + 1, Math.max(...s.map((q) => q[1])) + 1] })
    let g = 0
    const lines = rows.map((n) => Array.from({ length: n }, () => g++))
    let p = Math.min(max, (H - rows.length * label - (rows.length - 1) * gap) / lines.reduce((a, l) => a + Math.max(...l.map((i) => size[i][1])), 0),
      ...lines.map((l) => (W - (l.length - 1) * 8) / l.reduce((a, i) => a + size[i][0], 0)))
    // 이름이 더미보다 넓은 묶음까지 넣어도 옆 더미와 닿지 않을 때까지 줄인다
    while (p > 4 && lines.some((l) => l.reduce((a, i) => a + Math.max(size[i][0] * p + 10, GROUPS[i].name.length * nameW), 0) > W)) p -= 0.25
    if (!best || p > best.p) best = { p, at, size, lines }
  }
  const { p, at, size, lines } = best, cells = []
  const used = lines.reduce((a, l) => a + Math.max(...l.map((i) => size[i][1])) * p + label, 0)
  const free = lines.length > 1 ? Math.min(26, (H - used) / (lines.length - 1)) : 0
  let y = Math.max(0, H - used - free * (lines.length - 1))
  for (const l of lines) {
    const h = Math.max(...l.map((i) => size[i][1])) * p
    const need = l.map((i) => Math.max(size[i][0] * p + 10, GROUPS[i].name.length * nameW))
    const spare = (W - need.reduce((a, b) => a + b, 0)) / l.length
    let x = 0
    l.forEach((i, k) => { const w = need[k] + spare; cells[i] = { x, y, w, h: h + label, cx: x + w / 2, ground: y + h }; x += w })
    y += h + label + free
  }
  /** 바닥 줄이 짝수일 때 더미를 이름 가운데로 맞추는 가로 거리 */
  const lean = (n) => { const x = at.slice(0, n).map((q) => q[0]); return n ? -((Math.min(...x) + Math.max(...x)) / 2) * p : 0 }
  return { p, cells, W, H, lean, spot: (g, s) => [cells[g].cx + at[s][0] * p, cells[g].ground - p / 2 - at[s][1] * p] }
}

export const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`
export const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/** 한 자리에서 다른 자리로 포물선을 그리며 옮긴다 */
export function hop([ax, ay], [bx, by], t) {
  const e = ease(t), lift = Math.min(90, Math.hypot(bx - ax, by - ay) * 0.28)
  return [ax + (bx - ax) * e, Math.max(10, ay + (by - ay) * e - Math.sin(Math.PI * e) * lift)] // 10: 그림 위쪽에서 잘리지 않게
}

/** 말풍선 하나. face 1 이면 꼬리가 왼쪽(한국), -1 이면 오른쪽(세계). typing 은 입력 중 점 세 개의 진하기 */
export function bubble(c, x, y, p, color, face = 1, typing = 0, beat = 0) {
  const w = p * 0.46, h = p * 0.335, r = p * 0.27, up = p * 0.05
  c.save()
  c.translate(x, y - up); c.scale(face || 0.01, 1)
  c.beginPath()
  c.moveTo(-w + r, -h); c.arcTo(w, -h, w, h, r); c.arcTo(w, h, -w, h, r)
  c.lineTo(-w * 0.12, h); c.quadraticCurveTo(-w * 0.45, h + p * 0.15, -w * 0.86, h + p * 0.15)
  c.quadraticCurveTo(-w * 0.62, h + p * 0.06, -w * 0.62, h - p * 0.03)
  c.arcTo(-w, h - p * 0.06, -w, 0, r * 0.7); c.arcTo(-w, -h, w, -h, r); c.closePath()
  c.fillStyle = color; c.fill()
  if (typing > 0.02) {
    c.globalAlpha = typing; c.fillStyle = '#fff'
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * p * 0.2, -Math.max(0, Math.sin(beat - i * 0.9)) * p * 0.1, p * 0.062, 0, 7); c.fill() }
  }
  c.restore()
}
