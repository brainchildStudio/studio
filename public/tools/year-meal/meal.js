// 고른 횟수를 1년 치 개수로 바꾼다. 화면 코드는 여기 숫자만 쓴다.
(() => {
  const DAY = 365, WEEK = 365 / 7, MONTH = 12, won = (n) => n.toLocaleString('ko-KR')
  const FOODS = [
    { id: 'rice', name: '밥', unit: '공기', ask: '밥은 얼마나 먹나요?', every: '하루', avg: 599,
      picks: [['안 먹어요', 0], ['반 공기', .5 * DAY], ['1공기', DAY], ['1공기 반', 1.5 * DAY], ['2공기', 2 * DAY], ['3공기', 3 * DAY]],
      like: (n) => `20kg 쌀 ${half(n * .09 / 20)}포대` },
    { id: 'ramen', name: '라면', unit: '개', ask: '라면은 얼마나 먹나요?', every: '일주일', avg: 79,
      picks: [['안 먹어요', 0], ['1개', WEEK], ['2개', 2 * WEEK], ['3개', 3 * WEEK], ['5개', 5 * WEEK], ['7개', DAY]],
      like: (n) => `5개 묶음 ${won(Math.round(n / 5))}봉지` },
    { id: 'egg', name: '달걀', unit: '알', ask: '달걀은 얼마나 먹나요?', every: '일주일', avg: 308,
      picks: [['안 먹어요', 0], ['2알', 2 * WEEK], ['4알', 4 * WEEK], ['7알', DAY], ['14알', 2 * DAY], ['21알', 3 * DAY]],
      like: (n) => `30알 한 판으로 ${won(Math.round(n / 30))}판` },
    { id: 'chicken', name: '닭', unit: '마리', ask: '치킨과 닭 요리는 얼마나 먹나요?', every: '한 달', avg: 26, per: 2,
      picks: [['안 먹어요', 0], ['1마리', MONTH], ['2마리', 2 * MONTH], ['4마리', 4 * MONTH], ['6마리', 6 * MONTH], ['10마리', 10 * MONTH]],
      like: (n) => `닭다리만 ${won(n * 2)}개` },
    { id: 'coffee', name: '커피', unit: '잔', ask: '커피는 얼마나 마시나요?', every: '하루', avg: 416,
      picks: [['안 마셔요', 0], ['이틀에 1잔', .5 * DAY], ['1잔', DAY], ['2잔', 2 * DAY], ['3잔', 3 * DAY]],
      like: (n) => `1.5L 페트병 ${won(Math.round(n * .355 / 1.5))}병` },
  ]
  function half(x) { const r = Math.round(x * 2) / 2; return r < .5 ? '반' : won(r) }
  for (const f of FOODS) f.picks = f.picks.map(([label, n]) => ({ label, n: Math.round(n) }))
  // 평균과 견준 말. 10% 안쪽이면 비슷하다고 본다
  const versus = (n, { avg, unit, id }) => { if (!n) return id === 'coffee' ? '안 마심' : '안 먹음'; const r = n / avg; return Math.abs(r - 1) <= .1 ? '평균과 비슷' : r >= 2 ? `평균의 ${won(Math.round(r * 10) / 10)}배` : `평균보다 ${won(Math.abs(n - avg))}${unit} ${r > 1 ? '많음' : '적음'}` }
  const NOTE = ['평균은 한국인 한 사람이 1년에 먹은 양이에요. 밥 2025년 쌀 53.9kg(국가데이터처), 라면 2024년 79개(세계인스턴트라면협회), 달걀 2025년 15.4kg(한국농촌경제연구원), 닭 2023년 26마리(한국농촌경제연구원 통계로 낸 보도 추정치), 커피 2024년 416잔(유로모니터, 언론 보도).',
    '밥 한 공기는 쌀 90g, 달걀 한 알은 50g, 커피 한 잔은 355mL로 계산했어요. 닭은 한 마리를 닭다리 두 개로 그렸어요. 음식은 실제 크기에 맞췄고, 옆에 둔 급식판과 실내화가 보통 크기예요.']
  // 칸 자리(가운데 x, z, 반폭, 반깊이 m)와 깊이. sim/pile.mjs 의 ROOM, DEEP 과 같아야 한다
  const ROOM = { ramen: [-1.16, -.82, .5, .5], egg: [0, -.82, .5, .5], chicken: [1.16, -.82, .5, .5], rice: [-.87, .66, .79, .84], coffee: [.87, .66, .79, .84] }, DEEP = .28
  globalThis.Meal = { FOODS, ROOM, DEEP, versus, NOTE, won }
})()
