// 엔진 토큰을 스튜디오 화면이 쓰는 변수 이름(--bg, --ink, --w ...)으로 옮긴다.
// 기본 다이얼에서는 시안 값과 같아 화면이 달라지지 않는다.
import { AA_TEXT, contrast, hexToOklch } from "./color.ts";
import { PAIRING_META, nudgeForContrast, studioBase, type Tokens } from "./engine.ts";

const SPACE_MULT = { compact: 0.85, regular: 1, airy: 1.2 } as const;
// 제목 배수의 기준 단계(32px). scale 100 이면 1
const HEAD_RATIO = 32 / 17;
const round = (v: number) => Math.round(v * 1000) / 1000;

export function studioVars(t: Tokens): Record<string, string> {
  const d = t.dials;
  const base = studioBase(d);
  const dark = d.theme === "dark";
  const pair = PAIRING_META[d.pairing];
  return {
    "--bg": base.bg,
    "--s1": base.s1,
    "--s2": base.s2,
    "--s3": base.s3,
    "--ink": t.semantic.text.default,
    "--mut": t.semantic.text.muted,
    "--faint": t.semantic.text.subtle,
    // 어두운 바탕의 선은 시안처럼 흰색을 겹친다
    "--ln": dark ? "rgba(255,255,255,.09)" : base.ln,
    "--ln2": dark ? "rgba(255,255,255,.16)" : base.ln2,
    // 면 위에 겹치는 옅은 색의 바탕값. rgb(var(--hi)/.06) 꼴로 쓴다
    "--hi": dark ? "255 255 255" : "16 18 22",
    "--w": t.semantic.accent.default,
    "--w-on": t.semantic.accent.on,
    "--sans": pair.body,
    "--mono": pair.mono,
    "--disp": pair.heading,
    "--r": String(round(d.radius / 12)),
    "--dn": String(SPACE_MULT[d.density]),
    "--fs": String(round(Math.pow(HEAD_RATIO, d.scale / 100) / HEAD_RATIO)),
  };
}

const full = (hex: string) => {
  const h = hex.replace("#", "");
  return "#" + (h.length === 3 ? h.split("").map((c) => c + c).join("") : h).toLowerCase();
};

// 작업 색은 브랜드라 다이얼로 바꾸지 않는다. 바탕과 대비가 모자랄 때만 밝기를 민다
export function fitWorkColor(color: { w: string; on: string }, bg: string): { w: string; on: string } {
  const w = full(color.w);
  if (contrast(w, bg) >= AA_TEXT) return { w, on: full(color.on) };
  const { l, c, h } = hexToOklch(w);
  const dir = hexToOklch(bg).l > 0.5 ? -1 : 1;
  const moved = nudgeForContrast(h, l, c, dir, [bg]);
  const on = contrast("#ffffff", moved) >= contrast("#0a0b0e", moved) ? "#ffffff" : "#0a0b0e";
  return { w: moved, on };
}
