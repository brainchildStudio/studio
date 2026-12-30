// 나라 이름과 조사. 자료는 ISO 세 글자를 쓰고, 이름은 브라우저가 아는 한국어 이름을 미리 뽑아 data.js 에 적어 둔다
export const ISO2 = Object.fromEntries('USA US IND IN BRA BR FRA FR KOR KR DEU DE JPN JP GBR GB IDN ID CAN CA AUS AU ESP ES ITA IT MEX MX COL CO VNM VN ARG AR PAK PK NLD NL TUR TR PHL PH PER PE THA TH SAU SA POL PL CHE CH CHL CL ARE AE EGY EG TWN TW NGA NG SGP SG BEL BE ZAF ZA MYS MY PRT PT UKR UA ISR IL MAR MA SWE SE AUT AT BGD BD NZL NZ ROU RO UZB UZ CZE CZ ECU EC KAZ KZ NOR NO DNK DK DZA DZ KEN KE IRL IE GRC GR TUN TN FIN FI HUN HU LKA LK AZE AZ IRQ IQ CRI CR GHA GH CIV CI DOM DO SVK SK CMR CM BGR BG BOL BO SRB RS GTM GT LBN LB URY UY LTU LT NPL NP HRV HR JOR JO GEO GE PAN PA QAT QA SEN SN OMN OM PRY PY KWT KW BEN BJ PRI PR EST EE UGA UG SLV SV CYP CY LVA LV SVN SI ZWE ZW MDG MG MNG MN HND HN LUX LU TZA TZ MOZ MZ ZMB ZM ARM AM KHM KH MDA MD KGZ KG BHR BH BFA BF AGO AO MUS MU RWA RW PSE PS ALB AL JAM JM MLT MT ISL IS MKD MK BIH BA TGO TG NAM NA HTI HT'.split(' ').reduce((a, v, i, l) => (i % 2 || a.push([v, l[i + 1]]), a), []))
export const SHORT = { 오스트레일리아: '호주', 대한민국: '한국' }

const tail = (w) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 ? c % 28 : 0 }
export const wa = (w) => w + (tail(w) ? '과' : '와')
export const eun = (w) => w + (tail(w) ? '은' : '는')
