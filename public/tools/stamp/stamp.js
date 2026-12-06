/* Stamp: 아이콘 한 장 -> 파비콘·OG 카드·head 코드. 브라우저 Canvas 만 씀. 업로드 파일은 밖으로 나가지 않음 */
(() => {
  const $ = (s) => document.querySelector(s);
  const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const enc = new TextEncoder();

  /* ---------- 언어 ---------- */
  const T = {
    en: {
      app: 'Your app', line: 'What it does, in one line', fromIcon: 'Picked from the icon',
      files: (n, kb) => `<b>${n} files</b>, ${kb} in the zip`, copied: 'Copied', failed: 'Could not read this file',
      small: (n) => `${n} px, under 512: the large sizes will be soft`, notSquare: 'Not square: fitted inside the square',
      remove: 'Remove', replace: 'Replace', add: 'Add', flatOn: 'Used for the 16 to 48 px favicons',
      zip: 'Download zip', cp: 'Copy head code', title: 'Stamp | BrainChild Studio',
    },
    ko: {
      app: '앱 이름', line: '무엇을 하는지 한 줄', fromIcon: '아이콘에서 뽑음',
      files: (n, kb) => `<b>파일 ${n}개</b>, zip 약 ${kb}`, copied: '복사됨', failed: '이 파일은 읽을 수 없음',
      small: (n) => `${n}px, 512 미만: 큰 크기는 흐릿할 수 있음`, notSquare: '정사각 아님: 정사각 안에 맞춰 넣음',
      remove: '지우기', replace: '바꾸기', add: '추가', flatOn: '16~48px 파비콘에 사용',
      zip: 'zip 받기', cp: 'head 코드 복사', title: 'Stamp | BrainChild Studio',
    },
  };
  let lang = new URLSearchParams(location.search).get('lang') === 'ko' ? 'ko' : 'en';
  const t = (k, ...a) => { const v = T[lang][k]; return typeof v === 'function' ? v(...a) : v; };

  function applyLang(l, push) {
    lang = l;
    document.documentElement.lang = l;
    document.title = t('title');
    document.querySelectorAll('[data-en]').forEach((el) => { el.innerHTML = el.dataset[l]; });
    document.querySelectorAll('[data-en-ph]').forEach((el) => { el.placeholder = el.dataset[l + 'Ph']; });
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    if (push) { const u = new URL(location.href); if (l === 'ko') u.searchParams.set('lang', 'ko'); else u.searchParams.delete('lang'); history.replaceState(null, '', u); }
    refreshText(); updateCode(); renderFlatState(); renderIconState();
  }

  /* ---------- 상태 ---------- */
  const S = { icon: null, flat: null, iconName: '', accentAuto: true, bgAuto: true, files: [], token: 0, pending: Promise.resolve() };
  const val = (id) => $(id).value;
  const accent = () => normHex(val('#accentHex'), '#ff5d73');
  const bgc = () => normHex(val('#bgHex'), '#0b0a09');
  const nameV = () => val('#name').trim() || t('app');
  const lineV = () => val('#line').trim() || t('line');
  const urlV = () => val('#url').trim();
  function normHex(v, d) { v = String(v).trim(); if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + [...v.slice(1)].map((c) => c + c).join(''); return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d; }
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const host = () => { const u = urlV(); try { return new URL(u).host; } catch { return u ? u.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : 'example.com'; } };
  const origin = () => { const u = urlV(); try { return new URL(u).origin; } catch { return ''; } };

  /* ---------- 파일 -> 1024 마스터 ---------- */
  async function rasterize(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const nw = img.naturalWidth || 1024, nh = img.naturalHeight || 1024;
      const N = 1024, c = mk(N), x = c.getContext('2d');
      const sc = Math.min(N / nw, N / nh), w = nw * sc, h = nh * sc;
      x.imageSmoothingQuality = 'high';
      x.drawImage(img, (N - w) / 2, (N - h) / 2, w, h);
      return { c, nw, nh, name: file.name, size: file.size };
    } finally { URL.revokeObjectURL(url); }
  }
  function resize(src, size) {
    let c = src, cur = src.width;
    while (cur / 2 >= size) { cur = Math.round(cur / 2); const n = mk(cur), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, cur, cur); c = n; }
    const out = mk(size), x = out.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, size, size); return out;
  }
  function pixels(c, n = 64) { const s = resize(c, n); return s.getContext('2d').getImageData(0, 0, n, n).data; }
  const toHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

  function pickAccent(c) {
    const d = pixels(c, 48), map = new Map();
    for (let i = 0; i < d.length; i += 4) {
      const a = d[i + 3]; if (a < 200) continue;
      const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      const v = mx / 255, s = mx ? (mx - mn) / mx : 0;
      if (v < 0.28 || s < 0.25) continue;
      const k = (r >> 4) << 8 | (g >> 4) << 4 | (b >> 4);
      const e = map.get(k) || { n: 0, r: 0, g: 0, b: 0, s: 0 };
      e.v = (e.v||0) + v; e.n++; e.r += r; e.g += g; e.b += b; e.s += s; map.set(k, e);
    }
    let best = null, bs = 0;
    for (const e of map.values()) { const sc = e.n * (0.3 + e.s / e.n) * Math.pow(e.v / e.n, 2.5); if (sc > bs) { bs = sc; best = e; } }
    return best ? toHex(best.r / best.n, best.g / best.n, best.b / best.n) : null;
  }
  function pickBg(c) {
    const n = 64, d = pixels(c, n), ins = Math.round(n * 0.07), pts = [];
    for (let i = 0; i < n; i += 2) pts.push([i, ins], [i, n - 1 - ins], [ins, i], [n - 1 - ins, i]);
    const rs = [], gs = [], bs = [];
    for (const [x, y] of pts) { const o = (y * n + x) * 4; if (d[o + 3] > 230) { rs.push(d[o]); gs.push(d[o + 1]); bs.push(d[o + 2]); } }
    if (rs.length < 12) return '#0b0a09';
    const med = (a) => a.sort((p, q) => p - q)[a.length >> 1];
    return toHex(med(rs), med(gs), med(bs));
  }
  function cornersOpaque(c) {
    const n = 64, d = pixels(c, n), o = (x, y) => d[(y * n + x) * 4 + 3];
    return [o(1, 1), o(n - 2, 1), o(1, n - 2), o(n - 2, n - 2)].every((a) => a > 235);
  }

  /* ---------- 그림 만들기 ---------- */
  function drawIconBox(x, img, px, py, size) { x.imageSmoothingQuality = 'high'; x.drawImage(resize(img, Math.round(size)), px, py, size, size); }

  function makeApple(bg) { const c = mk(180), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 180, 180); x.drawImage(resize(S.icon.c, 180), 0, 0); return c; }
  function makeMask(bg) { const c = mk(512), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 512, 512); const s = Math.round(512 * 0.6); x.drawImage(resize(S.icon.c, s), (512 - s) / 2, (512 - s) / 2); return c; }

  function wrap(x, text, maxW, maxLines) {
    const words = text.split(/\s+/).filter(Boolean), lines = []; let cur = '';
    const push = (w) => {
      if (x.measureText(w).width <= maxW) return w;
      let part = ''; for (const ch of w) { if (x.measureText(part + ch).width > maxW) { lines.push(part); part = ch; } else part += ch; } return part;
    };
    for (const w of words) {
      const trial = cur ? cur + ' ' + w : w;
      if (x.measureText(trial).width <= maxW) cur = trial; else { if (cur) lines.push(cur); cur = push(w); }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines.length = maxLines; let l = lines[maxLines - 1]; while (l.length && x.measureText(l + '…').width > maxW) l = l.slice(0, -1); lines[maxLines - 1] = l + '…'; }
    return lines;
  }

  function makeOG() {
    const W = 1200, H = 630, c = mk(W, H), x = c.getContext('2d'), ac = accent();
    x.fillStyle = '#0b0a09'; x.fillRect(0, 0, W, H);
    let g = x.createRadialGradient(880, 300, 0, 880, 300, 420); g.addColorStop(0, hexA(ac, 0.3)); g.addColorStop(1, hexA(ac, 0));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    g = x.createRadialGradient(840, 320, 0, 840, 320, 700); g.addColorStop(0, hexA(ac, 0.1)); g.addColorStop(1, hexA(ac, 0));
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // 바닥
    const fy = 500; g = x.createLinearGradient(0, fy, 0, H); g.addColorStop(0, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, fy, W, H - fy);
    g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.3, 'rgba(255,255,255,.07)'); g.addColorStop(.76, hexA(ac, 0.45)); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, fy, W, 1);
    // 아이콘 + 비침
    const sz = 360, ix = 700, iy = fy - sz - 6, ic = resize(S.icon.c, sz);
    const round = cornersOpaque(S.icon.c);
    const shape = (cx, px, py) => { cx.beginPath(); if (round) cx.roundRect(px, py, sz, sz, sz * 0.225); else cx.rect(px, py, sz, sz); };
    x.save(); x.shadowColor = hexA(ac, 0.35); x.shadowBlur = 80; x.shadowOffsetY = 20; shape(x, ix, iy); x.fillStyle = 'rgba(0,0,0,.01)'; x.fill(); x.restore();
    x.save(); shape(x, ix, iy); x.clip(); x.drawImage(ic, ix, iy); x.restore();
    const rf = mk(sz, 200), rx = rf.getContext('2d');
    rx.save(); rx.translate(0, sz); rx.scale(1, -1);
    if (round) { rx.beginPath(); rx.roundRect(0, 0, sz, sz, sz * 0.225); rx.clip(); }
    rx.drawImage(ic, 0, 0); rx.restore();
    rx.globalCompositeOperation = 'destination-in'; const rg = rx.createLinearGradient(0, 0, 0, 200); rg.addColorStop(0, 'rgba(0,0,0,.34)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); rx.fillStyle = rg; rx.fillRect(0, 0, sz, 200);
    x.drawImage(rf, ix, iy + sz + 12);
    // 글
    const FF = '"Pretendard Variable",Pretendard,sans-serif', left = 84, maxW = 560;
    x.textBaseline = 'alphabetic';
    let fs = 108, lines;
    for (; fs >= 56; fs -= 4) { x.font = `800 ${fs}px ${FF}`; x.letterSpacing = `${-fs * 0.028}px`; lines = wrap(x, nameV(), maxW, 2); if (lines.length <= 2 && lines.every((l) => x.measureText(l).width <= maxW) && !(lines.length === 2 && fs > 88)) break; }
    const nlh = fs * 1.06, tfs = 32, tlh = tfs * 1.38;
    x.font = `450 ${tfs}px ${FF}`; x.letterSpacing = '0px';
    const tl = wrap(x, lineV(), 540, 3);
    const total = 6 + 34 + lines.length * nlh + 20 + tl.length * tlh;
    let y = (H - total) / 2 - 8;
    x.fillStyle = ac; x.beginPath(); x.roundRect(left, y, 56, 6, 3); x.fill(); y += 6 + 34;
    x.fillStyle = '#f4f1ec'; x.font = `800 ${fs}px ${FF}`; x.letterSpacing = `${-fs * 0.028}px`;
    lines.forEach((l, i) => x.fillText(l, left, y + fs * 0.8 + i * nlh)); y += lines.length * nlh + 20;
    x.fillStyle = '#b4aea6'; x.font = `450 ${tfs}px ${FF}`; x.letterSpacing = '0px';
    tl.forEach((l, i) => x.fillText(l, left, y + tfs * 0.9 + i * tlh));
    if (urlV()) { x.font = '500 22px ui-monospace,Menlo,monospace'; x.letterSpacing = '0px'; x.fillStyle = 'rgba(244,241,236,.55)'; x.fillText(host(), left, H - 50); }
    return c;
  }

  /* ---------- 렌더 ---------- */
  const urlOf = (c) => c.toDataURL('image/png');
  let outs = null;
  function render() {
    if (!S.icon) return;
    const my = ++S.token, bg = bgc(), small = S.flat ? S.flat.c : S.icon.c;
    outs = {
      f16: resize(small, 16), f32: resize(small, 32), f48: resize(small, 48),
      apple: makeApple(bg), i192: resize(S.icon.c, 192), i512: resize(S.icon.c, 512), mask: makeMask(bg), og: makeOG(),
    };
    const u = Object.fromEntries(Object.entries(outs).map(([k, c]) => [k, urlOf(c)]));
    $('#tabIc').src = u.f32; ['16', '32', '48'].forEach((n) => { $('#z' + n).src = u['f' + n]; });
    $('#r16').src = u.f16; $('#r32').src = u.f32;
    $('#iosIc').src = u.apple; $('#ios').style.setProperty('--ac', accent());
    ['A', 'B', 'C', 'D'].forEach((k) => { $('#mk' + k).src = u.mask; });
    $('#ogIm').src = u.og; $('#bubIm').src = u.og; $('#slkIm').src = u.og; $('#slkIc').src = u.f32;
    document.querySelector('.lk-bg .slk').style.setProperty('--ac', accent());
    refreshText();
    S.pending = buildFiles(my);
  }
  function refreshText() {
    const n = nameV(), l = lineV();
    ['#tabT', '#iosN', '#bubT', '#slkN', '#slkT'].forEach((s) => { $(s).textContent = n; });
    ['#bubD', '#slkD'].forEach((s) => { $(s).textContent = l; });
    ['#tabU', '#bubU'].forEach((s) => { $(s).textContent = host(); });
    $('#accentNote').hidden = !(S.accentAuto && S.icon && !$('#accentNote').dataset.off);
    $('#dl').textContent = t('zip'); $('#cp').textContent = t('cp');
  }
  let timer = 0;
  function schedule() { clearTimeout(timer); timer = setTimeout(() => { render(); updateCode(); }, 140); }

  /* ---------- 파일 묶기 ---------- */
  const blobOf = (c) => new Promise((res) => c.toBlob(async (b) => res(new Uint8Array(await b.arrayBuffer())), 'image/png'));
  function makeICO(parts) {
    const n = parts.length, head = 6 + 16 * n; let off = head, total = head + parts.reduce((a, p) => a + p.png.length, 0);
    const buf = new Uint8Array(total), dv = new DataView(buf.buffer);
    dv.setUint16(2, 1, true); dv.setUint16(4, n, true);
    parts.forEach((p, i) => {
      const o = 6 + i * 16; buf[o] = p.size; buf[o + 1] = p.size; dv.setUint16(o + 4, 1, true); dv.setUint16(o + 6, 32, true);
      dv.setUint32(o + 8, p.png.length, true); dv.setUint32(o + 12, off, true); buf.set(p.png, off); off += p.png.length;
    });
    return buf;
  }
  function manifest() {
    const nm = nameV();
    return JSON.stringify({
      name: nm, short_name: nm.length > 12 ? nm.slice(0, 12) : nm,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
      theme_color: bgc(), background_color: bgc(), display: 'standalone', start_url: '/',
    }, null, 2) + '\n';
  }
  async function buildFiles(my) {
    const [f16, f32, f48, ap, i192, i512, mask, og] = await Promise.all([outs.f16, outs.f32, outs.f48, outs.apple, outs.i192, outs.i512, outs.mask, outs.og].map(blobOf));
    if (my !== S.token) return;
    S.files = [
      ['favicon-16.png', f16], ['favicon-32.png', f32], ['favicon-48.png', f48],
      ['favicon.ico', makeICO([{ size: 16, png: f16 }, { size: 32, png: f32 }, { size: 48, png: f48 }])],
      ['apple-touch-icon.png', ap], ['icon-192.png', i192], ['icon-512.png', i512], ['maskable-512.png', mask], ['og.png', og],
      ['site.webmanifest', enc.encode(manifest())],
    ];
    const kb = (n) => n < 1024 ? n + ' B' : (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB';
    $('#files').innerHTML = S.files.map(([n, b]) => `<li>${n} <span>${kb(b.length)}</span></li>`).join('');
    $('#sum').innerHTML = t('files', S.files.length, kb(S.files.reduce((a, [, b]) => a + b.length + 80, 0)));
    $('#dl').disabled = false; $('#cp').disabled = false;
  }

  /* zip: 무압축 STORE */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function makeZip(files) {
    const d = new Date(), dt = ((d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate()) & 0xffff, tm = (d.getHours() << 11 | d.getMinutes() << 5 | (d.getSeconds() >> 1)) & 0xffff;
    const parts = [], central = []; let off = 0;
    for (const [name, data] of files) {
      const nb = enc.encode(name), crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint16(10, tm, true); lh.setUint16(12, dt, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nb.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), nb, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, tm, true); ch.setUint16(14, dt, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nb);
      off += 30 + nb.length + data.length;
    }
    const csize = central.reduce((a, p) => a + p.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csize, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
  }

  /* ---------- head 코드 ---------- */
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  function headCode() {
    const o = origin(), img = (o || 'https://your-site.example') + '/og.png', n = esc(nameV()), l = esc(lineV()), c = bgc();
    const L = [
      '<!-- Favicons -->',
      '<link rel="icon" href="/favicon.ico" sizes="48x48">',
      '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">',
      '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png">',
      '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
      '<link rel="manifest" href="/site.webmanifest">',
      `<meta name="theme-color" content="${c}">`,
      '',
      '<!-- Link preview -->',
      '<meta property="og:type" content="website">',
      `<meta property="og:title" content="${n}">`,
      `<meta property="og:description" content="${l}">`,
      `<meta property="og:image" content="${img}">`,
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      ...(o ? [`<meta property="og:url" content="${o}/">`] : []),
      '<meta name="twitter:card" content="summary_large_image">',
      `<meta name="twitter:title" content="${n}">`,
      `<meta name="twitter:description" content="${l}">`,
      `<meta name="twitter:image" content="${img}">`,
    ];
    return L.join('\n');
  }
  function updateCode() {
    const code = headCode();
    $('#code').innerHTML = code.split('\n').map((ln) => esc2(ln).replace(/(&lt;\/?)(link|meta)/, '$1<span class="k">$2</span>').replace(/(\w[\w:-]*)=(&quot;.*?&quot;)/g, '<span>$1</span>=<span class="v">$2</span>')).join('\n');
    $('#code').dataset.raw = code;
  }
  const esc2 = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  /* ---------- 올리기 UI ---------- */
  function renderIconState() {
    const has = !!S.icon; $('#drop').classList.toggle('has', has);
    $('#empty').hidden = has; $('#pvs').hidden = !has;
    if (!has) return;
    $('#iconTh').src = urlOf(resize(S.icon.c, 128)); $('#iconName').textContent = S.icon.name;
    const m = $('#iconMeta'), mn = Math.min(S.icon.nw, S.icon.nh); m.className = '';
    if (S.icon.sample) m.textContent = '1024 x 1024';
    else if (mn < 512) { m.textContent = t('small', mn); m.className = 'warn'; }
    else if (Math.abs(S.icon.nw - S.icon.nh) > 1) { m.textContent = `${S.icon.nw} x ${S.icon.nh}. ${t('notSquare')}`; m.className = 'warn'; }
    else m.textContent = `${S.icon.nw} x ${S.icon.nh}`;
    $('#pick').textContent = t('replace');
    $('#sample').hidden = true;
  }
  function renderFlatState() {
    const has = !!S.flat; $('#flat').classList.toggle('has', has);
    $('#flatPick').textContent = has ? t('remove') : t('add');
    $('#flatHint').textContent = has ? S.flat.name : t('flatOn');
    if (has) $('#flatTh').src = urlOf(resize(S.flat.c, 96));
  }
  async function setIcon(r) {
    S.icon = r;
    const a = pickAccent(r.c), b = pickBg(r.c);
    if (S.accentAuto && a) setAccent(a, true);
    if (S.bgAuto) setBg(b, true);
    renderIconState(); render(); updateCode();
  }
  async function takeFile(file, flat) {
    if (!file) return;
    try { const r = await rasterize(file); if (flat) { S.flat = r; renderFlatState(); render(); } else await setIcon(r); }
    catch { alert(t('failed')); }
  }
  function setAccent(h, auto) { $('#accent').value = h; $('#accentHex').value = h; S.accentAuto = !!auto; $('#accentNote').dataset.off = auto ? '' : '1'; }
  function setBg(h, auto) { $('#bg').value = h; $('#bgHex').value = h; S.bgAuto = !!auto; }

  function sampleIcon() {
    const c = mk(1024), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 1024, 1024); g.addColorStop(0, '#ff6a7d'); g.addColorStop(1, '#c2253f');
    x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, 1024, 1024, 230); x.fill();
    x.fillStyle = '#fff6f0';
    x.beginPath(); x.arc(512, 330, 120, 0, 7); x.fill();
    x.beginPath(); x.roundRect(452, 400, 120, 230, 30); x.fill();
    x.beginPath(); x.roundRect(250, 610, 524, 110, 40); x.fill();
    x.fillStyle = 'rgba(42,7,16,.28)'; x.beginPath(); x.roundRect(250, 760, 524, 36, 18); x.fill();
    return { c, nw: 1024, nh: 1024, name: 'sample.png', sample: true };
  }

  /* ---------- 이벤트 ---------- */
  function bind() {
    document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.lang, true)));
    const top = $('.top'); const onScroll = () => top.classList.toggle('is-float', scrollY > 8); addEventListener('scroll', onScroll, { passive: true }); onScroll();

    const drop = $('#drop'), file = $('#file');
    $('#pick').addEventListener('click', () => file.click());
    drop.addEventListener('click', (e) => { if (!S.icon && !e.target.closest('button')) file.click(); });
    file.addEventListener('change', () => { takeFile(file.files[0]); file.value = ''; });
    $('#sample').addEventListener('click', (e) => { e.stopPropagation(); setIcon(sampleIcon()); $('#name').value ||= ''; });
    ['dragenter', 'dragover'].forEach((ev) => addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
    ['dragleave', 'drop'].forEach((ev) => addEventListener(ev, (e) => { e.preventDefault(); if (ev === 'drop' || e.target === document.documentElement || !e.relatedTarget) drop.classList.remove('is-over'); }));
    addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) takeFile(f, false); });

    const flatFile = $('#flatFile');
    $('#flatPick').addEventListener('click', () => { if (S.flat) { S.flat = null; renderFlatState(); render(); } else flatFile.click(); });
    flatFile.addEventListener('change', () => { takeFile(flatFile.files[0], true); flatFile.value = ''; });

    ['#name', '#line', '#url'].forEach((s) => $(s).addEventListener('input', schedule));
    $('#accent').addEventListener('input', () => { setAccent($('#accent').value, false); refreshText(); schedule(); });
    $('#bg').addEventListener('input', () => { setBg($('#bg').value, false); schedule(); });
    $('#accentHex').addEventListener('input', () => { const h = normHex($('#accentHex').value, null); if (h) { $('#accent').value = h; S.accentAuto = false; $('#accentNote').dataset.off = '1'; refreshText(); schedule(); } });
    $('#bgHex').addEventListener('input', () => { const h = normHex($('#bgHex').value, null); if (h) { $('#bg').value = h; S.bgAuto = false; schedule(); } });
    $('#szOn').addEventListener('change', () => { $('#szA').hidden = !$('#szOn').checked; });

    $('#dl').addEventListener('click', async () => {
      clearTimeout(timer); render(); await S.pending;
      const url = URL.createObjectURL(makeZip(S.files)), a = document.createElement('a');
      a.href = url; a.download = 'stamp-icons.zip'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    });
    $('#cp').addEventListener('click', async () => {
      const txt = headCode(), b = $('#cp');
      try { await navigator.clipboard.writeText(txt); } catch { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
      b.classList.add('is-ok'); b.textContent = t('copied'); setTimeout(() => { b.classList.remove('is-ok'); b.textContent = t('cp'); }, 1400);
    });
  }

  /* 글꼴을 먼저 불러온 뒤 첫 그림 */
  document.fonts.load('800 80px "Pretendard Variable"').then(() => document.fonts.load('450 32px "Pretendard Variable"')).catch(() => {}).finally(() => { if (S.icon) render(); });
  bind(); applyLang(lang, false); window.__stamp = { S, render, headCode };
})();
