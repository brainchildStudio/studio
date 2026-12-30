/* 공방 카드의 글을 사이트 내용(content/works)과 언어 설정에서 모은다.
   카드 본문은 작업의 short 를 그대로 쓰고, 열기·자세히는 그 작업의 실제 링크다. three 는 끌어오지 않는다 */
import { WORKS, workBySlug, workPath } from '../content/index.ts';
import type { Lang } from '../content/types.ts';
import { outHref, withLang } from '../lib/lang.ts';
import { PAST, PAST_NOTE } from '../content/home.ts';
import { APPS, MENCHI_WALK, SHELF_APPS, SLAB, SUBWAY24, THAT_NIGHT, type App } from '../content/apps.ts';
import { AT, CHAR_NAMES, DOOR, FETTLE_LEAD, RACK, SHELF, SPOT_NAMES } from './copy.ts';
import { SPOTS } from './data.ts';

/* 선반·목록 카드의 한 줄 */
export interface ShelfRow {
  id: string; // 선반: 작업 slug (옛 해시 #kiln 등이 이 줄을 강조한다). 앱 선반: 앱 id
  name: string;
  state: string; // 줄 제목 (앱은 비움)
  note: string;
  icon?: string;
  iconDark?: string;
  open?: string;
  detail?: string;
}

export interface SpotText {
  id: string;
  place: string;
  tab: string;
  rail: string; // 데스크톱 레일 이름
  name: string;
  nameEn: string; // 카드 제목용. 한국어에서도 작업명은 영문 하나
  short: string;
  color: string;
  icon?: string; // 작업 로고 아이콘
  iconDark?: string; // 어두운 테마용
  open?: string; // 서비스 주소 (새 탭)
  detail?: string; // 사이트 안 /works/:slug (SPA 이동)
  copy?: string; // 설치 한 줄 (Fettle 만)
  lead?: string; // 카드 맨 위 한 줄 (Fettle, 멘치 산책)
  title?: string; // 선반 카드 제목
  rows?: ShelfRow[]; // 선반 카드의 세 줄, 앱 선반 카드의 네 줄, 지하철 카드 아래 지하철 24시
}

export interface Content {
  lang: Lang;
  ui: Record<keyof typeof AT, string>;
  spots: SpotText[];
  chars: Record<string, string>;
  appList: ShelfRow[]; // 2층을 못 받았을 때 대신 보여 주는 목록
}

export const GITHUB = 'https://github.com/brainchildStudio';

export function buildContent(lang: Lang): Content {
  const ui = Object.fromEntries(Object.entries(AT).map(([k, v]) => [k, v[lang]])) as Content['ui'];
  const appUrl = (a: App) => (lang === 'ko' && a.urlKo) || a.url;
  const appRow = (a: App): ShelfRow => ({ id: a.id, name: a.name[lang], state: '', note: a.note[lang], icon: a.icon, open: appUrl(a) });
  const spots = SPOTS.map<SpotText>((s) => {
    const n = SPOT_NAMES[s.id];
    const base = { id: s.id, place: n.place[lang], tab: n.tab[lang], rail: (n.rail ?? n.place)[lang], name: '', nameEn: '', short: '', color: '' };
    if (s.id === 'overview') return { ...base, short: DOOR.studioSub[lang] };
    if (s.id === 'upstairs') return { ...base, title: ui.upTitle, short: ui.upDesc };
    if (s.kind === 'end') return base;
    if (s.kind === 'shelf') {
      const rows = PAST.map<ShelfRow>((id) => {
        const w = workBySlug(id);
        if (!w) throw new Error('지난 작업 선반 줄에 맞는 작업이 없다: ' + id);
        const link = w.links.find((l) => l.main) ?? w.links[0];
        return {
          id,
          name: w.name.en,
          state: PAST_NOTE[id].state[lang],
          note: PAST_NOTE[id].note[lang],
          icon: w.meta.icon,
          iconDark: w.meta.iconDark,
          open: link ? outHref(link, lang) : undefined,
          detail: withLang(workPath(w), lang)
        };
      });
      return { ...base, title: SHELF.title[lang], short: SHELF.desc[lang], rows };
    }
    if (s.kind === 'rack') return { ...base, title: RACK.title[lang], short: RACK.desc[lang], rows: SHELF_APPS.map(appRow) };
    if (s.id === MENCHI_WALK.id) {
      const m = MENCHI_WALK;
      return { ...base, name: m.name[lang], nameEn: m.name[lang], short: m.note[lang], lead: m.team[lang], color: m.color, icon: m.icon, open: m.url };
    }
    if (s.kind === 'app') {
      const a = [...APPS, SLAB, THAT_NIGHT].find((x) => x.id === s.id);
      if (!a) throw new Error('2층 자리에 맞는 앱이 없다: ' + s.id);
      return { ...base, name: a.name[lang], nameEn: a.name[lang], short: a.note[lang], color: a.color, icon: a.icon, open: appUrl(a), rows: a.id === 'subway' ? [appRow(SUBWAY24)] : undefined };
    }
    const w = workBySlug(s.id);
    if (!w) throw new Error('공방 자리에 맞는 작업이 없다: ' + s.id);
    const link = w.links.find((l) => l.main) ?? w.links[0];
    return {
      ...base,
      name: w.name[lang],
      nameEn: w.name.en,
      short: w.short[lang],
      color: w.color.w,
      icon: w.meta.icon,
      iconDark: w.meta.iconDark,
      open: link ? outHref(link, lang) : undefined,
      detail: withLang(workPath(w), lang),
      copy: w.slug === 'fettle' ? w.quick.ask[lang] : undefined,
      lead: w.slug === 'fettle' ? FETTLE_LEAD[lang] : undefined
    };
  });
  const chars = Object.fromEntries(Object.entries(CHAR_NAMES).map(([id, l]) => [id, l[lang]]));
  const m = MENCHI_WALK;
  const appList = [{ id: m.id, name: m.name[lang], state: m.team[lang], note: m.note[lang], icon: m.icon, open: m.url }, ...[...APPS, SLAB, THAT_NIGHT, SUBWAY24].map(appRow)];
  return { lang, ui, spots, chars, appList };
}

/* 자리와 작업이 어긋나면 빌드 전에 알아챈다 (tests) */
export const SPOT_WORK_SLUGS = SPOTS.filter((s) => s.kind === 'work').map((s) => s.id);
export const WORK_SLUGS = WORKS.map((w) => w.slug);
