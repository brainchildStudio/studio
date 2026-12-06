import { test } from "vitest";
import assert from "node:assert/strict";
import { AA_TEXT, contrast } from "../../src/tokens/color.ts";
import { DEFAULT_DIALS, buildTokens } from "../../src/tokens/engine.ts";
import { fitWorkColor, studioVars } from "../../src/tokens/studio.ts";

test("기본 다이얼은 손으로 맞춘 스튜디오 값 그대로다", () => {
  const v = studioVars(buildTokens(DEFAULT_DIALS));
  assert.equal(v["--bg"], "#0a0b0e");
  assert.equal(v["--s1"], "#111318");
  assert.equal(v["--ink"], "#f3f5f8");
  assert.equal(v["--w"], "#f3f5f8");
  assert.equal(v["--r"], "1");
  assert.equal(v["--dn"], "1");
  assert.equal(v["--fs"], "1");
});

test("작업 색은 대비가 충분하면 그대로, 모자라면 밝기만 고친다", () => {
  const kept = fitWorkColor({ w: "#e2531c", on: "#ffffff" }, "#0a0b0e");
  assert.equal(kept.w, "#e2531c");
  const fixed = fitWorkColor({ w: "#ffd9a8", on: "#0a0b0e" }, "#ffffff");
  assert.ok(contrast(fixed.w, "#ffffff") >= AA_TEXT);
  assert.ok(contrast(fixed.on, fixed.w) >= AA_TEXT);
});
