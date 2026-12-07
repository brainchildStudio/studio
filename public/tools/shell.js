/* 작은 도구 세 화면이 함께 쓰는 틀: 상단 바를 그리고, 사이트와 같은 저장값으로 언어와 테마를 맞춘다.
   <body> 맨 앞에서 바로 실행해 첫 칠 전에 테마가 정해진다.
   언어: 주소 ?lang > localStorage studio-lang > 영어. 테마: 주소 ?theme > localStorage studio.tokens.1 의 theme > 어두움 */
(function () {
  var d = document.documentElement;
  var q = new URLSearchParams(location.search);
  var LANG_KEY = 'studio-lang', TOKENS_KEY = 'studio.tokens.1', SITE = 'https://www.brainchild.studio';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 저장이 막혀도 화면은 바뀐다 */ } }
  function dials() { try { return JSON.parse(get(TOKENS_KEY) || '{}') || {}; } catch (e) { return {}; } }

  var ql = q.get('lang');
  var lang = ql === 'ko' || ql === 'en' ? ql : get(LANG_KEY) === 'ko' ? 'ko' : 'en';
  var qt = q.get('theme');
  var theme = qt === 'light' || qt === 'dark' ? qt : dials().theme === 'light' ? 'light' : 'dark';

  var T = {
    en: { skip: 'Skip to content', works: 'Works', log: 'Log', docs: 'Docs', about: 'About', menu: 'Menu', theme: 'Switch theme', lang: 'Language' },
    ko: { skip: '본문 바로가기', works: '작업', log: '로그', docs: 'Docs', about: '소개', menu: '메뉴', theme: '테마 바꾸기', lang: '언어' }
  };
  var PAGES = [['works', '/#works'], ['log', '/log'], ['docs', '/docs'], ['about', '/about']];
  function links() {
    return PAGES.map(function (p) { return '<a href="' + p[1] + '" data-sh="' + p[0] + '"></a>'; }).join('');
  }
  var html =
    '<a class="skip" href="#main" data-sh="skip"></a>' +
    '<header class="top"><div class="top-bar">' +
    '<a class="logo" href="/" aria-label="BrainChild Studio"><i aria-hidden="true"><b data-w="kiln"></b><b data-w="harness"></b><b data-w="ttm"></b><b data-w="pinch"></b><b data-w="radar"></b><b data-w="wedge"></b><b data-w="livery"></b></i>BrainChild <span>Studio</span></a>' +
    '<nav class="nav" aria-label="Main">' + links() + '</nav>' +
    '<div class="gn-r">' +
    '<div class="lang" role="group" data-sh-label="lang"><button type="button" data-lang="en">EN</button><button type="button" data-lang="ko">KO</button></div>' +
    '<button type="button" class="th-btn" data-sh-label="theme"><svg class="th-moon" viewBox="0 0 20 20" aria-hidden="true"><path d="M16.5 11.5A7 7 0 0 1 8.5 3.5a7 7 0 1 0 8 8z"/></svg><svg class="th-sun" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.6"/><path d="M10 2v1.8M10 16.2V18M2 10h1.8M16.2 10H18M4.3 4.3l1.3 1.3M14.4 14.4l1.3 1.3M4.3 15.7l1.3-1.3M14.4 5.6l1.3-1.3"/></svg></button>' +
    '<button type="button" class="gn-burger" aria-expanded="false" aria-controls="gn-menu" data-sh-label="menu"></button>' +
    '</div>' +
    '<div class="gn-menu" id="gn-menu"><nav class="gn-pages" aria-label="Pages">' + links() + '</nav></div>' +
    '</div></header>';
  document.currentScript.insertAdjacentHTML('beforebegin', html);

  var top = document.querySelector('.top');
  var burger = top.querySelector('.gn-burger');

  function meta(sel, attr, val) { var el = document.head.querySelector(sel); if (el && val) el.setAttribute(attr, val); }
  function applyTheme(t, save) {
    theme = t;
    d.dataset.theme = t;
    d.style.colorScheme = t;
    meta('meta[name="theme-color"]', 'content', t === 'light' ? '#ffffff' : '#0a0b0e');
    top.querySelector('.th-btn').setAttribute('aria-pressed', String(t === 'light'));
    if (!save) return;
    var x = dials(); x.theme = t; put(TOKENS_KEY, JSON.stringify(x));
    if (q.has('theme')) { var u = new URL(location.href); u.searchParams.delete('theme'); history.replaceState(null, '', u); }
  }
  /* 화면 글자: data-en / data-ko 를 가진 요소와 틀 자체의 라벨. 제목과 설명, canonical 도 언어를 따른다 */
  function applyLang(l, save) {
    lang = l;
    d.lang = l;
    var s = T[l];
    document.querySelectorAll('[data-sh]').forEach(function (el) { el.textContent = s[el.getAttribute('data-sh')]; });
    document.querySelectorAll('[data-sh-label]').forEach(function (el) { el.setAttribute('aria-label', s[el.getAttribute('data-sh-label')]); });
    /* Stamp 와 Tone 은 본문 글자를 자기 스크립트가 바꾼다(data-i18n="own"). 틀은 그 밖의 화면만 맡는다 */
    if (d.getAttribute('data-i18n') !== 'own') document.querySelectorAll('[data-en]').forEach(function (el) { el.innerHTML = el.getAttribute('data-' + l); });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
    var title = d.getAttribute('data-title-' + l), desc = d.getAttribute('data-desc-' + l);
    if (title) document.title = title;
    var url = SITE + location.pathname + (l === 'ko' ? '?lang=ko' : '');
    meta('meta[name="description"]', 'content', desc);
    meta('meta[property="og:title"]', 'content', title);
    meta('meta[property="og:description"]', 'content', desc);
    meta('meta[property="og:url"]', 'content', url);
    meta('meta[name="twitter:title"]', 'content', title);
    meta('meta[name="twitter:description"]', 'content', desc);
    meta('link[rel="canonical"]', 'href', url);
    if (!save) return;
    put(LANG_KEY, l);
    var u = new URL(location.href);
    if (l === 'ko') u.searchParams.set('lang', 'ko'); else u.searchParams.delete('lang');
    history.replaceState(null, '', u);
  }
  function setOpen(v) { top.classList.toggle('is-open', v); burger.setAttribute('aria-expanded', String(v)); }

  window.STUDIO = {
    get lang() { return lang; },
    get theme() { return theme; },
    title: function (l) { return d.getAttribute('data-title-' + (l || lang)) || document.title; }
  };
  applyTheme(theme, false);
  applyLang(lang, false);

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-lang],.th-btn,.gn-burger,.skip') : null;
    if (!el) { if (top.classList.contains('is-open') && !top.contains(e.target)) setOpen(false); return; }
    if (el.hasAttribute('data-lang')) applyLang(el.getAttribute('data-lang'), true);
    else if (el.classList.contains('th-btn')) applyTheme(theme === 'light' ? 'dark' : 'light', true);
    else if (el.classList.contains('gn-burger')) setOpen(!top.classList.contains('is-open'));
    else {
      e.preventDefault();
      var main = document.querySelector('main');
      if (main) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); main.scrollIntoView(); }
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && top.classList.contains('is-open')) { setOpen(false); burger.focus(); }
  });
  var onScroll = function () { top.classList.toggle('is-float', window.scrollY > 16); };
  window.addEventListener('scroll', onScroll, { passive: true });
  /* 본문은 이 스크립트 뒤에 그려진다. 본문 글자는 다 읽힌 뒤 한 번 더 맞춘다 */
  document.addEventListener('DOMContentLoaded', function () { applyLang(lang, false); onScroll(); });
})();
