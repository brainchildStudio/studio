// 그날 밤하늘 셈. 화면은 여기 값만 그린다. 브라우저에서는 vendor/astronomy.js 가 window.Astronomy 로 먼저 온다
import { STARS, CONSTELLATIONS } from './data.js'
import { PLACES } from './places.js'
const A = globalThis.Astronomy
const RAD = Math.PI / 180
export const MIN = '1900-01-01', MAX = '2100-12-31'

const vec = ([ra, dec]) => { const c = Math.cos(dec * RAD); return [c * Math.cos(ra * RAD), c * Math.sin(ra * RAD), Math.sin(dec * RAD)] }
const STAR_V = STARS.map(vec), CON_V = CONSTELLATIONS.map((c) => ({ at: vec(c.at), lines: c.lines.map((l) => l.map(vec)) }))

// ---------- 시각 ----------
const fmt = {}
const parts = (ms, tz) => {
  fmt[tz] ??= new Intl.DateTimeFormat('en-US', { timeZone: tz, calendar: 'gregory', numberingSystem: 'latn', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const p = {}; for (const x of fmt[tz].formatToParts(ms)) p[x.type] = x.value; return p
}
const wall = (ms, tz) => { const p = parts(ms, tz); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) }
/** 그 도시의 벽시계 날짜와 분(0~1439) → 순간(ms). 옛 표준시와 서머타임은 브라우저의 시간대 자료를 따른다.
 *  시계를 당겨 없어진 시각은 당긴 뒤의 시각으로, 되돌려 두 번 있는 시각은 먼저 것으로 */
export function toMs(date, min, place) {
  const tz = PLACES[place][3], [y, m, d] = date.split('-').map(Number), want = Date.UTC(y, m - 1, d, 0, min)
  const offs = [want - 864e5, want + 864e5].map((t) => wall(t, tz) - t), hit = offs.map((o) => want - o).filter((t) => wall(t, tz) === want)
  return hit.length ? Math.min(...hit) : want - offs[0]
}
/** 순간 → 그 도시의 { date, min } */
export function toLocal(ms, place) { const p = parts(ms, PLACES[place][3]); return { date: `${p.year.padStart(4, '0')}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute } }
/** 표준시와 다르게 간 시기인지. 1시간 당긴 서머타임(한국 1987~88 등), 30분 늦은 옛 표준시(한국 1954~61 등), 표준시를 정하기 전(1908년 3월까지, 약 32분 늦음)을 알려 준다 */
export function clockNote(ms, place) {
  if (PLACES[place][3] !== 'Asia/Seoul') return null
  const off = Math.round((wall(Math.floor(ms / 1000) * 1000, 'Asia/Seoul') - Math.floor(ms / 1000) * 1000) / 6e4)
  return { 508: '표준시 이전', 600: '서머타임', 510: '옛 표준시', 570: '옛 표준시와 서머타임' }[off] ?? null
}

// ---------- 하늘 ----------
const observer = (place) => new A.Observer(PLACES[place][1], PLACES[place][2], 0)
const time = (ms) => A.MakeTime(new Date(ms))
/** 방위각(북 0, 동 90)과 높이(도) → 위를 올려다본 둥근 하늘. 가운데가 머리 위, 반지름 1이 지평선. 위가 북, 왼쪽이 동 */
export function project(az, alt) { const r = Math.tan((90 - alt) * RAD / 2); return [-r * Math.sin(az * RAD), -r * Math.cos(az * RAD)] }
export const altitude = (x, y) => 90 - 2 * Math.atan(Math.hypot(x, y)) / RAD

const BODIES = [['Mercury', '수성'], ['Venus', '금성'], ['Mars', '화성'], ['Jupiter', '목성'], ['Saturn', '토성']]
function body(id, t, ob) {
  const e = A.Equator(id, t, ob, true, true), h = A.Horizon(t, ob, e.ra, e.dec), [x, y] = project(h.azimuth, h.altitude)
  return { x, y, az: h.azimuth, alt: h.altitude }
}
/** 한 순간의 하늘. 별은 STARS 순서로 xy 를 이어 붙인 배열(지평선 아래도 들어 있음, 반지름 1 밖), 좌표계는 project 와 같다 */
export function sky(ms, place) {
  const t = time(ms), ob = observer(place), R = A.Rotation_EQJ_HOR(t, ob).rot
  // astronomy 의 지평 좌표: x 북, y 서, z 위. 위에서 본 입체 투영에서 x/(1+z), y/(1+z)
  const put = ([a, b, c]) => {
    const n = R[0][0] * a + R[1][0] * b + R[2][0] * c, w = R[0][1] * a + R[1][1] * b + R[2][1] * c, z = R[0][2] * a + R[1][2] * b + R[2][2] * c, k = 1 / Math.max(1e-3, 1 + z)
    return [w * k, -n * k]
  }
  const stars = new Float32Array(STAR_V.length * 2); STAR_V.forEach((v, i) => { const p = put(v); stars[2 * i] = p[0]; stars[2 * i + 1] = p[1] })
  const cons = CON_V.map((c) => ({ at: put(c.at), lines: c.lines.map((l) => l.map(put)) }))
  const planets = BODIES.map(([id, name]) => ({ name, mag: A.Illumination(id, t).mag, ...body(id, t, ob) }))
  const sun = body('Sun', t, ob), il = A.Illumination('Moon', t), phase = A.MoonPhase(t)
  return { stars, cons, planets, sun, moon: { ...body('Moon', t, ob), phase, lit: il.phase_fraction, name: moonName(phase) } }
}
/** 달 이름. 삭과 망은 앞뒤 약 반나절, 반달은 앞뒤 약 하루 */
export function moonName(p) {
  const near = (a, w) => Math.abs((p - a + 540) % 360 - 180) <= w
  if (near(0, 7)) return '삭'
  if (near(180, 7)) return '보름달'
  if (near(90, 12)) return '상현달'
  if (near(270, 12)) return '하현달'
  return p < 90 ? '초승달' : p < 180 ? '차오르는 달' : p < 270 ? '기우는 달' : '그믐달'
}
/** 해 높이로 본 때: day 낮, dusk 어스름(별이 드문드문), night 밤 */
export const light = (sunAlt) => (sunAlt > -0.83 ? 'day' : sunAlt > -12 ? 'dusk' : 'night')
/** 지금 하늘에서 맨눈에 보이는 가장 어두운 등급. 낮에는 별이 없다 */
export const limit = (sunAlt) => (sunAlt > -4 ? -3 : sunAlt < -18 ? 6 : -3 + 9 * ((-4 - sunAlt) / 14) ** .6)

// ---------- 하루 ----------
/** 그날 0시부터 다음 날 0시까지 해와 달이 뜨고 지는 때(ms, 없으면 null). 백야와 극야도 null */
export function day(date, place) {
  const from = toMs(date, 0, place), next = new Date(date + 'T00:00Z'); next.setUTCDate(next.getUTCDate() + 1)
  const to = toMs(next.toISOString().slice(0, 10), 0, place), ob = observer(place), t = time(from), days = (to - from) / 864e5
  const f = (r) => (r && r.date.getTime() < to ? r.date.getTime() : null), rs = (b, d) => f(A.SearchRiseSet(b, ob, d, t, days))
  return { from, to, sunrise: rs('Sun', 1), sunset: rs('Sun', -1), moonrise: rs('Moon', 1), moonset: rs('Moon', -1), dawn: f(A.SearchAltitude('Sun', ob, 1, t, days, -12)), dark: f(A.SearchAltitude('Sun', ob, -1, t, days, -12)) }
}
/** 시간 막대 그림용: 하루를 n 칸으로 나눈 해 높이(도) */
export function sunCurve(date, place, n = 96) { const { from, to } = day(date, place), ob = observer(place); return Array.from({ length: n + 1 }, (_, i) => body('Sun', time(from + (to - from) * i / n), ob).alt) }

// ---------- 링크 ----------
// 날짜와 글은 # 뒤에만 둔다. # 뒤는 서버로 가지 않는다
export const TEXT_MAX = 40
/** 눈에 보이는 글자로 나눈다. 이어 붙인 이모지는 한 글자 */
export const letters = (s) => (globalThis.Intl?.Segmenter ? Array.from(new Intl.Segmenter('ko', { granularity: 'grapheme' }).segment(s), (x) => x.segment) : [...s])
export const cut = (s) => letters(String(s).replace(/\s+/g, ' ').trim()).slice(0, TEXT_MAX).join('')
const real = (s) => /^\d{4}-\d\d-\d\d$/.test(s) && s >= MIN && s <= MAX && !Number.isNaN(+new Date(s + 'T00:00Z')) && new Date(s + 'T00:00Z').toISOString().slice(0, 10) === s
export const validDate = real
export function toHash({ date, min, place, text }) { const t = cut(text ?? ''); return `#${date}/${String(Math.floor(min / 60)).padStart(2, '0')}${String(min % 60).padStart(2, '0')}/${place}${t ? '/' + encodeURIComponent(t) : ''}` }
export function fromHash(h) {
  const [date, hm, place, text = ''] = String(h).replace(/^#/, '').split('/')
  if (!real(date ?? '') || !/^([01]\d|2[0-3])[0-5]\d$/.test(hm ?? '') || !Object.hasOwn(PLACES, place ?? '')) return null
  let t = ''; try { t = cut(decodeURIComponent(text)) } catch {}
  return { date, min: +hm.slice(0, 2) * 60 + +hm.slice(2), place, text: t }
}
