// 장 번호, 번호 여섯 개, 높이, 1등 장. 화면(app.js)과 검사(_check)가 이 파일 하나를 같이 쓴다.
(() => {
  const N = 8145060, SHEET_MM = 0.07                       // 45개 중 6개를 고르는 모든 조합, 종이 한 장 두께
  const MUL = 5033927, ADD = 2718281                       // N 과 서로소인 수를 곱하고 더해 순서를 섞는다(위아래 이웃한 종이의 번호가 비슷하지 않게)
  const C = Array.from({ length: 46 }, () => new Array(7).fill(0)); for (let n = 0; n < 46; n++) { C[n][0] = 1; for (let k = 1; k < 7; k++) C[n][k] = n ? C[n - 1][k - 1] + C[n - 1][k] : 0 }

  /** 지금 장 = 지금 위치(장 단위 실수)를 반올림해 0~8,145,059 로 자른 정수 */
  const pick = (pos) => Math.min(N - 1, Math.max(0, Math.round(pos)))
  /** 장 번호(0~8,145,059) → 번호 여섯 개(작은 수부터). 하나씩 맞는다 */
  function numbers(n) { let r = (n * MUL + ADD) % N, c = 45; const out = new Array(6); for (let k = 6; k > 0; k--) { do c--; while (C[c][k] > r); r -= C[c][k]; out[k - 1] = c + 1 } return out }
  /** 번호 여섯 개(순서 상관없음) → 장 번호. numbers 의 정확한 역이다. 곱의 최댓값은 N², 약 6.6e13 이라 정수로 정확하다 */
  const INV = (() => { let a = N, b = MUL, x = 0, y = 1; while (b) { const q = Math.floor(a / b); [a, b, x, y] = [b, a - q * b, y, x - q * y] } return ((x % N) + N) % N })()
  function find(list) { const a = [...list].sort((p, q) => p - q); if (a.length !== 6 || a.some((x, i) => !Number.isInteger(x) || x < 1 || x > 45 || x === a[i - 1])) return -1; const r = a.reduce((s, x, i) => s + C[x - 1][i + 1], 0); return ((r - ADD + N) % N) * INV % N }
  /** 1등 장. 32비트 난수에서 N 의 배수를 넘는 값은 버려 치우침이 없다 */
  function winner(rand = (a) => crypto.getRandomValues(a)) { const top = Math.floor(2 ** 32 / N) * N, a = new Uint32Array(1); do rand(a); while (a[0] >= top); return a[0] % N }
  const metres = (n) => n * SHEET_MM / 1000, sheets = (m) => m * 1000 / SHEET_MM, TOP = metres(N - 1)
  const same = (a, b) => a.filter((x) => b.includes(x)).length
  /** 두 높이를 적을 때 반올림해서 같아 보이면 달라 보일 때까지 자릿수를 늘린다 */
  function label(n, other = n) { let d = 0; if (n !== other) while (d < 5 && metres(n).toFixed(d) === metres(other).toFixed(d)) d++; return metres(n).toFixed(d) + 'm' }
  /** 매주 서로 다른 번호를 perWeek 장씩 살 때 1등까지 걸리는 기간의 평균(년) */
  const wait = (perWeek) => N / perWeek * 7 / 365.2425
  globalThis.Lotto = Object.freeze({ N, SHEET_MM, TOP, pick, numbers, find, winner, metres, sheets, same, label, wait })
})()
