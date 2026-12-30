// 화면의 말 두 벌. 한국어 화면 글은 index.html 에 있고, 영어는 여기서 갈아 끼운다. 셈(engine.js)은 한국어 이름을 열쇠로 쓰므로 이름은 보여 줄 때만 옮긴다
const pad = (n) => String(n).padStart(2, '0'), cap = (s) => s[0].toUpperCase() + s.slice(1), dir = (o, names) => names[Math.round(o.az / 45) % 8]
const has = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0 }, ga = (w) => w + (has(w) ? '이' : '가')
const join = (a) => a.reduce((s, v, i) => (i ? `${s}${i === 1 && a.length === 2 ? (has(a[0]) ? '과' : '와') : ','} ${v}` : v), '')
const and = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`), are = (a) => (a.length > 1 ? 'are' : 'is')

// ---------- 영어 이름 ----------
const MOONS = { 삭: 'new moon', 보름달: 'full moon', 상현달: 'first quarter moon', 하현달: 'last quarter moon', 초승달: 'waxing crescent moon', '차오르는 달': 'waxing gibbous moon', '기우는 달': 'waning gibbous moon', 그믐달: 'waning crescent moon' }
const NAMES = {
  해: 'Sun', '달(삭)': 'New moon', 수성: 'Mercury', 금성: 'Venus', 화성: 'Mars', 목성: 'Jupiter', 토성: 'Saturn',
  시리우스: 'Sirius', 카노푸스: 'Canopus', 아르크투루스: 'Arcturus', '알파 센타우리': 'Alpha Centauri', '베가(직녀성)': 'Vega', 카펠라: 'Capella', 리겔: 'Rigel', 프로키온: 'Procyon', 아케르나르: 'Achernar', 베텔게우스: 'Betelgeuse', 하다르: 'Hadar', '알타이르(견우성)': 'Altair',
  아크룩스: 'Acrux', 알데바란: 'Aldebaran', 스피카: 'Spica', 안타레스: 'Antares', 폴룩스: 'Pollux', 포말하우트: 'Fomalhaut', 미모사: 'Mimosa', 데네브: 'Deneb', 레굴루스: 'Regulus', 카스토르: 'Castor', 북극성: 'Polaris',
}
const CONS = Object.fromEntries('And Andromeda,Ant Antlia,Aps Apus,Aqr Aquarius,Aql Aquila,Ara Ara,Ari Aries,Aur Auriga,Boo Boötes,Cae Caelum,Cam Camelopardalis,Cnc Cancer,CVn Canes Venatici,CMa Canis Major,CMi Canis Minor,Cap Capricornus,Car Carina,Cas Cassiopeia,Cen Centaurus,Cep Cepheus,Cet Cetus,Cha Chamaeleon,Cir Circinus,Col Columba,Com Coma Berenices,CrA Corona Australis,CrB Corona Borealis,Crv Corvus,Crt Crater,Cru Crux,Cyg Cygnus,Del Delphinus,Dor Dorado,Dra Draco,Equ Equuleus,Eri Eridanus,For Fornax,Gem Gemini,Gru Grus,Her Hercules,Hor Horologium,Hya Hydra,Hyi Hydrus,Ind Indus,Lac Lacerta,Leo Leo,LMi Leo Minor,Lep Lepus,Lib Libra,Lup Lupus,Lyn Lynx,Lyr Lyra,Men Mensa,Mic Microscopium,Mon Monoceros,Mus Musca,Nor Norma,Oct Octans,Oph Ophiuchus,Ori Orion,Pav Pavo,Peg Pegasus,Per Perseus,Phe Phoenix,Pic Pictor,Psc Pisces,PsA Piscis Austrinus,Pup Puppis,Pyx Pyxis,Ret Reticulum,Sge Sagitta,Sgr Sagittarius,Sco Scorpius,Scl Sculptor,Sct Scutum,Ser Serpens,Sex Sextans,Tau Taurus,Tel Telescopium,Tri Triangulum,TrA Triangulum Australe,Tuc Tucana,UMa Ursa Major,UMi Ursa Minor,Vel Vela,Vir Virgo,Vol Volans,Vul Vulpecula'.split(',').map((s) => [s.slice(0, 3), s.slice(4)]))
const CITIES = { ulleung: 'Ulleungdo', hongkong: 'Hong Kong', danang: 'Da Nang', hawaii: 'Honolulu', la: 'Los Angeles', newyork: 'New York' }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const koClock = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h < 6 ? '새벽' : h < 12 ? '오전' : h < 13 ? '낮' : h < 18 ? '오후' : h < 21 ? '저녁' : '밤'} ${h % 12 || 12}시${m ? ` ${m}분` : ''}` : `0시${m ? ` ${m}분` : ''}` }
const enClock = (min) => `${Math.floor(min / 60)}:${pad(min % 60)}`

/** facts 의 t 는 뜨고 지는 때, at 은 그때를 시각 글로, high 와 low 는 그날 해 높이의 끝 값, seen 은 맨눈에 보이는 행성 이름, note 는 clockNote */
export const TEXT = {
  ko: {
    clock: koClock,
    date: (d) => { const [y, m, dd] = d.split('-').map(Number); return `${y}년 ${m}월 ${dd}일` },
    name: (n) => n, con: (c) => c.name, city: (k, p) => p[0], month: () => '', caption: (d) => d,
    compass: '북동남서', groups: ['국내', '해외'], play: '재생', stop: '멈춤', light: { day: '낮', dusk: '어스름', night: '밤' },
    side: (o) => (o.alt > 75 ? '머리 위' : `${dir(o, ['북', '북동', '동', '남동', '남', '남서', '서', '북서'])}쪽 하늘`),
    tip: { high: (s, n) => `${s}, 높이 ${n}도`, near: (s) => `${s}, 해와 같은 쪽이라 안 보여요`, bright: (s) => `${s}, 하늘이 밝아서 안 보여요`, behind: (s) => `${s}, 앉은 사람에게 가려졌어요` },
    facts({ t, at, high, low, moon, up, day, seen, min, note }) {
      const out = []
      if (t.sunrise == null && t.sunset == null) out.push(high > 0 ? '이날은 해가 지지 않아요.' : '이날은 해가 뜨지 않아요.')
      else if (t.sunset == null) out.push(`해가 ${at(t.sunrise)}에 뜨고, 이날은 지지 않아요.`)
      else if (t.sunrise == null) out.push(`해가 ${at(t.sunset)}에 지고, 이날은 다시 뜨지 않아요.`)
      else out.push(t.sunrise < t.sunset ? `해가 ${at(t.sunrise)}에 뜨고 ${at(t.sunset)}에 져요.` : `해가 ${at(t.sunset)}에 지고 ${at(t.sunrise)}에 다시 떠요.`)
      if (low > -12 && (t.sunrise != null || t.sunset != null)) out[0] += ' 한밤에도 하늘이 다 어두워지지 않아요.'
      const none = t.moonrise == null && t.moonset == null
      out.push(moon === '삭' ? '삭이라 달이 보이지 않아요. 달이 해와 같은 쪽에 있는 때예요.' : none && !up ? '이날은 달이 뜨지 않아요.' : `${moon}이 ` + (none ? '온종일 떠 있어요.' : t.moonset == null ? `${at(t.moonrise)}에 떠서 자정 넘어서까지 떠 있어요.` : t.moonrise == null ? `${at(t.moonset)}에 지고, 이날은 다시 뜨지 않아요.` : t.moonrise < t.moonset ? `${at(t.moonrise)}에 뜨고 ${at(t.moonset)}에 져요.` : `${at(t.moonset)}에 지고 ${at(t.moonrise)}에 다시 떠요.`))
      if (!day) out.push(seen.length ? `${koClock(min)}에는 ${ga(join(seen))} 맨눈으로 보여요.` : `${koClock(min)}에는 맨눈으로 보이는 행성이 없어요.`)
      if (note) out.push({ '서머타임': '이때는 서머타임이라 시계가 요즘보다 1시간 빨랐어요.', '옛 표준시': '이때는 옛 표준시라 시계가 요즘보다 30분 늦었어요.', '표준시 이전': '이때는 표준시를 정하기 전이라 시계가 요즘보다 32분쯤 늦었어요.', '옛 표준시와 서머타임': '이때는 옛 표준시에 서머타임이 겹쳐 시계가 요즘보다 30분 빨랐어요.' }[note])
      return out
    },
    brief({ moon, up, day, nine, seen }) {
      if (day) return nine ? '낮이라 별은 위치만 옅게 보여 드려요.' : '이날은 밤 9시에도 해가 떠 있어요.'
      return `${!up ? '달은 떠 있지 않아요.' : moon === '삭' ? '삭이라 달이 보이지 않아요.' : `${ga(moon)} 떠 있어요.`}\n${seen.length ? (up && moon !== '삭' ? `${join(seen)}도 보여요.` : `${ga(join(seen))} 보여요.`) : '맨눈으로 보이는 행성은 없어요.'}`
    },
    then: { '서머타임': '서머타임을 쓰던 때예요.', '옛 표준시': '옛 표준시를 쓰던 때예요.', '표준시 이전': '표준시를 정하기 전이에요.', '옛 표준시와 서머타임': '옛 표준시와 서머타임을 쓰던 때예요.' },
    title: (date, clock, city, light) => `${date} ${clock}, ${city}의 ${{ day: '낮 하늘', dusk: '어스름한 하늘', night: '밤하늘' }[light]}`, sentence: (s) => `${s}이에요.`, visible: (a) => `보이는 것: ${a.join(', ')}.`, empty: '이 시각에는 보이는 것이 없어요.',
    bad: { year: '연도는 네 자리 숫자로 적어 주세요.', range: '1900년부터 2100년까지 볼 수 있어요.', month: '월은 1부터 12 사이로 적어 주세요.', day: '일은 1부터 31 사이로 적어 주세요.', none: (y, m, d) => `${y}년 ${m}월에는 ${d}일이 없어요.`, hour: '시는 0부터 23 사이로 적어 주세요. 자정은 0시예요.', minute: '분은 0부터 59 사이로 적어 주세요.' },
    fix: '날짜와 시각을 먼저 고쳐 주세요.', broken: '링크를 읽지 못해 오늘 밤 서울 하늘을 보여 드려요.',
    noShape: '그림을 불러오지 못했어요. 페이지를 새로고침해 주세요.', back: (f) => `${f} 그림을 불러오지 못해 이전 그림으로 돌아왔어요. 잠시 뒤 다시 골라 주세요.`,
    file: (date, form, size) => `그날밤하늘-${date}-${form === 'tray' ? '' : { cup: '찻잔', boat: '조각배', window: '둥근창', frame: '액자', stage: '검은무대' }[form] + '-'}${size}.png`,
    making: '그림을 만들고 있어요.', sent: '그림을 내보냈어요.', closed: '그림을 저장하지 않았어요.', got: '그림을 내려받고 있어요.', hold: '그림을 내려받고 있어요. 받아지지 않으면 아래 그림을 길게 눌러 저장해 주세요.', failed: '그림을 만들지 못했어요. 「그림으로 저장」을 다시 눌러 주세요.',
    copied: '링크를 복사했어요.', copiedText: '링크를 복사했어요. 적은 글도 함께 들어 있어요.', noCopy: '링크를 복사하지 못했어요. 아래 링크를 길게 눌러 복사해 주세요.', app: '그날 밤하늘', noSend: '보내기 창을 열지 못했어요. 「링크 복사」를 눌러 주세요.',
  },
  en: {
    clock: enClock,
    date: (d) => { const [y, m, dd] = d.split('-').map(Number); return `${MONTHS[m - 1]} ${dd}, ${y}` },
    name: (n) => NAMES[n] ?? (MOONS[n] ? cap(MOONS[n]) : n), con: (c) => CONS[c.id] ?? c.id, city: (k) => CITIES[k] ?? cap(k), month: (n) => (MONTHS[n - 1] ?? '').slice(0, 3), caption: (d) => `${d} at`,
    compass: 'NESW', groups: ['Korea', 'Elsewhere'], play: 'Play', stop: 'Pause', light: { day: 'day', dusk: 'twilight', night: 'night' },
    side: (o) => (o.alt > 75 ? 'Overhead' : `In the ${dir(o, ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'])}`),
    tip: { high: (s, n) => `${s}, ${n}° up`, near: (s) => `${s}, too close to the sun to see`, bright: (s) => `${s}, hidden by the bright sky`, behind: (s) => `${s}, behind one of the figures` },
    facts({ t, at, high, low, moon, up, day, seen, min, note }) {
      const out = [], who = `The ${MOONS[moon]}`
      if (t.sunrise == null && t.sunset == null) out.push(high > 0 ? 'The sun does not set on this day.' : 'The sun does not rise on this day.')
      else if (t.sunset == null) out.push(`The sun rises at ${at(t.sunrise)} and does not set on this day.`)
      else if (t.sunrise == null) out.push(`The sun sets at ${at(t.sunset)} and does not rise again on this day.`)
      else out.push(t.sunrise < t.sunset ? `The sun rises at ${at(t.sunrise)} and sets at ${at(t.sunset)}.` : `The sun sets at ${at(t.sunset)} and rises again at ${at(t.sunrise)}.`)
      if (low > -12 && (t.sunrise != null || t.sunset != null)) out[0] += ' The sky never gets fully dark.'
      const none = t.moonrise == null && t.moonset == null
      out.push(moon === '삭' ? 'It is a new moon, so you cannot see it. The moon is on the same side as the sun.' : none && !up ? 'The moon does not rise on this day.' : `${who} ` + (none ? 'is up all day.' : t.moonset == null ? `rises at ${at(t.moonrise)} and stays up past midnight.` : t.moonrise == null ? `sets at ${at(t.moonset)} and does not rise again on this day.` : t.moonrise < t.moonset ? `rises at ${at(t.moonrise)} and sets at ${at(t.moonset)}.` : `sets at ${at(t.moonset)} and rises again at ${at(t.moonrise)}.`))
      if (!day) out.push(seen.length ? `At ${enClock(min)}, ${and(seen)} ${are(seen)} visible to the naked eye.` : `At ${enClock(min)}, no planets are visible to the naked eye.`)
      if (note) out.push({ '서머타임': 'Korea was on daylight saving time, so clocks ran 1 hour ahead of today.', '옛 표준시': 'Korea used an older standard time, so clocks ran 30 minutes behind today.', '표준시 이전': 'Korea had no standard time yet, so clocks ran about 32 minutes behind today.', '옛 표준시와 서머타임': 'Korea used an older standard time plus daylight saving, so clocks ran 30 minutes ahead of today.' }[note])
      return out
    },
    brief({ moon, up, day, nine, seen }) {
      if (day) return nine ? 'It is daytime, so the stars are only faint marks.' : 'The sun is still up at 21:00 on this day.'
      return `${!up ? 'The moon is not up.' : moon === '삭' ? 'It is a new moon, so you cannot see it.' : `A ${MOONS[moon]} is up.`}\n${seen.length ? `${and(seen)} ${are(seen)} ${up && moon !== '삭' ? 'visible too' : 'visible'}.` : 'No planets are visible to the naked eye.'}`
    },
    then: { '서머타임': 'Korea was on daylight saving time.', '옛 표준시': 'Korea used an older standard time.', '표준시 이전': 'Korea had no standard time yet.', '옛 표준시와 서머타임': 'Korea used an older standard time plus daylight saving.' },
    title: (date, clock, city, light) => `${{ day: 'Daytime sky', dusk: 'Twilight sky', night: 'Night sky' }[light]} over ${city}, ${date} at ${clock}`, sentence: (s) => `${s}.`, visible: (a) => `Visible: ${a.join('; ')}.`, empty: 'Nothing is visible at this time.',
    bad: { year: 'Enter the year as four digits.', range: 'You can pick a year from 1900 to 2100.', month: 'Enter a month from 1 to 12.', day: 'Enter a day from 1 to 31.', none: (y, m, d) => `${MONTHS[m - 1]} ${y} has no day ${d}.`, hour: 'Enter an hour from 0 to 23. Midnight is 0.', minute: 'Enter minutes from 0 to 59.' },
    fix: 'Fix the date and time first.', broken: 'That link could not be read, so this is the sky over Seoul tonight.',
    noShape: 'The picture did not load. Refresh the page.', back: (f) => `${f} did not load, so the last picture is back. Try it again in a moment.`,
    file: (date, form, size) => `that-night-${date}-${form === 'tray' ? '' : form + '-'}${size}.png`,
    making: 'Making your picture.', sent: 'Picture sent.', closed: 'The picture was not saved.', got: 'Downloading your picture.', hold: 'Downloading your picture. If it does not arrive, press and hold the picture below to save it.', failed: 'The picture could not be made. Press Save picture again.',
    copied: 'Link copied.', copiedText: 'Link copied. Your line is in it too.', noCopy: 'The link could not be copied. Press and hold the link below to copy it.', app: "That Night's Sky", noSend: 'The share window did not open. Press Copy link instead.',
  },
}

// ---------- 영어 화면 ----------
// [고를 곳, 글] 은 안의 글을, [고를 곳, 글, 속성] 은 속성을 바꾼다. '>' 로 시작하면 첫 글자 마디만 바꾼다(뒤에 붙은 그림과 숫자를 남긴다)
const FAQ = [
  ['Which way is north?', 'The whole sky is drawn in one tray. The center is straight overhead and the edge is the horizon. It is the view from lying on your back, so north is at the top, south at the bottom and east on the left. East and west are swapped compared with a map.'],
  ['Did it really look like this?', 'The sun, moon, planets and stars are placed by calculation. Weather is not included, so it may have been cloudy or raining that night. Stars go down to magnitude 6, the faintest the naked eye can see, so there are more than you would see from a city. The sun, moon and planets are drawn larger than they look so they are easy to find.'],
  ['Who are the two people on the tray?', 'They are imagined, two people watching the sky together. Where they sit has nothing to do with the place you pick. Stars behind them can be hidden.'],
  ['How accurate are the stars?', "The star list is from the year 2000, corrected for the slow turning of the Earth's axis (precession). The small drift of each star is not included. You can pick any year from 1900 to 2100."],
  ['Which time zone is this?', 'Local time in the city you pick. If daylight saving or an older standard time was in use, it follows the clocks of that time.'],
  ['Where is my line stored?', 'The date and your line stay on this device and are not sent to a server. They are part of the link, so anyone you send it to can see them.'],
]
const SUFFIX = { y: '', m: '', d: ',', hh: ':', mm: '' }, LABEL = { y: 'Year', m: 'Month, 1 to 12', d: 'Day', hh: 'Hour, 0 to 23', mm: 'Minute' }
export const PAGE = [
  ['h1', "That Night's Sky"], ['.date', 'Date', 'aria-label'], ['.time', 'Time', 'aria-label'], ['#place', 'Place', 'aria-label'], ['#nine', 'See 21:00 that night'], ['#sky', 'The sky seen from below', 'aria-label'],
  ...Object.entries(SUFFIX).map(([id, s]) => [`label:has(#${id}) > span:last-child`, s]), ...Object.entries(LABEL).map(([id, s]) => ['#' + id, s, 'aria-label']),
  ['#range', 'Time', 'aria-label'], ...[0, 6, 12, 18, 24].map((h, i) => [`.tick b:nth-child(${i + 1})`, `${h}`]), ['#now', 'Now'], ['#now', 'Now, set to the current date and time', 'aria-label'], ['#toKeep', 'Keep it as a picture'],
  ['.hint', 'Tap a star or the moon to see its name.<span> The center is overhead, the edge is the horizon.</span>'],
  ['#facts-h', 'The sky that day'], ['#up-h', 'Visible at this time'], ['#keep-h', 'Keep it as a picture'],
  ['.shape legend', 'Style'], ...['Tray', 'Teacup', 'Boat', 'Window', 'Frame', 'Stage'].map((s, i) => [`.shape label:nth-of-type(${i + 1}) span`, s]),
  ['>.word', 'Your line '], ['#text', 'The day we met', 'placeholder'], ['.small', 'Leave it empty and the date is written large.'],
  ['.make legend', 'Picture size'], ['.make fieldset label:nth-of-type(1) span', 'Phone<small>1080x1920</small>'], ['.make fieldset label:nth-of-type(2) span', 'Instagram<small>1080x1350</small>'],
  ['#save', 'Save picture'], ['#copy', 'Copy link'], ['#send', 'Send'], ['#url', 'Link to this sky', 'aria-label'], ['#shot', 'Your picture. Press and hold to save it.', 'alt'],
  ['#read-h', 'How to read it'], ...FAQ.flatMap(([q, a], i) => [[`>details:nth-child(${i + 1}) summary`, q], [`details:nth-child(${i + 1}) p`, a]]),
  ['.src', 'Sources: stars and constellation lines from <a href="https://github.com/ofrohn/d3-celestial">d3-celestial</a> (Olaf Frohn, BSD-3-Clause), star list from XHIP (Anderson, Francis 2012), sun, moon and planet positions from <a href="https://github.com/cosinekitty/astronomy">Astronomy Engine</a> (Don Cross, MIT).'],
  ['.home', 'Made by <a href="/">BrainChild Studio</a>'],
]
export const META = { title: "That Night's Sky | BrainChild Studio", desc: 'Pick a date and a place to see the sky over it that night. Add a line and keep it as a picture.' }
