// 은색 스테인리스 식판과 짙은 블루 상. 상 색(table)은 app.css 의 --table, index.html 의 theme-color 와 같은 값이어야 한다(_check/look.mjs 가 본다). 색과 빛의 값은 확정한 정지 화면(stills/look.js 의 steel)에서 가져왔다
import { Color } from './vendor/three.js'
const lin = (h) => { const c = new Color(h); return [c.r, c.g, c.b] }
export const PAL = { table: '#1c3f8f', sheet: '#a4a8aa', block: '#a7abad', desk: '#84898c', tray: '#aeb2b4', well: '#7b8084', hall: '#f1f7fc', lawn: '#4f9a3c', water: '#3b8fae', red: '#c9280f' }
export const PRESS = 6.5 // 칸을 눌러 찍은 깊이(m)
export const LO = [0.09, 0.09, 0.1], HI = [0.6, 0.625, 0.65]
export const SUN = ['#fff3e0', 2.7], SKY = ['#ffffff', '#b9b4ac', 0.75], FILL = ['#fff2e0', '#f6f9ff', 0.27]
/** 상호에 음식이 적힌 곳만 그 음식을 담는다. 이름은 data.json 의 name 그대로. 메뉴를 아는 곳이라도 상호에 없으면 넣지 않는다 */
export const NAMED = {
  곰국시집: 'noodle',
  '오한수 우육면가': 'beefnoodle',
  '시청역 봉평막국수': 'cold', 남포면옥: 'cold',
  무교동낙지: 'seafood', 오징어풍경: 'seafood',
  '바른고기정육점 광화문 SFC점': 'meat', '전설의 우대갈비': 'meat', '이스트빌리지 일도씨닭갈비': 'meat', 오리마당: 'meat',
  '완백부대찌개삼겹살 시청역씨티스퀘어점': 'stew',
  행복전집: 'jeon',
}
/** 나머지는 업종마다 음식 하나 */
export const DISH = { 한식: 'bibim', 일식: 'sashimi', 중식: 'jajang', '양식·외국식': 'pasta', 숯불구이: 'meat', 기타: 'rice' }
/** 음식마다 둘레 쇠에 번지는 색 */
export const GLOW = Object.fromEntries(Object.entries({ bibim: '#eab02e', sashimi: '#e8705c', jajang: '#6b4632', pasta: '#e2a03a', meat: '#a5532a', rice: '#f2ead8', noodle: '#ead9ac', beefnoodle: '#b0622c', cold: '#c9b68c', seafood: '#d2452a', stew: '#d63c1e', jeon: '#e6a92f' }).map(([k, v]) => [k, lin(v)]))
