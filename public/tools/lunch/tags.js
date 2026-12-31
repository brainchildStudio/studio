// 이름표. 지금 많이 찬 곳부터, 다른 그릇과 글자를 가리지 않는 자리에만 붙인다
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
/** 긴 이름은 두 줄로. 띄어 쓴 곳에서, 붙여 쓴 지점 이름은 본점 이름 뒤에서 나눈다. 글자는 줄이지 않는다 */
const lines = (name, all) => { if (name.length < 9) return name; const head = all.find((n) => n !== name && name.startsWith(n) && name[n.length] !== ' '); if (head) return head + '\n' + name.slice(head.length); const gaps = [...name].flatMap((c, i) => c === ' ' ? [i] : []); if (!gaps.length) return name; const g = gaps.reduce((a, b) => Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a); return name.slice(0, g) + '\n' + name.slice(g + 1) }
export function tags(root, town, data) {
  const pool = new Map(), shown = new Map(), all = data.places.map((p) => p.name)
  const make = (key, text, c) => { const e = document.createElement('span'); e.className = 'tag off ' + c; e.textContent = text; root.append(e); const o = { e, w: e.offsetWidth, h: e.offsetHeight }; pool.set(key, o); return o }
  const get = (i, pick) => pool.get((pick ? 'p' : 'n') + i) ?? make((pick ? 'p' : 'n') + i, lines(data.places[i].name, all), pick ? 'pick' : '')
  const hall = make('hall', '서울시청', 'hall'), HALL = [20, 18, 11]
  const move = (t, x, y) => { t.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` }
  /** 화면이 움직이는 동안은 붙은 자리 그대로 따라간다 */
  const follow = () => { const [x, y] = town.project(...HALL); move(hall, x - hall.w / 2, y - hall.h / 2); for (const [t, q] of shown) { const o = town.info[q.i], [a, b] = town.project(o.x, o.rim, o.y); move(t, a + q.dx * town.s / q.s, b + q.dy * town.s / q.s) } }
  /** room: 가리면 안 되는 네모 [x0,y0,x1,y1], view: 이름표를 둘 수 있는 네모 */
  const place = (pick, limit, room, view, side = 0, stick = null) => {
    const keep = new Set(), R = town.R * town.s, D = town.info.map((o) => { const [x, y] = town.project(o.x, o.rim, o.y); return { i: o.i, x, y, r: R * 1.05 } }).filter((d) => d.x > -80 && d.x < view[2] + 80 && d.y > -80 && d.y < view[3] + 80), taken = room.slice()
    { const [x, y] = town.project(...HALL), L = x - hall.w / 2, T = y - hall.h / 2, B = town.R * town.s * 0.6, ok = L > 0 && L + hall.w < view[2] && T > 0 && T + hall.h < view[3] && !room.some((r) => L < r[2] && L + hall.w > r[0] && T < r[3] && T + hall.h > r[1]) && B > 9; hall.e.classList.toggle('off', !ok); if (ok) taken.push([L - 8, T - 10, L + hall.w + 8, T + hall.h + 10]) }
    { const a = [[-53, -106], [15, -106], [-19, -148], [-19, -65]].map(([x, y]) => town.project(x, 0, y)), xs = a.map((q) => q[0]), ys = a.map((q) => q[1]); taken.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]) } // 서울광장 잔디는 덮지 않는다
    const wood = []; if (stick) for (let k = 0.2; k <= 1; k += 0.08) { const x = stick[0][0] + (stick[1][0] - stick[0][0]) * k, y = stick[0][1] + (stick[1][1] - stick[0][1]) * k; wood.push([x - 3, y - 4, x + 3, y + 4]) } // 젓가락도 덮지 않는다
    const put = (i, isPick, near = 5, free = false) => { const d = D.find((k) => k.i === i); if (!d || d.x < view[0] - 10 || d.x > view[2] + 10 || d.y < view[1] - 10 || d.y > view[3] + 10) return false; const t = get(i, isPick), { w, h } = t, g = 5
      const spots = [[0, d.r * 0.92 + g + h / 2], [0, -d.r * 0.8 - g - h / 2], [d.r + g + w / 2, 0], [-d.r - g - w / 2, 0], [w * 0.35, d.r + g + h / 2], [-w * 0.35, d.r + g + h / 2], [w * 0.35, -d.r * 0.8 - g - h / 2], [-w * 0.35, -d.r * 0.8 - g - h / 2], [d.r + w / 2, d.r * 0.7], [-d.r - w / 2, d.r * 0.7], [-w * 0.55, d.r + h / 2], [w * 0.55, d.r + h / 2], [-w * 0.45, -d.r * 0.8 - g - h / 2], [w * 0.45, -d.r * 0.8 - g - h / 2]], z = side > 0.5 ? -1 : 1
      for (const [cx, cy] of isPick ? [[-w * 0.35 * z, -d.r - g - h / 2], [(-d.r - g - w / 2) * z, -d.r * 0.5], ...spots] : spots) { const L0 = d.x + cx - w / 2, L1 = clamp(L0, view[0], view[2] - w), L = Math.abs(L1 - L0) < 16 ? L1 : L0, T = d.y + cy - h / 2
        if (L < view[0] || L + w > view[2] || T < view[1] || T + h > view[3] || (free ? taken : taken.concat(wood)).some((r) => L < r[2] + 6 && L + w > r[0] - 6 && T < r[3] + 6 && T + h > r[1] - 6)) continue
        if ((d.x < L - 6 || d.x > L + w + 6) && (d.y < T - d.r || d.y > T + h + d.r)) continue // 그릇 바로 위나 아래, 옆에 붙은 자리만
        const gap = (k) => Math.hypot(Math.max(L - k.x, 0, k.x - L - w), Math.max(T - k.y, 0, k.y - T - h) * 1.15) - k.r, own = gap(d)
        if (own < -d.r * 0.3 || D.some((k) => k !== d && (gap(k) < 0 || (!isPick && gap(k) < own + near)))) continue // 남의 그릇에 더 가까우면 누구 이름인지 헷갈린다
        taken.push([L, T, L + w, T + h]); shown.set(t, { i, dx: L - d.x, dy: T - d.y, s: town.s }); move(t, L, T); t.e.classList.remove('off'); keep.add(t); return true }
      return false }
    put(pick, true) || put(pick, true, 5, true); let left = limit
    for (const o of [...town.info].sort((a, b) => b.f - a.f)) { const p = data.places[o.i]; if (left < 1) break; if (o.i === pick || p.corp || p.open === false || o.f < 0.02) continue; if (put(o.i, false, left === limit ? 1 : 5)) left-- }
    for (const [t] of [...shown]) if (!keep.has(t)) { t.e.classList.add('off'); shown.delete(t) } }
  const hit = (x, y) => { for (const [t, q] of shown) { const r = t.e.getBoundingClientRect(), b = root.getBoundingClientRect(), L = r.left - b.left, T = r.top - b.top; if (x > L - 6 && x < L + r.width + 6 && y > T - 10 && y < T + r.height + 10) return q.i } return -1 }
  return { follow, place, hit, names: () => [...shown.values()].map((q) => q.i), dispose: () => { root.textContent = '' } }
}
