// 종이 테이프. 글 위에 겹친 층에 조각을 붙이고 뗀다. 글자 자리는 건드리지 않는다
(() => {
  const seed = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296 }
  // 손으로 뜯은 끝: 고르지 않은 톱니
  const torn = (w, h, r) => { const side = () => { const n = Math.max(6, Math.round(h / 3.6)), a = []; for (let i = 0; i <= n; i++) a.push([(i % 2 ? .4 + r() * 1.3 : 1.5 + r() * 2.3), i === 0 ? 0 : i === n ? h : (i + (r() - .5) * .7) * h / n]); return a }, L = side(), R = side().reverse(); return 'polygon(' + [...L.reverse().map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`), ...R.reverse().map(([x, y]) => `${(w - x).toFixed(1)}px ${y.toFixed(1)}px`)].join(',') + ')' }
  const el = (c, p) => { const e = document.createElement('i'); e.className = c; p.append(e); return e }
  // 한 조각. x, y 는 가운데 왼쪽 자리, name 은 위에 적는 이름표
  const piece = ({ x, y, w, h, key, name }) => { const r = seed(key), e = document.createElement('i'), cut = torn(w, h, r); e.className = 'tape'; const most = Math.min(1.1, 1.5 / w * 57), turn = (r() * 2 - 1) * most
    e.style.cssText = `left:${x.toFixed(1)}px;top:${(y - h / 2 + (r() - .5) * 1.2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h}px;transform:rotate(${turn.toFixed(2)}deg)`
    const lay = el('lay', e); el('under', lay).style.clipPath = cut; const s = el('skin', lay); s.style.clipPath = cut; s.style.backgroundPosition = `0 0,${-Math.round(r() * 600)}px ${-Math.round(r() * 24)}px`; if (name) { const b = document.createElement('b'); b.textContent = name; lay.append(b) } e.w = w; return e }
  const D = 250
  // 한쪽 끝부터 눌러 붙이기: 접힌 자리가 오른쪽으로 밀려 간다
  const stick = (e, delay = 0) => { const w = e.w, f = el('fold', e), o = { duration: D, delay, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'backwards' }; f.animate([{ transform: 'translateX(-2px) scaleX(1.3)', opacity: 1 }, { transform: `translateX(${w - 16}px) scaleX(.9)`, opacity: 1, offset: .9 }, { transform: `translateX(${w - 10}px) scaleX(.1)`, opacity: 0 }], { ...o, fill: 'both' })
    const a = e.firstChild.animate([{ clipPath: `inset(-4px ${w}px -4px -4px)` }, { clipPath: 'inset(-4px -4px -4px -4px)' }], o); return a.finished.catch(() => 0).then(() => f.remove()) }
  // 떼기: 오른쪽 끝이 말려 올라오며 왼쪽으로 벗겨지고, 떨어져 나간다
  const peel = (e, delay = 0) => { const w = e.w, f = el('fold back', e), o = { duration: 300, delay, easing: 'cubic-bezier(.45,.05,.6,.9)', fill: 'both' }; f.animate([{ transform: `translateX(${w - 6}px) scaleX(.2)`, opacity: 1 }, { transform: `translateX(${w * .72 - 16}px) scaleX(1.25) translateY(-1px)`, opacity: 1, offset: .35 }, { transform: 'translateX(-14px) scaleX(1.7) translateY(-5px) rotate(-7deg)', opacity: 1, offset: .86 }, { transform: 'translateX(-22px) scaleX(1.6) translateY(-16px) rotate(-16deg)', opacity: 0 }], o)
    const a = e.firstChild.animate([{ clipPath: 'inset(-4px -4px -4px -4px)' }, { clipPath: `inset(-4px ${w}px -4px -4px)`, offset: .86 }, { clipPath: `inset(-4px ${w}px -4px -4px)` }], o); return a.finished.catch(() => 0).then(() => e.remove()) }
  globalThis.Tape = { piece, stick, peel }
})()
