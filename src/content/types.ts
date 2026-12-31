/* 내용 모델. 작업 하나 = works/<slug>.ts 한 파일 + public/works/<slug>/ 화면 */
export type Lang = 'en' | 'ko';
export type L = { en: string; ko: string };
/* past 는 새로 고치지 않고 예전 판만 열어 두는 지난 작업. 안내 글은 home.ts 의 PAST_NOTE */
export type Status = 'live' | 'building' | 'private' | 'past';

export type Block =
  | { t: 'shot'; src: string; w: number; h: number; alt: L }
  | { t: 'copy'; label: L; text: L; mono?: boolean }
  /* embed: false 면 그 앱이 다른 사이트 안에 넣는 것을 막은 것. 캡처와 새 탭 열기로 보여 준다 */
  | { t: 'live'; url: string; poster: string; w: number; h: number; embed?: boolean }
  | { t: 'rules'; label: L; items: [string, L][] }
  | { t: 'flow'; at: number; out: L }
  | { t: 'status'; kind: Status; text: L };

export interface Step {
  tab: L;
  title: L;
  body: L;
  chips?: L[];
  note?: L;
  blocks: Block[];
}

/* 작업 소개의 기능 한 줄 */
export interface Feature {
  title: L;
  body: L;
}

/* 작업 상세의 자주 묻는 질문 하나. 답의 사실은 about, fit, links, features 와 그 레포 README 에서만 */
export interface Faq {
  q: L;
  a: L;
}

export interface LogEntry {
  d: string;
  en: string;
  ko: string;
  img?: string;
}

export interface WorkMeta {
  icon: string;
  iconDark?: string; // 어두운 테마에서 바꿔 쓰는 아이콘
  og: string;
  fav32: string;
  fav16?: string;
  fav32svg?: string;
  fav16svg?: string;
  touch?: string;
}

/* 작업 상세에서만 쓰는 덧붙임 */
export interface WorkDetail {
  phoneFrame?: boolean;
  trySub?: L;
  jump?: L;
  tryK?: L;
  tryH?: L;
  shots?: string[];
  shotAlt?: Record<string, L>;
}

/* 형태와 필요한 것. 홈 타일 칩 한 줄과 문서 호환표가 같이 읽는다 */
export interface Fit {
  /* 웹 앱, CLI, 로컬 앱, 구독 피드, 웹 가이드 등. 앞이 주 형태 */
  form: L[];
  /* 바로 쓰는 데 필요한 것 */
  need: L;
  /* 덧붙은 기능(AI 등)에만 필요한 것 */
  extra?: L;
}

/* 작업 상세 맨 위의 바로 써 보기: 복사 한 줄(여러 줄이면 줄바꿈)과 에이전트에게 붙여 넣을 요청문 */
export interface Quick {
  line: string;
  ask: L;
}

/* 폰 상세의 첫 그림 하나. 이름과 크기, 대체 글은 같은 그림을 쓰는 단계에서 온다 */
export interface PhoneShot {
  src: string;
  /* 원본 그림에서 보일 자리: 왼쪽 x, 위 y, 폭 (px). 높이는 폭의 11/13 */
  crop: [x: number, y: number, w: number];
  cap: L;
  /* 단계 이름 대신 쓸 이름 */
  h?: L;
  alt?: L;
}

export interface Work {
  /* id 는 작업 색(data-w)과 주소의 ?w= 에 쓰는 짧은 이름, slug 는 /works/<slug> */
  id: string;
  slug: string;
  no: string;
  status: Status;
  name: L;
  short: L;
  line: L;
  /* 작업 상세 첫머리 소개 문단. 무엇이고 누구를 위한 것이며 어떻게 도는지 */
  about: L[];
  /* 기능 3~6개 */
  features: Feature[];
  color: { w: string; on: string };
  meta: WorkMeta;
  fit: Fit;
  links: { label: L; url: string; urlKo?: string; main?: boolean }[];
  linkNote?: L;
  detail: WorkDetail;
  /* flow 블록이 그리는 실행 순서 (화면 없는 도구) */
  flow?: { name: L; sub: L }[];
  /* 좁은 화면에서 키운 캡처의 처음 가로 위치 (0 왼쪽, 1 오른쪽) */
  focus?: Record<string, number>;
  /* 폰 상세 맨 위에서 옆으로 넘겨 보는 그림. 가장 중요한 화면이 맨 앞 */
  phone: PhoneShot[];
  quick: Quick;
  /* 쓰기 전에 걱정되는 것(비용, 필요한 것, 데이터, 닫힐 때, 코드)에 미리 답하는 4~6개. 없으면 구역이 안 보인다 */
  faq?: Faq[];
  steps: Step[];
  log: LogEntry[];
}

/* 첫 화면 묶음에 들어가는 가벼운 항목. works/<slug>.meta.ts 에 두고 works/<slug>.ts 가 이어 받는다 */
export type WorkLite = Pick<Work, 'id' | 'slug' | 'no' | 'status' | 'name' | 'short' | 'line' | 'color' | 'meta' | 'fit'>;

export interface Tool {
  id: string;
  status: 'live' | 'soon';
  href?: string;
  name: L;
  line: L;
  cta?: L;
  /* 32x32 viewBox 안쪽 SVG */
  icon: string;
}

/* 샘플에 이르기까지의 한 장면. ask 는 그때 부탁한 말, 없으면 line */
export interface SampleStep {
  href: string;
  src: string;
  name: L;
  ask?: L;
  line?: L;
  alt: L;
}

export interface Sample {
  id: string;
  href: string;
  name: L;
  line: L;
  /* 가상의 가게라는 표시 같은 작은 글 */
  note?: L;
  ask?: L;
  /* src 2400폭, small 1280폭, phone 은 휴대폰 화면(780폭) */
  shot: { src: string; small: string; phone: string; alt: L };
  /* 만든 과정을 담은 영상 주소. 없으면 아무것도 보이지 않는다 */
  video?: string;
  path?: { line: L; steps: SampleStep[] };
}

export interface LogRow extends LogEntry {
  w: string;
  /* 로그 화면의 줄 자리(#id)와 RSS 항목 주소. 날짜-작업-그날 그 작업 안 순번 */
  id: string;
}
