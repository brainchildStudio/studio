// [이름, 위도, 경도, 시간대]. 도시 가운데(시청 근처)를 소수 둘째 자리까지
const K = 'Asia/Seoul'
export const PLACES = {
  seoul: ['서울', 37.57, 126.98, K], incheon: ['인천', 37.46, 126.71, K], suwon: ['수원', 37.26, 127.03, K], chuncheon: ['춘천', 37.88, 127.73, K],
  gangneung: ['강릉', 37.75, 128.88, K], cheongju: ['청주', 36.64, 127.49, K], daejeon: ['대전', 36.35, 127.38, K], sejong: ['세종', 36.48, 127.29, K],
  jeonju: ['전주', 35.82, 127.15, K], gwangju: ['광주', 35.16, 126.85, K], mokpo: ['목포', 34.81, 126.39, K], yeosu: ['여수', 34.76, 127.66, K],
  daegu: ['대구', 35.87, 128.60, K], andong: ['안동', 36.57, 128.73, K], pohang: ['포항', 36.02, 129.34, K], ulsan: ['울산', 35.54, 129.31, K],
  busan: ['부산', 35.18, 129.08, K], changwon: ['창원', 35.23, 128.68, K], jeju: ['제주', 33.50, 126.53, K], ulleung: ['울릉도', 37.48, 130.91, K],
  tokyo: ['도쿄', 35.68, 139.69, 'Asia/Tokyo'], osaka: ['오사카', 34.69, 135.50, 'Asia/Tokyo'], fukuoka: ['후쿠오카', 33.59, 130.40, 'Asia/Tokyo'], sapporo: ['삿포로', 43.06, 141.35, 'Asia/Tokyo'],
  taipei: ['타이베이', 25.03, 121.57, 'Asia/Taipei'], hongkong: ['홍콩', 22.32, 114.17, 'Asia/Hong_Kong'], danang: ['다낭', 16.05, 108.20, 'Asia/Ho_Chi_Minh'], bangkok: ['방콕', 13.76, 100.50, 'Asia/Bangkok'],
  bali: ['발리', -8.65, 115.22, 'Asia/Makassar'], singapore: ['싱가포르', 1.35, 103.82, 'Asia/Singapore'], guam: ['괌', 13.48, 144.75, 'Pacific/Guam'], hawaii: ['호놀룰루', 21.31, -157.86, 'Pacific/Honolulu'],
  sydney: ['시드니', -33.87, 151.21, 'Australia/Sydney'], auckland: ['오클랜드', -36.85, 174.76, 'Pacific/Auckland'],
  la: ['로스앤젤레스', 34.05, -118.24, 'America/Los_Angeles'], newyork: ['뉴욕', 40.71, -74.01, 'America/New_York'], vancouver: ['밴쿠버', 49.28, -123.12, 'America/Vancouver'], toronto: ['토론토', 43.65, -79.38, 'America/Toronto'],
  london: ['런던', 51.51, -0.13, 'Europe/London'], paris: ['파리', 48.86, 2.35, 'Europe/Paris'], rome: ['로마', 41.90, 12.50, 'Europe/Rome'], barcelona: ['바르셀로나', 41.39, 2.17, 'Europe/Madrid'],
  prague: ['프라하', 50.08, 14.44, 'Europe/Prague'], reykjavik: ['레이캬비크', 64.15, -21.94, 'Atlantic/Reykjavik'],
}
export const KOREA = Object.keys(PLACES).filter((k) => PLACES[k][3] === K)
