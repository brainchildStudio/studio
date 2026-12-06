/* Tone: engine (analyze, applyFixes) + browser UI.
   Engine is plain functions so tests.js can run it in node. UI starts only when a document exists. */
(function (root) {
  'use strict';
  var R = (typeof module !== 'undefined' && module.exports) ? require('./rules.js') : root.TONE_RULES;
  var RULES = R.RULES;

  var CLASS_LABEL = {
    en: { haeyo: 'polite (해요)', hapsyo: 'formal (합니다)', handa: 'plain (한다)', nf: 'noun form' },
    ko: { haeyo: '해요체', hapsyo: '합니다체', handa: '한다체', nf: '명사형' }
  };

  /* ---------- engine ---------- */
  function analyze(text, kind, off) {
    off = off || {};
    var raw = String(text).replace(/\r\n?/g, '\n').split('\n');
    var lines = [], gid = 0, groups = {};
    raw.forEach(function (ln, i) {
      if (!ln.trim()) { gid++; lines.push({ i: i, text: ln, blank: true, group: -1, hits: [] }); return; }
      var hits = [];
      RULES.forEach(function (r) {
        if (off[r.id] || r.scope === 'set' || r.kinds.indexOf(kind) < 0) return;
        r.find(ln, kind).forEach(function (h) {
          hits.push({ rule: r.id, sev: r.sev, s: h.s, e: h.e, rep: h.rep, why: h.why || null });
        });
      });
      lines.push({ i: i, text: ln, blank: false, group: gid, hits: hits });
      (groups[gid] = groups[gid] || { lines: [], counts: {}, major: null, mixed: false }).lines.push(lines.length - 1);
    });

    /* block-level: mixed endings */
    var mix = RULES.filter(function (r) { return r.id === 'ending-mix'; })[0];
    if (mix && !off[mix.id] && mix.kinds.indexOf(kind) >= 0) {
      Object.keys(groups).forEach(function (g) {
        var G = groups[g], marks = [];
        G.lines.forEach(function (li) {
          R.sentences(lines[li].text).forEach(function (s) {
            var c = R.classify(s.text);
            if (!c) return;
            G.counts[c] = (G.counts[c] || 0) + 1;
            var sp = R.endSpan(s);
            marks.push({ li: li, c: c, s: sp.s, e: sp.e });
          });
        });
        var keys = Object.keys(G.counts);
        if (keys.length < 2) return;
        keys.sort(function (a, b) { return G.counts[b] - G.counts[a]; });
        G.major = keys[0]; G.mixed = true;
        marks.forEach(function (m) {
          lines[m.li].hits.push({ rule: 'ending-mix', sev: mix.sev, s: m.s, e: m.e, rep: null, endClass: m.c, why: null });
        });
      });
    }

    /* order, then choose which fixes can apply together (no overlap) */
    var issues = 0, fixable = 0;
    lines.forEach(function (L) {
      L.hits.sort(function (a, b) { return a.s - b.s || (b.e - b.s) - (a.e - a.s); });
      var end = -1;
      L.hits.forEach(function (h) {
        h.applied = false;
        if (h.rep !== null && h.rep !== undefined && h.s >= end && L.text.slice(h.s, h.e) !== h.rep) { h.applied = true; end = h.e; fixable++; }
        issues++;
      });
    });
    return { lines: lines, groups: groups, issues: issues, fixable: fixable };
  }

  function fixLine(L) {
    var s = L.text;
    L.hits.filter(function (h) { return h.applied; }).sort(function (a, b) { return b.s - a.s; })
      .forEach(function (h) { s = s.slice(0, h.s) + h.rep + s.slice(h.e); });
    return s;
  }
  function applyFixes(res) {
    return res.lines.map(function (L) { return L.blank ? L.text : fixLine(L); }).join('\n');
  }

  var api = { analyze: analyze, applyFixes: applyFixes, fixLine: fixLine, CLASS_LABEL: CLASS_LABEL };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.TONE = api;
  if (typeof document === 'undefined') return;

  /* ---------- UI ---------- */
  var SAMPLES = {
    button: '저장하세요\n링크 복사\n다운로드 하기\n시작하기!\n확인해 주세요\n좋아요\n아니요\n나중에 보기\n설정 해제',
    info: '이메일을 통해 인증 번호를 보내 드려요.\n저장한 기록은 언제든 볼수있어요.\n혁신적인 기능으로 더 편하게 쓸 수 있습니다!!\n\n업로드하는 것이 가능합니다.\n파일은 3 개까지 올릴 수 있어요...\n확인하시기 바랍니다.\n\n알림은 설정에서 끌 수 있어요.\n되돌릴 수 없어요.',
    error: '잘못 입력하셨습니다.\n오류가 발생했습니다\n\n네트워크 문제로 인해 저장하지 못했어요!\n연결을 확인한 뒤 다시 시도해 주세요.'
  };

  var S = {
    en: {
      eyebrow: '/ Small tool',
      h1: '<em>Korean UI copy,</em><br>checked line by line.',
      lead: 'Paste copy, one line each. Rules run in this browser only. No key, nothing is sent.',
      kind: 'Copy type', k_button: 'Button / label', k_info: 'Sentence', k_error: 'Error',
      kn_button: 'Noun form expected.', kn_info: 'One ending per block.', kn_error: 'Cause and next step, no blame.',
      input: 'Copy', ph: 'One line, one copy. A blank line starts a new block.',
      sample: 'Load sample', clear: 'Clear',
      results: 'Results', summary: '{n} issues in {m} lines', none: 'Nothing flagged', empty: 'Paste copy on the left',
      apply: 'Apply all fixes and copy', fixes: '{n} fixes', copied: 'Copied', undo: 'Undo', applied: 'Applied',
      rules: 'Rules {on}/{all}', rulesH: 'Rules', rulesSub: 'Switch off what does not fit your copy. Saved in this browser.', close: 'Close',
      off: 'Turn off this rule', offBadge: '{n} off', on: 'On',
      fix: 'Fix', nofix: 'No automatic fix', remove: '(remove)', ok: 'OK', bad: 'Bad', good: 'Good',
      mixBlock: 'Mixed endings in this block', mixHere: 'Ending here: {c}. Block: {all}. Most used: {m}.',
      foot1: 'Static checks can miss or misflag. The final call is yours.', foot2: 'All rules, with examples: rules.md',
      line: 'Line'
    },
    ko: {
      eyebrow: '/ 작은 도구',
      h1: '<em>한국어 화면 문구,</em><br>줄마다 검사',
      lead: '문구를 한 줄에 하나씩 붙여 넣기. 규칙 검사는 이 브라우저 안에서만, 키와 전송 없음.',
      kind: '문구 종류', k_button: '버튼·라벨', k_info: '안내 문장', k_error: '오류',
      kn_button: '명사형 기준', kn_info: '한 묶음 어미 통일', kn_error: '원인과 다음 행동, 탓하기 없음',
      input: '문구', ph: '한 줄에 문구 하나. 빈 줄은 묶음 구분',
      sample: '예시 불러오기', clear: '비우기',
      results: '결과', summary: '{m}줄에서 {n}건', none: '걸린 곳 없음', empty: '왼쪽에 문구 붙여 넣기',
      apply: '고친 안 전부 적용 후 복사', fixes: '고침 {n}건', copied: '복사됨', undo: '되돌리기', applied: '적용됨',
      rules: '규칙 {on}/{all}', rulesH: '규칙', rulesSub: '문구에 안 맞는 규칙은 끄기. 이 브라우저에 저장됨', close: '닫기',
      off: '이 규칙 끄기', offBadge: '{n}개 꺼짐', on: '켜짐',
      fix: '고친 안', nofix: '자동 고침 없음', remove: '(삭제)', ok: '통과', bad: '나쁜 예', good: '좋은 예',
      mixBlock: '이 묶음에 어미 섞임', mixHere: '이 줄: {c}. 묶음: {all}. 가장 많은 쪽: {m}',
      foot1: '정적 검사라 놓치거나 잘못 걸 수 있음. 최종 판단은 사람이.', foot2: '전체 규칙과 예시: rules.md',
      line: '줄'
    }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var q = new URLSearchParams(location.search);
  var st = {
    lang: window.STUDIO ? window.STUDIO.lang : q.get('lang') === 'ko' ? 'ko' : 'en',
    kind: ls.get('tone.kind') || 'info',
    off: {}, undo: null, res: null
  };
  try { st.off = JSON.parse(ls.get('tone.off') || '{}') || {}; } catch (e) { st.off = {}; }
  if (!SAMPLES[st.kind]) st.kind = 'info';

  var t = function (k, v) {
    var s = S[st.lang][k] || S.en[k] || k;
    if (v) Object.keys(v).forEach(function (n) { s = s.replace('{' + n + '}', v[n]); });
    return s;
  };
  var L = function (o) { return o[st.lang] || o.en; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ruleBy = {}; RULES.forEach(function (r) { ruleBy[r.id] = r; });

  var ta, out, timer;

  function markedHtml(L0) {
    var s = L0.text, segs = [], pos = 0, end = -1;
    L0.hits.forEach(function (h) {
      if (h.s < end) return;
      segs.push(esc(s.slice(pos, h.s)));
      var r = ruleBy[h.rule];
      segs.push('<mark class="m-' + h.sev + '" title="' + esc(L(r.name)) + '">' + esc(s.slice(h.s, h.e) || ' ') + '</mark>');
      pos = h.e; end = h.e;
    });
    segs.push(esc(s.slice(pos)));
    return segs.join('');
  }

  function issueHtml(Ln, h, res) {
    var r = ruleBy[h.rule], bad = Ln.text.slice(h.s, h.e), why = L(r.why), body;
    if (h.rule === 'ending-mix') {
      var G = res.groups[Ln.group], cl = CLASS_LABEL[st.lang];
      var all = Object.keys(G.counts).map(function (k) { return cl[k] + ' ' + G.counts[k]; }).join(', ');
      why = t('mixHere', { c: cl[h.endClass], all: all, m: cl[G.major] });
      body = '<span class="chg"><code>' + esc(bad) + '</code></span>';
    } else if (h.rep === null || h.rep === undefined) {
      body = '<span class="chg"><code>' + esc(bad) + '</code> <span class="nofix">' + t('nofix') + '</span></span>';
    } else {
      body = '<span class="chg"><del>' + esc(bad) + '</del><i aria-hidden="true">&rarr;</i><ins>' + (h.rep === '' ? '<em>' + t('remove') + '</em>' : esc(h.rep)) + '</ins></span>';
    }
    return '<li class="is is-' + h.sev + '"><div class="is-top"><span class="tag">' + esc(L(r.name)) + '</span>' + body + '</div>' +
      '<p class="why">' + esc(why) + '</p>' +
      '<button type="button" class="off" data-off="' + r.id + '">' + t('off') + '</button></li>';
  }

  function render() {
    var text = ta.value;
    var res = st.res = analyze(text, st.kind, st.off);
    var nLines = res.lines.filter(function (x) { return !x.blank; }).length;
    var flagged = res.lines.filter(function (x) { return x.hits.length; }).length;
    var html = '', lastGroup = -2, num = 0;
    if (!nLines) {
      out.innerHTML = '<li class="empty">' + t('empty') + '</li>';
    } else {
      res.lines.forEach(function (Ln) {
        if (Ln.blank) { if (lastGroup !== -1) html += '<li class="gap" aria-hidden="true"></li>'; lastGroup = -1; return; }
        if (Ln.group !== lastGroup) {
          var G = res.groups[Ln.group];
          if (G && G.mixed) {
            var cl = CLASS_LABEL[st.lang];
            html += '<li class="blk"><b>' + t('mixBlock') + '</b>' + Object.keys(G.counts).map(function (k) { return '<span>' + cl[k] + ' <i>' + G.counts[k] + '</i></span>'; }).join('') + '</li>';
          }
          lastGroup = Ln.group;
        }
        num++;
        var n = ('0' + num).slice(-2);
        html += '<li class="ln' + (Ln.hits.length ? '' : ' is-clean') + '"><span class="ln-n" aria-label="' + t('line') + ' ' + num + '">' + n + '</span><div class="ln-b"><p class="ln-t" lang="ko">' + markedHtml(Ln) + '</p>';
        if (Ln.hits.length) html += '<ul class="iss">' + Ln.hits.map(function (h) { return issueHtml(Ln, h, res); }).join('') + '</ul>';
        else html += '<span class="okk">' + t('ok') + '</span>';
        html += '</div></li>';
      });
      out.innerHTML = html;
    }
    $('#sum').textContent = nLines ? (res.issues ? t('summary', { n: res.issues, m: flagged }) : t('none')) : '';
    $('#sum').className = 'sum' + (nLines && !res.issues ? ' is-ok' : '');
    var ap = $('#apply');
    ap.disabled = !res.fixable;
    $('#fixn').textContent = res.fixable ? t('fixes', { n: res.fixable }) : '';
    renderRulesCount();
  }

  function renderRulesCount() {
    var on = RULES.filter(function (r) { return !st.off[r.id]; }).length;
    $('#rulesBtn span').textContent = t('rules', { on: on, all: RULES.length });
  }

  function statics() {
    document.documentElement.lang = st.lang;
    document.querySelectorAll('[data-i]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i')); });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === st.lang)); });
    ta.placeholder = t('ph');
    document.querySelectorAll('[data-kind]').forEach(function (b) {
      b.setAttribute('aria-checked', String(b.getAttribute('data-kind') === st.kind));
      b.tabIndex = b.getAttribute('data-kind') === st.kind ? 0 : -1;
    });
    $('#kindNote').textContent = t('kn_' + st.kind);
    document.title = window.STUDIO ? window.STUDIO.title(st.lang) : 'Tone | BrainChild Studio';
  }

  function rulesDialog() {
    var g = '', cur = '';
    RULES.forEach(function (r) {
      if (r.group !== cur) { cur = r.group; g += '<h3>' + esc(L(R.GROUPS[cur])) + '</h3>'; }
      g += '<label class="rule"><input type="checkbox" data-rule="' + r.id + '"' + (st.off[r.id] ? '' : ' checked') + '><span class="sw" aria-hidden="true"></span>' +
        '<span class="rule-tx"><b>' + esc(L(r.name)) + '</b><code class="rid">' + r.id + '</code><span class="rd">' + esc(L(r.desc)) + '</span>' +
        '<span class="ex"><span><i>' + t('bad') + '</i> ' + esc(r.bad) + '</span><span><i>' + t('good') + '</i> ' + esc(r.good) + '</span></span></span></label>';
    });
    $('#rulesBody').innerHTML = g;
  }

  function saveOff() { ls.set('tone.off', JSON.stringify(st.off)); }
  function persistText() { ls.set('tone.text', ta.value); }
  function schedule() { clearTimeout(timer); timer = setTimeout(function () { persistText(); render(); }, 120); }

  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.classList.add('is-on');
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('is-on'); }, 1800);
  }

  function copyText(s) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s).catch(function () { legacyCopy(s); });
    legacyCopy(s); return Promise.resolve();
  }
  function legacyCopy(s) {
    var x = document.createElement('textarea'); x.value = s; x.style.position = 'fixed'; x.style.opacity = '0';
    document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (e) {} x.remove();
  }

  function setKind(k) {
    if (k === st.kind) return;
    var cur = ta.value.trim(), wasSample = !cur || cur === SAMPLES[st.kind].trim();
    st.kind = k; ls.set('tone.kind', k);
    if (wasSample) { ta.value = SAMPLES[k]; persistText(); }
    statics(); render();
  }

  function init() {
    ta = $('#in'); out = $('#out');
    var saved = ls.get('tone.text');
    ta.value = saved !== null && saved !== '' ? saved : SAMPLES[st.kind];
    statics(); rulesDialog(); render();

    ta.addEventListener('input', schedule);
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-lang],[data-kind],[data-off],#sample,#clear,#apply,#undo,#rulesBtn,#rulesClose');
      if (!el) return;
      if (el.hasAttribute('data-lang')) {
        st.lang = el.getAttribute('data-lang');
        var u = new URL(location.href); if (st.lang === 'ko') u.searchParams.set('lang', 'ko'); else u.searchParams.delete('lang');
        try { history.replaceState(null, '', u); } catch (x) {}
        statics(); rulesDialog(); render(); return;
      }
      if (el.hasAttribute('data-kind')) { setKind(el.getAttribute('data-kind')); return; }
      if (el.hasAttribute('data-off')) { st.off[el.getAttribute('data-off')] = true; saveOff(); rulesDialog(); render(); return; }
      if (el.id === 'sample') { ta.value = SAMPLES[st.kind]; persistText(); render(); ta.focus(); return; }
      if (el.id === 'clear') { ta.value = ''; persistText(); render(); ta.focus(); return; }
      if (el.id === 'rulesBtn') { $('#rules').showModal(); return; }
      if (el.id === 'rulesClose') { $('#rules').close(); return; }
      if (el.id === 'apply') {
        if (!st.res || !st.res.fixable) return;
        st.undo = ta.value;
        var fixed = applyFixes(st.res);
        ta.value = fixed; persistText(); render();
        copyText(fixed).then(function () { toast(t('copied')); });
        $('#undo').hidden = false; return;
      }
      if (el.id === 'undo') { if (st.undo !== null) { ta.value = st.undo; st.undo = null; persistText(); render(); } el.hidden = true; return; }
    });
    $('#rulesBody').addEventListener('change', function (e) {
      var id = e.target.getAttribute('data-rule'); if (!id) return;
      if (e.target.checked) delete st.off[id]; else st.off[id] = true;
      saveOff(); render();
    });
    $('#rules').addEventListener('click', function (e) { if (e.target === this) this.close(); });
    document.querySelector('[role=radiogroup]').addEventListener('keydown', function (e) {
      var ks = ['button', 'info', 'error'], i = ks.indexOf(st.kind);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') i = (i + 1) % 3; else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') i = (i + 2) % 3; else return;
      e.preventDefault(); setKind(ks[i]); document.querySelector('[data-kind=' + ks[i] + ']').focus();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
